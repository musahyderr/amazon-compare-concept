// Realistic product renders, drawn in SVG (no photos, no logos, no copyright issues).
// Each product gets its own body colour, screen wallpaper and details (backlit keys, notch, disc slot...).
(function (root) {
  let uid = 0;
  const hexToRgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  // amt > 0 lightens towards white, amt < 0 darkens towards black.
  function shade(c, amt) {
    const t = amt < 0 ? 0 : 255, k = Math.abs(amt);
    return '#' + hexToRgb(c).map((v) => Math.round((t - v) * k + v).toString(16).padStart(2, '0')).join('');
  }
  const f = (n) => Math.round(n * 10) / 10;
  const pts = (a) => a.map(([x, y]) => `${f(x)},${f(y)}`).join(' ');

  // Realistic finishes for each laptop (the catalog colour becomes the screen wallpaper).
  const BODY = {
    'acer-a3': '#b8bcc2', 'hp-15': '#c9ccd0', 'len-slim3': '#a7abb1', 'len-slim3-8': '#a7abb1', 'asus-vb15': '#2e3850',
    'dell-3530': '#2a2c30', 'acer-lite': '#9ca1a7', 'len-slim5': '#6a6f77', 'hp-victus': '#23293a', 'len-loq': '#383b42',
    'asus-tuf': '#3a3c38', 'mba-m2': '#d9dbde', 'asus-go14': '#c3c7cc', 'len-tabp12': '#5d636b',
  };
  const ACCENT = { 'hp-victus': '#36c5f0', 'len-loq': '#f2f2f2', 'asus-tuf': '#ff4d2e' };

  const defsShadow = (id) => `<filter id="${id}sh" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>`;
  const shadow = (id, cx, cy, rx, ry, o = 0.28) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#000" opacity="${o}" filter="url(#${id}sh)"/>`;

  // An abstract, OS-like wallpaper in the product's own colour, with glare and a taskbar or dock.
  function screen(id, x, y, w, h, hue, kind) {
    const a = shade(hue, -0.72), b = hue, c = shade(hue, 0.55);
    const r = (px, py) => `${f(x + w * px)} ${f(y + h * py)}`;
    let ui = '';
    if (kind === 'win') {
      ui = `<rect x="${x}" y="${f(y + h - h * 0.075)}" width="${w}" height="${f(h * 0.075)}" fill="#0b0d12" opacity=".55"/>` +
        [-3, -1.5, 0, 1.5, 3].map((i) => `<rect x="${f(x + w / 2 + i * h * 0.06 - h * 0.022)}" y="${f(y + h - h * 0.06)}" width="${f(h * 0.044)}" height="${f(h * 0.044)}" rx="1" fill="#fff" opacity="${i === 0 ? 0.85 : 0.5}"/>`).join('');
    } else if (kind === 'mac') {
      ui = `<rect x="${x}" y="${y}" width="${w}" height="${f(h * 0.045)}" fill="#fff" opacity=".22"/>` +
        `<rect x="${f(x + w * 0.3)}" y="${f(y + h * 0.86)}" width="${f(w * 0.4)}" height="${f(h * 0.1)}" rx="${f(h * 0.03)}" fill="#fff" opacity=".28"/>` +
        [0, 1, 2, 3, 4, 5, 6].map((i) => `<rect x="${f(x + w * 0.315 + i * w * 0.053)}" y="${f(y + h * 0.875)}" width="${f(w * 0.04)}" height="${f(w * 0.04)}" rx="2" fill="${['#ff6b6b', '#ffd166', '#06d6a0', '#4dabf7', '#b197fc', '#f783ac', '#e9ecef'][i]}" opacity=".9"/>`).join('');
    } else if (kind === 'tab') {
      ui = `<rect x="${f(x + w * 0.42)}" y="${f(y + h * 0.95)}" width="${f(w * 0.16)}" height="2" rx="1" fill="#fff" opacity=".7"/>`;
    }
    return `<defs>
      <linearGradient id="${id}wb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${shade(a, -0.5)}"/></linearGradient>
      <radialGradient id="${id}wg" cx="0.68" cy="0.6" r="0.75"><stop offset="0" stop-color="${c}" stop-opacity=".95"/><stop offset=".4" stop-color="${b}" stop-opacity=".7"/><stop offset="1" stop-color="${b}" stop-opacity="0"/></radialGradient>
      <linearGradient id="${id}gl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".45" stop-color="#fff" stop-opacity=".04"/><stop offset=".46" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <clipPath id="${id}wc"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2"/></clipPath></defs>
      <g clip-path="url(#${id}wc)">
        <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id}wb)"/>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id}wg)"/>
        <path d="M${r(0, 0.78)} C${r(0.3, 0.45)} ${r(0.55, 1.02)} ${r(1, 0.52)} L${r(1, 1)} L${r(0, 1)} Z" fill="${b}" opacity=".45"/>
        <path d="M${r(0, 0.38)} C${r(0.35, 0.16)} ${r(0.6, 0.78)} ${r(1, 0.3)} L${r(1, 0.4)} C${r(0.6, 0.9)} ${r(0.35, 0.3)} ${r(0, 0.5)} Z" fill="${c}" opacity=".32"/>
        <path d="M${r(0, 0.6)} C${r(0.4, 0.4)} ${r(0.7, 0.95)} ${r(1, 0.68)}" stroke="#fff" stroke-opacity=".35" stroke-width="${f(h * 0.008)}" fill="none"/>
        ${ui}
        <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id}gl)"/>
      </g>`;
  }

  function laptop(p, id) {
    const C = root.CATALOG || {};
    const gpu = C.GPUS && C.GPUS[p.gpu];
    const gaming = !!(gpu && gpu.dedicated);
    const mac = p.brand === 'Apple';
    const body = BODY[p.id] || '#9aa0a6';
    const dark = hexToRgb(body).reduce((s, v) => s + v, 0) < 300;
    const accent = ACCENT[p.id];
    const keyCol = dark ? '#16181c' : mac ? '#1b1c1f' : '#2a2d33';
    const numpad = (p.screen || 15) >= 15;

    // Geometry (viewBox 400 x 300): lid on top, keyboard deck below in perspective.
    const top = 194, bot = 262, slope = 30 / 68;
    const L = (y) => 58 - (y - top) * slope, R = (y) => 342 + (y - top) * slope;
    const lerp = (a, b, t) => a + (b - a) * t;

    let keys = '';
    const rows = 5, kTop = 199, rowH = 7.2, gap = 1.1;
    for (let r = 0; r < rows; r++) {
      const y0 = kTop + r * rowH, y1 = y0 + rowH - gap;
      const m0 = 24 + (y0 - top) * 0.2, m1 = 24 + (y1 - top) * 0.2;
      const l0 = L(y0) + m0, r0 = R(y0) - m0, l1 = L(y1) + m1, r1 = R(y1) - m1;
      const split = numpad ? 0.79 : 1;
      const mr0 = lerp(l0, r0, split), mr1 = lerp(l1, r1, split);
      const units = r === rows - 1 ? [1.2, 1, 1.2, 6.4, 1.2, 1, 1, 1] : r === 0 ? Array(14).fill(1) : r === 1 ? [...Array(13).fill(1), 1.6] : r === 2 ? [1.5, ...Array(12).fill(1), 1.3] : [2, ...Array(11).fill(1), 2.2];
      const total = units.reduce((s, u) => s + u, 0);
      let acc = 0;
      for (const u of units) {
        const t0 = acc / total, t1 = (acc + u) / total; acc += u;
        const g0 = gap / (mr0 - l0), g1 = gap / (mr1 - l1);
        const quad = [[lerp(l0, mr0, t0 + g0 / 2), y0], [lerp(l0, mr0, t1 - g0 / 2), y0], [lerp(l1, mr1, t1 - g1 / 2), y1], [lerp(l1, mr1, t0 + g1 / 2), y1]];
        keys += `<polygon points="${pts(quad)}" fill="${keyCol}"${accent ? ` stroke="${accent}" stroke-opacity=".55" stroke-width=".55"` : ''}/>`;
      }
      if (numpad) {
        const nl0 = mr0 + gap * 2, nl1 = mr1 + gap * 2;
        for (let c = 0; c < 4; c++) {
          const t0 = c / 4, t1 = (c + 1) / 4;
          const quad = [[lerp(nl0, r0, t0) + gap / 2, y0], [lerp(nl0, r0, t1) - gap / 2, y0], [lerp(nl1, r1, t1) - gap / 2, y1], [lerp(nl1, r1, t0) + gap / 2, y1]];
          keys += `<polygon points="${pts(quad)}" fill="${keyCol}"${accent ? ` stroke="${accent}" stroke-opacity=".55" stroke-width=".55"` : ''}/>`;
        }
      }
    }
    const tpTop = 240, tpBot = 257, tpC = numpad ? 186 : 200, tpW0 = mac ? 58 : 44, tpW1 = mac ? 62 : 47;
    const trackpad = `<polygon points="${pts([[tpC - tpW0, tpTop], [tpC + tpW0, tpTop], [tpC + tpW1, tpBot], [tpC - tpW1, tpBot]])}" fill="${shade(body, dark ? 0.06 : -0.05)}" stroke="${shade(body, dark ? 0.18 : -0.16)}" stroke-width=".7"/>`;
    const vents = gaming ? [0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${110 + i * 23}" y="264.5" width="14" height="1.6" rx=".8" fill="#000" opacity=".55"/>`).join('') : '';
    const glow = accent ? `<polygon points="${pts([[L(kTop) + 22, kTop - 2], [R(kTop) - 22, kTop - 2], [R(236) - 30, 236], [L(236) + 30, 236]])}" fill="${accent}" opacity=".10" filter="url(#${id}bl)"/>` : '';
    const notch = mac ? `<path d="M187 22 h26 v4 a3 3 0 0 1 -3 3 h-20 a3 3 0 0 1 -3 -3 z" fill="#0a0a0b"/>` : `<circle cx="200" cy="19.5" r="1.5" fill="#2d3036"/><circle cx="200" cy="19.5" r=".6" fill="#3b5b8c"/>`;
    const bezel = mac ? 6 : 8;

    return `<defs>${defsShadow(id)}<filter id="${id}bl"><feGaussianBlur stdDeviation="3"/></filter>
      <linearGradient id="${id}lid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(body, 0.12)}"/><stop offset="1" stop-color="${shade(body, -0.18)}"/></linearGradient>
      <linearGradient id="${id}deck" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(body, dark ? 0.1 : 0.22)}"/><stop offset=".6" stop-color="${body}"/><stop offset="1" stop-color="${shade(body, -0.12)}"/></linearGradient>
      <linearGradient id="${id}edge" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(body, -0.25)}"/><stop offset="1" stop-color="${shade(body, -0.5)}"/></linearGradient></defs>
      ${shadow(id, 200, 271, 178, 9)}
      <rect x="60" y="12" width="280" height="182" rx="11" fill="url(#${id}lid)"/>
      <rect x="62.5" y="14.5" width="275" height="177" rx="9" fill="#0b0c0e"/>
      ${screen(id, 62.5 + bezel, 14.5 + bezel + (mac ? 0 : 1), 275 - bezel * 2, 177 - bezel * 2 - (mac ? 0 : 7), p.color, mac ? 'mac' : 'win')}
      ${notch}
      <rect x="66" y="191" width="268" height="4" rx="1.5" fill="${shade(body, -0.35)}"/>
      ${accent ? `<rect x="150" y="192" width="100" height="1.2" fill="${accent}" opacity=".8"/>` : ''}
      <polygon points="${pts([[L(top), top], [R(top), top], [R(bot), bot], [L(bot), bot]])}" fill="url(#${id}deck)" stroke="${shade(body, -0.2)}" stroke-width=".6" stroke-linejoin="round"/>
      <line x1="${L(top) + 2}" y1="${top + 0.6}" x2="${R(top) - 2}" y2="${top + 0.6}" stroke="#fff" stroke-opacity="${dark ? 0.12 : 0.55}" stroke-width=".8"/>
      ${glow}${keys}${trackpad}
      <polygon points="${pts([[L(bot), bot], [R(bot), bot], [R(bot) - 3, bot + 7], [L(bot) + 3, bot + 7]])}" fill="url(#${id}edge)"/>
      ${vents}`;
  }

  function tablet(p, id) {
    const body = BODY[p.id] || '#5d636b';
    return `<defs>${defsShadow(id)}
      <linearGradient id="${id}tb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${shade(body, 0.3)}"/><stop offset="1" stop-color="${shade(body, -0.3)}"/></linearGradient>
      <linearGradient id="${id}pen" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5b6068"/><stop offset=".5" stop-color="#c9cdd3"/><stop offset="1" stop-color="#4a4f57"/></linearGradient></defs>
      ${shadow(id, 200, 262, 165, 8)}
      <rect x="58" y="34" width="270" height="222" rx="16" fill="url(#${id}tb)"/>
      <rect x="61" y="37" width="264" height="216" rx="13" fill="#0a0b0d"/>
      ${screen(id, 70, 46, 246, 198, p.color, 'tab')}
      <circle cx="193" cy="41.5" r="1.4" fill="#2d3036"/>
      <g transform="rotate(4 352 150)"><rect x="346" y="40" width="9" height="200" rx="4.5" fill="url(#${id}pen)"/>
      <path d="M346 238 L350.5 254 L355 238 Z" fill="#3a3e45"/><rect x="346" y="58" width="9" height="2" fill="#2b2f35"/></g>`;
  }

  function consoleArt(p, id) {
    if (p.brand === 'Microsoft') {
      return `<defs>${defsShadow(id)}
        <linearGradient id="${id}fr" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1c1f23"/><stop offset=".5" stop-color="#2b2f35"/><stop offset="1" stop-color="#16181b"/></linearGradient>
        <radialGradient id="${id}vent" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#46d46e" stop-opacity=".55"/><stop offset=".7" stop-color="#0d3b1c" stop-opacity=".6"/><stop offset="1" stop-color="#050605"/></radialGradient></defs>
        ${shadow(id, 210, 276, 95, 7, 0.35)}
        <polygon points="142,40 160,24 282,24 264,40" fill="#30343a"/>
        <ellipse cx="212" cy="32" rx="44" ry="6.2" fill="url(#${id}vent)"/>
        ${Array.from({ length: 9 }, (_, i) => `<line x1="${178 + i * 8.5}" y1="27.5" x2="${176 + i * 8.5}" y2="36.5" stroke="#000" stroke-opacity=".55" stroke-width="1.6"/>`).join('')}
        <polygon points="264,40 282,24 282,256 264,272" fill="#111316"/>
        <rect x="142" y="40" width="122" height="232" rx="4" fill="url(#${id}fr)"/>
        <rect x="142" y="40" width="122" height="1.2" fill="#fff" opacity=".18"/>
        <circle cx="157" cy="56" r="4.5" fill="#0c0d0f" stroke="#3a3f46" stroke-width=".8"/><circle cx="157" cy="56" r="2" fill="#e8f5ec" opacity=".9"/>
        <rect x="174" y="76" width="74" height="2" rx="1" fill="#050607"/>
        <rect x="150" y="258" width="10" height="3" rx="1.5" fill="#0a0b0c"/>`;
    }
    // Tall two-tone console with a dark core and white shells.
    const disc = p.disc;
    return `<defs>${defsShadow(id)}
      <linearGradient id="${id}core" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0c0e12"/><stop offset=".5" stop-color="#2a2f37"/><stop offset="1" stop-color="#0c0e12"/></linearGradient>
      <linearGradient id="${id}shL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#cfd4dc"/><stop offset=".55" stop-color="#ffffff"/><stop offset="1" stop-color="#e9ecf1"/></linearGradient>
      <linearGradient id="${id}shR" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#eef0f4"/><stop offset=".45" stop-color="#ffffff"/><stop offset="1" stop-color="#c3c9d2"/></linearGradient></defs>
      ${shadow(id, 200, 278, 85, 7, 0.32)}
      <rect x="185" y="22" width="30" height="252" rx="7" fill="url(#${id}core)"/>
      <path d="M184 20 C158 21 140 36 138 76 L134 248 C134 262 142 270 156 271 L184 273 Z" fill="url(#${id}shL)" stroke="#c7ccd4" stroke-width=".6"/>
      <path d="M216 20 C242 21 260 36 262 76 L266 248 C266 262 258 270 244 271 L216 273 Z" fill="url(#${id}shR)" stroke="#c7ccd4" stroke-width=".6"/>
      <line x1="185.4" y1="36" x2="185.4" y2="258" stroke="#5aa9ff" stroke-opacity=".75" stroke-width="1"/>
      <line x1="214.6" y1="36" x2="214.6" y2="258" stroke="#5aa9ff" stroke-opacity=".75" stroke-width="1"/>
      ${disc ? '<rect x="143" y="226" width="38" height="2.2" rx="1.1" fill="#8d96a3"/><rect x="167" y="236" width="9" height="3" rx="1.5" fill="#b7bec8"/>' : ''}
      <rect x="191" y="250" width="18" height="2" rx="1" fill="#000" opacity=".6"/>
      <ellipse cx="200" cy="274.5" rx="32" ry="3.2" fill="#15171a"/>`;
  }

  function controller(p, id) {
    const sony = p.brand === 'Sony';
    const edge = /Edge/.test(p.model);
    const body = sony ? (edge ? '#eceef2' : '#f7f8fa') : '#2b2e33';
    const trim = sony ? (edge ? '#1d1f24' : '#1b1d22') : '#1a1c20';
    const btn = sony ? '#2a2d33' : '#3a3e45';
    const stick = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="17" fill="#111215"/><circle cx="${cx}" cy="${cy}" r="12.5" fill="url(#${id}st)"/><circle cx="${cx}" cy="${cy}" r="7" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="1"/>`;
    const dpad = (cx, cy) => `<path d="M${cx - 5} ${cy - 15} h10 v10 h10 v10 h-10 v10 h-10 v-10 h-10 v-10 h10 z" fill="${btn}" stroke="#000" stroke-opacity=".2"/>`;
    const face = (cx, cy) => [[0, -13], [13, 0], [0, 13], [-13, 0]].map(([dx, dy], i) =>
      `<circle cx="${cx + dx}" cy="${cy + dy}" r="6.4" fill="${btn}"/><circle cx="${cx + dx - 1.4}" cy="${cy + dy - 1.6}" r="2.2" fill="#fff" opacity="${sony ? 0.12 : [0.22, 0.18, 0.2, 0.16][i]}"/>`).join('');
    const tints = sony ? '' : [['#5fbf5f', 0, 13], ['#e05a5a', 13, 0], ['#4f8fe0', -13, 0], ['#e0c050', 0, -13]].map(([c, dx, dy]) => `<circle cx="${262 + dx}" cy="${138 + dy}" r="3" fill="${c}" opacity=".75"/>`).join('');
    const shape = 'M118 118 C126 94 156 86 200 90 C244 86 274 94 282 118 L308 204 C318 240 296 258 274 248 C260 241 252 224 243 208 L157 208 C148 224 140 241 126 248 C104 258 82 240 92 204 Z';
    const sonyBits = sony ? `<rect x="168" y="98" width="64" height="40" rx="7" fill="${trim}"/><rect x="170" y="100" width="60" height="36" rx="6" fill="url(#${id}tp)"/>
      <path d="M168 100 C165 118 165 128 167 138" stroke="#4aa3ff" stroke-width="2" fill="none" opacity=".85"/><path d="M232 100 C235 118 235 128 233 138" stroke="#4aa3ff" stroke-width="2" fill="none" opacity=".85"/>
      <path d="M150 208 C160 222 176 228 200 228 C224 228 240 222 250 208 Z" fill="${trim}"/>` : `<circle cx="200" cy="112" r="9" fill="#1b1d21" stroke="#4a4f57"/><circle cx="200" cy="112" r="4.5" fill="#dfe3e8" opacity=".8"/>`;
    const sticks = sony ? stick(170, 178) + stick(230, 178) : stick(142, 138) + stick(234, 182);
    const pads = sony ? dpad(140, 140) + face(260, 140) : dpad(170, 182) + face(262, 138) + tints;
    return `<defs>${defsShadow(id)}
      <linearGradient id="${id}bd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(body, 0.2)}"/><stop offset=".6" stop-color="${body}"/><stop offset="1" stop-color="${shade(body, -0.22)}"/></linearGradient>
      <radialGradient id="${id}st" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#4a4e56"/><stop offset="1" stop-color="#17191c"/></radialGradient>
      <linearGradient id="${id}tp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(trim, 0.15)}"/><stop offset="1" stop-color="${trim}"/></linearGradient></defs>
      ${shadow(id, 200, 262, 112, 8, 0.3)}
      <path d="${shape}" fill="url(#${id}bd)" stroke="${shade(body, -0.3)}" stroke-width="1"/>
      <path d="M128 112 C140 96 166 92 200 95 C234 92 260 96 272 112" stroke="#fff" stroke-opacity=".45" stroke-width="1.4" fill="none"/>
      ${sonyBits}${sticks}${pads}
      ${edge ? '<rect x="185" y="190" width="30" height="5" rx="2.5" fill="#1d1f24"/>' : ''}`;
  }

  function fridge(p, id) {
    const dbl = p.doors === 'Double door';
    const base = p.brand === 'Whirlpool' ? '#3d5f9e' : '#a9b0b8';
    return `<defs>${defsShadow(id)}
      <linearGradient id="${id}st" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${shade(base, -0.25)}"/><stop offset=".22" stop-color="${shade(base, 0.35)}"/><stop offset=".6" stop-color="${base}"/><stop offset="1" stop-color="${shade(base, -0.3)}"/></linearGradient>
      <linearGradient id="${id}hd" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7d848c"/><stop offset=".5" stop-color="#eef1f4"/><stop offset="1" stop-color="#6c737b"/></linearGradient>
      <linearGradient id="${id}rf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".48" stop-color="#fff" stop-opacity=".22"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
      ${shadow(id, 120, 428, 92, 7, 0.3)}
      <rect x="30" y="10" width="180" height="414" rx="9" fill="url(#${id}st)" stroke="${shade(base, -0.35)}" stroke-width="1"/>
      ${dbl ? `<rect x="30" y="140" width="180" height="2.5" fill="${shade(base, -0.55)}"/>` : ''}
      ${p.brand === 'Whirlpool' ? Array.from({ length: 6 }, (_, i) => `<circle cx="${70 + (i % 3) * 50}" cy="${200 + Math.floor(i / 3) * 70}" r="16" fill="#fff" opacity=".06"/>`).join('') : ''}
      <rect x="186" y="${dbl ? 40 : 60}" width="7" height="${dbl ? 80 : 150}" rx="3.5" fill="url(#${id}hd)"/>
      ${dbl ? '<rect x="186" y="160" width="7" height="140" rx="3.5" fill="url(#' + id + 'hd)"/>' : ''}
      <rect x="30" y="10" width="180" height="414" rx="9" fill="url(#${id}rf)"/>
      ${dbl ? `<rect x="52" y="160" width="28" height="12" rx="2" fill="#11161c" opacity=".85"/><rect x="56" y="164" width="12" height="4" rx="1" fill="#5ad1ff" opacity=".8"/>` : ''}
      <rect x="40" y="404" width="160" height="14" rx="2" fill="${shade(base, -0.45)}"/>
      ${Array.from({ length: 12 }, (_, i) => `<rect x="${46 + i * 12.6}" y="407" width="8" height="8" rx="1" fill="#000" opacity=".35"/>`).join('')}`;
  }

  function render(p, w = 200) {
    const id = 'a' + (++uid) + p.id.replace(/\W/g, '');
    if (p.category === 'fridge') {
      return `<svg width="${Math.round(w * 0.6)}" height="${Math.round(w * 1.1)}" viewBox="0 0 240 440" role="img" aria-label="${p.brand} ${p.model}">${fridge(p, id)}</svg>`;
    }
    const inner = p.category === 'laptop' ? laptop(p, id) : p.category === 'tablet' ? tablet(p, id) : p.category === 'console' ? consoleArt(p, id) : p.category === 'controller' ? controller(p, id) : '';
    if (!inner) return '';
    return `<svg width="${w}" height="${Math.round(w * 0.75)}" viewBox="0 0 400 300" role="img" aria-label="${p.brand} ${p.model}">${inner}</svg>`;
  }

  root.ART = { render, shade };
})(typeof window !== 'undefined' ? window : globalThis);
