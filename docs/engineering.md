# Motobond Industries engineering record

## Baseline audit

React Router and Vite serve the public homepage, catalogue and two account portals. Express serves the built SPA, authenticates existing accounts and exposes public products, editable content and idempotent enquiries. Mongoose manages five collections. A sibling motion preview contains earlier artwork and a Figma import reference. There was no Git history, configured database URI or responding local MongoDB listener at audit time.

The homepage implements the approved tagline, artwork, mobile crop, application links, six illustrated conditions, desktop progress, responsive catalogue, enquiry selection and conditional contact email. Enquiry errors propagate from the API. Public reads fall back to the approved starter catalogue. Existing portals handle accounts, announcements, catalogue edits and enquiry status. Catalogue PATCH originally required a complete record. Deep links beyond the four SPA routes returned 404 in production.

Physical stock, vendor prices, purchase items, roll identities, movement audit, valuation, thresholds, search and inventory pagination were absent. The original dashboard counts enquiries and products only. Existing access control conflicts with the assignment's direct-access portal requirement. The new assignment workspace should run in an isolated demo environment. Public stock-changing endpoints allow anyone with access to change stock. Protect them with authentication and role-based authorization before real production use.

## Traceability and sprint acceptance

|Sprint and priority|UI and requirements|API and collections|Business rules and acceptance|
|---|---|---|---|
|1 Critical, stock ledger|Receipt, cut, damage, adjustment forms and roll detail|Purchases, cuts, damage and movements backed by products, vendors, purchases, rolls and stock movements|Receive five × 100 m, cut 35 then 15, reject 60 and nonpositive cuts. Validate active references. Rollback on failure, serialize competing writes and replay requests safely.|
|2 High, employee operations|Direct employee overview, searchable inventory, product detail, receipt, cutting and history|Inventory lists, roll detail, vendor lists and movement history|Search by name/SKU, filter category, paginate, separate damaged metres and count only positive usable rolls. Persist on reload.|
|3 High, administration|Direct admin dashboard, product creation and editing, vendors, purchase history, alerts, inventory and movement monitoring|Product and vendor CRUD, inventory valuation, low-stock and dashboard endpoints|Enforce unique SKU and vendor code, preserve vendor history, compare metres to threshold and flag incomplete purchase costs.|
|4 Public site|About, catalogue, slug detail, industries, capabilities and contact; retain all homepage interactions|Public catalogue, content and enquiries|Deep links render, product enquiry keeps its selection, optional phone, DB outage reports failure.|
|5 Release and QA|Responsive states, keyboard navigation and confirmation of stock mutations|Seed, indexes, sitemap, metadata, robots, optional analytics and Search Console|Run seed twice, compare counts, test errors and concurrency on a replica set, build the client, verify deployment separately.|

Inputs still needed for a real public release include approved public origin, company contact information, optional tracking identifiers and production credentials. All seeded vendors, products and purchases are fictional. AI assistance was used to audit the supplied MERN checkout and implement the supplied role, receipt, cutting, damage, reporting and preservation requirements. The earlier homepage used generated illustrative imagery.
