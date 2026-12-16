/* eslint-disable */
// Written by hero_rpg.cjs in the mockups folder (../reports/life-rpg-mockups/source/gen); types in heroArt.d.ts.
// The hero as a medieval fantasy RPG character, man and woman (owner, 16 Dec: "not completely medieval realism").
// Drawn piece by piece on a 400 x 830 grid, feet at 800, then bent into each style's proportions by warp().
// gear: 0 the clothes the hero starts in, 1 ranger, 2 knight, 3 champion. Hair is tucked in under anything that covers it.
let N = 0;
export const LOOKS = {
  story: { ink: '#2a1a0e', line: 2.8, shade: 0.34, shift: 13, soft: 3, light: 0.22, hatch: 0.6, sat: 0.9, body: 'heroic' },
  dark: { ink: '#0d0806', line: 4.6, shade: 0.74, shift: 20, soft: 0, light: 0.1, rim: '#e0883a', sat: 0.72, socket: 0.55, body: 'heroic' },
};
/** The whole body, or the head and shoulders. */
export const heroView = (style, near) => (near ? [92, -8, 216, 256] : [36, -30, 328, 846]);

// ---- moving points: every path is drawn once and bent into shape ----
const lerp = (stops, y) => { for (let i = 1; i < stops.length; i++) if (y <= stops[i][0]) { const [a, p] = stops[i - 1], [b, q] = stops[i]; return p + ((q - p) * Math.max(0, y - a)) / (b - a); } return stops[stops.length - 1][1]; };
/** Where a point of the drawing goes in this body: shorter neck, broad shoulders, a wide stance. */
function warp(body, W) {
  const head = { heroic: 0.93, young: 1.16, small: 1.72 }[body], drop = { heroic: 13, young: 10, small: 6 }[body];
  const wide = W ? [[150, head], [180, 1.02], [215, 1.06], [262, 1], [328, 0.86], [400, 1], [470, 1.02], [800, 1]] : [[150, head], [180, 1.1], [215, 1.2], [265, 1.14], [330, 0.97], [400, 1], [470, 1], [800, 1]];
  return ([x, y]) => {
    let nx = 200 + (x - 200) * lerp(wide, y), ny = y < 150 ? 150 - (150 - y) * head + drop : y + lerp([[150, drop], [185, 0], [900, 0]], y);
    if (y > 430) nx += Math.max(-46, Math.min(46, x - 200)) * 0.34 * ((y - 430) / 370);
    if (body === 'small') { if (y > 150) { ny = 156 + (y - 150) * 0.56; nx = 200 + (nx - 200) * 0.94; } ny += 280; }
    return [nx, ny];
  };
}
const num = (v) => Math.round(v * 10) / 10;
function bend(d, f) {
  const t = d.match(/[a-zA-Z]|-?(?:\d*\.\d+|\d+\.?)/g) || []; let i = 0, c = '', x = 0, y = 0, sx = 0, sy = 0, out = '';
  const P = (px, py) => { const [a, b] = f([px, py]); return `${num(a)} ${num(b)}`; }, next = () => +t[i++];
  while (i < t.length) {
    if (/[a-zA-Z]/.test(t[i])) c = t[i++];
    const R = c === c.toLowerCase(), C = c.toUpperCase(), ox = R ? x : 0, oy = R ? y : 0;
    if (C === 'Z') { out += 'Z'; x = sx; y = sy; continue; }
    if (C === 'H' || C === 'V') { if (C === 'H') x = ox + next(); else y = oy + next(); out += `L${P(x, y)}`; continue; }
    if (C === 'A') { const a = [next(), next(), next(), next(), next()]; const [p, q] = [f([x, y]), f([x + 1, y])]; const k = Math.hypot(q[0] - p[0], q[1] - p[1]); x = ox + next(); y = oy + next(); out += `A${num(a[0] * k)} ${num(a[1] * k)} ${a[2]} ${a[3]} ${a[4]} ${P(x, y)}`; continue; }
    const n = { M: 1, L: 1, T: 1, Q: 2, S: 2, C: 3 }[C], pts = [];
    for (let k = 0; k < n; k++) { const px = ox + next(), py = oy + next(); pts.push(P(px, py)); x = px; y = py; }
    if (C === 'M') { sx = x; sy = y; }
    out += C + pts.join(' '); if (c === 'M') c = 'L'; if (c === 'm') c = 'l';
  }
  return out;
}
/** A box a little bigger than the path, for shadows cut out of it. */
function around(d) {
  let a = 1e9, b = 1e9, c = -1e9, e = -1e9;
  bend(d, (p) => { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); e = Math.max(e, p[1]); return p; });
  return `M${num(a - 45)} ${num(b - 45)}H${num(c + 45)}V${num(e + 45)}H${num(a - 45)}Z`;
}
/** Bends everything in a piece of SVG: paths, circles and ellipses. */
const RAW = /(<!--raw-->.*?<!--\/raw-->)/s;
const bendAll = (svg, f) => svg.split(RAW).map((x, i) => (i % 2 ? x : bendPart(x, f))).join('');
const raw = (x) => `<!--raw-->${x}<!--/raw-->`;
const bendPart = (svg, f) => svg.replace(/ d="([^"]+)"/g, (_, d) => ` d="${bend(d, f)}"`).replace(/cx="([-\d.]+)" cy="([-\d.]+)"((?: r[xy]?="[-\d.]+")+)/g, (_, x, y, rs) => { const p = f([+x, +y]), q = f([+x + 1, +y]), k = Math.hypot(q[0] - p[0], q[1] - p[1]); return `cx="${num(p[0])}" cy="${num(p[1])}"${rs.replace(/[\d.]+/g, (v) => num(v * k))}`; });
/** Evenly spaced points along the first shape of a path, with the direction that points out of it. */
function trace(d, step = 2) {
  const t = bend(d, (p) => p).match(/[A-Z]|-?\d+\.?\d*/g); let i = 0, p = [0, 0], first = null; const pts = [];
  const go = (f, len) => { const n = Math.max(2, Math.ceil(len / 2)); for (let k = 1; k <= n; k++) pts.push(f(k / n)); };
  while (i < t.length) {
    const c = t[i++]; if (c === 'M') { if (first) break; first = p = [+t[i++], +t[i++]]; pts.push(p); continue; }
    const q = c === 'Z' ? [first] : Array.from({ length: { L: 1, Q: 2, C: 3 }[c] }, () => [+t[i++], +t[i++]]), a = p, all = [a, ...q];
    const len = all.slice(1).reduce((m, v, k) => m + Math.hypot(v[0] - all[k][0], v[1] - all[k][1]), 0);
    go((u) => { let l = all; while (l.length > 1) l = l.slice(1).map((v, k) => [l[k][0] + (v[0] - l[k][0]) * u, l[k][1] + (v[1] - l[k][1]) * u]); return l[0]; }, len);
    p = q[q.length - 1]; if (c === 'Z') break;
  }
  const area = pts.reduce((m, v, k) => { const w = pts[(k + 1) % pts.length]; return m + v[0] * w[1] - w[0] * v[1]; }, 0), out = []; let run = 0;
  for (let k = 1; k < pts.length; k++) { const [a, b] = [pts[k - 1], pts[k]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); run += l; if (run < step || !l) continue; run = 0; const tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l, g = area > 0 ? 1 : -1; out.push({ x: b[0], y: b[1], tx, ty, nx: ty * g, ny: -tx * g }); }
  return out;
}
const inside = (poly, x, y) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) c = !c; } return c; };
const rnd = (i) => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v); };
export const HAIRS = {
  m: ['Short', 'Side parting', 'Bowl cut', 'Curly', 'Messy', 'Swept back', 'Long', 'Wavy', 'Half up', 'Ponytail', 'Topknot', 'Warrior braids', 'Shaved sides', 'Quiff', 'Mohawk', 'Monk', 'Shaved', 'Bald'],
  f: ['Braid', 'Two braids', 'Crown braid', 'Crown and long', 'Warrior braids', 'Bun', 'Two buns', 'Ponytail', 'Long', 'Wavy', 'Half up', 'Swept back', 'Short', 'Fringe', 'Curly', 'Messy', 'Shaved side', 'Linen cap'],
};
export const BEARDS = ['None', 'Stubble', 'Moustache', 'Handlebar', 'Goatee', 'Circle beard', 'Chin strap', 'Sideburns', 'Mutton chops', 'Short', 'Bushy', 'Long', 'Forked', 'Braided', 'Two braids', 'Wizard'];
export const MARKS = ['None', 'Freckles', 'Beauty mark', 'Rosy cheeks', 'Scar', 'War paint'];
export const EYES = [['Brown', '#5f3a1c'], ['Hazel', '#8d6b2a'], ['Amber', '#c07f1d'], ['Green', '#4b8440'], ['Blue', '#3b7cb0'], ['Grey', '#7f8e95']];

export function hero({ uid = 'h1', sex = 'm', style = 'story', skin = '#dcae86', hair = '#5a3a20', eyes = EYES[0][1], cut = 0, beard = 0, mark = 0, gear = 0, cloth = {} } = {}) {
  N = 0; // the same hero always gets the same ids, so the server's drawing matches the browser's
  const S = LOOKS[style], id = uid, ink = S.ink;
  const C = { shirt: '#e3d6b8', hose: '#6a5237', boot: '#4a2f1a', belt: '#5a3820', dress: '#7c3b2c', scarf: '#8e2f25', leather: '#6b4426', ...cloth };
  const W = sex === 'f', drawn = false;
  /** One solid piece: colour, a shadow on the right, light from the left, folds, outline. */
  const piece = (d, fill, { folds = [], lights = [], line = S.line, depth = 1, over = '', glow = '' } = {}) => {
    const c = `${id}c${++N}`, blur = S.soft ? ` filter="url(#${id}b)"` : '', all = `${around(d)}${d}`, k = Math.min(1, depth + 0.25);
    const edge = (dx, dy, col, o) => `<path d="${all}" fill-rule="evenodd" fill="${col}" opacity="${o}" transform="translate(${num(dx)} ${num(dy)})"${blur}/>`;
    return `<g${S.lit ? ` filter="url(#${id}lit)"` : ''}><clipPath id="${c}"><path d="${d}"/></clipPath>${glow ? `<path d="${d}" fill="none" stroke="${glow}" stroke-width="14" opacity=".75" filter="url(#${id}glow)"/>` : ''}<path d="${d}" fill="${fill}"/>${over ? `<path d="${d}" fill="url(#${id}${over})"/>` : ''}<g clip-path="url(#${c})">
      ${edge(-S.shift * k * (fill === skin ? 0.8 : 1), -S.shift * 0.5 * k, '#1a0d08', fill === skin ? S.shade * 0.72 : S.shade)}${S.light ? edge(S.shift * 0.5 * k, S.shift * 0.45 * k, '#fff2d0', S.light) : ''}
      ${folds.map((f) => `<path d="${f}" fill="none" stroke="#1a0d08" stroke-width="${S.soft ? 8 : 5}" stroke-linecap="round" opacity="${S.shade * 0.7}"${blur} transform="translate(3 1)"/>${S.line > 1 ? `<path d="${f}" fill="none" stroke="${ink}" stroke-width="${S.line * 0.55}" stroke-linecap="round" opacity=".8"/>` : ''}`).join('')}
      ${lights.map((f) => `<path d="${f}" fill="none" stroke="#fffdf4" stroke-width="${S.soft ? 8 : 5}" stroke-linecap="round" opacity="${style === 'dark' ? 0.5 : 0.8}"${blur}/>`).join('')}
      ${S.hatch && fill !== skin ? `<path d="${all}" fill-rule="evenodd" fill="url(#${id}hatch)" opacity="${S.hatch}" transform="translate(${num(-S.shift * 1.7 * k)} ${num(-S.shift * 0.7 * k)})"/>` : ''}${S.rim ? edge(-3.6 * k, 0.5, S.rim, 0.75) : ''}</g>
      ${line ? `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${num(line)}" stroke-linejoin="round"/>` : ''}</g>`;
  };
  const shine = (d, w, o) => `<path d="${d}" fill="none" stroke="#ffdca0" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;
  const pen = (d, w = 1.6, o = 0.85, col = ink) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
  const trim = (d, w = 4) => pen(d, w + Math.max(1.6, S.line * 0.8), 1) + pen(d, w, 1, '#d9a83c');
  const balls = (a) => a.map(([x, y, r]) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`).join('');
  const strands = (a) => a.map((d) => pen(d, 1.1, 0.5) + (shine(d, 2, 0.16))).join('');
  const H = { depth: 0.5 };

  // ---- head: turned a little to the viewer's left ----
  const jaw = W ? 'M166 84C164 112 170 128 182 141C190 149 199 150 207 143C221 133 232 118 234 92C236 62 226 44 200 43C176 43 167 60 166 84Z'
    : 'M162 80C160 108 162 122 168 135C174 146 184 153 196 153.5C209 153 220 147 227 135C234 122 236 108 236 90C238 60 226 41 199 41C174 41 163 56 162 80Z';
  // ---- hair that grows out of the skin: no outline on the face, fine strands along the hairline, a soft shadow under it ----
  const inner = bend(jaw, ([x, y]) => [199 + (x - 199) * 0.95, 97 + (y - 97) * 0.97]), faceLine = trace(inner), dark = parseInt(hair.slice(1, 3), 16) < 90;
  const clips = `<clipPath id="${id}face"><path d="${jaw}"/></clipPath><clipPath id="${id}out"><path d="M-99 -99H499V999H-99Z${inner}" clip-rule="evenodd"/></clipPath>`;
  /** Fills the gaps between two strands that run the same way. */
  const between = (a) => a.flatMap((d, i) => { const e = a[i + 1], L = (v) => v.replace(/[-\d. ]+/g, ' '), N1 = (v) => v.match(/-?\d+\.?\d*/g).map(Number); if (!e || L(d) !== L(e)) return []; const p = N1(d), q = N1(e); return [0.33, 0.67].map((u) => { let k = 0; return d.replace(/-?\d+\.?\d*/g, () => { const v = num(p[k] + (q[k] - p[k]) * u); k++; return v; }); }); });
  const grain = (d, step = 4.5) => { const line = trace(d, 3), xs = line.map((p) => p.x), ys = line.map((p) => p.y); let a = '', b = '', n = 0; for (let y = Math.min(...ys); y < Math.max(...ys); y += step * 1.7) for (let x = Math.min(...xs); x < Math.max(...xs); x += step) { n++; const px = x + rnd(n) * step, py = y + rnd(n + 500) * step; if (!inside(line, px, py)) continue; const s1 = `M${num(px)} ${num(py)}q${num((198 - px) * 0.03 + rnd(n + 90) * 2 - 1)} 5 ${num((198 - px) * 0.1)} ${num(8 + rnd(n + 40) * 5)}`; if (n % 2) a += s1; else b += s1; } return pen(a, 0.9, dark ? 0.75 : 0.42) + pen(b, 0.9, dark ? 0.2 : 0.3, '#ffdca0'); };
  const dots = (d, step = 4) => { const line = trace(d, 3); let a = '', n = 0; for (let y = 40; y < 158; y += step) for (let x = 158; x < 240; x += step) { n++; const px = x + rnd(n) * 3, py = y + rnd(n + 300) * 3; if (inside(line, px, py) && inside(faceLine, px, py)) a += `M${num(px)} ${num(py)}l${num((198 - px) * 0.02)} 2`; } return pen(a, 1, 0.5, hair) + pen(a, 0.7, 0.28); };
  /** Hair so short that the skin shows through. */
  const stubbly = (d, o) => `<g clip-path="url(#${id}face)"><path d="${d}" fill="${hair}" opacity="${o}" filter="url(#${id}s)"/></g>${dots(d)}`;
  const hairy = (d, flow = [], { depth = 0.5, len = 4.5, back = '', beard: isBeard = false, along = false, curls = false } = {}) => {
    const c = `${id}c${++N}`, root = trace(d, isBeard ? 1.5 : 1.8).filter((p) => inside(faceLine, p.x, p.y)); let a = '', b = '';
    root.forEach((p, i) => { const l = len * (0.35 + rnd(i + d.length) * 0.9), lean = (rnd(i * 3 + 7) - 0.5) * 3, w = 1.1, way = p.ty > 0 ? 1 : -1, tip = along ? [p.x + p.nx * l * 0.3 + p.tx * way * l * 1.9, p.y + p.ny * l * 0.3 + p.ty * way * l * 1.9] : [p.x + p.nx * l * 0.75 + p.tx * lean, p.y + p.ny * l * 0.75 + p.ty * lean + l * (isBeard ? 0.35 : 0.3)], q = `M${num(p.x - p.nx * 5 + p.tx * w)} ${num(p.y - p.ny * 5 + p.ty * w)}Q${num(p.x + p.nx * l * 0.4 + p.tx * w)} ${num(p.y + p.ny * l * 0.4 + p.ty * w)} ${num(tip[0])} ${num(tip[1])}Q${num(p.x - p.tx * w)} ${num(p.y - p.ty * w)} ${num(p.x - p.nx * 5 - p.tx * w)} ${num(p.y - p.ny * 5 - p.ty * w)}Z`; a += q; if (i % 4 === 1) b += `M${num(p.x - p.nx * 3 - (along ? p.tx * way * 4 : 0))} ${num(p.y - p.ny * 3 - (along ? p.ty * way * 4 : 0))}L${num(tip[0])} ${num(tip[1])}`; });
    const rim = `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${num(S.line * (isBeard ? 0.75 : 0.95))}" stroke-linejoin="round" clip-path="url(#${id}out)"/>`;
    return `<g clip-path="url(#${id}face)"><path d="${d}" fill="none" stroke="#3a1c0c" stroke-width="7" opacity="${isBeard ? 0.14 : 0.32}" filter="url(#${id}s)" transform="translate(0 ${isBeard ? 0 : 2})"/></g>` + piece(d, hair, { depth, line: 0 })
      + `<clipPath id="${c}"><path d="${d}"/></clipPath><g clip-path="url(#${c})">${isBeard ? grain(d) : pen(curls ? '' : between(flow).join(''), 0.8, dark ? 0.5 : 0.32) + flow.map((f) => pen(f, 1.1, 0.5) + shine(f, 2, curls ? 0.1 : dark ? 0.2 : 0.16)).join('')}</g>`
      + (a ? `<path d="${a}" fill="${hair}"/>${pen(b, 0.7, dark ? 0.3 : 0.22)}` : '')
      + (back ? `<clipPath id="${c}k"><path d="M-99 -99H499V999H-99Z${back}" clip-rule="evenodd"/></clipPath><g clip-path="url(#${c}k)">${rim}</g>` : rim);
  };
  const ear = piece('M232 88C240 82 246 90 243 101C241 111 235 117 230 113Z', skin, { depth: 0.3, line: S.line * 0.8 });
  const eye = (x, y, w) => { const h = W ? 7.4 : 5.6; return `${S.socket ? `<ellipse cx="${x}" cy="${y - 2}" rx="${w + 4}" ry="8" fill="#1a0d08" opacity="${S.socket}" filter="url(#${id}s)"/>` : ''}<path d="M${x - w} ${y + 1.5}Q${x - 2} ${y - h} ${x + w} ${y}Q${x} ${y + 5} ${x - w} ${y + 1.5}Z" fill="#f3e8d2"/><circle cx="${x - 0.4}" cy="${y - 0.3}" r="${W ? 4 : 3.6}" fill="${eyes}" stroke="#201006" stroke-width="1"/><circle cx="${x - 0.4}" cy="${y - 0.3}" r="1.6" fill="#120904"/><circle cx="${x - 2.3}" cy="${y - 1.7}" r="1" fill="#fff"/>
    ${pen(`M${x - w - 1} ${y + 2}Q${x - 2} ${y - h - 1} ${x + w + 1.5} ${y - 0.5}`, W ? 2.8 : 2.6, 1)}${W ? pen(`M${x + w} ${y - 1}l4 -3.5`, 1.8) : ''}${pen(`M${x - w + 2} ${y + 4}Q${x} ${y + 6.5} ${x + w - 1} ${y + 3}`, 0.8, 0.5)}`; };
  const big = (x, cx) => (S.body === 'small' ? bendAll(x, ([a, b]) => [cx + (a - cx) * 1.3, 91 + (b - 91) * 1.45]) : x);
  const browD = W ? 'M168 81.5Q178 74 191 78Q191 80.5 189 80.5Q178 77.5 168 81.5ZM202 80.5Q202 78 204 77.5Q215 72.5 228 79Q215 76 202 80.5Z' : 'M166 83Q177 74.5 190 78.5Q193 80 192 83Q178 80 166 83ZM201 83Q200 80 203 78.5Q216 73.5 230 82Q216 78.5 201 83Z';
  const brow = `<path d="${browD}" fill="${hair}" stroke="${hair}" stroke-width="${W ? 0.6 : 1.2}" stroke-linejoin="round"/>` + pen(W ? 'M172 79l3 -1.5M179 77.5l3 -.5M186 79l3 0M207 78.5l3 -1M214 76.5l3 0M221 77.5l3 1' : 'M170 81l4 -2.5M177 79l4 -1.5M184 79.5l4 -.5M205 81l3 -2M211 79l4 -1.5M218 78l4 .5M224 79.5l3 1.5', 0.8, 0.4);
  const blush = W && mark === 3 ? 1 : 0.55;
  const mouth = (W ? `<path d="M182 127Q188 122 192 124Q197 122 205 126Q197 134 191 133Q186 133 182 127Z" fill="${style === 'print' ? '#5a3a28' : '#a9493b'}"/>${pen('M182 127Q192 129 205 126', 1.2, 0.8)}` : `<path d="M181 128Q192 124 206 127Q197 134 191 133Q185 133 181 128Z" fill="#9b5a44" opacity="${drawn ? 0.5 : 1}"/>${pen('M179 127Q192 130 208 126', 1.5, 0.85)}`);
  const face = piece(jaw, skin, { depth: 0.9 })
    + `<g filter="url(#${id}s)" opacity="${0.45}"><path d="M196 88Q199 104 202 112Q195 118 190 115" fill="none" stroke="#7a4326" stroke-width="6"/><ellipse cx="${W ? 219 : 221}" cy="112" rx="9" ry="7" fill="${W ? '#c4503a' : '#a85f41'}" opacity="${blush}"/><ellipse cx="175" cy="112" rx="6" ry="6" fill="${W ? '#c4503a' : '#a85f41'}" opacity="${blush}"/><path d="M180 137Q192 142 204 136" fill="none" stroke="#7a4326" stroke-width="5" opacity=".6"/></g>`
    + big(eye(180, 91, W ? 8.6 : 8), 180) + big(eye(214, 91, W ? 9.6 : 9), 214) + brow + pen(W ? 'M192 100Q190 106 188 111Q189 116 197 115' : 'M191 99Q188 106 185 111Q186 118 198 116', 2, 0.85) + mouth;
  const marks = !W ? '' : [
    '',
    [[170, 106], [175, 103], [180, 107], [176, 111], [185, 104], [202, 105], [208, 103], [213, 108], [219, 104], [224, 109], [207, 111], [195, 101], [190, 99]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.15" fill="#8a4a26" opacity=".75"/>`).join(''),
    '<circle cx="212" cy="122" r="1.9" fill="#3a1d10"/>', '',
    pen('M220 72L216 84M214.5 99L211 112', 2.6, 0.8, '#b0604a') + pen('M217 78l4 1.5M212 105l4 1.5', 1.2, 0.7, '#8a4030'),
    `<g fill="none" stroke="#2c4a78" stroke-width="5" stroke-linecap="round" opacity=".85"><path d="M169 105L184 110M170 113L182 117M205 109L229 102M207 117L226 111"/></g>`,
  ][mark];

  // ---- beards ----
  const CHEEK = '236 82C234 92 233 104 228 112C223 119 218 121 214 121Q194 115 178 121C171 119 167 108 166 98C165 90 164 82 163 76Z';
  const beardy = (d, o) => hairy(d, [], { beard: true, depth: 0.35, len: 3, ...o });
  const full = `M163 76C160 108 162 122 168 135C174 146 184 154 196 155C209 154.5 220 148 227 135C234 122 236 108 ${CHEEK}`;
  const tacheD = 'M172 125C176 119 186 115 195 119C204 114 215 117 221 123C215 129 204 128 196 123.5C188 128 178 130 172 125Z';
  const tache = beardy(tacheD, { len: 1.5 });
  /** A beard all round the mouth: the lips show, and the moustache lies over the top one. */
  const around2 = (d) => beardy(d) + mouth + tache;
  const plait = (x, y1, y2, w = 5) => piece(`M${x - w} ${y1}Q${x - w - 2} ${(y1 + y2) / 2} ${x - w + 1} ${y2}L${x} ${y2 + 10}L${x + w - 1} ${y2}Q${x + w + 2} ${(y1 + y2) / 2} ${x + w} ${y1}Z`, hair, { depth: 0.25, line: S.line * 0.8 }) + pen(Array.from({ length: Math.floor((y2 - y1) / 11) }, (_, i) => `M${x - w} ${y1 + 4 + i * 11}L${x} ${y1 + 9 + i * 11}L${x + w} ${y1 + 4 + i * 11}`).join(''), 1.3, 0.7) + trim(`M${x - w} ${y2 - 3}H${x + w}`, 3.4);
  const burnL = 'M163 74C160 100 161 118 166 132C169 137 175 136 177 131C173 122 170 110 168 98C166 88 165 80 163 74Z', burnR = 'M236 80C236 108 234 122 228 133C224 138 217 136 217 130C223 121 229 108 231 95C233 88 235 84 236 80Z';
  const beards = W ? '' : [
    () => '',
    () => stubbly(full, 0.3) + mouth,
    () => tache,
    () => beardy('M195 119C186 113 177 117 172 122C168 125 166 121 168 116C161 123 164 134 174 132.5C184 131 190 128 196 123.5C203 128 209 131 217 131.5C228 132 232 122 225 115C226 121 223 124 219 121.5C213 116 204 114 195 119Z', { len: 0.8 }),
    () => beardy('M187 139C192 136 201 136 206 139C208 147 204 155 197 161C190 156 185 147 187 139Z', { len: 1.4 }) + tache,
    () => around2('M172 123C180 115 188 116 195 118C204 114 214 116 220 123C224 134 215 152 197 159C180 152 169 136 172 123Z'),
    () => beardy('M163 76C160 108 162 122 168 135C174 146 184 154 196 155C209 154.5 220 148 227 135C234 122 236 108 236 82C232 92 231 108 225 122C219 135 209 144 196 145C184 144 177 136 173 126C169 112 168 90 163 76Z'),
    () => beardy(burnL, { len: 2 }) + beardy(burnR, { len: 2 }),
    () => beardy('M163 74C160 108 162 122 168 135C171 141 176 146 180 148C181 141 183 134 187 129C184 125 190 125 195 123.5C201 126 204 126 208 129C211 135 212 141 214 148C220 145 224 141 227 135C234 122 236 108 236 80C232 92 231 104 226 111C221 119 216 120 211 119Q195 114 181 119C173 117 170 106 168 96C167 88 165 80 163 74Z') + tache,
    () => around2(full),
    () => around2(`M163 76C156 98 155 112 157 126C152 138 158 150 165 156C169 168 182 169 189 175Q196 182 204 175C213 172 225 168 228 157C238 149 243 138 238 125C241 110 240 96 ${CHEEK}`),
    () => around2(`M163 76C160 110 162 138 170 162C177 188 190 208 198 213C208 206 221 184 226 162C234 138 238 108 ${CHEEK}`),
    () => around2(`M163 76C160 110 162 140 168 160C172 178 180 194 185 202C190 190 193 178 196 166C200 178 206 192 212 202C218 190 223 176 226 160C234 138 238 108 ${CHEEK}`),
    () => plait(196, 146, 206, 8) + around2(full),
    () => plait(184, 144, 196) + plait(209, 144, 196) + around2(full),
    () => around2(`M163 76C158 118 158 156 167 186C174 218 188 248 199 268C211 246 224 214 229 184C236 152 238 112 ${CHEEK}`),
  ][beard]();

  // ---- hair: [behind the shoulders, over the head, over the shoulders] ----
  const tie = (x, y) => piece(`M${x - 8} ${y - 4}L${x + 8} ${y - 6}L${x + 9} ${y + 4}L${x - 7} ${y + 6}Z`, '#8e2f25', { depth: 0.2 });
  /** A plait with rounded sides that follows a curve, thinner towards the end. */
  const rope = (path, w = 10, gap = 13) => {
    const c = trace(path, 2), n = Math.floor((c.length * 2) / gap), at = (o, y) => { const p = c[Math.max(0, Math.min(c.length - 1, Math.round(y / 2)))], k = 1 - (0.35 * y) / (c.length * 2); return `${num(p.x - p.ty * o * k)} ${num(p.y + p.tx * o * k)}`; };
    let l = `M${at(-w, 0)}`, rr = '', v = ''; for (let i = 0; i < n; i++) { l += `Q${at(-w * 1.35, (i + 0.5) * gap)} ${at(-w * 0.86, (i + 1) * gap)}`; rr = `Q${at(w * 1.35, (i + 0.5) * gap)} ${at(w * (i ? 0.86 : 1), i * gap)}` + rr; v += `M${at(-w * 0.9, i * gap + 1)}Q${at(-w * 0.2, (i + 0.5) * gap)} ${at(0, (i + 1.1) * gap)}M${at(w * 0.9, i * gap + 1)}Q${at(w * 0.5, (i + 0.6) * gap)} ${at(0, (i + 1.1) * gap)}`; }
    const e = c[c.length - 1], d = `${l}L${at(w * 0.86, n * gap)}${rr}Z`;
    return piece(`M${num(e.x - 6)} ${num(e.y - 4)}C${num(e.x - 8)} ${num(e.y + 10)} ${num(e.x - 3)} ${num(e.y + 18)} ${num(e.x)} ${num(e.y + 24)}C${num(e.x + 5)} ${num(e.y + 16)} ${num(e.x + 8)} ${num(e.y + 8)} ${num(e.x + 6)} ${num(e.y - 4)}Z`, hair, { depth: 0.3, line: S.line * 0.8 }) + hairy(d, [], { back: wBackD, depth: 0.4 }) + pen(v, 1.7, 0.75) + tie(e.x, e.y);
  };
  /** Hair behind the head stays inside the hair on top, so there is only one outline. */
  const under = (d) => bend(d, ([x, y]) => [201 + (x - 201) * lerp([[70, 0.9], [112, 1], [999, 1]], y), y < 95 ? 95 - (95 - y) * 0.86 : y]);
  const wBackD = under('M158 92C146 54 164 26 200 25C240 24 256 58 246 96C248 120 244 142 232 156C222 160 212 156 204 152L176 152C164 148 158 120 158 92Z');
  const longD = under('M160 88C148 48 168 23 201 23C244 22 260 58 252 106C258 146 264 180 256 206C250 214 246 208 242 214C236 204 228 206 222 190L178 190C172 204 166 202 160 212C156 204 150 208 146 198C142 166 154 124 160 88Z');
  const wavyD = under('M158 84C146 46 168 22 201 22C246 21 262 58 252 96C264 108 250 124 259 138C270 152 254 168 260 186C254 204 240 198 232 206C228 196 224 190 222 184L178 184C174 196 168 192 164 204C154 198 144 202 144 186C152 168 136 154 145 138C154 124 140 110 152 98Z');
  const wBack = hairy(wBackD, ['M164 100C164 122 168 138 176 150', 'M240 100C242 122 238 142 228 154'], { depth: 0.6 });
  const longBack = hairy(longD, ['M160 110C152 140 148 170 152 202', 'M168 120C162 150 160 176 164 204', 'M238 120C246 150 248 180 240 206', 'M248 112C254 144 258 176 252 204'], { depth: 0.7 });
  const wavyBack = hairy(wavyD, ['M156 108C142 124 164 142 150 158C142 172 156 180 152 196', 'M166 112C154 130 172 146 162 164C156 176 168 184 164 198', 'M238 112C250 130 234 146 244 164C250 176 238 184 242 198', 'M250 108C262 124 244 142 256 158C264 172 250 180 254 196'], { depth: 0.7 });
  const wFront = (b) => hairy('M162 102C152 60 168 27 201 26C240 25 254 62 243 108C240 112 237 106 235 94C232 72 220 58 203 48C194 64 178 72 170 83C166 89 166 96 162 102Z', ['M203 46C186 46 170 60 165 84', 'M200 40C180 42 164 58 163 88', 'M196 33C174 38 160 60 161 90', 'M204 46C224 52 238 72 240 98', 'M206 39C230 44 243 68 242 100', 'M206 31C234 36 250 66 244 102'], { back: b, along: true });
  const swept = (b = '') => hairy('M163 80C158 42 176 27 202 26C238 26 254 58 244 98C241 104 237 100 235 90C234 72 226 57 212 51C194 46 174 56 163 80Z', ['M168 66C176 44 192 34 212 32', 'M174 58C184 44 200 38 220 38', 'M186 52C198 42 214 42 230 48', 'M200 48C216 46 232 56 239 76', 'M216 52C230 60 238 76 241 94'], { back: b, along: true });
  const buzz = 'M161 92C158 50 176 40 199 40C228 40 240 60 237 96C233 84 232 72 222 62C206 55 184 55 172 64C166 72 164 82 161 92Z';
  const scalp = stubbly(buzz, 0.42);
  /** Curls: a bumpy edge and small rings inside. */
  const bumpy = (p, k = 0.3) => p.reduce((d, a, i) => { const b = p[(i + 1) % p.length], dx = b[0] - a[0], dy = b[1] - a[1]; return `${d}C${num(a[0] + dy * k * 1.5)} ${num(a[1] - dx * k * 1.5)} ${num(b[0] + dy * k * 1.5)} ${num(b[1] - dx * k * 1.5)} ${b[0]} ${b[1]}`; }, `M${p[0][0]} ${p[0][1]}`) + 'Z';
  const rings = (a) => a.map(([x, y], i) => { const q = 4.6 + rnd(i) * 2, m1 = i % 2 ? 1 : -1; return `M${x - q * m1} ${y + 2}C${num(x - q * m1)} ${num(y - q)} ${num(x + q * m1)} ${num(y - q)} ${num(x + q * m1)} ${y}C${num(x + q * m1)} ${num(y + q * 0.9)} ${num(x - q * 0.3 * m1)} ${num(y + q * 0.9)} ${num(x - q * 0.3 * m1)} ${y}`; });
  const CROWN = [[160, 94], [154, 78], [156, 60], [165, 44], [179, 32], [196, 25], [214, 25], [231, 33], [243, 46], [249, 62], [248, 80], [244, 98], [236, 92], [235, 78], [227, 66], [215, 60], [201, 61], [188, 60], [176, 66], [168, 77]];
  const CURLS = [[164, 74], [168, 58], [178, 46], [191, 38], [206, 36], [221, 41], [233, 52], [240, 66], [241, 82], [183, 56], [196, 51], [211, 50], [224, 57]];
  const curly = hairy(bumpy(CROWN), rings(CURLS), { depth: 0.4, curls: true });
  const curlBackD = bumpy([[158, 96], [149, 112], [145, 130], [142, 150], [143, 170], [150, 186], [164, 193], [178, 188], [222, 186], [236, 193], [251, 188], [260, 172], [261, 152], [257, 132], [253, 112], [246, 94], [200, 60]].reverse(), 0.3);
  const curlBack = hairy(curlBackD, rings([[156, 112], [152, 130], [151, 150], [153, 170], [164, 180], [164, 156], [166, 134], [246, 112], [250, 130], [252, 150], [250, 170], [239, 180], [240, 158], [240, 136]]), { depth: 0.6, curls: true });
  const locks = hairy('M224 118C244 144 258 190 251 240C248 258 242 268 236 276C236 262 230 258 231 244C234 214 228 182 216 150Z', ['M230 138C246 170 250 206 244 250', 'M226 146C238 176 242 208 238 248']) + hairy('M176 118C158 146 148 192 153 236C155 252 160 264 168 272C167 260 174 254 172 242C168 212 176 182 188 154Z', ['M170 138C160 170 156 204 162 246', 'M178 146C168 174 162 208 168 246']);
  const braid = rope('M221 120C248 150 254 208 246 262');
  const bun = hairy('M199 24C197 10 205 1 216 1C229 0 237 10 234 22C230 34 204 36 199 24Z', ['M203 20C206 8 220 4 230 12', 'M204 26C210 14 222 12 232 20', 'M210 30C216 22 226 20 232 25'], { depth: 0.4 });
  const crown = [[164, 66], [171, 52], [182, 41], [196, 35], [211, 35], [225, 42], [236, 54], [242, 69]].map(([x, y], i) => { const a = ((-62 + i * 18) * Math.PI) / 180; return bendAll(piece('M-11 0Q0 -10 11 0Q0 10 -11 0Z', hair, { depth: 0.25, line: S.line * 0.8 }) + pen('M-7 0Q0 -3 7 0', 0.9, 0.5), ([u, v]) => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]); }).join('');
  const tail = hairy('M214 42C252 28 276 62 272 110C270 150 264 188 247 216C246 204 240 204 241 192C240 168 246 150 243 126C241 98 232 74 214 60Z', ['M228 46C258 60 266 110 256 170', 'M226 54C252 72 258 120 250 184', 'M224 60C246 84 250 124 246 180']) + tie(224, 50);
  const lowTail = hairy('M222 86C252 92 264 118 261 148C260 172 254 192 244 206C243 194 238 194 240 180C243 164 242 150 238 138C234 122 228 112 220 104Z', ['M232 98C254 116 258 144 250 184', 'M230 104C248 122 250 150 246 186']) ;
  const messy = (b) => hairy('M160 98C154 92 152 84 155 77C149 73 150 65 154 60C152 51 158 43 166 42C168 33 177 28 186 30C192 23 204 21 211 26C219 21 230 26 233 34C243 36 249 44 247 53C254 59 254 68 249 75C252 85 249 94 243 100C240 101 237 97 236 89C236 80 233 72 228 66C225 73 219 78 211 80C213 74 213 70 211 66C205 75 195 81 184 82C187 76 188 72 187 67C181 74 175 78 169 80C165 86 164 93 160 98Z', ['M169 80C164 64 170 50 184 42', 'M178 74C176 58 184 46 198 38', 'M187 67C190 54 198 45 212 40', 'M200 76C202 58 210 48 224 42', 'M211 66C214 54 222 48 234 48', 'M228 66C236 64 242 66 246 72', 'M236 88C240 84 244 82 248 82'], { back: b });
  const plaits = plait(163, 82, 178) + plait(240, 84, 186);
  const twoBuns = [[166, 30], [236, 28]].map(([x, y]) => hairy(`M${x - 15} ${y + 2}C${x - 17} ${y - 12} ${x - 6} ${y - 17} ${x + 2} ${y - 16}C${x + 14} ${y - 15} ${x + 18} ${y - 4} ${x + 14} ${y + 6}C${x + 8} ${y + 18} ${x - 12} ${y + 16} ${x - 15} ${y + 2}Z`, [`M${x - 11} ${y}C${x - 8} ${y - 10} ${x + 6} ${y - 12} ${x + 11} ${y - 2}`, `M${x - 8} ${y + 6}C${x - 4} ${y - 4} ${x + 6} ${y - 4} ${x + 10} ${y + 4}`], { depth: 0.4 })).join('');
  const short = hairy('M161 92C154 62 164 30 199 27C238 25 250 54 242 94C239 99 236 96 235 88C234 74 230 66 222 61C206 67 184 66 173 62C167 69 165 80 161 92Z', ['M168 70C166 52 176 40 194 34', 'M176 63C176 48 188 38 204 34', 'M188 65C190 50 202 41 216 38', 'M200 66C204 53 214 45 226 44', 'M212 65C218 56 226 51 235 53', 'M226 64C232 62 238 66 240 74']);
  const longFront = (b) => hairy('M162 106C150 62 164 27 201 25C242 23 258 62 247 110C243 118 239 110 236 94C232 72 220 60 204 50C190 60 174 68 169 82C166 90 166 98 162 106Z', ['M204 48C188 46 172 58 166 82', 'M200 41C180 42 164 58 163 88', 'M196 33C174 37 158 58 160 92', 'M206 48C226 54 238 74 241 100', 'M208 41C232 46 245 72 244 104', 'M208 32C238 38 252 70 247 106'], { back: b, along: true });
  const fringe = hairy('M161 108C148 56 168 25 201 25C242 24 258 60 244 112C240 110 237 102 235 92C234 86 233 82 230 79Q200 86 171 78C168 84 167 94 161 108Z', ['M172 80C168 58 180 40 200 33', 'M182 82C180 60 190 44 202 33', 'M192 84C192 62 198 46 204 33', 'M204 84C206 62 206 46 206 33', 'M216 82C218 60 214 44 208 33', 'M227 80C232 60 224 42 210 33', 'M240 92C246 68 236 46 214 32'], { back: wBackD });
  const bowl = hairy('M159 100C149 50 170 26 201 25C240 24 256 54 244 104C240 104 237 98 236 90C235 84 234 80 231 76Q200 83 169 75C166 82 165 92 159 100Z', ['M170 78C166 56 180 40 200 32', 'M181 80C178 58 190 44 202 32', 'M192 81C192 60 198 46 204 32', 'M204 81C206 60 206 46 206 32', 'M216 80C219 58 214 44 208 32', 'M228 78C233 58 224 42 210 32', 'M240 90C246 66 236 46 214 31']);
  const cap = swept() + piece('M160 108C148 58 168 25 200 24C242 23 258 60 245 112C242 132 234 146 224 155L215 149C228 132 236 112 233 88C226 64 188 58 171 78C165 88 165 104 168 120C171 132 176 140 184 147L178 152C168 142 162 126 160 108Z', '#e9dfc6', { ...H, folds: ['M170 66C184 48 218 46 236 72', 'M240 84C243 106 238 128 228 142'] }) + pen('M181 150Q200 162 220 152', 3.6, 1) + pen('M181 150Q200 162 220 152', 2, 1, '#e9dfc6') + pen('M198 158q-8 8 -5 17M202 158q8 8 8 16', 3.2, 1) + pen('M198 158q-8 8 -5 17M202 158q8 8 8 16', 1.8, 1, '#e9dfc6');
  /** Each: behind the shoulders, over the head, over the shoulders but under the chin, and what still shows inside a hood. */
  const styles = W ? {
    Braid: () => [wBack, wFront(wBackD), braid], 'Two braids': () => [wBack, wFront(wBackD), braid + rope('M180 120C154 148 144 206 152 260')], 'Crown braid': () => [wBack, wFront(wBackD) + crown, ''], 'Crown and long': () => [longBack, wFront(longD) + crown, locks], 'Warrior braids': () => [longBack, plaits + wFront(longD), ''],
    Bun: () => ['', bun + swept(), '', swept()], 'Two buns': () => ['', twoBuns + swept(), '', swept()], Ponytail: () => [tail, swept(), '', swept()], Long: () => [longBack, wFront(longD), locks], Wavy: () => [wavyBack, wFront(wavyD), ''], 'Half up': () => [longBack, bun + swept(longD), '', swept()], 'Swept back': () => [longBack, swept(longD), '', swept()],
    Short: () => [wBack, wFront(wBackD), ''], Fringe: () => [wBack, fringe, '', null], Curly: () => [curlBack, curly, '', null], Messy: () => [wBack, messy(wBackD), '', null],
    'Shaved side': () => ['', scalp + hairy('M172 66C174 34 208 19 233 31C258 45 264 84 256 122C254 144 248 160 240 174C238 164 232 164 233 154C238 134 240 116 236 97C233 80 224 67 210 60C198 56 184 58 172 66Z', ['M178 60C188 40 216 34 236 48', 'M188 56C206 42 234 52 244 84', 'M200 54C224 48 246 70 248 108', 'M214 58C236 66 248 92 246 130', 'M232 76C246 98 248 130 240 160'], { along: true }), '', ''], 'Linen cap': () => ['', cap, '', swept()],
  } : {
    Short: () => ['', short, '', null], 'Side parting': () => ['', hairy('M161 94C150 58 166 28 202 26C241 25 254 56 243 96C240 101 236 97 235 88C233 74 226 66 216 62C202 64 188 62 179 55C173 63 166 76 161 94Z', ['M177 45C192 34 214 32 236 48', 'M178 48C196 42 216 42 240 64', 'M182 52C200 50 220 52 240 78', 'M196 58C212 56 228 62 239 88', 'M174 48C166 58 162 70 162 86', 'M172 42C162 52 158 66 160 84'], { along: true }), '', null],
    'Bowl cut': () => ['', bowl, '', null], Curly: () => ['', curly, '', null], Messy: () => ['', messy(''), '', null], 'Swept back': () => ['', swept(), '', null], Long: () => [longBack, longFront(longD), '', short], Wavy: () => [wavyBack, longFront(wavyD), '', short], 'Half up': () => [longBack, bun + swept(longD), '', swept()], Ponytail: () => [lowTail, swept(), '', swept()], Topknot: () => ['', bun + swept(), '', swept()],
    'Warrior braids': () => [longBack, plaits + longFront(longD), '', short],
    'Shaved sides': () => ['', scalp + hairy('M169 70C158 46 170 23 200 20C234 17 251 40 240 74C237 68 233 63 226 61C208 58 186 61 169 70Z', ['M172 66C168 46 182 32 204 27', 'M182 63C182 47 196 36 216 32', 'M194 61C198 48 212 40 230 40', 'M208 60C214 52 226 47 239 52', 'M222 60C228 57 236 59 241 64'], { along: true }), '', ''],
    Quiff: () => ['', scalp + hairy('M170 70C158 48 162 18 190 9C218 0 252 12 250 44C249 58 245 66 240 75C237 68 232 63 225 61C208 58 187 61 170 70Z', ['M173 66C164 44 172 24 194 16', 'M182 63C176 42 188 24 212 18', 'M193 61C190 42 204 28 228 24', 'M205 60C206 44 220 34 240 34', 'M217 60C222 48 234 44 247 48', 'M229 62C234 56 242 56 246 60'], { along: true }), '', ''],
    Mohawk: () => ['', scalp + hairy(bend('M182 64C179 48 174 34 166 24C172 22 177 22 181 23C179 13 180 4 184 -4C188 0 191 4 193 8C195 -1 199 -8 205 -13C206 -7 207 -2 207 4C212 -3 218 -7 226 -9C224 -2 223 3 222 9C228 6 234 5 241 7C237 12 234 16 232 21C236 21 240 22 243 25C232 36 224 48 217 63C206 58 194 58 182 64Z', ([x, y]) => [200 + (x - 200) * (y < 50 ? 0.7 : 0.8), 64 - (64 - y) * 0.82]), ['M189 60C187 48 184 38 180 32', 'M194 59C194 42 191 28 189 16', 'M199 59C200 40 202 22 204 8', 'M205 59C208 42 211 28 217 12', 'M210 60C215 48 221 40 227 33']), '', ''],
    Monk: () => ['', hairy('M162 98C156 86 156 72 162 61C164 57 168 57 172 59Q200 69 229 58C234 56 239 58 241 64C246 78 246 92 242 101C239 98 237 92 236 86C235 80 234 77 231 75Q200 84 170 75C166 82 165 91 162 98Z', ['M164 92C158 78 160 66 166 58', 'M172 72C170 66 170 62 172 56', 'M182 75C180 69 181 65 182 60', 'M192 76C191 71 192 67 193 62', 'M203 76C204 71 204 67 204 62', 'M214 75C216 69 216 65 215 60', 'M225 72C228 66 228 62 226 56', 'M240 94C246 80 244 66 236 56']), '', null], Shaved: () => ['', scalp, '', scalp], Bald: () => ['', shine('M178 56Q190 47 206 50', 6, 0.35), '', ''],
  };
  const [backHair, topHair, frontHair, inHood] = styles[HAIRS[sex][cut]]();

  // ---- hands ----
  const hangHand = (x, y, fill = skin) => piece(`M${x - 11} ${y}C${x - 15} ${y + 16} ${x - 14} ${y + 30} ${x - 9} ${y + 42}C${x - 5} ${y + 54} ${x + 4} ${y + 56} ${x + 7} ${y + 44}C${x + 10} ${y + 34} ${x + 11} ${y + 30} ${x + 13} ${y + 34}C${x + 19} ${y + 32} ${x + 16} ${y + 14} ${x + 10} ${y}Z`, fill, { depth: 0.4, line: S.line * 0.85 }) + pen(`M${x - 4} ${y + 30}l2 20M${x + 2} ${y + 30}l1 18M${x + 9} ${y + 31}q-2 -8 -2 -12`, 1.1, 0.6);
  /** Gripping a sword that points down. */
  const fist = (x, y, fill) => piece(`M${x - 13} ${y}C${x - 19} ${y + 12} ${x - 18} ${y + 30} ${x - 8} ${y + 36}C${x + 4} ${y + 40} ${x + 17} ${y + 32} ${x + 17} ${y + 18}C${x + 17} ${y + 8} ${x + 14} ${y + 2} ${x + 11} ${y}Z`, fill, { depth: 0.4, line: S.line * 0.85 }) + pen(`M${x - 15} ${y + 14}H${x + 4}M${x - 16} ${y + 21}H${x + 4}M${x - 13} ${y + 29}H${x + 4}`, 1.2, 0.7);
  const neck = piece(W ? 'M184 136C185 158 181 166 168 174L200 196L232 174C221 166 219 152 220 128Z' : 'M177 136C178 158 172 167 158 174L200 200L242 174C229 166 226 150 226 126Z', skin, { depth: 1 });

  // ---- limbs in the man's shape, shared by his clothes and by everyone's armour ----
  const P = {
    legL: 'M138 432C136 500 138 556 142 600C138 650 140 700 146 752L182 752C190 700 192 650 188 604C194 556 200 500 202 446Z', legR: 'M200 440C204 500 212 556 220 602C224 650 232 700 240 748L276 742C276 690 274 640 264 596C268 540 270 490 264 432Z',
    bootL: 'M142 700C140 728 138 748 132 764C118 778 104 788 108 800C130 806 160 804 184 800C190 780 188 730 188 698Q164 708 142 700Z', bootR: 'M234 698C238 728 240 748 240 764C238 780 240 792 244 798C268 806 300 806 314 798C314 784 296 774 284 760C280 738 282 712 280 690Q256 704 234 698Z',
    armR: 'M134 188C112 198 104 224 102 256C96 290 92 318 92 344L122 350C130 322 138 296 144 268Z', foreR: 'M93 338C88 370 86 388 86 402L108 406C114 390 119 372 123 342Z',
    armL: 'M266 188C290 198 300 224 306 256C318 290 328 318 324 338C314 354 292 356 268 356L262 328C276 326 286 324 288 318C278 292 264 264 256 240Z',
    torso: 'M160 172C142 180 130 190 128 206C134 244 138 290 138 330C134 380 130 430 126 470C150 486 180 478 204 484C232 480 258 484 276 468C272 420 266 370 262 330C264 290 270 240 272 204C268 188 256 178 240 172Q202 206 160 172Z',
  };
  const kneeFolds = [['M150 596Q166 604 184 594', 'M146 618Q160 622 172 614', 'M152 480Q160 530 156 570'], ['M224 598Q242 606 262 590', 'M228 622Q240 624 254 614', 'M246 476Q252 530 248 566']];
  const legs = (hose, boot) => piece(P.legR, hose, { folds: kneeFolds[1] }) + piece(P.legL, hose, { folds: kneeFolds[0] }) + piece(P.bootR, boot, { depth: 0.7, folds: ['M240 726Q260 734 280 720', 'M244 752Q262 760 282 748'] }) + piece(P.bootL, boot, { depth: 0.7, folds: ['M144 730Q164 738 186 728', 'M140 752Q160 762 182 754'] });
  const beltAt = (y, col = C.belt) => piece(`M136 ${y}Q200 ${y + 16} 264 ${y - 2}L265 ${y + 17}Q200 ${y + 36} 135 ${y + 19}Z`, col, { depth: 0.25 }) + piece(`M186 ${y + 2}H210V${y + 28}H186Z`, '#b8923f', { depth: 0.2 }) + `<path d="M192 ${y + 8}H204V${y + 22}H192Z" fill="${col}"/>`;
  /** The same arm on the other side, hanging a little closer to the leg. */
  const other = (x) => bendAll(x, ([a, b]) => [400 - a - Math.max(0, b - 320) * 0.07, b]).replace(/(id="|#)(h\d+c\d+)/g, '$1$2o');
  const both = (x) => x + other(x);
  const sleeves = ['M286 296Q304 292 322 300', 'M280 280Q300 270 314 262', 'M276 214Q290 236 292 258'];
  const STEEL = style === 'glass' ? '#a9c4d6' : '#a4adb1', STEEL2 = style === 'glass' ? '#8fb0c6' : '#8a9498';
  /** A sword standing on its point, the hand resting on its pommel. */
  const sword = (grand) => piece(grand ? 'M86 506L106 506L104 770L96 798L88 770Z' : 'M89 506L103 506L101 776L96 796L91 776Z', grand ? '#d9f3fb' : '#cfd6d8', { depth: 0.02, folds: ['M96 512V770'], glow: grand ? '#4fc3f0' : '' }) + (grand ? pen('M92 534l8 8l-8 8M100 566l-8 8h8M92 598l4 10l4 -10M92 632h8l-8 10h8M96 668v14M92 675h8M92 706l8 10M100 706l-8 10', 2, 0.95, '#1d8fc0') : '') + piece('M91 440H101V496H91Z', '#4a2416', { depth: 0.1 }) + pen('M91 452L101 458M91 464L101 470M91 476L101 482', 1.6, 0.7, '#c9a45e') + piece(grand ? 'M56 490Q74 502 96 496Q118 502 136 490L138 502Q116 514 96 508Q76 514 54 502Z' : 'M68 494H124V505H68Z', grand ? '#d9a83c' : '#70777a', { depth: 0.15 }) + piece(balls([[96, 434, 10]]), grand ? '#d9a83c' : '#70777a', { depth: 0.15 });

  // ---- what is worn: behind everything, on the body, at the throat, over the head. All of it hides the hair. ----
  const lace = (x, ys) => pen(ys.map((y) => `M${x - 8} ${y}L${x + 8} ${y + 12}M${x + 8} ${y}L${x - 8} ${y + 12}`).join(''), 2.2, 0.95, '#e9d9b0');
  const OPEN = 'M221 151C234 144 242 128 243 106C249 64 232 33 203 31C173 33 153 64 160 104C162 128 169 146 180 153Q200 162 221 151Z';
  const gears = {
    1: () => {
      const G = '#4f6b3a', L = C.leather, cloak = '#2f4a30';
      return {
        behind: raw(piece('M76 118L112 100L168 226L132 246Z', '#6b4426', { depth: 0.4 }) + trim('M76 119L112 101', 4) + [[84, 110, -30], [95, 105, -22], [105, 101, -15]].map(([x, y, a], i) => { const dx = Math.sin((a * Math.PI) / 180), dy = -Math.cos((a * Math.PI) / 180), at = (t, o) => `${num(x + dx * t - dy * o)} ${num(y + dy * t + dx * o)}`; return pen(`M${at(-6, 0)}L${at(50, 0)}`, 3.6, 1) + piece(`M${at(16, 0)}L${at(24, 7)}L${at(48, 7)}L${at(42, 0)}L${at(48, -7)}L${at(24, -7)}Z`, ['#e9dfc6', '#a8332a', '#e9dfc6'][i], { depth: 0.15, line: S.line * 0.8 }); }).join('')
            + (() => { const bow = 'M304 34C292 50 296 72 306 92C340 200 290 350 150 432C128 444 108 450 90 448C78 446 74 456 80 464'; return pen(bow, 11 + S.line, 1) + pen(bow, 10, 1, '#8a5a2c') + pen(bow, 3, 0.5, '#d9a868'); })())
          + piece('M140 190C104 290 88 420 82 580Q200 622 320 576C310 420 292 290 260 190Z', cloak, { folds: ['M120 300Q104 440 106 586', 'M284 300Q298 440 296 584'] }),
        body: both(piece(P.foreR, G, { depth: 0.6 }) + piece(P.armR, G, { folds: ['M104 262Q122 270 142 262', 'M98 300Q116 308 134 300'] }) + hangHand(97, 402, L) + piece('M88 352L124 358L113 406L84 402Z', L, { depth: 0.35, folds: ['M90 368L119 374', 'M88 384L116 390'] })) + legs('#54422e', C.boot)
          + piece(P.torso, G, { folds: ['M150 372Q146 420 138 470', 'M184 376Q180 420 176 476', 'M226 376Q230 420 232 478', 'M250 372Q258 420 262 470'] })
          + piece('M156 186C146 206 142 226 142 250C142 290 142 320 138 352L172 372L200 358L230 372L264 350C260 320 258 290 260 250C260 226 256 206 246 186Q200 222 156 186Z', L, { folds: ['M170 210Q164 280 166 360', 'M234 210Q240 280 238 360'] }) + piece('M146 206L162 196L264 326L250 340Z', '#4a2c18', { depth: 0.2 }) + trim('M196 259L206 251', 9) + pen('M258 190L132 400', 3.4, 1) + pen('M258 190L132 400', 1.8, 1, '#e9dfc6')
          + beltAt(326) + piece('M142 352C134 368 134 392 146 398C160 402 172 396 172 380C172 366 168 358 164 352Z', '#7a5330', { depth: 0.4 })
          + piece('M146 178C114 178 94 200 94 236Q120 250 148 236C154 214 152 192 146 178Z', L, { depth: 0.5, folds: ['M98 216Q122 226 152 212'] }) + trim('M95 236Q120 250 148 236', 2.6) + piece('M256 178C288 178 308 200 308 236Q282 250 254 236C248 214 250 192 256 178Z', L, { depth: 0.5, folds: ['M304 216Q280 226 250 212'] }) + trim('M307 236Q282 250 254 236', 2.6),
        throat: `<path d="${OPEN}" fill="#1c130c"/>`,
        over: `<clipPath id="${id}open"><path d="${OPEN}"/></clipPath><g clip-path="url(#${id}open)">${peek}<path d="${OPEN}" fill="none" stroke="#120904" stroke-width="20" opacity=".5" filter="url(#${id}s)"/></g>` + piece(`M148 112C138 50 164 2 206 -4C250 4 268 52 254 114C252 136 262 158 276 186Q202 242 126 188C142 162 150 136 148 112Z${OPEN}`, cloak, { folds: ['M206 0Q214 14 208 28', 'M150 120Q152 150 140 180', 'M252 124Q250 150 262 180', 'M176 168Q190 190 198 212', 'M228 166Q216 188 206 210'] }) + piece('M190 198L202 190L214 198L209 214H195Z', '#d9a83c', { depth: 0.2 }),
      };
    },
    2: () => {
      const M = { over: 'mail' }, red = '#8e2f25', cream = '#e6d6ae', MAIL = '#8a9498';
      const coat = 'M166 178C150 184 146 194 146 210C148 250 148 290 144 330C140 390 134 440 128 506Q164 520 198 512L201 440L206 512Q244 520 274 504C268 440 264 390 258 330C254 290 254 250 256 210C256 194 250 184 236 178Q202 206 166 178Z';
      const shield = 'M240 268Q302 290 364 266C371 366 350 446 304 498C258 448 236 364 240 268Z';
      return {
        behind: '',
        body: sword(false) + piece(P.foreR, MAIL, { ...M, depth: 0.6 }) + piece(P.armR, MAIL, M) + fist(97, 402, C.leather) + legs(MAIL, C.boot)
          + piece('M138 590Q164 570 194 590Q200 608 188 626Q164 638 142 624Q132 608 138 590Z', STEEL, { depth: 0.4 }) + piece('M214 590Q242 568 270 586Q276 604 266 620Q246 636 222 624Q210 608 214 590Z', STEEL, { depth: 0.4 })
          + piece('M140 420C136 470 132 500 126 526Q200 552 278 522C272 490 268 450 262 420Z', MAIL, M) + piece(coat, red, { folds: ['M160 360Q156 430 146 500', 'M184 360Q182 430 176 506'] })
          + `<clipPath id="${id}coat"><path d="${coat}"/></clipPath><g clip-path="url(#${id}coat)"><path d="M201 170H290V530H201Z" fill="${cream}"/><path d="M290 170H262Q240 340 258 530H300Z" fill="#1a0d08" opacity="${S.shade}"/></g>` + pen('M226 360Q232 430 236 506M246 356Q254 430 262 496M201 198V512', Math.max(1.4, S.line * 0.6), 0.8) + pen(`${coat}`, S.line, 1)
          + beltAt(330) + piece(P.armL, MAIL, M)
          + [[0, 'M146 176C116 176 92 200 92 236Q120 252 148 236C154 214 152 192 146 176Z', 'M94 216Q120 226 151 212'], [1, 'M256 176C286 176 310 200 310 236Q282 252 254 236C248 214 250 192 256 176Z', 'M308 216Q282 226 251 212']].map(([, d, f]) => piece(d, STEEL, { depth: 0.6, folds: [f] })).join('')
          + piece(shield, red, { depth: 0.8 }) + `<clipPath id="${id}sh"><path d="${shield}"/></clipPath><path d="M302 250H390V540H302Z" fill="${cream}" clip-path="url(#${id}sh)"/>` + trim(shield, 5) + piece('M302 322L313 353L346 355L320 375L329 408L302 388L275 408L284 375L258 355L291 353Z', '#d9a83c', { depth: 0.3 }),
        throat: piece('M158 112C150 160 136 184 124 212Q200 250 278 212C264 184 250 160 244 112Z', MAIL, M),
        over: piece('M156 94C148 40 180 4 204 -2C232 4 258 42 247 94L236 92Q233 76 224 70L207 72L203 106L196 72L177 70Q167 77 165 94Z', STEEL, { depth: 0.6, lights: ['M182 24Q170 44 168 64'], folds: ['M204 0Q208 34 204 70'] }) + trim('M162 93Q165 76 177 69L196 71L203 104L207 71L224 69Q234 76 239 91', 3),
      };
    },
    3: () => {
      const red = '#8e1f1c', BLUE = '#63d2f7', plate = style === 'dark' ? '#5d6469' : STEEL, plate2 = style === 'dark' ? '#4a5054' : STEEL2;
      const lames = (y, n) => Array.from({ length: n }, (_, i) => `M130 ${y + i * 15}Q200 ${y + 20 + i * 15} 270 ${y + i * 15}`);
      const guard = (f) => bendAll(piece('M150 172C106 164 66 190 68 244C92 264 130 258 150 238C158 214 156 190 150 172Z', plate, { depth: 0.7, folds: ['M72 218Q108 232 154 212', 'M69 236Q106 250 152 228'], lights: ['M88 204Q100 186 126 180'] }) + trim('M69 245Q104 268 150 238', 4), f);
      const wing = (f) => bendAll(piece('M236 70C262 46 288 12 300 -16C308 12 304 34 294 52C304 48 312 46 320 46C312 66 298 80 282 88C290 88 296 90 300 92C284 108 258 108 240 98Z', '#e2b34a', { depth: 0.5, folds: ['M246 78Q276 50 298 4', 'M248 88Q278 76 308 56', 'M248 96Q270 96 288 94'] }), f).replace(/(id="|#)(h\d+c\d+)/g, '$1$2w');
      return {
        behind: piece('M146 178C104 226 78 420 58 752Q130 786 200 770Q282 786 350 750C328 420 300 226 256 178Z', red, { folds: ['M120 300C104 440 92 600 88 752', 'M290 300C304 440 320 600 324 752', 'M140 480C126 580 122 680 124 764', 'M274 480C284 580 290 680 290 764', 'M206 620V768'] }),
        body: sword(true) + piece(P.foreR, plate, { depth: 0.6 }) + piece(P.armR, plate, { lights: ['M108 250Q102 300 101 334'] }) + piece('M76 366Q102 378 128 368L118 404Q100 410 82 402Z', plate, { depth: 0.4 }) + trim('M77 367Q102 379 127 369', 3) + fist(97, 402, plate2) + piece('M86 340L106 322L128 336L126 358L106 370L88 360Z', plate, { depth: 0.35 }) + trim('M86 341L106 323L128 337', 2.8) + other(piece(P.foreR, plate, { depth: 0.6 }) + piece(P.armR, plate, { lights: ['M108 250Q102 300 101 334'] }) + piece('M76 366Q102 378 128 368L118 404Q100 410 82 402Z', plate, { depth: 0.4 }) + trim('M77 367Q102 379 127 369', 3) + hangHand(97, 402, plate2) + piece('M86 340L106 322L128 336L126 358L106 370L88 360Z', plate, { depth: 0.35 }) + trim('M86 341L106 323L128 337', 2.8))
          + piece(P.legR, plate, { lights: ['M222 480Q226 540 230 580', 'M234 640Q240 680 246 700'] }) + piece(P.legL, plate, { lights: ['M150 480Q150 540 152 580', 'M150 640Q150 680 154 700'] }) + piece(P.bootR, plate2, { depth: 0.6, folds: ['M242 738Q262 746 284 734', 'M244 756Q264 764 286 752', 'M250 776Q274 770 300 778'] }) + piece(P.bootL, plate2, { depth: 0.6, folds: ['M140 742Q162 750 188 740', 'M136 760Q160 768 186 758', 'M124 780Q150 774 176 780'] })
          + piece('M134 592L164 562L196 590Q202 610 188 630L164 644L140 628Q128 610 134 592Z', plate, { depth: 0.4 }) + piece('M212 590L242 558L274 586Q280 606 268 624L246 640L220 628Q206 610 212 590Z', plate, { depth: 0.4 }) + trim('M134 592L164 562L196 590', 3) + trim('M212 590L242 558L274 586', 3)
          + piece('M136 380C134 420 132 450 128 474Q200 500 274 472C270 450 268 420 264 380Z', plate2, { over: 'mail' })
          + piece('M142 326Q200 346 258 326L272 396Q200 420 128 396Z', plate, { depth: 0.7, folds: lames(344, 4), lights: ['M160 344L150 396'] }) + piece('M130 396Q160 412 192 410L184 478Q160 488 124 466Z', plate, { depth: 0.6, lights: ['M144 414L142 458'] }) + piece('M210 410Q242 412 270 396L280 464Q246 488 218 478Z', plate, { depth: 0.6, lights: ['M224 420L228 466'] }) + trim('M125 464Q160 486 184 476', 3) + trim('M218 476Q246 486 279 462', 3)
          + piece('M158 176C140 186 132 206 132 228C130 272 136 306 142 336Q200 354 258 336C266 306 270 272 268 228C268 206 258 186 242 176Q200 204 158 176Z', plate, { lights: ['M166 216Q158 270 168 320'], folds: ['M144 286L200 322L258 286', 'M143 306L200 340L258 306'] }) + trim('M150 196Q176 226 186 240M252 196Q226 226 216 240M201 262V334', 3) + trim('M142 334Q200 352 258 334', 4)
          + piece('M201 216L218 238L201 264L184 238Z', BLUE, { depth: 0.2, glow: BLUE }) + pen('M201 216V264M184 238H218', 1, 0.5, '#e9fbff')
          + guard((p) => p) + guard(([x, y]) => [402 - x, y]).replace(/(id="|#)(h\d+c\d+)/g, '$1$2g'),
        throat: piece('M170 150Q200 178 234 150L248 184Q200 218 154 184Z', plate, { depth: 0.5, folds: ['M162 172Q200 202 242 170'] }) + trim('M155 185Q200 217 247 185', 3),
        over: wing((p) => p) + wing(([x, y]) => [402 - x, y]).replaceAll('w"', 'x"').replaceAll('w)', 'x)') + piece('M156 100C146 42 172 12 203 11C242 11 260 44 250 98C249 124 246 142 236 156L224 150C234 124 238 100 233 84L209 80L202 110L195 80L168 84C163 96 163 114 170 138L162 136C156 122 156 110 156 100Z', plate, { depth: 0.6, lights: ['M180 24Q166 40 163 66'], folds: ['M204 12V78'] }) + trim('M163 134C157 110 160 94 168 83L195 79L202 108L209 79L233 83C239 102 236 126 226 150', 3.4) + piece('M202 34L210 46L202 60L194 46Z', BLUE, { depth: 0.2, glow: BLUE }),
      };
    },
  };
  /** The hair that shows inside a hood: only what grows over the forehead. */
  const peek = inHood === undefined ? wFront('') : (inHood ?? topHair);

  // Everyone shares the same limbs; hers are a little slimmer
  const slim = (x) => (W ? bendAll(x, ([a, b]) => [200 + (a - 200) * 0.93, b]) : x);
  const cowl = piece('M152 170C136 182 124 204 130 222Q200 268 272 220C274 202 266 184 248 168Q202 208 152 170Z', C.scarf, { depth: 0.6, folds: ['M144 196Q190 232 222 218', 'M160 188Q200 220 252 190', 'M142 216Q196 250 260 216'] });
  const pouch = piece('M140 350C132 366 132 392 144 398C158 402 172 396 172 380C172 366 168 358 164 352Z', '#7a5330', { depth: 0.4 }) + pen('M138 368Q154 380 171 368M155 375v7', 1.6);
  let figure;
  if (gear) {
    const g = gears[gear]();
    figure = slim(g.behind + g.body) + neck + slim(g.throat) + face + marks + beards + g.over + (gear === 1 && beard > 8 ? `<clipPath id="${id}chin"><path d="M-99 130H499V999H-99Z"/></clipPath><g clip-path="url(#${id}chin)">${beards}</g>`.replace(/(id="|#)(h\d+c\d+)/g, '$1$2v') : '');
  } else if (!W) {
    const wrap = piece('M88 356L122 360L112 400L86 396Z', C.leather, { depth: 0.4 }) + pen('M89 368L119 372M88 380L116 384', 1.6, 0.7);
    figure = both(piece(P.foreR, skin, { depth: 0.6 }) + piece(P.armR, C.shirt, { folds: ['M108 262Q122 270 140 262', 'M102 290Q116 300 134 288', 'M120 210Q114 236 116 256'] }) + hangHand(97, 402) + wrap) + legs(C.hose, C.boot) + backHair
      + piece(P.torso, C.shirt, { folds: ['M150 236Q158 270 152 310', 'M248 234Q240 270 248 312', 'M176 356Q170 410 160 468', 'M206 356Q210 410 204 474', 'M236 354Q246 400 252 462'] }) + piece('M138 222L156 210L266 324L254 340Z', C.leather, { depth: 0.3 }) + neck + beltAt(330) + pouch + cowl + ear + face + beards + topHair + frontHair;
  } else {
    const skirt = piece('M148 334C140 380 124 470 104 580Q128 604 150 592Q176 614 202 598Q230 614 252 594Q276 604 298 578C280 470 264 380 254 334Z', C.dress, { folds: ['M160 380Q146 480 130 588', 'M182 390Q176 500 172 600', 'M222 390Q230 500 234 600', 'M242 380Q258 480 274 590'] }) + trim('M105 578Q128 602 150 590Q176 612 202 596Q230 612 252 592Q276 602 297 576', 2.6);
    const bodice = piece('M158 176C142 184 132 194 132 210C136 250 142 290 144 336Q200 352 256 336C260 290 266 250 268 208C266 190 256 180 242 176Q202 222 158 176Z', C.dress, { folds: ['M152 246Q176 268 194 262', 'M252 246Q228 268 210 262'] });
    const corset = piece('M143 270Q174 288 200 276Q228 288 259 268L256 340Q200 358 144 340Z', C.leather, { depth: 0.5, folds: ['M166 284Q164 312 168 346', 'M236 284Q238 312 234 346'] }) + lace(200, [286, 302, 318, 334].slice(0, 3));
    figure = slim(both(piece(P.foreR, skin, { depth: 0.6 }) + piece(P.armR, C.shirt, { folds: ['M108 262Q122 270 140 262', 'M102 290Q116 300 134 288', 'M120 210Q114 236 116 256'] }) + hangHand(97, 402) + piece('M88 356L122 360L112 400L86 396Z', C.leather, { depth: 0.4 })) + legs('#54422e', C.boot) + skirt) + backHair + slim(bodice + corset + beltAt(334) + pouch) + neck + slim(cowl) + (HAIRS.f[cut] === 'Linen cap' ? '' : ear) + frontHair + face + marks + topHair;
  }
  figure = bendAll(clips + figure, warp(S.body, W));
  const floor = S.body === 'small' ? 800 : 800;
  const base = S.lit ? `<path d="M52 812v22c0 20 70 32 154 32s154 -12 154 -32v-22Z" fill="#2c241c"/><ellipse cx="206" cy="812" rx="154" ry="30" fill="#4b4434"/><ellipse cx="206" cy="809" rx="146" ry="26" fill="#6d6a42"/><path d="M90 806q10 -14 16 0q8 -18 14 2M286 818q8 -14 14 0q8 -16 14 0M180 826q8 -12 14 0" fill="none" stroke="#8d9150" stroke-width="3"/>` : `<ellipse cx="206" cy="${floor - 1}" rx="${S.body === 'small' ? 130 : 148}" ry="14" fill="#1c0f06" opacity=".34" filter="url(#${id}s)"/>`;
  return `<defs>${S.soft ? `<filter id="${id}b" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${S.soft}"/></filter>` : ''}<filter id="${id}s" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="3"/></filter><filter id="${id}glow" x="-200%" y="-20%" width="500%" height="140%"><feGaussianBlur stdDeviation="9"/></filter>
    ${S.lit ? `<filter id="${id}lit" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="5" result="a"/><feDiffuseLighting in="a" surfaceScale="7" diffuseConstant="1.15" lighting-color="#fff4e0" result="d"><feDistantLight azimuth="235" elevation="55"/></feDiffuseLighting><feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1=".92" k2=".04" result="x"/><feSpecularLighting in="a" surfaceScale="6" specularConstant=".5" specularExponent="24" lighting-color="#fffdf5" result="p"><feDistantLight azimuth="235" elevation="50"/></feSpecularLighting><feComposite in="x" in2="p" operator="arithmetic" k2="1" k3=".55" result="y"/><feComposite in="y" in2="SourceAlpha" operator="in"/></filter>` : ''}
    <filter id="${id}fx" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">${style === 'story' || S.paint ? `<feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="4"/><feDisplacementMap in="SourceGraphic" scale="${S.paint ? 2 : 2.6}" xChannelSelector="R" yChannelSelector="G" result="g"/>` : '<feOffset in="SourceGraphic" result="g"/>'}${S.paint ? '<feTurbulence type="fractalNoise" baseFrequency=".05 .07" numOctaves="4" seed="9"/><feColorMatrix values="0 0 0 0 .1  0 0 0 0 .05  0 0 0 0 .02  .5 0 0 0 -.2" result="t"/><feComposite in="t" in2="g" operator="in" result="u"/><feMerge result="g"><feMergeNode in="g"/><feMergeNode in="u"/></feMerge>' : ''}<feColorMatrix in="g" type="saturate" values="${S.sat}"/></filter>
    <pattern id="${id}hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><path d="M0 3.5H7" stroke="${ink}" stroke-width="1.2"/></pattern>
    <pattern id="${id}mail" width="9" height="8" patternUnits="userSpaceOnUse"><path d="M0 2.5a4.5 3.6 0 0 0 9 0M-4.5 6.5a4.5 3.6 0 0 0 9 0M4.5 6.5a4.5 3.6 0 0 0 9 0" fill="none" stroke="${ink}" stroke-width="1.3" opacity=".75"/></pattern></defs>${base}<g filter="url(#${id}fx)">${figure}</g>`;
}
