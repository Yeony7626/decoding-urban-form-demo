const { seg, eo, eio, lerp } = kit;
// Lot to city: the shared city model (W.SC in shared.js) in 3D, zooming out in steps.
// camera: [t, view width, focus x, focus y] in projected units
// what the tool could report at these scales (future, dashed): walking catchments, world centres and radii (1 unit ~1.5 m)
const SC_RINGS = [
  { cls: 'transit', col: 'var(--accent)', r: 267, at: [[520, 675], [520, 45], [520, 1130]] },
  { cls: 'park', col: '#5E9E4E', r: 267, at: [[1280, 720], [235, 225], [1565, 315], [950, 1215], [235, 495], [615, 1395]] },
  { cls: 'school', col: '#7D6CC0', r: 333, at: [[1185, 405], [45, 765], [805, 1035], [1565, 945]] },
];
const SK = [[0, 120, 323, 600], [5, 120, 323, 600], [8, 400, 236, 600], [13, 400, 236, 600], [16, 980, 300, 620], [21, 980, 300, 620], [25, 3150, 290, 500], [30, 3300, 290, 500]];
kit.scene('scale', {
  init(kit) {
    const B = W.SC.build(kit, 'scale');
    this.B = B;
    const sw = (c) => '<i style="background:' + c + '"></i>';
    // walking catchments as rings on the ground (a world circle is an ellipse in this view)
    let rings = '';
    SC_RINGS.forEach((g) => g.at.forEach(([x, y]) => {
      const c = W.SC.ISO(x, y, 0);
      rings += '<ellipse class="scale-ring-' + g.cls + '" vector-effect="non-scaling-stroke" cx="' + c[0].toFixed(1) + '" cy="' + c[1].toFixed(1) + '" rx="' + (g.r * 1.2247).toFixed(1) + '" ry="' + (g.r * 0.7071).toFixed(1) + '" style="fill:color-mix(in srgb, ' + g.col + ' 9%, transparent);stroke:' + g.col + ';stroke-width:2.2;stroke-dasharray:9 7"/>';
    }));
    kit.stage.append(kit.h('<div class="ground">' +
      '<svg class="art scale-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid meet">' + B.svg + '<g class="scale-rings">' + rings + '</g></svg>' +
      // community access, drawn one layer at a time
      '<div class="words scale-access" style="left:72px;top:436px;gap:10px;padding:18px 22px;background:var(--ground);border:2px dashed var(--accent)">' +
        '<p class="m o scale-ax" style="font-size:16px">Community access · next</p>' +
        '<p class="scale-ax scale-al"><i style="border-color:var(--accent)"></i>Walk to rapid transit · 400 m</p>' +
        '<p class="scale-ax scale-al"><i style="border-color:#5E9E4E"></i>Walk to a park · 400 m</p>' +
        '<p class="scale-ax scale-al"><i style="border-color:#7D6CC0"></i>Walk to a school · 500 m</p>' +
      '</div>' +
      // what the city as a whole could be measured on
      '<div class="words scale-perf" style="right:72px;top:150px;width:470px;gap:10px;padding:20px 24px;background:var(--ground);border:2px dashed var(--accent)">' +
        '<p class="m o scale-px" style="font-size:16px">City performance · next</p>' +
        '<p class="d scale-px" style="font-size:28px;line-height:1.15">Every plan scored before it is built</p>' +
        '<p class="scale-px scale-pl">Homes within reach of transit and parks</p>' +
        '<p class="scale-px scale-pl">Sunlight on streets and parks</p>' +
        '<p class="scale-px scale-pl">Tree canopy cover</p>' +
        '<p class="scale-px scale-pl">Carbon and energy per new home</p>' +
        '<p class="scale-px scale-pl">Stormwater and green space</p>' +
      '</div>' +
      '<div class="scale-card" style="position:absolute;left:72px;top:72px;background:var(--ground);border:1px solid var(--second);padding:32px 40px 34px">' +
        '<div class="words" style="position:static;gap:26px"><h2 class="d scale-title" style="font-size:50px;line-height:1.05">From one lot to a whole city</h2>' +
        '<div class="words scale-ladder" style="position:static;gap:16px">' +
          '<p class="scale-row"><i class="scale-dot" style="background:var(--main)"></i><span style="font-size:30px">Lot</span><em class="m b" style="font-size:16px">today</em></p>' +
          '<p class="scale-row"><i class="scale-dot" style="background:var(--main)"></i><span style="font-size:30px">Street</span><em class="m b" style="font-size:16px">today</em></p>' +
          '<p class="scale-row"><i class="scale-dot" style="border:2px dashed var(--accent)"></i><span style="font-size:30px">Neighbourhood</span><em class="m o" style="font-size:16px">next</em></p>' +
          '<p class="scale-row"><i class="scale-dot" style="border:2px dashed var(--accent)"></i><span style="font-size:30px">City</span><em class="m o" style="font-size:16px">next</em></p>' +
        '</div></div></div>' +
      '<div class="words scale-badge" style="right:72px;top:72px;padding:12px 22px;border:2px solid var(--accent);background:var(--ground)"><p class="m o" style="font-size:19px">Future development</p></div>' +
      '<div class="scale-key m" style="position:absolute;right:72px;bottom:96px;display:flex;flex-wrap:wrap;gap:12px 26px;align-items:center;padding:14px 20px;background:var(--ground);border:1px solid var(--second);font-size:17px">' +
        '<p class="scale-k">' + sw('#F1E2B4') + 'Residential</p><p class="scale-k">' + sw('#F2C2BE') + 'Commercial</p><p class="scale-k">' + sw('#D5CDEB') + 'School / community</p><p class="scale-k">' + sw(W.SC.PARK) + 'Park</p></div>' +
      '<div class="strip"><span class="m">Decoding Urban Form</span><span class="m">07 · Potential</span></div>' +
    '</div>'));
    kit.css('.scale-row{display:flex;align-items:center;gap:16px;margin:0}.scale-row em{font-style:normal}.scale-dot{width:16px;height:16px;border-radius:50%;box-sizing:border-box;display:inline-block}' +
      '.scale-k{margin:0;display:flex;align-items:center;gap:10px}.scale-k i{width:22px;height:14px;border:1px solid var(--second);display:inline-block}' +
      '.scale-al{display:flex;align-items:center;gap:12px;font-size:21px}.scale-al i{width:30px;height:16px;border:2px dashed;border-radius:50%;display:inline-block;flex:none}' +
      '.scale-pl{font-size:20px;padding-left:16px;border-left:3px dashed var(--accent)}');
    W.SC.bind(kit.stage, B);
    const q = (s) => kit.stage.querySelector(s);
    this.rows = [...kit.stage.querySelectorAll('.scale-row')];
    Object.assign(this, { svg: q('.scale-svg'), title: q('.scale-title'), badge: q('.scale-badge'), key: q('.scale-key'), access: q('.scale-access'), perf: q('.scale-perf') });
    this.ringSets = SC_RINGS.map((g) => [...kit.stage.querySelectorAll('.scale-ring-' + g.cls)]);
    this.ax = [...kit.stage.querySelectorAll('.scale-ax')];
    this.px = [...kit.stage.querySelectorAll('.scale-px')];
  },
  render(t) {
    W.cap(kit, 'scale', t);
    const B = this.B;
    // camera: zooms out in steps, the view width easing in log space
    let a = SK[0], b = SK[SK.length - 1];
    for (let i = 0; i < SK.length - 1; i++) if (t >= SK[i][0] && t <= SK[i + 1][0]) { a = SK[i]; b = SK[i + 1]; break; }
    const p = b[0] > a[0] ? eio(seg(t, a[0], b[0])) : 1;
    const vw = Math.exp(lerp(Math.log(a[1]), Math.log(b[1]), p)) * (1 + 0.004 * Math.sin(t * 0.7)), vh = vw * 9 / 16;
    const fx = lerp(a[2], b[2], p), fy = lerp(a[3], b[3], p);
    this.svg.setAttribute('viewBox', (fx - vw / 2).toFixed(2) + ' ' + (fy - vh / 2).toFixed(2) + ' ' + vw.toFixed(2) + ' ' + vh.toFixed(2));
    // envelopes rise first, then what is built inside them: the lot at once, the street after the cut back
    W.SC.grow(B, { lotenv: W.eo(seg(t, 0.4, 1.8)), lot: W.eo(seg(t, 1.6, 3.0)), env: W.eo(seg(t, 5.2, 6.4)), st: W.eo(seg(t, 6.0, 7.4)) },
      (g) => (g.kind === 'st' || g.kind === 'env' ? eo(seg(t, 5, 5.4)) : 1));
    W.SC.traffic(B, t, 0.35 + 0.65 * eo(seg(t, 4.8, 6)));
    const ho = 0.22 + 0.78 * eo(seg(t, 12.4, 14.4)), co = 0.12 + 0.88 * eo(seg(t, 19.8, 22.6));
    B.hood.forEach((el) => { el.style.opacity = ho; });
    B.city.forEach((el) => { el.style.opacity = co; });
    B.hoodline.style.opacity = eo(seg(t, 14, 15.2));
    B.cityline.style.opacity = eo(seg(t, 23.4, 24.8));
    W.fade(this.title, t, -0.3, 0.8, 12);
    W.fade(this.badge, t, 14.2, 0.6, 8);
    W.fade(this.key, t, 13.6, 0.6, 8);
    // community access: transit, then parks, then schools, drawn onto the neighbourhood and kept as the city opens
    const AX = [15.2, 16.8, 18.4];
    this.ringSets.forEach((set, i) => set.forEach((el) => {
      const k = eo(seg(t, AX[i], AX[i] + 0.8));
      el.style.opacity = k * (0.85 + 0.15 * Math.sin(t * 1.5 + i));
      el.style.transformBox = 'fill-box'; el.style.transformOrigin = 'center';
      el.style.transform = 'scale(' + lerp(0.6, 1, k).toFixed(3) + ')';
    }));
    this.access.style.opacity = eo(seg(t, 14.8, 15.3));
    this.ax.forEach((el, i) => W.fade(el, t, i ? AX[i - 1] : 14.8, 0.5, 8));
    // at city scale, what the whole city could be measured on
    this.perf.style.opacity = eo(seg(t, 23.6, 24.2));
    this.px.forEach((el, i) => W.fade(el, t, 23.8 + i * 0.45, 0.5, 8));
    const cur = t < 6.5 ? 0 : t < 14.5 ? 1 : t < 23 ? 2 : 3;
    this.rows.forEach((el, i) => { el.style.opacity = i === cur ? 1 : 0.35; el.style.fontWeight = i === cur ? 600 : 400; });
  },
});
