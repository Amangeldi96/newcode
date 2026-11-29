/* 3D board for the grid robot game (three.js): checker board, walls, crates, cabinets, USB drives, computers, stairs, flags, humanoid robots */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const SOLID_CH = '#BCPp';
export const BOT_COLORS = ['#6c4dff', '#ff8a2a'];
const MOOD = { idle: '#3db8ff', think: '#ffc93c', happy: '#22c993', sad: '#ff5468' };

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
let SHARED = null;
function shared() {
  if (SHARED) return SHARED;
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .55, metalness: .05, ...o });
  const brick = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#5e5a82'; g.fillRect(0, 0, w, h);
    const rows = 6, bh = h / rows;
    for (let r = 0; r < rows; r++) for (let i = -1; i < 4; i++) {
      const bw = w / 3, x = i * bw + (r % 2 ? bw / 2 : 0), y = r * bh;
      const l = 52 + ((r * 7 + i * 13) % 9); g.fillStyle = `hsl(248, 14%, ${l}%)`; g.fillRect(x + 4, y + 4, bw - 8, bh - 8);
      g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x + 4, y + 4, bw - 8, 5);
    }
  });
  const wood = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#c98a45'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#d99a55' : '#c4843f'; g.fillRect(0, i * h / 6, w, h / 6); }
    g.strokeStyle = 'rgba(90,50,20,.35)'; g.lineWidth = 2; for (let i = 0; i < 30; i++) { const y = (i * 37) % h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w / 3, y + 6, w / 2, y - 6, w, y + 3); g.stroke(); }
    g.strokeStyle = '#7a4a1f'; g.lineWidth = 22; g.strokeRect(11, 11, w - 22, h - 22);
    g.beginPath(); g.moveTo(16, 16); g.lineTo(w - 16, h - 16); g.moveTo(w - 16, 16); g.lineTo(16, h - 16); g.lineWidth = 20; g.stroke();
  });
  const drawers = canvasTex(256, 384, (g, w, h) => {
    g.fillStyle = '#6fb8dc'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 3; i++) { const y = 18 + i * (h - 36) / 3; g.fillStyle = '#9fd6ef'; g.fillRect(18, y + 6, w - 36, (h - 36) / 3 - 12); g.strokeStyle = '#2c6f92'; g.lineWidth = 6; g.strokeRect(18, y + 6, w - 36, (h - 36) / 3 - 12); g.fillStyle = '#1f1b3d'; g.fillRect(w / 2 - 28, y + (h - 36) / 6 - 6, 56, 12); }
  });
  const screenOff = canvasTex(256, 160, (g, w, h) => { g.fillStyle = '#10142a'; g.fillRect(0, 0, w, h); g.fillStyle = '#7dfcc6'; g.font = 'bold 44px monospace'; g.fillText('USB?', 30, 70); g.fillRect(30, 100, 40, 14); });
  const screenOn = canvasTex(256, 160, (g, w, h) => { g.fillStyle = '#18b884'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 18; g.lineCap = 'round'; g.beginPath(); g.moveTo(85, 82); g.lineTo(115, 112); g.lineTo(172, 48); g.stroke(); });
  SHARED = {
    tileA: std('#fff6e3'), tileB: std('#e4dcff'), base: std('#2a2550', { roughness: .8 }), wall: std('#ffffff', { map: brick, roughness: .9 }), wallTop: std('#8b87ad'),
    crate: std('#ffffff', { map: wood, roughness: .8 }), cabSide: std('#4b93b8'), cabTop: std('#8fd0ee'), cabFront: std('#ffffff', { map: drawers }),
    red: std('#ff4d64'), metal: std('#c9cbd6', { metalness: .6, roughness: .3 }), white: std('#ffffff'), dark: std('#1c1a36', { roughness: .4 }),
    monitor: std('#3b3762'), screenOff: new THREE.MeshBasicMaterial({ map: screenOff }), screenOn: new THREE.MeshBasicMaterial({ map: screenOn }),
    step: [std('#ffe08a'), std('#ffd25e'), std('#ffc93c'), std('#f0b21f')], pole: std('#59557f'),
    glow: new THREE.MeshBasicMaterial({ color: '#3db8ff', transparent: true, opacity: .35, depthWrite: false }),
    box1: new THREE.BoxGeometry(1, 1, 1), rbox: new RoundedBoxGeometry(1, 1, 1, 3, .12), rbox2: new RoundedBoxGeometry(1, 1, 1, 5, .32), ring: new THREE.RingGeometry(.28, .42, 32), disc: new THREE.CircleGeometry(.42, 32),
    cyl: new THREE.CylinderGeometry(.5, .5, 1, 16), sph: new THREE.SphereGeometry(.5, 20, 14),
  };
  return SHARED;
}
function mesh(geo, mat, sx, sy, sz, x = 0, y = 0, z = 0, shadow = true) {
  const m = new THREE.Mesh(geo, mat); m.scale.set(sx, sy, sz); m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = true; return m;
}
function label(text, color = '#1f1b3d', bg = '#ffffff', size = 1) {
  const t = canvasTex(256, 96, (g, w, h) => { g.fillStyle = bg; g.strokeStyle = '#1f1b3d'; g.lineWidth = 8; g.beginPath(); g.roundRect(6, 6, w - 12, h - 12, 40); g.fill(); g.stroke(); g.fillStyle = color; g.font = '900 52px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 3); });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false })); s.scale.set(1.1 * size, .41 * size, 1); s.renderOrder = 10; return s;
}

/* ---------- humanoid robot ---------- */
function makeBot(color, num) {
  const S = shared(), main = new THREE.MeshStandardMaterial({ color, roughness: .35, metalness: .25 }), joint = new THREE.MeshStandardMaterial({ color: '#3a3660', roughness: .4, metalness: .5 });
  const eye = new THREE.MeshBasicMaterial({ color: '#7dfcc6' }), bulb = new THREE.MeshBasicMaterial({ color: MOOD.idle });
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const leg = side => { const hip = new THREE.Group(); hip.position.set(side * .1, .44, 0);
    hip.add(mesh(S.rbox, joint, .15, .22, .16, 0, -.11, 0)); const knee = new THREE.Group(); knee.position.y = -.22; hip.add(knee);
    knee.add(mesh(S.rbox, S.white, .15, .18, .16, 0, -.09, 0)); knee.add(mesh(S.rbox, main, .19, .08, .27, 0, -.2, .04)); body.add(hip); return { hip, knee }; };
  const L = leg(-1), R = leg(1);
  body.add(mesh(S.rbox, joint, .32, .1, .2, 0, .46, 0));
  const torso = mesh(S.rbox2, main, .5, .44, .34, 0, .7, 0); body.add(torso);
  body.add(mesh(S.rbox2, S.white, .32, .24, .06, 0, .7, .15));
  const heart = mesh(S.sph, new THREE.MeshBasicMaterial({ color: '#7dfcc6' }), .08, .08, .04, 0, .72, .18, false); body.add(heart);
  const arm = side => { const sh = new THREE.Group(); sh.position.set(side * .32, .85, 0);
    sh.add(mesh(S.sph, main, .16, .16, .16)); sh.add(mesh(S.rbox, S.white, .12, .2, .12, 0, -.12, 0)); const el = new THREE.Group(); el.position.y = -.23; sh.add(el);
    el.add(mesh(S.rbox, main, .12, .18, .12, 0, -.09, 0)); el.add(mesh(S.sph, joint, .14, .14, .14, 0, -.21, 0)); body.add(sh); return { sh, el }; };
  const LA = arm(-1), RA = arm(1);
  const disk = new THREE.Group(); disk.add(mesh(S.rbox, S.red, .08, .2, .05, 0, 0, 0)); disk.add(mesh(S.box1, S.metal, .06, .07, .03, 0, .13, 0)); disk.position.set(0, -.28, .05); disk.visible = false; RA.el.add(disk);
  body.add(mesh(S.cyl, joint, .1, .06, .1, 0, .93, 0));
  const head = new THREE.Group(); head.position.y = 1.14; body.add(head);
  head.add(mesh(S.rbox2, S.white, .5, .4, .44));
  head.add(mesh(S.rbox2, S.dark, .4, .24, .08, 0, -.01, .19));
  const eyes = [-1, 1].map(s => { const e = mesh(S.sph, eye, .085, .1, .04, s * .085, 0, .235, false); head.add(e); return e; });
  [-1, 1].forEach(s => head.add(mesh(S.cyl, main, .16, .06, .16, s * .26, 0, 0).rotateZ(Math.PI / 2)));
  head.add(mesh(S.cyl, joint, .03, .16, .03, 0, .26, 0)); const ant = mesh(S.sph, bulb, .09, .09, .09, 0, .36, 0, false); head.add(ant);
  if (num) { const lb = label(String(num), '#fff', color, .55); lb.position.set(0, 1.78, 0); root.add(lb); }
  root.scale.setScalar(.9);
  return { root, body, L, R, LA, RA, head, eyes, eye, bulb, disk, phase: 0, walk: 0, last: null };
}

export class Board3D {
  constructor(canvas) {
    this.canvas = canvas;
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.scene = new THREE.Scene(); this.scene.background = new THREE.Color('#ece7ff');
    this.cam = new THREE.PerspectiveCamera(30, 1, .1, 200);
    this.scene.add(new THREE.HemisphereLight('#ffffff', '#9c8cff', 1.25));
    const sun = this.sun = new THREE.DirectionalLight('#ffffff', 2.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0005; sun.shadow.normalBias = .02;
    this.scene.add(sun, sun.target);
    this.world = new THREE.Group(); this.scene.add(this.world);
    this.bots = []; this.fx = []; this.s = null; this.size = [0, 0]; this.mode = null;
  }
  floorPos(f, x, y) { const o = this.off[f]; return new THREE.Vector3(o.x + x - this.w / 2 + .5, o.y, o.z + y - this.h / 2 + .5); }
  build(s, goals) {
    const S = shared();
    this.world.clear(); this.s = s; this.goals = goals; this.cells = new Map(); this.flags = [];
    const g0 = s.floors[0]; this.w = g0[0].length; this.h = g0.length; const n = s.floors.length, w = this.w, h = this.h;
    this.lowWalls = g0.flat().filter(c => SOLID_CH.includes(c)).length > this.w * this.h * .3;
    const portrait = this.size[0] < this.size[1] * 1.05; this.mode = portrait;
    this.off = s.floors.map((_, f) => n === 1 ? { x: 0, y: 0, z: 0 } : portrait ? { x: 0, y: f * 1.4, z: f ? -(h / 2 + .9) : h / 2 + .9 } : { x: f ? w / 2 + 1 : -(w / 2 + 1), y: f * 1.1, z: 0 });
    s.floors.forEach((g, f) => {
      const o = this.off[f], grp = new THREE.Group(); grp.position.set(o.x, o.y, o.z); this.world.add(grp);
      grp.add(mesh(S.rbox, S.base, w + .5, .5, h + .5, 0, -.32, 0));
      if (f > 0) [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => grp.add(mesh(S.cyl, S.pole, .22, o.y + .2, .22, a * (w / 2 - .1), -.5 - o.y / 2, b * (h / 2 - .1))));
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) grp.add(mesh(S.box1, (x + y) % 2 ? S.tileB : S.tileA, .98, .12, .98, x - w / 2 + .5, -.06, y - h / 2 + .5, false));
      if (n > 1) { const lb = label(`${f + 1}-кабат`, f ? '#ff8a2a' : '#6c4dff', '#ffffff', 1.1); lb.position.set(-w / 2 + .3, .9, -h / 2 - .1); grp.add(lb); }
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) this.buildCell(f, x, y, g[y][x]);
    });
    goals.forEach(gl => {
      const p = this.floorPos(gl.f, gl.x, gl.y), col = goals.length > 1 ? BOT_COLORS[gl.bot] : '#ff4d64', grp = new THREE.Group(); grp.position.copy(p); this.world.add(grp);
      const ring = new THREE.Mesh(S.ring, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .6, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = .02; grp.add(ring);
      grp.add(mesh(S.cyl, S.pole, .05, 1.1, .05, -.18, .55, 0)); grp.add(mesh(S.sph, S.metal, .09, .09, .09, -.18, 1.12, 0));
      const cloth = new THREE.Mesh(new THREE.PlaneGeometry(.5, .32, 10, 4), new THREE.MeshStandardMaterial({ color: col, side: THREE.DoubleSide, roughness: .6 })); cloth.position.set(.07, .9, 0); cloth.castShadow = true; grp.add(cloth);
      this.flags.push({ cloth, ring, base: cloth.geometry.attributes.position.array.slice() });
    });
    this.bots.forEach(b => this.world.remove(b.root));
    this.bots = s.bots.map((_, k) => { const b = makeBot(BOT_COLORS[k], s.bots.length > 1 ? k + 1 : 0); this.world.add(b.root); return b; });
    this.fit();
  }
  buildCell(f, x, y, ch) {
    const S = shared(), k = f * 10000 + y * 100 + x, old = this.cells.get(k), wh = this.lowWalls ? .5 : .9;
    if (old && old.obj) this.world.remove(old.obj);
    const grp = new THREE.Group(); grp.position.copy(this.floorPos(f, x, y));
    if (ch === '#') { grp.add(mesh(S.box1, S.wall, .98, wh, .98, 0, wh / 2, 0)); grp.add(mesh(S.box1, S.wallTop, 1, .08, 1, 0, wh + .03, 0)); }
    else if (ch === 'B') { const c = mesh(S.box1, S.crate, .8, .8, .8, 0, .4, 0); c.rotation.y = ((x * 7 + y * 3) % 5 - 2) * .06; grp.add(c); }
    else if (ch === 'C') { const sd = S.cabSide; grp.add(mesh(S.box1, [sd, sd, sd, sd, S.cabFront, sd], .8, 1.25, .62, 0, .625, 0)); grp.add(mesh(S.box1, S.cabTop, .84, .05, .66, 0, 1.27, 0)); }
    else if (ch === 'D') {
      const glow = new THREE.Mesh(S.disc, S.glow); glow.rotation.x = -Math.PI / 2; glow.position.y = .02; grp.add(glow);
      const stick = new THREE.Group(); stick.add(mesh(S.rbox, S.red, .16, .38, .08)); stick.add(mesh(S.box1, S.metal, .11, .12, .05, 0, .24, 0)); stick.add(mesh(S.box1, S.white, .08, .1, .085, 0, -.05, 0)); stick.position.y = .45; grp.add(stick); grp.userData.spin = stick; grp.userData.glow = glow;
    }
    else if (ch === 'P' || ch === 'p') {
      grp.add(mesh(S.rbox, S.monitor, .7, .06, .4, 0, .03, 0)); grp.add(mesh(S.box1, S.monitor, .08, .4, .08, 0, .25, -.05));
      grp.add(mesh(S.rbox, S.monitor, .86, .6, .1, 0, .7, 0));
      const sc = new THREE.Mesh(new THREE.PlaneGeometry(.74, .48), ch === 'p' ? S.screenOn : S.screenOff); sc.position.set(0, .7, .056); grp.add(sc);
      grp.add(mesh(S.rbox, S.white, .5, .04, .2, 0, .02, .3));
    }
    else if (ch === 'S') {
      const up = f === 0;
      for (let i = 0; i < 4; i++) grp.add(mesh(S.box1, S.step[i], .9, .1 + (up ? i : 3 - i) * .1, .225, 0, (.1 + (up ? i : 3 - i) * .1) / 2, -.34 + i * .225));
      const lb = label(up ? '↑ 2-кабат' : '↓ 1-кабат', '#1f1b3d', '#ffc93c', .75); lb.position.y = 1.0; grp.add(lb);
    }
    this.world.add(grp); this.cells.set(k, { ch, obj: grp });
  }
  resize(w, h, dpr) {
    if (w === this.size[0] && h === this.size[1]) return false;
    this.size = [w, h]; this.r.setPixelRatio(dpr); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
    if (this.s && (w < h * 1.05) !== this.mode) this.build(this.s, this.goals); else this.fit();
    return true;
  }
  fit() {
    if (!this.off) return;
    const box = new THREE.Box3();
    this.off.forEach(o => { box.expandByPoint(new THREE.Vector3(o.x - this.w / 2 - .3, o.y, o.z - this.h / 2 - .3)); box.expandByPoint(new THREE.Vector3(o.x + this.w / 2 + .3, o.y + .45, o.z + this.h / 2 + .3)); });
    const c = box.getCenter(new THREE.Vector3()), el = 54 * Math.PI / 180, cam = this.cam;
    const dir = new THREE.Vector3(0, Math.sin(el), Math.cos(el));
    // binary search distance so the box corners fit the view
    let lo = 1, hi = 200; const pts = [];
    for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) pts.push(new THREE.Vector3(x, y, z));
    const tall = [box.min.x, box.max.x].map(x => new THREE.Vector3(x, box.max.y + 1.5, box.min.z + .8));
    for (let it = 0; it < 30; it++) {
      const d = (lo + hi) / 2; cam.position.copy(c).addScaledVector(dir, d); cam.lookAt(c); cam.updateMatrixWorld();
      const ok = pts.every(p => { const v = p.clone().project(cam); return Math.abs(v.x) < .97 && Math.abs(v.y) < .9; }) && tall.every(p => p.clone().project(cam).y < .97);
      if (ok) hi = d; else lo = d;
    }
    cam.position.copy(c).addScaledVector(dir, hi); cam.lookAt(c.x, c.y - .15, c.z);
    const sz = Math.max(box.max.x - box.min.x, box.max.z - box.min.z) / 2 + 2, sh = this.sun.shadow.camera;
    sh.left = -sz; sh.right = sz; sh.top = sz; sh.bottom = -sz; sh.near = .5; sh.far = 60; sh.updateProjectionMatrix();
    this.sun.position.set(c.x - 6, c.y + 14, c.z + 8); this.sun.target.position.copy(c);
  }
  burst(f, x, y, color) {
    const p = this.floorPos(f, x, y), mat = new THREE.MeshBasicMaterial({ color, transparent: true });
    for (let i = 0; i < 18; i++) { const m = new THREE.Mesh(shared().sph, mat); m.scale.setScalar(.08); m.position.copy(p).add(new THREE.Vector3(0, .6, 0)); const a = Math.random() * 6.28, sp = .02 + Math.random() * .04; m.userData.v = new THREE.Vector3(Math.cos(a) * sp, .04 + Math.random() * .05, Math.sin(a) * sp); this.world.add(m); this.fx.push(m); }
    this.fxMat = mat; this.fxLife = 1;
  }
  /* views: [{x,y,f,a,bx,by,carry,hop,crouch,reach,cheer,fl:{from,to,q}}] */
  render(s, goals, views, t, mood) {
    if (s !== this.s) this.build(s, goals);
    s.floors.forEach((g, f) => g.forEach((row, y) => row.forEach((ch, x) => { const c = this.cells.get(f * 10000 + y * 100 + x); if (!c || c.ch !== ch) this.buildCell(f, x, y, ch); })));
    for (const c of this.cells.values()) if (c.obj.userData.spin) { c.obj.userData.spin.rotation.y = t * 2; c.obj.userData.spin.position.y = .45 + Math.sin(t * 3) * .06; c.obj.userData.glow.material.opacity = .25 + .15 * Math.sin(t * 4); }
    this.flags.forEach(fl => { const a = fl.cloth.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const bx = fl.base[i * 3]; a.array[i * 3 + 2] = Math.sin(t * 5 + bx * 8) * .05 * (bx + .25) * 2; } a.needsUpdate = true; fl.ring.scale.setScalar(1 + .08 * Math.sin(t * 3)); });
    views.forEach((v, k) => {
      const b = this.bots[k]; if (!b) return;
      let p = this.floorPos(v.f, v.x + (v.bx || 0), v.y + (v.by || 0));
      if (v.fl) { const a = this.floorPos(v.fl.from, v.x, v.y), c = this.floorPos(v.fl.to, v.x, v.y); p = a.lerp(c, v.fl.q); p.y += Math.sin(v.fl.q * Math.PI) * 1.2; }
      if (b.last) { const d = b.last.distanceTo(p); b.phase += d * 7; b.walk += ((d > .001 ? 1 : 0) - b.walk) * .2; }
      b.last = p.clone();
      const ry = Math.PI / 2 - v.a, prevRy = b.root.rotation.y; if (Math.abs(ry - prevRy) > .001) { b.phase += Math.abs(ry - prevRy) * 1.5; b.walk = Math.max(b.walk, .5); }
      b.root.position.copy(p); b.root.rotation.y = ry;
      const sw = Math.sin(b.phase) * .7 * b.walk, cheer = v.cheer ? 1 : 0, cr = v.crouch || 0, re = v.reach || 0;
      b.L.hip.rotation.x = sw - cr * .8; b.R.hip.rotation.x = -sw - cr * .8; b.L.knee.rotation.x = Math.max(0, -sw) * .8 + cr * 1.4; b.R.knee.rotation.x = Math.max(0, sw) * .8 + cr * 1.4;
      b.body.position.y = Math.abs(Math.sin(b.phase)) * .04 * b.walk - cr * .14 + (cheer ? Math.abs(Math.sin(t * 7)) * .18 : 0) + (v.hop || 0) * .2;
      b.body.rotation.x = (v.bx || v.by ? .25 : 0) + cr * .25;
      b.LA.sh.rotation.x = -sw * .9 - re * 1.3 - cheer * 2.8; b.RA.sh.rotation.x = sw * .9 - re * 1.3 - cheer * 2.8 - (v.carry ? .5 : 0) - cr * .9;
      b.LA.sh.rotation.z = -cheer * .3; b.RA.sh.rotation.z = cheer * .3; b.LA.el.rotation.x = -.2 - re * .3; b.RA.el.rotation.x = -.2 - (v.carry ? .6 : 0);
      b.head.rotation.y = Math.sin(t * .9 + k) * .12 * (1 - b.walk); b.head.rotation.x = (k === 0 && mood === 'sad' ? .3 : 0);
      b.disk.visible = !!v.carry;
      const m = k === 0 ? mood : 'idle'; b.bulb.color.set(MOOD[m] || MOOD.idle); b.eye.color.set(m === 'sad' ? '#ff8796' : '#7dfcc6');
      const blink = (t + k) % 3.4 > 3.28 ? .15 : 1; b.eyes.forEach(e => { e.scale.y = .1 * blink; });
    });
    if (this.fx.length) { this.fxLife -= .025; this.fx.forEach(m => { m.position.add(m.userData.v); m.userData.v.y -= .003; }); this.fxMat.opacity = Math.max(0, this.fxLife); if (this.fxLife <= 0) { this.fx.forEach(m => this.world.remove(m)); this.fx = []; } }
    this.r.render(this.scene, this.cam);
  }
  dispose() { this.r.dispose(); }
}
