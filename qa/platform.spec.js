import { test,expect } from '@playwright/test';

test('admin manages products and vendors, including low stock and vendor history',async({page})=>{
  page.on('dialog',dialog=>dialog.accept());
  await page.goto('/admin/products/create');
  for(const [label,value] of [['SKU','QA-FOAM'],['name','QA foam'],['slug','qa-foam'],['category','BOND'],['description','Demo adhesive foam'],['Minimum stock (m)','140']]) {
    await page.getByLabel(label,{exact:true}).fill(value);
  }
  await page.getByRole('button',{name:'Save product'}).click();
  await expect(page.getByRole('status').filter({hasText:'Changes saved'})).toBeVisible();
  await page.getByRole('link',{name:'Low-stock alerts'}).click();
  await page.locator('main').getByRole('searchbox').fill('QA-FOAM');
  await expect(page.getByRole('cell',{name:'140',exact:true})).toBeVisible();
  await page.getByRole('link',{name:'Products',exact:true}).click();
  await page.locator('main').getByRole('searchbox').fill('QA-FOAM');
  await page.getByRole('link',{name:'QA foam',exact:true}).click();
  await page.getByRole('combobox',{name:'Status',exact:true}).selectOption({label:'Inactive'});
  await page.getByRole('button',{name:'Save product'}).click();
  await expect(page).toHaveURL(/\/admin\/products$/);
  await page.locator('main').getByRole('searchbox').fill('QA-FOAM');
  await expect(page.getByRole('cell',{name:'inactive',exact:true})).toBeVisible();
  await page.goto('/admin/vendors/create');
  await page.getByLabel('vendor code').fill('QA-VENDOR');
  await page.getByLabel('vendor name').fill('QA Materials');
  await page.getByRole('button',{name:'Save vendor'}).click();
  await expect(page).toHaveURL(/\/admin\/vendors$/);
  await page.locator('main').getByRole('searchbox').fill('QA-VENDOR');
  await page.getByRole('row').filter({hasText:'QA-VENDOR'}).getByRole('link',{name:'Purchase history'}).click();
  await expect(page.getByText('No matching records.')).toBeVisible();
});

test('desktop navigation, catalogue enquiry, and public metadata',async({page,request})=>{
  await page.goto('/');
  await expect(page.getByRole('heading',{level:1})).toContainText('Built to bond.');
  await page.locator('.mb-choice[href="/products/double-sided-acrylic-foam-tape"]').click();
  await expect(page).toHaveURL(/\/products\/double-sided-acrylic-foam-tape$/);
  await page.getByRole('link',{name:'Request a quote for this tape'}).click();
  await expect(page.getByLabel('Product interest')).toHaveValue('double-sided-acrylic-foam-tape');
  await page.getByLabel('Name',{exact:true}).fill('Demo Buyer');
  await page.getByRole('textbox',{name:'Company',exact:true}).fill('Demo QA');
  await page.getByLabel('Work email').fill('qa@example.com');
  await page.getByLabel('Application details').fill('Tape selection for test vehicle trim.');
  await page.getByRole('button',{name:'Send enquiry'}).click();
  await expect(page.getByText(/your enquiry has been received/i)).toBeVisible();
  for(const path of ['/about','/industries','/capabilities','/contact','/products','/products/wire-harness-tape']) {
    const res=await page.goto(path);
    expect(res.status()).toBe(200);await expect(page.locator('h1').first()).toBeAttached();
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href','http://127.0.0.1:4190'+path);
  }
  const sitemap=await (await request.get('/sitemap.xml')).text();
  expect(sitemap).toContain('/products/wire-harness-tape');expect(sitemap).not.toContain('/admin');
});
test('employee receives stock and cuts a physical roll',async({page,request})=>{
  const response=await request.get('/api/products?q=DEMO-0001');
  await expect(response).toBeOK();
  const record=await response.json();
  const product=record.items[0];
  await page.goto('/employee/stock-receipt');
  await page.getByLabel('Select vendor').selectOption({index:1});
  await page.getByLabel('Select product').selectOption(product._id);
  await page.getByLabel('Rolls',{exact:true}).fill('5');
  await page.getByLabel('Metres per roll').fill('100');
  await page.getByLabel('Purchase price per roll').fill('90');
  await expect(page.getByText('5 rolls · 500 m', { exact: true })).toBeVisible();
  page.on('dialog',d=>d.accept());
  const receipt = page.waitForResponse(r => r.url().endsWith('/api/purchases') && r.request().method() === 'POST');
  await page.getByRole('button',{name:'Receive stock'}).click();
  const receiptResponse = await receipt;
  expect(receiptResponse.ok()).toBe(true);
  const { rollIds } = await receiptResponse.json();
  await expect(page.getByRole('status').filter({hasText:'Received 5 rolls'})).toBeVisible();
  await page.getByRole('navigation',{name:'employee navigation'}).getByRole('link',{name:'Record a cut'}).click();
  await expect(page.getByRole('heading',{name:'Cutting & damage',exact:true})).toBeVisible();
  await page.getByLabel('Select product').selectOption(product._id);
  await page.getByRole('combobox',{name:'Select roll',exact:true}).selectOption(rollIds[0]);
  const quantity = page.getByLabel('Cut length');
  const save = page.getByRole('button',{name:'Record movement'});
  const rollPath = '/api/rolls/' + rollIds[0];
  const readRoll = async () => (await page.request.get(rollPath)).json();
  const cuts = async () => (await (await page.request.get('/api/cuts?rollId=' + rollIds[0])).json()).total;
  await expect(save).toBeDisabled();
  for (const invalid of ['0','-1','101','0.0001']) {
    await quantity.fill(invalid);
    await expect(save).toBeDisabled();
    await expect(page.locator('#cut-validation')).not.toBeEmpty();
  }
  await quantity.fill('35');
  await expect(page.locator('.cut-preview')).toContainText('65 m');
  expect((await readRoll()).remainingLength).toBe(100);
  expect(await cuts()).toBe(0);
  await page.route('**/api/cuts', route => route.fulfill({status:503,json:{message:'Save temporarily unavailable'}}), {times:1});
  await save.click();
  await expect(page.getByRole('alert').filter({hasText:'Save temporarily unavailable'})).toBeVisible();
  expect(await cuts()).toBe(0);
  await page.getByRole('button',{name:'Record movement'}).click();
  await expect(page.getByRole('status').filter({hasText:'65 m'})).toBeVisible();
  expect(await cuts()).toBe(1);
  expect((await readRoll()).remainingLength).toBe(65);
  await quantity.fill('10');
  const competing = await page.request.post('/api/cuts',{headers:{'Idempotency-Key':'other-employee-'+rollIds[0]},data:{productId:product._id,rollId:rollIds[0],length:5,expectedRemainingLength:65}});
  expect(competing.ok()).toBeTruthy();
  await save.click();
  await expect(page.getByRole('button',{name:'Use updated balance'})).toBeVisible();
  await expect(quantity).toHaveValue('10');
  expect(await cuts()).toBe(2);
  await page.getByRole('button',{name:'Use updated balance'}).click();
  await quantity.fill('60');
  await page.setViewportSize({width:390,height:844});
  await page.emulateMedia({reducedMotion:'reduce'});
  const entryBox = await quantity.boundingBox();
  const previewBox = await page.locator('.cut-preview').boundingBox();
  expect(previewBox.y).toBeGreaterThan(entryBox.y);
  expect(await page.locator('.cut-strip i').evaluate(el=>getComputedStyle(el).transitionDuration)).toBe('0s');
  await expect(page.locator('.cut-preview')).toContainText('Depleted');
  await save.click();
  await expect(page.locator('.cut-preview h2')).toHaveText('Confirmed cut');
  expect((await readRoll()).status).toBe('DEPLETED');
  expect(await cuts()).toBe(3);
  await page.goto('/admin/history?type=STOCK_CUT');
  await page.getByRole('link',{name:rollIds[0],exact:true}).first().click();
  await expect(page.getByText('Depleted',{exact:true})).toBeVisible();
});
test('mobile portal routes, inventory search and responsive homepage',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  for(const path of ['/','/employee','/employee/inventory','/employee/history','/admin','/admin/dashboard','/admin/products','/admin/products/create','/admin/vendors','/admin/inventory','/admin/alerts','/admin/history']){
    await page.goto(path);await expect(page.locator('h1').first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
  await page.goto('/employee/inventory');await page.locator('main').getByRole('searchbox').fill('DEMO-0001');
  await expect(page.getByRole('cell',{name:'DEMO-0001',exact:true})).toBeVisible();
  await page.getByRole('table').getByRole('link').first().click();await expect(page.getByRole('heading',{name:'Physical rolls',exact:true})).toBeVisible();
});

test('dashboards use real totals and carry filters into workflows', async ({ page, request }) => {
  const response = await request.get('/api/dashboard/summary');
  await expect(response).toBeOK();
  const summary = await response.json();
  await page.goto('/admin/dashboard');
  const metrics = page.getByRole('group', { name: 'Inventory totals' });
  const rolls = await page.evaluate(value => value.toLocaleString(), summary.availableRolls);
  await expect(metrics.getByRole('link', { name: /Usable rolls/ })).toContainText(rolls);
  await expect(metrics.getByRole('link', { name: /Remaining stock/ })).toContainText('m');
  const activity = page.getByRole('region', { name: 'Recent activity' });
  await activity.getByRole('button', { name: 'Cuts', exact: true }).click();
  await expect(activity.getByRole('button', { name: 'Cuts', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(activity.getByText('Tape cut', { exact: true }).first()).toBeVisible();
  await expect(activity.getByText('Stock received', { exact: true })).toHaveCount(0);
  await activity.getByRole('link', { name: 'Stock history' }).click();
  await expect(page.getByRole('combobox', { name: 'Movement' })).toHaveValue('STOCK_CUT');

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/employee/');
  await expect(metrics.getByRole('link', { name: /Damaged tape/ })).toBeVisible();
  const mobileMenu = page.getByRole('button', { name: 'Menu', exact: true });
  await mobileMenu.click();
  await expect(page.getByRole('link', { name: 'Overview', exact: true })).toHaveAttribute('aria-current', 'page');
  await page.keyboard.press('Escape');
  await expect(mobileMenu).toBeFocused();
  await page.getByRole('button', { name: 'Refresh dashboard' }).click();
  await expect(metrics.getByRole('link', { name: /Usable rolls/ })).toBeVisible();
  await page.getByRole('searchbox', { name: /find inventory/i }).fill('DEMO-0001');
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await expect(page.locator('.ops-records').getByRole('searchbox')).toHaveValue('DEMO-0001');
  await expect(page.getByRole('cell', { name: 'DEMO-0001', exact: true })).toBeVisible();
  await page.goto('/employee/');
  await page.getByRole('link', { name: /Report damage/ }).click();
  await expect(page.getByRole('combobox', { name: 'Operation' })).toHaveValue('damage');
});

test('administrator reviews real low stock and both portal headers stay visible', async ({ page, request }) => {
  const response = await request.post('/api/products', {
    data: { sku: 'QA-GAUGE', slug: 'qa-gauge', name: '000 Gauge verification tape',
      category: 'BOND', description: 'Stock gauge test fixture.', minimumStock: 120 }
  });
  await expect(response).toBeOK();
  const product = await response.json();
  await page.goto('/admin/dashboard');
  const watch = page.getByRole('region', { name: 'Low-stock exceptions' });
  const row = watch.getByRole('listitem').filter({ hasText: 'QA-GAUGE' });
  await expect(row.getByText('0 m / 120 m min')).toBeVisible();
  await expect(row.getByRole('link')).toHaveAttribute('href', '/admin/inventory/' + product._id);
  await expect(watch.getByRole('link', {name:'All low-stock items'})).toHaveAttribute('href','/admin/alerts');

  for (const [path, role, width] of [['/employee/inventory', 'employee', 390], ['/admin/inventory', 'admin', 1440]]) {
    await page.setViewportSize({ width, height: 820 });
    await page.goto(path);
    await expect(page.getByRole('table')).toBeVisible();
    const rows = page.locator('.ops-inventory-list .ops-table-scroll');
    await rows.evaluate(el => { el.scrollTop = el.scrollHeight; });
    await expect.poll(() => rows.evaluate(el => el.scrollTop)).toBeGreaterThan(0);
    const header = await page.locator('.ops-bar').boundingBox();
    expect(header.y).toBeGreaterThanOrEqual(0);
    expect(header.y + header.height).toBeLessThan(135);
    if (width < 850) await page.getByRole('button', { name: 'Menu', exact: true }).click();
    const nav = await page.getByRole('navigation', { name: role + ' navigation' }).boundingBox();
    expect(nav.y).toBeGreaterThanOrEqual(0);
    expect(nav.y).toBeLessThan(160);
    await expect(page.getByRole('navigation', { name: role + ' navigation' }).getByRole('link', { name: 'Inventory', exact: true })).toHaveAttribute('aria-current', 'page');
  }
});

test('mobile quick actions and roll details keep the full record readable', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/employee/');
  const actions = page.getByRole('navigation', { name: 'Quick actions' });
  await expect(actions.getByRole('link', { name: /Receive stock/ })).toBeInViewport();
  const activity = page.getByRole('region', { name: 'Recent activity' });
  const rollButton = activity.getByRole('button', { name: /^Roll / }).first();
  const details = page.getByRole('dialog');
  const lookup = page.waitForResponse(response => response.url().includes('/api/rolls/') && response.ok());
  await rollButton.press('Enter');
  const roll = await (await lookup).json();
  await expect(details.getByText('Current status')).toBeVisible();
  await expect(details.getByRole('link', { name: 'Open full roll history' })).toHaveAttribute('href', '/employee/rolls/' + roll.rollId);
  await page.keyboard.press('Escape');
  await expect(rollButton).toBeFocused();

  const menu = page.getByRole('button', { name: 'Menu', exact: true });
  await menu.click();
  await page.getByRole('navigation', { name: 'employee navigation' }).getByRole('link', { name: 'Inventory', exact: true }).click();
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  const table = page.getByRole('table');
  await expect(table.getByText('Damaged (m)', { exact: true }).last()).toBeVisible();
  await expect.poll(() => table.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(page.getByText(/Page 2 of/)).toBeVisible();
});


test('staff demo opens both dashboards and pending enquiries link to the filtered queue', async ({page, request}) => {
  const status = await (await request.get('/api/demo-access')).json();
  expect(status.enabled).toBe(true);
  for (const [title, path, heading] of [
    ['Employee workspace', '/employee', 'Stock overview'],
    ['Administrator workspace', '/admin/dashboard', 'Inventory dashboard']
  ]) {
    await page.goto('/');
    await page.getByRole('button', {name:'Staff demo', exact:true}).click();
    await page.locator('#mb-staff-menu').getByRole('link', {name:new RegExp(title)}).click();
    await expect(page).toHaveURL(new RegExp(path + '$'));
    await expect(page.getByRole('heading', {name:heading, exact:true})).toBeVisible();
    await expect(page.getByLabel('Password')).toHaveCount(0);
  }
  const pending = await (await request.get('/api/enquiries?status=pending&limit=1')).json();
  const queue = page.getByRole('region', {name:'Pending enquiries'});
  await expect(queue.getByRole('link', {name:/View queue/})).toContainText(String(pending.total));
  await queue.getByRole('link').click();
  await expect(page.getByRole('combobox', {name:'Enquiry status'})).toHaveValue('pending');
  await expect(page.locator('.ops-record-count')).toContainText(pending.total + (pending.total === 1 ? ' record' : ' records'));

  await page.route('**/api/demo-access', route => route.fulfill({json:{enabled:false}}));
  await page.goto('/');
  await expect(page.getByRole('button', {name:'Staff sign in', exact:true})).toBeVisible();
  await page.goto('/admin/dashboard');
  await expect(page).toHaveURL(/\/admin\/account$/);
  await expect(page.getByLabel('Password')).toBeVisible();
  expect((await request.get('/api/admin/dashboard')).status()).toBe(401);
});

test('all five public tape families have distinct representative or approved roll images', async ({page}) => {
  await page.goto('/products');
  const images = page.locator('.mb-card__art img');
  await expect(images).toHaveCount(5);
  const paths = await images.evaluateAll(items => items.map(image => image.getAttribute('src')));
  expect(new Set(paths).size).toBe(5);
  for (const image of await images.all()) {
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate(el => el.complete && el.naturalWidth > 0)).toBe(true);
  }
});


test('inventory inspector preserves filtered rows and refresh retains values on failure', async ({ page }) => {
  await page.goto('/employee/inventory?q=DEMO-0001');
  const list = page.locator('main .ops-records');
  const row = list.getByRole('row').filter({ hasText: 'DEMO-0001' });
  await expect(row).toBeVisible();
  await list.getByLabel('Category').selectOption('BOND');
  await expect(row).toBeVisible();
  const inspect = row.getByRole('button', { name: /Inspect/ });
  await inspect.press('Enter');
  const drawer = page.getByRole('dialog');
  const rollButton = drawer.getByRole('button', { name: /^MT-ROLL-/ }).first();
  await rollButton.click();
  await expect(drawer.getByText('Current status')).toBeVisible();
  const rollId = await drawer.getByRole('heading', {level:2}).innerText();
  await drawer.getByRole('button', { name: 'Back to SKU' }).click();
  await expect(drawer.getByRole('heading', { name: 'Physical rolls' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(inspect).toBeFocused();
  await expect(list.getByLabel('Category')).toHaveValue('BOND');
  await expect(list.getByRole('searchbox')).toHaveValue('DEMO-0001');
  await page.getByRole('searchbox', { name: /Find inventory/ }).fill(rollId);
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await expect(drawer.getByRole('heading', { name: rollId })).toBeVisible();
  await page.keyboard.press('Escape');

  await expect(page.locator('.ops-toolbar-status time')).toBeVisible();
  await page.route('**/api/inventory?*', route => route.fulfill({status:503,json:{message:'Inventory temporarily unavailable'}}));
  await page.getByRole('button', {name:'Refresh dashboard'}).click();
  await expect(page.getByText('Some data may be stale')).toBeVisible();
  await expect(row).toBeVisible();
  await page.unroute('**/api/inventory?*');
  await page.getByRole('button', {name:'Refresh dashboard'}).click();
  await expect(page.getByText('Some data may be stale')).toHaveCount(0);
  await expect(row).toBeVisible();
  await expect(page.locator('.ops-toolbar-status time')).toBeVisible();
});


test('movement chart uses ledger values and workspace Back restores inventory state', async ({ page, request }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({width:1440,height:450});
  await page.goto('/employee');
  const chart = page.getByRole('region', { name: 'Stock movement' });
  await expect(chart.locator('.ops-chart-day')).toHaveCount(7);
  const { items } = await (await request.get('/api/movements?limit=250')).json();
  const now = new Date();
  const cutoff = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 6);
  const receipts = items.filter(item => item.movementType === 'STOCK_RECEIVED' && Date.parse(item.createdAt) >= cutoff)
    .reduce((total, item) => total + Math.abs(item.quantity), 0);
  const expected = await page.evaluate(value => value.toLocaleString(undefined, {maximumFractionDigits:3}), receipts);
  await expect(chart.locator('.ops-chart-keys').getByText(expected + ' m', {exact:true})).toBeVisible();
  await chart.getByRole('button', {name:'30 days'}).click();
  await expect(chart.locator('.ops-chart-day')).toHaveCount(6);
  await expect(chart.locator('.ops-chart-bar').first()).toHaveCSS('animation-name', 'none');

  await page.goto('/employee/inventory');
  const list = page.locator('main .ops-records');
  await list.getByRole('button', {name:'Next',exact:true}).click({timeout:6000});
  await expect(list.getByText(/Page 2 of/)).toBeVisible();
  const row = list.getByRole('table').getByRole('link').last();
  await row.scrollIntoViewIfNeeded();
  const rows = list.locator('.ops-table-scroll');
  const scroll = await rows.evaluate(el => el.scrollTop);
  if (scroll > 32) await expect(page.locator('.ops-workspace')).toHaveClass(/is-compact/);
  await row.click();
  await page.getByRole('link', {name:'Back to inventory',exact:true}).click();
  await expect(list.getByText(/Page 2 of/)).toBeVisible();
  await expect.poll(() => rows.evaluate((el,target) => Math.abs(el.scrollTop - target), scroll)).toBeLessThan(12);

  await list.getByLabel('Category').selectOption('BOND');
  await list.getByRole('searchbox').fill('DEMO');
  await list.getByRole('table').getByRole('link').first().click();
  await page.getByRole('link', {name:'Back to inventory',exact:true}).click();
  await expect(list.getByLabel('Category')).toHaveValue('BOND');
  await expect(list.getByRole('searchbox')).toHaveValue('DEMO');
  await list.getByRole('cell', {name:'DEMO-0001',exact:true}).waitFor();

  await page.goto('/employee/cutting');
  await page.getByRole('link', {name:'Back to overview',exact:true}).click();
  await expect(page).toHaveURL(/\/employee$/);
  await page.getByRole('link', {name:'Back to website',exact:true}).click();
  await expect(page.getByRole('heading', {name:/Built to bond/})).toBeVisible();
});

test('employee notifications use current stock records and remember read state', async ({page, request}) => {
  const alerts = await (await request.get('/api/alerts/low-stock?limit=1')).json();
  await page.goto('/employee');
  const bell = page.getByRole('button', {name:/^Notifications/});
  await bell.click();
  const panel = page.getByRole('region', {name:'Notifications'});
  await expect(panel).toBeVisible();
  await expect(panel.getByText('Low stock / ' + alerts.items[0].sku, {exact:true})).toBeVisible();
  await expect(bell).toHaveAccessibleName(/unread/);
  await panel.getByRole('button', {name:'Mark all as read'}).click();
  await expect(bell).toHaveAccessibleName('Notifications');
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(bell).toBeFocused();
  await page.reload();
  await bell.click();
  await expect(panel.getByRole('button', {name:'Mark all as read'})).toBeDisabled();
  await expect(bell).toHaveAccessibleName('Notifications');
});

test('admin toolbar and inbox share movement ranges and notification read state', async ({page}) => {
  await page.setViewportSize({width:1440,height:900});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/admin/dashboard');
  const chart = page.getByRole('region', {name:'Stock movement'});
  const range = page.getByRole('combobox', {name:'Stock movement date range'});
  await range.selectOption('30');
  await expect(chart.getByRole('button', {name:'30 days'})).toHaveAttribute('aria-pressed','true');
  await chart.getByRole('button', {name:'7 days'}).click();
  await expect(range).toHaveValue('7');
  await chart.locator('.ops-chart-day').first().focus();
  await expect(chart.locator('.ops-chart-tooltip')).toBeVisible();

  const inbox = page.getByRole('complementary', {name:'Operations inbox'});
  const bell = page.getByRole('button', {name:/^Notifications/});
  await expect(bell).toHaveAccessibleName(/unread/);
  await bell.click();
  const panel = page.locator('.ops-notification-panel');
  await expect(panel).toBeVisible();
  const inboxNotifications = inbox.getByRole('region', {name:'Notifications',exact:true});
  expect(await panel.getByRole('listitem').allTextContents()).toEqual(await inboxNotifications.getByRole('listitem').allTextContents());
  await panel.getByRole('button', {name:'Mark all as read'}).click();
  await expect(bell).toHaveAccessibleName('Notifications');
  await expect(inboxNotifications.locator('.ops-unread-dot')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(bell).toBeFocused();

  const actions = page.getByRole('navigation', {name:'Quick actions'});
  await actions.getByRole('link', {name:'Add product'}).click();
  await expect(page).toHaveURL(/\/admin\/products\/create$/);
  await page.goto('/admin/dashboard');
  await actions.getByRole('link', {name:'Adjust stock'}).click();
  await expect(page).toHaveURL(/\/admin\/adjustments$/);
});
