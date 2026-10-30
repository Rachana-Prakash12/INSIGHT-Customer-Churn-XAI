"""
Streaming Telemetry Simulator Service for INSIGHT.
Simulates real-time at-risk subscriber events, generates Indian persona metadata,
runs micro-latency TreeSHAP attribution, and streams records every 5s to
Cloud Firestore and local bounded in-memory telemetry buffers.
"""

import os
import sys
import time
import random
import logging
import threading
from datetime import datetime, timezone
from pathlib import Path
from collections import deque
from typing import Dict, Any, List, Optional
import pandas as pd

CURRENT_DIR = Path(__file__).resolve().parent
APP_DIR = CURRENT_DIR.parent
BACKEND_DIR = APP_DIR.parent
PROJECT_ROOT = BACKEND_DIR.parent

from backend.app.config import DATA_DIR, get_firestore_client
from backend.app.services.model_service import model_service

logger = logging.getLogger("insight.simulator")


INDIAN_FIRST_NAMES = [
    "Ramesh", "Priya", "Aarav", "Ananya", "Vikram", "Sneha", "Rahul", "Kavita",
    "Aditya", "Pooja", "Siddharth", "Meera", "Rohit", "Tanvi", "Arjun", "Deepika",
    "Kunal", "Divya", "Suresh", "Ritu", "Alok", "Shreya", "Naveen", "Ishaan",
    "Sunita", "Rajesh", "Maya", "Manish", "Aniket", "Swati", "Gaurav", "Neha"
]

INDIAN_LAST_NAMES = [
    "Kumar", "Sharma", "Mukherjee", "Patel", "Verma", "Rao", "Nair", "Deshmukh",
    "Sen", "Gupta", "Joshi", "Iyer", "Reddy", "Mehta", "Singh", "Chopra",
    "Bose", "Kulkarni", "Malhotra", "Das", "Bhatia", "Chatterjee", "Menon", "Agarwal"
]


PLAN_PRESETS = {
    "telecom": [
        "Fiber Optic 200Mbps • Month-to-Month",
        "Fiber Starter Line • Month-to-Month",
        "DSL Commercial • Month-to-Month",
        "Gigabit Fiber Broadband • Month-to-Month",
        "Broadband Pro Line • One Year"
    ],
    "banking": [
        "HNI Premier Checking",
        "Global Wealth Savings Account",
        "Standard Retail Checking",
        "Privilege Salary Account",
        "Corporate Preferred Account"
    ],
    "ecommerce": [
        "Prime Gold Shopper",
        "Frequent Buyer Regular Tier",
        "Marketplace Electronics Member",
        "Express Delivery Member",
        "App VIP Loyalty Tier"
    ]
}


class TelemetrySimulator:
    """
    Background telemetry emitter that produces live customer events,
    computes TreeSHAP explanations, and maintains Firestore synchronization.
    """

    def __init__(self):
        self._lock = threading.Lock()
        self._thread: Optional[threading.Thread] = None
        self._stop_event = threading.Event()
        self._is_streaming = False
        self._active_sector = "telecom"
        self._interval = 5
        self._total_pushed = 0
        self._feed_buffer: deque = deque(maxlen=50)
        self._dataset_cache: Dict[str, pd.DataFrame] = {}

    def _normalize_sector(self, sector: str) -> str:
        s = (sector or "telecom").strip().lower()
        if s in ["telco", "telecom"]:
            return "telecom"
        elif s in ["bank", "banking"]:
            return "banking"
        elif s in ["ecommerce", "e-commerce", "retail"]:
            return "ecommerce"
        return "telecom"

    def _get_dataset(self, sector: str) -> pd.DataFrame:
        sec = self._normalize_sector(sector)
        if sec in self._dataset_cache:
            return self._dataset_cache[sec]

        file_candidates = {
            "telecom": [DATA_DIR / "telecom.csv", DATA_DIR / "telco.csv", PROJECT_ROOT / "data" / "telecom.csv"],
            "banking": [DATA_DIR / "bank.csv", PROJECT_ROOT / "data" / "bank.csv"],
            "ecommerce": [DATA_DIR / "ecommerce.csv", PROJECT_ROOT / "data" / "ecommerce.csv"]
        }

        paths = file_candidates.get(sec, [])
        target_path = next((p for p in paths if p.exists()), None)

        if not target_path:
            logger.warning(f"No CSV dataset found for {sec}. Using empty fallback DataFrame.")
            df = pd.DataFrame()
        else:
            df = pd.read_csv(target_path)

        self._dataset_cache[sec] = df
        return df

    def _generate_synthetic_metadata(self, sector: str, row: Dict[str, Any]) -> Dict[str, Any]:
        """Generates realistic Indian persona metadata and sector-specific fields."""
        first = random.choice(INDIAN_FIRST_NAMES)
        last = random.choice(INDIAN_LAST_NAMES)
        customer_name = f"{first} {last}"

        prefix_map = {"telecom": "TEL", "banking": "BNK", "ecommerce": "ECO"}
        prefix = prefix_map.get(sector, "INS")
        customer_id = f"{prefix}-{random.randint(10000, 99999)}"

        plan = random.choice(PLAN_PRESETS.get(sector, ["Standard Plan"]))

        # Sector-specific formatting
        if sector == "telecom":
            raw_tenure = int(row.get("tenure", random.randint(1, 14)))
            tenure = f"{raw_tenure} Months"
            # INR charges
            raw_charges = float(row.get("MonthlyCharges", random.randint(65, 115)))
            monthly_charges = int(raw_charges * 25) if raw_charges < 200 else int(raw_charges)
            total_charges = monthly_charges * max(1, raw_tenure)
            contract = str(row.get("Contract", "Month-to-month"))
            balance = None
        elif sector == "banking":
            raw_tenure = int(row.get("tenure", random.randint(1, 8)))
            tenure = f"{raw_tenure} Years"
            monthly_charges = 0
            total_charges = 0
            contract = "Standard Account"
            balance = float(row.get("balance", random.randint(50000, 1500000)))
        else:  # ecommerce
            raw_tenure = int(row.get("Tenure", random.randint(1, 12)))
            tenure = f"{raw_tenure} Months"
            monthly_charges = 0
            total_charges = int(row.get("CashbackAmount", 250)) * 12
            contract = "Active Member"
            balance = None

        return {
            "customerId": customer_id,
            "customerName": customer_name,
            "id": customer_id,  # Interoperability with frontend components
            "name": customer_name,
            "industry": sector,
            "plan": plan,
            "tenure": tenure,
            "monthlyCharges": monthly_charges,
            "totalCharges": total_charges,
            "contract": contract,
            "balance": balance,
            "status": "UNRESOLVED",
            "timestamp": datetime.now(timezone.utc).isoformat()
        }

    def _sample_at_risk_record(self, sector: str) -> Dict[str, Any]:
        """Samples an at-risk subscriber record from the sector dataset."""
        df = self._get_dataset(sector)
        if df.empty:
            # Synthetic default row
            if sector == "telecom":
                return {
                    "Contract": "Month-to-month",
                    "TechSupport": "No",
                    "MonthlyCharges": 92.5,
                    "tenure": random.randint(2, 9),
                    "InternetService": "Fiber optic",
                    "PaymentMethod": "Electronic check",
                    "PaperlessBilling": "Yes"
                }
            elif sector == "banking":
                return {
                    "active_member": 0,
                    "products_number": 1,
                    "balance": random.uniform(80000, 450000),
                    "age": random.randint(35, 58),
                    "credit_score": random.randint(580, 720),
                    "tenure": random.randint(1, 6)
                }
            else:
                return {
                    "Complain": 1,
                    "DaySinceLastOrder": random.randint(12, 35),
                    "Tenure": random.randint(1, 5),
                    "CashbackAmount": random.randint(120, 240)
                }

        # Filter for churn/at-risk records when possible
        target_cols = ["Churn", "churn"]
        target_col = next((c for c in target_cols if c in df.columns), None)
        if target_col:
            churn_rows = df[df[target_col].isin(["Yes", 1, "1", True])]
            sample_pool = churn_rows if not churn_rows.empty else df
        else:
            sample_pool = df

        sampled_row = sample_pool.sample(n=1).iloc[0].to_dict()
        return sampled_row

    def _push_to_firestore(self, payload: Dict[str, Any]):
        """Pushes payload to Cloud Firestore under collection 'live_customer_feed'."""
        db = get_firestore_client()
        if not db:
            return

        try:
            doc_id = payload["customerId"]
            feed_col = db.collection("live_customer_feed")
            feed_col.document(doc_id).set(payload)
            logger.debug(f"Pushed customer {doc_id} to Firestore collection 'live_customer_feed'")

            # Keep collection bounded to latest 50 records
            docs = list(feed_col.order_by("timestamp", direction="DESCENDING").limit(75).stream())
            if len(docs) > 50:
                for old_doc in docs[50:]:
                    old_doc.reference.delete()
                    logger.debug(f"Evicted aged document {old_doc.id} from Firestore live_customer_feed")
        except Exception as e:
            logger.warning(f"Firestore push encountered exception: {e}")

    def _run_streaming_loop(self, sector: str, interval_seconds: int):
        """Worker loop that emits telemetry events at specified interval."""
        logger.info(f"Telemetry streaming loop started for sector: {sector} (interval: {interval_seconds}s)")
        sec = self._normalize_sector(sector)

        while not self._stop_event.is_set():
            try:
                # 1. Sample at-risk record
                raw_row = self._sample_at_risk_record(sec)

                # 2. Run micro-latency TreeSHAP inference
                explanation = model_service.explain_instance(sec, raw_row)

                # 3. Generate synthetic Indian metadata
                meta = self._generate_synthetic_metadata(sec, raw_row)

                # 4. Construct complete payload
                payload = {
                    **meta,
                    "predictedRisk": explanation["predictedRisk"],
                    "baseRisk": explanation["baseRisk"],
                    "riskTier": explanation["riskTier"],
                    "shapFeatures": explanation["shapFeatures"],
                    "aiPrescription": explanation["aiPrescription"]
                }

                # 5. Store in thread-safe bounded in-memory buffer
                with self._lock:
                    self._feed_buffer.appendleft(payload)
                    self._total_pushed += 1

                # 6. Push to Firestore
                self._push_to_firestore(payload)

                logger.info(
                    f"Emitted live alert #{self._total_pushed}: {payload['customerId']} ({payload['customerName']}) - "
                    f"Risk: {payload['predictedRisk']}% [{payload['riskTier']}]"
                )

            except Exception as e:
                logger.error(f"Error during streaming event emission: {e}", exc_info=True)

            # Sleep in small slices to allow responsive stop
            sleep_slices = max(1, interval_seconds * 10)
            for _ in range(sleep_slices):
                if self._stop_event.is_set():
                    break
                time.sleep(interval_seconds / sleep_slices)

        logger.info(f"Telemetry streaming loop stopped for sector: {sector}")

    def start_streaming(self, sector: str = "telecom", interval_seconds: int = 5) -> Dict[str, Any]:
        """Starts background streaming for the given sector."""
        with self._lock:
            if self._is_streaming and self._thread and self._thread.is_alive():
                return {
                    "status": "already_running",
                    "sector": self._active_sector,
                    "interval": self._interval,
                    "totalPushed": self._total_pushed
                }

            self._stop_event.clear()
            self._active_sector = self._normalize_sector(sector)
            self._interval = max(1, interval_seconds)
            self._is_streaming = True

            self._thread = threading.Thread(
                target=self._run_streaming_loop,
                args=(self._active_sector, self._interval),
                daemon=True,
                name=f"TelemetryStreamer-{self._active_sector}"
            )
            self._thread.start()

        return {
            "status": "started",
            "sector": self._active_sector,
            "interval": self._interval,
            "totalPushed": self._total_pushed
        }

    def stop_streaming(self) -> Dict[str, Any]:
        """Stops the active background streamer."""
        with self._lock:
            if not self._is_streaming:
                return {"status": "not_running", "totalPushed": self._total_pushed}

            self._stop_event.set()
            self._is_streaming = False

        if self._thread and self._thread.is_alive():
            self._thread.join(timeout=2.0)

        return {
            "status": "stopped",
            "sector": self._active_sector,
            "totalPushed": self._total_pushed
        }

    def get_status(self) -> Dict[str, Any]:
        """Returns simulator health, streaming status, and event counters."""
        with self._lock:
            is_active = self._is_streaming and self._thread is not None and self._thread.is_alive()
            latest = self._feed_buffer[0] if len(self._feed_buffer) > 0 else None
            return {
                "is_streaming": is_active,
                "sector": self._active_sector,
                "interval": self._interval,
                "total_pushed": self._total_pushed,
                "buffer_size": len(self._feed_buffer),
                "latest_event": latest
            }

    def get_recent_feed(self, limit: int = 50) -> List[Dict[str, Any]]:
        """Returns the newest events from the bounded in-memory buffer."""
        with self._lock:
            return list(self._feed_buffer)[:limit]


# Global singleton instance
simulator_service = TelemetrySimulator()
