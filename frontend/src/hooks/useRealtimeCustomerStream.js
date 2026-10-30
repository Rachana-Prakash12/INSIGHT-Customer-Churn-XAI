import { useState, useEffect, useRef } from "react";
import { SECTOR_CUSTOMER_PROFILES } from "../data/customerInspectorData";
import { normalizeCustomer } from "../utils/normalizeCustomer";

function resolveSectorKey(sector) {
  const s = String(sector || "telecom").toLowerCase().trim();
  if (s === "telco" || s === "telecom" || s === "telecommunications") return "telecom";
  if (s === "bank" || s === "banking") return "banking";
  if (s === "ecommerce" || s === "e-commerce" || s === "retail") return "ecommerce";
  return s;
}

// Authentic Indian names pool for realistic dynamic streaming
const INDIAN_FIRST_NAMES = [
  "Aditya", "Rohan", "Pooja", "Vikram", "Sunita", "Ananya", "Pradeep", "Karthik",
  "Siddharth", "Meera", "Aisha", "Rahul", "Tarun", "Divya", "Deepak", "Sneha",
  "Abhishek", "Kavita", "Gautam", "Manjunath", "Ritu", "Varun", "Priya", "Naveen",
  "Suresh", "Lakshmi", "Harish", "Savitri", "Nikhil", "Arjun", "Rajesh", "Swati"
];

const INDIAN_LAST_NAMES = [
  "Sundaram", "Venkatesh", "Kulkarni", "Malhotra", "Deshpande", "Narayanan", "Krishnan",
  "Sen", "Gowda", "Singhania", "Chandra", "Chawla", "Padmini", "Nambiar", "Reddy",
  "Pillai", "Shastri", "Bhattacharya", "Sethi", "Verma", "Nair", "Mukherjee",
  "Deshmukh", "Sharma", "Saxena", "Hegde", "Bannerjee", "Rao", "Shettigar", "Patil"
];

function generateRandomIndianName() {
  const first = INDIAN_FIRST_NAMES[Math.floor(Math.random() * INDIAN_FIRST_NAMES.length)];
  const last = INDIAN_LAST_NAMES[Math.floor(Math.random() * INDIAN_LAST_NAMES.length)];
  return `${first} ${last}`;
}

function getSectorPrefix(sector) {
  if (sector === "banking") return "BNK";
  if (sector === "ecommerce") return "ECOM";
  return "TEL";
}

/**
 * Automated Real-time Customer Telemetry Stream Hook
 * Ingests simulated subscriber telemetry dynamically every 10–15 seconds.
 * Cycles through the rich archetype pool without repeating the last 4 displayed cases.
 * Generates realistic, unique Indian names, IDs (TEL-XXXX, BNK-XXXX, ECOM-XXXX), and dynamic timestamps.
 *
 * @param {string} sector - Active industry sector ('telecom' | 'banking' | 'ecommerce')
 * @returns {{ queue: Array, liveQueue: Array }}
 */
export function useRealtimeCustomerStream(sector = "telecom") {
  const normSector = resolveSectorKey(sector);
  const rawProfiles =
    SECTOR_CUSTOMER_PROFILES[normSector] ||
    SECTOR_CUSTOMER_PROFILES.telecom ||
    [];
  const defaultProfiles = rawProfiles.map(normalizeCustomer);

  const [queue, setQueue] = useState(defaultProfiles);

  // Track the last 4 archetype IDs or indices to prevent immediate repetition
  const recentArchetypeIdsRef = useRef([]);

  // Sync queue when sector changes
  useEffect(() => {
    const freshProfiles = (
      SECTOR_CUSTOMER_PROFILES[normSector] ||
      SECTOR_CUSTOMER_PROFILES.telecom ||
      []
    ).map(normalizeCustomer);
    setQueue(freshProfiles);
    recentArchetypeIdsRef.current = [];
  }, [normSector]);

  useEffect(() => {
    let timeoutId;

    const scheduleNextTick = () => {
      // Dynamic interval between 10 and 15 seconds (10000ms - 15000ms)
      const nextDelay = Math.floor(10000 + Math.random() * 5000);

      timeoutId = setTimeout(() => {
        const pool =
          SECTOR_CUSTOMER_PROFILES[normSector] ||
          SECTOR_CUSTOMER_PROFILES.telecom ||
          [];
        if (pool.length === 0) {
          scheduleNextTick();
          return;
        }

        // Filter pool to exclude last 4 displayed cases
        const availablePool = pool.filter(
          (item) => !recentArchetypeIdsRef.current.includes(item.id || item.archetype)
        );

        // Fallback to full pool if all filtered out
        const candidatePool = availablePool.length > 0 ? availablePool : pool;
        const base = candidatePool[Math.floor(Math.random() * candidatePool.length)];

        // Update recent history queue (max 4)
        const archetypeKey = base.id || base.archetype || base.name;
        recentArchetypeIdsRef.current = [archetypeKey, ...recentArchetypeIdsRef.current.slice(0, 3)];

        // Generate realistic Indian name and ID with sector-specific prefix
        const prefix = getSectorPrefix(normSector);
        const randomIdNumber = Math.floor(1000 + Math.random() * 9000);
        const uniqueId = `${prefix}-${randomIdNumber}`;
        const authenticName = generateRandomIndianName();

        // Moderate risk jitter (+/- 2.5%)
        const riskJitter = (Math.random() * 5 - 2.5).toFixed(1);
        const newRisk = Math.min(
          96,
          Math.max(45, Number((Number(base.predictedRisk || 75) + parseFloat(riskJitter)).toFixed(1)))
        );

        // Realistic charge variation (+/- 5%)
        let adjustedMonthlyCharges = base.monthlyCharges;
        if (adjustedMonthlyCharges && adjustedMonthlyCharges > 0) {
          const chargeJitter = (Math.random() * 0.1 - 0.05);
          adjustedMonthlyCharges = Math.round(adjustedMonthlyCharges * (1 + chargeJitter));
        }

        let adjustedBalance = base.balance;
        if (adjustedBalance && adjustedBalance > 0) {
          const balanceJitter = (Math.random() * 0.1 - 0.05);
          adjustedBalance = Math.round(adjustedBalance * (1 + balanceJitter));
        }

        const rawNewCustomer = {
          ...base,
          id: uniqueId,
          customerId: uniqueId,
          name: authenticName,
          customerName: authenticName,
          monthlyCharges: adjustedMonthlyCharges,
          balance: adjustedBalance,
          predictedRisk: newRisk,
          timestamp: new Date().toISOString(),
          isNew: true,
        };

        const normalized = normalizeCustomer(rawNewCustomer);

        setQueue((prevQueue) => [normalized, ...prevQueue.slice(0, 19)]); // Keep latest 20 accounts

        // Schedule next random tick
        scheduleNextTick();
      }, nextDelay);
    };

    scheduleNextTick();

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [normSector]);

  return {
    queue,
    liveQueue: queue, // Dual export for seamless interoperability
  };
}

export default useRealtimeCustomerStream;
