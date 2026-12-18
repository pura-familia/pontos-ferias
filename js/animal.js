'use strict';

/* ============ O meu animal ============
   Cuida-se com os minutos ganhos nas tarefas (no separador Tempo). Para lhe dar de comer, banho, brincar ou dormir,
   responde a uma pergunta: o Mateus de cores, formas, números e letras; a Catarina de países, tabuada e inglês.
   As guloseimas ganham-se ao acabar os blocos de rotina da manhã, do almoço e do jantar. */

const ANIMAIS_LISTA = {
  cao: ['🐶', 'Cão'], gato: ['🐱', 'Gato'], coelho: ['🐰', 'Coelho'], hamster: ['🐹', 'Hamster'],
  tartaruga: ['🐢', 'Tartaruga'], pinguim: ['🐧', 'Pinguim'], unicornio: ['🦄', 'Unicórnio'], dragao: ['🐲', 'Dragão'],
};
const NECESSIDADES = {
  fome: ['🍎', 'Comer', 'Tenho fome!'], banho: ['🛁', 'Banho', 'Estou sujo!'],
  alegria: ['⚽', 'Brincar', 'Quero brincar!'], sono: ['😴', 'Dormir', 'Tenho sono!'],
};
const ENFEITES = [[8, '✨'], [6, '👑'], [4, '🎩'], [2, '🎀']];
const animaisIniciais = () => ({ mateus: null, catarina: null });
const limite = v => Math.min(100, Math.max(0, inteiro(v, 70)));

function lerAnimais(v) {
  const r = animaisIniciais();
  for (const c of Object.keys(r)) {
    const x = v?.[c];
    if (!x || !Object.hasOwn(ANIMAIS_LISTA, x.tipo)) continue;
    r[c] = { tipo: x.tipo, nome: String(x.nome || ANIMAIS_LISTA[x.tipo][1]).slice(0, 20), em: inteiro(x.em) || Date.now(), xp: Math.max(0, inteiro(x.xp)), comidas: Math.max(0, inteiro(x.comidas)) };
    for (const k of Object.keys(NECESSIDADES)) r[c][k] = limite(x[k]);
  }
  return r;
}

// Com o tempo, o animal vai ficando com fome, sujo, aborrecido e com sono. Nunca desce abaixo de 10.
const valor = (a, k) => Math.max(Math.min(a[k], 10), Math.round(a[k] - (Date.now() - a.em) / 3600000 * 2));
function acertar(a) { for (const k of Object.keys(NECESSIDADES)) a[k] = valor(a, k); a.em = Date.now(); }
const nivelAnimal = a => 1 + Math.floor(a.xp / 8);
const enfeite = a => ENFEITES.find(([n]) => nivelAnimal(a) >= n)?.[1] || '';
function guloseimas(c) {
  const dias = new Set(registosDe(c).filter(r => r.tipo === 'tarefa').map(r => r.data));
  let n = 0; for (const d of dias) n += blocosFeitos(c, d).length;
  return Math.max(0, n - (E.animais[c]?.comidas || 0));
}

/* --- Perguntas --- */
const bola = (hex, nome) => `<svg viewBox="0 0 100 100" class="op-cor" role="img" aria-label="${esc(nome)}"><circle cx="50" cy="50" r="44" fill="${hex}" stroke="#0004" stroke-width="3"/></svg>`;
function perguntaCor() {
  const k = escolher(CORES_EDU);
  return { texto: `Toca no ${k.nome}`, certa: k.id, opcoes: opcoesDe(k.id, CORES_EDU.map(x => x.id), 4), ver: id => bola(cor(id).hex, cor(id).nome) };
}
function perguntaForma() {
  const f = escolher(Object.keys(FORMAS)), hex = escolher(CORES_EDU).hex;
  return { texto: `Toca n${FORMAS[f].o} ${FORMAS[f].nome}`, certa: f, opcoes: opcoesDe(f, Object.keys(FORMAS), 4),
    ver: id => `<svg viewBox="0 0 100 100" class="op-cor" role="img" aria-label="${esc(FORMAS[id].nome)}" fill="${hex}" stroke="#0004" stroke-width="3">${FORMAS[id].svg}</svg>` };
}
function perguntaPais() { return perguntaSobre(Math.random, Math.floor(Math.random() * PAISES.length)); }
function perguntaIngles() {
  const [e, en] = escolher(INGLES);
  return { texto: `Como se diz ${e} em inglês?`, certa: en, opcoes: opcoesDe(en, INGLES.map(x => x[1]), 4) };
}
const PERGUNTAS_ANIMAL = {
  mateus: [perguntaCor, perguntaForma, perguntaContar, perguntaLetra],
  catarina: [perguntaPais, perguntaPais, perguntaTabuada, perguntaIngles],
};

/* --- Ecrã --- */
let cuidar = null;   // { k: necessidade, p: pergunta, erradas, certa }

function ecraAnimal() {
  const c = ecra.crianca, pequeno = c === 'mateus', g = aDecorrer(c);
  if (!g || g.tipo !== 'animal') return ecraTempo();
  const a = E.animais[c];
  const cabecalho = `<header class="topo"><button class="voltar" data-acao="parar-tempo" aria-label="Parar e guardar o resto">✖️<small>parar</small></button>
    <h1>${a ? `${ANIMAIS_LISTA[a.tipo][0]} ${pequeno ? '' : esc(a.nome)}` : '🐾'}</h1><div class="saldo"><span>⏰</span><b data-fim="${g.fim}">${relogio(g.fim - Date.now())}</b></div></header>`;
  if (!a) return `${cabecalho}<section class="folha"><h2>${pequeno ? '👇' : 'Escolhe o teu animal'}</h2><div class="animais">${Object.entries(ANIMAIS_LISTA).map(([id, [e, nome]]) =>
    `<button class="folha jogo" data-acao="escolher-animal" data-id="${id}" aria-label="${nome}"><span class="grande">${e}</span>${pequeno ? '' : `<b>${nome}</b>`}</button>`).join('')}</div></section>`;

  if (cuidar) {
    const p = cuidar.p, [ic, nome] = NECESSIDADES[cuidar.k];
    return `${cabecalho}<section class="folha pergunta"><p class="detalhe">${ic} ${pequeno ? '' : `${nome}: responde certo!`}</p>
      <button class="ouvir" data-acao="dizer" data-texto="${esc(p.texto.replace('×', 'vezes').replace('= ?', ''))}" aria-label="Ouvir a pergunta">🔊</button><h2>${esc(p.texto)}</h2>${typeof p.ver === 'string' ? p.ver : ''}
      <div class="respostas ${p.ver && typeof p.ver === 'function' ? 'com-desenho' : ''}">${p.opcoes.map((o, i) => `<button data-acao="resposta-animal" data-id="${i}" class="${cuidar.certa && o === p.certa ? 'boa' : cuidar.erradas.includes(i) ? 'ma' : ''}" ${cuidar.erradas.includes(i) ? 'disabled' : ''}>${typeof p.ver === 'function' ? p.ver(o) : esc(o)}</button>`).join('')}</div>
      <button class="bt claro" data-acao="voltar-animal">◀ ${pequeno ? '' : 'Voltar'}</button></section>`;
  }

  const v = Object.fromEntries(Object.keys(NECESSIDADES).map(k => [k, valor(a, k)]));
  const pior = Object.keys(v).sort((x, y) => v[x] - v[y])[0], humor = v[pior] >= 60 ? '😄' : v[pior] >= 35 ? '🙂' : '😢';
  const fala = v[pior] >= 60 ? 'Estou tão feliz!' : NECESSIDADES[pior][2], doces = guloseimas(c);
  return `${cabecalho}<section class="folha bicho ${ecra.festejar ? 'feliz' : ''}">
      <button class="balao" data-acao="dizer" data-texto="${esc(`${a.nome}: ${fala}`)}" aria-label="Ouvir">${humor} ${esc(fala)}</button>
      <div class="bicho-grande"><span>${ANIMAIS_LISTA[a.tipo][0]}</span><i>${enfeite(a)}</i></div>
      <p class="detalhe">${pequeno ? `⭐ ${nivelAnimal(a)}` : `${esc(a.nome)} · nível ${nivelAnimal(a)} · cuidados até ao próximo nível: ${8 - (a.xp % 8)}`}</p>
      <div class="necessidades">${Object.entries(NECESSIDADES).map(([k, [ic, nome]]) => `<div class="nec"><span>${ic}</span>${pequeno ? '' : `<small>${nome}</small>`}<div class="barra ${v[k] < 35 ? 'baixa' : ''}" role="img" aria-label="${nome}: ${v[k]}%"><i style="width:${v[k]}%"></i></div></div>`).join('')}</div>
      <div class="acoes-bicho">${Object.entries(NECESSIDADES).map(([k, [ic, nome]]) => `<button class="fiz" data-acao="cuidar" data-id="${k}" aria-label="${nome}">${ic}${pequeno ? '' : ` ${nome}`}</button>`).join('')}
        <button class="bt ${doces ? 'forte' : 'claro'}" data-acao="guloseima" aria-label="Dar uma guloseima: tens ${doces}">🍪 ${doces}</button></div>
      ${pequeno ? '' : '<p class="detalhe">🍪 Ganhas guloseimas quando acabas a rotina da manhã, do almoço ou do jantar.</p>'}</section>`;
}

function mimar(c, k, quanto) {
  const a = E.animais[c]; acertar(a);
  for (const x of [k].flat()) a[x] = Math.min(100, a[x] + quanto);
  a.xp++; ecra.festejar = true; guardar(); mostrar(); tocar(SOM_FEITO); festa(6);
  setTimeout(() => { if (ecra.festejar) { ecra.festejar = false; if (ecra.nome === 'animal' && !cuidar) mostrar(); } }, 1600);
  if (c === 'mateus') dizer(`${a.nome} está contente!`);
}

const ACOES_ANIMAL = {
  async 'escolher-animal'(id) {
    const c = ecra.crianca; if (!Object.hasOwn(ANIMAIS_LISTA, id) || E.animais[c]) return;
    const [e, nome] = ANIMAIS_LISTA[id];
    const v = c === 'mateus' ? { nome } : await abrirJanela(`<h2>${e} Como se chama?</h2><label>Nome<input name="nome" value="${esc(nome)}" maxlength="20" required></label>`, 'Escolher');
    if (!v || !aDecorrer(c)) return mostrar();
    E.animais[c] = { tipo: id, nome: v.nome.trim() || nome, em: Date.now(), xp: 0, comidas: 0, fome: 60, banho: 60, alegria: 60, sono: 60 };
    guardar(); mostrar(); festa(10); tocar(SOM_PREMIO);
    if (c === 'mateus') dizer(`Olá! Eu sou o teu ${nome}. Cuida de mim!`);
  },
  cuidar(k) {
    const c = ecra.crianca; if (!Object.hasOwn(NECESSIDADES, k) || !E.animais[c] || !aDecorrer(c)) return mostrar();
    cuidar = { k, p: escolher(PERGUNTAS_ANIMAL[c])(), erradas: [], certa: false };
    mostrar(); if (c === 'mateus') dizer(cuidar.p.texto);
  },
  'resposta-animal'(id) {
    if (!cuidar || cuidar.certa) return;
    const c = ecra.crianca, i = Number(id), p = cuidar.p;
    if (p.opcoes[i] !== p.certa) { if (!cuidar.erradas.includes(i)) cuidar.erradas.push(i); tocar([330, 262]); if (c === 'mateus') dizer('Tenta outra vez!'); return mostrar(); }
    cuidar.certa = true; mostrar(); tocar([659, 880]);
    const k = cuidar.k;
    setTimeout(() => { cuidar = null; if (ecra.nome === 'animal' && E.animais[c]) mimar(c, k, 35); }, 800);
  },
  'voltar-animal'() { cuidar = null; mostrar(); },
  guloseima() {
    const c = ecra.crianca; if (!E.animais[c] || !aDecorrer(c)) return mostrar();
    if (!guloseimas(c)) { const t = 'Acaba a rotina da manhã, do almoço ou do jantar para ganhares guloseimas!'; avisar(`🍪 ${t}`); if (c === 'mateus') dizer(t); return; }
    E.animais[c].comidas++; mimar(c, ['fome', 'alegria'], 25);
  },
};
