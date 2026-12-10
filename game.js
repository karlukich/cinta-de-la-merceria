// La Cinta de la Mercería: dibujo, cinta, huecos y filas de ovillos. Las reglas están en engine.js; el armazón (shell.js) pone el resto.
const GAME = (() => {
const NS = 'http://www.w3.org/2000/svg';
// cada color lleva también un símbolo, para distinguirlos sin depender solo del color
const GLYPHS = ['M0 -.13a.13 .13 0 1 0 .001 0z', 'M-.14 -.14h.28v.28h-.28z', 'M0 -.16L.15 .12H-.15z', 'M0 -.17L.17 0 0 .17-.17 0z', 'M-.16 -.04h.32v.08h-.32zM-.04 -.16h.08v.32h-.08z',
  'M-.15 -.04h.3v.08h-.3z', 'M-.04 -.16h.08v.32h-.08z', 'M-.12 -.12L.12 .12M.12 -.12L-.12 .12', 'M-.15 .1Q0 -.25 .15 .1', 'M-.15 -.08h.3M-.15 .08h.3'];
const NAMES = ['rojo', 'naranja', 'amarillo', 'verde', 'turquesa', 'azul', 'morado', 'rosa', 'marrón', 'gris'];
let st, root, colors = [], hist = [], undos = 0, usedUndo = false, sends = 0, busy = false, total = 1, raf = 0;

const ball = (sp, small) => sp.hid ? `<svg class="ball hid" viewBox="-1 -1 2 2" aria-hidden="true"><circle r=".9"/><text y=".3">?</text></svg>`
  : `<svg class="ball" viewBox="-1 -1 2 2" aria-hidden="true" style="--c:${colors[sp.c]}"><circle r=".9"/><path class="yarn" d="M-.75 -.4q.75 .5 1.5 0M-.85 .15q.85 .5 1.7 0M-.45 -.8q.25 .9 -.05 1.65"/>` +
    (small ? '' : `<path class="glyph${sp.c >= 7 ? ' st' : ''}" transform="translate(.52 -.52) scale(1.3)" d="${GLYPHS[sp.c]}"/>`) + `<text y=".3">${sp.n}</text></svg>`;
const label = sp => sp.hid ? 'ovillo oculto' : `ovillo ${NAMES[sp.c]} de ${sp.n} puntadas`;
const letter = t => String.fromCharCode(65 + (t - 1) % 26);
const LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';

// el dibujo y la cinta; las casillas recién bordadas aparecen con retraso, al paso del ovillo
function picture(fresh = {}) {
  const { W, H } = st; let cells = '';
  for (let i = 0; i < W * H; i++) { const c = st.grid[i]; if (c < 0) continue; const x = i % W, y = (i - x) / W, n = st.need[i];
    cells += `<rect class="k${n ? '' : ' d'}${i in fresh ? ' new' : ''}" x="${x}" y="${y}" width="1" height="1" fill="${colors[c]}"${i in fresh ? ` style="animation-delay:${fresh[i]}ms"` : ''}/>` +
      (n === 2 ? `<circle class="knot" cx="${x + .5}" cy="${y + .5}" r=".2"/>` : '') }
  const belt = st.short ? `<path class="belt" d="M-1 ${H + 1.6}V-1H${W + 1}V${H + 1.6}"/>` : `<rect class="belt" x="-1" y="-1" width="${W + 2}" height="${H + 2}" rx=".6"/>`;
  return `<svg class="pic" viewBox="-2 -2 ${W + 4} ${H + 4}" role="img" aria-label="Dibujo por bordar: ${st.pic}">` +
    `<defs><pattern id="cx" width="1" height="1" patternUnits="userSpaceOnUse"><path d="M.2 .2L.8 .8M.8 .2L.2 .8" stroke="rgba(255,255,255,.35)" stroke-width=".08"/></pattern></defs>` +
    belt + `<rect class="fabric" x="0" y="0" width="${W}" height="${H}"/>` + cells + `<rect x="0" y="0" width="${W}" height="${H}" fill="url(#cx)" pointer-events="none"/></svg>`;
}
function draw(fresh, hide = []) {
  const slots = st.slots.map((sp, h) => `<button class="slot" data-i="${SLOT + h}" aria-label="Hueco ${h + 1}: ${sp && !hide.includes(h) ? label(sp) : 'libre'}">${sp && !hide.includes(h) ? ball(sp) : ''}</button>`).join('');
  const lanes = st.lanes.map((l, j) => { const f = l[0], lock = f && f.lock > st.rides ? f.lock - st.rides : 0;
    return `<button class="lane${lock ? ' locked' : ''}" data-i="${j}" aria-label="Fila ${j + 1}: ${f ? label(f) : 'vacía'}${lock ? `, con candado (${lock})` : ''}${f && f.tie ? ', atado' : ''}">` +
      (f ? `<span class="front">${ball(f)}${lock ? `<span class="lock">${LOCK}${lock}</span>` : ''}${f.tie ? `<span class="tie">${letter(f.tie)}</span>` : ''}</span>` : '<span class="front none"></span>') +
      l.slice(1, 3).map(sp => `<span class="next">${ball(sp, true)}${sp.tie ? `<span class="tie">${letter(sp.tie)}</span>` : ''}</span>`).join('') +
      (l.length > 3 ? `<small>+${l.length - 3}</small>` : '') + '</button>' }).join('');
  root.innerHTML = picture(fresh) + `<div class="slots" style="--n:${st.slots.length}">${slots}</div><div class="lanes" style="--n:${st.lanes.length}">${lanes}</div>`;
}
function hud() { const left = totalNeed(st), done = Math.round(100 * (1 - left / total));
  S.hud({ progress: 1 - left / total, count: `${done}%`, badge: undos, actionOff: !undos || !hist.length }) }

// recorrido del ovillo por la cinta: un punto por línea, más la salida y la llegada
function path() {
  const { W, H } = st, P = [[-1, H + 1.6]];
  for (const [x, y, , , s] of beltLines(W, H, st.short)) P.push(s === 0 ? [-1, y + .5] : s === 1 ? [x + .5, -1] : s === 2 ? [W + 1, y + .5] : [x + .5, H + 1]);
  P.push(st.short ? [W + 1, H + 1.6] : [-1, H + 1.6]); return P;
}
// el estado ya cambió; aquí solo se enseña la vuelta (o las dos, si van atados)
function animate(res, then) {
  const P = path(), D = rideMs(st), fresh = {};
  res.rides.forEach((r, k) => r.ev.forEach(([t, i]) => { if (!st.need[i]) fresh[i] = Math.round(k * D + (t + 1) / (P.length - 1) * D) }));
  if (S.reduce) { draw(fresh); return then() }
  busy = true; draw(fresh, res.rides.map(r => r.slot));
  const svg = root.firstChild, riders = res.rides.map(r => { const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'rider'); svg.appendChild(g); return g });
  const t0 = performance.now(), shown = res.rides.map(() => -1);
  const step = now => { const T = (now - t0) / D;
    res.rides.forEach((r, k) => { const g = riders[k], u = Math.min(1, Math.max(0, T - k));
      if (T < k || T > k + 1) { g.setAttribute('opacity', '0'); return }
      const f = u * (P.length - 1), a = Math.floor(Math.min(f, P.length - 2)), e = f - a, x = P[a][0] + (P[a + 1][0] - P[a][0]) * e, y = P[a][1] + (P[a + 1][1] - P[a][1]) * e;
      const left = r.n0 - r.ev.filter(([t]) => t + 1 <= f).length;
      if (left !== shown[k]) { shown[k] = left; g.innerHTML = `<circle r=".85" fill="${colors[r.c]}"/><text y=".3">${left}</text>` }
      g.setAttribute('opacity', '1'); g.setAttribute('transform', `translate(${x} ${y})`) });
    if (T < res.rides.length) { raf = requestAnimationFrame(step); return }
    riders.forEach(g => g.remove()); busy = false; raf = 0; then() };
  raf = requestAnimationFrame(step);
}
function lose(why) {
  const t = { full: ['¡Huecos llenos!', 'A un ovillo le sobraron puntadas y no quedaba hueco libre. Usa antes los ovillos que se gastan enteros.'],
    stuck: ['¡Sin salida!', 'Ningún ovillo puede bordar sin quedarse sin hueco. Prueba otro orden.'] }[why];
  S.end(false, { why, title: t[0], sub: t[1] });
}
const WHY = { lock: 'Candado: se abre cuando su número llegue a cero (baja cada vez que un ovillo borda algo).', tie: 'Va atado: el ovillo con su misma letra también tiene que ser el primero de su fila.',
  idle: 'Ese ovillo no tiene nada que bordar ahora mismo.' };
function tap(i) {
  if (S.done || busy) return;
  const w = why(st, i);
  if (w) { if (w === 'empty') return S.sfx('soft'); S.sfx('bump'); S.buzz(30); if (w !== 'idle') S.shake(); return S.tip(WHY[w]) }
  hist.push(clone(st)); const res = send(st, i); sends++; S.sfx('go'); S.buzz(8);
  const stitched = res.rides.reduce((a, r) => a + r.ev.length, 0); S.stat('stitches', stitched);
  res.rides.forEach(r => { if (r.slot < 0 && !res.lost) S.stat('spools') });
  animate(res, () => {
    draw(); hud(); if (stitched) S.sfx('pop');
    if (won(st)) { const n0 = st.solution.length, stars = Math.max(1, (sends <= n0 ? 3 : sends <= n0 * 1.4 ? 2 : 1) - (usedUndo ? 1 : 0));
      return S.end(true, { stars, sub: `¡Has bordado ${st.pic}!` }) }
    if (res.lost) return lose('full');
    if (stuck(st)) { if (undos && hist.length) S.tip('No queda jugada: deshaz alguna o vuelve a empezar.'); else lose('stuck') }
  });
}
function undo() {
  if (!undos || !hist.length || busy || S.done) return;
  st = hist.pop(); sends--; undos--; usedUndo = true;
  S.sfx('spin'); draw(); hud(); S.tip('');
}

return {
  key: 'cinta', title: 'La Cinta de la Mercería', logo: 'La Cinta<br>de la Mercería', tagline: 'Borda dibujos eligiendo bien el orden de los ovillos',
  worldLen: WORLD_LEN, dailyLevel: 140, firstTip: 'Toca el primer ovillo de una fila: da la vuelta al dibujo y borda las casillas de su color que se ven desde fuera.',
  modeInfo: { facil: '5 deshacer', medio: '3 deshacer', dificil: '1 deshacer' },
  actionLabel: 'Deshacer', actionIcon: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
  stats: [{ key: 'stitches', label: 'puntadas bordadas' }, { key: 'spools', label: 'ovillos gastados' }],
  medals: [
    { id: 'st1k', name: 'Mil puntadas', desc: 'Borda 1.000 puntadas', ok: s => s.stitches >= 1000 },
    { id: 'st20k', name: 'Aguja de oro', desc: 'Borda 20.000 puntadas', ok: s => s.stitches >= 20000 },
    { id: 'sp300', name: 'Cesta vacía', desc: 'Gasta 300 ovillos', ok: s => s.spools >= 300 },
    { id: 'sp3k', name: 'Maestra bordadora', desc: 'Gasta 3.000 ovillos', ok: s => s.spools >= 3000 },
  ],
  skins: [
    { id: 'algodon', name: 'Algodón', colors: ['#F25C54', '#F79D45', '#F6C933', '#5DBB63', '#2CB5C0', '#4A7FE0', '#8E5BD9', '#EE6FA8', '#9C6B43', '#8C939B'], need: null },
    { id: 'lana', name: 'Lana suave', colors: ['#E88B84', '#EDB07E', '#E6CF73', '#93C99A', '#7FC6CC', '#8DAAE0', '#B49AD8', '#E9A0C3', '#BB967A', '#AEB3B9'], need: { stars: 30 } },
    { id: 'seda', name: 'Seda', colors: ['#E0245E', '#FF7F11', '#FFC300', '#14A44D', '#00A6A6', '#1D5FD0', '#7B2CBF', '#FF4D9D', '#8A4B24', '#6C757D'], need: { stars: 100 } },
    { id: 'campo', name: 'Campo', colors: ['#B8573F', '#CF8A3B', '#C7A43A', '#6F8F44', '#4A8C86', '#4E6E99', '#7A5E9E', '#B35D7E', '#7B5135', '#8B877A'], need: { medal: 'd7' } },
    { id: 'caramelo', name: 'Caramelo', colors: ['#FF6F91', '#FFA45B', '#FFE45C', '#7CE38B', '#5CE0D8', '#6FA8FF', '#C98BFF', '#FF8FD8', '#D19A6A', '#B9C0CA'], need: { medal: 'w5' } },
    { id: 'noche', name: 'Noche', colors: ['#D9480F', '#F08C00', '#FAB005', '#2B8A3E', '#0C8599', '#1864AB', '#5F3DC4', '#C2255C', '#7F4F24', '#495057'], need: { medal: 'w10' } },
  ],
  introSprite: c => `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="14" fill="${c}"/><path d="M8 14q12 8 24 0M7 23q13 8 26 0M14 7q4 14 -1 27" stroke="#fff" stroke-width="2" fill="none" opacity=".55"/></svg>`,
  build(ctx) {
    if (raf) cancelAnimationFrame(raf); raf = 0;
    st = makeLevel(ctx.level, ctx.mode, ctx.seed, ctx.daily ? dayNum(ctx.seed) : ctx.level); hist = []; sends = 0; usedUndo = false; busy = false; total = totalNeed(st);
    undos = ctx.daily ? 3 : st.spec.undos;
    ctx.el.innerHTML = '<div class="cinta"></div>'; root = ctx.el.firstChild;
    root.addEventListener('pointerup', e => { const b = e.target.closest('[data-i]'); if (b) tap(+b.dataset.i) });
    colors = S.skin().colors; draw(); hud();
    return { seconds: st.seconds };
  },
  action: undo, dbg: () => st,
  skin(k) { colors = k.colors; if (st && root && !busy) draw() },
  leave() { if (raf) cancelAnimationFrame(raf); raf = 0; busy = false },
};
})();
