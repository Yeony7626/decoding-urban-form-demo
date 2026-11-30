const FROM = 0; // clip second at the scene's start
const { seg, eo } = kit;
// captions, timed in clip seconds: [in, out]
const GS = [[0.3, 6.2], [7.6, 11.6], [12.6, 17.4], [17.8, 21]];
kit.scene('graphsim', {
  init(kit) {
    kit.css('.graphsim-v{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}' +
      '.graphsim-card{position:absolute;left:520px;bottom:84px;background:var(--second);color:var(--ground);padding:20px 30px 22px 34px;border-left:8px solid var(--main);max-width:600px}');
    this.v = kit.video('graphsim.mp4', { from: FROM, class: 'graphsim-v' });
    kit.stage.append(this.v);
    kit.stage.append(kit.h('<div class="graphsim-over">' +
      '<div class="words graphsim-card graphsim-c0" style="gap:10px"><p class="m" style="font-size:17px">R1-1 knowledge graph · live envelope</p><p class="d" style="font-size:32px;line-height:1.15">Pick a building type: its rules build the form.</p></div>' +
      '<div class="words graphsim-card graphsim-c1" style="gap:10px"><p class="m" style="font-size:17px">Front yard 4.9 → 8 m</p><p class="d" style="font-size:32px;line-height:1.15">Move a rule, and the envelope follows.</p></div>' +
      '<div class="words graphsim-card graphsim-c2" style="gap:10px"><p class="m" style="font-size:17px">Height past 11.5 m</p><p class="d" style="font-size:32px;line-height:1.15">The form and its clause, §3.1.2.5, are flagged red.</p></div>' +
      '<div class="words graphsim-card graphsim-c3" style="gap:10px"><p class="m" style="font-size:17px">Height 11 m</p><p class="d" style="font-size:32px;line-height:1.15">Back within limits.</p></div>' +
    '</div>'));
    this.cards = [0, 1, 2, 3].map((i) => kit.stage.querySelector('.graphsim-c' + i));
  },
  render(t) {
    W.cap(kit, 'graphsim', t);
    const c = t + FROM;
    this.cards.forEach((el, i) => {
      const k = eo(seg(c, GS[i][0], GS[i][0] + 0.45)) * (1 - seg(c, GS[i][1] - 0.35, GS[i][1]));
      el.style.opacity = k;
      el.style.transform = 'translateY(' + ((1 - eo(seg(c, GS[i][0], GS[i][0] + 0.45))) * 16).toFixed(1) + 'px)';
    });
  },
});
