// Manual check of the update flow: serve a copy of the app at /tmp/srv on port 8765 (python3 -m http.server 8765), then run node test/update-flow.cjs.
const { chromium } = require('playwright');
const fs = require('fs');
const bump = (v) => {
  for (const [f, a, b] of [['sw.js', /const VERSION = '[^']+'/, `const VERSION = 'sb-${v}'`], ['app.js', /const APP_VERSION = '[^']+'/, `const APP_VERSION = '${v}'`]]) {
    const p = '/tmp/srv/' + f; fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace(a, b));
  }
};
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 800 } });
  await p.goto('http://localhost:8765/#/settings');
  await p.waitForFunction(() => navigator.serviceWorker.controller);
  console.log('v1', await p.textContent('.vnum'));
  await p.waitForTimeout(1500); bump('9.1');
  await p.waitForTimeout(9000); // past the "just opened" window
  await p.click('#chkupd');
  await p.waitForFunction(() => document.querySelector('.vnum')?.textContent === 'v9.1', null, { timeout: 15000 });
  console.log('after check:', await p.textContent('.vnum'));
  await p.waitForTimeout(9000); bump('9.2');
  await p.goto('http://localhost:8765/#/');
  await p.waitForTimeout(9000);
  await p.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => r.update()));
  await p.waitForSelector('#updatebar', { timeout: 15000 });
  await p.screenshot({ path: '/tmp/updbar.png' });
  await p.click('#updatebar');
  await p.waitForLoadState('load');
  await p.goto('http://localhost:8765/#/settings');
  console.log('after bar tap:', await p.textContent('.vnum'));
  await p.waitForTimeout(1500); bump('9.3');
  await p.reload(); // a reopen: update found within seconds -> automatic reload
  await p.waitForFunction(() => document.querySelector('.vnum')?.textContent === 'v9.3', null, { timeout: 15000 });
  console.log('one reopen:', await p.textContent('.vnum'));
  await b.close();
})().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
