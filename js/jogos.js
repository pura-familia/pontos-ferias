'use strict';

/* ============ Jogos educativos ============
   Cada 2 tarefas feitas no dia dão 1 jogada, até ao máximo que os pais escolherem.
   Os jogos não dão pontos: assim os dois continuam com as mesmas oportunidades. */

const TAREFAS_POR_JOGADA = 2;
const sorteio = n => Math.floor(Math.random() * n);
const entre = (a, b) => a + sorteio(b - a + 1);
const escolher = lista => lista[sorteio(lista.length)];
function baralhar(lista) {
  const r = [...lista];
  for (let i = r.length - 1; i > 0; i--) { const j = sorteio(i + 1); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}
// Resposta certa + (n-1) erradas diferentes, baralhadas.
const opcoesDe = (certa, erradas, n) => baralhar([certa, ...baralhar([...new Set(erradas)].filter(x => x !== certa)).slice(0, n - 1)]);

/* --- Mateus (5 anos): contar, letras, sequências, memória --- */
const ANIMAIS = [['🐶', 'cães'], ['🐱', 'gatos'], ['🐸', 'sapos'], ['🐷', 'porquinhos'], ['🦆', 'patos'], ['🐰', 'coelhos'], ['🐟', 'peixes'], ['🐞', 'joaninhas']];
function perguntaContar() {
  const n = entre(2, 10), [e, nome] = escolher(ANIMAIS);
  return { texto: `${nome === 'joaninhas' ? 'Quantas' : 'Quantos'} ${nome} vês?`,
    ver: `<div class="contar">${Array.from({ length: n }, () => `<span>${e}</span>`).join('')}</div>`,
    certa: n, opcoes: opcoesDe(n, [n - 2, n - 1, n + 1, n + 2].filter(x => x > 0 && x <= 10), 3) };
}
const PALAVRAS = [['🐱', 'Gato'], ['⚽', 'Bola'], ['☀️', 'Sol'], ['🦆', 'Pato'], ['🍇', 'Uvas'], ['🌸', 'Flor'], ['🦁', 'Leão'], ['🍎', 'Maçã'], ['🐮', 'Vaca'], ['🎲', 'Dado'], ['🐢', 'Tartaruga'], ['🐝', 'Abelha'], ['🐘', 'Elefante'], ['🥚', 'Ovo'], ['🐭', 'Rato'], ['🦓', 'Zebra'], ['☁️', 'Nuvem'], ['🍌', 'Banana'], ['🚀', 'Foguetão'], ['🐵', 'Macaco'], ['🌙', 'Lua'], ['🦷', 'Dente'], ['🐼', 'Panda'], ['🐑', 'Ovelha']];
const LETRAS = [...'ABDEFGLMNOPRSTUVZ'];
function perguntaLetra() {
  const [e, p] = escolher(PALAVRAS), l = p[0];
  return { texto: `${p}. Por que letra começa?`, ver: `<div class="figura">${e}</div>`, certa: l, opcoes: opcoesDe(l, LETRAS, 3) };
}
const GRUPOS = [['🔴', '🔵', '🟡'], ['🍎', '🍌', '🍇'], ['🐶', '🐱', '🐭'], ['⭐', '🌙', '☀️'], ['🚗', '🚌', '🚲'], ['🎄', '🎁', '⛄']];
function perguntaSequencia() {
  const g = baralhar(escolher(GRUPOS)), padrao = escolher([[0, 1], [0, 1], [0, 0, 1], [0, 1, 1], [0, 1, 2]]);
  const tamanho = padrao.length === 2 ? 5 : entre(5, 6), em = i => g[padrao[i % padrao.length]];
  return { texto: 'O que vem a seguir?', ver: `<div class="sequencia">${Array.from({ length: tamanho }, (_, i) => `<span>${em(i)}</span>`).join('')}<span class="falta-um">?</span></div>`,
    certa: em(tamanho), opcoes: baralhar(g) };
}

/* --- Catarina (9 anos, 4.º ano): tabuada, problemas, ortografia, inglês --- */
function perguntaTabuada() {
  const a = entre(3, 9), b = entre(2, 9), n = a * b;
  return { texto: `${a} × ${b} = ?`, ver: '', certa: n, opcoes: opcoesDe(n, [a * (b + 1), a * (b - 1), (a + 1) * b, (a - 1) * b, n + 2, n - 2, n + 10].filter(x => x > 0), 4) };
}
const euros = c => `${Math.floor(c / 100)},${String(c % 100).padStart(2, '0')} €`;
const horas = m => `${Math.floor(m / 60) % 24}:${String(m % 60).padStart(2, '0')}`;
const perto = (n, passo = 1) => [n + passo, n - passo, n + 2 * passo, n - 2 * passo, n + 10, n - 10].filter(x => x > 0);
const PROBLEMAS = [
  () => { const a = entre(3, 8), b = entre(11, 25); return [`Há ${a} caixas com ${b} lápis cada uma. Quantos lápis são ao todo?`, a * b, [...perto(a * b, b), a * b + a, a + b]]; },
  () => { const a = entre(3, 9), q = entre(4, 12); return [`${a * q} bolachas são divididas igualmente por ${a} amigos. Quantas recebe cada um?`, q, perto(q)]; },
  () => { const a = entre(60, 98), b = entre(15, 39), d = entre(11, 29), r = a - b + d; return [`A Rita tinha ${a} autocolantes. Deu ${b} e depois ganhou ${d}. Com quantos ficou?`, r, [...perto(r), a - b - d, a - b].filter(x => x > 0)]; },
  () => { const n = entre(4, 15); return [`Numa caixa há ${n * 4} bombons. A avó comeu um quarto. Quantos comeu?`, n, [n * 2, n + 4, n + 1, n - 1, n * 3]]; },
  () => { const nota = escolher([1000, 2000]), custo = entre(5, nota / 50 - 3) * 50, t = nota - custo; return [`Um livro custa ${euros(custo)}. Pagas com uma nota de ${nota / 100} €. Quanto recebes de troco?`, euros(t), [t + 50, t - 50, t + 100, t + 200].filter(x => x > 0).map(euros)]; },
  () => { const i = entre(28, 36) * 30, d = escolher([75, 90, 105, 120]), f = i + d; return [`O filme começa às ${horas(i)} e dura ${Math.floor(d / 60)} h${d % 60 ? ` e ${d % 60} min` : ''}. A que horas acaba?`, horas(f), [f + 15, f - 15, f + 30, f - 30, f + 60].map(horas)]; },
  () => { const l = entre(4, 12), w = entre(3, 9), p = 2 * (l + w); return [`Um jardim retangular tem ${l} m de comprimento e ${w} m de largura. Qual é o perímetro?`, `${p} m`, [l * w, l + w, p + 2, p - 2, p + 4].map(x => `${x} m`)]; },
];
function perguntaProblema(i) {
  const [texto, certa, erradas] = PROBLEMAS[i % PROBLEMAS.length]();
  return { texto, ver: '', certa, opcoes: opcoesDe(certa, erradas, 4) };
}
const ORTOGRAFIA = [['passear', 'paçear', 'pacear'], ['cabeça', 'cabessa', 'cabesa'], ['pássaro', 'páçaro', 'pásaro'], ['açúcar', 'assúcar', 'asúcar'], ['caixa', 'caicha', 'caixsa'], ['chuva', 'xuva', 'chuvva'], ['mesa', 'meza', 'messa'], ['fazer', 'faser', 'fasser'], ['beleza', 'belesa', 'belessa'], ['girafa', 'jirafa', 'girrafa'], ['laranja', 'laranga', 'larranja'], ['exame', 'ezame', 'izame'], ['cozinha', 'cosinha', 'cuzinha'], ['princesa', 'princeza', 'prinsesa'], ['nascer', 'nacer', 'nasser'], ['piscina', 'pissina', 'picina'], ['hoje', 'oje', 'hoge'], ['também', 'tambem', 'tanbém'], ['tesouro', 'tezouro', 'tessouro'], ['peixe', 'peiche', 'pexe'], ['abraço', 'abrasso', 'abraso'], ['bússola', 'búçola', 'búsola'], ['gelado', 'jelado', 'gellado'], ['chapéu', 'xapéu', 'chapeu'], ['lição', 'lissão', 'lisão'], ['sossego', 'socego', 'sosego'], ['homem', 'omem', 'homen'], ['vizinho', 'visinho', 'vezinho'], ['coração', 'corassão', 'curação'], ['excelente', 'esselente', 'eiscelente']];
let palavrasDoJogo = [];
function perguntaOrtografia(i) {
  if (i === 0) palavrasDoJogo = baralhar(ORTOGRAFIA);
  const p = palavrasDoJogo[i];
  return { texto: 'Que palavra está bem escrita?', ver: '', certa: p[0], opcoes: baralhar(p) };
}
const INGLES = [['🐶', 'dog'], ['🐱', 'cat'], ['🍎', 'apple'], ['☀️', 'sun'], ['📖', 'book'], ['🏠', 'house'], ['🐟', 'fish'], ['🌳', 'tree'], ['⭐', 'star'], ['🚗', 'car'], ['🍞', 'bread'], ['🥛', 'milk'], ['🐴', 'horse'], ['🦆', 'duck'], ['🌙', 'moon'], ['🧀', 'cheese'], ['🐦', 'bird'], ['🔑', 'key'], ['👟', 'shoe'], ['⛄', 'snowman'], ['🎁', 'gift'], ['🔔', 'bell'], ['🌧️', 'rain'], ['🪑', 'chair']];
const FIGURAS = ['🦖', '🚀', '🎄', '🍓', '🐢', '⚽', '🦁', '🌈', '🚒', '🐙', '🎁', '🍕', '🦋', '🚜'];

const JOGOS = {
  mateus: {
    contar:    { nome: 'Contar', icone: '🔢', pergunta: perguntaContar, total: 6 },
    letras:    { nome: 'Letras', icone: '🔤', pergunta: perguntaLetra, total: 6 },
    sequencia: { nome: 'O que vem a seguir', icone: '🧩', pergunta: perguntaSequencia, total: 6 },
    memoria:   { nome: 'Memória', icone: '🃏', memoria: () => baralhar(FIGURAS).slice(0, 6).map(f => [f, f]) },
  },
  catarina: {
    tabuada:    { nome: 'Tabuada', icone: '✖️', sobre: 'Multiplicar sem hesitar', pergunta: perguntaTabuada, total: 10 },
    problemas:  { nome: 'Problemas', icone: '🧮', sobre: 'Dinheiro, horas e contas', pergunta: perguntaProblema, total: 7 },
    ortografia: { nome: 'Ortografia', icone: '✏️', sobre: 'Descobre a palavra certa', pergunta: perguntaOrtografia, total: 8 },
    ingles:     { nome: 'Memória em inglês', icone: '💬', sobre: 'Junta a imagem à palavra', memoria: () => baralhar(INGLES).slice(0, 8) },
  },
};

/* --- Jogadas do dia --- */
const jogosIniciais = () => ({ mateus: { data: '', usadas: 0, estrelas: {}, niveis: { dif: {}, obj: {} } }, catarina: { data: '', usadas: 0, estrelas: {}, niveis: { dif: {}, obj: {} } } });
function lerJogos(v) {
  const r = jogosIniciais();
  for (const c of Object.keys(r)) {
    const x = v?.[c]; if (!x) continue;
    r[c].data = eData(x.data) ? x.data : ''; r[c].usadas = Math.max(0, inteiro(x.usadas));
    for (const id of Object.keys(JOGOS[c])) if (x.estrelas?.[id]) r[c].estrelas[id] = Math.min(3, Math.max(0, inteiro(x.estrelas[id])));
    for (const t of ['dif', 'obj']) for (const [L, n] of Object.entries(x.niveis?.[t] || {})) if (inteiro(L) >= 1 && inteiro(L) <= 99) r[c].niveis[t][inteiro(L)] = Math.min(3, Math.max(0, inteiro(n)));
  }
  return r;
}
const tarefasHoje = c => diferentes(registosDe(c).filter(r => r.tipo === 'tarefa' && r.data === hoje()));
// Os blocos de rotina completos (manhã, almoço, jantar) dão uma jogada extra cada, além do máximo.
function jogadas(c) {
  const usadas = E.jogos[c].data === hoje() ? E.jogos[c].usadas : 0, extra = E.maxJogadas ? blocosFeitos(c, hoje()).length : 0;
  const ganhas = Math.min(E.maxJogadas, Math.floor(tarefasHoje(c) / TAREFAS_POR_JOGADA)) + extra;
  return { usadas, livres: Math.max(0, ganhas - usadas), acabou: usadas >= E.maxJogadas + extra && extra >= BLOCOS_SURPRESA.length };
}

function estadoJogadas(c) {
  const j = jogadas(c), pequeno = c === 'mateus';
  const faltam = Math.max(1, (j.usadas + 1) * TAREFAS_POR_JOGADA - tarefasHoje(c));
  return j.livres ? `<b>${'🎟️'.repeat(j.livres)}</b>${pequeno ? '' : `<span>${j.livres === 1 ? 'Tens 1 jogada' : `Tens ${j.livres} jogadas`}</span>`}`
    : j.acabou ? `<b>😴</b><span>${pequeno ? 'Amanhã há mais!' : 'Por hoje já jogaste tudo. Amanhã há mais!'}</span>`
    : `<b>🔒</b><span>${pequeno ? `${'✅'.repeat(Math.min(faltam, 6))} = 🎟️` : Math.floor(tarefasHoje(c) / TAREFAS_POR_JOGADA) >= E.maxJogadas ? 'Acaba a rotina da manhã, do almoço ou do jantar para ganhares mais uma jogada' : `Faz mais ${faltam} ${faltam === 1 ? 'tarefa' : 'tarefas'} para ganhares uma jogada`}</span>`;
}

function ecraJogos() {
  const c = ecra.crianca, j = jogadas(c);
  return `${topo(c, 'jogos')}<section class="folha jogadas">${estadoJogadas(c)}</section>${cartoesAventura(c)}
    <section class="jogos">${Object.entries(JOGOS[c]).map(([id, g]) => `<button class="folha jogo ${j.livres ? '' : 'fechada'}" data-acao="jogar" data-id="${id}" aria-label="Jogar ${esc(g.nome)}">
      <span class="grande">${g.icone}</span><b>${esc(g.nome)}</b>${g.sobre ? `<small>${esc(g.sobre)}</small>` : ''}
      <span class="estrelas" aria-label="${E.jogos[c].estrelas[id] || 0} de 3 estrelas">${[1, 2, 3].map(n => `<i class="${(E.jogos[c].estrelas[id] || 0) >= n ? 'cheia' : ''}">⭐</i>`).join('')}</span></button>`).join('')}</section>`;
}

/* --- A partida --- */
let partida = null;

function comecarPartida(c, id) {
  const g = JOGOS[c][id];
  partida = { c, id, g, i: 0, falhas: 0, fim: false };
  if (g.memoria) {
    partida.pares = g.memoria();
    partida.cartas = baralhar(partida.pares.flatMap(([a, b], n) => [{ par: n, ver: a }, { par: n, ver: b, palavra: a !== b }]));
    partida.viradas = []; partida.tentativas = 0;
  } else novaPergunta();
}
function novaPergunta() {
  partida.p = partida.g.pergunta(partida.i);
  partida.erradas = []; partida.certa = false;
  if (partida.c === 'mateus') dizer(partida.p.texto);
}
function acabarPartida() {
  const { c, id, g } = partida;
  const n = g.memoria ? partida.tentativas / partida.pares.length : partida.falhas / g.total;
  const [bom, medio] = g.memoria ? [2, 3] : [0.17, 0.5];
  partida.fim = true; partida.estrelas = n <= bom ? 3 : n <= medio ? 2 : 1;
  E.jogos[c].estrelas[id] = Math.max(E.jogos[c].estrelas[id] || 0, partida.estrelas);
  guardar(); mostrar(); tocar(SOM_PREMIO); festa(partida.estrelas * 4);
  if (c === 'mateus') dizer('Muito bem!');
}

function ecraPartida() {
  if (!partida) return ecraJogos();
  const { c, g } = partida, total = g.memoria ? partida.pares.length : g.total;
  const feito = partida.fim ? total : g.memoria ? partida.cartas.filter(x => x.feita).length / 2 : partida.i;
  const cabecalho = `<header class="topo"><button class="voltar" data-acao="sair-jogo" aria-label="Sair do jogo">✖️<small>sair</small></button><h1>${g.icone} ${c === 'mateus' ? '' : esc(g.nome)}</h1><span class="ajudante">${boneco(c)}</span></header>
    <div class="barra progresso" role="img" aria-label="${feito} de ${total}"><i style="width:${feito / total * 100}%"></i></div>`;
  if (partida.fim) return `${cabecalho}<section class="centro folha fim-jogo"><span class="grande">${'⭐'.repeat(partida.estrelas)}</span><h2>${['Boa tentativa!', 'Muito bem!', 'Espetacular!'][partida.estrelas - 1]}</h2>
    <button class="bt forte" data-acao="sair-jogo">${c === 'mateus' ? '👍' : 'Voltar aos jogos'}</button></section>`;
  if (g.memoria) return `${cabecalho}<section class="memoria n${partida.cartas.length}">${partida.cartas.map((x, i) => {
    const virada = x.feita || partida.viradas.includes(i);
    return `<button class="carta ${virada ? 'virada' : ''} ${x.feita ? 'feita' : ''} ${x.palavra ? 'palavra' : ''}" data-acao="carta" data-id="${i}" aria-label="${virada ? esc(x.ver) : `Carta ${i + 1}`}">${virada ? esc(x.ver) : '❔'}</button>`;
  }).join('')}</section>`;
  const p = partida.p;
  return `${cabecalho}<section class="folha pergunta"><button class="ouvir" data-acao="dizer" data-texto="${esc(p.texto.replace('×', 'vezes').replace('= ?', ''))}" aria-label="Ouvir a pergunta">🔊</button>
    <h2>${esc(p.texto)}</h2>${p.ver}
    <div class="respostas">${p.opcoes.map((o, i) => `<button data-acao="resposta" data-id="${i}" class="${partida.certa && o === p.certa ? 'boa' : partida.erradas.includes(i) ? 'ma' : ''}" ${partida.erradas.includes(i) ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div></section>`;
}

// Continua só se a criança ainda estiver na mesma partida.
function daquiAPouco(ms, fazer) {
  const esta = partida;
  setTimeout(() => { if (partida === esta && ecra.nome === 'partida') fazer(); }, ms);
}

const ACOES_JOGOS = {
  jogar(id) {
    const c = ecra.crianca, j = jogadas(c);
    if (!Object.hasOwn(JOGOS[c], id)) return;
    if (!j.livres) {
      const texto = j.acabou ? 'Por hoje já chega de jogos. Amanhã há mais!' : 'Faz mais tarefas para ganhares uma jogada!';
      avisar(`🔒 ${texto}`); if (c === 'mateus') dizer(texto);
      return;
    }
    E.jogos[c].usadas = j.usadas + 1; E.jogos[c].data = hoje(); guardar();
    comecarPartida(c, id); ir('partida', { crianca: c });
  },
  resposta(id) {
    if (!partida?.p || partida.certa || partida.fim) return;
    const i = Number(id);
    if (partida.p.opcoes[i] !== partida.p.certa) {
      if (partida.erradas.includes(i)) return;
      partida.erradas.push(i); partida.falhas++; mostrar(); tocar([330, 262]);
      if (partida.c === 'mateus') dizer('Tenta outra vez!');
      return;
    }
    partida.certa = true; mostrar(); tocar([659, 880]);
    daquiAPouco(900, () => {
      partida.i++;
      if (partida.i >= partida.g.total) acabarPartida(); else { novaPergunta(); mostrar(); }
    });
  },
  carta(id) {
    const i = Number(id), x = partida?.cartas?.[i];
    if (!x || x.feita || partida.viradas.length > 1 || partida.viradas.includes(i)) return;
    partida.viradas.push(i);
    if (x.palavra) dizer(x.ver, 'en-GB');
    if (partida.viradas.length === 2) {
      partida.tentativas++;
      const [a, b] = partida.viradas.map(n => partida.cartas[n]);
      if (a.par === b.par) {
        a.feita = b.feita = true; partida.viradas = []; tocar([659, 880]);
        if (partida.cartas.every(y => y.feita)) daquiAPouco(700, acabarPartida);
      } else daquiAPouco(1100, () => { partida.viradas = []; mostrar(); });
    }
    mostrar();
  },
  'sair-jogo'() { partida = null; ir('jogos', { crianca: ecra.crianca }); },
};
