/* eslint-disable */
// Written by hero_export.cjs from hero_gear.cjs in the mockups folder (../reports/life-rpg-mockups/source/gen): change it there. Types in heroArt.d.ts.
// The hero as a medieval fantasy RPG character, man and woman (owner, 16 Dec: "not completely medieval realism").
// Drawn piece by piece on a 400 x 830 grid, feet at 800, then bent into each style's proportions by warp().
// wear: { head, body, gloves, boots, weapon }, each the name of a piece; whatever is left out keeps the starting clothes. Hair is tucked in under anything that covers it.
let N = 0;
export const LOOKS = {
  story: { ink: '#2a1a0e', line: 2.8, shade: 0.34, shift: 13, soft: 3, light: 0.22, hatch: 0.6, sat: 0.9, body: 'heroic' },
  dark: { ink: '#0d0806', line: 4.6, shade: 0.74, shift: 20, soft: 0, light: 0.1, rim: '#e0883a', sat: 0.72, socket: 0.55, body: 'heroic' },
};
/** The whole body, or the head and shoulders. */
/** Hats and horns that reach above the usual picture. */
const TALL_HEADS = ['mage', 'antlers', 'doom', 'dragon'];
export const heroView = (style, near, wear = {}) => (near ? [92, -8, 216, 256] : TALL_HEADS.includes(wear.head) ? [26, -82, 348, 898] : [36, -30, 328, 846]);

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

export function hero({ uid = 'h1', sex = 'm', style = 'story', skin = '#dcae86', hair = '#5a3a20', eyes = EYES[0][1], cut = 0, beard = 0, mark = 0, wear = {}, only = '', cloth = {}, paint = '', held = '', topped = '', shod = '', gloved = null } = {}) {
  N = 0; // the same hero always gets the same ids, so the server's drawing matches the browser's
  const S = LOOKS[style], id = uid, ink = S.ink;
  const C = { shirt: '#e3d6b8', hose: '#6a5237', boot: '#4a2f1a', belt: '#5a3820', dress: '#7c3b2c', scarf: '#8e2f25', leather: '#6b4426', ...cloth };
  const W = sex === 'f', drawn = false;
  /** One solid piece: colour, a shadow on the right, light from the left, folds, outline. */
  const piece = (d, fill, { folds = [], lights = [], line = S.line, depth = 1, over = '', glow = '', inner = '' } = {}) => {
    const c = `${id}c${++N}`, blur = S.soft ? ` filter="url(#${id}b)"` : '', all = `${around(d)}${d}`, k = Math.min(1, depth + 0.25);
    const edge = (dx, dy, col, o) => `<path d="${all}" fill-rule="evenodd" fill="${col}" opacity="${o}" transform="translate(${num(dx)} ${num(dy)})"${blur}/>`;
    return `<g${S.lit ? ` filter="url(#${id}lit)"` : ''}><clipPath id="${c}"><path d="${d}"/></clipPath>${glow ? `<path d="${d}" fill="none" stroke="${glow}" stroke-width="14" opacity=".75" filter="url(#${id}glow)"/>` : ''}<path d="${d}" fill="${fill}"/>${over ? `<path d="${d}" fill="url(#${id}${over})"/>` : ''}<g clip-path="url(#${c})">${inner}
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
  /** A fist round a handle that runs from upper right to lower left (axes): fingers from behind, the thumb across. `back`: a glove's plate, kept to the back of the hand. */
  const PALM = 'M86 398C81 407 77 417 79 426C80 431 82 435 85 434L88 429C91 434 98 438.5 105 438.5C109.5 438 109 432 104.5 429.5C101 427.5 98 426 97 422C98 416 97 410 99 405L104 398Z';
  const slantFist = (fill, back = '', tips = fill) => ['M111 417C112 412 118 412 120 417C122 422 121 427 117 428C113 428 111 423 111 417Z', 'M106 421C107 416 113 415 116 420C118 426 117 435 112 436.5C107 436 106 428 106 421Z', 'M102 427C103 421 109 420 111.5 425C114 432 113 442 108 443.5C103 443 101 434 102 427Z', 'M98.5 437C99 431 106 430 107.5 436C109 442 108 450 103.5 451C99 451 98 443 98.5 437Z'].map((d) => piece(d, tips, { depth: 0.25, line: S.line * 0.7 })).join('')
    + piece(PALM, fill, { depth: 0.4, line: S.line * 0.85 }) + (back ? `<clipPath id="${id}c9000002"><path d="${PALM}"/></clipPath><g clip-path="url(#${id}c9000002)">${back}</g>` + pen(PALM, S.line * 0.85, 1) : '') + pen('M85 420Q86 426 88 429', 1.4, 0.8);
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
  const legs = (hose, boot) => piece(P.legR, hose, { folds: kneeFolds[1] }) + piece(P.legL, hose, { folds: kneeFolds[0] }) + (!boot ? '' : piece(P.bootR, boot, { depth: 0.7, folds: ['M240 726Q260 734 280 720', 'M244 752Q262 760 282 748'] }) + piece(P.bootL, boot, { depth: 0.7, folds: ['M144 730Q164 738 186 728', 'M140 752Q160 762 182 754'] }));
  const beltAt = (y, col = C.belt) => piece(`M136 ${y}Q200 ${y + 16} 264 ${y - 2}L265 ${y + 17}Q200 ${y + 36} 135 ${y + 19}Z`, col, { depth: 0.25 }) + piece(`M186 ${y + 2}H210V${y + 28}H186Z`, '#b8923f', { depth: 0.2 }) + `<path d="M192 ${y + 8}H204V${y + 22}H192Z" fill="${col}"/>`;
  /** The same arm on the other side, hanging a little closer to the leg. */
  const other = (x) => bendAll(x, ([a, b]) => [400 - a - Math.max(0, b - 320) * 0.07, b]).replace(/(id="|#)(h\d+c\d+)/g, '$1$2o');
  const both = (x) => x + other(x);
  const sleeves = ['M286 296Q304 292 322 300', 'M280 280Q300 270 314 262', 'M276 214Q290 236 292 258'];
  const STEEL = style === 'glass' ? '#a9c4d6' : '#a4adb1', STEEL2 = style === 'glass' ? '#8fb0c6' : '#8a9498';
  // ---- what is worn: behind everything, on the body, at the throat, over the head. All of it hides the hair. ----
  const lace = (x, ys) => pen(ys.map((y) => `M${x - 8} ${y}L${x + 8} ${y + 12}M${x + 8} ${y}L${x - 8} ${y + 12}`).join(''), 2.2, 0.95, '#e9d9b0');
  const OPEN = 'M221 151C234 144 242 128 243 106C249 64 232 33 203 31C173 33 153 64 160 104C162 128 169 146 180 153Q200 162 221 151Z';
  // ---- body armour, one at a time: arms (over both sleeves), low (below the waist), torso, collar, top (on both shoulders), last ----
  const GOLD = '#d2a23c', CUIR = 'M158 176C140 186 132 206 132 228C130 272 136 306 142 336Q200 354 258 336C266 306 270 272 268 228C268 206 258 186 242 176Q200 204 158 176Z';
  const rivets = (a, r = 2.6, col = '#d8c48c') => a.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" stroke="${ink}" stroke-width="1.1"/>`).join('');
  const glowing = (d, col, w = 3) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w * 4}" opacity=".75" filter="url(#${id}glow)"/>` + pen(d, w + 1.6, 0.9) + pen(d, w, 1, col) + pen(d, w * 0.4, 0.9, '#f4fff4');
  /** Fur: overlapping tufts, each [x, y, lean, length, width], the first at the back. */
  const tufts = (a, cols) => a.map(([x, y, lean, h, w = 8], i) => {
    const k = rnd(i * 3.1 + x), l = h * (0.85 + k * 0.35), tx = x + lean + (k - 0.5) * 5, d = `M${num(x)} ${num(y - 5)}Q${num(x - w)} ${num(y - 4)} ${num(x - w)} ${num(y)}C${num(x - w * 1.1)} ${num(y + l * 0.45)} ${num(tx - w * 0.5)} ${num(y + l * 0.7)} ${num(tx)} ${num(y + l)}C${num(tx + w * 0.4)} ${num(y + l * 0.65)} ${num(x + w * 1.2)} ${num(y + l * 0.45)} ${num(x + w)} ${num(y)}Q${num(x + w)} ${num(y - 4)} ${num(x)} ${num(y - 5)}Z`;
    return `<path d="${d}" fill="${cols[i % cols.length]}"/>` + pen(`M${num(x - w)} ${num(y + l * 0.2)}C${num(x - w * 1.1)} ${num(y + l * 0.45)} ${num(tx - w * 0.5)} ${num(y + l * 0.7)} ${num(tx)} ${num(y + l)}C${num(tx + w * 0.4)} ${num(y + l * 0.65)} ${num(x + w * 1.2)} ${num(y + l * 0.45)} ${num(x + w)} ${num(y + l * 0.2)}`, 1.3, 0.8) + pen(`M${num(x - w * 0.3)} ${num(y + l * 0.2)}Q${num(x - w * 0.3 + lean * 0.4)} ${num(y + l * 0.5)} ${num(tx - 1)} ${num(y + l * 0.85)}`, 1.2, 0.45, '#f0e2c6') + pen(`M${num(x + w * 0.4)} ${num(y + l * 0.2)}Q${num(x + w * 0.5 + lean * 0.4)} ${num(y + l * 0.45)} ${num(tx + w * 0.2)} ${num(y + l * 0.7)}`, 1, 0.5);
  }).join('');
  const mirror = (x) => bendAll(x, ([a, b]) => [400 - a, b]).replace(/(id="|#)(h\d+c\d+)/g, '$1$2m');
  const two = (x) => x + mirror(x);
  /** Dragon scales, each its own plate; every row lies over the one below it. `gap` leaves what is underneath showing between them. */
  const grid = ([x0, y0, x1, y1], w, h, cols, { gap = 0, shine = '#ffe0b8', leaf = false } = {}) => {
    let out = ''; const rows = Math.ceil((y1 - y0) / h), n = Math.ceil((x1 - x0) / w / 2) + 1, cx = (x0 + x1) / 2, q = w / 2 - gap;
    for (let j = rows; j >= -1; j--) for (let i = -n; i <= n; i++) {
      const x = cx + (i + (j % 2 ? 0.5 : 0)) * w, y = y0 + j * h, l = h * 1.65 - gap * 2, d = `M${num(x - q)} ${num(y)}C${num(x - q * 1.05)} ${num(y + l * 0.5)} ${num(x - q * 0.6)} ${num(y + l * 0.8)} ${num(x)} ${num(y + l)}C${num(x + q * 0.6)} ${num(y + l * 0.8)} ${num(x + q * 1.05)} ${num(y + l * 0.5)} ${num(x + q)} ${num(y)}Z`;
      if (leaf) {
        // A leaf with a wavy edge and veins, each turned its own way
        const t = (rnd(i * 5.1 + j * 9.7) - 0.5) * 1.1, e = q * 1.25, m = l * 1.1, turn = ([a, b]) => [x + (a - x) * Math.cos(t) - (b - y) * Math.sin(t), y + (a - x) * Math.sin(t) + (b - y) * Math.cos(t)], half = (k) => `L${x + k * e * 0.55} ${y + m * 0.1}L${x + k * e * 0.5} ${y + m * 0.22}L${x + k * e} ${y + m * 0.3}L${x + k * e * 0.68} ${y + m * 0.46}L${x + k * e * 0.86} ${y + m * 0.64}L${x + k * e * 0.4} ${y + m * 0.7}`;
        const back = half(-1).slice(1).split('L').reverse().join('L');
        out += `<path d="${bend(`M${x} ${y}${half(1)}L${x} ${y + m}L${back}Z`, turn)}" fill="${cols[Math.floor(rnd(i * 7.3 + j * 3.7 + w) * cols.length)]}" stroke="${ink}" stroke-width="1.7" stroke-linejoin="round"/>` + pen(bend(`M${x} ${y}V${y + m * 0.86}M${x} ${y + m * 0.5}L${x - e * 0.6} ${y + m * 0.36}M${x} ${y + m * 0.5}L${x + e * 0.6} ${y + m * 0.36}M${x} ${y + m * 0.72}L${x - e * 0.45} ${y + m * 0.6}M${x} ${y + m * 0.72}L${x + e * 0.45} ${y + m * 0.6}`, turn), 1.2, 0.6, shine);
        continue;
      }
      out += `<path d="${d}" fill="${cols[Math.floor(rnd(i * 7.3 + j * 3.7 + w) * cols.length)]}" stroke="${ink}" stroke-width="1.7"/><path d="M${num(x)} ${num(y)}V${num(y + l)}C${num(x + q * 0.6)} ${num(y + l * 0.8)} ${num(x + q * 1.05)} ${num(y + l * 0.5)} ${num(x + q)} ${num(y)}Z" fill="#1a0808" opacity=".2"/>` + pen(`M${num(x - q * 0.78)} ${num(y + l * 0.42)}Q${num(x - q * 0.6)} ${num(y + l * 0.74)} ${num(x - q * 0.12)} ${num(y + l * 0.9)}`, 1.5, 0.6, shine);
    }
    return out;
  };
  /** A long shape that thins out along a line: horns, roots, claws. */
  const ribbon = (d, w0, w1) => { const t = trace(d, 2), e = t.map((v, i) => { const k = (w0 + ((w1 - w0) * i) / (t.length - 1)) / 2; return [[v.x + v.nx * k, v.y + v.ny * k], [v.x - v.nx * k, v.y - v.ny * k]]; }); return `M${[...e.map((v) => v[0]), ...e.map((v) => v[1]).reverse()].map((v) => v.map(num).join(' ')).join('L')}Z`; };
  const horn = (d, w, col = '#e6d3a6') => { const t = trace(d, 2), rings = t.filter((_, i) => i > 2 && i < t.length * 0.6 && i % 5 === 0).map((v, i) => { const k = w * 0.36 * (1 - i * 0.09); return `M${num(v.x + v.nx * k)} ${num(v.y + v.ny * k)}L${num(v.x - v.nx * k)} ${num(v.y - v.ny * k)}`; }).join(''); return piece(ribbon(d, w, 0.8), col, { depth: 0.5 }) + pen(rings, 1.4, 0.55); };
  const DSKIRT = W ? 'M146 336C136 410 118 490 98 600L128 584L146 616L168 576L184 540L200 460L216 540L232 576L254 616L272 584L304 598C282 490 264 410 254 336Z' : 'M142 336C134 400 122 460 108 538L132 526L148 556L168 520L186 490L200 440L214 490L232 520L252 556L268 526L294 536C278 460 266 400 258 336Z';
  const DNECK = 'M166 152Q200 178 236 152L252 186Q200 228 150 186Z';
  const belly = (cols, n = 6) => Array.from({ length: n }, (_, k) => n - 1 - k).map((i) => { const y = 204 + i * 21, w = 31 - i * 2.2; return piece(`M${200 - w} ${y - 6}Q200 ${y + 8} ${200 + w} ${y - 6}L${200 + w - 3} ${y + 15}Q200 ${y + 36} ${200 - w + 3} ${y + 15}Z`, cols[i % cols.length], { depth: 0.45 }); }).join('');
  const BODY = (n) => ({
    plague: () => {
      const K = '#37302d', K2 = '#262120', L = '#7a5a3a', L2 = '#5a3f28', hem = W ? 716 : 700, BR = '#b98a3c';
      const flask = (x, y, c) => piece(`M${x - 4} ${y}H${x + 4}V${y + 9}C${x + 13} ${y + 13} ${x + 13} ${y + 31} ${x} ${y + 32}C${x - 13} ${y + 31} ${x - 13} ${y + 13} ${x - 4} ${y + 9}Z`, '#cfdcd2', { depth: 0.2, line: 2 }) + `<path d="M${x - 9} ${y + 19}H${x + 9}C${x + 9} ${y + 27} ${x + 5} ${y + 30} ${x} ${y + 30}C${x - 5} ${y + 30} ${x - 9} ${y + 27} ${x - 9} ${y + 19}Z" fill="${c}"/><path d="M${x - 9} ${y + 19}H${x + 9}C${x + 9} ${y + 27} ${x + 5} ${y + 30} ${x} ${y + 30}C${x - 5} ${y + 30} ${x - 9} ${y + 27} ${x - 9} ${y + 19}Z" fill="${c}" opacity=".7" filter="url(#${id}glow)"/>` + piece(`M${x - 5} ${y - 6}H${x + 5}V${y + 1}H${x - 5}Z`, '#a8794a', { depth: 0.2, line: 1.8 });
      return {
        sleeve: K, hose: '#2b2624', boot: '#2a211d',
        low: piece(W ? `M146 326C134 430 110 580 92 ${hem}Q146 ${hem + 22} 200 ${hem + 10}Q254 ${hem + 22} 308 ${hem - 2}C290 580 266 430 254 326Z` : `M140 326C132 430 118 570 106 ${hem}Q154 ${hem + 20} 200 ${hem + 8}Q246 ${hem + 20} 294 ${hem - 4}C282 570 270 430 260 326Z`, K, { folds: [`M158 380Q142 540 130 ${hem}`, `M180 400Q170 560 164 ${hem + 4}`, `M244 380Q258 540 270 ${hem}`, `M224 400Q232 560 238 ${hem + 4}`] })
          + pen(`M206 340C208 460 208 580 206 ${hem + 6}`, 2.6, 0.95) + pen(`M200 340C202 460 202 580 200 ${hem + 6}`, 1.3, 0.6, '#a08a72') + [386, 424, 462, 500, 538].map((y) => piece(balls([[214, y, 5]]), BR, { depth: 0.3, line: 1.8 })).join(''),
        torso: piece(CUIR, K, { folds: ['M150 250Q164 290 162 330', 'M250 250Q236 290 238 330'] }) + pen('M206 236V336', 2.6, 0.95) + pen('M200 236V336', 1.3, 0.6, '#a08a72') + [262, 290, 316].map((y) => piece(balls([[214, y, 5]]), BR, { depth: 0.3, line: 1.8 })).join(''),
        last: piece('M136 322Q200 340 264 320L265 346Q200 366 135 348Z', L2, { depth: 0.4 }) + piece('M190 332H216V360H190Z', BR, { depth: 0.3 }) + piece('M197 339H209V353H197Z', L2, { depth: 0.1, line: 1.8 })
          + flask(152, 358, '#7fd65a') + flask(177, 364, '#c03a4a') + piece('M226 350H262L265 396Q246 406 228 398Z', L, { depth: 0.5 }) + piece('M224 348H264L262 372Q244 382 226 374Z', L2, { depth: 0.4 }) + piece(balls([[244, 374, 4.5]]), BR, { depth: 0.2, line: 1.7 }),
        top: piece('M160 166C118 154 84 180 68 250Q84 262 98 256Q112 270 128 262Q146 272 162 262C172 232 172 194 160 166Z', K2, { depth: 0.7, folds: ['M142 184Q112 208 98 252', 'M154 196Q138 226 130 260'] }) + pen('M71 247Q84 257 98 251Q112 265 128 257Q146 267 160 258', 1.6, 0.75, '#a08a72'),
        collar: piece('M160 152Q200 186 242 152L262 190Q236 236 200 262Q164 236 138 190Z', K2, { depth: 0.6, folds: ['M152 176Q176 214 198 226', 'M250 176Q226 214 204 226'] }) + pen('M141 191Q166 232 200 256Q234 232 259 191', 1.6, 0.75, '#a08a72') + piece('M180 214Q200 226 220 214L219 222Q200 234 181 222Z', L, { depth: 0.2, line: 2 }) + piece(balls([[180, 217, 7], [220, 217, 7]]), BR, { depth: 0.3, line: 2 }),
      };
    },
    coat: () => {
      const R = '#8c2230', R2 = '#651722', K = '#2a2023', y = W ? 26 : 0;
      return {
        sleeve: R, hose: '#3a3230', boot: '#2f211a',
        arms: piece('M84 330Q106 346 130 336L124 366Q102 374 82 360Z', K, { depth: 0.4 }) + trim('M84 331Q106 346 129 337M83 359Q102 372 123 365', 2.4),
        low: two(piece(`M140 326C128 430 110 530 ${96 - y * 0.4} ${630 + y}Q134 ${650 + y} 170 ${636 + y}C182 540 192 440 197 340Z`, R, { folds: [`M158 372Q142 500 126 ${626 + y}`, `M178 372Q168 500 154 ${630 + y}`] }) + trim(`M${97 - y * 0.4} ${628 + y}Q134 ${648 + y} 169 ${634 + y}C181 540 191 440 196 344`, 3)),
        torso: piece(CUIR, R, { folds: ['M150 250Q162 290 160 330', 'M250 250Q238 290 240 330'] }) + piece('M166 190Q200 222 234 190L224 336Q200 346 176 336Z', K, { depth: 0.4 }) + trim('M166 192L177 335M234 192L223 335', 3) + [222, 246, 270, 294, 318].map((q) => pen(`M${182} ${q}H${218}`, 5, 0.9) + pen(`M182 ${q}H218`, 2.4, 1, '#d9a83c') + piece(balls([[182, q, 5], [218, q, 5]]), GOLD, { depth: 0.2, line: 1.8 })).join(''),
        last: piece('M136 324Q200 342 264 322L265 346Q200 366 135 348Z', '#4a2c18', { depth: 0.3 }) + piece('M184 334H216V360H184Z', GOLD, { depth: 0.3 }) + piece('M192 341H208V353H192Z', '#4a2c18', { depth: 0.1, line: 1.8 }),
        top: piece('M158 176C128 162 98 176 84 208Q112 226 146 210C156 202 162 190 158 176Z', R2, { depth: 0.6 }) + trim('M85 207Q112 224 146 209', 4.2) + Array.from({ length: 9 }, (_, i) => pen(`M${88 + i * 6.8} ${210 + Math.sin((i / 8) * Math.PI) * 8}v15`, 4.4, 0.95) + pen(`M${88 + i * 6.8} ${210 + Math.sin((i / 8) * Math.PI) * 8}v14`, 2.6, 1, '#d9a83c')).join(''),
        collar: piece('M168 140L146 150C140 172 146 190 158 204L196 226L200 206C182 190 170 168 168 140ZM234 140L254 150C260 172 256 190 244 204L204 226L200 206C220 190 232 168 234 140Z', R2, { depth: 0.6 }) + trim('M147 151C141 172 147 190 159 203L195 224M253 151C259 172 255 190 243 203L205 224', 3) + piece('M184 196H218L210 214L220 246L201 236L182 246L192 214Z', '#efe6cf', { depth: 0.4, folds: ['M201 214V232'] }),
      };
    },
    autumn: () => {
      const L = ['#c4622a', '#a8431f', '#d98e32', '#8c3b1e', '#b9772c'], o = { shine: '#ffe0a0', leaf: true }, D = '#5b4630';
      const leafy = (d, g, w = 27, h = 17) => piece(d, '#7c371c', { depth: 0.8, inner: grid(g, w, h, L, o) });
      return {
        sleeve: '#7d6a48', hose: '#4c3d2a', boot: '#3d2918',
        low: piece(W ? 'M146 326C134 410 116 520 102 640Q150 662 200 648Q252 662 300 638C284 520 266 410 254 326Z' : 'M140 326C134 400 124 480 116 560Q158 580 200 568Q244 580 286 558C276 480 268 400 260 326Z', D, { folds: ['M160 380Q146 480 138 560', 'M240 380Q254 480 264 560', 'M200 400V560'] }) + leafy(W ? 'M144 330C138 380 130 430 120 480L146 466L162 500L182 470L200 508L218 470L240 500L256 466L284 478C272 430 264 380 256 330Z' : 'M140 330C136 370 130 410 122 450L146 438L162 468L182 440L200 474L218 440L240 468L256 438L280 448C272 410 264 370 260 330Z', [110, 330, 290, 510]),
        torso: piece(CUIR, '#7d6a48', { folds: ['M160 250Q176 290 174 334', 'M240 250Q226 290 228 334'] }),
        last: pen('M136 336Q200 356 264 334M136 344Q200 362 264 342', 7.5, 0.95) + pen('M136 336Q200 356 264 334M136 344Q200 362 264 342', 4.4, 1, '#a98552') + pen('M190 352L180 404M196 354L200 396', 4.4, 0.95) + pen('M190 352L180 404M196 354L200 396', 2.2, 1, '#a98552') + piece('M173 404Q180 398 188 404L186 418L180 426L174 418Z', '#b9772c', { depth: 0.3, line: 1.8 }),
        top: leafy('M158 168C118 150 78 178 62 236L78 232L84 254L102 242L114 268L130 248L148 270L162 240C172 214 170 188 158 168Z', [54, 160, 176, 262]),
        collar: leafy('M160 156Q200 190 242 156L262 190L250 214L236 208L226 236L212 226L200 252L188 226L174 236L164 208L150 214L138 190Z', [134, 158, 266, 250], 22, 15) + piece('M188 206Q200 198 212 206L210 212H190Z', '#5b3a20', { depth: 0.2, line: 2 }) + piece('M191 212H209Q210 228 200 238Q190 228 191 212Z', '#d9a83c', { depth: 0.3, line: 2 }),
      };
    },
    king: () => {
      const V = '#5a2350', V2 = '#42183b', E = ['#f3ecdc', '#e8dfca', '#fbf6ea'];
      const fleck = (a) => a.map(([x, y]) => `<path d="M${x} ${y}q-3 8 -1 12q1 -2 2 0q1 -2 2 0q1 -6 -3 -12Z" fill="#241a1a"/>`).join('');
      const hem = W ? 748 : 736;
      return {
        sleeve: '#c9a24a', hose: '#3a3346',
        low: piece('M146 326C138 430 130 560 124 690Q200 712 276 688C270 560 262 430 254 326Z', '#c9a24a', { folds: ['M176 360Q170 520 166 690', 'M224 360Q230 520 236 690'] }) + pen('M200 380l12 18l-12 18l-12 -18ZM200 470l12 18l-12 18l-12 -18ZM200 560l12 18l-12 18l-12 -18Z', 2.2, 0.7, '#7c4a1c') + two(piece(`M138 320C124 430 100 590 82 ${hem}Q120 ${hem + 24} 156 ${hem + 8}C164 590 172 440 178 330Z`, V, { folds: [`M146 380Q124 560 108 ${hem}`, `M162 380Q148 560 136 ${hem + 6}`] }) + piece(`M170 330C164 450 154 600 146 ${hem + 10}L164 ${hem + 8}C172 600 182 450 188 330Z`, E[0], { depth: 0.4, line: 2.4 }) + fleck([[176, 390], [171, 450], [172, 510], [163, 570], [164, 630], [155, 690]])),
        torso: piece(CUIR, V, { folds: ['M152 240Q168 290 170 334', 'M250 240Q234 290 232 334'] }) + piece('M170 196Q200 220 232 196L222 336Q200 344 180 336Z', '#c9a24a', { depth: 0.5 }) + pen('M200 276l10 15l-10 15l-10 -15Z', 2, 0.7, '#7c4a1c'),
        last: piece('M138 324Q200 342 262 322L263 342Q200 360 137 344Z', V2, { depth: 0.3 }) + trim('M138 325Q200 343 262 323M137 343Q200 359 263 341', 2.4) + piece('M200 328L216 344L200 360L184 344Z', '#b3202c', { depth: 0.2 }),
        top: piece('M160 168C118 152 80 184 66 258Q108 286 150 262C164 230 170 196 160 168Z', E[0], { depth: 0.6 }) + tufts(Array.from({ length: 13 }, (_, i) => [70 + i * 6.6, 250 + Math.sin((i / 12) * Math.PI) * 14, -1, 20, 5.4]), E) + fleck([[90, 218], [112, 232], [134, 224], [104, 192], [128, 190], [146, 206], [82, 242], [122, 254]]),
        collar: piece('M162 150Q200 182 240 150L262 186Q232 232 200 246Q168 232 140 186Z', E[2], { depth: 0.6 }) + fleck([[158, 178], [176, 204], [222, 204], [242, 178], [200, 188]]) + pen('M148 200Q170 262 200 276Q230 262 254 200', 7, 0.95) + pen('M148 200Q170 262 200 276Q230 262 254 200', 4, 1, '#d9a83c') + piece(balls([[200, 284, 15]]), GOLD, { depth: 0.3 }) + piece(balls([[200, 284, 8]]), '#b3202c', { depth: 0.2, line: 1.8 }),
      };
    },
    dragon: () => {
      const R = ['#a32d20', '#93261b', '#b33a28', '#861f18'], K = '#2c2020', G = ['#dcb66c', '#cfa55a'];
      const plate = (d, t) => piece(d, '#9c2a1e', { depth: 0.8, inner: grid([60, 150, 170, 270], 19, 15, R) }) + trim(t, 2.6);
      return {
        sleeve: K, hose: '#33282a', boot: '#3a241a',
        arms: piece('M104 250C98 276 92 304 90 330L107 344L124 338C132 312 140 286 144 264Q122 264 104 250Z', R[0], { depth: 0.7, inner: grid([84, 250, 150, 344], 17, 14, R) }) + trim('M91 329L107 342L123 337', 2.6),
        low: piece(DSKIRT, '#3b1f22', { folds: ['M160 400Q148 470 138 540', 'M240 400Q252 470 264 540'] }) + two(piece('M128 352Q158 366 192 360L190 420L172 470L150 492L124 462L120 410Z', R[0], { depth: 0.8, inner: grid([118, 346, 196, 490], 22, 18, R) }) + trim('M121 412L125 461L150 489L171 469L189 420', 3)),
        torso: piece(CUIR, R[0], { inner: grid([126, 180, 274, 340], 23, 18, R), lights: [] }) + belly(G),
        last: piece('M136 328Q200 346 264 326L265 350Q200 370 135 352Z', K, { depth: 0.3 }) + trim('M136 329Q200 347 264 327M135 351Q200 369 265 349', 2.2) + [[184, -5], [200, 0], [216, 5]].map(([x, l]) => horn(`M${x} 346Q${x + l * 0.4} 366 ${x + l} 390`, 12)).join('') + piece('M176 336Q200 344 224 336L226 356Q200 364 174 356Z', GOLD, { depth: 0.3 }),
        top: horn('M112 190C88 172 70 146 76 112', 22) + horn('M134 176C120 156 112 132 122 106', 18) + plate('M152 232C140 262 118 280 92 284L86 244Q124 250 154 220Z', 'M93 282Q118 278 138 256') + plate('M154 214C138 244 108 260 80 258L80 218Q124 232 158 200Z', 'M81 256Q110 258 138 234') + plate('M160 174C122 154 86 172 72 226Q112 234 146 210C158 200 166 190 160 174Z', 'M73 224Q112 232 146 209'),
        collar: piece(DNECK, K, { depth: 0.5 }) + trim('M151 186Q200 226 251 186M167 154Q200 178 235 154', 3.2),
      };
    },
    wyvern: () => {
      const R = ['#3f6b46', '#355d3e', '#4b7a4d', '#2d5238'], M = '#274238', B = '#e2d3a8', L = '#4a2f20';
      const wing = 'M162 172C132 156 98 148 52 112C62 138 62 152 54 178C72 178 78 190 74 214C92 210 100 222 98 250C118 240 134 246 142 264C156 240 168 204 162 172Z';
      return {
        sleeve: '#2d3a30', hose: '#34342a', boot: '#3b2a1c',
        arms: piece('M104 250C98 276 92 304 90 330L107 344L124 338C132 312 140 286 144 264Q122 264 104 250Z', R[0], { depth: 0.7, inner: grid([84, 250, 150, 344], 17, 14, R, { shine: '#dff0c0' }) }),
        low: (() => { const y = W ? 60 : 0; return two(piece(`M142 336C130 400 112 ${470 + y} 96 ${560 + y}Q122 ${540 + y} 132 ${574 + y}Q150 ${536 + y} 166 ${556 + y}Q172 ${510 + y} 190 ${500 + y}Q198 440 204 350Z`, M, { depth: 0.9 }) + pen(`M160 350Q140 ${450 + y} 98 ${556 + y}M172 350Q158 ${460 + y} 132 ${570 + y}M184 352Q178 ${460 + y} 166 ${552 + y}`, 5.6, 0.95) + pen(`M160 350Q140 ${450 + y} 98 ${556 + y}M172 350Q158 ${460 + y} 132 ${570 + y}M184 352Q178 ${460 + y} 166 ${552 + y}`, 3, 1, '#b9a877')); })(),
        torso: piece(CUIR, R[0], { inner: grid([126, 180, 274, 340], 23, 18, R, { shine: '#dff0c0' }) }) + belly([B, '#d2c194']),
        last: piece('M136 326Q200 344 264 324L266 352Q200 374 134 354Z', L, { depth: 0.4, folds: ['M140 340Q200 358 260 338'] }) + piece(balls([[200, 349, 17]]), '#b98a3c', { depth: 0.3 }) + piece('M200 337C191 344 191 355 200 361C209 355 209 344 200 337Z', '#c9f06a', { depth: 0.1, glow: '#a6e05a' }) + pen('M200 339V359', 2.6, 0.95),
        top: piece(wing, M, { depth: 0.9 }) + ['M156 182C130 168 100 156 54 116', 'M154 188C124 180 92 178 57 177', 'M154 192C128 192 98 198 76 212', 'M154 198C134 208 112 226 99 247', 'M156 204C150 226 146 244 142 260'].map((d) => piece(ribbon(d, 8, 2), B, { depth: 0.2, line: 1.8 })).join('') + piece(balls([[154, 190, 11]]), B, { depth: 0.5 }),
        collar: piece(DNECK, L, { depth: 0.5, folds: ['M160 172Q200 204 242 172'] }) + pen('M156 186Q200 220 246 186', 1.6, 0.8, '#d8b67c'),
      };
    },
    ranger: () => {
      const G = '#56703c', G2 = '#3f5630', L = '#7a4e2b', L2 = '#5b371e';
      return {
        sleeve: G, hose: '#5b4a33',
        low: piece(W ? 'M144 326C136 390 124 450 114 540L158 566L192 520L200 470L210 522L244 566L288 538C276 450 264 390 256 326Z' : 'M140 326C134 380 128 420 122 486L160 508L194 474L200 450L208 474L242 508L280 484C272 420 266 380 260 326Z', G, { folds: ['M156 360Q148 430 138 490', 'M180 360Q178 420 168 490', 'M222 360Q226 420 234 490', 'M246 360Q254 430 262 490'] }) + trim(W ? 'M115 538L158 564L192 518' : 'M123 484L160 506L194 472', 2.4) + trim(W ? 'M210 520L244 564L287 536' : 'M208 472L242 506L279 482', 2.4),
        torso: piece(P.torso.replace(/C134 380 130 430 126 470C150 486 180 478 204 484C232 480 258 484 276 468C272 420 266 370 262 330/, 'Q200 350 262 330'), G)
          + two(piece('M154 180C138 190 134 212 136 236C140 270 142 306 140 344Q164 362 188 352L190 226C178 212 164 196 154 180Z', L, { folds: ['M150 236Q164 252 186 250', 'M146 300Q164 312 187 308'] }) + pen('M159 190C170 206 180 218 185 230L183 346', 1.5, 0.7, '#e2c48e'))
          + lace(200, [236, 256, 276, 296, 316])
          + two(piece('M138 338C134 364 130 392 126 416L148 430L168 412L178 352Q158 354 138 338Z', L2, { depth: 0.5 }) + pen('M133 408L148 421L163 408', 1.5, 0.75, '#e2c48e')),
        top: piece('M150 172C112 170 90 198 88 238L110 252L128 240L146 248C156 220 158 194 150 172Z', L2, { depth: 0.6 }) + piece('M152 170C120 168 100 188 97 218L116 230L132 220L148 226C156 206 158 188 152 170Z', L, { depth: 0.6, folds: ['M128 178Q120 196 116 220'] }) + pen('M103 214L116 222L132 212L146 217', 1.5, 0.75, '#e2c48e') + rivets([[140, 182]], 3.4),
        collar: piece('M156 168C146 176 144 190 148 200Q176 236 200 244Q226 236 254 200C256 190 252 176 244 168Q222 206 200 212Q178 206 156 168Z', G2, { depth: 0.5, folds: ['M160 186Q180 212 198 222', 'M240 186Q220 212 202 222'] }) + piece('M200 222C188 232 188 248 200 260C212 248 212 232 200 222Z', GOLD, { depth: 0.3 }) + pen('M200 228V254M200 240l-6 -5M200 246l6 -5', 1.3, 0.8),
        last: beltAt(330, '#4a2c18') + pouch,
      };
    },
    knight: () => {
      const M = { over: 'mail' }, MAIL = '#8a9498', S1 = '#b3bcc0', S2 = '#98a2a7';
      return {
        sleeve: MAIL, sleeveOver: 'mail', hose: '#4a4640',
        arms: piece('M104 246C100 270 94 296 92 318L126 326C134 304 140 284 142 262Q122 262 104 246Z', S2, { depth: 0.6, lights: ['M108 262Q103 290 101 312'] }) + trim('M93 316L126 324', 2.6),
        low: piece(W ? 'M144 340C138 400 130 450 122 506Q160 528 200 514Q242 528 280 504C270 450 262 400 256 340Z' : 'M142 340C136 400 132 440 126 482Q160 502 200 490Q242 502 276 480C268 440 264 400 258 340Z', MAIL, M),
        torso: piece(CUIR, S1, { lights: ['M160 214Q152 262 162 316', 'M214 212Q220 250 216 300'], folds: ['M201 208Q206 270 201 344'] }) + pen('M158 190Q200 230 242 190', 2, 0.7) + trim('M154 184Q200 226 246 184', 3.4) + pen('M146 290Q176 316 200 318Q226 316 255 290', 2, 0.65)
          + [0, 1, 2].map((i) => piece(`M${141 - i * 4} ${334 + i * 22}Q200 ${356 + i * 22} ${259 + i * 4} ${334 + i * 22}L${262 + i * 4} ${360 + i * 22}Q200 ${384 + i * 22} ${138 - i * 4} ${360 + i * 22}Z`, i % 2 ? S2 : S1, { depth: 0.4 })).join('')
          + two(piece('M130 398Q158 412 188 406L180 462Q164 486 146 478Q128 466 126 440Z', S1, { depth: 0.6, lights: ['M144 416Q140 440 146 460'], folds: ['M134 424Q158 436 184 430'] }) + trim('M127 442Q130 466 146 477Q164 484 179 461', 2.8) + rivets([[140, 410], [176, 412]])),
        top: piece('M148 236C132 258 108 262 90 250L92 226Q124 240 152 218Z', S2, { depth: 0.5 }) + piece('M150 214C134 238 106 242 84 230C84 218 86 210 90 204Q124 220 154 196Z', S2, { depth: 0.5 }) + piece('M156 176C122 160 90 178 82 212Q112 232 142 218C156 208 162 192 156 176Z', S1, { depth: 0.7, lights: ['M98 202Q108 182 132 178'] }) + trim('M83 211Q112 230 142 217', 3) + rivets([[146, 188]], 3.4),
        collar: piece('M166 152Q200 178 236 152L250 186Q200 224 152 186Z', S1, { depth: 0.5, folds: ['M160 172Q200 204 242 172'], lights: ['M172 166Q184 176 196 178'] }) + trim('M153 186Q200 222 249 186', 3),
      };
    },
    wolf: () => {
      const L = '#5a3a24', L2 = '#3f2717', F = '#6e6459', F2 = '#8a7f70';
      const strip = (x, w, y2, c) => piece(`M${x} 344L${x + w} 346L${x + w + (x + w / 2 - 200) * 0.1} ${y2 - 8}L${x + w / 2 + (x - 190) * 0.1} ${y2 + 6}L${x + (x + w / 2 - 200) * 0.1} ${y2 - 8}Z`, c, { depth: 0.35 }) + rivets([[x + w / 2 + (x - 190) * 0.08, y2 - 16], [x + w / 2 + (x - 190) * 0.05, y2 - 44]], 3, '#b98a3c');
      return {
        bare: true, hose: '#54442f',
        arms: piece('M100 258Q120 270 144 260L141 276Q120 286 97 274Z', '#b98a3c', { depth: 0.3 }) + pen('M106 268l8 4l8 -2l8 2l8 -4', 1.4, 0.7),
        low: piece(W ? 'M144 336C138 400 130 440 120 500L150 516L180 502L204 520L232 502L260 516L284 498C272 440 264 400 256 336Z' : 'M140 336C134 390 130 430 126 468L150 482L180 468L204 486L232 468L258 482L278 466C270 430 266 390 260 336Z', '#6b5a41', { folds: ['M164 400Q162 440 156 476', 'M236 400Q240 440 246 476'] })
          + [[136, 26, 446, L], [240, 26, 444, L], [160, 26, 458, L2], [216, 26, 458, L2], [187, 28, 474, L]].map((a) => strip(...a)).join(''),
        torso: piece(W ? 'M158 180C142 190 136 210 138 236C142 280 144 310 142 342Q200 360 258 342C258 310 260 280 264 236C266 210 258 190 242 180Q200 222 158 180Z' : P.torso.replace(/C134 380 130 430 126 470C150 486 180 478 204 484C232 480 258 484 276 468C272 420 266 370 262 330/, 'Q200 350 262 330'), L, { folds: ['M152 262Q176 286 196 282', 'M250 262Q226 286 206 282', 'M160 310Q200 326 242 310'] })
          + two(piece('M146 200L164 192L206 268L190 280Z', L2, { depth: 0.25 })) + two(pen('M152 203L194 276', 1.4, 0.65, '#d8b67c') + piece('M144 312L190 276L200 290L148 332Z', L2, { depth: 0.2 }))
          + piece(balls([[200, 278, 23]]), '#b98a3c', { depth: 0.35 }) + pen('M184 284Q186 268 190 262L194 270H206L210 262Q214 268 216 284Q208 296 200 298Q192 296 184 284ZM193 279l4 2M207 279l-4 2M197 289h6', 2, 0.9),
        last: piece('M136 330Q200 348 264 328L265 350Q200 370 135 352Z', L2, { depth: 0.3 }) + rivets([[148, 345], [164, 349], [236, 349], [252, 345]], 3.4, '#b98a3c') + piece('M182 332H218L222 346L214 366H186L178 346Z', '#b98a3c', { depth: 0.3 }) + pen('M190 342l8 6M210 342l-8 6M192 356h16', 2, 0.85),
        top: piece('M166 170C136 152 100 170 84 214Q120 244 158 222C168 206 172 188 166 170Z', '#4c443c', { depth: 0.5 })
          + tufts([[0, 120, 36, 220], [1, 122, 37, 206], [2, 127, 34, 193], [3, 135, 27, 181], [4, 146, 16, 172]].flatMap(([row, c, half, y]) => Array.from({ length: Math.round(half / 3.3) }, (_, i, n = Math.round(half / 3.3)) => { const t = -1 + (2 * i) / (n - 1); return [c + t * half, y + t * t * 9 - (row ? 0 : 2), t * 9 - 3, 29, 5]; })), [F, '#7d7264', '#5f564c', F2]),
        collar: piece('M156 160L148 178Q172 214 200 222Q228 214 254 178L246 160Q226 194 200 200Q174 194 156 160Z', '#4c443c', { depth: 0.4 })
          + tufts([0, 1].flatMap((row) => Array.from({ length: 19 }, (_, i) => { const t = -1 + i / 9; return [200 + t * (48 - row * 3), 198 - t * t * (38 - row) - row * 10 + (row ? 0 : 4), t * 9, 25, 4.8]; })), [F2, '#9a8e7c', '#766c5f']),
      };
    },
    mage: () => {
      const B = '#2f4585', B2 = '#22336a', P2 = '#d8c48f', GL = '#7fd4ff';
      const star = (x, y, r) => `M${x} ${y - r}L${x + r * 0.24} ${y - r * 0.24}L${x + r} ${y}L${x + r * 0.24} ${y + r * 0.24}L${x} ${y + r}L${x - r * 0.24} ${y + r * 0.24}L${x - r} ${y}L${x - r * 0.24} ${y - r * 0.24}Z`;
      const stars = (a) => a.map(([x, y, r]) => `<path d="${star(x, y, r)}" fill="#f2dc97" stroke="${ink}" stroke-width=".8"/>`).join('');
      return {
        sleeve: B2, hose: '#3a3346',
        arms: piece('M134 190C110 200 102 230 99 262C92 300 78 350 62 392Q84 424 124 412C134 366 142 316 146 266Z', B, { folds: ['M108 270Q104 330 88 392', 'M126 272Q126 340 112 406'] }) + trim('M63 391Q84 422 123 411', 4.5) + stars([[96, 358, 5], [112, 330, 4]]),
        low: piece(W ? 'M146 322C136 400 108 560 84 742Q112 772 146 758Q176 782 204 764Q236 782 264 758Q298 770 324 738C298 560 266 400 254 322Z' : 'M140 322C132 420 118 580 106 738Q134 766 164 752Q184 770 204 758Q228 770 250 752Q280 764 306 734C292 580 270 420 260 322Z', B, { folds: ['M156 380Q140 560 126 736', 'M246 380Q264 560 284 732'] })
          + piece(W ? 'M182 322C176 440 164 600 152 756Q178 780 204 764Q232 780 256 756C244 600 226 440 218 322Z' : 'M180 322C174 440 168 600 164 752Q184 770 204 758Q228 770 250 752C242 600 228 440 220 322Z', P2, { folds: ['M190 380Q184 560 180 740', 'M212 380Q220 560 230 740'] }) + trim(W ? 'M181 330C176 440 164 600 153 755M219 330C226 440 243 600 255 755' : 'M179 330C174 440 168 600 165 751M221 330C228 440 241 600 249 751', 4)
          + pen(W ? 'M90 722Q116 752 148 738M256 738Q296 750 320 720' : 'M110 718Q136 746 163 732M251 732Q280 744 303 714', 2.4, 1, '#f2dc97') + stars(W ? [[132, 560, 8], [116, 640, 6], [142, 680, 5], [270, 560, 7], [290, 640, 8], [268, 690, 5], [148, 470, 5], [258, 470, 5]] : [[144, 560, 8], [130, 640, 6], [148, 690, 5], [264, 560, 7], [280, 640, 8], [262, 690, 5], [150, 470, 5], [254, 470, 5]])
          + pen('M201 424l10 16l-10 16l-10 -16ZM201 500a13 13 0 1 0 .1 0M201 506v14M194 513h14M203 576l11 18l-11 18l-11 -18Z', 2.2, 0.75, '#2f4585'),
        torso: piece('M158 176C138 186 132 208 134 232C138 270 142 300 140 336Q200 352 260 336C260 300 264 270 268 232C268 208 260 186 242 176Q200 216 158 176Z', B, { folds: ['M150 240Q170 280 180 330', 'M252 240Q232 280 222 330'] }) + piece('M170 196L200 226L232 196L222 336Q200 342 180 336Z', P2, { depth: 0.5 }) + trim('M170 196L181 336M231 196L221 336', 4),
        last: piece('M138 318Q200 338 262 316L263 344Q200 366 137 346Z', '#7a2f55', { depth: 0.4, folds: ['M142 330Q200 350 260 328'] }) + piece('M222 338L246 336L258 452L238 464L226 450Z', '#7a2f55', { depth: 0.4, folds: ['M234 350L242 450'] }) + trim('M226 448L238 462L258 450', 3) + piece(balls([[226, 342, 12]]), GOLD, { depth: 0.3 }) + `<circle cx="226" cy="342" r="6" fill="${GL}"/>`,
        top: piece('M160 166C120 160 84 190 72 238L96 232L104 250L124 236L138 248L150 230C164 212 170 186 160 166Z', B2, { depth: 0.6, folds: ['M140 180Q112 200 98 230', 'M150 188Q132 212 124 234'] }) + trim('M74 236L96 230L104 247L124 233L138 245L149 230', 3.6),
        collar: piece('M166 148C150 152 140 168 142 182Q172 224 200 236Q230 224 260 182C260 168 250 152 236 146C234 176 220 196 201 204C182 196 168 176 166 148Z', B2, { depth: 0.6 }) + trim('M166 149C168 176 182 196 201 204C220 196 234 176 236 147', 3.6) + trim('M143 183Q172 222 200 234Q230 222 259 183', 3.6) + piece('M200 222L213 240L200 262L187 240Z', GL, { depth: 0.2, glow: GL }) + pen('M200 222V262M187 240H213', 1, 0.5, '#f2fbff'),
      };
    },
    shadow: () => {
      const K = '#34323c', K2 = '#23212a', V = '#5b3a78', SI = '#a9adb5';
      const knife = (x, y) => piece(`M${x - 4} ${y}H${x + 4}V${y - 15}H${x - 4}Z`, K2, { depth: 0.2, line: 2 }) + piece(`M${x - 7} ${y}H${x + 7}V${y + 4}H${x - 7}Z`, SI, { depth: 0.1, line: 1.8 }) + piece(`M${x - 5} ${y + 4}H${x + 5}L${x + 3} ${y + 26}L${x} ${y + 33}L${x - 3} ${y + 26}Z`, '#5a4130', { depth: 0.2, line: 2 });
      return {
        sleeve: K2, hose: '#2b2931', boot: '#2a211d',
        arms: piece('M104 244C98 266 95 284 93 300L130 308C137 290 142 274 145 258Q124 258 104 244Z', K, { depth: 0.5, folds: ['M100 270Q120 282 140 276'] }) + pen('M94 320L128 328M92 334L124 342', 3.4, 0.9) + pen('M94 320L128 328M92 334L124 342', 1.8, 1, SI),
        low: piece(W ? 'M144 330C132 420 108 520 92 640L132 612L158 640L184 540L200 440L218 540L244 640L270 612L310 636C292 520 268 420 256 330Z' : 'M140 330C132 400 118 480 106 590L138 566L160 590L184 510L200 430L218 510L242 590L264 566L296 586C282 480 268 400 260 330Z', K2, { folds: ['M160 380Q146 480 134 570', 'M240 380Q254 480 268 570'] }) + two(pen(W ? 'M97 628L132 602L156 626L181 538L197 446' : 'M110 578L138 556L158 576L181 508L197 440', 2.4, 1, V)),
        torso: piece(CUIR, K, { folds: ['M152 228Q176 244 198 238', 'M250 228Q226 244 204 238'] }) + two(piece('M140 238L198 262V286L142 266Z', K2, { depth: 0.3 }) + piece('M143 274L198 296V318L144 302Z', K2, { depth: 0.3 })) + pen('M201 206V336', 2, 0.8) + pen('M201 206V336', 1, 0.6, SI)
          + piece('M146 196L162 186L262 312L250 328Z', '#4d3324', { depth: 0.2 }) + knife(176, 226) + knife(202, 258) + knife(228, 290),
        last: piece('M134 318Q200 340 266 316L267 350Q200 374 133 352Z', V, { depth: 0.5, folds: ['M138 330Q200 352 264 328', 'M138 342Q200 362 264 340'] }) + piece('M158 348L184 354L176 470L160 488L146 468Z', V, { depth: 0.5, folds: ['M168 360L162 470'] }) + piece('M134 340Q200 360 266 338L266 350Q200 372 134 352Z', '#4d3324', { depth: 0.2 }) + piece('M190 342H212V364H190Z', SI, { depth: 0.2 }),
        top: piece('M152 220C132 246 108 250 86 240L88 214Q122 228 154 204Z', K2, { depth: 0.5 }) + piece('M156 176C124 164 94 182 84 212L80 226Q112 236 142 218C156 208 162 192 156 176Z', K, { depth: 0.7, folds: ['M92 208Q118 216 150 196'] }) + pen('M82 224Q112 233 141 217', 2, 1, SI) + rivets([[138, 186], [116, 192]], 2.8, SI),
        collar: piece('M164 134C148 142 140 160 140 180Q170 222 200 232Q232 222 262 180C262 160 254 142 240 132C238 168 222 186 202 194C182 186 166 168 164 134Z', V, { depth: 0.7, folds: ['M150 158Q172 198 198 212', 'M252 156Q230 198 206 212', 'M146 176Q172 212 200 222'] }),
      };
    },
    paladin: () => {
      const I = '#e4e0d2', I2 = '#cbc6b6', B = '#2f5d94', GL = '#8fe0ff', G = GOLD;
      return {
        sleeve: '#c9b98e', hose: '#4b4a52',
        arms: piece('M104 246C98 272 93 298 91 322L125 330C134 306 140 284 143 262Q122 262 104 246Z', I, { depth: 0.6, lights: ['M108 262Q102 290 100 314'] }) + trim('M92 320L125 328', 3.6) + trim('M106 250Q122 262 142 262', 3),
        low: piece(W ? 'M146 336C136 420 118 520 104 628Q130 646 154 634Q178 650 202 636Q228 650 250 634Q276 644 298 624C282 520 264 420 254 336Z' : 'M142 336C136 400 130 450 124 506Q164 522 200 512Q240 522 278 504C270 450 264 400 258 336Z', B, { folds: ['M160 400Q150 470 144 520', 'M244 400Q252 470 260 520'] }) + trim(W ? 'M105 626Q130 644 154 632Q178 648 202 634Q228 648 250 632Q276 642 297 622' : 'M125 504Q164 520 200 510Q240 520 277 502', 3.4)
          + piece(W ? 'M180 350L222 350L230 600L202 630L172 600Z' : 'M180 350L222 350L228 566L202 594L174 566Z', I, { depth: 0.4 }) + trim(W ? 'M180 352L172 599L202 628L230 599L222 352' : 'M180 352L174 565L202 591L228 565L222 352', 3.6) + pen('M201 440V418M201 494V516M187 449L183 444M215 449L219 444M187 485L183 490M215 485L219 490', 7, 1) + pen('M201 440V418M201 494V516M187 449L183 444M215 449L219 444M187 485L183 490M215 485L219 490', 4, 1, G) + piece(balls([[201, 467, 14]]), G, { depth: 0.35 }),
        torso: piece(CUIR, I, { lights: ['M158 220Q150 264 160 314'] }) + two(trim('M152 196C176 214 190 240 196 286C186 310 168 324 146 326', 3.4)) + trim('M142 334Q200 352 258 334', 4.2) + piece('M201 212L222 236L201 270L180 236Z', G, { depth: 0.3 }) + piece('M201 221L214 237L201 260L188 237Z', GL, { depth: 0.2, glow: GL }) + pen('M201 221V260M188 237H214', 1, 0.5, '#fff')
          + [0, 1].map((i) => piece(`M${140 - i * 4} ${336 + i * 22}Q200 ${358 + i * 22} ${260 + i * 4} ${336 + i * 22}L${263 + i * 4} ${362 + i * 22}Q200 ${386 + i * 22} ${137 - i * 4} ${362 + i * 22}Z`, i ? I2 : I, { depth: 0.4 }) + trim(`M${137 - i * 4} ${361 + i * 22}Q200 ${384 + i * 22} ${263 + i * 4} ${361 + i * 22}`, 2.4)).join('')
          + two(piece('M130 382Q152 396 178 394L170 446L148 474L124 440Z', I, { depth: 0.6, lights: ['M142 400L138 438'] }) + trim('M125 439L148 471L170 445', 3)),
        top: piece('M150 224C134 250 106 254 82 242L86 216Q122 232 154 208Z', I2, { depth: 0.5 }) + trim('M83 241Q108 252 134 240', 2.8) + piece('M160 176C130 156 88 168 74 214Q108 236 144 218C158 208 166 194 160 176Z', I, { depth: 0.7, lights: ['M92 202Q104 180 130 174'] }) + trim('M75 213Q108 234 144 217', 4) + piece('M146 178C120 160 96 138 78 150C90 158 92 166 88 172C80 172 74 174 70 180C86 182 96 188 100 196C120 204 138 196 146 178Z', G, { depth: 0.4, folds: ['M92 158Q112 170 138 182', 'M88 178Q112 186 134 186'] }),
        collar: piece('M166 148Q200 176 236 148L252 186Q200 226 150 186Z', I, { depth: 0.5, folds: ['M158 170Q200 204 244 170'] }) + trim('M151 186Q200 224 251 186', 4) + trim('M167 150Q200 176 235 150', 3),
      };
    },
    doom: () => {
      const K = '#3f444a', K2 = '#2a2d32', GL = '#7dff8a', RED = '#4a1d22';
      const jag = (x, y, dx, dy, w) => piece(`M${x - w} ${y + 4}L${x + dx} ${y + dy}L${x + w} ${y - 2}Z`, K, { depth: 0.5 });
      return {
        sleeve: K2, sleeveOver: 'mail', hose: '#26272b', boot: '#2b2522',
        arms: piece('M102 244L112 256L104 262L98 284L106 290L96 298L91 326L125 334C134 308 140 286 144 262Q122 262 102 244Z', K, { depth: 0.6, lights: ['M112 276Q107 296 105 316'] }) + pen('M92 324L125 332', 2.4, 1, '#8b9298'),
        low: piece(W ? 'M144 336C132 420 112 520 92 634L112 616L124 650L146 618L160 652L180 560L200 470L220 560L242 652L256 618L278 650L290 616L310 630C290 520 268 420 256 336Z' : 'M140 336C134 400 122 480 108 576L126 560L138 590L156 562L170 590L186 520L200 450L216 520L232 590L246 562L264 590L276 560L294 572C280 480 268 400 260 336Z', RED, { folds: ['M160 400Q148 480 138 560', 'M240 400Q254 480 264 560'] }),
        torso: piece(CUIR, K, { lights: ['M156 222Q148 264 158 312'] }) + two(piece('M144 206L190 236L196 262L146 246Z', K2, { depth: 0.4 }) + piece('M142 256L196 276L194 300L148 290Z', K2, { depth: 0.4 }) + pen('M147 248L195 264M148 291L194 301', 1.4, 0.8, '#8b9298')) + glowing('M201 224L194 244L204 254L196 276L205 288L199 312M194 244L182 238M204 254L220 246M196 276L180 282M205 288L222 296', GL, 2.4)
          + [0, 1, 2].map((i) => piece(`M${140 - i * 4} ${334 + i * 20}L200 ${354 + i * 20}L${260 + i * 4} ${334 + i * 20}L${266 + i * 4} ${354 + i * 20}L236 ${366 + i * 20}L200 ${382 + i * 20}L164 ${366 + i * 20}L${134 - i * 4} ${354 + i * 20}Z`, i % 2 ? K2 : K, { depth: 0.4 })).join('')
          + two(piece('M126 392L160 408L186 412L176 450L160 492L146 460L122 468Z', K, { depth: 0.6, lights: ['M142 412L138 448'] }) + pen('M123 467L146 458L160 489L176 449', 1.6, 0.9, '#8b9298')),
        last: piece('M137 318L182 326L201 330L220 326L263 316L264 334L222 346L201 352L180 346L136 336Z', '#57442f', { depth: 0.3 }) + rivets([[148, 330], [164, 334], [238, 333], [253, 329]], 3, '#8b9298') + piece('M182 326C180 310 190 302 201 302C212 302 222 310 220 326C220 336 216 340 214 346L208 356H194L188 346C186 340 182 336 182 326Z', '#d8d0b8', { depth: 0.5 }) + `<path d="M187 324q6 -5 10 1q-1 9 -7 8q-4 -2 -3 -9ZM215 324q-6 -5 -10 1q1 9 7 8q4 -2 3 -9Z" fill="#0f130f"/><circle cx="192" cy="328" r="2.4" fill="${GL}"/><circle cx="210" cy="328" r="2.4" fill="${GL}"/>` + pen('M201 334l-3 6h6ZM196 348v7M201 348v8M206 348v7', 1.5, 0.9),
        top: jag(98, 192, -40, -34, 11) + jag(118, 180, -24, -54, 11) + piece('M150 224C134 252 106 258 78 248L88 236L80 226L88 214Q122 232 154 208Z', K2, { depth: 0.5 }) + piece('M160 176C126 156 86 176 74 218L92 214L100 230L116 220L130 230L146 216C160 206 166 192 160 176Z', K, { depth: 0.7, lights: ['M96 200Q108 182 132 176'] }) + pen('M75 217L92 212L100 228L116 218L130 228L146 215', 1.8, 0.9, '#8b9298') + jag(138, 176, -8, -44, 10) + glowing('M106 202L120 196L126 206L140 196', GL, 2),
        collar: piece('M168 150L152 126L146 168L152 190Q176 222 200 236Q226 222 250 190L256 166L250 124L234 150Q224 186 200 196Q178 186 168 150Z', K, { depth: 0.6, folds: ['M156 156Q170 194 196 212', 'M246 156Q232 194 206 212'] }) + pen('M167 151L153 130L148 168L154 190Q176 220 200 233Q226 220 248 190L254 166L249 128L235 151', 1.6, 0.9, '#8b9298'),
      };
    },
  })[n]();
  // ---- helmets and hoods: `hair` is what still shows: nothing, 'peek' (over the forehead) or 'below' (everything under the brim) ----
  const right = (x) => bendAll(x, ([a, b]) => [402 - a, b]).replace(/(id="|#)(h\d+c\d+)/g, '$1$2r');
  const pair = (x) => x + right(x);
  const DARK = `<path d="${OPEN}" fill="#1c130c"/>`;
  const SKULL = 'M156 100C146 42 172 10 203 9C242 9 260 44 250 98C249 124 246 142 236 158L223 150C234 124 238 100 234 84L209 78L202 104L195 78L168 84C163 96 163 114 171 140L161 140C156 122 156 110 156 100Z', EDGE = 'M163 138C157 110 160 94 168 83L195 77L202 102L209 77L234 83C239 102 236 126 225 150';
  // A hood lies on the hair, touches the cheeks and stays open at the throat, where the neck shows
  const HOOD = 'M200 193C208 186 216 174 222 160C230 144 239 124 241 100C243 70 230 46 202 42C174 44 159 68 158 98C158 122 166 144 176 160C182 174 191 186 200 193Z';
  const hood = (cloth, dark, hem, tall, extra = '') => ({ hair: 'peek', open: HOOD,
    inside: `<path d="${HOOD}" fill="${dark}"/>` + (only ? '' : neck + `<path d="M170 138Q198 170 230 136L226 158Q200 182 174 160Z" fill="#2a1008" opacity=".6" filter="url(#${id}s)"/>`),
    shade: extra + shade('M140 20H262V66Q234 72 204 70Q170 72 140 72Z', 0.5) + shade('M224 60C232 84 230 116 214 146L250 150V50Z', 0.28),
    over: piece(`M148 108C142 66 156 ${26 - tall} 196 ${14 - tall}C210 ${8 - tall} 224 ${9 - tall} 230 ${17 - tall / 2}C252 34 262 70 257 108C255 132 258 148 270 160C282 169 294 178 299 192C301 200 299 206 292 210C266 226 236 234 200 236C166 234 136 226 112 212C104 208 102 202 104 194C109 180 121 172 132 162C144 150 150 132 148 108Z${HOOD}`, cloth, { depth: 0.8, folds: [`M228 ${20 - tall / 2}Q247 44 250 88`, `M206 ${14 - tall}Q226 24 236 42`, 'M152 120Q154 146 136 172', 'M253 116Q252 146 268 172', 'M172 168Q160 190 136 208', 'M229 164Q242 190 266 208', 'M182 184Q176 206 178 228', 'M217 182Q224 206 222 228'] })
      + piece(ribbon(HOOD, 8.5, 8.5), hem, { depth: 0.35, line: S.line * 0.7 }) });
  /** The shadow a hat throws on the face and hair under it: `d` is the part of the head in shadow. */
  const shade = (d, o = 0.5) => { const c = `${id}c${++N}`; return `<clipPath id="${c}"><path d="${bend(jaw, ([x, y]) => [199 + (x - 199) * 1.05, y])}"/></clipPath><g clip-path="url(#${c})"><path d="${d}" fill="#2a1008" opacity="${o}" filter="url(#${id}s)"/></g>`; };
  /** Hats are drawn large, then sized to the skull: the crown as wide as the hair, the brim about twice that. */
  const fitHat = (x, k, dy) => bendAll(x, ([a, b]) => [202 + (a - 202) * k, (b < 40 ? 40 + (b - 40) * 0.94 : 40 + (b - 40) * 0.84) + dy]);
  const HEAD = (n) => ({
    // A painted helmet (`topped`, an <image>) with an opening for the hero's own face
    painted: () => ({ hair: 'peek', open: 'M165 93H232V130L222 152L196 164L172 150L164 124Z', shade: shade('M140 70H262V98Q202 106 140 98Z', 0.4),
      inside: '<path d="M162 84H234V139L223 156L210 162L196 165L181 162L173 152L163 136Z" fill="#a3977c"/>', over: raw(topped) }),
    // A painted hood: open down to the collar, dark inside, the neck showing
    hooded: () => ({ hair: 'peek', own: true, open: W ? 'M192.5 47.8L178.5 54.3L167.7 64.0L159.1 80.1L155.9 105.9L238.7 105.9L235.5 80.1L223.7 62.9L206.5 52.2Z' : 'M192.5 47.8L178.5 54.3L167.7 64.0L159.1 80.1L155.9 98.4L155.9 119.9L165.6 141.4L172.0 164.3L197.0 185.0L232.0 164.3L238.7 114.5L235.5 80.1L223.7 62.9L206.5 52.2Z', shade: shade('M140 30H262V70Q202 78 140 70Z', 0.4),
      behind: raw('<path d="M162 92H238L242 178L203 190L160 178Z" fill="#33251a"/>'), over: raw(topped) }),
    crown: () => {
      const jewel = (x, y, c, q = 6) => piece(`M${x} ${y - q * 1.3}L${x + q} ${y}L${x} ${y + q * 1.3}L${x - q} ${y}Z`, c, { depth: 0.2, line: 1.7 });
      return { hair: 'all', shade: shade('M140 40H262V78Q202 102 140 80Z', 0.34), inside: piece('M154 48Q202 24 250 48L250 60Q202 40 154 60Z', '#8a6428', { depth: 0.2 }), over: piece('M152 66L142 14L168 40L178 0L200 34L224 -2L234 38L262 12L252 66Q202 86 152 66Z', GOLD, { depth: 0.6, lights: ['M160 48L162 64'] }) + pen('M151 52Q202 72 253 52', 2, 0.75) + [[142, 13], [178, -1], [224, -3], [262, 11]].map(([x, y]) => piece(balls([[x, y, 5.5]]), '#f3ecdc', { depth: 0.2, line: 1.8 })).join('') + jewel(201, 48, '#b3202c', 9) + jewel(174, 44, '#2d6fb0') + jewel(229, 43, '#2d6fb0') };
    },
    antlers: () => {
      const A = '#b79a6c', h = (d, w, e = 2.5) => piece(ribbon(d, w, e), A, { depth: 0.5 });
      const leafs = [[158, 60, -30, '#5f8a48'], [172, 66, -14, '#4b7038'], [187, 70, -8, '#6f9a50'], [203, 71, 0, '#4b7038'], [219, 69, 10, '#6f9a50'], [234, 65, 16, '#5f8a48'], [247, 59, 30, '#4b7038']];
      return { hair: 'all', shade: shade('M140 50H262V74Q202 96 140 76Z', 0.3), over: pair(h('M150 -8C134 -10 118 -20 110 -36', 8) + h('M128 -30C130 -44 128 -54 120 -66', 7) + h('M162 14C146 14 130 10 120 2', 8) + h('M170 50C164 20 148 2 138 -16C130 -32 134 -56 146 -74', 13)) + pen('M152 60Q202 82 252 60', 9, 0.95) + pen('M152 60Q202 82 252 60', 6, 1, '#6b4a2c') + leafs.map(([x, y, a, c]) => { const g = piece(`M${x} ${y + 9}C${x - 11} ${y + 2} ${x - 9} ${y - 12} ${x} ${y - 20}C${x + 9} ${y - 12} ${x + 11} ${y + 2} ${x} ${y + 9}Z`, c, { depth: 0.3, line: 1.9, folds: [`M${x} ${y + 5}V${y - 12}`] }); const t = (a * Math.PI) / 180; return bendAll(g, ([p, q]) => [x + (p - x) * Math.cos(t) - (q - y) * Math.sin(t), y + (p - x) * Math.sin(t) + (q - y) * Math.cos(t)]); }).join('') + piece(balls([[180, 76, 4.5], [195, 79, 4.5], [212, 78, 4.5]]), '#b3302a', { depth: 0.2, line: 1.6 }) };
    },
    plague: () => ({ masked: true, inside: DARK, over: piece('M148 100C142 60 168 30 203 28C242 30 262 62 254 106C254 136 264 162 280 188Q202 244 122 190C142 162 150 132 148 100Z', '#2d2826', { folds: ['M150 130Q148 160 138 182', 'M254 130Q254 158 266 182', 'M226 178Q216 196 208 212'] })
        + piece('M162 84Q202 68 244 84C246 112 238 138 222 152C206 162 186 164 172 150C162 132 158 110 162 84Z', '#7a5a3a', { depth: 0.6 }) + piece('M184 104C176 136 156 172 120 202C170 198 212 172 226 126C222 106 200 94 184 104Z', '#8d6a45', { depth: 0.8, lights: ['M184 124Q170 158 146 184'], folds: ['M222 130Q196 172 136 196'] }) + pen('M176 148l6 5M166 162l6 5M154 176l5 5M196 150l5 5M184 164l5 5', 1.8, 0.85)
        + [[180, 98], [226, 98]].map(([x, y]) => piece(balls([[x, y, 16]]), '#b98a3c', { depth: 0.3 }) + piece(balls([[x, y, 10.5]]), '#b3261e', { depth: 0.3, line: 2, glow: '#ff5a3a' }) + pen(`M${x - 5} ${y - 4}q3 -4 7 -3`, 2, 0.8, '#ffd9c8')).join('')
        + `<path d="M158 70Q204 100 248 70L246 92Q204 110 161 92Z" fill="#170a06" opacity=".55" filter="url(#${id}s)"/>` + fitHat(piece('M100 46C114 34 160 28 204 28C250 28 294 34 308 46C300 62 262 80 204 81C146 80 108 62 100 46Z', '#231f1e', { depth: 0.5 }) + piece('M154 46C152 16 162 -8 172 -14Q204 -26 238 -14C248 -6 256 16 254 46Q244 62 204 63Q164 62 154 46Z', '#2d2826', { depth: 0.7 }) + piece('M154 32Q166 47 204 48Q242 47 254 32L254 46Q244 64 204 65Q164 64 154 46Z', '#7a1f1f', { depth: 0.3 }), 0.84, 2) }),
    ranger: () => {
      // A boiled-leather archer's cap: stitched panels, a riveted brow band, flaps over the ears and a strap under the chin
      const L = '#7a5330', D = '#4e3220', flap = 'M156 84C150 102 151 122 158 138C163 142 170 141 173 136C168 120 166 102 168 86Z';
      return { hair: 'peek', open: 'M154 92C158 80 172 72 202 72C232 72 246 80 250 92L250 100H154Z', shade: shade('M140 60H262V84Q202 98 140 86Z', 0.45),
        over: pen('M165 134Q202 182 239 134', 4.2, 1) + pen('M165 134Q202 182 239 134', 2.2, 1, '#6b4426')
          + pair(piece(flap, L, { depth: 0.6, folds: ['M160 100Q158 118 164 134'] }) + rivets([[164, 132]], 2.4))
          + piece('M154 92C146 50 164 16 202 14C240 16 258 50 250 92C246 82 232 72 202 72C172 72 158 82 154 92Z', L, { depth: 0.8, lights: ['M176 30Q164 46 162 68'], folds: ['M202 16V70', 'M178 22Q166 48 170 74', 'M226 22Q238 48 234 74'] })
          + pen('M198 22v6M198 36v6M198 50v6M206 22v6M206 36v6M206 50v6', 1.2, 0.7, '#c9a070')
          + piece(ribbon('M154 92C158 80 172 70 202 70C232 70 246 80 250 92', 9, 9), D, { depth: 0.4, line: S.line * 0.8 }) + rivets([[162, 81], [182, 73], [202, 71], [222, 73], [242, 81]], 2.4) };
    },
    knight: () => ({ inside: DARK, over: piece('M206 10C196 -16 212 -42 240 -42C272 -42 296 -12 294 30C292 64 284 92 270 118C270 88 266 52 248 28C236 14 220 8 206 10Z', '#a3302a', { folds: ['M218 -4Q256 -8 274 92', 'M222 -22Q272 -14 284 60', 'M238 10Q260 34 270 82'] }) + piece(SKULL, '#b3bcc0', { depth: 0.6, lights: ['M176 30Q163 50 161 74'], folds: ['M204 10Q209 34 205 60'] }) + piece('M146 72C152 48 174 38 202 38C232 38 254 48 260 70L250 82Q202 56 157 86Z', '#98a2a7', { depth: 0.5, lights: ['M164 62Q180 48 200 47'] }) + pen('M170 64L192 56M172 70L192 62M214 56L238 64M214 62L236 69', 2.6, 0.95) + trim('M157 85Q202 57 250 81', 2.6) + rivets([[155, 72], [250, 70]], 4) + trim('M162 139C156 112 159 96 164 88M239 86C239 104 236 128 225 150', 2.6) }),
    wolf: () => {
      const F = '#6e6459', F2 = '#8a7f70', side = (i, n) => { const t = 1 - i / (n - 1); return [153 - Math.sin(t * 3) * 3 - t * 8, 70 + t * 92, -9, 30, 5.5]; };
      return { hair: 'peek', inside: DARK, shade: shade('M140 40H262V94Q202 110 140 94Z', 0.4), over: piece(`M150 112C138 56 162 14 203 8C248 14 266 58 254 114C254 140 262 158 272 178Q200 226 130 180C142 160 152 136 150 112Z${OPEN}`, '#544b42', { depth: 0.7 })
          + tufts([0, 1, 2].flatMap((row) => Array.from({ length: 23 - row * 3 }, (_, i, n = 22 - row * 3) => { const t = -1 + (2 * i) / n; return [201 + t * (62 - row * 5), 198 - row * 11 - t * t * 26, t * 8, 26, 4.8]; })), [F, F2, '#7d7264', '#5f564c'])
          + pair(tufts(Array.from({ length: 13 }, (_, i) => side(i, 13)), [F, F2, '#5f564c']) + tufts(Array.from({ length: 12 }, (_, i) => [159 + (11 - i) * 0.4, 66 + (11 - i) * 8, -5, 26, 4.8]), [F2, '#7d7264', F]))
          + pair(piece('M166 34C150 18 144 -8 148 -30C166 -20 182 -4 190 14Z', F, { depth: 0.5 }) + piece('M166 22C156 8 152 -6 153 -18C164 -10 174 2 179 12Z', '#3c2f29', { depth: 0.2, line: 1.4 }))
          + piece('M154 58C150 28 172 4 201 4C230 4 252 28 248 58C246 70 236 74 226 72C224 86 214 94 201 94C188 94 178 86 176 72C166 74 156 70 154 58Z', F2, { depth: 0.8, folds: ['M201 10V48', 'M180 70Q186 54 184 42', 'M222 70Q216 54 218 42'] })
          + tufts([[176, 18, -5, 20, 5], [190, 12, -2, 20, 5], [212, 12, 2, 20, 5], [226, 18, 5, 20, 5], [164, 40, -5, 18, 5], [238, 40, 5, 18, 5]], [F, '#7d7264'])
          + pair(`<path d="M170 46Q180 38 191 50Q180 55 170 46Z" fill="#e0a63a" stroke="${ink}" stroke-width="2"/><circle cx="182" cy="48" r="2.6" fill="#1a0d08"/>` + pen('M166 42Q180 32 193 46', 2.6, 0.9) + piece('M181 84L185 99L190 89Z', '#efe6cf', { depth: 0.1, line: 1.5 })) + piece('M191 78Q201 72 211 78Q210 89 201 91Q192 89 191 78Z', '#1f1613', { depth: 0.2 }) };
    },
    mage: () => ({ hair: 'below', from: 66,
      // Pulled down onto the head: the band curves down over the temples, the brim follows it and droops at the sides
      shade: shade('M140 56H262V80Q202 92 140 82Z', 0.5),
      over: piece('M112 98C120 80 140 66 160 62Q202 52 244 62C264 66 284 80 292 98C282 104 268 98 256 92C248 80 228 72 202 72C176 72 156 80 148 92C136 98 122 104 112 98Z', '#22336a', { depth: 0.5, folds: ['M124 92Q138 80 152 76', 'M280 92Q266 80 252 76'] }) + trim('M113 99C122 104 136 98 148 92C156 80 176 72 202 72C228 72 248 80 256 92C268 98 282 104 291 99', 2.8)
        + piece('M154 72C158 40 168 4 184 -26C194 -46 216 -60 242 -52C230 -46 224 -36 226 -22C232 6 244 40 250 72Z', '#2f4585', { folds: ['M186 -16Q204 -8 228 -14', 'M172 14Q198 24 232 18', 'M238 24Q232 40 240 62', 'M168 50Q170 30 176 14'] })
        + piece('M153 74C160 62 178 56 202 56C226 56 244 62 251 74C248 80 230 72 202 72C174 72 156 80 153 74Z', '#7a2f55', { depth: 0.5 })
        + [[192, 0, 7], [222, 30, 5], [178, 34, 5], [214, -30, 4]].map(([x, y, q]) => `<path d="M${x} ${y - q}L${x + q * 0.24} ${y - q * 0.24}L${x + q} ${y}L${x + q * 0.24} ${y + q * 0.24}L${x} ${y + q}L${x - q * 0.24} ${y + q * 0.24}L${x - q} ${y}L${x - q * 0.24} ${y - q * 0.24}Z" fill="#f2dc97" stroke="${ink}" stroke-width=".9"/>`).join('')
        + piece('M202 56L209 64L202 73L195 64Z', '#7fd4ff', { depth: 0.2, glow: '#7fd4ff' }) }),
    dragon: () => {
      const R = '#8f2a1c', K = '#33241f', BONE = '#e6d3a6';
      return { inside: DARK, over: pair(piece('M168 52C140 52 108 30 104 -14C102 -32 108 -46 118 -56C116 -30 128 -8 150 2C166 8 180 20 180 36Z', BONE, { depth: 0.7, folds: ['M112 4Q122 4 128 -8', 'M122 22Q134 18 140 4', 'M138 38Q150 30 154 14'] })) + piece(SKULL, R, { depth: 0.8, inner: grid([150, 4, 256, 164], 18, 14, ['#a32d20', '#93261b', '#b33a28', '#861f18']) }) + trim(EDGE, 3.2)
          + [[203, -24, 12, 34], [203, -2, 11, 30], [203, 20, 10, 26]].map(([x, y, w, h]) => piece(`M${x - w} ${y + h}Q${x - w * 0.4} ${y + h * 0.4} ${x + 4} ${y}Q${x + w * 0.8} ${y + h * 0.5} ${x + w} ${y + h}Q${x} ${y + h + 6} ${x - w} ${y + h}Z`, BONE, { depth: 0.4 })).join('')
          + piece('M160 78C168 62 186 56 202 64C218 56 238 62 246 78L234 88L210 78L202 92L194 78L168 90Z', K, { depth: 0.5 }) + trim('M168 89L194 78L202 91L210 78L234 87', 2.8) + pair(piece('M158 112L172 108C172 126 178 142 192 154C174 158 160 140 158 112Z', K, { depth: 0.4 }) + trim('M172 109C172 126 178 142 191 153', 2.4)) };
    },
    wyvern: () => {
      const R = ['#3f6b46', '#355d3e', '#4b7a4d', '#2d5238'], K = '#4a2f20', BONE = '#e2d3a8';
      const fin = piece('M166 100C158 66 132 30 88 10C98 32 96 46 86 58C102 60 108 72 102 88C118 90 126 102 122 120C138 116 154 112 166 104Z', '#274238', { depth: 0.8 }) + ['M162 92C146 62 120 32 91 13', 'M162 95C140 74 116 62 89 59', 'M162 98C142 90 122 86 105 88', 'M162 101C148 104 134 110 124 118'].map((d) => piece(ribbon(d, 7, 2), BONE, { depth: 0.2, line: 1.7 })).join('');
      return { inside: DARK, over: pair(fin) + piece(SKULL, R[0], { depth: 0.8, inner: grid([150, 4, 256, 164], 18, 14, R, { shine: '#dff0c0' }) }) + piece(ribbon(EDGE, 8, 7), K, { depth: 0.2, line: 2 })
        + piece('M203 -14C212 4 216 30 214 58L203 92L192 58C190 30 194 4 203 -14Z', BONE, { depth: 0.5, folds: ['M196 18Q203 24 211 18', 'M194 36Q203 43 213 36', 'M194 54Q203 62 213 54'] }) + piece('M203 24L209 35L203 47L197 35Z', '#c9f06a', { depth: 0.1, glow: '#a6e05a' }) };
    },
    shadow: () => {
      // A padded coif quilted in black, round the head, ears and jaw, with the mask wound over nose and mouth
      const FACE = 'M222 150C234 142 242 128 242 106C244 86 234 74 202 72C170 74 160 86 162 106C162 128 170 142 182 150Z';
      const mask = piece('M160 106Q178 111 189 101Q206 111 239 101C238 124 232 138 224 150L216 188L184 188L174 150C164 138 160 122 160 106Z', '#5b3a78', { depth: 0.7, folds: ['M163 116Q190 127 236 112', 'M166 130Q196 143 231 126', 'M174 146Q200 158 224 144', 'M180 164Q200 174 220 162', 'M189 103Q184 110 186 118'] });
      return { hair: 'peek', open: FACE, masked: true, shade: shade('M140 60H262V90Q202 100 140 90Z', 0.4),
        over: piece(`M150 96C140 50 162 12 202 12C242 12 264 50 254 96C256 124 250 148 238 170Q202 182 166 170C154 148 148 124 150 96Z${FACE}`, '#2b2932', { depth: 0.8, folds: ['M202 14V70', 'M182 16Q166 40 166 74', 'M222 16Q238 40 238 74', 'M164 16Q148 50 152 100', 'M240 16Q256 50 252 100', 'M154 112Q156 144 168 166', 'M250 112Q248 144 236 166'] })
          + pen(FACE, 2.4, 0.8, '#4a4656') + mask };
    },
    paladin: () => {
      const I = '#e4e0d2', GL = '#8fe0ff', wing = piece('M236 74C262 50 290 14 304 -20C312 10 308 34 296 54C306 50 316 48 324 48C316 68 300 82 284 90C292 90 298 92 302 94C286 110 260 110 240 100Z', GOLD, { depth: 0.5, folds: ['M246 80Q278 52 302 2', 'M248 90Q280 78 312 56', 'M248 98Q272 98 290 96'] });
      return { inside: DARK, over: pair(wing) + piece(SKULL, I, { depth: 0.6, lights: ['M180 24Q166 40 163 66'] }) + piece('M196 10Q203 -6 211 10L214 74L202 100L190 74Z', GOLD, { depth: 0.4 }) + trim(EDGE, 3.6) + piece('M202 34L212 49L202 66L192 49Z', GL, { depth: 0.2, glow: GL }) + pen('M202 34V66M192 49H212', 1, 0.5, '#fff') };
    },
    doom: () => {
      const K = '#3f444a', K2 = '#2a2d32', GL = '#7dff8a';
      const spike = (x, y, dx, h, w) => piece(`M${x - w} ${y}L${x + dx} ${y - h}L${x + w} ${y}Z`, K, { depth: 0.5 });
      return { masked: true, over: spike(166, 46, -20, 50, 9) + spike(186, 30, -8, 60, 9) + spike(220, 30, 10, 60, 9) + spike(240, 46, 22, 50, 9) + spike(203, 26, 0, 78, 11)
          + piece('M152 92C144 40 172 12 203 10C240 12 262 42 252 94L250 130L236 144L230 162L214 162L203 180L191 162L176 162L170 144L156 130Z', K, { depth: 0.8, lights: ['M176 34Q162 54 160 80'] })
          + piece('M155 50Q203 18 251 50L254 66Q203 36 152 66Z', K2, { depth: 0.4 }) + rivets([[168, 52], [186, 43], [220, 43], [238, 52]], 2.6, '#8b9298')
          + `<path d="M162 84L197 96L194 110L168 102ZM244 82L209 96L212 110L238 100Z" fill="#070a08" stroke="${ink}" stroke-width="2"/>` + `<path d="M170 91L192 99L190 104L173 99ZM236 89L214 99L216 104L233 98Z" fill="${GL}" filter="url(#${id}glow)"/><path d="M170 91L192 99L190 104L173 99ZM236 89L214 99L216 104L233 98Z" fill="${GL}"/>`
          + piece('M203 72L212 98L208 130L203 138L198 130L194 98Z', K2, { depth: 0.4 }) + pen('M178 120L182 148M187 124L190 156M219 124L216 156M228 120L224 148', 3, 0.95) + pen('M157 128L171 142L177 160M249 128L235 142L229 160', 1.8, 0.9, '#8b9298') };
    },
  })[n]();

  // ---- weapons: back (long ones: drawn in front, the part above the hand last of all), front (before the legs), other (in the other hand). The hand closes round x 97, y 420. ----
  const BLADE = '#d3dadc';
  // Staffs are drawn upright round x 95, then leaned so the head clears a hat
  const lean = (x) => bendAll(x, ([a, b]) => [a + (b - 420) * 0.07, b]);
  const gem = (x, y, w, h, col = '#4fb8f0') => piece(`M${x} ${y - h}L${x + w} ${y - h * 0.35}L${x + w * 0.8} ${y + h * 0.45}L${x} ${y + h}L${x - w * 0.8} ${y + h * 0.45}L${x - w} ${y - h * 0.35}Z`, col, { depth: 0.1, glow: '#7fd4ff' }) + `<path d="M${x} ${y - h}L${x - w} ${y - h * 0.35}L${x - w * 0.25} ${y - h * 0.2}ZM${x - w} ${y - h * 0.35}L${x - w * 0.25} ${y - h * 0.2}L${x} ${y + h}L${x - w * 0.8} ${y + h * 0.45}Z" fill="#d8f4ff" opacity=".7"/><path d="M${x + w} ${y - h * 0.35}L${x + w * 0.3} ${y - h * 0.2}L${x} ${y + h}L${x + w * 0.8} ${y + h * 0.45}Z" fill="#12508c" opacity=".45"/>`;
  const shaft = (col, y0 = 110) => piece(`M89 ${y0}H101L100 776H90Z`, col, { depth: 0.3, folds: [`M96 ${y0 + 30}V380`, 'M95 500V740'] });
  const foot = piece('M86 752H104L101 780L95 798L89 780Z', GOLD, { depth: 0.3 }), grip = piece('M87 372H103V468H87Z', '#2c2748', { depth: 0.3 }) + pen('M88 384L102 376M88 400L102 392M88 416L102 408M88 432L102 424M88 448L102 440M88 464L102 456', 2, 0.9, '#d9a83c') + trim('M86 371H104M86 469H104', 3.4);
  const cuff = (y) => piece(`M84 ${y}H106L103 ${y + 18}H87Z`, GOLD, { depth: 0.3 });
  const WEAPON = (n) => ({
    // Nothing in the hand, closed as if holding something: a picture (the Gemini test) adds the weapon
    // A painted weapon (`held`, an <image>) in a straight or a slanted fist, or a tall one (a crook) that passes in front of the shoulder
    grip: () => ({ back: '', front: held }), slant: () => ({ back: '', front: held, slant: true }), staff: () => ({ back: '', front: held, tall: true }),
    frostbite: () => ({ front: piece('M82 472L114 472L118 536L108 552L122 594L110 618L116 690L98 800L84 700L90 644L76 612L88 570L78 530Z', '#8fd0ee', { depth: 0.2, glow: '#9fe0ff' }) + `<path d="M82 472L98 472L98 800L84 700L90 644L76 612L88 570L78 530Z" fill="#e4f7ff" opacity=".7"/>` + pen('M98 480V780M98 552L108 552M98 570L88 570M98 618L110 618M98 644L90 644', 1.5, 0.55, '#3f7ba6') + piece('M92 398H104V462H92Z', '#e8e2d4', { depth: 0.1 }) + pen('M92 410L104 416M92 424L104 430M92 438L104 444', 1.8, 0.8, '#5f8fb4') + piece('M98 450L56 430L76 454L44 466L82 474L98 490L114 474L152 466L120 454L140 430Z', '#cdeefb', { depth: 0.3 }) + piece('M98 372L108 388L98 404L88 388Z', '#8fd0ee', { depth: 0.2 }) }),
    storm: () => {
      const bolt = piece('M86 130L52 96L66 92L38 40L80 80L68 86L92 116Z', '#e8b93c', { depth: 0.3 });
      return { back: lean(shaft('#27364f', 110) + foot + grip + cuff(176) + bolt + bendAll(bolt, ([a, b]) => [190 - a, b]).replace(/(id="|#)(h\d+c\d+)/g, '$1$2y') + piece('M95 -34L116 56L106 120H84L74 56Z', '#b8c6d2', { depth: 0.4 }) + glowing('M96 -8L88 34L102 48L91 80L97 108', '#8fe4ff', 3) + piece('M80 112H110L105 148H85Z', GOLD, { depth: 0.3 })) };
    },
    flail: () => {
      const spike = Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5 + 0.3, q = (x, y) => `${num(98 + x * Math.cos(a) - y * Math.sin(a))} ${num(694 + x * Math.sin(a) + y * Math.cos(a))}`; return piece(`M${q(30, -9)}L${q(60, 0)}L${q(30, 9)}Z`, '#aeb7bb', { depth: 0.3 }); }).join('');
      return { front: piece('M91 396H105L107 566H89Z', '#6b4426', { depth: 0.3 }) + trim('M89 470H106M89 480H106', 3) + piece('M86 552H110L106 580H90Z', '#4d5458', { depth: 0.3 }) + piece(balls([[98, 392, 10]]), '#4d5458', { depth: 0.3 }) + [592, 608, 624, 640, 654].map((y, i) => { const x = 98 + (i % 2 ? 2 : -2); return pen(`M${x - 5} ${y}a5 8 0 1 0 10 0a5 8 0 1 0 -10 0Z`, 6, 0.95) + pen(`M${x - 5} ${y}a5 8 0 1 0 10 0a5 8 0 1 0 -10 0Z`, 3, 1, '#98a2a7'); }).join('') + spike + piece(balls([[98, 694, 34]]), '#6f7a80', { depth: 0.8, lights: ['M76 684Q80 670 92 666'] }) + [[98, 694], [80, 702], [114, 706], [104, 676]].map(([x, y]) => piece(`M${x - 7} ${y + 4}L${x} ${y - 10}L${x + 7} ${y + 4}Q${x} ${y + 9} ${x - 7} ${y + 4}Z`, '#aeb7bb', { depth: 0.3, line: 1.8 })).join('') };
    },
    scythe: () => ({ back: lean(piece(ribbon('M95 796C100 700 90 600 95 500C100 400 90 300 96 200C98 150 104 100 110 50', 13, 12), '#3a2c2a', { depth: 0.4 }) + grip + piece('M120 58C84 14 24 30 2 150C26 106 62 92 112 104Z', '#c3ccd2', { depth: 0.6, folds: ['M112 76C76 56 40 70 18 112'] }) + glowing('M4 144C28 104 62 91 108 102', '#86f0d8', 2.4) + piece('M98 46L124 50L120 112L96 108Z', '#4a4241', { depth: 0.4 }) + piece('M110 22L122 50H98Z', '#4a4241', { depth: 0.3 }) + piece('M96 116L106 118L104 130L118 176L106 170L108 196L94 160Z', '#6b1f28', { depth: 0.4 })) }),
    phoenix: () => {
      const f = (x, y, dx, dy, w, c) => { const l = Math.hypot(dx, dy), nx = (-dy / l) * w * 1.9, ny = (dx / l) * w * 1.9; return piece(`M${x} ${y}Q${num(x + dx * 0.4 + nx)} ${num(y + dy * 0.4 + ny)} ${x + dx} ${y + dy}Q${num(x + dx * 0.4 - nx)} ${num(y + dy * 0.4 - ny)} ${x} ${y}Z`, c, { depth: 0.3, line: 2, folds: [`M${x} ${y}L${num(x + dx * 0.75)} ${num(y + dy * 0.75)}`] }); };
      const wing = [[92, 330, 40, -34, 12, '#8e2418'], [88, 292, 44, -46, 13, '#b5381e'], [82, 250, 44, -58, 14, '#d4602a'], [74, 206, 38, -66, 14, '#e88c34'], [66, 164, 26, -72, 13, '#f2b84a'], [60, 128, 6, -74, 12, '#f7d878']].map((a) => f(...a)).join('');
      return { bow: true, back: glowing('M60 124L60 716', '#ff9a3a', 1.8) + wing + bendAll(wing, ([a, b]) => [a, 840 - b]).replace(/(id="|#)(h\d+c\d+)/g, '$1$2y') + piece('M54 112C66 108 68 118 66 128C70 210 106 290 108 420C106 550 70 630 66 712C68 722 66 732 54 728C50 722 52 716 56 710C62 630 88 550 89 420C88 290 62 210 56 130C50 124 50 118 54 112Z', GOLD, { depth: 0.5 }) + piece('M88 384L108 384L108 458L88 458Z', '#7a1f16', { depth: 0.3 }) + trim('M87 383H109M87 459H109', 3) };
    },
    tome: () => ({ front: piece('M62 428L142 422L148 560L66 568Z', '#e8dcc0', { depth: 0.3 }) + pen('M68 560L146 553M67 553L146 546', 1.4, 0.6) + piece('M56 424L136 418L142 548L60 556Z', '#4b2a55', { depth: 0.6 }) + piece('M56 424L70 423L74 555L60 556Z', '#351b3d', { depth: 0.3 }) + [['M112 420L136 418L137 440Z'], ['M141 526L142 548L118 550Z'], ['M76 422L96 421L77 440Z'], ['M80 554L101 552L79 534Z']].map(([d]) => piece(d, GOLD, { depth: 0.2, line: 2 })).join('') + piece('M80 490Q108 458 134 486Q108 518 80 490Z', GOLD, { depth: 0.3 }) + piece('M86 489Q108 466 128 486Q108 510 86 489Z', '#f4efdc', { depth: 0.2, line: 2, glow: '#e36bff' }) + piece(balls([[107, 488, 9.5]]), '#a33ad0', { depth: 0.2, line: 1.8 }) + `<path d="M107 480Q111 488 107 496Q103 488 107 480Z" fill="#12060f"/>` }),
    rapier: () => {
      const rose = piece(balls([[98, 458, 15]]), '#b3202c', { depth: 0.5 }) + pen('M98 458q5 -5 7 1q0 8 -8 8q-10 -1 -9 -10q2 -10 12 -9q11 2 11 12', 2, 0.9) + pen('M88 448q4 -6 12 -5M110 464q-3 7 -11 8', 1.6, 0.7, '#f08a8a');
      return { front: piece('M94 474L102 474L99.500 806L96.500 806Z', '#dfe6e8', { depth: 0.1, line: 2.4 }) + piece('M94 396H102V452H94Z', '#2e4a2c', { depth: 0.1 }) + ['M62 470C74 488 92 478 98 466C108 452 128 452 136 468', 'M98 470C76 466 70 436 82 414C86 406 92 402 98 402', 'M90 470C86 500 108 520 100 552C96 574 102 590 98 606'].map((d) => piece(ribbon(d, 6.5, 4), '#4f7a3f', { depth: 0.3, line: 2 })).join('') + [[70, 480, -6, 8], [124, 455, 5, -9], [73, 440, -10, -2], [106, 530, 9, -3], [94, 560, -9, 2]].map(([x, y, a, b]) => piece(`M${x - 3} ${y - 3}L${x + a} ${y + b}L${x + 3} ${y + 3}Z`, '#2e4a2c', { depth: 0.1, line: 1.5 })).join('') + rose + piece('M112 466Q126 468 130 482Q114 484 110 472Z', '#5f8a48', { depth: 0.2, line: 1.8 }) + piece(balls([[98, 390, 8]]), GOLD, { depth: 0.3 }) };
    },
    trident: () => {
      const C = '#e0705a', side = piece('M92 120C62 120 48 92 52 56L40 60L56 14L70 60L62 58C62 82 74 98 92 98Z', '#3fa39a', { depth: 0.5 });
      return { back: lean(shaft('#1f5a62', 100) + piece('M86 752H104L101 780L95 798L89 780Z', C, { depth: 0.3 }) + grip + side + bendAll(side, ([a, b]) => [190 - a, b]).replace(/(id="|#)(h\d+c\d+)/g, '$1$2y') + piece('M95 -24L110 34L101 32L102 120H88L89 32L80 34Z', '#3fa39a', { depth: 0.5 }) + piece('M80 100H110L106 140H84Z', C, { depth: 0.4 }) + piece(balls([[95, 119, 11]]), '#f6f0ea', { depth: 0.4, glow: '#bff5ef' }) + ['M90 150C76 160 78 176 66 182', 'M100 156C114 164 112 182 124 188', 'M82 166C78 160 70 160 66 154'].map((d) => piece(ribbon(d, 7, 4), C, { depth: 0.2, line: 2 })).join('')) };
    },
    mage: () => ({ back: lean(shaft('#e4e0d2', 130) + foot + grip + gem(71, 74, 10, 32) + gem(119, 74, 10, 32) + gem(95, 52, 16, 58) + piece('M95 146C76 140 58 120 56 92C66 108 78 112 86 108L95 92L104 108C112 112 124 108 134 92C132 120 114 140 95 146Z', GOLD, { depth: 0.4, folds: ['M66 112Q80 126 92 130', 'M124 112Q110 126 98 130'] }) + cuff(142) + cuff(220)) }),
    ranger: () => ({ bow: true, back: pen('M58 96L60 748', 1.8, 0.95, '#efe6cf') + piece('M54 88C62 84 66 92 64 102C66 190 104 280 106 420C104 560 70 650 66 742C68 752 64 760 56 758C50 754 52 744 56 738C64 640 88 560 90 420C88 290 56 200 54 106C50 100 50 92 54 88Z', '#8a5a2c', { depth: 0.4, folds: ['M62 130C72 220 97 300 98 420C96 540 72 640 63 720'] }) + piece('M88 384L106 384L107 458L89 458Z', '#4a2c18', { depth: 0.3 }) + trim('M87 383H106M88 459H106', 3) + trim('M55 118L64 115M58 728L67 730', 3) }),
    knight: () => ({ front: piece('M88 468L108 468L105 770L98 798L91 770Z', BLADE, { depth: 0.1, folds: ['M98 480V740'], lights: ['M93 480L94 740'] }) + piece('M93 398H103V462H93Z', '#5a2a1c', { depth: 0.1 }) + piece('M58 456Q98 468 138 456L140 468Q98 482 56 468Z', '#c9a24a', { depth: 0.25 }) + piece(balls([[98, 392, 11]]), '#c9a24a', { depth: 0.3 }) + `<circle cx="98" cy="392" r="5" fill="#a3302a" stroke="${ink}" stroke-width="1.4"/>` }),
    wolf: () => ({ back: bendAll(piece('M72 120L82 119L106 796L95 797Z', '#6b4426', { depth: 0.3, folds: ['M80 240L97 700'] }) + pen('M82 384l10 5M82.5 396l10 5M83 408l10 5M83.5 420l10 5M84 432l10 5M84.5 444l10 5', 3.4, 0.9, '#3a2416')
        + piece('M66 138C44 124 20 124 -2 104C-10 150 -4 206 18 238C32 214 50 204 70 200Z', '#aeb7bb', { depth: 0.7, lights: ['M4 130Q4 180 18 214'], folds: ['M22 136Q18 176 30 206'] }) + piece('M88 136C104 126 118 124 132 112C138 144 134 180 122 206C112 198 102 196 90 198Z', '#98a2a7', { depth: 0.6, folds: ['M116 134Q118 164 112 188'] }) + piece('M62 128L92 127L95 206L65 208Z', '#4d5458', { depth: 0.4 }) + pen('M70 146l8 8l8 -9M70 166l8 8l8 -9M71 186l8 8l8 -9', 2, 0.9, '#d8c48c') + piece('M70 130L78 92L86 129Z', '#aeb7bb', { depth: 0.4 }) + piece('M91 770L106 769L107 798L93 799Z', '#4d5458', { depth: 0.3 }), ([a, b]) => [a + 9, b]) }),
    dragon: () => ({ front: piece('M86 470C80 540 84 590 78 640L88 636C84 690 92 750 112 798C112 750 118 720 114 680L122 684C112 620 118 540 112 470Z', '#8f2a1c', { depth: 0.3, folds: ['M99 490C96 580 98 680 108 770'] }) + glowing('M99 486C96 580 98 670 106 750', '#ffab3d', 3) + piece('M93 398H105V462H93Z', '#33241f', { depth: 0.1 }) + pen('M93 410L105 416M93 424L105 430M93 438L105 444', 1.6, 0.8, '#c9a45e')
        + piece('M98 452C80 450 62 440 52 420C50 446 62 470 86 478L98 486L112 478C136 470 148 446 146 420C136 440 118 450 98 452Z', '#e6d3a6', { depth: 0.5, folds: ['M62 444Q76 460 90 464', 'M136 444Q122 460 108 464'] }) + piece('M98 452C90 458 90 470 98 478C106 470 106 458 98 452Z', '#ffab3d', { depth: 0.2, glow: '#ffab3d' }) + pen('M98 456V474', 2.4, 0.9) + piece('M90 398L86 376L98 386L110 376L106 398Z', '#e6d3a6', { depth: 0.3 }) }),
    wyvern: () => {
      const fin = piece('M92 168C78 150 58 138 36 136C44 148 44 158 38 168C52 168 58 176 56 188C70 184 84 180 92 174Z', '#274238', { depth: 0.7 }) + ['M90 166C76 152 58 142 40 138', 'M90 169C74 166 58 166 42 168', 'M90 172C78 176 68 180 58 186'].map((d) => piece(ribbon(d, 5.5, 1.6), '#e2d3a8', { depth: 0.2, line: 1.5 })).join('');
      const flip = bendAll(fin, ([a, b]) => [190 - a, b]).replace(/(id="|#)(h\d+c\d+)/g, '$1$2y');
      return { back: lean(shaft('#4a2f20', 150) + piece('M86 752H104L101 780L95 798L89 780Z', '#e2d3a8', { depth: 0.3 }) + piece('M87 372H103V468H87Z', '#274238', { depth: 0.3 }) + pen('M88 384L102 376M88 400L102 392M88 416L102 408M88 432L102 424M88 448L102 440M88 464L102 456', 2, 0.9, '#e2d3a8')
        + piece('M84 156C66 118 60 66 82 16C90 0 102 -12 118 -18C110 6 126 44 124 86C122 116 114 138 106 156Z', '#cfd6c8', { depth: 0.4, folds: ['M96 150C86 110 86 60 104 8'] }) + glowing('M81 146C68 112 66 66 85 22C92 8 100 -2 110 -9', '#b6ee5e', 2.2) + fin + flip + piece('M82 154H108L104 196H86Z', '#e2d3a8', { depth: 0.4, folds: ['M85 168Q95 173 106 168', 'M86 182Q95 187 105 182'] }) + piece('M95 158C88 164 88 174 95 180C102 174 102 164 95 158Z', '#c9f06a', { depth: 0.1, glow: '#a6e05a' }) + pen('M95 161V177', 2, 0.95)) };
    },
    shadow: () => {
      const d = piece('M88 450L106 450C110 490 106 530 92 566C88 530 86 490 88 450Z', '#4a4856', { depth: 0.2, folds: ['M98 458C99 490 98 520 94 548'], glow: '#9a5fd0' }) + pen('M90 452C88 490 89 528 92 562', 1.8, 0.9, '#cda6f0') + piece('M78 440Q98 450 118 440L120 450Q98 460 76 450Z', '#a9adb5', { depth: 0.2 }) + piece('M92 396H104V444H92Z', '#23212a', { depth: 0.1 }) + piece('M98 378L107 391L98 402L89 391Z', '#7a52a0', { depth: 0.3 });
      return { front: d, other: bendAll(d, ([a, b]) => [394.5 - a, b]).replace(/(id="|#)(h\d+c\d+)/g, '$1$2q') };
    },
    paladin: () => ({ front: piece('M92 396H104L106 720H90Z', '#e4e0d2', { depth: 0.2 }) + trim('M90 470H106M90 480H106M90 640H106', 3.2) + pen('M93 402L103 410M93 416L103 424M93 430L103 438M93 444L103 452', 2.6, 0.9, '#8a6428') + piece(balls([[98, 390, 10]]), GOLD, { depth: 0.3 })
        + piece('M60 706L136 706L140 724V774L136 794L60 794L56 774V724Z', '#e4e0d2', { depth: 0.6, lights: ['M68 720V778'] }) + piece('M36 716L60 710V790L36 784Z', GOLD, { depth: 0.4 }) + piece('M160 716L136 710V790L160 784Z', GOLD, { depth: 0.4 }) + trim('M60 707V793M136 707V793', 3) + piece('M98 722L114 750L98 780L82 750Z', '#8fe0ff', { depth: 0.2, glow: '#8fe0ff' }) + pen('M98 722V780M82 750H114', 1.2, 0.5, '#fff') }),
    doom: () => ({ front: piece('M80 474L118 474L116 520L126 532L114 548L118 600L130 616L115 630L116 700L98 798L80 700L81 630L66 616L78 600L82 548L70 532L80 520Z', '#3f444a', { depth: 0.4, lights: ['M86 486L86 520M86 640L87 700'] }) + glowing('M98 488V520L91 532L98 544V592L105 606L98 620V720', '#7dff8a', 2.8) + piece('M92 398H104V464H92Z', '#2a2d32', { depth: 0.1 }) + pen('M92 410L104 416M92 424L104 430M92 438L104 444', 1.6, 0.8, '#8b9298') + piece('M44 440L62 458L98 452L134 458L152 440L146 474L98 486L50 474Z', '#2a2d32', { depth: 0.4 })
        + piece('M86 462C84 452 90 446 98 446C106 446 112 452 110 462C110 468 107 471 106 475L102 482H94L90 475C89 471 86 468 86 462Z', '#d8d0b8', { depth: 0.4 }) + `<circle cx="93" cy="462" r="3" fill="#7dff8a" stroke="${ink}" stroke-width="1.6"/><circle cx="103" cy="462" r="3" fill="#7dff8a" stroke="${ink}" stroke-width="1.6"/>` + piece('M98 374L108 388L98 402L88 388Z', '#3f444a', { depth: 0.3 }) }),
  })[n]();

  // ---- boots: drawn on the leg to the left, then carried over to the other leg ----
  const SUM = [[440, 402], [600, 407], [700, 421], [760, 424], [800, 425]];
  const feet = (x) => bendAll(x, ([a, b]) => [lerp(SUM, b) - a, b]).replace(/(id="|#)(h\d+c\d+)/g, '$1$2f') + x;
  const SOLE = 'C188 740 190 770 184 800C160 805 130 806 108 800C104 788 118 778 132 764C138 748 142 728 141 700';
  const TALL = `M138 614Q164 626 191 612C192 650 190 690 188 720${SOLE}C141 670 139 640 138 614Z`, SHORT = `M139 688Q164 700 190 686L188 720${SOLE}Z`;
  const SHIN = 'M140 612Q164 596 190 610C194 650 190 700 184 742Q164 752 144 744C140 700 136 650 140 612Z', FOOT = 'M144 736Q164 748 186 734C190 760 190 780 184 800C160 805 130 806 108 800C104 788 118 778 132 764C138 752 142 744 144 736Z';
  const lames = 'M138 758Q162 768 187 756M130 772Q156 782 187 772M120 784Q146 792 186 787';
  const knee = (col, extra = {}) => piece('M164 576C146 580 136 592 138 606C142 622 154 630 165 632C178 630 190 620 192 604C192 590 182 578 164 576Z', col, { depth: 0.5, ...extra });
  const claws = (col = '#e6d3a6') => [[112, 792, 0], [128, 795, 1], [146, 797, 2]].map(([x, y]) => piece(`M${x - 6} ${y - 8}Q${x + 5} ${y - 13} ${x + 8} ${y}Q${x - 2} ${y + 3} ${x - 13} ${y + 8}Q${x - 10} ${y - 2} ${x - 6} ${y - 8}Z`, col, { depth: 0.3, line: 2 })).join('');
  const BOOTS = (n) => ({
    plague: () => piece(TALL, '#2b2422', { depth: 0.7, folds: ['M140 752Q160 762 184 752'] }) + piece('M134 606Q164 622 195 604L193 632Q164 648 137 634Z', '#7a5a3a', { depth: 0.4 }) + [656, 684, 712].map((y) => piece(`M140 ${y}Q164 ${y + 11} 190 ${y - 2}L190 ${y + 8}Q164 ${y + 21} 140 ${y + 10}Z`, '#5a3f28', { depth: 0.2, line: 2 }) + piece(`M150 ${y + 1}H164V${y + 17}H150Z`, '#b98a3c', { depth: 0.2, line: 1.8 })).join('') + pen('M112 796Q150 802 183 796', 5, 0.9, '#5a3f28'),
    league: () => piece(TALL, '#b06a2c', { depth: 0.7, folds: ['M144 728Q164 738 186 726', 'M140 752Q160 762 184 752'] }) + piece('M130 584Q164 602 200 582L197 634Q182 650 164 646Q146 650 134 636Z', '#d08a3e', { depth: 0.6, folds: ['M140 600Q164 614 192 598'] }) + trim('M135 635Q146 648 164 644Q182 648 196 633', 3) + piece('M138 720Q164 732 191 718L190 732Q164 746 139 734Z', '#5a3018', { depth: 0.2 }) + piece('M152 720H176V742H152Z', GOLD, { depth: 0.3, line: 2 }) + pen('M152 660Q160 690 154 712M176 656Q168 690 174 712', 2, 0.75, '#f0c27a') + pen('M112 797Q150 803 183 797', 4, 0.9, '#5a3018'),
    frost: () => piece(TALL, '#5f8fb4', { depth: 0.7 }) + piece('M108 800L100 780L118 784L126 764L138 778L146 752L156 774L168 748L174 772L186 758L184 800Q146 806 108 800Z', '#cdeefb', { depth: 0.3, glow: '#9fe0ff' }) + pen('M126 766L128 796M146 754L148 798M168 750L168 798', 1.6, 0.5, '#4a86b0') + piece('M138 620L132 590L148 606L154 574L164 602L176 570L180 604L196 586L191 622L182 650L174 634L164 668L154 636L146 652Z', '#cdeefb', { depth: 0.4, glow: '#9fe0ff' }) + pen('M154 578L156 634M176 574L174 632', 1.6, 0.5, '#4a86b0') + pen('M164 690V728M148 699L180 719M180 699L148 719', 3, 1, '#e8f8ff'),
    ranger: () => piece(TALL, '#6b4426', { depth: 0.7, folds: ['M144 728Q164 738 186 726', 'M140 752Q160 762 184 752'] }) + pen('M158 640L172 652M172 640L158 652M158 660L172 672M172 660L158 672M158 680L172 692M172 680L158 692', 2.2, 0.9, '#e2c48e') + piece('M134 606Q164 620 195 604L197 630L180 644L164 634L148 646L132 632Z', '#56703c', { depth: 0.5 }) + pen('M137 630L148 641L164 629L180 639L193 628', 1.5, 0.8, '#e2c48e') + piece('M139 712Q164 724 190 710L190 724Q164 738 140 726Z', '#4a2c18', { depth: 0.2 }) + piece('M156 714H172V732H156Z', GOLD, { depth: 0.2, line: 2 }),
    knight: () => piece(FOOT, '#98a2a7', { depth: 0.6 }) + pen(lames, 2, 0.85) + piece(SHIN, '#b3bcc0', { depth: 0.6, lights: ['M150 634Q148 680 153 722'], folds: ['M166 636Q168 690 165 742'] }) + trim('M145 742Q164 751 183 740', 2.8) + knee('#b3bcc0', { lights: ['M148 596Q154 586 164 584'] }) + trim('M139 607Q146 628 165 631Q184 628 191 605', 2.8) + rivets([[164, 604]], 4),
    wolf: () => piece(TALL, '#5a3a24', { depth: 0.7, folds: ['M140 752Q160 762 184 752'] }) + pen('M140 660L188 690M190 660L141 690M141 696L187 726M188 696L142 726', 6.5, 0.95) + pen('M140 660L188 690M190 660L141 690M141 696L187 726M188 696L142 726', 3.6, 1, '#a07a4a') + tufts([0, 1].flatMap((q) => Array.from({ length: 11 }, (_, k) => [139 + k * 5.2, 622 - q * 12 + Math.sin((k / 10) * Math.PI) * 6, (k - 5) * 0.8, 28, 5])), ['#6e6459', '#8a7f70', '#7d7264', '#5f564c']),
    mage: () => piece(`M139 668Q164 680 190 666L188 720C188 740 190 770 184 800C160 805 130 806 112 800C96 796 84 782 86 766C88 754 102 752 104 762C98 762 98 772 108 774C120 774 136 752 141 712Z`, '#2f4585', { depth: 0.7, folds: ['M144 734Q164 744 186 732', 'M138 756Q160 766 186 756'] }) + trim('M139 668Q164 680 190 666', 4) + trim('M113 799Q150 805 184 799', 2.6) + piece(balls([[94, 757, 6]]), GOLD, { depth: 0.2 }) + piece('M164 694L168 706L180 710L168 714L164 726L160 714L148 710L160 706Z', '#f2dc97', { depth: 0.1, line: 1.5 }),
    dragon: () => piece(TALL, '#2c2020', { depth: 0.6 }) + piece(FOOT, '#93261b', { depth: 0.7, inner: grid([100, 736, 196, 804], 17, 13, ['#a32d20', '#93261b', '#b33a28']) }) + claws() + piece('M142 618Q164 630 190 616L186 700L166 744L146 702Z', '#9c2a1e', { depth: 0.8, inner: grid([134, 610, 196, 750], 18, 14, ['#a32d20', '#93261b', '#b33a28', '#861f18']) }) + trim('M143 620L147 701L166 741L185 699L189 618', 2.8) + knee('#9c2a1e') + trim('M139 607Q146 628 165 631Q184 628 191 605', 2.6) + piece('M156 612Q152 590 160 566Q172 590 174 612Q164 618 156 612Z', '#e6d3a6', { depth: 0.4 }),
    wyvern: () => piece('M146 664C130 650 114 640 96 636C104 650 104 662 98 672C112 674 118 684 114 698C128 696 140 698 148 704Z', '#274238', { depth: 0.8 }) + ['M146 668C130 654 116 646 100 640', 'M146 678C132 672 118 670 102 672', 'M146 690C136 690 126 692 117 696'].map((d) => piece(ribbon(d, 6, 1.8), '#e2d3a8', { depth: 0.2, line: 1.6 })).join('') + piece(TALL, '#4a2f20', { depth: 0.7 }) + piece(FOOT, '#355d3e', { depth: 0.7, inner: grid([100, 736, 196, 804], 17, 13, ['#3f6b46', '#355d3e', '#4b7a4d'], { shine: '#dff0c0' }) }) + claws('#e2d3a8') + piece('M142 632Q164 644 190 630L187 716Q164 730 144 718Z', '#3f6b46', { depth: 0.8, inner: grid([134, 624, 196, 730], 18, 14, ['#3f6b46', '#355d3e', '#4b7a4d', '#2d5238'], { shine: '#dff0c0' }) }) + piece('M135 610Q164 624 194 608L193 630Q164 646 137 632Z', '#4a2f20', { depth: 0.4 }) + piece(balls([[164, 628, 8]]), '#c9f06a', { depth: 0.1, glow: '#a6e05a' }) + pen('M164 622V634', 2, 0.95),
    shadow: () => piece(TALL, '#2b2931', { depth: 0.7, folds: ['M140 752Q160 762 184 752'] }) + [640, 662, 684, 706].map((y) => piece(`M139 ${y}Q164 ${y + 12} 191 ${y - 4}L190 ${y + 6}Q164 ${y + 22} 140 ${y + 10}Z`, '#5b3a78', { depth: 0.3, line: 2 })).join('') + piece('M136 606Q164 620 193 604L192 622Q164 638 138 624Z', '#23212a', { depth: 0.3 }) + pen('M139 609Q164 622 190 607', 1.6, 1, '#a9adb5') + piece('M140 640H150V672L145 684L140 672Z', '#5a4130', { depth: 0.2, line: 2 }) + piece('M142 620H148V638H142Z', '#23212a', { depth: 0.1, line: 2 }) + piece('M138 637H152V642H138Z', '#a9adb5', { depth: 0.1, line: 1.7 }),
    paladin: () => piece('M146 706C130 700 112 684 100 660C94 676 98 690 106 698C100 698 96 698 92 698C96 712 106 720 116 722C112 724 110 724 108 726C120 736 138 734 148 728Z', GOLD, { depth: 0.5, folds: ['M140 710Q118 700 104 676', 'M140 718Q118 716 100 702'] }) + piece(FOOT, '#e4e0d2', { depth: 0.6 }) + pen(lames, 2, 0.8) + piece(SHIN, '#e4e0d2', { depth: 0.6, lights: ['M150 634Q148 680 153 722'] }) + trim('M145 742Q164 751 183 740M164 640V746', 3.4) + knee('#e4e0d2') + trim('M139 607Q146 628 165 631Q184 628 191 605', 3.4) + piece('M164 588L173 602L164 618L155 602Z', '#8fe0ff', { depth: 0.2, glow: '#8fe0ff' }),
    doom: () => piece(FOOT, '#2a2d32', { depth: 0.6 }) + pen(lames, 2.2, 0.95) + pen(lames, 1, 0.9, '#8b9298') + claws('#3f444a') + piece('M140 640L122 630L141 660ZM141 672L122 664L142 692Z', '#3f444a', { depth: 0.4 }) + piece(SHIN, '#3f444a', { depth: 0.7, lights: ['M150 634Q148 680 153 722'] }) + glowing('M168 640L162 660L171 674L163 696L169 712L165 732', '#7dff8a', 2.2) + piece('M164 560L174 590L192 602L176 622L165 640L152 622L137 606L154 590Z', '#3f444a', { depth: 0.6 }) + pen('M141 606L154 619L165 636L175 619L188 603', 1.6, 0.9, '#8b9298'),
  })[n]();
  // ---- gloves: the colour of the hand, what covers the forearm, and what lies on the back of the hand ----
  const CUFF = 'M82 334Q104 350 130 338L114 404Q98 410 84 403Z', BACK = 'M85 403Q98 409 110 404L113 424Q98 432 82 423Z';
  const spikeOut = (y, col) => piece(`M${88 - (y - 340) * 0.02} ${y}L70 ${y - 12}L87 ${y + 15}Z`, col, { depth: 0.3, line: 2 });
  const GLOVES = (n) => ({
    plague: () => ({ hand: '#4d3827', cuff: piece('M76 328Q104 348 136 332L115 404Q98 410 84 403Z', '#7a5a3a', { depth: 0.6 }) + pen('M80 336Q104 354 131 340', 1.6, 0.8, '#d8b67c') + [358, 380].map((y) => piece(`M82 ${y}Q102 ${y + 9} ${126 - (y - 358) * 0.3} ${y + 2}L${124 - (y - 358) * 0.3} ${y + 10}Q102 ${y + 17} 83 ${y + 8}Z`, '#33261d', { depth: 0.2, line: 1.9 }) + piece(`M96 ${y + 2}H108V${y + 16}H96Z`, '#b98a3c', { depth: 0.2, line: 1.7 })).join(''), over: '' }),
    ember: () => ({ hand: '#4a2018', cuff: piece('M76 326Q104 346 136 330L115 404Q98 410 84 403Z', '#2d2626', { depth: 0.7 }) + glowing('M88 344L98 358L92 372L102 386L96 400M112 346L106 362L114 376L106 392', '#ff7a1c', 2.2) + [[84, 336, -10, 34], [100, 342, 0, 44], [118, 340, 8, 38], [130, 332, 14, 28]].map(([x, y, l, q]) => piece(`M${x - 8} ${y}C${x - 10} ${y - q * 0.4} ${x + l - 4} ${y - q * 0.5} ${x + l} ${y - q}C${x + l + 3} ${y - q * 0.6} ${x + 10} ${y - q * 0.4} ${x + 8} ${y}Z`, '#ff8a2a', { depth: 0.2, line: 2, glow: '#ff6a1a' }) + `<path d="M${x - 4} ${y}Q${x - 4} ${y - q * 0.35} ${x + l * 0.5} ${y - q * 0.55}Q${x + 5} ${y - q * 0.3} ${x + 4} ${y}Z" fill="#ffe07a"/>`).join(''), over: piece(BACK, '#2d2626', { depth: 0.4 }) + glowing('M87 414L95 420L102 413L109 419', '#ff7a1c', 1.8) }),
    midas: () => ({ hand: '#d9a83c', cuff: piece(CUFF, '#d2a23c', { depth: 0.7, lights: ['M92 352Q89 378 91 396'] }) + pen('M96 352q10 8 4 18q-8 8 2 18M116 350q-8 10 0 20', 2, 0.7, '#7a5218') + piece('M80 328Q104 346 132 332L130 346Q104 360 82 344Z', '#f0cf70', { depth: 0.3 }) + piece(balls([[92, 345, 5], [119, 346, 5]]), '#b3202c', { depth: 0.2, line: 1.7 }) + piece(balls([[106, 349, 5.5]]), '#2d8a5a', { depth: 0.2, line: 1.7 }), over: piece('M97 406L106 415L97 426L88 415Z', '#b3202c', { depth: 0.2, line: 1.8 }) }),
    ranger: () => ({ hand: '#6b4426', cuff: piece(CUFF, '#7a4e2b', { depth: 0.6 }) + pen('M98 354L110 362M110 354L98 362M97 370L108 378M108 370L97 378', 2, 0.9, '#e2c48e') + piece('M80 330Q104 346 132 334L130 350L104 358L82 346Z', '#56703c', { depth: 0.4 }), over: '' }),
    knight: () => ({ hand: '#6f7a80', cuff: piece('M78 332Q104 350 134 336L115 404Q98 410 84 403Z', '#b3bcc0', { depth: 0.6, lights: ['M90 350Q88 376 90 394'] }) + trim('M79 333Q104 350 133 337', 2.8) + pen('M84 388Q98 396 118 390', 1.8, 0.8), over: piece(BACK, '#b3bcc0', { depth: 0.4 }) + rivets([[90, 418], [98, 420], [106, 418]], 2.2) }),
    wolf: () => ({ hand: '#5a3a24', cuff: piece(CUFF, '#5a3a24', { depth: 0.6 }) + pen('M86 366L118 374M85 384L115 390', 5.4, 0.95) + pen('M86 366L118 374M85 384L115 390', 3, 1, '#a07a4a') + tufts([0, 1].flatMap((q) => Array.from({ length: 9 }, (_, k) => [84 + k * 5.4, 342 - q * 9 + Math.sin((k / 8) * Math.PI) * 5, (k - 4) * 0.5, 22, 4.6])), ['#6e6459', '#8a7f70', '#7d7264', '#5f564c']), over: '' }),
    mage: () => ({ hand: '#3a2f5e', cuff: piece(CUFF, '#22336a', { depth: 0.6 }) + trim('M83 335Q104 350 129 339M84 400Q98 407 114 401', 3) + piece('M103 356L107 368L117 372L107 376L103 388L99 376L89 372L99 368Z', '#f2dc97', { depth: 0.1, line: 1.4 }), over: piece('M98 406L105 414L98 424L91 414Z', '#7fd4ff', { depth: 0.1, line: 1.8 }) }),
    dragon: () => ({ hand: '#2c2020', cuff: piece('M78 330Q104 346 134 334L128 366L113 404Q98 410 84 403L80 364Z', '#93261b', { depth: 0.8, inner: grid([72, 326, 138, 408], 17, 13, ['#a32d20', '#93261b', '#b33a28', '#861f18']) }) + trim('M79 331Q104 347 133 335M84 402Q98 409 113 403', 2.8) + spikeOut(356, '#e6d3a6') + spikeOut(378, '#e6d3a6'), over: piece(BACK, '#93261b', { depth: 0.6, inner: grid([80, 400, 116, 432], 12, 9, ['#a32d20', '#b33a28']) }) }),
    wyvern: () => ({ hand: '#4a2f20', cuff: piece('M90 346C78 340 66 330 56 316C58 334 58 342 52 350C64 352 68 360 66 372C76 372 84 376 90 382Z', '#274238', { depth: 0.8 }) + ['M90 350C78 344 68 334 59 322', 'M90 360C78 356 66 352 56 350', 'M90 372C82 370 76 370 69 371'].map((d) => piece(ribbon(d, 5, 1.6), '#e2d3a8', { depth: 0.2, line: 1.5 })).join('') + piece(CUFF, '#3f6b46', { depth: 0.8, inner: grid([76, 330, 134, 408], 17, 13, ['#3f6b46', '#355d3e', '#4b7a4d', '#2d5238'], { shine: '#dff0c0' }) }) + piece('M80 330Q104 346 132 334L130 346Q104 358 82 344Z', '#4a2f20', { depth: 0.3 }), over: '' }),
    shadow: () => ({ hand: '#23212a', cuff: piece(CUFF, '#34323c', { depth: 0.6 }) + [350, 366, 382].map((y) => piece(`M84 ${y}Q102 ${y + 9} ${128 - (y - 350) * 0.28} ${y + 2}L${126 - (y - 350) * 0.28} ${y + 9}Q102 ${y + 16} 84 ${y + 7}Z`, '#5b3a78', { depth: 0.2, line: 1.8 })).join(''), over: pen('M86 412H110', 2.4, 1, '#a9adb5') }),
    paladin: () => ({ hand: '#8f8a7c', cuff: piece('M76 326L96 342L106 334L118 344L136 330L115 404Q98 410 84 403Z', '#e4e0d2', { depth: 0.6, lights: ['M91 354Q88 376 90 394'] }) + trim('M77 327L96 342L106 335L118 344L135 331M84 402Q98 409 114 403', 3.2) + piece('M106 350L114 364L106 380L98 364Z', '#8fe0ff', { depth: 0.2, line: 2, glow: '#8fe0ff' }), over: piece(BACK, '#e4e0d2', { depth: 0.4 }) + trim('M83 422Q98 431 112 423', 2.2) }),
    doom: () => ({ hand: '#2a2d32', cuff: spikeOut(350, '#3f444a') + spikeOut(372, '#3f444a') + piece('M76 324L92 340L106 332L120 344L136 328L115 404Q98 410 84 403Z', '#3f444a', { depth: 0.7, lights: ['M90 354Q88 376 90 394'] }) + glowing('M108 346L102 360L110 370L103 386L106 396', '#7dff8a', 1.8), over: piece(BACK, '#3f444a', { depth: 0.4 }) + piece('M84 422L89 412L94 424L99 413L104 424L109 412L113 423Q98 432 84 422Z', '#8b9298', { depth: 0.2, line: 1.6 }) }),
  })[n]();

  /** The hair that shows inside a hood: only what grows over the forehead. */
  const peek = inHood === undefined ? wFront('') : (inHood ?? topHair);

  // Everyone shares the same limbs; hers are a little slimmer
  const slim = (x) => (W ? bendAll(x, ([a, b]) => [200 + (a - 200) * 0.93, b]) : x);
  const cowl = piece('M152 170C136 182 124 204 130 222Q200 268 272 220C274 202 266 184 248 168Q202 208 152 170Z', C.scarf, { depth: 0.6, folds: ['M144 196Q190 232 222 218', 'M160 188Q200 220 252 190', 'M142 216Q196 250 260 216'] });
  const pouch = piece('M140 350C132 366 132 392 144 398C158 402 172 396 172 380C172 366 168 358 164 352Z', '#7a5330', { depth: 0.4 }) + pen('M138 368Q154 380 171 368M155 375v7', 1.6);
  let figure;
  {
    // Single pieces on one body. Each gives its own layers, so any mix stacks in the same order.
    const none = { arms: '', low: '', torso: '', top: '', collar: '' };
    const rolled = piece(P.foreR, skin, { depth: 0.6 }) + piece(P.armR, C.shirt, { folds: ['M108 262Q122 270 140 262', 'M102 290Q116 300 134 288', 'M120 210Q114 236 116 256'] });
    const PLAIN = W ? {
      plain: true, hose: '#54422e',
      low: piece('M148 334C140 380 124 470 104 580Q128 604 150 592Q176 614 202 598Q230 614 252 594Q276 604 298 578C280 470 264 380 254 334Z', C.dress, { folds: ['M160 380Q146 480 130 588', 'M182 390Q176 500 172 600', 'M222 390Q230 500 234 600', 'M242 380Q258 480 274 590'] }) + trim('M105 578Q128 602 150 590Q176 612 202 596Q230 612 252 592Q276 602 297 576', 2.6),
      torso: piece('M158 176C142 184 132 194 132 210C136 250 142 290 144 336Q200 352 256 336C260 290 266 250 268 208C266 190 256 180 242 176Q202 222 158 176Z', C.dress, { folds: ['M152 246Q176 268 194 262', 'M252 246Q228 268 210 262'] })
        + piece('M143 270Q174 288 200 276Q228 288 259 268L256 340Q200 358 144 340Z', C.leather, { depth: 0.5, folds: ['M166 284Q164 312 168 346', 'M236 284Q238 312 234 346'] }) + lace(200, [286, 302, 318]) + beltAt(334) + pouch,
      collar: cowl,
    } : {
      plain: true,
      torso: piece(P.torso, C.shirt, { folds: ['M150 236Q158 270 152 310', 'M248 234Q240 270 248 312', 'M176 356Q170 410 160 468', 'M206 356Q210 410 204 474', 'M236 354Q246 400 252 462'] }) + piece('M138 222L156 210L266 324L254 340Z', C.leather, { depth: 0.3 }),
      collar: beltAt(330) + pouch + cowl,
    };
    // `paint`: a painted chest piece (an <image>) instead of a drawn one, over a body without a tunic
    const body = { ...none, ...(paint ? { bare: true } : wear.body ? BODY(wear.body) : PLAIN) };
    const wrap = piece('M88 356L122 360L112 400L86 396Z', C.leather, { depth: 0.4 }) + pen('M89 368L119 372M88 380L116 384', 1.6, 0.7);
    // Hers: narrower across the shoulders, in at the waist, out again at the hips
    const fit = (x) => (body.plain ? slim(x) : W ? bendAll(x, ([a, b]) => [200 + (a - 200) * lerp([[170, 0.92], [235, 0.93], [318, 0.86], [345, 0.87], [430, 0.99], [800, 0.95]], b), b]) : x);
    const arm = body.plain ? rolled : piece(P.foreR, body.sleeve || C.shirt, { depth: 0.6, over: body.sleeveOver || '' }) + piece(P.armR, body.sleeve || C.shirt, { folds: body.sleeveOver ? [] : ['M108 262Q122 270 140 262', 'M102 290Q116 300 134 288'], over: body.sleeveOver || '' });
    const bare = piece(P.foreR, skin, { depth: 0.6 }) + (paint ? '' : piece(P.armR, skin, { depth: 0.8, folds: ['M106 262Q122 272 140 260'] }));
    const head = wear.head ? HEAD(wear.head) : null, own = wear.weapon ? WEAPON(wear.weapon) : null;
    // Long weapons (`back`) stand in front of him, in the hand: never behind the shoulder (the owner, 20 Dec).
    // Bows are drawn with the string on the left, then turned round: the bow curves away from him, the string is on his side
    const arms = own?.back ? { ...own, back: '', front: own.bow ? bendAll(own.back, ([a, b]) => [195 - a, b]) : own.back + (own.front || ''), tall: true } : own;
    // Weapons keep their shape (a staff must stay straight), so they're only moved to where this body's hand is
    const hold = (x, dx) => raw(bendAll(x, ([a, b]) => [a + dx, b]));
    const inHand = (x) => (x ? hold(x, W ? 7.2 : 0) : ''), inOther = (x) => (x ? hold(x, W ? -6.8 : 0) : '');
    const glove = gloved ? { hand: gloved.hand, cuff: '', over: '' } : wear.gloves ? GLOVES(wear.gloves) : null, palm = glove?.hand || skin, back = glove?.over || '', cuff = glove ? glove.cuff : wrap, wide = !paint && wear.body === 'mage';
    // Under wide sleeves only what comes out below the hem shows: no flames, wings or spikes through the sides
    const tucked = glove && wide ? `<clipPath id="${id}c9000001"><path d="M-99 390H499V500H-99Z"/></clipPath><g clip-path="url(#${id}c9000001)">${cuff}</g>` : cuff;
    // Painted gloves (`gloved`): his open hand, mirrored for the other side, and one closed round a straight handle, which
    // the weapon runs through. `{skin}` in them is the hero's own. A slanted handle gets our fist under the painted cuff.
    const side = (x) => (W ? `<g transform="matrix(.93 0 0 1 14 0)">${x}</g>` : x), flip = (x) => `<g transform="matrix(-1 0 -.07 1 422.4 0)">${x}</g>`;
    const part = (x, from, to = 999, more = '') => { const c = `${id}p${++N}`; return `<clipPath id="${c}"><path d="M-99 ${from}H499V${to}H-99Z${more}"/></clipPath><g clip-path="url(#${c})">${x}</g>`; };
    const worn = gloved && Object.fromEntries(['open', 'hold'].map((k) => [k, gloved[k].replaceAll('{skin}', skin)]));
    const hands = !gloved ? '' : raw(((x) => (wide ? part(x, 390) : x))((arms ? '' : side(flip(worn.open))) + (arms?.other ? '' : side(worn.open))) + (arms?.slant && !wide ? part(side(worn.hold), -99, 403) : ''));
    const closed = (x) => raw(wide ? part(side(x), 406) : side(x));
    const item = { boots: () => feet(BOOTS(wear.boots)), gloves: () => { const g = hangHand(97, 402, palm) + cuff + back; return g + bendAll(g, ([a, b]) => [276 - a, b]).replace(/(id="|#)(h\d+c\d+)/g, '$1$2w'); }, body: () => `<path d="M160 168Q200 158 242 168L236 206Q200 236 166 206Z" fill="#1c130c"/>` + slim(both(body.bare ? '' : arm)) + fit(body.low) + slim(both(body.arms)) + fit(body.torso) + fit(body.collar) + fit(both(body.top)) + fit(body.last || ''), head: () => (head.inside || '') + head.over, weapon: () => inHand(arms.back) + inHand(arms.front) + inOther(arms.other) }[only];
    if (item) figure = item();
    else {
      const covered = (x) => (!head || head.hair === 'all' ? x : head.hair === 'below' ? `<clipPath id="${id}below"><path d="M-99 ${head.from ?? 62}H499V999H-99Z"/></clipPath><g clip-path="url(#${id}below)">${x}</g>`.replace(/(id="|#)(h\d+below)/g, `$1$2${N++}`) : '');
      const noBeard = head?.masked, hairIn = head?.hair === 'peek' ? `<clipPath id="${id}open"><path d="${head.open || OPEN}"/></clipPath><g clip-path="url(#${id}open)">${head.own ? (W ? frontHair + topHair : topHair + frontHair) : peek}</g>` : '';
      const chin = head && head.hair === 'peek' && !noBeard && beard > 8 ? `<linearGradient id="${id}fade" gradientUnits="userSpaceOnUse" x1="0" y1="134" x2="0" y2="166"><stop stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="${id}chin" maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="500"><path d="M-99 -99H499V999H-99Z" fill="url(#${id}fade)"/></mask><g mask="url(#${id}chin)">${beards}</g>`.replace(/(id="|#)(h\d+c\d+)/g, '$1$2v') : '';
      figure = (head?.behind || '') + inHand(arms?.back) + slim(both((body.bare ? bare : arm) + (glove && !wide ? '' : tucked)) + (arms || gloved ? '' : hangHand(97, 402, palm) + back) + (arms?.other || gloved ? '' : other(hangHand(97, 402, palm) + back)) + legs(body.hose || C.hose, shod ? '' : body.boot || C.boot) + (shod ? side(shod) : '') + (wear.boots ? feet(BOOTS(wear.boots)) : '')) + (wide ? hands : '') + fit(body.low) + covered(backHair) + (paint ? neck + raw(paint.replaceAll('{skin}', skin)) : '') + slim(both(body.arms + (glove && !wide ? cuff : ''))) + (wide ? '' : hands) + (arms ? inHand(arms.front && held ? raw(arms.front) : arms.front) + (gloved && !arms.slant ? closed(worn.hold) : slim(arms.slant ? slantFist(palm, back, gloved?.bare ? skin : palm) : fist(97, 402, palm) + back)) : '') + (arms?.other ? inOther(arms.other) + (gloved ? closed(flip(worn.hold)) : slim(other(fist(97, 402, palm) + back))) : '')
        + fit(body.torso) + (paint ? '' : neck) + fit(body.collar) + fit(both(body.top)) + fit(body.last || '') + (head ? head.inside || '' : '') + (head && !['below', 'all'].includes(head.hair) || (W && HAIRS.f[cut] === 'Linen cap') ? '' : ear)
        + (W ? covered(frontHair) + face + marks + covered(topHair) : face + (noBeard ? '' : beards) + covered(topHair) + covered(frontHair)) + hairIn + (head ? (head.shade || '') + head.over : '') + chin
        // (and a bow's string, beside the hand, all the way down)
        // A tall weapon is held in front: what's above the hand goes over the shoulders, cape and sleeve too
        + (arms?.tall ? raw(part(held || bendAll(arms.front, ([a, b]) => [a + (W ? 7.2 : 0), b]).replace(/(id="|#)(h\d+c\d+)/g, '$1$2t'), -99, 402, arms.bow ? 'M126 402H499V999H126Z' : '')) : '');
    }
  }
  figure = bendAll(clips + figure, warp(S.body, W));
  const floor = S.body === 'small' ? 800 : 800;
  const base = S.lit ? `<path d="M52 812v22c0 20 70 32 154 32s154 -12 154 -32v-22Z" fill="#2c241c"/><ellipse cx="206" cy="812" rx="154" ry="30" fill="#4b4434"/><ellipse cx="206" cy="809" rx="146" ry="26" fill="#6d6a42"/><path d="M90 806q10 -14 16 0q8 -18 14 2M286 818q8 -14 14 0q8 -16 14 0M180 826q8 -12 14 0" fill="none" stroke="#8d9150" stroke-width="3"/>` : `<ellipse cx="206" cy="${floor - 1}" rx="${S.body === 'small' ? 130 : 148}" ry="14" fill="#1c0f06" opacity=".34" filter="url(#${id}s)"/>`;
  return `<defs>${S.soft ? `<filter id="${id}b" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${S.soft}"/></filter>` : ''}<filter id="${id}s" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="3"/></filter><filter id="${id}glow" x="-300%" y="-100%" width="700%" height="300%"><feGaussianBlur stdDeviation="9"/></filter>
    ${S.lit ? `<filter id="${id}lit" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="5" result="a"/><feDiffuseLighting in="a" surfaceScale="7" diffuseConstant="1.15" lighting-color="#fff4e0" result="d"><feDistantLight azimuth="235" elevation="55"/></feDiffuseLighting><feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1=".92" k2=".04" result="x"/><feSpecularLighting in="a" surfaceScale="6" specularConstant=".5" specularExponent="24" lighting-color="#fffdf5" result="p"><feDistantLight azimuth="235" elevation="50"/></feSpecularLighting><feComposite in="x" in2="p" operator="arithmetic" k2="1" k3=".55" result="y"/><feComposite in="y" in2="SourceAlpha" operator="in"/></filter>` : ''}
    <filter id="${id}fx" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">${style === 'story' || S.paint ? `<feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="4"/><feDisplacementMap in="SourceGraphic" scale="${S.paint ? 2 : 2.6}" xChannelSelector="R" yChannelSelector="G" result="g"/>` : '<feOffset in="SourceGraphic" result="g"/>'}${S.paint ? '<feTurbulence type="fractalNoise" baseFrequency=".05 .07" numOctaves="4" seed="9"/><feColorMatrix values="0 0 0 0 .1  0 0 0 0 .05  0 0 0 0 .02  .5 0 0 0 -.2" result="t"/><feComposite in="t" in2="g" operator="in" result="u"/><feMerge result="g"><feMergeNode in="g"/><feMergeNode in="u"/></feMerge>' : ''}<feColorMatrix in="g" type="saturate" values="${S.sat}"/></filter>
    <pattern id="${id}hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><path d="M0 3.5H7" stroke="${ink}" stroke-width="1.2"/></pattern>
    <pattern id="${id}scale" width="18" height="20" patternUnits="userSpaceOnUse"><path d="M0 0Q1 9 9 13Q17 9 18 0M-9 10Q-8 19 0 23Q8 19 9 10M9 10Q10 19 18 23Q26 19 27 10" fill="#ffd9a0" fill-opacity=".09" stroke="${ink}" stroke-width="1.7"/><path d="M9 2V10M0 12V20M18 12V20" stroke="#ffe2b0" stroke-width="1.2" opacity=".35"/></pattern><pattern id="${id}mail" width="9" height="8" patternUnits="userSpaceOnUse"><path d="M0 2.5a4.5 3.6 0 0 0 9 0M-4.5 6.5a4.5 3.6 0 0 0 9 0M4.5 6.5a4.5 3.6 0 0 0 9 0" fill="none" stroke="${ink}" stroke-width="1.3" opacity=".75"/></pattern></defs>${only ? '' : base}<g filter="url(#${id}fx)">${figure}</g>`;
}
