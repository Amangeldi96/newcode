/* top-down drawing for the grid robot game */
export function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
const INK = '#1f1b3d';
export const BOTC = ['#6c4dff', '#ff9a3d'];

function block(ctx, x, y, s, top, side, r = .12) {
  ctx.fillStyle = 'rgba(31,27,61,.18)'; rr(ctx, x + s * .1, y + s * .16, s * .86, s * .86, s * r); ctx.fill();
  ctx.fillStyle = side; rr(ctx, x + s * .06, y + s * .1, s * .88, s * .84, s * r); ctx.fill(); ctx.stroke();
  ctx.fillStyle = top; rr(ctx, x + s * .06, y + s * .04, s * .88, s * .74, s * r); ctx.fill(); ctx.stroke();
}
function drawWall(ctx, x, y, s) {
  block(ctx, x, y, s, '#8a86a8', '#5d5980', .08);
  ctx.save(); ctx.strokeStyle = 'rgba(31,27,61,.35)'; ctx.lineWidth = Math.max(1, s * .03);
  for (let r = 1; r < 3; r++) { const yy = y + s * (.04 + .74 * r / 3); ctx.beginPath(); ctx.moveTo(x + s * .08, yy); ctx.lineTo(x + s * .92, yy); ctx.stroke(); }
  [[.5, 0], [.28, 1], [.72, 1], [.5, 2]].forEach(([fx, r]) => { const yy = y + s * (.04 + .74 * r / 3); ctx.beginPath(); ctx.moveTo(x + s * fx, yy); ctx.lineTo(x + s * fx, yy + s * .74 / 3); ctx.stroke(); });
  ctx.restore();
}
function drawCrate(ctx, x, y, s) {
  block(ctx, x + s * .05, y + s * .05, s * .9, '#e0a35c', '#b0743a', .06);
  ctx.save(); ctx.strokeStyle = '#8a5528'; ctx.lineWidth = Math.max(1.5, s * .05);
  const a = x + s * .17, b = y + s * .14, w = s * .66, h = s * .56;
  ctx.strokeRect(a, b, w, h); ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(a + w, b + h); ctx.moveTo(a + w, b); ctx.lineTo(a, b + h); ctx.stroke(); ctx.restore();
}
function drawCabinet(ctx, x, y, s) {
  block(ctx, x + s * .03, y, s * .94, '#7fc8e8', '#4b93b8', .08);
  ctx.save(); ctx.lineWidth = Math.max(1, s * .035);
  for (let i = 0; i < 2; i++) { ctx.fillStyle = '#a8dcf2'; rr(ctx, x + s * .17, y + s * (.12 + i * .32), s * .66, s * .26, s * .05); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x + s * .5, y + s * (.25 + i * .32), s * .04, 0, 7); ctx.fill(); }
  ctx.restore();
}
function drawDisk(ctx, cx, cy, s, t) {
  const g = .5 + .5 * Math.sin(t * 4);
  ctx.save(); ctx.translate(cx, cy + Math.sin(t * 3) * s * .03); ctx.rotate(-.5);
  ctx.fillStyle = `rgba(61,184,255,${.15 + g * .2})`; ctx.beginPath(); ctx.arc(0, 0, s * .42, 0, 7); ctx.fill();
  ctx.lineWidth = Math.max(1.2, s * .04); ctx.strokeStyle = INK;
  ctx.fillStyle = '#c9cbd6'; rr(ctx, -s * .1, -s * .34, s * .2, s * .16, s * .02); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ff5468'; rr(ctx, -s * .15, -s * .2, s * .3, s * .48, s * .07); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff'; rr(ctx, -s * .08, -s * .08, s * .16, s * .2, s * .03); ctx.fill();
  ctx.restore();
}
function drawComputer(ctx, x, y, s, on, t) {
  ctx.save(); ctx.lineWidth = Math.max(1.2, s * .04); ctx.strokeStyle = INK;
  ctx.fillStyle = 'rgba(31,27,61,.18)'; rr(ctx, x + s * .1, y + s * .2, s * .84, s * .76, s * .1); ctx.fill();
  ctx.fillStyle = '#d9d6ee'; rr(ctx, x + s * .1, y + s * .74, s * .8, s * .16, s * .05); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3b3762'; rr(ctx, x + s * .08, y + s * .08, s * .84, s * .6, s * .08); ctx.fill(); ctx.stroke();
  ctx.fillStyle = on ? '#22c993' : '#141228'; rr(ctx, x + s * .15, y + s * .14, s * .7, s * .46, s * .05); ctx.fill();
  if (on) { ctx.strokeStyle = '#fff'; ctx.lineWidth = s * .07; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + s * .36, y + s * .37); ctx.lineTo(x + s * .46, y + s * .47); ctx.lineTo(x + s * .65, y + s * .26); ctx.stroke(); }
  else { ctx.fillStyle = (t % 1) < .5 ? '#7dfcc6' : '#141228'; ctx.fillRect(x + s * .22, y + s * .44, s * .1, s * .05); ctx.fillStyle = '#7dfcc6'; ctx.font = `800 ${s * .14}px monospace`; ctx.fillText('USB?', x + s * .2, y + s * .32); }
  ctx.restore();
}
function drawStairs(ctx, x, y, s, up) {
  ctx.save(); ctx.lineWidth = Math.max(1, s * .03); ctx.strokeStyle = INK;
  for (let i = 0; i < 4; i++) { ctx.fillStyle = ['#ffe08a', '#ffd25e', '#ffc93c', '#f0b21f'][up ? i : 3 - i]; ctx.fillRect(x + s * .1, y + s * (.1 + i * .2), s * .8, s * .2); ctx.strokeRect(x + s * .1, y + s * (.1 + i * .2), s * .8, s * .2); }
  ctx.fillStyle = INK; ctx.font = `900 ${s * .3}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(up ? '↑2' : '↓1', x + s * .5, y + s * .5); ctx.restore();
}
function drawFlag(ctx, x, y, s, col, t) {
  ctx.save(); ctx.lineWidth = Math.max(1.2, s * .04); ctx.strokeStyle = INK;
  ctx.fillStyle = 'rgba(31,27,61,.15)'; ctx.beginPath(); ctx.ellipse(x + s * .5, y + s * .82, s * .26, s * .09, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + s * .36, y + s * .84); ctx.lineTo(x + s * .36, y + s * .12); ctx.stroke();
  const w = Math.sin(t * 5) * s * .04;
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x + s * .38, y + s * .14); ctx.quadraticCurveTo(x + s * .58, y + s * .1 + w, x + s * .78, y + s * .24); ctx.quadraticCurveTo(x + s * .58, y + s * .36 - w, x + s * .38, y + s * .44); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}
export function drawTopBot(ctx, cx, cy, s, ang, col, mood, t, carry, label) {
  ctx.save(); ctx.translate(cx, cy);
  ctx.fillStyle = 'rgba(31,27,61,.22)'; ctx.beginPath(); ctx.ellipse(s * .04, s * .08, s * .36, s * .34, 0, 0, 7); ctx.fill();
  ctx.rotate(ang); ctx.lineWidth = Math.max(1.4, s * .045); ctx.strokeStyle = INK;
  // treads
  ctx.fillStyle = '#2b2850';
  [-1, 1].forEach(sy => { rr(ctx, -s * .34, sy * s * .27 - s * .09, s * .68, s * .18, s * .06); ctx.fill(); ctx.stroke(); });
  ctx.strokeStyle = '#59557f'; ctx.lineWidth = Math.max(1, s * .025);
  const ph = (t * 3) % 1;
  [-1, 1].forEach(sy => { for (let i = 0; i < 5; i++) { const xx = -s * .3 + ((i + ph) % 5) * s * .13; ctx.beginPath(); ctx.moveTo(xx, sy * s * .27 - s * .07); ctx.lineTo(xx, sy * s * .27 + s * .07); ctx.stroke(); } });
  ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.4, s * .045);
  ctx.fillStyle = col; rr(ctx, -s * .28, -s * .24, s * .56, s * .48, s * .14); ctx.fill(); ctx.stroke();
  // face toward +x
  ctx.fillStyle = '#1c1a36'; rr(ctx, s * .04, -s * .17, s * .2, s * .34, s * .06); ctx.fill();
  const blink = (t % 3.3) > 3.18 ? .2 : 1;
  ctx.fillStyle = mood === 'sad' ? '#ff8796' : '#7dfcc6';
  [-1, 1].forEach(sy => { ctx.beginPath(); ctx.ellipse(s * .15, sy * s * .08, s * .04, s * .045 * blink, 0, 0, 7); ctx.fill(); });
  ctx.fillStyle = mood === 'sad' ? '#ff5468' : mood === 'happy' ? '#22c993' : mood === 'think' ? '#ffc93c' : '#3db8ff';
  ctx.beginPath(); ctx.arc(-s * .1, 0, s * .07, 0, 7); ctx.fill(); ctx.stroke();
  if (carry) { ctx.fillStyle = '#ff5468'; rr(ctx, -s * .24, -s * .09, s * .14, s * .18, s * .03); ctx.fill(); ctx.stroke(); }
  ctx.restore();
  if (label) { ctx.save(); ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx - s * .3, cy - s * .3, s * .14, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.font = `900 ${s * .18}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, cx - s * .3, cy - s * .29); ctx.restore(); }
}
/* layout floors to fit */
export function layout(W, H, floors) {
  const n = floors.length, w = floors[0][0].length, h = floors[0].length, pad = Math.min(W, H) * .05, head = n > 1 ? 26 : 8, gap = 22;
  const side = { ts: Math.min((W - pad * 2 - gap * (n - 1)) / (w * n), (H - pad * 2 - head) / h) };
  const stack = { ts: Math.min((W - pad * 2) / w, (H - pad * 2 - (head + gap) * n) / (h * n)) };
  const vert = n > 1 && stack.ts > side.ts * 1.15, ts = Math.floor(vert ? stack.ts : side.ts);
  const bw = w * ts, bh = h * ts, totW = vert ? bw : bw * n + gap * (n - 1), totH = vert ? (bh + head) * n + gap * (n - 1) : bh + head;
  const x0 = (W - totW) / 2, y0 = (H - totH) / 2;
  return { ts, boards: floors.map((_, f) => ({ ox: x0 + (vert ? 0 : f * (bw + gap)), oy: y0 + head + (vert ? f * (bh + head + gap) : 0) })), w, h, n, dpr: 1 };
}
export function drawBoard(ctx, W, H, S, goals, t, o = {}) {
  ctx.clearRect(0, 0, W, H);
  const bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#efeaff'); bg.addColorStop(1, '#e3f6ff'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  const sc = o.dpr || 1, top = o.top == null ? 30 * sc : o.top, geo = layout(W, H - top, S.floors), { ts } = geo;
  geo.boards.forEach(b => { b.oy += top; });
  S.floors.forEach((g, f) => {
    const { ox, oy } = geo.boards[f], bw = geo.w * ts, bh = geo.h * ts;
    if (geo.n > 1) { ctx.fillStyle = o.activeFloor === f ? '#6c4dff' : '#59557f'; ctx.font = `900 ${Math.max(12, 15 * sc)}px system-ui`; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom'; ctx.fillText(`${f + 1}-кабат`, ox, oy - 6); }
    ctx.fillStyle = 'rgba(31,27,61,.2)'; rr(ctx, ox - 4 + 6, oy - 4 + 8, bw + 8, bh + 8, 14); ctx.fill();
    ctx.fillStyle = '#fffaf0'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, 3 * sc); rr(ctx, ox - 4, oy - 4, bw + 8, bh + 8, 14); ctx.fill(); ctx.stroke();
    for (let y = 0; y < geo.h; y++) for (let x = 0; x < geo.w; x++) { ctx.fillStyle = (x + y) % 2 ? '#e9e2ff' : '#fffaf0'; ctx.fillRect(ox + x * ts, oy + y * ts, ts, ts); }
    if (o.trail) for (const p of o.trail) if (p.f === f) { ctx.fillStyle = BOTC[p.bot] + '33'; ctx.beginPath(); ctx.arc(ox + (p.x + .5) * ts, oy + (p.y + .5) * ts, ts * .12, 0, 7); ctx.fill(); }
    ctx.lineWidth = Math.max(1.3, ts * .035); ctx.strokeStyle = INK;
    for (let y = 0; y < geo.h; y++) for (let x = 0; x < geo.w; x++) {
      const c = g[y][x], px = ox + x * ts, py = oy + y * ts;
      ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.3, ts * .035);
      if (c === '#') drawWall(ctx, px, py, ts);
      else if (c === 'B') drawCrate(ctx, px, py, ts);
      else if (c === 'C') drawCabinet(ctx, px, py, ts);
      else if (c === 'D') drawDisk(ctx, px + ts / 2, py + ts / 2, ts, t + x);
      else if (c === 'P' || c === 'p') drawComputer(ctx, px, py, ts, c === 'p', t);
      else if (c === 'S') drawStairs(ctx, px, py, ts, f === 0);
    }
    for (const gl of goals) if (gl.f === f) drawFlag(ctx, ox + gl.x * ts, oy + gl.y * ts, ts, goals.length > 1 ? BOTC[gl.bot] : '#ff5468', t);
  });
  return geo;
}
