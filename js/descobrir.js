'use strict';

/* ============ Descobrir: diferenças e objetos escondidos ============
   Os níveis abrem com as tarefas feitas (a mesma conta para os dois). Cada partida gasta uma jogada, como os outros jogos.
   Segunda camada: o Mateus aprende cores, formas, números e letras; a Catarina países, capitais, continentes, tabuada e inglês. */

const NIVEIS = 30, TAREFAS_POR_NIVEL = 8;
const CENAS = {
  dif: { nome: 'Descobre as diferenças', icone: '🔍', como: 'Toca nas coisas que estão diferentes no segundo desenho.' },
  obj: { nome: 'Encontra os objetos', icone: '🧸', como: 'Ouve a pista e toca no objeto certo.' },
};

const CORES_EDU = [
  { id: 'vermelho', nome: 'vermelho', m: 'vermelho', f: 'vermelha', hex: '#e53935' }, { id: 'azul', nome: 'azul', m: 'azul', f: 'azul', hex: '#1e88e5' },
  { id: 'amarelo', nome: 'amarelo', m: 'amarelo', f: 'amarela', hex: '#fbc02d' }, { id: 'verde', nome: 'verde', m: 'verde', f: 'verde', hex: '#43a047' },
  { id: 'laranja', nome: 'cor de laranja', m: 'cor de laranja', f: 'cor de laranja', hex: '#fb8c00' }, { id: 'roxo', nome: 'roxo', m: 'roxo', f: 'roxa', hex: '#8e24aa' },
  { id: 'rosa', nome: 'cor-de-rosa', m: 'cor-de-rosa', f: 'cor-de-rosa', hex: '#f06292' }, { id: 'castanho', nome: 'castanho', m: 'castanho', f: 'castanha', hex: '#8d6e63' },
];
const cor = id => CORES_EDU.find(k => k.id === id) || CORES_EDU[0];
const FORMAS = {
  circulo:   { nome: 'círculo', o: 'o', svg: '<circle cx="50" cy="50" r="42"/>' },
  quadrado:  { nome: 'quadrado', o: 'o', svg: '<rect x="10" y="10" width="80" height="80" rx="6"/>' },
  triangulo: { nome: 'triângulo', o: 'o', svg: '<polygon points="50,8 94,90 6,90"/>' },
  estrela:   { nome: 'estrela', o: 'a', svg: '<polygon points="50,5 61,38 96,38 68,59 79,93 50,72 21,93 32,59 4,38 39,38"/>' },
  coracao:   { nome: 'coração', o: 'o', svg: '<path d="M50 90C18 66 4 46 13 26 22 8 43 10 50 28 57 10 78 8 87 26 96 46 82 66 50 90Z"/>' },
  losango:   { nome: 'losango', o: 'o', svg: '<polygon points="50,4 94,50 50,96 6,50"/>' },
};
const BICHOS = [['🐶', 'o cão'], ['🐱', 'o gato'], ['🐸', 'o sapo'], ['🐷', 'o porquinho'], ['🦆', 'o pato'], ['🐰', 'o coelho'], ['🐟', 'o peixe'], ['🐞', 'a joaninha'], ['🦁', 'o leão'], ['🐘', 'o elefante']];
const NATAL = [['🎄', 'a árvore de Natal'], ['⛄', 'o boneco de neve'], ['🎁', 'o presente'], ['🔔', 'o sino'], ['🕯️', 'a vela'], ['🧦', 'a meia'], ['🍬', 'o rebuçado'], ['🦌', 'a rena']];
// [país, capital, continente, símbolo, nome do símbolo]
const PAISES = [
  ['Portugal', 'Lisboa', 'Europa', '🐓', 'o galo de Barcelos'], ['Espanha', 'Madrid', 'Europa', '💃', 'a dança flamenca'],
  ['França', 'Paris', 'Europa', '🗼', 'a Torre Eiffel'], ['Itália', 'Roma', 'Europa', '🍕', 'a piza'],
  ['Reino Unido', 'Londres', 'Europa', '💂', 'o guarda real'], ['Alemanha', 'Berlim', 'Europa', '🥨', 'o pretzel'],
  ['Países Baixos', 'Amesterdão', 'Europa', '🌷', 'a tulipa'], ['Grécia', 'Atenas', 'Europa', '🏛️', 'o templo antigo'],
  ['Rússia', 'Moscovo', 'Europa', '🪆', 'a boneca matriosca'], ['Egito', 'Cairo', 'África', '🐪', 'o camelo'],
  ['Quénia', 'Nairobi', 'África', '🦁', 'o leão da savana'], ['Marrocos', 'Rabat', 'África', '🕌', 'a mesquita'],
  ['Cabo Verde', 'Praia', 'África', '🏝️', 'a ilha'], ['Brasil', 'Brasília', 'América do Sul', '🦜', 'a arara'],
  ['Peru', 'Lima', 'América do Sul', '🦙', 'o lama'], ['Argentina', 'Buenos Aires', 'América do Sul', '🧉', 'o mate'],
  ['México', 'Cidade do México', 'América do Norte', '🌮', 'o taco'], ['Estados Unidos', 'Washington', 'América do Norte', '🗽', 'a Estátua da Liberdade'],
  ['Canadá', 'Otava', 'América do Norte', '🍁', 'a folha de ácer'], ['China', 'Pequim', 'Ásia', '🐼', 'o panda'],
  ['Japão', 'Tóquio', 'Ásia', '🗻', 'o monte Fuji'], ['Índia', 'Nova Deli', 'Ásia', '🐘', 'o elefante'],
  ['Austrália', 'Camberra', 'Oceânia', '🦘', 'o canguru'], ['Nova Zelândia', 'Wellington', 'Oceânia', '🥝', 'o kiwi'],
];
// «de França», «do Brasil»...
const DE_PAIS = { 'Reino Unido': 'do', Alemanha: 'da', 'Países Baixos': 'dos', 'Grécia': 'da', 'Rússia': 'da', Egito: 'do', 'Quénia': 'do', Brasil: 'do', Peru: 'do', Argentina: 'da',
  'México': 'do', 'Estados Unidos': 'dos', 'Canadá': 'do', China: 'da', 'Japão': 'do', 'Índia': 'da', 'Austrália': 'da', 'Nova Zelândia': 'da' };
const dePais = i => `${DE_PAIS[PAISES[i][0]] || 'de'} ${PAISES[i][0]}`;
const CONTINENTES = { Europa: 'da Europa', 'África': 'de África', 'Ásia': 'da Ásia', 'Oceânia': 'da Oceânia', 'América do Sul': 'da América do Sul', 'América do Norte': 'da América do Norte' };
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

/* --- Sorte com semente: o mesmo nível desenha-se sempre igual, em todos os aparelhos --- */
function semente(texto) {
  let a = Math.floor(sorte(texto) * 4294967296);
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const um = (R, l) => l[Math.floor(R() * l.length)];
const mistura = (R, l) => { const r = [...l]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };

/* --- As coisas que aparecem nos desenhos --- */
function coisaMateus(R, L) {
  const k = um(R, ['forma', 'forma', 'forma', 'emoji', ...(L >= 2 ? ['num'] : []), ...(L >= 4 ? ['letra'] : [])]), c = um(R, CORES_EDU).id;
  if (k === 'forma') return { k, forma: um(R, Object.keys(FORMAS)), cor: c };
  if (k === 'num') return { k, v: 1 + Math.floor(R() * 10), cor: c };
  if (k === 'letra') return { k, v: um(R, LETRAS), cor: c };
  const [e, nome] = um(R, [...BICHOS, ...NATAL]); return { k, e, nome };
}
function coisaCatarina(R, L) {
  const k = um(R, ['pais', 'pais', 'pais', 'natal', 'forma', ...(L >= 3 ? ['num', 'ingles'] : [])]);
  if (k === 'pais') { const i = Math.floor(R() * PAISES.length); return { k: 'emoji', e: PAISES[i][3], nome: PAISES[i][4], pais: i }; }
  if (k === 'ingles') { const [e, en] = um(R, INGLES); return { k: 'emoji', e, en, nome: `«${en}»` }; }
  if (k === 'num') return { k, v: 10 + Math.floor(R() * 90), cor: um(R, CORES_EDU).id };
  if (k === 'forma') return { k, forma: um(R, Object.keys(FORMAS)), cor: um(R, CORES_EDU).id };
  const [e, nome] = um(R, NATAL); return { k: 'emoji', e, nome };
}
function desenho(x) {
  if (x.k === 'forma') return `<svg viewBox="0 0 100 100" aria-hidden="true" fill="${cor(x.cor).hex}" stroke="#0004" stroke-width="3">${FORMAS[x.forma].svg}</svg>`;
  if (x.k === 'num' || x.k === 'letra') return `<span class="glifo" style="color:${cor(x.cor).hex}">${x.v}</span>`;
  return `<span class="emo">${x.e}</span>`;
}
function descrever(x) {
  if (x.k === 'forma') { const f = FORMAS[x.forma]; return `${f.o} ${f.nome} ${f.o === 'a' ? cor(x.cor).f : cor(x.cor).m}`; }
  if (x.k === 'num') return `o número ${x.v}`;
  if (x.k === 'letra') return `a letra ${x.v}`;
  return x.nome;
}

// Grelha com folga, para as coisas não se tocarem. A cena é 4 por 3.
function espalhar(R, coisas) {
  const n = coisas.length, col = Math.ceil(Math.sqrt(n * 1.3 * 4 / 3)), lin = Math.ceil(n * 1.3 / col);
  const casas = mistura(R, Array.from({ length: col * lin }, (_, i) => i)).slice(0, n);
  const tam = 0.8 * Math.min(100 / col, 75 / lin);
  coisas.forEach((x, j) => {
    const i = casas[j];
    x.x = ((i % col) + 0.5 + (R() - 0.5) * 0.2) / col * 100;
    x.y = (Math.floor(i / col) + 0.5 + (R() - 0.5) * 0.2) / lin * 100;
  });
  return tam;
}

/* --- Diferenças --- */
function mudar(R, x, m) {
  const r = { ...x }, sorteio = R();
  if (sorteio < 0.18) return { ...r, sumiu: true };
  if (!m && x.k === 'emoji' && sorteio < 0.32) return { ...r, virou: true };
  if (x.k === 'forma') { if (R() < 0.5) r.cor = um(R, CORES_EDU.filter(k => k.id !== x.cor)).id; else r.forma = um(R, Object.keys(FORMAS).filter(f => f !== x.forma)); }
  else if (x.k === 'num') {
    const ao = Number(String(x.v).split('').reverse().join(''));
    r.v = m ? um(R, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter(v => v !== x.v)) : ao !== x.v && x.v % 10 ? ao : x.v <= 89 ? x.v + 10 : x.v - 10;
  } else if (x.k === 'letra') r.v = um(R, LETRAS.filter(l => l !== x.v));
  else if (x.pais !== undefined) { const i = um(R, PAISES.map((_, j) => j).filter(j => j !== x.pais)); Object.assign(r, { e: PAISES[i][3], nome: PAISES[i][4], pais: i }); }
  else if (x.en) { const [e, en] = um(R, INGLES.filter(([y]) => y !== x.e)); Object.assign(r, { e, en, nome: `«${en}»` }); }
  else { const [e, nome] = um(R, (m ? [...BICHOS, ...NATAL] : NATAL).filter(([y]) => y !== x.e)); Object.assign(r, { e, nome }); }
  return r;
}
function explicar(a, b) {
  if (b.sumiu) return `Desapareceu ${descrever(a)}.`;
  if (b.virou) return `${cap(descrever(a))} está de pernas para o ar.`;
  if (a.pais !== undefined) return `${a.e} ${cap(a.nome)} é ${dePais(a.pais)}; ${b.e} ${b.nome} é ${dePais(b.pais)}.`;
  if (a.en) return `Era ${a.e} ${a.nome}, agora é ${b.e} ${b.nome}.`;
  return `Era ${descrever(a)}, agora é ${descrever(b)}.`;
}
function cenaDif(c, L) {
  const R = semente(`${c}|dif|${L}`), m = c === 'mateus';
  const n = m ? Math.min(14, 6 + L) : Math.min(24, 10 + L), nd = m ? Math.min(6, 3 + Math.floor(L / 5)) : Math.min(8, 4 + Math.floor(L / 5));
  const a = Array.from({ length: n }, () => (m ? coisaMateus(R, L) : coisaCatarina(R, L)));
  const tam = espalhar(R, a), b = a.map(x => ({ ...x })), difs = {};
  for (const i of mistura(R, a.map((_, i) => i)).slice(0, nd)) { b[i] = mudar(R, a[i], m); difs[i] = explicar(a[i], b[i]); }
  // No fim, uma pergunta: o Mateus conta, a Catarina responde sobre os países do desenho.
  const paises = [...new Set([...a, ...b].filter(x => x.pais !== undefined).map(x => x.pais))];
  const quiz = m ? [{ texto: 'Quantas diferenças encontraste?', certa: nd, opcoes: mistura(R, [nd - 1, nd, nd + 1]) }]
    : mistura(R, paises).slice(0, 2).map((i, j) => perguntaSobre(R, i, j));
  return { a, b, difs, tam, total: nd, quiz };
}
function perguntaSobre(R, i, tipo = Math.floor(R() * 3)) {
  const [pais, capital, cont, e] = PAISES[i], outros = mistura(R, PAISES.filter((_, j) => j !== i));
  if (tipo % 3 === 0) return { texto: `Qual é a capital ${dePais(i)}?`, certa: capital, opcoes: mistura(R, [capital, ...outros.slice(0, 3).map(p => p[1])]) };
  if (tipo % 3 === 1) return { texto: `Em que continente fica ${pais}?`, certa: cont, opcoes: mistura(R, [cont, ...mistura(R, Object.keys(CONTINENTES).filter(k => k !== cont)).slice(0, 3)]) };
  return { texto: `${e} é um símbolo de que país?`, certa: pais, opcoes: mistura(R, [pais, ...outros.slice(0, 3).map(p => p[0])]) };
}

/* --- Objetos escondidos --- */
function alvoMateus(R, L) {
  const tipo = um(R, L <= 3 ? ['forma', 'bicho', ...(L >= 2 ? ['num'] : [])] : ['corForma', 'corForma', 'num', 'bicho', ...(L >= 5 ? ['letra'] : [])]);
  const c = um(R, CORES_EDU).id, f = um(R, Object.keys(FORMAS));
  if (tipo === 'forma') return { pista: `Encontra ${FORMAS[f].o} ${FORMAS[f].nome}`, coisa: { k: 'forma', forma: f, cor: c }, serve: x => x.k === 'forma' && x.forma === f };
  if (tipo === 'corForma') { const x0 = { k: 'forma', forma: f, cor: c }; return { pista: `Encontra ${descrever(x0)}`, coisa: x0, serve: x => x.k === 'forma' && x.forma === f && x.cor === c }; }
  if (tipo === 'num') { const v = 1 + Math.floor(R() * 10); return { pista: `Encontra o número ${v}`, coisa: { k: 'num', v, cor: c }, serve: x => x.k === 'num' && x.v === v }; }
  if (tipo === 'letra') { const v = um(R, LETRAS); return { pista: `Encontra a letra ${v}`, coisa: { k: 'letra', v, cor: c }, serve: x => x.k === 'letra' && x.v === v }; }
  const [e, nome] = um(R, BICHOS); return { pista: `Encontra ${nome}`, coisa: { k: 'emoji', e, nome }, serve: x => x.e === e };
}
function alvoCatarina(R, L) {
  const tipo = um(R, ['capital', 'capital', 'continente', ...(L <= 4 ? ['pais'] : []), ...(L >= 2 ? ['tabuada'] : []), ...(L >= 3 ? ['ingles'] : [])]);
  const i = Math.floor(R() * PAISES.length), [pais, capital, cont, e, nome] = PAISES[i], coisa = { k: 'emoji', e, nome, pais: i };
  if (tipo === 'capital') return { pista: `Encontra o símbolo do país cuja capital é ${capital}`, coisa, serve: x => x.pais === i, saber: `${e} ${cap(nome)}: ${pais}, capital ${capital}.` };
  if (tipo === 'pais') return { pista: `Encontra o símbolo ${dePais(i)}`, coisa, serve: x => x.pais === i, saber: `${e} ${cap(nome)}: ${pais}, capital ${capital}.` };
  if (tipo === 'continente') return { pista: `Encontra o símbolo de um país ${CONTINENTES[cont]}`, coisa, serve: x => x.pais !== undefined && PAISES[x.pais][2] === cont, saber: `${e} ${pais} fica ${CONTINENTES[cont].replace(/^d/, 'n')}.` };
  if (tipo === 'tabuada') {
    let a, b; do { a = 2 + Math.floor(R() * 8); b = 2 + Math.floor(R() * 8); } while (a * b < 10);
    return { pista: `Encontra o resultado de ${a} × ${b}`, coisa: { k: 'num', v: a * b, cor: um(R, CORES_EDU).id }, serve: x => x.k === 'num' && x.v === a * b, saber: `${a} × ${b} = ${a * b}` };
  }
  const [ei, en] = um(R, INGLES); return { pista: `Encontra: «${en}»`, coisa: { k: 'emoji', e: ei, en, nome: `«${en}»` }, serve: x => x.e === ei, saber: `${ei} em inglês é «${en}».` };
}
function cenaObj(c, L) {
  const R = semente(`${c}|obj|${L}`), m = c === 'mateus';
  const n = m ? Math.min(30, 12 + 2 * L) : Math.min(44, 20 + 2 * L), k = (m ? 3 : 4) + (L >= 8 ? 1 : 0);
  const alvos = [];
  for (let t = 0; alvos.length < k && t < 300; t++) {
    const a = m ? alvoMateus(R, L) : alvoCatarina(R, L);
    if (!alvos.some(x => x.serve(a.coisa) || a.serve(x.coisa))) alvos.push(a);
  }
  const coisas = alvos.map((a, i) => ({ ...a.coisa, alvo: i }));
  for (let t = 0; coisas.length < n && t < 3000; t++) { const x = m ? coisaMateus(R, L) : coisaCatarina(R, L); if (!alvos.some(a => a.serve(x))) coisas.push(x); }
  const baralhadas = mistura(R, coisas), tam = espalhar(R, baralhadas);
  return { coisas: baralhadas, tam, alvos: alvos.map(({ pista, saber }) => ({ pista, saber })), total: alvos.length, quiz: [] };
}

/* --- Níveis e partidas --- */
const tarefasFeitas = c => registosDe(c).filter(r => r.tipo === 'tarefa').length;
const niveisAbertos = c => Math.min(NIVEIS, 1 + Math.floor(tarefasFeitas(c) / TAREFAS_POR_NIVEL));
const estrelasNivel = (c, tipo, L) => E.jogos[c].niveis?.[tipo]?.[L] || 0;
const proximoNivel = (c, tipo) => Math.min(niveisAbertos(c), (Object.keys(E.jogos[c].niveis?.[tipo] || {}).map(Number).reduce((a, b) => Math.max(a, b), 0)) + 1);

function cartoesAventura(c) {
  const pequeno = c === 'mateus', a = E.animais[c];
  const cartao = (tipo, g) => `<button class="folha aventura" data-acao="niveis" data-id="${tipo}"><span class="grande">${g.icone}</span><b>${esc(g.nome)}</b>
    <small>${pequeno ? `⭐ ${proximoNivel(c, tipo)}` : `Nível ${proximoNivel(c, tipo)} · ${niveisAbertos(c)} de ${NIVEIS} abertos`}</small></button>`;
  return `<section class="aventuras">${Object.entries(CENAS).map(([t, g]) => cartao(t, g)).join('')}
    <button class="folha aventura" data-acao="aba" data-id="tempo"><span class="grande">${a ? ANIMAIS_LISTA[a.tipo][0] : '🐾'}</span><b>${a ? esc(a.nome) : 'O meu animal'}</b>
      <small>${pequeno ? '⏰' : 'Cuida dele com os teus minutos'}</small></button></section>`;
}

function ecraNiveis() {
  const c = ecra.crianca, tipo = ecra.jogo, g = CENAS[tipo], abertos = niveisAbertos(c), pequeno = c === 'mateus';
  const faltam = TAREFAS_POR_NIVEL - (tarefasFeitas(c) % TAREFAS_POR_NIVEL);
  return `${topo(c, 'jogos')}<section class="folha jogadas">${estadoJogadas(c)}</section>
    <section class="folha"><h2>${g.icone} ${esc(g.nome)}</h2>${pequeno ? '' : `<p class="detalhe">${esc(g.como)} ${abertos < NIVEIS ? `Faz mais ${faltam} ${faltam === 1 ? 'tarefa' : 'tarefas'} para abrir o nível ${abertos + 1}.` : 'Já abriste todos os níveis!'}</p>`}
    <div class="niveis">${Array.from({ length: NIVEIS }, (_, i) => i + 1).map(L => {
      const e = estrelasNivel(c, tipo, L), aberto = L <= abertos;
      return `<button class="nivel ${aberto ? '' : 'fechado'} ${e ? 'feito' : ''}" data-acao="nivel" data-id="${L}" aria-label="Nível ${L}${aberto ? `, ${e} estrelas` : ', fechado'}"><b>${aberto ? L : '🔒'}</b><small>${aberto ? '⭐'.repeat(e) || '·' : ''}</small></button>`;
    }).join('')}</div>
    <button class="bt claro" data-acao="aba" data-id="jogos">◀ ${pequeno ? '' : 'Voltar'}</button></section>`;
}

let cena = null;
function comecarCena(c, tipo, L) {
  const d = tipo === 'dif' ? cenaDif(c, L) : cenaObj(c, L);
  cena = { c, tipo, L, ...d, achadas: [], falhas: 0, ajudas: 0, qi: -1, erradas: [], certa: false, fim: false, nota: '', brilho: null };
  if (c === 'mateus') dizer(tipo === 'dif' ? CENAS.dif.como : cena.alvos[0].pista);
}
const porAchar = () => (cena.tipo === 'dif' ? Object.keys(cena.difs).map(Number) : cena.alvos.map((_, i) => i)).filter(i => !cena.achadas.includes(i));

function quadro(lista, lado) {
  return `<div class="cena-quadro" role="group" aria-label="${lado === 'b' ? 'Segundo desenho' : 'Desenho'}">${lista.map((x, i) => {
    const id = cena.tipo === 'dif' ? i : x.alvo ?? -1, achada = id >= 0 && cena.achadas.includes(id);
    return `<button class="coisa ${x.sumiu ? 'sumiu' : ''} ${x.virou ? 'virou' : ''} ${achada ? 'achada' : ''} ${cena.brilho === id && id >= 0 ? 'brilha' : ''}" style="left:${x.x}%;top:${x.y}%;width:${cena.tam}%;font-size:${cena.tam * 0.72}cqw"
      data-acao="coisa" data-id="${lado}:${i}" aria-label="${esc(descrever(x))}">${x.sumiu ? '' : desenho(x)}</button>`;
  }).join('')}</div>`;
}

function ecraCena() {
  if (!cena) return ecraJogos();
  const { c, tipo, L } = cena, pequeno = c === 'mateus', g = CENAS[tipo];
  const cabecalho = `<header class="topo"><button class="voltar" data-acao="sair-cena" aria-label="Sair do jogo">✖️<small>sair</small></button><h1>${g.icone} ${pequeno ? L : `Nível ${L}`}</h1><span class="ajudante">${boneco(c)}</span></header>
    <div class="barra progresso" role="img" aria-label="${cena.achadas.length} de ${cena.total}"><i style="width:${cena.achadas.length / cena.total * 100}%"></i></div>`;
  if (cena.fim) return `${cabecalho}<section class="centro folha fim-jogo"><span class="grande">${'⭐'.repeat(cena.estrelas)}</span><h2>${['Boa tentativa!', 'Muito bem!', 'Espetacular!'][cena.estrelas - 1]}</h2>
    ${L < NIVEIS ? `<p>${L + 1 <= niveisAbertos(c) ? (pequeno ? '➡️' : `O nível ${L + 1} já está aberto!`) : pequeno ? `🔒 ✅✅` : `Faz mais tarefas para abrir o nível ${L + 1}.`}</p>` : ''}
    <button class="bt forte" data-acao="niveis" data-id="${tipo}">${pequeno ? '👍' : 'Voltar aos níveis'}</button></section>`;
  if (cena.qi >= 0) {
    const p = cena.quiz[cena.qi];
    return `${cabecalho}<section class="folha pergunta"><p class="detalhe">${pequeno ? '❓' : 'Pergunta bónus'}</p><button class="ouvir" data-acao="dizer" data-texto="${esc(p.texto)}" aria-label="Ouvir a pergunta">🔊</button><h2>${esc(p.texto)}</h2>
      <div class="respostas">${p.opcoes.map((o, i) => `<button data-acao="resposta-cena" data-id="${i}" class="${cena.certa && o === p.certa ? 'boa' : cena.erradas.includes(i) ? 'ma' : ''}" ${cena.erradas.includes(i) ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div></section>`;
  }
  const pistas = tipo === 'obj' ? `<ul class="pistas">${cena.alvos.map((a, i) => `<li class="${cena.achadas.includes(i) ? 'ok' : ''}"><button data-acao="dizer" data-texto="${esc(a.pista)}" aria-label="Ouvir: ${esc(a.pista)}">${cena.achadas.includes(i) ? '✅' : '🔊'}</button> ${pequeno && !cena.achadas.includes(i) ? '' : esc(a.pista)}</li>`).join('')}</ul>`
    : `<p class="pistas">${pequeno ? `🔍 ${'✅'.repeat(cena.achadas.length)}${'⬜'.repeat(cena.total - cena.achadas.length)}` : `Diferenças: ${cena.achadas.length} de ${cena.total}`}</p>`;
  return `${cabecalho}<section class="folha cena-jogo">${pistas}${cena.nota ? `<p class="nota-cena">${esc(cena.nota)}</p>` : ''}
    <div class="cena-quadros ${tipo}">${tipo === 'dif' ? quadro(cena.a, 'a') + quadro(cena.b, 'b') : quadro(cena.coisas, 'o')}</div>
    <button class="bt claro" data-acao="ajuda-cena">💡 ${pequeno ? '' : 'Ajuda (custa uma estrela)'}</button></section>`;
}

function acabarCena() {
  const n = cena.falhas + cena.ajudas * 2;
  cena.fim = true; cena.estrelas = n <= 1 ? 3 : n <= 4 ? 2 : 1;
  const j = E.jogos[cena.c]; j.niveis ||= { dif: {}, obj: {} }; j.niveis[cena.tipo] ||= {};
  j.niveis[cena.tipo][cena.L] = Math.max(j.niveis[cena.tipo][cena.L] || 0, cena.estrelas);
  guardar(); mostrar(); tocar(SOM_PREMIO); festa(cena.estrelas * 4);
  if (cena.c === 'mateus') dizer('Muito bem!');
}
function depoisDeAchar() {
  if (porAchar().length) {
    if (cena.c === 'mateus' && cena.tipo === 'obj') { const i = porAchar()[0]; setTimeout(() => dizer(cena.alvos[i].pista), 1400); }
    return mostrar();
  }
  const esta = cena;
  setTimeout(() => { if (cena !== esta || ecra.nome !== 'cena') return; if (cena.quiz.length) { cena.qi = 0; mostrar(); if (cena.c === 'mateus') dizer(cena.quiz[0].texto); } else acabarCena(); }, 1500);
  mostrar();
}

const ACOES_CENA = {
  niveis(tipo) { if (Object.hasOwn(CENAS, tipo)) { cena = null; ir('niveis', { crianca: ecra.crianca, jogo: tipo }); } },
  nivel(id) {
    const c = ecra.crianca, tipo = ecra.jogo, L = Number(id), j = jogadas(c);
    if (!Object.hasOwn(CENAS, tipo) || !(L >= 1 && L <= NIVEIS)) return;
    if (L > niveisAbertos(c)) {
      const faltam = (L - 1) * TAREFAS_POR_NIVEL - tarefasFeitas(c), t = `Este nível abre quando fizeres mais ${faltam} ${faltam === 1 ? 'tarefa' : 'tarefas'}.`;
      avisar(`🔒 ${t}`); if (c === 'mateus') dizer(t); return;
    }
    if (!j.livres) { const t = j.acabou ? 'Por hoje já chega de jogos. Amanhã há mais!' : 'Faz mais tarefas para ganhares uma jogada!'; avisar(`🔒 ${t}`); if (c === 'mateus') dizer(t); return; }
    E.jogos[c].usadas = j.usadas + 1; E.jogos[c].data = hoje(); guardar();
    comecarCena(c, tipo, L); ir('cena', { crianca: c, jogo: tipo });
  },
  coisa(id) {
    if (!cena || cena.fim || cena.qi >= 0) return;
    const [lado, n] = id.split(':'), i = Number(n);
    const x = (lado === 'a' ? cena.a : lado === 'b' ? cena.b : cena.coisas)?.[i]; if (!x) return;
    const alvo = cena.tipo === 'dif' ? (Object.hasOwn(cena.difs, i) ? i : -1) : x.alvo ?? -1;
    if (alvo < 0 || cena.achadas.includes(alvo)) {
      if (alvo >= 0) return;
      cena.falhas++; tocar([330, 262]); if (cena.c === 'mateus') dizer('Aí não. Tenta outra vez!');
      cena.nota = cena.c === 'mateus' ? '' : 'Aí não está. Tenta outra vez!'; return mostrar();
    }
    cena.achadas.push(alvo); cena.brilho = null; tocar([659, 880]);
    cena.nota = cena.tipo === 'dif' ? cena.difs[alvo] : cena.alvos[alvo].saber || `Encontraste ${descrever(x)}!`;
    if (cena.c === 'mateus') dizer(cena.nota);
    depoisDeAchar();
  },
  'ajuda-cena'() {
    if (!cena || cena.fim) return;
    const i = porAchar()[0]; if (i === undefined) return;
    cena.ajudas++; cena.brilho = i; mostrar();
    if (cena.c === 'mateus') dizer('Olha para o que está a brilhar!');
  },
  'resposta-cena'(id) {
    const p = cena?.quiz?.[cena.qi]; if (!p || cena.certa) return;
    const i = Number(id);
    if (p.opcoes[i] !== p.certa) { if (!cena.erradas.includes(i)) cena.erradas.push(i); tocar([330, 262]); if (cena.c === 'mateus') dizer('Tenta outra vez!'); return mostrar(); }
    cena.certa = true; tocar([659, 880]); mostrar();
    const esta = cena;
    setTimeout(() => {
      if (cena !== esta || ecra.nome !== 'cena') return;
      cena.qi++; cena.certa = false; cena.erradas = [];
      if (cena.qi >= cena.quiz.length) { cena.qi = -1; acabarCena(); } else { mostrar(); if (cena.c === 'mateus') dizer(cena.quiz[cena.qi].texto); }
    }, 900);
  },
  'sair-cena'() { const tipo = cena?.tipo || ecra.jogo; cena = null; ir('niveis', { crianca: ecra.crianca, jogo: tipo }); },
};
