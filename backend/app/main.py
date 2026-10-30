"""
INSIGHT Platform Enterprise FastAPI Application.
Real-Time Streaming Telemetry Backend with Micro-Latency TreeSHAP Engine,
Deterministic Prescriptive Remediation, and Cloud Firestore Integration.
"""

import os
import sys
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Dict, Any, List, Optional
from fastapi import FastAPI, HTTPException, Request, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv

# Path resolution for project imports
CURRENT_DIR = Path(__file__).resolve().parent
BACKEND_DIR = CURRENT_DIR.parent
PROJECT_ROOT = BACKEND_DIR.parent

if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

load_dotenv()

from backend.app.config import CORS_ORIGINS, is_firestore_available, init_firebase
from backend.app.services.model_service import model_service
from backend.app.services.simulator import simulator_service
from backend.services.xai_service import ml_service
from backend.services.simulation_service import simulation_service
from backend.services.gemini_service import (
    generate_retention_strategy,
    summarize_consensus_with_gemini
)

APP_START_TIME = time.time()

# Initialize Firebase Admin
init_firebase()

app = FastAPI(
    title="INSIGHT Platform API",
    description="Interpretable Network for Subscriber Intervention & Growth in High-churn Targets",
    version="3.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Pydantic Schemas
class SimulatorStartRequest(BaseModel):
    sector: Optional[str] = "telecom"
    interval: Optional[int] = 5


class PrescriptiveRecourseRequest(BaseModel):
    industry: str
    customer_data: Dict[str, Any]
    churn_prob: float
    top_shap_drivers: List[Dict[str, Any]]


class SummarizeConsensusRequest(BaseModel):
    policy: Dict[str, Any]
    reviews: List[Dict[str, Any]]


# --- 1. HEALTH & METRICS ENDPOINTS ---

@app.get("/")
def read_root():
    return {
        "platform": "INSIGHT: Interpretable Network for Subscriber Intervention & Growth in High-churn Targets",
        "version": "3.0.0",
        "status": "Operational",
        "supported_sectors": ["telecom", "banking", "ecommerce"],
        "docs_url": "/docs"
    }


@app.get("/health")
@app.get("/api/health")
def get_health():
    """
    Returns service health status, server uptime, and warm inference engine latency.
    """
    uptime = round(time.time() - APP_START_TIME, 2)
    
    # Measure warm inference latency test
    sample_record = {"tenure": 6, "MonthlyCharges": 85.0, "Contract": "Month-to-month"}
    try:
        t0 = time.perf_counter()
        _ = model_service.explain_instance("telecom", sample_record)
        inference_latency_ms = round((time.perf_counter() - t0) * 1000, 2)
    except Exception:
        inference_latency_ms = 0.0

    return {
        "status": "healthy",
        "uptime_seconds": uptime,
        "inference_engine_latency_ms": inference_latency_ms,
        "firestore_connected": is_firestore_available(),
        "timestamp": datetime.now(timezone.utc).isoformat()
    }


# --- 2. MICRO-LATENCY TREESHAP INFERENCE ENDPOINTS ---

@app.post("/api/predict/{sector}")
async def predict_churn_with_shap(sector: str, request: Request):
    """
    Accepts customer feature dictionary payload.
    Returns predicted risk %, base risk %, risk tier, TreeSHAP waterfall values,
    and synthesized prescriptive recommendations in <35ms.
    """
    try:
        body = await request.json()
        # Accommodate both flat dict and nested { "customer_data": { ... } }
        data = body.get("customer_data", body) if isinstance(body, dict) else {}
        explanation = model_service.explain_instance(sector, data)
        return explanation
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Inference error: {e}")


# --- 3. STREAMING SIMULATOR CONTROL ENDPOINTS ---

@app.post("/api/simulator/start")
def start_simulator(req: SimulatorStartRequest):
    """
    Initiates background telemetry streamer for specified sector and interval (default 5s).
    Pushes synthesized Indian persona records with TreeSHAP explanations to Firestore.
    """
    try:
        res = simulator_service.start_streaming(
            sector=req.sector or "telecom",
            interval_seconds=req.interval or 5
        )
        return res
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to start simulator: {e}")


@app.post("/api/simulator/stop")
def stop_simulator():
    """
    Halts the active background telemetry streamer.
    """
    try:
        return simulator_service.stop_streaming()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to stop simulator: {e}")


@app.get("/api/simulator/status")
def get_simulator_status():
    """
    Returns live streamer status, active sector, configured interval,
    total emitted events, and the most recent customer event.
    """
    try:
        return simulator_service.get_status()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to retrieve simulator status: {e}")


@app.get("/api/simulator/feed")
def get_simulator_feed(limit: int = 50):
    """
    Returns the latest buffered telemetry events emitted by the simulator.
    Acts as a resilient real-time endpoint for the frontend.
    """
    try:
        events = simulator_service.get_recent_feed(limit=limit)
        return {
            "events": events,
            "count": len(events),
            "status": simulator_service.get_status()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch simulator feed: {e}")


# --- 4. PRESERVED LEGACY & COMPLEMENTARY ENDPOINTS ---

@app.get("/api/metrics/{industry}")
def get_industry_metrics(industry: str):
    """Returns cohort KPIs and global benchmark data."""
    try:
        return ml_service.get_metrics(industry)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal server error: {e}")


@app.get("/api/customers/{industry}")
def get_industry_customers(industry: str, limit: int = 50):
    """Returns sample cohort customers."""
    try:
        return ml_service.get_customers(industry, limit=limit)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/prescriptive-recourse")
async def generate_prescriptive_memo(req: PrescriptiveRecourseRequest):
    """Generates Gemini corporate retention plan."""
    try:
        memo = await generate_retention_strategy(
            industry=req.industry,
            customer_data=req.customer_data,
            churn_prob=req.churn_prob,
            top_shap_drivers=req.top_shap_drivers
        )
        return {
            "industry": req.industry,
            "churn_prob": req.churn_prob,
            "prescriptive_memo": memo
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prescriptive agent error: {e}")


@app.get("/api/cross-industry-overview")
def get_cross_industry_overview():
    """Returns cross-industry macro metrics."""
    try:
        return ml_service.get_cross_industry_overview()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/policies")
def list_policies(industry: Optional[str] = None):
    try:
        return simulation_service.get_policies(industry)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/policies/{policy_id}")
def get_policy(policy_id: str):
    policy = simulation_service.get_policy(policy_id)
    if not policy:
        raise HTTPException(status_code=404, detail="Policy not found")
    return policy


@app.post("/api/policies/{policy_id}/simulate")
async def simulate_policy_impact(policy_id: str, request: Request):
    try:
        body = await request.json()
        param_adjustments = body.get("param_adjustments", {})
        res = simulation_service.simulate_policy(policy_id, param_adjustments)
        return res
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/policies/{policy_id}/simulation-curves")
def get_policy_simulation_curves(policy_id: str):
    try:
        curves = simulation_service.get_simulation_curves(policy_id)
        return curves
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/summarize-consensus")
async def summarize_consensus(req: SummarizeConsensusRequest):
    try:
        summary = await summarize_consensus_with_gemini(req.policy, req.reviews)
        return summary
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Consensus synthesis error: {e}")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.app.main:app", host="0.0.0.0", port=8000, reload=True)
