const { seg, eo, eio, lerp } = kit;
// Title: the city as a white architectural study model with soft cast shadows. The only colour is W 20th Ave:
// its envelopes rise in blue over a pool of blue light. Haze fades the far city to white and leaves room for the title.
kit.scene('intro', {
  init(kit) {
    const B = W.SC.build(kit, 'intro', { model: true, shadow: true, glow: true });
    this.B = B;
    kit.stage.append(kit.h('<div class="ground">' +
      '<svg class="art intro-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">' + B.svg + '</svg>' +
      '<div class="intro-haze"></div>' +
      '<div class="words intro-words" style="left:96px;top:190px;gap:26px;max-width:860px">' +
        '<p class="m b intro-kicker" style="font-size:22px">GenEnv · Vancouver zoning explorer</p>' +
        '<h1 class="d intro-title" style="font-size:132px;line-height:.94">Decoding Urban Form</h1>' +
        '<p class="intro-sub" style="font-size:36px;line-height:1.3">Zoning made visible, testable and computable.</p>' +
      '</div>' +
      '<div class="strip"><span class="m">Decoding Urban Form</span><span class="m">00 · Title</span></div>' +
    '</div>'));
    kit.css('.intro-haze{position:absolute;inset:0;pointer-events:none;background:' +
      'linear-gradient(108deg, var(--ground) 0%, var(--ground) 30%, color-mix(in srgb, var(--ground) 78%, transparent) 42%, transparent 56%),' +
      'radial-gradient(ellipse 62% 70% at 62% 62%, transparent 50%, color-mix(in srgb, var(--ground) 85%, transparent) 100%)}' +
      '.intro-hoodline,.intro-cityline{display:none}');
    W.SC.bind(kit.stage, B);
    const q = (s) => kit.stage.querySelector(s);
    Object.assign(this, { svg: q('.intro-svg'), glow: q('.intro-glow'), kicker: q('.intro-kicker'), title: q('.intro-title'), sub: q('.intro-sub') });
  },
  render(t) {
    W.cap(kit, 'intro', t);
    // one slow push over the model: W 20th Ave in the middle distance, the downtown towers rising behind the water
    const p = eio(seg(t, -0.5, 9.5)), vw = lerp(1820, 1640, p), vh = vw * 9 / 16, fx = lerp(120, 145, p), fy = lerp(540, 540, p);
    this.svg.setAttribute('viewBox', (fx - vw / 2).toFixed(2) + ' ' + (fy - vh / 2).toFixed(2) + ' ' + vw.toFixed(2) + ' ' + vh.toFixed(2));
    // the street's envelopes and buildings rise a beat after the title lands, and the light under them comes up
    W.SC.grow(this.B, { lotenv: W.eo(seg(t, 1.4, 2.6)), env: W.eo(seg(t, 1.4, 2.8)), lot: W.eo(seg(t, 2.4, 3.6)), st: W.eo(seg(t, 2.4, 3.8)) }, () => 1);
    this.glow.style.opacity = eo(seg(t, 1.2, 3.2)) * (0.9 + 0.1 * Math.sin(t * 1.6));
    W.SC.traffic(this.B, t + 20, 1);
    W.fade(this.kicker, t, -0.2, 0.6, 10);
    W.fade(this.title, t, 0.1, 0.9, 20);
    W.fade(this.sub, t, 1.2, 0.8, 12);
  },
});
