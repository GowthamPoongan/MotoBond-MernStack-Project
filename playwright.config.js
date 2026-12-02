import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir:'./qa',testMatch:'*.spec.js',workers:1,timeout:60000,
  use:{baseURL:'http://127.0.0.1:4190',channel:process.env.PLAYWRIGHT_CHANNEL||'chrome',screenshot:'only-on-failure'},
  webServer:{command:'node qa/browser-server.js',url:'http://127.0.0.1:4190/api/health',timeout:180000,reuseExistingServer:false}
});
