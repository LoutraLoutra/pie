const L = require('./lib.js'), B = require('./billy.js'), { R, lt, dk, lin, rad, clip, p, line, r, c, el, g, shade, block, grain, mee } = L, { sm } = B;
const PIES = JSON.parse(require('fs').readFileSync(__dirname + '/pies.json'));
const img = (k, x, y, w, h, o = '') => `<image href="${PIES[k]}" x="${x}" y="${y}" width="${w}" height="${h}" ${o}/>`;
// the approved pie, centre of its base at x,y, radius q
const pieAt = (x, y, q, k = 'full') => { const s = q / 420; return el(x + q * .06, y + q * .06, q * 1.12, q * .33, '#32160a', 'opacity=".34" filter="url(#soft)"') + el(x, y - q * .3, q * 2.1, q * 1.7, rad([[0, '#ffcf6e', .55], [1, '#ffcf6e', 0]])) + img(k, x - 500 * s, y - 440 * s, 1000 * s, 600 * s); };
const sliceAt = (x, y, s, a = 0) => g(`translate(${x} ${y}) rotate(${a}) scale(${s})`, img('slice', -92.5, -60, 150, 140));
const tree = (x, y, s, k = '#6fa857') => g(`translate(${x} ${y}) scale(${s})`, r(-1.6, -6, 3.2, 8, '#7a4f2e', 1) + c(0, -13, 9, dk(k, .15)) + c(-1.5, -14.500, 7.8, k) + c(-3.500, -17, 4, lt(k, .3), 'opacity=".7"'));
const cot = (x, y, s, roof, w = '#f6e6c8') => g(`translate(${x} ${y}) scale(${s})`, r(-10, -13, 20, 14, lin([[0, lt(w, .3)], [1, dk(w, .16)]], 0, 0, 1, 0), 1) + p('M-13 -12L-2 -23H4L13 -12Z', lin([[0, lt(roof, .2)], [1, dk(roof, .25)]], 0, 0, 1, 0)) + r(5, -24, 3, 7, '#8a5a3a') + r(-7, -9, 5, 5, '#ffe28a', .6) + r(1.500, -8, 5, 9, dk(roof, .35), .8));
const ROOF = ['#c0533a', '#8a6aa0', '#c9853a', '#3f6fb0', '#5b8a4a', '#3f8a8c'];
// villages, one or more in every region: x, y, size, roof
const HAMLETS = [[206, 440, .95, 0], [232, 424, .85, 2], [272, 420, .9, 1], [250, 456, .85, 3], [312, 408, .8, 0], [246, 372, .85, 1], [276, 366, .8, 5], [320, 344, .9, 3], [346, 338, .85, 1], [382, 316, .85, 0], [402, 330, .8, 4], [452, 306, .9, 3], [478, 304, .8, 2], [520, 298, .85, 0], [556, 290, .85, 5], [600, 290, .9, 2], [628, 282, .8, 1], [660, 300, .85, 3], [690, 284, .85, 0], [686, 316, .8, 4], [726, 312, .85, 1], [760, 290, .85, 2], [784, 312, .9, 5], [856, 344, .85, 0], [880, 354, .8, 3], [908, 366, .85, 1], [864, 384, .85, 2], [892, 394, .8, 5], [924, 398, .85, 0], [780, 398, .8, 3], [738, 416, .85, 0], [772, 424, .85, 4], [806, 446, .85, 1], [836, 454, .8, 2], [856, 446, .85, 3], [930, 446, .9, 0], [956, 454, .85, 3], [914, 460, .8, 5], [336, 462, .85, 2], [364, 446, .8, 5], [300, 458, .8, 0]];
const LMARK = { red: [470, 370], bank: [640, 380], hall: [770, 350], church: [430, 344], mill: [872, 300], mill2: [288, 392] };
// Kilnbury's four streets. Nobody is ever hidden by the row in front: the lanes stop where the next roofs begin
const ROWS = []; for (let q = 0; q < 4; q++) for (let i = 0; i < 11; i++) { const y = 362 + q * 31, x = 420 + i * 25 + R(q + i * 7) * 6; if (R(q * 20 + i) > .13 && !(x > 452 && x < 542 && y > 345 && y < 432) && !(x > 622 && x < 718 && y > 366 && y < 440)) ROWS.push({ x, y, s: .74 + R(i + q * 9) * .2, k: Math.floor(R(q * 13 + i) * 6), row: q }); }
const LANES = [0, 1, 2, 3].map(q => r(404, 362 + q * 31, 288, 11, '#ecd9ae', 5)).join('');
function landmark(k) { const [x, y] = LMARK[k]; return g(`translate(${x} ${y})`, { red: () => el(27, 41, 36, 5, '#3a4a20', 'opacity=".3"') + r(0, 0, 54, 40, lin([[0, '#fff0d0'], [1, '#dcc196']], 0, 0, 1, 0), 2) + p('M-7 3L27 -26L61 3Z', lin([[0, '#e06a4c'], [1, '#a83e28']], 0, 0, 1, 0)) + r(38, -36, 9, 20, '#8a5a3a') + r(7, 10, 13, 12, '#ffe28a', 1) + r(34, 10, 13, 12, '#ffe28a', 1) + r(22, 20, 11, 20, '#a83e28', 2) + line('M42 -40q8 -10 0 -20q-6 -8 2 -16', '#ffffff', 5, 'opacity=".7"'),
  bank: () => el(30, 35, 40, 5, '#3a4a20', 'opacity=".3"') + r(0, 0, 60, 34, '#f4ecdf', 1) + p('M-6 2L30 -20L66 2Z', '#a99a88') + [7, 20, 33, 46].map(x => r(x, 5, 7, 27, '#cbbba6', 1)).join('') + r(-4, 31, 68, 5, '#d9cbb6', 1),
  hall: () => el(35, 41, 44, 5, '#3a4a20', 'opacity=".3"') + r(0, 0, 70, 40, '#f4ecdf', 1) + p('M-6 2L35 -24L76 2Z', '#94836f') + [8, 26, 44].map(x => r(x, 9, 11, 14, '#8fb7c6', 1)).join('') + r(29, 24, 12, 16, '#94836f', 1) + line('M35 -24V-40', '#555555', 2) + p('M36 -40h14l-4 4l4 4h-14z', '#d3493a'),
  church: () => el(0, 1, 16, 3, '#3a4a20', 'opacity=".3"') + r(-4, -12, 18, 13, '#efe6d4', 1) + p('M-5 -11L5 -19L16 -11Z', '#7d8a94') + r(-11, -22, 9, 23, '#f6eddb', 1) + p('M-13 -21L-6.500 -36L0 -21Z', '#5f7480') + c(-6.5, -17, 1.8, '#ffe28a') + r(3, -8, 3, 5, '#ffe28a', 1),
  mill: () => el(0, 1, 11, 2.6, '#3a4a20', 'opacity=".3"') + p('M-7 1L-4.500 -20H4.500L7 1Z', lin([[0, '#fff6e2'], [1, '#d9c49a']], 0, 0, 1, 0)) + p('M-6 -19Q0 -29 6 -19Z', '#b0553c') + [20, 110, 200, 290].map(a => g(`translate(0 -20) rotate(${a})`, r(-1, 0, 2, 16, '#8a5a3a') + r(0, 3, 5, 12, '#fffdf4', .5, 'opacity=".9"'))).join('') + c(0, -20, 1.8, '#8a5a3a'),
  mill2: () => el(0, 1, 20, 3, '#3a4a20', 'opacity=".3"') + r(-16, -13, 26, 14, '#c0674a', 1) + p('M-18 -12L-3 -22L12 -12Z', '#8d4230') + r(-9, -7, 8, 8, '#5f2c20', 1) + p('M10 1V-20Q15 -26 20 -20V1Z', '#d6dde0') }[k]()); }
// 'still' leaves out what the film moves by itself: the clouds and the boats
// the island out of the window: same shapes as the game's start screen, in its own 1040 x 486 measure
function view(part) {
  let s = r(80, 48, 1040, 486, lin([[0, '#f9d6a0'], [.45, '#fbe6c4'], [1, '#cfe8f3']])) + c(980, 120, 120, rad([[0, '#fff3bd', .9], [1, '#fff3bd', 0]])) + c(980, 120, 34, rad([[0, '#fffbe0'], [1, '#fbdf86']]));
  if (part !== 'still') [[260, 120, 1], [560, 92, .8], [770, 150, .7]].forEach(([x, y, k]) => { s += g(`translate(${x} ${y}) scale(${k})`, el(0, 0, 58, 11, '#fffaf0') + el(-18, -9, 24, 13, '#fffaf0') + el(16, -13, 30, 17, '#fffaf0'), 'opacity=".75"'); });
  s += r(80, 240, 1040, 294, lin([[0, '#a8d5e6'], [.35, '#79b8d4'], [1, '#4c8fb8']]));
  for (let i = 0; i < 46; i++) { const y = 246 + R(i) * 280, x = 80 + R(i + 60) * 1040; s += line(`M${x} ${y}q9 -3 18 0t18 0`, '#fff', 1.2 + (y - 246) / 190, 'opacity=".4"'); }
  if (part === 'isle') s = '';
  const ISL = 'M130 470q30-150 200-200q120-40 260-30q170-10 300 40q170 60 170 190z';
  s += p('M112 476q30-160 214-212q124-42 264-32q174-10 308 42q178 62 182 202q-230 22-480 20q-260 2-488-20z', '#fff', 'opacity=".55" filter="url(#blur3)"') + p('M122 472q30-154 206-204q122-41 262-31q172-10 304 41q174 61 176 194q-220 18-474 18q-250 0-474-18z', '#ecd9a6') + p(ISL, lin([[0, '#bcdc97'], [1, '#93bf70']]));
  const cp = clip(ISL), reg = (d, k) => p(d, lin([[0, lt(k, .2)], [1, dk(k, .1)]], .2, 0, .7, 1), `stroke="${lt(k, .45)}" stroke-width="2.500" stroke-linejoin="round"`);
  s += `<g clip-path="${cp}">` + reg('M170 470q20-110 150-160l70 40l-40 120z', '#c4b37a') + reg('M320 310q90-50 200-60l20 90l-160 40z', '#9cc77a') + reg('M520 250q130-10 230 20l-40 100l-170-30z', '#b6d68e') + reg('M750 270q140 30 200 120l-110 40l-120-60z', '#8fbf74') + reg('M380 390l160-40l170 30l-10 90l-330 0z', '#a3cb80') + reg('M700 410l140 20l90 40h-240z', '#c9d993') + reg('M900 400q60 40 70 70h-120z', '#d8c89a') + el(640, 238, 330, 40, '#fff6d8', 'opacity=".28" filter="url(#blur8)"') + '</g>';
  // roads and lanes reach every region
  const lane = (d, w = 4) => line(d, '#d8c08a', w + 1.6) + line(d, '#f3e2b4', w);
  s += lane('M196 462Q250 424 330 420T408 398') + lane('M692 402Q760 420 820 400T960 398', 5) + lane('M560 362Q590 310 640 258') + lane('M230 440Q246 380 300 352T420 316T560 300', 3.4) + lane('M600 300Q700 268 790 300T900 352', 3.4) + lane('M820 400Q836 360 830 318', 3.2) + lane('M860 400Q900 430 960 456', 3.4) + lane('M404 462Q300 470 210 464', 3.4) + lane('M692 440Q780 462 900 462', 3.4) + lane('M420 316Q432 350 440 362', 3) + lane('M300 352Q320 392 330 420', 3);
  // ploughed strips in the farming regions, and a pond
  s += [[236, 402, 40, -12], [266, 440, 44, -4], [760, 436, 60, 3], [930, 424, 34, 20]].map(([x, y, w, a]) => g(`translate(${x} ${y}) rotate(${a})`, [0, 1, 2, 3].map(k => line(`M0 ${k * 4}h${w}`, k % 2 ? '#a8bf6a' : '#e0cf86', 2.6)).join(''))).join('') + el(716, 330, 20, 6, '#7cc0dc') + el(714, 329, 14, 3, '#b9e2ee');
  [[182, 446], [214, 412], [250, 384], [286, 336], [352, 318], [384, 340], [420, 292], [470, 286], [520, 274], [590, 272], [664, 268], [724, 286], [746, 268], [800, 282], [868, 318], [890, 330], [930, 372], [972, 420], [1000, 456], [740, 452], [860, 426], [344, 444], [380, 456], [898, 446], [612, 330], [500, 330], [560, 338], [740, 356]].forEach(([x, y], i) => { s += tree(x, y, .85 + R(i) * .4, ['#6fa857', '#5e9a55', '#86b45a', '#d99a45'][i % 4]); });
  s += LANES; if (part === 'isle') return s;
  s += HAMLETS.map(([x, y, q, k]) => cot(x, y, q * .9, ROOF[k])).join('') + ROWS.map(h => cot(h.x, h.y, h.s * .9, ROOF[h.k])).join('') + landmark('red') + landmark('bank') + landmark('hall') + landmark('church') + landmark('mill') + landmark('mill2');
  if (part !== 'still') [[972, 500, 1.1], [1022, 514, .95], [1060, 496, .85]].forEach(([x, y, k]) => { s += g(`translate(${x} ${y}) scale(${k})`, el(0, 11, 20, 3, '#fff', 'opacity=".5"') + p('M-15 0H15L10 9H-10Z', '#8a4f2e') + p('M1 -2V-28L15 -4Z', '#fffdf4') + p('M-1 -3V-22L-11 -4Z', '#f3d7b0')); });
  return s;
}
const WIN = '#8a5433';
// window plus sill, in the film's own measures (1600 x 900)
function win(soft) {
  const [x, y, w, h] = [107, 54, 1386, 648]; let s = '';
  s += r(x - 40, y - 34, w + 80, h + 60, '#3a1a08', 8, 'opacity=".25" filter="url(#soft)"') + block(x - 34, y - 34, w + 68, h + 50, WIN, 8) + r(x - 9, y - 9, w + 18, h + 18, dk(WIN, .4), 3) + `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="80 48 1040 486" preserveAspectRatio="none">${soft ? `<g filter="url(#dof)">${view()}</g>` : view()}</svg>`;
  s += grain(x - 30, y - 32, w + 60, 22, 2, dk(WIN, .3), 3, .5) + p(`M${x} ${y}H${x + 420}L${x + 140} ${y + h}H${x}Z`, '#fff', 'opacity=".09"') + p(`M${x + 520} ${y}H${x + 600}L${x + 320} ${y + h}H${x + 240}Z`, '#fff', 'opacity=".09"');
  return s + sillBoard();
}
const sillBoard = () => r(27, 772, 1546, 26, '#3a1a08', 6, 'opacity=".35" filter="url(#soft)"') + p('M52 706H1548L1573 763H27Z', lin([[0, '#b0743f'], [1, '#cf9459']])) + `<g clip-path="${clip('M52 706H1548L1573 763H27Z')}">` + grain(30, 708, 1540, 54, 6, '#8d562d', 12, .45) + el(800, 716, 900, 18, '#ffe9b0', 'opacity=".45" filter="url(#blur8)"') + '</g>' + block(27, 762, 1546, 20, '#a86d3c', 5);
module.exports = { cot, ROWS, HAMLETS, LMARK, landmark, view, win, sillBoard, pieAt, sliceAt, PIES, img, tree, WIN };
