const L = require('./lib.js'), { R, lt, dk, lin, rad, clip, p, line, r, c, el, g, shade, block, grain, mee } = L;
const WOOD = '#a8703f', GREEN = '#7fa58c';
function room() {
  let s = '';
  // wallpaper: cream with soft stripes and sprigs
  s += r(-900, -200, 2700, 940, lin([[0, '#f3dcb4'], [1, '#f7e6c6']])); for (let x = -900; x < 1800; x += 72) s += r(x, -200, 36, 780, '#efcf9f', 0, 'opacity=".45"');
  for (let i = 0; i < 38; i++) for (let j = 0; j < 10; j++) { const x = -882 + i * 72, y = -150 + j * 74 + (i % 2) * 37; if (y < 545) s += g(`translate(${x} ${y})`, line('M0 9q-1 -8 0 -14', '#9db58a', 1.8) + el(-4.500, 0, 4, 2, '#9db58a', 'transform="rotate(35 -4.500 0)"') + el(4.500, -3, 4, 2, '#9db58a', 'transform="rotate(-35 4.500 -3)"') + c(0, -8, 3.4, '#d9826b') + c(-1, -9, 1.2, '#f6c7a8'), 'opacity=".55"'); }
  s += r(-900, -200, 2700, 940, rad([[0, '#fff2c8', .55], [.5, '#fff2c8', 0], [1, '#7a3a20', .22]], .78, .55, .62));
  // panelled lower wall
  s += r(-900, 566, 2700, 172, lin([[0, lt(GREEN, .14)], [1, dk(GREEN, .1)]])); for (let x = -884; x < 1800; x += 118) s += r(x, 594, 92, 116, dk(GREEN, .14), 6) + r(x + 4, 599, 88, 111, lin([[0, GREEN], [1, lt(GREEN, .12)]]), 5) + line(`M${x + 6} 709H${x + 90}V602`, lt(GREEN, .45), 2, 'opacity=".6"');
  s += block(-900, 554, 2700, 18, '#e9d9b8', 4) + block(-900, 716, 2700, 26, '#e9d9b8', 3);
  // floor
  s += r(-900, 742, 2700, 400, lin([[0, '#9a6236'], [.25, '#b57a45'], [1, '#8d562d']])); let y = 742; for (let i = 0; i < 9; i++) { const h = 14 + i * 7; s += line(`M-900 ${y}H1800`, '#7a4822', 2 + i * .25, 'opacity=".65"') + line(`M-900 ${y + 2.500}H1800`, '#d49a62', 1.5, 'opacity=".5"'); for (let x = -900 + R(i) * 300; x < 1800; x += 250 + R(x + i) * 160) s += line(`M${x} ${y}V${y + h}`, '#7a4822', 2, 'opacity=".5"'); s += grain(-900, y, 2700, h, 2, '#83502a', i + 3, .3); y += h; }
  return s;
}
const beam = () => { let s = block(-900, 60, 2700, 44, '#9a643a', 3) + grain(-900, 64, 2700, 36, 4, '#6f4424', 9, .5); return s; };
function fridge() {
  const C = '#cfe0dc'; let s = shade(-650, 742, 130, 14, .4) + r(-566, 304, 22, 432, dk(C, .4), 8) + r(-762, 296, 212, 440, lin([[0, lt(C, .55)], [.5, C], [1, dk(C, .14)]], 0, 0, 1, .15), 24) + r(-752, 306, 14, 418, '#fff', 7, 'opacity=".55"') + line('M-760 436H-552', dk(C, .35), 4) + line('M-760 440H-552', '#fff', 2, 'opacity=".7"') + block(-588, 346, 14, 62, '#b9c4c6', 7) + block(-588, 462, 14, 84, '#b9c4c6', 7) + r(-700, 322, 66, 14, '#c0533a', 7) + r(-742, 734, 24, 10, '#5b5550', 3) + r(-594, 734, 24, 10, '#5b5550', 3);
  // children's drawings held by magnets
  const card = (x, y, a, inner, m) => g(`translate(${x} ${y}) rotate(${a})`, r(2, 3, 62, 70, '#3a1a08', 2, 'opacity=".2"') + r(0, 0, 62, 70, '#fffaf0', 2) + inner + c(31, 3, 5, m) + c(29.500, 1.5, 1.6, '#fff', 'opacity=".7"'));
  s += card(-742, 462, -4, c(18, 22, 9, '#f2b33a') + [0, 45, 90, 135].map(a => line('M18 8v-4M18 36v4', '#f2b33a', 2.5, `transform="rotate(${a} 18 22)"`)).join('') + p('M6 62q25 -22 50 0z', '#8fbf74') + p('M34 52v-12l9 -8l9 8v12z', '#d9694f'), '#2f86a8');
  s += card(-664, 474, 5, el(30, 42, 15, 9, '#2a2a30') + c(45, 32, 7, '#2a2a30') + line('M17 38q-7 -8 -5 -14M20 48v9M27 50v8M36 50v8M42 48v9', '#2a2a30', 3) + c(47, 31, 1.4, '#fff') + line('M12 62h38', '#8fbf74', 3), '#c0533a');
  s += card(-724, 560, 3, p('M30 40L8 40A24 24 0 1 0 30 16Z', '#e3a044') + line('M30 40L48 24M30 40L50 50M30 40L22 60M30 40L10 52', '#a65a1c', 2) + line('M34 12q6 -6 2 -10', '#aab', 2), '#8a6aa0');
  // on top: a bread bin and a plant
  s += block(-748, 250, 96, 48, '#e6b45a', 16) + line('M-738 276H-662', dk('#e6b45a', .3), 2) + c(-700, 276, 4, dk('#e6b45a', .4)) + g('translate(-604 298)', p('M-22 -34H22L16 0H-16Z', lin([[0, '#d9785a'], [1, '#a84b32']], 0, 0, 1, 0)) + r(-25, -42, 50, 11, '#d9785a', 3) + [-50, -25, 0, 25, 50].map((a, i) => g(`rotate(${a} 0 -40)`, p('M0 -40Q-13 -66 0 -96Q13 -66 0 -40Z', i % 2 ? '#5f9a58' : '#77b468') + line('M0 -44V-86', '#4a7d46', 1.5))).join(''));
  return s;
}
const FLAMES = {};
function range(part) {   // a cast-iron range in a brick alcove: the warm heart of the room
  let s = '', fr = '';
  s += r(-128, 104, 406, 634, lin([[0, '#b5654a'], [1, '#9c4e38']])); for (let j = 0; j < 24; j++) for (let i = -1; i < 9; i++) { const x = -128 + i * 50 + (j % 2) * 25, y = 106 + j * 26.4, x0 = Math.max(-126, x), w = Math.min(276, x + 46) - x0; if (w > 4) s += r(x0, y, w, 22.5, ['#c4745a', '#b8654b', '#cf8368', '#ad5a42'][Math.floor(R(i * 7 + j * 3) * 4)], 3) + line(`M${x0 + 3} ${y + 2}h${Math.max(0, w - 6)}`, '#e6a78c', 1.5, 'opacity=".5"'); }
  s += r(-84, 330, 318, 408, lin([[0, '#3d2019'], [1, '#5c3024']]), 10) + p('M-84 340Q75 262 234 340V352H-84Z', '#7d3d2c');
  s += block(-150, 236, 450, 30, WOOD, 6) + grain(-146, 240, 440, 22, 3, '#6f4424', 5, .5);
  // mantel: clock, jars, candlestick
  s += g('translate(75 236)', p('M-44 0V-40Q-44 -76 0 -76Q44 -76 44 -40V0Z', lin([[0, '#c98a4a'], [1, '#8a5526']], 0, 0, 1, 0)) + c(0, -38, 27, '#fffaf0') + c(0, -38, 27, 'none', 'stroke="#d9a23a" stroke-width="4"') + line('M0 -38V-55M0 -38L12 -30', '#3a2418', 3.4) + c(0, -38, 3, '#c0533a'));
  [[-100, '#e9d9b8', 40, 'M'], [-52, '#7fb0b8', 34, ''], [152, '#e0b04a', 38, ''], [200, '#d9785a', 46, '']].forEach(([x, k, h]) => { s += block(x, 236 - h, 36, h, k, 8) + block(x - 2, 230 - h, 40, 10, dk(k, .25), 4); });
  s += block(248, 196, 12, 40, '#fff3d6', 4) + p('M254 176q9 12 0 20q-9 -8 0 -20z', '#f6b23a') + c(254, 190, 26, rad([[0, '#ffd77a', .55], [1, '#ffd77a', 0]]));
  // the range
  const I = '#4a555b'; s += shade(75, 742, 170, 16, .5) + r(-60, 404, 270, 330, lin([[0, lt(I, .18)], [.4, I], [1, dk(I, .35)]], 0, 0, 1, .3), 10) + block(-76, 384, 302, 26, '#39434a', 8) + r(-70, 387, 288, 4, '#9fb0b8', 2, 'opacity=".55"');
  s += r(-40, 430, 86, 36, dk(I, .3), 6) + r(104, 430, 86, 36, dk(I, .3), 6) + line('M-26 448h58M118 448h58', '#c9d3d6', 5) + c(75, 448, 13, '#e9e3d2') + line('M75 448l5 -8', '#c0533a', 2.500);
  s += r(-38, 482, 226, 164, '#2b3338', 12) + r(-26, 494, 202, 140, '#1a0d08', 8) + r(-26, 494, 202, 140, rad([[0, '#ffb03a', .95], [.55, '#d9481c', .7], [1, '#3a0f06', .2]], .5, .9, .75), 8);
  const fl = (x, w, h, f) => p(`M${x} 626q${-w * .9} ${-h * .42} ${-w * .1} ${-h * .72}q${-w * .02} ${h * .2} ${w * .22} ${h * .22}q${w * .1} ${-h * .3} ${-w * .02} ${-h * .5}q${w * .95} ${h * .36} ${w * .62} ${h * .72}q${-w * .1} ${h * .22} ${-w * .72} ${h * .28}z`, f);
  const F = { f0: fl(38, 74, 118, '#e8602a'), f1: fl(108, 80, 128, '#e8602a'), f2: fl(74, 84, 140, '#f08a2e'), f3: fl(50, 46, 78, '#f9b840'), f4: fl(104, 48, 82, '#f9b840'), f5: fl(76, 44, 74, '#ffe48a') }; if (F[part]) return F[part]; if (!part) s += Object.values(F).join(''); fr += g('translate(75 628)', r(-84, -13, 120, 17, '#6b3f22', 8, 'transform="rotate(-5)"') + r(-24, -13, 112, 17, '#7d4c2a', 8, 'transform="rotate(6)"') + c(-83, 2, 7, '#c98a55') + c(84, 5, 7, '#c98a55'));
  for (let i = 0; i < 7; i++) fr += line(`M${-14 + i * 30} 494V634`, '#20282d', 5); fr += block(-26, 556, 202, 8, '#6b777d', 4); if (part === 'front') return fr; if (!part) s += fr; s += r(-38, 662, 226, 54, dk(I, .22), 8) + line('M40 690h70', '#c9d3d6', 6) + r(-56, 728, 28, 14, '#2b3338', 4) + r(178, 728, 28, 14, '#2b3338', 4);
  // soup pot and kettle on top
  s += block(-34, 322, 112, 64, '#c9503a', 14) + block(-42, 314, 128, 14, '#a83e2b', 7) + c(22, 310, 7, '#2b2320') + line('M-46 344h-10M90 344h10', '#8d3a27', 9) + r(-26, 334, 12, 40, '#fff', 6, 'opacity=".28"');
  s += g('translate(158 386)', p('M-38 0Q-46 -48 0 -50Q46 -48 38 0Z', lin([[0, '#f0c06a'], [.5, '#cf8a3a'], [1, '#8d5526']], 0, 0, 1, .2)) + line('M-26 -44Q0 -92 26 -44', '#4a3020', 6) + p('M34 -28L58 -46L62 -40L38 -12Z', '#b87430') + c(0, -52, 5, '#4a3020') + el(-16, -28, 6, 13, '#fff3d0', 'opacity=".55"'));
  return s;
}
const steamPuffs = (x, y, k, a = .5) => `<g filter="url(#haze)" opacity="${a}">` + [[0, 0, 16], [8, -34, 22], [-8, -72, 28], [10, -112, 32]].map(([dx, dy, q]) => c(x + dx * k, y + dy * k, q * k, '#fffaf0')).join('') + '</g>';
const fireGlow = () => el(75, 640, 520, 330, rad([[0, '#ffae4a', .5], [.4, '#ff9a3a', .2], [1, '#ff9a3a', 0]])) + el(75, 790, 330, 60, rad([[0, '#ffc060', .5], [1, '#ffc060', 0]]));
function pans() { let s = line('M320 150H930', '#5b4636', 7) + [330, 620, 920].map(x => line(`M${x} 104V150`, '#5b4636', 5)).join(''); [[380, 34, '#c9763a'], [470, 26, '#8b979c'], [548, 40, '#d08a44']].forEach(([x, q, k]) => { s += line(`M${x} 150v58`, '#5b4636', 6) + c(x, 206 + q, q, lin([[0, lt(k, .4)], [.5, k], [1, dk(k, .35)]], 0, 0, 1, 1)) + c(x, 206 + q, q * .72, dk(k, .12)) + p(`M${x - q * .6} ${206 + q * .9}a${q * .6} ${q * .6} 0 0 1 ${q * .5} ${-q * .5}`, 'none', 'stroke="#fff" stroke-width="3" opacity=".5"'); }); return s; }
function photos() {   // the family, framed: a wedding, a baby, a birthday, a dog in the snow
  const fr = (x, y, w, h, k, inner) => g(`translate(${x} ${y})`, r(4, 6, w, h, '#3a1a08', 4, 'opacity=".28" filter="url(#blur3)"') + block(0, 0, w, h, k, 5) + r(9, 9, w - 18, h - 18, '#fff8ec', 2) + `<g clip-path="${clip(`M14 14H${w - 14}V${h - 14}H14Z`)}">${inner}</g>` + p(`M14 14H${w * .5}L${w * .25} ${h - 14}H14Z`, '#fff', 'opacity=".16"'));
  const hd = (x, y, s, sk, hr, t) => mee(x, y, s, { skin: sk, hair: hr, top: t, style: 'crop' });
  return fr(330, 300, 106, 118, '#8a5a34', r(0, 0, 110, 120, '#cfe3ea') + hd(40, 122, 1.5, '#8d5524', '#2b1d14', '#fffaf0') + hd(68, 122, 1.5, '#f1c9a5', '#b5651d', '#3a4a6a')) + fr(456, 288, 92, 92, '#c79a4a', r(0, 0, 100, 100, '#f6dcb8') + hd(46, 104, 1.7, '#d9a066', '#5a3a22', '#d86a9a')) + fr(456, 396, 92, 76, '#5b7f8c', r(0, 0, 100, 80, '#dbe8f0') + r(0, 52, 100, 30, '#fff') + el(46, 46, 19, 9, '#1d1d23') + c(64, 36, 8.5, '#1d1d23') + el(72, 39, 6, 4, '#1d1d23') + line('M29 42q-8 -8 -5 -17M34 50v12M42 52v10M52 52v10M59 50v12', '#1d1d23', 4.5) + c(66, 34, 1.3, '#c98a3a')) + fr(346, 436, 84, 70, '#c0533a', r(0, 0, 90, 80, '#fbe3b0') + el(42, 46, 20, 9, '#e3a044') + line('M42 36v-12', '#5b8fd0', 4) + p('M42 14q5 6 0 10q-5 -4 0 -10z', '#f6b23a'));
}
function lamp() { return line('M722 104V214', '#4a3020', 5) + p('M660 274Q666 214 722 212Q778 214 784 274Z', lin([[0, '#e98a5a'], [.5, '#cf5f3a'], [1, '#93381f']], 0, 0, 1, 0)) + el(722, 274, 62, 10, '#ffe9a8') + p('M664 278L520 640H924L780 278Z', lin([[0, '#ffe29a', .42], [1, '#ffe29a', 0]])); }
function table() {
  let s = shade(720, 846, 290, 16, .4); const T = '#a86d3c';
  s += block(498, 690, 26, 152, dk(T, .1), 5) + block(918, 690, 26, 152, dk(T, .1), 5) + r(492, 684, 458, 24, dk(T, .25), 4);
  s += block(462, 660, 516, 28, lt(T, .1), 9) + grain(470, 664, 500, 20, 3, '#7a4822', 4, .45);
  return s;
}
function onTable() {
  let s = ''; // yarn, knitting, bills, abacus-like counters, mug, bowl of fruit
  s += c(660, 641, 20, rad([[0, '#e88aa6'], [1, '#b8456c']], .35, .3, .8)) + line('M644 634q16 -14 32 0M642 644q18 -16 36 0M648 654q14 -12 26 0', '#f3b3c6', 2.2, 'opacity=".8"') + line('M676 652q22 10 30 6', '#d86a8e', 3);
  [[712, 652, -5], [754, 656, 4], [800, 650, -9]].forEach(([x, y, a]) => { s += g(`translate(${x} ${y}) rotate(${a})`, p('M0 0L56 -5L64 6L6 11Z', '#fffdf6', 'stroke="#d9cdb4"') + line('M12 2L44 -1M14 5.500L40 3', '#a9b3c0', 1.6) + c(52, 1, 2.4, '#c0533a')); });
  s += block(884, 624, 32, 36, '#4f8fb0', 6) + line('M916 634q14 2 0 16', '#4f8fb0', 6) + el(900, 625, 14, 3.4, '#5a3320');
  return s;
}
function jarStool() { return shade(332, 800, 52, 8) + block(302, 704, 12, 94, '#8a5a34', 4) + block(350, 704, 12, 94, '#8a5a34', 4) + r(306, 750, 54, 8, '#6f4424', 4) + block(288, 692, 88, 17, '#c08a50', 8) + g('translate(332 692)', p('M-28 0Q-34 0 -34 -8V-56Q-34 -64 -26 -66H26Q34 -64 34 -56V-8Q34 0 28 0Z', '#dff0f2', 'opacity=".55"') + p('M-31 -2V-38Q0 -46 31 -38V-2Q0 2 -31 -2Z', '#e8ae2a') + Array.from({ length: 16 }, (_, i) => el(-23 + (i % 5) * 11.5 + (Math.floor(i / 5) % 2) * 4, -8 - Math.floor(i / 5) * 10, 7, 4.4, i % 3 ? '#f6cc52' : '#d9951c', 'stroke="#b87a12" stroke-width="1"')).join('') + r(-28, -58, 7, 46, '#fff', 3.5, 'opacity=".6"') + block(-36, -78, 72, 15, '#c0533a', 6) + r(-14, -75, 28, 4, '#4a1a10', 2)); }
module.exports = { room, beam, fridge, range, steamPuffs, fireGlow, pans, photos, lamp, table, onTable, jarStool };
