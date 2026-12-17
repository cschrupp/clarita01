import {defineConfig} from '@playwright/test';
export default defineConfig({testDir:'./e2e',timeout:90000,workers:1,use:{baseURL:'http://127.0.0.1:4173',browserName:'chromium',channel:'chrome',viewport:{width:1100,height:900},trace:'retain-on-failure'},webServer:{command:'npm run preview -- --host 127.0.0.1 --port 4173',url:'http://127.0.0.1:4173',reuseExistingServer:false}});
