const { seg, eo, eio, lerp } = kit;
kit.scene('ghost', {
  init(kit) {
    const P = (cls, d, w, c) => '<path class="' + cls + '" pathLength="1" d="' + d + '" style="fill:none;stroke:' + c + ';stroke-width:' + w + '"/>';
    kit.stage.append(kit.h('<div class="ground">' +
      '<div class="cam ghost-cam">' +
      '<svg class="art" viewBox="0 0 1600 900"><g transform="translate(140 30)">' +
        W.lot('ghost-env', { env: 'var(--grey)', ghost: true }) +
        '<g class="ghost-dims">' +
          P('ghost-d0', 'M830 286.8H880M830 424.8H880', 1, 'var(--second)') +
          P('ghost-d1', 'M868 286.8V424.8', 1.4, 'var(--second)') +
          P('ghost-d2', 'M862 292.8L874 280.8M862 430.8L874 418.8', 1.4, 'var(--second)') +
          P('ghost-d3', 'M600.5 574.8L527.8 616.8M594.5 580.8L606.5 568.8M521.8 622.8L533.8 610.8', 1.8, 'var(--main)') +
          P('ghost-d4', 'M564 596L520 680H400', 1, 'var(--main)') +
          P('ghost-d5', 'M825 428L960 500H1060', .8, 'var(--second)') +
        '</g></g></svg>' +
      '<div class="u">' +
        '<div class="words ghost-h" style="left:1036px;top:356px;gap:8px"><p class="m" style="font-size:20px">Height</p><p class="m" style="font-size:20px">§3.2.2.3</p></div>' +
        '<div class="words ghost-f b" style="left:520px;top:718px"><p class="m" style="font-size:20px">Front yard 4.9 m · §3.2.2.4</p></div>' +
        '<div class="words ghost-s" style="left:1100px;top:538px"><p class="m" style="font-size:18px">Side yard 1.2 m · §3.2.2.5</p></div>' +
        '<div class="words ghost-r" style="left:230px;top:300px;gap:8px"><p class="m" style="font-size:18px">FSR 0.60 · §3.2.1.1</p><p class="m" style="font-size:18px">Rear yard 10.7 m · §3.2.2.6</p></div>' +
      '</div></div>' +
      '<div class="words ghost-cap" style="left:0;right:0;bottom:130px;align-items:center"><p class="g" style="font-size:32px">Every number is defined. The building is not.</p></div>' +
      '<div class="strip"><span class="m">Decoding Urban Form</span><span class="m">02 · Problem</span></div>' +
    '</div>'));
    const q = (s) => kit.stage.querySelector(s);
    this.env = W.lotRefs(kit.stage, 'ghost-env');
    W.extrude(this.env, 1);
    this.box = [this.env.top, this.env.right, this.env.front, this.env.hid];
    this.d = [0, 1, 2, 3, 4, 5].map((i) => q('.ghost-d' + i));
    Object.assign(this, { cam: q('.ghost-cam'), h: q('.ghost-h'), f: q('.ghost-f'), s: q('.ghost-s'), r: q('.ghost-r'), cap: q('.ghost-cap') });
  },
  render(t) {
    W.cap(kit, 'ghost', t);
    W.push(this.cam, t, 15, 1.0, 1.06, 960, 520);
    W.draw(this.env.lot, eio(seg(t, -0.4, 1.4)));
    // the building never resolves: a dashed ghost that slowly comes and goes
    const ghost = eo(seg(t, 0.8, 2)) * (0.55 + 0.3 * Math.sin(t * 1.4));
    this.box.forEach((el) => { el.style.opacity = ghost; });
    // the numbers arrive one by one, height first, in blue
    W.draw(this.d[0], eio(seg(t, 2.2, 2.8)));
    W.draw(this.d[1], eio(seg(t, 2.6, 3.4)));
    W.draw(this.d[2], eio(seg(t, 3.2, 3.6)));
    W.fade(this.h, t, 3.3, 0.6);
    W.draw(this.d[3], eio(seg(t, 4.4, 5.2)));
    W.draw(this.d[4], eio(seg(t, 5, 5.8)));
    W.fade(this.f, t, 5.5, 0.6);
    W.draw(this.d[5], eio(seg(t, 6.2, 7)));
    W.fade(this.s, t, 6.8, 0.6);
    W.fade(this.r, t, 7.6, 0.6);
    W.fade(this.cap, t, 9.6, 0.8, 18);
  },
});
