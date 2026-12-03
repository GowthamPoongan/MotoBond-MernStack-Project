# Motobond Industries

The public automotive tape catalogue, employee stock workspace and admin workspace share an Express API and MongoDB database. The frontend uses React and Vite.

## Run the assignment demo

Install Node.js 22.12 or later and run `npm ci`. From the repository root, run `npm run demo` to start both services, or start each command below in a separate terminal.

| Terminal | Command |
|---|---|
| Demo API and MongoDB | `npm run demo:api` |
| Vite frontend | `npm run dev -w client` |

- [Company website](http://127.0.0.1:5173/)
- [Employee workspace](http://127.0.0.1:5173/employee/)
- [Admin workspace](http://127.0.0.1:5173/admin/)
- [API and database health](http://127.0.0.1:4000/api/health)

The first run may download MongoDB. The runner starts a local replica set on port 27180, stores data under the ignored `.motobond-demo/` folder, and starts the API on port 4000. The seed provides 200 fictional inventory SKUs by default, plus the five public tape families. Set `DEMO_PRODUCT_COUNT` in the shell before launch to change the seed size. Rerunning the seed keeps existing stock history.

Both assignment workspaces open without credentials. Anyone who can reach the enabled demo API can change stock and read enquiry records. Run it on loopback or an isolated network with fictional data. Production disables demo API access by default.

## Use your own MongoDB instance

1. Copy `.env.example` to `.env`. Set `MONGODB_URI` to a MongoDB replica-set or sharded-cluster URI and generate `JWT_SECRET` using the command in the example. Stock writes require transactions.
2. Run `npm run dev`. Check `/api/health` on port 4000 for database connectivity.
3. To add fictional inventory, run `npm run seed:demo` against a dedicated demo database. The public catalogue initializes automatically.

The existing authenticated tools are available at `/employee/account` and `/admin/account`. To provision an account, set `MOTOBOND_NEW_USER_PASSWORD` to a unique password of 12–72 UTF-8 bytes, run the relevant command, then clear the variable.

```sh
npm run create-user -- admin admin@your-company.example "Administrator"
npm run create-user -- employee employee@your-company.example "Employee Name" EMP-001
```

## Build and test

- `npm run build` builds the production frontend in `client/dist`.
- `npm test` runs the API suite. Set `TEST_MONGODB_URI` to a disposable replica set to include database integration tests. These tests create and drop uniquely named databases.
- `npm run test:browser` runs Playwright tests against a separate seeded replica set. Build first. The default channel is locally installed Chrome. Set `PLAYWRIGHT_CHANNEL` to use another installed Playwright channel.

## Deploy the public site

Build the frontend, then run `npm start` from the same checkout. Express serves the website and API on one origin. Configure `NODE_ENV=production`, an HTTPS `PUBLIC_SITE_URL`, a strong `JWT_SECRET`, and `MONGODB_URI`. Credential-free staff demos are disabled in production. Use the authenticated staff account routes on deployed instances.

| Setting | Purpose |
|---|---|
| `HOST`, `PORT`, `TRUST_PROXY_HOPS` | Network bind, HTTP port, and trusted proxy hops. Match the actual hosting topology. |
| `CLIENT_ORIGIN`, `PUBLIC_SITE_URL` | Allowed client origin and public origin for metadata, robots and sitemap. |
| `VITE_CONTACT_EMAIL` | Optional approved footer email. Configure before building. |
| `VITE_GA_MEASUREMENT_ID` | Optional Google Analytics measurement ID. Configure at build and runtime. |
| `GOOGLE_SITE_VERIFICATION` | Optional Search Console verification token at runtime. |
| `ENABLE_DEMO_PORTALS` | Enable credential-free workspaces for the local sample database. The demo runner sets it; production always refuses it. |

Enquiries are stored in MongoDB for follow-up. Product imagery is illustrative. The 3M and tesa figures are attributed manufacturer examples.

## Project documentation

- [Engineering audit and sprint plan](docs/engineering.md)
- [Requirements traceability](docs/traceability.md)
- [REST API and examples](docs/api.md)
- [Database, transactions and seed data](docs/database.md)
