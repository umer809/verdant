let UID = 0;

function shade(hex, pct) {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const num = parseInt(full, 16);
  let r = (num >> 16) & 255, g = (num >> 8) & 255, b = num & 255;
  r = Math.max(0, Math.min(255, Math.round(r + (pct / 100) * 255)));
  g = Math.max(0, Math.min(255, Math.round(g + (pct / 100) * 255)));
  b = Math.max(0, Math.min(255, Math.round(b + (pct / 100) * 255)));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

function leaf(x, y, len, w, rot, fill, opacity = 1, vein = true) {
  const d = `M0 0 C ${-w} ${-len * 0.28} ${-w * 0.78} ${-len * 0.76} 0 ${-len} C ${w * 0.78} ${-len * 0.76} ${w} ${-len * 0.28} 0 0Z`;
  const v = vein ? `<path d="M0 -3 L0 ${-len * 0.88}" stroke="${shade(fill, -22)}" stroke-width="1.1" opacity=".55"/>` : "";
  return `<g transform="translate(${x} ${y}) rotate(${rot})" opacity="${opacity}"><path d="${d}" fill="${fill}"/>${v}</g>`;
}

function bloom(x, y, r, petals, fill, cor, rot = 0) {
  let s = `<g transform="translate(${x} ${y}) rotate(${rot})">`;
  for (let i = 0; i < petals; i++) {
    s += `<ellipse cx="0" cy="${-r * 0.62}" rx="${r * 0.34}" ry="${r * 0.62}" fill="${fill}" transform="rotate(${(360 / petals) * i})" opacity=".96"/>`;
  }
  s += `<circle r="${r * 0.26}" fill="${cor}"/></g>`;
  return s;
}

function pot(x, y, w, fill) {
  return `<g transform="translate(${x} ${y})">
    <path d="M${-w / 2} 0h${w}l${-w * 0.1} ${w * 0.72}h${-w * 0.8}Z" fill="${fill}"/>
    <rect x="${-w / 2 - 2}" y="-4" width="${w + 4}" height="9" rx="3" fill="${shade(fill, 10)}"/>
  </g>`;
}

function stem(x1, y1, x2, y2, color, width = 3) {
  return `<path d="M${x1} ${y1} Q ${(x1 + x2) / 2 + (x2 - x1) * 0.18} ${(y1 + y2) / 2} ${x2} ${y2}" stroke="${color}" stroke-width="${width}" fill="none" stroke-linecap="round"/>`;
}

export function plantArt(s, opts = {}) {
  const id = `pa${++UID}`;
  const art = s.art || { bg: "#102219", l1: "#3f7a4f", l2: "#8fce86", bloom: "#f0e8c8" };
  const bg = art.bg, l1 = art.l1, l2 = art.l2, bl = art.bloom;
  const g = s.group;
  let body = "";
  const seed = s.id.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const wob = (i) => ((seed + i * 37) % 9) - 4;

  if (s.form === "broad") {
    const baseY = 158;
    body += stem(100, baseY, 100, 96, l1, 4);
    body += leaf(100, baseY, 92, 35, wob(1), l1);
    body += leaf(100, baseY - 6, 84, 32, -42 + wob(2), l2, 0.95);
    body += leaf(100, baseY - 10, 74, 29, 44 + wob(3), shade(l1, 8), 0.95);
    body += leaf(100, baseY - 22, 66, 25, -12 + wob(4), shade(l2, -8), 0.9);
    body += leaf(100, baseY - 26, 58, 22, 24 + wob(5), l2, 0.82);
    body += pot(100, 162, 84, "#8a5a3c");
  } else if (s.form === "heart") {
    const vineY = 176;
    body += stem(100, vineY, 54, 74, l1, 3);
    body += stem(100, vineY, 148, 92, l1, 3);
    body += stem(100, vineY, 88, 56, l1, 2.5);
    const leaves = [[62, 118, 34, -55], [76, 88, 30, -38], [126, 129, 33, 52], [138, 104, 28, 40], [88, 78, 28, -22], [110, 58, 24, 22]];
    leaves.forEach(([x, y, sz, r], i) => {
      body += leaf(x, y, sz, sz * 0.62, r, i % 2 ? l2 : l1, 0.98);
    });
    body += pot(100, 162, 80, "#a06a45");
  } else if (s.form === "strap") {
    const baseY = 168;
    for (let i = 0; i < 7; i++) {
      const x = 68 + i * 11;
      const len = 92 + ((i * 13 + seed) % 34);
      const r = -14 + i * 4.6;
      const fill = i % 2 ? l2 : l1;
      body += `<g transform="translate(${x} ${baseY}) rotate(${r})">
        <path d="M0 0 C -9 -${len * 0.4} -7 -${len * 0.82} 0 -${len} C 7 -${len * 0.82} 9 -${len * 0.4} 0 0Z" fill="${fill}"/>
        <path d="M0 -4 C -3 -${len * 0.45} -2 -${len * 0.8} 0 -${len * 0.95}" stroke="${shade(fill, 22)}" stroke-width="2" fill="none" opacity=".5"/>
      </g>`;
    }
    body += pot(100, 164, 86, "#9a6442");
  } else if (s.form === "succulent") {
    body += pot(100, 166, 82, "#a56b45");
    for (let i = 12; i >= 0; i--) {
      const ang = -180 + i * 27;
      const len = 52 + (i % 3) * 12;
      body += leaf(100, 158 - (12 - i) * 3, len, len * 0.3, ang, i % 2 ? l2 : l1, 0.95, false);
    }
    body += bloom(100, 118, 13, 6, bl, shade(bl, -18));
  } else if (s.form === "fern") {
    body += pot(100, 164, 80, "#96613f");
    for (let f = -2; f <= 2; f++) {
      const ang = f * 26;
      const rad = (ang * Math.PI) / 180;
      const ex = 100 + Math.sin(rad) * 86;
      const ey = 148 - Math.cos(rad) * 88;
      body += `<path d="M100 150 Q ${100 + Math.sin(rad) * 30} ${112} ${ex} ${ey}" stroke="${shade(l1, -12)}" stroke-width="2.2" fill="none"/>`;
      for (let i = 1; i <= 7; i++) {
        const t = i / 8;
        const x = 100 + (ex - 100) * t;
        const y = 150 + (ey - 150) * t - Math.sin(t * Math.PI) * 6;
        const sz = 20 - i * 1.4;
        body += leaf(x, y, sz, sz * 0.32, -62 + ang * 0.5, i % 2 ? l2 : l1, 0.95, false);
        body += leaf(x, y, sz, sz * 0.32, 62 + ang * 0.5, i % 2 ? l1 : l2, 0.95, false);
      }
    }
  } else if (s.form === "orchid") {
    body += pot(100, 168, 78, "#9c6a48");
    body += leaf(100, 156, 66, 20, -58, l1);
    body += leaf(100, 156, 62, 19, 60, l2);
    body += leaf(100, 152, 48, 15, -20, l2);
    body += stem(102, 154, 112, 58, shade(l1, -10), 2.6);
    body += bloom(112, 58, 22, 5, bl, "#f5e08a", 8);
    body += bloom(94, 82, 18, 5, shade(bl, 8), "#f5e08a", -20);
    body += bloom(120, 96, 15, 5, shade(bl, -10), "#f5e08a", 30);
  } else if (s.form === "flower") {
    body += stem(100, 166, 100, 74, shade(l1, -6), 3);
    body += leaf(100, 142, 38, 14, -55, l1);
    body += leaf(100, 126, 34, 13, 58, l2);
    const petals = s.id === "rose" || s.id === "peony" ? 7 : 8;
    body += `<g transform="translate(100 70)">
      <circle r="30" fill="${bl}" opacity=".18"/>
      <g>${bloom(0, 0, 27, petals, bl, shade(bl, -22))}</g>
      <circle r="10" fill="${shade(bl, -14)}" opacity=".65"/>
    </g>`;
    body += pot(100, 168, 66, "#9a6543");
  } else if (s.form === "tree") {
    body += `<path d="M96 168 L100 96 L104 168Z" fill="#5c4030"/>`;
    body += `<path d="M100 130 L82 112M100 122 L118 106" stroke="#5c4030" stroke-width="3" stroke-linecap="round"/>`;
    const blobs = [[100, 66, 46], [72, 88, 32], [128, 88, 34], [100, 96, 38]];
    blobs.forEach(([x, y, r], i) => {
      body += `<circle cx="${x}" cy="${y}" r="${r}" fill="${i % 2 ? l1 : l2}" opacity=".92"/>`;
    });
    for (let i = 0; i < 22; i++) {
      body += `<circle cx="${64 + ((seed + i * 29) % 74)}" cy="${48 + ((seed + i * 17) % 58)}" r="${2 + (i % 3)}" fill="${i % 2 ? shade(l2, 18) : shade(l1, -10)}" opacity=".55"/>`;
    }
    body += `<ellipse cx="100" cy="174" rx="42" ry="7" fill="rgba(0,0,0,.28)"/>`;
  } else if (s.form === "herb") {
    body += pot(100, 166, 78, "#a06a45");
    for (let i = -2; i <= 2; i++) {
      const x = 100 + i * 19;
      const topY = 74 + Math.abs(i) * 12;
      body += stem(x, 160, x + i * 4, topY, shade(l1, -8), 2);
      for (let j = 0; j < 4; j++) {
        const y = topY + 18 + j * 18;
        const sz = 17 - j * 1.2;
        body += leaf(x + i * 4, y, sz, sz * 0.55, -52, j % 2 ? l2 : l1, 0.96, false);
        body += leaf(x + i * 4, y, sz, sz * 0.55, 52, j % 2 ? l1 : l2, 0.96, false);
      }
    }
  } else if (s.form === "grass") {
    body += pot(100, 166, 82, "#9a6a48");
    for (let i = 0; i < 11; i++) {
      const x = 62 + i * 7.6;
      const len = 80 + ((seed + i * 23) % 48);
      body += `<g transform="translate(${x} 162) rotate(${-30 + i * 6})">
        <path d="M0 0 C -5 -${len * 0.4} -4 -${len * 0.8} 0 -${len} C 4 -${len * 0.8} 5 -${len * 0.4} 0 0Z" fill="${i % 3 === 0 ? l2 : l1}" opacity=".96"/>
      </g>`;
    }
  } else if (s.form === "stem") {
    body += pot(100, 166, 78, "#9a6543");
    for (let i = 0; i < 4; i++) {
      const x = 76 + i * 16;
      const top = 68 + (i % 2) * 18;
      body += stem(x, 160, x, top, shade(l1, -5), 3);
      for (let j = 0; j < 4; j++) {
        const y = 86 + j * 19;
        const sz = 15 - j;
        body += leaf(x, y, sz, sz * 0.5, -58, j % 2 ? l1 : l2, 0.97, false);
        body += leaf(x, y, sz, sz * 0.5, 58, j % 2 ? l2 : l1, 0.97, false);
      }
    }
  } else if (s.form === "vine") {
    body += stem(100, 178, 54, 92, shade(l1, -8), 2.5);
    body += stem(100, 178, 148, 82, shade(l1, -8), 2.5);
    body += stem(100, 178, 104, 48, shade(l1, -8), 2.2);
    body += leaf(64, 126, 30, 12, -50, l1);
    body += leaf(78, 108, 27, 11, 48, l2);
    body += leaf(134, 120, 30, 12, 48, l1);
    body += leaf(140, 102, 26, 10, -44, l2);
    body += leaf(96, 92, 26, 10, 36, l1);
    body += bloom(56, 92, 16, 5, bl, shade(bl, -20), -15);
    body += bloom(146, 82, 15, 5, shade(bl, 10), shade(bl, -20), 20);
    body += bloom(104, 48, 13, 5, bl, shade(bl, -18), 5);
  } else {
    body += leaf(100, 168, 96, 34, 0, l1);
  }

  const vignette = opts.vignette === false ? "" :
    `<rect width="200" height="200" fill="url(#${id}v)" opacity=".4"/>`;

  return `<svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${s.name} illustration">
    <defs>
      <linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${shade(bg, 8)}"/>
        <stop offset="1" stop-color="${shade(bg, -6)}"/>
      </linearGradient>
      <radialGradient id="${id}l" cx="50%" cy="35%" r="65%">
        <stop offset="0" stop-color="${l2}" stop-opacity=".22"/>
        <stop offset="1" stop-color="${bg}" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="${id}v" cx="50%" cy="45%" r="72%">
        <stop offset=".55" stop-color="#000" stop-opacity="0"/>
        <stop offset="1" stop-color="#000" stop-opacity=".55"/>
      </radialGradient>
    </defs>
    <rect width="200" height="200" fill="url(#${id}b)"/>
    <rect width="200" height="200" fill="url(#${id}l)"/>
    <circle cx="${44 + (seed % 30)}" cy="${34 + (seed % 22)}" r="1.6" fill="#fff" opacity=".35"/>
    <circle cx="${154 - (seed % 22)}" cy="${58 + (seed % 18)}" r="1.1" fill="#fff" opacity=".3"/>
    <circle cx="${168 - (seed % 34)}" cy="${28 + (seed % 12)}" r="2" fill="${l2}" opacity=".3"/>
    ${body}
    ${vignette}
  </svg>`;
}

export function artFor(s, opts) { return plantArt(s, opts); }
