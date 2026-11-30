const { seg, eo, eio, lerp } = kit;
kit.scene('decode', {
  init(kit) {
    const P = (cls, d, w, c) => '<path class="' + cls + '" pathLength="1" d="' + d + '" style="fill:none;stroke:' + c + ';stroke-width:' + w + '"/>';
    kit.stage.append(kit.h('<div class="ground">' +
      '<div class="cam decode-cam">' +
      '<svg class="art" viewBox="0 0 1600 900">' +
        P('decode-div', 'M560 120V640M1040 120V640', .8, 'var(--second)') +
        P('decode-rule', 'M80 170H520M600 170H1000M1080 170H1520', .8, 'var(--second)') +
        '<g class="decode-c1">' + W.bars(kit, 21, 80, 260, 3, 400, 20) + W.bars(kit, 22, 80, 470, 4, 400, 20) +
          '<rect class="decode-mark" x="80" y="350" width="5" height="80" style="fill:var(--main)"/></g>' +
        '<g transform="translate(404 214) scale(.6)">' + W.lot('decode-env', { env: 'var(--main)', fill: 'var(--tint)' }) + '</g>' +
        '<g class="decode-rows" style="stroke:var(--hair);stroke-width:1"><path class="decode-r0" d="M1080 284H1520"/><path class="decode-r1" d="M1080 348H1520"/><path class="decode-r2" d="M1080 412H1520"/></g>' +
      '</svg>' +
      '<div class="u">' +
        '<div class="lab m decode-h0" style="left:80px;top:150px;font-size:18px">01 Policy</div>' +
        '<div class="lab m decode-h1" style="left:600px;top:150px;font-size:18px">02 Massing</div>' +
        '<div class="lab m decode-h2" style="left:1080px;top:150px;font-size:18px">03 Impact</div>' +
        '<div class="words decode-clause" style="left:100px;top:362px;gap:10px"><p style="font-size:23px">Front yard ≥ 4.9 m</p><p class="m g" style="font-size:16px">R1-1 · §3.2.2.4</p></div>' +
        '<div class="lab g decode-v0" style="left:1080px;top:262px;font-size:21px">Floor area</div><div class="lab end b decode-n0" style="left:1520px;top:262px;font-size:23px;font-weight:600;font-variant-numeric:tabular-nums">191.6 m²</div>' +
        '<div class="lab g decode-v1" style="left:1080px;top:326px;font-size:21px">Homes</div><div class="lab end decode-n1" style="left:1520px;top:326px;font-size:23px;font-weight:600">3</div>' +
        '<div class="lab g decode-v2" style="left:1080px;top:390px;font-size:21px">Clause checks</div><div class="lab end decode-n2" style="left:1520px;top:390px;font-size:23px;font-weight:600">10 pass</div>' +
        '<div class="lab m g decode-foot" style="left:1080px;top:452px;font-size:15px">433 W 20th Av · house, suite, laneway</div>' +
      '</div></div>' +
      '<div class="words decode-title" style="left:0;right:0;top:770px;align-items:center"><h1 class="d" style="font-size:72px;line-height:1">Decoding Urban Form</h1></div>' +
      '<div class="strip"><span class="m">Decoding Urban Form</span><span class="m">03 · What it is</span></div>' +
    '</div>'));
    const q = (s) => kit.stage.querySelector(s);
    this.env = W.lotRefs(kit.stage, 'decode-env');
    this.c1 = q('.decode-c1');
    this.heads = [0, 1, 2].map((i) => q('.decode-h' + i));
    this.rows = [0, 1, 2].map((i) => [q('.decode-v' + i), q('.decode-n' + i), q('.decode-r' + i)]);
    Object.assign(this, { cam: q('.decode-cam'), div: q('.decode-div'), rule: q('.decode-rule'), mark: q('.decode-mark'),
      clause: q('.decode-clause'), foot: q('.decode-foot'), title: q('.decode-title'), total: q('.decode-n0') });
  },
  render(t, kit) {
    W.cap(kit, 'decode', t);
    W.push(this.cam, t, 20, 1.0, 1.04, 960, 420);
    // the title lands first, with the line that names it
    W.fade(this.title, t, -0.3, 0.9, 22);
    // the sheet's frame draws in, then the three column heads
    W.draw(this.div, eio(seg(t, 0.4, 1.6)));
    W.draw(this.rule, eio(seg(t, 0.6, 1.8)));
    this.heads.forEach((el, i) => W.fade(el, t, 1 + i * 0.3, 0.5, 8));
    // 01 the rule as text
    this.c1.style.opacity = eo(seg(t, 2.2, 2.9));
    this.mark.setAttribute('height', (80 * eio(seg(t, 2.6, 3.3))).toFixed(1));
    W.fade(this.clause, t, 3, 0.6, 10);
    // 02 the same rule as form: the lot draws, the envelope rises in blue
    W.draw(this.env.lot, eio(seg(t, 4.2, 5.2)));
    W.extrude(this.env, W.eo(seg(t, 4.9, 6.6)) * (1 + 0.012 * Math.sin(t * 2.1) * seg(t, 6.6, 7.6)));
    const on = eo(seg(t, 4.8, 5.2));
    [this.env.top, this.env.right, this.env.front, this.env.hid].forEach((el) => { el.style.opacity = on; });
    // 03 what it allows, measured
    this.rows.forEach((r, i) => { W.fade(r[0], t, 7 + i * 0.4, 0.5, 8); W.fade(r[1], t, 7.1 + i * 0.4, 0.5, 8); r[2].style.opacity = eo(seg(t, 7 + i * 0.4, 7.5 + i * 0.4)); });
    kit.count(this.total, t, 7.2, 8.8);
    W.fade(this.foot, t, 8.6, 0.5, 6);
  },
});
