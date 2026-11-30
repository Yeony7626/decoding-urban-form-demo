const { seg, eo, eio, lerp } = kit;
kit.scene('page', {
  init(kit) {
    const sheet = (dx, dy, rot, cls) => '<rect class="' + cls + '" x="470" y="56" width="660" height="760" transform="rotate(' + rot + ' 800 436) translate(' + dx + ' ' + dy + ')" style="fill:var(--ground);stroke:var(--grey);stroke-width:1"/>';
    kit.stage.append(kit.h('<div class="ground" style="background:var(--paper)">' +
      '<div class="cam page-cam">' +
      '<svg class="art" viewBox="0 0 1600 900">' +
        '<g class="page-stack">' + sheet(30, 22, 2.4, 'page-s3') + sheet(16, 12, 1.2, 'page-s2') + '</g>' +
        '<rect class="page-sheet" x="470" y="56" width="660" height="760" style="fill:var(--ground);stroke:var(--second);stroke-width:1"/>' +
        '<path d="M520 160H1080" style="stroke:var(--second);stroke-width:1"/>' +
        '<g class="page-bars">' + W.bars(kit, 3, 590, 224, 4, 480, 18) + W.bars(kit, 7, 590, 514, 3, 460, 18) + W.bars(kit, 11, 590, 634, 3, 470, 18) + W.bars(kit, 13, 590, 754, 2, 430, 18) + '</g>' +
        '<rect class="page-tint" x="574" y="344" width="506" height="110" style="fill:var(--tint)"/>' +
        '<rect class="page-mark" x="574" y="344" width="5" height="110" style="fill:var(--main)"/>' +
        '<path class="page-lead" pathLength="1" d="M1080 396H1230" style="stroke:var(--main);stroke-width:1.6;fill:none"/>' +
      '</svg>' +
      '<div class="u">' +
        '<div class="lab m g" style="left:520px;top:110px;font-size:15px">Zoning and Development By-law</div>' +
        '<div class="lab m" style="left:520px;top:136px;font-size:15px">District Schedule R1-1</div>' +
        '<div class="lab m" style="left:520px;top:206px;font-size:16px">3.2.1.1</div><div class="lab" style="left:620px;top:206px;font-size:18px;font-weight:600">Floor space ratio</div>' +
        '<div class="lab m" style="left:520px;top:330px;font-size:16px">3.2.2.4</div><div class="lab" style="left:620px;top:330px;font-size:18px;font-weight:600">Front yard</div>' +
        '<div class="lab m" style="left:520px;top:496px;font-size:16px">3.2.2.5</div><div class="lab" style="left:620px;top:496px;font-size:18px;font-weight:600">Side yard</div>' +
        '<div class="lab m" style="left:520px;top:616px;font-size:16px">3.2.2.6</div><div class="lab" style="left:620px;top:616px;font-size:18px;font-weight:600">Rear yard</div>' +
        '<div class="lab m" style="left:520px;top:736px;font-size:16px">3.2.2.7</div><div class="lab" style="left:620px;top:736px;font-size:18px;font-weight:600">Site coverage</div>' +
        '<div class="words page-clause" style="left:596px;top:362px;gap:8px"><p style="font-size:28px;line-height:1.2;font-weight:600">Front yard ≥ 4.9 m</p><p class="m g" style="font-size:15px">Minimum front yard</p></div>' +
        '<div class="words page-note b" style="left:1240px;top:372px;gap:6px"><p class="m" style="font-size:24px">One clause</p><p class="m" style="font-size:24px">One number</p></div>' +
      '</div></div>' +
      '<div class="strip"><span class="m">Decoding Urban Form</span><span class="m">01 · Problem</span></div>' +
    '</div>'));
    const q = (s) => kit.stage.querySelector(s);
    Object.assign(this, { cam: q('.page-cam'), s2: q('.page-s2'), s3: q('.page-s3'), tint: q('.page-tint'), mark: q('.page-mark'), lead: q('.page-lead'),
      clause: [...q('.page-clause').children], note: [...q('.page-note').children] });
  },
  render(t) {
    W.cap(kit, 'page', t);
    // the camera drifts in on clause 4.2 across the whole scene
    W.push(this.cam, t, 20, 1.0, 1.22, 1010, 470);
    // the pages beneath settle, as if just put down from a thick pile
    const settle = eo(seg(t, -0.6, 3.2));
    this.s3.setAttribute('transform', 'rotate(' + lerp(5.5, 2.4, settle).toFixed(2) + ' 800 436) translate(' + lerp(70, 30, settle).toFixed(1) + ' 22)');
    this.s2.setAttribute('transform', 'rotate(' + lerp(3.2, 1.2, settle).toFixed(2) + ' 800 436) translate(' + lerp(40, 16, settle).toFixed(1) + ' 12)');
    // the blue marker draws down beside Height, then the tint and the clause words
    const m = eio(seg(t, 6, 7.2));
    this.mark.setAttribute('height', (110 * m).toFixed(1));
    this.tint.style.opacity = eo(seg(t, 6.8, 7.8));
    this.clause.forEach((el, i) => W.fade(el, t, 7.2 + i * 0.35, 0.6, 10));
    // a leader runs out to the margin note
    W.draw(this.lead, eio(seg(t, 9.6, 10.6)));
    this.note.forEach((el, i) => W.fade(el, t, 10.4 + i * 0.3, 0.6, 10));
  },
});
