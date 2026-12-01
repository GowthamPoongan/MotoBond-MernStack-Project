# Motobond Industries

A React/Vite landing page built from the approved Motobond design, paired with an Express REST API and MongoDB. The original browser preview remains in its sibling folder. The React app reuses its tape-roll and carton artwork, motion sequence, copy, product families, and manufacturer references.

## Run locally

1. Install Node.js 22.12 or newer and start a local MongoDB instance, or have a MongoDB Atlas URI ready.
2. Run npm install (or npm ci when installing from the lockfile).
3. Copy .env.example to .env. Set MONGODB_URI and generate a JWT_SECRET using the command in that file.
4. Run npm run dev. Open http://127.0.0.1:5173. The Express API uses port 4000 by default.
5. Check /api/health to confirm database connectivity. When connected, the first startup seeds the five catalog families and initial company copy without replacing existing values.

Without MongoDB, development mode can render the original landing page content. Database-backed actions return a service-unavailable response until the database is configured and the API is restarted.

## Portal accounts

Employee and Admin accounts are provisioned through the local CLI. There is no public registration and no default password. Set the MOTOBOND_NEW_USER_PASSWORD environment variable to a unique password of at least 12 characters and at most 72 UTF-8 bytes. Run:

    npm run create-user -- admin admin@your-company.example "Administrator"
    npm run create-user -- employee employee@your-company.example "Employee Name" EMP-001

Use the intended password separately for each account. Remove the provisioning variable after use. Employee accounts sign in at /employee. Admin accounts sign in at /admin. Admins manage enquiries, edit or deactivate catalog entries, and update landing-page copy and the employee announcement. Enquiries are saved in MongoDB for administrative follow-up. Email delivery is outside this implementation.

## Build and test

- npm run build compiles the React production bundle.
- npm test checks HTTP error handling. Set TEST_MONGODB_URI to a suitable test MongoDB server to run the integration cases. The tests create and remove a uniquely named temporary database.
- npm start serves the REST API and the built frontend from the same origin.
- For production set NODE_ENV=production, an HTTPS PUBLIC_SITE_URL, a strong JWT_SECRET, and a MongoDB connection string. Rebuild with PUBLIC_SITE_URL present so the build emits the XML sitemap and canonical/Open Graph metadata. Keep the server and browser under the same origin. Set HOST=0.0.0.0 only if your deployment platform requires an external bind, and configure the explicit TRUST_PROXY_HOPS value for the actual proxy topology.

## Files

- client/src/components contains navigation, visual sections, catalog and enquiry form.
- client/src/pages/Portal.jsx contains the authenticated portal screens.
- server/src contains Express routes, Mongoose models, authentication, and account provisioning.
- shared contains the approved copy and first-run catalog records.
- client/public/assets contains the SVG logo and the WebP artwork reused from the approved design.

The 3M and tesa numbers are attributed manufacturer examples. The five initial catalog categories are editable. The homepage uses illustrative imagery for the operating conditions and as a fallback for those catalog families. Set `VITE_CONTACT_EMAIL` to a verified public address to show it in the footer.
