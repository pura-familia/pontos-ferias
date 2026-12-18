'use strict';

/* ============ Constantes ============ */

const CHAVE = 'pontos-ferias-v1';
const CRIANCAS = {
  mateus:   { nome: 'Mateus' },
  catarina: { nome: 'Catarina' },
};
const CATEGORIAS = { Ajudar: '🤝', Aprender: '💡', Brincar: '🎲', Criar: '🎨', Mexer: '🏃' };
const PARA = ['Mateus', 'Catarina', 'Os dois'];
const MEDALHAS = [
  { id: 'primeira', icone: '🥇', nome: 'Primeira tarefa',      feita: c => tarefasAprovadas(c).length > 0 },
  { id: 'cinquenta', icone: '🏆', nome: '50 pontos ganhos',    feita: c => pontosGanhos(c) >= 50 },
  { id: 'sete',     icone: '🔥', nome: '7 dias seguidos',      feita: c => melhorSequencia(c) >= 7 },
];
const REGRAS_BASE = { tarefasParaStreak: 3, bonusDiaCompleto: 3 };

/* ============ Utilidades ============ */

const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const inteiro = (v, omissao = 0) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? n : omissao; };
const semAcentos = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const slug = s => semAcentos(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'item';
const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const eData = s => /^\d{4}-\d{2}-\d{2}$/.test(s);
const plural = n => `${n} ${Math.abs(n) === 1 ? 'ponto' : 'pontos'}`;

function isoLocal(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
const hoje = () => isoLocal(new Date());
function deIso(iso) { const [a, m, d] = iso.split('-').map(Number); return new Date(a, m - 1, d); }
function somaDias(iso, n) { const d = deIso(iso); d.setDate(d.getDate() + n); return isoLocal(d); }
const dataBonita = iso => deIso(iso).toLocaleDateString('pt-PT', { weekday: 'long', day: 'numeric', month: 'long' });

/* ============ Estado ============ */

let E = carregar();
let ecra = { nome: 'perfis' };
let diaMostrado = hoje(), horaMostrada = horaAgora();

function estadoVazio() {
  return {
    v: 1, pin: '', natal: true, som: true,
    tarefas: [], premios: [], dias: { regras: { ...REGRAS_BASE }, desafios: [], dias: [] },
    assinaturas: {}, editado: { tarefas: false, premios: false },
    registos: [], resgates: [],
    visto: { mateus: { medalhas: [], ganhos: 0 }, catarina: { medalhas: [], ganhos: 0 } },
    visual: visualInicial(), criados: criadosIniciais(), jogos: jogosIniciais(), maxJogadas: 3,
    tempo: tempoInicial(), maxEcra: 60, plano: planoVazio(), animais: animaisIniciais(),
  };
}

function carregar() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CHAVE));
    if (guardado && guardado.v === 1) return { ...estadoVazio(), ...guardado, plano: lerPlano(guardado.plano), jogos: lerJogos(guardado.jogos), animais: lerAnimais(guardado.animais) };
  } catch (erro) { console.error('Dados guardados ilegíveis', erro); }
  return estadoVazio();
}

function guardar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(E)); }
  catch (erro) { console.error(erro); avisar('⚠️ Não consegui guardar neste dispositivo.'); }
  notarMudancas();
}

/* ============ Leitura dos ficheiros JSON ============ */

// Aceita nomes de campos com maiúsculas ou acentos ("Nome", "Ícone"), como vêm da folha.
function campos(obj) {
  const r = {};
  for (const [k, v] of Object.entries(obj || {})) r[semAcentos(k)] = v;
  return r;
}
function lerPara(v) {
  const t = semAcentos(v ?? '');
  return t === 'mateus' ? 'Mateus' : t === 'catarina' ? 'Catarina' : 'Os dois';
}
function lerCategoria(v) {
  return Object.keys(CATEGORIAS).find(c => semAcentos(c) === semAcentos(v ?? '')) || 'Brincar';
}
function idsUnicos(lista) {
  const usados = new Set();
  for (const item of lista) {
    const base = item.id; let n = 2;
    while (usados.has(item.id)) item.id = `${base}-${n++}`;
    usados.add(item.id);
  }
  return lista;
}
function exigirLista(v, nome) {
  if (!Array.isArray(v)) throw new Error(`${nome} devia ser uma lista [ ... ]`);
  return v;
}
function lerTarefas(json) {
  return idsUnicos(exigirLista(json, 'tarefas.json').map(campos).filter(t => t.nome).map(t => ({
    id: slug(t.id || t.nome), nome: String(t.nome), categoria: lerCategoria(t.categoria),
    pontos: Math.max(0, inteiro(t.pontos, 1)), minutos: Math.max(0, inteiro(t.minutos)),
    para: lerPara(t.para), icone: String(t.icone || '⭐'),
    datas: Array.isArray(t.datas) ? t.datas.filter(eData) : [],
    tpc: t.tpc === true || /^tpc\b/.test(semAcentos(t.nome)),
    livre: t.livre === true, obrigatoria: t.obrigatoria === true, adulto: t.adulto === true,
    vezes: Math.min(20, Math.max(1, inteiro(t.vezes, 1))),
    rotina: Object.hasOwn(ROTINAS, t.rotina) ? t.rotina : '', cronometro: Math.min(10, Math.max(0, inteiro(t.cronometro))),
  })));
}
function lerPremios(json) {
  return idsUnicos(exigirLista(json, 'premios.json').map(campos).filter(p => p.nome).map(p => ({
    id: slug(p.id || p.nome), nome: String(p.nome), custo: Math.max(1, inteiro(p.custo ?? p.pontos, 1)),
    para: lerPara(p.para), icone: String(p.icone || '🎁'),
  })));
}
function lerDias(json) {
  const raiz = Array.isArray(json) ? { dias: json } : campos(json);
  const regras = raiz.regras || {};
  return {
    regras: {
      tarefasParaStreak: Math.max(1, inteiro(regras.tarefasParaStreak, REGRAS_BASE.tarefasParaStreak)),
      bonusDiaCompleto: Math.max(0, inteiro(regras.bonusDiaCompleto, REGRAS_BASE.bonusDiaCompleto)),
    },
    desafios: idsUnicos(exigirLista(raiz.desafios || [], 'desafios').map(campos)
      .filter(d => d.nome && eData(d.de) && eData(d.ate))
      .map(d => ({ id: slug(d.id || d.nome), de: d.de, ate: d.ate, nome: String(d.nome), icone: String(d.icone || '🤝'), bonus: Math.max(0, inteiro(d.bonus, 5)) }))),
    dias: exigirLista(raiz.dias, 'dias.json').map(campos).filter(d => eData(d.data)).map(d => {
      const t = d.tema ? campos(typeof d.tema === 'string' ? { nome: d.tema } : d.tema) : null;
      return {
        data: d.data, tpc: d.tpc === true || semAcentos(d.tpc ?? '') === 'sim',
        familia: d.familia?.nome ? { nome: String(d.familia.nome), icone: String(d.familia.icone || '🎄') } : null,
        tema: t && t.nome ? { nome: String(t.nome), icone: String(t.icone || '🎉'), categoria: lerCategoria(t.categoria), pontos: Math.max(0, inteiro(t.pontos, 4)), minutos: Math.max(0, inteiro(t.minutos, 30)) } : null,
      };
    }),
  };
}

const LEITORES = { tarefas: lerTarefas, premios: lerPremios, dias: lerDias };
let errosFicheiros = [];

// Lista nova nos ficheiros: entra o que é novo, mas fica o que os pais criaram, mudaram ou apagaram na app.
function juntarLista(antes, atual, novos) {
  const por = lista => new Map(lista.map(x => [x.id, x])), a = por(antes), c = por(atual), n = por(novos);
  const igual = (x, y) => JSON.stringify(x) === JSON.stringify(y);
  const r = [];
  for (const x of novos) {
    const meu = c.get(x.id), velho = a.get(x.id);
    if (!meu) { if (!velho) r.push(x); } else r.push(velho && igual(meu, velho) ? x : meu);
  }
  for (const x of atual) if (!n.has(x.id) && !(a.has(x.id) && igual(x, a.get(x.id)))) r.push(x);
  return r;
}

function receberFicheiro(nome, texto) {
  const dados = LEITORES[nome](JSON.parse(texto.replace(/^﻿/, '')));
  const assinatura = JSON.stringify(dados);
  if (E.assinaturas[nome] === assinatura) return;
  const antes = E.assinaturas[nome];
  E[nome] = nome === 'dias' || !antes ? dados : juntarLista(LEITORES[nome](JSON.parse(antes)), LEITORES[nome](E[nome]), dados);
  E.assinaturas[nome] = assinatura;
}

async function carregarFicheiros() {
  errosFicheiros = [];
  if (location.protocol === 'file:') return;
  await Promise.all(Object.keys(LEITORES).map(async nome => {
    try {
      const r = await fetch(`dados/${nome}.json`, { cache: 'no-cache' });
      if (!r.ok) throw new Error(`não encontrado (${r.status})`);
      receberFicheiro(nome, await r.text());
    } catch (erro) {
      console.error(nome, erro);
      errosFicheiros.push(`${nome}.json: ${erro.message}`);
    }
  }));
  guardar();
}

/* ============ Regras do jogo ============ */

const serve = (item, c) => item.para === 'Os dois' || item.para === CRIANCAS[c].nome;
const infoDia = data => E.dias.dias.find(d => d.data === data);

function tarefasDoDia(c, data) {
  const dia = infoDia(data);
  const lista = E.tarefas.filter(t => serve(t, c) && (!t.datas.length || t.datas.includes(data)) && (!t.tpc || dia?.tpc));
  if (c === 'catarina' && dia && !dia.tpc && dia.tema) {
    lista.unshift({ id: `tema-${data}`, para: 'Catarina', datas: [], tema: true, ...dia.tema });
  }
  // Momento em família do calendário do advento: igual para os dois, depois do jantar.
  if (dia?.familia) lista.push({ id: `familia-${data}`, nome: dia.familia.nome, icone: dia.familia.icone, categoria: 'Brincar', pontos: 2, minutos: 20, para: 'Os dois', datas: [], rotina: 'familia', adulto: true, vezes: 1, cronometro: 0 });
  return lista;
}

/* Rotação: uma tarefa feita descansa até as outras da mesma categoria, disponíveis nesse dia, estarem feitas.
   Uma tarefa que só aparece em certos dias (como o piano) e foi saltada fica em dívida: quando voltar a aparecer,
   tem de ser feita antes de repetir outras da categoria.
   Ficam de fora a leitura (obrigatória todos os dias), os TPC, o tema do dia, as que se repetem no mesmo dia e as marcadas como livres. */
const naRotacao = t => !(t.vezes > 1) && !t.livre && !t.obrigatoria && !t.tpc && !t.tema && !t.rotina;
function rotacao(c, dia = hoje()) {
  const feitos = registosDe(c).filter(r => r.tipo === 'tarefa' && r.data <= dia);
  const volta = {};
  for (const data of [...new Set([...feitos.map(r => r.data), dia])].sort()) {
    const grupos = {};
    for (const t of tarefasDoDia(c, data).filter(naRotacao)) (grupos[t.categoria] ||= []).push(t.id);
    for (const [cat, ids] of Object.entries(grupos)) {
      const v = volta[cat] ||= { feitas: new Set(), vistas: new Set(), divida: new Set(), alguma: new Set() };
      const fechar = () => {
        if (!ids.every(id => v.feitas.has(id))) return;
        for (const id of v.vistas) if (!v.feitas.has(id)) v.divida.add(id);
        v.feitas.clear(); v.vistas.clear();
      };
      fechar();
      ids.forEach(id => v.vistas.add(id));
      for (const r of feitos) if (r.data === data && ids.includes(r.refId)) {
        v.feitas.add(r.refId); v.alguma.add(r.refId); v.divida.delete(r.refId); fechar();
      }
    }
  }
  return volta;
}
// Para cada tarefa a descansar, as que faltam fazer para ela voltar.
function aDescansar(c, dia = hoje()) {
  const lista = tarefasDoDia(c, dia).filter(naRotacao), volta = rotacao(c, dia), r = {};
  for (const t of lista) {
    const v = volta[t.categoria];
    if (registoDaTarefa(c, t.id, dia) || v.divida.has(t.id)) continue;
    const grupo = lista.filter(x => x.categoria === t.categoria);
    const faltam = v.feitas.has(t.id) ? grupo.filter(x => !v.feitas.has(x.id))
      : v.alguma.has(t.id) ? grupo.filter(x => v.divida.has(x.id)) : [];
    if (faltam.length) r[t.id] = faltam;
  }
  return r;
}
// A leitura do dia está feita? (verdade se nesse dia não houver nenhuma)
const leituraFeita = (c, data, soAprovada = false) => tarefasDoDia(c, data).filter(t => t.obrigatoria)
  .every(t => { const r = registoDaTarefa(c, t.id, data); return r && (!soAprovada || r.estado === 'aprovado'); });

const registosDe = c => E.registos.filter(r => r.crianca === c);
const tarefasAprovadas = c => registosDe(c).filter(r => r.tipo === 'tarefa' && r.estado === 'aprovado');
const registoDaTarefa = (c, refId, data) => registosDe(c).find(r => r.tipo === 'tarefa' && r.refId === refId && r.data === data);
const registosDaTarefa = (c, refId, data) => registosDe(c).filter(r => r.tipo === 'tarefa' && r.refId === refId && r.data === data);
const podeRegistar = (c, t, data) => registosDaTarefa(c, t.id, data).length < (t.vezes || 1);
// Uma tarefa repetida conta só uma vez para os dias seguidos e para as jogadas.
const diferentes = regs => new Set(regs.map(r => r.refId)).size;
const soma = (lista, campo) => lista.reduce((t, x) => t + x[campo], 0);

const pontosGanhos = c => soma(registosDe(c).filter(r => r.estado === 'aprovado'), 'pontos');
const resgatesDe = (c, estado) => E.resgates.filter(r => r.crianca === c && r.estado === estado);
const saldo = c => pontosGanhos(c) - soma(resgatesDe(c, 'aprovado'), 'custo');
// O que ainda pode gastar: um pedido à espera já conta como gasto, para não pedir dois prémios com os mesmos pontos.
const disponivel = c => saldo(c) - soma(resgatesDe(c, 'pendente'), 'custo');

function diasBons(c) {
  const conta = {};
  for (const r of tarefasAprovadas(c)) (conta[r.data] ||= []).push(r);
  return new Set(Object.keys(conta).filter(d => diferentes(conta[d]) >= E.dias.regras.tarefasParaStreak && leituraFeita(c, d, true)));
}
function sequencia(c) {
  const bons = diasBons(c);
  let d = bons.has(hoje()) ? hoje() : somaDias(hoje(), -1), n = 0;
  while (bons.has(d)) { n++; d = somaDias(d, -1); }
  return n;
}
function melhorSequencia(c) {
  let melhor = 0, atual = 0, anterior = null;
  for (const d of [...diasBons(c)].sort()) {
    atual = anterior && somaDias(anterior, 1) === d ? atual + 1 : 1;
    melhor = Math.max(melhor, atual); anterior = d;
  }
  return melhor;
}

// Dia completo = pelo menos uma tarefa de cada categoria disponível nesse dia.
function categoriasDoDia(c, data, soAprovadas = false) {
  const feitas = registosDe(c).filter(r => r.tipo === 'tarefa' && r.data === data && (!soAprovadas || r.estado === 'aprovado'));
  const disponiveis = new Set(tarefasDoDia(c, data).map(t => t.categoria));
  return Object.keys(CATEGORIAS).filter(k => disponiveis.has(k)).map(k => ({ nome: k, feita: feitas.some(r => r.categoria === k) }));
}

function acertarBonus(c, refId, merece, dados) {
  const i = E.registos.findIndex(r => r.tipo === 'bonus' && r.crianca === c && r.refId === refId);
  if (merece && i < 0) {
    E.registos.push({ id: `bonus-${c}-${slug(refId)}`, em: Date.now(), tipo: 'bonus', crianca: c, refId, categoria: '', estado: 'aprovado', ...dados });
  } else if (!merece && i >= 0) E.registos.splice(i, 1);
}
function atualizarBonusDia(c, data) {
  const cats = categoriasDoDia(c, data, true);
  acertarBonus(c, `dia:${data}`, cats.length > 0 && cats.every(k => k.feita) && leituraFeita(c, data, true),
    { data, nome: 'Dia completo', icone: '🌈', pontos: E.dias.regras.bonusDiaCompleto });
}
const desafioFeito = (c, id, estado) => registosDe(c).find(r => r.tipo === 'desafio' && r.refId === id && (!estado || r.estado === estado));
function atualizarBonusDesafio(id) {
  const d = E.dias.desafios.find(x => x.id === id);
  if (!d) return;
  const ambos = Object.keys(CRIANCAS).every(c => desafioFeito(c, id, 'aprovado'));
  for (const c of Object.keys(CRIANCAS)) {
    acertarBonus(c, `desafio:${id}`, ambos, { data: hoje(), nome: `Desafio a dois: ${d.nome}`, icone: '🤝', pontos: d.bonus });
  }
}
function depoisDeMudar(r) {
  if (r.tipo === 'tarefa') atualizarBonusDia(r.crianca, r.data);
  if (r.tipo === 'desafio') atualizarBonusDesafio(r.refId);
}
const desafioAtual = () => E.dias.desafios.find(d => d.de <= hoje() && hoje() <= d.ate);

const premiosDe = c => E.premios.filter(p => serve(p, c)).sort((a, b) => a.custo - b.custo);
function proximoPremio(c) {
  const lista = premiosDe(c), pontos = disponivel(c);
  return lista.find(p => p.custo >= pontos) || lista[lista.length - 1] || null;
}
const percentagem = (pontos, custo) => Math.max(0, Math.min(100, Math.round(pontos / custo * 100)));

/* ============ Som, festa e voz ============ */

let audio;
function tocar(notas) {
  if (!E.som) return;
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    audio.resume();
    notas.forEach((f, i) => {
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * 0.11;
      o.type = 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      o.connect(g).connect(audio.destination); o.start(t); o.stop(t + 0.3);
    });
  } catch (erro) { console.warn('Sem som', erro); }
}
const SOM_FEITO = [523, 659, 784, 1047];
const SOM_PREMIO = [523, 659, 784, 659, 784, 1047, 1319];

function festa(estrelas = 6) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const caixa = $('#festa'), cores = ['#e4483d', '#f7b32b', '#2fa084', '#4c8df6', '#c05cc9'];
  const pecas = [];
  for (let i = 0; i < 60; i++) {
    const p = document.createElement('i');
    p.className = 'confete';
    p.style.cssText = `left:${Math.random() * 100}%;background:${cores[i % cores.length]};animation-delay:${Math.random() * 0.4}s;--giro:${Math.random() * 900 - 450}deg;--desvio:${Math.random() * 120 - 60}px`;
    pecas.push(p);
  }
  for (let i = 0; i < Math.min(12, Math.max(3, estrelas)); i++) {
    const p = document.createElement('i');
    p.className = 'estrela'; p.textContent = '⭐';
    p.style.cssText = `left:${15 + Math.random() * 70}%;animation-delay:${i * 0.09}s`;
    pecas.push(p);
  }
  caixa.append(...pecas);
  setTimeout(() => pecas.forEach(p => p.remove()), 3200);
}

function dizer(texto, lingua = 'pt-PT') {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const f = new SpeechSynthesisUtterance(texto);
  f.lang = lingua; f.rate = 0.9;
  const vozes = speechSynthesis.getVoices();
  f.voice = vozes.find(v => v.lang.replace('_', '-') === lingua) || vozes.find(v => v.lang.startsWith(lingua.slice(0, 2))) || null;
  speechSynthesis.speak(f);
}

let tempoAviso;
function avisar(texto) {
  const a = $('#aviso');
  a.textContent = texto; a.classList.add('visivel');
  clearTimeout(tempoAviso);
  tempoAviso = setTimeout(() => a.classList.remove('visivel'), 3500);
}

/* ============ Janelas ============ */

const janela = $('#janela');
// Mostra um formulário e devolve os valores, ou null se for cancelado.
function abrirJanela(html, botao = 'Guardar', perigo = false) {
  return new Promise(resolver => {
    janela.innerHTML = `<form method="dialog">${html}
      <div class="botoes"><button type="button" class="bt claro" data-fechar>Cancelar</button>
      <button type="submit" class="bt ${perigo ? 'perigo' : 'forte'}">${esc(botao)}</button></div></form>`;
    const form = janela.querySelector('form');
    const fechar = valores => { if (janela.open) janela.close(); resolver(valores); };
    form.onsubmit = ev => { ev.preventDefault(); fechar(Object.fromEntries(new FormData(form))); };
    janela.querySelector('[data-fechar]').onclick = () => fechar(null);
    janela.oncancel = () => resolver(null);   // tecla Esc ou botão "voltar" do Android
    janela.showModal();
  });
}
const confirmar = async (titulo, texto, botao = 'Sim', perigo = false) =>
  await abrirJanela(`<h2>${esc(titulo)}</h2><p>${esc(texto)}</p>`, botao, perigo) !== null;
const opcoes = (lista, escolhida) => lista.map(([v, t]) => `<option value="${esc(v)}" ${v === escolhida ? 'selected' : ''}>${esc(t)}</option>`).join('');

/* ============ Ecrãs ============ */

function mostrar() {
  diaMostrado = hoje(); horaMostrada = horaAgora();
  document.body.className = [aplicarTema(), ecra.crianca ? `perfil-${ecra.crianca}` : '', ecra.nome === 'pais' ? 'modo-pais' : ''].join(' ');
  const html = {
    inicio: ecraInicio, ficheiros: ecraFicheiros, perfis: ecraPerfis, hoje: ecraHoje,
    premios: ecraPremios, medalhas: ecraMedalhas, pin: ecraPin, pais: ecraPais,
    boneco: ecraBoneco, jogos: ecraJogos, partida: ecraPartida, tempo: ecraTempo, arcade: ecraArcade,
    niveis: ecraNiveis, cena: ecraCena, animal: ecraAnimal,
  }[ecra.nome]();
  $('#app').innerHTML = html;
  if (ecra.nome === 'arcade') ligarArcade();
}
function ir(nome, extra = {}) {
  ecra = { nome, ...extra };
  mostrar();
  scrollTo(0, 0);
}

function ecraFicheiros() {
  const local = location.protocol === 'file:';
  return `<section class="centro folha"><div class="grande">📂</div><h1>Faltam os dados</h1>
    ${local ? '<p>Abriste a app com duplo clique. Escolhe os 3 ficheiros da pasta <b>dados</b>: tarefas.json, premios.json e dias.json.</p>'
            : `<p>Não consegui ler os ficheiros:</p><ul class="erros">${errosFicheiros.map(e => `<li>${esc(e)}</li>`).join('')}</ul>`}
    <label class="bt forte">Escolher os ficheiros<input type="file" data-ficheiro="dados" accept=".json,application/json" multiple hidden></label></section>`;
}

function ecraInicio() {
  return `<section class="centro folha"><div class="grande">🔐</div><h1>Pais: criem o PIN</h1>
    <p>São 4 números para abrir o modo pais. Guardem-no num sítio seguro.</p>
    <form data-form="criar-pin"><input class="pin-campo" name="pin" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="off" required aria-label="PIN de 4 números">
    <button class="bt forte">Guardar e começar</button></form></section>`;
}

function ecraPerfis() {
  return `<section class="perfis"><h1>${E.natal ? '🎄 ' : ''}Quem és tu?</h1>
    <div class="escolha">${Object.entries(CRIANCAS).map(([c, p]) => `
      <button class="cartao-perfil ${c}" data-acao="entrar" data-id="${c}">
        <span class="avatar">${boneco(c)}</span><span class="nome">${p.nome}</span>
        <span class="saldo-mini">⭐ ${disponivel(c)}</span></button>`).join('')}</div>
    <div class="rodape">
      <button class="bt claro" data-acao="tema">${E.natal ? '☀️ Tema normal' : '🎄 Tema de Natal'}</button>
      <button class="bt claro" data-acao="som">${E.som ? '🔊 Som ligado' : '🔇 Som desligado'}</button>
      <button class="bt claro" data-acao="ir-pin">🔒 Pais</button></div></section>`;
}

function topo(c, ativo) {
  const p = CRIANCAS[c];
  const aba = (id, icone, texto) => `<button data-acao="aba" data-id="${id}" class="${ativo === id ? 'ativa' : ''}" ${ativo === id ? 'aria-current="page"' : ''}><span>${icone}</span>${texto}</button>`;
  return `<header class="topo"><button class="voltar" data-acao="sair" aria-label="Trocar de pessoa">${boneco(c)}<small>trocar</small></button>
      <h1>${c === 'mateus' ? p.nome : `Olá, ${p.nome}!`}</h1>
      <div class="saldo" aria-label="Saldo: ${plural(disponivel(c))}"><span>⭐</span><b>${disponivel(c)}</b></div></header>
    <nav class="abas seis">${aba('hoje', '🏠', 'Hoje')}${aba('premios', '🎁', 'Prémios')}${aba('tempo', '⏰', 'Tempo')}${aba('jogos', '🎮', 'Jogos')}${aba('boneco', '👕', 'Boneco')}${aba('medalhas', '🏅', 'Medalhas')}</nav>`;
}

// Corrida: cada um avança para o seu próximo prémio, para a idade não decidir quem vai à frente.
function corrida(eu) {
  return `<section class="folha corrida"><h2>${eu === 'mateus' ? '🏁' : 'Corrida para o próximo prémio'}</h2>
    ${Object.entries(CRIANCAS).map(([c, p]) => {
      const alvo = proximoPremio(c); if (!alvo) return '';
      const pct = percentagem(disponivel(c), alvo.custo);
      return `<div class="pista ${c}" role="img" aria-label="${p.nome}: ${pct}% do caminho para ${esc(alvo.nome)}">
        <div class="caminho"><div class="feito" style="width:${pct}%"></div><span class="corredor" style="left:${pct}%">${boneco(c)}</span></div>
        <span class="meta">${esc(alvo.icone)}</span></div>`;
    }).join('')}</section>`;
}

function cartaoPremioProximo(c) {
  const p = proximoPremio(c); if (!p) return '';
  const falta = Math.max(0, p.custo - disponivel(c));
  if (c === 'mateus') return `<button class="folha proximo" data-acao="aba" data-id="premios" aria-label="Faltam ${plural(falta)} para ${esc(p.nome)}">
    <span class="grande">${esc(p.icone)}</span><b>${falta ? `faltam ${falta} ⭐` : 'Já podes! 🎉'}</b></button>`;
  return `<button class="folha proximo" data-acao="aba" data-id="premios"><span class="grande">${esc(p.icone)}</span>
    <span><b>${falta ? `${falta === 1 ? 'Falta' : 'Faltam'} ${plural(falta)}` : 'Já podes resgatar!'}</b><br>${esc(p.nome)}</span></button>`;
}

function ecraHoje() {
  const c = ecra.crianca, pequeno = c === 'mateus', dia = hoje();
  const descanso = aDescansar(c), leu = leituraFeita(c, dia);
  const ordem = t => (descanso[t.id] ? 2 : t.obrigatoria ? 0 : 1);
  const tarefas = tarefasDoDia(c, dia).sort((a, b) => ordem(a) - ordem(b));
  const regs = registosDe(c).filter(r => r.data === dia);
  const certos = soma(regs.filter(r => r.estado === 'aprovado'), 'pontos');
  const espera = soma(regs.filter(r => r.estado === 'pendente'), 'pontos');
  const possivel = Math.max(1, soma(tarefas.filter(t => !descanso[t.id]), 'pontos'), certos + espera);
  const feitas = diferentes(regs.filter(r => r.tipo === 'tarefa')), alvo = E.dias.regras.tarefasParaStreak;
  const cats = categoriasDoDia(c, dia), seq = sequencia(c);

  return `${topo(c, 'hoje')}
  ${cartaoPlano(c, dia, descanso)}
  <div class="painel">
    <section class="folha resumo">
      ${pequeno ? '' : `<p class="data">${esc(dataBonita(dia))}</p>`}
      <div class="barra-hoje"><span>${pequeno ? '☀️' : 'Pontos de hoje'}</span><b>${certos}${espera ? ` <em>+${espera} ⏳</em>` : ''}</b></div>
      <div class="barra"><i style="width:${certos / possivel * 100}%"></i><i class="espera" style="width:${espera / possivel * 100}%"></i></div>
      <div class="selos">
        <div class="selo" title="Dias seguidos"><span>🔥</span><b>${seq}</b>${pequeno ? '' : `<small>${seq === 1 ? 'dia seguido' : 'dias seguidos'}</small>`}
          <span class="pontinhos" aria-label="${Math.min(feitas, alvo)} de ${alvo} tarefas para o dia contar">${Array.from({ length: alvo }, (_, i) => `<i class="${i < feitas ? 'cheio' : ''}"></i>`).join('')}<b class="livro ${leu ? 'feita' : ''}" title="Leitura de hoje">📖</b></span></div>
        <div class="selo" title="Dia completo"><span>🌈</span>${pequeno ? '' : `<small>Dia completo: +${E.dias.regras.bonusDiaCompleto}</small>`}
          <span class="cats"><span class="${leu ? 'feita' : ''}" title="Leitura">📖</span>${cats.map(k => `<span class="${k.feita ? 'feita' : ''}" title="${k.nome}">${CATEGORIAS[k.nome]}</span>`).join('')}</span></div>
      </div>
    </section>
    ${corrida(c)}
  </div>
  ${filtroTipos(c, tarefas)}
  <section class="tarefas">${tarefas.filter(t => (ecra.tipo === 'rotina' ? t.rotina : !t.rotina && (!ecra.tipo || t.categoria === ecra.tipo))).sort((a, b) => ordemRotina(a) - ordemRotina(b)).map(t => cartaoTarefa(c, t, dia, descanso[t.id])).join('') || '<p class="vazio">Hoje não há tarefas. Bom descanso! 😴</p>'}</section>
  <div class="painel">${cartaoPremioProximo(c)}${cartaoDesafio(c)}</div>`;
}

// Com muitas tarefas, escolher um tipo mostra só essas.
function filtroTipos(c, tarefas) {
  const tipos = Object.keys(CATEGORIAS).filter(k => tarefas.some(t => t.categoria === k && !t.rotina));
  if (tipos.length < 2) return '';
  const botao = (id, icone, nome) => `<button data-acao="tipo" data-id="${id}" class="${(ecra.tipo || '') === id ? 'ativa' : ''}" aria-pressed="${(ecra.tipo || '') === id}" aria-label="${nome}"><span>${icone}</span>${c === 'mateus' ? '' : `<small>${nome}</small>`}</button>`;
  return `<nav class="seccoes filtro" aria-label="Tipos de tarefas">${botao('', '📋', 'Todas')}${botao('rotina', '🕐', 'Rotina')}${tipos.map(k => botao(k, CATEGORIAS[k], k)).join('')}</nav>`;
}

function botaoFiz(reg, acao, id) {
  if (!reg) return `<button class="fiz" data-acao="${acao}" data-id="${esc(id)}">Fiz!</button>`;
  if (reg.estado === 'aprovado') return '<div class="estado ok">✅ Boa!</div>';
  return `<div class="estado espera">⏳ À espera<button data-acao="desfazer" data-id="${esc(reg.id)}" aria-label="Desfazer">↩️</button></div>`;
}

function botaoDescanso(c, t, faltam) {
  const texto = `${t.nome} está a descansar. Primeiro faz: ${faltam.map(x => x.nome).join(', ')}.`;
  return `<button class="descanso" data-acao="descanso" data-texto="${esc(texto)}" aria-label="${esc(texto)}">😴 ${c === 'mateus' ? '' : '<small>Primeiro faz</small>'}<span>${faltam.map(x => esc(x.icone)).join(' ')}</span></button>`;
}

// Tarefa que se pode fazer várias vezes no mesmo dia: mostra quantas já fez e deixa carregar outra vez.
function botaoRepetir(c, t, regs) {
  const ultimo = regs.findLast(r => r.estado === 'pendente');
  return `<div class="repetir">${regs.length < t.vezes ? `<button class="fiz" data-acao="fiz" data-id="${esc(t.id)}">${regs.length && c !== 'mateus' ? 'Fiz outra vez!' : 'Fiz!'}</button>` : '<div class="estado ok">🎉 Boa!</div>'}
    <p class="detalhe" aria-label="${regs.length} de ${t.vezes} vezes"><b>🔁 ${regs.length}/${t.vezes}</b> ${regs.map(r => (r.estado === 'aprovado' ? '✅' : '⏳')).join('')}${ultimo ? `<button data-acao="desfazer" data-id="${esc(ultimo.id)}" aria-label="Desfazer a última">↩️</button>` : ''}</p></div>`;
}

function cartaoTarefa(c, t, dia, faltam) {
  const varias = t.vezes > 1, reg = varias ? null : registoDaTarefa(c, t.id, dia);
  const pontos = c === 'mateus' ? (t.pontos <= 5 ? '⭐'.repeat(t.pontos) : `${t.pontos} ⭐`) : `⭐ ${t.pontos}`;
  return `<article class="tarefa ${reg || (varias && !podeRegistar(c, t, dia)) ? 'registada' : ''} ${t.tema || t.obrigatoria ? 'tema-dia' : ''} ${faltam ? 'descansa' : ''}">
    ${t.tema ? '<span class="fita">🎉 Tema fun do dia</span>' : ''}
    ${t.obrigatoria ? `<span class="fita">${c === 'mateus' ? '📖 ❗' : '📖 Todos os dias'}</span>` : ''}
    <button class="icone" data-acao="dizer" data-texto="${esc(t.nome)}" aria-label="Ouvir: ${esc(t.nome)}">${esc(t.icone)}<small>🔈</small></button>
    <h3>${esc(t.nome)}</h3>
    <p class="pontos" aria-label="${plural(t.pontos)}">${pontos}</p>
    <p class="detalhe">${c === 'mateus' ? '' : `${CATEGORIAS[t.categoria]} ${t.categoria}${t.minutos ? ' · ' : ''}`}${t.minutos ? `⏰ ${(reg && minutosDe(reg)) || t.minutos} min` : ''}</p>
    ${faltam ? botaoDescanso(c, t, faltam) : varias ? botaoRepetir(c, t, registosDaTarefa(c, t.id, dia)) : botaoFiz(reg, 'fiz', t.id)}</article>`;
}

function cartaoDesafio(c) {
  const d = desafioAtual(); if (!d) return '';
  return `<section class="folha desafio"><h2>${c === 'mateus' ? '🤝' : '🤝 Desafio da semana'}</h2>
    <button class="icone" data-acao="dizer" data-texto="Desafio da semana: ${esc(d.nome)}" aria-label="Ouvir o desafio">${esc(d.icone)}<small>🔈</small></button>
    <p><b>${esc(d.nome)}</b></p>
    ${c === 'mateus' ? '' : `<p class="detalhe">Se os dois fizerem, cada um ganha +${d.bonus} ⭐</p>`}
    <div class="par">${Object.entries(CRIANCAS).map(([x, p]) => { const r = desafioFeito(x, d.id); return `<span aria-label="${p.nome}: ${r ? 'feito' : 'por fazer'}">${boneco(x)}${r ? (r.estado === 'aprovado' ? '✅' : '⏳') : '⬜'}</span>`; }).join('')}<span>= +${d.bonus} ⭐</span></div>
    ${botaoFiz(desafioFeito(c, d.id), 'fiz-desafio', d.id)}</section>`;
}

function ecraPremios() {
  const c = ecra.crianca, pontos = disponivel(c), proximo = proximoPremio(c);
  return `${topo(c, 'premios')}<section class="premios">${premiosDe(c).map(p => {
    const pedido = resgatesDe(c, 'pendente').find(r => r.premioId === p.id);
    const falta = p.custo - pontos, pct = percentagem(pontos, p.custo);
    return `<article class="premio ${p === proximo ? 'alvo' : ''}">
      <button class="icone" data-acao="dizer" data-texto="${esc(p.nome)}" aria-label="Ouvir: ${esc(p.nome)}">${esc(p.icone)}<small>🔈</small></button>
      <div><h3>${esc(p.nome)}</h3><p class="pontos">⭐ ${p.custo}</p>
        <div class="barra"><i style="width:${pct}%"></i></div>
        ${pedido ? `<div class="estado espera">⏳ À espera dos pais<button data-acao="desfazer-resgate" data-id="${esc(pedido.id)}" aria-label="Desfazer">↩️</button></div>`
          : falta <= 0 ? `<button class="fiz" data-acao="resgatar" data-id="${esc(p.id)}">🎁 Resgatar</button>`
          : `<p class="falta">${falta === 1 ? 'falta' : 'faltam'} <b>${falta}</b> ⭐</p>`}</div></article>`;
  }).join('') || '<p class="vazio">Ainda não há prémios.</p>'}</section>`;
}

function ecraMedalhas() {
  const c = ecra.crianca;
  return `${topo(c, 'medalhas')}<section class="medalhas">${MEDALHAS.map(m => {
    const tem = m.feita(c);
    return `<button class="medalha ${tem ? 'tem' : ''}" data-acao="dizer" data-texto="${esc(m.nome)}" aria-label="${esc(m.nome)}: ${tem ? 'ganha' : 'por ganhar'}"><span>${tem ? m.icone : '🔒'}</span><b>${esc(m.nome)}</b></button>`;
  }).join('')}</section>
  <section class="folha numeros"><p>🔥 Melhor sequência: <b>${melhorSequencia(c)}</b></p><p>⭐ Pontos ganhos até hoje: <b>${pontosGanhos(c)}</b></p><p>✅ Tarefas feitas: <b>${tarefasAprovadas(c).length}</b></p></section>`;
}

// Ao entrar, mostra o que aconteceu desde a última visita.
function novidades(c) {
  const v = E.visto[c], ganhos = pontosGanhos(c);
  const novas = MEDALHAS.filter(m => m.feita(c) && !v.medalhas.includes(m.id));
  const mais = ganhos - v.ganhos, abertas = abertasEntre(v.ganhos, ganhos);
  const oferta = abertas.length ? ` 🔓 ${abertas.length === 1 ? abertas[0].nome : `${abertas.length} coisas novas no Boneco`}!` : '';
  v.medalhas.push(...novas.map(m => m.id)); v.ganhos = ganhos; guardar();
  if (novas.length) { avisar(`${novas.map(m => m.icone).join(' ')} Medalha nova: ${novas.map(m => m.nome).join(', ')}!${oferta}`); tocar(SOM_PREMIO); festa(12); }
  else if (mais > 0) { avisar(`Os pais aprovaram: +${mais} ⭐${oferta}`); tocar(SOM_FEITO); festa(mais); }
}

/* ============ Modo pais ============ */

let pinEscrito = '';
function ecraPin() {
  return `<section class="centro folha pin"><div class="grande">🔒</div><h1>PIN dos pais</h1>
    <div class="bolas" aria-label="${pinEscrito.length} de 4">${[0, 1, 2, 3].map(i => `<i class="${i < pinEscrito.length ? 'cheio' : ''}"></i>`).join('')}</div>
    <div class="teclado">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-acao="tecla" data-id="${n}">${n}</button>`).join('')}
      <button data-acao="perfis" aria-label="Voltar">✖️</button><button data-acao="tecla" data-id="0">0</button><button data-acao="apagar-tecla" aria-label="Apagar">⌫</button></div></section>`;
}
function tecla(n) {
  if (pinEscrito.length >= 4) return;
  pinEscrito += n; mostrar();
  if (pinEscrito.length < 4) return;
  const certo = pinEscrito === E.pin; pinEscrito = '';
  if (certo) ir('pais', { aba: 'aprovar' });
  else { mostrar(); $('.pin').classList.add('errado'); avisar('PIN errado'); }
}

const ABAS_PAIS = { aprovar: '✅ Aprovar', plano: '🗓️ Plano', relatorio: '📊 Relatório', tarefas: '📋 Tarefas', premios: '🎁 Prémios', historico: '🕘 Histórico', copia: '💾 Cópia e PIN' };
const porAprovar = () => E.registos.filter(r => r.estado === 'pendente').length + E.resgates.filter(r => r.estado === 'pendente').length;

function ecraPais() {
  const n = porAprovar();
  const corpo = { aprovar: paisAprovar, plano: paisPlano, relatorio: paisRelatorio, tarefas: paisTarefas, premios: paisPremios, historico: paisHistorico, copia: paisCopia }[ecra.aba]();
  return `<header class="topo"><button class="voltar" data-acao="perfis">🔒<small>sair</small></button><h1>Modo pais</h1></header>
    <nav class="abas">${Object.entries(ABAS_PAIS).map(([id, t]) => `<button data-acao="aba-pais" data-id="${id}" class="${ecra.aba === id ? 'ativa' : ''}">${t}${id === 'aprovar' && n ? ` (${n})` : ''}</button>`).join('')}</nav>
    ${errosFicheiros.length && navigator.onLine ? `<section class="folha alerta"><p>⚠️ Ficheiros com problemas (a app continua com a última versão boa):</p><ul class="erros">${errosFicheiros.map(e => `<li>${esc(e)}</li>`).join('')}</ul></section>` : ''}
    ${corpo}`;
}

const quem = c => `${boneco(c)} ${CRIANCAS[c].nome}`;

function paisAprovar() {
  const regs = E.registos.filter(r => r.estado === 'pendente'), res = E.resgates.filter(r => r.estado === 'pendente');
  if (!regs.length && !res.length) return '<p class="vazio">Nada à espera. 🎉</p>';
  const botoes = (tipo, id) => `<div class="botoes"><button class="bt claro" data-acao="recusar-${tipo}" data-id="${esc(id)}">Recusar</button><button class="bt forte" data-acao="aprovar-${tipo}" data-id="${esc(id)}">Aprovar</button></div>`;
  return `${res.length ? `<section class="folha"><h2>Prémios pedidos</h2>${res.map(r => `<div class="linha"><span class="ic">${esc(r.icone)}</span><div><b>${esc(r.nome)}</b><br><small>${quem(r.crianca)} · custa ${r.custo} · saldo ${saldo(r.crianca)}</small></div>${botoes('resgate', r.id)}</div>`).join('')}</section>` : ''}
    ${regs.length ? `<section class="folha"><h2>Tarefas feitas</h2>${regs.map(r => `<div class="linha"><span class="ic">${esc(r.icone)}</span><div><b>${esc(r.nome)}</b><br><small>${quem(r.crianca)} · ${esc(dataBonita(r.data))} · ${r.tipo === 'desafio' ? 'desafio da semana' : `${plural(r.pontos)} · ⏰ ${minutosDe(r)} min`}</small></div>${botoes('registo', r.id)}</div>`).join('')}
      <button class="bt forte largo" data-acao="aprovar-todas">Aprovar todas as tarefas (${regs.length})</button></section>` : ''}`;
}

function paisTarefas() {
  return `<section class="folha"><button class="bt forte largo" data-acao="editar-tarefa" data-id="">➕ Nova tarefa</button>
    ${E.tarefas.map(t => `<div class="linha"><span class="ic">${esc(t.icone)}</span><div><b>${esc(t.nome)}</b><br><small>${t.para} · ${t.categoria} · ${plural(t.pontos)} · ${t.minutos} min${t.vezes > 1 ? ` · 🔁 até ${t.vezes} vezes por dia` : ''}${t.rotina ? ` · ${ROTINAS[t.rotina][0]} rotina: ${ROTINAS[t.rotina][1]}` : ''}${t.obrigatoria ? ' · 📖 obrigatória' : t.livre ? ' · repete todos os dias' : ''}${t.datas.length ? ` · só em ${t.datas.map(d => d.slice(8) + '/' + d.slice(5, 7)).join(', ')}` : ''}</small></div>
      <div class="botoes"><button class="bt claro" data-acao="editar-tarefa" data-id="${esc(t.id)}">Editar</button><button class="bt claro" data-acao="apagar-tarefa" data-id="${esc(t.id)}" aria-label="Apagar ${esc(t.nome)}">🗑️</button></div></div>`).join('')}</section>`;
}
function paisPremios() {
  return `<section class="folha"><button class="bt forte largo" data-acao="editar-premio" data-id="">➕ Novo prémio</button>
    ${[...E.premios].sort((a, b) => a.custo - b.custo).map(p => `<div class="linha"><span class="ic">${esc(p.icone)}</span><div><b>${esc(p.nome)}</b><br><small>${p.para} · custa ${plural(p.custo)}</small></div>
      <div class="botoes"><button class="bt claro" data-acao="editar-premio" data-id="${esc(p.id)}">Editar</button><button class="bt claro" data-acao="apagar-premio" data-id="${esc(p.id)}" aria-label="Apagar ${esc(p.nome)}">🗑️</button></div></div>`).join('')}</section>`;
}

/* Relatório do dia: uma linha por atividade, as duas crianças lado a lado, por ordem de hora.
   A hora é a do momento em que carregaram em Fiz! (vem no início do id). */
const momento = x => x.inicio || x.em || parseInt(String(x.id).slice(0, -5), 36) || 0;
function horaDe(x) {
  const d = new Date(momento(x));
  return isoLocal(d) === x.data ? d.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' }) : '';
}
function linhasRelatorio(dia) {
  const linhas = new Map();
  const juntar = (chave, c, x, dados) => {
    if (!linhas.has(chave)) linhas.set(chave, { icone: dados.icone, nome: dados.nome, mateus: [], catarina: [] });
    linhas.get(chave)[c].push({ hora: horaDe(x), quando: horaDe(x) ? momento(x) : Infinity, estado: x.estado || 'aprovado', pontos: dados.pontos, minutos: dados.minutos });
  };
  // A leitura da Catarina e a história do Mateus são a mesma atividade: ficam na mesma linha.
  const leitura = r => r.tipo === 'tarefa' && /leitura|historia/.test(semAcentos(r.nome)) && E.tarefas.find(t => t.id === r.refId)?.obrigatoria;
  for (const r of E.registos) if (r.data === dia) juntar(leitura(r) ? 'leitura' : r.tipo === 'ajuste' ? r.id : `${r.tipo}:${r.refId}`, r.crianca, r, { icone: leitura(r) ? '📖' : r.icone, nome: leitura(r) ? 'Leitura do dia' : r.nome, pontos: r.pontos, minutos: minutosDe(r) });
  for (const r of E.resgates) if (r.data === dia) juntar(`premio:${r.premioId}`, r.crianca, r, { icone: r.icone, nome: `Prémio: ${r.nome}`, pontos: -r.custo, minutos: 0 });
  for (const c of Object.keys(CRIANCAS)) for (const g of E.tempo[c].gastos) if (g.data === dia) juntar(`uso:${g.tipo}`, c, g, { icone: USOS[g.tipo].icone, nome: USOS[g.tipo].feito, pontos: 0, minutos: -g.min });
  const primeira = l => Math.min(...[...l.mateus, ...l.catarina].map(x => x.quando));
  return [...linhas.values()].sort((a, b) => { const x = primeira(a), y = primeira(b); return x === y ? 0 : x - y; });
}
/* Gráfico: quantas tarefas de cada tipo (categoria) teve e fez cada criança.
   Cada tarefa conta uma vez por dia, mesmo as que se podem repetir. */
const PERIODOS = { dia: 'Este dia', ate: 'Até hoje', ferias: 'Férias todas' };
function contarTipos(dias) {
  const conta = { atribuidas: {}, feitas: {} }, nomes = {};
  for (const c of Object.keys(CRIANCAS)) {
    const somar = (qual, cat, nome, icone) => {
      if (!CATEGORIAS[cat]) return;
      (conta[qual][c] ||= {})[cat] = (conta[qual][c][cat] || 0) + 1;
      const n = ((nomes[cat] ||= {})[nome] ||= { icone, atribuidas: { mateus: 0, catarina: 0 }, feitas: { mateus: 0, catarina: 0 } });
      n[qual][c]++;
    };
    for (const d of dias) {
      for (const t of tarefasDoDia(c, d)) somar('atribuidas', t.categoria, t.nome, t.icone);
      const vistas = new Set();
      for (const r of registosDe(c)) if (r.tipo === 'tarefa' && r.data === d && !vistas.has(r.refId)) { vistas.add(r.refId); somar('feitas', r.categoria, r.nome, r.icone); }
    }
  }
  return { conta, nomes };
}
function graficoTipos(dia) {
  const periodo = ecra.periodo || 'ferias', ordem = ['catarina', 'mateus'];
  const ferias = E.dias.dias.map(d => d.data).sort();
  const dias = periodo === 'dia' ? [dia] : periodo === 'ate' ? ferias.filter(d => d <= hoje()) : ferias;
  const { conta, nomes } = contarTipos(dias);
  conta.existem = Object.fromEntries(ordem.map(c => [c, {}]));
  for (const c of ordem) for (const t of E.tarefas) if (serve(t, c)) conta.existem[c][t.categoria] = (conta.existem[c][t.categoria] || 0) + 1;
  const grafico = (titulo, qual) => {
    const n = (c, k) => conta[qual][c]?.[k] || 0, total = c => Object.keys(CATEGORIAS).reduce((t, k) => t + n(c, k), 0);
    const maior = Math.max(1, ...ordem.flatMap(c => Object.keys(CATEGORIAS).map(k => n(c, k))));
    const pct = (c, k) => (total(c) ? Math.round(n(c, k) / total(c) * 100) : 0);
    return `<h3>${titulo}</h3>${ordem.some(total) ? `<p class="legenda">${ordem.map(c => `<span><i class="cor-${c}"></i>${CRIANCAS[c].nome}: ${total(c)}</span>`).join('')}</p>
      <div class="tipos">${Object.entries(CATEGORIAS).map(([k, icone]) => `<div class="tipo"><b>${icone} ${k}</b><div class="barras">${ordem.map(c => `<div class="barra-tipo" title="${CRIANCAS[c].nome} · ${k}: ${n(c, k)} de ${total(c)} tarefas (${pct(c, k)}%)">
        <span class="trilho"><i class="cor-${c}" style="width:${n(c, k) / maior * 100}%"></i></span><span class="num">${qual === 'existem' ? `<b>${n(c, k)}</b> <small>${pct(c, k)}%</small>` : `<b>${pct(c, k)}%</b> <small>${n(c, k)}</small>`}</span></div>`).join('')}</div></div>`).join('')}</div>`
      : '<p class="detalhe">Ainda sem tarefas neste período.</p>'}`;
  };
  return `<section class="folha grafico"><h2>Tarefas que existem, por tipo</h2>
    <p class="detalhe">Quantas tarefas diferentes há na lista, feitas ou não. Para equilibrar, junta ou apaga em 📋 Tarefas.</p>
    ${grafico('🗂️ Na lista', 'existem')}</section>
  <section class="folha grafico"><h2>Tipos de tarefas de cada um</h2>
    <div class="botoes periodos">${Object.entries(PERIODOS).map(([id, t]) => `<button class="bt ${periodo === id ? 'forte' : 'claro'}" data-acao="periodo" data-id="${id}" aria-pressed="${periodo === id}">${t}</button>`).join('')}</div>
    ${grafico('📋 Atribuídas', 'atribuidas')}${grafico('✅ Feitas', 'feitas')}
    <p class="detalhe">A percentagem é sobre o total de cada criança; o número pequeno é quantas tarefas. Cada tarefa conta uma vez por dia.</p>
    <details><summary>Ver as tarefas de cada tipo</summary><table><thead><tr><th scope="col">Tarefa</th>${ordem.map(c => `<th scope="col">${CRIANCAS[c].nome}</th>`).join('')}</tr></thead>
      ${Object.entries(CATEGORIAS).filter(([k]) => nomes[k]).map(([k, icone]) => `<tbody><tr class="grupo"><th scope="rowgroup" colspan="3">${icone} ${k}</th></tr>${Object.entries(nomes[k]).sort((a, b) => a[0].localeCompare(b[0], 'pt')).map(([nome, x]) => `<tr><th scope="row">${esc(x.icone)} ${esc(nome)}</th>${ordem.map(c => `<td>${x.feitas[c]} de ${x.atribuidas[c]}</td>`).join('')}</tr>`).join('')}</tbody>`).join('')}</table><p class="detalhe">Feitas de atribuídas, no período escolhido.</p></details></section>`;
}

function paisRelatorio() {
  const dia = ecra.dia || hoje(), linhas = linhasRelatorio(dia), ordem = ['catarina', 'mateus'];
  const sinal = n => `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n)}`;
  const celula = l => l.sort((a, b) => a.quando - b.quando).map(x => `<div>${x.estado === 'pendente' ? '⏳' : '✅'} ${x.pontos ? `<b>${sinal(x.pontos)} ⭐</b>` : ''} ${x.minutos ? `<span>${sinal(x.minutos)} min</span>` : ''}${x.hora ? ` <small>${x.hora}</small>` : ''}</div>`).join('') || '<span class="nada">—</span>';
  const total = (c, campo, serve) => linhas.flatMap(l => l[c]).filter(serve).reduce((t, x) => t + x[campo], 0);
  const resumo = (titulo, f) => `<tr><th scope="row">${titulo}</th>${ordem.map(c => `<td>${f(c)}</td>`).join('')}</tr>`;
  const feitas = c => E.registos.filter(r => r.crianca === c && r.data === dia && r.tipo === 'tarefa').length;
  const certo = x => x.estado === 'aprovado';
  return `<section class="folha relatorio"><div class="dia-relatorio"><button class="bt claro" data-acao="dia-relatorio" data-id="${somaDias(dia, -1)}" aria-label="Dia anterior">◀</button>
      <h2>${esc(dataBonita(dia))}</h2><button class="bt claro" data-acao="dia-relatorio" data-id="${somaDias(dia, 1)}" aria-label="Dia seguinte" ${dia >= hoje() ? 'disabled' : ''}>▶</button></div>
    ${dia === hoje() ? `<p class="detalhe">Atualizado às ${new Date().toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })} <button class="bt claro" data-acao="dia-relatorio" data-id="${dia}">🔄 Atualizar</button></p>` : ''}
    ${linhas.length ? `<table><thead><tr><th scope="col">Atividade</th>${ordem.map(c => `<th scope="col">${quem(c)}</th>`).join('')}</tr></thead>
      <tbody>${linhas.map(l => `<tr><th scope="row">${esc(l.icone)} ${esc(l.nome)}</th>${ordem.map(c => `<td>${celula(l[c])}</td>`).join('')}</tr>`).join('')}</tbody>
      <tfoot>${resumo('Tarefas feitas', feitas)}
        ${resumo('Pontos ganhos', c => `<b>${total(c, 'pontos', x => certo(x) && x.pontos > 0)} ⭐</b>`)}
        ${resumo('Pontos à espera ⏳', c => total(c, 'pontos', x => !certo(x) && x.pontos > 0))}
        ${resumo('Minutos ganhos', c => `${total(c, 'minutos', x => certo(x) && x.minutos > 0)} min`)}
        ${resumo('Minutos usados', c => `${-total(c, 'minutos', x => x.minutos < 0)} min`)}
        ${dia === hoje() ? resumo('Saldo agora', c => `<b>${saldo(c)} ⭐</b><br>${banco(c)} min`) : ''}</tfoot></table>
      <p class="detalhe">✅ aprovado · ⏳ à espera da tua aprovação</p>` : '<p class="sem-nada">Neste dia ainda não há nada registado.</p>'}</section>${graficoTipos(dia)}`;
}

function paisHistorico() {
  const itens = [
    ...E.registos.map(r => ({ ...r, valor: r.pontos, lista: 'registo' })),
    ...E.resgates.map(r => ({ ...r, valor: -r.custo, lista: 'resgate' })),
  ].sort((a, b) => b.data.localeCompare(a.data));
  const dias = [...new Set(itens.map(i => i.data))];
  return `<section class="folha"><div class="totais">${Object.keys(CRIANCAS).map(c => `<p>${quem(c)}: <b>${plural(saldo(c))}</b> · ⏰ <b>${banco(c)} min</b> <small>(hoje usou ${usadosHoje(c)})</small></p>`).join('')}</div>
    <div class="botoes"><button class="bt claro" data-acao="tarefa-esquecida">➕ Tarefa esquecida</button><button class="bt claro" data-acao="ajuste">± Acertar pontos ou minutos</button></div></section>
    ${dias.map(d => `<section class="folha"><h2>${esc(dataBonita(d))}</h2>${itens.filter(i => i.data === d).map(i => `<div class="linha"><span class="ic">${esc(i.icone)}</span>
      <div><b>${esc(i.nome)}</b><br><small>${quem(i.crianca)}${i.estado === 'pendente' ? ' · ⏳ à espera' : ''}${i.lista === 'resgate' ? ' · prémio' : ''}${i.lista === 'registo' && minutosDe(i) ? ` · ⏰ ${minutosDe(i)} min` : ''}</small></div>
      <b class="valor ${i.valor < 0 ? 'menos' : ''}">${i.valor > 0 ? '+' : ''}${i.valor}</b>
      ${i.tipo === 'bonus' ? '<small class="auto">automático</small>' : `<div class="botoes">${i.lista === 'registo' && i.tipo !== 'desafio' ? `<button class="bt claro" data-acao="corrigir" data-id="${esc(i.id)}">Corrigir</button>` : ''}<button class="bt claro" data-acao="apagar-${i.lista}" data-id="${esc(i.id)}" aria-label="Apagar ${esc(i.nome)}">🗑️</button></div>`}</div>`).join('')}</section>`).join('') || '<p class="vazio">Ainda não há nada no histórico.</p>'}`;
}

function paisCopia() {
  return `${paisLigacao()}<section class="folha"><h2>Cópia de segurança</h2><p>Exporta uma cópia de vez em quando, para não perderes os pontos.</p>
      <div class="botoes"><button class="bt forte" data-acao="exportar">⬇️ Exportar</button><label class="bt claro">⬆️ Importar<input type="file" data-ficheiro="copia" accept=".json,application/json" hidden></label></div></section>
    <section class="folha"><h2>Jogos</h2><label>Jogadas por dia, no máximo (cada ${TAREFAS_POR_JOGADA} tarefas feitas dão 1)<select data-opcao="max-jogadas">${opcoes([0, 1, 2, 3, 4, 5, 6].map(n => [n, n ? String(n) : 'Sem jogos']), E.maxJogadas)}</select></label></section>
    <section class="folha"><h2>Minutos de TV e de jogo com o boneco</h2><label>Máximo por dia, para cada um<select data-opcao="max-ecra">${opcoes([0, 15, 30, 45, 60, 90, 120].map(n => [n, n ? `${n} minutos` : 'Desligado']), E.maxEcra)}</select></label></section>
    <section class="folha"><h2>PIN</h2><button class="bt claro" data-acao="mudar-pin">Mudar o PIN</button></section>
    <section class="folha"><h2>Recomeçar</h2><p>Apaga pontos, minutos, resgates, medalhas e bonecos. As tarefas e os prémios ficam.</p><button class="bt perigo" data-acao="recomecar">Apagar os pontos</button></section>`;
}

async function editarTarefa(id) {
  const t = E.tarefas.find(x => x.id === id) || { nome: '', categoria: 'Ajudar', pontos: 2, minutos: 15, para: 'Os dois', icone: '⭐', datas: [] };
  const v = await abrirJanela(`<h2>${id ? 'Editar' : 'Nova'} tarefa</h2>
    <label>Nome<input name="nome" value="${esc(t.nome)}" required maxlength="80"></label>
    <div class="duas"><label>Ícone (emoji)<input name="icone" value="${esc(t.icone)}" required maxlength="12"></label>
    <label>Categoria<select name="categoria">${opcoes(Object.keys(CATEGORIAS).map(c => [c, c]), t.categoria)}</select></label>
    <label>Pontos<input name="pontos" type="number" min="0" max="100" value="${t.pontos}" required></label>
    <label>Minutos<input name="minutos" type="number" min="0" max="600" value="${t.minutos}" required></label></div>
    <div class="duas"><label>Para<select name="para">${opcoes(PARA.map(p => [p, p]), t.para)}</select></label>
    <label>🔁 Vezes por dia (máximo)<input name="vezes" type="number" min="1" max="20" value="${t.vezes || 1}" required></label></div>
    <label>Só nestas datas (vazio = todos os dias)<input name="datas" value="${t.datas.join(', ')}" placeholder="2026-12-23, 2026-12-24" pattern="\\s*(\\d{4}-\\d{2}-\\d{2}\\s*(,\\s*\\d{4}-\\d{2}-\\d{2}\\s*)*)?"></label>
    <label class="visto"><input type="checkbox" name="livre" ${t.livre ? 'checked' : ''}> Pode repetir todos os dias (fica fora da rotação)</label>
    <label class="visto"><input type="checkbox" name="obrigatoria" ${t.obrigatoria ? 'checked' : ''}> Obrigatória todos os dias, como a leitura</label>
    <label class="visto"><input type="checkbox" name="adulto" ${t.adulto ? 'checked' : ''}> Precisa de um adulto a participar</label>
    <label>Rotina (aparece na agenda a essa hora)<select name="rotina">${opcoes([['', 'Não é rotina'], ...Object.entries(ROTINAS).filter(([k]) => k !== 'familia').map(([k, [i, n]]) => [k, `${i} ${n}`])], t.rotina || '')}</select></label>`);
  if (!v) return;
  const nova = { nome: v.nome.trim(), icone: v.icone.trim() || '⭐', categoria: v.categoria, pontos: inteiro(v.pontos), minutos: inteiro(v.minutos), para: v.para, datas: v.datas.split(',').map(s => s.trim()).filter(eData), livre: !!v.livre, obrigatoria: !!v.obrigatoria, adulto: !!v.adulto, rotina: Object.hasOwn(ROTINAS, v.rotina) ? v.rotina : '', vezes: Math.min(20, Math.max(1, inteiro(v.vezes, 1))) };
  if (id) Object.assign(t, nova); else E.tarefas.push({ id: novoId(), tpc: false, ...nova });
  E.editado.tarefas = true; guardar(); mostrar();
}
async function editarPremio(id) {
  const p = E.premios.find(x => x.id === id) || { nome: '', custo: 20, para: 'Os dois', icone: '🎁' };
  const v = await abrirJanela(`<h2>${id ? 'Editar' : 'Novo'} prémio</h2>
    <label>Nome<input name="nome" value="${esc(p.nome)}" required maxlength="80"></label>
    <div class="duas"><label>Ícone (emoji)<input name="icone" value="${esc(p.icone)}" required maxlength="12"></label>
    <label>Custo em pontos<input name="custo" type="number" min="1" max="9999" value="${p.custo}" required></label></div>
    <label>Para<select name="para">${opcoes(PARA.map(x => [x, x]), p.para)}</select></label>`);
  if (!v) return;
  const novo = { nome: v.nome.trim(), icone: v.icone.trim() || '🎁', custo: Math.max(1, inteiro(v.custo, 1)), para: v.para };
  if (id) Object.assign(p, novo); else E.premios.push({ id: novoId(), ...novo });
  E.editado.premios = true; guardar(); mostrar();
}

async function tarefaEsquecida() {
  const lista = Object.entries(CRIANCAS).map(([c, p]) => [c, p.nome]);
  const a = await abrirJanela(`<h2>Tarefa esquecida</h2><label>Quem<select name="crianca">${opcoes(lista)}</select></label>
    <label>Dia<input name="data" type="date" value="${hoje()}" max="${hoje()}" required></label>`, 'Continuar');
  if (!a || !eData(a.data)) return;
  const livres = tarefasDoDia(a.crianca, a.data).filter(t => podeRegistar(a.crianca, t, a.data));
  if (!livres.length) return avisar('Nesse dia já não há tarefas por registar.');
  const b = await abrirJanela(`<h2>Que tarefa?</h2><label>Tarefa<select name="id">${opcoes(livres.map(t => [t.id, `${t.icone} ${t.nome} (${t.pontos})`]))}</select></label>`, 'Registar');
  if (!b) return;
  registar(a.crianca, livres.find(t => t.id === b.id), a.data, 'aprovado');
  guardar(); mostrar();
}
async function ajuste() {
  const v = await abrirJanela(`<h2>Acertar pontos ou minutos</h2><label>Quem<select name="crianca">${opcoes(Object.entries(CRIANCAS).map(([c, p]) => [c, p.nome]))}</select></label>
    <div class="duas"><label>Pontos (− para tirar)<input name="pontos" type="number" min="-999" max="999" value="0" required></label>
    <label>Minutos (− para tirar)<input name="minutos" type="number" min="-999" max="999" value="0" required></label></div>
    <label>Motivo<input name="nome" required maxlength="80"></label>`);
  if (!v || (!inteiro(v.pontos) && !inteiro(v.minutos))) return;
  E.registos.push({ id: novoId(), tipo: 'ajuste', crianca: v.crianca, data: hoje(), refId: '', nome: v.nome.trim(), icone: '✏️', categoria: '', pontos: inteiro(v.pontos), minutos: inteiro(v.minutos), estado: 'aprovado' });
  guardar(); mostrar();
}
async function corrigir(id) {
  const r = E.registos.find(x => x.id === id); if (!r) return;
  const v = await abrirJanela(`<h2>Corrigir</h2><p>${esc(r.icone)} ${esc(r.nome)} · ${CRIANCAS[r.crianca].nome}</p>
    <div class="duas"><label>Pontos<input name="pontos" type="number" min="-999" max="999" value="${r.pontos}" required></label>
    <label>Minutos<input name="minutos" type="number" min="-999" max="999" value="${minutosDe(r)}" required></label></div>`);
  if (!v) return;
  r.pontos = inteiro(v.pontos); r.minutos = inteiro(v.minutos); guardar(); mostrar();
}

/* ============ Cópia de segurança ============ */

async function exportar() {
  const { pin, ...copia } = E;   // o PIN não vai no ficheiro
  const texto = JSON.stringify({ app: 'pontos-ferias', exportado: new Date().toISOString(), ...copia }, null, 2);
  const nome = `pontos-ferias-${hoje()}.json`;
  const ficheiro = new File([texto], nome, { type: 'application/json' });
  const ios = /iPad|iPhone/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (ios && navigator.canShare?.({ files: [ficheiro] })) {
    try { await navigator.share({ files: [ficheiro] }); return; }
    catch (erro) { if (erro.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(ficheiro); a.download = nome; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  avisar('💾 Cópia exportada');
}

function lerCopia(texto) {
  const d = JSON.parse(texto);
  if (d?.app !== 'pontos-ferias' || d.v !== 1) throw new Error('não é uma cópia desta app');
  const base = estadoVazio();
  const bom = r => r && CRIANCAS[r.crianca] && eData(r.data) && ['pendente', 'aprovado'].includes(r.estado);
  const texto2 = v => String(v ?? '');
  return {
    ...base, pin: E.pin, natal: d.natal !== false, som: d.som !== false,
    tarefas: lerTarefas(d.tarefas), premios: lerPremios(d.premios), dias: lerDias(d.dias),
    assinaturas: d.assinaturas || {}, editado: { tarefas: !!d.editado?.tarefas, premios: !!d.editado?.premios },
    registos: exigirLista(d.registos, 'registos').filter(bom).filter(r => ['tarefa', 'bonus', 'desafio', 'ajuste'].includes(r.tipo))
      .map(r => ({ id: texto2(r.id) || novoId(), tipo: r.tipo, crianca: r.crianca, data: r.data, refId: texto2(r.refId), nome: texto2(r.nome), icone: texto2(r.icone), categoria: texto2(r.categoria), pontos: inteiro(r.pontos), ...(r.em ? { em: inteiro(r.em) } : {}), ...(r.minutos == null ? {} : { minutos: inteiro(r.minutos) }), estado: r.estado })),
    resgates: exigirLista(d.resgates, 'resgates').filter(bom)
      .map(r => ({ id: texto2(r.id) || novoId(), crianca: r.crianca, premioId: texto2(r.premioId), nome: texto2(r.nome), icone: texto2(r.icone), custo: inteiro(r.custo), data: r.data, estado: r.estado })),
    visto: Object.fromEntries(Object.keys(CRIANCAS).map(c => [c, { medalhas: Array.isArray(d.visto?.[c]?.medalhas) ? d.visto[c].medalhas.map(String) : [], ganhos: inteiro(d.visto?.[c]?.ganhos) }])),
    criados: lerCriados(d.criados), visual: lerVisual(d.visual, lerCriados(d.criados)), jogos: lerJogos(d.jogos), maxJogadas: Math.min(6, Math.max(0, inteiro(d.maxJogadas ?? 3, 3))),
    plano: lerPlano(d.plano), animais: lerAnimais(d.animais), tempo: lerTempo(d.tempo), maxEcra: Math.min(240, Math.max(0, inteiro(d.maxEcra ?? 60, 60))),
  };
}

async function importar(ficheiro) {
  let novo;
  try { novo = lerCopia(await ficheiro.text()); }
  catch (erro) { return avisar(`⚠️ Não consegui importar: ${erro.message}`); }
  if (!await confirmar('Importar esta cópia?', `Substitui tudo o que está neste dispositivo por ${novo.registos.length} registos e ${novo.resgates.length} resgates.`, 'Importar', true)) return;
  E = novo; guardar(); await carregarFicheiros(); mostrar(); avisar('✅ Cópia importada');
}

/* ============ Ações ============ */

function registar(c, t, data, estado, minutos = t?.minutos) {
  if (!t || !podeRegistar(c, t, data)) return false;   // uma vez por dia por criança, ou até ao máximo da tarefa
  const r = { id: novoId(), tipo: 'tarefa', crianca: c, data, refId: t.id, nome: t.nome, icone: t.icone, categoria: t.categoria, pontos: t.pontos, minutos: inteiro(minutos), estado };
  E.registos.push(r); depoisDeMudar(r);
  return true;
}
function apagarRegisto(id) {
  const i = E.registos.findIndex(r => r.id === id); if (i < 0) return;
  const [r] = E.registos.splice(i, 1); depoisDeMudar(r);
}
function aprovarRegisto(id) {
  const r = E.registos.find(x => x.id === id); if (!r) return;
  r.estado = 'aprovado'; depoisDeMudar(r);
}

let ultimoFiz = { id: '', quando: 0 };
function cedo(c) {
  const texto = `As tarefas começam às ${HORA_INICIO}h. Agora é para brincar!`;
  avisar(`🌞 ${texto}`); if (c === 'mateus') dizer(texto);
}
const ACOES = {
  entrar(id) { ir('hoje', { crianca: id }); novidades(id); },
  ...ACOES_ARMARIO, ...ACOES_JOGOS, ...ACOES_TEMPO, ...ACOES_CENA, ...ACOES_ANIMAL,
  sair() { ir('perfis'); },
  perfis() { pinEscrito = ''; ir('perfis'); },
  aba(id) { ir(id, { crianca: ecra.crianca }); },
  tema() { E.natal = !E.natal; guardar(); mostrar(); },
  som() { E.som = !E.som; guardar(); mostrar(); tocar(SOM_FEITO); },
  dizer(_, el) { dizer(el.dataset.texto); },

  tipo(id) { ecra.tipo = Object.hasOwn(CATEGORIAS, id) || id === 'rotina' ? id : ''; mostrar(); if (ecra.crianca === 'mateus') dizer(id || 'Todas'); },
  cronometro(id) { cronometro(Number(id) || 2); },
  agenda() { ecra.agendaAberta = ecra.agendaAberta === false; },
  'hora-plano'(_, el) { avisar(`🗓️ ${el.dataset.texto}`); if (ecra.crianca === 'mateus') dizer(el.dataset.texto); },
  descanso(_, el) { avisar(`😴 ${el.dataset.texto}`); if (ecra.crianca === 'mateus') dizer(el.dataset.texto); },
  async fiz(id) {
    const c = ecra.crianca, t = tarefasDoDia(c, hoje()).find(x => x.id === id);
    if (!t || aDescansar(c)[id]) return mostrar();
    if (aindaCedo() && !t.rotina) return cedo(c);
    const antes = blocosFeitos(c, hoje());
    // Nas tarefas repetidas, toques seguidos sem querer contam só uma vez.
    if (t.vezes > 1 && ultimoFiz.id === c + id && Date.now() - ultimoFiz.quando < 4000) return avisar('⏳ Já contei! Espera um bocadinho.');
    const minutos = t.obrigatoria ? await perguntarMinutos(c, t) : t.minutos;
    if (minutos === null) return;
    if (!registar(c, t, hoje(), 'pendente', minutos)) return mostrar();
    ultimoFiz = { id: c + id, quando: Date.now() };
    guardar(); mostrar(); tocar(SOM_FEITO); festa(t.pontos * 2);
    const novo = blocosFeitos(c, hoje()).find(b => !antes.includes(b));
    if (novo) surpresa(c, novo);
  },
  'fiz-desafio'(id) {
    const d = desafioAtual(), c = ecra.crianca;
    if (!d || d.id !== id || desafioFeito(c, id)) return mostrar();
    if (aindaCedo()) return cedo(c);
    E.registos.push({ id: novoId(), tipo: 'desafio', crianca: c, data: hoje(), refId: id, nome: d.nome, icone: d.icone, categoria: '', pontos: 0, estado: 'pendente' });
    guardar(); mostrar(); tocar(SOM_FEITO); festa(8);
  },
  desfazer(id) {
    if (E.registos.find(r => r.id === id)?.estado !== 'pendente') return mostrar();
    apagarRegisto(id); guardar(); mostrar();
  },
  async resgatar(id) {
    const c = ecra.crianca, p = premiosDe(c).find(x => x.id === id);
    if (!p || p.custo > disponivel(c)) return mostrar();
    if (c === 'mateus') dizer(`Queres ${p.nome}?`);
    if (!await confirmar(`${p.icone} ${p.nome}`, `Trocar ${plural(p.custo)} por este prémio?`, '🎁 Sim!')) return;
    if (p.custo > disponivel(c)) return mostrar();
    E.resgates.push({ id: novoId(), crianca: c, premioId: p.id, nome: p.nome, icone: p.icone, custo: p.custo, data: hoje(), estado: 'pendente' });
    guardar(); mostrar(); tocar(SOM_PREMIO); festa(10);
  },
  'desfazer-resgate'(id) { E.resgates = E.resgates.filter(r => r.id !== id || r.estado !== 'pendente'); guardar(); mostrar(); },

  'ir-pin'() { pinEscrito = ''; ir('pin'); },
  tecla,
  'apagar-tecla'() { pinEscrito = pinEscrito.slice(0, -1); mostrar(); },
};

// Só funcionam com o modo pais aberto.
const ACOES_PAIS = {
  ...ACOES_SINC, ...ACOES_PLANO,
  'aba-pais'(id) { ir('pais', { aba: id }); },
  periodo(id) { if (Object.hasOwn(PERIODOS, id)) { ecra.periodo = id; mostrar(); } },
  'dia-relatorio'(id) { if (eData(id) && id <= hoje()) { ecra.dia = id; mostrar(); } },
  'aprovar-registo'(id) { aprovarRegisto(id); guardar(); mostrar(); },
  'aprovar-todas'() { E.registos.filter(r => r.estado === 'pendente').forEach(r => aprovarRegisto(r.id)); guardar(); mostrar(); },
  'recusar-registo'(id) { apagarRegisto(id); guardar(); mostrar(); },
  'aprovar-resgate'(id) {
    const r = E.resgates.find(x => x.id === id); if (!r) return;
    if (r.custo > saldo(r.crianca)) return avisar('⚠️ O saldo já não chega para este prémio.');
    r.estado = 'aprovado'; guardar(); mostrar();
  },
  'recusar-resgate'(id) { E.resgates = E.resgates.filter(r => r.id !== id); guardar(); mostrar(); },
  async 'apagar-registo'(id) { if (await confirmar('Apagar este registo?', 'Os pontos são retirados do saldo.', 'Apagar', true)) { apagarRegisto(id); guardar(); mostrar(); } },
  async 'apagar-resgate'(id) { if (await confirmar('Apagar este resgate?', 'Os pontos voltam para o saldo.', 'Apagar', true)) { E.resgates = E.resgates.filter(r => r.id !== id); guardar(); mostrar(); } },
  corrigir, ajuste, 'tarefa-esquecida': tarefaEsquecida, 'editar-tarefa': editarTarefa, 'editar-premio': editarPremio,
  async 'apagar-tarefa'(id) { if (await confirmar('Apagar a tarefa?', 'Os pontos já ganhos mantêm-se.', 'Apagar', true)) { E.tarefas = E.tarefas.filter(t => t.id !== id); E.editado.tarefas = true; guardar(); mostrar(); } },
  async 'apagar-premio'(id) { if (await confirmar('Apagar o prémio?', 'Os resgates já feitos mantêm-se.', 'Apagar', true)) { E.premios = E.premios.filter(p => p.id !== id); E.editado.premios = true; guardar(); mostrar(); } },
  exportar,
  async 'mudar-pin'() {
    const v = await abrirJanela('<h2>Novo PIN</h2><label>4 números<input name="pin" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="off" required></label>');
    if (v) { E.pin = v.pin; guardar(); avisar('🔐 PIN mudado'); }
  },
  async recomecar() {
    if (!await confirmar('Apagar todos os pontos?', S.codigo ? 'Apaga em todos os aparelhos ligados. Não dá para voltar atrás, a não ser com uma cópia exportada.' : 'Não dá para voltar atrás, a não ser com uma cópia exportada.', 'Apagar tudo', true)) return;
    const limpo = estadoVazio();
    E.registos = []; E.resgates = []; E.visto = limpo.visto; E.visual = limpo.visual; E.criados = limpo.criados; E.jogos = limpo.jogos; E.tempo = limpo.tempo; E.animais = limpo.animais; guardar(); mostrar();
  },
};

$('#app').addEventListener('click', ev => {
  const el = ev.target.closest('[data-acao]'); if (!el) return;
  const { acao, id } = el.dataset;
  if (ACOES[acao]) ACOES[acao](id, el);
  else if (ecra.nome === 'pais' && ACOES_PAIS[acao]) ACOES_PAIS[acao](id, el);
});
$('#app').addEventListener('submit', ev => {
  ev.preventDefault();
  if (ev.target.dataset.form === 'criar-pin') { E.pin = new FormData(ev.target).get('pin'); guardar(); ir('perfis'); }
});
$('#app').addEventListener('change', async ev => {
  if (ev.target.dataset.opcao === 'max-jogadas') { E.maxJogadas = inteiro(ev.target.value, 3); guardar(); avisar('🎮 Guardado'); return; }
  if (ev.target.dataset.opcao === 'max-ecra') { E.maxEcra = inteiro(ev.target.value, 60); guardar(); avisar('⏰ Guardado'); return; }
  const tipo = ev.target.dataset.ficheiro, escolhidos = [...(ev.target.files || [])];
  if (!tipo || !escolhidos.length) return;
  ev.target.value = '';
  if (tipo === 'copia') return importar(escolhidos[0]);
  for (const f of escolhidos) {
    const nome = f.name.replace(/\.json$/i, '');
    try { if (LEITORES[nome]) receberFicheiro(nome, await f.text()); }
    catch (erro) { avisar(`⚠️ ${f.name}: ${erro.message}`); }
  }
  guardar(); comecar();
});

/* ============ Arranque ============ */

function comecar() {
  const faltam = Object.keys(LEITORES).some(n => !E.assinaturas[n]);
  ir(faltam ? 'ficheiros' : E.pin ? 'perfis' : 'inicio');
}

// Ao sair da app, fecha o modo pais. Ao voltar noutro dia, atualiza a lista.
document.addEventListener('visibilitychange', () => {
  if (document.hidden && ['arcade', 'animal'].includes(ecra.nome)) { guardarRecorde(); pararTempo(ecra.crianca); ir('tempo', { crianca: ecra.crianca }); return; }
  if (document.hidden) { if (ecra.nome === 'pais' && !janela.open) ecra.saiu = Date.now(); return; }
  if (ecra.nome === 'pais' && ecra.saiu && Date.now() - ecra.saiu > 60000) ir('perfis');
  else if ((diaMostrado !== hoje() || (ecra.nome === 'hoje' && horaMostrada !== horaAgora())) && !janela.open) mostrar();
});
setInterval(() => { if ((diaMostrado !== hoje() || (ecra.nome === 'hoje' && horaMostrada !== horaAgora())) && !janela.open && ecra.crianca) mostrar(); }, 30000);

setInterval(verTempo, 1000);

carregarFicheiros().then(() => { comecar(); ligarSinc(); });
navigator.storage?.persist?.();
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(erro => console.warn('Sem modo offline', erro));
}
