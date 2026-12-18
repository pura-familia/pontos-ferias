'use strict';

/* ============ Ligar aparelhos ============
   Cada coisa guardada (tarefa feita, prémio, minutos, boneco...) é uma entrada com a hora da última mudança.
   Ao juntar dois aparelhos, em cada entrada ganha a mudança mais recente; nada se perde por um ter estado sem internet.
   Quem tiver o código da família lê e escreve os dados. O PIN e o código nunca são publicados no GitHub. */

const SINC_URL = 'https://pontos-ferias-default-rtdb.europe-west1.firebasedatabase.app/familias/';
const CHAVE_SINC = 'pontos-ferias-sinc';
const LETRAS_CODIGO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const codigoCerto = c => /^[A-HJ-NP-Z2-9]{16}$/.test(c);
const codigoBonito = c => c.match(/.{4}/g).join('-');

let S = lerSinc();          // { codigo, meta: { chave: { j: texto ou null se apagado, m: hora, e: por enviar } }, ultima }
let fonte = null, sincPronta = false, aEnviar = false, aAplicar = false, esperaEnvio, esperaLigar;
let estadoSinc = '';        // '', 'ligar', 'ok', 'sem-rede', 'recusado'

function lerSinc() {
  try {
    const g = JSON.parse(localStorage.getItem(CHAVE_SINC));
    if (g && codigoCerto(g.codigo) && g.meta) {
      // O que uma versão antiga da app não percebeu volta a ser lido.
      for (const [k, x] of Object.entries(g.meta)) if (x.i) delete g.meta[k];
      return g;
    }
  } catch (erro) { console.error('Ligação ilegível', erro); }
  return { codigo: '', meta: {}, ultima: 0 };
}
function guardarSinc() {
  try { localStorage.setItem(CHAVE_SINC, JSON.stringify(S)); } catch (erro) { console.error(erro); }
}

// Os nomes das entradas não podem ter . # $ [ ] / no Firebase.
const limpar = s => encodeURIComponent(String(s)).replace(/\./g, '%2E');
function achatar() {
  const r = {}, por = (tipo, id, v) => { r[`${tipo}~${limpar(id)}`] = JSON.stringify(v); };
  for (const x of E.registos) por('r', x.id, x);
  for (const x of E.resgates) por('g', x.id, x);
  for (const x of E.tarefas) por('t', x.id, x);
  for (const x of E.premios) por('p', x.id, x);
  for (const c of Object.keys(CRIANCAS)) {
    por('v', c, E.visual[c]); por('c', c, E.criados[c]); por('j', c, E.jogos[c]); por('k', c, E.tempo[c].recordes);
    if (E.animais[c]) por('a', c, E.animais[c]);
    for (const { avisado, ...g } of E.tempo[c].gastos) por('u', `${c}~${g.id}`, { c, ...g });
  }
  for (const [data, x] of Object.entries(E.plano.dias)) por('d', data, x);
  por('x', 'horas', E.plano.sempre);
  por('x', 'cfg', { maxJogadas: E.maxJogadas, maxEcra: E.maxEcra });
  return r;
}

// Chamada sempre que a app guarda: descobre o que mudou e marca para enviar.
function notarMudancas() {
  if (!S.codigo || aAplicar) return;
  const agora = Date.now(), a = achatar(); let mudou = false;
  const marcar = (k, j) => { S.meta[k] = { j, m: Math.max(agora, (S.meta[k]?.m || 0) + 1), e: true }; mudou = true; };
  for (const [k, j] of Object.entries(a)) if (S.meta[k]?.j !== j) marcar(k, j);
  for (const [k, x] of Object.entries(S.meta)) if (x.j !== null && !x.i && !Object.hasOwn(a, k)) marcar(k, null);
  if (mudou) { guardarSinc(); clearTimeout(esperaEnvio); esperaEnvio = setTimeout(enviar, 400); }
}

async function enviar() {
  if (!S.codigo || !sincPronta || aEnviar) return;
  const familia = S.codigo, lista = Object.entries(S.meta).filter(([, x]) => x.e);
  if (!lista.length) return;
  aEnviar = true;
  const corpo = JSON.stringify(Object.fromEntries(lista.map(([k, x]) => [k, x.j === null ? { m: x.m, x: true } : { m: x.m, j: x.j }])));
  let correu = false;
  try {
    const r = await fetch(`${SINC_URL}${familia}.json?print=silent`, { method: 'PATCH', body: corpo, keepalive: corpo.length < 50000 });
    correu = r.ok;
    if (r.status === 401 || r.status === 403) mudarEstado('recusado');
    else if (!r.ok) throw new Error(`erro ${r.status}`);
  } catch (erro) { console.warn('Envio falhou, tento outra vez', erro); mudarEstado('sem-rede'); }
  aEnviar = false;
  if (S.codigo !== familia) return;
  if (correu) {
    for (const [k, x] of lista) if (S.meta[k] === x) x.e = false;   // se entretanto mudou, fica por enviar
    S.ultima = Date.now(); guardarSinc(); mudarEstado('ok');
  }
  if (Object.values(S.meta).some(x => x.e)) { clearTimeout(esperaEnvio); esperaEnvio = setTimeout(enviar, correu ? 400 : 15000); }
}

// Junta o que veio da internet. Em caso de empate ganha o que já lá estava.
function juntarRemoto(mapa, completo) {
  const mudou = [];
  for (const [k, r] of Object.entries(mapa || {})) {
    if (!r || typeof r.m !== 'number') continue;
    const l = S.meta[k], j = !r.x && typeof r.j === 'string' ? r.j : null;
    if (!l || r.m > l.m || (r.m === l.m && l.j !== j)) {
      if (!l || l.j !== j) mudou.push(k);
      S.meta[k] = { j, m: r.m, e: false };
    } else l.e = l.m > r.m;
  }
  if (completo) for (const [k, x] of Object.entries(S.meta)) if (!mapa || !Object.hasOwn(mapa, k)) x.e = true;
  if (mudou.length) aplicarRemoto(mudou);
  S.ultima = Date.now(); guardarSinc(); mudarEstado('ok');
  enviar();
}

function aplicarRemoto(mudou) {
  const por = { r: [], g: [], t: [], p: [], u: [], d: {}, v: {}, c: {}, j: {}, k: {}, x: {}, a: {} };
  for (const [k, x] of Object.entries(S.meta)) {
    if (x.j === null) continue;
    const [tipo, id] = k.split('~');
    try { const v = JSON.parse(x.j); if (Array.isArray(por[tipo])) por[tipo].push(v); else if (por[tipo]) por[tipo][id] = v; }
    catch (erro) { console.error('Entrada ilegível', k, erro); }
  }
  // Mantém a ordem deste aparelho e põe o que é novo no fim.
  const ordenar = (lista, atual) => { const n = new Map(atual.map((x, i) => [x.id, i])); return lista.sort((a, b) => (n.get(a.id) ?? 1e6) - (n.get(b.id) ?? 1e6)); };
  const antesGanhos = Object.fromEntries(Object.keys(CRIANCAS).map(c => [c, pontosGanhos(c)]));
  let n;
  try {
    n = lerCopia(JSON.stringify({
      ...E, app: 'pontos-ferias', registos: por.r, resgates: por.g, tarefas: ordenar(por.t, E.tarefas), premios: ordenar(por.p, E.premios),
      visual: { ...E.visual, ...por.v }, criados: { ...E.criados, ...por.c }, jogos: { ...E.jogos, ...por.j }, animais: { ...E.animais, ...por.a }, plano: { dias: por.d, sempre: por.x.horas ?? E.plano.sempre },
      tempo: Object.fromEntries(Object.keys(CRIANCAS).map(c => [c, { gastos: por.u.filter(g => g.c === c).sort((a, b) => a.inicio - b.inicio), recordes: por.k[c] || E.tempo[c].recordes }])),
      maxJogadas: por.x.cfg?.maxJogadas ?? E.maxJogadas, maxEcra: por.x.cfg?.maxEcra ?? E.maxEcra,
    }));
  } catch (erro) { console.error('Não consegui juntar', erro); return; }
  n.registos.sort((a, b) => momento(a) - momento(b));
  for (const f of ['registos', 'resgates', 'tarefas', 'premios', 'visual', 'criados', 'jogos', 'tempo', 'plano', 'animais', 'maxJogadas', 'maxEcra']) E[f] = n[f];

  // A partir daqui, o que está na app é o ponto de partida: só o que mudar a seguir conta como novo.
  const a = achatar();
  for (const [k, x] of Object.entries(S.meta)) if (x.j !== null) { if (Object.hasOwn(a, k)) x.j = a[k]; else x.i = true; }

  tirarRepetidos();
  const dias = new Set(mudou.filter(k => k.startsWith('r~') && S.meta[k]?.j).map(k => JSON.parse(S.meta[k].j)).filter(r => r.tipo === 'tarefa').map(r => `${r.crianca}|${r.data}`));
  for (const d of dias) atualizarBonusDia(...d.split('|'));
  if (mudou.some(k => k.startsWith('r~'))) for (const d of E.dias.desafios) if (d.de <= hoje()) atualizarBonusDesafio(d.id);
  guardar();

  const aJogar = ['partida', 'arcade', 'cena', 'animal'].includes(ecra.nome), c = ecra.crianca;
  if (aJogar || janela.open || ['inicio', 'ficheiros', 'pin'].includes(ecra.nome)) return;
  mostrar();
  if (c && pontosGanhos(c) > antesGanhos[c]) novidades(c);
}

// A mesma tarefa marcada nos dois aparelhos conta só uma vez. Todos os aparelhos escolhem a mesma.
function tirarRepetidos() {
  const melhor = new Map(), fora = new Set();
  for (const r of E.registos) {
    if (r.tipo === 'ajuste') continue;
    if (r.tipo === 'tarefa' && (E.tarefas.find(t => t.id === r.refId)?.vezes || 1) > 1) continue;
    const k = [r.tipo, r.crianca, r.refId, r.tipo === 'tarefa' ? r.data : ''].join('|'), m = melhor.get(k);
    if (!m) { melhor.set(k, r); continue; }
    const fica = (r.estado === 'aprovado') !== (m.estado === 'aprovado') ? (r.estado === 'aprovado' ? r : m) : (r.id < m.id ? r : m);
    fora.add(fica === r ? m : r); melhor.set(k, fica);
  }
  if (fora.size) E.registos = E.registos.filter(r => !fora.has(r));
}

/* --- Ligação --- */
function mudarEstado(novo) {
  if (estadoSinc === novo) return;
  estadoSinc = novo;
  const el = $('#estado-sinc'); if (el) el.textContent = textoSinc();
}
function textoSinc() {
  const quando = S.ultima ? new Date(S.ultima).toLocaleString('pt-PT', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
  return ({ ok: '✅ Ligado', 'sem-rede': '📴 Sem internet: continua a funcionar e junta tudo depois', recusado: '⚠️ O código não foi aceite' }[estadoSinc] || '🔄 A ligar…')
    + (quando ? ` (última vez: ${quando})` : '');
}
function ligarSinc() {
  clearTimeout(esperaLigar); fonte?.close(); fonte = null; sincPronta = false;
  if (!S.codigo || document.hidden) return;
  mudarEstado('ligar');
  const esta = fonte = new EventSource(`${SINC_URL}${S.codigo}.json`);
  const receber = ev => {
    if (fonte !== esta) return;
    const { path, data } = JSON.parse(ev.data);
    if (path === '/') { const tudo = ev.type === 'put'; if (tudo) sincPronta = true; juntarRemoto(data, tudo); }
    else if (path.split('/').length === 2) juntarRemoto({ [path.slice(1)]: data }, false);
    else ligarSinc();
  };
  esta.addEventListener('put', receber); esta.addEventListener('patch', receber);
  esta.addEventListener('cancel', () => mudarEstado('recusado'));
  esta.onerror = () => {
    if (fonte !== esta) return;
    mudarEstado('sem-rede'); sincPronta = false;
    if (esta.readyState === EventSource.CLOSED) { clearTimeout(esperaLigar); esperaLigar = setTimeout(ligarSinc, 20000); }
  };
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { clearTimeout(esperaEnvio); enviar(); fonte?.close(); fonte = null; } else ligarSinc();
});
window.addEventListener('online', ligarSinc);

/* --- Modo pais --- */
function paisLigacao() {
  return `<section class="folha"><h2>📱💻 Ligar aparelhos</h2>${S.codigo
    ? `<p id="estado-sinc">${textoSinc()}</p><p>Código da família:</p><p class="codigo">${codigoBonito(S.codigo)}</p>
      <p class="detalhe">Nos outros aparelhos: Pais → Cópia e PIN → Já tenho um código. Não o partilhes fora da família: quem o tiver vê e muda os dados.</p>
      <div class="botoes"><button class="bt claro" data-acao="copiar-codigo">📋 Copiar</button><button class="bt claro" data-acao="desligar-sinc">Desligar este aparelho</button></div>`
    : `<p>Para todos os aparelhos mostrarem o mesmo. Cria o código no aparelho que as crianças usam e escreve-o nos outros.</p>
      <div class="botoes"><button class="bt forte" data-acao="criar-codigo">Criar código da família</button><button class="bt claro" data-acao="usar-codigo">Já tenho um código</button></div>`}</section>`;
}
const metaInicial = () => Object.fromEntries(Object.entries(achatar()).map(([k, j]) => [k, { j, m: 1, e: true }]));

const ACOES_SINC = {
  async 'criar-codigo'() {
    if (!await confirmar('Criar o código da família?', 'As tarefas, os pontos e os minutos deste aparelho passam a ficar também guardados na internet, protegidos pelo código. O PIN não sai daqui.', 'Criar')) return;
    const codigo = [...crypto.getRandomValues(new Uint8Array(16))].map(n => LETRAS_CODIGO[n % 32]).join('');
    S = { codigo, meta: metaInicial(), ultima: 0 }; guardarSinc(); ligarSinc(); mostrar();
  },
  async 'usar-codigo'() {
    const v = await abrirJanela(`<h2>Código da família</h2><label>Código (16 letras e números)<input name="codigo" required maxlength="24" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX-XXXX"></label>
      <label>O que já está neste aparelho<select name="modo">${opcoes([['juntar', 'Juntar ao da família'], ['trocar', 'Apagar daqui e usar só o da família']])}</select></label>`, 'Ligar');
    if (!v) return;
    const codigo = v.codigo.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!codigoCerto(codigo)) return avisar('⚠️ O código tem 16 letras e números, sem O, I, 0 nem 1.');
    let mapa;
    try { const r = await fetch(`${SINC_URL}${codigo}.json`); if (!r.ok) throw new Error(r.status); mapa = await r.json(); }
    catch (erro) { console.warn(erro); return avisar('⚠️ Não consegui ligar. Vê se tens internet.'); }
    if (!mapa) return avisar('⚠️ Esse código não existe. Vê se está bem escrito.');
    if (v.modo === 'trocar') {
      if (!await confirmar('Apagar o que está neste aparelho?', 'Os pontos, minutos e tarefas criadas só aqui perdem-se. Fica o que está na família.', 'Apagar e ligar', true)) return;
      aAplicar = true; Object.assign(E, { registos: [], resgates: [], tarefas: [], premios: [], tempo: tempoInicial(), plano: planoVazio() }); guardar(); aAplicar = false;
    }
    S = { codigo, meta: v.modo === 'trocar' ? {} : metaInicial(), ultima: 0 };
    juntarRemoto(mapa, true); guardarSinc(); ligarSinc(); mostrar(); avisar('✅ Aparelho ligado!');
  },
  async 'copiar-codigo'() {
    try { await navigator.clipboard.writeText(codigoBonito(S.codigo)); avisar('📋 Código copiado'); } catch { avisar('Não consegui copiar. Escreve-o à mão.'); }
  },
  async 'desligar-sinc'() {
    if (!await confirmar('Desligar este aparelho?', 'Os dados continuam aqui, mas deixam de se juntar aos dos outros. Guarda o código se quiseres voltar a ligar.', 'Desligar', true)) return;
    fonte?.close(); fonte = null; clearTimeout(esperaEnvio); clearTimeout(esperaLigar); S = { codigo: '', meta: {}, ultima: 0 }; estadoSinc = ''; guardarSinc(); mostrar();
  },
};
