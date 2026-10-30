# INSIGHT: Interpretable Network for Subscriber Intervention & Growth in High-churn Targets

INSIGHT is a production-grade, enterprise explainable customer churn intelligence and prescriptive recourse platform. It unifies predictive machine learning, **TreeSHAP local/global attributions**, **multi-tenant Role-Based Access Control (RBAC)** via Firebase, and **Google Gemini Generative Prescriptive Retention Agents** across 3 core industries:
1. **Telecommunications:** Subscription & connectivity lifecycle monitoring
2. **Banking & FinTech:** Retail deposit preservation & relationship depth
3. **E-Commerce & Retail:** Shopper repurchase velocity & customer lifetime value

---

## 🏛️ System Architecture

```
INSIGHT Platform
├── backend/                                # FastAPI High-Performance Backend
│   ├── .env                                # GEMINI_API_KEY
│   ├── main.py                             # FastAPI REST endpoints & CORS
│   └── services/
│       ├── xai_service.py                  # TreeSHAP explainer, predictions & counterfactuals
│       └── gemini_service.py               # Google GenAI Prescriptive Agent
├── frontend/                               # React (Vite) + Tailwind CSS + Lucide Icons
│   ├── .env                                # Firebase credentials & backend API URL
│   ├── src/
│   │   ├── firebase.js                     # Modular Firebase Web SDK v10+
│   │   ├── context/
│   │   │   └── AuthContext.jsx             # Pure Firebase Auth & Firestore profile RBAC
│   │   ├── components/
│   │   │   ├── ProtectedRoute.jsx          # Strict RBAC route guard & 403 isolation
│   │   │   ├── Navbar.jsx                  # Monogram logo, sector switcher & role badge
│   │   │   ├── RiskGauge.jsx               # SVG Churn Risk Radial Gauge
│   │   │   ├── ShapWaterfall.jsx           # Local SHAP waterfall (+ push vs - buffer factors)
│   │   │   └── PrescriptiveTerminal.jsx    # Generative AI retention memo terminal
│   │   ├── pages/
│   │   │   ├── LandingPage.jsx             # Public-facing explanatory landing page (/)
│   │   │   ├── LoginPage.jsx               # Pure Firebase email/password console login (/login)
│   │   │   ├── Unauthorized.jsx            # 403 Forbidden RBAC violation interceptor
│   │   │   ├── Dashboard.jsx               # Dynamic 3-tab industry workspace (/dashboard/:id)
│   │   │   └── SuperAdminOverview.jsx      # Macro governance & analyst clearance panel
│   │   ├── App.jsx                         # App routes
│   │   └── main.jsx
├── models/                                 # Serialized Champion models & preprocessors
├── data/                                   # Real benchmark datasets (Telecom, Bank, E-Commerce)
└── requirements.txt                        # Backend dependencies
```

---

## 🔒 Strict Route Guarding & RBAC Architecture

1. **Public Routes:**
   - `/`: Public-facing Landing Page introducing INSIGHT architecture, core pillars, and industry coverage.
   - `/login`: Firebase Email & Password authentication gateway.
2. **Protected Routes:**
   - `/dashboard/:industry`: Strictly guarded by `ProtectedRoute`. Unauthenticated visitors are immediately redirected to `/login` with the intended destination preserved.
   - `/admin/overview`: Exclusively restricted to `SUPER_ADMIN` role.
3. **Multi-Tenant Isolation:**
   - `SUPER_ADMIN`: Cross-sector workspace switching across Telecommunications, Banking, and E-Commerce.
   - `INDUSTRY_ANALYST`: Locked strictly to their assigned domain. Parameter tampering (e.g. attempting `/dashboard/bank` while assigned to `telecom`) triggers an immediate **403 Forbidden** view.

---

## 🎨 Dynamic Industry Aesthetic System

The platform dynamically swaps brand styling based on the active sector:

| Industry Sector | Primary Accent | Secondary / Light | Surface / Background |
| :--- | :--- | :--- | :--- |
| **📡 Telecommunications** | `#0284C7` (Electric Cyan) | `#38BDF8` (Sky) | `#0F172A` / `#1E293B` |
| **🏦 Banking & FinTech** | `#059669` (Emerald) | `#10B981` (Mint) | `#022C22` / `#064E3B` |
| **🛍️ E-Commerce & Retail** | `#EA580C` (Sunset Coral) | `#FB923C` (Amber) | `#1C1917` / `#292524` |

---

## 🚀 Running the Platform

### 1. Backend Service (FastAPI)
```bash
# In churn/ directory with python venv activated
.venv\Scripts\uvicorn backend.main:app --host 0.0.0.0 --port 8000
```
Swagger API Documentation: [http://localhost:8000/docs](http://localhost:8000/docs)

### 2. Frontend Console (React + Vite)
```bash
cd frontend
npm run dev -- --host --port 5173
```
Public Landing Page: [http://localhost:5173](http://localhost:5173)
Console Login: [http://localhost:5173/login](http://localhost:5173/login)
