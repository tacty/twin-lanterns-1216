// The harbour scene, painted entirely with canvas vectors.
// drawHarbour(ctx, palette, mutated) paints one panel; `mutated` is the
// set of difference ids applied to this copy (empty for the left picture).

function seeded(n) {
  // Deterministic 0..1 from an integer, so both panels share every
  // star, wave and plank and only the named differences diverge.
  let x = (n * 2654435761) >>> 0;
  x ^= x >> 13; x = (x * 1274126177) >>> 0; x ^= x >> 16;
  return (x >>> 0) / 4294967296;
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
}

function drawSky(ctx, pal, mutated) {
  const g = ctx.createLinearGradient(0, 0, 0, 430);
  g.addColorStop(0, pal.skyTop); g.addColorStop(1, pal.skyBottom);
  ctx.fillStyle = g; ctx.fillRect(0, 0, 590, 620);

  if (pal.stars) {
    for (let i = 0; i < 90; i++) {
      const x = seeded(i * 3 + 1) * 590, y = seeded(i * 3 + 2) * 300;
      const tw = 0.4 + seeded(i * 3 + 3) * 0.6;
      ctx.globalAlpha = tw;
      circle(ctx, x, y, seeded(i + 500) > 0.85 ? 2.2 : 1.3, '#fff8e1');
    }
    ctx.globalAlpha = 1;
  }

  // Sun or moon, top right. sunSize shrinks it in the mutated copy.
  const sunR = mutated.has('sunSize') ? 24 : 38;
  if (pal.night) {
    circle(ctx, 492, 92, 34, '#f4f1de');
    circle(ctx, 478, 82, 30, pal.skyTop);
    circle(ctx, 505, 104, 5, '#ddd6bd'); circle(ctx, 498, 78, 4, '#ddd6bd');
  } else {
    const glow = ctx.createRadialGradient(492, 92, 4, 492, 92, sunR * 2.6);
    glow.addColorStop(0, 'rgba(255,217,59,0.55)');
    glow.addColorStop(1, 'rgba(255,217,59,0)');
    ctx.fillStyle = glow; ctx.fillRect(492 - sunR * 2.6, 92 - sunR * 2.6, sunR * 5.2, sunR * 5.2);
    circle(ctx, 492, 92, sunR, pal.sun);
    circle(ctx, 492, 92, sunR * 0.78, '#ffe873');
  }

  // Clouds.
  ctx.fillStyle = pal.night ? 'rgba(70,80,120,0.8)' : 'rgba(255,255,255,0.92)';
  for (const [cx, cy, s] of [[150, 78, 1], [330, 56, 0.75], [430, 150, 0.6], [70, 150, 0.55]]) {
    for (const [dx, dy, r] of [[0, 0, 26], [24, 4, 20], [-24, 5, 18], [8, -10, 18]]) {
      ctx.beginPath(); ctx.arc(cx + dx * s, cy + dy * s, r * s, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Gulls. birdMissing removes the middle one.
  ctx.strokeStyle = pal.night ? '#aebadd' : '#37505e';
  ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  const birds = [[352, 104], [392, 120], [428, 100], [300, 140]];
  birds.forEach(([bx, by], i) => {
    if (i === 1 && mutated.has('birdMissing')) return;
    ctx.beginPath();
    ctx.arc(bx - 9, by, 9, Math.PI * 1.15, Math.PI * 1.95);
    ctx.arc(bx + 9, by, 9, Math.PI * 1.05, Math.PI * 1.85);
    ctx.stroke();
  });
}

function drawHillsAndSea(ctx, pal) {
  ctx.fillStyle = pal.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 360);
  ctx.quadraticCurveTo(140, 268, 300, 338);
  ctx.quadraticCurveTo(450, 396, 590, 322);
  ctx.lineTo(590, 440); ctx.lineTo(0, 440); ctx.closePath(); ctx.fill();

  ctx.fillStyle = pal.hill;
  ctx.beginPath();
  ctx.moveTo(0, 402);
  ctx.quadraticCurveTo(180, 330, 360, 392);
  ctx.quadraticCurveTo(490, 432, 590, 388);
  ctx.lineTo(590, 460); ctx.lineTo(0, 460); ctx.closePath(); ctx.fill();
  if (pal.snow) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 26; i++) {
      circle(ctx, seeded(i * 7 + 11) * 590, 352 + seeded(i * 7 + 12) * 70, 3 + seeded(i) * 5, 'rgba(255,255,255,0.7)');
    }
  }

  const sea = ctx.createLinearGradient(0, 428, 0, 512);
  sea.addColorStop(0, pal.sea); sea.addColorStop(1, pal.seaDeep);
  ctx.fillStyle = sea; ctx.fillRect(0, 428, 590, 86);
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2;
  for (let i = 0; i < 34; i++) {
    const x = seeded(i * 5 + 21) * 560 + 8, y = 438 + seeded(i * 5 + 22) * 66;
    const w = 12 + seeded(i * 5 + 23) * 22;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w / 2, y - 3.5, x + w, y); ctx.stroke();
  }
  // Sun / moon glitter path.
  ctx.fillStyle = pal.night ? 'rgba(244,241,222,0.35)' : 'rgba(255,217,59,0.4)';
  for (let i = 0; i < 12; i++) {
    const y = 436 + i * 6.4, w = 14 + i * 4.5;
    ctx.fillRect(492 - w / 2 + (seeded(i + 900) - 0.5) * 16, y, w, 2.6);
  }
}

function drawLighthouse(ctx, pal, mutated) {
  const x = 82;
  // Rocky base.
  ctx.fillStyle = pal.night ? '#3c4457' : '#6b7a86';
  ctx.beginPath();
  ctx.moveTo(x - 52, 452); ctx.lineTo(x - 30, 414); ctx.lineTo(x + 34, 414);
  ctx.lineTo(x + 56, 452); ctx.closePath(); ctx.fill();
  // Tapered tower with stripes; one stripe can turn teal.
  const stripeCols = ['#e4572e', '#fdf6e3', '#e4572e', '#fdf6e3', '#e4572e'];
  for (let i = 0; i < 5; i++) {
    const y0 = 414 - i * 38, w0 = 30 - i * 2.2, w1 = 30 - (i + 1) * 2.2;
    let col = stripeCols[i];
    if (i === 2 && mutated.has('lighthouseStripe')) col = '#1b998b';
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(x - w0, y0); ctx.lineTo(x + w0, y0);
    ctx.lineTo(x + w1, y0 - 38); ctx.lineTo(x - w1, y0 - 38);
    ctx.closePath(); ctx.fill();
  }
  // Door and windows.
  ctx.fillStyle = '#4a3226'; rr(ctx, x - 8, 382, 16, 32, 7); ctx.fill();
  for (const wy of [338, 262]) {
    ctx.fillStyle = pal.night ? '#ffd93b' : '#33566b';
    rr(ctx, x - 6, wy, 12, 16, 5); ctx.fill();
  }
  // Gallery and lamp room.
  ctx.fillStyle = '#37424e'; ctx.fillRect(x - 26, 216, 52, 8);
  for (let i = 0; i < 7; i++) ctx.fillRect(x - 24 + i * 8, 204, 2.4, 12);
  const lampOn = !mutated.has('lighthouseLamp');
  if (lampOn) {
    const beam = ctx.createRadialGradient(x, 196, 2, x, 196, 74);
    beam.addColorStop(0, pal.night ? 'rgba(255,230,140,0.85)' : 'rgba(255,230,140,0.4)');
    beam.addColorStop(1, 'rgba(255,230,140,0)');
    ctx.fillStyle = beam; ctx.fillRect(x - 74, 122, 148, 148);
  }
  ctx.fillStyle = lampOn ? '#ffe873' : '#5a6672';
  rr(ctx, x - 13, 182, 26, 26, 4); ctx.fill();
  ctx.strokeStyle = '#37424e'; ctx.lineWidth = 3; ctx.strokeRect(x - 13, 182, 26, 26);
  ctx.fillStyle = '#c0392b';
  ctx.beginPath(); ctx.moveTo(x - 20, 184); ctx.lineTo(x, 158); ctx.lineTo(x + 20, 184);
  ctx.closePath(); ctx.fill();
  circle(ctx, x, 156, 4, '#37424e');
}

function drawBoat(ctx, pal, mutated, bx, by, s, hull, main) {
  ctx.save(); ctx.translate(bx, by); ctx.scale(s, s);
  // Mast and sails.
  ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -104); ctx.stroke();
  ctx.fillStyle = '#fff8ea';
  ctx.beginPath(); ctx.moveTo(4, -100); ctx.lineTo(4, -16); ctx.lineTo(52, -16);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f3e3c2';
  ctx.beginPath(); ctx.moveTo(-4, -92); ctx.lineTo(-4, -16); ctx.lineTo(-40, -16);
  ctx.closePath(); ctx.fill();
  if (main) {
    // Patch on the mainsail; sailPatch recolours it.
    ctx.fillStyle = mutated.has('sailPatch') ? '#7b5ea7' : '#e4572e';
    rr(ctx, 14, -52, 20, 18, 3); ctx.fill();
    ctx.strokeStyle = 'rgba(90,60,40,0.6)'; ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 3]); ctx.strokeRect(14, -52, 20, 18); ctx.setLineDash([]);
    // Pennant; sailFlag removes it.
    if (!mutated.has('sailFlag')) {
      ctx.fillStyle = '#e63946';
      ctx.beginPath(); ctx.moveTo(0, -104); ctx.lineTo(30, -97); ctx.lineTo(0, -90);
      ctx.closePath(); ctx.fill();
    }
  }
  // Hull with a painted stripe and portholes.
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(-56, 0); ctx.lineTo(58, 0); ctx.lineTo(42, 26); ctx.lineTo(-38, 26);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(-52, 4, 106, 5);
  for (let i = 0; i < 4; i++) circle(ctx, -30 + i * 20, 17, 4, '#ffe873');
  ctx.restore();
}

function drawHouses(ctx, pal, mutated) {
  // Row of quay houses behind the boardwalk.
  const houses = [
    { x: 128, w: 92, h: 96, wall: pal.wall },
    { x: 228, w: 84, h: 78, wall: pal.wallAlt },
    { x: 398, w: 108, h: 104, wall: pal.wall },
  ];
  houses.forEach((hs, hi) => {
    const top = 512 - hs.h;
    ctx.fillStyle = hs.wall; ctx.fillRect(hs.x, top, hs.w, hs.h);
    ctx.fillStyle = pal.roof;
    ctx.beginPath();
    ctx.moveTo(hs.x - 8, top + 2); ctx.lineTo(hs.x + hs.w / 2, top - 34);
    ctx.lineTo(hs.x + hs.w + 8, top + 2); ctx.closePath(); ctx.fill();
    if (pal.snow) {
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(hs.x - 6, top); ctx.lineTo(hs.x + hs.w / 2, top - 33);
      ctx.lineTo(hs.x + hs.w + 6, top); ctx.stroke();
    }
    // Windows; the marked one can go dark.
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 2; c++) {
        const wx = hs.x + 14 + c * (hs.w - 40), wy = top + 16 + r * 38;
        const isMarked = hi === 0 && r === 1 && c === 0;
        const lit = pal.night || hi !== 1;
        ctx.fillStyle = isMarked && mutated.has('windowDark') ? '#33424f'
          : lit ? '#ffd93b' : '#7fb3c8';
        rr(ctx, wx, wy, 20, 26, 3); ctx.fill();
        ctx.strokeStyle = '#6d4c36'; ctx.lineWidth = 2.4; ctx.strokeRect(wx, wy, 20, 26);
        ctx.beginPath();
        ctx.moveTo(wx + 10, wy); ctx.lineTo(wx + 10, wy + 26);
        ctx.moveTo(wx, wy + 13); ctx.lineTo(wx + 20, wy + 13); ctx.stroke();
      }
    }
  });

  // Chimney with smoke puffs on the middle house.
  ctx.fillStyle = '#8d6e63'; ctx.fillRect(286, 402, 16, 30);
  if (!mutated.has('chimneySmoke')) {
    for (let i = 0; i < 4; i++) {
      ctx.globalAlpha = 0.75 - i * 0.16;
      circle(ctx, 294 + i * 7, 392 - i * 15, 7 + i * 3.4, pal.night ? '#c9cede' : '#ffffff');
    }
    ctx.globalAlpha = 1;
  }

  // Gable clock on the tea house; clockHands moves the hands.
  const cx = 452, cy = 420;
  circle(ctx, cx, cy, 17, '#fff8ea');
  ctx.strokeStyle = '#6d4c36'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(cx, cy, 17, 0, Math.PI * 2); ctx.stroke();
  const [ha, ma] = mutated.has('clockHands') ? [2.6, 0.4] : [5.2, 3.6];
  ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.strokeStyle = '#37424e';
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(ha) * 9, cy - Math.cos(ha) * 9); ctx.stroke();
  ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(ma) * 13, cy - Math.cos(ma) * 13); ctx.stroke();
}

function drawLanternString(ctx, pal, mutated) {
  // Two sagging strings of paper lanterns across the top.
  const strings = [
    { x0: 8, y0: 66, x1: 330, y1: 52, sag: 58, n: 7 },
    { x0: 300, y0: 44, x1: 586, y1: 78, sag: 50, n: 6 },
  ];
  const cols = ['#ff9f45', '#ff6b6b', '#ffd93b', '#ff8fab', '#ffa26b', '#f9c74f', '#ff7b54'];
  strings.forEach((st, si) => {
    ctx.strokeStyle = 'rgba(55,45,40,0.75)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(st.x0, st.y0);
    ctx.quadraticCurveTo((st.x0 + st.x1) / 2, Math.max(st.y0, st.y1) + st.sag, st.x1, st.y1);
    ctx.stroke();
    for (let i = 0; i < st.n; i++) {
      const t = (i + 0.5) / st.n;
      const x = (1 - t) * (1 - t) * st.x0 + 2 * (1 - t) * t * ((st.x0 + st.x1) / 2) + t * t * st.x1;
      const y = (1 - t) * (1 - t) * st.y0 + 2 * (1 - t) * t * (Math.max(st.y0, st.y1) + st.sag) + t * t * st.y1;
      let col = cols[(i + si * 3) % cols.length];
      if (si === 0 && i === 4 && mutated.has('lanternColour')) col = '#2ec4b6';
      if (pal.night) {
        const glow = ctx.createRadialGradient(x, y + 14, 2, x, y + 14, 34);
        glow.addColorStop(0, 'rgba(255,190,90,0.5)'); glow.addColorStop(1, 'rgba(255,190,90,0)');
        ctx.fillStyle = glow; ctx.fillRect(x - 34, y - 20, 68, 68);
      }
      ctx.strokeStyle = 'rgba(55,45,40,0.8)'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 7); ctx.stroke();
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.ellipse(x, y + 19, 13, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(120,60,30,0.45)'; ctx.lineWidth = 1.4;
      for (const dx of [-7, 0, 7]) {
        ctx.beginPath(); ctx.ellipse(x + dx * 0.4, y + 19, Math.abs(dx) + 3, 12, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = '#6d4c36'; ctx.fillRect(x - 5, y + 5, 10, 4); ctx.fillRect(x - 5, y + 29, 10, 4);
    }
  });
}

function drawBoardwalk(ctx, pal, mutated) {
  ctx.fillStyle = pal.boardwalk; ctx.fillRect(0, 512, 590, 108);
  ctx.strokeStyle = pal.plank; ctx.lineWidth = 2;
  for (let y = 528; y < 620; y += 18) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(590, y); ctx.stroke();
  }
  for (let i = 0; i < 22; i++) {
    const x = seeded(i * 9 + 31) * 590, y = 512 + Math.floor(seeded(i * 9 + 32) * 6) * 18;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 18); ctx.stroke();
  }
  if (pal.snow) {
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (let i = 0; i < 16; i++) {
      ctx.beginPath();
      ctx.ellipse(seeded(i * 13 + 41) * 590, 524 + seeded(i * 13 + 42) * 86,
        22 + seeded(i) * 30, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Mooring posts with rope.
  ctx.fillStyle = '#5d4037';
  for (const px of [36, 196, 356, 566]) {
    rr(ctx, px - 5, 500, 10, 34, 4); ctx.fill();
    circle(ctx, px, 500, 6, '#795548');
  }

  // Tea stall: counter, striped awning, hanging sign.
  const sx = 398;
  ctx.fillStyle = '#8a5a3b'; ctx.fillRect(sx, 512, 108, 66);
  ctx.fillStyle = '#a06a42'; ctx.fillRect(sx - 4, 504, 116, 10);
  const awnA = mutated.has('awningStripe') ? '#2a9d8f' : '#e4572e';
  const awnB = mutated.has('awningStripe') ? '#e4572e' : '#fff3e0';
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? awnB : awnA;
    ctx.beginPath();
    ctx.moveTo(sx - 8 + i * 20, 496); ctx.lineTo(sx + 12 + i * 20, 496);
    ctx.lineTo(sx + 16 + i * 20, 522); ctx.lineTo(sx - 4 + i * 20, 522);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(sx + 6 + i * 20, 522, 10, 0, Math.PI); ctx.fill();
  }
  // Sign board; signText swaps the word.
  ctx.fillStyle = '#37424e'; rr(ctx, sx + 24, 452, 60, 34, 6); ctx.fill();
  ctx.strokeStyle = '#ffd93b'; ctx.lineWidth = 2.4; rr(ctx, sx + 24, 452, 60, 34, 6); ctx.stroke();
  ctx.fillStyle = '#ffe873';
  ctx.font = 'bold 21px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(mutated.has('signText') ? 'SEA' : 'TEA', sx + 54, 470);
  // Teapots and cups on the counter.
  for (const [tx, col] of [[sx + 18, '#2a9d8f'], [sx + 48, '#e63946'], [sx + 78, '#457b9d']]) {
    circle(ctx, tx, 496, 9, col);
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.moveTo(tx + 8, 492); ctx.lineTo(tx + 17, 486); ctx.lineTo(tx + 9, 498);
    ctx.closePath(); ctx.fill();
    circle(ctx, tx, 486, 3, '#37424e');
  }

  // Apple crate; applesGreen recolours the fruit.
  ctx.fillStyle = '#9c6644'; rr(ctx, 96, 552, 66, 44, 4); ctx.fill();
  ctx.strokeStyle = '#7a4e2e'; ctx.lineWidth = 2.4;
  for (const ly of [566, 580]) { ctx.beginPath(); ctx.moveTo(96, ly); ctx.lineTo(162, ly); ctx.stroke(); }
  const appleCol = mutated.has('applesGreen') ? '#8ac926' : '#e63946';
  for (let i = 0; i < 6; i++) {
    const ax = 108 + (i % 3) * 21, ay = 548 - Math.floor(i / 3) * 13;
    circle(ctx, ax, ay, 10, appleCol);
    ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(ax, ay - 9); ctx.lineTo(ax + 3, ay - 15); ctx.stroke();
    ctx.fillStyle = '#57a773';
    ctx.beginPath(); ctx.ellipse(ax + 7, ay - 13, 5, 3, -0.5, 0, Math.PI * 2); ctx.fill();
  }

  // Barrels; barrelMissing removes the right one.
  const barrel = (bx) => {
    ctx.fillStyle = '#8a5a3b';
    ctx.beginPath(); ctx.ellipse(bx, 552, 19, 30, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 3;
    for (const dy of [-16, 0, 16]) {
      ctx.beginPath(); ctx.ellipse(bx, 552 + dy, 19, 6, 0, 0, Math.PI); ctx.stroke();
    }
    ctx.fillStyle = '#a06a42';
    ctx.beginPath(); ctx.ellipse(bx, 524, 16, 5, 0, 0, Math.PI * 2); ctx.fill();
  };
  barrel(498);
  if (!mutated.has('barrelMissing')) barrel(540);

  // Window box of flowers under the middle house; flowerColour swaps them.
  ctx.fillStyle = '#7a4e2e'; rr(ctx, 206, 580, 66, 16, 3); ctx.fill();
  const flowerCol = mutated.has('flowerColour') ? '#9b5de5' : '#ef476f';
  for (let i = 0; i < 7; i++) {
    const fx = 214 + i * 9;
    ctx.strokeStyle = '#3f7d4e'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(fx, 582); ctx.lineTo(fx, 568); ctx.stroke();
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      circle(ctx, fx + Math.cos(a) * 4, 564 + Math.sin(a) * 4, 3.6, flowerCol);
    }
    circle(ctx, fx, 564, 2.6, '#ffd93b');
  }

  // The harbour cat, sitting by the barrels; catMissing removes it.
  if (!mutated.has('catMissing')) {
    const cxp = 330, cyp = 566;
    ctx.fillStyle = '#3b3b4f';
    ctx.beginPath(); ctx.ellipse(cxp, cyp + 12, 15, 17, 0, 0, Math.PI * 2); ctx.fill();
    circle(ctx, cxp, cyp - 12, 12, '#3b3b4f');
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cxp + s * 10, cyp - 18); ctx.lineTo(cxp + s * 13, cyp - 30);
      ctx.lineTo(cxp + s * 2, cyp - 22); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffafcc';
      ctx.beginPath();
      ctx.moveTo(cxp + s * 9, cyp - 20); ctx.lineTo(cxp + s * 11, cyp - 27);
      ctx.lineTo(cxp + s * 4, cyp - 22); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#3b3b4f';
    }
    ctx.strokeStyle = '#3b3b4f'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cxp + 13, cyp + 24);
    ctx.quadraticCurveTo(cxp + 32, cyp + 22, cxp + 30, cyp + 2); ctx.stroke();
    circle(ctx, cxp - 4.5, cyp - 13, 2.2, '#ffd93b');
    circle(ctx, cxp + 4.5, cyp - 13, 2.2, '#ffd93b');
    ctx.fillStyle = '#ff8fab';
    ctx.beginPath(); ctx.moveTo(cxp - 2, cyp - 8); ctx.lineTo(cxp + 2, cyp - 8);
    ctx.lineTo(cxp, cyp - 5); ctx.closePath(); ctx.fill();
    // Red collar with a bell.
    ctx.strokeStyle = '#e63946'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.arc(cxp, cyp - 2, 10, 0.25, Math.PI - 0.25); ctx.stroke();
    circle(ctx, cxp, cyp + 8, 3.4, '#ffd93b');
  }
}

export function drawHarbour(ctx, pal, mutated) {
  drawSky(ctx, pal, mutated);
  drawHillsAndSea(ctx, pal);
  drawLighthouse(ctx, pal, mutated);
  drawBoat(ctx, pal, mutated, 300, 452, 1.0, '#b23a48', true);
  drawBoat(ctx, pal, mutated, 452, 470, 0.62, '#2a6f97', false);
  drawBoat(ctx, pal, mutated, 176, 478, 0.5, '#e07a3f', false);
  drawHouses(ctx, pal, mutated);
  drawBoardwalk(ctx, pal, mutated);
  drawLanternString(ctx, pal, mutated);
  if (pal.snow) {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 70; i++) {
      circle(ctx, seeded(i * 17 + 61) * 590, seeded(i * 17 + 62) * 620,
        1.6 + seeded(i + 70) * 2.2, 'rgba(255,255,255,0.9)');
    }
  }
}
