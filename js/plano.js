'use strict';

/* ============ Plano do dia ============
   A agenda deles. Há blocos de rotina (manhã, almoço, arrumar, jantar, momento em família, deitar), em que fazem tudo da lista,
   e horas de escolha, a partir das 10h, em que cada um escolhe uma de até 3 tarefas. O resto da hora é para brincar livre.
   Faz-se sozinho a partir da lista de tarefas e os pais podem mudar cada hora. */

const HORA_INICIO = 10, MAX_ESCOLHAS = 3;
const ROTINAS = {
  manha: ['🌅', 'Manhã: acordar e arrumar'], almoco: ['🍽️', 'Almoço'], arrumar: ['🧸', 'Arrumar os brinquedos'],
  jantar: ['🍲', 'Jantar'], familia: ['🎄', 'Momento em família'], deitar: ['🌙', 'Hora de deitar'],
};
// No fim destes blocos há uma surpresa, além dos pontos.
const BLOCOS_SURPRESA = ['manha', 'almoco', 'jantar'];
const ordemRotina = t => (t.rotina ? Object.keys(ROTINAS).indexOf(t.rotina) : 99);
const TIPOS_HORA = {
  ...ROTINAS,
  Ajudar: ['🤝', 'Ajudar'], Aprender: ['💡', 'Aprender'], Brincar: ['🎲', 'Brincar'], Criar: ['🎨', 'Criar'], Mexer: ['🏃', 'Mexer'],
  principal: ['📚', 'TPC, letras ou tema do dia'], leitura: ['📖', 'Leitura'], livre: ['🎈', 'Brincar livre'],
};
const HORAS_BASE = {
  8: 'manha', 10: 'Aprender', 11: 'Mexer', 12: 'Criar', 13: 'almoco', 14: 'principal', 15: 'livre', 16: 'Brincar', 17: 'livre',
  18: 'arrumar', 19: 'jantar', 20: 'familia', 21: 'deitar',
};
const HORAS = Object.keys(HORAS_BASE).map(Number);
const PARTES_DIA = { manha: ['☀️', 'Manhã', 8, 13], tarde: ['⛅', 'Tarde', 14, 18], noite: ['🌙', 'Noite', 19, 21] };
const parteDe = h => Object.keys(PARTES_DIA).find(p => h <= PARTES_DIA[p][3]) || 'noite';
const semTarefa = tipo => tipo === 'livre';
const eRotina = tipo => Object.hasOwn(ROTINAS, tipo);

function horaAgora() { return new Date().getHours(); }
const aindaCedo = () => horaAgora() < HORA_INICIO;

// dias: { data: { com: { manha: true... }, horas: { 16: { tipo, ids } }, volta } } · sempre: { 16: { tipo, ids } }
const planoVazio = () => ({ dias: {}, sempre: {} });
function lerHoras(x) {
  return Object.fromEntries(Object.entries(x || {}).filter(([h, v]) => Object.hasOwn(HORAS_BASE, h) && v && Object.hasOwn(TIPOS_HORA, v.tipo))
    .map(([h, v]) => [h, { tipo: v.tipo, ids: Array.isArray(v.ids) ? v.ids.map(String).slice(0, 8) : [] }]));
}
function lerPlano(d) {
  const r = planoVazio();
  r.sempre = lerHoras(d?.sempre);
  for (const [data, x] of Object.entries(d?.dias || {})) if (eData(data) && x) {
    r.dias[data] = { com: Object.fromEntries(Object.keys(PARTES_DIA).filter(p => typeof x.com?.[p] === 'boolean').map(p => [p, x.com[p]])), horas: lerHoras(x.horas), volta: Math.max(0, inteiro(x.volta)) };
  }
  return r;
}

const horaDoPlano = (dia, h) => E.plano.dias[dia]?.horas[h] || E.plano.sempre[h] || { tipo: HORAS_BASE[h], ids: [] };
// Estou com eles ou a trabalhar nesta parte do dia? Vale a última escolha, até mudar. À partida, só à noite estou com eles.
function comEles(dia, parte) {
  const d = Object.keys(E.plano.dias).filter(x => x <= dia && parte in E.plano.dias[x].com).sort().pop();
  return d ? E.plano.dias[d].com[parte] : parte === 'noite';
}

// Número entre 0 e 1, sempre o mesmo para o mesmo texto: os aparelhos mostram todos as mesmas escolhas.
function sorte(texto) {
  let h = 2166136261;
  for (const l of texto) h = Math.imul(h ^ l.codePointAt(0), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}

function planoDoDia(c, dia) {
  const todas = tarefasDoDia(c, dia), descanso = aDescansar(c, dia), volta = E.plano.dias[dia]?.volta || 0;
  const principal = todas.find(t => t.tema) || todas.find(t => t.tpc) || todas.find(t => t.livre && !t.datas.length);
  const gerais = todas.filter(t => !t.obrigatoria && !t.tpc && !t.tema && !t.rotina && !(t.vezes > 1) && t !== principal);
  // As tarefas só de um trocam-se por outras só do outro que valem os mesmos pontos: assim os dois têm escolhas iguais em pontos.
  const chave = new Map(), conta = {};
  for (const t of gerais) { const k = `${t.categoria}|${t.pontos}`; chave.set(t.id, t.para === 'Os dois' ? t.id : `${k}|${conta[k] = (conta[k] || 0) + 1}`); }
  const horas = HORAS.map(h => { const { tipo, ids } = horaDoPlano(dia, h); return { h, tipo, minhas: ids.map(id => todas.find(t => t.id === id)).filter(Boolean), opcoes: [], feita: null, lista: [], feitos: [] }; });
  const temLeitura = horas.some(x => x.tipo === 'leitura');

  // Cada tarefa feita preenche a hora certa: a desse tipo mais perto de quando a fizeram.
  const regs = registosDe(c).filter(r => r.tipo === 'tarefa' && r.data === dia).sort((a, b) => momento(a) - momento(b));
  for (const r of regs) {
    const t = todas.find(x => x.id === r.refId); if (t?.vezes > 1 || t?.rotina || (t?.obrigatoria && !temLeitura)) continue;
    const quando = horaDe(r) ? new Date(momento(r)).getHours() : 0;
    const serveHora = x => !x.feita && !semTarefa(x.tipo) && !eRotina(x.tipo) && (x.minhas.length ? x.minhas.some(y => y.id === r.refId)
      : x.tipo === 'leitura' ? t?.obrigatoria : x.tipo === 'principal' ? principal?.id === r.refId : x.tipo === r.categoria && !t?.obrigatoria && principal?.id !== r.refId);
    const boas = horas.filter(serveHora), alvo = boas.findLast(x => x.h <= quando) || boas[0];
    if (alvo) alvo.feita = r;
  }

  const feitas = new Set(regs.map(r => r.refId)), mostradas = {};
  for (const x of horas) {
    if (semTarefa(x.tipo)) continue;
    // Bloco de rotina: fazem tudo da lista. À hora de deitar entra a leitura, se não tiver hora própria.
    if (eRotina(x.tipo)) {
      x.lista = todas.filter(t => t.rotina === x.tipo || (x.tipo === 'deitar' && t.obrigatoria && !temLeitura));
      x.feitos = x.lista.filter(t => feitas.has(t.id)); x.opcoes = x.lista.filter(t => !feitas.has(t.id));
      if (x.lista.length && !x.opcoes.length) x.feita = { nome: TIPOS_HORA[x.tipo][1], icone: TIPOS_HORA[x.tipo][0] };
      continue;
    }
    const porFazer = l => l.filter(t => t && !feitas.has(t.id));
    if (x.minhas.length) x.opcoes = porFazer(x.minhas);
    else if (x.tipo === 'leitura') x.opcoes = porFazer(todas.filter(t => t.obrigatoria));
    else if (x.tipo === 'principal') x.opcoes = porFazer([principal]);
    if (x.opcoes.length || !Object.hasOwn(CATEGORIAS, x.tipo)) continue;
    const com = comEles(dia, parteDe(x.h)), vistas = mostradas[x.tipo] ||= new Set();
    const peso = t => (descanso[t.id] ? 1000 : 0) - (t.livre && t.datas.length ? 50 : 0)
      + (vistas.has(t.id) ? 30 : 0) + (t.adulto && !com ? 20 : 0) + sorte(`${chave.get(t.id)}|${dia}|${volta}`);
    const lista = porFazer(gerais.filter(t => t.categoria === x.tipo)).sort((a, b) => peso(a) - peso(b));
    // Enquanto houver tarefas acordadas, as que descansam não aparecem.
    const acordadas = lista.filter(t => !descanso[t.id]);
    x.opcoes = (acordadas.length ? acordadas : lista).slice(0, MAX_ESCOLHAS);
    if (!x.feita) x.opcoes.forEach(t => vistas.add(t.id));
  }
  return horas;
}
// Brincadeiras e coisas de adulto fazem-se com a mãe, quando ela está com eles.
const comMae = (t, dia, h) => comEles(dia, parteDe(h)) && (t.adulto || t.categoria === 'Brincar');
const precisaDeMim = t => (t.adulto ? ' <span title="Precisa de um adulto a participar">👩</span>' : '');
const nomeHora = (x, c) => (x.tipo === 'principal' ? x.opcoes[0]?.nome || x.feita?.nome || 'Aprender' : c === 'mateus' && x.tipo === 'leitura' ? 'História'
  : x.tipo === 'familia' && x.lista[0] ? `Em família: ${x.lista[0].nome}` : eRotina(x.tipo) && !x.lista.length ? 'Brincar livre' : TIPOS_HORA[x.tipo][1]);
const iconeHora = x => (x.feita ? x.feita.icone : x.tipo === 'principal' && x.opcoes[0] ? x.opcoes[0].icone : TIPOS_HORA[x.tipo][0]);

/* --- No ecrã deles --- */
const botaoRelogio = t => (t.cronometro ? `<button class="bt claro relogio" data-acao="cronometro" data-id="${t.cronometro}" aria-label="Contar ${t.cronometro} minutos">⏱️ ${t.cronometro} min</button>` : '');
function cartaoEscolha(c, t, dia, h, descanso, feito) {
  const mae = comMae(t, dia, h);
  return `<div class="escolha-hora ${descanso[t.id] ? 'descansa' : ''} ${feito ? 'feito' : ''}"><button class="icone" data-acao="dizer" data-texto="${esc(t.nome)}${mae ? ', com a mãe' : ''}" aria-label="Ouvir: ${esc(t.nome)}">${esc(t.icone)}<small>${mae ? '👩' : '🔈'}</small></button>
    <b>${esc(t.nome)}</b><p class="detalhe">⭐ ${t.pontos} · ⏰ ${t.minutos} min</p>${feito ? '<div class="estado ok">✅</div>'
      : descanso[t.id] ? botaoDescanso(c, t, descanso[t.id]) : `${botaoRelogio(t)}<button class="fiz" data-acao="fiz" data-id="${esc(t.id)}">Fiz!</button>`}</div>`;
}
function cartaoPlano(c, dia, descanso) {
  const pequeno = c === 'mateus', horas = planoDoDia(c, dia), h = horaAgora();
  // Antes da primeira hora já se mostra a rotina da manhã.
  const agora = horas.findLast(x => x.h <= h) || horas[0], seguinte = horas.find(x => x.h > Math.max(h, agora.h));
  const livre = (texto, icone = '🎈') => `<div class="livre-agora"><button class="icone" data-acao="dizer" data-texto="${esc(texto)}" aria-label="Ouvir">${icone}<small>🔈</small></button><p>${esc(texto)}</p></div>`;
  const ate = seguinte ? ` até às ${seguinte.h}h` : '';
  let corpo;
  if (eRotina(agora.tipo) && agora.lista.length) {
    const bonus = BLOCOS_SURPRESA.includes(agora.tipo);
    corpo = agora.feita ? livre(`${TIPOS_HORA[agora.tipo][1]}: tudo feito!${bonus ? ' Ganhaste a surpresa! 🎁' : ''} Agora brinca${ate}.`, '🎉')
      : `<p class="escolhe">${pequeno ? '👇 ✅✅✅' : `Faz tudo${bonus ? ' e ganhas uma surpresa 🎁' : ''}: ${agora.feitos.length} de ${agora.lista.length}`}</p>
        <div class="escolhas">${agora.lista.map(t => cartaoEscolha(c, t, dia, agora.h, {}, agora.feitos.includes(t))).join('')}</div>`;
  } else if (eRotina(agora.tipo) || semTarefa(agora.tipo)) corpo = livre(`Brincar livre${ate}! Faz o que te apetecer.`, TIPOS_HORA.livre[0]);
  else if (h < HORA_INICIO) corpo = livre(`Bom dia! As tarefas começam às ${HORA_INICIO}h. Agora é para brincar!`, '🌞');
  else if (agora.feita || !agora.opcoes.length) corpo = livre(seguinte ? `Boa! Agora brinca livremente${ate}.` : 'Boa! Já acabaste o plano de hoje.', seguinte ? '🎈' : '🎉');
  else corpo = `${agora.opcoes.length > 1 ? `<p class="escolhe">${pequeno ? '👇' : 'Escolhe uma:'}</p>` : ''}<div class="escolhas">${agora.opcoes.map(t => cartaoEscolha(c, t, dia, agora.h, descanso)).join('')}</div>`;

  // O que ficou por fazer nos blocos de rotina que já passaram.
  const faltas = horas.filter(x => x.h < agora.h && eRotina(x.tipo) && x.tipo !== 'familia' && x.opcoes.length);
  const atras = faltas.length ? `<div class="ficou"><p class="escolhe">${pequeno ? '⏪' : 'Ainda ficou por fazer:'}</p><div class="escolhas">${faltas.flatMap(x => x.opcoes.map(t => cartaoEscolha(c, t, dia, x.h, {}))).join('')}</div></div>` : '';

  const passo = x => {
    const rot = eRotina(x.tipo) && x.lista.length, nome = x.feita && !rot ? x.feita.nome : nomeHora(x, c);
    const texto = `Às ${x.h}: ${x.feita ? `${nome}, já fizeste` : rot ? `${nome}: ${x.lista.map(t => t.nome).join(', ')}` : `${nome}${x.opcoes.length > 1 ? `. Podes escolher: ${x.opcoes.map(t => t.nome).join(', ou ')}` : ''}`}.`;
    const itens = rot && x.lista.length > 1 ? `<span class="itens">${x.lista.map(t => `<i class="${x.feitos.includes(t) ? 'ok' : ''}">${esc(t.icone)}</i>`).join('')}</span>` : '';
    return `<li><button class="passo ${x.feita ? 'feita' : ''} ${x === agora ? 'agora' : ''} ${semTarefa(x.tipo) || (eRotina(x.tipo) && !x.lista.length) ? 'solto' : ''} ${rot ? 'rotina' : ''}" data-acao="hora-plano" data-texto="${esc(texto)}" aria-label="${esc(texto)}" ${x === agora ? 'aria-current="time"' : ''}>
      <b>${x.h}h</b><span class="bola">${esc(x.feita && !rot ? x.feita.icone : iconeHora(x))}${x.feita ? '<em>✅</em>' : ''}</span>${pequeno ? '' : `<small>${esc(nome)}</small>`}${itens}</button></li>`;
  };
  return `<section class="folha plano"><h2>🗓️ ${agora.h}h${pequeno ? '' : ` · ${esc(nomeHora(agora, c))}`}</h2>${corpo}${atras}
    <details class="agenda" ${ecra.agendaAberta === false ? '' : 'open'}><summary data-acao="agenda">${pequeno ? '🗓️ 👀' : '🗓️ A agenda de hoje'}</summary><ol class="passos">${horas.map(passo).join('')}</ol></details></section>`;
}

// Blocos de rotina (com surpresa) que a criança já acabou nesse dia.
function blocosFeitos(c, dia) {
  const lista = tarefasDoDia(c, dia);
  return BLOCOS_SURPRESA.filter(b => { const l = lista.filter(t => t.rotina === b); return l.length && l.every(t => registoDaTarefa(c, t.id, dia)); });
}
const SURPRESA_TEXTO = '1 jogada extra 🎟️ e uma guloseima para o teu animal 🍪';
function surpresa(c, bloco) {
  const nome = TIPOS_HORA[bloco][1].split(':')[0];
  setTimeout(() => {
    tocar(SOM_PREMIO); festa(16); avisar(`🎁 ${nome} completo! Ganhaste ${SURPRESA_TEXTO}`);
    if (E.som) dizer(`${nome} completo! Ganhaste uma jogada extra e uma guloseima para o teu animal.`);
  }, 900);
}

// Relógio para os 2 minutos de lavar os dentes.
function cronometro(min) {
  const fim = Date.now() + min * 60000;
  janela.innerHTML = `<form method="dialog" class="cronometro"><h2>🪥 Lava os dentes!</h2><b class="conta" data-fim="${fim}">${relogio(fim - Date.now())}</b>
    <p class="detalhe">Cima, baixo, frente e trás. Quando acabar, toca uma música.</p><div class="botoes"><button class="bt claro">Fechar</button></div></form>`;
  janela.showModal(); tocar([523, 659]);
  if (ecra.crianca === 'mateus' || E.som) dizer('Lava os dentes até o relógio chegar ao zero!');
  const vez = setInterval(() => {
    if (!janela.open) return clearInterval(vez);
    if (Date.now() >= fim) { clearInterval(vez); tocar(SOM_PREMIO); festa(10); janela.querySelector('h2').textContent = '🎉 Dentes brilhantes! Agora carrega em Fiz!'; dizer('Dentes brilhantes! Agora carrega em Fiz!'); }
  }, 500);
}

/* --- Modo pais --- */
function paisPlano() {
  const dia = ecra.diaPlano || hoje(), ordem = ['catarina', 'mateus'], planos = Object.fromEntries(ordem.map(c => [c, planoDoDia(c, dia)]));
  const lista = (l, sep = ' <i>ou</i> ') => l.map(t => `${esc(t.icone)} ${esc(t.nome)}${precisaDeMim(t)}`).join(sep);
  const linha = h => {
    const i = HORAS.indexOf(h), [a, b] = ordem.map(c => planos[c][i]), mudada = E.plano.dias[dia]?.horas[h] || E.plano.sempre[h];
    const feitas = ordem.filter(c => planos[c][i].feita).map(c => `<p class="feita-hora">✅ ${CRIANCAS[c].nome}: ${esc(planos[c][i].feita.nome)}</p>`).join('');
    const faltam = ordem.filter(c => !planos[c][i].feita && planos[c][i].opcoes.length), iguais = a.opcoes.map(t => t.id).join() === b.opcoes.map(t => t.id).join();
    const rot = eRotina(a.tipo), sep = rot ? ' <i>·</i> ' : ' <i>ou</i> ';
    const texto = semTarefa(a.tipo) ? '' : faltam.length === 2 && iguais ? `<p>${lista(a.opcoes, sep)}</p>` : faltam.map(c => `<p><b>${CRIANCAS[c].nome}${rot ? ` (${planos[c][i].feitos.length}/${planos[c][i].lista.length})` : ''}:</b> ${lista(planos[c][i].opcoes, sep)}</p>`).join('');
    return `<li><b class="hora">${h}h</b><div><h4>${TIPOS_HORA[a.tipo][0]} ${esc(nomeHora(a, 'catarina'))}${mudada ? ' <small>(mudado por ti)</small>' : ''}</h4>${feitas}${texto}</div>
      <button class="bt claro" data-acao="mudar-hora" data-id="${h}" aria-label="Mudar as ${h}h">✏️</button></li>`;
  };
  return `<section class="folha relatorio"><div class="dia-relatorio"><button class="bt claro" data-acao="dia-plano" data-id="${somaDias(dia, -1)}" aria-label="Dia anterior" ${dia <= hoje() ? 'disabled' : ''}>◀</button>
      <h2>${dia === hoje() ? 'Hoje, ' : ''}${esc(dataBonita(dia))}</h2><button class="bt claro" data-acao="dia-plano" data-id="${somaDias(dia, 1)}" aria-label="Dia seguinte">▶</button></div>
    <p class="detalhe">Nos blocos de rotina fazem tudo da lista (manhã, almoço e jantar completos dão uma surpresa: ${SURPRESA_TEXTO}). Nas outras horas, a partir das ${HORA_INICIO}h, cada um escolhe uma tarefa e o resto da hora é para brincar livre. 👩 = precisa de um adulto a participar.${dia > hoje() ? ' As escolhas deste dia ainda podem mudar com o que fizerem até lá.' : ''}</p>
    <div class="botoes"><button class="bt claro" data-acao="outras-ideias">🔄 Outras ideias</button></div></section>
  ${Object.entries(PARTES_DIA).map(([p, [icone, nome]]) => { const com = comEles(dia, p); return `<section class="folha parte-pais"><h2>${icone} ${nome}</h2>
    <div class="botoes periodos" role="group" aria-label="${nome}"><button class="bt ${com ? 'claro' : 'forte'}" data-acao="ocupada" data-id="${p}" aria-pressed="${!com}">💼 A trabalhar</button><button class="bt ${com ? 'forte' : 'claro'}" data-acao="com-eles" data-id="${p}" aria-pressed="${com}">👩 Com eles</button></div>
    <p class="detalhe">${com ? 'Podem aparecer coisas para fazerem contigo.' : 'Sempre que dá, só aparecem coisas que fazem sem ti.'}</p>
    <ul class="lista-plano">${HORAS.filter(h => parteDe(h) === p).map(linha).join('')}</ul></section>`; }).join('')}`;
}

function mudarDia(f) {
  const dia = ecra.diaPlano || hoje();
  E.plano.dias[dia] ||= { com: {}, horas: {}, volta: 0 };
  f(E.plano.dias[dia]); guardar(); mostrar();
}
// Os pais escolhem o tipo da hora e, se quiserem, as tarefas certas.
async function mudarHora(h) {
  if (!Object.hasOwn(HORAS_BASE, h)) return;
  const dia = ecra.diaPlano || hoje(), atual = horaDoPlano(dia, h);
  const lista = new Map(Object.keys(CRIANCAS).flatMap(c => tarefasDoDia(c, dia)).filter(t => !t.tema && !t.rotina && !(t.vezes > 1)).map(t => [t.id, t]));
  const v = await abrirJanela(`<h2>${h}h: o que podem fazer?</h2>
    <label>Tipo<select name="tipo">${opcoes(Object.entries(TIPOS_HORA).map(([k, [i, n]]) => [k, `${i} ${n}`]), atual.tipo)}</select></label>
    <details ${atual.ids.length ? 'open' : ''}><summary>Escolher eu as tarefas (até 8)</summary><p class="detalhe">Sem nenhuma marcada, a app propõe até ${MAX_ESCOLHAS} do tipo de cima. Nos blocos de rotina entra sempre a lista da rotina.</p>
      ${Object.keys(CATEGORIAS).map(k => `<h3>${CATEGORIAS[k]} ${k}</h3>${[...lista.values()].filter(t => t.categoria === k).map(t => `<label class="visto"><input type="checkbox" name="t:${esc(t.id)}" ${atual.ids.includes(t.id) ? 'checked' : ''}> ${esc(t.icone)} ${esc(t.nome)} <small>${t.para === 'Os dois' ? '' : t.para} ⭐${t.pontos}</small></label>`).join('')}`).join('')}</details>
    <label>Vale para<select name="quando">${opcoes([['dia', 'Só este dia'], ['sempre', 'Todos os dias']], 'dia')}</select></label>
    <label class="visto"><input type="checkbox" name="repor"> Voltar ao plano automático nesta hora</label>`);
  if (!v) return;
  const nova = { tipo: v.tipo, ids: semTarefa(v.tipo) ? [] : Object.keys(v).filter(k => k.startsWith('t:')).map(k => k.slice(2)).slice(0, 8) };
  mudarDia(d => {
    if (v.repor) { delete d.horas[h]; if (v.quando === 'sempre') delete E.plano.sempre[h]; else if (E.plano.sempre[h]) d.horas[h] = { tipo: HORAS_BASE[h], ids: [] }; }
    else if (v.quando === 'sempre') { E.plano.sempre[h] = nova; for (const x of Object.values(E.plano.dias)) delete x.horas[h]; }
    else d.horas[h] = nova;
  });
}

const ACOES_PLANO = {
  'dia-plano'(id) { if (eData(id) && id >= hoje()) { ecra.diaPlano = id; mostrar(); } },
  'com-eles'(p) { if (Object.hasOwn(PARTES_DIA, p)) mudarDia(d => { d.com[p] = true; }); },
  ocupada(p) { if (Object.hasOwn(PARTES_DIA, p)) mudarDia(d => { d.com[p] = false; }); },
  'outras-ideias'() { mudarDia(d => { d.volta++; }); },
  'mudar-hora': mudarHora,
};
