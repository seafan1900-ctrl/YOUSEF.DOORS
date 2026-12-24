import * as D from './engine/deco.js';
import { T, EV, DUR } from './timeline.js';
const { C, lerp, seg, clamp, ss, eio, eo, ei, back, TAU, gline } = D;
const cv = document.getElementById('c'), g = cv.getContext('2d'), W = cv.width = innerWidth, H = cv.height = innerHeight, CX = W / 2;
// Two layouts from one timeline: wide 1920x1080 and tall 1080x1920. In the tall one nothing to read sits in the top 250 or bottom 400 px (app buttons).
const V = H > W, pick = (wide, tall) => V ? tall : wide, VY = pick(520, 850), TY = pick(972, 1425), MY = pick(540, 850);
g.imageSmoothingQuality = 'high';
const IM = {}, load = async n => { const i = new Image(); i.src = `img/${n}.jpg`; await i.decode(); IM[n] = i; };

// ---------------------------------------------------------------- type
// bright metal for letters: light at every edge of the word (keyline gold fades to shadow), a hot band sweeps with `sheen`
function goldText(x, y, w, size, sheen) {
  const gr = g.createLinearGradient(x - w / 2, y - size * .8, x + w / 2, y + size * .2), s = clamp(sheen, .16, .84);
  for (const [o, c] of [[0, '#d9b15a'], [s - .15, '#e3bd66'], [s, '#fff4d2'], [s + .15, '#e3bd66'], [1, '#d2a94f']]) gr.addColorStop(o, c); return gr;
}
// ziggurat outline: straight walls, `n` setbacks, flat top
function zig(cx, base, w, h, n, sw, sh) {
  const o = [[cx - w / 2, base]]; let x = cx - w / 2, y = base - h + n * sh; o.push([x, y]);
  for (let i = 0; i < n; i++) { x += sw; o.push([x, y]); y -= sh; o.push([x, y]); }
  return o.concat([...o].reverse().map(p => [2 * cx - p[0], p[1]]));
}
let TX = [];      // text boxes on screen, for readcheck
function type(str, x, y, size, { he = false, fill = null, sheen = .4, alpha = 1, id = str, weight = 600 } = {}) {
  g.save(); g.globalAlpha *= alpha; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.direction = /[\u0590-\u06ff]/.test(str) ? 'rtl' : 'ltr';
  g.font = he ? `${size}px Secular` : `${weight} ${size}px Kufi`;
  g.wordSpacing = he ? '0px' : `${size * .16}px`;          // Kufi sets its words very close
  const w = g.measureText(str).width;
  g.fillStyle = 'rgba(0,0,0,.65)'; g.fillText(str, x + size * .02, y + size * .045);
  g.fillStyle = fill || goldText(x, y, w, size, sheen); g.fillText(str, x, y);
  g.restore();
  if (alpha > .05) TX.push({ id, pass: id === 'n', text: str, x0: x - w / 2, y0: y - size * .85, x1: x + w / 2, y1: y + size * .25 });
}
// outline of a bar with two setbacks at every corner
function stepPts(cx, cy, w, h, s = 16) {
  const q = [[w / 2 - 2 * s, h / 2], [w / 2 - 2 * s, h / 2 - s], [w / 2 - s, h / 2 - s], [w / 2 - s, h / 2 - 2 * s], [w / 2, h / 2 - 2 * s]], o = [];
  for (const [sx, sy, rev] of [[1, -1, 0], [1, 1, 1], [-1, 1, 0], [-1, -1, 1]]) for (const p of rev ? [...q].reverse() : q) o.push([cx + sx * p[0], cy + sy * p[1]]);
  return o;
}
// stepped lacquer plate that unfolds from the centre: hairline -> bar -> text
function plate(cx, cy, w, h, p) {
  if (p <= 0) return false;
  const ww = Math.max(70, w * eo(seg(p, 0, .5))), hh = Math.max(3, h * eio(seg(p, .3, 1)));
  const bb = [cx - ww / 2, cy - hh / 2, cx + ww / 2, cy + hh / 2];
  if (hh < 70) {
    if (hh > 8) { g.fillStyle = C.ink; g.fillRect(cx - ww / 2, cy - hh / 2, ww, hh); gline(g, D.rectPts(cx - ww / 2, cy - hh / 2, ww, hh), { w: 2.4, bb }); }
    else gline(g, [[cx - ww / 2, cy], [cx + ww / 2, cy]], { w: 3, glow: .6 });
    return false;
  }
  const pts = stepPts(cx, cy, ww, hh);
  g.save(); g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 40; g.fillStyle = 'rgba(10,8,6,.94)'; g.fill(D.toPath(pts, true)); g.restore();
  gline(g, pts, { w: 3, closed: true, bb }); gline(g, stepPts(cx, cy, ww - 18, hh - 18, 14), { w: 1.2, closed: true, bb });
  return true;
}
// Arabic line over Hebrew line
function title(t, t0, t1, ar, he, { cy = TY, w = 900, h = 176, s = 76 } = {}) {
  if (t < t0 || t > t1) return;
  const p = Math.min(seg(t, t0, t0 + .5), 1 - seg(t, t1 - .3, t1));
  if (!plate(CX, cy, w, h, p)) return;
  const a = ss(seg(p, .72, 1)); if (a <= 0) return;
  g.save(); g.beginPath(); g.rect(CX - w / 2, cy - h / 2 + 6, w, h - 12); g.clip();
  type(ar, CX, cy - 6 + (1 - a) * 24, s, { alpha: a, weight: 700, sheen: lerp(.1, .5, eo(seg(t, t0 + .4, t0 + 1.3))) });
  type(he, CX, cy + 60 + (1 - a) * 24, s * .74, { he: true, alpha: a, fill: C.ivory });
  g.restore();
}

// ---------------------------------------------------------------- doors in perspective
const F = pick(1000, 1200), REST = 500, S0 = F / REST, GAP = 900, HW = 470, UP = 400, DN = 187, BOT = 443;
const DOORS = [   // opening, seam and medallion centre in catalogue-photo pixels
  { n: 'bd-20001-b-02', L: 31, R: 337, T: 31, seam: 154, mx: 155, my: 256, w: 368 },
  { n: 'bd-70002-b-02', L: 30, R: 336, T: 31, seam: 154, mx: 155, my: 256, w: 368 },
  { n: 'bd-70003-b-02', L: 32, R: 393, T: 36, seam: 213, mx: 214, my: 263, w: 426 },
  { n: 'bd-20007-b-01', L: 31, R: 337, T: 31, seam: 154, mx: 154, my: 259, w: 368 },
];
const rectPath = (p, x0, y0, x1, y1) => { p.moveTo(x0, y0); p.lineTo(x1, y0); p.lineTo(x1, y1); p.lineTo(x0, y1); p.closePath(); };
function leaf(d, side, th, r) {                    // side -1 left / +1 right; hinged at the outer edge, swings away from the viewer
  const im = IM[d.n], k = im.width / d.w, xh = (side < 0 ? d.L : d.R) - d.mx, w = side < 0 ? d.seam - d.L : d.R - d.seam, n = th < .001 ? 1 : 90;
  const y0 = d.T - d.my, y1 = BOT - d.my, P = u => { const s = F / (r + u * Math.sin(th)); return [CX + (xh - side * u * Math.cos(th)) * s, s]; };
  for (let j = 0; j < n; j++) {
    const a = w * j / n, b = w * (j + 1) / n, [xa, sa] = P(a), [xb, sb] = P(b), s = (sa + sb) / 2, X = Math.min(xa, xb), ww = Math.abs(xb - xa);
    if (X + ww < -4 || X > W + 4 || ww < .02) continue;
    g.drawImage(im, (side < 0 ? d.L + a : d.R - b) * k, d.T * k, (b - a) * k, (BOT - d.T) * k, X - (n > 1 ? .4 : 0), VY + y0 * s, ww + (n > 1 ? .8 : 0), (y1 - y0) * s);
  }
  if (th > .001) {
    const [xa, sa] = P(0), [xb, sb] = P(w);
    g.fillStyle = `rgba(6,4,2,${.62 * Math.sin(th)})`; g.fill(D.toPath([[xa, VY + y0 * sa], [xb, VY + y0 * sb], [xb, VY + y1 * sb], [xa, VY + y1 * sa]], true));
    gline(g, [[xb, VY + y0 * sb], [xb, VY + y1 * sb]], { w: clamp(2 * sb, 1.5, 6), glow: .4 });
  }
}
// the wall around a door: photo frame + lacquer + stepped gold surround; the opening is left clear
function wall(d, r, out = null) {
  const s = F / r, X = x => CX + x * s, Y = y => VY + y * s, im = IM[d.n], k = im.width / d.w;
  const B = BOT - d.my, fl = -d.mx, fr = d.w - d.mx, ft = -d.my, o = out || [-3000 / s, -3000 / s, 3000 / s, 3000 / s];
  g.save();
  const p = new Path2D(); rectPath(p, X(o[0]), Y(o[1]), X(o[2]), Y(o[3])); rectPath(p, X(d.L - d.mx), Y(d.T - d.my), X(d.R - d.mx), Y(B)); g.clip(p, 'evenodd');
  const gr = g.createRadialGradient(CX, VY, 60 * s, CX, VY, 620 * s); gr.addColorStop(0, '#2a2118'); gr.addColorStop(.5, '#17110c'); gr.addColorStop(1, '#080604');
  g.fillStyle = gr; g.fillRect(X(o[0]), Y(o[1]), (o[2] - o[0]) * s, (o[3] - o[1]) * s);
  D.sunburst(g, CX, VY, { rays: 72, r0: 200 * s, r1: 900 * s, mode: 'wedges', colorA: 'rgba(201,162,75,.10)' });
  const bb = [X(-450), Y(-400), X(450), Y(190)];
  for (let i = 0; i < 4; i++) {
    const e = 9 + i * 11 + (i > 1 ? 8 : 0), st = 13, x0 = fl - e, x1 = fr + e, y0 = ft - e;
    const pts = [[x0, B + 1], [x0, y0 + 60], [x0 + st, y0 + 60], [x0 + st, y0 + 30], [x0 + 2 * st, y0 + 30], [x0 + 2 * st, y0], [x1 - 2 * st, y0], [x1 - 2 * st, y0 + 30], [x1 - st, y0 + 30], [x1 - st, y0 + 60], [x1, y0 + 60], [x1, B + 1]].map(q => [X(q[0]), Y(q[1])]);
    gline(g, pts, { w: clamp((i ? 1 : 2) * s, 1, 9), bb, sheen: .3 + i * .06 });
  }
  for (const sd of [-1, 1]) for (let i = 0; i < 5; i++) { const x = (sd < 0 ? fl : fr) + sd * (74 + i * 9); gline(g, [[X(x), Y(-UP)], [X(x), Y(B)]], { w: clamp((i == 2 ? 1.6 : .7) * s, .8, 6), bb }); }
  g.drawImage(im, 0, 0, im.width, (BOT + 1) * k, X(fl), Y(ft), d.w * s, (BOT + 1) * s);
  g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(X(o[0]), Y(B), (o[2] - o[0]) * s, 3000);           // floor line
  gline(g, [[X(o[0]), Y(B)], [X(o[2]), Y(B)]], { w: clamp(1.5 * s, 1, 6) });
  g.restore();
}
// the corridor between two walls: floor, ceiling and side walls in one-point perspective, with gold ribs
function corridor(r0, r1) {
  const s1 = F / r1, s0 = F / Math.max(r0, 60), q = s => [CX - HW * s, VY - UP * s, CX + HW * s, VY + DN * s], a = q(s0), b = q(s1);
  g.fillStyle = '#120d09'; g.fillRect(0, 0, W, H);
  const poly = (p, c0, c1, gx) => { const gr = g.createLinearGradient(...gx); gr.addColorStop(0, c0); gr.addColorStop(1, c1); g.fillStyle = gr; g.fill(D.toPath(p, true)); };
  poly([[a[0], a[3]], [b[0], b[3]], [b[2], b[3]], [a[2], a[3]]], '#8a6428', '#140e08', [0, b[3], 0, H + 80]);
  poly([[a[0], a[1]], [b[0], b[1]], [b[2], b[1]], [a[2], a[1]]], '#4a3518', '#0a0705', [0, b[1], 0, -60]);
  poly([[a[0], a[1]], [b[0], b[1]], [b[0], b[3]], [a[0], a[3]]], '#5a411d', '#0c0806', [b[0], 0, -60, 0]);
  poly([[a[2], a[1]], [b[2], b[1]], [b[2], b[3]], [a[2], a[3]]], '#5a411d', '#0c0806', [b[2], 0, W + 60, 0]);
  for (let i = 0; i <= 14; i++) { const x = lerp(-HW, HW, i / 14); gline(g, [[CX + x * s1, b[3]], [CX + x * s0, a[3]]], { w: 1.6, alpha: .8 }); if (i % 2 == 0) gline(g, [[CX + x * s1, b[1]], [CX + x * s0, a[1]]], { w: 1.2, alpha: .5 }); }
  for (let i = 1; i < 6; i++) {
    const r = lerp(r1 - GAP, r1, i / 6); if (r < 70) continue;
    const s = F / r, z = q(s); gline(g, [[z[0], z[3]], [z[0], z[1]], [z[2], z[1]], [z[2], z[3]]], { w: clamp(2 * s, 1, 9), glow: .25 }); gline(g, [[z[0], z[3]], [z[2], z[3]]], { w: clamp(1.2 * s, 1, 6), alpha: .7 });
  }
  D.glow(g, CX, VY, 700 * s1, '#ffc86a', .35);
}
const swing = (t, t0) => t <= t0 ? 0 : 1.42 * back((t - t0) / .85, .9);
const camPos = t => T.open.reduce((c, o, i) => c + GAP * eio(seg(t, o + .12, T.arrive[i])), 0);
function drawWall(j, t, c, inside) {              // wall j, its door, and whatever the open door reveals
  const r = REST + j * GAP - c, th = j < 3 ? swing(t, T.open[j]) : 0;
  if (th > 0) {                                     // seen only through the opening, so the room we stand in keeps its floor
    g.save(); if (r >= 14) { const d = DOORS[j], s = F / r; g.beginPath(); g.rect(CX + (d.L - d.mx) * s - 1, VY + (d.T - d.my) * s - 1, (d.R - d.L) * s + 2, (BOT - d.T) * s + 2); g.clip(); }
    corridor(r, r + GAP); drawWall(j + 1, t, c, true); g.restore();
  }
  if (r < 14) return;
  leaf(DOORS[j], -1, th, r); leaf(DOORS[j], 1, th, r); wall(DOORS[j], r, inside ? [-HW, -UP, HW, DN] : null);
}
function enfilade(t) {
  const c = camPos(t); let i = 0; while (i < 3 && REST + i * GAP - c < 14) i++;
  if (i > 0) corridor(REST + (i - 1) * GAP - c, REST + i * GAP - c);
  drawWall(i, t, c, i > 0);
}

// ---------------------------------------------------------------- 1 · the knock
const RINGS = [50, 92, 108, 143, 157, 191, 211];   // the radii carved into door BD-20001
function knockRings(t, ks, s, dim = 1) {
  RINGS.forEach((R, i) => {
    const kt = i == 0 ? ks[0] : i < 3 ? ks[1] : ks[2] + (i - 3) * .09; if (t < kt) return;
    const u = t - kt, r = R * s * back(clamp(u / .28), 2.2), fl = Math.exp(-u * 3);
    gline(g, D.arcPts(CX, VY, r, -Math.PI / 2, TAU - Math.PI / 2, 120), { w: (i == 0 ? 5 : 2.6) + fl * 4, glow: .35 + fl, alpha: dim, bb: [CX - r, VY - r, CX + r, VY + r], sheen: .35 + .3 * fl });
  });
  for (const k of ks) {
    const u = t - k; if (u <= 0 || u >= .8) continue;
    g.save(); g.globalAlpha = (1 - u / .8) ** 2 * .7; g.strokeStyle = C.gold2; g.lineWidth = 3; g.beginPath(); g.arc(CX, VY, 60 * s + eo(u / .8) * 900, 0, TAU); g.stroke(); g.restore();
    D.glow(g, CX, VY, 420, '#ffc86a', .5 * Math.exp(-u * 5));
  }
}
function shot1(t) {
  const r = lerp(250, REST, eio(seg(t, 1.45, 3.5))), d = DOORS[0];
  leaf(d, -1, 0, r); leaf(d, 1, 0, r); wall(d, r);
  const R = lerp(120, 1900, ei(seg(t, 1.5, 3.4))), gr = g.createRadialGradient(CX, VY, R * .35, CX, VY, R);      // light creeps out of the medallion
  gr.addColorStop(0, `rgba(9,7,5,${lerp(.93, 0, seg(t, 1.5, 2.6))})`); gr.addColorStop(1, `rgba(9,7,5,${lerp(.975, 0, seg(t, 2.4, 3.6))})`); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  if (t < T.knocks[0]) D.glow(g, CX, VY, 320 + 40 * Math.sin(t * 9), '#c9a24b', .14);
  knockRings(t, T.knocks, F / r, 1 - .8 * ss(seg(t, 2.9, 3.9)));
}

// ---------------------------------------------------------------- 3 · the wall
let ATL, GRID; const LY = pick(460, 800);
function buildGrid() {
  const R = D.mulberry(11), pool = [...ATL.cells]; for (let i = pool.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [pool[i], pool[j]] = [pool[j], pool[i]]; }
  GRID = []; let k = 0; const G = 26, h = 452, sc = h / ATL.h;
  for (const row of [0, -1, 1, -2, 2, -3, 3, -4, 4, -5, 5]) for (const sd of [-1, 1]) {
    let x = row == 0 ? 184 + G : G / 2;
    while (x < 2700) { const c = pool[k++ % pool.length], w = c[2] * sc; GRID.push({ c, w, h, x: sd > 0 ? x : -x - w, y: row * (h + 42) }); x += w + G; }
  }
}
function shot3(t) {
  const u = eio(seg(t, T.wall, 11.4)), s = S0 * Math.pow(pick(.2, .22), u) * (1 - .05 * seg(t, 11, 12)), d = DOORS[3];
  // the hexagon door: medallion on the axis at first, whole door on the axis at the end
  const ox = lerp(184 - d.mx, 0, u), oy = lerp(226 - d.my, 0, u), X = x => CX + (x + ox) * s, Y = y => lerp(VY, MY, u) + (y + oy) * s;
  g.fillStyle = '#0b0806'; g.fillRect(0, 0, W, H);
  D.sunburst(g, CX, MY, { rays: 72, r1: 1400, mode: 'wedges', colorA: 'rgba(201,162,75,.16)', rot: t * .02 });
  for (const q of GRID) {                           // counted light: the doors switch on outwards from the centre
    const x = X(q.x), y = Y(q.y - q.h / 2), w = q.w * s, h = q.h * s; if (x > W || x + w < 0 || y > H || y + h < 0) continue;
    const on = t - (T.wall + .1 + Math.hypot(q.x + q.w / 2, q.y * 1.3) / 1900), a = ss(on / .16), fl = on > 0 ? Math.exp(-on * 7) : 0;
    if (a > 0) { g.globalAlpha = a; g.drawImage(IM.atlas, q.c[0], q.c[1], q.c[2], ATL.h, x, y, w, h); if (fl > .03) { g.fillStyle = `rgba(255,214,130,${.55 * fl})`; g.fillRect(x, y, w, h); } g.globalAlpha = 1; }
    g.strokeStyle = `rgba(201,162,75,${.35 + .5 * a})`; g.lineWidth = Math.max(1, 1.6 * s); g.strokeRect(x - 5 * s, y - 5 * s, w + 10 * s, h + 10 * s);
  }
  const surr = 1 - seg(t, T.wall, T.wall + .35);
  if (surr > 0) { g.save(); g.globalAlpha = surr; corridor(REST - GAP, REST); wall(d, REST, [-HW, -UP, HW, DN]); g.restore(); }
  g.drawImage(IM[d.n], 0, 0, IM[d.n].width, IM[d.n].height * .982, X(-184), Y(-226), 368 * s, 444 * s); if (surr < 1) gline(g, D.rectPts(X(-190), Y(-232), 380 * s, 456 * s), { w: 3, glow: .5, alpha: 1 - surr });
  g.fillStyle = `rgba(6,4,2,${.42 * seg(t, 9.7, 10.3)})`; g.fillRect(0, 0, W, H);
  if (!plate(CX, MY, 860, 430, seg(t, 9.35, 9.8))) return;
  const a = ss(seg(t, 9.63, 9.78)), land = T.count[1], n = Math.max(1, Math.round(200 * eio(seg(t, T.count[0], land)))), pop = t > land ? 1 + .12 * Math.exp(-(t - land) * 9) : 1;
  g.save(); g.globalAlpha = a; g.translate(CX, MY); g.scale(pop, pop); g.translate(-CX, -MY);
  type((t >= land ? '+' : '') + n, CX, MY + 16, 210, { he: true, sheen: lerp(.15, .6, seg(t, land, land + .6)), id: 'n' }); g.restore();
  type('موديل وتصميم', CX, MY + 92, 68, { alpha: a }); type('דגמים ועיצובים', CX, MY + 164, 52, { he: true, alpha: a, fill: C.ivory });
  if (t > land) for (const sd of [-1, 1]) D.sparkle(g, CX + sd * 330, MY - 110, 50 * Math.exp(-(t - land) * 2) + 10, { rot: t });
}

// ---------------------------------------------------------------- 4 · the lock
function steelLeaf(sd, x) {        // one lacquer-steel leaf; x = its seam edge on screen
  g.save(); g.beginPath(); g.rect(sd < 0 ? x - 1100 : x, -100, 1100, H + 200); g.clip();
  const gr = g.createLinearGradient(x - 900, 0, x + 900, H); gr.addColorStop(0, '#0f0d0b'); gr.addColorStop(.45, '#2c2720'); gr.addColorStop(1, '#0c0a08'); g.fillStyle = gr; g.fillRect(x - 1100, -100, 2200, H + 200);
  D.sunburst(g, x, LY, { rays: 60, r0: 250, r1: 1300, mode: 'wedges', colorA: 'rgba(201,162,75,.09)' });
  for (const [r, w] of [[330, 4], [346, 1.4], [520, 1.4], [536, 3], [552, 1.4], [760, 2], [960, 1.4]]) gline(g, D.arcPts(x, LY, r, 0, TAU, 120), { w, bb: [x - r, LY - r, x + r, LY + r] });
  for (let i = 0; i < H / 120; i++) D.airbrush(g, D.arcPts(x + sd * (CX - 60), 60 + i * 120, 13, 0, TAU, 24), { base: C.gold1, rim: 1 });
  gline(g, [[x + sd * 6, -100], [x + sd * 6, H + 100]], { w: 5 }); gline(g, [[x + sd * 16, -100], [x + sd * 16, H + 100]], { w: 1.4 });
  g.restore();
}
function shot4(t) {   // drawn over whatever is behind; every part belongs to one of the two leaves
  const cl = ei(seg(t, T.shut, T.clang)), op = eio(seg(t, T.unlock, 15.35)), sh = t > T.clang ? 10 * Math.exp(-(t - T.clang) * 14) * Math.cos((t - T.clang) * 70) : 0, gap = (1 - cl + op) * (CX + 40), Y0 = LY;
  g.save(); g.translate(CX, Y0); const z = 1 + .06 * seg(t, T.clang, T.unlock); g.scale(z, z); g.translate(-CX, -Y0);
  const at = sd => CX + sd * (gap - sh);
  for (const sd of [-1, 1]) steelLeaf(sd, at(sd));
  const back4 = eio(seg(t, 14.4, T.unlock)), ys = [Y0, Y0 - 290, Y0 + 290];
  T.bolts.forEach((b, i) => {                       // three pairs of bolts, thrown one per beat
    const p = back(seg(t, b - .09, b + .1), 1.2) * (1 - back4), y = ys[i], yy = 30;
    for (const sd of [-1, 1]) {
      const bx = at(sd), hx = i ? 260 : pick(560, 425), x0 = bx + sd * (i ? lerp(150, 4, p) : lerp(pick(430, 325), 246, p)), x1 = bx + sd * hx, l = Math.min(x0, x1), rr = Math.max(x0, x1);
      D.airbrush(g, D.rectPts(l, y - yy, rr - l, 2 * yy), { base: C.gold1, light: C.goldHi, dark: C.gold0, dir: -Math.PI / 2, rim: 2, bbox: [l, y - yy, l + 60, y + yy] });
      const box = stepPts(bx + sd * hx, y, 190, 110, 12); D.airbrush(g, box, { base: '#3a3024', rim: 2 }); gline(g, box, { w: 2.6, closed: true });
      const u = t - b; if (u > 0 && u < .5) D.sparkle(g, x0, y, 90 * (1 - u / .5), { rot: u * 2 });
    }
  });
  let rot = 0; for (const b of T.bolts) rot += TAU / 6 * back(seg(t, b - .12, b + .16), 1.4); rot -= TAU / 2 * back4;
  for (const sd of [-1, 1]) {                       // the wheel, split along the seam
    const x = at(sd), bb = r => [x - r, Y0 - r, x + r, Y0 + r]; g.save(); g.beginPath(); g.rect(sd < 0 ? x - 400 : x, Y0 - 400, 400, 800); g.clip();
    D.airbrush(g, D.arcPts(x, Y0, 236, 0, TAU, 90), { base: '#4a3a22', light: C.gold2, dark: '#120d08', rim: 3 }); gline(g, D.arcPts(x, Y0, 236, 0, TAU, 90), { w: 6, bb: bb(236) });
    for (let i = 0; i < 6; i++) {
      const a = rot + i * TAU / 6, c = Math.cos(a), s = Math.sin(a), n = 17, P = [[70, -n], [204, -n * .6], [204, n * .6], [70, n]].map(q => [x + c * q[0] - s * q[1], Y0 + s * q[0] + c * q[1]]);
      D.airbrush(g, P, { base: C.gold1, light: C.goldHi, rim: 1.5 }); D.airbrush(g, D.arcPts(x + c * 206, Y0 + s * 206, 21, 0, TAU, 30), { base: C.gold1, light: C.goldHi, rim: 1.5 });
    }
    gline(g, D.arcPts(x, Y0, 170, 0, TAU, 80), { w: 3, bb: bb(170) });
    const hex = Array.from({ length: 6 }, (_, i) => { const a = rot + i * TAU / 6 + TAU / 12; return [x + Math.cos(a) * 88, Y0 + Math.sin(a) * 88]; }); D.airbrush(g, hex, { base: '#1c1712', light: '#6b5a3c', rim: 2 }); gline(g, hex, { w: 4, closed: true, bb: bb(88) });
    g.fillStyle = '#050403'; g.beginPath(); g.arc(x, Y0 - 14, 17, 0, TAU); g.fill(); g.fillRect(x - 7, Y0 - 10, 14, 44); g.restore();
  }
  g.restore();
}

// ---------------------------------------------------------------- 4b · made to measure: single, door and a half, double
const SZ = ['bd-60005-a-02', 'bd-60001-b-01', 'bd-20001-b-03'];
function shotSize(t) {
  D.ground(g, W, H, { top: '#1d150c', bot: '#0b0806', vig: .5 }); D.sunburst(g, CX, pick(850, 1290), { rays: 72, r0: 60, r1: 1500, mode: 'both', a0: Math.PI, a1: TAU, colorA: 'rgba(201,162,75,.10)', w: 1.8, alpha: .7 });
  const top = pick(90, 330), bot = pick(850, 1290), h = bot - top; let i = -1; T.sizes.forEach((s, j) => { if (t >= s - .02) i = j; });
  const wd = j => IM[SZ[j]].width / (IM[SZ[j]].height * .982) * h, w = i < 0 ? 20 + (wd(0) - 20) * eo(seg(t, 14.9, 15.45)) : i == 0 ? wd(0) : lerp(wd(i - 1), wd(i), back(seg(t, T.sizes[i] - .02, T.sizes[i] + .24), 1.6));
  g.fillStyle = '#0a0705'; g.fillRect(CX - w / 2, top, w, h);
  if (i >= 0) {
    const im = IM[SZ[i]], vw = w * eo(seg(t, T.sizes[i] - .02, T.sizes[i] + .22)); g.save(); g.beginPath(); g.rect(CX - vw / 2, top, vw, h); g.clip();
    g.drawImage(im, 0, 0, im.width, im.height * .982, CX - w / 2, top, w, h); g.fillStyle = `rgba(255,220,150,${.6 * Math.exp(-(t - T.sizes[i]) * 8)})`; g.fillRect(CX - w / 2, top, w, h); g.restore();
  }
  gline(g, D.rectPts(CX - w / 2, top, w, h), { w: 5, glow: .5 }); gline(g, D.rectPts(CX - w / 2 - 14, top - 14, w + 28, h + 14), { w: 1.6 });
  const y = top - 46; g.globalAlpha = eo(seg(t, 14.9, 15.4));                                       // dimension lines
  gline(g, [[CX - w / 2, y], [CX + w / 2, y]], { w: 2.4 });
  for (const sd of [-1, 1]) {
    const x = CX + sd * w / 2, X = x + sd * 70; gline(g, [[x, y - 18], [x, y + 18]], { w: 2.4 }); gline(g, [[x - sd * 24, y - 11], [x, y], [x - sd * 24, y + 11]], { w: 2.4 });
    gline(g, [[X, top], [X, bot]], { w: 2.4 }); for (let k = 0; k <= 20; k++) gline(g, [[X, lerp(top, bot, k / 20)], [X + sd * (k % 5 ? 14 : 30), lerp(top, bot, k / 20)]], { w: 1.8 });
  }
  g.globalAlpha = 1; gline(g, [[0, bot], [W, bot]], { w: 3 });
}

// ---------------------------------------------------------------- 5 · home
const PH = { 'bd-20001-b-01': [.595, .475], 'ra-2206': [.655, .455] };   // centre of the door in each photo
function photo(n, u, clip) {
  const im = IM[n], k = Math.max(pick(1330, 1000) / im.width, pick(830, 1130) / im.height) * (1.02 + .07 * u), [fx, fy] = PH[n];
  const x = clamp(CX - im.width * k * fx, CX + pick(660, 490) - im.width * k, CX - pick(660, 490));
  g.save(); g.clip(clip); g.drawImage(im, x, pick(480, 785) - im.height * k * fy, im.width * k, im.height * k); g.restore();
}
function shot5(t) {
  D.ground(g, W, H, { top: '#1d150c', bot: '#0b0806', vig: .4 }); D.sunburst(g, CX, pick(860, 1284), { rays: 72, r0: 300, r1: 1500, mode: 'both', a0: Math.PI, a1: TAU, colorA: 'rgba(201,162,75,.12)', w: 1.8, alpha: .8 });
  const wA = lerp(620, pick(1300, 960), eio(seg(t, T.home - .25, T.home + .45))), base = pick(866, 1290), hA = pick(790, 1010), arch = e => zig(CX, base, wA + 2 * e, hA + e, 3, wA * .05, 40);
  const P = D.toPath(arch(0), true); g.fillStyle = '#0a0705'; g.fill(P); photo('bd-20001-b-01', seg(t, 18, 20.4), P);
  const sp = eio(seg(t, T.split - .15, T.split + .4));                                         // the second photo opens from the centre seam
  if (sp > 0) {
    const c = new Path2D(); rectPath(c, CX - wA / 2 * sp, 0, CX + wA / 2 * sp, base); g.save(); g.clip(c); photo('ra-2206', seg(t, 20, 22), P); g.restore();
    if (sp < 1) { g.save(); g.clip(P); for (const sd of [-1, 1]) gline(g, [[CX + sd * wA / 2 * sp, 0], [CX + sd * wA / 2 * sp, base]], { w: 7, glow: .8 }); g.restore(); }
  }
  gline(g, arch(0), { w: 6, glow: .3 }); for (const e of [18, 34]) gline(g, arch(e), { w: 1.8 });
  gline(g, [[0, base], [W, base]], { w: 3 });
}
function darkLeaves(t) {                            // two lacquer leaves close over the live shot
  const c = ei(seg(t, T.dark, T.clunk)); if (c <= 0) return;
  for (const sd of [-1, 1]) { const x = CX + sd * (1 - c) * (CX + 20); g.fillStyle = '#0c0907'; g.fillRect(sd < 0 ? x - 1000 : x, 0, 1000, H); gline(g, [[x, 0], [x, H]], { w: 6, glow: .4 }); }
}

// ---------------------------------------------------------------- 6-7 · the last door
const ARCH = e => zig(CX, H + 20, pick(1400, 930) + 2 * e, pick(1010, 1720) + e, 4, pick(50, 40), 40);
const NY = pick(470, 860);
function finale(t) {
  const d = DOORS[0], L = T.last;
  if (t < L) {
    leaf(d, -1, 0, REST); leaf(d, 1, 0, REST); wall(d, REST);
    g.fillStyle = `rgba(7,5,3,${.87 - .14 * ss(seg(t, T.turn, L))})`; g.fillRect(0, 0, W, H);
    knockRings(t, [...T.knocks2, T.turn], 2, .95);
    const u = t - T.turn; if (u > 0) {              // light through the seam
      const k = ss(u / .45), X = CX - 2, gr = g.createLinearGradient(X - 26, 0, X + 26, 0); gr.addColorStop(0, 'rgba(255,214,130,0)'); gr.addColorStop(.5, 'rgba(255,236,190,.95)'); gr.addColorStop(1, 'rgba(255,214,130,0)');
      g.save(); g.globalAlpha = k; g.fillStyle = gr; g.fillRect(X - 26, VY - 225 * S0 * k, 52, 412 * S0 * k); g.restore();
    }
    if (t < 22.35) { g.globalAlpha = 1 - ss(seg(t, 22, 22.35)); g.fillStyle = '#0c0907'; g.fillRect(0, 0, W, H); gline(g, [[CX, 0], [CX, H]], { w: 10 }); g.globalAlpha = 1; }
    return;
  }
  // what lies behind: gold daylight, settling into a lacquer stage
  const w = ss(seg(t, L + .7, L + 2)), gr = g.createRadialGradient(CX, NY, 30, CX, NY, 1250);
  gr.addColorStop(0, D.mix('#fff3cf', '#6a4a1c', w)); gr.addColorStop(.35, D.mix('#f0c56a', '#33230f', w)); gr.addColorStop(1, D.mix('#a87428', '#0c0805', w)); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  D.sunburst(g, CX, NY, { rays: 64, r1: 1500, mode: 'both', rot: (t - L) * .035, colorA: `rgba(255,214,130,${lerp(.35, .13, w)})`, w: 2.4, alpha: .9 });
  const p = eio(seg(t, L + .5, L + 1.3));
  if (p > 0) {
    const P = D.toPath(ARCH(0), true); g.save(); g.globalAlpha = p * .86; g.fillStyle = '#0c0906'; g.fill(P); g.restore();
    g.save(); g.clip(P); D.sunburst(g, CX, NY, { rays: 64, r0: 120, r1: 1100, rot: (t - L) * .035, w: 1.6, alpha: .2 * p }); D.glow(g, CX, NY - 140, 620, '#ffc86a', .2 * p); g.restore();
    for (const [e, lw] of [[0, 6], [22, 2], [40, 2], [70, 3.4]]) gline(g, ARCH(e), { w: lw, part: p, glow: e ? 0 : .5 });
  }
  // the name
  const n = T.name, a = ss(seg(t, n + .08, n + .4)), sh = t > 28 ? lerp(.1, .55, eo(seg(t, 28, 29))) : lerp(.08, .55, eo(seg(t, n, n + 1.6)));
  type('أبواب يوسف', CX, pick(330, 610) + (1 - a) * 40, pick(200, 180), { alpha: a, sheen: sh, weight: 700 });
  const b = ss(seg(t, n + .2, n + .5)); type('דלתות יוסף', CX, pick(512, 800) + (1 - b) * 40, pick(146, 150), { he: true, alpha: b, fill: C.ivory });
  const q = eio(seg(t, n + .45, n + .9)); if (q > 0) { const ly = pick(586, 895), lw = pick(520, 380); gline(g, [[CX - lw * q, ly], [CX + lw * q, ly]], { w: 3 }); gline(g, [[CX - lw * .8 * q, ly + 12], [CX + lw * .8 * q, ly + 12]], { w: 1.2 }); D.sparkle(g, CX, ly + 6, 26 * q); }
  const c = ss(seg(t, n + .7, n + 1)); type('058-4012064', CX, pick(750, 1085) + (1 - c) * 30, pick(146, 128), { he: true, alpha: c, sheen: sh });
  const e = ss(seg(t, n + .95, n + 1.25)); type('استشارة مجانية · بيع وتركيب', CX, pick(866, 1235), 68, { alpha: e }); type('ייעוץ חינם · מכירה והרכבה', CX, pick(952, 1335), pick(54, 58), { he: true, alpha: e, fill: C.ivory });
  // the door itself, opening as we walk through it
  const th = 1.45 * eio(seg(t, L - .02, L + 1)), r = lerp(REST, 40, ei(seg(t, L + .15, L + 1.15))); if (t > L + 1.12) return;
  leaf(d, -1, th, r); leaf(d, 1, th, r); wall(d, r);
  const dk = .73 * (1 - seg(t, L, L + .5)), s = F / r;
  if (dk > 0) { g.save(); const p2 = new Path2D(); rectPath(p2, 0, 0, W, H); rectPath(p2, CX + (d.L - d.mx) * s, VY + (d.T - d.my) * s, CX + (d.R - d.mx) * s, VY + (BOT - d.my) * s); g.clip(p2, 'evenodd'); g.fillStyle = `rgba(7,5,3,${dk})`; g.fillRect(0, 0, W, H); g.restore(); }
  D.glow(g, CX, VY, 900, '#ffe0a0', .55 * Math.sin(Math.PI * seg(t, L, L + 1.15)));
}

// ----------------------------------------------------------------
function draw(t) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, W, H); TX = [];
  if (t < T.open[0]) shot1(t);
  else if (t < T.wall) enfilade(t);
  else if (t < T.clang) shot3(t);
  else if (t < T.home - .25) { if (t >= T.unlock) shotSize(t); }
  else if (t < T.clunk) shot5(t);
  else finale(t);
  if (t >= T.shut && t < 15.36) shot4(t);
  if (t >= T.dark && t < T.clunk) darkLeaves(t);
  title(t, 1.6, 4.8, 'كل بيت يبدأ بباب', 'כל בית מתחיל בדלת', { w: 860 });
  title(t, 12.1, 14.85, 'أمان فولاذي', 'ביטחון פלדה', { w: 720 });
  title(t, 14.9, 17.95, 'بمقاسك بالضبط', 'בדיוק במידה שלך', { w: 820 });
  title(t, 18.35, 21.7, 'باب يليق ببيتك', 'דלת שמתאימה לבית שלך', { w: 900 });
  D.vignette(g, W, H, .32);
}
await Promise.all([...DOORS.map(d => d.n), ...SZ, ...Object.keys(PH), 'atlas'].map(load));
ATL = await (await fetch('img/atlas.json')).json(); buildGrid();
await Promise.all([document.fonts.load('600 60px Kufi', 'أب'), document.fonts.load('700 60px Kufi', 'أب'), document.fonts.load('60px Secular', 'אב0')]);
window.DUR = DUR; window.EV = EV; window.render = draw; window.TEXTS = t => { draw(t); return TX; };
draw(0); window.READY = true;
