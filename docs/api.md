# REST API

All paths below follow /api. Send JSON. Lists use page (one-based, default 1) and limit (1–250, default 25), returning {"items":[],"total":0,"page":1,"pages":0}. Search uses q. A successful creation returns 201. Reads and PATCH return 200. Missing records return 404, conflicts 409, invalid inputs 422 and unavailable databases 503. Errors include a message. Legacy catalogue GET without query parameters returns {"items":[...]}, as expected by the public homepage.

Successful inventory and public catalogue, content and enquiry responses are checked against their JSON schemas. A response that violates its schema returns a generic 500. New stock transaction responses are checked before commit so a response validation failure rolls back the inventory write.

## Records and reporting

In the examples, P, V, B and M stand for an actual product, vendor, purchase and movement MongoDB ObjectId. R stands for the physical roll ID returned by a receipt. Sample numbers illustrate response fields. Responses also contain document identifiers and timestamps.

|Request example|Response example or shape|
|---|---|
|GET /health|{"ok":true,"database":"connected"} or HTTP 503|
|GET /products|Active public catalogue in items. Inventory-only demo SKUs are excluded.|
|GET /products?q=DEMO-0001&active=true&page=1|Paged products including matching inventory SKUs. Optional category filter.|
|GET /products/P|Product document containing sku, name, description, category, slug, minimumStock and status.|
|POST /products with {"sku":"DEMO-X","name":"Foam tape","slug":"demo-x","category":"BOND","description":"Example trim tape","minimumStock":80}|201 product with generated _id. Created as an inventory SKU.|
|PATCH /products/P with {"minimumStock":110}|Updated product with minimumStock 110. isActive maps to the existing catalogue status field.|
|PATCH /products/P/deactivate with {}|Updated product with status inactive. Stock and history are retained.|
|GET /catalog/wire-harness-tape|Public product details for an active catalogue slug.|
|GET /vendors?q=DEMO|Vendor page. Optional active=true or false.|
|GET /vendors/V|Vendor document with vendorCode, vendorName and isActive.|
|POST /vendors with {"vendorCode":"DEMO-X","vendorName":"Demo Materials"}|201 vendor document.|
|PATCH /vendors/V with {"contactPerson":"Demo buyer","isActive":true}|Updated vendor.|
|GET /vendors/V/purchases?q=INV-1|Paged purchases for that vendor.|
|GET /inventory?q=DEMO&category=BOND&limit=10|Paged product rows with availableRolls, availableMetres, damagedMetres, minimumStock, lowStock, knownValue and uncostedRolls.|
|GET /inventory-categories|{"items":["BOND","WRAP"]}|
|GET /inventory/P/rolls?status=PARTIALLY_USED|Product plus paged rolls. Accepts q for roll ID and usable=true for usable rolls.|
|GET /rolls/R|Roll document with originalLength, remainingLength, damagedLength, purchaseCostPerMetre, purchaseId, productId and status.|
|GET /purchases?q=INV-1|Page of purchase documents.|
|GET /purchases/B|Purchase with vendorId, purchaseDate, invoiceNumber, items and totals.|
|GET /cuts?productId=P|Page of STOCK_CUT movements.|
|GET /movements?type=STOCK_DAMAGED&rollId=R|Page of movements with signed quantity, previousLength, newLength and transaction references. Supports productId and q.|
|GET /movements/M|Single movement document.|
|GET /dashboard/summary|{"products":1,"availableRolls":4,"availableMetres":400,"damagedMetres":50,"knownValue":800,"uncostedRolls":0,"lowStock":1,"valueComplete":true}|
|GET /dashboard/inventory-valuation|Same summary contract. knownValue is the subtotal of costed usable stock.|
|GET /dashboard/recent-movements?limit=6|Newest movements first, paged.|
|GET /alerts/low-stock|Paged active inventory rows below their metre thresholds.|
|GET /content|{"intro":"…","contact":"…"}|
|GET /enquiries?page=1|Paged enquiries with contact, product interest, application and status. Access is for the isolated assignment environment.|

## Stock commands

Supply an Idempotency-Key header of 8–128 letters, numbers, underscores or hyphens. Generate a fresh UUID per intended operation. Retry an ambiguous network result with the same key and payload. Reusing a key with different input yields 409.

|Request|Example JSON body|Successful response|
|---|---|---|
|POST /purchases|{"vendorId":"V","purchaseDate":"2026-12-02","invoiceNumber":"INV-1","items":[{"productId":"P","rollCount":5,"rollLength":100,"purchasePrice":200}]}|{"purchase":{"totalRolls":5,"totalLength":500,"totalAmount":1000,"purchaseNumber":"MT-PO-…"},"rollIds":["MT-ROLL-…","…"]}|
|POST /cuts|{"productId":"P","rollId":"R","length":35,"reference":"Job 7"}|{"rollId":"R","previousLength":100,"cutLength":35,"remainingLength":65,"transactionDate":"…","transactionReference":"MT-MV-…","movement":{…}}|
|POST /damage|{"productId":"P","rollId":"R","length":10,"reason":"Crushed edge","remarks":"Receiving inspection"}|Movement, transaction reference, previous and remaining length. Damaged metres accumulate.|
|POST /adjustments|{"productId":"P","rollId":"R","newLength":45,"reason":"Measured during stock count"}|Movement with signed difference. New usable length cannot exceed original length less damaged metres.|

Purchase price means price per whole roll. Each purchase has 1–50 lines and at most 500 rolls. Quantity must be a positive integer. Lengths use up to three decimal places; incoming purchase prices use up to two. Dates are ISO calendar dates or ISO timestamps. The product and vendor must be active when receiving. Cut, damage and adjustment require the correct active product and physical roll.

## Enquiries and existing account APIs

POST /enquiries requires a UUID v4 Idempotency-Key. Example body: {"name":"Demo Buyer","company":"Example Supplier","email":"buyer@example.com","productInterest":"wire-harness-tape","applicationDetails":"Wrapping a door harness."}. Optional phone and expectedQuantity are supported. A committed submission returns 201 {"id":"…"}, replay returns 200 with the same ID.

Legacy account tools remain under /api/auth, /api/employee and /api/admin. POST /auth/login accepts email, password and role and sets a session cookie. GET /auth/me returns the user. POST /auth/logout closes that session. GET /employee/dashboard returns profile and announcement. Authenticated admins can GET /admin/dashboard, GET or POST /admin/products, PATCH /admin/products/:id, GET /admin/enquiries, PATCH /admin/enquiries/:id with a status, and GET or PUT /admin/content. Keep these authenticated routes for existing account workflows. Assignment routes use the separate demo access middleware.
