const L = require('./lib.js'), { lin, rad, clip, p, line, r, c, el, g } = L;
// a smooth closed (or open) curve through points
const sm = (P, open, k = .5) => { const n = P.length, q = i => open ? P[Math.max(0, Math.min(n - 1, i))] : P[(i + n) % n]; let d = `M${P[0]}`; for (let i = 0; i < (open ? n - 1 : n); i++) { const a = q(i - 1), b = q(i), e = q(i + 1), f = q(i + 2); d += `C${(b[0] + (e[0] - a[0]) * k / 3).toFixed(1)} ${(b[1] + (e[1] - a[1]) * k / 3).toFixed(1)} ${(e[0] - (f[0] - b[0]) * k / 3).toFixed(1)} ${(e[1] - (f[1] - b[1]) * k / 3).toFixed(1)} ${e[0]} ${e[1]}`; } return d + (open ? '' : 'Z'); };
const K = '#1b1b22', COAT = (x1 = .2, y1 = 0, x2 = .7, y2 = 1) => lin([[0, '#4a5368'], [.28, '#2a2c37'], [.6, K], [1, '#101015']], x1, y1, x2, y2), FAR = () => lin([[0, '#23242d'], [1, '#0f0f14']]);
const sheen = (d, w, o = .5, col = '#8b9bbd') => line(d, col, w, `opacity="${o}" filter="url(#blur3)"`);
function eye(x, y, s, lookx, looky, far) {
  return g(`translate(${x} ${y}) scale(${s * (far ? .84 : 1)} ${s})`, el(0, 1, 23, 22, '#08080b') + el(0, 0, 18.5, 18.5, rad([[0, '#e59a3e'], [.55, '#b3691f'], [1, '#5a2f10']], .5, .62, .6)) + c(lookx, looky, 10.5, '#0a0708') + c(lookx - 5, looky - 6.5, 5, '#fff') + c(lookx + 5.5, looky + 5, 2.3, '#fff', 'opacity=".8"') + line('M-22 -7Q-12 -23 4 -21Q18 -19 23 -5', '#08080b', 5) + line('M-13 18Q0 25 14 17', '#6c7892', 2.4, 'opacity=".55"'));
}
// the head, three quarters on, facing right. ears: 'fly' or 'flop'. mouth: 'open', 'hold' (slice in the teeth) or 'shut'
function head(o = {}) {
  const lk = o.look || [4, 1]; let s = '';
  const earFar = o.ears === 'fly' ? p(sm([[40, -84], [50, -122], [80, -152], [116, -152], [140, -126], [132, -116], [112, -122], [98, -104], [86, -72], [64, -62]]), FAR()) + p(sm([[62, -86], [68, -116], [88, -136], [104, -134], [96, -110], [80, -78]]), '#8a5560', 'opacity=".75"') : p(sm([[62, -86], [96, -84], [116, -50], [118, -8], [102, 10], [88, -14], [76, -48]]), FAR());
  if (o.only === 'earFar') return earFar; if (!o.noEars) s += earFar;
  if (o.mouth !== 'shut') { // lower jaw, then the inside of the mouth
    const J = o.mouth === 'hold' ? 0 : 1;
    s += g(`translate(4 ${J ? 14 : 12}) rotate(${J ? 0 : -9} 10 50)`, p(sm([[-4, 48], [20, 92], [62, 122], [104, 128], [124, 116], [122, 98], [92, 76], [50, 50]]), lin([[0, '#1a1a21'], [1, '#2c2f3b']])) + p(sm([[88, 121], [106, 126], [122, 114], [116, 108], [98, 112]]), '#9ea3ad', 'opacity=".5"') +
      p(sm([[14, 48], [34, 82], [70, 106], [104, 111], [114, 100], [120, 62], [80, 40]]), '#5a1822') + p(sm([[40, 74], [70, 94], [100, 100], [112, 96], [104, 78], [70, 66]]), '#8a2a36') +
      [[60, 101, 7], [74, 107, 7], [88, 110, 7], [102, 109, 10]].map(([x, y, h]) => p(`M${x - 6} ${y}q0 ${-h} 6 ${-h}q6 0 6 ${h}z`, '#fffaf0')).join('') +
      (J ? g('rotate(4 60 90)', p(sm([[48, 72], [74, 80], [96, 92], [102, 124], [96, 158], [78, 168], [62, 156], [62, 124], [54, 98]]), lin([[0, '#c8495e'], [.5, '#ee7f90'], [1, '#e2687c']])) + line('M66 88Q82 112 80 150', '#b63c52', 3.6, 'opacity=".7"') + line('M92 106Q95 130 88 152', '#ffc2cb', 5, 'opacity=".7"')) : ''));
  }
  if (o.held) s += o.held;
  // skull and muzzle in one shape
  const SK = sm([[-98, 18], [-98, -30], [-72, -76], [-24, -100], [34, -98], [78, -74], [97, -46], [112, -33], [146, -32], [174, -16], [187, 14], [184, 48], [164, 70], [126, 77], [88, 76], [48, 80], [6, 84], [-46, 78], [-84, 56]]), cp = clip(SK);
  s += p(SK, COAT(.25, 0, .6, 1)) + `<g clip-path="${cp}">` + el(20, -84, 74, 26, '#7f8fb2', 'opacity=".55" filter="url(#blur8)" transform="rotate(-6 20 -84)"') + el(124, -20, 50, 13, '#94a3c4', 'opacity=".6" filter="url(#blur8)" transform="rotate(12 122 -6)"') + el(-46, 34, 30, 44, '#59658044', 'filter="url(#blur8)"') + el(40, 94, 130, 34, '#08080b', 'opacity=".55" filter="url(#blur8)"') + el(136, 70, 46, 11, '#a9adb8', 'opacity=".55" filter="url(#blur3)"') + el(60, -46, 9, 34, '#0a0a0e', 'opacity=".5" filter="url(#blur8)" transform="rotate(-14 60 -46)"') + '</g>';
  // cheek and lip line: a smile that runs up into the cheek
  s += (o.mouth === 'shut' ? line('M176 48Q138 66 88 58Q46 52 30 26', '#07070a', 5) + line('M164 62Q134 74 98 69', '#aab0bc', 7, 'opacity=".5" filter="url(#blur3)"') + '' : line('M176 62Q134 80 88 76Q40 72 12 46Q2 34 8 22', '#07070a', 5.5) + [[164, 66, 7], [152, 70, 13], [138, 73, 7], [125, 75, 7], [112, 75.5, 7]].map(([x, y, h]) => p(`M${x - 6} ${y - 1}q0 ${h} 6 ${h}q6 0 6 ${-h}z`, '#fffaf0', 'stroke="#d8cdb8" stroke-width=".8"')).join(''));
  s += [[122, 38], [138, 46], [114, 54], [136, 28]].map(([x, y]) => c(x, y, 1.8, '#0a0a0e')).join('') + line('M116 44q-26 20 -46 22M122 54q-20 24 -34 28', '#c9d2e4', 1.3, 'opacity=".45"');
  // nose
  s += g('translate(170 -14) rotate(12) scale(1.12)', p(sm([[-22, -8], [-6, -19], [14, -16], [23, -2], [15, 14], [0, 19], [-14, 12]]), rad([[0, '#4c5262'], [.5, '#1e1e26'], [1, '#07070a']], .4, .2, .8)) + el(-3, -11, 11, 4.4, '#dfe7f6', 'opacity=".75" transform="rotate(-10 -3 -11)"') + el(8, 6, 5, 3.4, '#000') + line('M1 19v10', '#07070a', 3.5));
  // eyes, with raised inner brows
  s += eye(16, -28, 1.08, lk[0], lk[1]) + eye(82, -36, 1, lk[0], lk[1], 1);
  s += line('M-14 -58Q2 -78 34 -66', '#7f8caa', 9, 'opacity=".5" filter="url(#blur3)"') ;
  // near ear
  const nearEar = o.ears === 'fly' ? p(sm([[-14, -90], [-34, -134], [-76, -164], [-122, -164], [-166, -132], [-170, -112], [-150, -112], [-128, -108], [-108, -80], [-84, -46], [-48, -44]]), COAT(.8, 0, .2, 1)) + p(sm([[-36, -84], [-54, -124], [-84, -144], [-116, -142], [-122, -122], [-102, -92], [-76, -62]]), lin([[0, '#6d3f49'], [.6, '#b9808a'], [1, '#7c4a55']], 0, 0, .6, 1)) + p(sm([[-46, -80], [-62, -112], [-90, -130], [-104, -126], [-92, -98], [-70, -68]]), '#2a1a20', 'opacity=".4" filter="url(#blur3)"') + line(sm([[-34, -132], [-76, -160], [-122, -160], [-160, -132]], 1), '#8b9bbd', 5, 'opacity=".55" filter="url(#blur3)"')
    : p(sm([[-26, -92], [-66, -88], [-104, -56], [-124, -4], [-120, 44], [-98, 58], [-72, 34], [-54, -8], [-34, -48]]), COAT(.2, 0, .7, 1)) + sheen('M-52 -76Q-92 -50 -104 6', 13, .5) + line('M-30 -84Q-38 -46 -56 -6Q-68 22 -84 46', '#07070a', 3.5, 'opacity=".6"');
  if (o.only === 'earNear') return nearEar; return o.noEars ? s : s + nearEar;
}
// collar round the neck: brown webbing with cream stitches, black buckle with a red button, gold B tag
const strap = d => line(d, '#2a170e', 31) + line(d, '#6b4028', 26) + line(d, '#f1dcb0', 2.6, 'stroke-dasharray="8 7" transform="translate(-8 -2)"') + line(d, '#f1dcb0', 2.6, 'stroke-dasharray="8 7" transform="translate(8 2)"');
function buck(buckle, tag, sw = 0, flip) { return g(`translate(${buckle}`, r(-19, -24, 38, 48, '#15151a', 9) + r(-15, -20, 30, 5, '#5c6272', 3) + c(0, 2, 9.5, '#d8264a') + c(-3, -1, 3, '#ff9aac')) + g(`translate(${tag}) rotate(${sw})`, line('M0 -10v12', '#c9c9d0', 5) + c(0, 26, 26, '#8f6212') + c(-1, 24, 25, rad([[0, '#fff0b0'], [.5, '#eebc3e'], [1, '#b67c17']], .35, .3, .8)) + c(-1, 24, 20, 'none', 'stroke="#a87414" stroke-width="2"') + `<text x="-1" y="35" ${flip ? 'transform="translate(-2 0) scale(-1 1)"' : ''} text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="31" fill="#6b430a">B</text>`); }
const paw = (x, y, a, s = 1, far) => g(`translate(${x} ${y}) rotate(${a}) scale(${s})`, p(sm([[-46, -16], [-14, -20], [12, -27], [36, -19], [46, 2], [34, 20], [2, 23], [-46, 16]]), far ? FAR() : '#15151a') + (far ? '' : line('M22 -20Q32 -10 40 -8M26 -4Q36 0 44 4M20 14Q30 14 38 16', '#07070a', 3) + line('M42 -10l7 -2M47 4l7 1M40 17l6 4', '#59606f', 4) + el(8, -17, 18, 4, '#8b9bbd', 'opacity=".5" filter="url(#blur3)"')));
// the leap: about 900 wide, head near 0,0
function leap(o = {}) {
  let s = ''; const P = {}, take = k => { P[k] = s; s = ''; };
  // tail, far legs
  s += p(sm([[-540, 70], [-650, 26], [-734, -78], [-772, -196], [-764, -226], [-746, -214], [-704, -112], [-630, -34], [-540, -10]]), COAT(0, 0, 1, .4)) + '' + sheen(sm([[-590, 6], [-660, -46], [-722, -130], [-750, -196]], 1), 7, .5);
  take('tail'); s += line(sm([[-520, 110], [-610, 170], [-700, 172], [-770, 214]], 1), '#111116', 52) + paw(-790, 226, 152, 1.05, 1);
  take('hindFar'); s += line(sm([[-110, 180], [-10, 214], [70, 190], [150, 178]], 1), '#111116', 52) + paw(176, 172, -8, 1.05, 1);
  take('foreFar');
  const B = sm([[-30, 40], [-60, -52], [-150, -84], [-280, -72], [-420, -56], [-530, -30], [-592, 34], [-588, 116], [-520, 156], [-420, 132], [-320, 146], [-210, 206], [-110, 222], [-34, 170], [-6, 100]]), cp = clip(B);
  s += p(B, lin([[0, '#59647e'], [.2, '#2f323f'], [.55, K], [1, '#0e0e13']], .1, 0, .2, 1)) + `<g clip-path="${cp}">` + el(-330, -62, 230, 26, '#93a3c6', 'opacity=".55" filter="url(#blur8)"') + el(-500, 20, 56, 60, '#6f7d9c', 'opacity=".4" filter="url(#blur12)"') + el(-150, 60, 60, 84, '#6f7d9c', 'opacity=".38" filter="url(#blur12)" transform="rotate(18 -150 60)"') + el(-330, 160, 260, 40, '#050508', 'opacity=".6" filter="url(#blur12)"') + '</g>';
  take('body');
  s += p(sm([[-430, 40], [-500, -14], [-584, 20], [-622, 96], [-690, 150], [-772, 152], [-826, 176], [-820, 210], [-750, 206], [-660, 204], [-560, 190], [-470, 150]]), COAT(.4, 0, .5, 1)) + sheen('M-500 14Q-566 40 -596 110', 20, .42) + sheen('M-680 164Q-760 164 -806 184', 7, .5) + paw(-838, 200, 160, 1.18);
  take('hindNear');
  s += p(sm([[-26, 130], [-10, 152], [-22, 196], [-44, 206], [-44, 170]]), '#e9e6df', 'opacity=".85" filter="url(#blur1)"');
  s += p(sm([[-196, 60], [-130, 40], [-70, 96], [-14, 168], [60, 222], [150, 232], [196, 238], [196, 274], [120, 282], [20, 276], [-70, 240], [-160, 190]]), COAT(.3, 0, .5, 1)) + sheen('M-150 76Q-96 110 -50 176', 22, .42) + sheen('M40 230Q110 246 176 248', 7, .55) + paw(216, 254, 6, 1.22);
  take('foreNear'); for (const k in P) P[k] = g('translate(-20 0) scale(.84 1)', P[k]);
  // neck, collar, head
  const NK = sm([[-196, -78], [-130, -136], [-40, -160], [60, -80], [56, 40], [0, 128], [-90, 96]]);
  s += p(NK, COAT(.3, 0, .6, 1)) + sheen('M-170 -74Q-130 -116 -96 -124', 16, .5);
  s += `<g clip-path="${clip(NK)}">${strap('M-160 -160Q-104 -14 30 146')}</g>` + buck('-84 -22) rotate(-30)', '4 116', -24, o.flip);
  take('neck'); const H = q => g('translate(56 -104) rotate(-7) scale(1.3)', head({ ears: 'fly', mouth: o.mouth || 'open', look: o.look || [6, 2], held: o.held, ...q }));
  P.earFar = H({ only: 'earFar' }); P.head = H({ noEars: 1 }); P.earNear = H({ only: 'earNear' });
  return o.part ? P[o.part] : Object.values(P).join('');
}
// sitting, watching: feet at 0,0, about 330 tall
function sit(o = {}) {
  let s = el(-10, 2, 130, 14, '#3a1a08', 'opacity=".35" filter="url(#soft)"');
  const P = { shadow: s }; s = ''; s += line(sm([[-92, -22], [-150, -14], [-190, -40], [-204, -86]], 1), '#17171d', 26) + sheen(sm([[-110, -28], [-156, -24], [-190, -52]], 1), 5, .45);
  P.tail = s; s = ''; s += p(sm([[36, -196], [66, -120], [70, -30], [66, 0], [30, 0], [22, -90]]), FAR());
  s += p(sm([[-14, -236], [-72, -190], [-108, -110], [-120, -36], [-96, -2], [-20, -2], [20, -20], [52, -110], [56, -200], [30, -240]]), lin([[0, '#4a5368'], [.3, '#2a2c37'], [.65, K], [1, '#101015']], 0, 0, .8, .8)) + sheen('M-58 -186Q-96 -120 -100 -60', 17, .42);
  s += p(sm([[-20, -92], [-76, -94], [-108, -50], [-100, -8], [-40, -2], [0, -14], [6, -56]]), COAT()) + sheen('M-76 -78Q-96 -52 -88 -26', 11, .4) + p(sm([[-46, -18], [0, -22], [22, -8], [16, 2], [-50, 2]]), COAT());
  s += p(sm([[34, -186], [50, -170], [46, -128], [32, -124]]), '#e9e6df', 'opacity=".8" filter="url(#blur1)"');
  s += p(sm([[-4, -190], [40, -150], [42, -60], [46, -18], [64, -8], [62, 3], [16, 3], [10, -40], [0, -110]]), COAT()) + sheen('M16 -150Q26 -90 26 -30', 7, .5) + line('M50 -9q5 5 4 11M40 -11q5 6 4 13', '#07070a', 2);
  s += g('translate(8 -252) scale(.5)', `<g clip-path="${clip('M-90 20H88V200H-90Z')}">${strap('M-70 26Q-6 108 96 62')}</g>` + buck('-10 78) rotate(24)', '50 92', 4));
  P.body = s; P.head = g(`translate(6 -286) rotate(${o.tilt ?? -13}) scale(.74)`, head({ ears: 'flop', mouth: 'shut', look: o.look || [6, -5] }));
  return o.part ? P[o.part] : Object.values(P).join('');
}
module.exports = { leap, sit, head, sm, paw };
