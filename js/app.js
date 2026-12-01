/* =========================================================
 *  app.js — 页面流程：信封 → 信件 → 小宇宙；按钮、照片、音乐、彩蛋
 * ========================================================= */
(async function () {
  const C = window.BIRTHDAY;
  const $ = s => document.querySelector(s);
  const fill = s => String(s || '').replace(/\{name\}/g, C.name).replace(/\{from\}/g, C.from);
  const pad = n => String(n).padStart(2, '0');
  const isMobile = () => innerWidth < 760 || innerWidth / innerHeight < 0.8;

  /* ---------- 文案 ---------- */
  const [Y, Mo, D] = C.date.split('-').map(Number);
  const MONTHS = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];
  const T = {
    name: C.name, nameUpper: C.name.toUpperCase(), from: C.from,
    dateEn: `${MONTHS[Mo - 1]} ${pad(D)}, ${Y}`, dateDot: `${Y} · ${pad(Mo)} · ${pad(D)}`, dateShort: `${Y}.${pad(Mo)}.${pad(D)}`,
    subtitleEn: C.subtitleEn, subtitleZh: C.subtitleZh,
    letterTitle: fill(C.letterTitle), letterSign: fill(C.letterSign),
  };
  document.querySelectorAll('[data-t]').forEach(el => { el.textContent = T[el.dataset.t] ?? ''; });
  document.title = `Happy Birthday, ${C.name}`;
  $('#letterBody').innerHTML = '';
  C.letter.forEach(p => { const el = document.createElement('p'); el.textContent = fill(p); $('#letterBody').appendChild(el); });
  $('#seal').innerHTML = ART.sealSVG();
  /* ---------- 操作提示 & 玩法说明 ---------- */
  const HINT = {
    pc: '拖动旋转 · 滚轮上推散开 / 下拉聚拢 · 点照片看回忆',
    mobile: '左右滑动旋转 · 双指张开散开 / 捏合聚拢 · 点照片看回忆',
  };
  const GUIDE = {
    pc: [['🖱', '按住鼠标<b>左右拖动</b> → 旋转'], ['🔍', '滚轮<b>上推</b> → 星星散开<br>滚轮<b>下拉</b> → 聚拢'], ['🖼', '<b>点照片</b> → 看回忆'], ['⚽', '<b>点 9 号球衣</b> → 有惊喜'], ['🎂', '底部按钮 → 圣诞树 ⇄ 蛋糕']],
    mobile: [['👆', '手指<b>左右滑动</b> → 旋转'], ['🤏', '两指<b>张开</b> → 星星散开<br>两指<b>捏合</b> → 聚拢'], ['🖼', '<b>点照片</b> → 看回忆'], ['⚽', '<b>点 9 号球衣</b> → 有惊喜'], ['🎂', '底部按钮 → 圣诞树 ⇄ 蛋糕']],
  };
  const setHint = () => {
    const k = isMobile() ? 'mobile' : 'pc';
    $('#hint').textContent = HINT[k];
    $('#guideList').innerHTML = GUIDE[k].map(([ic, t]) => `<li><span class="ic">${ic}</span><span>${t}</span></li>`).join('');
  };
  setHint(); addEventListener('resize', setHint);
  let guideTimer;
  function showGuide(autoHide) {
    const el = $('#guide'); clearTimeout(guideTimer);
    el.classList.remove('hidden', 'out');
    if (autoHide) guideTimer = setTimeout(hideGuide, 6500);
  }
  function hideGuide() {
    const el = $('#guide'); if (el.classList.contains('hidden')) return;
    clearTimeout(guideTimer); el.classList.add('out');
    setTimeout(() => el.classList.add('hidden'), 450);
  }
  $('#guide').addEventListener('click', hideGuide);
  $('#guide').addEventListener('pointerdown', e => e.stopPropagation());
  $('#guideBtn').addEventListener('click', () => showGuide(false));

  /* ---------- 提示 ---------- */
  let toastTimer;
  function toast(msg, ms = 2600) {
    const el = $('#toast'); el.textContent = msg; el.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), ms);
  }

  /* ---------- 照片存储（IndexedDB，只存在这个浏览器里） ---------- */
  const DB = {
    db: null,
    open() {
      return new Promise(res => {
        try {
          const r = indexedDB.open('bday-universe', 1);
          r.onupgradeneeded = () => r.result.createObjectStore('photos', { keyPath: 'id', autoIncrement: true });
          r.onsuccess = () => { this.db = r.result; res(this.db); };
          r.onerror = () => res(null);
        } catch (e) { res(null); }
      });
    },
    all() {
      return new Promise(res => {
        if (!this.db) return res([]);
        try { const q = this.db.transaction('photos').objectStore('photos').getAll(); q.onsuccess = () => res(q.result || []); q.onerror = () => res([]); }
        catch (e) { res([]); }
      });
    },
    add(rec) {
      return new Promise(res => {
        if (!this.db) return res(false);
        try { const tx = this.db.transaction('photos', 'readwrite'); tx.objectStore('photos').add(rec); tx.oncomplete = () => res(true); tx.onerror = () => res(false); }
        catch (e) { res(false); }
      });
    },
  };
  const loadImg = src => new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });

  let entries = [];   // 全部照片（含加载失败的）
  let shown = [];     // 实际显示在树上的
  function buildShown() {
    const real = entries.filter(e => e.img);
    shown = real.length ? real : C.photos.map((p, i) => ({ ...p, caption: fill(p.caption), img: null, label: `照片 ${i + 1}` }));
    shown.forEach((e, i) => { e.sprite = ART.polaroid(e.img, e.label, (i * 47) % 360); });
  }

  /* ---------- 准备素材 ---------- */
  const cfgFilled = { ...C, messages: C.messages.map(m => ({ text: fill(m.text), sub: fill(m.sub) })) };
  const ready = (async () => {
    const [spr] = await Promise.all([ART.prepare(cfgFilled), DB.open()]);
    const cfgImgs = await Promise.all(C.photos.map(p => loadImg(p.src)));
    entries = C.photos.map((p, i) => ({ ...p, caption: fill(p.caption), img: cfgImgs[i] }));
    const saved = await DB.all();
    for (const r of saved) { const img = await loadImg(r.src); if (img) entries.push({ src: r.src, date: r.date, caption: r.caption, img }); }
    buildShown();
    const scene = new Scene($('#scene'));
    scene.build(spr, shown);
    return scene;
  })();

  /* ---------- 音乐 ---------- */
  const bgm = $('#bgm'); bgm.src = C.music;
  let musicOn = false, musicMissing = false;
  bgm.addEventListener('error', () => { musicMissing = true; });
  function setMusic(on, quiet) {
    if (on) {
      bgm.play().then(() => { musicOn = true; updMusic(); }).catch(() => {
        musicOn = false; updMusic();
        if (!quiet) toast(musicMissing ? '还没有音乐：把 mp3 放进 music/ 文件夹，命名为 bgm.mp3' : '音乐暂时无法播放');
      });
    } else { bgm.pause(); musicOn = false; updMusic(); }
  }
  function updMusic() { const b = $('#musicBtn'); b.textContent = musicOn ? '♪ 音乐：开' : '♪ 音乐：关'; b.classList.toggle('on', musicOn); }
  $('#musicBtn').addEventListener('click', () => setMusic(!musicOn));

  /* ---------- 信封 → 信件 → 小宇宙 ---------- */
  let entered = false;
  $('#seal').addEventListener('click', () => {
    $('#envelope').classList.add('open');
    setMusic(true, true);
    setTimeout(() => $('#letter').classList.remove('hidden'), 1500);
  });
  $('#enterBtn').addEventListener('click', async () => {
    $('#letter').classList.add('hidden');
    if (entered) return;
    entered = true;
    $('#intro').classList.add('leave');
    const scene = await ready;
    $('#main').classList.remove('hidden');
    scene.start();
    setTimeout(() => scene.setScattered(false), 500);
    setTimeout(() => $('#intro').remove(), 1100);
    setTimeout(() => showGuide(true), 1800);
  });
  $('#rereadBtn').addEventListener('click', () => { $('#enterBtn').textContent = '回到小宇宙 ✦'; $('#letter').classList.remove('hidden'); });

  const scene = await ready;

  /* ---------- 底部按钮 ---------- */
  function setScatter(b) {
    scene.setScattered(b);
    $('#gatherBtn').classList.toggle('on', !b); $('#scatterBtn').classList.toggle('on', b);
    $('#state').textContent = b ? 'SCATTER · 散开' : 'GATHER · 聚合';
  }
  $('#gatherBtn').addEventListener('click', () => setScatter(false));
  $('#scatterBtn').addEventListener('click', () => setScatter(true));
  $('#shapeBtn').addEventListener('click', () => {
    const s = scene.shape === 'tree' ? 'cake' : 'tree';
    scene.setShape(s);
    $('#shapeBtn').textContent = s === 'tree' ? '🎄 树 ⇄ 🎂' : '🎂 蛋糕 ⇄ 🎄';
    if (scene.scattered) setScatter(false);
  });

  /* ---------- 添加照片 ---------- */
  $('#addBtn').addEventListener('click', () => $('#fileInput').click());
  $('#fileInput').addEventListener('change', async e => {
    const files = [...e.target.files]; e.target.value = '';
    if (!files.length) return;
    let ok = 0, saved = 0;
    const today = new Date(), d = `${today.getFullYear()}.${pad(today.getMonth() + 1)}.${pad(today.getDate())}`;
    for (const f of files) {
      const src = await shrink(f); if (!src) continue;
      const img = await loadImg(src); if (!img) continue;
      const rec = { src, date: d, caption: '新加的回忆' };
      entries.push({ ...rec, img }); ok++;
      if (await DB.add(rec)) saved++;
    }
    if (!ok) { toast('这些文件没法读成图片'); return; }
    buildShown(); scene.setPhotos(shown);
    toast(saved === ok ? `已加入 ${ok} 张照片（只保存在这个浏览器里）` : `已加入 ${ok} 张照片（这个浏览器不能保存，刷新后会消失）`, 3200);
  });
  function shrink(file) {
    return new Promise(res => {
      const fr = new FileReader();
      fr.onload = async () => {
        const img = await loadImg(fr.result); if (!img) return res(null);
        const s = Math.min(1, 1200 / Math.max(img.width, img.height));
        const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        res(c.toDataURL('image/jpeg', .86));
      };
      fr.onerror = () => res(null);
      fr.readAsDataURL(file);
    });
  }

  /* ---------- 照片放大 ---------- */
  let lbIdx = 0;
  function openLB(i) {
    lbIdx = (i + shown.length) % shown.length;
    const e = shown[lbIdx], ph = $('#lbPhoto');
    ph.innerHTML = '';
    if (e.img) { const im = document.createElement('img'); im.src = e.src; im.alt = e.caption || ''; ph.appendChild(im); }
    else ph.textContent = e.label || '你的照片';
    $('#lbCap').textContent = e.caption || '在这里写一句回忆';
    $('#lbDate').textContent = e.date || '';
    const card = $('#lbCard'); card.style.animation = 'none'; void card.offsetWidth; card.style.animation = '';
    $('#lightbox').classList.remove('hidden');
  }
  const closeLB = () => $('#lightbox').classList.add('hidden');
  $('#lbClose').addEventListener('click', closeLB);
  $('#lbPrev').addEventListener('click', e => { e.stopPropagation(); openLB(lbIdx - 1); });
  $('#lbNext').addEventListener('click', e => { e.stopPropagation(); openLB(lbIdx + 1); });
  $('#lightbox').addEventListener('click', e => { if (e.target.id === 'lightbox') closeLB(); });
  let sx = null;
  $('#lightbox').addEventListener('pointerdown', e => { sx = e.clientX; });
  $('#lightbox').addEventListener('pointerup', e => {
    if (sx === null) return; const dx = e.clientX - sx; sx = null;
    if (Math.abs(dx) > 50) openLB(lbIdx + (dx < 0 ? 1 : -1));
  });
  addEventListener('keydown', e => {
    if ($('#lightbox').classList.contains('hidden')) { if (e.key === 'Escape' && entered) $('#letter').classList.add('hidden'); return; }
    if (e.key === 'Escape') closeLB();
    if (e.key === 'ArrowLeft') openLB(lbIdx - 1);
    if (e.key === 'ArrowRight') openLB(lbIdx + 1);
  });

  /* ---------- 点选：照片 / 球衣 / 星星人 ---------- */
  function goal(msg) {
    const el = $('#goal'); el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
    const cols = ['#8ec5ea', '#f5c94a', '#f4b6d2', '#c9a6e8', '#ffffff'];
    for (let i = 0; i < 8; i++) setTimeout(() => scene.burst(innerWidth * (.2 + Math.random() * .6), innerHeight * (.15 + Math.random() * .45), cols[i % cols.length]), i * 230);
    toast(msg, 3000);
  }
  /* ---------- 预览参数：?skip 跳过信封，?cake 显示蛋糕，?scatter 散开 ---------- */
  const qs = new URLSearchParams(location.search);
  if (qs.has('skip') && !entered) {
    entered = true;
    $('#intro').remove();
    $('#main').classList.remove('hidden');
    if (qs.has('cake')) $('#shapeBtn').click();
    scene.start();
    setScatter(qs.has('scatter'));
    window.__bday = { scene };  // 仅预览参数下暴露，方便调试
  }

  scene.onZoom = dir => { hideGuide(); setScatter(dir === 'out'); };

  scene.onPick = o => {
    if (o.type === 'photo') openLB(o.idx);
    else if (o.type === 'jersey') { const j = C.jerseys[o.idx]; if (j.goal) goal(j.message); else { toast(j.message); scene.burst(o._sx, o._sy, j.color, 40); } }
    else if (o.type === 'kid') { scene.hopKid(o); scene.burst(o._sx, o._sy - o._h * .4, '#f5c94a', 24); }
  };
})();
