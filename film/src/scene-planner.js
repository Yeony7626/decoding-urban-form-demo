const FROM = 0; // clip second at the scene's start
const { seg, eo, eio } = kit;
const at = (s) => s - FROM;
// moments in the recording, in clip seconds: draw, baseline, option A, option B, ledger
const STEPS = [3.0, 9.5, 15.8, 27.7, 41.3];
// the tool rebuilds the street's buildings at these clip seconds: RT-7 (A), then C-2C (B)
const RA = 21.0, RB = 32.8;
const bump = (c, a, b, d, e) => seg(c, a, b) * (1 - seg(c, d, e));
kit.scene('planner', {
  init(kit) {
    kit.css('.planner-layer,.planner-v{position:absolute;inset:0;width:100%;height:100%}.planner-v{object-fit:cover}' +
      '.planner-card{position:absolute;right:48px;bottom:100px;background:var(--second);color:var(--ground);padding:24px 36px 26px 40px;border-left:8px solid var(--main);max-width:1000px}' +
      '.planner-res{position:absolute;right:48px;top:110px;width:560px;background:var(--second);color:var(--ground);padding:22px 32px 24px 36px;border-left:8px solid var(--main)}' +
      '.planner-res .row{display:flex;justify-content:space-between;align-items:baseline;gap:20px}' +
      '.planner-strip{position:absolute;right:48px;bottom:100px;background:var(--ground);border:1px solid var(--second);padding:14px 22px;display:flex;gap:14px;align-items:center;font-size:17px}' +
      '.planner-strip span{color:var(--grey);padding-bottom:4px;border-bottom:2px solid transparent}' +
      '.planner-strip span.on{color:var(--main);border-bottom-color:var(--main)}');
    this.layer = kit.el('div', { class: 'planner-layer' });
    this.layer.append(kit.video('planner.mp4', { from: FROM, class: 'planner-v' }));
    kit.stage.append(this.layer);
    kit.stage.append(kit.h('<div class="planner-over">' +
      '<div class="words planner-card" style="gap:12px"><p class="m" style="font-size:20px">Scenario 2 · Planner</p><p class="d" style="font-size:46px;line-height:1.1">What would two different zonings build on W 20th Ave?</p></div>' +
      // option A: the tool builds the RT-7 forms; it does not count this move's homes yet, so no number is shown
      '<div class="words planner-res planner-ra" style="gap:10px"><p class="m" style="font-size:18px">Option A · Rezone to RT-7</p>' +
        '<p class="d" style="font-size:44px;line-height:1.05">Multiple dwellings</p>' +
        '<p class="m" style="font-size:15px;opacity:.75">23 lots rebuilt by the tool from RT-7 rules · home count: next</p></div>' +
      '<div class="words planner-res planner-rb" style="gap:10px"><p class="m" style="font-size:18px">Option B · Rezone to C-2C</p>' +
        '<div class="row"><p class="d" style="font-size:44px;line-height:1.05">~294 → ~337</p><p class="d" style="font-size:44px;line-height:1.05;color:#8FA8FF">+15%</p></div>' +
        '<p class="m" style="font-size:15px;opacity:.75">Homes on 23 lots, today → with C-2C · mixed-use blocks</p></div>' +
      '<div class="planner-strip m"><span>Draw</span><b class="g">→</b><span>Baseline</span><b class="g">→</b><span>Option A</span><b class="g">→</b><span>Option B</span><b class="g">→</b><span>Ledger</span></div>' +
    '</div>'));
    const q = (s) => kit.stage.querySelector(s);
    this.card = q('.planner-card');
    this.ra = q('.planner-ra');
    this.rb = q('.planner-rb');
    this.strip = q('.planner-strip');
    this.steps = [...this.strip.querySelectorAll('span')];
    // for each option the camera moves in on the street as the tool rebuilds it; for B it then reads the figures
    const mid = { cx: kit.W / 2, cy: kit.H / 2, z: 1 }, mass = { cx: 980, cy: 590, z: 1.7 }, fig = { cx: 436, cy: 245, z: 2.2 };
    this.cam = new kit.Camera(this.layer);
    this.cam.set([
      { t: at(RA - 0.6), ...mid }, { t: at(RA + 0.8), ...mass, ease: eio }, { t: at(RA + 5.4), ...mass }, { t: at(RA + 6.4), ...mid, ease: eio },
      { t: at(RB - 0.4), ...mid }, { t: at(RB + 1.0), ...mass, ease: eio }, { t: at(RB + 4.4), ...mass }, { t: at(RB + 5.6), ...fig, ease: eio }, { t: at(RB + 8.0), ...fig }, { t: at(RB + 9.0), ...mid, ease: eio },
    ]);
  },
  render(t) {
    W.cap(kit, 'planner', t);
    this.cam.apply(t);
    const c = t + FROM;
    const cin = eo(seg(c, -0.2, 0.6)), cout = seg(c, 4.6, 5.1);
    this.card.style.opacity = cin * (1 - cout);
    this.card.style.transform = 'translateY(' + ((1 - cin) * 24).toFixed(1) + 'px)';
    // each option's card while the camera is in; the strip steps aside meanwhile
    const a = bump(c, RA + 1.0, RA + 1.5, RA + 5.6, RA + 6.0), b = bump(c, RB + 1.2, RB + 1.7, RB + 8.2, RB + 8.6);
    [[this.ra, a], [this.rb, b]].forEach(([el, k]) => { el.style.opacity = eo(k); el.style.transform = 'translateY(' + ((1 - eo(k)) * 18).toFixed(1) + 'px)'; });
    const away = bump(c, RA - 0.4, RA, RA + 6.2, RA + 6.6) + bump(c, RB - 0.2, RB + 0.2, RB + 8.8, RB + 9.2);
    this.strip.style.opacity = eo(seg(c, 4.9, 5.5)) * (1 - away);
    let cur = 0;
    STEPS.forEach((s, i) => { if (c >= s) cur = i; });
    this.steps.forEach((el, i) => el.classList.toggle('on', i === cur));
  },
});
