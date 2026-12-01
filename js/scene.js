/* =========================================================
 *  scene.js — 轻量 3D 粒子场景（纯 Canvas 2D，无第三方库）
 *  圣诞树 ⇄ 生日蛋糕 变形；聚合 / 散开；拖动旋转；点选物件
 * ========================================================= */
(function () {
  const TAU = Math.PI * 2, R = Math.random, GOLD = 2.399963;
  const TREE_PAL = ['#ffffff', '#ffffff', '#fff1d6', '#c9a6e8', '#f4b6d2', '#f5c94a', '#a8d8b9'];
  const TIERS = [
    { y0: -0.90, r: 0.95, h: 0.42, c: ['#f48fb8', '#ee6fa3', '#ffb3d1'], ph: 0.3 },
    { y0: -0.48, r: 0.70, h: 0.36, c: ['#b98ce6', '#a070dc', '#d2b5f2'], ph: 1.7 },
    { y0: -0.12, r: 0.47, h: 0.30, c: ['#f5cf62', '#f2c14a', '#fde7a6'], ph: 2.9 },
  ];
  const CAKE_TOP = TIERS[2].y0 + TIERS[2].h; // 0.18
  const CREAM = ['#ffffff', '#fff6e8', '#ffffff'];
  // 奶油滴落长度（随角度起伏）
  const drip = (T, a) => .018 + Math.pow(Math.max(0, Math.sin(a * 7 + T.ph)), 3) * .13 + Math.pow(Math.max(0, Math.sin(a * 13 + T.ph * 2)), 4) * .06;
  const pick = a => a[(R() * a.length) | 0];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  function unitBall() { let x, y, z; do { x = R() * 2 - 1; y = R() * 2 - 1; z = R() * 2 - 1; } while (x * x + y * y + z * z > 1); return { x, y, z }; }
  const P = (x, y, z) => ({ x, y, z });
  const polar = (r, a, y) => P(r * Math.cos(a), y, r * Math.sin(a));

  class Scene {
    constructor(canvas) {
      this.cv = canvas; this.g = canvas.getContext('2d');
      this.shape = 'tree'; this.scattered = true;
      this.yaw = 0.4; this.vel = 0; this.pitch = 0.17; this.D = 4.6;
      this.items = []; this.parts = []; this.fw = []; this.stars = [];
      this.t = 0; this.last = 0; this.running = false;
      this.glow = {}; this.dot = {}; this.flare = null; this.onPick = null; this.hoverItem = null;
      this.resize();
      addEventListener('resize', () => this.resize());
      this.bindInput();
      document.addEventListener('visibilitychange', () => { if (!document.hidden) this.last = performance.now(); });
    }

    /* ---------- 布局 ---------- */
    resize() {
      this.W = innerWidth; this.H = innerHeight;
      const wasMobile = this.mobile;
      this.mobile = this.W < 760 || this.W / this.H < 0.8;
      // 手机按真实清晰度画（iPhone 为 3 倍），避免被浏览器拉伸变糊；电脑最多 2 倍
      const dpr = Math.min(window.devicePixelRatio || 1, this.mobile ? 3 : 2);
      this.dpr = dpr;
      this.cv.width = Math.round(this.W * dpr); this.cv.height = Math.round(this.H * dpr);
      this.cv.style.width = this.W + 'px'; this.cv.style.height = this.H + 'px';
      this.stars = [];
      const n = this.mobile ? 140 : 320;
      for (let i = 0; i < n; i++) this.stars.push({ x: R() * this.W, y: R() * this.H, r: R() * 1.1 + .25, a: .15 + R() * .5, p: R() * TAU, s: .5 + R() * 2 });
      if (!this.L) this.L = this.layoutFor(this.shape);
      if (this.spr && wasMobile !== undefined && wasMobile !== this.mobile) this.genParticles();
    }
    layoutFor(shape) {
      const W = this.W, H = this.H;
      if (this.mobile) {
        return shape === 'tree'
          ? { cx: W / 2, cy: H * .6, u: Math.min(H * .2, W * .44), yc: 0.05, pitch: .17 }
          : { cx: W / 2, cy: H * .62, u: Math.min(H * .21, W * .33), yc: -0.3, pitch: .34 };
      }
      return shape === 'tree'
        ? { cx: W * .64, cy: H * .46, u: Math.min(H * .34, W * .3), yc: 0.05, pitch: .17 }
        : { cx: W * .66, cy: H * .52, u: Math.min(H * .31, W * .25), yc: -0.28, pitch: .34 };
    }
    scatterRadii() { return this.mobile ? P(1.05, 1.7, 1.0) : P(2.4, 1.25, 1.4); }

    /* ---------- 粒子 ---------- */
    treePt() {
      const q = R();
      if (q < .74) { const t = Math.pow(R(), .75), r = .85 * t * Math.sqrt(R()), a = R() * TAU; return { ...polar(r, a, 1 - 2 * t), c: pick(TREE_PAL), s: .012 + R() * .016 }; }
      if (q < .86) { const t = R(), r = .88 * t + .03, a = t * 5 * TAU; return { ...polar(r, a, 1 - 2 * t + (R() - .5) * .02), c: '#fff1d6', s: .02 + R() * .012, b: 1.3 }; }
      const a = R() * TAU, r = 1.4 * Math.sqrt(R()) * (.35 + .65 * R());
      return { ...polar(r, a, -1.04 + (R() - .5) * .03), c: pick(TREE_PAL), s: .01 + R() * .014 };
    }
    cakePt() {
      const q = R(), a = R() * TAU;
      // 蛋糕盘：椭圆亮边 + 稀疏盘面
      if (q < .05) return { ...polar(1.22 + (R() - .5) * .015, a, -0.93), c: pick(CREAM), s: .016 + R() * .006, b: 1.8 };
      if (q < .11) { const r = 1.18 * Math.sqrt(R()); return { ...polar(r, a, -0.935), c: pick(['#f3e6c8', '#c9a6e8', '#f4b6d2', '#ffffff']), s: .01 + R() * .01, b: .9 }; }
      const T = TIERS[q < .5 ? 0 : q < .8 ? 1 : 2], top = T.y0 + T.h, v = R();
      // 每层上 / 下边缘的亮线
      if (v < .16) return { ...polar(T.r + .004, a, top), c: pick(CREAM), s: .018 + R() * .006, b: 2 };
      if (v < .26) return { ...polar(T.r + .004, a, T.y0 + .006), c: T.c[2], s: .016 + R() * .006, b: 1.9 };
      // 奶油滴落
      if (v < .42) return { ...polar(T.r + .008, a, top - R() * drip(T, a)), c: pick(CREAM), s: .015 + R() * .008, b: 1.7 };
      // 顶面奶油（外圈亮、内圈带层色）
      if (v < .52) { const rr = T.r * Math.sqrt(R()); return { ...polar(rr, a, top + .004), c: rr > T.r * .8 ? '#fff6e8' : T.c[2], s: .012 + R() * .01, b: 1.2 }; }
      // 侧面：层色
      return { ...polar(T.r, a, T.y0 + R() * (T.h - drip(T, a) * .6)), c: pick(T.c), s: .014 + R() * .014, b: 1.35 };
    }
    genParticles() {
      const N = this.mobile ? 2000 : 3800, arr = [];
      for (let i = 0; i < N; i++) {
        const tp = this.treePt(), cp = this.cakePt(), s = unitBall();
        const cur = this.shape === 'tree' ? tp : cp;
        arr.push({ tp, cp, s, x: s.x * 2.4, y: s.y * 1.3, z: s.z * 1.4, c: cur.c, sz: cur.s, b: cur.b || 1, kind: R() < .12 ? 1 : 0, fl: R() < .4, ph: R() * TAU, tw: .8 + R() * 2.2, k: 1.4 + R() * 2.2, bob: R() * TAU });
      }
      this.parts = arr;
      for (const c of [...TREE_PAL, ...CREAM, '#f3e6c8', ...TIERS.flatMap(t => t.c)]) if (!this.glow[c]) { this.glow[c] = ART.glowDot(c); this.dot[c] = ART.crispDot(c); }
      if (!this.flare) this.flare = ART.flare();
    }

    /* ---------- 物件 ---------- */
    mkItem(type, spr, h, o = {}) {
      const s = unitBall();
      return Object.assign({ type, spr, h, ar: spr.width / spr.height, tree: null, cake: null, s, only: null, rot: (R() - .5) * .35, ph: R() * TAU, k: 1.3 + R() * 1.4, vis: 0, hop: 0, x: s.x * 2.4, y: s.y * 1.3, z: s.z * 1.4, pick: false }, o);
    }
    build(spr, photos) {
      this.spr = spr;
      this.genParticles();
      const it = [];
      // 树顶星星 / 蛋糕蜡烛
      it.push(this.mkItem('star', spr.star, .32, { tree: P(0, 1.1, 0), only: 'tree', rot: 0 }));
      it.push(this.mkItem('wish', spr.wish, .6, { cake: P(0, CAKE_TOP + .29, 0), only: 'cake', rot: 0 }));
      [0, 1, 2, 3].forEach(i => it.push(this.mkItem('candle', spr.candles[i % 2], .21, { cake: polar(.34, i * TAU / 4 + .4, CAKE_TOP + .09), only: 'cake', rot: 0 })));
      // 彩球、足球、礼物
      for (let i = 0; i < 22; i++) { const T = TIERS[i % 3]; it.push(this.mkItem('bauble', spr.bauble, .055, { cake: polar(T.r + .02, i * GOLD, T.y0 + T.h * (.3 + .4 * R())), slot: true })); }
      for (let i = 0; i < 8; i++) it.push(this.mkItem('ball', spr.ball, .075, { cake: polar(1.05 + .2 * R(), i * TAU / 8 + .2, -0.89), slot: true }));
      for (let i = 0; i < 8; i++) it.push(this.mkItem('gift', spr.gifts[i % spr.gifts.length], .1, { cake: polar(1.12 + .18 * R(), i * TAU / 8 + .6, -0.86), slot: true, rot: 0 }));
      for (let i = 0; i < 6; i++) { const a = R() * TAU, r = .45 + .45 * R(); it.push(this.mkItem('gift', spr.gifts[i % spr.gifts.length], .11, { tree: polar(r, a, -0.98), cake: polar(1.25, a, -0.86), rot: 0 })); }
      // 星星人：蛋糕上的位置（层边 / 顶层 / 底盘）
      const kidCake = [];
      [0, 1, 2, 3].forEach(i => kidCake.push(polar(.83, i * TAU / 4 + .3, TIERS[0].y0 + TIERS[0].h + .09)));
      [0, 1, 2, 3].forEach(i => kidCake.push(polar(.585, i * TAU / 4 + 1.1, TIERS[1].y0 + TIERS[1].h + .09)));
      [0, 1].forEach(i => kidCake.push(polar(.28, i * Math.PI + Math.PI / 4, CAKE_TOP + .08)));
      [0, 1].forEach(i => kidCake.push(polar(1.15, i * Math.PI + 1.9, -0.83)));
      spr.kids.forEach((k, i) => it.push(this.mkItem('kid', k, .21, { cake: kidCake[i % kidCake.length], slot: true, pick: true, rot: (R() - .5) * .15 })));
      // 球衣
      spr.jerseys.forEach((j, i) => it.push(this.mkItem('jersey', j, .27, { cake: polar(1.32, .5 + i * Math.PI, -0.42), slot: true, pick: true, idx: i, rot: (R() - .5) * .25 })));
      // 散开时的小卡片
      spr.cards.forEach((c, i) => it.push(this.mkItem('card', c, .34, { only: 'scatter', s: (() => { const b = unitBall(); return P(b.x * .8, b.y * .8, .3 + .5 * Math.abs(b.z)); })(), rot: (R() - .5) * .2 })));
      this.items = it;
      this.setPhotos(photos);
    }
    setPhotos(photos) {
      this.items = this.items.filter(o => o.type !== 'photo');
      const n = photos.length;
      photos.forEach((p, i) => {
        const a = i / n * TAU, y = -0.66 + .12 * Math.sin(i * 1.7);
        this.items.push(this.mkItem('photo', p.sprite, .21, { cake: polar(1.36, a, y), slot: true, pick: true, idx: i }));
      });
      // 树上位置：所有 slot 物件按黄金角均匀铺在树面上
      // 按树面面积分布（越往下越宽，放得越多）；大物件不放在最尖的顶部
      const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = (R() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
      const place = (list, t0, t1, a0, out) => {
        const M = list.length;
        list.forEach((o, j) => {
          const t = Math.sqrt(t0 * t0 + (t1 * t1 - t0 * t0) * (j + .5) / M), a = a0 + j * GOLD;
          o.tree = polar(.85 * t + out, a, 1 - 2 * t);
        });
      };
      const big = shuffle(this.items.filter(o => o.slot && ['photo', 'kid', 'jersey'].includes(o.type)));
      const small = shuffle(this.items.filter(o => o.slot && !['photo', 'kid', 'jersey'].includes(o.type)));
      place(big, .3, .93, 0, .05);
      place(small, .12, .96, 1.1, .015);
    }

    /* ---------- 状态 ---------- */
    setShape(s) { this.shape = s; this.parts.forEach(p => p.k = 1.2 + R() * 2.2); }
    setScattered(b) { this.scattered = b; }
    burst(x, y, col, n = 70) {
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU + R() * .1, v = 140 + R() * 160;
        this.fw.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, col, s: 1.4 + R() * 1.6 });
      }
    }
    hopKid(o) { o.hop = 1; }

    /* ---------- 输入 ---------- */
    bindInput() {
      // 单指 / 鼠标：左右拖动旋转，轻点选物件
      // 滚轮：上推（放大）= 散开，下拉（缩小）= 聚拢
      // 双指：张开 = 散开，捏合 = 聚拢（双指时暂停旋转）
      const cv = this.cv, pts = new Map();
      let drag = null, pinch = null, wheelAcc = 0, wheelLock = 0;
      const zoom = dir => { if (this.onZoom) this.onZoom(dir); };
      const dist = () => { const [a, b] = [...pts.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
      cv.addEventListener('pointerdown', e => {
        pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
        try { cv.setPointerCapture(e.pointerId); } catch (_) { }
        if (pts.size === 2) { drag = null; pinch = { d0: dist(), used: false }; this.vel = 0; return; }
        if (pts.size > 2) return;
        drag = { x: e.clientX, y: e.clientY, lx: e.clientX, lt: performance.now(), moved: 0 };
        this.vel = 0;
      });
      cv.addEventListener('pointermove', e => {
        if (pts.has(e.pointerId)) pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pinch && pts.size >= 2) {
          const r = dist() / Math.max(1, pinch.d0);
          if (r > 1.25) { zoom('out'); pinch.d0 = dist(); pinch.used = true; }
          else if (r < 0.8) { zoom('in'); pinch.d0 = dist(); pinch.used = true; }
          return;
        }
        if (!drag) {
          if (e.pointerType === 'mouse') { const it = this.hit(e.clientX, e.clientY); this.hoverItem = it; cv.style.cursor = it ? 'pointer' : 'grab'; }
          return;
        }
        const now = performance.now(), dx = e.clientX - drag.lx, dt = Math.max(8, now - drag.lt) / 1000;
        const k = (this.mobile ? 0.011 : 0.0068);
        this.yaw += dx * k;
        this.vel = clamp(dx * k / dt, -6, 6);
        drag.moved += Math.abs(dx) + Math.abs(e.movementY || 0);
        drag.lx = e.clientX; drag.lt = now;
        cv.style.cursor = 'grabbing';
      });
      const end = e => {
        pts.delete(e.pointerId);
        if (pinch) { if (pts.size < 2) pinch = null; drag = null; return; }
        if (!drag) return;
        const moved = drag.moved + Math.hypot(e.clientX - drag.x, e.clientY - drag.y);
        if (moved < 10) { this.vel = 0; const it = this.hit(e.clientX, e.clientY); if (it && this.onPick) this.onPick(it); }
        if (performance.now() - drag.lt > 120) this.vel = 0;
        drag = null; cv.style.cursor = 'grab';
      };
      cv.addEventListener('pointerup', end);
      cv.addEventListener('pointercancel', e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; drag = null; });
      cv.addEventListener('wheel', e => {
        e.preventDefault();
        const now = performance.now();
        if (now < wheelLock) return;
        wheelAcc += e.deltaMode === 1 ? e.deltaY * 30 : e.deltaY;
        if (Math.abs(wheelAcc) > 60) { zoom(wheelAcc < 0 ? 'out' : 'in'); wheelAcc = 0; wheelLock = now + 700; }
      }, { passive: false });
      // 防止 Safari 的双指缩放整页
      ['gesturestart', 'gesturechange'].forEach(ev => document.addEventListener(ev, e => e.preventDefault()));
    }
    hit(x, y) {
      const list = this.drawn || [];
      for (let i = list.length - 1; i >= 0; i--) {
        const o = list[i];
        if (!o.pick || o.vis < .6) continue;
        if (Math.abs(x - o._sx) < o._w / 2 + 4 && Math.abs(y - o._sy) < o._h / 2 + 4) return o;
      }
      return null;
    }

    /* ---------- 主循环 ---------- */
    start() { if (this.running) return; this.running = true; this.last = performance.now(); requestAnimationFrame(t => this.frame(t)); }
    frame(now) {
      if (!this.running) return;
      requestAnimationFrame(t => this.frame(t));
      if (document.hidden) return;
      const dt = Math.min(.1, (now - this.last) / 1000); this.last = now;
      this.tick(dt);
    }
    tick(dt) {
      this.t += dt;
      const g = this.g, W = this.W, H = this.H, t = this.t;

      // 旋转：惯性 + 自动慢转
      this.yaw += (this.vel + 0.14) * dt;
      this.vel *= Math.exp(-dt * 2.4);
      // 布局插值（树 / 蛋糕）
      const LT = this.layoutFor(this.shape), L = this.L, la = 1 - Math.exp(-dt * 2.5);
      for (const k in LT) L[k] += (LT[k] - L[k]) * la;

      const cy = Math.cos(this.yaw), sy = Math.sin(this.yaw), cp = Math.cos(L.pitch), spch = Math.sin(L.pitch), D = this.D;
      const proj = (x, y, z, out) => {
        const x1 = x * cy + z * sy, z1 = -x * sy + z * cy, yy = y - L.yc;
        const y2 = yy * cp - z1 * spch, z2 = yy * spch + z1 * cp;
        const k = L.u * D / (D - z2);
        out.sx = L.cx + x1 * k; out.sy = L.cy - y2 * k; out.z = z2; out.k = k;
      };

      g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      // 背景星星
      g.fillStyle = '#ffffff';
      for (const s of this.stars) { g.globalAlpha = s.a * (.6 + .4 * Math.sin(t * s.s + s.p)); g.fillRect(s.x, s.y, s.r, s.r); }

      const SR = this.scatterRadii(), sc = this.scattered, shape = this.shape;
      // 粒子更新 + 投影
      const tmp = {};
      const back = [], front = [];
      for (const p of this.parts) {
        let X, Y, Z;
        if (sc) { X = p.s.x * SR.x; Y = p.s.y * SR.y + Math.sin(t * .7 + p.bob) * .03; Z = p.s.z * SR.z; }
        else { const q = shape === 'tree' ? p.tp : p.cp; X = q.x; Y = q.y; Z = q.z; }
        const a = 1 - Math.exp(-dt * p.k);
        p.x += (X - p.x) * a; p.y += (Y - p.y) * a; p.z += (Z - p.z) * a;
        if (!sc) { const q = shape === 'tree' ? p.tp : p.cp; if (Math.abs(X - p.x) + Math.abs(Y - p.y) + Math.abs(Z - p.z) < .5) { p.c = q.c; p.sz = q.s; p.b = q.b || 1; } }
        proj(p.x, p.y, p.z, tmp);
        if (tmp.sx < -20 || tmp.sx > W + 20 || tmp.sy < -20 || tmp.sy > H + 20) continue;
        const rec = { p, sx: tmp.sx, sy: tmp.sy, z: tmp.z, k: tmp.k };
        (tmp.z < 0 ? back : front).push(rec);
      }
      // 物件更新 + 投影
      const items = [];
      for (const o of this.items) {
        let tgt = null;
        if (sc) tgt = P(o.s.x * SR.x, o.s.y * SR.y + Math.sin(t * .6 + o.ph) * .05, o.s.z * SR.z);
        else tgt = o[shape] || (o.only === 'scatter' ? P(0, 0, 0) : null);
        const vis = o.only === null ? (o[shape] || sc ? 1 : 0)
          : o.only === 'scatter' ? (sc ? 1 : 0)
          : (o.only === shape ? 1 : 0);
        if (!tgt) tgt = o.tree || o.cake;
        const a = 1 - Math.exp(-dt * o.k);
        o.x += (tgt.x - o.x) * a; o.y += (tgt.y - o.y) * a; o.z += (tgt.z - o.z) * a;
        o.vis += (vis - o.vis) * (1 - Math.exp(-dt * 4));
        if (o.hop > 0) o.hop = Math.max(0, o.hop - dt * 1.6);
        if (o.vis < .02) continue;
        const hy = o.hop > 0 ? Math.sin((1 - o.hop) * Math.PI * 2) * .12 * o.hop : 0;
        proj(o.x, o.y + Math.abs(hy), o.z, tmp);
        o._sx = tmp.sx; o._sy = tmp.sy; o._z = tmp.z; o._k = tmp.k;
        const sc2 = (.3 + .7 * o.vis) * (this.mobile ? .85 : 1);
        o._h = o.h * tmp.k * sc2; o._w = o._h * o.ar;
        items.push(o);
      }
      items.sort((a, b) => a._z - b._z);
      this.drawn = items;

      // 粒子：大部分是清晰的小亮点，少数是带光晕的闪光星（偶尔闪出十字星芒）
      const dotK = this.mobile ? .68 : .62, fScale = this.mobile ? .8 : 1, dotA0 = this.mobile ? .15 : .22;
      const drawParts = list => {
        g.globalCompositeOperation = 'lighter';
        for (const r of list) {
          const p = r.p, tw = .5 + .5 * Math.sin(t * p.tw + p.ph), d = clamp((r.z + 1.2) / 2.4, 0, 1);
          if (p.kind) {
            const s = p.sz * r.k * 2.4 * (.75 + .4 * d);
            g.globalAlpha = Math.min(1, (.3 + .6 * d) * (.5 + .5 * tw) * p.b);
            g.drawImage(this.glow[p.c], r.sx - s / 2, r.sy - s / 2, s, s);
            if (p.fl && tw > .8) {
              const f = (tw - .8) / .2, fs = (12 + 16 * d) * f * fScale * (r.k / L.u);
              g.globalAlpha = f * (.5 + .5 * d);
              g.drawImage(this.flare, r.sx - fs / 2, r.sy - fs / 2, fs, fs);
            }
          } else {
            const s = Math.max(1.4, p.sz * r.k * dotK * (.65 + .55 * d));
            g.globalAlpha = Math.min(1, (dotA0 + (1 - dotA0) * d) * (.7 + .3 * tw) * p.b);
            g.drawImage(this.dot[p.c], r.sx - s / 2, r.sy - s / 2, s, s);
          }
        }
        g.globalCompositeOperation = 'source-over';
      };
      const itA0 = this.mobile ? .88 : .72;
      const drawItems = list => {
        for (const o of list) {
          g.globalAlpha = o.vis * (itA0 + (1 - itA0) * clamp((o._z + 1.2) / 2.4, 0, 1));
          const sway = sc ? Math.sin(t * .8 + o.ph) * .08 : 0;
          const hl = o === this.hoverItem ? 1.08 : 1;
          g.save(); g.translate(o._sx, o._sy); g.rotate(o.rot + sway);
          g.drawImage(o.spr, -o._w * hl / 2, -o._h * hl / 2, o._w * hl, o._h * hl);
          g.restore();
        }
      };
      if (this.mobile) {
        // 手机：粒子全部画在物件下面，照片 / 星星人不被粒子盖住
        drawParts(back); drawParts(front); drawItems(items);
      } else {
        drawParts(back);
        drawItems(items.filter(o => o._z < 0));
        drawParts(front);
        drawItems(items.filter(o => o._z >= 0));
      }

      // 烟花
      if (this.fw.length) {
        g.globalCompositeOperation = 'lighter';
        for (const f of this.fw) {
          f.vx *= Math.exp(-dt * 1.6); f.vy = f.vy * Math.exp(-dt * 1.6) + 60 * dt;
          f.x += f.vx * dt; f.y += f.vy * dt; f.life -= dt * .7;
          g.globalAlpha = Math.max(0, f.life); g.fillStyle = f.col;
          g.beginPath(); g.arc(f.x, f.y, f.s, 0, TAU); g.fill();
        }
        g.globalCompositeOperation = 'source-over';
        this.fw = this.fw.filter(f => f.life > 0);
      }
      g.globalAlpha = 1;
    }
  }
  window.Scene = Scene;
})();
