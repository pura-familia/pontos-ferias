'use strict';

/* ============ Plano do dia ============
   Hora a hora, a partir das 10h: em cada hora, cada criança escolhe uma de até 3 tarefas. O resto da hora é para brincar livre.
   Faz-se sozinho a partir da lista de tarefas e os pais podem mudar cada hora. */

const HORA_INICIO = 10, MAX_ESCOLHAS = 3;
const TIPOS_HORA = {
  Ajudar: ['🤝', 'Ajudar'], Aprender: ['💡', 'Aprender'], Brincar: ['🎲', 'Brincar'], Criar: ['🎨', 'Criar'], Mexer: ['🏃', 'Mexer'],
  principal: ['📚', 'TPC, letras ou tema do dia'], leitura: ['📖', 'Leitura'], livre: ['🎈', 'Brincar livre'], almoco: ['🍽️', 'Almoço e brincar livre'],
};
const HORAS_BASE = {
  10: 'Ajudar', 11: 'Mexer', 12: 'Aprender', 13: 'almoco', 14: 'principal', 15: 'livre', 16: 'Criar', 17: 'Ajudar', 18: 'livre', 19: 'Ajudar', 20: 'Brincar', 21: 'leitura',
};
const HORAS = Object.keys(HORAS_BASE).map(Number);
const PARTES_DIA = { manha: ['☀️', 'Manhã', 10, 13], tarde: ['⛅', 'Tarde', 14, 18], noite: ['🌙', 'Noite', 19, 21] };
const parteDe = h => Object.keys(PARTES_DIA).find(p => h <= PARTES_DIA[p][3]) || 'noite';
// Tarefas com hora própria: aparecem primeiro nessa hora e evitam-se nas outras.
const HORA_PROPRIA = { 'fazer-cama': 10, 'por-mesa': 19, 'mesa-consoada': 19 };
const semTarefa = tipo => tipo === 'livre' || tipo === 'almoco';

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
  const gerais = todas.filter(t => !t.obrigatoria && !t.tpc && !t.tema && !(t.vezes > 1) && t !== principal);
  // As tarefas só de um trocam-se por outras só do outro que valem os mesmos pontos: assim os dois têm escolhas iguais em pontos.
  const chave = new Map(), conta = {};
  for (const t of gerais) { const k = `${t.categoria}|${t.pontos}`; chave.set(t.id, t.para === 'Os dois' ? t.id : `${k}|${conta[k] = (conta[k] || 0) + 1}`); }
  const horas = HORAS.map(h => { const { tipo, ids } = horaDoPlano(dia, h); return { h, tipo, minhas: ids.map(id => todas.find(t => t.id === id)).filter(Boolean), opcoes: [], feita: null }; });

  // Cada tarefa feita preenche a hora certa: a desse tipo mais perto de quando a fizeram.
  const regs = registosDe(c).filter(r => r.tipo === 'tarefa' && r.data === dia).sort((a, b) => momento(a) - momento(b));
  for (const r of regs) {
    const t = todas.find(x => x.id === r.refId); if (t?.vezes > 1) continue;
    const quando = horaDe(r) ? new Date(momento(r)).getHours() : 0;
    const serveHora = x => !x.feita && !semTarefa(x.tipo) && (x.minhas.length ? x.minhas.some(y => y.id === r.refId)
      : x.tipo === 'leitura' ? t?.obrigatoria : x.tipo === 'principal' ? principal?.id === r.refId : x.tipo === r.categoria && !t?.obrigatoria && principal?.id !== r.refId);
    const boas = horas.filter(serveHora), alvo = boas.findLast(x => x.h <= quando) || boas[0];
    if (alvo) alvo.feita = r;
  }

  const feitas = new Set(regs.map(r => r.refId)), mostradas = {};
  for (const x of horas) {
    if (semTarefa(x.tipo)) continue;
    const porFazer = l => l.filter(t => t && !feitas.has(t.id));
    if (x.minhas.length) x.opcoes = porFazer(x.minhas);
    else if (x.tipo === 'leitura') x.opcoes = porFazer(todas.filter(t => t.obrigatoria));
    else if (x.tipo === 'principal') x.opcoes = porFazer([principal]);
    if (x.opcoes.length || !Object.hasOwn(CATEGORIAS, x.tipo)) continue;
    const com = comEles(dia, parteDe(x.h)), vistas = mostradas[x.tipo] ||= new Set();
    const peso = t => (descanso[t.id] ? 1000 : 0) + (HORA_PROPRIA[t.id] === x.h ? -100 : HORA_PROPRIA[t.id] ? 200 : 0) - (t.livre && t.datas.length ? 50 : 0)
      + (vistas.has(t.id) ? 30 : 0) + (t.adulto && !com ? 20 : 0) + sorte(`${chave.get(t.id)}|${dia}|${volta}`);
    const lista = porFazer(gerais.filter(t => t.categoria === x.tipo)).sort((a, b) => peso(a) - peso(b));
    // Enquanto houver tarefas acordadas, as que descansam não aparecem; na hora da mesa, só a mesa.
    const acordadas = lista.filter(t => !descanso[t.id]), propria = acordadas.filter(t => HORA_PROPRIA[t.id] === x.h && x.h === 19);
    x.opcoes = (propria.length ? propria : acordadas.length ? acordadas : lista).slice(0, MAX_ESCOLHAS);
    if (!x.feita) x.opcoes.forEach(t => vistas.add(t.id));
  }
  return horas;
}
// Brincadeiras e coisas de adulto fazem-se com a mãe, quando ela está com eles.
const comMae = (t, dia, h) => comEles(dia, parteDe(h)) && (t.adulto || t.categoria === 'Brincar');
const precisaDeMim = t => (t.adulto ? ' <span title="Precisa de um adulto a participar">👩</span>' : '');
const nomeHora = (x, c) => (x.tipo === 'principal' ? x.opcoes[0]?.nome || x.feita?.nome || 'Aprender' : c === 'mateus' && x.tipo === 'leitura' ? 'História' : x.tipo === 'almoco' ? 'Almoço' : TIPOS_HORA[x.tipo][1]);
const iconeHora = x => (x.feita ? x.feita.icone : x.tipo === 'principal' && x.opcoes[0] ? x.opcoes[0].icone : TIPOS_HORA[x.tipo][0]);

/* --- No ecrã deles --- */
function cartaoPlano(c, dia, descanso) {
  const pequeno = c === 'mateus', horas = planoDoDia(c, dia), h = horaAgora();
  const agora = horas.findLast(x => x.h <= h), seguinte = horas.find(x => x.h > h);
  const livre = (texto, icone = '🎈') => `<div class="livre-agora"><button class="icone" data-acao="dizer" data-texto="${esc(texto)}" aria-label="Ouvir">${icone}<small>🔈</small></button><p>${esc(texto)}</p></div>`;
  const ate = seguinte ? ` até às ${seguinte.h}h` : '';
  const escolha = t => `<div class="escolha-hora ${descanso[t.id] ? 'descansa' : ''}"><button class="icone" data-acao="dizer" data-texto="${esc(t.nome)}${comMae(t, dia, agora.h) ? ', com a mãe' : ''}" aria-label="Ouvir: ${esc(t.nome)}">${esc(t.icone)}<small>${comMae(t, dia, agora.h) ? '👩' : '🔈'}</small></button>
    <b>${esc(t.nome)}</b><p class="detalhe">⭐ ${t.pontos} · ⏰ ${t.minutos} min</p>${descanso[t.id] ? botaoDescanso(c, t, descanso[t.id]) : `<button class="fiz" data-acao="fiz" data-id="${esc(t.id)}">Fiz!</button>`}</div>`;
  let corpo;
  if (!agora) corpo = livre(`Bom dia! As tarefas começam às ${HORA_INICIO}h. Agora é para brincar!`, '🌞');
  else if (semTarefa(agora.tipo)) corpo = livre(agora.tipo === 'almoco' ? 'Almoço e brincar livre!' : `Brincar livre${ate}! Faz o que te apetecer.`, TIPOS_HORA[agora.tipo][0]);
  else if (agora.feita || !agora.opcoes.length) corpo = livre(seguinte ? `Boa! Agora brinca livremente${ate}.` : 'Boa! Já acabaste o plano de hoje.', seguinte ? '🎈' : '🎉');
  else corpo = `${agora.opcoes.length > 1 ? `<p class="escolhe">${pequeno ? '👇' : 'Escolhe uma:'}</p>` : ''}<div class="escolhas">${agora.opcoes.map(escolha).join('')}</div>`;
  const passo = x => {
    const texto = `Às ${x.h}: ${x.feita ? `${x.feita.nome}, já fizeste` : `${nomeHora(x, c)}${x.opcoes.length > 1 ? `. Podes escolher: ${x.opcoes.map(t => t.nome).join(', ou ')}` : ''}`}.`;
    return `<button class="passo ${x.feita ? 'feita' : ''} ${x === agora ? 'agora' : ''} ${semTarefa(x.tipo) ? 'solto' : ''}" data-acao="hora-plano" data-texto="${esc(texto)}" aria-label="${esc(texto)}" ${x === agora ? 'aria-current="time"' : ''}>
      <b>${x.h}h</b><span>${esc(iconeHora(x))}${x.feita ? '<i>✅</i>' : ''}</span>${pequeno ? '' : `<small>${esc(x.feita ? x.feita.nome : nomeHora(x, c))}</small>`}</button>`;
  };
  return `<section class="folha plano"><h2>🗓️ ${agora ? `${agora.h}h${pequeno ? '' : ` · ${esc(nomeHora(agora, c))}`}` : pequeno ? '' : 'O plano de hoje'}</h2>${corpo}
    <div class="passos">${horas.map(passo).join('')}</div></section>`;
}

/* --- Modo pais --- */
function paisPlano() {
  const dia = ecra.diaPlano || hoje(), ordem = ['catarina', 'mateus'], planos = Object.fromEntries(ordem.map(c => [c, planoDoDia(c, dia)]));
  const lista = l => l.map(t => `${esc(t.icone)} ${esc(t.nome)}${precisaDeMim(t)}`).join(' <i>ou</i> ');
  const linha = h => {
    const i = HORAS.indexOf(h), [a, b] = ordem.map(c => planos[c][i]), mudada = E.plano.dias[dia]?.horas[h] || E.plano.sempre[h];
    const feitas = ordem.filter(c => planos[c][i].feita).map(c => `<p class="feita-hora">✅ ${CRIANCAS[c].nome}: ${esc(planos[c][i].feita.nome)}</p>`).join('');
    const faltam = ordem.filter(c => !planos[c][i].feita && planos[c][i].opcoes.length), iguais = a.opcoes.map(t => t.id).join() === b.opcoes.map(t => t.id).join();
    const texto = semTarefa(a.tipo) ? '' : faltam.length === 2 && iguais ? `<p>${lista(a.opcoes)}</p>` : faltam.map(c => `<p><b>${CRIANCAS[c].nome}:</b> ${lista(planos[c][i].opcoes)}</p>`).join('');
    return `<li><b class="hora">${h}h</b><div><h4>${TIPOS_HORA[a.tipo][0]} ${TIPOS_HORA[a.tipo][1]}${mudada ? ' <small>(mudado por ti)</small>' : ''}</h4>${feitas}${texto}</div>
      <button class="bt claro" data-acao="mudar-hora" data-id="${h}" aria-label="Mudar as ${h}h">✏️</button></li>`;
  };
  return `<section class="folha relatorio"><div class="dia-relatorio"><button class="bt claro" data-acao="dia-plano" data-id="${somaDias(dia, -1)}" aria-label="Dia anterior" ${dia <= hoje() ? 'disabled' : ''}>◀</button>
      <h2>${dia === hoje() ? 'Hoje, ' : ''}${esc(dataBonita(dia))}</h2><button class="bt claro" data-acao="dia-plano" data-id="${somaDias(dia, 1)}" aria-label="Dia seguinte">▶</button></div>
    <p class="detalhe">Em cada hora, cada um escolhe uma tarefa; o resto da hora é para brincar livre. Começa às ${HORA_INICIO}h. 👩 = precisa de um adulto a participar.${dia > hoje() ? ' As escolhas deste dia ainda podem mudar com o que fizerem até lá.' : ''}</p>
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
  const lista = new Map(Object.keys(CRIANCAS).flatMap(c => tarefasDoDia(c, dia)).filter(t => !t.tema && !(t.vezes > 1)).map(t => [t.id, t]));
  const v = await abrirJanela(`<h2>${h}h: o que podem fazer?</h2>
    <label>Tipo<select name="tipo">${opcoes(Object.entries(TIPOS_HORA).map(([k, [i, n]]) => [k, `${i} ${n}`]), atual.tipo)}</select></label>
    <details ${atual.ids.length ? 'open' : ''}><summary>Escolher eu as tarefas (até 8)</summary><p class="detalhe">Sem nenhuma marcada, a app propõe até ${MAX_ESCOLHAS} do tipo de cima.</p>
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
