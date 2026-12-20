/* Optional browser smoke test: npm install --no-save playwright; npx playwright install chromium.
   Run the app server first, then node tests/browser.test.js. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const os=require('node:os'),path=require('node:path');
(async()=>{
let browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
try{
const p=await browser.newPage({viewport:{width:1440,height:1000}});const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('http://localhost:8000/');await p.locator('h1').waitFor();assert.match(await p.locator('h1').innerText(),/Good to see you/);
await p.screenshot({path:path.join(os.tmpdir(),'heist-dashboard.png'),fullPage:true});
await p.locator('[data-action=quick]').first().click();await p.locator('#modal textarea').fill('170g beef, 240g rice, 1 Yoggies');await p.locator('#modal button[type=submit]').click();assert.match(await p.locator('#modal').innerText(),/Ground beef/);await p.locator('#modal button[type=submit]').click();await p.locator('[data-go=nutrition]').first().click();assert.match(await p.locator('#view').innerText(),/Ground beef/);
await p.reload();assert.match(await p.locator('#view').innerText(),/Ground beef/);
await p.locator('[data-action=groceries]').click();await p.locator('#modal input[name=count0]').fill('2');await p.locator('#modal button[type=submit]').click();assert.match(await p.locator('#modal').innerText(),/Shopping list/);await p.locator('[data-action=close]').click();
await p.locator('[data-go=training]').first().click();await p.locator('input[name=base]').fill('20');await p.locator('input[name=long]').fill('8');await p.locator('input[name=healthy]').check();await p.locator('form[data-form=plan] button[type=submit]').click();await p.getByText('Full training cycle').waitFor();assert.match(await p.locator('#view').innerText(),/Race day/);
await p.locator('[data-go=activities]').first().click();await p.locator('input[type=file]').setInputFiles('examples/activities.csv');await p.locator('form[data-form=activity-import] button[type=submit]').click();await p.getByText('Illustrative easy run').first().waitFor();
await p.locator('[data-go=recovery]').first().click();await p.locator('input[name=hrv]').fill('43');await p.locator('input[name=vo2]').fill('52');await p.locator('form[data-form=recovery] button[type=submit]').click();assert.match(await p.locator('#view').innerText(),/43/);
for (const page of ['analytics','journal','settings','today']){await p.locator('[data-go='+page+']').first().click();await p.locator('h1').waitFor()}
await p.screenshot({path:path.join(os.tmpdir(),'heist-populated.png'),fullPage:true});await p.setViewportSize({width:390,height:844});await p.screenshot({path:path.join(os.tmpdir(),'heist-mobile.png'),fullPage:true});assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);assert.deepEqual(errors,[]);console.log('Browser smoke test passed: navigation, meal parsing and persistence, grocery list, plan, import, recovery and mobile width.');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
