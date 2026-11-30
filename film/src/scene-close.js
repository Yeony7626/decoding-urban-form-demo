const { seg, eo, eio, lerp } = kit;
kit.scene('close', {
  init(kit) {
    kit.stage.append(kit.h('<div class="ground" style="background:var(--second)">' +
      '<div class="cam close-cam">' +
      '<svg class="art" viewBox="0 0 1600 900"><g transform="translate(518 250) scale(.36)">' +
        W.lot('close-env', { env: 'var(--ground)', lot: 'var(--grey)', fill: 'var(--tint2)' }) +
      '</g></svg>' +
      '<div class="words close-words" style="left:0;right:0;top:612px;align-items:center;gap:22px;text-align:center">' +
        '<h1 class="d w close-title" style="font-size:92px;line-height:1">Decoding Urban Form</h1>' +
        '<p class="close-line" style="font-size:34px;color:color-mix(in srgb, var(--ground) 72%, var(--second))">Making zoning visible today, and a foundation for reasoning about the city tomorrow.</p>' +
      '</div>' +
      '<div class="words close-url" style="left:0;right:0;bottom:92px;align-items:center"><p class="m" style="font-size:20px;color:var(--grey)">map-explorer-9f6r.onrender.com · GenEnv</p></div>' +
    '</div></div>'));
    const q = (s) => kit.stage.querySelector(s);
    this.env = W.lotRefs(kit.stage, 'close-env');
    Object.assign(this, { cam: q('.close-cam'), title: q('.close-title'), line: q('.close-line'), url: q('.close-url') });
  },
  render(t) {
    W.cap(kit, 'close', t);
    W.push(this.cam, t, 12, 1.0, 1.035, 960, 520);
    // the envelope draws in white and rises once, its roof in blue
    W.draw(this.env.lot, eio(seg(t, -0.2, 1.0)));
    W.extrude(this.env, W.eo(seg(t, 0.5, 1.9)) * (1 + 0.01 * Math.sin(t * 2.1) * seg(t, 2, 3)));
    const on = eo(seg(t, 0.4, 0.8));
    [this.env.top, this.env.right, this.env.front, this.env.hid].forEach((el) => { el.style.opacity = on; });
    W.fade(this.title, t, 0.5, 0.8, 18);
    W.fade(this.line, t, 1.6, 0.8, 12);
    W.fade(this.url, t, 2.8, 0.8, 8);
  },
});
