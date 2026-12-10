// Motor de La Cinta de la Mercería: reglas, dibujos, generador y curva de dificultad, sin DOM (se prueba con node test.js).
// Estado: dibujo W×H; grid[i] = color (-1 = tela sin bordar que no cuenta), need[i] = puntadas que faltan (2 = nudo).
// lanes = columnas de ovillos (solo se toca el primero); slots = huecos de espera (null = libre).
// Ovillo = { c color, n puntadas, hid (se ve «?»), tie (id de pareja, 0 = suelto), lock (vueltas bordando para abrirlo) }.
// Una acción es un número: 0..K-1 = columna, 100 + h = hueco h.
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a;
  t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
const PAL = 10; // 0 rojo 1 naranja 2 amarillo 3 verde 4 turquesa 5 azul 6 morado 7 rosa 8 marrón 9 gris
const SLOT = 100;

// Líneas que recorre la cinta, en orden: izquierda (de abajo arriba), arriba, derecha y abajo (la cinta corta no pasa por abajo).
// [x, y, dx, dy, lado]: desde (x, y) se mira hacia dentro en la dirección (dx, dy).
function beltLines(W, H, short) {
  const L = [];
  for (let y = H - 1; y >= 0; y--) L.push([0, y, 1, 0, 0]);
  for (let x = 0; x < W; x++) L.push([x, 0, 0, 1, 1]);
  for (let y = 0; y < H; y++) L.push([W - 1, y, -1, 0, 2]);
  if (!short) for (let x = W - 1; x >= 0; x--) L.push([x, H - 1, 0, -1, 3]);
  return L;
}
const lines = st => st.lines || (st.lines = beltLines(st.W, st.H, st.short));
// la primera casilla sin terminar que se ve desde esa línea (de fuera hacia dentro)
function exposed(st, [x, y, dx, dy]) {
  for (; x >= 0 && y >= 0 && x < st.W && y < st.H; x += dx, y += dy) { const i = y * st.W + x; if (st.need[i] > 0) return i }
  return -1;
}
// Una vuelta del ovillo sp: en cada línea da como mucho una puntada si la casilla de fuera es de su color. Devuelve [[paso, casilla]].
function ride(st, sp) {
  const L = lines(st), ev = [];
  for (let t = 0; t < L.length && sp.n > 0; t++) { const i = exposed(st, L[t]); if (i >= 0 && st.grid[i] === sp.c) { st.need[i]--; sp.n--; ev.push([t, i]) } }
  return ev;
}
// cuántas puntadas daría ahora una vuelta de un ovillo (sin cambiar nada)
// lo que tarda en pantalla una vuelta de la cinta (el reloj la descuenta: mientras gira no se puede tocar)
const rideMs = st => Math.min(1700, 500 + 20 * (lines(st).length + 2));
const yieldOf = (st, c, n = 1e9) => ride({ ...st, need: st.need.slice() }, { c, n }).length;
const front = (st, j) => st.lanes[j] && st.lanes[j][0];
const isOpen = (st, sp) => !sp.lock || st.rides >= sp.lock;
const partner = (st, j) => { const f = front(st, j); return f && f.tie ? st.lanes.findIndex((l, k) => k !== j && l[0] && l[0].tie === f.tie) : -1 };
// por qué no se puede tocar (o '' si se puede)
function why(st, a) {
  if (a >= SLOT) { const sp = st.slots[a - SLOT]; return !sp ? 'empty' : yieldOf(st, sp.c, sp.n) ? '' : 'idle' } // del hueco solo sale si borda algo
  const f = front(st, a); if (!f) return 'empty';
  if (!isOpen(st, f)) return 'lock';
  if (!f.tie) return ''; const k = partner(st, a);
  return k < 0 ? 'tie' : isOpen(st, front(st, k)) ? '' : 'lock';
}
const canSend = (st, a) => !why(st, a);
const actions = st => [...st.lanes.keys(), ...st.slots.map((_, h) => SLOT + h)].filter(a => canSend(st, a));
// Tocar: el ovillo (y su pareja) da una vuelta; si le sobran puntadas vuelve al primer hueco libre; si no hay hueco, se pierde.
function send(st, a) {
  if (!canSend(st, a)) return null;
  let out;
  if (a >= SLOT) { out = [st.slots[a - SLOT]]; st.slots[a - SLOT] = null }
  else { const k = partner(st, a); out = [st.lanes[a].shift()]; if (k >= 0) out.push(st.lanes[k].shift()) }
  const rides = []; let lost = false;
  for (const sp of out) {
    sp.tie = 0; sp.hid = false; sp.lock = 0; const n0 = sp.n, ev = ride(st, sp); if (ev.length) st.rides++;
    let slot = -1; if (sp.n > 0) { slot = st.slots.indexOf(null); if (slot < 0) lost = true; else st.slots[slot] = sp }
    rides.push({ c: sp.c, n0, ev, slot, from: a });
  }
  st.sends++; revealFronts(st); if (lost) st.lost = true;
  return { rides, lost };
}
const revealFronts = st => st.lanes.forEach(l => { if (l[0]) l[0].hid = false });
const won = st => st.need.every(n => !n);
const freeSlots = st => st.slots.filter(s => !s).length;
const clone = st => ({ ...st, need: st.need.slice(), lanes: st.lanes.map(l => l.map(s => ({ ...s }))), slots: st.slots.map(s => s && { ...s }) });
// sin salida: ningún toque evita perder (un ovillo apartado necesita hueco libre)
const stuck = st => !won(st) && !actions(st).some(a => !send(clone(st), a).lost);
const totalNeed = st => st.need.reduce((a, n) => a + n, 0);

// ---- Dibujos de punto de cruz, generados en (u, v) ∈ [0,1]² y muestreados en el centro de cada casilla ----
const inC = (cx, cy, r) => (u, v) => (u - cx) ** 2 + (v - cy) ** 2 <= r * r;
const inE = (cx, cy, rx, ry) => (u, v) => ((u - cx) / rx) ** 2 + ((v - cy) / ry) ** 2 <= 1;
const inR = (x0, y0, x1, y1) => (u, v) => u >= x0 && u <= x1 && v >= y0 && v <= y1;
const inT = (...p) => (u, v) => { const d = (i, j) => (p[2 * j] - p[2 * i]) * (v - p[2 * i + 1]) - (p[2 * j + 1] - p[2 * i + 1]) * (u - p[2 * i]);
  const a = d(0, 1), b = d(1, 2), c = d(2, 0); return (a >= 0 && b >= 0 && c >= 0) || (a <= 0 && b <= 0 && c <= 0) };
const inP = (...p) => (u, v) => { let ins = false; // punto dentro de un polígono [x0, y0, x1, y1, …]
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > v) !== (p[j + 1] > v) && u < (p[j] - p[i]) * (v - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) ins = !ins; return ins };
const not = f => (u, v) => !f(u, v);
const any = (...f) => (u, v) => f.some(g => g(u, v));
const both = (f, g) => (u, v) => f(u, v) && g(u, v);
const heart = s => (u, v) => { const x = (u - .5) / s, y = (.44 - v) / s; return (x * x + y * y - 1) ** 3 - x * x * y ** 3 <= 0 };
const ring = (u, v) => { const d = Math.hypot(u - .5, v - .5), a = Math.atan2(v - .5, u - .5); return d >= .28 && d <= .46 && Math.floor((a + Math.PI) / (Math.PI / 6)) % 2 === 0 };
const STAR = inP(0.500, 0.110, 0.612, 0.396, 0.918, 0.414, 0.681, 0.609, 0.759, 0.906, 0.500, 0.740, 0.241, 0.906, 0.319, 0.609, 0.082, 0.414, 0.388, 0.396);
const SKY = [4, 5], LIGHT = [4, 5, 3, 9];
// { name, bg: colores posibles del fondo, roles: { papel: colores posibles }, layers: [[papel, forma]] (las últimas encima) }
const PICS = [
  { name: 'una flor', bg: SKY, roles: { petal: [0, 7, 6, 2, 1], mid: [2, 1, 8], stem: [3] },
    layers: [['stem', any(inR(.45, .5, .55, 1), inE(.33, .78, .15, .07), inE(.67, .7, .15, .07))],
      ['petal', any(...[0, 1, 2, 3, 4, 5].map(k => inC(.5 + .17 * Math.cos(k * Math.PI / 3), .36 + .17 * Math.sin(k * Math.PI / 3), .13)))], ['mid', inC(.5, .36, .1)]] },
  { name: 'una manzana', bg: LIGHT, roles: { body: [0, 3, 2], stem: [8], leaf: [3, 1] },
    layers: [['body', any(inC(.38, .58, .27), inC(.62, .58, .27), inC(.5, .7, .25))], ['stem', inR(.46, .1, .54, .36)], ['leaf', inE(.66, .23, .15, .07)]] },
  { name: 'una casita', bg: SKY, roles: { grass: [3], wall: [2, 1, 7, 9], roof: [0, 8, 6], door: [8, 5], win: [4, 2], sun: [2, 1] },
    layers: [['sun', inC(.85, .15, .1)], ['grass', inR(0, .86, 1, 1)], ['wall', inR(.2, .48, .8, .86)], ['roof', inT(.08, .5, .5, .12, .92, .5)],
      ['door', inR(.42, .64, .58, .86)], ['win', any(inR(.25, .56, .37, .68), inR(.63, .56, .75, .68))]] },
  { name: 'un gato', bg: [3, 4, 5, 7], roles: { head: [1, 9, 8, 2], eye: [3, 5], nose: [7, 0] },
    layers: [['head', any(inC(.5, .58, .3), inT(.2, .5, .26, .1, .48, .32), inT(.8, .5, .74, .1, .52, .32))],
      ['eye', any(inC(.38, .54, .065), inC(.62, .54, .065))], ['nose', inT(.43, .66, .57, .66, .5, .75)]] },
  { name: 'un pez', bg: SKY, roles: { body: [1, 2, 0, 7], fin: [2, 0, 6], eye: [9, 8] },
    layers: [['fin', inT(.66, .5, .95, .24, .95, .76)], ['body', inE(.43, .5, .31, .21)], ['fin', both(inR(.42, 0, .5, 1), inE(.43, .5, .31, .21))], ['eye', inC(.25, .45, .055)]] },
  { name: 'una seta', bg: [4, 5, 9], roles: { cap: [0, 1, 8], dot: [2, 9], stem: [9, 2, 8], grass: [3] },
    layers: [['grass', inR(0, .86, 1, 1)], ['stem', inR(.37, .48, .63, .88)], ['cap', both(inE(.5, .52, .44, .36), (u, v) => v <= .52)],
      ['dot', any(inC(.35, .36, .07), inC(.62, .3, .07), inC(.5, .46, .055), inC(.2, .46, .05), inC(.8, .45, .05))]] },
  { name: 'un corazón', bg: [4, 2, 9, 3], roles: { out: [0, 7, 6], mid: [7, 0, 1] }, layers: [['out', heart(.37)], ['mid', heart(.19)]] },
  { name: 'un sol', bg: SKY, roles: { sun: [2, 1], ray: [1, 0, 2], eye: [8], cheek: [0, 7] },
    layers: [['ray', ring], ['sun', inC(.5, .5, .24)], ['eye', any(inC(.42, .45, .04), inC(.58, .45, .04))], ['cheek', any(inC(.36, .56, .04), inC(.64, .56, .04))]] },
  { name: 'un árbol', bg: SKY, roles: { trunk: [8], crown: [3], fruit: [0, 2, 1], grass: [3, 1, 8] },
    layers: [['grass', inR(0, .9, 1, 1)], ['trunk', inR(.42, .52, .58, .9)], ['crown', any(inC(.5, .34, .23), inC(.3, .46, .18), inC(.7, .46, .18))],
      ['fruit', any(inC(.4, .28, .05), inC(.62, .38, .05), inC(.44, .5, .05), inC(.72, .27, .05), inC(.24, .44, .05))]] },
  { name: 'un pollito', bg: [4, 5, 3], roles: { body: [2], beak: [1, 0], eye: [8, 9] },
    layers: [['beak', any(inR(.41, .84, .46, .96), inR(.54, .84, .59, .96))], ['body', any(inC(.5, .62, .26), inC(.52, .32, .18))],
      ['beak', inT(.66, .28, .66, .38, .8, .33)], ['eye', inC(.57, .28, .045)]] },
  { name: 'una fresa', bg: [4, 9, 2], roles: { body: [0, 7], seed: [2, 9], leaf: [3] },
    layers: [['body', any(inT(.16, .38, .84, .38, .5, .94), inE(.5, .4, .34, .17))],
      ['seed', both(any(inT(.16, .38, .84, .38, .5, .94), inE(.5, .4, .34, .17)), (u, v) => v > .36 && (Math.round(u * 9) + 2 * Math.round(v * 9)) % 4 === 0)],
      ['leaf', any(inE(.5, .25, .24, .07), inR(.47, .06, .53, .26))]] },
  { name: 'un barco', bg: [4], roles: { sea: [5], hull: [8, 0], sail: [9, 2], flag: [0, 7] },
    layers: [['sea', inR(0, .8, 1, 1)], ['hull', any(inR(.24, .64, .76, .78), inT(.1, .64, .24, .64, .24, .78), inT(.76, .64, .9, .64, .76, .78), inR(.47, .16, .53, .64))],
      ['sail', any(inT(.55, .2, .55, .6, .84, .6), inT(.45, .28, .45, .6, .2, .6))], ['flag', inT(.53, .1, .53, .2, .66, .15)]] },
  { name: 'una mariposa', bg: [3, 4, 2], roles: { wing: [6, 7, 1, 5], spot: [2, 0, 9], body: [8] },
    layers: [['wing', any(inE(.3, .36, .2, .17), inE(.7, .36, .2, .17), inE(.35, .67, .15, .14), inE(.65, .67, .15, .14))],
      ['spot', any(inC(.28, .34, .07), inC(.72, .34, .07), inC(.34, .68, .05), inC(.66, .68, .05))], ['body', inE(.5, .5, .055, .32)]] },
  { name: 'una estrella', bg: [5, 6, 4], roles: { star: [2, 1], mid: [1, 0, 9] }, layers: [['star', STAR], ['mid', inC(.5, .55, .1)]] },
  { name: 'una luna', bg: [5, 6], roles: { moon: [2, 9, 1], star: [9, 2, 4] },
    layers: [['moon', both(inC(.45, .5, .38), not(inC(.64, .4, .3)))], ['star', any(inC(.78, .2, .06), inC(.86, .62, .05), inC(.6, .84, .05))]] },
  { name: 'un paraguas', bg: [4, 9, 3], roles: { top: [0, 6, 7, 5], tip: [2, 9], stick: [8] },
    layers: [['top', both(inE(.5, .5, .44, .38), (u, v) => v <= .5)], ['tip', inR(.46, .06, .54, .16)],
      ['stick', any(inR(.43, .5, .57, .9), inR(.25, .8, .57, .9), inR(.25, .66, .37, .9))]] },
  { name: 'un globo', bg: [4, 9, 2], roles: { ball: [0, 7, 6, 1, 5], shine: [9, 2], cord: [8] },
    layers: [['cord', inR(.43, .68, .57, 1)], ['ball', any(inE(.5, .36, .32, .33), inT(.42, .74, .58, .74, .5, .66))], ['shine', inC(.38, .26, .06)]] },
  { name: 'una taza', bg: [4, 2, 3], roles: { cup: [5, 0, 7, 6], drink: [8], plate: [9, 2], spot: [9, 2, 1] },
    layers: [['plate', inR(.1, .84, .9, .94)], ['cup', any(inR(.2, .36, .7, .84), both(inC(.72, .58, .17), not(inC(.72, .58, .08))))],
      ['drink', inR(.2, .36, .7, .5)], ['spot', inC(.44, .64, .08)]] },
  { name: 'unas cerezas', bg: [4, 9, 2], roles: { fruit: [0, 7], stem: [8], leaf: [3] },
    layers: [['stem', any(inT(.25, .62, .4, .62, .55, .1), inT(.6, .62, .75, .62, .55, .1))], ['leaf', inE(.7, .16, .17, .08)],
      ['fruit', any(inC(.32, .68, .17), inC(.7, .7, .17))]] },
  { name: 'un caracol', bg: [4, 9, 2], roles: { shell: [1, 8, 7, 6], curl: [2, 9, 0], body: [9, 2, 1], grass: [3] },
    layers: [['grass', inR(0, .9, 1, 1)], ['body', any(inR(.1, .74, .9, .9), inC(.18, .66, .1), inR(.1, .38, .18, .6), inR(.24, .38, .32, .6))],
      ['shell', inC(.58, .52, .27)], ['curl', both(inC(.58, .52, .16), not(inC(.58, .52, .07)))]] },
];
// orden de los dibujos: nunca uno de los últimos GAP y, entre los demás, el menos visto (así todos salen por igual)
const GAP = 10, picSeq = [], picUsed = PICS.map(() => 0), picRng = rng(20261210);
function picAt(k) {
  while (picSeq.length <= k) { const recent = picSeq.slice(-GAP), ok = PICS.map((_, i) => i).filter(i => !recent.includes(i)), m = Math.min(...ok.map(i => picUsed[i])), best = ok.filter(i => picUsed[i] === m);
    const i = best[Math.floor(picRng() * best.length)]; picSeq.push(i); picUsed[i]++ }
  return picSeq[k];
}
// el reto diario usa la semilla AAAAMMDD; días seguidos = posiciones seguidas en el orden de dibujos
const dayNum = s => Math.round(Date.UTC(Math.floor(s / 10000), Math.floor(s / 100) % 100 - 1, s % 100) / 864e5);
// pinta el dibujo en W×H; cada papel recibe un color distinto
function paint(pic, W, H, r, withBg) {
  const used = new Set(), col = {}, pickFrom = list => { const ok = list.filter(c => !used.has(c)), from = ok.length ? ok : [...Array(PAL).keys()].filter(c => !used.has(c));
    const c = from[Math.floor(r() * from.length)]; used.add(c); return c };
  for (const k in pic.roles) col[k] = pickFrom(pic.roles[k]);
  const bg = withBg ? pickFrom(pic.bg) : -1, grid = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = (x + .5) / W, v = (y + .5) / H; let c = bg;
    for (const [role, f] of pic.layers) if (f(u, v)) c = col[role]; grid.push(c) }
  return grid;
}

// ---- Generador: se juega hacia delante y el orden en que se crean los ovillos es la solución ----
// p: { n (lado), lanes, slots, margin (huecos que la solución deja libres), smin, smax, bg, hidden, knots, pairs, short, locks }
function generate(p, seed) {
  const r = rng(seed), pic = PICS[p.pic ?? Math.floor(r() * PICS.length)], W = p.n, H = p.n;
  const grid = paint(pic, W, H, r, r() < p.bg), need = grid.map(c => c < 0 ? 0 : 1);
  if (p.knots) grid.forEach((c, i) => { if (c >= 0 && r() < p.knots) need[i] = 2 });
  const st = { W, H, short: !!p.short, grid, need, lanes: Array.from({ length: p.lanes }, () => []), slots: Array(p.slots).fill(null), rides: 0, sends: 0, pic: pic.name };
  const sim = clone(st), left = Array(PAL).fill(0), sol = [], cap = p.slots - p.margin, pick = a => a[Math.floor(r() * a.length)];
  grid.forEach((c, i) => { if (c >= 0) left[c] += need[i] });
  let tie = 0;
  // un ovillo nuevo de color c: a veces trae más puntadas de las que borda en una vuelta (le toca esperar en un hueco)
  const size = (s, c, room) => { const y = yieldOf(s, c); let n = Math.min(left[c], p.smin + Math.floor(r() * (p.smax - p.smin + 1)));
    if (n > y && room <= 0) n = y; left[c] -= n; return { n, extra: n > y } };
  const place = (j, sp) => { st.lanes[j].push({ ...sp }); sim.lanes[j].push({ ...sp }) };
  for (let guard = 0; !won(sim) && guard < 5000; guard++) {
    const room = cap - (p.slots - freeSlots(sim));
    const fromSlot = sim.slots.map((_, h) => SLOT + h).filter(a => canSend(sim, a));
    const fresh = [...Array(PAL).keys()].filter(c => left[c] > 0 && yieldOf(sim, c) > 0);
    if (fromSlot.length && (r() < .5 || !fresh.length)) { const a = pick(fromSlot); send(sim, a); sol.push(a); continue }
    if (!fresh.length) throw new Error('generador sin salida');
    const low = st.lanes.reduce((m, l, k) => l.length < st.lanes[m].length ? k : m, 0), j = r() < .5 ? low : Math.floor(r() * p.lanes), c1 = pick(fresh), hid = () => r() < p.hidden;
    if (p.pairs && p.lanes > 1 && fresh.length > 1 && r() < p.pairs) {
      const a = size(sim, c1, room - 1), t = clone(sim); ride(t, { c: c1, n: a.n });
      const c2 = pick(fresh.filter(c => c !== c1));
      if (yieldOf(t, c2) > 0) { const b = size(t, c2, room - (a.extra ? 1 : 0)), k = (j + 1 + Math.floor(r() * (p.lanes - 1))) % p.lanes; tie++;
        place(j, { c: c1, n: a.n, hid: hid(), tie, lock: 0 }); place(k, { c: c2, n: b.n, hid: hid(), tie, lock: 0 }); send(sim, j); sol.push(j); continue }
      left[c1] += a.n; // la pareja no sale: se deshace el primero
    }
    const lock = p.locks && sim.rides >= 3 && r() < p.locks ? sim.rides - Math.floor(r() * 3) : 0;
    place(j, { c: c1, n: size(sim, c1, room).n, hid: hid(), tie: 0, lock }); send(sim, j); sol.push(j);
  }
  if (!won(sim)) throw new Error('generador sin terminar');
  revealFronts(st); st.solution = sol; return st;
}

// Curva de dificultad: el mundo decide qué reglas hay; el modo desplaza la dificultad y fija ayudas y márgenes.
const WORLD_LEN = 30;
const MECH_AT = { hidden: 1, knots: 2, pairs: 3, short: 4, locks: 5, fewSlots: 6, timer: 7, big: 8 };
const MODE_TUNE = { facil: { off: 0, undos: 5, margin: 2, sec: 7 }, medio: { off: 20, undos: 3, margin: 1, sec: 5 }, dificil: { off: 45, undos: 1, margin: 0, sec: 4 } };
function levelSpec(l, mode = 'facil') {
  const M = MODE_TUNE[mode] || MODE_TUNE.facil, w = Math.floor((l - 1) / WORLD_LEN), boss = (l - 1) % WORLD_LEN === WORLD_LEN - 1, d = l + M.off, has = m => w >= MECH_AT[m];
  const n = Math.min(7 + Math.floor(d / 30) + (has('big') ? 2 : 0), 16) + (boss ? 2 : 0), slots = has('fewSlots') ? 4 : 5;
  return { n, lanes: Math.min(2 + (d >= 30) + (d >= 110) + (boss ? 1 : 0), 5), slots, margin: Math.min(M.margin, slots - 2),
    smin: 2, smax: Math.min(4 + Math.floor(d / 12), 20), bg: d < 15 ? .3 : .7,
    hidden: has('hidden') ? .3 + .3 * Math.min(1, d / 300) : 0, knots: has('knots') ? .08 + .1 * Math.min(1, d / 300) : 0,
    pairs: has('pairs') ? .25 : 0, short: has('short') && (l % 3 !== 0 || boss), locks: has('locks') ? .15 : 0, timer: has('timer'),
    undos: Math.max(0, M.undos - Math.floor(Math.min(w, 9) / 4)), sec: M.sec, world: w, boss };
}
// k = posición en el orden de dibujos (el nivel, o el día en el reto diario)
function makeLevel(l, mode, seed, k = l) {
  const p = { ...levelSpec(l, mode), pic: picAt(k) }, st = generate(p, seed);
  st.spec = p; const rides = st.solution.length + st.lanes.flat().filter(s => s.tie).length / 2;
  st.seconds = p.timer ? Math.ceil(st.solution.length * p.sec + rides * rideMs(st) / 1000) + 25 : 0;
  return st;
}
if (typeof module !== 'undefined') module.exports = { rng, rideMs, PAL, SLOT, PICS, beltLines, exposed, ride, yieldOf, why, canSend, actions, send, won, stuck, clone, freeSlots, totalNeed, partner, paint, generate, levelSpec, makeLevel, picAt, dayNum, WORLD_LEN, MECH_AT, MODE_TUNE };
