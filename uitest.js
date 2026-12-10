// node uitest.js: el juego completo (armazón + juego) en el simulador de página: ganar en todos los mundos tocando ovillos,
// deshacer, candado y pareja que no salen, perder con los huecos llenos y por tiempo, reto diario, medallas y claves solo cinta.*
const load = require('../_base/harness.js');
let fails = 0; const chk = (c, m) => { if (!c) { fails++; console.log('FALLO', m) } };
const H = load(__dirname, load.preset('cinta'));
const tap = i => H.$('board').firstChild.dispatch('pointerup', { target: { closest: () => ({ dataset: { i } }) } });
const st = () => H.GAME.dbg(), E = code => H.eval(code);
function playSolution() { for (const a of st().solution) if (!H.ended()) tap(a) }
function win(level) { H.play(level); playSolution(); return H.ended() && H.endTitle() }
for (const l of [1, 31, 61, 91, 121, 151, 181, 211, 241, 271, 300, 301, 350]) { const t = win(l); chk(t && !/llenos|salida|tiempo|Casi/.test(t), `ganar nivel ${l}: ${t}`) }
chk(JSON.parse(H.store['cinta.p.Ana.max']) === 351, 'max avanza');
chk(Object.values(JSON.parse(H.store['cinta.p.Ana.stars'])).every(s => s === 3), 'la solución gana con tres estrellas');
// deshacer: vuelve todo como estaba y gasta uno
H.play(5); { const before = JSON.stringify(st().need); tap(st().solution[0]); chk(JSON.stringify(st().need) !== before, 'borda');
  const b = +H.$('hints').textContent; H.click('bAction'); chk(+H.$('hints').textContent === b - 1, 'deshacer gasta uno');
  chk(JSON.stringify(st().need) === before && JSON.stringify(st().lanes) === JSON.stringify(E('makeLevel(5, "facil", 5 * 7919)').lanes), 'deshacer restaura') }
// candado cerrado y pareja sin su compañera: tocar no hace nada
{ let found = 0; for (let l = 151; l < 180 && !found; l++) { H.play(l); const s = st(), j = s.lanes.findIndex((_, j) => E(`why(GAME.dbg(), ${j})`) === 'lock');
    if (j >= 0) { found = 1; const n = s.lanes[j].length; tap(j); chk(st().lanes[j].length === n && st().sends === 0, 'candado no sale') } } chk(found, 'hay un candado') }
{ let found = 0; for (let l = 91; l < 150 && !found; l++) { H.play(l); const s = st(), j = s.lanes.findIndex((_, j) => E(`why(GAME.dbg(), ${j})`) === 'tie');
    if (j >= 0) { found = 1; tap(j); chk(st().sends === 0, 'pareja sin compañera no sale') } } chk(found, 'hay una pareja esperando') }
// perder con los huecos llenos: apartar ovillos que no bordan nada
for (let l = 40; l < 90 && H.endTitle() !== '¡Huecos llenos!'; l++) { H.play(l);
  for (let k = 0; k < 200 && !H.ended(); k++) { const acts = E('actions(GAME.dbg())'), lanes = acts.filter(a => a < 100);
    tap(lanes.find(a => !E(`send(clone(GAME.dbg()), ${a}).rides.some(r => r.ev.length)`)) ?? lanes[0] ?? acts[0]) } }
chk(H.endTitle() === '¡Huecos llenos!', 'perder con los huecos llenos: ' + H.endTitle());
// perder por tiempo (mundo 8)
H.play(215); chk(st().seconds > 0, 'hay reloj'); H.tick(3000); chk(H.endTitle() === '¡Se acabó el tiempo!', 'perder por tiempo: ' + H.endTitle());
// reto diario y medallas
H.play(10, true); playSolution(); chk(H.ended() && JSON.parse(H.store['cinta.p.Ana.days']).length === 1, 'racha diaria');
chk(JSON.parse(H.store['cinta.p.Ana.medals']).includes('first'), 'medallas');
chk(JSON.parse(H.store['cinta.p.Ana.stats']).stitches > 0, 'estadísticas guardadas');
chk(Object.keys(H.store).every(k => (k.startsWith('cinta.') || k === 'juegos.current')), 'solo claves cinta.*');
console.log(`fallos: ${fails}`); process.exit(fails ? 1 : 0);
