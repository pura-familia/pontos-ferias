'use strict';

/* ============ Banco de minutos ============
   Cada tarefa aprovada dá os seus minutos. A criança escolhe como os gasta, em blocos: TV ou jogar com o avatar.
   Gastar minutos não gasta pontos. O limite por dia é igual para os dois e são os pais que o mudam. */

const USOS = {
  tv: { nome: 'Ver TV', icone: '📺', feito: 'Viu TV' }, avatar: { nome: 'Jogar com o meu boneco', icone: '🕹️', feito: 'Jogou com o boneco' },
  animal: { nome: 'Cuidar do meu animal', icone: '🐾', feito: 'Cuidou do animal' },
};
const BLOCOS = [5, 10, 15, 30];
const MINUTOS_LEITURA = [10, 15, 20, 30, 45];
const tempoInicial = () => Object.fromEntries(['mateus', 'catarina'].map(c => [c, { gastos: [], recordes: {} }]));

function lerTempo(v) {
  const r = tempoInicial();
  for (const c of Object.keys(r)) {
    for (const g of Array.isArray(v?.[c]?.gastos) ? v[c].gastos : []) {
      if (!g || !eData(g.data) || !Object.hasOwn(USOS, g.tipo)) continue;
      r[c].gastos.push({ id: String(g.id || novoId()), data: g.data, tipo: g.tipo, min: Math.max(0, inteiro(g.min)), inicio: inteiro(g.inicio), fim: inteiro(g.fim), avisado: inteiro(g.fim) <= Date.now() });
    }
    for (const id of Object.keys(ARCADE)) r[c].recordes[id] = Math.max(0, inteiro(v?.[c]?.recordes?.[id]));
  }
  return r;
}

// Registos antigos não têm minutos guardados: usa os da tarefa.
const minutosDe = r => (['tarefa', 'ajuste'].includes(r.tipo) ? r.minutos ?? E.tarefas.find(t => t.id === r.refId)?.minutos ?? 0 : 0);
const somaMinutos = (c, estado) => registosDe(c).filter(r => r.estado === estado).reduce((t, r) => t + minutosDe(r), 0);
const banco = c => Math.max(0, somaMinutos(c, 'aprovado') - soma(E.tempo[c].gastos, 'min'));
const usadosHoje = c => soma(E.tempo[c].gastos.filter(g => g.data === hoje()), 'min');
const podeUsar = c => Math.max(0, Math.min(banco(c), E.maxEcra - usadosHoje(c)));
const aDecorrer = c => E.tempo[c].gastos.find(g => g.fim > Date.now());
const relogio = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

function ecraTempo() {
  const c = ecra.crianca, pequeno = c === 'mateus', g = aDecorrer(c);
  if (g) return `${topo(c, 'tempo')}<section class="folha a-contar"><span class="grande">${USOS[g.tipo].icone}</span>
    ${pequeno ? '' : `<h2>${USOS[g.tipo].nome}</h2>`}<b class="conta" data-fim="${g.fim}">${relogio(g.fim - Date.now())}</b>
    ${g.tipo !== 'tv' ? `<button class="fiz" data-acao="continuar-tempo">▶️ ${pequeno ? '' : g.tipo === 'animal' ? 'Voltar ao meu animal' : 'Continuar a jogar'}</button>` : ''}
    <button class="bt claro" data-acao="parar-tempo">✋ ${pequeno ? 'Parar' : 'Parar e guardar o resto'}</button>
    ${g.tipo === 'tv' && !pequeno ? '<p class="detalhe">Deixa a app aberta para ela avisar quando acabar.</p>' : ''}</section>`;

  const tem = banco(c), pode = podeUsar(c), espera = somaMinutos(c, 'pendente'), usados = usadosHoje(c);
  const dica = !E.maxEcra ? 'Os pais desligaram os minutos.' : usados >= E.maxEcra ? 'Por hoje já usaste o tempo todo. Amanhã há mais!'
    : !tem ? (espera ? 'Os pais ainda têm de aprovar os teus minutos.' : 'Faz tarefas para ganhares minutos!')
    : pode < BLOCOS[0] ? `Precisas de pelo menos ${BLOCOS[0]} minutos.` : 'Escolhe como queres gastar. Podes dividir: um bocado de cada!';
  return `${topo(c, 'tempo')}<section class="folha cofre"><span class="grande">⏰</span>
      <div><b>${tem} min</b>${espera ? ` <em>+${espera} ⏳</em>` : ''}${pequeno ? '' : `<br><small>Hoje já usaste ${usados} de ${E.maxEcra} min</small>`}
        <div class="barra" role="img" aria-label="Hoje já usaste ${usados} de ${E.maxEcra} minutos"><i style="width:${E.maxEcra ? Math.min(100, usados / E.maxEcra * 100) : 0}%"></i></div></div>
      <button class="ouvir-dica" data-acao="dizer" data-texto="${esc(`Tens ${tem} minutos. ${dica}`)}" aria-label="Ouvir">🔊</button></section>
    ${pequeno ? '' : `<p class="folha dica">${dica}</p>`}
    <section class="usos">${Object.entries(USOS).map(([tipo, u]) => `<article class="folha uso"><span class="grande">${tipo === 'avatar' ? boneco(c) : tipo === 'animal' && E.animais[c] ? ANIMAIS_LISTA[E.animais[c].tipo][0] : u.icone}</span>
      <h3>${u.nome}</h3><div class="blocos">${BLOCOS.map(n => `<button data-acao="gastar" data-id="${tipo}:${n}" class="${n > pode ? 'sem' : ''}" aria-label="${u.nome}: ${n} minutos"><b>${n}</b><small>min</small></button>`).join('')}</div></article>`).join('')}</section>`;
}

// Pergunta quanto tempo leu: os pais confirmam ao aprovar.
function perguntarMinutos(c, t) {
  return new Promise(resolver => {
    janela.innerHTML = `<form method="dialog"><h2>${esc(t.icone)} Quantos minutos?</h2>
      <div class="blocos">${MINUTOS_LEITURA.map(n => `<button type="button" data-min="${n}"><b>${n}</b><small>min</small></button>`).join('')}</div>
      <div class="botoes"><button type="button" class="bt claro" data-fechar>Cancelar</button></div></form>`;
    const fechar = n => { if (janela.open) janela.close(); resolver(n); };
    janela.querySelectorAll('[data-min]').forEach(b => { b.onclick = () => fechar(Number(b.dataset.min)); });
    janela.querySelector('[data-fechar]').onclick = () => fechar(null);
    janela.oncancel = () => resolver(null);
    janela.showModal();
    if (c === 'mateus') dizer('Quantos minutos foram? Pede ajuda aos pais.');
  });
}

let ecraLigado = null;
async function manterEcra(sim) {
  try {
    if (sim) ecraLigado = await navigator.wakeLock?.request('screen');
    else { await ecraLigado?.release(); ecraLigado = null; }
  } catch (erro) { console.warn('Sem manter o ecrã ligado', erro); }
}

// Para antes do fim: só conta os minutos usados.
function pararTempo(c) {
  const g = aDecorrer(c); if (!g) return;
  const agora = Date.now();
  g.min = Math.min(g.min, Math.max(1, Math.ceil((agora - g.inicio) / 60000))); g.fim = agora; g.avisado = true;
  jogo = null; manterEcra(false); guardar();
}

// Corre a cada segundo: atualiza os relógios e avisa quando o tempo acaba.
function verTempo() {
  for (const c of Object.keys(CRIANCAS)) for (const g of E.tempo[c].gastos) {
    if (g.avisado || g.fim > Date.now()) continue;
    g.avisado = true; manterEcra(false);
    if (g.tipo === 'avatar' && jogo?.c === c) { guardarRecorde(); jogo = null; }
    guardar();
    const texto = `${CRIANCAS[c].nome}, acabou o tempo${g.tipo === 'tv' ? ' de TV' : ' de jogo'}!`;
    avisar(`⏰ ${texto}`);
    [0, 1500, 3000].forEach(ms => setTimeout(() => tocar(SOM_PREMIO), ms));
    if (E.som) setTimeout(() => dizer(texto), 4600);
    if (g.tipo === 'animal') cuidar = null;
    if (ecra.crianca === c && ['tempo', 'arcade', 'animal'].includes(ecra.nome)) ir('tempo', { crianca: c });
  }
  document.querySelectorAll('[data-fim]').forEach(el => { el.textContent = relogio(Number(el.dataset.fim) - Date.now()); });
}

/* ============ Jogos com o avatar ============ */

const ARCADE = {
  apanhar: { nome: 'Apanhar presentes', icone: '🎁', como: 'Arrasta o boneco. Apanha os presentes e foge das nuvens de trovoada!' },
  saltar:  { nome: 'Saltar e correr', icone: '🌟', como: 'Toca no ecrã para saltar. Apanha as estrelas e salta por cima dos obstáculos!' },
};
const LARG = 360, ALT = 480, CHAO = 420;
let jogo = null;

function novaRonda(c, id) {
  jogo = { c, id, x: id === 'saltar' ? 80 : LARG / 2, alvo: LARG / 2, alto: 0, vel: 0, coisas: [], t: 0, prox: 0.6, pts: 0, vidas: 3, dor: 0, fim: false, novo: false, img: new Image() };
  const svg = new DOMParser().parseFromString(boneco(c), 'text/html').querySelector('svg');
  svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); svg.setAttribute('width', 240); svg.setAttribute('height', 300);
  jogo.img.src = `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`;
}
function guardarRecorde() {
  if (!jogo) return;
  const r = E.tempo[jogo.c].recordes;
  if (jogo.pts > (r[jogo.id] || 0)) { r[jogo.id] = jogo.pts; jogo.novo = true; }
}

function ecraArcade() {
  const c = ecra.crianca, pequeno = c === 'mateus', g = aDecorrer(c);
  if (!g) return ecraTempo();
  const cabecalho = `<header class="topo"><button class="voltar" data-acao="parar-tempo" aria-label="Parar e guardar o resto">✖️<small>parar</small></button>
    <h1>${jogo ? ARCADE[jogo.id].icone : '🕹️'}</h1><div class="saldo"><span>⏰</span><b data-fim="${g.fim}">${relogio(g.fim - Date.now())}</b></div></header>`;
  if (!jogo) return `${cabecalho}<section class="jogos">${Object.entries(ARCADE).map(([id, a]) => `<button class="folha jogo" data-acao="arcade" data-id="${id}" aria-label="${a.nome}">
    <span class="grande">${boneco(c)}${a.icone}</span><b>${a.nome}</b>${pequeno ? '' : `<small>${a.como}</small>`}<span>🏆 ${E.tempo[c].recordes[id] || 0}</span></button>`).join('')}</section>`;
  if (jogo.fim) return `${cabecalho}<section class="centro folha fim-jogo"><span class="grande">${boneco(c)}</span><h2>⭐ ${jogo.pts}</h2>
    <p>${jogo.novo ? '🏆 Novo recorde!' : `🏆 ${E.tempo[c].recordes[jogo.id] || 0}`}</p>
    <button class="fiz" data-acao="arcade" data-id="${jogo.id}">🔁 ${pequeno ? '' : 'Outra vez'}</button>
    <button class="bt claro" data-acao="mudar-arcade">🕹️ ${pequeno ? '' : 'Outro jogo'}</button></section>`;
  return `${cabecalho}<canvas class="arcade" width="${LARG * 2}" height="${ALT * 2}" aria-label="${ARCADE[jogo.id].como}"></canvas>`;
}

// Chamado depois de cada desenho do ecrã: liga o jogo ao canvas novo.
function ligarArcade() {
  const tela = $('canvas.arcade'); if (!tela || !jogo) return;
  const esta = jogo, ctx = tela.getContext('2d');
  ctx.scale(2, 2);
  const mover = ev => { const r = tela.getBoundingClientRect(); esta.alvo = Math.max(30, Math.min(LARG - 30, (ev.clientX - r.left) / r.width * LARG)); };
  tela.onpointerdown = ev => { ev.preventDefault(); if (esta.id === 'saltar') saltar(); else mover(ev); };
  tela.onpointermove = ev => { if (esta.id === 'apanhar') mover(ev); };
  let antes = performance.now();
  const passo = agora => {
    if (jogo !== esta || !tela.isConnected) return;
    const dt = Math.min(0.05, Math.max(0, (agora - antes) / 1000)); antes = agora;
    andar(esta, dt); pintarJogo(ctx, esta);
    if (esta.vidas <= 0) { esta.fim = true; guardarRecorde(); guardar(); mostrar(); tocar(SOM_FEITO); if (esta.novo) festa(8); return; }
    requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
}
function saltar() { if (jogo && jogo.id === 'saltar' && jogo.alto === 0) { jogo.vel = 620; jogo.alto = 1; tocar([523]); } }

function andar(j, dt) {
  // O Mateus joga mais devagar. Acelera durante o primeiro minuto e meio.
  const ritmo = (j.c === 'mateus' ? 0.7 : 1) * (1 + Math.min(1, j.t / 90) * 0.8);
  j.t += dt; j.dor = Math.max(0, j.dor - dt); j.prox -= dt;
  if (j.id === 'apanhar') {
    j.x += (j.alvo - j.x) * Math.min(1, dt * 14);
    if (j.prox <= 0) {
      const mau = Math.random() < 0.28;
      j.coisas.push({ x: entre(28, LARG - 28), y: -20, mau, e: mau ? '⛈️' : escolher(['🎁', '🍬', '⭐', '🍪']) }); j.prox = 0.9 / ritmo;
    }
    for (const k of j.coisas) { k.y += 140 * ritmo * dt; if (Math.abs(k.x - j.x) < 38 && k.y > CHAO - 85 && k.y < CHAO) tocou(j, k); }
    j.coisas = j.coisas.filter(k => !k.fora && k.y < ALT + 30);
  } else {
    const ar = dt * (j.c === 'mateus' ? 0.6 : 0.9);   // salto mais demorado, para dar margem
    if (j.alto > 0) { j.alto += j.vel * ar; j.vel -= 1500 * ar; if (j.alto <= 0) { j.alto = 0; j.vel = 0; } }
    if (j.prox <= 0) {
      const mau = Math.random() < 0.6;
      j.coisas.push({ x: LARG + 30, y: mau ? CHAO - 18 : CHAO - entre(70, 150), mau, e: mau ? escolher(['🪨', '⛄', '🌵', '📦']) : '⭐' }); j.prox = (1.3 + Math.random() * 0.8) / ritmo;
    }
    for (const k of j.coisas) {
      k.x -= 175 * ritmo * dt;
      if (k.mau ? Math.abs(k.x - j.x) < 28 && j.alto < 26 : Math.abs(k.x - j.x) < 36 && Math.abs(CHAO - j.alto - 42 - k.y) < 52) tocou(j, k);
      else if (k.mau && k.x < j.x - 40 && !k.passou) { k.passou = true; j.pts++; }
    }
    j.coisas = j.coisas.filter(k => !k.fora && k.x > -40);
  }
}
function tocou(j, k) {
  k.fora = true;
  if (k.mau) { j.vidas--; j.dor = 0.6; tocar([330, 262]); } else { j.pts++; tocar([880]); }
}
function pintarJogo(ctx, j) {
  ctx.clearRect(0, 0, LARG, ALT);
  ctx.fillStyle = '#8fd18a'; ctx.fillRect(0, CHAO - 4, LARG, ALT - CHAO + 4);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#1d2b3a'; ctx.font = '36px sans-serif';
  for (const k of j.coisas) ctx.fillText(k.e, k.x, k.y);
  ctx.globalAlpha = j.dor && Math.floor(j.dor * 10) % 2 ? 0.35 : 1;
  if (j.img.complete && j.img.naturalWidth) ctx.drawImage(j.img, j.x - 36, CHAO - 88 - j.alto, 72, 90);
  ctx.globalAlpha = 1; ctx.font = '800 26px sans-serif';
  ctx.textAlign = 'left'; ctx.fillText(`⭐ ${j.pts}`, 12, 26);
  ctx.textAlign = 'right'; ctx.fillText('❤️'.repeat(Math.max(0, j.vidas)), LARG - 10, 26);
}

const ACOES_TEMPO = {
  gastar(id) {
    const c = ecra.crianca, [tipo, n] = id.split(':'), min = Number(n);
    if (!Object.hasOwn(USOS, tipo) || !BLOCOS.includes(min) || aDecorrer(c)) return mostrar();
    if (min > podeUsar(c)) {
      const t = min <= banco(c) ? 'Hoje já não podes usar tantos minutos.' : 'Ainda não tens minutos que cheguem. Faz mais tarefas!';
      avisar(`🔒 ${t}`); if (c === 'mateus') dizer(t);
      return;
    }
    const agora = Date.now();
    E.tempo[c].gastos.push({ id: novoId(), data: hoje(), tipo, min, inicio: agora, fim: agora + min * 60000, avisado: false });
    guardar(); tocar(SOM_FEITO); manterEcra(true); jogo = null; cuidar = null;
    if (c === 'mateus') dizer(`${USOS[tipo].nome}: ${min} minutos`);
    ir({ avatar: 'arcade', animal: 'animal' }[tipo] || 'tempo', { crianca: c });
  },
  'continuar-tempo'() { jogo = null; ir(aDecorrer(ecra.crianca)?.tipo === 'animal' ? 'animal' : 'arcade', { crianca: ecra.crianca }); },
  'parar-tempo'() { guardarRecorde(); pararTempo(ecra.crianca); ir('tempo', { crianca: ecra.crianca }); },
  arcade(id) {
    const c = ecra.crianca; if (!Object.hasOwn(ARCADE, id) || !aDecorrer(c)) return mostrar();
    const primeira = !jogo; novaRonda(c, id); mostrar(); scrollTo(0, 0);
    if (primeira && c === 'mateus') dizer(ARCADE[id].como);
  },
  'mudar-arcade'() { jogo = null; mostrar(); },
};

document.addEventListener('keydown', ev => {
  if (!jogo || jogo.fim || ecra.nome !== 'arcade') return;
  if ([' ', 'ArrowUp'].includes(ev.key) && jogo.id === 'saltar') { ev.preventDefault(); saltar(); }
  if (ev.key === 'ArrowLeft') jogo.alvo = Math.max(30, jogo.alvo - 45);
  if (ev.key === 'ArrowRight') jogo.alvo = Math.min(LARG - 30, jogo.alvo + 45);
});
