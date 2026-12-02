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
  await page.getByRole('searchbox').fill('QA-FOAM');
  await expect(page.getByRole('cell',{name:'140',exact:true})).toBeVisible();
  await page.getByRole('link',{name:'Products',exact:true}).click();
  await page.getByRole('searchbox').fill('QA-FOAM');
  await page.getByRole('link',{name:'QA foam',exact:true}).click();
  await page.getByRole('combobox',{name:'Status',exact:true}).selectOption({label:'Inactive'});
  await page.getByRole('button',{name:'Save product'}).click();
  await expect(page).toHaveURL(/\/admin\/products$/);
  await page.getByRole('searchbox').fill('QA-FOAM');
  await expect(page.getByRole('cell',{name:'inactive',exact:true})).toBeVisible();
  await page.goto('/admin/vendors/create');
  await page.getByLabel('vendor code').fill('QA-VENDOR');
  await page.getByLabel('vendor name').fill('QA Materials');
  await page.getByRole('button',{name:'Save vendor'}).click();
  await expect(page).toHaveURL(/\/admin\/vendors$/);
  await page.getByRole('searchbox').fill('QA-VENDOR');
  await page.getByRole('row').filter({hasText:'QA-VENDOR'}).getByRole('link',{name:'Purchase history'}).click();
  await expect(page.getByText('No matching records.')).toBeVisible();
});

test('desktop navigation, catalogue enquiry, and public metadata',async({page,request})=>{
  await page.goto('/');
  await expect(page.getByRole('heading',{level:1})).toContainText('Built to bond.');
  await page.getByRole('link',{name:'Exterior trim',exact:true}).click();
  await page.getByRole('button',{name:/View details for Double-sided/}).click();
  await page.getByRole('link',{name:'Enquire about this tape'}).click();
  await expect(page.getByLabel('Product interest')).toHaveValue('double-sided-acrylic-foam-tape');
  await page.getByLabel('Name',{exact:true}).fill('Demo Buyer');
  await page.getByLabel('Company',{exact:true}).fill('Demo QA');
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
  page.on('dialog',d=>d.accept());
  await page.getByRole('button',{name:'Receive stock'}).click();
  await expect(page.getByRole('status').filter({hasText:'Received 5 rolls'})).toBeVisible();
  await page.getByRole('link',{name:'Cutting & damage'}).click();
  await page.getByLabel('Select product').selectOption(product._id);
  await expect(page.getByLabel('Select roll').locator('option')).not.toHaveCount(1);
  await page.getByLabel('Select roll').selectOption({index:1});
  await page.getByLabel('Cut length').fill('35');
  await page.getByRole('button',{name:'Record movement'}).click();
  await expect(page.getByRole('status').filter({hasText:'65 m'})).toBeVisible();
});
test('mobile portal routes, inventory search and responsive homepage',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  for(const path of ['/','/employee','/employee/inventory','/employee/history','/admin','/admin/dashboard','/admin/products','/admin/products/create','/admin/vendors','/admin/inventory','/admin/alerts','/admin/history']){
    await page.goto(path);await expect(page.locator('h1').first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
  await page.goto('/employee/inventory');await page.getByRole('searchbox').fill('DEMO-0001');
  await expect(page.getByRole('cell',{name:'DEMO-0001',exact:true})).toBeVisible();
  await page.getByRole('table').getByRole('link').first().click();await expect(page.getByText('Physical rolls',{exact:true})).toBeVisible();
});
