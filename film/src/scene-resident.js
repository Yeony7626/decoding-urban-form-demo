const FROM = 0; // clip second at the scene's start
const { seg, eo } = kit;
// moments in the recording, in clip seconds, so they stay put after a trim
const STEPS = [1.5, 5.0, 13.3, 18.4, 24.3, 31.8, 40.3];
kit.scene('resident', {
  init(kit) {
    kit.css('.resident-v{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}' +
      '.resident-card{position:absolute;left:48px;bottom:100px;background:var(--second);color:var(--ground);padding:24px 36px 26px 40px;border-left:8px solid var(--main)}' +
      '.resident-strip{position:absolute;right:48px;bottom:100px;background:var(--ground);border:1px solid var(--second);padding:14px 22px;display:flex;gap:14px;align-items:center;font-size:17px}' +
      '.resident-strip span{color:var(--grey);padding-bottom:4px;border-bottom:2px solid transparent}' +
      '.resident-strip span.on{color:var(--main);border-bottom-color:var(--main)}');
    this.v = kit.video('resident.mp4', { from: FROM, class: 'resident-v' });
    kit.stage.append(this.v);
    kit.stage.append(kit.h('<div class="resident-over">' +
      '<div class="words resident-card" style="gap:12px"><p class="m" style="font-size:20px">Scenario 1 · Resident</p><p class="d" style="font-size:46px;line-height:1.1">What could be built on the lot next door?</p></div>' +
      '<div class="resident-strip m"><span>Search</span><b class="g">→</b><span>Envelope</span><b class="g">→</b><span>Options</span><b class="g">→</b><span>Clauses</span><b class="g">→</b><span>Shadow</span><b class="g">→</b><span>TOA</span><b class="g">→</b><span>Rules</span></div>' +
    '</div>'));
    const q = (s) => kit.stage.querySelector(s);
    this.card = q('.resident-card');
    this.strip = q('.resident-strip');
    this.steps = [...this.strip.querySelectorAll('span')];
  },
  render(t) {
    W.cap(kit, 'resident', t);
    const c = t + FROM;
    // the question card slides in, holds, and gives way to the step strip as the panel opens
    const cin = eo(seg(c, -0.2, 0.6)), cout = seg(c, 4.3, 4.8);
    this.card.style.opacity = cin * (1 - cout);
    this.card.style.transform = 'translateX(' + ((1 - cin) * -40).toFixed(1) + 'px)';
    this.strip.style.opacity = eo(seg(c, 4.6, 5.2));
    let cur = 0;
    STEPS.forEach((s, i) => { if (c >= s) cur = i; });
    this.steps.forEach((el, i) => el.classList.toggle('on', i === cur));
  },
});
