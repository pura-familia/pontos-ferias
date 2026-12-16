'use strict';

/* ============ Armário: bonecos, roupas, acessórios e temas ============
   Cada peça abre quando a criança chega a "pts" pontos ganhos no total. Não gasta pontos.
   Todos os bonecos têm o mesmo corpo, por isso qualquer roupa serve em qualquer boneco. */

const olho = (x, y = 54, r = 4.6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#1d2b3a"/><circle cx="${x + 1.5}" cy="${y - 1.6}" r="${r / 3}" fill="#fff"/>`;
const OLHOS = olho(47) + olho(73);
const BOCA = '<path d="M53 69q7 7 14 0" fill="none" stroke="#1d2b3a" stroke-width="2.6" stroke-linecap="round"/>';
const FOCINHO = '<path d="M56 62h8l-4 5z" fill="#1d2b3a"/>';
const BOCHECHAS = '<circle cx="38" cy="65" r="4.5" fill="#ff8fa3" opacity=".55"/><circle cx="82" cy="65" r="4.5" fill="#ff8fa3" opacity=".55"/>';
const pontudas = (cor, dentro) => `<path d="M30 44L27 10 54 28z" fill="${cor}"/><path d="M90 44L93 10 66 28z" fill="${cor}"/><path d="M34 35L32 18 46 28z" fill="${dentro}"/><path d="M86 35L88 18 74 28z" fill="${dentro}"/>`;
const redondas = (cor, dentro) => `<circle cx="33" cy="30" r="12" fill="${cor}"/><circle cx="87" cy="30" r="12" fill="${cor}"/><circle cx="33" cy="30" r="6" fill="${dentro}"/><circle cx="87" cy="30" r="6" fill="${dentro}"/>`;

const BONECOS = {
  dino: { nome: 'Dinossauro', pts: 0, cor: '#3fb56f', barriga: '#d6f2c4',
    tras: '<path d="M40 122Q8 130 8 102q10 10 32 2z" fill="#3fb56f"/>',
    orelhas: '<path d="M34 34l4-15 10 10 5-15 8 13 9-13 4 15 10-9 3 15z" fill="#f2913d"/>',
    cara: `${OLHOS}<ellipse cx="60" cy="69" rx="19" ry="12" fill="#6fd096"/><circle cx="54" cy="64" r="1.8" fill="#1d2b3a"/><circle cx="66" cy="64" r="1.8" fill="#1d2b3a"/><path d="M50 72q10 7 20 0" fill="none" stroke="#1d2b3a" stroke-width="2.6" stroke-linecap="round"/>` },
  raposa: { nome: 'Raposa', pts: 0, cor: '#f28a30', barriga: '#fff3e2',
    tras: '<path d="M78 124q36 6 34-32-24 2-34 20z" fill="#f28a30"/><path d="M112 92q-12 2-20 9 8 10 18 8 3-8 2-17z" fill="#fff3e2"/>',
    orelhas: pontudas('#f28a30', '#4b2d20'),
    cara: `<path d="M27 60q16 0 33 8 17-8 33 8-8 22-33 22T27 60z" fill="#fff3e2" transform="translate(0 -3)"/>${OLHOS}${FOCINHO}${BOCA}` },
  gato: { nome: 'Gato', pts: 10, cor: '#9aa5b5', barriga: '#eef1f5',
    tras: '<path d="M82 122q26 2 22-28" fill="none" stroke="#9aa5b5" stroke-width="9" stroke-linecap="round"/>',
    orelhas: pontudas('#9aa5b5', '#ffb3c1'),
    cara: `${OLHOS}${BOCHECHAS}<path d="M56 62h8l-4 5z" fill="#ff7f96"/>${BOCA}<path d="M20 58l14 3M20 68l14-1M100 58l-14 3M100 68l-14-1" stroke="#5a6878" stroke-width="2" stroke-linecap="round"/>` },
  panda: { nome: 'Panda', pts: 30, cor: '#fbfbfb', barriga: '#fff', membros: '#2b2f38',
    orelhas: redondas('#2b2f38', '#545b69'),
    cara: `<ellipse cx="46" cy="55" rx="10" ry="12" fill="#2b2f38" transform="rotate(18 46 55)"/><ellipse cx="74" cy="55" rx="10" ry="12" fill="#2b2f38" transform="rotate(-18 74 55)"/><circle cx="47" cy="54" r="4" fill="#fff"/><circle cx="73" cy="54" r="4" fill="#fff"/><circle cx="47.500" cy="54.500" r="2.200" fill="#111"/><circle cx="72.500" cy="54.500" r="2.200" fill="#111"/>${FOCINHO}${BOCA}` },
  pinguim: { nome: 'Pinguim', pts: 55, cor: '#2c4a73', barriga: '#fff', orelhas: '',
    cara: `<path d="M60 40q-8-10-19-5-12 8-8 26 6 22 27 22t27-22q4-18-8-26-11-5-19 5z" fill="#fff"/>${OLHOS}${BOCHECHAS}<path d="M51 62h18l-9 10z" fill="#f7a52b"/>` },
  tigre: { nome: 'Tigre', pts: 80, cor: '#f7a03c', barriga: '#fff3e2',
    tras: '<path d="M82 122q28 2 24-28" fill="none" stroke="#f7a03c" stroke-width="10" stroke-linecap="round"/><path d="M101 112l9 4M102 101l9-1" stroke="#3a2416" stroke-width="4"/>',
    orelhas: redondas('#f7a03c', '#fff3e2'),
    cara: `<path d="M60 26v12M50 28l3 9M70 28l-3 9M27 52l10 2M27 62l9 0M93 52l-10 2M93 62l-9 0" stroke="#3a2416" stroke-width="4" stroke-linecap="round"/><ellipse cx="60" cy="70" rx="17" ry="11" fill="#fff3e2"/>${OLHOS}${FOCINHO}${BOCA}` },
  unicornio: { nome: 'Unicórnio', pts: 110, cor: '#fdf4ff', barriga: '#fff',
    tras: '<path d="M80 124q30 4 30-26" fill="none" stroke="#c77dff" stroke-width="9" stroke-linecap="round"/><path d="M80 118q22 2 22-22" fill="none" stroke="#ff8fc7" stroke-width="6" stroke-linecap="round"/>',
    orelhas: `${pontudas('#fdf4ff', '#ffc2dd')}<path d="M54 28L60 0l6 28z" fill="#f7c93e"/><path d="M56 19l8-3M57 12l5-2" stroke="#c98f12" stroke-width="2"/>`,
    cara: `<path d="M30 34q10-18 30-11-6 12-20 12-4 12-13 18-3-10 3-19z" fill="#ff8fc7"/><path d="M60 23q14-4 24 5-10 8-20 5z" fill="#c77dff"/>${OLHOS}${BOCHECHAS}${BOCA}` },
  robo: { nome: 'Robô', pts: 140, cor: '#8fb3c9', barriga: '#d9e8f0', quadrado: true,
    orelhas: '<path d="M60 26V10" stroke="#5c7a8c" stroke-width="4"/><circle cx="60" cy="9" r="6" fill="#ff5d5d"/><rect x="18" y="46" width="9" height="18" rx="3" fill="#5c7a8c"/><rect x="93" y="46" width="9" height="18" rx="3" fill="#5c7a8c"/>',
    cara: '<rect x="34" y="40" width="52" height="36" rx="10" fill="#16324a"/><circle cx="48" cy="54" r="5.500" fill="#59f0d0"/><circle cx="72" cy="54" r="5.500" fill="#59f0d0"/><path d="M50 67h20" stroke="#59f0d0" stroke-width="4" stroke-linecap="round" stroke-dasharray="4 4"/>' },
  extraterrestre: { nome: 'Extraterrestre', pts: 175, cor: '#9be15d', barriga: '#d8f7b4',
    orelhas: '<path d="M44 30Q36 14 28 12M76 30q8-16 16-18" fill="none" stroke="#5fae2b" stroke-width="4" stroke-linecap="round"/><circle cx="27" cy="11" r="6" fill="#ff8fc7"/><circle cx="93" cy="11" r="6" fill="#ff8fc7"/>',
    cara: `<ellipse cx="45" cy="55" rx="9" ry="12" fill="#1d2b3a" transform="rotate(-18 45 55)"/><ellipse cx="75" cy="55" rx="9" ry="12" fill="#1d2b3a" transform="rotate(18 75 55)"/><circle cx="47" cy="50" r="3" fill="#fff"/><circle cx="77" cy="50" r="3" fill="#fff"/>${BOCA}` },
  dragao: { nome: 'Dragão', pts: 220, cor: '#8c5bd6', barriga: '#ffe08a',
    tras: '<path d="M38 104Q4 100 4 64q14 4 18 14 4-8 16 12z" fill="#ff8a3d"/><path d="M82 104q34-4 34-40-14 4-18 14-4-8-16 12z" fill="#ff8a3d"/>',
    orelhas: '<path d="M36 34Q24 24 28 6q14 6 20 22z" fill="#ffe08a"/><path d="M84 34q12-10 8-28-14 6-20 22z" fill="#ffe08a"/>',
    cara: `${OLHOS}<ellipse cx="60" cy="69" rx="18" ry="11" fill="#b08bea"/><circle cx="54" cy="65" r="1.800" fill="#1d2b3a"/><circle cx="66" cy="65" r="1.800" fill="#1d2b3a"/><path d="M51 72q9 6 18 0" fill="none" stroke="#1d2b3a" stroke-width="2.600" stroke-linecap="round"/><path d="M54 74l2 4 2-3zM66 74l-2 4-2-3z" fill="#fff"/>` },
};

const camisola = (cor, extra = '') => `<path d="M36 99q24-9 48 0l11 14-8 7-4-3v12q-23 9-46 0v-12l-4 3-8-7z" fill="${cor}"/>${extra}`;
const PECAS = {
  cabeca: {
    'gorro-natal':   { nome: 'Gorro de Natal', pts: 0, svg: '<path d="M30 34Q40 2 74 8q22 5 24 30l-8 2q-4-12-14-14l8 10z" fill="#d7332b"/><rect x="26" y="29" width="66" height="11" rx="5.500" fill="#fff"/><circle cx="94" cy="41" r="7" fill="#fff"/>' },
    laco:            { nome: 'Laço', pts: 5, svg: '<path d="M60 26L38 14v24zM60 26l22-12v24z" fill="#ff5fa2"/><circle cx="60" cy="26" r="6" fill="#d93a7e"/>' },
    bone:            { nome: 'Boné', pts: 15, svg: '<path d="M30 36q2-24 30-24t30 24z" fill="#2f7de1"/><path d="M58 30h42q8 2 8 8H58z" fill="#1f5cab"/><circle cx="60" cy="12" r="3.500" fill="#1f5cab"/>' },
    bruxa:           { nome: 'Chapéu de bruxa', pts: 35, svg: '<path d="M36 32L58-2q12-2 20 8l-10 2 16 24z" fill="#4b2a7b"/><ellipse cx="60" cy="33" rx="43" ry="7" fill="#4b2a7b"/><path d="M38 29l3-6h38l4 6q-22 6-45 0z" fill="#f2913d"/><rect x="55" y="22" width="10" height="9" fill="none" stroke="#ffe08a" stroke-width="2.500"/>' },
    coelho:          { nome: 'Orelhas de coelho', pts: 65, svg: '<ellipse cx="46" cy="12" rx="8" ry="20" fill="#fff" transform="rotate(-10 46 12)"/><ellipse cx="74" cy="12" rx="8" ry="20" fill="#fff" transform="rotate(10 74 12)"/><ellipse cx="46" cy="14" rx="4" ry="14" fill="#ffb3c9" transform="rotate(-10 46 12)"/><ellipse cx="74" cy="14" rx="4" ry="14" fill="#ffb3c9" transform="rotate(10 74 12)"/><path d="M32 34q28-12 56 0" fill="none" stroke="#ff8fb5" stroke-width="5" stroke-linecap="round"/>' },
    cartola:         { nome: 'Cartola de mágico', pts: 100, svg: '<rect x="38" y="-2" width="44" height="32" rx="3" fill="#23262e"/><rect x="38" y="20" width="44" height="8" fill="#d7332b"/><rect x="24" y="28" width="72" height="7" rx="3.500" fill="#23262e"/>' },
    pirata:          { nome: 'Chapéu de pirata', pts: 150, svg: '<path d="M18 36Q30 6 60 4q30 2 42 32-42-14-84 0z" fill="#23262e"/><circle cx="60" cy="17" r="6" fill="#fff"/><circle cx="58" cy="16" r="1.500" fill="#23262e"/><circle cx="62.500" cy="16" r="1.500" fill="#23262e"/><path d="M50 27l20-4M50 23l20 4" stroke="#fff" stroke-width="2.500" stroke-linecap="round"/>' },
    coroa:           { nome: 'Coroa', pts: 200, svg: '<path d="M34 34L30 6l16 13L60 0l14 19L90 6l-4 28z" fill="#f7c93e"/><circle cx="46" cy="28" r="3" fill="#d7332b"/><circle cx="60" cy="27" r="3.500" fill="#2f7de1"/><circle cx="74" cy="28" r="3" fill="#1f9d63"/>' },
  },
  olhos: {
    redondos:  { nome: 'Óculos redondos', pts: 20, svg: '<g fill="#fff" fill-opacity=".25" stroke="#7a3b12" stroke-width="3.500"><circle cx="46" cy="54" r="11"/><circle cx="74" cy="54" r="11"/><path d="M57 53q3-3 6 0M35 51l-8-3M85 51l8-3" fill="none"/></g>' },
    sol:       { nome: 'Óculos de sol', pts: 45, svg: '<path d="M28 46h64v5h-3q0 15-13 15-11 0-13-13h-6q-2 13-13 13-13 0-13-15h-3z" fill="#1d2b3a"/><path d="M36 51l7 9M67 51l7 9" stroke="#fff" stroke-opacity=".5" stroke-width="3"/>' },
    heroi:     { nome: 'Máscara de super-herói', pts: 90, svg: '<path fill-rule="evenodd" d="M26 46q17-6 34 2 17-8 34-2 0 20-16 21-11 0-18-9-7 9-18 9-16-1-16-21zM38 54q8-7 17 1-8 8-17-1zM82 54q-8-7-17 1 8 8 17-1z" fill="#d7332b"/>' },
    estrelas:  { nome: 'Óculos de estrelas', pts: 130, svg: '<g fill="#ffd23e" stroke="#e08a00" stroke-width="2"><path d="M46 40l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z"/><path d="M74 40l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z"/></g><circle cx="46" cy="55" r="4" fill="#1d2b3a"/><circle cx="74" cy="55" r="4" fill="#1d2b3a"/>' },
  },
  roupa: {
    cachecol:   { nome: 'Cachecol', pts: 8, svg: '<path d="M36 88q24 11 48 0v10q-24 11-48 0z" fill="#d7332b"/><path d="M68 96l12-3 4 26-12 3z" fill="#d7332b"/><path d="M46 92v10M60 94v10M70 106l12-3M72 115l11-3" stroke="#fff" stroke-width="3"/>' },
    riscas:     { nome: 'Camisola às riscas', pts: 25, svg: camisola('#2f7de1', '<path d="M37 107q23 8 46 0M37 117q23 8 46 0" fill="none" stroke="#fff" stroke-width="4"/>') },
    natal:      { nome: 'Camisola de Natal', pts: 40, svg: camisola('#1f7a4d', '<path d="M60 100l9 13h-5l7 10H49l7-10h-5z" fill="#fff"/><circle cx="60" cy="101" r="3" fill="#f7c93e"/>') },
    esqueleto:  { nome: 'Fato de esqueleto', pts: 70, svg: camisola('#23262e', '<path d="M60 100v28M48 105q12 5 24 0M49 112q11 5 22 0M51 119q9 4 18 0" fill="none" stroke="#fff" stroke-width="3.500" stroke-linecap="round"/>') },
    quimono:    { nome: 'Quimono', pts: 95, svg: camisola('#fff', '<path d="M46 96l16 18M74 96L52 124" stroke="#b9c2cc" stroke-width="3"/><path d="M36 116q24 8 48 0v7q-24 8-48 0z" fill="#23262e"/>') },
    capa:       { nome: 'Capa de super-herói', pts: 125, tras: '<path d="M38 92q22 10 44 0l22 46q-44 14-88 0z" fill="#d7332b"/>', svg: '<path d="M38 90q22 10 44 0v6q-22 9-44 0z" fill="#a8211b"/><path d="M60 104l12 6-12 16-12-16z" fill="#f7c93e"/>' },
    fada:       { nome: 'Fato de fada', pts: 160, tras: '<g fill="#bfe9ff" fill-opacity=".9" stroke="#7cc7ee" stroke-width="2"><path d="M42 104Q6 70 6 96t32 18zM78 104q36-34 36-8t-32 18z"/><path d="M40 112q-26 4-20 18t24-8zM80 112q26 4 20 18t-24-8z"/></g>', svg: '<path d="M42 98q18 7 36 0l2 12q12 6 14 22-34 12-68 0 2-16 14-22z" fill="#ff8fc7"/><path d="M40 110q20 7 40 0" fill="none" stroke="#fff" stroke-width="3"/>' },
    astronauta: { nome: 'Fato de astronauta', pts: 240, svg: camisola('#e9eef3', '<rect x="47" y="104" width="26" height="15" rx="4" fill="#2f7de1"/><circle cx="53" cy="111" r="2.600" fill="#ff5d5d"/><circle cx="60" cy="111" r="2.600" fill="#f7c93e"/><circle cx="67" cy="111" r="2.600" fill="#59f0a0"/><path d="M36 99q24-9 48 0" fill="none" stroke="#9fb0c0" stroke-width="4"/>') },
  },
  mao: {
    balao:    { nome: 'Balão', pts: 12, svg: '<path d="M99 112q6-30 4-46" fill="none" stroke="#5a6878" stroke-width="1.800"/><ellipse cx="103" cy="48" rx="13" ry="16" fill="#ff5d5d"/><path d="M103 63l-4 6h8z" fill="#ff5d5d"/><ellipse cx="98" cy="42" rx="3" ry="5" fill="#fff" opacity=".6"/>' },
    bengala:  { nome: 'Bengala doce', pts: 22, svg: '<path d="M99 126V88q0-11 9-11t8 10" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path d="M99 126V88q0-11 9-11t8 10" fill="none" stroke="#d7332b" stroke-width="8" stroke-dasharray="6 7"/>' },
    abobora:  { nome: 'Abóbora', pts: 50, svg: '<ellipse cx="100" cy="116" rx="17" ry="14" fill="#f2801f"/><path d="M100 102q0-6 5-8" stroke="#3f7d2a" stroke-width="4" fill="none"/><path d="M91 113l4-5 4 5zM102 113l4-5 4 5zM91 119q9 8 18 0l-4 1-2 2-3-2-3 2-2-2z" fill="#2b1608"/>' },
    bola:     { nome: 'Bola', pts: 75, svg: '<circle cx="100" cy="116" r="14" fill="#fff" stroke="#1d2b3a" stroke-width="2"/><path d="M100 109l7 5-3 8h-8l-3-8z" fill="#1d2b3a"/><path d="M100 109v-7M107 114l6-3M104 122l4 5M96 122l-4 5M93 114l-6-3" stroke="#1d2b3a" stroke-width="2"/>' },
    varinha:  { nome: 'Varinha mágica', pts: 105, svg: '<path d="M96 118l12-34" stroke="#6b4a2b" stroke-width="4.500" stroke-linecap="round"/><path d="M110 62l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="#ffd23e" stroke="#e08a00" stroke-width="1.500"/>' },
    guitarra: { nome: 'Guitarra', pts: 145, svg: '<g transform="rotate(28 96 112)"><rect x="93" y="64" width="6" height="40" fill="#6b4a2b"/><rect x="90" y="56" width="12" height="11" rx="2" fill="#3a2416"/><path d="M96 98q15-2 12 10 8 18-12 18t-12-18q-3-12 12-10z" fill="#d7332b"/><circle cx="96" cy="112" r="4" fill="#3a2416"/></g>' },
    trofeu:   { nome: 'Taça de campeão', pts: 190, svg: '<path d="M88 88h24v10q0 13-12 13T88 98z" fill="#f7c93e"/><path d="M88 91h-7q0 12 9 12M112 91h7q0 12-9 12" fill="none" stroke="#f7c93e" stroke-width="3.500"/><path d="M97 110h6v8h7v6H90v-6h7z" fill="#d99a1b"/>' },
  },
};

const TEMAS = {
  alegre:    { nome: 'Alegre', pts: 0, icone: '☀️', cai: [] },
  natal:     { nome: 'Natal', pts: 0, icone: '🎄', cai: ['❄'] },
  espaco:    { nome: 'Espaço', pts: 18, icone: '🚀', cai: ['⭐', '✨', '🪐'] },
  halloween: { nome: 'Halloween', pts: 38, icone: '🎃', cai: ['🎃', '👻', '🦇'] },
  oceano:    { nome: 'Fundo do mar', pts: 60, icone: '🐠', cai: ['🐠', '🐚', '🐟'] },
  selva:     { nome: 'Selva', pts: 85, icone: '🌴', cai: ['🍃', '🌿', '🦜'] },
  doces:     { nome: 'Terra dos doces', pts: 115, icone: '🍭', cai: ['🍬', '🍭', '🧁'] },
  pascoa:    { nome: 'Páscoa', pts: 155, icone: '🐣', cai: ['🌸', '🐣', '🌷'] },
  arcoiris:  { nome: 'Arco-íris', pts: 210, icone: '🌈', cai: ['🌈', '☁️', '💛'] },
};

const SECCOES = {
  corpo:  { nome: 'Boneco', icone: '🐾', itens: BONECOS },
  cabeca: { nome: 'Cabeça', icone: '🎩', itens: PECAS.cabeca, tirar: true },
  olhos:  { nome: 'Óculos', icone: '👓', itens: PECAS.olhos, tirar: true },
  roupa:  { nome: 'Roupa', icone: '👕', itens: PECAS.roupa, tirar: true },
  mao:    { nome: 'Na mão', icone: '🎈', itens: PECAS.mao, tirar: true },
  tema:   { nome: 'Tema', icone: '🎨', itens: TEMAS },
};

const VISUAL_BASE = {
  mateus:   { corpo: 'dino', cabeca: '', olhos: '', roupa: '', mao: '', tema: '' },
  catarina: { corpo: 'raposa', cabeca: '', olhos: '', roupa: '', mao: '', tema: '' },
};
/* --- Criar um boneco: cada conjunto de pontos abre mais um lugar --- */
const VAGAS = [30, 90, 170];
const CORES = { verde: '#3fb56f', azul: '#4c8df6', turquesa: '#2bbcb3', roxo: '#8c5bd6', rosa: '#ff8fc7', vermelho: '#e4554b', laranja: '#f28a30', amarelo: '#f7cf46', castanho: '#a8744a', cinza: '#9aa5b5', branco: '#fbfbfb', preto: '#3a3f4b' };
const traco = (d, extra = '') => `<path d="${d}" fill="none" stroke="#1d2b3a" stroke-width="2.6" stroke-linecap="round" ${extra}/>`;
const PARTES = {
  cor:     { nome: 'Cor', icone: '🎨', cores: true },
  barriga: { nome: 'Barriga', icone: '🟡', cores: true },
  orelhas: { nome: 'Orelhas', icone: '👂', op: {
    pontudas: { nome: 'Pontudas', f: (a, b) => pontudas(a, b) },
    redondas: { nome: 'Redondas', f: (a, b) => redondas(a, b) },
    compridas: { nome: 'De coelho', f: (a, b) => `<ellipse cx="44" cy="14" rx="9" ry="23" fill="${a}" transform="rotate(-10 44 14)"/><ellipse cx="76" cy="14" rx="9" ry="23" fill="${a}" transform="rotate(10 76 14)"/><ellipse cx="44" cy="16" rx="4.500" ry="16" fill="${b}" transform="rotate(-10 44 14)"/><ellipse cx="76" cy="16" rx="4.500" ry="16" fill="${b}" transform="rotate(10 76 14)"/>` },
    caidas: { nome: 'Caídas', f: (a, b) => `<ellipse cx="25" cy="56" rx="10" ry="22" fill="${b}" transform="rotate(14 25 56)"/><ellipse cx="95" cy="56" rx="10" ry="22" fill="${b}" transform="rotate(-14 95 56)"/>` },
    chifres: { nome: 'Chifres', f: (a, b) => `<path d="M36 34Q24 24 28 6q14 6 20 22z" fill="${b}"/><path d="M84 34q12-10 8-28-14 6-20 22z" fill="${b}"/>` },
    antenas: { nome: 'Antenas', f: (a, b) => `<path d="M44 30Q36 14 28 12M76 30q8-16 16-18" fill="none" stroke="${a}" stroke-width="4" stroke-linecap="round"/><circle cx="27" cy="11" r="6" fill="${b}"/><circle cx="93" cy="11" r="6" fill="${b}"/>` },
    picos: { nome: 'Picos', f: (a, b) => `<path d="M34 34l4-15 10 10 5-15 8 13 9-13 4 15 10-9 3 15z" fill="${b}"/>` },
    unicornio: { nome: 'Unicórnio', f: (a, b) => `${pontudas(a, b)}<path d="M54 28L60 0l6 28z" fill="#f7c93e"/>` },
  } },
  olhos: { nome: 'Olhos', icone: '👀', op: {
    normais: { nome: 'Normais', f: () => OLHOS },
    grandes: { nome: 'Grandes', f: () => `<g fill="#fff" stroke="#1d2b3a" stroke-width="1.500"><circle cx="46" cy="53" r="10"/><circle cx="74" cy="53" r="10"/></g>${olho(47, 54, 5.5)}${olho(73, 54, 5.5)}` },
    pestanas: { nome: 'Pestanas', f: () => `${OLHOS}${traco('M42 50l-5-4M44 48l-3-6M78 50l5-4M76 48l3-6')}` },
    felizes: { nome: 'Felizes', f: () => traco('M40 56q7-9 14 0M66 56q7-9 14 0') },
    piscar: { nome: 'A piscar', f: () => `${olho(47)}${traco('M66 55h14')}` },
    estrelas: { nome: 'Estrelas', f: () => '<path d="M46 44l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1zM74 44l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#f7b32b" stroke="#a86400" stroke-width="1"/>' },
    um: { nome: 'Um só olho', f: () => `<circle cx="60" cy="51" r="14" fill="#fff" stroke="#1d2b3a" stroke-width="1.500"/>${olho(60, 52, 7)}` },
  } },
  boca: { nome: 'Boca', icone: '👄', op: {
    sorriso: { nome: 'Sorriso', f: () => BOCA },
    aberta: { nome: 'Gargalhada', f: () => '<path d="M49 67h22q-2 13-11 13T49 67z" fill="#7c1f2b"/><path d="M54 76q6-4 12 0-2 4-6 4t-6-4z" fill="#ff7f96"/>' },
    lingua: { nome: 'Língua de fora', f: () => `<path d="M58 71h9v5q0 5-4.500 5T58 76z" fill="#ff7f96"/>${BOCA}` },
    dentes: { nome: 'Dentinhos', f: () => `<path d="M55 71l2.500 6 2.500-5zM65 71l-2.500 6-2.500-5z" fill="#fff" stroke="#1d2b3a" stroke-width=".8"/>${BOCA}` },
    bico: { nome: 'Bico', f: () => '<path d="M50 64h20l-10 12z" fill="#f7a52b"/>' },
    focinho: { nome: 'Focinho', f: () => `${FOCINHO}${BOCA}` },
    surpresa: { nome: 'Surpresa', f: () => '<ellipse cx="60" cy="73" rx="5" ry="6" fill="#7c1f2b"/>' },
  } },
  marca: { nome: 'Cara', icone: '✨', op: {
    nada: { nome: 'Simples', f: () => '' },
    bochechas: { nome: 'Bochechas', f: () => BOCHECHAS },
    sardas: { nome: 'Sardas', f: () => '<g fill="#8a4b22"><circle cx="36" cy="64" r="1.700"/><circle cx="41" cy="67" r="1.700"/><circle cx="36" cy="70" r="1.700"/><circle cx="84" cy="64" r="1.700"/><circle cx="79" cy="67" r="1.700"/><circle cx="84" cy="70" r="1.700"/></g>' },
    riscas: { nome: 'Riscas', f: () => '<path d="M60 26v12M50 28l3 9M70 28l-3 9M27 54l9 1M28 64l8-1M93 54l-9 1M92 64l-8-1" stroke="#1d2b3a" stroke-opacity=".7" stroke-width="4" stroke-linecap="round"/>' },
    bigodes: { nome: 'Bigodes', f: () => traco('M20 60l14 3M20 70l14-1M100 60l-14 3M100 70l-14-1') },
    mancha: { nome: 'Mancha', f: (a, b) => `<ellipse cx="74" cy="52" rx="14" ry="15" fill="${b}"/>` },
    coracao: { nome: 'Coração', f: () => '<path d="M84 70l-6-6q-3-5 1.500-6 3 0 4.500 3 1.500-3 4.500-3 4.500 1 1.500 6z" fill="#e4554b"/>' },
  } },
  tras: { nome: 'Cauda e asas', icone: '🪽', op: {
    nada: { nome: 'Nada', f: () => '' },
    fina: { nome: 'Cauda fina', f: a => `<path d="M82 122q26 2 22-28" fill="none" stroke="${a}" stroke-width="9" stroke-linecap="round"/>` },
    fofa: { nome: 'Cauda fofa', f: (a, b) => `<path d="M78 124q36 6 34-32-24 2-34 20z" fill="${a}"/><path d="M112 92q-12 2-20 9 8 10 18 8 3-8 2-17z" fill="${b}"/>` },
    dino: { nome: 'Cauda de dinossauro', f: a => `<path d="M40 122Q8 130 8 102q10 10 32 2z" fill="${a}"/>` },
    dragao: { nome: 'Asas de dragão', f: (a, b) => `<path d="M38 104Q4 100 4 64q14 4 18 14 4-8 16 12zM82 104q34-4 34-40-14 4-18 14-4-8-16 12z" fill="${b}"/>` },
    borboleta: { nome: 'Asas de borboleta', f: (a, b) => `<g fill="${b}" stroke="#1d2b3a" stroke-opacity=".25" stroke-width="1.500"><path d="M44 106Q2 66 4 94t36 20zM76 106q42-40 40-12T80 114z"/><path d="M42 112q-30 2-24 20t28-10zM78 112q30 2 24 20t-28-10z"/></g>` },
  } },
};
const opcoesParte = parte => PARTES[parte].cores ? CORES : PARTES[parte].op;
const criadosIniciais = () => ({ mateus: [null, null, null], catarina: [null, null, null] });
const criarAoCalhas = () => Object.fromEntries(Object.keys(PARTES).map(p => [p, escolher(Object.keys(opcoesParte(p)))]));
function lerCriados(v) {
  const r = criadosIniciais();
  for (const c of Object.keys(r)) for (let n = 0; n < VAGAS.length; n++) {
    const x = v?.[c]?.[n];
    if (x && Object.keys(PARTES).every(p => typeof x[p] === 'string' && Object.hasOwn(opcoesParte(p), x[p]))) r[c][n] = Object.fromEntries(Object.keys(PARTES).map(p => [p, x[p]]));
  }
  return r;
}
function montarCriado(x) {
  const a = CORES[x.cor], b = CORES[x.barriga], parte = p => PARTES[p].op[x[p]].f(a, b);
  return { cor: a, barriga: b, tras: parte('tras'), orelhas: parte('orelhas'), cara: parte('marca') + parte('olhos') + parte('boca') };
}

const visualInicial = () => Object.fromEntries(Object.entries(VISUAL_BASE).map(([c, v]) => [c, { ...v }]));

// Aceita só peças que existem (para as cópias importadas).
function lerVisual(v, criados = criadosIniciais()) {
  const r = visualInicial();
  for (const c of Object.keys(r)) for (const s of Object.keys(SECCOES)) {
    const id = v?.[c]?.[s];
    if (typeof id === 'string' && Object.hasOwn(SECCOES[s].itens, id)) r[c][s] = id;
    else if (s === 'corpo' && /^meu[0-2]$/.test(id) && criados[c][id[3]]) r[c][s] = id;
  }
  return r;
}

function desenharBoneco(v, criado) {
  const b = criado ? montarCriado(criado) : BONECOS[v.corpo] || BONECOS.dino, membros = b.membros || b.cor;
  const p = s => PECAS[s][v[s]], contorno = 'stroke="#1d2b3a" stroke-opacity=".18" stroke-width="1.5"';
  const cabeca = b.quadrado ? `<rect x="27" y="26" width="66" height="58" rx="14" fill="${b.cor}" ${contorno}/>`
    : `<ellipse cx="60" cy="56" rx="35" ry="31" fill="${b.cor}" ${contorno}/>`;
  return `<svg class="boneco" viewBox="-4 -12 130 164" aria-hidden="true" focusable="false">
    ${p('roupa')?.tras || ''}${b.tras || ''}
    <ellipse cx="47" cy="140" rx="12" ry="8" fill="${membros}" ${contorno}/><ellipse cx="73" cy="140" rx="12" ry="8" fill="${membros}" ${contorno}/>
    <path d="M40 102L25 118M80 102l17 14" stroke="${membros}" stroke-width="12" stroke-linecap="round"/>
    <ellipse cx="60" cy="113" rx="27" ry="27" fill="${b.cor}" ${contorno}/><ellipse cx="60" cy="118" rx="17" ry="18" fill="${b.barriga}"/>
    ${p('roupa')?.svg || ''}${b.orelhas}${cabeca}${b.cara}${p('olhos')?.svg || ''}${p('cabeca')?.svg || ''}${p('mao')?.svg || ''}</svg>`;
}
function boneco(c, troca) {
  const v = { ...E.visual[c], ...troca };
  return desenharBoneco(v, v.corpo.startsWith('meu') ? E.criados[c][v.corpo[3]] : null);
}

const aberto = (c, item) => item.pts <= pontosGanhos(c);
const todasAsPecas = () => [...Object.entries(SECCOES).flatMap(([s, x]) => Object.entries(x.itens).map(([id, item]) => ({ s, id, ...item }))),
  ...VAGAS.map((pts, n) => ({ s: 'criar', id: String(n), pts, nome: n ? `Criar o ${n + 1}.º boneco teu` : 'Criar um boneco teu' }))];
const abertasEntre = (de, ate) => todasAsPecas().filter(p => p.pts > de && p.pts <= ate);

/* Tema do ecrã: cada criança tem o seu; nos ecrãs comuns vale o botão do ecrã inicial. */
let temaNoEcra = '';
function aplicarTema() {
  const comum = E.natal ? 'natal' : 'alegre';
  const tema = ecra.crianca ? E.visual[ecra.crianca].tema || comum : comum;
  if (tema !== temaNoEcra) {
    temaNoEcra = tema;
    const cai = TEMAS[tema].cai;
    $('#neve').innerHTML = cai.length ? Array.from({ length: 16 }, (_, i) => `<i style="left:${(i * 37) % 100}%;animation-duration:${10 + (i * 5) % 9}s;animation-delay:-${(i * 3) % 14}s;font-size:${12 + (i * 7) % 14}px">${cai[i % cai.length]}</i>`).join('') : '';
  }
  return `tema-${tema}`;
}

// Oficina: escolhe o lugar, depois as partes do boneco.
function oficina(c) {
  const n = ecra.vaga ?? 0, x = E.criados[c][n], parte = ecra.parte || 'cor', pequeno = c === 'mateus';
  const lugares = `<div class="lugares">${VAGAS.map((pts, i) => {
    const tem = aberto(c, { pts });
    return `<button class="peca ${tem ? '' : 'fechada'} ${i === n ? 'posta' : ''}" data-acao="lugar" data-id="${i}" aria-label="Boneco ${i + 1}${tem ? '' : `, abre aos ${pts} pontos`}">${E.criados[c][i] ? desenharBoneco({}, E.criados[c][i]) : '<span class="emoji">➕</span>'}${tem ? '' : `<span class="cadeado">🔒 ${pts} ⭐</span>`}</button>`;
  }).join('')}</div>`;
  if (!aberto(c, { pts: VAGAS[n] }) || !x) return `${lugares}<p class="folha dica">${aberto(c, { pts: VAGAS[n] }) ? (pequeno ? '➕ 👆' : 'Carrega em ➕ para criares um boneco só teu.') : (pequeno ? `🔒 ${VAGAS[n]} ⭐` : `O primeiro lugar abre aos ${VAGAS[0]} pontos, o segundo aos ${VAGAS[1]} e o terceiro aos ${VAGAS[2]}.`)}</p>`;
  return `${lugares}
    <nav class="seccoes partes">${Object.entries(PARTES).map(([id, p]) => `<button data-acao="parte" data-id="${id}" class="${parte === id ? 'ativa' : ''}" aria-label="${p.nome}"><span>${p.icone}</span>${pequeno ? '' : `<small>${p.nome}</small>`}</button>`).join('')}
      <button data-acao="surpresa" aria-label="Boneco surpresa"><span>🎲</span>${pequeno ? '' : '<small>Surpresa</small>'}</button></nav>
    <div class="pecas">${Object.entries(opcoesParte(parte)).map(([id, o]) => PARTES[parte].cores
      ? `<button class="peca ${x[parte] === id ? 'posta' : ''}" data-acao="pintar" data-id="${id}" aria-label="${id}"><i class="tinta" style="background:${o}"></i></button>`
      : `<button class="peca ${x[parte] === id ? 'posta' : ''}" data-acao="pintar" data-id="${id}" aria-label="${o.nome}">${desenharBoneco({}, { ...x, [parte]: id })}${pequeno ? '' : `<b>${o.nome}</b>`}</button>`).join('')}</div>`;
}

function ecraBoneco() {
  const c = ecra.crianca, s = ecra.seccao || 'corpo', criar = s === 'criar', sec = SECCOES[s], v = E.visual[c], ganhos = pontosGanhos(c);
  const proxima = todasAsPecas().filter(p => p.pts > ganhos).sort((a, b) => a.pts - b.pts)[0];
  const atual = s === 'tema' ? temaNoEcra : v[s];
  const desenho = (id, item) => s === 'tema' ? `<span class="emoji">${item.icone}</span>`
    : s === 'corpo' ? desenharBoneco({ corpo: id }) : boneco(c, { [s]: id });
  const cartao = (id, item) => {
    const tem = aberto(c, item);
    return `<button class="peca ${tem ? '' : 'fechada'} ${atual === id ? 'posta' : ''}" data-acao="vestir" data-id="${id}" aria-pressed="${atual === id}" aria-label="${esc(item.nome)}${tem ? '' : `, abre aos ${item.pts} pontos`}">
      ${desenho(id, item)}${c === 'mateus' ? '' : `<b>${esc(item.nome)}</b>`}${tem ? '' : `<span class="cadeado">🔒 ${item.pts} ⭐</span>`}</button>`;
  };
  const meus = s === 'corpo' ? E.criados[c].map((x, n) => [`meu${n}`, x]).filter(([, x]) => x) : [];
  const itens = criar ? [] : Object.entries(sec.itens).sort((a, b) => a[1].pts - b[1].pts);
  return `${topo(c, 'boneco')}
  <div class="armario">
    <section class="folha espelho">${boneco(c)}
      ${proxima ? `<p><b>🔓 ${c === 'mateus' ? `+${proxima.pts - ganhos} ⭐` : `${proxima.pts - ganhos === 1 ? 'Falta' : 'Faltam'} ${plural(proxima.pts - ganhos)} para: ${esc(proxima.nome)}`}</b></p>` : '<p><b>🏆 Tens tudo!</b></p>'}</section>
    <section>
      <nav class="seccoes">${Object.entries(SECCOES).map(([id, x]) => `<button data-acao="seccao" data-id="${id}" class="${s === id ? 'ativa' : ''}" aria-label="${x.nome}"><span>${x.icone}</span>${c === 'mateus' ? '' : `<small>${x.nome}</small>`}</button>`).join('')}<button data-acao="seccao" data-id="criar" class="${criar ? 'ativa' : ''}" aria-label="Criar um boneco"><span>🖌️</span>${c === 'mateus' ? '' : '<small>Criar</small>'}</button></nav>
      ${criar ? oficina(c) : `<div class="pecas">${sec.tirar ? `<button class="peca ${atual ? '' : 'posta'}" data-acao="vestir" data-id="" aria-label="Sem nada">${boneco(c, { [s]: '' })}${c === 'mateus' ? '' : '<b>Sem nada</b>'}</button>` : ''}
        ${meus.map(([id], n) => `<button class="peca ${atual === id ? 'posta' : ''}" data-acao="vestir" data-id="${id}" aria-label="Boneco criado por ti">${boneco(c, { corpo: id, cabeca: '', olhos: '', roupa: '', mao: '' })}${c === 'mateus' ? '' : '<b>🖌️ Meu</b>'}</button>`).join('')}
        ${itens.map(([id, item]) => cartao(id, item)).join('')}</div>`}
    </section>
  </div>`;
}

const ACOES_ARMARIO = {
  seccao(id) { ecra.seccao = id; mostrar(); if (ecra.crianca === 'mateus') dizer(SECCOES[id]?.nome || 'Criar um boneco'); },
  vestir(id) {
    const c = ecra.crianca, s = ecra.seccao || 'corpo', item = SECCOES[s].itens[id];
    const meu = s === 'corpo' && /^meu[0-2]$/.test(id) && E.criados[c][id[3]];
    if (id && !item && !meu) return;
    if (item && !aberto(c, item)) {
      const falta = item.pts - pontosGanhos(c);
      avisar(`🔒 ${item.nome}: ${falta === 1 ? 'falta' : 'faltam'} ${falta} ⭐`);
      if (c === 'mateus') dizer(`${item.nome}. ${falta === 1 ? 'Falta 1 ponto' : `Faltam ${falta} pontos`}.`);
      return;
    }
    E.visual[c][s] = id; guardar(); mostrar(); tocar([659, 880]);
    if (c === 'mateus' && item) dizer(item.nome);
  },
  lugar(id) {
    const c = ecra.crianca, n = Number(id), falta = VAGAS[n] - pontosGanhos(c);
    if (falta > 0) { const t = `${falta === 1 ? 'Falta 1 ponto' : `Faltam ${falta} pontos`} para criares este boneco.`; avisar(`🔒 ${t}`); if (c === 'mateus') dizer(t); return; }
    ecra.vaga = n;
    if (!E.criados[c][n]) E.criados[c][n] = criarAoCalhas();
    E.visual[c].corpo = `meu${n}`; guardar(); mostrar(); tocar([659, 880]);
  },
  parte(id) { ecra.parte = id; mostrar(); if (ecra.crianca === 'mateus') dizer(PARTES[id].nome); },
  pintar(id) { mudarCriado({ [ecra.parte || 'cor']: id }); },
  surpresa() { mudarCriado(criarAoCalhas()); },
};
function mudarCriado(partes) {
  const c = ecra.crianca, n = ecra.vaga ?? 0, x = E.criados[c][n];
  if (!x || Object.entries(partes).some(([p, id]) => !Object.hasOwn(opcoesParte(p), id))) return;
  Object.assign(x, partes); E.visual[c].corpo = `meu${n}`; guardar(); mostrar(); tocar([880]);
}
