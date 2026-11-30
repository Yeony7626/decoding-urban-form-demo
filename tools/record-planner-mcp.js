async (page) => {
const TOOL='https://map-explorer-9f6r.onrender.com/'; const LOG=[]; const console={log:(...a)=>LOG.push(a.join(' '))};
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
  const dl = p.waitForEvent("download");
  await p.evaluate((b) => { const a = document.createElement("a"); a.href = "data:video/mp4;base64," + b; a.download = "x.mp4"; document.body.append(a); a.click(); }, b64);
  await (await dl).saveAs(out); await p.close(); return out;
}
async function logPanel(page, tag) {
  const t = await page.locator("body").innerText(); const i = t.indexOf("Baseline GFA");
  console.log(tag + ': ' + t.slice(i, i + 220).replace(/\n/g, ' | '));
}

await page.unroute('**/map-explorer-9f6r.onrender.com/plan.js').catch(() => {}); await page.unroute('**/plan.js').catch(() => {});
const ctx = page.context(); await page.setViewportSize({ width: 1920, height: 1080 });
await page.goto(TOOL); await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
const h = helpers(page);
  await page.goto(TOOL); await h.W(6000); await page.evaluate(CURSOR);
  for (const id of ['TOA rings', 'shadow']) { const cb = page.getByLabel(id); if (await cb.isChecked().catch(() => false)) await cb.uncheck(); }
  const box = page.getByPlaceholder('search address or district');
  await box.fill('433 W 20th Ave'); await box.press('Enter'); await h.W(4500);
  await page.mouse.click(333, 97); await h.W(700);                       // close the site panel
  await page.mouse.move(1100, 600);
  await h.wheel(260, 2, 500);
  await box.fill(''); await page.mouse.move(1500, 950); await h.W(1500);

  const frames = await capture(page, async () => {
    const { W, moveTo, center, clickAt, clickLoc, wheel } = h;
    await W(1500);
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
  });
  await encode(ctx, frames, 'recordings/planner.mp4');
  return LOG.concat(['frames ' + frames.length + ' dur ' + (frames[frames.length-1].t - frames[0].t).toFixed(1)]);
}
