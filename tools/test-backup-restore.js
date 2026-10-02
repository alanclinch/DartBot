// Run with NODE_PATH pointing to a Playwright installation.
// Uses separate, temporary browser contexts and never connects to the board.
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');

const root = __dirname;
const server = http.createServer(async (request, response) => {
  const name = new URL(request.url, 'http://localhost').pathname.slice(1);
  if (!['backup-restore.html', 'backup-restore.js'].includes(name)) {
    response.writeHead(404).end();
    return;
  }
  response.setHeader('Content-Type', name.endsWith('.js') ? 'text/javascript' : 'text/html');
  response.end(await fs.readFile(path.join(root, name)));
});

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const url = `http://127.0.0.1:${server.address().port}/backup-restore.html`;
  let browser;
  try {
    browser = await chromium.launch({ headless: true, channel: 'chrome' });
    const oldContext = await browser.newContext({ acceptDownloads: true });
    await oldContext.addInitScript(() => { window.showSaveFilePicker = undefined; });
    const oldPage = await oldContext.newPage();
    await oldPage.goto(url);
    await oldPage.evaluate(() => {
      localStorage.setItem('dartbot_players', JSON.stringify({ Alan: { games: 8, wins: 3 } }));
      localStorage.setItem('dartbot_baseball_players', JSON.stringify({ Alan: { runs: 50 } }));
      localStorage.setItem('dartbot_voice_enabled', '0');
      localStorage.setItem('neon_db_string', 'secret-connection');
    });
    await oldPage.reload();
    const downloadPromise = oldPage.waitForEvent('download');
    await oldPage.getByRole('button', { name: 'Save backup file' }).click();
    const download = await downloadPromise;
    const payload = await fs.readFile(await download.path());
    const backup = JSON.parse(payload);
    assert.equal(backup.format, 'dartbot-browser-backup');
    assert.equal(Object.keys(backup.data).length, 3);
    assert.equal(backup.data.neon_db_string, undefined);
    await oldPage.evaluate(() => {
      window.showSaveFilePicker = async () => ({
        createWritable: async () => ({
          write: async blob => { window.pickerPayload = await blob.text(); },
          close: async () => {}
        })
      });
    });
    await oldPage.getByRole('button', { name: 'Save backup file' }).click();
    await oldPage.waitForFunction(() => !!window.pickerPayload);
    assert.deepEqual(JSON.parse(await oldPage.evaluate(() => window.pickerPayload)).data, backup.data);

    const newContext = await browser.newContext();
    const newPage = await newContext.newPage();
    newPage.on('dialog', dialog => dialog.accept());
    await newPage.goto(url);
    await newPage.evaluate(() => localStorage.setItem('dartbot_voice_enabled', '1'));
    await newPage.locator('#backup-file').setInputFiles({
      name: 'dartbot-backup.json', mimeType: 'application/json', buffer: payload
    });
    assert.match(await newPage.locator('#restore-preview').innerText(), /1 item\(s\) already exist/);
    await newPage.getByRole('button', { name: 'Restore saved data' }).click();
    const restored = await newPage.evaluate(() => ({
      players: JSON.parse(localStorage.getItem('dartbot_players')),
      baseball: JSON.parse(localStorage.getItem('dartbot_baseball_players')),
      voice: localStorage.getItem('dartbot_voice_enabled'),
      secret: localStorage.getItem('neon_db_string')
    }));
    assert.deepEqual(restored, {
      players: { Alan: { games: 8, wins: 3 } },
      baseball: { Alan: { runs: 50 } },
      voice: '0',
      secret: null
    });
    await newPage.locator('#backup-file').setInputFiles({
      name: 'invalid.json', mimeType: 'application/json', buffer: Buffer.from('{"bad":true}')
    });
    assert.equal(await newPage.locator('#restore-button').isDisabled(), true);
    console.log('Download and Save As backup, credential exclusion, cross-profile restore, overwrite and invalid-file checks passed.');
  } finally {
    if (browser) await browser.close();
    server.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
