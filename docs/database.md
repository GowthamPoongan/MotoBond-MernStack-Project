# Database and operations

The client and the Express service share one MongoDB database. Existing products keep their ObjectIds, catalogue slugs, images, public statuses and links. Startup seeds missing public families and assigns a stable SKU to older products lacking one. Existing sales and company content remain in place. The local audit found no configured company database. Development and acceptance used isolated replica sets.

|Collection|Identity and references|Purpose|
|---|---|---|
|products|Unique slug and sparse unique SKU compatible with legacy records|Public families and internal tape SKUs. status is the existing active/inactive field. inventoryOnly hides internal records from the brochure. minimumStock is measured in metres.|
|vendors|Unique vendorCode|Supplier master, optional contact fields and active flag.|
|purchases|Unique purchaseNumber, indexed vendorId, product references in items|Receipt header, date, invoice, purchase line prices and roll/metre/amount totals at time of receipt.|
|rolls|Unique rollId, indexed productId and purchaseId|Physical roll state including original, remaining and damaged lengths and historical purchase cost per metre.|
|stockmovements|Unique movementNumber, indexed productId, rollId, purchaseId and movementType|Append-only history through the application API. Receipt quantities are positive. Cut and damage quantities are negative. Adjustments record signed differences and reasons.|
|stockoperations|Unique client-generated key|Receipt or mutation fingerprint and committed result for safe replay.|
|enquiries, contents, users, sessions|Existing application models and indexes|Public enquiry persistence, managed copy and optional authenticated account tools.|

## Ledger rules

A receipt inserts the purchase, rolls, movement history and replay result in one transaction. The API requires a replica set or sharded cluster supporting transactions. Standalone MongoDB cannot commit stock changes. Updates check active products within the transaction. Concurrent writes to the same roll cause a MongoDB write conflict and transaction retry. A retry re-reads the balance. The unique operation key handles duplicate submissions.

Usable stock includes AVAILABLE and PARTIALLY_USED rolls with a positive remaining length. The count counts physical rolls. Metres sum their remaining lengths. Stock with zero usable length is DEPLETED after consumption or DAMAGED after loss of the remaining tape. Partially damaged rolls may still have usable stock. Damaged lengths remain separately available for reporting. Corrections need a reason and respect the roll's original undamaged capacity.

Inventory summaries are derived from rolls on demand. There is no second mutable balance to reconcile. A product's low-stock indicator compares available metres strictly below its threshold and covers active products. Valuation uses the receipt price per roll divided by incoming metres per roll, multiplied by current usable metres. Reporting exposes an uncostedRolls count and marks valueComplete false when any usable roll lacks a cost. Portfolio value assumes one purchasing currency. Configure company currency and accounting rounding rules before financial reporting.

## Demo data

The seed generates 200 internal products by default plus the five approved public catalogue families. Generated SKUs, vendors and invoices use DEMO identifiers. Data includes four vendors, purchases, roll-level receipts, cuts, damage and balances. Deterministic vendor codes, SKUs and transaction keys allow re-running the seed. Change DEMO_PRODUCT_COUNT to adjust the generated range. Lowering it preserves existing records. Run this script against a dedicated demo database.

The local demo runner uses a real mongod with WiredTiger storage in the ignored .motobond-demo directory. The test runner uses separate disposable databases. Use MongoDB backups and verify restoration separately before handling operational records.
