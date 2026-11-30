// Re-record the three screen recordings used in the film.
// Usage:  npm i -D playwright && npx playwright install chromium
//         node tools/record-demos.mjs resident|planner|graphsim
// Output: recordings/<name>.mp4 (1920x1080, H.264, ~30 fps)
//
// How it works: Chrome DevTools screencast captures JPEG frames while Playwright drives
// the page with a visible fake cursor; the frames are then replayed on a canvas in a
// second tab at their original timing and encoded with MediaRecorder to MP4.
// Timings ("marks") below match the step strips / captions in film/src/scene-*.js —
// if you change the click path, update STEPS / GS / camera keys in those scenes too.

import { chromium } from 'playwright';
import fs from 'node:fs';

const TOOL = 'https://map-explorer-9f6r.onrender.com/';
const GRAPH = process.env.GRAPH_VIEWER_URL || 'https://claude.ai/artifact/Sym717q8wY6xB7Rv692yEV';
const which = process.argv[2] || 'resident';

const CURSOR = () => {
  if (document.getElementById('demo-cursor')) return;
  const st = document.createElement('style');
  st.textContent = 'html,body,*{scrollbar-width:none!important}::-webkit-scrollbar{display:none!important}';
  document.head.appendChild(st);
  const c = document.createElement('div'); c.id = 'demo-cursor';
  c.innerHTML = '<svg width="28" height="28" viewBox="0 0 28 28"><path d="M4 2 L4 22 L9.5 17 L13 25 L16.5 23.5 L13 15.8 L20.5 15.8 Z" fill="#111" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  Object.assign(c.style, { position: 'fixed', left: 0, top: 0, zIndex: 2147483647, pointerEvents: 'none', transform: 'translate(-100px,-100px)' });
  document.documentElement.appendChild(c);
  const ring = document.createElement('div');
  Object.assign(ring.style, { position: 'fixed', width: '36px', height: '36px', margin: '-18px 0 0 -18px', borderRadius: '50%', border: '2px solid #1F4DFF', zIndex: 2147483646, pointerEvents: 'none', opacity: 0 });
  document.documentElement.appendChild(ring);
  addEventListener('mousemove', (e) => { c.style.transform = `translate(${e.clientX - 4}px,${e.clientY - 2}px)`; }, true);
  addEventListener('mousedown', (e) => {
    ring.style.transition = 'none'; Object.assign(ring.style, { left: e.clientX + 'px', top: e.clientY + 'px', opacity: 1, transform: 'scale(.5)' });
    requestAnimationFrame(() => requestAnimationFrame(() => { ring.style.transition = 'opacity .5s, transform .5s'; ring.style.opacity = 0; ring.style.transform = 'scale(1.4)'; }));
  }, true);
};

function helpers(page) {
  const W = (ms) => page.waitForTimeout(ms);
  const moveTo = (x, y, ms = 700) => page.mouse.move(x, y, { steps: Math.max(8, Math.round(ms / 16)) });
  const center = async (loc) => { const b = await loc.boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
  const clickAt = async (x, y, ms = 800) => { await moveTo(x, y, ms); await W(180); await page.mouse.down(); await W(70); await page.mouse.up(); };
  const clickLoc = async (loc, ms = 700) => { const [x, y] = await center(loc); await clickAt(x, y, ms); };
  const wheel = async (dy, n, gap = 400) => { for (let i = 0; i < n; i++) { await page.mouse.wheel(0, dy); await W(gap); } };
  return { W, moveTo, center, clickAt, clickLoc, wheel };
}

async function capture(page, run) {
  const s = await page.context().newCDPSession(page);
  const frames = [];
  s.on('Page.screencastFrame', async (f) => { frames.push({ d: f.data, t: f.metadata.timestamp }); try { await s.send('Page.screencastFrameAck', { sessionId: f.sessionId }); } catch {} });
  await s.send('Page.startScreencast', { format: 'jpeg', quality: 72, maxWidth: 1920, maxHeight: 1080, everyNthFrame: 1 });
  try { await run(); } finally { await s.send('Page.stopScreencast').catch(() => {}); await s.detach().catch(() => {}); }
  const last = frames[frames.length - 1]; frames.push({ d: last.d, t: last.t + 1.0 }); // hold the last frame
  return frames;
}

// crop: [sx, sy, sw, sh, dx, dy, dw, dh] on a white 1920x1080 canvas
async function encode(ctx, frames, out, crop = [0, 0, 1920, 1080, 0, 0, 1920, 1080], maxT = Infinity) {
  const p = await ctx.newPage();
  await p.setViewportSize({ width: 1920, height: 1080 });
  await p.setContent('<canvas id="c" width="1920" height="1080"></canvas>');
  const t0 = frames[0].t;
  await p.evaluate(() => { window.F = []; });
  for (let i = 0; i < frames.length; i += 40) {
    const chunk = frames.slice(i, i + 40).filter((f) => f.t - t0 <= maxT).map((f) => [f.d, f.t - t0]);
    await p.evaluate((ch) => { for (const [d, t] of ch) { const b = atob(d), u = new Uint8Array(b.length); for (let k = 0; k < b.length; k++) u[k] = b.charCodeAt(k); window.F.push({ b: new Blob([u], { type: 'image/jpeg' }), t }); } }, chunk);
  }
  await p.bringToFront();
  const b64 = await p.evaluate(async (crop) => {
    const c = document.getElementById('c'), x = c.getContext('2d');
    const draw = (bm) => { x.fillStyle = '#fff'; x.fillRect(0, 0, 1920, 1080); x.drawImage(bm, ...crop); };
    const rec = new MediaRecorder(c.captureStream(30), { mimeType: 'video/mp4;codecs=avc1.640028', videoBitsPerSecond: 3000000 });
    const parts = []; rec.ondataavailable = (e) => e.data.size && parts.push(e.data);
    const done = new Promise((r) => { rec.onstop = r; });
    const f0 = await createImageBitmap(window.F[0].b); draw(f0);
    rec.start(1000);
    const start = performance.now();
    for (const f of window.F) {
      const bm = await createImageBitmap(f.b);
      const wait = f.t * 1000 - (performance.now() - start);
      if (wait > 0) await new Promise((r) => setTimeout(r, wait));
      draw(bm); bm.close();
    }
    await new Promise((r) => setTimeout(r, 400));
    rec.stop(); await done;
    const buf = await new Blob(parts).arrayBuffer();
    let s = ''; const u = new Uint8Array(buf); for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000));
    return btoa(s);
  }, crop);
  fs.mkdirSync('recordings', { recursive: true });
  fs.writeFileSync(out, Buffer.from(b64, 'base64'));
  console.log('wrote', out);
}

// print the capacity figures the tool shows (for the narration and the film text)
async function logPanel(page, tag) {
  const t = await page.locator("body").innerText(); const i = t.indexOf("Baseline GFA");
  console.log(tag + ': ' + t.slice(i, i + 220).replace(/\n/g, ' | '));
}

const browser = await chromium.launch({ headless: false });
const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
const page = await ctx.newPage();
const h = helpers(page);

if (which === 'resident' || which === 'planner') {
  await page.goto(TOOL); await h.W(6000); await page.evaluate(CURSOR);
  for (const id of ['TOA rings', 'shadow']) { const cb = page.getByLabel(id); if (await cb.isChecked().catch(() => false)) await cb.uncheck(); }
  const box = page.getByPlaceholder('search address or district');
  await box.fill('433 W 20th Ave'); await box.press('Enter'); await h.W(4500);
  await page.mouse.click(333, 97); await h.W(700);                       // close the site panel
  await page.mouse.move(1100, 600);
  await h.wheel(which === 'resident' ? 300 : 260, which === 'resident' ? 3 : 2, 500);
  await box.fill(''); await page.mouse.move(1500, 950); await h.W(1500);

  const frames = await capture(page, async () => {
    const { W, moveTo, center, clickAt, clickLoc, wheel } = h;
    await W(1500);
    if (which === 'resident') {
      await clickLoc(page.getByPlaceholder('search address or district'), 900); await W(300);
      await page.keyboard.type('433 W 20th Ave', { delay: 110 }); await W(500); await page.keyboard.press('Enter'); await W(4200);
      await moveTo(960, 560, 900); await wheel(-260, 3, 450); await W(1600);
      await moveTo(190, 333, 1000); await W(1000); await moveTo(190, 293, 500); await W(900); await moveTo(190, 543, 700); await W(1300);
      await moveTo(190, 760, 700); for (let i = 0; i < 7; i++) { await page.mouse.wheel(0, 120); await W(140); }
      await W(700); await moveTo(185, 554, 600); await W(1000); await moveTo(185, 604, 500); await W(1700);
      await clickLoc(page.getByLabel('shadow'), 1000); await W(1200);
      await moveTo(1300, 700, 900); await page.mouse.down({ button: 'right' }); await page.mouse.move(1180, 700, { steps: 70 }); await page.mouse.up({ button: 'right' }); await W(1800);
      await clickLoc(page.getByLabel('TOA rings'), 900); await W(600); await moveTo(960, 560, 800); await wheel(300, 6, 420); await W(2600);
      await clickLoc(page.locator('text=Engines').first(), 1000); await W(500);
      const [rx, ry] = await center(page.getByRole('link', { name: 'R1-1 prototype' })); await moveTo(rx, ry, 600); await W(2600);
    } else {
      await clickLoc(page.getByRole('button', { name: /Plan/ }).first(), 900); await W(1500);
      // the study area: the outer lot lines of both block faces of W 20th Ave, Cambie lane to Yukon St
      // (23 R1-1 lots), 2 m outside, corners NW NE SE SW in lng/lat, projected to the screen at draw time
      const AREA = await page.evaluate(() => {
        const dx = 2 / (111320 * Math.cos(49.253 * Math.PI / 180)), dy = 2 / 110574;
        return [[-123.114501 - dx, 49.253424 + dy], [-123.112779 + dx, 49.253394 + dy], [-123.112805 + dx, 49.252478 - dy], [-123.114524 - dx, 49.252507 - dy]]
          .map((c) => { const q = map.project(c); return [Math.round(q.x), Math.round(q.y)]; });
      });
      for (const [x, y] of AREA.slice(0, 3)) { await clickAt(x, y, 750); await W(350); }
      await moveTo(AREA[3][0], AREA[3][1], 750); await W(200); await page.mouse.dblclick(AREA[3][0], AREA[3][1]); await W(4000);
      await moveTo(960, 620, 800); await page.mouse.wheel(0, -260); await W(1400);
      await moveTo(110, 163, 900); await W(1800);
      await clickLoc(page.getByText('MANUAL OPERATION'), 900); await W(600);
      // wait while the tool builds each lot's default buildings (status chip "default buildings n/m…")
      const settle = async (min) => { const t0 = Date.now(); await W(min); for (let i = 0; i < 60; i++) { const t = await page.locator('body').innerText(); if (!/default buildings [0-9]+[/][0-9]+/.test(t)) break; await W(250); } return Date.now() - t0; };
      const rezone = async (to) => {
        let [x, y] = await center(page.locator('#mSel')); await moveTo(x, y, 600); await page.selectOption('#mSel', 'street:W 20TH AV'); await W(500);
        [x, y] = await center(page.locator('#mAct')); await moveTo(x, y, 500); await page.selectOption('#mAct', 'rezone'); await W(500);
        await clickLoc(page.locator('#mTo'), 600); await page.keyboard.press('Control+A'); await page.keyboard.type(to, { delay: 140 }); await W(400);
        await clickLoc(page.getByRole('button', { name: 'Add to ledger' }), 600);
      };
      // Option A: gentle infill, RT-7
      await rezone('RT-7'); console.log('A built in ms ' + await settle(1500)); await logPanel(page, 'A');
      await moveTo(1560, 880, 1200); await W(5000);
      // Option B: larger mixed-use blocks, C-2C (the last move wins)
      await rezone('C-2C'); console.log('B built in ms ' + await settle(1500)); await logPanel(page, 'B');
      await moveTo(1560, 880, 1200); await W(3800);
      await moveTo(110, 181, 900); await W(1200); await moveTo(110, 199, 500); await W(1800);
      const [lx, ly] = await center(page.getByText(/rezone W 20TH AV to C-2C/).first()); await moveTo(lx + 40, ly, 900); await W(2200); // hover only: the ledger, both moves kept
    }
  });
  await encode(ctx, frames, `recordings/${which}.mp4`);
  // Note: each planner take saves a "Plan <date>" in the tool's saved plans; delete it there afterwards.
} else if (which === 'graphsim') {
  await page.goto(GRAPH); await h.W(8000);
  const fr = page.frames().find((f) => f.url().includes('claudeusercontent'));
  await fr.locator('#btn-data').click(); await h.W(1200);
  if (!(await fr.evaluate(() => !document.getElementById('split').classList.contains('env-off')))) { await fr.locator('#btn-env').click(); await h.W(2500); }
  await fr.evaluate(CURSOR); await page.mouse.move(1000, 560);
  const slide = async (id, lo, hi, from, to, steps) => { const b = await fr.locator(id).boundingBox(); const y = b.y + b.height / 2, X = (v) => b.x + 8 + (v - lo) / (hi - lo) * (b.width - 16); await h.moveTo(X(from), y, 700); await h.W(200); await page.mouse.down(); await page.mouse.move(X(to), y, { steps }); await page.mouse.up(); };
  const frames = await capture(page, async () => {
    const { W, moveTo, clickAt } = h;
    await W(1400);
    await clickAt(352, 857, 1000); await W(2800);                        // Fourplex node in the typology star
    await moveTo(1620, 470, 700); await page.mouse.down(); await page.mouse.move(1500, 455, { steps: 60 }); await page.mouse.up(); await W(700);
    await slide('#rg-front', 0, 12, 4.9, 8.0, 50); await W(1400);
    await slide('#rg-height', 3, 13.2, 11.5, 13.0, 40); await W(2600);  // over 11.5 m: massing + clause go red
    await slide('#rg-height', 3, 13.2, 13.0, 11.0, 30); await W(1600);
  });
  // drop the claude.ai header bar (46 px) and the bottom scrollbar, keep full width
  await encode(ctx, frames, 'recordings/graph-massing.mp4', [0, 46, 1920, 1012, 0, 34, 1920, 1012], 20.6);
}
await browser.close();
