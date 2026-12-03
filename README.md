<div align="center">
  <img src="client/public/assets/motobond-logo.svg" alt="Motobond Industries" width="280" />

  <h3>Automotive Adhesive Tape Catalog &amp; Roll-Level Inventory Management Platform</h3>

  <p>
    A full-stack <strong>MERN</strong> B2B showcase, customer enquiry system, and transactional roll-level inventory platform built for Tier 1 and Tier 2 automotive suppliers.
  </p>

  <p>
    <img src="https://img.shields.io/badge/MongoDB-Replica%20Set%20%2F%20Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" />
    <img src="https://img.shields.io/badge/Express-5.x-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express 5" />
    <img src="https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 19" />
    <img src="https://img.shields.io/badge/Node.js-%E2%89%A522.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js" />
    <img src="https://img.shields.io/badge/Vite-7-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
    <img src="https://img.shields.io/badge/Playwright-13%20E2E%20Passing-2EAD33?style=for-the-badge&logo=playwright&logoColor=white" alt="Playwright" />
  </p>

  <p>
    <a href="https://motobond-mernstack-project.vercel.app"><strong>🌐 Live Website</strong></a> ·
    <a href="https://motobond-mernstack-project.vercel.app/employee"><strong>👷 Employee Portal</strong></a> ·
    <a href="https://motobond-mernstack-project.vercel.app/admin/dashboard"><strong>🛡️ Admin Dashboard</strong></a> ·
    <a href="https://motobond-api-ld0m.onrender.com/api/health"><strong>💚 API Health</strong></a>
  </p>
</div>

---

<p align="center">
  <img src="client/public/assets/hero-tape-rolls.webp" alt="Motobond Industries Automotive Adhesive Tape Rolls" width="100%" />
</p>

---

## 📌 Overview

**Motobond Industries** manages ~200 automotive adhesive tape SKUs across multiple vendors and tracks physical inventory down to **each individual tape roll** in metres:

- Receive bulk rolls from vendors (e.g., `5 rolls × 100 m = 500 m`) with unique generated roll IDs (`MT-ROLL-…`).
- Cut exact operational lengths from a specific roll (`100 m → 35 m cut → 65 m remaining`) inside atomic MongoDB transactions that prevent concurrent over-cutting.
- Track partial and full damage independently while excluding damaged tape from usable inventory totals.
- Provide direct, credential-free access to both the **Employee Portal** (`/employee`) and **Admin Portal** (`/admin/dashboard`).

---

## 🌐 Live Deployment

| Service | Platform | Endpoint |
|---|---|---|
| **Public B2B Website** | Vercel | https://motobond-mernstack-project.vercel.app |
| **Employee Workspace** | Vercel | https://motobond-mernstack-project.vercel.app/employee |
| **Admin Dashboard** | Vercel | https://motobond-mernstack-project.vercel.app/admin/dashboard |
| **REST API & Health Check** | Render + MongoDB Atlas | https://motobond-api-ld0m.onrender.com/api/health |

---

## ✨ Key Modules & Features

### 1. 🏭 Company Landing Page (`/`)
- **Automotive Tape Families**: 5 core product families with dedicated detail pages (`/products/:slug`), specifications, and representative WebP imagery.
- **Six Operating Conditions**: Scroll-driven showcase with smooth photo dissolve transitions across `Heat`, `Cold`, `Vibration`, `Moisture`, `Chemicals`, and `UV Exposure`.
- **Industries & Capabilities**: Tier 1 / Tier 2 assembly applications, technical capabilities, and attributed reference data (`3M` / `tesa`).
- **Enquiry Workflow**: Validated quote/contact form (`/contact`) with UUID v4 `Idempotency-Key` deduplication persisted to MongoDB.
- **SEO & Performance**: Route-level `<title>`, Open Graph tags, canonical URLs, `robots.txt`, dynamic `sitemap.xml`, `noindex` on internal portals, and code-split lazy routes.

<details>
<summary><strong>📸 Product Families &amp; Operating Conditions Gallery</strong></summary>
<br />

| Acrylic Foam Tape | Wire Harness Tape | Paint Masking Tape | Sealing &amp; Damping | Surface Protection |
|---|---|---|---|---|
| <img src="client/public/assets/motobond/bond.webp" alt="Acrylic Foam Tape" width="160" /> | <img src="client/public/assets/motobond/wrap.webp" alt="Wire Harness Tape" width="160" /> | <img src="client/public/assets/motobond/mask.webp" alt="Paint Masking Tape" width="160" /> | <img src="client/public/assets/motobond/seal.webp" alt="Sealing & Damping Tape" width="160" /> | <img src="client/public/assets/motobond/protect.webp" alt="Surface Protection Film" width="160" /> |

| Heat | Cold | Vibration | Moisture | Chemicals | UV Exposure |
|---|---|---|---|---|---|
| <img src="client/public/assets/conditions/heat.webp" alt="Heat" width="130" /> | <img src="client/public/assets/conditions/cold.webp" alt="Cold" width="130" /> | <img src="client/public/assets/conditions/vibration.webp" alt="Vibration" width="130" /> | <img src="client/public/assets/conditions/moisture.webp" alt="Moisture" width="130" /> | <img src="client/public/assets/conditions/chemicals.webp" alt="Chemicals" width="130" /> | <img src="client/public/assets/conditions/uv.webp" alt="UV Exposure" width="130" /> |

</details>

### 2. 👷 Employee Portal (`/employee`)
- **Inventory & Roll Inspector**: Search 200+ SKUs by name or code, filter by category, and inspect individual physical roll balances (`AVAILABLE`, `PARTIALLY_USED`, `DEPLETED`, `DAMAGED`).
- **Receive Stock**: Record vendor purchases and automatically generate unique roll IDs and receipt movements.
- **Tape Cutting & Damage Reporting**: Real-time remaining length preview, validation against over-cutting, and separate damaged-metre logging.
- **Stock History & Notifications**: Filterable ledger movements (`STOCK_RECEIVED`, `STOCK_CUT`, `STOCK_DAMAGED`, `STOCK_ADJUSTED`) and live low-stock/activity notifications.

### 3. 🛡️ Admin Portal (`/admin/dashboard`)
- **Executive Dashboard**: Real-time KPIs derived directly from roll balances — total products, usable rolls, remaining metres, damaged metres, inventory valuation, and low-stock count.
- **Product Master Management**: Create, edit, and deactivate tape SKUs (width, thickness, brand, standard roll length, purchase/selling price, and minimum stock threshold in metres).
- **Vendor Management**: Add/edit suppliers, toggle active status, and inspect vendor-wise purchase history.
- **Stock Adjustments & Enquiries**: Reason-tracked balance corrections and customer enquiry queue filtering.

---

## 🏗️ Architecture & Tech Stack

```mermaid
flowchart LR
  Browser["React 19 + Vite SPA\n(Vercel)"] -->|"/api/* same-origin rewrite"| API["Express 5 REST API\n(Render / Node ≥ 22.12)"]
  API -->|"ACID Transactions &amp; Aggregations"| DB[("MongoDB Atlas\nReplica Set")]
```

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, React Router 7, Vite 7, Tailwind CSS 4, Framer Motion, Lucide React, React Hook Form, Zod |
| **Backend** | Node.js (≥ 22.12), Express 5, Mongoose 9, Helmet, Express Rate Limit, Express Validator, Morgan |
| **Database** | MongoDB Replica Set / Atlas (multi-document ACID transactions & idempotent `Operation` ledger) |
| **Testing & QA** | Node native test runner (`node --test`), `mongodb-memory-server-core`, Playwright E2E suite |
| **Hosting** | Render (Backend Web Service via [`render.yaml`](render.yaml)) & Vercel (Frontend + `/api` Proxy via [`vercel.json`](vercel.json)) |

---

## 🚀 Local Setup & Execution

### Option A — One-Command Local Demo (Recommended)
Starts an isolated local MongoDB 8 replica set (port `27180`, stored in `.motobond-demo/`), seeds **200 sample inventory SKUs**, 4 vendors, rolls, and movements, and launches both the API (`4000`) and Vite frontend (`5173`):

```sh
npm ci
npm run demo
```

Or run API and frontend in separate terminals:
```sh
npm run demo:api          # MongoDB replica set + seeded Express API on http://127.0.0.1:4000
npm run dev -w client     # Vite dev server on http://127.0.0.1:5173
```

- **Website**: http://127.0.0.1:5173/
- **Employee Portal**: http://127.0.0.1:5173/employee
- **Admin Dashboard**: http://127.0.0.1:5173/admin/dashboard
- **API & DB Health**: http://127.0.0.1:4000/api/health

---

### Option B — Connect Your Own MongoDB / Atlas Replica Set
1. Copy [`.env.example`](.env.example) to `.env` and configure:
   ```env
   MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/motobond_demo?retryWrites=true&w=majority
   JWT_SECRET=<at-least-32-byte-hex-secret>
   ```
   *(Stock writes require a MongoDB replica set or sharded cluster supporting transactions.)*
2. Start development servers:
   ```sh
   npm run dev
   ```
3. Optional — seed 200 sample inventory SKUs into a dedicated demo database:
   ```sh
   npm run seed:demo
   ```

---

## 🧪 Build & Automated Tests

```sh
# 1. Production frontend build (outputs to client/dist)
npm run build

# 2. Server unit & HTTP integration tests
npm test

# 3. Full server + MongoDB replica-set transaction tests
TEST_MONGODB_URI="mongodb://127.0.0.1:27017/motobond_test?replicaSet=rs0" npm test

# 4. End-to-end Playwright browser tests (13 specs across desktop & mobile)
npm run test:browser
```

---

## ☁️ Production Deployment (Render + Vercel)

1. **Backend on Render** ([`render.yaml`](render.yaml)):
   - Build: `npm ci --omit=dev` · Start: `npm start` · Health Check: `/api/health`
   - Environment variables: `NODE_ENV=production`, `HOST=0.0.0.0`, `TRUST_PROXY_HOPS=1`, `MONGODB_URI`, `JWT_SECRET`, `PUBLIC_SITE_URL`, `CLIENT_ORIGIN`
2. **Frontend on Vercel** ([`vercel.json`](vercel.json)):
   - Build: `npm run build` · Output: `client/dist`
   - Rewrites `/api/:path*` to the Render API so requests remain same-origin, with SPA fallback routing to `/index.html`.

---

## 🤖 Brief Documentation of AI Tools & Prompts Used

> Full log available in [**`docs/ai-usage.md`**](docs/ai-usage.md).

- **AI Tools Used**:
  - **Antigravity (AI Coding Agent)**: Architecture design, Mongoose transactional roll ledger (`receive`, `changeStock`, idempotency keys), Express 5 REST API, React 19 UI/UX, Playwright E2E suite, Render/Vercel setup, and production debugging.
  - **AI Image Generation**: Automotive adhesive tape product photography and the 6 operating-condition WebP photos (`heat`, `cold`, `vibration`, `moisture`, `chemicals`, `uv`).
- **Representative Prompts Used**:
  1. *Domain & Roll Ledger*: Designing ~200 tape SKUs with per-roll metre tracking (`100 m → 35 m cut → 65 m remaining`), multi-vendor receipts, and atomic MongoDB transactions that block over-cutting.
  2. *B2B Landing Site & Smooth Transitions*: Replacing SVG illustrations in the 6 operating conditions with optimized WebP photography and smooth zero-flash CSS dissolve transitions.
  3. *Direct-Access Portals*: Configuring credential-free direct access for both `/employee` and `/admin/dashboard` with real-time valuation, low-stock alerts, and audit history.
  4. *Cloud Deployment & Verification*: Wiring MongoDB Atlas, Render API, and Vercel `/api` proxy rewrites and validating all 3 server tests and 13 Playwright E2E tests.

---

## 📚 Additional Documentation

- [REST API Reference & Examples](docs/api.md)
- [Database Schema, Transactions & Seed Data](docs/database.md)
- [Engineering Audit & Sprint Plan](docs/engineering.md)
- [Requirements Traceability Matrix](docs/traceability.md)
- [Product Photography Guide](docs/product-photography.md)
- [AI Tools & Prompts Documentation](docs/ai-usage.md)
