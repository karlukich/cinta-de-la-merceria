// node test.js: cada nivel muestreado se gana jugando su solución con las mismas funciones que la interfaz,
// las puntadas cuadran, la generación es rápida y cada regla nueva funciona de verdad.
const E = require('./engine.js');
let fails = 0, worst = 0, worstAt = ''; const chk = (c, m) => { if (!c) { fails++; console.log('FALLO', m) } };
const seen = {};
for (const mode of ['facil', 'medio', 'dificil'])
  for (const [l, seed, daily] of [...Array.from({ length: 300 }, (_, i) => [i + 1, (i + 1) * 7919]), [301, 301 * 7919], [450, 450 * 7919], [999, 999 * 7919],
    ...(mode === 'medio' ? Array.from({ length: 300 }, (_, i) => [140, 20260101 + i * 37, true]) : [])]) { // + semillas del reto diario
    let st, t = Date.now(); try { st = E.makeLevel(l, mode, seed, daily ? E.dayNum(seed) : l) } catch (e) { chk(0, `genera ${mode} ${l} ${seed}: ${e.message}`); continue } const ms = Date.now() - t;
    if (ms > worst) { worst = ms; worstAt = `${mode} nivel ${l}` }
    // puntadas de los ovillos = puntadas que pide el dibujo, color a color
    const want = Array(E.PAL).fill(0), have = Array(E.PAL).fill(0);
    st.grid.forEach((c, i) => { if (c >= 0) want[c] += st.need[i] }); st.lanes.flat().forEach(s => have[s.c] += s.n);
    chk(want.join() === have.join(), `puntadas ${mode} ${l}`);
    chk(st.lanes.every(l => !l[0] || !l[0].hid), `primeros visibles ${mode} ${l}`);
    const s = E.clone(st); let ok = true;
    for (const a of st.solution) { const r = E.send(s, a); if (!r || r.lost) { ok = false; break } }
    chk(ok && E.won(s), `solución ${mode} ${l}`);
    const w = Math.min(10, Math.floor((l - 1) / 30)), f = seen[w] = seen[w] || {};
    f.hid = f.hid || st.lanes.flat().some(x => x.hid); f.knot = f.knot || st.need.includes(2); f.tie = f.tie || st.lanes.flat().some(x => x.tie);
    f.short = f.short || st.short; f.lock = f.lock || st.lanes.flat().some(x => x.lock); f.slots = st.slots.length; f.timer = f.timer || st.seconds > 0; f.n = Math.max(f.n || 0, st.W);
  }
// dibujos repartidos: ninguno se repite a menos de 10 niveles (ni de 10 días en el reto diario)
{ const gap = ks => { let g = 1e9; const last = {}; ks.forEach(k => { const i = E.picAt(k); if (i in last) g = Math.min(g, k - last[i]); last[i] = k }); return g };
  chk(gap(Array.from({ length: 999 }, (_, i) => i + 1)) > 10, 'dibujos sin repetir en niveles cercanos');
  chk(gap(Array.from({ length: 120 }, (_, i) => E.dayNum(20261201) + i)) > 10, 'dibujos sin repetir en días seguidos');
  chk(E.dayNum(20270101) - E.dayNum(20261231) === 1, 'días seguidos') }
// cada mundo trae su regla (y las de antes)
chk(!seen[0].hid && !seen[0].knot && !seen[0].tie && !seen[0].short && !seen[0].lock && seen[0].slots === 5 && !seen[0].timer, 'mundo 1 sin reglas extra');
chk(seen[1].hid, 'mundo 2: ovillos ocultos'); chk(seen[2].knot, 'mundo 3: nudos'); chk(seen[3].tie, 'mundo 4: parejas'); chk(seen[4].short, 'mundo 5: cinta corta');
chk(seen[5].lock, 'mundo 6: candados'); chk(seen[6].slots === 4 && seen[5].slots === 5, 'mundo 7: menos huecos'); chk(seen[7].timer && !seen[6].timer, 'mundo 8: reloj');
chk(E.levelSpec(241).n > E.levelSpec(211).n + 1, 'mundo 9: dibujos grandes');
// los modos cambian la dificultad
chk(E.levelSpec(50, 'dificil').n > E.levelSpec(50, 'facil').n && E.levelSpec(50, 'dificil').margin < E.levelSpec(50, 'facil').margin, 'modos');
for (const m of ['facil', 'medio', 'dificil']) for (let w = 1; w <= 10; w++) chk(E.levelSpec(w * 30, m).n > E.levelSpec(w * 30 - 1, m).n, `jefe más grande ${m} ${w}`);
chk(worst < 300, 'generación < 300 ms');

// reglas, en un tablero hecho a mano de 3×3
const mk = (grid, extra = {}) => ({ W: 3, H: 3, short: false, grid, need: grid.map(c => c < 0 ? 0 : 1), lanes: [[], []], slots: [null, null], rides: 0, sends: 0, ...extra });
{ // capa a capa: una vuelta solo borda lo que se ve desde fuera
  const s = mk([0, 0, 0, 0, 1, 0, 0, 0, 0]); s.lanes[0].push({ c: 1, n: 1 }); chk(E.why(s, 0) === '', 'se puede tocar');
  const r = E.send(s, 0); chk(r.rides[0].ev.length === 0 && s.slots[0] && s.slots[0].n === 1, 'el centro tapado no se borda; el ovillo espera en un hueco');
  chk(E.why(s, E.SLOT) === 'idle', 'del hueco no sale si no borda nada');
  s.lanes[1].push({ c: 0, n: 8 }); E.send(s, 1); chk(E.won({ need: s.need.filter((_, i) => i !== 4) }), 'el rojo borda todo el borde en una vuelta');
  chk(E.why(s, E.SLOT) === '' && E.send(s, E.SLOT).rides[0].ev.length === 1 && E.won(s), 'ahora sí: el centro') }
{ // nudo: necesita dos puntadas
  const s = mk([-1, -1, -1, -1, 0, -1, -1, -1, -1]); s.need[4] = 2; s.lanes[0].push({ c: 0, n: 2 });
  const r = E.send(s, 0); chk(r.rides[0].ev.length === 2 && E.won(s), 'el nudo se cierra con dos pasadas (dos lados)');
  const u = mk([-1, -1, -1, -1, 0, -1, -1, -1, -1]); u.need[4] = 2; u.lanes[0].push({ c: 0, n: 1 }); E.send(u, 0); chk(u.need[4] === 1 && !E.won(u), 'con una puntada el nudo sigue') }
{ // cinta corta: no pasa por abajo
  const s = mk([-1, 1, -1, -1, 1, -1, 1, 0, 1], { short: true }); s.lanes[0].push({ c: 0, n: 1 }); E.send(s, 0);
  chk(s.need[7] === 1, 'cinta corta: la casilla de abajo en medio no se ve');
  const f = mk([-1, 1, -1, -1, 1, -1, 1, 0, 1]); f.lanes[0].push({ c: 0, n: 1 }); E.send(f, 0); chk(f.need[7] === 0, 'cinta entera: sí se ve desde abajo'); chk(E.beltLines(3, 3, true).length === 9 && E.beltLines(3, 3, false).length === 12, 'líneas de la cinta') }
{ // parejas: salen juntas y solo si las dos están delante
  const s = mk([0, 0, 0, 1, 1, 1, 2, 2, 2]); s.lanes[0].push({ c: 0, n: 3, tie: 1 }); s.lanes[1].push({ c: 2, n: 1 }, { c: 1, n: 3, tie: 1 });
  chk(E.why(s, 0) === 'tie', 'pareja atrás: no sale'); E.send(s, 1); chk(E.why(s, 0) === '', 'pareja delante: sale');
  const r = E.send(s, 0); chk(r.rides.length === 2 && !s.lanes[0].length && !s.lanes[1].length, 'las dos suben a la cinta') }
{ // candado: se abre con vueltas que bordan
  const s = mk([0, 0, 0, 0, 0, 0, 1, 1, 1]); s.lanes[0].push({ c: 1, n: 3, lock: 1 }); s.lanes[1].push({ c: 0, n: 6 });
  chk(E.why(s, 0) === 'lock', 'cerrado'); E.send(s, 1); chk(E.why(s, 0) === '', 'abierto tras una vuelta bordando') }
{ // ocultos: se descubren al quedar delante
  const s = mk([0, 0, 0, 0, 0, 0, 0, 0, 0]); s.lanes[0].push({ c: 0, n: 4 }, { c: 0, n: 5, hid: true }); E.send(s, 0); chk(!s.lanes[0][0].hid, 'se descubre') }
{ // perder: vuelve con puntadas y no hay hueco
  const s = mk([0, 0, 0, 0, 0, 0, 0, 0, 0]); s.slots = [{ c: 1, n: 1 }]; s.lanes[0].push({ c: 1, n: 2 });
  chk(E.stuck(s), 'sin salida'); chk(E.send(s, 0).lost, 'huecos llenos') }
for (let w = 0; w < 10; w++) { const p = E.levelSpec(w * 30 + 1); console.log(`mundo ${w + 1}: lado ${p.n}, filas ${p.lanes}, huecos ${p.slots}`, p.hidden ? 'ocultos' : '', p.knots ? 'nudos' : '', p.pairs ? 'parejas' : '', p.short ? 'corta' : '', p.locks ? 'candados' : '', p.timer ? 'reloj' : '') }
console.log(`fallos: ${fails} · generación más lenta: ${worst}ms (${worstAt})`);
process.exit(fails ? 1 : 0);
