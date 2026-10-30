import { useEffect } from "react";

const SECTOR_CONFIG = {
  telecom: { color: "#0284C7", label: "Telecom" },
  banking: { color: "#059669", label: "Banking" },
  bank: { color: "#059669", label: "Banking" },
  ecommerce: { color: "#EA580C", label: "E-Commerce" },
  ecom: { color: "#EA580C", label: "E-Commerce" },
  retail: { color: "#EA580C", label: "E-Commerce" },
  all: { color: "#6366F1", label: "Global Command" },
  global: { color: "#6366F1", label: "Global Command" },
};

export function useDynamicFavicon(sector = "telecom") {
  useEffect(() => {
    const key = (sector || "").toLowerCase().trim();
    const config = SECTOR_CONFIG[key] || SECTOR_CONFIG.telecom;

    // Update document title
    document.title = `INSIGHT | ${config.label} Console`;

    // Construct dynamic SVG string with sector-colored iris and accent ring
    const svgString = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none">
        <circle cx="50" cy="50" r="48" fill="#070B14" />
        <path d="M 50 12 A 38 38 0 1 1 22 76" stroke="${config.color}" stroke-width="8" stroke-linecap="round" />
        <path d="M 50 24 A 26 26 0 1 0 74 62" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" stroke-opacity="0.9" />
        <polygon points="50,38 62,50 50,62 38,50" fill="${config.color}" />
        <circle cx="50" cy="50" r="4" fill="#FFFFFF" />
      </svg>
    `.trim();

    const encodedSvg = `data:image/svg+xml,${encodeURIComponent(svgString)}`;

    // Find or create favicon link tag
    let link = document.querySelector("link[rel*='icon']");
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      link.type = "image/svg+xml";
      document.head.appendChild(link);
    }
    link.href = encodedSvg;
  }, [sector]);
}

export default useDynamicFavicon;
