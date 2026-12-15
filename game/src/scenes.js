// The three hand-drawn scenes. Each draw function paints the same picture twice;
// the right-hand panel passes a set of "lie" ids and the scene quietly changes
// those seven details. Difference hotspots live beside each scene definition.

const TAU = Math.PI * 2;

function circ(g, x, y, r, fill) {
  g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = fill; g.fill();
}
function ell(g, x, y, rx, ry, fill, rot = 0) {
  g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); g.fillStyle = fill; g.fill();
}
function box(g, x, y, w, h, fill, r = 0) {
  g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill();
}
function tri(g, x1, y1, x2, y2, x3, y3, fill) {
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.closePath();
  g.fillStyle = fill; g.fill();
}
function stroke(g, pts, color, width, cap = 'round') {
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.strokeStyle = color; g.lineWidth = width; g.lineCap = cap; g.lineJoin = 'round'; g.stroke();
}
function cloud(g, x, y, s, fill) {
  ell(g, x, y, 34 * s, 15 * s, fill); ell(g, x - 24 * s, y + 5 * s, 24 * s, 12 * s, fill);
  ell(g, x + 26 * s, y + 5 * s, 26 * s, 12 * s, fill); ell(g, x + 2 * s, y - 9 * s, 24 * s, 14 * s, fill);
}
function star(g, x, y, r, fill) {
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r * 0.45 : r, a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? g.lineTo(px, py) : g.moveTo(px, py);
  }
  g.closePath(); g.fillStyle = fill; g.fill();
}
function gull(g, x, y, s, color) {
  stroke(g, [[x - 13 * s, y], [x - 4 * s, y - 6 * s], [x, y]], color, 2.6 * s);
  stroke(g, [[x, y], [x + 5 * s, y - 6 * s], [x + 14 * s, y - 1 * s]], color, 2.6 * s);
}
function pine(g, x, y, s, dark, light) {
  box(g, x - 3 * s, y - 14 * s, 6 * s, 16 * s, '#6b4632');
  tri(g, x - 20 * s, y - 10 * s, x + 20 * s, y - 10 * s, x, y - 44 * s, dark);
  tri(g, x - 15 * s, y - 30 * s, x + 15 * s, y - 30 * s, x, y - 60 * s, light);
  tri(g, x - 10 * s, y - 48 * s, x + 10 * s, y - 48 * s, x, y - 74 * s, dark);
}
function windowPane(g, x, y, w, h, lit) {
  box(g, x, y, w, h, lit ? '#ffd970' : '#33566b', 2);
  stroke(g, [[x + w / 2, y], [x + w / 2, y + h]], 'rgba(23,48,66,.45)', 1.6);
  stroke(g, [[x, y + h / 2], [x + w, y + h / 2]], 'rgba(23,48,66,.45)', 1.6);
}

/* ------------------------------------------------------------------ scene 1 */
function drawHarbor(g, lie) {
  const sky = g.createLinearGradient(0, 0, 0, 270);
  sky.addColorStop(0, '#8fd0e8'); sky.addColorStop(0.65, '#cdeef2'); sky.addColorStop(1, '#ffe9bd');
  g.fillStyle = sky; g.fillRect(0, 0, 560, 420);

  // sun (lie: it shrinks behind a cloud)
  if (lie.has('sun')) { circ(g, 84, 66, 21, '#ffb84d'); cloud(g, 96, 78, 0.9, '#ffffff'); }
  else {
    circ(g, 84, 66, 34, '#ffcf5c'); circ(g, 84, 66, 27, '#ffe08a');
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      stroke(g, [[84 + Math.cos(a) * 40, 66 + Math.sin(a) * 40], [84 + Math.cos(a) * 49, 66 + Math.sin(a) * 49]], '#ffb84d', 4);
    }
  }
  cloud(g, 238, 52, 0.85, 'rgba(255,255,255,.92)');
  cloud(g, 392, 84, 0.65, 'rgba(255,255,255,.85)');
  cloud(g, 505, 40, 0.55, 'rgba(255,255,255,.9)');

  // gulls (lie: the middle gull is gone)
  gull(g, 168, 96, 1, '#33566b'); gull(g, 316, 128, 0.8, '#33566b'); gull(g, 452, 150, 0.7, '#4a7089');
  if (!lie.has('gull')) gull(g, 238, 104, 0.9, '#33566b');

  // far headland + harbour houses
  g.beginPath(); g.moveTo(0, 252); g.quadraticCurveTo(90, 196, 205, 224);
  g.quadraticCurveTo(300, 246, 360, 252); g.lineTo(360, 282); g.lineTo(0, 282); g.closePath();
  g.fillStyle = '#7fb08a'; g.fill();
  const houses = [[34, 214, '#f6e3c2', '#c95f4a'], [92, 202, '#fdeeda', '#0e6b7a'], [150, 216, '#f3d9c8', '#8a5aa8']];
  houses.forEach(([x, y, wall, roof], i) => {
    box(g, x, y, 46, 36, wall, 2); tri(g, x - 5, y + 2, x + 51, y + 2, x + 23, y - 20, roof);
    box(g, x + 18, y + 16, 11, 20, '#6b4632', 2);
    // lie: the middle house loses its lit window
    windowPane(g, x + 6, y + 8, 11, 11, !(lie.has('window') && i === 1));
    windowPane(g, x + 30, y + 8, 11, 11, true);
  });
  pine(g, 222, 252, 0.8, '#2e6b4f', '#3d8a66'); pine(g, 258, 258, 0.62, '#2e6b4f', '#3d8a66');
  pine(g, 24, 262, 0.7, '#2e6b4f', '#3d8a66');

  // sea
  const sea = g.createLinearGradient(0, 272, 0, 420);
  sea.addColorStop(0, '#2a9db8'); sea.addColorStop(1, '#146b8a');
  g.fillStyle = sea; g.fillRect(0, 272, 560, 148);
  g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 2.4; g.lineCap = 'round';
  const ripples = [[30, 300, 46], [120, 322, 34], [210, 296, 40], [330, 316, 30], [452, 298, 44],
    [70, 356, 38], [180, 378, 52], [300, 392, 36], [470, 372, 48], [390, 402, 34], [24, 398, 40]];
  for (const [x, y, w] of ripples) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 5, x + w, y); g.stroke(); }
  ell(g, 84, 292, 44, 6, 'rgba(255,207,92,.55)'); ell(g, 84, 312, 30, 5, 'rgba(255,207,92,.4)');

  // lighthouse on its rock (lie: the lamp turns green, one band vanishes)
  g.beginPath(); g.moveTo(448, 300); g.lineTo(478, 262); g.lineTo(522, 262); g.lineTo(548, 300); g.closePath();
  g.fillStyle = '#7a7f8c'; g.fill();
  g.beginPath(); g.moveTo(478, 262); g.lineTo(486, 150); g.lineTo(514, 150); g.lineTo(522, 262); g.closePath();
  g.fillStyle = '#fdf6e7'; g.fill();
  g.save(); g.beginPath(); g.moveTo(478, 262); g.lineTo(486, 150); g.lineTo(514, 150); g.lineTo(522, 262); g.closePath(); g.clip();
  box(g, 474, 176, 54, 22, '#e0524a'); if (!lie.has('lighthouse')) box(g, 474, 222, 54, 22, '#e0524a');
  g.restore();
  box(g, 482, 140, 36, 12, '#33566b', 3);
  box(g, 490, 116, 20, 25, lie.has('lighthouse') ? '#57c785' : '#ffd970', 3);
  tri(g, 486, 117, 514, 117, 500, 98, '#c7432f');
  windowPane(g, 494, 202, 12, 14, false);

  // the little ferry (lie: its flag swaps colour)
  ell(g, 296, 330, 108, 9, 'rgba(10,60,80,.35)');
  g.beginPath(); g.moveTo(198, 292); g.lineTo(394, 292); g.lineTo(372, 326); g.lineTo(224, 326); g.closePath();
  g.fillStyle = '#c7432f'; g.fill();
  box(g, 198, 284, 196, 10, '#fdf6e7', 3);
  box(g, 238, 244, 112, 42, '#fffdf6', 5);
  box(g, 232, 236, 124, 11, '#0e6b7a', 5);
  for (let i = 0; i < 4; i++) circ(g, 258 + i * 26, 266, 8, '#8fd0e8');
  box(g, 322, 206, 20, 34, '#33566b', 3); box(g, 320, 200, 24, 9, '#e0524a', 3);
  cloud(g, 340, 186, 0.42, 'rgba(255,255,255,.9)'); cloud(g, 362, 172, 0.34, 'rgba(255,255,255,.75)');
  stroke(g, [[216, 284], [216, 228]], '#6b4632', 4);
  tri(g, 216, 228, 216, 248, 246, 238, lie.has('flag') ? '#0e6b7a' : '#f2b234');
  circ(g, 374, 306, 10, '#fdf6e7'); circ(g, 374, 306, 6, '#e0524a'); circ(g, 374, 306, 2.6, '#fdf6e7');

  // dock with crates (lie: the star crate becomes a plain one with a barrel)
  box(g, 0, 362, 176, 12, '#8a5f43'); box(g, 0, 374, 176, 46, '#6f4a33');
  for (let x = 8; x < 176; x += 28) stroke(g, [[x, 363], [x, 373]], 'rgba(0,0,0,.25)', 2);
  box(g, 26, 322, 42, 42, '#c98d54', 3); stroke(g, [[26, 322], [68, 364]], '#9a683c', 3); stroke(g, [[68, 322], [26, 364]], '#9a683c', 3);
  box(g, 74, 330, 38, 34, '#b57e49', 3);
  if (lie.has('crate')) { box(g, 122, 326, 26, 38, '#7a4a6b', 7); box(g, 122, 336, 26, 5, '#5d3852'); box(g, 122, 350, 26, 5, '#5d3852'); }
  else { box(g, 118, 324, 40, 40, '#d9a05e', 3); star(g, 138, 344, 12, '#c7432f'); }
  // mooring post + rope
  box(g, 186, 340, 10, 30, '#5d3d29', 3); circ(g, 191, 340, 7, '#8a5f43');
  stroke(g, [[191, 346], [226, 322]], '#e8dcc0', 3);

  // buoy (lie: red turns teal)
  ell(g, 428, 356, 24, 5, 'rgba(10,60,80,.35)');
  tri(g, 412, 352, 444, 352, 428, 318, lie.has('buoy') ? '#0e9b8a' : '#e0524a');
  box(g, 419, 334, 18, 7, '#fdf6e7'); circ(g, 428, 314, 5, '#ffd970');
}

/* ------------------------------------------------------------------ scene 2 */
function lantern(g, x, y, r, color, glow) {
  if (glow) circ(g, x, y, r * 1.9, glow);
  ell(g, x, y, r * 0.82, r, color);
  g.strokeStyle = 'rgba(90,40,20,.35)'; g.lineWidth = 1.4;
  for (const k of [-0.45, 0, 0.45]) { g.beginPath(); g.ellipse(x, y, Math.abs(k) * r + 2, r, 0, 0, TAU); g.stroke(); }
  box(g, x - r * 0.4, y - r - 3, r * 0.8, 5, '#5d3d29', 2);
  stroke(g, [[x, y + r], [x, y + r + 9]], '#f2b234', 2.4);
}
function stall(g, x, y, w, awning, lieAwning) {
  box(g, x, y, w, 118, '#4a3350', 4);
  box(g, x + 8, y + 34, w - 16, 76, '#2e2038', 3);
  // striped awning (one stall's stripes flip direction as a lie)
  for (let i = 0; i < 6; i++) {
    const sx = x - 8 + i * ((w + 16) / 6);
    g.beginPath(); g.moveTo(sx, y + 6); g.lineTo(sx + (w + 16) / 6, y + 6);
    g.lineTo(sx + (w + 16) / 6 - 6, y - 30); g.lineTo(sx + 6, y - 30); g.closePath();
    g.fillStyle = (i % 2 === 0) !== lieAwning ? awning : '#fdf6e7'; g.fill();
  }
  for (let i = 0; i < 6; i++) circ(g, x - 2 + i * ((w + 16) / 6) + 8, y + 8, 8, i % 2 ? '#fdf6e7' : awning);
  box(g, x - 4, y + 104, w + 8, 12, '#7a4a33', 3);
}
function drawMarket(g, lie) {
  const sky = g.createLinearGradient(0, 0, 0, 420);
  sky.addColorStop(0, '#1d2347'); sky.addColorStop(0.6, '#3a2c5e'); sky.addColorStop(1, '#5e3a5e');
  g.fillStyle = sky; g.fillRect(0, 0, 560, 420);
  const stars = [[36, 40], [120, 26], [205, 58], [300, 30], [372, 66], [520, 96], [64, 112], [452, 30], [262, 96], [160, 84]];
  stars.forEach(([x, y], i) => { if (!(lie.has('star') && i === 4)) star(g, x, y, i % 3 ? 4 : 6, '#ffe9a8'); });
  // moon (lie: crescent flips)
  circ(g, 496, 58, 27, '#f7ead0');
  circ(g, lie.has('moon') ? 482 : 510, 50, 23, '#232a52');

  // rooftops behind
  g.fillStyle = '#2a2145';
  g.beginPath(); g.moveTo(0, 210); g.lineTo(60, 168); g.lineTo(130, 210); g.lineTo(200, 176);
  g.lineTo(285, 214); g.lineTo(360, 172); g.lineTo(440, 212); g.lineTo(505, 180); g.lineTo(560, 210);
  g.lineTo(560, 300); g.lineTo(0, 300); g.closePath(); g.fill();
  [[70, 216], [232, 226], [402, 220], [500, 232]].forEach(([x, y]) => windowPane(g, x, y, 13, 16, true));

  // string of lanterns (lie: one lantern changes colour)
  stroke(g, [[-6, 66], [140, 108], [286, 84], [430, 112], [566, 70]], 'rgba(253,246,231,.55)', 2);
  const lampCols = ['#ef6f5c', '#f2b234', '#57c7a8', '#ef8fc0', '#6fb7e8', '#f2b234', '#ef6f5c'];
  lampCols.forEach((c, i) => {
    const x = 42 + i * 79, y = 88 + Math.sin(i * 1.15) * 13;
    const col = lie.has('lantern') && i === 3 ? '#57c7a8' : c;
    stroke(g, [[x, y - 22], [x, y - 13]], 'rgba(253,246,231,.6)', 2);
    lantern(g, x, y, 15, col, 'rgba(255,190,90,.16)');
  });

  // ground
  g.fillStyle = '#3d2b4a'; g.fillRect(0, 356, 560, 64);
  ell(g, 280, 392, 300, 26, 'rgba(255,190,90,.13)');
  for (let x = 16; x < 560; x += 44) ell(g, x, 402, 17, 5, 'rgba(255,255,255,.08)');

  // left stall: fruit (lie: awning stripes invert)
  stall(g, 26, 238, 150, '#e0524a', lie.has('awning'));
  const fruits = ['#f28c3c', '#e0524a', '#a8d45e', '#f2b234'];
  fruits.forEach((c, r) => {
    for (let i = 0; i < 5; i++) circ(g, 48 + i * 17, 330 - r * 2, 8, c);
    box(g, 38, 334, 92, 4, 'rgba(0,0,0,.3)');
    g.save(); g.translate(0, -16); g.restore();
    fruits[r] = c;
  });
  for (let r = 0; r < 3; r++) for (let i = 0; i < 5 - r; i++) circ(g, 56 + i * 17 + r * 8, 318 - r * 13, 8, '#f28c3c');
  lantern(g, 160, 292, 12, '#f2b234', 'rgba(255,190,90,.2)');

  // middle stall: jars and a hanging sign (lie: sign symbol changes)
  stall(g, 208, 230, 150, '#0e9b8a', false);
  const jarCols = ['#6fb7e8', '#ef8fc0', '#a8d45e', '#f2b234'];
  jarCols.forEach((c, i) => {
    const x = 228 + i * 34;
    box(g, x, 300, 24, 34, c, 8); box(g, x + 5, 292, 14, 9, '#fdf6e7', 3);
    circ(g, x + 12, 317, 6, 'rgba(255,255,255,.55)');
  });
  stroke(g, [[283, 238], [283, 252]], '#e8dcc0', 2.4);
  box(g, 258, 252, 50, 34, '#7a4a33', 5); box(g, 263, 257, 40, 24, '#fdf6e7', 4);
  if (lie.has('sign')) { circ(g, 283, 269, 9, '#0e9b8a'); circ(g, 283, 269, 4, '#fdf6e7'); }
  else star(g, 283, 269, 11, '#e0524a');

  // right stall: fabrics (lie: a bolt of cloth vanishes)
  stall(g, 390, 238, 148, '#8a5aa8', false);
  const bolts = ['#ef6f5c', '#f2b234', '#57c7a8', '#6fb7e8', '#ef8fc0'];
  bolts.forEach((c, i) => {
    if (lie.has('cloth') && i === 2) return;
    const x = 406 + i * 26;
    box(g, x, 282, 20, 58, c, 6); box(g, x, 282, 20, 10, 'rgba(255,255,255,.4)', 5);
    stroke(g, [[x + 4, 300], [x + 16, 300]], 'rgba(0,0,0,.18)', 2);
  });

  // the market cat on a crate (lie: its tail curls the other way / scarf appears)
  box(g, 168, 368, 52, 36, '#7a4a33', 3); stroke(g, [[168, 368], [220, 404]], '#5d3852', 3);
  ell(g, 194, 356, 20, 14, '#2b2b3a'); circ(g, 210, 342, 12, '#2b2b3a');
  tri(g, 201, 334, 205, 322, 209, 333, '#2b2b3a'); tri(g, 211, 333, 217, 322, 220, 334, '#2b2b3a');
  circ(g, 206, 342, 2.2, '#ffd970'); circ(g, 214, 342, 2.2, '#ffd970');
  if (lie.has('cat')) { box(g, 198, 350, 24, 7, '#e0524a', 3); box(g, 216, 354, 7, 16, '#c7432f', 3); }
  stroke(g, [[176, 360], [158, 348], [162, 332]], '#2b2b3a', 6);
  // paper umbrella leaning in the gap between stalls (clear of the cat)
  stroke(g, [[366, 404], [380, 332]], '#e8dcc0', 3);
  g.beginPath(); g.arc(380, 334, 30, Math.PI, TAU); g.closePath(); g.fillStyle = '#ef8fc0'; g.fill();
  g.beginPath(); g.arc(380, 334, 30, Math.PI, Math.PI * 1.5); g.lineTo(380, 334); g.closePath(); g.fillStyle = '#e0524a'; g.fill();
}

/* ------------------------------------------------------------------ scene 3 */
function drawObservatory(g, lie) {
  const sky = g.createLinearGradient(0, 0, 0, 300);
  sky.addColorStop(0, '#274069'); sky.addColorStop(0.7, '#4a6b9e'); sky.addColorStop(1, '#c9a8c9');
  g.fillStyle = sky; g.fillRect(0, 0, 560, 420);
  const stars = [[30, 36], [96, 70], [180, 30], [250, 64], [330, 34], [430, 52], [520, 30], [140, 110], [386, 96], [60, 150]];
  stars.forEach(([x, y], i) => star(g, x, y, i % 3 ? 3.6 : 5.4, '#fdf6e7'));
  // ringed planet (lie: its ring disappears)
  circ(g, 462, 82, 26, '#e8b06f'); ell(g, 462, 82, 26, 8, 'rgba(201,95,74,.5)');
  if (!lie.has('planet')) {
    g.beginPath(); g.ellipse(462, 86, 46, 12, -0.22, 0, TAU);
    g.strokeStyle = '#f2d38a'; g.lineWidth = 6; g.stroke();
    g.beginPath(); g.ellipse(462, 86, 46, 12, -0.22, Math.PI * 0.05, Math.PI * 0.95);
    g.strokeStyle = '#ffe9a8'; g.lineWidth = 3; g.stroke();
  }
  circ(g, 452, 72, 6, 'rgba(255,255,255,.35)');
  // comet (lie: tail points the other way)
  circ(g, 128, 74, 9, '#cdeef2');
  const dir = lie.has('comet') ? 1 : -1;
  for (let i = 0; i < 3; i++) {
    stroke(g, [[128, 74], [128 + dir * (58 + i * 12), 74 - 26 + i * 13]], `rgba(160,220,240,${0.75 - i * 0.2})`, 5 - i);
  }
  circ(g, 318, 58, 13, '#f7ead0'); circ(g, 326, 52, 11, '#2e4a78');

  // hills + ground
  g.beginPath(); g.moveTo(0, 292); g.quadraticCurveTo(150, 238, 320, 276);
  g.quadraticCurveTo(460, 304, 560, 282); g.lineTo(560, 420); g.lineTo(0, 420); g.closePath();
  g.fillStyle = '#3d7a5c'; g.fill();
  g.beginPath(); g.moveTo(0, 340); g.quadraticCurveTo(280, 306, 560, 344); g.lineTo(560, 420); g.lineTo(0, 420); g.closePath();
  g.fillStyle = '#2e6b4f'; g.fill();

  // observatory tower with dome (lie: dome slit window goes dark)
  box(g, 216, 238, 128, 118, '#e8dcc8', 6);
  box(g, 216, 238, 128, 14, '#c9b393', 6);
  for (let x = 230; x < 340; x += 26) stroke(g, [[x, 256], [x, 350]], 'rgba(122,90,60,.18)', 3);
  g.beginPath(); g.arc(280, 240, 74, Math.PI, TAU); g.closePath(); g.fillStyle = '#8a5aa8'; g.fill();
  g.beginPath(); g.arc(280, 240, 74, Math.PI, Math.PI * 1.45); g.lineTo(280, 240); g.closePath(); g.fillStyle = '#75509a'; g.fill();
  box(g, 292, 168, 26, 66, lie.has('dome') ? '#4a3350' : '#ffd970', 8);
  circ(g, 280, 164, 7, '#f2b234');
  // telescope poking out of the dome's left shoulder (lie: it turns coral);
  // kept clear of the slit window so the two hotspots never overlap
  g.save(); g.translate(248, 202); g.rotate(-0.58);
  box(g, -8, -64, 17, 72, lie.has('scope') ? '#ef6f5c' : '#0e9b8a', 7);
  box(g, -11, -70, 23, 12, '#f2b234', 5); box(g, -5, 4, 11, 16, '#33566b', 4);
  g.restore();
  windowPane(g, 238, 272, 22, 28, true); windowPane(g, 300, 272, 22, 28, true);
  box(g, 268, 306, 26, 50, '#6b4632', 10); circ(g, 288, 332, 3, '#f2b234');
  star(g, 281, 292, 8, '#f2b234');

  // pines and the owl (lie: owl vanishes from its branch)
  pine(g, 66, 330, 1.25, '#1f5138', '#2e6b4f'); pine(g, 128, 344, 0.95, '#1f5138', '#2e6b4f');
  pine(g, 478, 336, 1.15, '#1f5138', '#2e6b4f'); pine(g, 528, 350, 0.85, '#1f5138', '#2e6b4f');
  stroke(g, [[96, 300], [150, 288]], '#5d3d29', 6);
  if (!lie.has('owl')) {
    ell(g, 128, 272, 15, 19, '#8a5f43'); ell(g, 128, 278, 10, 13, '#e8dcc8');
    circ(g, 122, 264, 6.5, '#fdf6e7'); circ(g, 134, 264, 6.5, '#fdf6e7');
    circ(g, 122, 264, 3, '#173042'); circ(g, 134, 264, 3, '#173042');
    tri(g, 124, 270, 132, 270, 128, 275, '#f2b234');
    tri(g, 115, 256, 119, 246, 123, 255, '#8a5f43'); tri(g, 133, 255, 137, 246, 141, 256, '#8a5f43');
  }

  // winding path with stepping stones
  g.beginPath(); g.moveTo(262, 420); g.quadraticCurveTo(276, 378, 280, 356);
  g.quadraticCurveTo(286, 378, 306, 420); g.closePath(); g.fillStyle = '#d9c49a'; g.fill();
  [[280, 404, 17], [282, 384, 14], [281, 366, 11]].forEach(([x, y, r]) => ell(g, x, y, r, r * 0.42, '#b8a888'));

  // flower beds (lie: the left bed blooms blue instead of pink)
  const bed = (cx, cols) => {
    ell(g, cx, 392, 72, 20, '#245c40');
    const spots = [[-52, -6], [-34, 4], [-16, -9], [2, 5], [20, -7], [38, 4], [54, -5], [-42, 9], [12, -13], [46, 10]];
    spots.forEach(([dx, dy], i) => {
      const c = cols[i % cols.length];
      for (let p = 0; p < 5; p++) {
        const a = (p * TAU) / 5;
        circ(g, cx + dx + Math.cos(a) * 5, 388 + dy + Math.sin(a) * 5, 4.4, c);
      }
      circ(g, cx + dx, 388 + dy, 3.4, '#ffd970');
    });
  };
  bed(104, lie.has('flowers') ? ['#6fb7e8', '#a8c8f0', '#8a5aa8'] : ['#ef8fc0', '#e0524a', '#f2b234']);
  bed(452, ['#f2b234', '#ef8fc0', '#fdf6e7']);

  // picket fence + gate sign (lie: sign gains a star)
  for (let x = 356; x <= 548; x += 24) {
    box(g, x, 316, 9, 40, '#e8dcc8', 2); tri(g, x, 317, x + 9, 317, x + 4.5, 306, '#e8dcc8');
  }
  box(g, 352, 326, 204, 6, '#c9b393'); box(g, 352, 342, 204, 6, '#c9b393');
  box(g, 436, 300, 44, 26, '#7a4a33', 5);
  if (lie.has('sign')) star(g, 458, 313, 10, '#ffd970');
  else { circ(g, 458, 313, 9, '#fdf6e7'); circ(g, 462, 310, 7.5, '#7a4a33'); }
  // fireflies
  [[170, 330], [206, 356], [384, 292], [92, 356], [500, 300]].forEach(([x, y]) => {
    circ(g, x, y, 7, 'rgba(255,233,168,.25)'); circ(g, x, y, 2.6, '#ffe9a8');
  });
}

export const SCENES = [
  {
    id: 'harbor', name: 'Dawn Ferry', sub: 'easy warm-up', par: 150, draw: drawHarbor,
    diffs: [
      { id: 'sun', x: 88, y: 68, r: 44, label: 'The sun shrank behind a cloud' },
      { id: 'gull', x: 238, y: 104, r: 30, label: 'A gull flew away' },
      { id: 'window', x: 104, y: 212, r: 30, label: 'A harbour window went dark' },
      { id: 'lighthouse', x: 500, y: 196, r: 46, label: 'The lighthouse lost a red band' },
      { id: 'flag', x: 230, y: 238, r: 32, label: 'The ferry flag changed colour' },
      { id: 'crate', x: 138, y: 344, r: 36, label: 'The star crate became a barrel' },
      { id: 'buoy', x: 428, y: 336, r: 34, label: 'The buoy turned teal' },
    ],
  },
  {
    id: 'market', name: 'Night Market', sub: 'trickier lanterns', par: 180, draw: drawMarket,
    diffs: [
      { id: 'moon', x: 496, y: 58, r: 38, label: 'The crescent moon flipped' },
      { id: 'star', x: 372, y: 66, r: 26, label: 'A star went out' },
      { id: 'lantern', x: 279, y: 80, r: 32, label: 'One lantern changed colour' },
      { id: 'awning', x: 101, y: 222, r: 48, label: 'The fruit awning stripes inverted' },
      { id: 'sign', x: 283, y: 269, r: 34, label: 'The stall sign symbol changed' },
      { id: 'cloth', x: 468, y: 310, r: 38, label: 'A bolt of cloth vanished' },
      { id: 'cat', x: 204, y: 350, r: 36, label: 'The market cat gained a scarf' },
    ],
  },
  {
    id: 'observatory', name: 'Star Observatory', sub: 'the hard one', par: 210, draw: drawObservatory,
    diffs: [
      { id: 'comet', x: 104, y: 66, r: 52, label: 'The comet tail swung round' },
      { id: 'planet', x: 462, y: 84, r: 50, label: 'The ringed planet lost its ring' },
      { id: 'dome', x: 305, y: 200, r: 40, label: 'The dome window went dark' },
      { id: 'scope', x: 226, y: 168, r: 38, label: 'The telescope turned coral' },
      { id: 'owl', x: 128, y: 270, r: 34, label: 'The owl left its branch' },
      { id: 'flowers', x: 104, y: 388, r: 44, label: 'The flower bed bloomed blue' },
      { id: 'sign', x: 458, y: 313, r: 32, label: 'The gate sign gained a star' },
    ],
  },
];

export function allLieIds(scene) {
  return new Set(scene.diffs.map((d) => d.id));
}
