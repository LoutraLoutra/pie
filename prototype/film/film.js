/* PIE's opening film (about a minute), drawn live. Built by design/intro-film (see its README), so change it there.
   Loaded only when the film is about to play, by js/28-film.js. Everything lives inside this one function: nothing leaks into the game. */
window.PIEFILM = (() => {
/* where each painted layer sits: x, y, width, height */
const LAYERS={"globe":[-500,-500,1000,1000],"weather":[-700,-560,1400,1120],"cover":[-500,-500,1000,1000],"bank0":[-800,-450,1600,900],"bank1":[-800,-450,1600,900],"milky":[-1200,-260,2400,520],"moon":[-101,-101,202,202],"isle":[100,224,1020,280],"hut0":[-15,-26,30,30],"hut1":[-15,-26,30,30],"hut2":[-15,-26,30,30],"hut3":[-15,-26,30,30],"hut4":[-15,-26,30,30],"hut5":[-15,-26,30,30],"lm_red":[446,290,116,136],"lm_bank":[616,300,116,136],"lm_hall":[746,270,116,136],"lm_church":[406,264,116,136],"lm_mill":[848,220,116,136],"lm_mill2":[264,312,116,136],"shop0":[-20,-34,40,38],"shop1":[-20,-34,40,38],"shop2":[-20,-34,40,38],"jetty":[-6,-8,60,24],"boat":[-22,-34,44,50],"tree":[-12,-26,24,30],"tree2":[-12,-26,24,30],"head":[440,660,760,330],"st_spring":[-720,-200,3060,1200],"st_summer":[-720,-200,3060,1200],"st_autumn":[-720,-200,3060,1200],"set":[-720,280,3080,350],"roof":[184,40,732,194],"inside":[234,220,644,412],"side":[858,224,18,404],"front":[240,226,620,420],"back":[240,226,620,420],"hinges":[226,246,48,336],"latch":[824,420,52,30],"post":[908,594,46,76],"lamp":[248,418,40,254],"car0":[-106,-100,212,120],"car1":[-106,-100,212,120],"car2":[-106,-100,212,120],"crowdA":[0,0,528,350],"crowdB":[0,0,1056,840],"aunt_b":[-21,-38,42,43],"aunt_h":[-15,-59,30,29],"aunt_x":[-15,-59,30,29],"aunt_o":[-15,-59,30,29],"aunt_l":[-15,-59,30,29],"uncle_b":[-21,-38,42,43],"uncle_h":[-15,-59,30,29],"uncle_x":[-15,-59,30,29],"uncle_o":[-15,-59,30,29],"gran_b":[-21,-38,42,43],"gran_h":[-15,-59,30,29],"gran_x":[-15,-59,30,29],"gran_l1":[-15,-59,30,29],"gran_t1":[-15,-59,30,29],"gran_o1":[-15,-59,30,29],"gran_x1":[-15,-59,30,29],"gran_s1":[-15,-59,30,29],"dad_b":[-21,-38,42,43],"dad_h":[-15,-59,30,29],"dad_x":[-15,-59,30,29],"dad_l1":[-15,-59,30,29],"dad_t1":[-15,-59,30,29],"dad_o1":[-15,-59,30,29],"dad_x1":[-15,-59,30,29],"dad_s1":[-15,-59,30,29],"tot_b":[-21,-38,42,43],"tot_h":[-15,-59,30,29],"tot_x":[-15,-59,30,29],"tot_o":[-15,-59,30,29],"child_b":[-21,-38,42,43],"child_h":[-15,-59,30,29],"child_x":[-15,-59,30,29],"child_w":[-15,-59,30,29],"child_z":[-15,-59,30,29],"teen_b":[-21,-38,42,43],"teen_h":[-15,-59,30,29],"teen_x":[-15,-59,30,29],"kit":[-900,-260,2700,1400],"f0":[-36,470,236,162],"f1":[-36,470,236,162],"f2":[-36,470,236,162],"f3":[-36,470,236,162],"f4":[-36,470,236,162],"f5":[-36,470,236,162],"grate":[-46,480,242,166],"jar":[276,604,112,208],"table":[440,640,580,226],"stuff":[630,610,310,62],"knit":[516,612,110,54],"needle":[-8,-8,110,16],"coin":[-13,-13,26,26],"note":[-8,-54,52,66],"bs_shadow":[-160,-20,300,44],"bs_tail":[-225,-106,145,110],"bs_body":[-130,-262,220,270],"bs_head":[-110,-390,270,200],"bl_tail":[-690,-240,240,330],"bl_hindFar":[-720,70,320,220],"bl_foreFar":[-150,130,330,110],"bl_body":[-530,-100,530,336],"bl_hindNear":[-780,-30,400,280],"bl_foreNear":[-200,20,420,290],"bl_neck":[-210,-180,290,360],"bl_earFar":[80,-390,170,170],"bl_earNear":[-210,-350,270,210],"bl_open":[-90,-260,420,400],"bl_hold":[-90,-260,470,400],"bl_openR":[-90,-260,420,400],"view":[80,48,1040,486],"viewSoft":[80,48,1040,486],"wcloud":[-66,-38,132,56],"wcloudS":[-66,-38,132,56],"wboat":[-26,-34,52,54],"wboatS":[-26,-34,52,54],"frame":[60,14,1480,740],"wood":[0,0,1600,1000],"edge":[27,758,1546,60],"hold":[-1490,-290,1600,370],"empty":[-1490,-290,1600,380],"slice":[-92.5,-60,150,140],"mug0":[-24,-56,54,64],"mug1":[-24,-56,54,64],"mug2":[-24,-56,54,64],"mug3":[-24,-56,54,64],"radio":[-66,-84,132,92],"letters":[-92,-58,190,74],"candles":[-78,-128,156,144],"flame":[-26,-44,52,52]};
/* where every house in Hearthmere stands, shared by the opening and the kitchen window */
const TOWN={"rows":[[424.4,362,0.8,4],[450.1,362,0.79,3],[546.3,362,0.71,1],[572.7,362,0.74,2],[600.8,362,0.82,5],[647.6,362,0.73,1],[672.8,362,0.82,5],[445.2,393,0.82,5],[546.9,393,0.84,3],[571.2,393,0.79,2],[599,393,0.73,0],[423.1,424,0.78,4],[447,424,0.74,1],[572.3,424,0.83,3],[600.1,424,0.7,3],[621.7,424,0.81,4],[420.6,455,0.72,2],[471.8,455,0.84,2],[500.5,455,0.7,2],[548.2,455,0.76,2],[570.3,455,0.78,0],[597.6,455,0.81,1],[649.4,455,0.72,5],[671.7,455,0.74,5]],"hamlets":[[206,440,0.95,0],[232,424,0.85,2],[272,420,0.9,1],[250,456,0.85,3],[312,408,0.8,0],[246,372,0.85,1],[276,366,0.8,5],[320,344,0.9,3],[346,338,0.85,1],[382,316,0.85,0],[402,330,0.8,4],[452,306,0.9,3],[478,304,0.8,2],[520,298,0.85,0],[556,290,0.85,5],[600,290,0.9,2],[628,282,0.8,1],[660,300,0.85,3],[690,284,0.85,0],[686,316,0.8,4],[726,312,0.85,1],[760,290,0.85,2],[784,312,0.9,5],[856,344,0.85,0],[880,354,0.8,3],[908,366,0.85,1],[864,384,0.85,2],[892,394,0.8,5],[924,398,0.85,0],[780,398,0.8,3],[738,416,0.85,0],[772,424,0.85,4],[806,446,0.85,1],[836,454,0.8,2],[856,446,0.85,3],[930,446,0.9,0],[956,454,0.85,3],[914,460,0.8,5],[336,462,0.85,2],[364,446,0.8,5],[300,458,0.8,0]],"marks":{"red":[470,370],"bank":[640,380],"hall":[770,350],"church":[430,344],"mill":[872,300],"mill2":[288,392]}};
/* the crowd: height and width of each passer-by */
const CAST=[[0.95,1.017],[0.946,1.073],[1.055,0.962],[0.924,1.103],[1.076,0.959],[1.095,1.078],[1.056,0.984],[1.001,1.065],[0.996,1.117],[1.043,0.957],[1.012,0.986],[0.961,1.023],[1.023,1.048],[0.764,1.08],[0.959,0.964],[1.088,0.985],[0.979,1.003],[1.068,1.028],[0.945,0.988],[1.059,0.974],[1.098,1.011],[0.939,1.011],[0.999,0.959],[0.928,0.997],[1.046,0.929],[0.699,0.965],[0.983,0.954],[0.998,1.103],[1.012,1.114],[1.031,1.052],[0.698,1.089],[0.933,1.006],[1.018,1.043],[1.018,0.934],[0.979,1.029],[1.007,0.959],[0.957,1.117],[0.721,0.976],[0.976,1.07],[1.087,0.993],[1.095,0.943],[0.938,1.03],[1.077,1.008],[1.014,0.944],[0.935,0.957],[0.961,1.067],[1.032,1.118],[0.697,0.928],[1.098,1.018],[0.992,1.012],[1.063,1.007],[1.004,1.001],[0.967,0.977],[1.032,1.049],[1.016,0.972],[0.734,1.013],[0.978,1.087],[1.06,0.98],[1.099,1.104],[0.95,1.006],[0.716,0.929],[0.925,0.968],[1.015,1.091],[0.938,1.036],[0.993,1.049],[0.927,1.015],[0.989,1.033],[1.02,1.07],[0.922,1.071],[0.995,1.042],[1.088,1.073],[1.014,1.087],[0.957,1.05],[0.986,1.073],[0.946,0.921],[1.037,0.998],[1.047,1.032],[1.022,0.949],[1.035,0.961],[1.062,0.956],[1.063,1.011],[1.042,1.032],[1.065,1.095],[1.076,1.109],[0.738,1.013],[1.065,1.119],[0.951,1.016],[1.009,0.988],[0.95,1.108],[0.972,0.962],[0.981,1.015],[0.977,1.117],[1.018,0.99],[0.946,1.107],[1.081,0.92],[1.092,0.954],[0.719,1.108],[1.1,1.054],[0.926,1.079],[1.001,1.051],[0.927,0.969],[0.981,1.062],[0.736,0.924],[0.955,1.014],[1.003,0.976],[0.939,0.96],[0.95,0.984],[0.976,0.986],[1.091,1.112],[0.774,0.945],[0.701,1.042],[0.939,0.989],[0.959,1.09],[1.056,0.969],[0.953,0.953],[1.02,1.018],[0.992,0.965],[0.958,0.951],[0.998,0.951],[0.999,0.966],[1.094,0.92],[0.969,1.05],[1.042,1.061],[1.002,0.966],[1.077,0.942],[0.987,1.016],[0.975,1.102],[1.024,0.989],[0.713,1.006],[0.973,1.07],[0.973,1.04],[0.985,0.974],[0.95,0.989],[1.048,1.043],[1.056,1.058],[0.985,0.95],[0.967,1.092],[1.022,1.005],[0.926,0.962],[1.002,1.032],[1.014,1.021],[1.063,1.006],[1.04,0.981],[0.99,0.989],[1.002,1.065],[1.042,1.075],[1.053,1.1],[0.771,1.029],[1.079,0.969],[1.014,0.949],[0.981,1.086],[1.034,1.114],[0.707,1.097],[1.014,0.946],[0.996,1.071],[1.002,1.009],[1.059,1.103],[0.954,0.999],[1.085,1.022],[1.032,1.112],[0.736,1.016],[0.972,1.044],[1.075,0.978],[1.096,0.999],[0.934,1.057],[0.97,0.987],[1.063,0.966],[0.956,1.097],[1.087,0.926],[1.009,1.071],[0.926,0.959],[1.094,0.925],[1.022,1.111],[1.043,1.115],[0.994,1.009],[1.009,1.056],[1.053,0.952],[0.771,1.035],[0.936,1.103],[0.94,1.083],[0.958,1.096],[0.939,0.964],[0.742,0.968],[0.954,0.961],[1.093,0.945],[1.096,1.015],[0.933,1.082],[1.052,0.933],[0.974,1.095],[1.037,0.926],[1.087,0.985],[0.928,0.975],[1.082,1],[0.958,1.077],[0.986,1.071],[0.725,1.015],[0.968,0.943],[0.926,0.956],[0.943,1.086],[0.96,1.079],[1.081,0.996],[0.954,1.087],[0.929,0.976],[0.93,0.927],[1.01,1.09],[1.068,0.999],[1.063,0.959],[1.021,1.042],[0.968,1.072],[0.977,1.11],[1.074,1.066],[0.933,1.022],[1.007,0.948],[1.075,1.056],[0.992,0.999],[0.755,1.104],[1.078,0.981],[0.925,1.106],[0.979,0.948],[0.953,0.939],[0.759,1.003],[1.092,1.066],[1.06,1.061],[1.026,0.997],[0.971,0.93],[0.765,1.046],[1.009,1.066],[1.088,1.067],[0.996,0.929],[1.09,1.017],[0.971,1.012],[0.964,1.001],[0.731,0.925],[1.059,1.065],[1.056,0.935],[1.008,1.069],[0.957,0.936],[0.711,1.027],[1.059,1.046],[1.06,1.116],[0.957,1.069],[1.023,0.996],[1.019,0.996],[0.948,1.034],[0.954,0.934],[1.059,1.051],[0.961,1.014],[1.062,1.119],[0.962,1.047],[0.685,1.014],[1.044,1.101],[0.938,0.949],[1.061,1.043],[1.007,0.929],[1.007,0.932],[1.036,1.05],[0.961,1.066],[1.048,1.081],[1.021,1.054],[1.099,1.085],[1.045,0.994],[0.95,0.977],[1.086,1],[0.718,0.98],[1.043,0.95],[0.957,1.008],[0.946,1.018],[0.939,1.084],[1.06,0.936],[1.071,1.026],[0.939,1.005],[0.77,1.114],[1.005,1.05],[0.993,1.081],[1.01,0.948],[0.995,0.97],[0.973,1.034],[1.016,0.973],[1.023,1.001],[0.747,1.084],[0.962,1.012],[1.029,0.93],[1.014,0.947],[1.096,1.078],[0.71,0.928],[1.071,1.085],[0.971,1.068],[0.94,0.98],[1.035,1.106],[0.99,0.925],[1.01,0.955],[1.073,1.083],[1.019,0.994],[0.957,1.067],[0.952,0.988],[1.069,1.026],[0.956,1.109],[0.943,1],[1.061,1.028],[0.995,1.069],[0.953,1.002],[0.954,0.994],[0.976,1.034],[1.072,1.099],[1.005,0.95],[1.06,1.005],[1.001,1.022],[1.029,1.042],[1.092,1.032],[1.01,0.987],[0.921,1.104],[1.062,1.073],[1.012,0.972],[1.006,0.971],[1.035,0.959],[1.084,0.948],[0.972,0.966],[0.958,1.032],[1.027,0.949],[0.942,0.943],[1.034,1.055],[1.001,0.936],[1.088,1.117],[1.065,1.08],[0.956,1.118],[0.926,1.116],[0.979,1.115],[0.971,1],[0.985,1.035],[1.034,1.038],[0.972,0.942],[0.967,1.061],[1.052,1.069],[0.962,1.073],[1.097,0.973],[1.07,0.995],[1.098,0.932],[1.097,0.974],[1.096,0.951],[1.01,1.107],[0.925,1.071],[1.039,1.061],[0.688,1.005],[1.056,1.098],[1.062,1.034],[0.96,1.071],[0.778,1.115],[0.777,0.991]];
/* PIE intro film. draw(ctx, W, H, T) paints the whole film at second T, so any moment can be shown, scrubbed or tested.
   It opens in space (section 0). Then come four scenes: A island, B street, C kitchen, and D the windowsill, which sits inside C.
   Two clocks: T is what the viewer's watch says; t is "story time", which every scene below is written in. CLOCK pairs them,
   so a stretch can be slowed without touching anything in it. sound.py reads the same table.
   The way back out, from the window to the dot, is kept for the end of the game (Loutra, 22 Dec). A first try is in this file's history. */
const CLOCK = [[27.4, 1], [35.2, 7.2], [41, 12.3], [53, 24.3], [59.6, 30.2], [61.6, 31.2], [68.2, 36]];
const FILM = CLOCK[CLOCK.length - 1][0], SEAM = CLOCK[0][0];   // SEAM: inside the clouds, where space hands over to the island
const pair = (v, a, b) => { let i = 0; while (i < CLOCK.length - 2 && v > CLOCK[i + 1][a]) i++; const p = CLOCK[i], q = CLOCK[i + 1]; return p[b] + (q[b] - p[b]) * (v - p[a]) / (q[a] - p[a]); };
const story = T => pair(T, 0, 1), filmAt = t => pair(t, 1, 0);
const MOMENTS = () => [[0, 'A pale blue dot'], [9, 'Past the moon'], [16.6, 'Sunrise'], [24.2, 'Into the clouds'], [28.6, 'Hearthmere'], [filmAt(6.6), 'Number 42'], [filmAt(9), 'The dollhouse opens'], [filmAt(12), 'The busy kitchen'], [filmAt(18.4), 'The pie'], [filmAt(21.2), 'A hand, then Billy'], [filmAt(24.2), 'The steam becomes PIE'], [filmAt(31.2), 'We look up'], [filmAt(33.4), 'The start screen']];

/* ---------- small helpers ---------- */
const lerp = (a, b, u) => a + (b - a) * u, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ramp = (t, a, b) => clamp((t - a) / (b - a)), smooth = u => u * u * (3 - 2 * u), S = (t, a, b) => smooth(ramp(t, a, b));
const pulse = (t, a, b, c, d) => S(t, a, b) * (1 - S(t, c, d));
const pop = u => u <= 0 ? 0 : u >= 1 ? 1 : 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2; // lands with a small bounce
const rnd = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5; return x - Math.floor(x); };
const IMG = {};
async function loadArt() {
  const get = (k, src) => new Promise(done => { const im = new Image(); im.onload = async () => { try { IMG[k] = await createImageBitmap(im); } catch (e) { IMG[k] = im; } done(); };   // unpacked now, so nothing stutters on first use
    im.onerror = () => done(console.error('missing picture', k)); im.src = src; });
  await Promise.all([...Object.keys(LAYERS).map(k => get(k, 'data:image/webp;base64,' + window.PIEFILMART[k]))]);
  try { await Promise.all([document.fonts.load('700 100px Fredoka', 'PIE'), document.fonts.load('600 40px Fredoka', 'Begin')]); } catch (e) { /* the fallback font will do */ }
  makeBall(0); makeBall(1);   // before the film starts, so it doesn't pause on the first turn
}
/* paint one layer in its own place. With a joint (px, py) it can turn, stretch or shift about that point */
const sp = (g, k) => { const im = IMG[k], b = LAYERS[k]; if (im) g.drawImage(im, b[0], b[1], b[2], b[3]); };
const joint = (g, k, px, py, rot, sx = 1, sy = 1) => { g.save(); g.translate(px, py); g.rotate(rot); g.scale(sx, sy); g.translate(-px, -py); sp(g, k); g.restore(); };

/* ---------- camera ----------
   key: [time, x, y, width seen on a wide screen, share of that width seen on an upright phone] */
const K = 84 / 620, bToA = (x, y) => [778 + (x - 240) * K, 786 + (y - 625) * K];   // the street sits inside the island
const KR = 320 / 2450, cToB = (x, y) => [536 + (x + 800) * KR, 492 + (y - 60) * KR];       // the kitchen is the dollhouse's bottom right room
const PR = 122, KP = PR / 290, near = (x, y) => [800 + (x - 800) * KP, 740 + (y - 655) * KP];   // the pie never changes size: close-ups are laid out large, then shrunk to fit it
const KD = .38, dToC = (x, y) => [956 + x * KD, 245.8 + y * KD];                       // the windowsill sits inside the kitchen
const aKey = (t, x, y, w, p) => [t, ...bToA(x, y), w * K, p], dKey = (t, x, y, w, p) => [t, ...dToC(x, y), w * KD, p], pKey = (t, x, y, w, p) => dKey(t, ...near(x, y), w * KP, p), rKey = (t, x, y, w, p) => [t, ...cToB(x, y), w * KR, p];
const CAM = {
  A: port => [[1, 800, 120, 2400, .8], [2.7, 800, 430, 1750, .85], aKey(7.3, port ? 590 : 780, 400, 1600, .62)],
  B: port => [[7.3, port ? 590 : 780, 400, 1600, .62], [9.1, port ? 570 : 700, 400, 1480, .62], [10.9, port ? 600 : 650, 435, 1060, port ? .62 : .66], rKey(12.3, -170, 555, 1230, .56)],
  C: () => [[12.3, -170, 555, 1230, .56], [14.7, 430, 570, 1120, .56], [17.1, 1040, 550, 1100, .56], dKey(18.9, 800, 490, 1350, .56),
    pKey(21, 800, 490, 1560, .6), pKey(22.15, 780, 480, 1500, .8), dKey(23.2, 790, 478, 1240, .76), dKey(24.1, 800, 455, 1480, .62),
    pKey(25.9, 800, 480, 1700, .5), pKey(28, 800, 425, 1800, .47),
    pKey(31, 800, 420, 1740, .48), dKey(33.6, 800, 450, 1600, .9), dKey(36, 800, 450, 1600, .9)]
};
function camAt(keys, t) {
  let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
  const a = keys[i], b = keys[i + 1], l = ramp(t, a[0], b[0]), e = .2 * l + .8 * smooth(l), w = a[3] * (b[3] / a[3]) ** e;
  const u = Math.abs(Math.log(b[3] / a[3])) > .3 ? (a[3] - w) / (a[3] - b[3]) : e;   // keeps the target in frame through a long zoom
  return { x: lerp(a[1], b[1], u), y: lerp(a[2], b[2], u), w, p: lerp(a[4], b[4], e) };
}
function look(g, W, H, c) { const port = clamp((1.5 - W / H) / .9), vis = c.w * lerp(1, c.p, port), z = Math.max(W / vis, H / (vis * 9 / 16) * lerp(1, 0, port ? 1 : 0)); g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-c.x, -c.y); }

/* ---------- drawing pieces ---------- */
const box = (g, x, y, w, h, f) => { g.fillStyle = f; g.fillRect(x, y, w, h); };
const poly = (g, f, ...p) => { g.fillStyle = f; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
const dot = (g, x, y, r, f, ry = r) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, r, ry, 0, 0, 7); g.fill(); };
const fade = (g, a, fn) => { if (a <= .003) return; g.save(); g.globalAlpha *= a; fn(); g.restore(); };
const at = (g, x, y, sx, sy, rot, fn) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(sx, sy); fn(); g.restore(); };
const grad = (g, y0, y1, ...cs) => { const l = g.createLinearGradient(0, y0, 0, y1); cs.forEach((c, i) => l.addColorStop(i / (cs.length - 1), c)); return l; };
// a person: feet at x,y; s = size; step = walking; sway = dancing
function person(g, k, x, y, s, o = {}) {
  if (typeof k === 'number') return passer(g, k, x, y, s, o);
  const st = o.step || 0, hop = Math.abs(Math.sin(st));
  at(g, x, y - hop * 2.6 * s, s * (o.flip ? -1 : 1), s * (1 + (o.breath || 0)) * (1 + (hop - .5) * (o.step ? .05 : 0)), (o.rot || 0) + Math.sin(st) * .07, () => {
    sp(g, k + '_b'); const blink = o.blink !== undefined && (o.blink % 3.1) < .13; joint(g, k + '_' + (blink ? (/1$/.test(o.face) ? 's1' : 'z') : o.face || 'h'), 0, -33, o.head || 0); });
}
/* Everything standing on the ground goes through here: whoever stands further back (smaller foot line y) is painted first. */
const DEPTH = { log: null };
/* whoever steps behind a house slips out of sight as a whole, so a head is never left showing on its own */
const hidden = (o, list, i) => { let m = 0; for (let n = i + 1; n < list.length; n++) { const q = list[n]; if (q.k !== 'house' || q.y - q.h > o.y) continue; const w = Math.min(o.x + o.w / 2, q.x + q.w / 2) - Math.max(o.x - o.w / 2, q.x - q.w / 2); if (w > 0) m = Math.max(m, w / o.w * clamp((o.y - (q.y - q.h * .85)) / (o.h * .55))); } return m; };
function standing(list, g) { list.sort((a, b) => a.y - b.y).forEach((o, i) => { const a = o.k === 'person' && o.h < 20 ? clamp((.42 - hidden(o, list, i)) / .3) : 1; if (a <= 0) return; if (DEPTH.log) { o.m = g.getTransform(); o.list = list; DEPTH.log.push(o); } if (a < 1) fade(g, a, o.fn); else o.fn(); }); }
/* somebody in the crowd. Everyone has a number and a look of their own, and no number is used twice in one picture */
function passer(g, n, x, y, s, o) {
  const st = o.step || 0, hop = Math.abs(Math.sin(st)), [q, w] = CAST[n], im = n < 60 ? IMG.crowdA : IMG.crowdB, i = n < 60 ? n : n - 60, cols = n < 60 ? 12 : 24, z = im.width / (cols * 44); if (DEPTH.cast) DEPTH.cast.push(n);
  at(g, x, y - hop * 2.6 * s, s * q * w * (o.flip ? -1 : 1), s * q * (1 + (o.breath || 0)) * (1 + (hop - .5) * (o.step ? .05 : 0)), (o.rot || 0) + Math.sin(st) * .07, () => g.drawImage(im, (i % cols) * 44 * z, Math.floor(i / cols) * 70 * z, 44 * z, 70 * z, -22, -64, 44, 70));
}
function car(g, k, x, y, s, flip, roll = 0) { at(g, x, y, s * (flip ? -1 : 1), s, 0, () => { g.save(); g.translate(0, Math.sin(roll * 2.3) * .8); sp(g, k); g.restore(); g.fillStyle = '#8a5433'; [-54, 54].forEach(wx => { for (let i = 0; i < 4; i++) { const a = roll + i * 1.571; dot(g, wx + Math.cos(a) * 8, -12 + Math.sin(a) * 8, 1.8, '#8a5433'); } }); }); }
/* Billy sitting: tail wags, chest breathes, head follows the pie. Feet at x, y */
function billySit(g, x, y, s, o = {}) { at(g, x, y, s * (o.flip ? -1 : 1), s, 0, () => { sp(g, 'bs_shadow'); joint(g, 'bs_tail', -92, -22, o.wag || 0); joint(g, 'bs_body', -20, 0, 0, 1 + (o.sq || 0) * .5, 1 - (o.sq || 0) + (o.breath || 0)); g.save(); g.translate(0, (o.sq || 0) * 240 - (o.breath || 0) * 250); joint(g, 'bs_head', -4, -250, o.head ?? -.22); g.restore(); }); }
/* Billy at full stretch. reach: 1 = legs flung out, 0 = legs gathered under him */
function billyLeap(g, x, y, s, rot, o = {}) {
  const u = 1 - (o.reach ?? 1), f = o.flap || 0;
  at(g, x, y, s * (o.flip ? -1 : 1), s, rot, () => {
    joint(g, 'bl_tail', -480, 30, (o.wag || 0) - u * .3); joint(g, 'bl_hindFar', -455, 100, -u * 1.15); joint(g, 'bl_foreFar', -112, 180, u * 1.0); sp(g, 'bl_body');
    joint(g, 'bl_hindNear', -450, 70, -u * 1.0); joint(g, 'bl_foreNear', -130, 110, u * .85); sp(g, 'bl_neck');
    g.save(); g.translate(0, -60); g.rotate(o.head || 0); g.translate(0, 60); joint(g, 'bl_earFar', 124, -200, f * .8); sp(g, o.had ? 'bl_hold' : 'bl_open'); joint(g, 'bl_earNear', -20, -190, f); g.restore(); });
}
/* steam as one soft haze: x,y = middle of where it leaves, w wide, h tall */
const MIST = document.createElement('canvas'); MIST.width = MIST.height = 220;
function haze(g, x, y, w, h, t, a, n = 56) {
  if (a <= .004) return; const m = MIST.getContext('2d'), W = w * 2.2, T = h + w * .8, kx = 220 / W, ky = 220 / T; m.clearRect(0, 0, 220, 220);   // mixed small, then stretched: it is soft anyway, and phones draw it faster
  for (let i = 0; i < n; i++) { const u = (t * .13 + i * .754878) % 1, r = w * (.24 + .12 * u), px = W / 2 + ((i * .56984 + .1) % 1 - .5) * w * lerp(.6, 1.12, u) + Math.sin(t * .7 + i * 1.9 + u * 4) * w * lerp(.02, .08, u); m.globalAlpha = Math.min(1, a * .115 * Math.sin(Math.PI * u) ** .7); m.drawImage(PUFF, (px - r) * kx, (T - w * .4 - u * h - r) * ky, r * 2 * kx, r * 2 * ky); }
  g.drawImage(MIST, x - W / 2, y - T + w * .4, W, T);
}
const GAP = -Math.PI * .75, ST = Math.PI * 2 / 7;     // seven slices; the gap points upper left
const JAM = '#8e1f30', JAM2 = '#d8475a';
/* A deep-dish pie seen from any height. x,y = middle of the dish's base; sq = 1 from straight above, near 0 from the side. */
function pie(g, x, y, r, sq, full, bare) {   // bare = no glow or shadow, for the logo
  const c = Math.sqrt(Math.max(0, 1 - sq * sq)), H = .36 * r * c, dome = p => H + .27 * r * c * Math.pow(Math.max(0, 1 - p * p), .8);
  const P = (a, p, z) => [Math.cos(a) * p * r, Math.sin(a) * p * r * sq - z], path = pts => { g.beginPath(); pts.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); };
  g.save(); g.translate(x, y); g.lineJoin = g.lineCap = 'round';
  if (!bare) { const glow = g.createRadialGradient(0, -H, r * .3, 0, -H, r * 2.1); glow.addColorStop(0, 'rgba(255,205,110,.55)'); glow.addColorStop(1, 'rgba(255,205,110,0)'); g.fillStyle = glow; g.fillRect(-r * 2.2, -r * 2.2 - H, r * 4.4, r * 4.4);
  dot(g, r * .06, r * .1 * sq + r * .03, r * (.95 + .22 * sq), 'rgba(50,22,8,.32)', r * (.95 + .22 * sq) * sq + r * .03); }
  // the dish: a glazed blue-green bowl
  const side = g.createLinearGradient(-r, 0, r, 0); side.addColorStop(0, '#3f98a0'); side.addColorStop(.3, '#59b3b8'); side.addColorStop(.7, '#2f7f88'); side.addColorStop(1, '#1f5f69');
  g.fillStyle = side; g.beginPath(); g.moveTo(-1.12 * r, -H); g.lineTo(-.82 * r, 0); g.ellipse(0, 0, .82 * r, .82 * r * sq, 0, Math.PI, 0, true); g.lineTo(1.12 * r, -H); g.closePath(); g.fill();
  dot(g, 0, -H, 1.13 * r, '#2b7680', 1.13 * r * sq); dot(g, 0, -H - r * .015, 1.13 * r, '#7ecace', 1.13 * r * sq); dot(g, 0, -H, 1.04 * r, '#f3e3c2', 1.04 * r * sq);
  if (!full) { // where the slice was: a juicy puddle on the dish
    g.save(); g.beginPath(); g.ellipse(0, -H, 1.04 * r, 1.04 * r * sq, 0, 0, 7); g.clip(); g.fillStyle = '#f0dcb6'; g.beginPath(); g.moveTo(0, 0); g.ellipse(0, -H * .1, r, r * sq, 0, GAP - ST / 2, GAP + ST / 2); g.fill(); [[.05, .34, .02], [-.12, .5, .03], [.2, .6, .018], [-.25, .74, .02], [.08, .8, .028], [.3, .88, .014], [-.05, .64, .012], [-.3, .56, .012]].forEach(([a, p, q], i) => { const [u, v] = P(GAP + a, p, H * .1); dot(g, u, v, q * r, i % 2 ? JAM2 : '#b02c3e', q * r * lerp(.5, 1, sq)); }); g.restore();
  }
  // the pinched crust, back half first so the filling sits inside it
  const crimp = back => { for (let i = 0; i < 38; i++) { const a = i / 38 * 6.2832 - Math.PI, s = Math.sin(a) < 0; if (s !== back) continue; const d = Math.atan2(Math.sin(a - GAP), Math.cos(a - GAP)); if (!full && Math.abs(d) < ST / 2) continue; const [px, py] = P(a, 1.02, H + r * .035 * c), ry = r * .088 * lerp(.8, 1, sq); dot(g, px, py + r * .022, r * .09, '#a65a1c', ry); dot(g, px, py, r * .086, i % 3 ? '#e3a044' : '#d98f35', ry); dot(g, px - r * .02, py - r * .026, r * .046, '#fbd68a', ry * .45); } };
  crimp(true);
  const slicePiece = i => {
    const a0 = GAP - ST / 2 + i * ST, N = 16;
    for (let k = 0; k <= N; k++) { const p = 1 - k / N * .97, m = k / N, col = m < .5 ? [lerp(190, 230, m * 2), lerp(104, 156, m * 2), lerp(34, 62, m * 2)] : [lerp(230, 247, m * 2 - 1), lerp(156, 196, m * 2 - 1), lerp(62, 100, m * 2 - 1)]; g.fillStyle = `rgb(${col.map(Math.round)})`; g.beginPath(); g.moveTo(...P(a0, 0, dome(p))); g.ellipse(0, -dome(p), p * r, p * r * sq, 0, a0 - .004, a0 + ST + .004); g.fill(); }
    // a leaf-shaped vent with fruit showing through, then toasted specks and sugar
    const am = a0 + ST / 2, q = p => P(am, p, dome(p)); g.strokeStyle = '#a65a1c'; g.lineWidth = r * .085; path([q(.52), q(.72)]); g.stroke(); g.strokeStyle = JAM; g.lineWidth = r * .058; g.stroke(); g.strokeStyle = JAM2; g.lineWidth = r * .02; path([q(.54), q(.64)]); g.stroke();
    for (let j = 0; j < 12; j++) { const p = .25 + rnd(i * 17 + j) * .65, a = a0 + ST * (.12 + .76 * rnd(i * 31 + j * 3)); dot(g, ...P(a, p, dome(p)), r * (.007 + .008 * rnd(j)), j % 2 ? 'rgba(140,70,20,.45)' : 'rgba(255,246,220,.9)'); }
  };
  if (full) slicePiece(0); slicePiece(1);
  const wall = a => { const top = [], bot = []; for (let k = 0; k <= 10; k++) { const p = k / 10; top.push(P(a, p, dome(p))); bot.unshift(P(a, p, H * .1)); } path([...top, ...bot]); g.closePath(); g.fillStyle = grad(g, -H * 1.7, 0, '#c23a4a', JAM, '#5e1220'); g.fill(); path(top); g.strokeStyle = '#eab054'; g.lineWidth = r * .045; g.stroke(); };
  if (!full && c > .05) wall(GAP + ST / 2);
  for (const i of [2, 6, 3, 5, 4]) slicePiece(i);
  // the cuts, with filling bubbling up through them
  for (let i = 0; i < 7; i++) { if (!full && i < 2) continue; const a = GAP - ST / 2 + i * ST, L = []; for (let k = 0; k <= 14; k++) { const p = .03 + k / 14 * .95; L.push(P(a, p, dome(p))); } path(L); g.strokeStyle = '#a65a1c'; g.lineWidth = r * .05; g.stroke(); g.strokeStyle = JAM; g.lineWidth = r * .032; g.stroke(); [.35, .6, .86].forEach((p, j) => dot(g, ...P(a, p + rnd(i + j) * .06, dome(p)), r * (.02 + rnd(i * 5 + j) * .014), j % 2 ? JAM : '#b02c3e')); }
  if (!full) [0, 1].forEach(i => { const a = GAP - ST / 2 + i * ST, L = []; for (let k = 0; k <= 10; k++) L.push(P(a, k / 10, dome(k / 10))); path(L); g.strokeStyle = '#c9802c'; g.lineWidth = r * .03; g.stroke(); });
  dot(g, ...P(0, 0, dome(0)), r * .075, JAM, r * .075 * lerp(.55, 1, sq)); dot(g, -r * .02, -dome(0) - r * .02, r * .025, '#ef8a92');
  crimp(false);
  // egg-wash shine from the window
  const hx = -r * .3, hy = -dome(.4) - r * .32 * sq, sh = g.createRadialGradient(hx, hy, 0, hx, hy, r * .5); sh.addColorStop(0, 'rgba(255,248,215,.5)'); sh.addColorStop(1, 'rgba(255,240,190,0)'); g.save(); g.translate(0, hy); g.scale(1, lerp(.5, 1, sq)); g.translate(0, -hy); if (full || sq < .8) { g.fillStyle = sh; g.beginPath(); g.arc(hx, hy, r * .5, 0, 7); g.fill(); } g.restore();
  g.restore(); return y - dome(0);
}
/* one slice, seen from the side: golden lid, deep fruit, tip to the right */
function slice(g, x, y, s, rot) { at(g, x, y, s, s, rot, () => sp(g, 'slice')); }

/* the house front: a panel on a hinge at its left edge, drawn in strips so it swings with depth */
const FR = { x: 240, w: 620, y: 226, h: 420, m: 194 };
function front(g, open) {
  const th = open * 2.15, n = 44; if (open <= 0) return sp(g, 'front'); const im = th < Math.PI / 2 ? IMG.front : IMG.back;
  for (let i = n - 1; i >= 0; i--) {
    const u = i / n, u1 = (i + 1) / n, x0 = FR.x + u * FR.w * Math.cos(th), x1 = FR.x + u1 * FR.w * Math.cos(th), k = 1 + .32 * u * Math.sin(th);
    g.drawImage(im, u * im.width, 0, im.width / n, im.height, Math.min(x0, x1), 420 - FR.m * k, Math.abs(x1 - x0) + .8, FR.h * k);
  }
  const x1 = FR.x + FR.w * Math.cos(th), k = 1 + .32 * Math.sin(th); g.fillStyle = `rgba(42,18,16,${.3 * Math.sin(th) * .8})`; g.beginPath(); g.moveTo(FR.x, 226); g.lineTo(x1, 420 - FR.m * k); g.lineTo(x1, 420 + (FR.h - 14 - FR.m) * k); g.lineTo(FR.x, 632); g.fill();   // the light leaves it as it turns
}
const hut = (g, x, y, s, i) => at(g, x, y, s, s, 0, () => sp(g, 'hut' + i));
/* ---------- A. the island ---------- */
const wave = (g, x, y, s, a) => { g.globalAlpha = a; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 9 * s, y - 4 * s, x + 18 * s, y); g.quadraticCurveTo(x + 27 * s, y + 4 * s, x + 36 * s, y); g.stroke(); g.globalAlpha = 1; };
const glow = (g, x, y, r, c) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c); q.addColorStop(1, c.replace(/[\d.]+\)$/, '0)')); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
const cloud = (g, x, y, s, a = .8) => { g.globalAlpha = a; [[0, 0, 80, 15], [-26, -13, 34, 19], [20, -19, 42, 25]].forEach(([a, b, r, q]) => dot(g, x + a * s, y + b * s, r * s, '#fffaf0', q * s)); g.globalAlpha = 1; };
/* people and cars in the streets of Kilnbury and on the lanes between the villages. back = false leaves out anyone a landmark could hide */
const TRIPS = [[196, 463, 330, 421], [233, 438, 296, 355], [300, 354, 416, 318], [430, 316, 556, 301], [604, 301, 690, 274], [700, 272, 786, 300], [796, 302, 896, 352], [700, 403, 758, 418], [866, 402, 950, 454], [310, 464, 398, 463], [700, 442, 780, 460], [800, 463, 890, 463], [566, 356, 634, 266], [836, 402, 952, 399]];
function townLife(g, t, list, back = true) {
  const add = (k, x, y, w, h, fn) => list.push({ k, x, y, w, h, fn });
  for (let r = 0; r < 4; r++) {
    for (let i = 0; i < 11; i++) { const d = i % 2 ? 1 : -1, v = 20 + rnd(i * 3 + r) * 30, raw = rnd(i + r * 31) * 272 + t * v * d, pace = i % 4 ? [534, 628] : [412, 459], len = pace[1] - pace[0], fold = ((raw % (2 * len)) + 2 * len) % (2 * len), x = r < 2 ? pace[0] + (fold < len ? fold : 2 * len - fold) : 412 + (raw % 272 + 272) % 272, back2 = r < 2 && fold >= len, y = 362 + r * 31 + (d > 0 && r === 0 ? 2.5 : 8.7); add('person', x, y, 7, 11.6, () => person(g, 60 + r * 11 + i, x, y, .2, { step: t * 13 + i, flip: d < 0 !== back2 })); }   // the top two streets stop at the big buildings, so nobody walks half hidden behind a roof
    if (r && (back || r > 1)) [0, 136].forEach((o, i) => { const x = 412 + (t * 44 + r * 97 + o) % 272; add('car', x, 362 + r * 31 + 6, 19, 8.5, () => car(g, 'car' + (r + i) % 3, x, 362 + r * 31 + 6, .092, false, t * 20)); });
  }
  TRIPS.forEach(([x0, y0, x1, y1], n) => { for (let i = 0; i < 3; i++) { const u0 = (t * (.09 + rnd(n + i * 9) * .05) + rnd(n * 5 + i)) % 2, fwd = u0 < 1, u = fwd ? u0 : 2 - u0, x = lerp(x0, x1, u), y = lerp(y0, y1, u) + i - 1; if (!back && (x > 455 && x < 540 && y < 400)) continue; add('person', x, y, 7, 11, () => person(g, 104 + n * 3 + i, x, y, .19, { step: t * 12 + n + i, flip: fwd === x1 < x0 })); } });
  if (back) [[13, 0], [6, 1], [9, 2]].forEach(([n, c]) => { const [x0, y0, x1, y1] = TRIPS[n], u = (t * .16 + c * .3) % 1, x = lerp(x0, x1, u), y = lerp(y0, y1, u) - 1.6; add('car', x, y, 19, 8.5, () => fade(g, Math.min(1, u * 8, (1 - u) * 8), () => car(g, 'car' + c, x, y, .09, x1 < x0, t * 20))); });
}
/* our street, seen from the island and up close: the same people and cars, so one can melt into the other. Foot lines: 652 the far pavement, 716 and 750 the two lanes, 782 the near pavement */
function streetLife(g, t) {
  const L = [], walk = (k, x, y, s, st, flip) => { const a = clamp((x + 1600) / 90) * clamp((2720 - x) / 90) * (y > 770 && !PORT ? 1 - pulse(t, .7, .9, 1.3, 1.5) - pulse(t, 5.7, 5.9, 6.4, 6.65) : 1); if (a > 0) L.push({ k: 'person', x, y, w: 30 * s, h: 58 * s, s, fn: () => fade(g, a, () => person(g, k, x, y, s, { step: st, flip })) }); };
  // everyone has cleared the front garden by 9.1, before the house swings open, and the near pavement before the picture closes in
  for (let i = 0; i < 26; i++) { const d = i % 2 ? 1 : -1, j = i >> 1, v = 190 + rnd(i + 2) * 170; walk(i, (d > 0 ? 950 + j * 205 : -440 - j * 205) + d * (t - 9.1) * v, 651 + rnd(i) * 7, 1.75, t * 12 + i * 2, d < 0); }
  for (let i = 0; i < 18; i++) { const d = i % 2 ? 1 : -1, j = i >> 1, v = 260 + rnd(i + 40) * 170; walk(26 + i, (d > 0 ? 1540 + j * 260 : -150 - j * 260) + d * (t - 9) * v, 780 + rnd(i + 5) * 12, 2, t * 12 + i * 2, d < 0); }
  [[1000, 0], [1056, 1], [1318, 0], [1366, 0], [1408, 0], [-238, 0], [-182, 1], [-560, 0], [-502, 1], [1754, 0], [1800, 1], [2064, 0], [2120, 1], [-800, 1], [-1010, 0], [-960, 1]].forEach(([x, f], i) => L.push({ k: 'person', x, y: 645, w: 52, h: 101, s: 1.75, fn: () => person(g, 44 + i, x, 645, 1.75, { flip: f, rot: Math.sin(t * 2.6 + i * 1.7) * .035, breath: Math.sin(t * 3 + i) * .012 }) }));   // neighbours stop for a chat, and queue at the baker's
  for (let j = 0; j < 7; j++) [[-1, 716], [1, 750]].forEach(([d, y], n) => { const X = (d > 0 ? 1650 : -300) + d * (j * 760 + rnd(j + n * 9) * 260 + (t - 9.3) * 520), a = clamp((X + 1640) / 160) * clamp((2760 - X) / 160); if (a > 0) L.push({ k: 'car', x: X, y, w: 164, h: 74, fn: () => fade(g, a, () => car(g, 'car' + (j + n) % 3, X, y, .8, d < 0, t * 24)) }); });
  return L;
}
/* the point where number 42 stands: a village of its own, with roads from shore to shore */
const LAND = [[-2600, 2640, 210, 1500, 474, 910], [474, 910, 546, 697, 812, 693], [812, 693, 1114, 697, 1179, 910], [1179, 910, 1443, 1500, 4300, 2640]];
const land = (g, d) => { g.beginPath(); LAND.forEach(([a, b, c, e, f, h], i) => { if (!i) g.moveTo(a, b + d); g.quadraticCurveTo(c, e + d, f, h + d); }); g.closePath(); };
const shore = y => { const hit = ([a, b, c, e, f, h]) => { for (let i = 0; i <= 60; i++) { const u = i / 60, q = b * (1 - u) ** 2 + 2 * e * u * (1 - u) + h * u * u; if ((b > h) === (q <= y)) return a * (1 - u) ** 2 + 2 * c * u * (1 - u) + f * u * u; } return f; }; return [hit(LAND[y > 910 ? 0 : 1]), hit(LAND[y > 910 ? 3 : 2])]; };
const HILL = (() => {   // rows of homes and shops running down the slope; the lower ones only show on an upright phone
  const L = []; for (let q = 0; q < 19; q++) { const y = 868 + q * 58, [l, r] = shore(y), n = Math.floor((r - l - 60) / 41); for (let i = 0; i < n; i++) { const x = l + 42 + i * 41 + rnd(q * 7 + i) * 9; if (Math.abs(x - 640 - 14 * Math.sin(y / 60)) < 25 || Math.abs(x - 985 + 14 * Math.sin(y / 70)) < 25 || rnd(q * 31 + i * 3) < .12 + q * .022) continue; L.push({ q, x, y, k: rnd(q * 5 + i * 11) < .2 ? 'shop' + (q + i) % 3 : rnd(q + i * 17) < .13 + q * .03 ? 'tree' : 'hut' + (i * 5 + q) % 6, s: 1.3 + rnd(i + q * 3) * .25 }); } }
  [[584, 756], [612, 738], [642, 750], [664, 728], [716, 741], [746, 728], [884, 730], [916, 743], [948, 730], [980, 744], [1010, 738], [1042, 754], [562, 787], [596, 787], [630, 787], [1086, 787]].forEach(([x, y], i) => L.push({ q: -1, x, y, k: y > 780 && i % 2 ? 'shop' + i % 3 : 'hut' + (i * 5) % 6, s: y > 780 ? 1.2 : 1 }));
  [[568, 770], [628, 730], [676, 742], [732, 716], [866, 716], [902, 722], [964, 722], [1026, 758], [1064, 764]].forEach(([x, y], i) => L.push({ q: -1, x, y, k: i % 3 ? 'tree' : 'tree2', s: 1.1 })); return L; })();
function headland(g, t) {
  land(g, 0); g.fillStyle = '#ecd9a6'; g.fill(); g.save(); g.translate(0, 9); land(g, 0); g.fillStyle = grad(g, 690, 1100, '#a9d08a', '#83bd66', '#6aa850'); g.fill(); g.clip(); g.translate(0, -9);
  const path = (w, c, f) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); for (let y = 800; y < (PORT ? 2000 : 920); y += 12) g.lineTo(f(y), y); g.stroke(); }, rows = PORT ? 19 : 2;
  for (const [w, c] of [[17, '#cfb884'], [13, '#ecd9ae']]) { path(w, c, y => 640 + 14 * Math.sin(y / 60)); path(w, c, y => 985 - 14 * Math.sin(y / 70)); g.beginPath(); for (let q = 0; q < rows; q++) { const y = 876 + q * 58; g.moveTo(-1500, y); g.lineTo(3000, y); } g.stroke(); g.lineWidth = w * .5; g.beginPath(); g.moveTo(530, 762); g.quadraticCurveTo(620, 744, 700, 742); g.quadraticCurveTo(800, 730, 930, 743); g.quadraticCurveTo(1040, 748, 1110, 762); g.moveTo(560, 756); g.lineTo(556, 800); g.moveTo(1080, 756); g.lineTo(1086, 800); g.stroke(); }
  g.restore(); const hill = [], put = o => hill.push({ k: o.k[0] === 't' ? 'tree' : 'house', x: o.x, y: o.y, w: 22 * o.s, h: 26 * o.s, fn: () => at(g, o.x, o.y, o.s, o.s, 0, () => sp(g, o.k)) }); HILL.filter(o => o.q < 0).forEach(o => { const [l, r] = shore(o.y - 4); if (o.x > l + 15 && o.x < r - 15) put(o); });
  hill.push({ k: 'house', x: 690, y: 733, w: 24, h: 32, fn: () => at(g, 690 - TOWN.marks.church[0], 733 - TOWN.marks.church[1], 1, 1, 0, () => sp(g, 'lm_church')) }); standing(hill.splice(0), g);
  g.save(); g.translate(0, 9); land(g, 0); g.clip(); g.translate(0, -9);
  const [hx, hy] = bToA(0, 0); at(g, hx, hy, K, K, 0, () => { box(g, -2400, 634, 6000, 46, '#e2d1ab'); box(g, -2400, 680, 6000, 80, '#83818b'); box(g, -2400, 760, 6000, 48, '#e2d1ab'); g.fillStyle = '#fff6e2'; for (let i = 0; i < 54; i++) g.fillRect(-1700 + i * 92, 718, 48, 5); sp(g, 'set'); houseShut(g, t); standing(streetLife(g, t), g); });
  HILL.filter(o => o.q >= 0 && o.q < rows).forEach(put);
  for (let q = 0; q < rows; q++) { const y = 868 + q * 58, [l, r] = shore(y), w = r - l - 70, n = q < 2 ? 16 : 10, from = Math.max(l + 35, -120), span = Math.min(r - 35, 1720) - from; for (let i = 0; i < n; i++) { const d = i % 2 ? 1 : -1, x = from + ((rnd(i + q * 13) * span + t * d * (16 + rnd(i + q) * 26)) % span + span) % span, py = y + (i % 3 ? 14 : 12.2); hill.push({ k: 'person', x, y: py, w: 9, h: 16, fn: () => person(g, 146 + (q < 2 ? q * 16 : 12 + q * 10) + i, x, py, .28, { step: t * 12 + i, flip: d < 0 }) }); }
    [0, .5].forEach((o, i) => { const u = (t * .07 + rnd(q) + o) % 1, x = l + 30 + u * (w + 10); hill.push({ k: 'car', x, y: y + 11, w: 26, h: 12, fn: () => fade(g, Math.min(1, u * 9, (1 - u) * 9), () => car(g, 'car' + (q + i) % 3, x, y + 11, .13, false, t * 20)) }); }); }
  g.restore(); standing(hill, g);
  const [jl] = shore(866); at(g, jl + 12, 846, -1.3, 1.3, 0, () => sp(g, 'jetty')); at(g, jl - 62, 868 + Math.sin(t * 1.3) * 1.5, 1, 1, Math.sin(t) * .04, () => sp(g, 'boat'));
}
function sceneA(g, t) {
  box(g, -2500, -2500, 6600, 2811, grad(g, -500, 310, '#f0a884', '#f9d6a0', '#e6eef0')); box(g, -2500, 310, 6600, 3500, grad(g, 310, 1300, '#9ccfe3', '#5f9fc4', '#4583ab'));
  const sy = 175 - S(t, 0, 5) * 34; glow(g, 1240, sy, 260, 'rgba(255,240,180,.85)'); dot(g, 1240, sy, 52, grad(g, sy - 52, sy + 52, '#fffbe0', '#fbdc80')); cloud(g, 380 + t * 6, 150, 1); cloud(g, 780 + t * 4, 96, .7, .6); cloud(g, 1010 + t * 5, 206, .6, .6);
  g.strokeStyle = '#fff'; g.lineWidth = 2; g.lineCap = 'round'; for (let i = 0; i < 46; i++) { const y = 330 + rnd(i) ** 1.6 * 560; wave(g, -100 + rnd(i + 60) * 1800 + Math.sin(t * .8 + i) * 8, y, .6 + (y - 330) / 420, .18 + .22 * Math.abs(Math.sin(t * .9 + i * 2))); }
  at(g, 200, -10, 1, 1, 0, () => {
    sp(g, 'isle'); const list = [], mark = { red: 411, bank: 414, hall: 391, church: 345, mill: 301, mill2: 393 };   // foot line of each landmark
    TOWN.rows.concat(TOWN.hamlets.map(h => [h[0], h[1], h[2] * .9, h[3]])).forEach(([x, y, q, k]) => list.push({ k: 'house', x, y, w: 22 * q, h: 26 * q, fn: () => hut(g, x, y, q, k) }));
    for (const m in TOWN.marks) { const [x] = TOWN.marks[m], w = { red: 54, bank: 60, hall: 70 }[m]; list.push({ k: 'house', x: w ? x + w / 2 : x, y: mark[m], w: w || 24, h: w ? 48 : 30, fn: () => sp(g, 'lm_' + m) }); }
    townLife(g, t, list); standing(list, g);
  });
  [[1210, 575, 1.7, 5], [520, 590, 1.3, -4], [980, 555, 1, 6]].forEach(([x, y, s, v]) => at(g, x + t * v, y + Math.sin(t * 1.4 + x) * 2, s, s, Math.sin(t + x) * .05, () => sp(g, 'boat')));
  headland(g, t);
  glow(g, 822, 755, 100, `rgba(255,220,120,${.32 * (1 - S(t, 5, 7))})`);
  for (let i = 0; i < 3; i++) at(g, 300 + t * 70 + i * 46, 200 - t * 12 + i * 22 - (i === 1 ? 34 : 0), 1.2, 1.2, 0, () => { g.strokeStyle = '#fffdf6'; g.lineWidth = 3; const f = 8 + Math.sin(t * 6 + i) * 6; g.beginPath(); g.moveTo(-18, -f); g.quadraticCurveTo(-8, -f - 3, 0, 0); g.quadraticCurveTo(8, -f - 3, 18, -f); g.stroke(); });
}
const smoke = (g, t) => { for (let i = 0; i < 9; i++) { const u = (t * .16 + i / 9) % 1, r = 12 + u * 34; g.globalAlpha = .5 * Math.sin(Math.PI * Math.min(1, u * 1.1)) ** .8; g.drawImage(PUFF, 709 + Math.sin(u * 5 + i) * 8 + u * 46 - r, 42 - u * 150 - r, r * 2, r * 2); } g.globalAlpha = 1; };
const houseShut = (g, t) => { smoke(g, t); sp(g, 'roof'); sp(g, 'side'); sp(g, 'front'); sp(g, 'hinges'); sp(g, 'latch'); };

/* ---------- B. the street, and the house that opens ---------- */
const ROOM = { x: 531, y: 494, w: 319, h: 124 };
function sceneB(g, t) {
  const su = S(t, 7.5, 8), au = S(t, 8.3, 8.9), G = au > .5 ? '#8f9048' : su > .5 ? '#66a84e' : '#74b058';
  box(g, -3000, -3000, 7600, 3100, au > .5 ? '#86b4d0' : '#6db3dc'); box(g, -3000, 640, 7600, 4000, G); const bg = k => { const im = IMG['st_' + k]; g.drawImage(im, 0, 0, im.width, 1, -3000, -3000, 7600, 2801); g.drawImage(im, 0, im.height - 2, im.width, 1, -3000, 999, 7600, 3000); g.drawImage(im, 0, 0, 2, im.height, -3000, -200, 2281, 1200); g.drawImage(im, im.width - 2, 0, 2, im.height, 2339, -200, 2300, 1200); sp(g, 'st_' + k); };
  if (su < 1) bg('spring'); if (su > 0 && au < 1) fade(g, su, () => bg('summer')); if (au > 0) fade(g, au, () => bg('autumn'));
  // petals in spring, leaves in autumn
  for (let i = 0; i < 34; i++) { const a = i % 2 ? (1 - su) : au; if (a < .02) continue; const u = (t * (.2 + rnd(i) * .1) + rnd(i + 9)) % 1; at(g, 1010 + rnd(i + 3) * 240 - u * 120 + Math.sin(t * 2 + i) * 16, 380 + u * 330, 1, .6, t * 2 + i, () => { g.globalAlpha = a * (1 - u ** 4); dot(g, 0, 0, i % 2 ? 4.5 : 7, i % 2 ? '#f9c6d4' : ['#e08a34', '#c9522a', '#f0b84a'][i % 3], i % 2 ? 3 : 4); }); }
  const open = S(t, 9.2, 11), lift = S(t, 8.95, 9.2); smoke(g, t); sp(g, 'roof'); if (open > 0) { sp(g, 'inside'); fade(g, open, () => glow(g, 550, 420, 420, 'rgba(255,220,130,.28)')); }
  if (t > 9) { g.save(); g.beginPath(); g.rect(ROOM.x, ROOM.y, ROOM.w, ROOM.h); g.clip(); g.translate(...cToB(0, 0)); g.scale(KR, KR); sceneC(g, t); g.restore(); const q = g.createLinearGradient(0, ROOM.y, 0, ROOM.y + 16); q.addColorStop(0, `rgba(58,26,8,${.4 * (1 - S(t, 11, 12))})`); q.addColorStop(1, 'rgba(58,26,8,0)'); g.fillStyle = q; g.fillRect(ROOM.x, ROOM.y, ROOM.w, 16); }   // the very kitchen we are about to enter
  sp(g, 'side');
  // foot lines: 624 the house, 650 the far verge, 690 the swinging front, 704 and 732 the two lanes, 765 the near verge
  const L = streetLife(g, t).concat([{ k: 'front', x: 550, y: open > 0 ? 690 : 625, w: 620, h: 400, fn: () => { front(g, open); sp(g, 'hinges'); joint(g, 'latch', 868, 432, lift * 1.3); } }, { k: 'post', x: 930, y: 660, w: 34, h: 60, fn: () => sp(g, 'post') }, { k: 'lamp', x: 268, y: 664, w: 10, h: 230, fn: () => sp(g, 'lamp') }]);
  standing(L, g);
}

/* ---------- C and D. the kitchen, with the windowsill inside it ---------- */
function kitchen(g, t) {
  box(g, -3000, -3000, 7000, 3745, '#f3dcb4'); box(g, -3000, 742, 7000, 4000, '#8d562d'); const im = IMG.kit; g.drawImage(im, 0, 0, 2, im.height, -3000, -260, 2101, 1400); g.drawImage(im, im.width - 2, 0, 2, im.height, 1799, -260, 2200, 1400); sp(g, 'kit');
  if (t > 19.4 && t < 32) return;   // from here on only the windowsill is in view
  // the fire never sits still: each tongue has its own beat
  for (let i = 0; i < 6; i++) joint(g, 'f' + i, [38, 108, 74, 50, 104, 76][i], 628, Math.sin(t * 5 + i * 2) * .05, 1 + Math.sin(t * 7 + i * 1.7) * .07, 1 + Math.sin(t * 9.3 + i * 2.4) * .11 + Math.sin(t * 17 + i) * .04); sp(g, 'grate');
  const fl = .5 + .06 * Math.sin(t * 11) + .05 * Math.sin(t * 17.3); glow(g, 75, 640, 470, `rgba(255,165,70,${fl * .62})`); haze(g, 22, 304, 80, 150, t, .8, 26); haze(g, 216, 338, 34, 70, t + 5, .8, 14);
  g.fillStyle = (q => { q.addColorStop(0, 'rgba(255,240,184,.24)'); q.addColorStop(1, 'rgba(255,240,184,0)'); return q; })(g.createLinearGradient(0, 280, -160, 960)); g.beginPath(); g.moveTo(1000, 270); g.lineTo(540, 1000); g.lineTo(1420, 1000); g.lineTo(1510, 270); g.fill();
  // the pot lid rattles, notes float up from the dancers
  for (let i = 0; i < 4; i++) { const u = (t * .3 + i / 4) % 1; fade(g, Math.sin(u * Math.PI) * .8, () => at(g, -480 + i * 90 + Math.sin(u * 5 + i) * 18, 470 - u * 190, .8, .8, Math.sin(u * 6 + i) * .25, () => sp(g, 'note'))); }
  // two adults dancing badly
  const b = t * 5.2, bob = k => Math.abs(Math.sin(k)); person(g, 'aunt', -420 + Math.sin(b / 2) * 20, 800, 6.4, { rot: -.06 + Math.sin(b) * .15, step: b, face: Math.sin(b / 4) > -.3 ? 'l' : 'o', head: Math.sin(b + .8) * .16 }); person(g, 'uncle', -250 - Math.sin(b / 2) * 20, 806, 6.4, { rot: -.05 - Math.sin(b + .5) * .16, step: b + 1.2, flip: 1, face: Math.sin(b / 3) > 0 ? 'o' : 'h', head: Math.sin(b * 2) * .09 });
  // a small one drops a coin in the jar
  const cu = ramp(t, 13.5, 14.15), joy = t > 14.1 ? Math.max(0, 1 - (t - 14.1) / 1.2) : 0; sp(g, 'jar'); person(g, 'tot', 240, 828, 4.1, { rot: .04 + Math.sin(t * 3) * .04, face: t > 14.1 ? 'x' : 'o', head: cu > 0 && cu < 1 ? -.12 : .06, step: joy ? (t - 14.1) * 14 : 0 });
  if (cu > 0 && cu < 1) at(g, 282 + cu * 50, 640 - Math.sin(cu * Math.PI) * 88 - cu * 20, .25 + .75 * Math.abs(Math.cos(cu * 11)), 1, .2, () => sp(g, 'coin')); if (joy > .5) for (let i = 0; i < 6; i++) { const a = i * 1.047 + .5, q = 26 + (1 - joy) * 90; g.strokeStyle = '#f6d572'; g.lineWidth = 4; g.lineCap = 'round'; g.globalAlpha = (joy - .5) * 2; g.beginPath(); g.moveTo(332 + Math.cos(a) * q, 600 + Math.sin(a) * q * .7); g.lineTo(332 + Math.cos(a) * (q + 14), 600 + Math.sin(a) * (q + 14) * .7); g.stroke(); g.globalAlpha = 1; }
  // the table: gran knits, dad does the bills, and they talk it over, eye to eye, until it turns into a joke
  const yap = (a, b) => t > a && t < b && Math.sin(t * 19) + Math.sin(t * 12.7) > -.3, joke = S(t, 15.9, 16.2), nod = (a, b) => pulse(t, a, a + .12, b - .12, b) * Math.sin(t * 13) * .05;
  const gf = joke > .5 ? 'x1' : t > 14.75 && t < 15.15 ? 'o1' : yap(12, 13.55) || yap(15.15, 15.9) ? 't1' : 'l1', df = joke > .3 ? 'x1' : t > 13.3 && t < 13.65 || t > 15.4 && t < 15.9 ? 'o1' : yap(13.65, 14.8) ? 't1' : 'l1', ha = k => joke * Math.abs(Math.sin(t * 9 + k)) * 7;
  person(g, 'gran', 580, 778 - ha(0), 6.3, { breath: Math.sin(t * 2) * .01, rot: .05 + Math.sin(t * 2.4) * .015 + (gf === 't1' ? .02 : 0), face: gf, blink: joke > .5 ? undefined : t + .6, head: .06 + Math.sin(t * 2.4) * .04 + nod(13.7, 14.6) - joke * .1 });
  person(g, 'dad', 800, 782 - ha(1.2), 6.7, { breath: Math.sin(t * 2 + 1) * .01, rot: -.05 - Math.sin(t * 2.1) * .012, face: df, blink: joke > .3 ? undefined : t, head: -.05 + Math.sin(t * 1.9) * .04 + nod(12.6, 13.2) + joke * .1 });
  sp(g, 'table'); sp(g, 'stuff'); sp(g, 'knit'); const n = Math.sin(t * 11) * .16; at(g, 524, 646, 1, 1, -.56 + n, () => sp(g, 'needle')); at(g, 620, 646, -1, 1, .56 + n, () => sp(g, 'needle'));
  // the child has seen the pie. So has Billy. One goes round to the left, the other bounds off to the right
  const go = S(t, 17.2, 18.9); person(g, 'child', lerp(1000, 700, go), 862, 5.2, { step: go > 0 && go < 1 ? t * 11 : 0, flip: go > 0, face: go > 0 ? 'h' : 'w', head: go > 0 ? 0 : -.05 + Math.sin(t * 1.7) * .03, blink: t + 1, breath: Math.sin(t * 2.2) * .008 });
  const off = ramp(t, 17.35, 18.6); if (off <= 0) { const w = t > 15.6 ? 1 : .4; billySit(g, 1204, 884, .62, { wag: Math.sin(t * 15) * .16 * w, head: -.3 + Math.sin(t * 1.9) * .04 + pulse(t, 16.2, 16.35, 16.6, 16.8) * .1, sq: S(t, 17.1, 17.35) * .1, breath: Math.sin(t * 5) * .006 }); }
  else if (off < 1) { const c = off * 2.4 % 1; billyLeap(g, 1230 + off ** 1.2 * 1000, 790 - Math.sin(c * Math.PI) * 74, .353, -.22 + c * .44, { reach: Math.sin(c * Math.PI), wag: Math.sin(t * 16) * .15, flap: Math.cos(c * 6.28) * .25 }); }
}
function sillState(t) {   // looking along the sill, then a little from above, so the gap shows and the steam can rise, then up and out. The pie keeps its size.
  const up = S(t, 31.2, 33.6), mid = S(t, 26.6, 28.3), tilt = S(t, 24.3, 26.4) * lerp(.6, .45, mid) * (1 - up), l = tilt * KP;
  return { tilt, f: up, win: [107, 54 - 1500 * l, 1386, 648], sill: [27 - 2600 * l, 710 - 1500 * l, 1546 + 5200 * l, 763 + 1500 * l, 779 + 1700 * l],
    pie: [800, 740 + (-155 * tilt + 118 * mid * (1 - up)) * KP, PR, lerp(.27, 1, tilt)] };
}
/* A window, not a poster: clouds drift, water glints, boats bob and now and then a bird goes by. The clouds arrive at their start screen places
   as the film ends, and no bird is out then, because the last picture is also the start screen's */
const BIRDS = [[13.2, 6.4, 60, 205, 1160, 118, 1, 2], [19.2, 3.6, 1130, 150, 60, 96, .9, 1], [24.6, 2.4, 60, 170, 1160, 90, 1, 2], [31.7, 3.1, 70, 190, 1150, 100, 1.1, 3]];   // from, for how long, start, finish, size, how many
function windowLife(g, t, soft, wx, ww, wh) {
  g.save(); g.beginPath(); g.rect(wx, 54, ww, wh); g.clip(); g.translate(wx - 80 * ww / 1040, 54 - 48 * wh / 486); g.scale(ww / 1040, wh / 486);
  const both = (k, x, y, s, rot = 0) => at(g, x, y, s, s, rot, () => { if (soft < 1) sp(g, k); if (soft > 0) fade(g, soft, () => sp(g, k + 'S')); });
  [[260, 120, 1, 9], [560, 92, .8, 6.5], [770, 150, .7, 11]].forEach(([x, y, s, v]) => both('wcloud', x + (t - 36) * v, y, s));
  g.strokeStyle = '#fff'; g.lineCap = 'round'; for (let i = 0; i < 34; i++) { const y = i < 12 ? 246 + rnd(i) * 60 : 486 + rnd(i) * 44, x = i < 12 ? (i % 2 ? 90 + rnd(i + 60) * 130 : 980 + rnd(i + 60) * 130) : 90 + rnd(i + 60) * 1000; g.lineWidth = 1.5 + (y - 246) / 170 + soft; wave(g, x + Math.sin(t * .9 + i) * 7, y, .55 + (y - 246) / 480, (.12 + .5 * Math.max(0, Math.sin(t * 1.5 + i * 2.1))) * (1 - .4 * soft)); }
  [[972, 500, 1.1], [1022, 514, .95], [1060, 496, .85]].forEach(([x, y, s], i) => both('wboat', x + Math.sin(t * .5 + i * 2) * 5, y + Math.sin(t * 1.5 + i * 1.7) * 1.8, s, Math.sin(t * 1.2 + i * 2.3) * .06));
  for (const [t0, d, x0, y0, x1, y1, s, n] of BIRDS) { const u = (t - t0) / d; if (u <= 0 || u >= 1) continue; for (let i = 0; i < n; i++) { const dir = Math.sign(x1 - x0), x = lerp(x0, x1, u) - dir * i * 30, y = lerp(y0, y1, u) + Math.sin(u * 7 + i) * 9 + (i % 2 ? 16 : i * 5), glide = Math.sin(t * 1.3 + i) > .55, f = glide ? 3 : 5 + Math.sin(t * 13 + i * 1.8) * 6; at(g, x, y, s, s, dir * -.12, () => { g.strokeStyle = `rgba(74,62,72,${.85 - .3 * soft})`; g.lineWidth = 2.6 + soft; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-13, -f); g.quadraticCurveTo(-6, -f * .9 - 3, 0, 0); g.quadraticCurveTo(6, -f * .9 - 3, 13, -f); g.stroke(); }); } }
  g.restore();
}
function sill(g, t) {
  const s = sillState(t), [wx, wy, ww, wh] = s.win, [sx, sy, sw, sf, sb] = s.sill, soft = S(t, 18.6, 20.6) * (1 - S(t, 31.4, 33.4));
  if (s.tilt < .97) { g.save(); g.translate(0, wy - 54); if (soft < 1) g.drawImage(IMG.view, wx, 54, ww, wh); if (soft > 0) fade(g, soft, () => g.drawImage(IMG.viewSoft, wx, 54, ww, wh)); windowLife(g, t, soft, wx, ww, wh); if (soft < 1) fade(g, 1 - soft, () => at(g, wx - 80 * ww / 1040, 54 - 48 * wh / 486, ww / 1040, wh / 486, 0, () => { const l = []; townLife(g, t, l, false); standing(l, g); }));  sp(g, 'frame'); g.restore(); }
  const k = 25 * (1 - s.tilt), f0 = sf - 1; g.save(); g.beginPath(); g.moveTo(sx + k, sy - 4); g.lineTo(sx + sw - k, sy - 4); g.lineTo(sx + sw, sf); g.lineTo(sx, sf); g.clip(); g.drawImage(IMG.wood, sx, sy - 4, sw, sf - sy + 5); g.restore();
  g.save(); g.translate(0, f0 - 762); if (s.tilt < .3) sp(g, 'edge'); g.restore();
  const taken = t > 22.2, [px, py, pr, sq] = s.pie; g.save(); g.globalAlpha = 1 - s.tilt; g.drawImage(SHADE, px - pr * 1.25, py - pr * .16, pr * 2.6, pr * .62); g.restore();
  const crown = pie(g, px, py, pr, sq, !taken);
  // one steam from start to end: it thickens the moment the slice is lifted, never stops, and slowly spreads until the letters can gather in it
  const open = S(t, 22.2, 22.9) * (1 - S(t, 31.2, 33)), wide = S(t, 23.4, 27.6) * (1 - S(t, 31, 33));
  haze(g, px, lerp(crown + pr * .35, 700, wide), lerp(pr * 1.5, 294, wide), lerp(pr * 1.35, 235, wide), t, lerp(.9, 1.15, open), 80);
  g.save(); g.translate(800, 740); g.scale(KP, KP); g.translate(-800, -655); title(g, t); g.restore(); snatch(g, t); startScreen(g, t);
}
const SHADE = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d'); g.scale(1, .25); const r = g.createRadialGradient(128, 128, 60, 128, 128, 128); r.addColorStop(0, 'rgba(50,22,10,.45)'); r.addColorStop(1, 'rgba(50,22,10,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); return c; })();
/* a smooth path through timed points: [time, x, y, ...] */
function along(keys, t) { if (t <= keys[0][0]) return keys[0].slice(1); let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++; const p = j => keys[clamp(j, 0, keys.length - 1)], a = p(i), b = p(i + 1), h = b[0] - a[0], u = clamp((t - a[0]) / h), u2 = u * u, u3 = u2 * u;
  return a.slice(1).map((v, n) => { const m = (q, w) => (w[n + 1] - q[n + 1]) / Math.max(.001, w[0] - q[0]), m0 = m(p(i - 1), b), m1 = m(a, p(i + 2)); return (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * h * m0 + (3 * u2 - 2 * u3) * b[n + 1] + (u3 - u2) * h * m1; }); }
const TOOK = 23.06;   // the moment teeth meet pastry
const HAND = [[21.15, 380, 560], [21.5, 500, 602], [22.0, 612, 640], [22.2, 614, 640], [22.62, 505, 480], [23.06, 372, 340]], HOP = [[22.45, 2150, 700], [22.75, 1330, 470], [TOOK, 742, 354], [23.34, 540, 358], [23.62, 80, 440], [23.95, -900, 700]];
function snatch(g, t) {
  if (t < 21.2 || t > 24.6) return;
  // the hand: in, a pinch, a lift, a moment of triumph... then empty
  const had = t >= TOOK, lift = S(t, 22.24, 22.75), jolt = had ? Math.exp(-(t - TOOK) * 7) * Math.sin((t - TOOK) * 26) : 0, gone = S(t, 23.75, 24.4); let [hx, hy] = along(HAND, t); hx -= gone * 700 + (had ? S(t, TOOK, 23.2) * 110 : 0) + jolt * 26; hy += (had ? -S(t, TOOK, 23.2) * 70 : 0) - jolt * 18;
  if (t > 22.24 && !had) {
    for (let i = 0; i < 3; i++) fade(g, 1 - ramp(lift, .5 + i * .1, .85 + i * .05), () => { const x0 = hx + 70 + i * 24, y0 = hy + 84 - i * 6, x1 = 716 + i * 22, y1 = 672 - i * 3; g.strokeStyle = i % 2 ? '#b02c3e' : JAM; g.lineWidth = lerp(11, 4, lift); g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + 12, Math.max(y0, y1) - 20 + lift * 26, x1, y1); g.stroke(); });
    slice(g, hx + 120, hy + 33, 1.42, .07);
  }
  at(g, hx, hy, .76, .76, .07 + (had ? -.06 + jolt * .2 : (1 - S(t, 21.15, 21.9)) * .12), () => sp(g, had || t < 21.95 ? 'empty' : 'hold'));
  if (t > 22.45 && t < 24) { const [x, y] = along(HOP, t), u = ramp(t, 22.45, 23.95), rot = lerp(.34, -.26, smooth(u)); billyLeap(g, x, y, .74, rot, { flip: 1, had, reach: 1 - S(t, 23.3, 23.8) * .55 - (1 - S(t, 22.45, 22.75)) * .4, wag: Math.sin(t * 13) * .14, flap: lerp(.16, -.14, S(t, 22.6, 23.5)) + Math.sin(t * 19) * .05, head: had ? .05 * Math.exp(-(t - TOOK) * 5) : -.05 }); }
  for (let i = 0; i < 6; i++) { const d = t - TOOK - .02 - rnd(i) * .08; if (d > 0 && d < .9) dot(g, 474 + rnd(i + 3) * 80 + d * 260 * (rnd(i + 8) - .6), 380 - 190 * d + 760 * d * d, 3.5 + rnd(i) * 3, i % 3 ? '#e2a85a' : '#a83c28'); }
}
/* The title. The steam over the pie slowly condenses into P, I, E. It is only ever steam. */
let PORT = false;
const LETTERS = (() => {
  const L = (...p) => p, seg = {
    P: [[552, 372], ['L', 552, 118], ['C', 640, 96, 722, 118, 720, 180], ['C', 718, 246, 640, 262, 560, 254]],
    I: [[800, 372], ['L', 800, 108]],
    E: [[1062, 372], ['C', 1010, 366, 960, 370, 916, 366], ['L', 914, 242], ['L', 1034, 238], ['L', 914, 240], ['L', 914, 114], ['C', 960, 106, 1010, 112, 1062, 108]] };
  return Object.entries(seg).map(([k, s], n) => { // walk each stroke in even 6-unit steps
    const raw = [s[0]]; s.slice(1).forEach(q => { const [x0, y0] = raw.at(-1); for (let j = 1; j <= 60; j++) { const u = j / 60, v = 1 - u; raw.push(q[0] === 'L' ? [lerp(x0, q[1], u), lerp(y0, q[2], u)] : [v ** 3 * x0 + 3 * v * v * u * q[1] + 3 * v * u * u * q[3] + u ** 3 * q[5], v ** 3 * y0 + 3 * v * v * u * q[2] + 3 * v * u * u * q[4] + u ** 3 * q[6]]); } });
    const pts = []; let acc = 0; raw.forEach((p, i) => { if (i) acc += Math.hypot(p[0] - raw[i - 1][0], p[1] - raw[i - 1][1]); if (!i || acc >= 6) { pts.push([805 + (p[0] - 805) * .86, 92 + (p[1] - 108) * .86]); acc = 0; } }); return { pts, t0: 25.5 + n * .4, d: 3.9 };
  });
})();
const PUFF = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); [[0, 1], [.35, .72], [.7, .2], [1, 0]].forEach(([s, a]) => r.addColorStop(s, `rgba(255,250,240,${a})`)); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return c; })();
function title(g, t, part) {
  if (t < 25.4 || t > 33.2) return;
  if (part === 'haze') return haze(g, 800, 560, 700, 560, t, 1.15, 80);   // the logo's own copy
  const puff = (x, y, r, a) => { if (a > .004) { g.globalAlpha = a; g.drawImage(PUFF, x - r, y - r, r * 2, r * 2); } }; g.save(); const base = g.globalAlpha;
  LETTERS.forEach(({ pts, t0, d }, n) => {
    const out = S(t, 30.9 + n * .1, 32.5 + n * .1);
    pts.forEach(([x, y], i) => { // each puff starts lost in the haze and gathers into its place on the letter
      const born = S(t, t0 + rnd(i * 3 + n) * .7, t0 + d - rnd(i * 5 + n) * .5), far = (1 - born) * 95 + 3 + out * 60, w = rnd(i + n * 40) * 6.28 + t * .5;
      const dx = Math.cos(w) * far, dy = Math.sin(w) * far * .8 + (1 - born) * 60 - out * (120 + rnd(i) * 120), a = born ** 1.5 * (1 - out) * base;
      puff(x + dx, y + dy - 4, 50 * (1 + out), a * .07); puff(x + dx, y + dy, lerp(60, 24, born) * (1 + out * 1.4), a * .4); puff(x + dx, y + dy, lerp(40, 16, born) * (1 + out), a * .3 * born);
    });
  });
  g.restore();
}

/* the game says how many people play and how many lives, so the last picture matches its own start screen */
const OPT = { mugs: 2, gens: 3, labels: true };
const WIDE_NAMES = [['Saltmarsh', 270, 560], ['Hollow Downs', 470, 408], ['Sparkwright', 872, 432], ['Longfield', 1200, 520], ['Kilnbury', 716, 588], ['Gildhaven', 1010, 600], ['Brightwater', 1266, 612]];
const PHONE_NAMES = [['Saltmarsh', 305, 560], ['Hollow Downs', 480, 400], ['Sparkwright', 885, 415], ['Longfield', 1190, 540], ['Kilnbury', 560, 625], ['Gildhaven', 960, 600], ['Brightwater', 1230, 660]];
const say = (g, s, x, y, px) => { g.font = `600 ${px}px Fredoka, sans-serif`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = px * .28; g.strokeStyle = '#fffaf0'; g.strokeText(s, x, y); g.fillStyle = '#2a1a10'; g.fillText(s, x, y); };
/* the game's logo is this same picture, lifted off the table: the pie and its steam at the moment the title is complete */
const LOGO = { t: 30.4, x: 410, y: -40, w: 780, h: 910 };
function logo(g, w) {
  const k = w / LOGO.w, [px, py, pr, sq] = sillState(LOGO.t).pie, back = (a, b) => [800 + (a - 800) / KP, 655 + (b - 740) / KP], c = document.createElement('canvas'); c.width = w; c.height = Math.ceil(LOGO.h * k);
  const q = c.getContext('2d'), frame = z => { z.scale(k, k); z.translate(-LOGO.x, -LOGO.y); }; q.save(); frame(q); title(q, LOGO.t, 'haze');
  q.globalCompositeOperation = 'destination-in'; q.translate(800, 250); q.scale(385, 290); const m = q.createRadialGradient(0, 0, .5, 0, 0, 1); [[0, 1], [.4, .85], [.7, .45], [.88, .12], [1, 0]].forEach(([s, a]) => m.addColorStop(s, `rgba(0,0,0,${a})`)); q.fillStyle = m; q.fillRect(-3, -3, 6, 6); q.restore();   // the haze fades out before the picture's edge
  g.save(); frame(g); pie(g, ...back(px, py), pr / KP, sq, false, true); g.restore(); g.drawImage(c, 0, 0); g.save(); frame(g); title(g, LOGO.t, 'letters'); g.restore();
}
function startScreen(g, t) {
  if (t < 32.9) return; const X = x => x * 4 / 3, Y = y => y * 4 / 3 - 10;
  [['mug0', 244, 746, 1.5], ['mug1', 298, 746, 1.5], ['mug2', 352, 746, 1.5], ['mug3', 406, 746, 1.5], ['letters', 520, 744, 1], ['candles', 1066, 742, 1.05], ['radio', 1282, 744, 1.12]].filter(([k]) => !(k[1] === 'u' && +k[3] >= OPT.mugs)).forEach(([k, x, y, z], i) => { const u = pop(ramp(t, 33.2 + i * .2, 33.65 + i * .2)) * z; if (u > 0) at(g, x, y, u, u, 0, () => { sp(g, k); if (k === 'candles') [-44, 0, 44].forEach((cx, n) => { const f = OPT.gens < 3 && n !== 1 ? 0 : S(t, 34 + n * .16, 34.2 + n * .16); if (f > 0) at(g, cx, -86, f * (1 + Math.sin(t * 13 + n * 2) * .06), f * (1 + Math.sin(t * 9 + n * 2.3) * .1), Math.sin(t * 6 + n) * .05, () => sp(g, 'flame')); }); }); });   // three candles, one for each generation
  if (PORT) { const b = S(t, 33.5, 34.6); if (b > 0) { if (b < 1) { const c = b * 2 % 1; billyLeap(g, lerp(2300, 1120, b), 1270 - Math.sin(c * Math.PI) * 120, .93, .2 - c * .4, { flip: 1, reach: Math.sin(c * Math.PI), flap: Math.cos(c * 6.28) * .25 }); } else billySit(g, 1090, 1500, 1.63, { flip: 1, wag: Math.sin(t * 14) * .18, head: -.3 + Math.sin(t * 2) * .04, breath: Math.sin(t * 5) * .006 }); } }
  if (!OPT.labels) return;   // inside the game, the start screen's own names and buttons take over
  if (!PORT) fade(g, S(t, 33.8, 34.4), () => WIDE_NAMES.forEach(([s, x, y]) => say(g, s, x, y, 25)));
  if (PORT) fade(g, S(t, 33.8, 34.4), () => PHONE_NAMES.forEach(([s, x, y]) => say(g, s, x, y, 46)));   // big enough to read on an upright phone
  const l = S(t, 34.4, 35), LX = PORT ? 800 : X(497), LY = PORT ? 850 : Y(480), LP = PORT ? 52 : 25; fade(g, l, () => { const k = 1 + .14 * Math.sin((t - 34.4) * 4); g.strokeStyle = '#ffd65a'; g.lineWidth = 7; g.beginPath(); g.arc(X(497), Y(392), 42 * k, 0, 7); g.stroke(); g.font = `600 ${LP}px Fredoka, sans-serif`; g.textAlign = 'center'; const s = 'Begin at the Register of Births', w = g.measureText(s).width + LP * 1.6; g.fillStyle = '#fff8ec'; g.strokeStyle = '#ffd65a'; g.lineWidth = 4; g.beginPath(); const bh = LP * 1.76; g.roundRect ? g.roundRect(LX - w / 2, LY - bh / 2, w, bh, bh * .45) : g.rect(LX - w / 2, LY - bh / 2, w, bh); g.fill(); g.stroke(); g.fillStyle = '#2a1a10'; g.fillText(s, LX, LY + LP * .36); });
}
function sceneC(g, t) {
  if (sillState(t).tilt < .97) kitchen(g, t);
  const [x, y] = dToC(0, 0); at(g, x, y, KD, KD, 0, () => sill(g, t));
}

/* ---------- the film ---------- */
const BUF = document.createElement('canvas');
const VIG = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 44, 64, 64, 92); r.addColorStop(0, 'rgba(58,20,8,0)'); r.addColorStop(1, 'rgba(58,20,8,.34)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return c; })();
/* ---------- 0. space: the pale blue dot, and the long fall towards it ----------
   s = seconds into the fall. Everything we pass obeys one rule: it starts small beside our path, grows at a steady rate, and slides away from the middle
   as fast as it grows. That is what flying past something looks like. */
const STARS = Array.from({ length: 520 }, (_, i) => [rnd(i) * 2 - 1, rnd(i + 400) * 2 - 1, rnd(i + 800), .5 + rnd(i + 1200) ** 5 * 1.5, i % 7 === 0 ? '#ffe2b8' : i % 5 === 0 ? '#cfdcff' : '#ffffff']);
/* how big the world looks. It lingers: once it is a world and not a dot, we take a long time to arrive */
const FALL = [[0, 2.3], [3.2, 2.5], [6.4, 4], [9.2, 7.5], [12.2, 20], [15.2, 54], [18.2, 120], [21.2, 235], [23.4, 420], [25.2, 800], [26.6, 1500], [27.6, 2300]].map(([a, b]) => [a, Math.log(b)]);
const DUST = (() => { const c = document.createElement('canvas'); c.width = c.height = 160; const g = c.getContext('2d'), d = g.createImageData(160, 160); for (let i = 0; i < 25600; i++) { const v = rnd(i) * 255; d.data.set([v, v, v, 255], i * 4); } g.putImageData(d, 0, 0); return c; })();
/* what we fly past: [from, size then, until, size then], and how far off our path it lies for each unit of size, on a wide screen and on a phone */
const PASS = { moon: { t: [8.6, .03, 17, 3.6], wide: [400, 235], port: [215, 430] } };
function flyBy(g, k, s) { const { t: [a, z0, b, z1], wide, port } = PASS[k], u = (s - a) / (b - a); if (u <= 0 || u >= 1) return; const z = z0 * (z1 / z0) ** u, [x, y] = PORT ? port : wide; fade(g, S(u, 0, .22) * (1 - S(u, .93, 1)), () => at(g, 800 + x * z, 450 + y * z, z, z, 0, () => sp(g, k))); }
/* The world turns on its axis. A great solid cloud lies over Hearthmere, so nobody can see the town from out here: it is the very cloud we fall into. Its flat picture is wrapped once round a ball, then each frame looks up which spot of it every point of the disc shows.
   Two sizes, so a small world doesn't flicker. When the turn has slowed to nothing, the picture is exactly the flat one, and the sharp original takes over. */
const BALLS = [];
function makeBall(n) {
    const D = [192, 720][n], TW = [1024, 2880][n], TH = TW / 2, c = document.createElement('canvas'), f = document.createElement('canvas'); c.width = c.height = D; f.width = f.height = TH;
    const q = f.getContext('2d', { willReadFrequently: true }); q.setTransform(TH / 1000, 0, 0, TH / 1000, TH / 2, TH / 2); sp(q, 'globe'); sp(q, 'weather'); const read = () => new Uint32Array(q.getImageData(0, 0, TH, TH).data.buffer), back = read(); sp(q, 'globe'); sp(q, 'weather'); sp(q, 'cover');
    const src = read(), tex = new Uint32Array(TW * TH), half = TH / 2, col = new Int16Array(D * D), row = new Int16Array(D * D).fill(-1);
    for (let y = 0; y < TH; y++) { const la = (y + .5) / TH * Math.PI - Math.PI / 2, cl = Math.cos(la) * .994, sy = Math.floor(half + Math.sin(la) * .994 * half); for (let x = 0; x < TW; x++) tex[y * TW + x] = (Math.abs(x + .5 - TH) < half ? src : back)[sy * TH + Math.floor(half + Math.sin((x + .5) / TW * 2 * Math.PI - Math.PI) * cl * half)]; }   // the far side is the near side mirrored, so there is no seam, but the great cloud is only on this one
    for (let y = 0; y < D; y++) for (let x = 0; x < D; x++) { const X = (x + .5) / D * 2 - 1, Y = (y + .5) / D * 2 - 1; if (X * X + Y * Y > 1) continue; const la = Math.asin(Y); row[y * D + x] = Math.min(TH - 1, Math.floor((la / Math.PI + .5) * TH)); col[y * D + x] = Math.floor((Math.asin(clamp(X / Math.cos(la), -1, 1)) / (2 * Math.PI) + .5) * TW); }
    const x = c.getContext('2d'), d = x.createImageData(D, D); BALLS[n] = { c, x, d, out: new Uint32Array(d.data.buffer), tex, col, row, TW };
}
function turning(g, R, turn, px) {
  const B = BALLS[px < 90 ? 0 : 1], off = Math.round(turn / (2 * Math.PI) * B.TW) + B.TW * 2; for (let i = 0; i < B.out.length; i++) if (B.row[i] >= 0) B.out[i] = B.tex[B.row[i] * B.TW + (B.col[i] + off) % B.TW]; B.x.putImageData(B.d, 0, 0); g.drawImage(B.c, -R, -R, R * 2, R * 2);
}
function space(g, s, W, H) {
  const R = Math.exp(along(FALL, s)[0]), cx = 800, cy = 450, far = 1 - S(s, 2.4, 6), ang = PORT ? -1.08 : -.66, ux = Math.cos(ang), uy = Math.sin(ang), deep = S(s, 2.4, 5.6), near = 1 - S(s, 21.7, 24.2);
  g.imageSmoothingQuality = 'high';   // without it the moon's edge crawls while it is small
  box(g, -1500, -1500, 4600, 3900, '#05050f'); const n = g.createRadialGradient(900, 300, 100, 900, 300, 1300); n.addColorStop(0, '#100f2c'); n.addColorStop(1, 'rgba(5,5,15,0)'); g.fillStyle = n; g.fillRect(-500, -900, 2700, 2700);
  const k = 1.1 + s * .018; fade(g, .42 * near * deep, () => at(g, 800, 450, k, k, -.42, () => { g.translate(0, 170); sp(g, 'milky'); }));
  STARS.forEach(([x, y, z, r, c], i) => { const q = ((z - s * .014) % 1 + 1) % 1, f = 1 / (.28 + q), X = 800 + x * 560 * f, Y = 450 + y * 560 * f; if (PORT ? Math.abs(X - 800) > 480 : Math.abs(Y - 450) > 480) return; g.globalAlpha = near * (.12 + .88 * deep) * Math.min(1, q * 8, (1 - q) * 6) * (.45 + .3 * Math.sin(s * (1 + rnd(i + 5) * 2) + i)) * (.55 + r * .4); dot(g, X, Y, r * (.85 + f * .28), c); }); g.globalAlpha = 1;
  // first, only dust and scattered sunlight, and a speck of blue adrift in one faint beam (a nod to Voyager's "Pale Blue Dot")
  fade(g, far, () => {
    g.fillStyle = (l => { [[0, 'rgba(14,34,44,.55)'], [.45, 'rgba(38,48,72,.62)'], [1, 'rgba(112,116,156,.66)']].forEach(([p, c]) => l.addColorStop(p, c)); return l; })(g.createLinearGradient(1000, PORT ? -450 : 0, 700, PORT ? 1350 : 900)); g.fillRect(-1500, -1500, 4600, 3900);
    at(g, cx + 5, cy, 1, 1, -1.4, () => [[0, 44, .3, '226,186,170'], [-330, 120, .1, '150,190,170'], [-640, 170, .1, '190,170,200'], [430, 210, .08, '150,170,160']].forEach(([y, h, a, c]) => { const l = g.createLinearGradient(0, y - h, 0, y + h); [[0, 0], [.3, .3], [.45, .95], [.55, .95], [.7, .3], [1, 0]].forEach(([p, v]) => l.addColorStop(p, `rgba(${c},${a * v})`)); g.fillStyle = l; g.fillRect(-1900, y - h, 3800, h * 2); }));
    g.globalAlpha *= .075; const j = Math.floor(s * 10), dz = Math.max(1, W / (PORT ? 600 : 1400)); g.setTransform(dz, 0, 0, dz, -(j * 53 % 160) * dz, -(j * 97 % 160) * dz); g.fillStyle = g.createPattern(DUST, 'repeat'); g.fillRect(0, 0, 4000, 4000); });
  // the sun waits behind the world, then clears its edge
  const kk = lerp(.84, 1.2, S(s, 15.7, 21.7)), sx = cx + ux * R * kk, sy = cy + uy * R * kk, out = S(kk, .93, 1.07), size = Math.min(1, R / 130), low = S(s, 11.2, 15.2);
  if (low > 0) { glow(g, sx, sy, (190 + 330 * out) * size, `rgba(255,224,176,${(.3 + .45 * out) * low})`); fade(g, near, () => dot(g, sx, sy, 30 * size * S(kk, .84, 1.02), '#fffdf4')); }
  // the world: a dot first, then a small turning ball with a lit side, then morning
  const ball = S(R, 5, 13); fade(g, .22 + .78 * S(s, 5, 9), () => glow(g, cx, cy, Math.max(R * 1.22, 11 + R * 1.5), `rgba(120,190,255,${.5 * (1 - .4 * ball)})`));
  if (ball < 1) { const q = g.createRadialGradient(cx, cy, 0, cx, cy, R); q.addColorStop(0, '#f2faff'); q.addColorStop(1, '#9fd2f8'); dot(g, cx, cy, R, q); }
  if (ball > 0) fade(g, ball, () => {
    const z = R / 500, lit = S(s, 15.7, 21.2), left = 1 - ramp(s, 7.2, 23.8), turn = -3 * left ** 1.4, calm = S(s, 23.1, 23.7), px = R * Math.hypot(g.getTransform().a, g.getTransform().b);
    g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.clip(); g.translate(cx, cy); g.rotate(-.3 * (1 - S(s, 14.2, 23.7)));
    if (calm < 1) turning(g, R + .5, turn, px); g.scale(z, z); if (calm > 0) fade(g, calm, () => { sp(g, 'globe'); sp(g, 'weather'); sp(g, 'cover'); });
    g.restore(); g.save(); g.beginPath(); g.arc(cx, cy, R + 1, 0, 7); g.clip();
    const gx = cx + ux * R * lerp(.85, .4, lit), gy = cy + uy * R * lerp(.85, .4, lit), q = g.createRadialGradient(gx, gy, R * lerp(.35, .9, lit), gx, gy, R * lerp(1.45, 2.3, lit)); q.addColorStop(0, 'rgba(6,6,24,0)'); q.addColorStop(.55, 'rgba(6,6,24,.7)'); q.addColorStop(1, 'rgba(6,6,24,.94)'); g.fillStyle = q; g.fillRect(cx - R - 2, cy - R - 2, R * 2 + 4, R * 2 + 4);
    const w = g.createRadialGradient(sx, sy, 0, sx, sy, R * 1.1); w.addColorStop(0, `rgba(255,214,170,${.42 * out})`); w.addColorStop(1, 'rgba(255,190,140,0)'); g.fillStyle = w; g.fillRect(cx - R, cy - R, R * 2, R * 2); g.restore();
    // the air: one thin blue line round the ball, brightest where the sun is
    const e2 = Math.max(1.5, R * .045), a = g.createRadialGradient(cx, cy, R - e2 * .6, cx, cy, R + e2); [[0, 0], [.34, .5], [.42, .85], [1, 0]].forEach(([p, v]) => a.addColorStop(p, `rgba(120,190,255,${v})`)); g.save(); g.globalAlpha *= .6; dot(g, cx, cy, R + e2, a); g.restore();
    const e = g.createRadialGradient(sx, sy, 0, sx, sy, R * 1.3); e.addColorStop(0, 'rgba(255,250,235,1)'); e.addColorStop(.4, 'rgba(170,220,255,.75)'); e.addColorStop(1, 'rgba(110,180,255,0)'); g.strokeStyle = e; g.lineWidth = Math.max(.8, Math.min(5, R * .013)); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke();
  });
  if (out > 0 && near > 0) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, sx, sy, 560 * size, `rgba(255,222,176,${.24 * out * near})`); glow(g, sx, sy, 110 * size, `rgba(255,250,236,${.8 * out * near})`); at(g, sx, sy, 1, .02, 0, () => glow(g, 0, 0, 480 * size, `rgba(236,240,255,${.5 * out * near})`)); g.restore(); }
  flyBy(g, 'moon', s);
}
/* We drop into the cloud we saw from space, see nothing but cloud, and break out underneath. The near billows only ever appear inside that cloud, so no land shows through them. u runs 0 to 1; R is how big the world looks */
function clouds(g, W, H, u, R) {
  if (u <= 0 || u >= 1) return; const q = buf(W, H), far = Math.hypot(W, H) / 2, tear = ramp(u, .58, .96);
  const plain = op => { q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = op; }, hole = (x, y, r, k) => { const m = q.createRadialGradient(x, y, r * k, x, y, r); m.addColorStop(0, '#000'); m.addColorStop(.5, 'rgba(0,0,0,.6)'); m.addColorStop(1, 'rgba(0,0,0,0)'); return m; };
  const billow = (i, v, out = 0) => { if (v <= 0 || v >= 1) return; const z = .7 * Math.exp(v * 1.7); fade(q, Math.sin(Math.PI * v) ** .7, () => at(q, 800 + ((rnd(i + 70) - .5) * 620 + Math.cos(i * 1.7) * out) * z, 450 + ((rnd(i + 90) - .5) * 420 + Math.sin(i * 1.7) * out) * z, z * (i % 2 ? -1 : 1), z * (PORT ? 1.9 : 1.1), (rnd(i) - .5) * .5, () => sp(q, 'bank' + i % 2))); };
  q.save(); plain('source-over'); q.clearRect(0, 0, W, H); q.save(); look(q, W, H, HOLD); box(q, -2000, -2000, 6000, 5000, grad(q, -300, 1200, '#e9c9bd', '#f3dccb', '#dcc9cf')); for (let i = 0; i < 15; i++) billow(i, (u + .16 - i * .062) / .3); q.restore();
  if (u < .5) { q.save(); look(q, W, H, HOLD); const r = R * COVER * q.getTransform().a; q.restore(); plain('destination-in'); q.globalAlpha = S(u, 0, .24); q.fillStyle = hole(W / 2, H / 2, r * (1 + 5 * S(u, .3, .48)), .5); q.fillRect(0, 0, W, H); }
  if (tear > 0) { plain('destination-out'); q.save(); look(q, W, H, HOLD); for (let i = 0; i < 9; i++) { const a = ramp(tear, i * .045, .75 + i * .02), d = i ? 120 + rnd(i + 20) * 420 : 0, z = .25 + 1.9 * a ** 1.2; fade(q, S(a, 0, .3), () => at(q, 800 + Math.cos(i * 2.4) * d, 450 + Math.sin(i * 2.4) * d * (PORT ? 1.5 : .6), z * (i % 2 ? -1 : 1), z * (PORT ? 1.7 : 1), rnd(i) * 3, () => sp(q, 'bank' + i % 2))); } q.restore(); plain('destination-out'); fade(q, S(tear, .5, 1), () => box(q, 0, 0, W, H, '#000')); }
  plain('source-over'); look(q, W, H, HOLD); if (tear > 0) for (let i = 0; i < 4; i++) billow(i + 40, (u - .54 - i * .05) / .24, 620);   // the last rags fly past
  q.restore(); g.drawImage(BUF, 0, 0);
}
const COVER = .5;   // the solid middle of the great cloud, as a share of the world's size
const HOLD = { x: 800, y: 450, w: 1600, p: .55 };   // the camera in space stands still; the world comes to it
function draw(g, W, H, T) {
  PORT = W / H < 1; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; box(g, 0, 0, W, H, '#2a1a10');
  if (T > SEAM) scenes(g, W, H, story(T)); else { g.save(); look(g, W, H, HOLD); space(g, T, W, H); g.restore(); }
  clouds(g, W, H, ramp(T, 24.8, 30), Math.exp(along(FALL, T)[0]));
  fade(g, 1 - S(T, 0, 1.6), () => box(g, 0, 0, W, H, '#000'));
}
const buf = (W, H) => { if (BUF.width !== W || BUF.height !== H) { BUF.width = W; BUF.height = H; } return BUF.getContext('2d'); };
function scenes(g, W, H, t) {
  const cam = k => { if (k === 'C' && t < 12.3) { const b = camAt(CAM.B(PORT), t); return { x: (b.x - 536) / KR - 800, y: (b.y - 492) / KR + 60, w: b.w / KR, p: b.p }; } if (k !== 'B' || t >= 7.3) return camAt(CAM[k](PORT), t); const a = camAt(CAM.A(PORT), t); return { x: (a.x - 778) / K + 240, y: (a.y - 786) / K + 625, w: a.w / K, p: a.p }; }; // until it lands, the street rides on the island's camera
  const paint = (q, k, fn) => { q.save(); look(q, W, H, cam(k)); fn(q, t); q.restore(); };
  const shot = (k, a, fn) => { if (a >= 1) return paint(g, k, fn); if (BUF.width !== W || BUF.height !== H) { BUF.width = W; BUF.height = H; } const q = BUF.getContext('2d'); paint(q, k, fn); fade(g, a, () => g.drawImage(BUF, 0, 0)); };
  const ab = S(t, 6.6, 7.2), bc = S(t, 11.9, 12.15);
  if (ab < 1) shot('A', 1, sceneA); if (ab > 0 && bc < 1) shot('B', ab, sceneB); if (bc > 0) shot('C', bc, sceneC);
  g.drawImage(VIG, 0, 0, W, H);
}

/* the pictures are large once unpacked, so hand the memory back when the film is over */
const unload = () => { for (const k in IMG) { IMG[k].close?.(); delete IMG[k]; } window.PIEFILMART = null; BALLS.length = 0; BUF.width = BUF.height = 1; };
/* where the last picture sits on a W by H screen: pixels per unit, and the point in the middle. The start screen is 1600 units wide */
const fit = (W, H) => { const p = clamp((1.5 - W / H) / .9), vis = 1600 * lerp(1, .9, p); return { z: Math.max(W / vis, p ? 0 : H / (vis * 9 / 16)), x: 800, y: 450 }; };
return { fit, LEN: FILM, SEAM, PASS, filmAt, load: loadArt, unload, draw, OPT, depth: DEPTH, cast: CAST, passer };
})();
