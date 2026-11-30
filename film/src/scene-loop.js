const { seg, eo, eio, lerp } = kit;
// The planning loop, drawn around the city. Centre and radius in stage px; nodes at these angles (degrees).
const LC = [1100, 540], LR = 290, LA = [-90, -18, 54, 126, 198];
const LT = [6.0, 7.8, 9.6, 11.8, 21.0]; // when each step lands, on its spoken word
// two options compared on what they would do: [measure, option A, option B] as shares of the bar (illustrative)
const LOOP_CMP = [['Homes near transit', 0.55, 0.85], ['Sun on parks', 0.8, 0.62], ['Tree canopy kept', 0.7, 0.9], ['Carbon per home', 0.75, 0.5], ['Walk to a park', 0.6, 0.78]];
const lpt = (deg, r) => [LC[0] + (r || LR) * Math.cos(deg * Math.PI / 180), LC[1] + (r || LR) * Math.sin(deg * Math.PI / 180)];
kit.scene('loop', {
  init(kit) {
    let arcs = '';
    for (let i = 0; i < 5; i++) {
      const a0 = LA[i] + 7, a1 = (i < 4 ? LA[i + 1] : LA[0] + 360) - 7, p0 = lpt(a0), p1 = lpt(a1), h = lpt(a1 - 3, LR - 9), h2 = lpt(a1 - 3, LR + 9);
      arcs += '<path class="loop-a' + i + '" pathLength="1" d="M' + p0[0].toFixed(1) + ' ' + p0[1].toFixed(1) + ' A' + LR + ' ' + LR + ' 0 0 1 ' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) + '" style="fill:none;stroke:var(--second);stroke-width:2"/>' +
        '<path class="loop-h' + i + '" d="M' + h[0].toFixed(1) + ' ' + h[1].toFixed(1) + ' L' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) + ' L' + h2[0].toFixed(1) + ' ' + h2[1].toFixed(1) + '" style="fill:none;stroke:var(--second);stroke-width:2"/>';
    }
    const nodes = LA.map((d, i) => { const p = lpt(d); return '<circle class="loop-n' + i + '" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="17" style="fill:' + (i < 3 ? 'var(--main)' : 'var(--second)') + '"/>'; }).join('');
    let row = '';
    for (let i = 0; i < 12; i++) row += '<rect x="' + (1020 + i * 14) + '" y="' + 518 + '" width="10" height="18" style="fill:var(--tint);stroke:var(--main);stroke-width:1"/><rect x="' + (1020 + i * 14) + '" y="' + 546 + '" width="10" height="18" style="fill:var(--tint);stroke:var(--main);stroke-width:1"/>';
    kit.stage.append(kit.h('<div class="ground"><div class="loop-shift" style="position:absolute;inset:0;transform:translateX(150px)">' +
      '<svg class="art loop-svg" viewBox="0 0 1920 1080">' +
        '<defs><clipPath id="loop-clip"><circle cx="1100" cy="540" r="175"/></clipPath><pattern id="loop-grid" x="-26" y="-1" width="114" height="54" patternUnits="userSpaceOnUse"><rect x="3" y="3" width="108" height="48" style="fill:none;stroke:var(--second);stroke-width:.8"/></pattern></defs>' +
        '<g class="loop-city" clip-path="url(#loop-clip)"><rect x="900" y="340" width="400" height="400" fill="url(#loop-grid)"/>' + row + '</g>' +
        '<circle class="loop-ring" cx="1100" cy="540" r="175" style="fill:none;stroke:var(--second);stroke-width:1"/>' +
        arcs + nodes +
        '<circle class="loop-dot" r="8" style="fill:var(--main)"/>' +
      '</svg>' +
      '<div class="words loop-l0" style="left:800px;width:600px;top:104px;align-items:center;gap:4px;text-align:center"><p class="d" style="font-size:38px">Propose</p><p class="m g" style="font-size:16px">a change, in words or numbers</p></div>' +
      '<div class="words loop-l1" style="left:1412px;top:410px;gap:4px"><p class="d" style="font-size:38px">Test</p><p class="m g" style="font-size:16px">rules, form, capacity</p></div>' +
      '<div class="words loop-l2" style="left:1306px;top:778px;gap:4px"><p class="d" style="font-size:38px">Compare</p><p class="m g" style="font-size:16px">options side by side</p></div>' +
      '<div class="words loop-l3" style="right:1028px;top:778px;gap:4px;align-items:flex-end;text-align:right"><p class="d" style="font-size:38px">Discuss</p><p class="m g" style="font-size:16px">residents see their own street</p></div>' +
      '<div class="words loop-l4" style="right:1132px;top:410px;gap:4px;align-items:flex-end;text-align:right"><p class="d" style="font-size:38px">Decide</p><p class="m g" style="font-size:16px">with the evidence in view</p></div>' +
      '</div>' + // end of the loop, shifted right to leave room for the comparison
      // comparing two options on what they would do (bars are illustrative: these measures are what comes next)
      '<div class="words loop-cmp" style="left:96px;top:300px;width:490px;gap:12px;padding:20px 24px;background:var(--ground);border:2px dashed var(--accent)">' +
        '<div class="loop-cmphead"><p class="m o" style="font-size:16px;margin:0">Compare options · illustrative</p><p class="m" style="font-size:16px;margin:0"><span class="g">A</span>   <span class="o">B</span></p></div>' +
        LOOP_CMP.map((r, i) => '<div class="loop-cr loop-cr' + i + '"><span>' + r[0] + '</span><i class="loop-ba" style="width:' + r[1] * 100 + '%"></i><i class="loop-bb" style="width:' + r[2] * 100 + '%"></i></div>').join('') +
      '</div>' +
      '<div class="words loop-title" style="left:96px;top:84px"><h2 class="d" style="font-size:52px;line-height:1.05">Planning with the tool</h2></div>' +
      '<div class="words loop-key" style="left:96px;top:170px;gap:10px"><p class="m b" style="font-size:17px">Blue · in the tool today</p></div>' +
      '<div class="words loop-end" style="left:96px;right:96px;bottom:92px"><p class="d" style="font-size:40px;line-height:1.12">Options seen, measured and discussed before anything is built.</p></div>' +
      '<div class="strip"><span class="m">Decoding Urban Form</span><span class="m">08 · Potential</span></div>' +
    '</div>'));
    const q = (s) => kit.stage.querySelector(s);
    this.n = LA.map((d, i) => q('.loop-n' + i));
    this.l = LA.map((d, i) => q('.loop-l' + i));
    this.a = LA.map((d, i) => [q('.loop-a' + i), q('.loop-h' + i)]);
    kit.css('.loop-cmphead{display:flex;justify-content:space-between;align-items:baseline}' +
      '.loop-cr{display:grid;grid-template-columns:200px 1fr;grid-template-rows:12px 12px;column-gap:16px;row-gap:5px;align-items:center}' +
      '.loop-cr span{grid-row:1 / span 2;font-size:20px}.loop-cr i{display:block;height:12px;transform-origin:0 50%}' +
      '.loop-ba{background:var(--bar)}.loop-bb{border:2px dashed var(--accent);box-sizing:border-box;background:color-mix(in srgb, var(--accent) 14%, transparent)}');
    this.cmp = q('.loop-cmp');
    this.cr = [...kit.stage.querySelectorAll('.loop-cr')].map((el) => [el, el.querySelector('.loop-ba'), el.querySelector('.loop-bb')]);
    Object.assign(this, { city: q('.loop-city'), ring: q('.loop-ring'), dot: q('.loop-dot'), title: q('.loop-title'), key: q('.loop-key'), end: q('.loop-end') });
  },
  render(t, kit) {
    W.cap(kit, 'loop', t);
    W.fade(this.title, t, -0.3, 0.8, 12);
    W.fade(this.key, t, 2.6, 0.6, 8);
    // the city sits at the centre, breathing slowly
    const c = eo(seg(t, 0.3, 2));
    this.city.style.opacity = c; this.ring.style.opacity = c;
    this.city.style.transformOrigin = '1100px 540px';
    this.city.style.transform = 'scale(' + (1 + 0.012 * Math.sin(t * 2 * Math.PI / 3)).toFixed(4) + ')';
    // each step lands on its word; the arc to the next one draws on after it
    LT.forEach((t0, i) => {
      this.n[i].setAttribute('r', (17 * kit.eob(seg(t, t0 - 0.1, t0 + 0.5), 1.7)).toFixed(2));
      W.fade(this.l[i], t, t0, 0.5, 10);
      const t1 = i < 4 ? LT[i + 1] : 23;
      W.draw(this.a[i][0], eio(seg(t, t0 + 0.3, t1 - 0.1)));
      this.a[i][1].style.opacity = eo(seg(t, t1 - 0.25, t1));
    });
    // the loop closed, one option travels round it, again and again
    const lap = (((t - 23.2) / 6) % 1 + 1) % 1, p = lpt(LA[0] + 360 * W.ez(lap));
    this.dot.setAttribute('cx', p[0].toFixed(1)); this.dot.setAttribute('cy', p[1].toFixed(1));
    this.dot.style.opacity = seg(t, 23.2, 23.6) * Math.min(1, Math.sin(Math.PI * lap) * 4);
    // at Compare, two options side by side on what they would do; the bars grow row by row
    this.cmp.style.opacity = eo(seg(t, 10.0, 10.5));
    this.cr.forEach(([row, a, b], i) => {
      const t0 = 10.4 + i * 0.5;
      W.fade(row, t, t0, 0.5, 8);
      a.style.transform = 'scaleX(' + eo(seg(t, t0 + 0.2, t0 + 1.0)).toFixed(3) + ')';
      b.style.transform = 'scaleX(' + eo(seg(t, t0 + 0.4, t0 + 1.2)).toFixed(3) + ')';
    });
    W.fade(this.end, t, 25, 0.8, 14);
  },
});
