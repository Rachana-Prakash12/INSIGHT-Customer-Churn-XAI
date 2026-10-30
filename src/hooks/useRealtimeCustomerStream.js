import { useState, useEffect } from "react";
import { SECTOR_CUSTOMER_PROFILES } from "../data/customerInspectorData";
import { normalizeCustomer } from "../utils/normalizeCustomer";

function resolveSectorKey(sector) {
  const s = String(sector || "telecom").toLowerCase().trim();
  if (s === "telco" || s === "telecom" || s === "telecommunications") return "telecom";
  if (s === "bank" || s === "banking") return "banking";
  if (s === "ecommerce" || s === "e-commerce" || s === "retail") return "ecommerce";
  return s;
}

export function useRealtimeCustomerStream(sector = "telecom") {
  const normSector = resolveSectorKey(sector);
  const rawProfiles =
    SECTOR_CUSTOMER_PROFILES[normSector] ||
    SECTOR_CUSTOMER_PROFILES.telecom ||
    [];
  const defaultProfiles = rawProfiles.map(normalizeCustomer);

  const [queue, setQueue] = useState(defaultProfiles);

  useEffect(() => {
    const freshProfiles = (
      SECTOR_CUSTOMER_PROFILES[normSector] ||
      SECTOR_CUSTOMER_PROFILES.telecom ||
      []
    ).map(normalizeCustomer);
    setQueue(freshProfiles);
  }, [normSector]);

  useEffect(() => {
    const interval = setInterval(() => {
      const pool =
        SECTOR_CUSTOMER_PROFILES[normSector] ||
        SECTOR_CUSTOMER_PROFILES.telecom ||
        [];
      if (pool.length === 0) return;

      const base = pool[Math.floor(Math.random() * pool.length)];
      const randomIdSuffix = Math.floor(1000 + Math.random() * 9000);
      const riskJitter = (Math.random() * 6 - 3).toFixed(1);

      const basePrefix = (base.id || "CUST").split("-")[0] || "CUST";
      const newRisk = Math.min(
        96,
        Math.max(45, Number((Number(base.predictedRisk || 75) + parseFloat(riskJitter)).toFixed(1)))
      );

      const rawNewCustomer = {
        ...base,
        id: `${basePrefix}-${randomIdSuffix}`,
        customerId: `${basePrefix}-${randomIdSuffix}`,
        predictedRisk: newRisk,
        timestamp: new Date().toISOString(),
        isNew: true,
      };

      const normalized = normalizeCustomer(rawNewCustomer);
      setQueue((prevQueue) => [normalized, ...prevQueue.slice(0, 19)]);
    }, 12000);

    return () => clearInterval(interval);
  }, [normSector]);

  return {
    queue,
    liveQueue: queue,
  };
}

export default useRealtimeCustomerStream;
