/* =========================================================
 *  art.js — 所有装饰的画法（SVG / Canvas 预渲染成小图）
 *  星星人是参考用户提供的照片画的同人风格，仅供私人送礼使用。
 *  球衣只用颜色和号码，没有任何队徽 / 赞助商标志。
 * ========================================================= */
(function () {
  const TAU = Math.PI * 2;
  const INK = '#3a2418';

  const sp = (x, y, R, ri, n = 5) => {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const a = -Math.PI / 2 + i * Math.PI / n, rr = i % 2 ? ri : R;
      p.push((x + rr * Math.cos(a)).toFixed(1) + ',' + (y + rr * Math.sin(a)).toFixed(1));
    }
    return p.join(' ');
  };
  const lighten = (h, t) => {
    const n = parseInt(h.slice(1), 16), f = c => Math.round(c + (255 - c) * t);
    return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
  };
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  function starPath(g, x, y, R, ri, rot = 0, n = 5) {
    g.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const a = rot - Math.PI / 2 + i * Math.PI / n, rr = i % 2 ? ri : R;
      g.lineTo(x + rr * Math.cos(a), y + rr * Math.sin(a));
    }
    g.closePath();
  }
  function checker(g, w, h, s, c1, c2) {
    for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) {
      g.fillStyle = ((x / s + y / s) & 1) ? c2 : c1; g.fillRect(x, y, s, s);
    }
  }
  function loadSVG(svg) {
    return new Promise(res => {
      const i = new Image();
      i.onload = () => res(i); i.onerror = () => res(null);
      i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
  }

  /* ---------------- 火漆印（爪印 + 放大镜 + 小花） ---------------- */
  function sealSVG() {
    const p = [];
    for (let i = 0; i < 72; i++) {
      const a = i / 72 * TAU, rr = 53 + 2.2 * Math.sin(a * 7) + 1.4 * Math.sin(a * 3 + 1);
      p.push((60 + rr * Math.cos(a)).toFixed(1) + ',' + (60 + rr * Math.sin(a)).toFixed(1));
    }
    const flower = (x, y, r) => [0, 1, 2, 3, 4].map(i => `<ellipse cx="${x}" cy="${y - r}" rx="${r * .55}" ry="${r}" transform="rotate(${i * 72} ${x} ${y})"/>`).join('') + `<circle cx="${x}" cy="${y}" r="${r * .35}"/>`;
    const sh = `<ellipse cx="46" cy="70" rx="11.5" ry="9.5"/><ellipse cx="33" cy="57" rx="4.2" ry="5.4" transform="rotate(-25 33 57)"/><ellipse cx="40.5" cy="50" rx="4.2" ry="5.6"/><ellipse cx="51.5" cy="50" rx="4.2" ry="5.6"/><ellipse cx="59" cy="57" rx="4.2" ry="5.4" transform="rotate(25 59 57)"/>
      <circle cx="75" cy="45" r="11" fill="none" stroke-width="4.5"/><line x1="68" y1="54" x2="58" y2="82" stroke-width="6.5" stroke-linecap="round"/>${flower(60, 29, 4.2)}${flower(84, 72, 5)}`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><radialGradient id="wx" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#fde6e1"/><stop offset=".6" stop-color="#efbdb6"/><stop offset="1" stop-color="#cd8e88"/></radialGradient></defs>
      <polygon points="${p.join(' ')}" fill="url(#wx)"/><circle cx="60" cy="60" r="41" fill="#f2c7c1" stroke="#cf958f" stroke-width="2.5"/><circle cx="60" cy="60" r="38.6" fill="none" stroke="#fde9e5" stroke-width="1"/>
      <g transform="translate(1.3,1.4)" fill="#c98a85" stroke="#c98a85">${sh}</g><g fill="#f8dcd7" stroke="#f8dcd7">${sh}</g></svg>`;
  }

  /* ---------------- 毛绒帽星星人（12 款） ---------------- */
  const KIDS = [
    { name: 'dog', hat: '#f3ede0', hatD: '#d8cdb6', eyes: 'dot', mouth: 'smile', body: 'spots' },
    { name: 'orange', hat: '#f2652e', hatD: '#c9431a', eyes: 'wink', mouth: 'w', body: 'smiley' },
    { name: 'grape', hat: '#7a45c4', hatD: '#4f2a8c', eyes: 'star', mouth: 'smile', body: 'camera' },
    { name: 'cloud', hat: '#f7f5f0', hatD: '#d9d4c8', eyes: 'sleep', mouth: 'w', body: 'bowl' },
    { name: 'butter', hat: '#f6d98a', hatD: '#d9b55a', eyes: 'dot', mouth: 'frown', body: 'stars' },
    { name: 'flower', hat: '#f5a531', hatD: '#d07c12', eyes: 'dot', mouth: 'o', body: 'leaf' },
    { name: 'duck', hat: '#f7c531', hatD: '#d99f12', eyes: 'squint', mouth: 'o', body: 'duck' },
    { name: 'bun', hat: '#eadcc0', hatD: '#c9b48e', eyes: 'dot', mouth: 'smile', body: 'bow' },
    { name: 'lion', hat: '#f39a1e', hatD: '#c9700a', eyes: 'dot', mouth: 'smile', body: 'cream' },
    { name: 'egg', hat: '#f6f0dc', hatD: '#d8cfb2', eyes: 'dot', mouth: 'o', body: 'overalls' },
    { name: 'berry', hat: '#e54b4b', hatD: '#b52f35', eyes: 'sleep', mouth: 'none', body: 'green' },
    { name: 'bush', hat: '#86a64a', hatD: '#5d7a2c', eyes: 'sleep', mouth: 'none', body: 'pot' },
  ];
  function kidSVG(v, id) {
    const fuzzRing = (cx, cy, rx, ry, col, n, r) => {
      let s = '';
      for (let i = 0; i < n; i++) { const a = i / n * TAU; s += `<circle cx="${(cx + rx * Math.cos(a)).toFixed(1)}" cy="${(cy + ry * Math.sin(a)).toFixed(1)}" r="${r}" fill="${col}"/>`; }
      return s;
    };
    let hat;
    if (v.name === 'bush') hat = `<path d="M14 40 Q14 14 50 14 Q86 14 86 40 L88 82 Q80 88 74 80 L72 56 Q50 62 28 56 L26 80 Q20 88 12 82Z" fill="url(#hg${id})"/>`;
    else if (v.name === 'bun') hat = `<ellipse cx="50" cy="38" rx="41" ry="22" fill="url(#hg${id})"/>${fuzzRing(50, 38, 41, 22, v.hat, 22, 4)}<circle cx="50" cy="15" r="7" fill="${v.hat}"/>`;
    else if (v.name === 'lion') hat = `<ellipse cx="50" cy="40" rx="30" ry="14" fill="url(#hg${id})"/>${fuzzRing(50, 40, 30, 14, v.hat, 16, 6)}`;
    else hat = `<ellipse cx="50" cy="37" rx="38" ry="27" fill="url(#hg${id})"/>${fuzzRing(50, 37, 38, 27, v.hat, 26, 4.5)}`;
    const acc = {
      dog: `<ellipse cx="13" cy="30" rx="11" ry="15" transform="rotate(-25 13 30)" fill="#1f1a1a"/><ellipse cx="87" cy="28" rx="11" ry="15" transform="rotate(25 87 28)" fill="#e0453a"/><circle cx="41" cy="33" r="2.6" fill="${INK}"/><circle cx="59" cy="33" r="2.6" fill="${INK}"/><ellipse cx="50" cy="41" rx="3.6" ry="2.8" fill="#6b3a24"/>`,
      orange: `<ellipse cx="46" cy="10" rx="9" ry="4" transform="rotate(-30 46 10)" fill="#2f8a3a"/><ellipse cx="58" cy="9" rx="9" ry="4" transform="rotate(25 58 9)" fill="#3fa04a"/>`,
      grape: `<ellipse cx="80" cy="16" rx="10" ry="4.5" transform="rotate(30 80 16)" fill="#3b8a3a"/><ellipse cx="72" cy="12" rx="6" ry="3" transform="rotate(-20 72 12)" fill="#4fa04a"/>`,
      cloud: `<path d="M70 34 L82 26 L84 40Z M84 33 L96 24 L94 40Z" fill="#2fa3d8"/><circle cx="83" cy="33" r="4" fill="#1d86bb"/>`,
      butter: `<rect x="29" y="30" width="8" height="20" rx="4" fill="#f4a3c0"/><rect x="63" y="30" width="8" height="20" rx="4" fill="#f4a3c0"/>`,
      flower: [0, 1, 2, 3, 4].map(i => { const a = i * 72 * Math.PI / 180; return `<circle cx="${(82 + 6 * Math.cos(a)).toFixed(1)}" cy="${(38 + 6 * Math.sin(a)).toFixed(1)}" r="5" fill="#e8343c"/>`; }).join('') + `<circle cx="82" cy="38" r="3" fill="#ff8a8a"/>`,
      duck: `<circle cx="38" cy="30" r="2.6" fill="${INK}"/><circle cx="62" cy="30" r="2.6" fill="${INK}"/><ellipse cx="50" cy="38" rx="11" ry="4.5" fill="#f0892a"/>`,
      bun: `<circle cx="45" cy="38" r="1.8" fill="${INK}"/><circle cx="55" cy="38" r="1.8" fill="${INK}"/><path d="M48 42 L52 42 L50 45Z" fill="#e8a020"/>`,
      lion: `<rect x="76" y="40" width="13" height="11" rx="2" transform="rotate(-15 82 45)" fill="#4aa8e0"/><path d="M80 45 q2 -3 4 0 q-2 3 -4 5 q-2 -2 -4 -5 q2 -3 4 0Z" transform="rotate(-15 82 45)" fill="#fff"/>`,
      egg: `<circle cx="60" cy="30" r="9" fill="#f7c531"/><circle cx="57" cy="29" r="1" fill="${INK}"/><circle cx="63" cy="29" r="1" fill="${INK}"/><path d="M57.5 32 Q60 34 62.5 32" stroke="${INK}" stroke-width="1" fill="none"/>`,
      berry: [[34, 26], [46, 20], [60, 24], [70, 34], [40, 38], [54, 34], [28, 40], [64, 44]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.6" ry="2.2" fill="#2a1414"/>`).join(''),
      bush: '',
    }[v.name];
    const E = {
      dot: `<circle cx="43" cy="74" r="2.1" fill="${INK}"/><circle cx="57" cy="74" r="2.1" fill="${INK}"/>`,
      wink: `<path d="M40 74 Q43 71 46 74" stroke="${INK}" stroke-width="1.5" fill="none" stroke-linecap="round"/><circle cx="57" cy="74" r="2.1" fill="${INK}"/>`,
      star: `<polygon points="${sp(43, 74, 3.6, 1.4, 4)}" fill="${INK}"/><path d="M54 74 Q57 71 60 74" stroke="${INK}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`,
      sleep: `<path d="M40 73 Q43 76 46 73" stroke="${INK}" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M54 73 Q57 76 60 73" stroke="${INK}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`,
      squint: `<path d="M40 72 L45 74.5 L40 77" stroke="${INK}" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M60 72 L55 74.5 L60 77" stroke="${INK}" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    }[v.eyes];
    const Mo = {
      smile: `<path d="M47.5 81.5 Q50 83.5 52.5 81.5" stroke="#8a3a2a" stroke-width="1.3" fill="none" stroke-linecap="round"/>`,
      w: `<path d="M46.5 81.5 Q48.2 83.5 50 81.5 Q51.8 83.5 53.5 81.5" stroke="#8a3a2a" stroke-width="1.2" fill="none" stroke-linecap="round"/>`,
      o: `<ellipse cx="50" cy="82.5" rx="2" ry="2.6" fill="#8a3a2a"/>`,
      frown: `<path d="M47.5 83 Q50 81 52.5 83" stroke="#8a3a2a" stroke-width="1.3" fill="none" stroke-linecap="round"/>`,
      none: '',
    }[v.mouth];
    const stitch = v.name === 'lion' ? `<path d="M31 77 l6 0 M31 80 l6 0 M33 75 l0 7 M36 75 l0 7 M63 77 l6 0 M63 80 l6 0 M65 75 l0 7 M68 75 l0 7" stroke="#8a3a2a" stroke-width=".9"/>` : '';
    const torso = c => `<ellipse cx="50" cy="100" rx="16" ry="12" fill="${c}"/>`;
    const feet = `<ellipse cx="40" cy="112" rx="6.5" ry="4" fill="#e9a43a"/><ellipse cx="60" cy="112" rx="6.5" ry="4" fill="#e9a43a"/>`;
    const heart = (x, y, c) => `<path d="M${x} ${y} q-5 -4 -3.5 -6.5 q2 -2 3.5 .5 q1.5 -2.5 3.5 -.5 q1.5 2.5 -3.5 6.5Z" fill="${c}"/>`;
    const B = {
      spots: feet + torso('#f6f1e6') + `<ellipse cx="44" cy="98" rx="3.5" ry="2.5" fill="#222"/><ellipse cx="56" cy="104" rx="3" ry="2.2" fill="#222"/>`,
      smiley: feet + torso('#fbf7ee') + `<path d="M34 92 L22 82 M66 92 L78 82" stroke="#fbf7ee" stroke-width="7" stroke-linecap="round"/><circle cx="50" cy="101" r="4.5" fill="#f7c531"/><path d="M48 101.5 Q50 103.5 52 101.5" stroke="${INK}" stroke-width=".9" fill="none"/>`,
      camera: feet + torso('#f7c531') + `<rect x="41" y="96" width="18" height="12" rx="2" fill="#3b2a22"/><circle cx="50" cy="102" r="3.6" fill="#6b5a50"/><rect x="44" y="93.5" width="6" height="3" fill="#3b2a22"/>`,
      bowl: `<path d="M28 100 L72 100 L67 116 L33 116Z" fill="#d9323a"/><rect x="26" y="97" width="48" height="5" rx="2.5" fill="#e8484f"/>${heart(50, 112, '#f2c94c')}<ellipse cx="50" cy="95" rx="15" ry="6" fill="#fbf7ee"/>`,
      stars: feet + torso('#fbf7ee') + [[43, 98], [55, 97], [49, 105], [58, 104]].map(([x, y]) => `<polygon points="${sp(x, y, 2.4, 1)}" fill="#f2c94c"/>`).join(''),
      leaf: feet + torso('#f8e6a0') + `<ellipse cx="44" cy="100" rx="2.5" ry="1.6" fill="#4f8a3a"/><ellipse cx="56" cy="99" rx="2.5" ry="1.6" fill="#4f8a3a"/><ellipse cx="50" cy="106" rx="14" ry="4" fill="#fff"/>`,
      duck: feet + torso('#f7d13a') + `<ellipse cx="50" cy="108" rx="13" ry="4" fill="#fff"/>`,
      bow: feet + torso('#ead9b8') + `<path d="M36 90 L50 95 L36 100Z M64 90 L50 95 L64 100Z" fill="#4a9be0"/><circle cx="50" cy="95" r="3" fill="#2f7fc4"/>`,
      cream: feet + torso('#f4ead6') + `<path d="M38 104 L62 104 L58 112 L42 112Z" fill="#cfa877"/>`,
      overalls: feet + torso('#f7c531') + `<rect x="38" y="99" width="24" height="12" rx="4" fill="#3f86d8"/><rect x="41" y="93" width="3" height="8" fill="#3f86d8"/><rect x="56" y="93" width="3" height="8" fill="#3f86d8"/><circle cx="46" cy="104" r="1.6" fill="#fff"/><circle cx="55" cy="106" r="1.4" fill="#fff"/>`,
      green: feet + torso('#8fae6a') + `<path d="M40 91 Q50 96 60 91" stroke="#fff" stroke-width="2" fill="none"/>`,
      pot: `<ellipse cx="50" cy="96" rx="13" ry="7" fill="#7aa35a"/><path d="M31 98 L69 98 L64 118 L36 118Z" fill="#b8573a"/><rect x="29" y="95" width="42" height="6" rx="3" fill="#cc6a48"/>${heart(50, 113, '#e8343c')}`,
    }[v.body];
    const mane = v.name === 'lion' ? `<g filter="url(#fz${id})"><ellipse cx="50" cy="62" rx="40" ry="40" fill="url(#hg${id})"/>${fuzzRing(50, 62, 40, 40, v.hat, 18, 8)}</g>` : '';
    const tip = v.name === 'bun' ? '' : `<polygon points="${sp(50, v.name === 'lion' ? 22 : 10, 7, 3.6)}" fill="#e8c68e" stroke="#c99b55" stroke-width=".8" stroke-linejoin="round"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 122" width="300" height="366"><defs>
      <radialGradient id="hg${id}" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="${lighten(v.hat, .4)}"/><stop offset=".35" stop-color="${v.hat}"/><stop offset="1" stop-color="${v.hatD}"/></radialGradient>
      <radialGradient id="fg${id}" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#ffd9c2"/><stop offset="1" stop-color="#f0a080"/></radialGradient>
      <filter id="fz${id}" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="${3 + id.length * 7}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter></defs>
      ${B}${mane}
      <ellipse cx="50" cy="74" rx="23.5" ry="19" fill="#f2c03a"/>
      <ellipse cx="50" cy="75" rx="20" ry="17" fill="url(#fg${id})"/>
      ${E}
      <ellipse cx="36" cy="80" rx="6.5" ry="4.8" fill="#ec5a4c" opacity=".55"/><ellipse cx="64" cy="80" rx="6.5" ry="4.8" fill="#ec5a4c" opacity=".55"/>
      ${stitch}${Mo}
      <g filter="url(#fz${id})">${hat}</g>
      ${acc}${tip}
    </svg>`;
  }

  /* ---------------- MAKE A WISH 蜡烛 ---------------- */
  function wishCandleSVG() {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 178" width="240" height="534">
      <defs><pattern id="stc" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><rect width="14" height="14" fill="#fff3e6"/><rect width="6" height="14" fill="#d9483b"/></pattern>
      <radialGradient id="glc"><stop offset="0" stop-color="#ffe28a" stop-opacity=".9"/><stop offset="1" stop-color="#ffe28a" stop-opacity="0"/></radialGradient></defs>
      <circle cx="40" cy="27" r="34" fill="url(#glc)"/>
      <rect x="22" y="50" width="36" height="124" rx="7" fill="url(#stc)"/>
      <path d="M22 60 Q22 49 40 49 Q58 49 58 60 L58 72 Q55 79 52 72 L52 66 Q48 77 44 68 Q40 84 35 68 Q30 75 27 66 L22 68Z" fill="#fff6ea"/>
      <polygon points="${sp(40, 28, 22, 10)}" fill="#f7c948" stroke="#d39a22" stroke-width="1.5" stroke-linejoin="round"/>
      <g font-family="Arial,sans-serif" font-weight="700" font-size="6.2" fill="#7a4512" text-anchor="middle"><text x="40" y="25">MAKE</text><text x="40" y="31.5">A</text><text x="40" y="38">WISH</text></g></svg>`;
  }

  /* ---------------- Canvas 小图 ---------------- */
  // 闪光星：亮核 + 收紧的光晕（只给少数粒子用）
  function glowDot(col) {
    const c = mk(48, 48), g = c.getContext('2d'), gr = g.createRadialGradient(24, 24, 0, 24, 24, 24);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(.08, '#ffffff'); gr.addColorStop(.16, col);
    gr.addColorStop(.32, col + '66'); gr.addColorStop(.6, col + '14'); gr.addColorStop(1, col + '00');
    g.fillStyle = gr; g.fillRect(0, 0, 48, 48); return c;
  }
  // 清晰亮点：白色核心、带颜色的边，边缘利落（大部分粒子用这个）
  function crispDot(col) {
    const c = mk(24, 24), g = c.getContext('2d'), gr = g.createRadialGradient(12, 12, 0, 12, 12, 12);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(.3, lighten(col, .55)); gr.addColorStop(.62, col);
    gr.addColorStop(.8, col + '33'); gr.addColorStop(1, col + '00');
    g.fillStyle = gr; g.fillRect(0, 0, 24, 24); return c;
  }
  // 十字星芒
  function flare() {
    const S = 96, h = S / 2, c = mk(S, S), g = c.getContext('2d');
    g.globalCompositeOperation = 'lighter';
    const ray = (horiz, len, wid) => {
      const gr = horiz ? g.createLinearGradient(h - len, 0, h + len, 0) : g.createLinearGradient(0, h - len, 0, h + len);
      gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr;
      if (horiz) g.fillRect(h - len, h - wid / 2, len * 2, wid); else g.fillRect(h - wid / 2, h - len, wid, len * 2);
    };
    ray(true, h, 2); ray(false, h, 2); ray(true, h * .55, 4); ray(false, h * .55, 4);
    const gr = g.createRadialGradient(h, h, 0, h, h, h * .35);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.3, 'rgba(255,246,220,.6)'); gr.addColorStop(1, 'rgba(255,240,210,0)');
    g.fillStyle = gr; g.fillRect(0, 0, S, S);
    return c;
  }
  function bauble() {
    const c = mk(64, 64), g = c.getContext('2d'), gr = g.createRadialGradient(22, 22, 3, 32, 32, 30);
    gr.addColorStop(0, '#fff1c4'); gr.addColorStop(.4, '#e2b55a'); gr.addColorStop(1, '#7a5418');
    g.fillStyle = gr; g.beginPath(); g.arc(32, 32, 29, 0, TAU); g.fill(); return c;
  }
  function football() {
    const c = mk(64, 64), g = c.getContext('2d'), x = 32, y = 32, s = 29;
    g.save(); g.beginPath(); g.arc(x, y, s, 0, TAU); g.fillStyle = '#f7f7f7'; g.fill(); g.clip();
    const pent = (px, py, ps) => { g.beginPath(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; g.lineTo(px + ps * Math.cos(a), py + ps * Math.sin(a)); } g.closePath(); g.fillStyle = '#222'; g.fill(); };
    pent(x, y, s * .38);
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5 + Math.PI / 5; pent(x + s * Math.cos(a) * 1.05, y + s * Math.sin(a) * 1.05, s * .38); }
    const gr = g.createRadialGradient(x - s * .4, y - s * .4, 0, x, y, s * 1.1);
    gr.addColorStop(0, '#ffffff55'); gr.addColorStop(1, '#00000066'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    g.restore(); return c;
  }
  function gift(col) {
    const c = mk(64, 72), g = c.getContext('2d');
    g.fillStyle = col; g.fillRect(8, 20, 48, 48);
    g.fillStyle = '#00000022'; g.fillRect(8, 56, 48, 12);
    g.fillStyle = '#f5c94a'; g.fillRect(28, 20, 8, 48); g.fillRect(8, 38, 48, 8);
    g.beginPath(); g.ellipse(23, 15, 10, 6, -.4, 0, TAU); g.ellipse(41, 15, 10, 6, .4, 0, TAU); g.fill();
    return c;
  }
  function jersey(j) {
    const c = mk(480, 375), g = c.getContext('2d');
    g.translate(240, 183); g.scale(3, 3);
    g.shadowColor = '#000a'; g.shadowBlur = 8;
    g.beginPath(); g.moveTo(-28, -50); g.quadraticCurveTo(0, -40, 28, -50); g.lineTo(58, -36); g.lineTo(70, -6); g.lineTo(48, 2); g.lineTo(42, -14); g.lineTo(40, 52); g.quadraticCurveTo(0, 58, -40, 52); g.lineTo(-42, -14); g.lineTo(-48, 2); g.lineTo(-70, -6); g.lineTo(-58, -36); g.closePath();
    g.fillStyle = j.color; g.fill(); g.shadowBlur = 0;
    g.strokeStyle = j.trim; g.lineWidth = 4;
    g.beginPath(); g.moveTo(-28, -50); g.quadraticCurveTo(0, -38, 28, -50); g.stroke();
    g.beginPath(); g.moveTo(70, -6); g.lineTo(48, 2); g.moveTo(-70, -6); g.lineTo(-48, 2); g.stroke();
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.font = '600 13px "Cormorant Garamond", Georgia, serif'; g.fillText(j.name, 0, -20);
    g.font = '600 52px "Cormorant Garamond", Georgia, serif'; g.fillText(j.number, 0, 32);
    return c;
  }
  function topStar() {
    const c = mk(200, 200), g = c.getContext('2d'), gr = g.createRadialGradient(100, 100, 0, 100, 100, 100);
    gr.addColorStop(0, 'rgba(255,220,120,.85)'); gr.addColorStop(.35, 'rgba(255,214,110,.35)'); gr.addColorStop(1, 'rgba(255,214,110,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 200, 200);
    starPath(g, 100, 102, 46, 20); g.fillStyle = '#ffe08a'; g.fill();
    starPath(g, 100, 102, 26, 11); g.fillStyle = '#fff8dc'; g.fill();
    return c;
  }
  function smallCandle(c1) {
    const c = mk(48, 150), g = c.getContext('2d');
    const gr = g.createRadialGradient(24, 28, 0, 24, 28, 24); gr.addColorStop(0, 'rgba(255,215,120,1)'); gr.addColorStop(.45, 'rgba(255,190,90,.45)'); gr.addColorStop(1, 'rgba(255,190,90,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 48, 56);
    g.fillStyle = '#ffd36a'; g.beginPath(); g.moveTo(24, 10); g.quadraticCurveTo(33, 30, 24, 42); g.quadraticCurveTo(15, 30, 24, 10); g.fill();
    g.fillStyle = '#fffbe8'; g.beginPath(); g.ellipse(24, 33, 3.4, 7, 0, 0, TAU); g.fill();
    for (let y = 48; y < 150; y += 12) { g.fillStyle = ((y - 48) / 12) % 2 ? c1 : '#ffffff'; g.fillRect(16, y, 16, 12); }
    return c;
  }
  function card(text, sub) {
    const W = 380, H = 190, c = mk(W, H), g = c.getContext('2d');
    checker(g, W, H, 10, '#d9483b', '#fff7ea');
    g.fillStyle = '#f3e6c8'; g.fillRect(12, 12, W - 24, H - 24);
    g.fillStyle = '#5a3a2a'; g.textAlign = 'left';
    g.font = '700 50px Caveat, "Noto Serif SC", serif'; g.fillText(text, 34, 88);
    g.fillStyle = '#8a6a55'; g.font = '600 30px Caveat, "Noto Serif SC", serif'; g.fillText(sub || '', 36, 140);
    return c;
  }
  function polaroid(img, label, hue) {
    const W = 200, H = 240, c = mk(W * 1.5, H * 1.5), g = c.getContext('2d');
    g.scale(1.5, 1.5);
    checker(g, W, H, 8, '#d9483b', '#fff7ea');
    g.fillStyle = '#fbf3e2'; g.fillRect(8, 8, W - 16, H - 16);
    const px = 20, py = 20, pw = W - 40, ph = pw;
    if (img) {
      const s = Math.max(pw / img.width, ph / img.height), sw = pw / s, sh = ph / s;
      g.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, px, py, pw, ph);
    } else {
      const gr = g.createLinearGradient(px, py, px + pw, py + ph);
      gr.addColorStop(0, `hsl(${hue},70%,80%)`); gr.addColorStop(1, `hsl(${hue + 50},55%,64%)`);
      g.fillStyle = gr; g.fillRect(px, py, pw, ph);
      g.fillStyle = '#ffffff99'; g.beginPath(); g.arc(px + pw * .3, py + ph * .3, pw * .1, 0, TAU); g.fill();
      g.fillStyle = '#ffffff55'; g.beginPath(); g.moveTo(px, py + ph); g.lineTo(px + pw * .45, py + ph * .5); g.lineTo(px + pw, py + ph); g.fill();
      g.fillStyle = '#ffffffdd'; g.font = '600 22px "Noto Serif SC", serif'; g.textAlign = 'center'; g.fillText(label || '', px + pw / 2, py + ph / 2 + 8);
    }
    starPath(g, W - 30, H - 30, 9, 4); g.fillStyle = '#d9483b'; g.fill();
    return c;
  }

  async function prepare(cfg) {
    // 等字体，最多 2.5 秒（离线时直接用后备字体）
    try {
      await Promise.race([
        Promise.all(['600 13px "Cormorant Garamond"', '700 20px Caveat', '400 16px "Noto Serif SC"'].map(f => document.fonts.load(f))),
        new Promise(r => setTimeout(r, 2500)),
      ]);
    } catch (e) { /* ignore */ }
    const kidImgs = await Promise.all(KIDS.map((v, i) => loadSVG(kidSVG(v, 'k' + i))));
    const kids = kidImgs.map(img => {
      const c = mk(300, 366);
      if (img) c.getContext('2d').drawImage(img, 0, 0, 300, 366);
      return c;
    });
    const wimg = await loadSVG(wishCandleSVG());
    const wish = mk(240, 534); if (wimg) wish.getContext('2d').drawImage(wimg, 0, 0, 240, 534);
    return {
      kids, wish,
      bauble: bauble(), ball: football(),
      gifts: ['#d9483b', '#a8d8b9', '#2f6b4a', '#c9a6e8', '#f5c94a'].map(gift),
      jerseys: cfg.jerseys.map(jersey),
      star: topStar(),
      candles: ['#f4b6d2', '#c9a6e8'].map(smallCandle),
      cards: cfg.messages.map(m => card(m.text, m.sub)),
    };
  }

  window.ART = { prepare, polaroid, glowDot, crispDot, flare, sealSVG, KIDS };
})();
