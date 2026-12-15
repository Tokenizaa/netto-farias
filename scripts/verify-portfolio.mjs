import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { chromium } from 'playwright';

const port = Number(process.env.PORT || 4173);
const baseUrl = `http://127.0.0.1:${port}`;
const server = spawn('node', ['dist/server.mjs'], {
  env: {
    ...process.env,
    NODE_ENV: 'production',
    PORT: String(port),
    ADMIN_PASSWORD: 'CI-only-password-123!',
  },
  stdio: 'ignore',
});

let browser;
try {
  let ready = false;
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      const response = await fetch(`${baseUrl}/api/health`);
      if (response.ok) {
        ready = true;
        break;
      }
    } catch {
      // Server is still starting.
    }
    await delay(500);
  }
  assert.ok(ready, 'Production server did not become healthy within 30 seconds.');

  browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const pageErrors = [];
  desktop.on('pageerror', (error) => pageErrors.push(error.message));
  desktop.on('console', (message) => {
    if (message.type() === 'error') pageErrors.push(message.text());
  });

  const apiResponse = await desktop.request.get(`${baseUrl}/api/projects`);
  assert.equal(apiResponse.status(), 200, 'Public projects API must return HTTP 200.');
  const apiPayload = await apiResponse.json();
  assert.equal(apiPayload.projects.length, 13, 'Public API must expose all 13 projects.');

  await desktop.goto(baseUrl, { waitUntil: 'networkidle' });
  await desktop.locator('#projetos').waitFor();
  const cards = desktop.locator('#projetos article[id^="projeto-"]');
  assert.equal(await cards.count(), 13, 'One-page portfolio must render all 13 project entries.');

  const allTab = desktop.getByRole('tab', { name: /Todos/ });
  assert.equal(await allTab.getAttribute('aria-selected'), 'true', 'The default project filter must show all projects.');
  assert.ok(await desktop.locator('#projetos').getByRole('link', { name: /Ver projeto em produção/ }).count() >= 13,
    'Every project must expose its original production link.');

  for (let index = 0; index < 13; index += 1) {
    const card = cards.nth(index);
    await card.scrollIntoViewIfNeeded();
    const video = card.locator('video');
    assert.equal(await video.count(), 1, `Project card ${index + 1} must contain a video player.`);
    const sources = await video.locator('source').evaluateAll((nodes) =>
      nodes.map((node) => ({ src: node.getAttribute('src'), type: node.getAttribute('type') }))
    );
    assert.ok(sources.some((source) => source.type === 'video/webm'), `Project ${index + 1} must provide WebM.`);
    assert.ok(sources.some((source) => source.type === 'video/mp4'), `Project ${index + 1} must provide MP4 fallback.`);

    for (const source of sources) {
      const response = await desktop.request.head(new URL(source.src, baseUrl).toString());
      assert.equal(response.status(), 200, `Project ${index + 1} media must return HTTP 200: ${source.src}`);
    }

    const videoHandle = await video.elementHandle();
    await desktop.waitForFunction((element) => element.readyState >= 2, videoHandle, { timeout: 12000 });
    const toggleButton = card.locator(
      'button[aria-label^="Pausar demonstração"], button[aria-label^="Reproduzir demonstração"]'
    );
    const initialLabel = await toggleButton.getAttribute('aria-label');
    const initialState = await videoHandle.evaluate((element) => ({
      paused: element.paused,
      currentTime: element.currentTime,
      readyState: element.readyState,
    }));
    console.log(`Player state before controls (${await card.getAttribute('id')}): ${JSON.stringify({ initialLabel, ...initialState })}`);

    if (initialLabel?.startsWith('Pausar')) {
      await toggleButton.click();
      await desktop.waitForFunction((element) => element.paused, videoHandle, { timeout: 7000 });
    }

    await toggleButton.click();
    await desktop.waitForFunction(
      (element) => !element.paused && element.currentTime > 0,
      videoHandle,
      { timeout: 12000 }
    );

    await toggleButton.click();
    await desktop.waitForFunction((element) => element.paused, videoHandle, { timeout: 7000 });

    await toggleButton.click();
    await desktop.waitForFunction((element) => !element.paused, videoHandle, { timeout: 7000 });
    console.log(`Desktop playback and controls passed: ${await card.getAttribute('id')}`);
  }

  const desktopOverflow = await desktop.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert.ok(desktopOverflow <= 1, `Desktop layout has horizontal overflow: ${desktopOverflow}px.`);

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, deviceScaleFactor: 1 });
  mobile.on('pageerror', (error) => pageErrors.push(error.message));
  mobile.on('console', (message) => {
    if (message.type() === 'error') pageErrors.push(message.text());
  });
  await mobile.goto(baseUrl, { waitUntil: 'networkidle' });
  await mobile.locator('#projetos').waitFor();
  assert.equal(await mobile.locator('#projetos article[id^="projeto-"]').count(), 13,
    'Mobile portfolio must render all 13 projects.');
  const mobileOverflow = await mobile.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert.ok(mobileOverflow <= 1, `Mobile layout has horizontal overflow: ${mobileOverflow}px.`);

  assert.deepEqual(pageErrors, [], `Browser console/page errors detected: ${pageErrors.join(' | ')}`);
  console.log('PASS: 13/13 projects, original links, WebM/MP4 delivery, browser playback and pause/resume, desktop and 390px mobile layout.');
} finally {
  if (browser) await browser.close();
  server.kill('SIGTERM');
  await delay(300);
}
