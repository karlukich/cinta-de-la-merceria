// Historia de La Cinta de la Mercería: 10 mundos y un final sin fin. Una sola lista para que nada se desalinee.
// news = la regla nueva del mundo (existe en engine.js: MECH_AT), tip = cómo se juega esa regla.
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const YARN = c => `<circle r="11" fill="${c}"/><path d="M-9 -5 q9 6 18 0 M-10 2 q10 6 20 0 M-6 -9 q2 10 -1 19" stroke="#fff" stroke-width="1.6" fill="none" opacity=".55"/>`;
const SPOOL = c => `<rect x="-9" y="-13" width="18" height="4" rx="1.5" fill="#B5835A"/><rect x="-9" y="9" width="18" height="4" rx="1.5" fill="#B5835A"/><rect x="-6" y="-9" width="12" height="18" fill="${c}"/>`;
const BUTTON = c => `<circle r="9" fill="${c}"/><circle r="6.5" fill="none" stroke="#fff" stroke-width="1" opacity=".6"/>${range(4, i => `<circle cx="${i % 2 ? 2.2 : -2.2}" cy="${i < 2 ? -2.2 : 2.2}" r="1.2" fill="#fff"/>`)}`;
const NEEDLE = `<path d="M-14 12 L12 -12" stroke="#ADB5BD" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="10" cy="-10" rx="1.4" ry="3" transform="rotate(45 10 -10)" fill="#fff"/><path d="M10 -10 q8 10 -2 20" stroke="var(--t2)" stroke-width="1.6" fill="none"/>`;
const SCISSORS = `<circle cx="-7" cy="8" r="4.5" fill="none" stroke="var(--t2)" stroke-width="2.4"/><circle cx="7" cy="8" r="4.5" fill="none" stroke="var(--t2)" stroke-width="2.4"/><path d="M-4 5 L6 -14 M4 5 L-6 -14" stroke="#ADB5BD" stroke-width="2.4" stroke-linecap="round"/>`;
const hills = (a, b) => `<path d="M0 118 Q100 82 200 110 T400 100 V160 H0Z" fill="${a}"/><path d="M0 138 Q120 112 260 134 T400 128 V160 H0Z" fill="${b}"/>`;
const floor = c => `<path d="M0 132 H400 V160 H0z" fill="${c}"/>`;
const bunting = y => `<path d="M0 ${y} Q200 ${y + 24} 400 ${y}" stroke="#fff" stroke-width="1.5" fill="none"/>` + range(11, i => { const x = 18 + i * 36, yy = y + 24 * (1 - ((x - 200) / 200) ** 2) * .5 + 2;
  return `<path d="M${x - 8} ${yy} h16 l-8 13z" fill="${['#FF6B6B', '#FFD43B', '#4C8DFF', '#51CF66', '#F06595'][i % 5]}"/>` });

const WORLD_DATA = [
  { name: 'La Mercería', c: '#F06595', theme: ['#F06595', '#FFD43B', '#845EF7'], news: 'lo básico',
    intro: 'Doña Remedios tiene la mercería más bonita del pueblo, pero esta noche el gato Pelusa ha enredado todos los ovillos. Dedalina, el dedal de la tienda, te pide ayuda para bordar los encargos. Toca el primer ovillo de una fila: sube a la cinta, da la vuelta al dibujo y borda las casillas de su color que se ven desde fuera. Si le sobran puntadas, espera en un hueco; si no queda hueco libre, se pierde la partida.',
    tip: 'Si a un ovillo le sobran puntadas, espera en un hueco. Que no se llenen todos.',
    mid: 'Los primeros bordados ya cuelgan del escaparate. Doña Remedios aplaude: «Borda primero lo de fuera: lo de dentro se ve cuando lo de fuera ya está hecho».',
    outro: 'Encargos terminados. Junto a la escalera del desván hay pelos de gato y un rastro de lana…',
    scene: () => floor('color-mix(in srgb, var(--t1) 40%, #8B5A2B)') + `<rect x="40" y="30" width="320" height="84" rx="8" fill="#fff" opacity=".8"/>` + range(8, i => `<g transform="translate(${70 + i * 37} ${i % 2 ? 60 : 88})">${YARN(['#FF6B6B', '#FFD43B', '#4C8DFF', '#51CF66', '#F06595', '#845EF7', '#FF922B', '#22B8CF'][i])}</g>`),
    decos: [YARN('var(--t1)'), SPOOL('var(--t2)'), BUTTON('var(--t3)'), NEEDLE],
    landmark: ['El mostrador', `<rect x="-22" y="-2" width="44" height="20" rx="3" fill="#B5835A"/><rect x="-24" y="-6" width="48" height="6" rx="2" fill="#8B5A2B"/><g transform="translate(-10 -14) scale(.7)">${YARN('#F06595')}</g><g transform="translate(10 -14) scale(.7)">${SPOOL('#4C8DFF')}</g>`] },
  { name: 'El Desván a Oscuras', c: '#845EF7', theme: ['#845EF7', '#B197FC', '#5C3B28'], news: 'ovillos ocultos «?»',
    intro: 'En el desván apenas hay luz. Algunos ovillos se ven con un «?»: no sabrás su color ni sus puntadas hasta que queden los primeros de su fila.',
    mid: 'Dedalina enciende una vela: «Detrás de cada interrogante hay un ovillo normal. Si dudas, deja sitio en los huecos».',
    outro: 'Entre cajas viejas aparece una red de pescar llena de nudos. Huele a mar.',
    tip: 'Los ovillos con «?» se descubren al quedar los primeros de su fila.',
    scene: () => `<path d="M0 60 L200 0 L400 60 V160 H0Z" fill="color-mix(in srgb, var(--t1) 35%, #2a1a3a)"/>` + floor('#5C3B28') + range(5, i => `<rect x="${30 + i * 75}" y="${96 - (i % 2) * 14}" width="${40 + (i % 3) * 8}" height="${36 + (i % 2) * 14}" fill="#8B5A2B" stroke="#5C3B28" stroke-width="2"/>`) + `<circle cx="200" cy="40" r="10" fill="#FFE066" opacity=".8"/>`,
    decos: [`<text y="7" text-anchor="middle" font-size="20" font-weight="800" fill="var(--t2)">?</text>`, YARN('#868E96'), `<rect x="-10" y="-8" width="20" height="16" fill="#8B5A2B"/><path d="M-10 -8 h20" stroke="#5C3B28" stroke-width="2"/>`, `<circle r="7" fill="#FFE066" opacity=".3"/><circle r="2.6" fill="#FFE066"/>`],
    landmark: ['El baúl', `<rect x="-18" y="-6" width="36" height="22" rx="3" fill="#8B5A2B"/><path d="M-18 -6 a18 10 0 0 1 36 0" fill="#A0522D"/><rect x="-3" y="-2" width="6" height="7" fill="#FFD43B"/>`] },
  { name: 'El Puerto de los Nudos', c: '#4C8DFF', theme: ['#4C8DFF', '#99E9F2', '#FFFFFF'], news: 'casillas con nudo',
    intro: 'Los marineros bordan las velas con hilo grueso. Las casillas con nudo (un puntito en el centro) necesitan dos puntadas de su color: con una sola no se terminan.',
    mid: 'Un viejo marinero te enseña su pañuelo: «Un nudo bien hecho aguanta cualquier tormenta. Aquí los ovillos grandes valen oro».',
    outro: 'Un barco trae una invitación: ¡hay boda en el pueblo y hacen falta manteles bordados!',
    tip: 'Las casillas con un puntito en el centro son nudos: necesitan dos puntadas.',
    scene: () => `<rect y="104" width="400" height="56" fill="var(--t1)"/>` + range(6, i => `<path d="M${i * 70 - 10} ${118 + (i % 2) * 8} q15 -8 30 0" stroke="#fff" stroke-width="2" fill="none"/>`) + `<g transform="translate(250 70)"><path d="M-40 30 h80 l-12 16 h-56z" fill="#8B5A2B"/><path d="M0 28 V-40" stroke="#5C3B28" stroke-width="3"/><path d="M3 -36 L3 22 L40 22z" fill="#fff"/></g>`,
    decos: [`<circle r="8" fill="none" stroke="#B5835A" stroke-width="3"/><path d="M-12 0 h24" stroke="#B5835A" stroke-width="3"/>`, `<path d="M0 -12 V10 M-9 4 q9 12 18 0 M-5 -8 h10" stroke="var(--t2)" stroke-width="3" fill="none" stroke-linecap="round"/>`, YARN('var(--t1)'), BUTTON('#fff')],
    landmark: ['El faro', `<path d="M-8 18 L-5 -16 H5 L8 18z" fill="#fff"/><rect x="-5" y="-6" width="10" height="5" fill="#FF6B6B"/><rect x="-5" y="6" width="10" height="5" fill="#FF6B6B"/><path d="M-7 -16 L0 -24 L7 -16z" fill="#FF6B6B"/>`] },
  { name: 'La Boda del Pueblo', c: '#FF8FAB', theme: ['#FF8FAB', '#FFF0F6', '#51CF66'], news: 'ovillos atados por parejas',
    intro: 'En la boda todo va de dos en dos. Algunos ovillos van atados: llevan la misma letra y solo salen cuando los dos son los primeros de su fila. Al tocar uno, suben juntos a la cinta, uno detrás del otro.',
    mid: 'Los novios bailan sobre el mantel bordado. Pelusa asoma bajo la mesa con un lazo en la boca.',
    outro: 'Pelusa huye con el lazo hacia el río. Al otro lado solo hay un puente estrecho.',
    tip: 'Los ovillos con la misma letra van atados: deja a los dos los primeros de su fila.',
    scene: () => hills('var(--t3)', 'color-mix(in srgb, var(--t3) 70%, #1b4d1b)') + bunting(30) + `<rect x="110" y="96" width="180" height="10" fill="#fff"/><path d="M120 106 v24 M280 106 v24" stroke="#8B5A2B" stroke-width="4"/>`,
    decos: [`<path d="M0 0 l-12 -8 v16z M0 0 l12 -8 v16z" fill="var(--t1)"/><circle r="3" fill="var(--t1)"/>`, `<circle cx="-5" r="7" fill="none" stroke="#FFD43B" stroke-width="2.5"/><circle cx="5" r="7" fill="none" stroke="#FFD43B" stroke-width="2.5"/>`, YARN('var(--t1)'), BUTTON('var(--t1)')],
    landmark: ['La tarta', `<rect x="-16" y="4" width="32" height="14" rx="2" fill="#fff"/><rect x="-11" y="-8" width="22" height="12" rx="2" fill="#FFF0F6"/><rect x="-6" y="-18" width="12" height="10" rx="2" fill="#fff"/><circle cy="-21" r="3" fill="#FF6B6B"/>`] },
  { name: 'El Puente Estrecho', c: '#20C997', theme: ['#20C997', '#8B5A2B', '#74C0FC'], news: 'cinta más corta',
    intro: 'Para cruzar el puente, la cinta se ha quedado corta: en muchos niveles ya no pasa por debajo del dibujo. Lo de abajo solo se borda desde los lados.',
    mid: 'Desde el puente ves a Pelusa jugando con un ovillo en la otra orilla. No parece malo: parece aburrido.',
    outro: 'Al final del puente hay un castillo con la puerta llena de candados.',
    tip: 'Ahora la cinta no siempre pasa por debajo del dibujo.',
    scene: () => `<rect y="110" width="400" height="50" fill="var(--t3)"/><path d="M0 90 Q200 60 400 90 V100 Q200 70 0 100z" fill="var(--t2)"/>` + range(9, i => `<path d="M${i * 50} ${88 - 22 * Math.sin(Math.PI * i / 8)} V112" stroke="var(--t2)" stroke-width="4"/>`) + hills('transparent', 'var(--t1)'),
    decos: [YARN('var(--t1)'), `<path d="M-14 6 Q0 -10 14 6" stroke="var(--t2)" stroke-width="4" fill="none"/>`, SPOOL('var(--t3)'), `<path d="M-10 0 q5 -6 10 0 t10 0" stroke="#fff" stroke-width="2.5" fill="none"/>`],
    landmark: ['El puente', `<path d="M-24 10 Q0 -12 24 10" stroke="#8B5A2B" stroke-width="5" fill="none"/><path d="M-24 10 h48" stroke="#8B5A2B" stroke-width="3"/>`] },
  { name: 'El Castillo de los Candados', c: '#868E96', theme: ['#ADB5BD', '#FFD43B', '#495057'], news: 'ovillos con candado',
    intro: 'En el castillo guardan los hilos de oro bajo llave. Un ovillo con candado no sale hasta que el número del candado llegue a cero: baja uno cada vez que un ovillo da una vuelta y borda algo.',
    mid: 'La reina del castillo te enseña su capa: «Paciencia: los candados se abren solos si sigues bordando».',
    outro: 'La reina te regala una llave diminuta. «Es de una casita de muñecas», dice, «y allí casi no hay sitio».',
    tip: 'El número del candado baja cada vez que un ovillo borda algo. A cero, se abre.',
    scene: () => hills('color-mix(in srgb, var(--t1) 60%, #2F9E44)', 'color-mix(in srgb, var(--t1) 50%, #1b4d1b)') + `<g fill="var(--t1)"><rect x="130" y="40" width="140" height="80"/>${range(7, i => `<rect x="${130 + i * 20}" y="32" width="12" height="10"/>`)}<rect x="110" y="20" width="36" height="100"/><rect x="254" y="20" width="36" height="100"/></g><path d="M186 120 v-30 a14 14 0 0 1 28 0 v30z" fill="var(--t3)"/>`,
    decos: [`<rect x="-9" y="-2" width="18" height="14" rx="3" fill="var(--t2)"/><path d="M-5 -2 v-5 a5 5 0 0 1 10 0 v5" stroke="var(--t2)" stroke-width="2.5" fill="none"/>`, `<circle cx="-6" r="5" fill="none" stroke="var(--t2)" stroke-width="2.5"/><path d="M-1 0 h14 M9 0 v5 M13 0 v4" stroke="var(--t2)" stroke-width="2.5"/>`, YARN('var(--t2)'), SPOOL('var(--t2)')],
    landmark: ['La torre', `<rect x="-10" y="-14" width="20" height="32" fill="var(--t1)"/><path d="M-13 -14 L0 -28 L13 -14z" fill="var(--t3)"/><rect x="-3" y="-6" width="6" height="8" fill="var(--t2)"/>`] },
  { name: 'La Casita de Muñecas', c: '#FF922B', theme: ['#FFA94D', '#FFD8A8', '#E64980'], news: 'menos huecos',
    intro: 'Todo es diminuto en la casita de muñecas: solo quedan cuatro huecos de espera. Piensa bien qué ovillo apartas.',
    mid: 'Una muñeca de trapo te guiña un ojo: «Pelusa duerme aquí a veces. Dice que nadie juega con él».',
    outro: 'Por la ventana de la casita se oye música de feria.',
    tip: 'Ahora solo hay cuatro huecos de espera: aparta lo justo.',
    scene: () => floor('color-mix(in srgb, var(--t1) 40%, #8B5A2B)') + `<rect x="120" y="50" width="160" height="82" fill="var(--t2)"/><path d="M110 52 L200 10 L290 52z" fill="var(--t3)"/>` + range(4, i => `<rect x="${136 + (i % 2) * 80}" y="${62 + Math.floor(i / 2) * 34}" width="48" height="26" fill="#fff" stroke="var(--t1)" stroke-width="3"/>`),
    decos: [`<circle cy="-8" r="6" fill="#FFD8A8"/><path d="M-8 12 L0 -3 L8 12z" fill="var(--t3)"/>`, BUTTON('var(--t1)'), YARN('var(--t3)'), `<rect x="-8" y="-8" width="16" height="16" fill="#fff" stroke="var(--t1)" stroke-width="2.5"/>`],
    landmark: ['La casita', `<rect x="-14" y="-2" width="28" height="20" fill="var(--t2)"/><path d="M-18 -2 L0 -18 L18 -2z" fill="var(--t3)"/><rect x="-3" y="8" width="6" height="10" fill="var(--t1)"/>`] },
  { name: 'La Feria', c: '#FAB005', theme: ['#FAB005', '#FF6B6B', '#4C8DFF'], news: 'reloj',
    intro: 'En la feria el concurso de bordado va contra reloj. Termina cada dibujo antes de que la cuenta atrás llegue a cero. El reloj sigue mientras el ovillo da la vuelta.',
    mid: 'Desde la noria ves a Pelusa colgado de un toldo, persiguiendo una cinta de colores. ¡Se lo está pasando en grande!',
    outro: 'Ganas el concurso. El premio: bordar el gran tapiz de la fiesta mayor.',
    tip: 'Hay cuenta atrás: borda antes de que llegue a cero.',
    scene: () => hills('color-mix(in srgb, var(--t1) 40%, #51CF66)', 'color-mix(in srgb, var(--t1) 30%, #2F9E44)') + `<g transform="translate(110 66)"><circle r="44" fill="none" stroke="#fff" stroke-width="3"/>${range(8, i => `<path d="M0 0 L${(44 * Math.cos(i * .785)).toFixed(1)} ${(44 * Math.sin(i * .785)).toFixed(1)}" stroke="#fff" stroke-width="2"/><circle cx="${(44 * Math.cos(i * .785)).toFixed(1)}" cy="${(44 * Math.sin(i * .785)).toFixed(1)}" r="6" fill="${['#FF6B6B', '#4C8DFF', '#FFD43B', '#51CF66'][i % 4]}"/>`)}</g>` + `<path d="M240 120 L290 60 L340 120z" fill="var(--t2)"/><path d="M240 120 L290 60 L290 120z" fill="#fff" opacity=".4"/>`,
    decos: [`<circle r="10" fill="#fff"/><path d="M0 0 V-7 M0 0 L5 3" stroke="var(--t2)" stroke-width="2.4" stroke-linecap="round"/>`, `<circle r="9" fill="var(--t3)"/><path d="M0 9 v10" stroke="#333"/>`, YARN('var(--t1)'), SCISSORS],
    landmark: ['La noria', `<circle r="16" fill="none" stroke="var(--t2)" stroke-width="3"/><path d="M-16 0 H16 M0 -16 V16" stroke="var(--t2)" stroke-width="2"/><path d="M-8 18 L0 0 L8 18" stroke="#8B5A2B" stroke-width="3" fill="none"/>`] },
  { name: 'El Gran Tapiz', c: '#7950F2', theme: ['#9775FA', '#FFD43B', '#FFFFFF'], news: 'dibujos grandes',
    intro: 'El tapiz de la fiesta es enorme: aquí los dibujos tienen más casillas que nunca, y cada vuelta de la cinta cuenta.',
    mid: 'Pelusa se sienta a tu lado y, por primera vez, no enreda nada. Te acerca los ovillos con la patita.',
    outro: 'El tapiz está casi listo. Falta el último dibujo, el de la plaza en fiestas.',
    tip: 'Dibujos más grandes: planea bien el orden de los ovillos.',
    scene: () => floor('color-mix(in srgb, var(--t1) 30%, #5C3B28)') + `<rect x="60" y="14" width="280" height="112" fill="#fff"/>` + range(8, r => range(16, c => (r + c) % 3 ? `<rect x="${70 + c * 16.3}" y="${22 + r * 12.5}" width="14" height="11" fill="${['#9775FA', '#FFD43B', '#FF8FAB', '#74C0FC'][(r * 3 + c) % 4]}"/>` : '')) + `<rect x="54" y="8" width="292" height="8" rx="4" fill="#8B5A2B"/>`,
    decos: [NEEDLE, YARN('var(--t1)'), SPOOL('var(--t2)'), `<path d="M0 -9 L2.4 -2.4 L9 0 L2.4 2.4 L0 9 L-2.4 2.4 L-9 0 L-2.4 -2.4z" fill="#FFD43B"/>`],
    landmark: ['El telar', `<rect x="-18" y="-16" width="36" height="30" fill="none" stroke="#8B5A2B" stroke-width="3"/>${range(5, i => `<path d="M${-12 + i * 6} -14 V12" stroke="var(--t1)" stroke-width="2"/>`)}`] },
  { name: 'La Fiesta Mayor', c: '#E64980', theme: ['#FF6B6B', '#FFD43B', '#4C8DFF'], news: 'todo junto',
    intro: 'Llega la fiesta mayor y se juntan todas las reglas: ovillos ocultos, nudos, parejas, cinta corta, candados, pocos huecos y reloj. ¡Ánimo!',
    mid: 'Doña Remedios ha preparado chocolate. Dedalina brinda con un dedal lleno: «Ya casi está».',
    outro: 'El tapiz cuelga en la plaza y todo el pueblo lo aplaude. Pelusa se queda a vivir en la mercería, enroscado en un cojín bordado. ¡Fin de la historia!',
    scene: () => hills('var(--t1)', 'var(--t3)') + bunting(16) + range(12, i => `<rect x="${(i * 37) % 400}" y="${(i * 23) % 50 + 50}" width="6" height="10" rx="2" fill="${['#FF6B6B', '#FFD43B', '#4C8DFF', '#51CF66'][i % 4]}" transform="rotate(${i * 30} ${(i * 37) % 400} ${(i * 23) % 50 + 50})"/>`),
    decos: [`<circle r="9" fill="var(--t1)"/><path d="M0 9 v10" stroke="#333"/>`, `<circle r="9" fill="var(--t3)"/><path d="M0 9 v10" stroke="#333"/>`, YARN('var(--t2)'), BUTTON('var(--t1)')],
    landmark: ['La plaza', `<rect x="-22" y="4" width="44" height="14" fill="#8B5A2B"/><path d="M-22 4 V-16 H22 V4" fill="none" stroke="var(--t1)" stroke-width="4"/><circle cy="-6" r="6" fill="var(--t2)"/>`] },
  { name: 'Puntadas sin Fin', c: '#F7B500', theme: ['#F7B500', '#364FC7', '#FFF3BF'],
    intro: 'El pueblo entero está bordado… salvo para quien quiera más. Dibujos sin fin con todas las reglas mezcladas.',
    scene: () => range(30, i => `<circle cx="${(i * 97) % 400}" cy="${(i * 53) % 110 + 6}" r="${1.5 + i % 3}" fill="${['#FF6B6B', '#FFD43B', '#4C8DFF', '#51CF66', '#fff'][i % 5]}"/>`) + `<path d="M0 130 Q200 100 400 130 V160 H0Z" fill="var(--t2)"/>`,
    decos: [YARN('#FF6B6B'), YARN('#4C8DFF'), YARN('#51CF66'), YARN('#FFD43B')], landmark: ['', ''] },
];
const sceneSVG = (w, extra = '') => `<svg viewBox="0 0 400 160" preserveAspectRatio="xMidYMax slice">${WORLD_DATA[w].scene()}${extra}</svg>`;
// Dedalina, el dedal de la mercería (misma estructura que usan las animaciones del armazón: <g class="gust"><g>…</g></g>)
const MASCOT = away => `<g class="gust${away ? ' away' : ''}"><g><path d="M-16 18 V-6 a16 18 0 0 1 32 0 V18 z" fill="#CED4DA" stroke="#fff" stroke-width="3"/>` +
  range(9, i => `<circle cx="${-9 + (i % 3) * 9}" cy="${-16 + Math.floor(i / 3) * 6}" r="1.6" fill="#868E96"/>`) + `<rect x="-17" y="14" width="34" height="6" rx="3" fill="#F06595"/>` +
  `<circle cx="-6" cy="4" r="2.8" fill="#1B1F3B"/><circle cx="6" cy="4" r="2.8" fill="#1B1F3B"/><path d="M-4 10 q4 4 8 0" stroke="#1B1F3B" stroke-width="2.2" fill="none" stroke-linecap="round"/>` +
  `<circle cx="-11" cy="9" r="2.6" fill="#FF8FAB" opacity=".7"/><circle cx="11" cy="9" r="2.6" fill="#FF8FAB" opacity=".7"/></g></g>`;
if (typeof module !== 'undefined') module.exports = { WORLD_DATA, sceneSVG, MASCOT };
