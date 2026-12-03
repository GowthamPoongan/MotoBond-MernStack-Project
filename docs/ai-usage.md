# AI Tools & Prompts Documentation

This document summarizes the AI tools, prompt engineering patterns, and verification practices used to design, build, test, and deploy the **Motobond Industries** Automotive Adhesive Tape Catalog & Roll-Level Inventory Management System.

---

## 1. AI Tools Used

| Tool / Capability | Role in Project | Scope of Contribution |
|---|---|---|
| **Antigravity (AI Coding Agent)** | Full-stack engineering & QA | Express 5 REST API, Mongoose schemas & ACID transactions, React 19 UI components, responsive CSS, Playwright E2E tests, Render/Vercel deployment setup, and live debugging |
| **AI Image Generation** | Visual & product photography | Cohesive WebP photography for the hero, 5 automotive tape families, and 6 operating conditions (`heat`, `cold`, `vibration`, `moisture`, `chemicals`, `uv`) |

---

## 2. Key Prompts & Engineering Outcomes

### Phase 1 — Domain Modeling & Transactional Roll Ledger
- **Prompt Summary**: *"Design a MERN inventory system for an automotive adhesive tape supplier (Motobond Industries) with ~200 tape SKUs. Track individual physical rolls by unique ID and remaining length in metres (e.g., 100 m roll cut by 35 m -> 65 m remaining), support multiple vendors per product, enforce atomic MongoDB transactions so concurrent cuts cannot overdraw a roll, and exclude damaged stock from usable inventory."*
- **Outcome**:
  - Built normalized Mongoose models (`Product`, `Vendor`, `Purchase`, `Roll`, `Movement`, `Operation`) with unique indexes in [`server/src/inventory/models.js`](../server/src/inventory/models.js).
  - Implemented `transact()`, `receive()`, and `changeStock()` with MongoDB sessions, conflict retries, and `Idempotency-Key` replay protection in [`server/src/inventory/service.js`](../server/src/inventory/service.js).

### Phase 2 — Public B2B Website, SEO & Responsive UI
- **Prompt Summary**: *"Create a clean, modern B2B landing site for Motobond Industries featuring the 5 tape families, 6 operating conditions with smooth transitions, industries served, capabilities, enquiry persistence, dynamic Open Graph metadata, `robots.txt`, and `sitemap.xml` across desktop, tablet, and mobile."*
- **Outcome**:
  - Built lazy-loaded public routes (`/`, `/products`, `/products/:slug`, `/industries`, `/capabilities`, `/about`, `/contact`) with dynamic per-route metadata in [`client/src/public-site/PublicSite.jsx`](../client/src/public-site/PublicSite.jsx) and [`server/src/site.js`](../server/src/site.js).
  - Replaced cartoon SVGs in the 6-condition story section with real WebP photography and a zero-flash CSS dissolve transition in [`ConditionArt.tsx`](../client/src/public-site/components/art/ConditionArt.tsx) and [`AssemblyStory.tsx`](../client/src/public-site/components/sections/AssemblyStory.tsx).

### Phase 3 — Direct-Access Employee & Admin Portals
- **Prompt Summary**: *"Give direct, credential-free access to both the Employee Portal (`/employee`) and Admin Portal (`/admin/dashboard`). Include stock receipt, roll cutting, damage reporting, stock adjustments, product & vendor CRUD, low-stock alerts, inventory valuation, and stock movement history."*
- **Outcome**:
  - Enabled direct workspace access on frontend routes and API middleware ([`demo-access.js`](../server/src/demo-access.js), [`DemoAccess.jsx`](../client/src/DemoAccess.jsx)).
  - Implemented unified responsive workspace layouts with search, category filters, roll inspector drawer, and interactive movement charts.

### Phase 4 — Deployment, Health Checks & Automated Verification
- **Prompt Summary**: *"Check MongoDB Atlas connectivity and `/api/health`, configure GitHub -> Render (backend) + Vercel (frontend) deployment with `/api` proxy rewrites, diagnose 403/404 production issues, and verify all server and Playwright browser tests."*
- **Outcome**:
  - Added [`render.yaml`](../render.yaml) and [`vercel.json`](../vercel.json) with same-origin `/api/:path*` proxy rewrites and SPA routing.
  - Verified **3/3** Node integration tests (`server/test/`) against a real MongoDB replica set and **13/13** Playwright E2E browser tests (`qa/platform.spec.js`).

---

## 3. Token Efficiency & Human Verification Practices

1. **Targeted Context & Modular Edits**: Kept prompts scoped to specific modules and components rather than regenerating whole files, minimizing token usage.
2. **Schema & Transaction Invariants**: Every stock write validates inputs with strict boundary checks and validates output payloads before committing.
3. **End-to-End Verification**: Every AI-assisted change was verified with production builds (`npm run build`), Node replica-set integration tests (`npm test`), and automated Chrome E2E tests (`npm run test:browser`).
