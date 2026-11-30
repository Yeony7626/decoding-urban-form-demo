// The drawing set. One typical R1-1 lot, drawn isometric at 1 m = 12 px in a 1600x900 sheet (scaled 1.2 to the stage).
// Lot 10 x 37 m; envelope corners A back, B right, C front, D left; height 138 px at full extrusion.
window.W = {
  ez(p) { p = Math.min(1, Math.max(0, p)); return p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; },
  eo(p) { p = Math.min(1, Math.max(0, p)); return 1 - Math.pow(1 - p, 3); },
  seg(t, a, b) { return Math.min(1, Math.max(0, (t - a) / (b - a))); },
  // The lot and its envelope. o.env and o.lot are stroke colours, o.fill the roof tint, o.ghost a dashed outline.
  lot(cls, o) {
    o = o || {};
    const env = o.env || 'var(--second)', lot = o.lot || 'var(--second)', fill = o.fill || 'none', dash = o.ghost ? 'stroke-dasharray:6 7;' : '';
    const face = (c, f) => '<polygon class="' + cls + '-' + c + '" style="fill:' + f + ';stroke:' + env + ';stroke-width:2;stroke-linejoin:round;' + dash + '"/>';
    return '<g class="' + cls + '">' +
      '<polygon class="' + cls + '-lot" pathLength="1" points="800,330 903.9,390 519.4,612 415.6,552" style="fill:none;stroke:' + lot + ';stroke-width:1.5"/>' +
      '<path class="' + cls + '-hid" style="fill:none;stroke:' + env + ';stroke-width:1.2;stroke-dasharray:5 6;opacity:.45"/>' +
      face('right', 'none') + face('front', 'none') + face('top', fill) + '</g>';
  },
  lotRefs(root, cls) {
    const q = (s) => root.querySelector('.' + cls + '-' + s);
    return { g: q('x') || root.querySelector('.' + cls), lot: q('lot'), hid: q('hid'), top: q('top'), right: q('right'), front: q('front') };
  },
  // Extrude the envelope to fraction k of its height.
  extrude(r, k) {
    const h = 138 * Math.max(k, .002), u = (x, y) => x + ',' + (y - h).toFixed(1);
    r.top.setAttribute('points', u(739.7, 379.2) + ' ' + u(818.7, 424.8) + ' ' + u(579.7, 562.8) + ' ' + u(500.8, 517.2));
    r.right.setAttribute('points', '818.7,424.8 579.7,562.8 ' + u(579.7, 562.8) + ' ' + u(818.7, 424.8));
    r.front.setAttribute('points', '579.7,562.8 500.8,517.2 ' + u(500.8, 517.2) + ' ' + u(579.7, 562.8));
    r.hid.setAttribute('d', 'M739.7 379.2L818.7 424.8M739.7 379.2L500.8 517.2M739.7 379.2V' + (379.2 - h).toFixed(1));
  },
  // A line with pathLength="1" drawn on from 0 to p.
  draw(el, p) { el.style.strokeDasharray = '1 1'; el.style.strokeDashoffset = String(1 - Math.min(1, Math.max(0, p))); },
  // Fade an element up from below, eased.
  fade(el, t, t0, d, dy) {
    const e = W.eo((t - t0) / (d || .5));
    el.style.opacity = e;
    el.style.transform = 'translateY(' + ((1 - e) * (dy == null ? 14 : dy)).toFixed(2) + 'px)';
  },
  // One slow camera push across the whole scene, never reversing.
  push(el, t, dur, s0, s1, cx, cy) {
    const s = s0 + (s1 - s0) * W.ez(t / dur);
    if (cx != null) el.style.transformOrigin = cx + 'px ' + cy + 'px';
    el.style.transform = 'scale(' + s.toFixed(5) + ')';
  },
  // Text-like grey bars of a by-law page, from a seeded loop.
  bars(kit, seed, x, y, n, w, gap) {
    const r = kit.rng(seed); let s = '';
    for (let i = 0; i < n; i++) s += '<rect x="' + x + '" y="' + (y + i * gap) + '" width="' + Math.round(w * (i === n - 1 ? .45 + r() * .2 : .78 + r() * .22)) + '" height="5" style="fill:var(--bar)"/>';
    return s;
  },
};

// The city model: an isometric urban massing of a Vancouver-like city, built from a seeded generator.
// Used by the title scene and by "Lot to city". World units ~1.5 m; blocks 180x80 on a 190x90 grid.
W.SC = (() => {
  const ISO = (x, y, z) => [(x - y) * 0.866, (x + y) * 0.5 - z];
  const f2 = (v) => v.toFixed(1);
  const poly = (pts) => 'M' + pts.map((p) => { const q = ISO(p[0], p[1], p[2] || 0); return f2(q[0]) + ' ' + f2(q[1]); }).join('L') + 'Z';
  const rect = (x, y, w, d) => poly([[x, y], [x + w, y], [x + w, y + d], [x, y + d]]);
  // faces of a box (flat or gabled, ridge running front to back): E east wall, S south wall, T top / west roof, R east roof + gable
  function bf(b, k) {
    const h = b.h * (k == null ? 1 : k), z0 = b.z0 || 0, z1 = z0 + h, { x, y, w, d } = b;
    const o = { E: poly([[x + w, y, z0], [x + w, y + d, z0], [x + w, y + d, z1], [x + w, y, z1]]), S: poly([[x, y + d, z0], [x + w, y + d, z0], [x + w, y + d, z1], [x, y + d, z1]]), T: '', R: '' };
    if (b.rh) { const xm = x + w / 2, zr = z1 + b.rh * (k == null ? 1 : k);
      o.T = poly([[x, y, z1], [xm, y, zr], [xm, y + d, zr], [x, y + d, z1]]);
      o.R = poly([[xm, y, zr], [x + w, y, z1], [x + w, y + d, z1], [xm, y + d, zr]]) + poly([[x, y + d, z1], [x + w, y + d, z1], [xm, y + d, zr]]);
    } else o.T = poly([[x, y, z1], [x + w, y, z1], [x + w, y + d, z1], [x, y + d, z1]]);
    return o;
  }
  function tree(t) {
    const b = ISO(t.x, t.y, 0), c = ISO(t.x, t.y, t.z), r = t.r;
    return 'M' + f2(b[0]) + ' ' + f2(b[1]) + 'L' + f2(c[0]) + ' ' + f2(c[1] + r * 0.8) + 'M' + f2(c[0] - r) + ' ' + f2(c[1]) + 'a' + r + ' ' + f2(r * 0.85) + ' 0 1 0 ' + f2(2 * r) + ' 0a' + r + ' ' + f2(r * 0.85) + ' 0 1 0 ' + f2(-2 * r) + ' 0Z';
  }
  // camera: [t, view width, focus x, focus y] in projected units
  const G = (p) => 'color-mix(in srgb, var(--second) ' + p + '%, var(--ground))', BL = (p) => 'color-mix(in srgb, var(--main) ' + p + '%, var(--ground))';
  // land-use colours, after the tool's own zoning colours: [top, south wall, east wall, east roof]
  const USE = { R: ['#FBF3DA', '#F1E2B4', '#E2CD8E', '#EAD9A3'], C: ['#FBE3E1', '#F2C2BE', '#E3A29C', '#EBB3AE'], V: ['#ECE8F6', '#D5CDEB', '#BBB0DB', '#C9BFE4'] };
  const PARK = '#D9EACF';
  const useLook = (u, sw) => [USE[u][2], USE[u][1], USE[u][0], USE[u][3], 'var(--second)', sw];
  const LOOK = { // E, S, T, R fills, stroke, width
    cityR: useLook('R', .4), cityC: useLook('C', .4), cityV: useLook('V', .5),
    hoodR: useLook('R', .6), hoodC: useLook('C', .6),
    st: [BL(62), BL(38), BL(12), BL(30), 'var(--main)', .9],
    lot: ['var(--main)', BL(72), BL(40), BL(56), 'var(--main)', 1.3],
    env: ['color-mix(in srgb, var(--main) 7%, transparent)', 'color-mix(in srgb, var(--main) 5%, transparent)', 'color-mix(in srgb, var(--main) 4%, transparent)', 'none', 'var(--main)', .7],
    envlot: ['color-mix(in srgb, var(--main) 12%, transparent)', 'color-mix(in srgb, var(--main) 9%, transparent)', 'color-mix(in srgb, var(--main) 6%, transparent)', 'none', 'var(--main)', 1],
    car: [G(45), G(28), G(10), 'none', 'var(--second)', .35],
  };
  // the white study-model look for the title shot: every building white, only W 20th Ave in blue
  const MW = (w) => ['#D3D3D0', '#EAEAE7', '#FFFFFF', '#E0E0DD', '#2B2B2B', w];
  const MODEL = { cityR: MW(0.35), cityC: MW(0.35), cityV: MW(0.35), hoodR: MW(0.45), hoodC: MW(0.45), st: LOOK.st, lot: LOOK.lot, env: LOOK.env, envlot: LOOK.envlot, car: ['#BDBDBA', '#DADAD7', '#FFFFFF', 'none', '#555555', 0.3] };
  const KORDER = ['cityC', 'cityR', 'cityV', 'hoodC', 'hoodR', 'st', 'lot', 'env', 'envlot'];
  const XMIN = -245, XMAX = 1675, YMIN = -445, YMAX = 1445;
  // The city's structure. Block (k, j): k runs east, j runs south; W 20th Ave sits at k 4, j 4-5.
  // Water: a bay to the west of downtown and an inlet south of it (row j -1), crossed by two bridges.
  const WATER = (k, j) => j === -1 || (j <= -2 && k <= 0);
  const DOWNTOWN = (k, j) => j <= -2 && k >= 1;
  // civic and open space: a big park on the hill, smaller parks, schools, a community centre
  const SPECIAL = { '6,7': 'bigpark', '7,7': 'bigpark', '6,8': 'bigpark', '7,8': 'bigpark', '1,5': 'centre', '6,4': 'school', '0,8': 'school', '4,11': 'school', '8,10': 'school', '1,2': 'park', '8,3': 'park', '5,13': 'park', '-1,11': 'park', '3,15': 'park' };
  // transit stations along the corridor: tower clusters, largest at the southern town centre
  const STATION = { '2,0': 2, '3,0': 2, '2,7': 1, '3,7': 1, '2,12': 3, '3,12': 3, '2,13': 3 };
  // the city thins out to an irregular edge: inside 1, outside 0
  const EDGE = (k, j, n) => { const x = 190 * k + 45, y = 90 * j + 45, e = ((x - 760) / 1020) ** 2 + ((y - 470) / 1010) ** 2; return e + n * 0.22; };
  function SC_CITY(r) {
    const L = {}, greens = [], blocks = [], add = (slot, kind, b) => { ((L[slot] ||= {})[kind] ||= []).push(b); };
    const rnd = (a, b) => a + r() * (b - a), pick = (p) => r() < p;
    const house = (slot, kind, x, fy, side, w, d, sb) => { // front house, sometimes gabled, sometimes with a rear wing
      const y = side ? fy - d - sb : fy + sb, hw = rnd(4.2, 6.2), g = pick(0.7);
      add(slot, kind, { x, y, w, d, h: g ? hw : hw + rnd(0.8, 1.8), rh: g ? rnd(1.8, 3) : 0 });
      if (pick(0.22)) { const ww = w * rnd(0.5, 0.7), wd = rnd(4, 6); add(slot, kind, { x: x + (w - ww) * (pick(0.5) ? 0 : 1), y: side ? y - wd : y + d, w: ww, d: wd, h: hw - rnd(0.6, 1.4) }); }
    };
    const tower = (slot, use, x, y, w, d, h, z0) => { // a slim tower, sometimes stepping back near the top
      if (h > 40 && pick(0.45)) { const h1 = h * rnd(0.72, 0.85); add(slot, use, { x, y, w, d, h: h1, z0 }); add(slot + 0.5, use, { x: x + w * 0.15, y: y + d * 0.15, w: w * 0.7, d: d * 0.7, h: h - h1, z0: z0 + h1 }); }
      else add(slot, use, { x, y, w, d, h, z0 });
    };
    for (let j = -5; j <= 15; j++) for (let k = -1; k <= 9; k++) {
      const x0 = 190 * k - 45, y0 = 90 * j + 5, J = j * 10;
      if (WATER(k, j)) continue;
      const e = EDGE(k, j, r()); if (e > 1) continue;
      const fringe = e > 0.72; // the outer ring: sparser, more trees
      blocks.push([k, j]);
      const hood = k >= 3 && k <= 5 && j >= 3 && j <= 6, core = DOWNTOWN(k, j);
      const station = STATION[k + ',' + j], special = SPECIAL[k + ',' + j];
      const arterial = j === 0 || j === 9 || k === 2 || k === 7;
      const S0 = { edge: J + 0, front: J + 1, top: J + 2, rear: J + 3 }, S1 = { rear: J + 4, front: J + 5, top: J + 6, edge: J + 7 };
      if (special) {
        // parks, a community centre and schools: green ground, civic buildings in lavender, many trees
        const field = (x, y, w, d) => { greens.push(rect(x, y, w, d)); };
        const trees = (n, x, y, w, d, slot) => { for (let i = 0; i < n; i++) add(slot, 'treeC', { x: x + rnd(0, w), y: y + rnd(0, d), z: rnd(5.5, 9), r: rnd(3, 5) }); };
        if (special === 'bigpark') {
          // one big park across four blocks: the roads inside it become paths
          field(x0 - 5, y0 - 5, 190, 90); trees(30, x0, y0, 180, 38, S0.front); trees(30, x0, y0 + 42, 180, 38, S1.front);
          if (k === 6 && j === 7) add(S1.front, 'cityV', { x: x0 + 140, y: y0 + 60, w: 24, d: 14, h: 4, rh: 2.5 });
        } else if (special === 'park') {
          field(x0, y0, 180, 80); trees(16, x0 + 4, y0 + 4, 172, 34, S0.front); trees(16, x0 + 4, y0 + 42, 172, 34, S1.front);
          add(S1.front, 'cityV', { x: x0 + 120, y: y0 + 50, w: 14, d: 9, h: 3.2, rh: 1.2 });
        } else if (special === 'centre') {
          field(x0, y0, 180, 80);
          add(S0.front, 'cityV', { x: x0 + 18, y: y0 + 10, w: 48, d: 24, h: 5 });
          add(S0.front, 'cityV', { x: x0 + 70, y: y0 + 10, w: 30, d: 26, h: 8.5 });
          trees(8, x0 + 110, y0 + 6, 60, 30, S0.front); trees(18, x0 + 6, y0 + 44, 168, 32, S1.front);
        } else {
          // school: an L-shaped building on one half, the playing field on the other
          add(S0.front, 'cityV', { x: x0 + 26, y: y0 + 8, w: 92, d: 17, h: 6.5 });
          add(S0.top, 'cityV', { x: x0 + 26, y: y0 + 25, w: 24, d: 15, h: 6.5 });
          add(S0.front, 'cityV', { x: x0 + 128, y: y0 + 10, w: 30, d: 24, h: 8 });
          field(x0 + 8, y0 + 44, 164, 32); trees(10, x0 + 8, y0 + 74, 164, 3, S1.edge);
        }
        continue;
      }
      for (const side of [0, 1]) {
        const fy = side ? y0 + 74 : y0 + 6, lane = side ? y0 + 46 : y0 + 34, S = side ? S1 : S0;
        const front = (d) => (side ? fy - d : fy), back = (d) => (side ? lane : lane - d);
        // street trees along the block edge
        for (let x = x0 + 6 + rnd(0, 6); x < x0 + 176; x += rnd(11, 17)) if (pick(hood ? 0.8 : 0.55)) add(S.edge, hood ? 'treeH' : 'treeC', { x, y: side ? y0 + 78 : y0 + 2, z: rnd(4.5, 6), r: rnd(2.4, 3.4) });
        if (k === 4 && ((j === 4 && side === 1) || (j === 5 && side === 0))) {
          // W 20th Ave: the tool's envelope on every lot (blue outline), and what is built inside it, all different
          for (let i = 0; i < 12; i++) {
            const x = x0 + 8 + i * 14, isLot = j === 4 && i === 5, kind = isLot ? 'lot' : 'st', live = isLot ? 'lot' : 'st';
            add(S.top, isLot ? 'envlot' : 'env', { x, y: y0 + (side ? 46 : 6), w: 10, d: 28, h: 7.7, live: isLot ? 'lotenv' : 'env' });
            if (isLot) { add(S.front, kind, { x: x + 1.35, y: fy - 7 - 3.5, w: 7.3, d: 7, h: 5.4, rh: 2.4, live }); add(S.rear, kind, { x: x + 2, y: lane, w: 6, d: 4.8, h: 3, rh: 1.3, live }); continue; }
            const multi = pick(0.25), w = multi ? 10 : rnd(6.8, 8.6), d = multi ? rnd(15, 19) : rnd(9, 13);
            add(S.front, kind, { x: x + (10 - w) / 2, y: side ? fy - d - rnd(0, 2) : fy + rnd(0, 2), w, d, h: multi ? rnd(6.2, 7) : rnd(4.4, 5.8), rh: pick(0.6) ? rnd(1.6, 2.4) : 0, live });
            if (!multi && pick(0.6)) add(S.rear, kind, { x: x + rnd(1.5, 3), y: back(5), w: rnd(5, 6.5), d: 5, h: 3, rh: pick(0.5) ? 1.2 : 0, live });
          }
        } else if (hood) {
          // R1-1 houses: varied footprints, setbacks, roofs; laneway houses, garages, yard trees; a corner store now and then
          for (let i = 0; i < 12; i++) {
            const x = x0 + 8 + i * 14;
            if ((i === 0 || i === 11) && pick(0.12)) { add(S.front, 'hoodC', { x: x + 0.5, y: front(12), w: 9, d: 12, h: 4.2 }); continue; }
            if (pick(0.12)) { const d = rnd(19, 24); add(S.front, 'hoodR', { x: x + 0.2, y: front(d), w: 9.6, d, h: rnd(6.4, 7.4), rh: pick(0.4) ? 1.8 : 0 }); }
            else house(S.front, 'hoodR', x + rnd(0, 2.5), fy, side, rnd(6.5, 9.5), rnd(9, 17), rnd(0, 4));
            const rr = r();
            if (rr < 0.4) add(S.rear, 'hoodR', { x: x + rnd(1, 3), y: back(5), w: rnd(5, 7), d: 5, h: rnd(2.8, 3.5), rh: pick(0.5) ? 1.3 : 0 });
            else if (rr < 0.62) add(S.rear, 'hoodR', { x: x + rnd(2, 4), y: back(4.5), w: 6, d: 4.5, h: 2.1 });
            if (pick(0.55)) add(S.rear, 'treeH', { x: x + rnd(2, 9), y: side ? lane + rnd(7, 14) : lane - rnd(7, 14), z: rnd(5.5, 8.5), r: rnd(2.8, 4.6) });
          }
        } else if (core) {
          // downtown peninsula: heights peak in the middle and fall toward the water;
          // offices (commercial) in the centre and east, residential towers toward the west end
          const peak = Math.exp(-(((k - 5) / 2.6) ** 2) - (((j + 3.5) / 1.6) ** 2)), west = k <= 3;
          for (let x = x0 + 8; x < x0 + 172;) {
            const w = Math.min(rnd(40, 62), x0 + 172 - x); if (w < 18) break;
            const pd = rnd(22, 28), ph = rnd(4, 7);
            add(S.front, west ? 'cityR' : 'cityC', { x, y: front(pd), w, d: pd, h: ph });
            if (pick(0.55 + 0.4 * peak)) { const tw = Math.min(w - 6, rnd(14, 22)), td = rnd(13, 19); tower(S.top, west || pick(0.35) ? 'cityR' : 'cityC', x + rnd(2, w - tw - 2), front(pd) + (pd - td) / 2, tw, td, 22 + 95 * peak * rnd(0.7, 1.1), ph); }
            x += w + rnd(3, 6);
          }
        } else if (station) {
          // transit-oriented: commercial podiums at the base, residential towers above; the southern centre is the largest
          const big = station === 3;
          for (let x = x0 + 8; x < x0 + 172;) {
            const w = Math.min(big ? rnd(70, 90) : rnd(48, 70), x0 + 172 - x); if (w < 20) break;
            const pd = rnd(24, 28), ph = big ? rnd(5, 7) : rnd(3.5, 5);
            add(S.front, 'cityC', { x, y: front(pd), w, d: pd, h: ph });
            const n = w > 55 && pick(big ? 0.8 : 0.5) ? 2 : 1;
            for (let m = 0; m < n; m++) { const tw = rnd(13, 17), td = rnd(13, 17), tx = n === 2 ? x + 3 + m * (w - tw - 6) : x + rnd(3, w - tw - 3); tower(S.top, 'cityR', tx, front(pd) + (pd - td) / 2, tw, td, big ? rnd(55, 100) : station === 2 ? rnd(40, 80) : rnd(35, 65), ph); }
            x += w + rnd(4, 8);
          }
        } else if (arterial) {
          // mixed use along the arterials: shops at street level, homes above; on the corridor, the odd residential tower
          for (let x = x0 + 8; x < x0 + 172;) {
            const w = Math.min(rnd(24, 58), x0 + 172 - x); if (w < 12) break;
            const d = rnd(18, 28), base = 3.6;
            if (pick(0.28)) add(S.front, 'cityC', { x, y: front(d), w, d, h: rnd(4, 8) });
            else {
              add(S.front, 'cityC', { x, y: front(d), w, d, h: base });
              add(S.top, 'cityR', { x: x + 0.5, y: front(d) + (side ? 0 : 0), w: w - 1, d: d - 2, h: rnd(5, 10), z0: base });
              if (k === 2 && w > 26 && pick(0.1)) tower(S.top + 0.25, 'cityR', x + rnd(2, w - 16), front(d) + (d - 14) / 2, 14, 14, rnd(22, 36), base);
            }
            x += w + rnd(2, 8);
          }
        } else {
          // low-rise residential: houses, laneways, yard trees; the odd walk-up apartment; a corner store
          for (let x = x0 + 8; x < x0 + 172;) {
            if (fringe && pick(0.3)) { if (pick(0.6)) add(S.rear, 'treeC', { x: x + rnd(2, 12), y: lane + (side ? rnd(4, 20) : -rnd(4, 20)), z: rnd(5, 8), r: rnd(3, 4.6) }); x += 14; continue; }
            if (!fringe && pick(0.07)) { const w = Math.min(rnd(28, 44), x0 + 172 - x); const d = rnd(22, 27); add(S.front, 'cityR', { x, y: front(d), w, d, h: rnd(8, 11) }); x += w + 4; continue; }
            if ((x === x0 + 8 || x > x0 + 150) && pick(0.06)) { add(S.front, 'cityC', { x, y: front(12), w: 12, d: 12, h: 4 }); x += 14; continue; }
            const n = pick(0.6) ? 1 : 2, w = Math.min(n * 14 - rnd(3, 6), x0 + 172 - x); if (w < 6) break;
            const d = rnd(10, 18), sb = rnd(0, 4), g = pick(0.65), hw = rnd(4, 6.5);
            add(S.front, 'cityR', { x: x + rnd(0, 2), y: side ? fy - d - sb : fy + sb, w, d, h: g ? hw : hw + 1.2, rh: g ? rnd(1.6, 2.8) : 0 });
            if (pick(0.3)) add(S.rear, 'cityR', { x: x + rnd(1, 4), y: back(4.5), w: 5.5, d: 4.5, h: 2.4 });
            if (pick(0.35)) add(S.rear, 'treeC', { x: x + rnd(2, 10), y: side ? lane + rnd(6, 12) : lane - rnd(6, 12), z: rnd(5, 8), r: rnd(2.6, 4.2) });
            x += n * 14;
          }
        }
      }
    }
    // cars: lanes on every road, moving; positions are worked out from t
    const cars = [];
    for (let j = -6; j <= 15; j++) for (let n = 0; n < 6; n++) { const dir = n % 2 ? 1 : -1; cars.push({ h: 1, x0: rnd(XMIN, XMAX), y: 90 * j + 90 + (dir > 0 ? 1.2 : -3.2), v: dir * rnd(6, 12), J: j }); }
    for (let k = -1; k <= 10; k++) for (let n = 0; n < 7; n++) { const dir = n % 2 ? 1 : -1; cars.push({ h: 0, y0: rnd(YMIN, YMAX), x: 190 * k - 50 + (dir > 0 ? -3.2 : 1.2), v: dir * rnd(6, 12) }); }
    return { L, cars, greens, blocks };
  }
  // the shoreline: a bay west of downtown and the inlet south of it, edges gently irregular
  function SC_WATER(r) {
    const pts = [[XMIN, YMIN - 60], [140 + r() * 6, YMIN - 60]];
    for (let y = YMIN; y < -96; y += 60) pts.push([138 + r() * 6, y]);
    for (let x = 150; x <= XMAX + 60; x += 70) pts.push([x, -93 + r() * 4]);
    pts.push([XMAX + 60, -93]);
    for (let x = XMAX + 60; x >= XMIN - 60; x -= 70) pts.push([x, -2 - r() * 4]);
    pts.push([XMIN - 60, -2]);
    return poly(pts);
  }

  // Build the whole city as SVG markup. pre keeps class names unique to the calling scene.
  function build(kit, pre, opt) {
    opt = opt || {};
    const LK = opt.model ? MODEL : LOOK, M = !!opt.model;
    const { L, cars, greens, blocks: blockList } = SC_CITY(kit.rng(11));
    const ns = 'vector-effect="non-scaling-stroke"';
    const has = new Set(blockList.map((b) => b[0] + ',' + b[1]));
    let roads = '', blocks = '', dash = '';
    for (const [k, j] of blockList) { roads += rect(190 * k - 50, 90 * j, 190, 90); blocks += rect(190 * k - 45, 90 * j + 5, 180, 80); }
    for (const j of [-2, 0, 9]) for (const [k, jj] of blockList) if (jj === j) dash += poly([[190 * k - 50, 90 * j + 90], [190 * k + 140, 90 * j + 90]]).replace('Z', '');
    for (const kx of [2, 3, 7]) for (const [k, j] of blockList) if (k === kx) dash += poly([[190 * k - 50, 90 * j], [190 * k - 50, 90 * j + 90]]).replace('Z', '');
    let svg = '<path ' + ns + ' d="' + SC_WATER(kit.rng(5)) + '" style="fill:' + (M ? '#E6EAEC' : '#E3EDF2') + ';stroke:' + (M ? '#C7CED2' : '#BCCFD9') + ';stroke-width:1"/>' +
      '<path ' + ns + ' d="' + roads + rect(135, -92, 10, 92) + rect(325, -92, 10, 92) + '" style="fill:' + (M ? '#F0F0EE' : G(9)) + ';stroke:none"/>' +
      '<path ' + ns + ' d="' + blocks + '" style="fill:var(--ground);stroke:' + (M ? '#D9D9D6' : G(35)) + ';stroke-width:.5"/>' +
      '<path class="' + pre + '-city" ' + ns + ' d="' + greens.join('') + '" style="fill:' + (M ? '#F4F6F2' : PARK) + ';stroke:' + (M ? '#D9D9D6' : G(35)) + ';stroke-width:.5"/>' +
      '<path ' + ns + ' d="' + dash + '" style="fill:none;stroke:var(--ground);stroke-width:1.2;stroke-dasharray:5 6"/>';
    if (opt.shadow) { // soft cast shadows: each box's footprint swept away from the sun, by its height
      let sh = '';
      for (const s0 of Object.keys(L)) for (const kd of Object.keys(L[s0])) if (!kd.startsWith('tree')) for (const b of L[s0][kd]) {
        if (b.live) continue;
        const h = b.h + (b.z0 || 0) + (b.rh || 0) * 0.6, a = h * 0.75, c = h * 0.18, { x, y, w, d } = b;
        // shadows where they read: anything taller than a house, and every building within a few blocks of W 20th Ave
        if (h < 9 && Math.hypot(x - 805, y - 450) > 420) continue;
        sh += poly([[x, y], [x + w, y], [x + w + a, y + c], [x + w + a, y + d + c], [x + a, y + d + c], [x, y + d]]);
      }
      svg += '<path ' + ns + ' d="' + sh + '" style="fill:rgba(17,17,17,.075);stroke:none"/>';
    }
    if (opt.glow) { // a soft blue pool of light under the W 20th Ave lots
      const g = ISO(805, 450, 0);
      svg += '<defs><radialGradient id="' + pre + '-glow"><stop offset="0" style="stop-color:var(--main);stop-opacity:.34"/><stop offset=".55" style="stop-color:var(--main);stop-opacity:.12"/><stop offset="1" style="stop-color:var(--main);stop-opacity:0"/></radialGradient></defs>' +
        '<ellipse class="' + pre + '-glow" cx="' + g[0].toFixed(1) + '" cy="' + g[1].toFixed(1) + '" rx="190" ry="110" fill="url(#' + pre + '-glow)"/>';
    }
    const slots = Object.keys(L).map(Number).sort((a, b) => a - b), roadSlots = [], groups = [];
    let gi = 0;
    const grp = (kind) => (kind.startsWith('hood') || kind === 'treeH' ? 'hood' : kind.startsWith('city') || kind === 'treeC' ? 'city' : kind);
    const mk = (kind, items) => { // one group: four face paths (or one tree path)
      const id = pre + '-g' + gi++;
      if (kind === 'treeH' || kind === 'treeC') { svg += '<path class="' + pre + '-' + grp(kind) + '" ' + ns + ' d="' + items.map(tree).join('') + '" style="fill:' + (M ? '#FFFFFF' : G(12)) + ';stroke:' + (M ? '#9A9A97' : G(55)) + ';stroke-width:.45"/>'; return; }
      const Lk = LK[kind] || LOOK[kind], fc = items.map((b) => bf(b));
      ['E', 'S', 'T', 'R'].forEach((f, n) => { svg += '<path class="' + pre + '-' + grp(kind) + ' ' + id + f + '" ' + ns + ' d="' + fc.map((q) => q[f]).join('') + '" style="fill:' + Lk[n] + ';stroke:' + Lk[4] + ';stroke-width:' + Lk[5] + ';stroke-linejoin:round' + (kind === 'env' || kind === 'envlot' ? ';stroke-dasharray:3 2' : '') + '"/>'; });
      if (items.some((b) => b.live)) groups.push({ id, kind, items });
    };
    const jOf = (s) => Math.floor(s / 10);
    let lastJ = null;
    const carSlot = (j) => { svg += ['E', 'S', 'T'].map((f, n) => '<path class="' + pre + '-car' + j + f + '" ' + ns + ' style="fill:' + LK.car[n] + ';stroke:' + LK.car[4] + ';stroke-width:' + LK.car[5] + '"/>').join(''); roadSlots.push(j); };
    for (const s of slots) {
      const j = jOf(s);
      if (lastJ !== null && j !== lastJ) for (let jj = lastJ; jj < j; jj++) carSlot(jj); // the road after block row jj
      lastJ = j;
      for (const kd of KORDER) if (L[s][kd]) mk(kd, L[s][kd]);
      for (const kd of ['treeH', 'treeC']) if (L[s][kd]) mk(kd, L[s][kd]);
    }
    carSlot(lastJ);
    svg += '<path class="' + pre + '-hoodline" ' + ns + ' d="' + rect(515, 265, 580, 370) + '" style="fill:none;stroke:var(--accent);stroke-width:2.5;stroke-dasharray:12 9"/>';
    const rim = []; for (let a = 0; a < 48; a++) { const th = a / 48 * 2 * Math.PI; rim.push([760 + 1030 * Math.cos(th), 470 + 1020 * Math.sin(th)]); }
    svg += '<path class="' + pre + '-cityline" ' + ns + ' d="' + poly(rim) + '" style="fill:none;stroke:var(--accent);stroke-width:3;stroke-dasharray:16 11"/>';
    return { pre, svg, groups, roadSlots, has, cars };
  }
  // after the markup is on the stage: find the elements that change
  function bind(stage, B) {
    const q = (s) => stage.querySelector(s), qa = (s) => [...stage.querySelectorAll(s)];
    B.groups.forEach((g) => { g.el = ['E', 'S', 'T', 'R'].map((f) => q('.' + g.id + f)); });
    B.roads = {}; B.roadSlots.forEach((j) => { B.roads[j] = ['E', 'S', 'T'].map((f) => q('.' + B.pre + '-car' + j + f)); });
    B.hood = qa('.' + B.pre + '-hood'); B.city = qa('.' + B.pre + '-city');
    B.hoodline = q('.' + B.pre + '-hoodline'); B.cityline = q('.' + B.pre + '-cityline');
  }
  // the W 20th Ave envelopes and buildings at their current heights (K by live key), with opacity vis(group)
  function grow(B, K, vis) {
    B.groups.forEach((g) => {
      const fc = g.items.map((bx) => bf(bx, Math.max(0.03, K[bx.live] == null ? 1 : K[bx.live])));
      ['E', 'S', 'T', 'R'].forEach((f, i) => { g.el[i].setAttribute('d', fc.map((qq) => qq[f]).join('')); });
      const v = vis(g); g.el.forEach((el) => { el.style.opacity = v; });
    });
  }
  // traffic at time t, only on roads that border a block of the city (or the two bridges)
  function traffic(B, t, alpha) {
    const span = XMAX - XMIN, spanY = YMAX - YMIN, buf = {}, J = B.roadSlots;
    J.forEach((j) => { buf[j] = ['', '', '']; });
    for (const c of B.cars) {
      if (c.h) { if (!buf[c.J]) continue; const x = ((c.x0 + c.v * t - XMIN) % span + span) % span + XMIN, k = Math.floor((x + 50) / 190); if (!B.has.has(k + ',' + c.J) && !B.has.has(k + ',' + (c.J + 1))) continue; const f = bf({ x, y: c.y, w: 4.6, d: 2, h: 1.4 }); buf[c.J][0] += f.E; buf[c.J][1] += f.S; buf[c.J][2] += f.T; }
      else { const y = ((c.y0 + c.v * t - YMIN) % spanY + spanY) % spanY + YMIN, jj = Math.floor(y / 90), k = Math.round((c.x + 50) / 190), bridge = jj === -1 && (k === 1 || k === 2); if (!bridge && !B.has.has(k + ',' + jj) && !B.has.has((k - 1) + ',' + jj)) continue; const j = Math.max(J[0], Math.min(J[J.length - 1], Math.floor((y - 5) / 90))); const f = bf({ x: c.x, y, w: 2, d: 4.6, h: 1.4 }); buf[j][0] += f.E; buf[j][1] += f.S; buf[j][2] += f.T; }
    }
    J.forEach((j) => { B.roads[j].forEach((el, i) => { el.setAttribute('d', buf[j][i] || 'M0 0'); el.style.opacity = alpha; }); });
  }
  return { PARK, ISO, build, bind, grow, traffic };
})();

// Subtitles: the narration from docs/video-script.md, shown at the foot of every scene.
// W.CAPS (below, generated) holds [start, end, text] per scene in the scene's own seconds.
// W.CAPB sets how high the line sits above the bottom edge (px), to keep clear of each scene's own text.
W.CAPB = { ghost: 72, impact: 150, loop: 150, scale: 150, graph: 150, close: 150, resident: 22, planner: 22, graphsim: 14 };
W.cap = function (kit, id, t) {
  const st = kit.stage;
  let el = st.querySelector('.cap-' + id);
  if (!el) {
    el = document.createElement('div');
    el.className = 'cap cap-' + id;
    el.style.cssText = 'position:absolute;left:50%;transform:translateX(-50%);max-width:1300px;width:max-content;z-index:50;' +
      'font-family:Inter,sans-serif;font-size:30px;line-height:1.3;font-weight:500;color:#fff;background:rgba(17,17,17,.82);' +
      'padding:8px 18px;text-align:center;pointer-events:none;bottom:' + (W.CAPB[id] == null ? 84 : W.CAPB[id]) + 'px';
    st.appendChild(el);
  }
  const list = W.CAPS[id] || [];
  let c = null, prev = null;
  for (let i = 0; i < list.length; i++) if (t >= list[i][0] && t < list[i][1] + 0.3) { c = list[i]; prev = list[i - 1]; }
  if (!c) { el.style.opacity = 0; return; }
  if (el.textContent !== c[2]) el.textContent = c[2];
  const fin = prev && c[0] - prev[1] < 0.35 ? 1 : W.seg(t, c[0], c[0] + 0.2);
  el.style.opacity = Math.min(fin, W.seg(t, c[1] + 0.3, c[1])).toFixed(3);
};

// CAPTIONS:BEGIN (generated by tools/make-captions.mjs from docs/video-script.md; edit the script, not this)
W.CAPS = {"intro":[[0.3,4.3,"Every street in this city was shaped by a by-law."],
  [5.3,8.1,"This is Decoding Urban Form, from GenEnv."]],
 "page":[[0.33,5.67,"Every lot in Vancouver comes with rules: how tall you can build,"],
  [5.67,10.11,"how far back from the street, how much floor area."],
  [10.11,12.33,"Those rules shape the city,"],
  [12.33,16.78,"but they're buried in hundreds of pages of legal text."],
  [17.89,20,"A rezoning notice is mostly a page of numbers."]],
 "ghost":[[1.7,7.3,"Even people who use these rules every day need real effort to answer a"],
  [7.3,10.5,"simple question: what would this change actually build?"],
  [10.5,14.1,"Zoning shapes so much, and it's hard to see."]],
 "decode":[[0.3,3.1,"Decoding Urban Form shows you that impact."],
  [3.1,7.1,"It reads the by-law as rules a computer can follow,"],
  [7.1,11.1,"turns them into 3D buildings, and measures what they allow."],
  [11.1,14.7,"So staff and the public can see a policy,"],
  [14.7,18.7,"test it and talk it through before anything gets built."]],
 "resident":[[0.3,3,"Take a resident with a simple question:"],
  [3,6.47,"what could go up on the lot next door?"],
  [7.44,11.68,"They type in the address, and the tool draws the envelope,"],
  [11.68,14.38,"the most this R1-1 lot's rules allow."],
  [14.38,19.78,"It lists every way you could build here, from a house to a multiplex."],
  [19.78,24.03,"Every number is checked against its clause: front yard, side yards,"],
  [24.03,27.88,"height. Each one shows its section and whether it passes."],
  [27.88,34.06,"Will it shade my yard? Turn on shadows and you can see it on the map."],
  [34.06,37.91,"The rings show the lot is inside a Transit-Oriented Area."],
  [37.91,41,"And if you want to check the logic,"],
  [41,46.4,"you can open the full set of rules for each district from the menu."]],
 "planner":[[0.3,1.78,"Now a planner's question:"],
  [1.78,5.1,"what would different zoning do to West 20th Avenue?"],
  [6.02,9.34,"They outline both sides of the street, twenty-three lots."],
  [9.34,13.77,"The tool works out what today's rules already allow on every lot,"],
  [13.77,15.25,"about 29,000 square metres."],
  [16.17,18.76,"Option A rezones the street to RT-7."],
  [19.68,22.63,"The tool rebuilds every lot under RT-7 rules,"],
  [22.63,24.11,"as small multiple dwellings."],
  [24.11,27.8,"Counting the homes for this district is still to come."],
  [28.3,31.9,"Option B rezones it to C-2C, a commercial district."],
  [32.9,34.9,"Larger mixed-use blocks go up,"],
  [34.9,39.7,"and capacity rises to about 34,000 square metres, around 40 more homes."],
  [39.7,42.1,"Both changes stay in the ledger."]],
 "impact":[[0.3,2.64,"So what did each option do?"],
  [2.64,5.75,"RT-7 fills the lots with small multiple dwellings."],
  [5.75,9.64,"C-2C adds about 40 homes, on twenty-three lots near transit,"],
  [9.64,12.37,"with the shadows shown on the map."],
  [13.34,18.01,"Next we want to add carbon and energy, tree canopy, school seats,"],
  [18.01,22.3,"park space, traffic and parking. Every number tied to its rule,"],
  [22.3,25.8,"so you can weigh a change before it's built."]],
 "graph":[[0.3,5.1,"Underneath, the R1-1 by-law is a knowledge graph. Clauses link to rules,"],
  [5.1,9.9,"rules to numbers, and numbers to the kinds of buildings they allow."],
  [10.9,12.5,"Because everything is connected,"],
  [12.5,16.1,"the tool can answer questions the text alone can't,"],
  [16.1,18.9,"like what's affected if one clause changes."],
  [18.9,22.5,"It builds on Singapore's OntoZoning and takes it further,"],
  [22.5,24.5,"into the shape of buildings."]],
 "graphsim":[[0.3,3.76,"Here's the graph at work. Pick a building type,"],
  [3.76,6.07,"and its rules build the form."],
  [6.07,9.92,"Move the front yard, and the envelope moves with it."],
  [9.92,12.22,"Push the height past 11.5 metres,"],
  [12.22,16.45,"and the building and the clause behind it both turn red."],
  [16.45,20.3,"Every limit is tied to the clause that sets it."]],
 "scale":[[0.3,2.64,"And that's where the potential is."],
  [3.62,7.92,"Today the tool works lot by lot and street by street."],
  [7.92,13.39,"But the same approach scales up to a neighbourhood, and to a whole city."],
  [13.39,16.91,"It could show what a plan means for people:"],
  [16.91,21.59,"who can walk to rapid transit, to a park, to a school."],
  [21.59,25.89,"At city scale, every plan could be scored before it's built,"],
  [25.89,29.8,"on homes near transit, sunlight, tree canopy, carbon and energy."]],
 "loop":[[0.3,3.73,"At that scale, zoning stops being just a document."],
  [3.73,7.53,"It becomes a model of the city anyone can question."],
  [7.53,10.2,"A planner proposes an option, tests it,"],
  [10.2,13.62,"and compares it with others on transit, sunlight, canopy,"],
  [13.62,14.76,"carbon and access."],
  [14.76,18.19,"Residents see what it means for their own street,"],
  [18.19,22.38,"and decisions get made with the evidence in front of everyone."],
  [23.33,26.75,"That's planning with spatial intelligence: options you can see,"],
  [26.75,29.8,"measure and talk through before anything is built."]],
 "close":[[0.3,4.3,"Decoding Urban Form, by GenEnv. Zoning you can see today,"],
  [4.3,7.5,"and the groundwork for planning the city tomorrow."]]};
// CAPTIONS:END
