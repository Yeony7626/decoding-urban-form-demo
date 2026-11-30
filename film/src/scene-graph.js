const { seg, eo, eio, lerp } = kit;
const GN = [[180,220],[400,170],[520,300],[700,190],[860,270],[1050,180],[1200,300],[1420,210],[200,700],[430,630],[560,740],[780,670],[900,760],[1100,650],[1250,740],[1450,670]];
const GP = [[260,450],[620,450],[980,450],[1340,450]];
// grey links: [from, to], a number is a grey node, 'p0'..'p3' a node on the traced path
const GE = [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[8,9],[9,10],[10,11],[11,12],[12,13],[13,14],[14,15],[1,'p0'],[9,'p0'],[2,'p1'],[3,'p1'],[11,'p1'],[4,'p2'],[13,'p2'],[6,'p3'],[15,'p3'],[14,'p3']];
// what a change to clause 4.2 reaches (the Q8 walk): these links and nodes turn blue
const GHIT = [[1,'p0'],[9,'p0'],[2,'p1'],[3,'p1'],[11,'p1']], GHITN = [1, 9, 2, 3, 11];
kit.scene('graph', {
  init(kit) {
    const at = (k) => (typeof k === 'string' ? GP[+k.slice(1)] : GN[k]);
    const line = (a, b, cls, c, w) => { const A = at(a), B = at(b); return '<path class="' + cls + '" pathLength="1" d="M' + A[0] + ' ' + A[1] + 'L' + B[0] + ' ' + B[1] + '" style="fill:none;stroke:' + c + ';stroke-width:' + w + '"/>'; };
    const arrow = (i) => { const x0 = GP[i][0] + 24, x1 = GP[i + 1][0] - 26; return '<path class="graph-a' + i + '" pathLength="1" d="M' + x0 + ' 450H' + x1 + '" style="fill:none;stroke:var(--main);stroke-width:2.5"/><path class="graph-h' + i + '" d="M' + (x1 - 12) + ' 441L' + x1 + ' 450L' + (x1 - 12) + ' 459" style="fill:none;stroke:var(--main);stroke-width:2.5"/>'; };
    kit.stage.append(kit.h('<div class="ground">' +
      '<div class="cam graph-cam">' +
      '<svg class="art" viewBox="0 0 1600 900">' +
        '<g class="graph-links">' + GE.map((e, i) => line(e[0], e[1], 'graph-e' + i, 'var(--hair)', 1.2)).join('') + '</g>' +
        '<g class="graph-hits">' + GHIT.map((e, i) => line(e[0], e[1], 'graph-x' + i, 'var(--main)', 2)).join('') + '</g>' +
        '<g class="graph-nodes">' + GN.map((p, i) => '<circle class="graph-n' + i + '" cx="' + p[0] + '" cy="' + p[1] + '" r="8" style="fill:var(--ground);stroke:var(--grey);stroke-width:1.4"/>').join('') + '</g>' +
        arrow(0) + arrow(1) + arrow(2) +
        '<rect class="graph-p0" x="247" y="437" width="26" height="26" style="fill:var(--second)"/>' +
        '<circle class="graph-p1" cx="620" cy="450" r="15" style="fill:var(--second)"/>' +
        '<circle class="graph-p2" cx="980" cy="450" r="15" style="fill:var(--second)"/>' +
        '<rect class="graph-p3" x="1327" y="437" width="26" height="26" style="fill:var(--main)"/>' +
      '</svg>' +
      '<div class="u">' +
        '<div class="words graph-l0" style="left:160px;width:200px;top:492px;align-items:center;gap:10px"><p class="m g" style="font-size:16px">By-law section</p><p style="font-size:26px;font-weight:600">Clause 3.2.2.4</p></div>' +
        '<div class="words graph-l1" style="left:520px;width:200px;top:492px;align-items:center;gap:10px"><p class="m g" style="font-size:16px">Rule</p><p style="font-size:26px;font-weight:600">Min front yard</p></div>' +
        '<div class="words graph-l2" style="left:880px;width:200px;top:492px;align-items:center;gap:10px"><p class="m g" style="font-size:16px">Parameter</p><p style="font-size:26px;font-weight:600">front (m)</p></div>' +
        '<div class="words graph-l3" style="left:1210px;width:260px;top:492px;align-items:center;gap:10px"><p class="m b" style="font-size:16px">Envelope</p><p style="font-size:26px;font-weight:600">per building type</p></div>' +
      '</div></div>' +
      '<div class="words graph-title" style="left:96px;top:84px"><h2 class="d" style="font-size:52px;line-height:1.05">One path through the R1-1 knowledge graph</h2></div>' +
      '<div class="words graph-q" style="left:96px;bottom:110px;gap:8px"><p class="m b" style="font-size:22px">Q8 · If clause 3.2.2.4 changed, what’s affected?</p></div>' +
      '<div class="strip"><span class="m">Decoding Urban Form</span><span class="m">05 · How it’s built</span></div>' +
    '</div>'));
    const q = (s) => kit.stage.querySelector(s);
    this.nodes = GN.map((p, i) => q('.graph-n' + i));
    this.links = GE.map((e, i) => q('.graph-e' + i));
    this.hits = GHIT.map((e, i) => q('.graph-x' + i));
    this.p = [0, 1, 2, 3].map((i) => q('.graph-p' + i));
    this.l = [0, 1, 2, 3].map((i) => q('.graph-l' + i));
    this.a = [0, 1, 2].map((i) => [q('.graph-a' + i), q('.graph-h' + i)]);
    Object.assign(this, { cam: q('.graph-cam'), title: q('.graph-title'), qline: q('.graph-q') });
  },
  render(t) {
    W.cap(kit, 'graph', t);
    W.push(this.cam, t, 25, 1.0, 1.05, 960, 540);
    W.fade(this.title, t, -0.3, 0.8, 14);
    // the whole graph, grey, settles in from its nodes outward
    this.nodes.forEach((el, i) => { const k = eo(seg(t, 0.4 + (i % 8) * 0.12, 1.2 + (i % 8) * 0.12)); el.style.opacity = k; el.setAttribute('r', (8 * (0.6 + 0.4 * k)).toFixed(2)); });
    this.links.forEach((el, i) => W.draw(el, eio(seg(t, 1 + (i % 7) * 0.15, 2.4 + (i % 7) * 0.15))));
    // one path lights left to right, one link per spoken noun
    const pin = [3.1, 5.1, 6.7, 8.3];
    this.p.forEach((el, i) => { const k = W.eo(seg(t, pin[i], pin[i] + 0.4)); el.style.opacity = k; el.style.transformBox = 'fill-box'; el.style.transformOrigin = 'center'; el.style.transform = 'scale(' + lerp(0.4, 1, kit.eob(seg(t, pin[i], pin[i] + 0.5), 1.6)).toFixed(3) + ')'; });
    this.l.forEach((el, i) => W.fade(el, t, pin[i] + 0.2, 0.5, 10));
    this.a.forEach((a, i) => { W.draw(a[0], eio(seg(t, pin[i] + 0.5, pin[i + 1] + 0.1))); a[1].style.opacity = eo(seg(t, pin[i + 1] - 0.1, pin[i + 1] + 0.2)); });
    // Q8: a change to clause 4.2 runs back through what depends on it
    W.fade(this.qline, t, 16.4, 0.6, 10);
    this.hits.forEach((el, i) => W.draw(el, eio(seg(t, 17 + i * 0.35, 17.8 + i * 0.35))));
    GHITN.forEach((n, i) => { const k = eo(seg(t, 17.6 + i * 0.35, 18 + i * 0.35)); const el = this.nodes[n]; el.style.fill = k > 0.5 ? 'var(--main)' : 'var(--ground)'; el.style.stroke = k > 0.5 ? 'var(--main)' : 'var(--grey)'; el.setAttribute('r', (8 + 3 * k).toFixed(2)); });
  },
});
