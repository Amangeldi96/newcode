export function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
export function drawBot(ctx, cx, by, s, dir, mood, t) {
  const w = s * .78, h = s * .62, ink = '#1f1b3d';
  ctx.save(); ctx.translate(cx, by); ctx.lineWidth = Math.max(1.5, s * .05); ctx.strokeStyle = ink;
  ctx.fillStyle = '#ffc93c'; rr(ctx, -w * .38, -s * .2, w * .76, s * .2, s * .06); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#6c4dff'; rr(ctx, -w / 2, -s * .2 - h, w, h, s * .16); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -s * .2 - h); ctx.lineTo(0, -s * .2 - h - s * .14); ctx.stroke();
  ctx.fillStyle = mood === 'sad' ? '#ff5468' : mood === 'happy' ? '#22c993' : mood === 'think' ? '#ffc93c' : '#3db8ff'; ctx.beginPath(); ctx.arc(0, -s * .2 - h - s * .16, s * .07, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#1c1a36'; rr(ctx, -w * .38, -s * .2 - h * .86, w * .76, h * .62, s * .08); ctx.fill();
  const blink = (t % 3.5) > 3.38 ? .15 : 1, ex = dir * w * .06;
  ctx.fillStyle = '#7dfcc6';
  [-1, 1].forEach(sx => { rr(ctx, ex + sx * w * .15 - s * .045, -s * .2 - h * .74, s * .09, Math.max(1, s * .16 * blink), s * .04); ctx.fill(); });
  ctx.strokeStyle = mood === 'sad' ? '#ff8796' : '#7dfcc6'; ctx.lineWidth = Math.max(1.2, s * .035); ctx.beginPath();
  const my = -s * .2 - h * .38;
  if (mood === 'happy') ctx.arc(ex, my - s * .05, s * .09, .2, Math.PI - .2); else if (mood === 'sad') ctx.arc(ex, my + s * .06, s * .08, Math.PI + .3, -.3); else { ctx.moveTo(ex - s * .07, my); ctx.lineTo(ex + s * .07, my); }
  ctx.stroke(); ctx.restore();
}
export function drawGem(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 3 + x) * s * .05); ctx.scale(.75 + .25 * Math.abs(Math.cos(t * 1.6 + x)), 1);
  ctx.fillStyle = '#7fe8ff'; ctx.strokeStyle = '#1f1b3d'; ctx.lineWidth = Math.max(1.2, s * .05);
  ctx.beginPath(); ctx.moveTo(0, -s * .26); ctx.lineTo(s * .2, -s * .06); ctx.lineTo(0, s * .26); ctx.lineTo(-s * .2, -s * .06); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#d8fbff'; ctx.beginPath(); ctx.moveTo(0, -s * .26); ctx.lineTo(-s * .09, -s * .06); ctx.lineTo(s * .09, -s * .06); ctx.closePath(); ctx.fill();
  ctx.restore();
}
export function drawScene(ctx, W, H, L, t, o = {}) {
  const cols = o.cols || L.cols, n = cols.length;
  const ts = Math.min(W / (n + .4), H / 5.4), ox = (W - n * ts) / 2, gy = H - ts * 1.05;
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#7fd0ff'); g.addColorStop(1, '#e3f6ff'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  for (let i = 0; i < 4; i++) { const cx = ((i * 260 + t * 12) % (W + 200)) - 100, cy = H * (.1 + (i % 2) * .1); ctx.beginPath(); ctx.ellipse(cx, cy, ts * 1.3, ts * .42, 0, 0, 7); ctx.ellipse(cx + ts * .8, cy - ts * .28, ts * .8, ts * .42, 0, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#b6e3c9'; ctx.beginPath(); ctx.moveTo(0, gy); for (let x = 0; x <= W; x += 10) ctx.lineTo(x, gy - ts * 1.6 - Math.sin(x * .01) * ts * .7 - Math.sin(x * .027 + 2) * ts * .3); ctx.lineTo(W, gy); ctx.fill();
  const lw = Math.max(1.5, ts * .06), ink = '#1f1b3d'; ctx.lineWidth = lw; ctx.strokeStyle = ink;
  const topY = h => gy - (h - 1) * ts;
  const bridgeOn = o.bridge ?? 0;
  for (let i = 0; i < n; i++) {
    const c = cols[i], x = ox + i * ts;
    if (c.h === 0) {
      ctx.fillStyle = '#2b2552'; ctx.fillRect(x, gy + ts * .3, ts, H);
      if (c.bridge) {
        const by = topY(c.bridge);
        if (bridgeOn > 0) { ctx.globalAlpha = bridgeOn; ctx.fillStyle = '#a4703a'; ctx.fillRect(x, by, ts, ts * .26); ctx.strokeRect(x, by, ts, ts * .26); ctx.strokeStyle = 'rgba(31,27,61,.5)'; ctx.beginPath(); ctx.moveTo(x + ts / 2, by); ctx.lineTo(x + ts / 2, by + ts * .26); ctx.stroke(); ctx.strokeStyle = ink; ctx.globalAlpha = 1; }
        else { ctx.setLineDash([ts * .12, ts * .1]); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.strokeRect(x + 2, by, ts - 4, ts * .26); ctx.setLineDash([]); ctx.strokeStyle = ink; }
      }
      continue;
    }
    const ty = topY(c.h);
    ctx.fillStyle = '#c58b4a'; ctx.fillRect(x, ty, ts, H - ty);
    ctx.fillStyle = 'rgba(0,0,0,.07)'; for (let k = 1; k < c.h + 1; k++) ctx.fillRect(x, ty + k * ts - ts * .05, ts, ts * .05);
    ctx.fillStyle = '#58b840'; ctx.fillRect(x, ty, ts, ts * .2);
    ctx.beginPath(); ctx.moveTo(x, ty); ctx.lineTo(x + ts, ty); ctx.stroke();
    const lh = i > 0 ? (cols[i - 1].h) : c.h, rh = i < n - 1 ? cols[i + 1].h : c.h;
    if (lh < c.h) { ctx.beginPath(); ctx.moveTo(x, ty); ctx.lineTo(x, lh === 0 ? H : topY(lh)); ctx.stroke(); }
    if (rh < c.h) { ctx.beginPath(); ctx.moveTo(x + ts, ty); ctx.lineTo(x + ts, rh === 0 ? H : topY(rh)); ctx.stroke(); }
    if (c.it === 'spike') { ctx.fillStyle = '#c9c6e6'; for (let k = 0; k < 3; k++) { const bx = x + ts * (.08 + k * .29); ctx.beginPath(); ctx.moveTo(bx, ty); ctx.lineTo(bx + ts * .14, ty - ts * .45); ctx.lineTo(bx + ts * .28, ty); ctx.closePath(); ctx.fill(); ctx.stroke(); } }
    if (c.it === 'gem' && !c.taken) drawGem(ctx, x + ts / 2, ty - ts * .45, ts, t);
    if (c.it === 'key' && !o.key) { const ky = ty - ts * .5 + Math.sin(t * 3) * ts * .06; ctx.fillStyle = '#ffc93c'; ctx.beginPath(); ctx.arc(x + ts * .36, ky, ts * .14, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillRect(x + ts * .48, ky - ts * .04, ts * .3, ts * .08); ctx.strokeRect(x + ts * .48, ky - ts * .04, ts * .3, ts * .08); ctx.fillRect(x + ts * .66, ky, ts * .06, ts * .12); }
    if (c.it === 'door') { ctx.globalAlpha = o.key ? .3 : 1; ctx.fillStyle = '#8a5a2b'; rr(ctx, x + ts * .12, ty - ts * 1.7, ts * .76, ts * 1.7, ts * .3); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ffc93c'; ctx.beginPath(); ctx.arc(x + ts * .5, ty - ts * .85, ts * .1, 0, 7); ctx.fill(); ctx.stroke(); ctx.globalAlpha = 1; }
    if (c.it === 'lever') { const a = -.7 + (o.lever ?? 0) * 1.4; ctx.fillStyle = '#59557f'; rr(ctx, x + ts * .3, ty - ts * .14, ts * .4, ts * .14, ts * .04); ctx.fill(); ctx.stroke(); ctx.save(); ctx.translate(x + ts / 2, ty - ts * .12); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -ts * .55); ctx.stroke(); ctx.fillStyle = '#ff5468'; ctx.beginPath(); ctx.arc(0, -ts * .58, ts * .1, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
    if (c.it === 'flag') { ctx.fillStyle = '#eee'; ctx.fillRect(x + ts * .45, ty - ts * 1.9, ts * .08, ts * 1.9); ctx.strokeRect(x + ts * .45, ty - ts * 1.9, ts * .08, ts * 1.9); const fw = ts * .7, fh = ts * .46, wv = Math.sin(t * 5) * ts * .05, fx = L.mirror ? x + ts * .45 - fw : x + ts * .53; const closed = o.gemsLeft; for (let a2 = 0; a2 < 4; a2++) for (let b2 = 0; b2 < 2; b2++) { ctx.fillStyle = (a2 + b2) % 2 ? (closed ? '#9a97c0' : '#1f1b3d') : '#fff'; ctx.fillRect(fx + a2 * fw / 4, ty - ts * 1.9 + b2 * fh / 2 + (a2 % 2 ? wv : 0), fw / 4, fh / 2); } ctx.strokeRect(fx, ty - ts * 1.9, fw, fh); }
    if (o.numbers && o.start != null) { ctx.fillStyle = 'rgba(31,27,61,.5)'; ctx.font = `700 ${Math.max(9, ts * .27)}px "JetBrains Mono", monospace`; ctx.textAlign = 'center'; ctx.fillText(String(Math.abs(i - o.start)), x + ts / 2, ty + ts * .62); }
  }
  return { ts, ox, gy, topY };
}
