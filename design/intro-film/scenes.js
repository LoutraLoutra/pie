const L = require('./lib.js'), B = require('./billy.js'), KIT = require('./kitchen.js'), W = require('./world.js'), H = require('./house.js'), { r, g, mee, c, el, p, line, lin, rad, clip, block, shade, lt, dk, grain } = L;
const wrap = (x, y, w, h, s, W, H) => ({ s: L.doc(x, y, w, h, s, W, H), W, H });
const Pz = { aunt: { skin: '#6b4226', hair: '#1c1512', top: '#cf5a3c', leg: '#3c5682', style: 'afro' }, uncle: { skin: '#f6d3b8', hair: '#e3bd5e', top: '#1f8f9c', leg: '#3d4a68', style: 'short' }, gran: { skin: '#94602f', hair: '#e6e0d6', top: '#8d6aa8', leg: '#c5ab82', style: 'bun' }, dad: { skin: '#f1c39c', hair: '#b5632a', top: '#36a065', leg: '#3f5c8c', style: 'crop' }, tot: { skin: '#dba46c', hair: '#6a4023', top: '#e0709c', leg: '#4a6aa0', style: 'tails' }, child: { skin: '#ab6c3d', hair: '#1c1512', top: '#f2a93b', leg: '#3f5c8c', style: 'curls' }, teen: { skin: '#cb9164', hair: '#2f1d15', top: '#5f63d6', leg: '#33415f', style: 'bob' } };
const stripes = k => `<g opacity=".55">` + line('M-14 -28.500H14M-9 -24H9M-8.600 -19.500H8.600M-9.400 -15H9.400', k, 1.8) + '</g>', specs = line('M-6.2 -40.2a2.9 2.9 0 1 0 5.8 0a2.9 2.9 0 1 0 -5.8 0M-.4 -40.6q.4 -.5 .8 0M.4 -40.2a2.9 2.9 0 1 0 5.8 0a2.9 2.9 0 1 0 -5.8 0', '#f2d27a', .6), beard = h => p('M-7.4 -38.500Q-7 -32.200 0 -31.8Q7 -32.200 7.4 -38.500Q4 -35.400 3.200 -37.4Q0 -38.600 -3.200 -37.4Q-4 -35.400 -7.4 -38.500Z', h) + line('M-2 -35.7q2 1.400 4 0', '#8a3a28', .9);
const M = (k, x, y, s, o = {}) => mee(x, y, s, { ...Pz[k], ...o });
const rug = (x, y) => shade(x, y + 6, 352, 58, .3) + [[350, 56, '#b8484a'], [312, 49, '#f3dcb4'], [276, 43, '#3f8a8c'], [236, 36, '#e9a94a'], [192, 29, '#f3dcb4'], [150, 22, '#b8484a'], [104, 15, '#3f8a8c'], [58, 8, '#e9a94a']].map(([a, b, k]) => el(x, y, a, b, k) + `<ellipse cx="${x}" cy="${y}" rx="${a - 9}" ry="${b - 2}" fill="none" stroke="#3a1a08" stroke-width="3" stroke-dasharray="9 7" opacity=".16"/>`).join('');
const bowl = (x, y) => shade(x, y + 2, 52, 8, .4) + p(`M${x - 48} ${y}L${x - 36} ${y - 32}H${x + 36}L${x + 48} ${y}Q${x} ${y + 12} ${x - 48} ${y}Z`, lin([[0, '#6fc0c6'], [.5, '#3f98a0'], [1, '#1f5f69']], 0, 0, 1, 0)) + el(x, y - 32, 36, 7, '#1f5f69') + el(x, y - 31, 30, 5, '#8a5a34') + `<text x="${x}" y="${y - 5}" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="20" fill="#fff6e2">BILLY</text>`;
function kitchenScene() {
  let s = KIT.room() + KIT.photos() + KIT.beam() + KIT.fridge() + KIT.range() + KIT.steamPuffs(22, 300, 1, .55) + KIT.steamPuffs(214, 336, .5, .6) + KIT.pans();
  // the window, exactly the one the camera goes on to: same view, same sill, same pie
  const k = 560 / 1454; s += g(`translate(${1010 - 73 * k} ${246}) scale(${k})`, W.win() + W.pieAt(800, 740, 122) );
  s += p('M1030 270L560 1000H1500L1560 270Z', lin([[0, '#fff0b8', .3], [1, '#fff0b8', 0]]));
  s += KIT.fireGlow();
  s += rug(-60, 880) + bowl(1500, 806);
  // the two who dance badly
  s += M('aunt', -420, 800, 6.4, { rot: -9, eye: 'happy', mouth: 'open', pat: stripes('#f3b48a') }) + M('uncle', -262, 806, 6.4, { rot: 10, flip: 1, mouth: 'open', front: beard('#d9ad4e'), pat: line('M-6 -32V-12M6 -32V-12', '#0f5a66', 1.6) });
  s += [[-470, 420, 1], [-190, 452, .8]].map(([x, y, q]) => g(`translate(${x} ${y}) scale(${q}) rotate(-8)`, el(0, 0, 9, 7, '#a8452e') + el(30, -7, 9, 7, '#a8452e') + line('M8 -2V-42L38 -49V-9', '#a8452e', 4.500) + line('M8 -40L38 -47', '#a8452e', 8), 'opacity=".75"')).join('');
  s += KIT.jarStool() + M('tot', 244, 828, 4.1, { rot: 4, look: 1, mouth: 'open', pat: c(-5, -26, 1.7, '#fff', 'opacity=".7"') + c(4, -22, 1.7, '#fff', 'opacity=".7"') + c(-3, -17, 1.7, '#fff', 'opacity=".7"') + c(7, -29, 1.7, '#fff', 'opacity=".7"') }) + g('translate(318 588)', c(0, 0, 11, '#a87414') + c(-1, -1, 10, rad([[0, '#fff0b0'], [.6, '#f2c230'], [1, '#c98a1a']], .35, .3, .8)) + line('M-18 -14l-6 -6M0 -20v-8M17 -14l6 -6', '#f6d572', 3));
  // the table: gran knits, dad does the bills
  s += M('gran', 580, 778, 6.3, { rot: 2, eye: 'happy', front: specs, pat: line('M-4 -32Q0 -26 4 -32M0 -29V-12', '#6d4d88', 1) + [-26, -21, -16].map(y => c(1.7, y, .8, '#f1dcb0')).join('') }) + M('dad', 800, 782, 6.7, { rot: -4, look: -.6, brow: 'M-4.8 -43q1.600 -1.200 3.2 -.6M1.6 -43.800q1.600 -1 3.2 0', pat: `<g opacity=".4">${line('M-6 -33V-12M0 -31V-11M6 -33V-12M-14 -28H14M-9 -22H9M-9 -17H9', '#1f6a40', 1.500)}</g>` });
  s += KIT.table() + shade(700, 662, 210, 6, .3) + KIT.onTable();
  s += p('M528 660Q524 624 556 620Q590 614 612 624Q622 640 616 660Z', lin([[0, '#e27a9c'], [1, '#b0446a']])) + [628, 637, 646].map(y => line(`M534 ${y}q6 5 12 0t12 0t12 0t12 0t12 0t10 0`, '#f3b3c6', 2, 'opacity=".7"')).join('') + line('M520 640L604 590M622 640L542 588', '#e9dfcf', 5.500) + c(604, 590, 5, '#c0533a') + c(542, 588, 5, '#c0533a');
  // the child has seen the pie. So has Billy.
  s += M('child', 1000, 862, 5.2, { rot: 5, look: 1.4, mouth: 'oh', brow: 'M-4.6 -44q1.600 -1.200 3.2 -.4M1.800 -44.200q1.600 -1 3.2 .2', pat: stripes('#fff0c8') });
  s += g('translate(1204 884) scale(.62)', B.sit({ tilt: -20 }));
  s += r(-1000, -200, 2900, 1300, rad([[.55, '#3a1408', 0], [1, '#3a1408', .34]], .5, .5, .62));
  return s;
}
const K = f => (...a) => { let v; return f(...a); };
module.exports.kitchen = () => wrap(-800, 60, 1920 * 1.24, 1080 * 1.24 * .75, kitchenScene(), 1920, 810);
module.exports.kitchenA = () => wrap(-590, 230, 1244, 700, kitchenScene(), 1600, 900);
module.exports.kitchenB = () => wrap(400, 230, 1244, 700, kitchenScene(), 1600, 900);
const wallBelow = () => r(-300, 700, 2200, 500, lin([[0, '#8fb39a'], [1, '#6f967c']])) + Array.from({ length: 12 }, (_, i) => r(-60 + i * 160, 826, 128, 200, '#628a70', 8) + r(-55 + i * 160, 832, 123, 200, '#82a88e', 8)).join('');
const sillScene = (k) => r(-300, -200, 2200, 1300, '#f3dcb4') + wallBelow() + W.win(1) + (k ? W.pieAt(800, 740, 122, k) : '');
const hazeOver = (x, y, q, a = .8) => `<g filter="url(#haze)" opacity="${a}">` + [[0, -10, .8], [-.35, -60, .55], [.35, -70, .55], [0, -120, .7], [-.2, -190, .6], [.25, -210, .5], [0, -270, .45]].map(([dx, dy, k]) => c(x + dx * q, y + dy * q / 122, k * q * .72, '#fffaf0', 'opacity=".5"')).join('') + '</g>';
module.exports.sill = () => wrap(320, 270, 960, 540, sillScene('full') + hazeOver(800, 690, 122), 1920, 1080);
// the child's hand: the meeple's painted arm, with a small mitten hand
function hand(x, y, o = {}) {
  const sk = '#ab6c3d', T = '#f2a93b';
  let s = p('M-1500 -262L-760 -190Q-400 -150 -96 -44Q-66 -28 -76 10Q-86 46 -120 44Q-440 -10 -760 -10L-1500 -40Z', lin([[0, lt(T, .3)], [.5, T], [1, dk(T, .25)]], 0, 0, .15, 1)) + [-1380, -1250, -1120, -990, -860, -730].map(X => line(`M${X} ${-190 + (X + 760) * .09 + 3}Q${X + 18} -110 ${X - 4} ${-12 + (X + 760) * .03}`, '#fff0c8', 20, 'opacity=".55"')).join('') + [-600, -470, -340, -215].map((X, i) => line(`M${X} ${-150 + i * 27 - 3}Q${X + 18} ${-80 + i * 22} ${X - 4} ${-8 + i * 11}`, '#fff0c8', 20, 'opacity=".55"')).join('') + p('M-128 -58Q-90 -48 -62 -30Q-52 0 -70 40Q-96 58 -136 46Q-112 0 -128 -58Z', dk(T, .16)) + line('M-122 -50Q-106 0 -128 40', lt(T, .4), 5, 'opacity=".6"');
  const pal = lin([[0, lt(sk, .3)], [.5, sk], [1, dk(sk, .25)]], .1, 0, .5, 1);
  if (o.empty) s += p('M-78 -24Q-40 -56 4 -48Q34 -40 40 -14Q42 18 14 34Q-30 50 -78 34Z', pal) + [[32, -38, -34], [48, -14, -8], [42, 14, 18]].map(([a, b, q]) => g(`translate(${a} ${b}) rotate(${q})`, r(-30, -14, 60, 28, pal, 14) + el(20, -4, 6, 4.5, lt(sk, .5), 'opacity=".7"'))).join('') + g('translate(-4 40) rotate(48)', r(-24, -15, 54, 30, pal, 15));
  else s += p('M-78 -26Q-30 -60 26 -46Q58 -36 60 -12Q50 12 14 24Q-36 44 -78 34Z', pal) + [[40, -34, 26], [48, -20, 32], [42, -4, 38]].map(([a, b, q], i) => g(`translate(${a} ${b}) rotate(${q})`, r(-24, -11, 54, 21, pal, 10.5) + line('M-14 -7H16', lt(sk, .35), 3, 'opacity=".5"') + el(23, -3, 5, 4, lt(sk, .55), 'opacity=".7"'))).join('') + g('translate(12 26) rotate(12)', r(-26, -12, 60, 23, pal, 11.5) + el(26, -3, 6, 4, lt(sk, .55), 'opacity=".7"'));
  return g(`translate(${x} ${y}) rotate(${o.rot || 0}) scale(${o.s || 1})`, s);
}
const strings = (a, b) => a.map(([x, y], i) => line(`M${x} ${y}Q${(x + b[i][0]) / 2 + 8} ${Math.max(y, b[i][1]) - 26} ${b[i][0]} ${b[i][1]}`, i % 2 ? '#b02c3e' : '#8e1f33', 5 - i)).join('');
module.exports.hand = () => wrap(320, 270, 960, 540, sillScene('gap') + hazeOver(830, 690, 122, .55) + strings([[672, 590], [698, 586], [716, 576]], [[728, 670], [744, 668], [762, 666]]) + W.sliceAt(706, 544, 1.42, 5) + hand(586, 512, { s: .76, rot: 4 }), 1920, 1080);
module.exports.leap = () => wrap(0, 40, 1440, 810, sillScene('gap') + hazeOver(800, 690, 122, .5) + W.sliceAt(508, 330, 1.42, 4) + hand(388, 297, { s: .76, rot: 5 }) + g('translate(890 440) rotate(8) scale(-.74 .74)', B.leap({ mouth: 'open', look: [8, 0], flip: 1 })), 1920, 1080);
module.exports.snatch = () => wrap(0, 40, 1440, 810, sillScene('gap') + hazeOver(800, 690, 122, .5) + hand(236, 196, { s: .72, rot: 8, empty: 1 }) + g('translate(720 430) rotate(6) scale(-.74 .74)', B.leap({ mouth: 'hold', look: [7, 4], flip: 1, held: W.sliceAt(196, 98, 1.85, 14) })), 1920, 1080);
module.exports.street = () => { const Pq = [['teen', 350, 672, 1.75, {}], ['dad', 760, 670, 1.75, { flip: 1 }], ['aunt', 1010, 674, 1.75, { eye: 'happy', mouth: 'open' }], ['child', 1062, 676, 1.25, { mouth: 'open' }]], Nr = [['gran', 640, 800, 2.3, { front: specs, eye: 'happy' }], ['uncle', 240, 806, 2.3, { front: beard('#d9ad4e') }], ['tot', 296, 808, 1.5, {}]]; const pp = a => a.map(([k, x, y, s, o]) => M(k, x, y, s, o)).join(''); return wrap(0, -10, 1600, 900, H.street() + pp(Pq) + H.car(1240, 716, '#4a86b8', 1) + H.car(420, 746, '#cf4a38') + pp(Nr) + r(-100, -60, 1800, 1000, rad([[.6, '#3a1408', 0], [1, '#3a1408', .25]], .5, .5, .66)), 1920, 1080); };
module.exports.M = M; module.exports.specsAt = d => g(`translate(${d} 0)`, specs); module.exports.Pz = Pz; module.exports.X = { stripes, specs, beard, rug, bowl, hand };
module.exports.btest = () => wrap(-920, -420, 1300, 780, r(-920, -420, 1300, 780, '#f0dcb8') + B.leap(), 1300, 780);
module.exports.bsit = () => wrap(-260, -430, 520, 460, r(-920, -520, 1300, 780, '#f0dcb8') + B.sit(), 780, 690);

module.exports.dbg = () => wrap(200, 0, 700, 680, r(0,-100,1000,900,'#9cc') + H.house('roof') + H.inside(), 1400, 1360);
module.exports.aut = () => wrap(0, -10, 1600, 900, H.street('autumn','ground') + H.house() + H.street('autumn','bush'), 1600, 900);
module.exports.vw = () => wrap(80, 48, 1040, 486, W.view(), 1560, 729);
module.exports.st = () => wrap(-720, 0, 3060, 900, H.street('spring', 'ground'), 1900, 559);

module.exports.crowd = () => { const C = require('./crowd.js'); let q = ''; for (let i = 0; i < 60; i++) q += L.g(`translate(${(i % 15) * 44 + 22} ${Math.floor(i / 15) * 70 + 64}) scale(${C.CAST[i].size * C.CAST[i].wide} ${C.CAST[i].size})`, C.draw(i)); return wrap(0, 0, 660, 280, q, 1980, 840); };
module.exports.pairs = () => { const C = require('./crowd.js'); let q = ''; [207,344,183,252,221,238,268,321,138,174,179,248,61,230,139,313,51,261,280,298,25,95,153,171].forEach((n, i) => { q += L.g(`translate(${(i % 12) * 44 + 22} ${Math.floor(i / 12) * 70 + 64})`, C.draw(n)); }); return wrap(0, 0, 528, 140, q, 1056, 280); };
