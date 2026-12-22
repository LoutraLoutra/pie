/* PIE intro, final drawings. Toy-box look: painted wood, one soft light from the top left, warm glow from fire and window.
   Everything is SVG text built by small functions, so each piece can become its own moving layer in step 3. */
const R = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5; return x - Math.floor(x); };
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, u) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * u).toString(16).padStart(2, '0')).join(''); };
const lt = (c, u) => mix(c, '#fff4dc', u), dk = (c, u) => mix(c, '#2a1210', u);
let N = 0, DEFS = [];
const id = () => 'g' + (++N);
const lin = (stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1) => { const k = id(); DEFS.push(`<linearGradient id="${k}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`); return `url(#${k})`; };
const rad = (stops, cx = .5, cy = .5, r = .5) => { const k = id(); DEFS.push(`<radialGradient id="${k}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`); return `url(#${k})`; };
const clip = d => { const k = id(); DEFS.push(`<clipPath id="${k}"><path d="${d}"/></clipPath>`); return `url(#${k})`; };
const p = (d, f, o = '') => `<path d="${d}" fill="${f}" ${o}/>`, line = (d, s, w, o = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
const r = (x, y, w, h, f, rx = 0, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${o}/>`, c = (x, y, q, f, o = '') => `<circle cx="${x}" cy="${y}" r="${q}" fill="${f}" ${o}/>`, el = (x, y, a, b, f, o = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${o}/>`;
const g = (t, s, o = '') => `<g transform="${t}" ${o}>${s}</g>`;
const shade = (x, y, a, b, o = .28) => el(x, y, a, b, '#3a1a08', `opacity="${o}" filter="url(#soft)"`);   // contact shadow
// a painted wooden block: lit left and top edges, darker right and foot
const block = (x, y, w, h, col, rx = 6) => r(x, y, w, h, lin([[0, lt(col, .16)], [.5, col], [1, dk(col, .2)]], 0, 0, 1, .6), rx) + `<path d="M${x + rx} ${y + 1.5}H${x + w - rx}" stroke="${lt(col, .5)}" stroke-width="3" opacity=".7" stroke-linecap="round"/>`;
const grain = (x, y, w, h, n, col, seed = 1, o = .35) => Array.from({ length: n }, (_, i) => { const yy = y + h * (i + .5 + R(seed + i) * .5 - .25) / n, x0 = x + w * R(seed * 3 + i) * .3, x1 = x + w * (1 - R(seed * 7 + i) * .3); return line(`M${x0} ${yy}q${(x1 - x0) / 2} ${(R(seed + i * 5) - .5) * h * .12} ${x1 - x0} 0`, col, 1.6 + R(i + seed) * 1.6, `opacity="${o}"`); }).join('');
const doc = (x, y, w, h, s, W, H) => { const d = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="${x} ${y} ${w} ${h}"><defs><filter id="soft" x="-50%" y="-80%" width="200%" height="260%"><feGaussianBlur stdDeviation="7"/></filter><filter id="blur3" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="3"/></filter><filter id="tiny" x="-50%" y="-80%" width="200%" height="260%"><feGaussianBlur stdDeviation="1.2"/></filter><filter id="dof" x="0" y="0" width="100%" height="100%"><feGaussianBlur stdDeviation="1.5" edgeMode="duplicate"/></filter><filter id="blur1"><feGaussianBlur stdDeviation="1.2"/></filter><filter id="blur8" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="8"/></filter><filter id="blur12" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="13"/></filter><filter id="haze" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="16"/></filter>${DEFS.join('')}</defs>${s}</svg>`; DEFS = []; return d; };

/* ---------- the meeple, cut from thick painted wood. Feet at 0,0; about 50 units tall ---------- */
const BODY = 'M-12 0L-8.2 -21.5L-14.6 -25.4Q-17.4 -33 -10 -33.2L-4.6 -32.4Q-9 -44 0 -46Q9 -44 4.6 -32.4L10 -33.2Q17.4 -33 14.6 -25.4L8.2 -21.5L12 0Q7.5 1.2 3 0L0 -9L-3 0Q-7.500 1.2 -12 0Z';
const TOP = 'M-10 -12L-8.2 -21.5L-14.6 -25.4Q-17.4 -33 -10 -33.2L-4.6 -32.4L4.6 -32.4L10 -33.2Q17.4 -33 14.6 -25.4L8.2 -21.5L10 -12Q0 -9.500 -10 -12Z';
const HAIR = {
  x: () => '',
  short: h => p('M-8.6 -41Q-9.6 -51.500 0 -51.4Q9.6 -51.4 8.6 -41Q7.600 -45.500 3.500 -46.4Q-3 -45 -6 -46Q-8 -44.500 -8.6 -41Z', h),
  crop: h => p('M-8.5 -42Q-8.6 -51 0 -51Q8.6 -51 8.5 -42Q6.500 -46.8 0 -47Q-6.500 -46.8 -8.5 -42Z', h),
  afro: h => [[-7, -46, 4.4], [-3.500, -50, 4.8], [2, -51, 5], [6.600, -47.6, 4.6], [-8.6, -42, 3], [8.6, -42.6, 3.2]].map(([x, y, q]) => c(x, y, q, h)).join('') + p('M-8 -42Q-8 -48 0 -48Q8 -48 8 -42Q6 -46 0 -46Q-6 -46 -8 -42Z', h),
  bun: h => c(1, -53, 4.2, h) + p('M-8.8 -40Q-9.6 -51.500 0 -51.4Q9.6 -51.4 8.8 -40Q7.500 -45.8 0 -46.600Q-7.500 -45.8 -8.8 -40Z', h) + line('M-1.500 -53.500q2.500 -2 5 0', '#ffffff', .6, 'opacity=".4"'),
  bob: h => p('M-9.4 -35.500Q-11 -51.8 0 -51.8Q11 -51.8 9.4 -35.500Q7.200 -35 7 -39Q7.500 -44 4 -46.600Q-1 -43.500 -7 -44.500Q-7 -39 -7 -36Q-8 -35 -9.4 -35.500Z', h),
  curls: h => [[-7.500, -43, 3.2], [-6, -47.4, 3.6], [-1.500, -50, 3.8], [3.600, -49.4, 3.8], [7.4, -45.6, 3.4], [8.4, -41.600, 2.6]].map(([x, y, q]) => c(x, y, q, h)).join(''),
  tails: h => HAIR.crop(h) + el(-10.4, -41, 2.8, 4.2, h, 'transform="rotate(20 -10.4 -41)"') + el(10.4, -41, 2.8, 4.2, h, 'transform="rotate(-20 10.4 -41)"') + c(-8.8, -44.2, 1, '#f2c230') + c(8.8, -44.2, 1, '#f2c230') };
function mee(x, y, s, o = {}) {
  const skin = o.skin, hair = o.hair, top = o.top, leg = o.leg || '#41577e', cp = clip(BODY), look = o.look || 0, eye = o.eye || 'open';
  const face = (o.eye === 'shut' ? line(`M${-5 + look} -40.8q1.900 1.500 3.8 0M${1.2 + look} -40.8q1.900 1.500 3.8 0`, '#2b1410', 1) : o.eye === 'happy' ? line('M-5 -40.4q1.600 -1.8 3.2 0M1.8 -40.4q1.600 -1.8 3.2 0', '#2b1410', 1) : c(-3.1 + look, -40.4, 1.25, '#2b1410') + c(3.1 + look, -40.4, 1.25, '#2b1410') + c(-3.5 + look, -40.9, .42, '#fff') + c(2.7 + look, -40.9, .42, '#fff')) +
    line(o.brow || 'M-4.8 -43.2q1.600 -.9 3.2 -.2M1.6 -43.4q1.600 -.7 3.2 .2', dk(hair === '#e6e0d6' ? '#a79c90' : hair, .1), .8) + el(-5.2 + look * .6, -37.9, 1.7, 1.15, '#e8604a', 'opacity=".32"') + el(5.2 + look * .6, -37.9, 1.7, 1.15, '#e8604a', 'opacity=".32"') + line(`M${-.6 + look} -38.9q.8 .9 1.4 0`, dk(skin, .28), .6) +
    (o.mouth === 'open' ? p(`M${-2.4 + look} -36.9Q${look} -36.300 ${2.4 + look} -36.9Q${2 + look} -33.800 ${look} -33.8Q${-2 + look} -33.8 ${-2.4 + look} -36.9Z`, '#7a2020') + p(`M${-1.3 + look} -34.500q1.300 -.9 2.600 0q-1.300 1 -2.600 0z`, '#e8798a') : o.mouth === 'oh' ? el(look, -35.8, 1.2, 1.5, '#7a2020') : line(o.mouth || `M${-2.6 + look} -36.4q2.600 2.2 5.2 0`, '#6a2418', .95));
  return g(`translate(${x} ${y}) scale(${s * (o.flip ? -1 : 1)} ${s})${o.rot ? ` rotate(${o.rot})` : ''}`,
    (o.part !== 'head' ? `<g opacity=".3">${el(1.5, .8, 14.5, 2.6, '#3a1a08', 'filter="url(#tiny)"')}</g>` +
    g('translate(1.7 .2)', p(BODY, dk(leg, .5)) + p(TOP, dk(top, .45)) + r(-5, -40, 10, 9, dk(top, .45), 2)) +      // the thickness of the wood
    p(BODY, leg) + p(TOP, top) + r(-4.6, -36, 9.2, 4.4, dk(skin, .22), 1.5) +
    `<g clip-path="${cp}">` + (o.pat || '') + r(-20, -48, 40, 50, lin([[0, '#fff4dc', .38], [.42, '#fff4dc', 0], [.62, '#2a1210', 0], [1, '#2a1210', .3]], 0, 0, 1, .25)) + '</g>' + line('M-11 -1L-7.300 -21.800L-13.8 -26Q-16 -32 -10 -32.4L-5 -31.8', '#fff8e8', .7, 'opacity=".55"') + (o.neck || '') : '') +
    (o.part !== 'body' ? (o.back || '') + c(-8.3, -39.8, 1.5, dk(skin, .08)) + c(8.3, -39.8, 1.5, dk(skin, .2)) + c(0, -41, 8.4, rad([[0, lt(skin, .3)], [.55, skin], [1, dk(skin, .2)]], .34, .3, .75)) + face + HAIR[o.style || 'short'](hair) + line('M-6.300 -47.8q2.600 -2.600 6 -2.600', '#fff', .9, 'opacity=".28"') + (o.front || '') : ''));
}
module.exports = { R, mix, lt, dk, lin, rad, clip, p, line, r, c, el, g, shade, block, grain, doc, mee, id, defs: s => DEFS.push(s) };
