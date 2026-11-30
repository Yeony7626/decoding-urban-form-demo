const { seg, eo, eio, lerp } = kit;
// What a change does: the two W 20th Ave rezonings from the planner demo as an impact panel.
// Blue rows are measured in the tool today (real values); dashed orange rows are the models to build next (no numbers).
const IM_COL = [1.6, 11.4, 16.2]; // when each column opens, on its spoken words
kit.scene('impact', {
  init(kit) {
    kit.css(
      '.impact-col{position:absolute;top:262px;width:540px;display:flex;flex-direction:column;gap:12px}' +
      '.impact-head{display:flex;align-items:baseline;justify-content:space-between;border-bottom:2px solid var(--second);padding-bottom:12px;margin:0 0 6px}' +
      '.impact-row{display:flex;align-items:center;justify-content:space-between;gap:16px;margin:0;padding:12px 16px;min-height:44px;box-sizing:border-box}' +
      '.impact-now{border-left:5px solid var(--main);background:color-mix(in srgb, var(--main) 6%, var(--ground))}' +
      '.impact-next{border:2px dashed var(--accent);border-left-width:5px}' +
      '.impact-row span{font-size:23px}.impact-row b{font-size:25px;font-weight:600;color:var(--main);font-variant-numeric:tabular-nums;text-align:right}' +
      '.impact-row em{font-style:normal;color:var(--accent)}' +
      '.impact-bars{display:grid;grid-template-columns:196px 1fr 70px;gap:8px 14px;align-items:center;padding:14px 16px;border-left:5px solid var(--main);background:color-mix(in srgb, var(--main) 6%, var(--ground))}' +
      '.impact-bars i{display:block;height:22px;transform-origin:0 50%}');
    kit.stage.append(kit.h('<div class="ground">' +
      '<div class="words impact-title" style="left:96px;top:72px;gap:12px"><h2 class="d" style="font-size:56px;line-height:1.05">What a change does</h2><p class="m g" style="font-size:20px">W 20th Ave · 23 lots · two rezonings</p></div>' +
      '<div class="words impact-key m" style="right:96px;top:86px;gap:10px;align-items:flex-end;font-size:17px"><p class="b">Measured in the tool today</p><p class="o">Next: models to build</p></div>' +
      // housing and form
      '<div class="impact-col impact-c0" style="left:96px">' +
        '<div class="impact-head"><h3 class="d" style="font-size:34px;margin:0">Housing and form</h3></div>' +
        '<div class="impact-bars"><span class="m g" style="font-size:15px">Homes, today</span><i class="impact-b0" style="width:87.2%;background:var(--bar)"></i><b class="impact-n0" style="font-size:24px">~294</b>' +
          '<span class="m b" style="font-size:15px">B · C-2C</span><i class="impact-b1" style="width:100%;background:var(--main)"></i><b class="impact-n1" style="font-size:24px;color:var(--main)">~337</b></div>' +
        '<p class="impact-row impact-now"><span>Floor area with C-2C</span><b>+4,350 m²</b></p>' +
        '<p class="impact-row impact-next"><span>Homes with RT-7 (A)</span><em class="m" style="font-size:16px">next</em></p>' +
        '<p class="impact-row impact-now"><span>Lots changed</span><b>23 of 23</b></p>' +
        '<p class="impact-row impact-now"><span>Every value traced to its clause</span><b>yes</b></p>' +
        '<p class="impact-row impact-next"><span>Affordability and unit mix</span><em class="m" style="font-size:16px">next</em></p>' +
      '</div>' +
      // environment
      '<div class="impact-col impact-c1" style="left:690px">' +
        '<div class="impact-head"><h3 class="d" style="font-size:34px;margin:0">Environment</h3></div>' +
        '<p class="impact-row impact-now"><span>Shadow on neighbours</span><b>on the map</b></p>' +
        '<p class="impact-row impact-now"><span>Street trees on the lots</span><b>mapped</b></p>' +
        '<p class="impact-row impact-next"><span>Embodied carbon</span><em class="m" style="font-size:16px">next</em></p>' +
        '<p class="impact-row impact-next"><span>Energy use</span><em class="m" style="font-size:16px">next</em></p>' +
        '<p class="impact-row impact-next"><span>Tree canopy at risk</span><em class="m" style="font-size:16px">next</em></p>' +
        '<p class="impact-row impact-next"><span>Stormwater</span><em class="m" style="font-size:16px">next</em></p>' +
      '</div>' +
      // community
      '<div class="impact-col impact-c2" style="left:1284px">' +
        '<div class="impact-head"><h3 class="d" style="font-size:34px;margin:0">Community</h3></div>' +
        '<p class="impact-row impact-now"><span>Near rapid transit</span><b>inside a TOA</b></p>' +
        '<p class="impact-row impact-next"><span>School seats</span><em class="m" style="font-size:16px">next</em></p>' +
        '<p class="impact-row impact-next"><span>Park space per resident</span><em class="m" style="font-size:16px">next</em></p>' +
        '<p class="impact-row impact-next"><span>Traffic and parking demand</span><em class="m" style="font-size:16px">next</em></p>' +
        '<p class="impact-row impact-next"><span>Shops and services in walking distance</span><em class="m" style="font-size:16px">next</em></p>' +
      '</div>' +
      '<div class="words impact-end" style="left:96px;right:96px;bottom:96px"><p class="d" style="font-size:38px;line-height:1.15">Every number traced to its rule, so a change can be weighed before it’s built.</p></div>' +
      '<div class="strip"><span class="m">Decoding Urban Form</span><span class="m">04 · Impact</span></div>' +
    '</div>'));
    const q = (s) => kit.stage.querySelector(s);
    this.cols = [0, 1, 2].map((i) => {
      const c = q('.impact-c' + i);
      return { head: c.querySelector('.impact-head'), items: [...c.children].slice(1) };
    });
    Object.assign(this, { title: q('.impact-title'), key: q('.impact-key'), end: q('.impact-end'), b0: q('.impact-b0'), b1: q('.impact-b1'), n1: q('.impact-n1') });
  },
  render(t, kit) {
    W.cap(kit, 'impact', t);
    W.fade(this.title, t, -0.3, 0.8, 12);
    W.fade(this.key, t, 0.8, 0.6, 8);
    // each column opens on its words; its rows follow one by one, measured first, then what comes next
    this.cols.forEach((c, i) => {
      W.fade(c.head, t, IM_COL[i], 0.5, 10);
      c.items.forEach((el, n) => W.fade(el, t, IM_COL[i] + 0.5 + n * 0.45, 0.5, 10));
    });
    // the C-2C homes bar grows from today's capacity to its own, on its spoken words
    const g = eio(seg(t, 6.6, 8.0));
    this.b1.style.transform = 'scaleX(' + lerp(294 / 337, 1, g).toFixed(4) + ')';
    kit.count(this.n1, t, 6.6, 8.0, { from: 294 });
    W.fade(this.end, t, 20.4, 0.8, 14);
  },
});
