// Tests the form helper in Chromium, Firefox and WebKit, on a page with a strict Content Security Policy.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { chromium, firefox, webkit } from 'playwright-core';

const PAGE = `<!doctype html><html lang="en"><title>Test</title>
<form id="form"><label>Email <input id="email" type="email"></label><input id="other"><button id="send">Send</button></form>`;
const server = createServer(async ({ url }, response) => {
  response.setHeader('Content-Security-Policy', "default-src 'self'");
  const isScript = /^\/\w+\.js$/.test(url);
  response.setHeader('Content-Type', isScript ? 'text/javascript' : 'text/html');
  response.end(isScript ? await readFile(new URL(`../dist${url}`, import.meta.url)) : PAGE);
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));

let failed = false;
await Promise.all(
  [chromium, firefox, webkit].map(async (type) => {
    const browser = await type.launch();
    try {
      const page = await browser.newPage();
      page.setDefaultTimeout(8000);
      const problems = [];
      page.on('pageerror', (error) => problems.push(error.message));
      await page.goto(`http://127.0.0.1:${server.address().port}/`);
      await page.evaluate(async () => {
        const { suggestInInput } = await import('/input.js');
        const input = document.querySelector('#email');
        window.events = [];
        for (const name of ['input', 'change'])
          document.addEventListener(
            name,
            ({ target }) => target === input && window.events.push(`${name} ${input.value}`),
          );
        document.querySelector('#form').addEventListener('submit', (event) => {
          event.preventDefault();
          window.events.push('submit');
        });
        window.stop = suggestInInput(input, { onAccept: (text) => window.events.push(`accept ${text}`) });
      });
      const hint = () => page.locator('.realemail').textContent();
      await page.fill('#email', 'anna@gmial.com');
      assert.equal(await hint(), '');
      await page.focus('#other');
      assert.equal(await hint(), 'Did you mean anna@gmail.com?');
      assert.equal(await page.locator('.realemail').getAttribute('role'), 'status');
      await page.evaluate(() => (window.events.length = 0));
      // The button must not send the form.
      await page.click('.realemail button');
      assert.equal(await page.inputValue('#email'), 'anna@gmail.com');
      assert.equal(await hint(), '');
      assert.equal(await page.evaluate(() => document.activeElement.id), 'email');
      assert.deepEqual(await page.evaluate(() => window.events), [
        'input anna@gmail.com',
        'change anna@gmail.com',
        'accept anna@gmail.com',
      ]);
      // Typing again hides an old suggestion, and a right address shows nothing.
      await page.fill('#email', 'anna@hotmial.com');
      await page.focus('#other');
      assert.match(await hint(), /hotmail/);
      await page.fill('#email', 'anna@hotmail.com');
      assert.equal(await hint(), '');
      await page.focus('#other');
      assert.equal(await hint(), '');
      // The keyboard reaches the button after the input.
      await page.fill('#email', 'anna@yaho.com');
      await page.focus('#other');
      await page.focus('.realemail button');
      await page.keyboard.press('Enter');
      assert.equal(await page.inputValue('#email'), 'anna@yahoo.com');
      await page.evaluate(() => window.stop());
      assert.equal(await page.locator('.realemail').count(), 0);
      assert.deepEqual(problems, []);
      console.log(`✔ ${type.name()}`);
    } catch (error) {
      failed = true;
      console.log(`✖ ${type.name()}\n${error.message}`);
    }
    await browser.close();
  }),
);
server.close();
server.closeAllConnections();
if (failed) process.exitCode = 1;
