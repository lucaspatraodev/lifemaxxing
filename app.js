/* =========================================================
   Lifemaxxing — protótipo
   HTML, CSS e JS puro. Tudo salvo no localStorage.
   O app inteiro usa a DATA SIMULADA (S.sim.data), nunca a data real.
   ========================================================= */
'use strict';

/* ---------------------------------------------------------
   1. Utilitários
   --------------------------------------------------------- */
const $ = (s, r = document) => r.querySelector(s);
const CHAVE = 'lifemaxxing_v1';
const clone = (o) => JSON.parse(JSON.stringify(o));
const uid = () => Math.random().toString(36).slice(2, 10);
const soma = (arr) => arr.reduce((a, b) => a + (Number(b) || 0), 0);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rand = (n) => Math.floor(Math.random() * n);

// Dinheiro: "R$13" ou "R$43,75"
function brl(v) {
  const c = Math.round((Number(v) || 0) * 100) / 100;
  const neg = c < 0;
  const a = Math.abs(c);
  const txt = a.toLocaleString('pt-BR', { minimumFractionDigits: Number.isInteger(a) ? 0 : 2, maximumFractionDigits: 2 });
  return (neg ? '−R$' : 'R$') + txt;
}
const num = (v) => Math.round(v).toLocaleString('pt-BR');

// Datas sempre como texto 'AAAA-MM-DD' (meio-dia local, sem problema de fuso)
const isoDe = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
function paraData(iso) { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d, 12); }
function paraIso(dt) { return isoDe(dt.getFullYear(), dt.getMonth() + 1, dt.getDate()); }
function somaDias(iso, n) { const d = paraData(iso); d.setDate(d.getDate() + n); return paraIso(d); }
const diaSemana = (iso) => paraData(iso).getDay(); // 0 dom ... 6 sáb
const diasNoMes = (y, m) => new Date(y, m, 0).getDate(); // m de 1 a 12
const entre = (iso, a, b) => iso >= a && iso <= b;
function intervalo(a, b) { const r = []; for (let d = a; d <= b; d = somaDias(d, 1)) r.push(d); return r; }
const maxIso = (x, y) => (x > y ? x : y);
const minIso = (a, b) => (a < b ? a : b);

const SEMANA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const SEMANA_CURTA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const SEMANA_LETRA = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const PERIODOS = { manha: 'Manhã', tarde: 'Tarde', noite: 'Noite' };

function dataLonga(iso) { const d = paraData(iso); return `${SEMANA[d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()]}`; }
function dataCurta(iso) { const d = paraData(iso); return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`; }

/* ---------------------------------------------------------
   2. Ícones SVG de traço
   --------------------------------------------------------- */
const IC = {
  tooth: '<path d="M7.5 3.5c-2.3 0-4 1.7-4 4.2 0 2 .9 3.5 1.4 5.4.6 2.5.9 7.4 2.8 7.4 1.6 0 1.7-4.6 2.6-6 .6-.9 2.8-.9 3.4 0 .9 1.4 1 6 2.6 6 1.9 0 2.2-4.9 2.8-7.4.5-1.9 1.4-3.4 1.4-5.4 0-2.5-1.7-4.2-4-4.2-1.8 0-2.6 1-4.5 1s-2.7-1-4.5-1z"/>',
  drop: '<path d="M12 3.5s6 6.3 6 10.8a6 6 0 0 1-12 0C6 9.8 12 3.5 12 3.5z"/>',
  sparkle: '<path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9z"/><path d="M18.5 16.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>',
  apple: '<path d="M12 7.5c-2.6-1.6-7-1-7 4.3 0 4.2 2.8 8.7 5 8.7 1 0 1.3-.5 2-.5s1 .5 2 .5c2.2 0 5-4.5 5-8.7 0-5.3-4.4-5.9-7-4.3z"/><path d="M12 7.5c0-2.3 1-3.8 3-4.5"/>',
  moon: '<path d="M19.5 14.8A8 8 0 1 1 9.2 4.5a6.4 6.4 0 0 0 10.3 10.3z"/>',
  door: '<path d="M6 21V4.5a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1V21"/><path d="M3.5 21h17"/><path d="M14.5 12.5h.01"/>',
  dumbbell: '<path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
  phoneoff: '<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M3.5 3.5l17 17"/>',
  tree: '<path d="M12 21v-4.5"/><path d="M12 3l-6 8h3.2L6 16.5h12L14.8 11H18z"/>',
  wave: '<path d="M2.5 15c2.4-3 4.4-3 6.4 0s4 3 6.2 0 4.2-3 6.4 0"/><path d="M5 10.5C6.5 6.3 9.6 4.5 13 5.2c-2.3 1.2-3 3.2-2 5.3"/>',
  flame: '<path d="M12 3c.8 3.2 5.5 5.2 5.5 10.2a5.5 5.5 0 0 1-11 0c0-2.4 1.2-4 2.3-5 0 2 1 3.2 2.2 3.2 0-3.2-1-5.4 1-8.4z"/>',
  sliders: '<path d="M4 6.5h9M17 6.5h3M4 12h3M11 12h9M4 17.5h11M19 17.5h1"/><circle cx="15" cy="6.5" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="17.5" r="2"/>',
  home: '<path d="M3.5 10.5 12 4l8.5 6.5V20a1 1 0 0 1-1 1H15v-6H9v6H4.5a1 1 0 0 1-1-1z"/>',
  wallet: '<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M3 10.5h18M16 15h1.5"/><path d="M6 6l9-2.5 1.5 2.5"/>',
  chart: '<path d="M4 20V11M10 20V5M16 20v-6M21.5 20h-19"/>',
  minus: '<path d="M5 12h14"/>',
  up: '<path d="M6 15l6-6 6 6"/>',
  down: '<path d="M6 9l6 6 6-6"/>',
  pill: '<path d="M10.5 4.5a4.95 4.95 0 0 1 7 7l-7 7a4.95 4.95 0 0 1-7-7z"/><path d="M7 8l9 9" transform="translate(-0.5 -0.5)"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  next: '<path d="M9 5l7 7-7 7"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  timer: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 2M9.5 2.5h5"/>',
  trophy: '<path d="M8 4.5h8v5a4 4 0 0 1-8 0z"/><path d="M8 6.5H5a3 3 0 0 0 3 3.5M16 6.5h3a3 3 0 0 1-3 3.5M12 13.5V17M8.5 20.5h7M9.5 17h5v3.5h-5z"/>',
  chest: '<rect x="3.5" y="10" width="17" height="10" rx="2"/><path d="M3.5 10a8.5 5.5 0 0 1 17 0M3.5 13.5h17"/><rect x="10.5" y="12" width="3" height="3.5" rx="1"/>',
  glass: '<path d="M6 3.5h12l-1.2 7.2a4.9 4.9 0 0 1-9.6 0z"/><path d="M12 15.5v5M8.5 20.5h7M6.6 7.5h10.8"/>',
  leaf: '<path d="M12 21v-6"/><path d="M12 15c-1-3-1-6 0-11 1 5 1 8 0 11z"/><path d="M12 15c-2.5-1.2-4.6-3.4-6.5-7 3.3 1 5.6 3.2 6.5 7zM12 15c2.5-1.2 4.6-3.4 6.5-7-3.3 1-5.6 3.2-6.5 7z"/><path d="M12 15.5c-2 .4-4 .2-6.5-1 2.4-.6 4.6-.5 6.5 1zM12 15.5c2 .4 4 .2 6.5-1-2.4-.6-4.6-.5-6.5 1z"/>',
  burger: '<path d="M4.5 11a7.5 5.5 0 0 1 15 0z"/><path d="M3.5 14.5h17"/><path d="M5 17.5h14a1.5 1.5 0 0 1-1.5 2h-11A1.5 1.5 0 0 1 5 17.5z"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
  unlock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 7.7-1.5"/>',
  ticket: '<path d="M3.5 8.5a2 2 0 0 0 0 4v3.5a1 1 0 0 0 1 1h15a1 1 0 0 0 1-1v-3.5a2 2 0 0 1 0-4V5a1 1 0 0 0-1-1h-15a1 1 0 0 0-1 1z" transform="translate(0 1.5)"/><path d="M14.5 5.5v13" stroke-dasharray="2 2.2"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".6"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/>',
  run: '<circle cx="14.5" cy="4.5" r="1.8"/><path d="M8 21l3-6 3 2.5V21M6.5 11.5l3-3.5h4l2.5 3.5 2.5 1M10 13.5l1-5.5"/>',
  skate: '<path d="M3.5 13.5h17a2.5 2.5 0 0 1-2.5 2.5H6a2.5 2.5 0 0 1-2.5-2.5z"/><circle cx="7.5" cy="19" r="1.6"/><circle cx="16.5" cy="19" r="1.6"/>',
  reset: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3L4.5 9"/><path d="M4.5 4.5V9H9"/>',
  play: '<path d="M7 5v14l12-7z"/>',
  trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>',
  image: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="M20.5 16l-5-5-9 8.5"/>',
  star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/>',
  bolt: '<path d="M13 2.5 5 13.5h6.5l-1 8 8-11h-6.5z"/>',
  dot: '<circle cx="12" cy="12" r="5"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20z"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
  terminal: '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="M7 9.5l3 2.5-3 2.5M12.5 15h4.5"/>',
  spark: '<path d="M12 2.5v19M2.5 12h19M5.3 5.3l13.4 13.4M18.7 5.3L5.3 18.7"/>',
  bed: '<path d="M3 18.5V6.5M3 14h18v4.5M21 14v-2.5a3 3 0 0 0-3-3h-7v5.5"/><circle cx="7" cy="11" r="2"/>',
  book: '<path d="M4.5 5.5A2 2 0 0 1 6.5 3.5H19v15H6.5a2 2 0 0 0-2 2z"/><path d="M4.5 20.5v-15M19 18.5v2H6.5"/>'
};
const ICONES_HABITO = ['dot', 'terminal', 'tooth', 'sparkle', 'drop', 'apple', 'moon', 'door', 'bed', 'sun', 'phoneoff', 'tree', 'wave', 'dumbbell', 'heart', 'book', 'bolt', 'run'];
const ic = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n] || IC.dot}</svg>`;

/* ---------------------------------------------------------
   3. Estado (localStorage)
   --------------------------------------------------------- */
let S; // estado salvo
// Estado só da interface (não é salvo)
const UI = { aba: 'hoje', periodoAba: null, exercicio: null, descanso: null, simAberta: true };

const DATA_TESTE = '2026-12-15'; // o modo teste sempre começa aqui
const hojeReal = () => paraIso(new Date());
function periodoReal() { const h = new Date().getHours(); return h < 12 ? 'manha' : h < 18 ? 'tarde' : 'noite'; }

// teste = simulador (data inventada, botões de avançar dia). Sem teste = data e hora reais.
function estadoInicial(config, data, teste) {
  return {
    v: 1,
    config: config ? clone(config) : clone(DADOS_INICIAIS),
    sim: { data, periodo: teste ? 'manha' : periodoReal(), teste },
    inicioApp: data,
    dias: {},        // { 'AAAA-MM-DD': { feitos: {'agua:0': true}, fastfood: [], fechado, bom } }
    xpLog: [],       // cada ganho de XP: { id, data, xp, rotulo }
    nivelMax: 1,     // maior nível já alcançado (estrelas*10 + nível), para não repetir o baú
    treinos: [],
    treinoAtivo: null,
    historico: [],   // quinzenas fechadas
    desafios: [],    // desafios pessoais: { id, nome, dias, inicio, ticks: {iso: true}, status, recompensa }
    poteDesafios: { saldo: 0, log: [] }, // XP guardado (vem do surf) para pagar os desafios
    santos: 0,       // Caixa de viagem: recebe o fixo de R$300 em cada dia de pagamento
    santosUsos: [],  // o que foi usado da caixa (hospedagem, passagem...)
    quinzena: null
  };
}

// Lê o estado salvo no aparelho (true se havia)
function lerLocal() {
  try { const raw = localStorage.getItem(CHAVE); if (raw) { S = JSON.parse(raw); return true; } } catch (e) { /* ignora */ }
  return false;
}

// Começa do zero: em teste (data simulada) ou de verdade (hoje). Pode manter os ajustes.
function recomecar(teste, manterConfig) {
  const cfg = manterConfig && S ? S.config : null;
  S = estadoInicial(cfg, teste ? DATA_TESTE : hojeReal(), teste);
  S.quinzena = abrirQuinzena(S.sim.data);
  if (S.config.desafios) reservarPoteQuinzena(S.quinzena);
  salvar();
}

function salvarLocal() {
  try { localStorage.setItem(CHAVE, JSON.stringify(S)); }
  catch (e) { toast('Não deu para salvar (armazenamento cheio?)'); }
}
// Salva no aparelho e, com servidor, agenda o envio para o Supabase
function salvar() {
  salvarLocal();
  if (NUVEM.ativo) marcarPendente();
}

/* ---------------------------------------------------------
   4. Hábitos e dias
   --------------------------------------------------------- */
const habitos = () => S.config.habitos;
const habito = (id) => habitos().find((h) => h.id === id);
const minimos = () => habitos().filter((h) => h.tipo === 'minimo');
const extras = () => habitos().filter((h) => h.tipo === 'extra');
const VAZIO = { feitos: {}, fastfood: [], fechado: false, bom: false };

// dia(): cria o registro do dia; diaLer(): só lê (não cria)
function dia(iso) { return S.dias[iso] || (S.dias[iso] = { feitos: {}, fastfood: [], fechado: false, bom: false }); }
const diaLer = (iso) => S.dias[iso] || VAZIO;

const chaveParte = (h, i) => `${h.id}:${i}`;
const parteFeita = (iso, h, i) => !!diaLer(iso).feitos[chaveParte(h, i)];
const partesFeitas = (iso, h) => h.partes.filter((_, i) => parteFeita(iso, h, i)).length;
const habitoFeito = (iso, h) => !!h && h.partes.length > 0 && partesFeitas(iso, h) === h.partes.length;
const habitoFeitoId = (iso, id) => habitoFeito(iso, habito(id));
const contMinimos = (iso) => minimos().filter((h) => habitoFeito(iso, h)).length;
function diaBom(iso) { const m = minimos(); return m.length > 0 && m.every((h) => habitoFeito(iso, h)); }
// Dia fechado usa o resultado gravado; dia aberto calcula na hora
function ehBom(iso) { const d = S.dias[iso]; if (!d) return false; return d.fechado ? d.bom : diaBom(iso); }

// XP de cada parte: o XP do hábito é dividido entre as partes (água: 3 + 3 + 4)
function parteXp(h, i) {
  const n = h.partes.length;
  const base = Math.floor(h.xp / n);
  return i === n - 1 ? h.xp - base * (n - 1) : base;
}

// Lista de tarefas de um período
// Ordem das obrigações dentro de cada período: quarto, depois água e fruta, depois o resto
const ORDEM_TAREFAS = ['quarto', 'dentes', 'agua', 'frutas', 'sair', 'celular', 'skincare', 'dormir'];
function tarefasDoPeriodo(p) {
  const lista = [];
  const pos = (h) => { const k = ORDEM_TAREFAS.indexOf(h.id); return k < 0 ? 99 : k; };
  const ordem = [...minimos().slice().sort((x, y) => pos(x) - pos(y)), ...extras()];
  ordem.forEach((h) => h.partes.forEach((pt, i) => {
    if (pt.periodo === p || pt.periodo === 'todos') lista.push({ h, i, pt });
  }));
  return lista;
}

// Água: o número de garrafas sai da meta e do tamanho da garrafa
function reconstruirAgua() {
  const h = habito('agua'); if (!h) return;
  const n = Math.max(1, Math.ceil(S.config.metaAguaMl / Math.max(100, S.config.garrafaMl)));
  h.partes = Array.from({ length: n }, (_, i) => ({
    periodo: i < n / 3 ? 'manha' : i < (2 * n) / 3 ? 'tarde' : 'noite',
    rotulo: `Garrafa ${i + 1}`
  }));
}

// Sequência de dias bons terminando hoje (se hoje já está bom) ou ontem
function sequencia(iso) {
  let d = ehBom(iso) ? iso : somaDias(iso, -1);
  let n = 0;
  while (d >= S.inicioApp && ehBom(d)) { n++; d = somaDias(d, -1); }
  return n;
}
function maiorSequencia() {
  let best = 0, run = 0;
  intervalo(S.inicioApp, S.sim.data).forEach((d) => { if (ehBom(d)) { run++; best = Math.max(best, run); } else if (d !== S.sim.data) run = 0; });
  return best;
}

/* ---------------------------------------------------------
   5. XP e níveis
   --------------------------------------------------------- */
function addXp(id, data, xp, rotulo) {
  if (!xp || S.xpLog.some((e) => e.id === id)) return 0;
  S.xpLog.push({ id, data, xp, rotulo });
  if (!id.startsWith('cb:')) atualizarBonusCurto(data);
  return xp;
}
function removeXp(id) {
  const e = S.xpLog.find((x) => x.id === id);
  S.xpLog = S.xpLog.filter((x) => x.id !== id);
  if (e && !id.startsWith('cb:')) atualizarBonusCurto(e.data);
}

// Saque curto: o pagamento caiu perto do primeiro saque (ex.: dia 30 numa segunda e o saque
// é terça). Os dias antes desse saque ganham um bônus de XP (padrão +50%, em Ajustes), sobre
// tudo o que foi feito no dia, inclusive o que já estava registrado.
function diasBonusCurto(q = S.quinzena) {
  const cfg = S.config.saqueCurto;
  if (!q || !cfg || !Number(cfg.bonusXp)) return [];
  const primeiro = saquesDaQuinzena(q)[0];
  if (!primeiro) return [];
  const dias = intervalo(inicioUtil(q), somaDias(primeiro, -1));
  return dias.length && dias.length < (Number(cfg.dias) || 2) ? dias : [];
}
function atualizarBonusCurto(iso) {
  if (!S || !S.quinzena) return;
  const id = 'cb:' + iso;
  S.xpLog = S.xpLog.filter((e) => e.id !== id);
  if (!diasBonusCurto().includes(iso)) return;
  const pct = Number(S.config.saqueCurto.bonusXp);
  const base = soma(S.xpLog.filter((e) => e.data === iso).map((e) => e.xp));
  const xp = Math.round((base * pct) / 100);
  if (xp > 0) S.xpLog.push({ id, data: iso, xp, rotulo: `Bônus de saque curto (+${pct}%)`});
}
// Recalcula o bônus da quinzena inteira (ao abrir o app ou mudar o ajuste)
function recalcularBonusCurto() {
  const q = S.quinzena; if (!q) return;
  const dias = new Set([...diasBonusCurto(q), ...S.xpLog.filter((e) => e.id.startsWith('cb:') && entre(e.data, q.inicio, q.fim)).map((e) => e.data)]);
  dias.forEach(atualizarBonusCurto);
}
const xpTotal = () => soma(S.xpLog.map((e) => e.xp));
const xpEntre = (a, b) => soma(S.xpLog.filter((e) => entre(e.data, a, b)).map((e) => e.xp));
const xpDoDia = (iso) => xpEntre(iso, iso);

function nivelInfo(xp) {
  const estrelas = Math.floor(xp / CICLO_NIVEL);
  const r = xp % CICLO_NIVEL;
  let i = 0;
  NIVEIS.forEach((n, k) => { if (r >= n[2]) i = k; });
  const [nivel, nome, min] = NIVEIS[i];
  const prox = i < NIVEIS.length - 1 ? NIVEIS[i + 1][2] : CICLO_NIVEL;
  return { estrelas, nivel, nome, atual: r - min, falta: prox - min, pct: ((r - min) / (prox - min)) * 100, chave: estrelas * 10 + nivel };
}

// Confere se subiu de nível. Cada nível novo abre um baú: uma fatia do pote de baús.
function checarNivel() {
  const n = nivelInfo(xpTotal());
  const subidas = [];
  while (S.nivelMax < n.chave) {
    S.nivelMax++;
    const valor = Math.floor(bauBase() * (BAU_NIVEL.min + Math.random() * (BAU_NIVEL.max - BAU_NIVEL.min)) * 100) / 100;
    const pago = pagarBau(valor, 'nivel', 'Baú de nível', null);
    subidas.push({ chave: S.nivelMax, valor: pago });
  }
  if (subidas.length) salvar();
  return subidas;
}

/* ---------------------------------------------------------
   6. Quinzena e dinheiro
   --------------------------------------------------------- */
const pagamento30 = (y, m) => Math.min(30, diasNoMes(y, m)); // fevereiro paga no último dia

function inicioQuinzena(iso) {
  const d = paraData(iso), y = d.getFullYear(), m = d.getMonth() + 1, dd = d.getDate();
  const p30 = pagamento30(y, m);
  if (dd >= p30) return { inicio: isoDe(y, m, p30), tipo: '30' };
  if (dd >= 15) return { inicio: isoDe(y, m, 15), tipo: '15' };
  const [py, pm] = m === 1 ? [y - 1, 12] : [y, m - 1];
  return { inicio: isoDe(py, pm, pagamento30(py, pm)), tipo: '30' };
}
function proximoPagamento(inicio, tipo) {
  const d = paraData(inicio), y = d.getFullYear(), m = d.getMonth() + 1;
  if (tipo === '15') return isoDe(y, m, pagamento30(y, m));
  const [ny, nm] = m === 12 ? [y + 1, 1] : [y, m + 1];
  return isoDe(ny, nm, 15);
}

function abrirQuinzena(iso) {
  const { inicio, tipo } = inicioQuinzena(iso);
  const fim = somaDias(proximoPagamento(inicio, tipo), -1);
  const orc = S.config.orcamento['d' + tipo];
  const q = {
    inicio, fim, tipo,
    entrada: orc.entrada,
    fixos: orc.fixos.map((f) => ({ ...f, pago: false })),
    liberacoes: [],   // { id, data, tipo: terca|sexta|bau|nivel|desafio|ticket, valor, rotulo, ref }
    sacado: 0, saques: [], gastos: [],
    ticketsUsados: 0, saldoAnterior: 0,
    desafio: { ...DESAFIOS[rand(DESAFIOS.length)], concluido: false },
    fixosOk: false,   // vira true quando você confirma os custos fixos do dia de pagamento
    fechada: false
  };
  ajustarComecoNoMeio(q, iso);
  calcularPotes(q);
  S.santos += santosFixo(q);
  return q;
}
const santosFixo = (q) => soma(q.fixos.filter((f) => f.santos).map((f) => f.valor));
const inicioUtil = (q) => q.inicioEfetivo || q.inicio; // primeiro dia que conta na quinzena

// Começou a usar no meio da quinzena (quinzena de adaptação): tudo fica proporcional
// aos dias que restam. Ex.: começou dia 21 numa quinzena de 15 a 29 → 9 de 15 dias = 60%.
function ajustarComecoNoMeio(q, iso) {
  const efetivo = iso > q.inicio ? iso : q.inicio;
  q.inicioEfetivo = efetivo;
  q.fator = intervalo(efetivo, q.fim).length / intervalo(q.inicio, q.fim).length;
  if (q.fator < 1) {
    q.fixosOk = true; // o pagamento já passou antes de começar
    const meta = Math.max(1, Math.round(q.desafio.meta * q.fator));
    q.desafio = { ...q.desafio, meta, texto: q.desafio.texto.replace(/\d+/, String(meta)) };
  }
}

// Divide o dinheiro livre: delivery à parte e o resto nos potes
function calcularPotes(q) {
  // dinheiro livre = entrada − fixos + o que ficou travado na quinzena anterior
  const base = Math.max(0, q.entrada - soma(q.fixos.map((f) => f.valor))) * (q.fator || 1); // proporcional se começou no meio
  q.livre = Math.round((base + (q.travadoAnterior || 0)) * 100) / 100;
  q.delivery = Math.min(S.config.delivery.total * (q.fator || 1), q.livre); // proporcional na adaptação
  const resto = q.livre - q.delivery;
  const p = S.config.potes;
  q.potes = { xp: resto * p.xp, semana: resto * p.semana, bau: resto * p.bau, desafio: resto * p.desafio };
  // Pote de terça e sexta: cada dia da quinzena vale um pedaço. Os 4 dias que fecham no
  // corte de terça (sex a seg) somam 1 parte; os 3 que fecham no corte de sexta (ter a qui) somam 2.
  const pesoTotal = soma(intervalo(inicioUtil(q), q.fim).map(pesoDia));
  q.valorPeso = pesoTotal ? q.potes.semana / pesoTotal : 0;
}

// Corte = meia-noite que começa a terça ou a sexta. Cada dia entra em um corte só.
const PESO_TERCA = 1, PESO_SEXTA = 2;
function pesoDia(iso) { return [2, 3, 4].includes(diaSemana(iso)) ? PESO_SEXTA / 3 : PESO_TERCA / 4; }
// Dia de saque cujo corte fecha esse dia (sex, sáb, dom, seg → terça; ter, qua, qui → sexta)
function saqueDoDia(iso) { const w = diaSemana(iso); return somaDias(iso, w === 2 ? 3 : w === 3 ? 2 : w === 4 ? 1 : w === 5 ? 4 : w === 6 ? 3 : w === 0 ? 2 : 1); }
// Dias que fecham no corte de um dia de saque
function janelaDoSaque(isoSaque) { const n = diaSemana(isoSaque) === 2 ? 4 : 3; return intervalo(somaDias(isoSaque, -n), somaDias(isoSaque, -1)); }
// Saques (terças e sextas) dentro da quinzena
const saquesDaQuinzena = (q) => intervalo(inicioUtil(q), q.fim).filter((d) => diaDeSaque(d));

const somaLib = (q, tipos) => soma(q.liberacoes.filter((l) => !tipos || tipos.includes(l.tipo)).map((l) => l.valor));
const xpQuinzena = (q) => xpEntre(q.inicio, q.fim);
// Quanto vale cada 100 XP nesta quinzena (sempre proporcional ao pote de XP)
// ---------- Economia (tudo em porcentagem do montante; ver docs/ECONOMIA.md) ----------
const diasUteis = (q) => intervalo(inicioUtil(q), q.fim).length;
const xpObrigacoesDia = () => soma(minimos().map((h) => h.xp));
const xpDiaIdeal = () => xpObrigacoesDia() + S.config.xpDiaBom + (S.config.xpBonusAlvoDia ?? 150);
// Meta de XP da quinzena: dias × dia ideal (obrigações + dia bom + bônus-alvo).
// Bater a meta enche 100% do pote de XP; XP além dela conta para nível, não para dinheiro.
function taxaXp(q = S.quinzena) {
  const meta = Math.max(1, diasUteis(q) * xpDiaIdeal());
  return { xp: 100, valor: Math.round(((q.potes.xp * 100) / meta) * 100) / 100, meta };
}
// Base do baú: pote de baús ÷ (valor esperado × dias). Um baú por dia → em média paga o pote inteiro.
const bauBase = (q = S.quinzena) => q.potes.bau / (BAU_ESPERADO * Math.max(1, diasUteis(q)));
const bauMax = (q = S.quinzena) => Math.round(bauBase(q) * Math.max(...BAU_CHANCES.map((c) => c.mult)) * 100) / 100;
function liberadoXp(q, xpExtra = 0) {
  const r = taxaXp(q);
  return Math.min(capPote(q, 'xp'), Math.floor((xpQuinzena(q) + xpExtra) / r.xp) * r.valor);
}
const treinosEntre = (a, b) => S.treinos.filter((t) => entre(t.data, a, b)).length;

// Liberação do corte de um dia de saque: dias bons da janela × valor de cada dia.
// Sexta ganha +20% com a semana toda boa (sex a qui) e +20% com 3 treinos nessa semana.
// Nunca passa do que sobra no pote.
function calcSemanal(q, isoSaque) {
  const sexta = diaSemana(isoSaque) === 5;
  const dias = janelaDoSaque(isoSaque).filter((d) => entre(d, inicioUtil(q), q.fim));
  const bons = dias.filter(ehBom);
  const cheio = soma(dias.map(pesoDia)) * q.valorPeso;
  let base = soma(bons.map(pesoDia)) * q.valorPeso;
  let bonusSemana = false, bonusTreino = false;
  if (sexta) {
    const semana = intervalo(somaDias(isoSaque, -7), somaDias(isoSaque, -1)).filter((d) => d >= S.inicioApp);
    bonusSemana = semana.length > 0 && semana.every(ehBom);
    bonusTreino = treinosEntre(somaDias(isoSaque, -7), somaDias(isoSaque, -1)) >= 3;
    base *= 1 + (bonusSemana ? 0.2 : 0) + (bonusTreino ? 0.2 : 0);
  }
  const restante = capPote(q, 'semana') - somaLib(q, ['terca', 'sexta']);
  return { valor: Math.max(0, Math.min(restante, base)), bons: bons.length, total: dias.length, bonusSemana, bonusTreino, cheio };
}

// Teto do saque: a cada terça (1) e sexta (2) o teto acumulado sobe uma fatia do montante.
// No último saque da quinzena chega a 100%. Assim o dinheiro sai aos poucos e o caixa nunca falta.
function tetoAcumulado(q, iso) {
  const saques = saquesDaQuinzena(q);
  const peso = (d) => (diaSemana(d) === 2 ? PESO_TERCA : PESO_SEXTA);
  const total = soma(saques.map(peso));
  const ate = soma(saques.filter((d) => d <= iso).map(peso));
  const base = q.livre - somaBloqueio(q) + q.saldoAnterior;
  return total ? base * (ate / total) : base;
}
const proximoSaque = (iso) => { for (let d = iso, k = 0; k < 7; k++, d = somaDias(d, 1)) if (diaDeSaque(d)) return d; return iso; };
// Obrigações da manhã feitas (libera o saque do dia)
function manhaFeita(iso) {
  const lista = tarefasDoPeriodo('manha').filter((t) => t.h.tipo === 'minimo');
  return { feitas: lista.filter((t) => parteFeita(iso, t.h, t.i)).length, total: lista.length, ok: lista.every((t) => parteFeita(iso, t.h, t.i)) };
}

// Tickets de delivery: cada 4 dias bons seguidos abre um
function ticketsInfo(q) {
  const maxT = Math.floor(q.delivery / S.config.delivery.ticket);
  const N = S.config.delivery.diasSeguidos;
  let run = 0, t = 0;
  intervalo(q.inicio, minIso(S.sim.data, q.fim)).forEach((d) => {
    if (ehBom(d)) { run++; if (run === N) { t++; run = 0; } }
    else if (d !== S.sim.data) run = 0;
  });
  const liberados = Math.min(maxT, t);
  return { max: maxT, liberados, usados: q.ticketsUsados, disponiveis: Math.max(0, liberados - q.ticketsUsados), run: liberados >= maxT ? N : run };
}

// Resumo do dinheiro da quinzena.
// Liberado e não sacado = disponível para saque. Sacar tira o valor do montante.
// Fast food sem ticket é descontado direto do montante (primeiro do disponível, depois do travado).
// Os outros gastos são só registro (saem do que você já sacou).
function financas(q = S.quinzena) {
  const xp = liberadoXp(q);
  const outros = somaLib(q);
  const pend = 0; // tudo de terça e sexta já é liberado no corte da meia-noite
  const liberado = xp + outros;
  const t = ticketsInfo(q);
  const bloqueado = somaBloqueio(q); // sai do montante (parte ainda não liberada), não do disponível
  const descontos = soma(q.gastos.filter((g) => g.descontado).map((g) => g.valor));
  const gastos = soma(q.gastos.map((g) => g.valor));
  const entra = liberado + q.saldoAnterior;
  const excesso = Math.max(0, q.sacado + descontos - entra);
  return {
    xp, pend, liberado, descontos, bloqueado, gastos, tickets: t,
    sacado: q.sacado,
    disponivel: Math.max(0, entra - q.sacado - descontos),
    travado: Math.max(0, q.livre - bloqueado - liberado - t.liberados * S.config.delivery.ticket - excesso),
    montante: Math.max(0, q.livre + q.saldoAnterior - q.sacado - descontos - bloqueado),
    ...infoSaque(q, Math.max(0, entra - q.sacado - descontos), descontos)
  };
}

function gastosPorCategoria(q) {
  const m = {};
  q.gastos.forEach((g) => { m[g.categoria] = (m[g.categoria] || 0) + g.valor; });
  return m;
}

// Insights curtos sobre os gastos da quinzena
function insightsGastos(q) {
  const dias = intervalo(q.inicio, minIso(S.sim.data, q.fim)).length;
  const total = soma(q.gastos.map((g) => g.valor));
  const cats = Object.entries(gastosPorCategoria(q)).sort((a, b) => b[1] - a[1]);
  const ff = intervalo(q.inicio, minIso(S.sim.data, q.fim)).flatMap((d) => diaLer(d).fastfood);
  const ffValor = soma(ff.map((x) => x.valor));
  const ant = S.historico.find((h) => h.inicio < q.inicio);
  return { dias, total, porDia: dias ? total / dias : 0, cats, ff: ff.length, ffValor, anterior: ant ? ant.gastos : null };
}

// Saque do dia (único): disponível até o teto, só depois da manhã feita
function infoSaque(q, disponivel, descontos) {
  const iso = S.sim.data;
  const hojeSaque = diaDeSaque(iso) && entre(iso, q.inicio, q.fim);
  const dataSaque = hojeSaque ? iso : proximoSaque(somaDias(iso, 1));
  const naQuinzena = entre(dataSaque, q.inicio, q.fim);
  const teto = naQuinzena ? Math.max(0, tetoAcumulado(q, dataSaque) - q.sacado - descontos) : disponivel;
  const sacadoHoje = q.saques.find((x) => x.data === iso);
  const manha = manhaFeita(iso);
  const valorSaque = Math.max(0, Math.min(disponivel, teto));
  return {
    hojeSaque, dataSaque, teto, manha, valorSaque,
    sacouHoje: sacadoHoje ? sacadoHoje.valor : 0,
    paraDepois: Math.max(0, disponivel - valorSaque),  // passou do teto: fica para o próximo saque
    podeSacar: hojeSaque && !sacadoHoje && manha.ok && valorSaque > 0
  };
}

// Recalcula a quinzena depois de mudar entrada ou fixos (e acerta a Caixa de viagem)
function mudarQuinzena(q, mudar) {
  const antes = santosFixo(q);
  mudar();
  calcularPotes(q);
  S.santos += santosFixo(q) - antes;
  salvar();
}

const diaDeSaque = (iso) => [2, 5].includes(diaSemana(iso));

// Baú: paga do pote de baús até ele acabar
function pagarBau(valor, tipo, rotulo, ref) {
  const q = S.quinzena;
  const resto = capPote(q, 'bau') - somaLib(q, ['bau', 'nivel']);
  const v = Math.max(0, Math.min(valor, Math.floor(resto * 100) / 100));
  if (v > 0) q.liberacoes.push({ id: uid(), data: S.sim.data, tipo, valor: v, rotulo, ref });
  return v;
}
// Baú do dia: só o primeiro bônus de cada dia abre. Retorna null se já abriu hoje ou o pote acabou.
function rolarBau(rotulo, ref) {
  const q = S.quinzena, d = dia(S.sim.data);
  if (d.bauRef || capPote(q, 'bau') - somaLib(q, ['bau', 'nivel']) <= 0) return null;
  d.bauRef = ref;
  let r = Math.random(), valor = 0;
  for (const c of BAU_CHANCES) { if (r < c.p) { valor = Math.floor(c.mult * bauBase(q) * 100) / 100; break; } r -= c.p; }
  return valor ? pagarBau(valor, 'bau', 'Baú do dia · ' + rotulo, ref) : 0;
}

// Desafio da quinzena
function progressoDesafio(q) {
  const dias = intervalo(q.inicio, minIso(S.sim.data, q.fim));
  switch (q.desafio.id) {
    case 'semfastfood': {
      let run = 0, best = 0;
      dias.forEach((d) => {
        const dd = S.dias[d];
        if (dd && dd.fastfood.length) { run = 0; return; }
        if (dd && dd.fechado) { run++; best = Math.max(best, run); }
      });
      return best;
    }
    case 'natureza': return dias.filter((d) => habitoFeitoId(d, 'natureza')).length;
    case 'treinos': return treinosEntre(q.inicio, q.fim);
    case 'diasbons': return dias.filter(ehBom).length;
    case 'agua': return dias.filter((d) => habitoFeitoId(d, 'agua')).length;
    case 'sol': return dias.filter((d) => habitoFeitoId(d, 'sol')).length;
    default: return 0;
  }
}
function checarDesafio() {
  const q = S.quinzena;
  if (q.desafio.concluido) return false;
  if (progressoDesafio(q) >= q.desafio.meta) {
    q.desafio.concluido = true;
    q.liberacoes.push({ id: uid(), data: S.sim.data, tipo: 'desafio', valor: capPote(q, 'desafio'), rotulo: 'Desafio: ' + q.desafio.texto });
    return true;
  }
  return false;
}

/* ---------------------------------------------------------
   7. Ações de registro
   --------------------------------------------------------- */
function registrarParte(h, i) {
  const iso = S.sim.data, d = dia(iso);
  const antes = xpTotal();
  d.feitos[chaveParte(h, i)] = true;
  addXp(`p:${iso}:${h.id}:${i}`, iso, parteXp(h, i), h.partes[i].rotulo || h.nome);
  if (h.tipo === 'minimo' && diaBom(iso)) addXp(`bom:${iso}`, iso, S.config.xpDiaBom, 'Dia bom');
  const bau = h.tipo === 'extra' ? rolarBau(h.nome, `p:${iso}:${h.id}:${i}`) : null;
  const desafio = checarDesafio();
  salvar();
  return { ganho: xpTotal() - antes, bau, desafio };
}

function desfazerParte(h, i) {
  const iso = S.sim.data, d = dia(iso);
  delete d.feitos[chaveParte(h, i)];
  const ref = `p:${iso}:${h.id}:${i}`;
  removeXp(ref);
  if (!diaBom(iso)) removeXp(`bom:${iso}`);
  S.quinzena.liberacoes = S.quinzena.liberacoes.filter((l) => l.ref !== ref);
  if (d.bauRef === ref) delete d.bauRef;
  if (d.timers) delete d.timers[chaveParte(h, i)];
  salvar();
}

// Remove os treinos de hoje de um tipo (desfazer pelo Hoje)
function desfazerTreinosHoje(hid) {
  const iso = S.sim.data;
  const remover = S.treinos.filter((t) => t.data === iso && (hid === 'surf') === (t.tipo === 'surf'));
  remover.forEach((t) => {
    removeXp('t:' + t.id);
    S.quinzena.liberacoes = S.quinzena.liberacoes.filter((l) => l.ref !== 't:' + t.id);
  });
  S.treinos = S.treinos.filter((t) => !remover.includes(t));
  if (remover.some((t) => 't:' + t.id === dia(iso).bauRef)) delete dia(iso).bauRef;
  delete dia(iso).feitos[hid + ':0'];
  salvar();
}

// ---------- Desafios pessoais ----------
// Você define o que vai fazer e por quantos dias; marca todo dia. Pulou um dia: falhou.
// Completou: ganha XP do pote de desafios (alimentado por 30 XP de cada surf).
const cfgDesafios = () => S.config.desafios || { xpDoSurf: 30, xpPorDia: 10 };
function poteD() { S.poteDesafios = S.poteDesafios || { saldo: 0, log: [] }; return S.poteDesafios; }
function listaDesafios() { S.desafios = S.desafios || []; return S.desafios; }
const fimDesafio = (dz) => somaDias(dz.inicio, dz.dias - 1);
const ticksDesafio = (dz) => Object.keys(dz.ticks || {}).filter((d) => d >= dz.inicio && d <= fimDesafio(dz)).length;
const recompensaPrevista = (dias) => dias * cfgDesafios().xpPorDia;
function guardarNoPote(xp, rotulo, ref) {
  const p = poteD(); if (!(xp > 0)) return;
  p.saldo += xp; p.log.unshift({ data: S.sim.data, xp, rotulo, ref }); p.log = p.log.slice(0, 60);
}
// Reserva da quinzena: os 30 XP de cada surf que você poderia fazer (um por dia) entram no pote ao abrir a quinzena.
// O que não for usado continua no pote.
function reservarPoteQuinzena(q = S.quinzena) {
  if (!q || q.poteReservado) return;
  const xp = diasUteis(q) * cfgDesafios().xpDoSurf;
  guardarNoPote(xp, `Reserva ${dataCurta(q.inicio)} a ${dataCurta(q.fim)}`, 'q:' + q.inicio);
  q.poteReservado = xp;
}
function tirarDoPote(ref) {
  const p = poteD(), e = p.log.find((x) => x.ref === ref); if (!e) return;
  p.saldo = Math.max(0, p.saldo - e.xp); p.log = p.log.filter((x) => x !== e);
}
const modeloDesafio = (dz) => (dz && dz.modelo ? MODELOS_DESAFIO.find((m) => m.id === dz.modelo) : null);
// Melhoria do dia n (1 = primeiro dia) de um desafio com modelo
function melhoriaDia(dz, n) { const m = modeloDesafio(dz); return m ? m.melhorias[Math.max(0, Math.min(m.melhorias.length - 1, n - 1))] : null; }
function criarDesafio(nome, dias, modelo) {
  const dz = { id: uid(), nome: nome.trim(), dias, inicio: S.sim.data, ticks: {}, status: 'ativo', recompensa: recompensaPrevista(dias) };
  if (modelo) dz.modelo = modelo;
  listaDesafios().unshift(dz); salvar(); return dz;
}
// Fecha o desafio como completo e paga do pote (até o saldo que tiver)
function concluirDesafio(dz, iso) {
  const p = poteD(), pago = Math.min(dz.recompensa, p.saldo);
  p.saldo -= pago;
  if (pago > 0) { p.log.unshift({ data: iso, xp: -pago, rotulo: dz.nome, ref: 'dz:' + dz.id }); addXp('dz:' + dz.id, iso, pago, 'Desafio: ' + dz.nome); }
  dz.status = 'concluido'; dz.pago = pago; dz.fim = iso;
  return pago;
}
// Marca (ou desmarca) hoje; completou todos os dias: paga do pote
function tickDesafio(id) {
  const dz = listaDesafios().find((x) => x.id === id), iso = S.sim.data;
  if (!dz || dz.status !== 'ativo' || iso < dz.inicio || iso > fimDesafio(dz)) return null;
  dz.ticks = dz.ticks || {};
  if (dz.ticks[iso]) { delete dz.ticks[iso]; salvar(); return { marcou: false }; }
  dz.ticks[iso] = true;
  const pago = ticksDesafio(dz) >= dz.dias ? concluirDesafio(dz, iso) : 0;
  salvar();
  return { marcou: true, concluiu: dz.status === 'concluido', pago, faltou: dz.status === 'concluido' ? dz.recompensa - pago : 0 };
}
// Ao fechar um dia: desafio ativo sem marcação nesse dia falha
function checarDesafiosNoFechamento(iso, res) {
  listaDesafios().forEach((dz) => {
    if (dz.status !== 'ativo' || iso < dz.inicio || iso > fimDesafio(dz)) return;
    if (!(dz.ticks || {})[iso]) { dz.status = 'falhou'; dz.fim = iso; res.msgs.push(`Desafio "${dz.nome}" quebrado no dia ${ticksDesafio(dz) + 1} de ${dz.dias}`); }
  });
}

// ---------- Danos (delivery, beber, fumar) ----------
const tipoDano = (id) => TIPOS_DANO.find((t) => t.id === id);
const categorias = () => (S.config.categorias && S.config.categorias.length ? S.config.categorias : CATEGORIAS_GASTO);
// Semana dos danos: segunda a domingo
function semanaDe(iso) { const w = diaSemana(iso); const ini = somaDias(iso, -((w + 6) % 7)); return { ini, fim: somaDias(ini, 6) }; }
// Registros de um tipo entre duas datas (delivery vem dos registros de fast food antigos)
function registrosDano(id, de, ate) {
  return intervalo(de, ate).flatMap((d) => {
    const dd = diaLer(d);
    if (id === 'delivery') return (dd.fastfood || []).map((x, k) => ({ ...x, data: d, tipo: 'delivery', k }));
    return (dd.danos || []).filter((x) => x.tipo === id).map((x) => ({ ...x, data: d }));
  });
}
// Meta e contagem do período atual de cada tipo
function statusDano(id, iso = S.sim.data) {
  const t = tipoDano(id), q = S.quinzena;
  if (id === 'delivery') {
    const ti = ticketsInfo(q);
    const n = registrosDano(id, q.inicio, minIso(iso, q.fim)).length;
    return { n, meta: ti.max, periodo: 'quinzena', rotulo: 'na quinzena', ti };
  }
  const s = semanaDe(iso);
  const n = registrosDano(id, s.ini, iso).length;
  return { n, meta: (S.config.danos || {})[id] ?? 0, periodo: 'semana', rotulo: 'nesta semana', ini: s.ini, fim: s.fim, t };
}
// ---------- Caixa bloqueada ----------
// Cada dano tira um valor do livre desta quinzena e guarda para a próxima (entra no livre dela).
const somaBloqueio = (q) => soma((q.bloqueios || []).map((b) => b.valor));
// Teto real de cada pote: o pote menos o que a caixa bloqueada tirou dele (o valor por XP não muda)
const capPote = (q, k) => Math.max(0, q.potes[k] - soma((q.bloqueios || []).map((b) => (b.partes || {})[k] || 0)));
// O que cada pote ainda não liberou (é dali que a punição sai)
function restoPotes(q) {
  return {
    xp: Math.max(0, capPote(q, 'xp') - liberadoXp(q)),
    semana: Math.max(0, capPote(q, 'semana') - somaLib(q, ['terca', 'sexta'])),
    bau: Math.max(0, capPote(q, 'bau') - somaLib(q, ['bau', 'nivel'])),
    desafio: q.desafio.concluido ? 0 : capPote(q, 'desafio')
  };
}
const cfgBloqueio = () => S.config.bloqueio || { ativo: false, soAcimaMeta: false, valores: {} };
// Quanto este dano bloquearia agora (0 se desligado, abaixo da meta com "só acima" ou sem livre sobrando)
function valorBloqueio(id, nDepois) {
  const c = cfgBloqueio(); if (!c.ativo) return 0;
  const v = Number((c.valores || {})[id]) || 0; if (!(v > 0)) return 0;
  if (c.soAcimaMeta && nDepois <= statusDano(id).meta) return 0;
  const resto = soma(Object.values(restoPotes(S.quinzena)));
  return Math.min(v, Math.floor(resto * 100) / 100);
}
function bloquear(id, ref) {
  const q = S.quinzena, s = statusDano(id);
  const v = valorBloqueio(id, s.n); // o registro já entrou na contagem
  if (!(v > 0)) return 0;
  const r = restoPotes(q), tot = soma(Object.values(r));
  const partes = {}; let usado = 0;
  const ks = Object.keys(r).filter((k) => r[k] > 0);
  ks.forEach((k, i) => { const p = i === ks.length - 1 ? Math.round((v - usado) * 100) / 100 : Math.floor((v * r[k] / tot) * 100) / 100; partes[k] = p; usado += p; });
  q.bloqueios = q.bloqueios || [];
  q.bloqueios.push({ id: uid(), data: S.sim.data, tipo: id, valor: v, ref, partes });
  return v;
}

// Registra um dano; o gasto (opcional) entra nos gastos com a categoria do tipo
function registrarDano(id, valor) {
  const t = tipoDano(id), iso = S.sim.data, q = S.quinzena;
  const reg = { id: uid(), tipo: id, hora: Date.now() };
  if (valor > 0) {
    const g = { id: uid(), data: iso, valor, categoria: t.categoria, nota: t.nome };
    q.gastos.push(g); reg.valor = valor; reg.gasto = g.id;
  }
  const d = dia(iso); d.danos = d.danos || []; d.danos.push(reg);
  reg.bloqueado = bloquear(id, reg.id);
  salvar();
  return reg;
}
function apagarDano(iso, regId) {
  const d = S.dias[iso]; if (!d || !d.danos) return;
  const reg = d.danos.find((x) => x.id === regId); if (!reg) return;
  d.danos = d.danos.filter((x) => x !== reg);
  if (reg.gasto) S.quinzena.gastos = S.quinzena.gastos.filter((g) => g.id !== reg.gasto);
  S.quinzena.bloqueios = (S.quinzena.bloqueios || []).filter((b) => b.ref !== reg.id);
  salvar();
}

// Delivery: usa ticket se houver, senão sai do dinheiro livre
function registrarFastFood(valor) {
  const q = S.quinzena, iso = S.sim.data;
  const t = ticketsInfo(q);
  let usouTicket = false, doBolso = valor;
  if (t.disponiveis > 0) {
    usouTicket = true;
    q.ticketsUsados++;
    doBolso = Math.max(0, valor - S.config.delivery.ticket);
  }
  dia(iso).fastfood.push({ valor, ticket: usouTicket });
  const bloq = bloquear('delivery', null);
  if (doBolso > 0) q.gastos.push({ id: uid(), data: iso, valor: doBolso, categoria: 'Delivery', descontado: true, nota: usouTicket ? 'Delivery (resto do ticket)' : 'Delivery' });
  salvar();
  return { usouTicket, doBolso, bloq };
}

// Saque total ou parcial: o que não sacar fica para o próximo saque
function sacar(valor) {
  const q = S.quinzena, f = financas(q);
  if (!f.podeSacar) return 0;
  const max = Math.floor(f.valorSaque * 100) / 100;
  const v = Math.min(max, Math.floor((valor === undefined ? max : Number(valor) || 0) * 100) / 100);
  if (!(v > 0)) return 0;
  q.sacado += v;
  q.saques.push({ id: uid(), data: S.sim.data, valor: v, xpQ: xpQuinzena(q), nLib: q.liberacoes.length });
  salvar();
  return v;
}

/* ---------------------------------------------------------
   8. Treinos
   --------------------------------------------------------- */
function melhorAnterior(nome, excluirId) {
  let best = null;
  S.treinos.forEach((t) => {
    if (t.id === excluirId) return;
    (t.exercicios || []).forEach((e) => {
      if (e.nome !== nome) return;
      e.series.forEach((s) => {
        if (!s.feito || !(s.kg > 0)) return;
        if (!best || s.kg > best.kg || (s.kg === best.kg && s.reps > best.reps)) best = { kg: s.kg, reps: s.reps };
      });
    });
  });
  return best;
}
function ultimaSessaoEx(nome) {
  for (let k = S.treinos.length - 1; k >= 0; k--) {
    const e = (S.treinos[k].exercicios || []).find((x) => x.nome === nome);
    if (e && e.series.some((s) => s.feito)) return { data: S.treinos[k].data, series: e.series.filter((s) => s.feito) };
  }
  return null;
}
// Índice da série que é recorde nesse exercício (ou -1)
function serieRecorde(ex, excluirId) {
  const prev = melhorAnterior(ex.nome, excluirId);
  if (!prev) return -1;
  let idx = -1, top = null;
  ex.series.forEach((s, i) => {
    if (!s.feito || !(s.kg > 0)) return;
    if (!top || s.kg > top.kg || (s.kg === top.kg && s.reps > top.reps)) { top = s; idx = i; }
  });
  if (top && (top.kg > prev.kg || (top.kg === prev.kg && top.reps > prev.reps))) return idx;
  return -1;
}

function calcXpTreino(t) {
  const b = S.config.xpBonus;
  const pote = t.tipo === 'surf' ? cfgDesafios().xpDoSurf : 0;
  const base = t.tipo === 'surf' ? Math.max(0, (habito('surf') || { xp: 120 }).xp - pote) : (habito('treino') || { xp: 100 }).xp;
  const nPrs = (t.exercicios || []).filter((e) => serieRecorde(e, t.id) >= 0).length;
  const prs = Math.min(b.maxRecordes, nPrs) * b.recorde;
  const intens = t.intensidade >= 8 ? b.intensidade : 0;
  const dur = t.duracao > 45 ? b.duracao : 0;
  const volume = soma((t.exercicios || []).flatMap((e) => e.series.filter((s) => s.feito).map((s) => s.kg * s.reps)));
  return { base, pote, prs, nPrs, intens, dur, total: base + prs + intens + dur, volume };
}

// ---------- Fichas e biblioteca de exercícios ----------
const IMG_EX_BASE = 'https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@f00c92c7dcf1216a928a52c3706c7ce8e2f71ed5/exercises/';
const imgEx = (id, k = 0) => `${IMG_EX_BASE}${encodeURIComponent(id)}/${k}.jpg`;
const nomeGrupo = (g) => (GRUPOS_EX.find((x) => x[0] === g) || [g, g === 'alongamento' ? 'Alongamento' : g])[1];
// Um exercício pelo id: primeiro a biblioteca em português, depois o catálogo completo (se já carregou)
function exInfo(id) {
  const e = EXERCICIOS.find((x) => x[0] === id);
  if (e) return { id, nome: e[1], grupo: e[2], equip: e[3], dicas: e[4], erro: e[5], pt: true };
  const c = (window.CATALOGO_EX || []).find((x) => x[0] === id);
  if (c) return { id, nome: c[1], grupo: c[2], equip: c[3], passos: c[4], nivel: c[5], pt: false };
  return null;
}
const exDoNome = (nome) => ALIAS_EX[String(nome || '').toLowerCase()] || null;
// Animação do movimento: as duas fotos (início e fim) alternando
function demoEx(id, cls = '') {
  if (!id) return `<div class="demo sem ${cls}">${ic('dumbbell')}</div>`;
  return `<div class="demo ${cls}"><img src="${imgEx(id, 0)}" alt="" loading="lazy" onerror="this.parentNode.classList.add('sem')"><img class="b" src="${imgEx(id, 1)}" alt="" loading="lazy" onerror="this.parentNode.classList.add('sem')"><span class="demo-ic">${ic('dumbbell')}</span></div>`;
}
function carregarCatalogo(cb) {
  if (window.CATALOGO_EX) return cb();
  const s = document.createElement('script');
  s.src = 'vendor/exercicios-catalogo.js';
  s.onload = cb; s.onerror = () => toast('Não deu para carregar o catálogo agora');
  document.head.appendChild(s);
}
const fichasIds = () => Object.keys(S.config.fichas || {});
// Tipo de treino: uma ficha sua (musculação) ou cardio
function tipoTreino(id) {
  const f = (S.config.fichas || {})[id];
  if (f) return { id, nome: f.titulo || 'Treino ' + id, sub: f.nome || '', icone: 'dumbbell', cardio: false, ficha: f };
  return TIPOS_TREINO.find((x) => x.id === id) || { id, nome: id, cardio: true, icone: 'run' };
}
function novoIdFicha() {
  const usados = new Set(fichasIds());
  for (const l of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') if (!usados.has(l)) return l;
  return 'F' + Date.now().toString(36);
}

function iniciarTreino(tipo) {
  const tt = tipoTreino(tipo);
  const ficha = S.config.fichas[tipo];
  const exercicios = ficha ? ficha.exercicios.map((e) => {
    const ult = ultimaSessaoEx(e.nome);
    const series = ult
      ? ult.series.map((s) => ({ kg: s.kg, reps: s.reps, feito: false }))
      : Array.from({ length: e.series }, () => ({ kg: e.carga, reps: e.reps, feito: false }));
    return { nome: e.nome, ex: e.ex || exDoNome(e.nome), descanso: e.descanso || 90, series };
  }) : [];
  S.treinoAtivo = { id: uid(), tipo, nome: tt.nome, sub: ficha ? ficha.nome : '', inicio: Date.now(), exercicios, distancia: '', notas: '' };
  salvar();
}

function finalizarTreino(t) {
  const iso = S.sim.data;
  t.data = iso;
  // limpa a flag de recorde e marca de novo comparando com o histórico
  (t.exercicios || []).forEach((e) => { const k = serieRecorde(e, t.id); e.series.forEach((s, i) => { s.pr = i === k; }); });
  const c = calcXpTreino(t);
  t.xp = c.total; t.volume = c.volume; t.prs = c.nPrs;
  S.treinos.push(t);
  addXp('t:' + t.id, iso, c.total, t.nome);
  const hid = t.tipo === 'surf' ? 'surf' : 'treino';
  if (habito(hid)) dia(iso).feitos[hid + ':0'] = t.id;
  const bau = rolarBau(t.nome, 't:' + t.id);
  const desafio = checarDesafio();
  salvar();
  return { c, bau, desafio };
}

// Treino rápido (pelo Hoje ou pelo simulador)
function treinoRapido(tipo) {
  const surf = tipo === 'surf';
  return finalizarTreino({ id: uid(), tipo: surf ? 'surf' : 'rapido', nome: surf ? 'Surf' : 'Treino rápido', sub: '', exercicios: [], duracao: surf ? 60 : 50, intensidade: 7 });
}

// Treino aleatório (só para o simulador)
function treinoAleatorio() {
  const tipo = proximaFicha();
  const ficha = S.config.fichas[tipo];
  if (!ficha) return treinoRapido('rapido');
  const exercicios = ficha.exercicios.map((e) => {
    const m = melhorAnterior(e.nome);
    let kg = m ? m.kg : e.carga;
    if (m && Math.random() < 0.25) kg += kg >= 20 ? 2.5 : 1;
    return { nome: e.nome, series: Array.from({ length: e.series }, (_, k) => ({ kg, reps: e.reps - (k === e.series - 1 && Math.random() < 0.5 ? 2 : 0), feito: true })) };
  });
  return finalizarTreino({ id: uid(), tipo, nome: tipoTreino(tipo).nome, sub: ficha.nome, exercicios, duracao: 35 + rand(35), intensidade: 5 + rand(5) });
}

/* ---------------------------------------------------------
   9. Simulador: fechar dia, pular dias, fechar quinzena
   --------------------------------------------------------- */
function fecharDia() {
  timersProntos(S.sim.data).forEach(([h, i]) => registrarParte(h, i)); // tempo acabou com o app fechado
  const iso = S.sim.data, d = dia(iso), q = S.quinzena;
  const w = diaSemana(iso), b = S.config.xpBonus;
  const res = { data: iso, msgs: [] };
  d.bom = diaBom(iso);
  d.fechado = true;
  res.bom = d.bom;
  checarDesafiosNoFechamento(iso, res);
  res.cont = contMinimos(iso);
  res.seq = sequencia(iso);
  if (d.bom && res.seq > 0 && res.seq % 7 === 0) {
    addXp(`s7:${iso}`, iso, b.sequencia7, '7 dias bons seguidos');
    res.msgs.push(`${res.seq} dias bons seguidos: +${b.sequencia7} XP`);
  }
  // Corte da meia-noite: fechando segunda (vira terça) ou quinta (vira sexta)
  if (w === 4) {
    const n = treinosEntre(somaDias(iso, -6), iso);
    if (n >= 3) { addXp(`w3:${iso}`, iso, b.semana3, '3 treinos na semana'); res.msgs.push(`${n} treinos na semana (sex a qui): +${b.semana3} XP`); }
  }
  if (w === 1 || w === 4) {
    const isoSaque = somaDias(iso, 1);
    const c = calcSemanal(q, isoSaque);
    if (c.valor > 0) q.liberacoes.push({ id: uid(), data: iso, tipo: w === 1 ? 'terca' : 'sexta', valor: c.valor, rotulo: w === 1 ? 'Corte de terça' : 'Corte de sexta' });
    res.semanal = { ...c, dia: w === 1 ? 'Terça' : 'Sexta' };
  }
  if (checarDesafio()) res.msgs.push('Desafio cumprido: ' + q.desafio.texto);
  res.xp = xpDoDia(iso);

  // avança a data
  const prox = somaDias(iso, 1);
  S.sim.data = prox;
  S.sim.periodo = 'manha';
  UI.periodoAba = null;
  if (prox > q.fim) {
    res.quinzena = fecharQuinzena();
    S.quinzena = abrirQuinzena(prox);
    reservarPoteQuinzena(S.quinzena);
    S.quinzena.saldoAnterior = res.quinzena.carry;
    S.quinzena.travadoAnterior = res.quinzena.travadoPassa; // continua travado e volta para os potes
    calcularPotes(S.quinzena);
    res.novaQuinzena = S.quinzena;
  }
  res.subidas = checarNivel();
  salvar();
  return res;
}

// Fecha a quinzena: tickets que sobraram viram disponível; o travado passa para a próxima quinzena
function fecharQuinzena() {
  const q = S.quinzena;
  // dias depois do último corte (a quinzena acabou no meio de uma janela): corte parcial agora
  if (![1, 4].includes(diaSemana(q.fim))) {
    const isoSaque = saqueDoDia(q.fim);
    const c = calcSemanal(q, isoSaque);
    if (c.valor > 0) q.liberacoes.push({ id: uid(), data: q.fim, tipo: diaSemana(isoSaque) === 2 ? 'terca' : 'sexta', valor: c.valor, rotulo: 'Corte do fim da quinzena' });
  }
  const t = ticketsInfo(q);
  // ticket liberado e não usado vira dinheiro livre (passa para a próxima como disponível)
  const sobra = Math.max(0, t.liberados - q.ticketsUsados) * S.config.delivery.ticket;
  const f = financas(q);
  // o travado é o resto exato (evita perder ou criar centavos ao arredondar)
  const carryExato = Math.round((f.disponivel + sobra) * 100) / 100;
  const usadosValor = Math.min(q.ticketsUsados, t.liberados) * S.config.delivery.ticket;
  const passaTravado = Math.max(0, Math.round((q.livre + q.saldoAnterior - q.sacado - f.descontos - usadosValor - carryExato) * 100) / 100);
  const bloqueado = somaBloqueio(q);
  q.fechada = true;
  const resumo = {
    inicio: q.inicio, fim: q.fim, tipo: q.tipo, livre: q.livre,
    liberado: f.liberado + sobra, sacado: q.sacado, travadoPassa: passaTravado, bloqueado, santos: santosFixo(q), gastos: f.gastos, xp: xpQuinzena(q),
    porCategoria: gastosPorCategoria(q),
    diasBons: intervalo(q.inicio, q.fim).filter(ehBom).length, dias: intervalo(q.inicio, q.fim).length,
    desafio: q.desafio.texto, desafioOk: q.desafio.concluido,
    carry: carryExato
  };
  S.historico.unshift(resumo);
  return resumo;
}

// Preenche o dia atual com um resultado aleatório (para testar rápido)
function preencherAleatorio() {
  const iso = S.sim.data, w = diaSemana(iso);
  const fimDeSemana = w === 0 || w === 6;
  const sorte = Math.random(); // dia bom, médio ou ruim
  const p = sorte < 0.55 ? 1 : sorte < 0.85 ? 0.8 : 0.5;
  minimos().forEach((h) => {
    if (habitoFeito(iso, h)) return;
    const fazer = Math.random() < p;
    h.partes.forEach((_, i) => { if (!parteFeita(iso, h, i) && (fazer || Math.random() < 0.3)) registrarParte(h, i); });
  });
  const chance = { sol: 0.5, tela: 0.4, natureza: fimDeSemana ? 0.4 : 0.1 };
  extras().forEach((h) => {
    if (h.especial || habitoFeito(iso, h)) return;
    if (Math.random() < (chance[h.id] ?? 0.2)) h.partes.forEach((_, i) => registrarParte(h, i));
  });
  if (!fimDeSemana && !habitoFeitoId(iso, 'treino') && Math.random() < 0.55) treinoAleatorio();
  if (fimDeSemana && habito('surf') && !habitoFeitoId(iso, 'surf') && Math.random() < 0.3) treinoRapido('surf');
  if (Math.random() < 0.1) registrarFastFood(25 + rand(30));
}

/* ---------------------------------------------------------
   10. Frase do dia
   --------------------------------------------------------- */
function fraseDoDia(iso) {
  const fs = S.config.frases;
  if (!fs.length) return null;
  let h = 0;
  for (const c of iso) h = (h * 31 + c.charCodeAt(0)) % 100003;
  return fs[h % fs.length];
}
const iniciais = (nome) => String(nome || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase();

/* ---------------------------------------------------------
   11. Componentes de interface: folhas, modais, toast, deslizar
   --------------------------------------------------------- */
function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  $('#toasts').appendChild(el);
  setTimeout(() => el.classList.add('sai'), 2400);
  setTimeout(() => el.remove(), 2900);
}

// Folha que sobe da parte de baixo
function abrirFolha(html, aoMontar) {
  fecharFolha(true);
  const ov = document.createElement('div');
  ov.className = 'overlay';
  ov.id = 'folha';
  ov.innerHTML = `<div class="sheet" role="dialog"><div class="grab"></div>${html}</div>`;
  ov.addEventListener('click', (e) => { if (e.target.closest('[data-fechar]')) fecharFolha(); });
  // toque fora: pointerdown e pointerup no fundo (no iPhone o click em div nem sempre chega)
  let foraDown = false;
  ov.addEventListener('pointerdown', (e) => { foraDown = e.target === ov; });
  ov.addEventListener('pointerup', (e) => { if (foraDown && e.target === ov) fecharFolha(); foraDown = false; });
  document.body.appendChild(ov);
  if (!FX.folhaAbrir(ov)) requestAnimationFrame(() => ov.classList.add('on'));
  montarArrastoFolha(ov);
  if (aoMontar) aoMontar(ov.querySelector('.sheet'));
}

// Arrastar a folha para baixo fecha. Começa só quando o conteúdo está no topo,
// para não brigar com a rolagem; o deslizar de confirmar e os campos ficam de fora.
function montarArrastoFolha(ov) {
  const sheet = ov.querySelector('.sheet');
  let g = null;
  const ignora = (t) => t.closest('.slide, input, textarea, select, button.slide-knob, [data-sem-arrasto]');
  const comeca = (y, alvo) => { g = ignora(alvo) ? null : { y0: y, y, t: performance.now(), v: 0, ativo: false, dy: 0 }; };
  const move = (y, e) => {
    if (!g) return;
    const d = y - g.y0, t = performance.now();
    g.v = (y - g.y) / Math.max(1, t - g.t); g.y = y; g.t = t;
    if (!g.ativo) {
      if (d > 6 && sheet.scrollTop <= 0) { g.ativo = true; sheet.style.transition = 'none'; }
      else if (Math.abs(d) > 6) { g = null; return; }
      else return;
    }
    if (e.cancelable) e.preventDefault();
    g.dy = Math.max(0, d) ;
    sheet.style.translate = `0 ${g.dy}px`;
  };
  const solta = () => {
    if (!g) return;
    const { ativo, dy, v } = g; g = null;
    if (!ativo) return;
    if (dy > Math.min(140, sheet.offsetHeight * 0.25) || v > 0.6) { sheet.style.transition = ''; fecharFolha(); return; }
    sheet.style.transition = 'translate .32s cubic-bezier(.2, .9, .3, 1)';
    sheet.style.translate = '0 0';
  };
  sheet.addEventListener('touchstart', (e) => comeca(e.touches[0].clientY, e.target), { passive: true });
  sheet.addEventListener('touchmove', (e) => move(e.touches[0].clientY, e), { passive: false });
  sheet.addEventListener('touchend', solta); sheet.addEventListener('touchcancel', solta);
  // mouse (computador); os ouvintes da janela saem junto com a folha
  const ac = new AbortController(); ov._ac = ac;
  sheet.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') comeca(e.clientY, e.target); });
  window.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && g) move(e.clientY, e); }, { signal: ac.signal });
  window.addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse') solta(); }, { signal: ac.signal });
}
function fecharFolha(imediato) {
  const ov = $('#folha');
  if (!ov) return;
  ov.id = '';
  if (ov._ac) ov._ac.abort();
  if (imediato) { ov.remove(); return; }
  const saindo = FX.folhaFechar(ov);
  if (saindo) { saindo.then(() => { ov.remove(); rodarFila(); }); return; }
  ov.classList.remove('on');
  setTimeout(() => { ov.remove(); rodarFila(); }, 260);
}

// Fila de modais (baú, nível, resumo do dia...) mostrados um depois do outro
const fila = [];
let modalAberto = false;
function rodarFila() {
  if (modalAberto || $('#folha') || !fila.length) return;
  const espera = FX.espera(); // deixa a animação de conquista terminar antes do próximo modal
  if (espera > 0) { clearTimeout(rodarFila.t); rodarFila.t = setTimeout(rodarFila, espera); return; }
  fila.shift()();
}
function abrirModal(html, classe = '', aoMontar) {
  modalAberto = true;
  const ov = document.createElement('div');
  ov.className = 'modal ' + classe;
  ov.innerHTML = html;
  ov.addEventListener('click', (e) => { if (e.target.closest('[data-fechar]')) fecharModal(ov); });
  document.body.appendChild(ov);
  if (!FX.modalAbrir(ov)) requestAnimationFrame(() => ov.classList.add('on'));
  if (aoMontar) aoMontar(ov);
}
function fecharModal(ov) {
  if (ov.fechando) return;
  ov.fechando = true;
  const pronto = () => { ov.remove(); modalAberto = false; render(); rodarFila(); };
  const saindo = FX.modalFechar(ov);
  if (saindo) { saindo.then(pronto); return; }
  ov.classList.remove('on');
  setTimeout(pronto, 240);
}

// Confirmação dentro do app (o confirm() do navegador não funciona em todo lugar)
function confirmar(msg, textoOk, aoConfirmar) {
  abrirModal(`
    <div class="modal-card">
      <h2 class="confirma">${esc(msg)}</h2>
      <div class="row2"><button class="btn ghost" data-fechar>Voltar</button><button class="btn danger" data-s="ok">${esc(textoOk)}</button></div>
    </div>`, '', (ov) => ov.querySelector('[data-s="ok"]').addEventListener('click', () => { fecharModal(ov); aoConfirmar(); }));
}

// Botão de deslizar para confirmar
function slideHtml(txt = 'Deslize para confirmar') {
  return `<div class="slide" data-slide><div class="slide-fill"></div><span class="slide-txt">${esc(txt)}</span><div class="slide-knob">${ic('arrow')}</div></div>`;
}
function montarSlide(raiz, aoConfirmar) {
  const el = raiz.querySelector('[data-slide]');
  if (!el) return;
  const knob = el.querySelector('.slide-knob'), fill = el.querySelector('.slide-fill');
  let x0 = null, dx = 0, max = 0, feito = false;
  const set = (v) => { knob.style.transform = `translateX(${v}px)`; fill.style.width = `${v + 28}px`; };
  knob.addEventListener('pointerdown', (e) => {
    if (feito) return;
    x0 = e.clientX; max = el.clientWidth - knob.offsetWidth - 8;
    knob.setPointerCapture(e.pointerId); el.classList.add('arrastando');
  });
  knob.addEventListener('pointermove', (e) => { if (x0 === null) return; dx = Math.max(0, Math.min(max, e.clientX - x0)); set(dx); });
  const solta = () => {
    if (x0 === null) return;
    x0 = null; el.classList.remove('arrastando');
    if (dx >= max * 0.85) { feito = true; set(max); el.classList.add('ok'); if (navigator.vibrate) navigator.vibrate(20); setTimeout(aoConfirmar, 140); }
    else { dx = 0; set(0); }
  };
  knob.addEventListener('pointerup', solta);
  knob.addEventListener('pointercancel', solta);
  // Acessibilidade: Enter no botão também confirma
  knob.tabIndex = 0;
  knob.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !feito) { feito = true; aoConfirmar(); } });
}

// Animação do XP subindo
function animarXp(antes, ganho) {
  if (UI.aba !== 'hoje' || ganho <= 0) return;
  const bar = $('#xpbar');
  if (bar) {
    const alvo = bar.style.width;
    bar.style.transition = 'none';
    bar.style.width = (antes.chave === nivelInfo(xpTotal()).chave ? antes.pct : 0) + '%';
    void bar.offsetWidth;
    bar.style.transition = '';
    requestAnimationFrame(() => { bar.style.width = alvo; });
  }
  const alvoNum = $('#xpnum');
  if (alvoNum) {
    const fim = nivelInfo(xpTotal());
    const ini = antes.chave === fim.chave ? antes.atual : 0;
    const t0 = performance.now();
    const passo = (t) => {
      const k = Math.min(1, (t - t0) / 700);
      alvoNum.textContent = `${num(ini + (fim.atual - ini) * k)} / ${num(fim.falta)} XP`;
      if (k < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  }
  const box = $('.level');
  if (box) {
    const f = document.createElement('div');
    f.className = 'xp-float';
    f.textContent = `+${ganho} XP`;
    box.appendChild(f);
    setTimeout(() => f.remove(), 1300);
  }
}

/* ---------------------------------------------------------
   12. Telas
   --------------------------------------------------------- */
// Tema claro/escuro (classe no body)
function aplicarTema() {
  const claro = S && S.config.tema === 'claro';
  document.body.classList.toggle('claro', claro);
  const m = document.querySelector('meta[name="theme-color"]');
  if (m) m.setAttribute('content', claro ? '#FFFFFF' : '#000000');
}

function render() {
  aplicarTema();
  renderSimBar();
  const telas = { hoje: renderHoje, treino: renderTreino, grana: renderGrana, progresso: renderProgresso, ajustes: renderAjustes, dieta: renderDieta };
  const view = $('#view');
  view.innerHTML = telas[UI.aba]();
  const logoEl = $('.appbar-logo');
  if (logoEl && logoEl.dataset.n !== String(S.config.logo || 6)) { logoEl.innerHTML = logoSvg(S.config.logo || 6, 30); logoEl.dataset.n = String(S.config.logo || 6); }
  const trocou = UI.ultimaAba !== UI.aba;
  if (trocou) { // entrada ao trocar de aba: cascata e progresso enchendo (ou fade simples sem Motion)
    if (!FX.entrarTela(view)) { view.classList.remove('entra'); void view.offsetWidth; view.classList.add('entra'); }
  }
  document.querySelectorAll('.nav button').forEach((b) => b.classList.toggle('on', b.dataset.aba === UI.aba || (UI.aba === 'ajustes' && b.dataset.aba === 'progresso')));
  FX.nav(UI.ultimaAba === undefined);
  UI.ultimaAba = UI.aba;
  if (UI.aba === 'hoje') { FX.chama(); FX.pet(); }
  const cb = document.querySelector('.caixa-valor');
  if (cb) { const atual = Number(cb.dataset.bloq); const visto = UI.bloqVisto ?? 0; if (visto !== atual) FX.contar(cb, visto, atual, brl, 0.9); UI.bloqVisto = atual; }
  renderDescanso();
}

// --- Barra do simulador ---
function renderSimBar() {
  const bar = $('#simbar');
  document.body.classList.toggle('teste', !!S.sim.teste);
  if (!S.sim.teste) { bar.innerHTML = ''; return; }
  const q = S.quinzena, iso = S.sim.data;
  const nDia = intervalo(q.inicio, iso).length, nTot = intervalo(q.inicio, q.fim).length;
  bar.innerHTML = `
    <div class="sim-info"><span class="sim-tag">Teste</span><b>${SEMANA_CURTA[diaSemana(iso)]} ${dataCurta(iso)}</b><span class="sim-q">dia ${nDia} de ${nTot}</span></div>
    <div class="sim-ctl">
      <div class="seg mini">${Object.keys(PERIODOS).map((p) => `<button data-a="periodo" data-p="${p}" class="${S.sim.periodo === p ? 'on' : ''}">${PERIODOS[p]}</button>`).join('')}</div>
      <button class="sim-btn pri" data-a="proximoDia">Próximo dia</button>
      <button class="sim-btn" data-a="pular7" title="Pular 7 dias">+7</button>
      <button class="sim-btn" data-a="reset" title="Resetar tudo" aria-label="Resetar tudo">${ic('reset')}</button>
    </div>`;
}

// --- Hoje ---
// Dieta: aba reservada, ainda em desenvolvimento
// ---------- Dieta: frutas da quinzena ----------
// q.frutas = { estoque: [{ id, nome, qtd }], plano: { 'AAAA-MM-DD': ['maca', 'banana'] } }
function frutasQ(q = S.quinzena) { q.frutas = q.frutas || { estoque: [], plano: {} }; return q.frutas; }
function frutaInfo(id) {
  const f = FRUTAS.find((x) => x.id === id);
  if (f) return { id, nome: f.nome, ben: f.ben };
  const p = frutasQ().estoque.find((x) => x.id === id);
  const h = habito('frutas');
  return p ? { id, nome: p.nome, ben: (h && h.motivos) || [] } : null;
}
const slotsFruta = () => { const h = habito('frutas'); return h ? h.partes.length : 2; };
// Fruta planejada para a parte i do dia (ou null)
function frutaDoDia(iso, i) { const pl = (S.quinzena.frutas || {}).plano || {}; const id = (pl[iso] || [])[i]; return id ? frutaInfo(id) : null; }
// Quantas de cada fruta já estão no plano
function usoFrutas(q = S.quinzena) { const u = {}; Object.values(frutasQ(q).plano).forEach((l) => l.forEach((id) => { if (id) u[id] = (u[id] || 0) + 1; })); return u; }
function comidasFrutas(q = S.quinzena) {
  const h = habito('frutas'), u = {}; if (!h) return u;
  Object.entries(frutasQ(q).plano).forEach(([iso, l]) => l.forEach((id, i) => { if (id && parteFeita(iso, h, i)) u[id] = (u[id] || 0) + 1; }));
  return u;
}
// Distribui o que sobrou no estoque pelos dias que faltam, variando (duas frutas diferentes no mesmo dia quando der)
function distribuirFrutas() {
  const q = S.quinzena, fr = frutasQ(q), h = habito('frutas'), n = slotsFruta();
  const ini = maxIso(S.sim.data, inicioUtil(q));
  const dias = intervalo(ini, q.fim);
  // limpa o plano futuro ainda não comido
  dias.forEach((d) => { const l = fr.plano[d] || []; fr.plano[d] = Array.from({ length: n }, (_, i) => (h && parteFeita(d, h, i) ? l[i] : null)); });
  const uso = usoFrutas(q);
  const resto = fr.estoque.map((e) => ({ id: e.id, sobra: Math.max(0, e.qtd - (uso[e.id] || 0)) })).filter((e) => e.sobra > 0);
  let colocadas = 0;
  dias.forEach((d) => {
    const ontem = fr.plano[somaDias(d, -1)] || [];
    for (let i = 0; i < n; i++) {
      if (fr.plano[d][i]) continue;
      const opc = resto.filter((e) => e.sobra > 0).sort((x, y) => y.sobra - x.sobra);
      if (!opc.length) return;
      // prefere uma fruta que não está hoje nem ontem; depois, só não repetir no mesmo dia
      const escolha = opc.find((e) => !fr.plano[d].includes(e.id) && !ontem.includes(e.id)) || opc.find((e) => !fr.plano[d].includes(e.id)) || opc[0];
      fr.plano[d][i] = escolha.id; escolha.sobra--; colocadas++;
    }
  });
  salvar();
  return colocadas;
}
function abrirEscolherFruta(iso, i) {
  const fr = frutasQ(), uso = usoFrutas(), atual = (fr.plano[iso] || [])[i];
  abrirFolha(`
    <div class="sheet-head"><span class="sheet-ic">${ic('apple')}</span><div><span class="eyebrow">${dataLonga(iso)} · fruta ${i + 1}</span><h3>Qual fruta?</h3></div></div>
    <div class="fr-escolha">${fr.estoque.map((e) => {
      const sobra = e.qtd - (uso[e.id] || 0) + (atual === e.id ? 1 : 0);
      return `<button class="chip ${atual === e.id ? 'on' : ''}" data-f="${esc(e.id)}" ${sobra <= 0 && atual !== e.id ? 'disabled' : ''}>${esc(e.nome)} <small>${Math.max(0, sobra)}</small></button>`;
    }).join('')}</div>
    ${fr.estoque.length ? '' : '<p class="nota">Cadastre as frutas da quinzena primeiro.</p>'}
    ${atual ? '<button class="btn ghost" data-f="">Deixar sem fruta definida</button>' : ''}`,
  (el) => el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-f]'); if (!b || b.disabled) return;
    fr.plano[iso] = fr.plano[iso] || Array(slotsFruta()).fill(null);
    fr.plano[iso][i] = b.dataset.f || null; salvar(); fecharFolha(); render();
  }));
}
function abrirAddFruta() {
  const fr = frutasQ(), tem = new Set(fr.estoque.map((e) => e.id));
  abrirFolha(`
    <div class="sheet-head"><span class="sheet-ic">${ic('apple')}</span><div><span class="eyebrow">Frutas da quinzena</span><h3>Adicionar fruta</h3></div></div>
    <div class="fr-escolha">${FRUTAS.filter((f) => !tem.has(f.id)).map((f) => `<button class="chip" data-f="${f.id}">${esc(f.nome)}</button>`).join('')}</div>
    <div class="nova-cat"><input type="text" maxlength="24" placeholder="Outra fruta" data-s="nome"><button class="btn dark" data-s="criar">Adicionar</button></div>`,
  (el) => {
    const add = (id, nome) => { fr.estoque.push({ id, nome, qtd: 4 }); salvar(); fecharFolha(); render(); toast(`${nome} na quinzena`); };
    el.querySelector('.fr-escolha').addEventListener('click', (e) => { const b = e.target.closest('[data-f]'); if (b) add(b.dataset.f, frutaInfo(b.dataset.f).nome); });
    el.querySelector('[data-s="criar"]').addEventListener('click', () => {
      const nome = el.querySelector('[data-s="nome"]').value.trim(); if (!nome) return toast('Escreva o nome da fruta');
      const conhecida = FRUTAS.find((f) => f.nome.toLowerCase() === nome.toLowerCase());
      add(conhecida ? conhecida.id : 'x-' + uid(), conhecida ? conhecida.nome : nome);
    });
  });
}

// ---------- Suplementos e remédios ----------
function supls() { S.config.suplementos = S.config.suplementos || []; return S.config.suplementos; }
const supTomado = (iso, id) => !!(diaLer(iso).sup || {})[id];
const doseTxt = (s) => `${s.qtd} ${s.unidade}${s.qtd > 1 && !/s$/.test(s.unidade) ? 's' : ''}`;
const diasRestam = (s) => (s.estoque === null || s.estoque === undefined ? null : Math.floor(s.estoque / Math.max(1, s.qtd)));
function tomarSup(id) {
  const s = supls().find((x) => x.id === id); if (!s) return;
  const d = dia(S.sim.data); d.sup = d.sup || {};
  const ctrl = s.estoque !== null && s.estoque !== undefined;
  if (d.sup[id]) { delete d.sup[id]; if (ctrl) s.estoque += s.qtd; }
  else { d.sup[id] = true; if (ctrl) s.estoque = Math.max(0, s.estoque - s.qtd); }
  salvar();
}
function abrirSup(id) {
  const s = supls().find((x) => x.id === id); if (!s) return;
  const tomado = supTomado(S.sim.data, id), dr = diasRestam(s);
  abrirFolha(`
    <div class="sheet-head"><span class="sheet-ic ${tomado ? 'done' : ''}">${ic('pill')}</span><div><span class="eyebrow">${s.tipo === 'remedio' ? 'Remédio' : 'Suplemento'} · ${esc(doseTxt(s))} · ${esc(s.quando || PERIODOS[s.periodo])}</span><h3>${esc(s.nome)}</h3></div></div>
    ${(s.ben || []).length ? `<ul class="motivos">${s.ben.map((m) => `<li>${ic('check')}<span>${esc(m)}</span></li>`).join('')}</ul>` : ''}
    ${s.cuidado ? `<div class="sup-cuidado">${ic('bolt')}<span>${esc(s.cuidado)}</span></div>` : ''}
    ${dr !== null ? `<p class="nota">${s.estoque} ${s.unidade}${s.estoque === 1 ? '' : 's'} no pote · dá para ${dr} dia${dr === 1 ? '' : 's'}${dr <= 7 ? ' · <b>hora de comprar mais</b>' : ''}</p>` : ''}
    <div class="row2"><button class="btn ghost" data-s="editar">Editar</button><button class="btn ${tomado ? 'ghost danger-tx' : 'dark'}" data-s="tomar">${tomado ? 'Desfazer' : 'Tomei'}</button></div>`,
  (el) => {
    el.querySelector('[data-s="tomar"]').addEventListener('click', () => { tomarSup(id); fecharFolha(); render(); if (!tomado) toast(`${s.nome}: tomado`); });
    el.querySelector('[data-s="editar"]').addEventListener('click', () => { fecharFolha(true); abrirEditarSup(id); });
  });
}
// Cadastro / edição
function abrirEditarSup(id) {
  const atual = id ? supls().find((x) => x.id === id) : null;
  const s = atual ? clone(atual) : { id: 'sup-' + uid(), nome: '', tipo: 'suplemento', qtd: 1, unidade: 'cápsula', periodo: 'tarde', quando: '', estoque: null, ben: [], cuidado: '' };
  abrirFolha(`
    <div class="sheet-head"><span class="sheet-ic">${ic('pill')}</span><div><span class="eyebrow">${atual ? 'Editar' : 'Novo'}</span><h3>${atual ? esc(atual.nome) : 'Suplemento ou remédio'}</h3></div></div>
    <input class="campo" type="text" maxlength="40" placeholder="Nome" value="${esc(s.nome)}" data-s="nome">
    <div class="seg" data-s="tipo">${[['suplemento', 'Suplemento'], ['remedio', 'Remédio']].map(([k, n]) => `<button class="${s.tipo === k ? 'on' : ''}" data-k="${k}">${n}</button>`).join('')}</div>
    <div class="fx-campos sup-campos">
      <label>Dose<input type="number" inputmode="numeric" min="1" value="${s.qtd}" data-s="qtd"></label>
      <label>Unidade<input type="text" maxlength="14" value="${esc(s.unidade)}" data-s="unidade"></label>
      <label>No pote<input type="number" inputmode="numeric" min="0" value="${s.estoque ?? ''}" placeholder="—" data-s="estoque"></label>
    </div>
    <div class="seg" data-s="periodo">${Object.keys(PERIODOS).map((k) => `<button class="${s.periodo === k ? 'on' : ''}" data-k="${k}">${PERIODOS[k]}</button>`).join('')}</div>
    <input class="campo" type="text" maxlength="40" placeholder="Quando (ex.: após o almoço)" value="${esc(s.quando || '')}" data-s="quando">
    <textarea class="campo" rows="4" placeholder="Benefícios (um por linha)" data-s="ben">${esc((s.ben || []).join('\n'))}</textarea>
    <input class="campo" type="text" maxlength="160" placeholder="Cuidado (opcional)" value="${esc(s.cuidado || '')}" data-s="cuidado">
    <div class="row2">${atual ? '<button class="btn ghost danger-tx" data-s="apagar">Apagar</button>' : '<button class="btn ghost" data-fechar>Cancelar</button>'}<button class="btn dark" data-s="salvar">Salvar</button></div>`,
  (el) => {
    ['tipo', 'periodo'].forEach((k) => el.querySelector(`[data-s="${k}"]`).addEventListener('click', (e) => {
      const b = e.target.closest('[data-k]'); if (!b) return; s[k] = b.dataset.k;
      el.querySelectorAll(`[data-s="${k}"] button`).forEach((x) => x.classList.toggle('on', x === b));
    }));
    el.querySelector('[data-s="salvar"]').addEventListener('click', () => {
      const v = (k) => el.querySelector(`[data-s="${k}"]`).value;
      s.nome = v('nome').trim(); if (!s.nome) return toast('Dê um nome');
      s.qtd = Math.max(1, Number(v('qtd')) || 1); s.unidade = v('unidade').trim() || 'dose';
      s.estoque = v('estoque') === '' ? null : Math.max(0, Number(v('estoque')) || 0);
      s.quando = v('quando').trim(); s.cuidado = v('cuidado').trim();
      s.ben = v('ben').split('\n').map((x) => x.trim()).filter(Boolean).slice(0, 8);
      const lista = supls(); const k = lista.findIndex((x) => x.id === s.id);
      if (k >= 0) lista[k] = s; else lista.push(s);
      salvar(); fecharFolha(); render(); toast(atual ? 'Salvo' : `${s.nome} cadastrado`);
    });
    const ap = el.querySelector('[data-s="apagar"]');
    if (ap) ap.addEventListener('click', () => { fecharFolha(); confirmar(`Apagar ${s.nome}?`, 'Apagar', () => { S.config.suplementos = supls().filter((x) => x.id !== s.id); salvar(); render(); }); });
  });
}
// Hoje: os do período da aba
function secaoSuplementos(iso, p) {
  const lista = supls().filter((s) => s.periodo === p);
  if (!supls().length) return '';
  const tomados = supls().filter((s) => supTomado(iso, s.id)).length;
  const linhas = lista.map((s) => {
    const t = supTomado(iso, s.id), dr = diasRestam(s);
    return `<button class="task mis sup ${t ? 'done' : ''}" data-a="verSup" data-id="${esc(s.id)}">
      <span class="task-ic">${ic('pill')}</span>
      <span class="task-tx"><small class="mis-rot">${esc(doseTxt(s))}${s.quando ? ' · ' + esc(s.quando) : ''}${dr !== null && dr <= 7 ? ` · acaba em ${dr} dia${dr === 1 ? '' : 's'}` : ''}</small><b>${esc(s.nome)}</b></span>
      ${t ? `<span class="task-ok">${ic('check')}</span>` : '<span class="task-xp sup-tag">tomar</span>'}
    </button>`;
  }).join('');
  return `
  <h3 class="sec">Suplementos <span class="sec-n">· ${tomados}/${supls().length} hoje</span></h3>
  <div class="tasks lista">${linhas || `<p class="vazio">Nada para ${PERIODOS[p].toLowerCase()}.</p>`}</div>`;
}
function htmlSuplementosDieta() {
  return supls().map((s) => {
    const dr = diasRestam(s);
    return `<button class="fr-item sup-item" data-a="editarSup" data-id="${esc(s.id)}">
      <span class="task-ic">${ic('pill')}</span>
      <span class="task-tx"><b>${esc(s.nome)}</b><small>${esc(doseTxt(s))} · ${PERIODOS[s.periodo]}${s.quando ? ` (${esc(s.quando)})` : ''}${dr !== null ? ` · ${dr} dia${dr === 1 ? '' : 's'} no pote` : ''}</small></span>
      ${dr !== null && dr <= 7 ? '<span class="sup-alerta">comprar</span>' : ic('next')}
    </button>`;
  }).join('');
}

function renderDieta() {
  const q = S.quinzena, fr = frutasQ(q), iso = S.sim.data, n = slotsFruta(), h = habito('frutas');
  const uso = usoFrutas(q), comidas = comidasFrutas(q);
  const total = soma(fr.estoque.map((e) => e.qtd)), planejadas = soma(Object.values(uso));
  const dias = intervalo(maxIso(inicioUtil(q), q.inicio), q.fim);
  const precisa = dias.filter((d) => d >= iso).length * n - soma(dias.filter((d) => d >= iso).map((d) => (fr.plano[d] || []).filter((x, i) => x && h && parteFeita(d, h, i)).length));
  const estoque = fr.estoque.map((e) => `
    <div class="fr-item">
      <span class="task-tx"><b>${esc(e.nome)}</b><small>${uso[e.id] || 0} no plano · ${comidas[e.id] || 0} comida${(comidas[e.id] || 0) === 1 ? '' : 's'}</small></span>
      <span class="stepper"><button data-a="frQtd" data-f="${esc(e.id)}" data-d="-1" aria-label="Menos">${ic('minus')}</button><b class="fr-qtd">${e.qtd}</b><button data-a="frQtd" data-f="${esc(e.id)}" data-d="1" aria-label="Mais">${ic('plus')}</button></span>
    </div>`).join('');
  const plano = dias.map((d) => {
    const l = fr.plano[d] || [];
    return `<div class="fr-dia ${d === iso ? 'hoje' : ''} ${d < iso ? 'passou' : ''}">
      <span class="fr-data"><b>${d === iso ? 'Hoje' : SEMANA_CURTA[diaSemana(d)]}</b><small>${dataCurta(d)}</small></span>
      ${Array.from({ length: n }, (_, i) => { const f = l[i] ? frutaInfo(l[i]) : null, feita = h && parteFeita(d, h, i); return `<button class="fr-slot ${f ? 'tem' : ''} ${feita ? 'feita' : ''}" data-a="frSlot" data-d="${d}" data-i="${i}" ${d < iso ? 'disabled' : ''}>${feita ? ic('check') : ''}${f ? esc(f.nome) : 'Escolher'}</button>`; }).join('')}
    </div>`;
  }).join('');
  return `
  <header class="page-head"><span class="eyebrow">${dataLonga(iso)}</span><h1>Dieta</h1></header>
  <h3 class="sec">Suplementos e remédios</h3>
  <section class="card list fr-lista">${htmlSuplementosDieta() || '<p class="vazio">Nada cadastrado.</p>'}
    <button class="link" data-a="novoSup">${ic('plus')} Adicionar suplemento ou remédio</button></section>
  <h3 class="sec">Frutas</h3>
  <section class="card fr-resumo">
    <div class="fr-num"><b>${total}</b><small>frutas na quinzena</small></div>
    <div class="fr-num"><b>${planejadas}</b><small>no plano</small></div>
    <div class="fr-num"><b>${Math.max(0, precisa)}</b><small>vagas até ${dataCurta(q.fim)}</small></div>
  </section>
  <h3 class="sec">Frutas da quinzena</h3>
  <section class="card list fr-lista">${estoque || '<p class="vazio">Cadastre o que você comprou para a quinzena.</p>'}
    <button class="link" data-a="frAdd">${ic('plus')} Adicionar fruta</button></section>
  ${fr.estoque.length ? `<button class="btn dark" data-a="frDistribuir">${ic('calendar')} Distribuir pelos dias</button>` : ''}
  <h3 class="sec">Plano · ${n} por dia</h3>
  <p class="nota">Toque num dia para escolher a fruta. No Hoje, a missão mostra o nome dela e os benefícios.</p>
  <section class="card fr-plano">${plano}</section>`;
}

// Desafios no Hoje: uma linha por desafio ativo, toque para marcar o dia
function secaoDesafios(iso) {
  const ativos = listaDesafios().filter((dz) => dz.status === 'ativo' && iso >= dz.inicio && iso <= fimDesafio(dz));
  const linhas = ativos.map((dz) => {
    const n = ticksDesafio(dz), feito = !!(dz.ticks || {})[iso];
    const dia = Math.min(dz.dias, intervalo(dz.inicio, iso).length);
    return `<button class="task mis dz ${feito ? 'done' : ''}" data-a="abrirDesafioDia" data-id="${dz.id}">
      <span class="task-ic">${ic('target')}</span>
      <span class="task-tx"><small class="mis-rot">Dia ${dia} de ${dz.dias} · ${n} marcado${n === 1 ? '' : 's'}</small><b>${esc(dz.nome)}</b>
        ${modeloDesafio(dz) ? `<small class="dz-melhora">${esc(melhoriaDia(dz, dia).t)}</small>` : ''}
        <span class="dz-bar"><i style="width:${((n / dz.dias) * 100).toFixed(1)}%"></i></span></span>
      ${feito ? `<span class="task-ok">${ic('check')}</span>` : `<span class="task-xp">+${dz.recompensa} XP</span>`}
    </button>`;
  }).join('');
  return `
  <h3 class="sec">Desafios<button class="sec-acao" data-a="abrirDesafios">${ic('plus')} Novo</button></h3>
  <div class="tasks lista desafios-lista">${linhas || `<button class="task mis add-bonus" data-a="abrirDesafios"><span class="task-ic">${ic('target')}</span><span class="task-tx"><b>Criar um desafio</b><small class="mis-rot">ex.: 21 dias sem açúcar</small></span></button>`}</div>`;
}

// Dia limpo marcado: mostra o que melhorou hoje e o que vem amanhã
function modalDiaLimpo(dz) {
  const m = modeloDesafio(dz), n = ticksDesafio(dz);
  const completo = dz.status === 'concluido';
  abrirModal(`
    <div class="modal-card center dz-modal">
      <span class="eyebrow">${esc(dz.nome)}</span>
      <h2 class="big">${completo ? `${dz.dias} dias limpo` : `Dia ${n} limpo`}</h2>
      <div class="dz-dias">${Array.from({ length: dz.dias }, (_, k) => `<i class="${k < n ? 'on' : ''}"></i>`).join('')}</div>
      <p class="dz-hoje">${esc(melhoriaDia(dz, n).t)}</p>
      <ul class="motivos dz-lista">${melhoriaDia(dz, n).itens.map((x) => `<li>${ic('check')}<span>${esc(x)}</span></li>`).join('')}</ul>
      ${!completo && n < dz.dias ? `<p class="muted dz-amanha"><b>Amanhã:</b> ${esc(melhoriaDia(dz, n + 1).t)}</p>` : ''}
      ${completo && dz.pago ? `<p class="muted">+${dz.pago} XP</p>` : ''}
      <p class="nota dz-apoio">${esc(m.apoio)}</p>
      <button class="btn" data-fechar>Mais um dia</button>
    </div>`, '', (ov) => { const c = ov.querySelector('.dz-dias'); if (c) FX.anim(c.querySelectorAll('i.on'), { scale: [0.4, 1.2, 1], opacity: [0, 1] }, { duration: 0.5, delay: (i) => i * 0.04 }); });
}

function marcarDesafio(id, origem) { acoes._marcarDesafio(id, origem); }

// Folha do dia: benefícios de hoje e deslizar para marcar
function abrirDesafioDia(id) {
  const dz = listaDesafios().find((x) => x.id === id), iso = S.sim.data; if (!dz) return;
  const feito = !!(dz.ticks || {})[iso];
  const diaN = Math.min(dz.dias, intervalo(dz.inicio, iso).length);
  const m = modeloDesafio(dz), mel = m ? melhoriaDia(dz, feito ? ticksDesafio(dz) : ticksDesafio(dz) + 1) : null;
  abrirFolha(`
    <div class="sheet-head"><span class="sheet-ic ${feito ? 'done' : ''}">${ic('target')}</span><div><span class="eyebrow">Dia ${diaN} de ${dz.dias} · +${dz.recompensa} XP ao completar</span><h3>${esc(dz.nome)}</h3></div></div>
    <div class="dz-dias esq">${Array.from({ length: dz.dias }, (_, k) => `<i class="${k < ticksDesafio(dz) ? 'on' : ''}"></i>`).join('')}</div>
    ${mel ? `<span class="eyebrow">${feito ? 'Hoje você ganhou' : 'Passando mais este dia'}</span><p class="dz-hoje esq">${esc(mel.t)}</p>
    <ul class="motivos">${mel.itens.map((x) => `<li>${ic('check')}<span>${esc(x)}</span></li>`).join('')}</ul>
    <p class="nota">${esc(m.apoio)}</p>` : ''}
    ${feito ? `<p class="nota">Dia marcado. Volte amanhã.</p><button class="btn ghost danger-tx" data-s="desfazer">Desmarcar hoje</button>`
      : slideHtml(m ? 'Deslize: mais um dia limpo' : 'Deslize para marcar hoje')}`,
  (el) => {
    const des = el.querySelector('[data-s="desfazer"]');
    if (des) des.addEventListener('click', () => { tickDesafio(id); fecharFolha(); render(); });
    else montarSlide(el, () => { fecharFolha(true); marcarDesafio(id, null); });
  });
}

// Folha: criar desafio + lista dos que já passaram
function abrirDesafios() {
  let dias = 7;
  const p = poteD();
  const info = () => {
    const r = recompensaPrevista(dias);
    return `<div class="rumo dz-rec"><div class="rumo-top"><b class="rumo-xp">+${r} XP</b><span class="rumo-alvo">ao completar</span></div>
      <small>${cfgDesafios().xpPorDia} XP por dia. Marque todo dia: pulou um, o desafio quebra.</small></div>`;
  };
  const hist = listaDesafios().filter((dz) => dz.status !== 'ativo').slice(0, 8).map((dz) => `<div class="hist"><span class="hist-ic">${ic(dz.status === 'concluido' ? 'trophy' : 'x')}</span><span class="task-tx"><b>${esc(dz.nome)}</b><small>${dz.dias} dias · ${dz.status === 'concluido' ? `completo · +${dz.pago || 0} XP` : `quebrou no dia ${ticksDesafio(dz) + 1}`}</small></span></div>`).join('');
  const ativos = listaDesafios().filter((dz) => dz.status === 'ativo').map((dz) => `<div class="hist"><span class="hist-ic">${ic('target')}</span><span class="task-tx"><b>${esc(dz.nome)}</b><small>${ticksDesafio(dz)} de ${dz.dias} dias · até ${dataCurta(fimDesafio(dz))}</small></span><button class="icon-sm" data-s="desistir" data-id="${dz.id}" aria-label="Desistir">${ic('trash')}</button></div>`).join('');
  abrirFolha(`
    <div class="sheet-head"><span class="sheet-ic">${ic('target')}</span><div><span class="eyebrow">Começa hoje</span><h3>Novo desafio</h3></div></div>
    <input class="campo" type="text" maxlength="40" placeholder="O que você vai fazer? Ex.: sem açúcar, ler 10 páginas" data-s="nome">
    <div class="chips" data-s="modelos">${MODELOS_DESAFIO.map((m) => `<button class="chip" data-m="${m.id}">${esc(m.nome)} · ${m.dias} dias</button>`).join('')}</div>
    <span class="eyebrow">Por quantos dias</span>
    <div class="chips" data-s="dias">${[3, 7, 14, 21, 30].map((v) => `<button class="chip ${v === dias ? 'on' : ''}" data-v="${v}">${v}</button>`).join('')}<input class="chip-in" type="number" inputmode="numeric" min="1" max="365" placeholder="Outro"></div>
    <div data-s="info">${info()}</div>
    <button class="btn dark" data-s="criar">Começar desafio</button>
    ${ativos ? `<span class="eyebrow">Em andamento</span><section class="card list dz-hist">${ativos}</section>` : ''}
    ${hist ? `<span class="eyebrow">Anteriores</span><section class="card list dz-hist">${hist}</section>` : ''}`,
  (el) => {
    const up = () => { el.querySelector('[data-s="info"]').innerHTML = info(); };
    el.querySelector('[data-s="dias"]').addEventListener('click', (e) => {
      const b = e.target.closest('[data-v]'); if (!b) return;
      dias = Number(b.dataset.v); el.querySelector('.chip-in').value = '';
      el.querySelectorAll('[data-s="dias"] .chip').forEach((c) => c.classList.toggle('on', c === b)); up();
    });
    el.querySelector('.chip-in').addEventListener('input', (e) => { const v = Math.round(Number(e.target.value)); if (v >= 1) { dias = Math.min(365, v); el.querySelectorAll('[data-s="dias"] .chip').forEach((c) => c.classList.remove('on')); up(); } });
    let modelo = null;
    el.querySelector('[data-s="modelos"]').addEventListener('click', (e) => {
      const b = e.target.closest('[data-m]'); if (!b) return;
      const m = MODELOS_DESAFIO.find((x) => x.id === b.dataset.m);
      modelo = m.id; dias = m.dias; el.querySelector('[data-s="nome"]').value = m.nome;
      el.querySelectorAll('[data-s="modelos"] .chip').forEach((c) => c.classList.toggle('on', c === b));
      el.querySelectorAll('[data-s="dias"] .chip').forEach((c) => c.classList.toggle('on', Number(c.dataset.v) === dias)); up();
    });
    el.querySelector('[data-s="criar"]').addEventListener('click', () => {
      const nome = el.querySelector('[data-s="nome"]').value.trim();
      if (!nome) return toast('Diga o que você vai fazer');
      const m = modelo && MODELOS_DESAFIO.find((x) => x.id === modelo);
      criarDesafio(nome, dias, m && nome === m.nome ? modelo : null); fecharFolha(); render();
      toast(`Desafio de ${dias} dias começou. Marque hoje!`);
    });
    el.querySelectorAll('[data-s="desistir"]').forEach((b) => b.addEventListener('click', () => {
      const dz = listaDesafios().find((x) => x.id === b.dataset.id);
      fecharFolha();
      confirmar(`Desistir de "${dz.nome}"? Não paga XP.`, 'Desistir', () => { dz.status = 'falhou'; dz.fim = S.sim.data; salvar(); render(); });
    }));
  });
}

function renderHoje() {
  const iso = S.sim.data, n = nivelInfo(xpTotal()), seq = sequencia(iso);
  const cont = contMinimos(iso), tot = minimos().length, bom = diaBom(iso);
  const p = UI.periodoAba || S.sim.periodo;
  const f = financas();
  const q = S.quinzena;
  const pet = S.config.pet || {};
  const h0 = S.sim.teste ? { manha: 9, tarde: 14, noite: 20 }[S.sim.periodo] : new Date().getHours();
  const saudacao = h0 < 12 ? 'Bom dia' : h0 < 18 ? 'Boa tarde' : 'Boa noite';

  // Linha de missão: card simples (rótulo pequeno, nome, XP à direita)
  const linha = ({ h, i, pt }) => {
    const feito = parteFeita(iso, h, i);
    const multi = h.partes.length > 1;
    const xp = h.especial ? h.xp : parteXp(h, i);
    const rotulo = multi ? `${h.nome} · ${i + 1} de ${h.partes.length}` : h.id === 'dormir' ? `até ${S.config.horaDormir}` : h.tipo === 'extra' ? '' : PERIODOS[h.partes[i].periodo] || '';
    return `
      <button class="task mis ${feito ? 'done' : ''} ${h.tipo}" data-a="tarefa" data-h="${h.id}" data-i="${i}">
        <span class="task-ic">${ic(h.icone)}</span>
        <span class="task-tx">${rotulo ? `<small class="mis-rot">${esc(rotulo)}</small>` : ''}<b>${esc((h.id === 'frutas' && frutaDoDia(iso, i) || {}).nome || pt.rotulo || h.nome)}</b></span>
        ${feito ? `<span class="task-ok">${ic('check')}</span>`
          : timerDe(iso, h, i) ? `<span class="task-timer" data-timer="${chaveParte(h, i)}">${fmtTempo(Math.max(0, restanteMs(iso, h, i)))}</span>`
          : `<span class="task-xp">${duracaoParte(h, i) ? `<i class="dur">${duracaoParte(h, i) >= 60 ? duracaoParte(h, i) / 60 + 'h' : duracaoParte(h, i) + 'min'}</i>` : ''}+${xp}${h.especial ? '+' : ''} XP</span>`}
      </button>`;
  };
  const obrigacoes = tarefasDoPeriodo(p).filter((t) => t.h.tipo === 'minimo');
  const bonus = extras().flatMap((h) => h.partes.map((pt, i) => ({ h, i, pt })));
  const bonusFeitos = bonus.filter((t) => parteFeita(iso, t.h, t.i)).length;

  const tarefaFixos = iso === q.inicio ? `
      <button class="task mis pagamento ${q.fixosOk ? 'done' : ''}" data-a="abrirFixos">
        <span class="task-ic">${ic('calendar')}</span>
        <span class="task-tx"><small class="mis-rot">Dia de pagamento</small><b>Custos fixos</b></span>
        ${q.fixosOk ? `<span class="task-ok">${ic('check')}</span>` : '<span class="task-xp hoje">Hoje</span>'}
      </button>` : '';

  const saqueValor = f.sacouHoje || f.valorSaque;
  const saqueRot = f.hojeSaque ? (f.sacouHoje ? 'Sacado hoje' : f.manha.ok ? 'Saque hoje' : 'Feche a manhã') : `Saque ${SEMANA_CURTA[diaSemana(f.dataSaque)]}`;

  return `
  <header class="ola">
    <div class="ola-tx">
      <h1>${saudacao}, ${esc(S.config.nome)}</h1>
      <p>${dataLonga(iso)}</p>
    </div>
    <button class="avatar-pet" data-a="pet" aria-label="${esc(pet.nome || 'João Frango')}">
      ${pet.imagem ? `<img src="${pet.imagem}" alt="">` : logoSvg(S.config.logo || 6, 52)}
      <span class="pet-fala" hidden></span>
    </button>
  </header>

  <div class="tiles tres">
    <div class="tile"><b>${cont}<small>/${tot}</small></b><span>Missões</span></div>
    <div class="tile escuro"><b>${ic('star')} <span id="xphoje">${num(xpDoDia(iso))}</span></b><span>XP hoje</span></div>
    <div class="tile"><b>${seq}<small> ${seq === 1 ? 'dia' : 'dias'}</small></b><span>Recorde ${maiorSequencia()}</span></div>
  </div>


  <div class="filtros" aria-label="Missões por período">${Object.keys(PERIODOS).map((k) => {
    const lista = tarefasDoPeriodo(k).filter((t) => t.h.tipo === 'minimo');
    const feitas = lista.filter((t) => parteFeita(iso, t.h, t.i)).length;
    return `<button class="${k === p ? 'on' : ''} ${lista.length && feitas === lista.length ? 'completo' : ''}" data-a="abaPeriodo" data-p="${k}">${PERIODOS[k]} <span class="tab-n">${feitas}/${lista.length}</span></button>`;
  }).join('')}</div>
  <div class="tasks obrigacoes lista">${tarefaFixos}${obrigacoes.map(linha).join('') || '<p class="vazio">Nada neste período.</p>'}</div>


  ${secaoSuplementos(iso, p)}

  ${secaoDesafios(iso)}

  <h3 class="sec">Bônus ${bonusFeitos ? `<span class="sec-n">· ${bonusFeitos} hoje</span>` : ''}</h3>
  <div class="tasks bonus lista">${bonus.map(linha).join('')}
    <button class="task mis add-bonus" data-a="novoBonus"><span class="task-ic">${ic('plus')}</span><span class="task-tx"><b>Adicionar bônus</b></span></button>
  </div>

  <button class="linha-cfg" data-a="danos"><span class="task-ic">${ic('heart')}</span><span class="task-tx"><b>Danos</b><small>${TIPOS_DANO.map((t) => { const s = statusDano(t.id); return `${t.nome} ${s.n}/${s.meta}`; }).join(' · ')}${f.tickets.disponiveis ? ` · ${f.tickets.disponiveis} ticket` : ''}</small></span>${ic('next')}</button>`;
}

// ---------- Missões com tempo (ex.: 1h sem celular) ----------
// Deslizar grava a hora de início no estado do dia (vai para o Supabase junto com o resto).
// A missão conclui sozinha quando o tempo acaba, mesmo com o app fechado.
const duracaoParte = (h, i) => (h && h.partes[i] && Number(h.partes[i].duracaoMin)) || 0;
function timerDe(iso, h, i) { const d = diaLer(iso); return d.timers ? d.timers[chaveParte(h, i)] : null; }
function restanteMs(iso, h, i) { const t = timerDe(iso, h, i); return t ? t.inicio + duracaoParte(h, i) * 60000 - Date.now() : null; }
const horaMin = (ms) => new Date(ms).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
function iniciarTimer(h, i) { const d = dia(S.sim.data); d.timers = d.timers || {}; const inicio = Date.now(); d.timers[chaveParte(h, i)] = { inicio }; salvar(); agendarAviso(h, i, inicio + duracaoParte(h, i) * 60000); }
function cancelarTimer(h, i) { const d = dia(S.sim.data); if (d.timers) delete d.timers[chaveParte(h, i)]; salvar(); cancelarAviso(h, i); }

// Notificação push quando o tempo acaba com o app fechado (só na Vercel).
// O servidor guarda o aviso no Supabase e um cron de lá dispara na hora certa.
// No iPhone precisa do app instalado na tela de início (iOS 16.4+).
const pushOk = () => location.protocol === 'https:' && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const idAviso = (h, i) => `${S.sim.data}:${chaveParte(h, i)}`;
function apiPush(corpo) {
  return fetch('/api/push', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) });
}
// Chame direto num toque (o iPhone só mostra o pedido de permissão assim)
function pedirPermissaoPush() {
  if (!pushOk() || Notification.permission !== 'default') return Promise.resolve(pushOk() ? Notification.permission : 'denied');
  try { return Promise.resolve(Notification.requestPermission()); } catch (e) { return Promise.resolve('denied'); }
}
let pushInscrito = null;
function inscreverPush() {
  if (!pushOk() || Notification.permission !== 'granted') return Promise.resolve(false);
  if (pushInscrito) return pushInscrito;
  pushInscrito = (async () => {
    const reg = await navigator.serviceWorker.ready;
    const { chave } = await (await fetch('/api/push', { credentials: 'same-origin', cache: 'no-store' })).json();
    let sub = await reg.pushManager.getSubscription();
    const atual = sub && sub.options && sub.options.applicationServerKey;
    if (sub && atual && btoa(String.fromCharCode(...new Uint8Array(atual))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') !== chave) { await sub.unsubscribe(); sub = null; }
    if (!sub) {
      const bin = atob(chave.replace(/-/g, '+').replace(/_/g, '/'));
      sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: Uint8Array.from(bin, (c) => c.charCodeAt(0)) });
    }
    const r = await apiPush({ acao: 'inscrever', inscricao: sub.toJSON() });
    return r.ok;
  })().catch((e) => { console.warn('push', e); pushInscrito = null; return false; });
  return pushInscrito;
}
function agendarAviso(h, i, quando) {
  if (!pushOk() || !NUVEM.ativo) return;
  const pt = h.partes[i];
  pedirPermissaoPush().then((p) => {
    if (p !== 'granted') return;
    inscreverPush();
    apiPush({ acao: 'agendar', id: idAviso(h, i), quando, titulo: `${pt.rotulo || h.nome}: tempo acabou!`, corpo: `Missão concluída. +${parteXp(h, i)} XP` }).catch(() => {});
  });
}
function cancelarAviso(h, i) {
  if (pushOk() && NUVEM.ativo) apiPush({ acao: 'cancelar', id: idAviso(h, i) }).catch(() => {});
}
// Missões do dia cujo tempo já acabou e ainda não foram concluídas
function timersProntos(iso) {
  const d = S.dias[iso];
  if (!d || !d.timers) return [];
  return Object.entries(d.timers).map(([k, t]) => {
    const [hid, i] = k.split(':'); const h = habito(hid);
    return h && !parteFeita(iso, h, Number(i)) && Date.now() >= t.inicio + duracaoParte(h, Number(i)) * 60000 ? [h, Number(i)] : null;
  }).filter(Boolean);
}
// Aviso sonoro quando uma missão com tempo termina (sons/um-dia.mp3).
// iPhone só deixa tocar som depois de um toque na tela: o primeiro toque "destrava"
// o player (toca mudo e pausa) e daí em diante ele pode tocar sozinho.
// O mp3 vira um blob na memória (evita pedidos parciais do Safari e funciona offline).
const SOM = { el: null, pronto: false, tocando: false };
function somEl() {
  if (SOM.el) return SOM.el;
  SOM.el = new Audio(); SOM.el.preload = 'auto';
  SOM.el.addEventListener('ended', () => { SOM.tocando = false; });
  fetch('sons/um-dia.mp3').then((r) => r.blob()).then((b) => { SOM.el.src = URL.createObjectURL(b); })
    .catch(() => { SOM.el.src = 'sons/um-dia.mp3'; });
  return SOM.el;
}
function destravarSom() {
  if (SOM.pronto || SOM.tocando) return;
  const a = somEl(); if (!a.src) return;
  a.muted = true;
  const p = a.play();
  if (p && p.then) p.then(() => { if (!SOM.tocando) { a.pause(); a.currentTime = 0; } a.muted = false; SOM.pronto = true; }).catch(() => { a.muted = false; });
}
function tocarAviso() {
  const a = somEl(); if (!a.src) return;
  a.muted = false; a.currentTime = 0; SOM.tocando = true;
  const p = a.play(); if (p && p.catch) p.catch(() => { SOM.tocando = false; });
}
// Qualquer toque destrava o som; se o aviso estiver tocando, um toque para a música
document.addEventListener('pointerdown', () => {
  if (SOM.tocando && SOM.el && SOM.el.currentTime > 1) { SOM.el.pause(); SOM.tocando = false; return; }
  destravarSom();
}, true);
somEl();

function concluirTempo(h, i) {
  tocarAviso();
  if (document.visibilityState === 'visible') cancelarAviso(h, i); // app aberto: o som já avisa
  if (telaLivre() && UI.aba === 'hoje') { confirmarTarefa(h, i); toast(`${h.partes[i].rotulo || h.nome}: concluída!`); return; }
  const r = registrarParte(h, i);
  if (r.bau !== null && r.bau !== undefined) fila.push(() => modalBau(r.bau));
  const sub = checarNivel(); if (sub.length) fila.push(() => modalNivel(sub));
  toast(`${h.partes[i].rotulo || h.nome}: concluída! +${r.ganho} XP`);
  if (telaLivre()) { render(); rodarFila(); }
}

function abrirTarefaTempo(h, i) {
  const iso = S.sim.data, pt = h.partes[i], min = duracaoParte(h, i), t = timerDe(iso, h, i), xp = parteXp(h, i);
  if (!t) {
    return abrirFolha(`
      <div class="sheet-head"><span class="sheet-ic">${ic(h.icone)}</span><div><span class="eyebrow">Missão com tempo · ${min} min</span><h3>${esc(pt.rotulo || h.nome)}</h3></div></div>
      <ul class="motivos">${h.motivos.map((m) => `<li>${ic('check')}<span>${esc(m)}</span></li>`).join('')}</ul>
      ${rumoHtml(xp)}
      <div class="stats3 dois">
        <div><span class="eyebrow">Duração</span><b>${min} min</b></div>
        <div><span class="eyebrow">Termina</span><b>${horaMin(Date.now() + min * 60000)}</b></div>
      </div>
      <p class="nota">O app marca a hora de início e conclui sozinho quando o tempo acabar, mesmo fechado. Com o app aberto toca um som; fechado, chega uma notificação.</p>
      ${slideHtml('Deslize para começar')}`,
    (el) => montarSlide(el, () => {
      destravarSom(); iniciarTimer(h, i); fecharFolha(); render();
      toast(`Valendo! Termina às ${horaMin(Date.now() + min * 60000)}`);
    }));
  }
  const fim = t.inicio + min * 60000;
  abrirFolha(`
    <div class="sheet-head"><span class="sheet-ic">${ic(h.icone)}</span><div><span class="eyebrow">Em andamento</span><h3>${esc(pt.rotulo || h.nome)}</h3></div></div>
    <div class="timer-grande" data-timer="${chaveParte(h, i)}">${fmtTempo(Math.max(0, fim - Date.now()))}</div>
    <p class="nota center">Começou às ${horaMin(t.inicio)} · termina às ${horaMin(fim)} · +${xp} XP</p>
    ${S.sim.teste ? '<button class="btn" data-s="agora">Concluir agora (teste)</button>' : ''}
    <button class="btn ghost danger-tx" data-s="desistir">Desistir</button>`,
  (el) => {
    const ag = el.querySelector('[data-s="agora"]');
    if (ag) ag.addEventListener('click', () => { tocarAviso(); cancelarAviso(h, i); confirmarTarefa(h, i); });
    el.querySelector('[data-s="desistir"]').addEventListener('click', () => {
      fecharFolha();
      confirmar('Desistir agora? O tempo é zerado e a missão volta a ficar pendente.', 'Desistir', () => { cancelarTimer(h, i); render(); });
    });
  });
}

// --- Folha de registro de tarefa ---
function abrirTarefa(hid, i) {
  const h = habito(hid), iso = S.sim.data;
  if (!h) return;
  if (h.especial) return abrirEspecial(h);
  if (duracaoParte(h, i) && !parteFeita(iso, h, i)) return abrirTarefaTempo(h, i);
  const pt = h.partes[i];
  if (parteFeita(iso, h, i)) {
    return abrirFolha(`
      <div class="sheet-head"><span class="sheet-ic done">${ic(h.icone)}</span><div><span class="eyebrow">Feito hoje</span><h3>${esc(pt.rotulo || h.nome)}</h3></div></div>
      <p class="muted">Marcou sem querer? Desfazer tira o XP${h.tipo === 'extra' ? ' e o baú' : ''} desta tarefa.</p>
      <div class="row2"><button class="btn ghost" data-fechar>Manter</button><button class="btn danger" data-s="desfazer">Desfazer</button></div>`,
    (el) => el.querySelector('[data-s="desfazer"]').addEventListener('click', () => { desfazerParte(h, i); fecharFolha(); render(); }));
  }
  const xp = parteXp(h, i);
  const fruta = h.id === 'frutas' ? frutaDoDia(iso, i) : null;
  const motivos = fruta ? fruta.ben : h.motivos;
  const viraBom = h.tipo === 'minimo' && !diaBom(iso) && minimos().every((m) => m === h ? partesFeitas(iso, m) === h.partes.length - 1 : habitoFeito(iso, m));
  const multi = h.partes.length > 1 ? `<span class="pill">${h.partes.length > 1 ? `${partesFeitas(iso, h) + 1} de ${h.partes.length}` : ''}</span>` : '';

  abrirFolha(`
    <div class="sheet-head"><span class="sheet-ic">${ic(h.icone)}</span>
      <div><span class="eyebrow">${h.tipo === 'minimo' ? 'Mínimo do dia bom' : 'Extra'}</span><h3>${esc(fruta ? fruta.nome : pt.rotulo || h.nome)}</h3></div>${multi}</div>
    <ul class="motivos">${motivos.map((m) => `<li>${ic('check')}<span>${esc(m)}</span></li>`).join('')}</ul>
    ${rumoHtml(xp)}
    ${viraBom || (h.tipo === 'extra' && !dia(iso).bauRef) ? `<p class="nota">${viraBom ? `<b>Esse fecha o dia bom: +${S.config.xpDiaBom} XP.</b>` : ''}${h.tipo === 'extra' && !dia(iso).bauRef ? `${viraBom ? '<br>' : ''}Primeiro bônus do dia: abre o baú do dia.` : ''}</p>` : ''}
    ${slideHtml()}`,
  (el) => montarSlide(el, () => confirmarTarefa(h, i)));
}

function confirmarTarefa(h, i) {
  const iso = S.sim.data;
  const antes = nivelInfo(xpTotal());
  const linha = document.querySelector(`.task[data-h="${h.id}"][data-i="${i}"]`);
  const origem = linha ? linha.getBoundingClientRect() : null;
  const habitoAntes = habitoFeito(iso, h), bomAntes = diaBom(iso);
  const r = registrarParte(h, i);
  if (r.bau !== null && r.bau !== undefined) fila.push(() => modalBau(r.bau));
  const sub = checarNivel();
  if (sub.length) fila.push(() => modalNivel(sub));
  if (r.desafio) toast('Desafio da quinzena cumprido!');
  fecharFolha();
  render();
  celebrarXp({ h: h.id, i, origem, ganho: r.ganho, antes, habitoCompletou: !habitoAntes && habitoFeito(iso, h), virouDiaBom: !bomAntes && diaBom(iso) });
}

// Anima o ganho de XP (Motion); sem Motion, usa a animação simples
function celebrarXp(o) {
  const ok = UI.aba === 'hoje' && FX.tarefaFeita({ ...o, depois: nivelInfo(xpTotal()), formatoXp: (v, falta) => `${num(v)} / ${num(falta)} XP` });
  if (!ok) animarXp(o.antes, o.ganho);
}

// XP da missão e a barra até o próximo dinheiro liberado.
// Em vez de "vale R$0,39", mostra o bloco de R$ que você está enchendo e quanto esta missão empurra.
function rumoHtml(xp) {
  const q = S.quinzena, r = taxaXp(q);
  const cheio = liberadoXp(q) >= capPote(q, 'xp');
  if (cheio) return `<div class="rumo cheio"><div class="rumo-top"><b class="rumo-xp">+${xp} XP</b><span>Pote de XP da quinzena cheio · conta para o nível</span></div></div>`;
  const ja = xpQuinzena(q) % r.xp, depois = ja + xp;
  const blocos = Math.floor(depois / r.xp);
  const libera = Math.min(capPote(q, 'xp') - liberadoXp(q), blocos * r.valor);
  const pctJa = (ja / r.xp) * 100, pctEssa = Math.min(100, depois / r.xp * 100) - pctJa;
  const falta = r.xp - (depois % r.xp);
  return `<div class="rumo ${blocos ? 'libera' : ''}">
      <div class="rumo-top"><b class="rumo-xp">+${xp} XP</b><span class="rumo-alvo">${blocos ? `Libera ${brl(libera)}` : `Rumo a ${brl(r.valor)}`}</span></div>
      <div class="rumo-bar"><i class="ja" style="width:${pctJa.toFixed(1)}%"></i><i class="essa" style="left:${pctJa.toFixed(1)}%;width:${pctEssa.toFixed(1)}%"></i></div>
      <small>${blocos ? `Esta missão completa o bloco e libera na hora.${depois % r.xp ? ` Sobram ${depois % r.xp} XP para o próximo.` : ''}` : `Faltam ${falta} XP depois desta · cada ${r.xp} XP libera ${brl(r.valor)}`}</small>
    </div>`;
}
const blocoDinheiro = (xp) => rumoHtml(xp);

// Treino e surf no Hoje
function abrirEspecial(h) {
  const iso = S.sim.data, feito = habitoFeito(iso, h);
  const deHoje = S.treinos.filter((t) => t.data === iso && (h.id === 'surf') === (t.tipo === 'surf'));
  const surf = h.id === 'surf';
  const b = S.config.xpBonus;
  abrirFolha(`
    <div class="sheet-head"><span class="sheet-ic ${feito ? 'done' : ''}">${ic(h.icone)}</span><div><span class="eyebrow">Extra</span><h3>${surf ? 'Sessão de surf' : 'Treino'}</h3></div></div>
    <ul class="motivos">${h.motivos.map((m) => `<li>${ic('check')}<span>${esc(m)}</span></li>`).join('')}</ul>
    ${deHoje.length ? `<div class="lista-mini">${deHoje.map((t) => `<div><b>${esc(t.nome)}</b><span>${t.duracao} min · +${t.xp} XP</span></div>`).join('')}</div>` : ''}
    <p class="nota">${surf ? h.xp - cfgDesafios().xpDoSurf : h.xp} XP base. +${b.intensidade} com intensidade 8+, +${b.duracao} acima de 45 min${surf ? '' : `, +${b.recorde} por recorde (até ${b.maxRecordes})`}.</p>
    <button class="btn" data-s="abrir">${ic(surf ? 'wave' : 'dumbbell')} ${surf ? 'Abrir sessão no Treino' : 'Abrir treino completo'}</button>
    ${feito ? '' : blocoDinheiro(h.xp - (surf ? cfgDesafios().xpDoSurf : 0) + b.duracao)}
    ${feito ? `<button class="btn ghost danger-tx" data-s="desfazer">Desfazer ${surf ? 'surf' : 'treino'} de hoje</button>` : `<p class="eyebrow center">ou registro rápido (${surf ? 60 : 50} min, intensidade 7 · +${h.xp - (surf ? cfgDesafios().xpDoSurf : 0) + b.duracao} XP)</p>${slideHtml(surf ? 'Deslize: surf rápido' : 'Deslize: treino rápido')}`}`,
  (el) => {
    el.querySelector('[data-s="abrir"]').addEventListener('click', () => {
      fecharFolha(); UI.aba = 'treino';
      if (!S.treinoAtivo) iniciarTreino(surf ? 'surf' : (proximaFicha()));
      render(); window.scrollTo(0, 0);
    });
    const d = el.querySelector('[data-s="desfazer"]');
    if (d) d.addEventListener('click', () => { desfazerTreinosHoje(h.id); fecharFolha(); render(); });
    montarSlide(el, () => {
      const antes = nivelInfo(xpTotal()), x0 = xpTotal();
      const r = treinoRapido(surf ? 'surf' : 'rapido');
      if (r.bau !== null) fila.push(() => modalBau(r.bau));
      const sub = checarNivel(); if (sub.length) fila.push(() => modalNivel(sub));
      if (r.desafio) toast('Desafio da quinzena cumprido!');
      fecharFolha(); render(); celebrarXp({ h: h.id, i: 0, origem: null, ganho: xpTotal() - x0, antes });
    });
  });
}
// Próxima ficha na ordem (depois da última feita)
function proximaFicha() {
  const ids = fichasIds(); if (!ids.length) return 'corrida';
  const ultimo = [...S.treinos].reverse().find((t) => ids.includes(t.tipo));
  return !ultimo ? ids[0] : ids[(ids.indexOf(ultimo.tipo) + 1) % ids.length];
}

// Danos: escolher o que registrar
function abrirDanos() {
  abrirFolha(`
    <div class="sheet-head"><span class="sheet-ic warn">${ic('heart')}</span><div><span class="eyebrow">Registrar</span><h3>Danos</h3></div></div>
    <div class="danos-lista">${TIPOS_DANO.map((t) => {
      const s = statusDano(t.id), passou = s.n >= s.meta;
      return `<button class="dano-op" data-dano="${t.id}"><span class="task-ic">${ic(t.icone)}</span><span class="task-tx"><b>${t.nome}</b><small>${s.n} de ${s.meta} ${s.rotulo}</small></span><span class="dano-n ${passou ? 'no-limite' : ''}">${s.n}/${s.meta}</span></button>`;
    }).join('')}</div>
    <p class="nota">Metas e histórico em Progresso › Danos.</p>`,
  (el) => el.querySelector('.danos-lista').addEventListener('click', (e) => {
    const b = e.target.closest('[data-dano]'); if (!b) return;
    const id = b.dataset.dano; fecharFolha(true);
    if (id === 'delivery') abrirFastFood(); else abrirDano(id);
  }));
}
// Editar a meta semanal de beber/fumar
function abrirMetaDano(id) {
  const t = tipoDano(id);
  let meta = (S.config.danos || {})[id] ?? 0;
  const desenha = (el) => {
    el.querySelector('[data-s="n"]').textContent = meta;
    el.querySelector('[data-s="tx"]').textContent = meta === 0 ? 'Nenhuma vez por semana' : `Até ${meta} ${meta === 1 ? 'vez' : 'vezes'} por semana`;
    el.querySelectorAll('[data-s="rap"] .chip').forEach((c) => c.classList.toggle('on', Number(c.dataset.v) === meta));
  };
  abrirFolha(`
    <div class="sheet-head"><span class="sheet-ic warn">${ic(t.icone)}</span><div><span class="eyebrow">Meta semanal · seg a dom</span><h3>${t.nome}</h3></div></div>
    <div class="meta-edit">
      <button class="meta-btn" data-s="menos" aria-label="Diminuir">${ic('minus')}</button>
      <div class="meta-val"><b data-s="n">${meta}</b><small data-s="tx"></small></div>
      <button class="meta-btn" data-s="mais" aria-label="Aumentar">${ic('plus')}</button>
    </div>
    <div class="chips" data-s="rap">${[0, 1, 2, 3, 4, 5, 7].map((v) => `<button class="chip" data-v="${v}">${v}</button>`).join('')}</div>
    <div class="row2"><button class="btn ghost" data-fechar>Cancelar</button><button class="btn dark" data-s="ok">Salvar meta</button></div>`,
  (el) => {
    desenha(el);
    el.querySelector('[data-s="menos"]').addEventListener('click', () => { meta = Math.max(0, meta - 1); desenha(el); });
    el.querySelector('[data-s="mais"]').addEventListener('click', () => { meta = Math.min(50, meta + 1); desenha(el); });
    el.querySelector('[data-s="rap"]').addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (b) { meta = Number(b.dataset.v); desenha(el); } });
    el.querySelector('[data-s="ok"]').addEventListener('click', () => {
      S.config.danos = S.config.danos || {}; S.config.danos[id] = meta; salvar(); fecharFolha(); render();
      toast(`Meta de ${t.nome.toLowerCase()}: ${meta === 0 ? 'zero' : `até ${meta}`} por semana`);
    });
  });
}

// Beber / fumar: registra 1 vez, com gasto opcional
function abrirDano(id) {
  const t = tipoDano(id), s = statusDano(id);
  let valor = 0;
  const pct = s.meta ? Math.min(100, ((s.n + 1) / s.meta) * 100) : 100;
  abrirFolha(`
    <div class="sheet-head"><span class="sheet-ic warn">${ic(t.icone)}</span><div><span class="eyebrow">Dano · ${s.rotulo}</span><h3>${t.nome}</h3></div></div>
    <div class="rumo dano ${s.n + 1 > s.meta ? 'passou' : ''}">
      <div class="rumo-top"><b class="rumo-xp">${s.n + 1}<small> de ${s.meta}</small></b><span class="rumo-alvo">${s.n + 1 > s.meta ? 'Passa da meta' : s.n + 1 === s.meta ? 'Chega na meta' : `Ainda dentro da meta`}</span></div>
      <div class="rumo-bar"><i class="essa" style="width:${pct.toFixed(1)}%"></i></div>
      <small>Meta: até ${s.meta} ${s.meta === 1 ? 'vez' : 'vezes'} por semana (seg a dom). Muda em Progresso › Danos.</small>
    </div>
    ${(() => { const v = valorBloqueio(id, s.n + 1); return v ? `<div class="bloq-aviso">${ic('lock')}<span><b>Bloqueia ${brl(v)}</b> do montante da quinzena. O disponível para saque não muda; volta no livre da próxima.</span></div>` : ''; })()}
    <span class="eyebrow">Gasto (opcional)</span>
    <div class="chips" data-s="v"><button class="chip on" data-v="0">Sem gasto</button>${[10, 20, 35, 50].map((v) => `<button class="chip" data-v="${v}">${brl(v)}</button>`).join('')}
      <input class="chip-in" type="number" inputmode="decimal" placeholder="Outro" min="1"></div>
    <div class="row2"><button class="btn ghost" data-fechar>Desistir</button><button class="btn dark" data-s="ok">Registrar</button></div>`,
  (el) => {
    el.querySelector('[data-s="v"]').addEventListener('click', (e) => {
      const b = e.target.closest('[data-v]'); if (!b) return;
      valor = Number(b.dataset.v); el.querySelector('.chip-in').value = '';
      el.querySelectorAll('[data-s="v"] .chip').forEach((c) => c.classList.toggle('on', c === b));
    });
    el.querySelector('.chip-in').addEventListener('input', (e) => { const v = Number(e.target.value); valor = v > 0 ? v : 0; el.querySelectorAll('[data-s="v"] .chip').forEach((c) => c.classList.toggle('on', !(v > 0) && c.dataset.v === '0')); });
    el.querySelector('[data-s="ok"]').addEventListener('click', () => {
      registrarDano(id, valor); fecharFolha(); render();
      const n = statusDano(id), reg = dia(S.sim.data).danos.at(-1);
      toast(reg && reg.bloqueado ? `${brl(reg.bloqueado)} foram para a caixa bloqueada` : `${t.nome}: ${n.n} de ${n.meta} nesta semana${valor ? ` · ${brl(valor)} em ${t.categoria}` : ''}`);
    });
  });
}

// Delivery (antigo fast food)
function abrirFastFood() {
  const t = ticketsInfo(S.quinzena), ticket = S.config.delivery.ticket, fds = S.config.fimDeSemanaSantos;
  const desafioFF = S.quinzena.desafio.id === 'semfastfood' && !S.quinzena.desafio.concluido;
  let valor = 35;
  const info = () => {
    const pct = fds ? Math.round((valor / fds) * 100) : 0;
    const bolso = t.disponiveis ? Math.max(0, valor - ticket) : valor;
    return `<div class="custo"><b>${brl(valor)}</b><span>= ${pct}% de um fim de semana de viagem</span></div>
      <p class="nota">${t.disponiveis ? `Usa 1 ticket de delivery (${brl(ticket)}).${bolso ? ` ${brl(bolso)} saem do dinheiro livre.` : ''}` : `Sem ticket liberado: ${brl(valor)} saem do dinheiro livre.`}
      ${desafioFF ? `<br><b>Zera a contagem do desafio da quinzena “${esc(S.quinzena.desafio.texto)}”.</b>` : ''}</p>
      ${(() => { const s = statusDano('delivery'); return `<p class="nota">${s.n} de ${s.meta} delivery na quinzena${s.n + 1 > s.meta ? ' · <b>este passa da meta</b>' : ''}.</p>`; })()}
      ${(() => { const v = valorBloqueio('delivery', statusDano('delivery').n + 1); return v ? `<div class="bloq-aviso">${ic('lock')}<span><b>Bloqueia ${brl(v)}</b> do montante da quinzena. O disponível para saque não muda; volta no livre da próxima.</span></div>` : ''; })()}`;
  };
  abrirFolha(`
    <div class="sheet-head"><span class="sheet-ic warn">${ic('burger')}</span><div><span class="eyebrow">Custo real · dano</span><h3>Delivery</h3></div></div>
    <div class="chips" data-s="valores">${[20, 35, 50, 70].map((v) => `<button class="chip ${v === valor ? 'on' : ''}" data-v="${v}">${brl(v)}</button>`).join('')}
      <input class="chip-in" type="number" inputmode="decimal" placeholder="Outro" min="1"></div>
    <div data-s="info">${info()}</div>
    <div class="row2"><button class="btn ghost" data-fechar>Desistir</button><button class="btn dark" data-s="ok">Registrar</button></div>`,
  (el) => {
    const atualiza = () => { el.querySelector('[data-s="info"]').innerHTML = info(); };
    el.querySelector('[data-s="valores"]').addEventListener('click', (e) => {
      const b = e.target.closest('[data-v]'); if (!b) return;
      valor = Number(b.dataset.v);
      el.querySelectorAll('.chip').forEach((c) => c.classList.toggle('on', c === b));
      atualiza();
    });
    el.querySelector('.chip-in').addEventListener('input', (e) => {
      const v = Number(e.target.value); if (v > 0) { valor = v; el.querySelectorAll('.chip').forEach((c) => c.classList.remove('on')); atualiza(); }
    });
    el.querySelector('[data-s="ok"]').addEventListener('click', () => {
      const r = registrarFastFood(valor);
      fecharFolha(); render();
      toast((r.usouTicket ? 'Ticket de delivery usado' : `${brl(r.doBolso)} saíram do dinheiro livre`) + (r.bloq ? ` · ${brl(r.bloq)} bloqueados` : ''));
    });
  });
}

// --- Modais ---
function modalBau(valor) {
  abrirModal(`
    <div class="modal-card center">
      <div class="chest-anim ${valor ? 'cheio' : ''}">${ic('chest')}</div>
      <span class="eyebrow">Baú surpresa</span>
      <h2 class="big">${valor ? brl(valor) : 'Vazio'}</h2>
      <p class="muted">${valor ? 'Liberado no dinheiro da quinzena.' : `Desta vez não veio nada. O próximo pode ter ${brl(bauMax())}.`}</p>
      <button class="btn" data-fechar>Boa</button>
    </div>`, '', (ov) => FX.bau(ov, valor));
}

function modalNivel(subidas) {
  const n = nivelInfo(xpTotal());
  const total = soma(subidas.map((s) => s.valor));
  abrirModal(`
    <div class="levelup">
      <div class="glow"></div>
      <span class="eyebrow light">Subiu de nível</span>
      <div class="lv-num">${n.nivel}</div>
      <h2>${esc(n.nome)}${n.estrelas ? ' ' + ic('star', 'star') : ''}</h2>
      <button class="lv-chest" data-s="abrirBau">
        <span class="chest-anim">${ic('chest')}</span>
        <span class="lv-chest-tx"><span class="eyebrow light">Baú de nível${subidas.length > 1 ? ` ×${subidas.length}` : ''}</span><b>Toque para abrir</b></span>
      </button>
      <div class="lv-saldo" hidden><span class="eyebrow light">Disponível para saque</span><b>${brl(financas().disponivel)}</b><small>Saque às terças e sextas</small></div>
      <button class="btn light" data-fechar>Continuar</button>
    </div>`, 'full', (ov) => {
    ov.querySelector('[data-s="abrirBau"]').addEventListener('click', (e) => {
      const b = e.currentTarget;
      if (b.classList.contains('aberto')) return;
      b.classList.add('aberto');
      b.querySelector('.lv-chest-tx').innerHTML = `<span class="eyebrow light">Baú de nível</span><b>${total ? '+' + brl(total) : 'Pote de baús vazio'}</b>`;
      ov.querySelector('.lv-saldo').hidden = false;
      if (navigator.vibrate) navigator.vibrate([30, 40, 30]);
      FX.abrirBauNivel(ov, total);
    });
    FX.nivel(ov);
  });
}

function modalResumoDia(r) {
  const sem = r.semanal;
  const linhas = [];
  if (sem) linhas.push(`<li>${ic('wallet')}<span>Corte de ${sem.dia.toLowerCase()}: ${sem.bons} de ${sem.total} dias bons → <b>${brl(sem.valor)}</b> liberados${sem.bonusSemana ? ' · semana toda boa +20%' : ''}${sem.bonusTreino ? ' · 3 treinos +20%' : ''}. Saque depois da manhã.</span></li>`);
  r.msgs.forEach((m) => linhas.push(`<li>${ic('bolt')}<span>${esc(m)}</span></li>`));
  abrirModal(`
    <div class="modal-card">
      <span class="eyebrow">Dia fechado · ${SEMANA_CURTA[diaSemana(r.data)]} ${dataCurta(r.data)}</span>
      <h2>${r.bom ? 'Dia bom' : `${r.cont} de ${minimos().length}`}</h2>
      <div class="stats3">
        <div><span class="eyebrow">XP do dia</span><b>+${num(r.xp)}</b></div>
        <div><span class="eyebrow">Sequência</span><b>${r.seq}</b></div>
        <div><span class="eyebrow">Hoje</span><b>${SEMANA_CURTA[diaSemana(S.sim.data)]} ${dataCurta(S.sim.data)}</b></div>
      </div>
      ${linhas.length ? `<ul class="motivos">${linhas.join('')}</ul>` : `<p class="muted">${r.bom ? 'Tudo do mínimo feito. Bora repetir.' : `Amanhã é outro dia. O mínimo é pouco: ${minimos().length} coisas.`}</p>`}
      <button class="btn" data-fechar>Começar ${SEMANA[diaSemana(S.sim.data)]}</button>
    </div>`);
}

function modalPagamento(resumo, q) {
  abrirModal(`
    <div class="modal-card">
      <span class="eyebrow">Dia de pagamento · dia ${q.tipo}</span>
      <h2>Nova quinzena</h2>
      <div class="lista-mini">
        <div><b>Quinzena passada</b><span>${resumo.diasBons} de ${resumo.dias} dias bons</span></div>
        <div><b>Liberado</b><span>${brl(resumo.liberado)} de ${brl(resumo.livre)}</span></div>
        <div><b>Passou travado para esta quinzena</b><span>${brl(resumo.travadoPassa || 0)}</span></div>
        <div><b>Desafio</b><span>${resumo.desafioOk ? 'cumprido' : 'não cumprido'}</span></div>
      </div>
      <div class="lista-mini">
        <div><b>Entrada</b><span>${brl(q.entrada)}</span></div>
        <div><b>Fixos</b><span>${brl(q.entrada - q.livre)}</span></div>
        <div><b>Dinheiro livre (travado)</b><span>${brl(q.livre)}${q.travadoAnterior ? ` (com ${brl(q.travadoAnterior)} da anterior)` : ''}</span></div>
        <div><b>Caixa de viagem</b><span>+${brl(santosFixo(q))} liberados hoje</span></div>
      </div>
      <div class="desafio-box">${ic('target')}<div><span class="eyebrow">Desafio sorteado</span><b>${esc(q.desafio.texto)}</b><small>Cumpriu, libera ${brl(capPote(q, 'desafio'))}</small></div></div>
      <button class="btn" data-fechar>Registrar custos fixos</button>
    </div>`);
}

function modalPulo(r) {
  abrirModal(`
    <div class="modal-card">
      <span class="eyebrow">${esc(r.titulo || 'Simulação · 7 dias')}</span>
      <h2>${r.bons} de ${r.dias || 7} dias bons</h2>
      <div class="stats3">
        <div><span class="eyebrow">XP</span><b>+${num(r.xp)}</b></div>
        <div><span class="eyebrow">Treinos</span><b>${r.treinos}</b></div>
        <div><span class="eyebrow">Fast food</span><b>${r.ff}</b></div>
      </div>
      ${r.msgs.length ? `<ul class="motivos">${r.msgs.map((m) => `<li>${ic('bolt')}<span>${esc(m)}</span></li>`).join('')}</ul>` : ''}
      <button class="btn" data-fechar>Ver</button>
    </div>`);
}

// --- Treino ---
function renderTreino() {
  const tela = UI.treinoTela || '';
  if (tela === 'biblioteca') return renderBiblioteca();
  if (tela.startsWith('ficha:') && S.config.fichas[tela.slice(6)]) return renderFichaEditor(tela.slice(6));
  return S.treinoAtivo ? renderTreinoAtivo() : renderTreinoInicio();
}

// ---------- Biblioteca de exercícios ----------
function listaBiblioteca() {
  const busca = (UI.bibBusca || '').trim().toLowerCase();
  const g = UI.bibGrupo || '';
  const tira = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const b = tira(busca);
  let itens = EXERCICIOS.map((e) => ({ id: e[0], nome: e[1], grupo: e[2], equip: e[3], pt: true, apelidos: (e[6] || []).join(' ') }));
  if (UI.bibCatalogo && window.CATALOGO_EX) {
    const ja = new Set(itens.map((x) => x.id));
    itens = itens.concat(window.CATALOGO_EX.filter((c) => !ja.has(c[0])).map((c) => ({ id: c[0], nome: c[1], grupo: c[2], equip: c[3], pt: false, apelidos: '' })));
  }
  return itens.filter((x) => (!g || x.grupo === g) && (!b || tira((x.nome + ' ' + x.apelidos + ' ' + x.equip + ' ' + nomeGrupo(x.grupo)).toLowerCase()).includes(b)));
}
function htmlListaBib() {
  const itens = listaBiblioteca();
  const max = 80;
  const sel = UI.bibAlvo;
  return itens.slice(0, max).map((x) => `
    <button class="ex-linha" data-a="verEx" data-id="${esc(x.id)}">
      <span class="ex-thumb"><img src="${imgEx(x.id, 0)}" alt="" loading="lazy" onerror="this.parentNode.classList.add('sem')">${ic('dumbbell')}</span>
      <span class="task-tx"><b>${esc(x.nome)}</b><small>${nomeGrupo(x.grupo)} · ${esc(x.equip)}${x.pt ? '' : ' · catálogo'}</small></span>
      ${sel ? `<span class="ex-add">${ic('plus')}</span>` : ic('next')}
    </button>`).join('') + (itens.length > max ? `<p class="nota center">Mostrando ${max} de ${itens.length}. Busque pelo nome para achar mais.</p>` : '') + (itens.length ? '' : '<p class="vazio">Nada encontrado.</p>');
}
function renderBiblioteca() {
  const alvo = UI.bibAlvo;
  const alvoNome = alvo === 'ativo' ? 'o treino de agora' : alvo ? tipoTreino(alvo).nome : '';
  const grupos = [['', 'Todos'], ...GRUPOS_EX, ...(UI.bibCatalogo ? [['alongamento', 'Alongamento']] : [])];
  return `
  <div class="page-head with-back"><button class="icon-btn" data-a="voltarTreino" aria-label="Voltar">${ic('back')}</button><div><span class="eyebrow">${alvo ? `Adicionar em ${esc(alvoNome)}` : `${EXERCICIOS.length} com dicas em português`}</span><h1>Exercícios</h1></div></div>
  <div class="busca"><input type="search" id="bib-busca" placeholder="Buscar: supino, agachamento, polia..." value="${esc(UI.bibBusca || '')}" autocomplete="off"></div>
  <div class="chips scroll bib-grupos">${grupos.map(([k, n]) => `<button class="chip ${(UI.bibGrupo || '') === k ? 'on' : ''}" data-a="bibGrupo" data-k="${k}">${n}</button>`).join('')}</div>
  <section class="card list bib-lista" id="bib-lista">${htmlListaBib()}</section>
  <button class="btn ghost" data-a="bibCatalogo">${UI.bibCatalogo ? 'Esconder o catálogo completo' : `Ver catálogo completo (876 exercícios, nomes em inglês)`}</button>
  <p class="nota center">Fotos do movimento: Free Exercise DB, domínio público.</p>`;
}
// Detalhe do exercício: animação, dicas, erro comum e onde adicionar
function abrirExercicio(id) {
  const x = exInfo(id); if (!x) return;
  const alvo = UI.bibAlvo;
  const fichas = fichasIds().map((fid) => tipoTreino(fid));
  abrirFolha(`
    ${demoEx(id, 'grande')}
    <div class="ex-tt"><span class="eyebrow">${nomeGrupo(x.grupo)} · ${esc(x.equip)}${x.nivel ? ` · ${['', 'iniciante', 'intermediário', 'avançado'][x.nivel]}` : ''}</span><h3>${esc(x.nome)}</h3></div>
    ${x.pt ? `
    <span class="eyebrow">Como fazer</span>
    <ul class="motivos dicas">${x.dicas.map((d) => `<li>${ic('check')}<span>${esc(d)}</span></li>`).join('')}</ul>
    <div class="erro-comum">${ic('x')}<span><b>Erro comum:</b> ${esc(x.erro)}</span></div>`
    : `<span class="eyebrow">Passo a passo (em inglês)</span><p class="passos">${esc(x.passos)}</p>`}
    ${alvo ? `<button class="btn dark" data-s="add">${ic('plus')} Adicionar em ${esc(alvo === 'ativo' ? 'treino de agora' : tipoTreino(alvo).nome)}</button>`
      : fichas.length ? `<span class="eyebrow">Adicionar a uma ficha</span><div class="chips" data-s="fichas">${fichas.map((f) => `<button class="chip" data-f="${esc(f.id)}">${esc(f.nome)}</button>`).join('')}</div>` : ''}`,
  (el) => {
    const add = (fid) => { addExercicio(fid, id); fecharFolha(); };
    const b = el.querySelector('[data-s="add"]');
    if (b) b.addEventListener('click', () => add(alvo));
    const fs = el.querySelector('[data-s="fichas"]');
    if (fs) fs.addEventListener('click', (e) => { const c = e.target.closest('[data-f]'); if (c) add(c.dataset.f); });
  });
}
// Coloca um exercício numa ficha ou no treino em andamento
function addExercicio(alvo, id) {
  const x = exInfo(id); if (!x) return;
  if (alvo === 'ativo' && S.treinoAtivo) {
    const ult = ultimaSessaoEx(x.nome);
    S.treinoAtivo.exercicios.push({ nome: x.nome, ex: id, descanso: 90, series: ult ? ult.series.map((s) => ({ kg: s.kg, reps: s.reps, feito: false })) : Array.from({ length: 3 }, () => ({ kg: 0, reps: 10, feito: false })) });
    salvar(); UI.treinoTela = ''; UI.bibAlvo = null; render(); window.scrollTo(0, document.body.scrollHeight);
    toast(`${x.nome} no treino`);
    return;
  }
  const f = S.config.fichas[alvo]; if (!f) return;
  const ult = melhorAnterior(x.nome);
  f.exercicios.push({ nome: x.nome, ex: id, series: 3, reps: x.grupo === 'abdomen' ? 15 : 10, carga: ult ? ult.kg : 0, descanso: x.grupo === 'cardio' ? 0 : 90 });
  salvar();
  if (UI.bibAlvo) { UI.treinoTela = 'ficha:' + alvo; UI.bibAlvo = null; render(); window.scrollTo(0, document.body.scrollHeight); }
  else render();
  toast(`${x.nome} em ${tipoTreino(alvo).nome}`);
}

// ---------- Editor de ficha ----------
function renderFichaEditor(fid) {
  const f = S.config.fichas[fid], tt = tipoTreino(fid);
  const linhas = f.exercicios.map((e, k) => {
    const id = e.ex || exDoNome(e.nome);
    return `
    <section class="card fx-ex">
      <div class="fx-topo">
        <button class="ex-thumb" data-a="verEx" data-id="${esc(id || '')}" aria-label="Como fazer">${id ? `<img src="${imgEx(id, 0)}" alt="" loading="lazy" onerror="this.parentNode.classList.add('sem')">` : ''}${ic('dumbbell')}</button>
        <div class="task-tx"><b>${esc(e.nome)}</b><small>${id ? `${nomeGrupo((exInfo(id) || {}).grupo || '')}` : 'sem demonstração'}</small></div>
        <div class="fx-acoes">
          <button class="icon-sm" data-a="fichaMover" data-f="${fid}" data-k="${k}" data-d="-1" aria-label="Subir" ${k === 0 ? 'disabled' : ''}>${ic('up')}</button>
          <button class="icon-sm" data-a="fichaMover" data-f="${fid}" data-k="${k}" data-d="1" aria-label="Descer" ${k === f.exercicios.length - 1 ? 'disabled' : ''}>${ic('down')}</button>
          <button class="icon-sm" data-a="fichaTirar" data-f="${fid}" data-k="${k}" aria-label="Tirar">${ic('trash')}</button>
        </div>
      </div>
      <div class="fx-campos">
        <label>Séries<input type="number" inputmode="numeric" min="1" value="${e.series}" data-fx="${fid}|${k}|series"></label>
        <label>Reps<input type="number" inputmode="numeric" min="1" value="${e.reps}" data-fx="${fid}|${k}|reps"></label>
        <label>Carga (kg)<input type="number" inputmode="decimal" step="0.5" min="0" value="${e.carga}" data-fx="${fid}|${k}|carga"></label>
        <label>Descanso (s)<input type="number" inputmode="numeric" step="15" min="0" value="${e.descanso ?? 90}" data-fx="${fid}|${k}|descanso"></label>
      </div>
    </section>`;
  }).join('');
  return `
  <div class="page-head with-back"><button class="icon-btn" data-a="voltarTreino" aria-label="Voltar">${ic('back')}</button><div><span class="eyebrow">Ficha ${esc(fid)} · ${f.exercicios.length} exercício${f.exercicios.length === 1 ? '' : 's'}</span><h1>${esc(tt.nome)}</h1></div></div>
  <section class="card form">
    <label>Nome<input type="text" maxlength="30" value="${esc(f.titulo || '')}" data-fxn="${fid}|titulo" placeholder="Ex.: Treino A, Push, Superior"></label>
    <label>Foco<input type="text" maxlength="40" value="${esc(f.nome || '')}" data-fxn="${fid}|nome" placeholder="Ex.: Peito e tríceps"></label>
  </section>
  <h3 class="sec">Exercícios</h3>
  ${linhas || '<p class="vazio">Nenhum exercício ainda.</p>'}
  <button class="btn dark" data-a="abrirBib" data-alvo="${fid}">${ic('plus')} Adicionar exercício</button>
  ${S.treinoAtivo ? '' : `<button class="btn" data-a="iniciarTreino" data-t="${fid}">${ic('play')} Começar este treino</button>`}
  <button class="btn ghost danger-tx" data-a="excluirFicha" data-f="${fid}">Excluir ficha</button>`;
}

function renderTreinoInicioCards() {
  const fichas = fichasIds().map((fid) => {
    const t = tipoTreino(fid), f = t.ficha;
    const thumbs = f.exercicios.slice(0, 4).map((e) => { const id = e.ex || exDoNome(e.nome); return `<span class="ex-mini">${id ? `<img src="${imgEx(id, 0)}" alt="" loading="lazy" onerror="this.parentNode.classList.add('sem')">` : ''}</span>`; }).join('');
    return `
    <div class="ficha-card">
      <button class="ficha-ir" data-a="iniciarTreino" data-t="${esc(fid)}">
        <span class="ficha-tt"><b>${esc(t.nome)}</b><small>${esc(f.nome || '')}${f.nome ? ' · ' : ''}${f.exercicios.length} exercício${f.exercicios.length === 1 ? '' : 's'}</small></span>
        <span class="ficha-thumbs">${thumbs}</span>
      </button>
      <button class="ficha-edit" data-a="editarFicha" data-f="${esc(fid)}" aria-label="Editar ${esc(t.nome)}">${ic('sliders')}</button>
    </div>`;
  }).join('');
  const cardio = TIPOS_TREINO.filter((t) => t.cardio).map((t) => `<button class="type" data-a="iniciarTreino" data-t="${t.id}">${ic(t.icone)}<b>${esc(t.nome)}</b><small>${t.id === 'surf' ? `${(habito('surf') || { xp: 120 }).xp} XP` : 'Cardio'}</small></button>`).join('');
  return `
  <h3 class="sec">Suas fichas</h3>
  <div class="fichas">${fichas}<button class="ficha-nova" data-a="novaFicha">${ic('plus')} Nova ficha</button></div>
  <button class="bib-entrada" data-a="abrirBib">${demoEx('Barbell_Bench_Press_-_Medium_Grip', 'mini')}<span class="task-tx"><b>Biblioteca de exercícios</b><small>${EXERCICIOS.length} com movimento e dicas · 876 no catálogo</small></span>${ic('next')}</button>
  <h3 class="sec">Cardio</h3>
  <div class="types">${cardio}</div>`;
}

// Semana do treino: sexta a quinta (o bônus conta no corte de sexta)
function semanaTreino(iso) {
  const w = diaSemana(iso);
  const ini = somaDias(iso, -((w + 2) % 7)); // volta até a sexta
  return { ini, fim: somaDias(ini, 6) };
}

function renderTreinoInicio() {
  const iso = S.sim.data, sem = semanaTreino(iso), n = treinosEntre(sem.ini, sem.fim);

  // calendário do mês simulado
  const d = paraData(iso), y = d.getFullYear(), m = d.getMonth() + 1;
  const pri = isoDe(y, m, 1), nd = diasNoMes(y, m), off = diaSemana(pri);
  const dias = new Set(S.treinos.map((t) => t.data));
  let cal = SEMANA_LETRA.map((l) => `<span class="cal-h">${l}</span>`).join('') + '<span></span>'.repeat(off);
  for (let k = 1; k <= nd; k++) {
    const di = isoDe(y, m, k);
    cal += `<span class="cal-d ${dias.has(di) ? 'on' : ''} ${di === iso ? 'hoje' : ''}">${k}</span>`;
  }

  const hist = [...S.treinos].reverse().slice(0, 6).map((t) => `
    <div class="hist"><span class="task-ic">${ic(t.tipo === 'surf' ? 'wave' : t.tipo === 'corrida' ? 'run' : t.tipo === 'skate' ? 'skate' : 'dumbbell')}</span>
      <span class="task-tx"><b>${esc(t.nome)}</b><small>${dataCurta(t.data)} · ${t.duracao} min${t.volume ? ` · ${num(t.volume)} kg` : ''}${t.distancia ? ` · ${esc(t.distancia)} km` : ''}${t.prs ? ` · ${t.prs} recorde${t.prs > 1 ? 's' : ''}` : ''}</small></span>
      <span class="task-xp">+${t.xp}</span></div>`).join('');

  return `
  <div class="page-head"><span class="eyebrow">${dataLonga(iso)}</span><h1>Treino</h1></div>
  <section class="card">
    <div class="card-head"><div><span class="eyebrow">Meta da semana · sex a qui</span><h2>${n} <small>de 3 treinos</small></h2></div><span class="pill ${n >= 3 ? 'blue' : ''}">${n >= 3 ? 'Bônus garantido' : `+${S.config.xpBonus.semana3} XP no corte de sexta`}</span></div>
    <div class="segs">${[0, 1, 2].map((k) => `<i class="${k < n ? 'on' : ''}"></i>`).join('')}</div>
  </section>
  ${renderTreinoInicioCards()}
  <h3 class="sec">${MESES[m - 1]}</h3>
  <section class="card"><div class="cal">${cal}</div></section>
  ${renderGraficoCarga()}
  <h3 class="sec">Histórico</h3>
  <section class="card list">${hist || '<p class="vazio">Nenhum treino ainda. O primeiro vale 100 XP.</p>'}</section>`;
}

// Carga por exercício (melhor série de cada sessão)
function renderGraficoCarga() {
  const nomes = [...new Set([...Object.values(S.config.fichas).flatMap((f) => f.exercicios.map((e) => e.nome)), ...S.treinos.flatMap((t) => (t.exercicios || []).map((e) => e.nome))])];
  if (!nomes.length) return '';
  if (!UI.exercicio || !nomes.includes(UI.exercicio)) UI.exercicio = nomes[0];
  const pts = [];
  S.treinos.forEach((t) => (t.exercicios || []).forEach((e) => {
    if (e.nome !== UI.exercicio) return;
    const kg = Math.max(0, ...e.series.filter((s) => s.feito).map((s) => s.kg));
    if (kg > 0) pts.push({ data: t.data, kg });
  }));
  const ult = pts.slice(-12);
  let svg = '<p class="vazio">Sem registros desse exercício ainda.</p>';
  if (ult.length) {
    const W = 320, H = 120, P = 18;
    const min = Math.min(...ult.map((p) => p.kg)), max = Math.max(...ult.map((p) => p.kg));
    const span = max - min || 1;
    const x = (k) => (ult.length === 1 ? W / 2 : P + (k * (W - 2 * P)) / (ult.length - 1));
    const yy = (kg) => H - P - ((kg - min) / span) * (H - 2 * P - 10);
    const linha = ult.map((p, k) => `${x(k).toFixed(1)},${yy(p.kg).toFixed(1)}`).join(' ');
    svg = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Carga de ${esc(UI.exercicio)}">
      <line x1="${P}" y1="${H - P + 4}" x2="${W - P}" y2="${H - P + 4}" class="axis"/>
      <polyline points="${linha}" class="line"/>
      ${ult.map((p, k) => `<circle cx="${x(k).toFixed(1)}" cy="${yy(p.kg).toFixed(1)}" r="${k === ult.length - 1 ? 4.5 : 3}" class="pt ${k === ult.length - 1 ? 'last' : ''}"/>`).join('')}
      <text x="${x(ult.length - 1).toFixed(1)}" y="${(yy(ult[ult.length - 1].kg) - 10).toFixed(1)}" text-anchor="${ult.length === 1 ? 'middle' : 'end'}" class="lbl">${String(ult[ult.length - 1].kg).replace('.', ',')} kg</text>
    </svg>
    <div class="chart-foot"><span>${dataCurta(ult[0].data)}</span><span>Melhor: ${String(max).replace('.', ',')} kg</span><span>${dataCurta(ult[ult.length - 1].data)}</span></div>`;
  }
  return `<h3 class="sec">Carga por exercício</h3>
  <section class="card">
    <div class="chips scroll">${nomes.map((nm) => `<button class="chip ${nm === UI.exercicio ? 'on' : ''}" data-a="exercicio" data-n="${esc(nm)}">${esc(nm)}</button>`).join('')}</div>
    ${svg}
  </section>`;
}

function fmtTempo(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60;
  return (h ? h + ':' + String(m).padStart(2, '0') : String(m).padStart(2, '0')) + ':' + String(ss).padStart(2, '0');
}

function renderTreinoAtivo() {
  const t = S.treinoAtivo;
  const tt = tipoTreino(t.tipo);
  const exs = t.exercicios.map((e, ei) => {
    const ult = ultimaSessaoEx(e.nome);
    const pr = serieRecorde(e, t.id);
    const id = e.ex || exDoNome(e.nome);
    return `
    <section class="card ex">
      <div class="ex-head">${id ? `<button class="ex-thumb" data-a="verEx" data-id="${esc(id)}" aria-label="Como fazer"><img src="${imgEx(id, 0)}" alt="" loading="lazy" onerror="this.parentNode.classList.add('sem')">${ic('dumbbell')}</button>` : ''}<b>${esc(e.nome)}</b>${pr >= 0 ? `<span class="pill blue">${ic('trophy')} Recorde</span>` : ''}${id ? `<button class="como" data-a="verEx" data-id="${esc(id)}">Como fazer</button>` : ''}</div>
      <small class="muted">${ult ? `Última (${dataCurta(ult.data)}): ${ult.series.map((s) => `${String(s.kg).replace('.', ',')}×${s.reps}`).join(' · ')}` : 'Primeira vez: sem histórico'}</small>
      <div class="sets">
        <div class="set head"><span>#</span><span>kg</span><span>reps</span><span></span></div>
        ${e.series.map((s, si) => `
        <div class="set ${s.feito ? 'feito' : ''} ${si === pr ? 'pr' : ''}">
          <span>${si + 1}</span>
          <input type="number" inputmode="decimal" step="0.5" value="${s.kg}" data-serie="${ei}|${si}|kg" aria-label="Carga">
          <input type="number" inputmode="numeric" value="${s.reps}" data-serie="${ei}|${si}|reps" aria-label="Repetições">
          <button class="set-ok" data-a="serie" data-e="${ei}" data-s="${si}" aria-label="Série feita">${ic('check')}</button>
        </div>`).join('')}
      </div>
      <button class="link" data-a="addSerie" data-e="${ei}">${ic('plus')} Série</button>
    </section>`;
  }).join('');

  const cardio = tt.cardio ? `
    <section class="card form">
      ${t.tipo !== 'surf' ? `<label>Distância (km)<input type="number" inputmode="decimal" step="0.1" value="${esc(t.distancia)}" data-campo="distancia"></label>` : ''}
      <label>Notas<input type="text" value="${esc(t.notas)}" data-campo="notas" placeholder="${t.tipo === 'surf' ? 'Ondas, pico, prancha...' : 'Como foi'}"></label>
    </section>` : '';

  return `
  <section class="hero small">
    <div class="hero-top"><span class="eyebrow light">${esc(t.nome)}${t.sub ? ' · ' + esc(t.sub) : ''}</span><button class="icon-btn" data-a="cancelarTreino" aria-label="Cancelar treino">${ic('x')}</button></div>
    <div class="crono" id="crono">${fmtTempo(Date.now() - t.inicio)}</div>
    <div class="row2">
      <div class="seg mini dark">${[60, 90, 120].map((s) => `<button data-a="descanso" data-seg="${s}" class="${(UI.ultimoDescanso || 90) === s ? 'on' : ''}">${s}s</button>`).join('')}</div>
      <button class="btn light" data-a="finalizarTreino">Finalizar</button>
    </div>
  </section>
  ${exs}${cardio}
  ${tt.cardio ? '' : `<button class="btn ghost" data-a="abrirBib" data-alvo="ativo">${ic('plus')} Adicionar exercício</button>`}
  <p class="nota center">Marque cada série feita: o timer de descanso começa sozinho.</p>`;
}

function renderDescanso() {
  const el = $('#descanso');
  const d = UI.descanso;
  if (!d || UI.aba !== 'treino' || !S.treinoAtivo) { el.hidden = true; return; }
  const rest = d.fim - Date.now();
  if (el.hidden) FX.descanso(el); // entra deslizando de baixo
  el.hidden = false;
  if (rest <= 0) {
    el.innerHTML = `<b>Bora pra próxima série</b><button data-a="pularDescanso">Ok</button>`;
    return;
  }
  el.innerHTML = `<span class="eyebrow light">Descanso</span><b>${fmtTempo(rest)}</b>
    <div class="desc-bar"><i style="width:${(100 * rest) / (d.total * 1000)}%"></i></div>
    <button data-a="maisDescanso">+15s</button><button data-a="pularDescanso">Pular</button>`;
}

function iniciarDescanso(seg) {
  UI.descanso = { fim: Date.now() + seg * 1000, total: seg, avisou: false };
  renderDescanso();
}

// Finalizar treino: intensidade e duração
function abrirFinalizar() {
  const t = S.treinoAtivo;
  const min = Math.round((Date.now() - t.inicio) / 60000);
  t.duracao = min >= 10 ? min : (S.sim.teste ? 50 : Math.max(1, min));
  t.intensidade = t.intensidade || 7;
  const resumo = () => {
    const c = calcXpTreino(t);
    return `<div class="stats3">
        <div><span class="eyebrow">Duração</span><b>${t.duracao} min</b></div>
        <div><span class="eyebrow">Volume</span><b>${num(c.volume)} kg</b></div>
        <div><span class="eyebrow">XP</span><b>+${c.total}</b></div>
      </div>
      ${blocoDinheiro(c.total)}
      <ul class="xp-break">
        <li><span>${c.pote ? 'Surf' : 'Treino'}</span><b>${c.base}</b></li>
        ${c.nPrs ? `<li><span>${c.nPrs} recorde${c.nPrs > 1 ? 's' : ''}${c.nPrs > S.config.xpBonus.maxRecordes ? ` (contam ${S.config.xpBonus.maxRecordes})` : ''}</span><b>+${c.prs}</b></li>` : ''}
        <li class="${c.intens ? '' : 'off'}"><span>Intensidade 8+</span><b>+${S.config.xpBonus.intensidade}</b></li>
        <li class="${c.dur ? '' : 'off'}"><span>Mais de 45 min</span><b>+${S.config.xpBonus.duracao}</b></li>
      </ul>`;
  };
  abrirFolha(`
    <div class="sheet-head"><span class="sheet-ic">${ic('trophy')}</span><div><span class="eyebrow">Finalizar</span><h3>${esc(t.nome)}</h3></div></div>
    <span class="eyebrow">Intensidade</span>
    <div class="chips grid10" data-s="int">${Array.from({ length: 10 }, (_, k) => `<button class="chip ${k + 1 === t.intensidade ? 'on' : ''}" data-v="${k + 1}">${k + 1}</button>`).join('')}</div>
    <label class="inline">Duração (min)<input type="number" inputmode="numeric" min="1" value="${t.duracao}" data-s="dur"></label>
    ${S.sim.teste && min < 10 ? '<p class="nota">Modo teste: duração sugerida de 50 min. Ajuste se quiser.</p>' : ''}
    <div data-s="resumo">${resumo()}</div>
    ${slideHtml('Deslize para finalizar')}`,
  (el) => {
    const up = () => { el.querySelector('[data-s="resumo"]').innerHTML = resumo(); };
    el.querySelector('[data-s="int"]').addEventListener('click', (e) => {
      const b = e.target.closest('[data-v]'); if (!b) return;
      t.intensidade = Number(b.dataset.v);
      el.querySelectorAll('[data-s="int"] .chip').forEach((c) => c.classList.toggle('on', c === b));
      up();
    });
    el.querySelector('[data-s="dur"]').addEventListener('input', (e) => { t.duracao = Math.max(1, Number(e.target.value) || 1); up(); });
    montarSlide(el, () => {
      const treino = S.treinoAtivo;
      S.treinoAtivo = null;
      UI.descanso = null;
      const lib0 = liberadoXp(S.quinzena);
      const r = finalizarTreino(treino);
      const liberou = liberadoXp(S.quinzena) - lib0 + (r.bau || 0);
      fila.push(() => modalTreinoFeito(treino, r.c, liberou));
      if (r.bau !== null) fila.push(() => modalBau(r.bau));
      const sub = checarNivel(); if (sub.length) fila.push(() => modalNivel(sub));
      if (r.desafio) toast('Desafio da quinzena cumprido!');
      fecharFolha(); render();
    });
  });
}

function modalTreinoFeito(t, c, liberou = 0) {
  abrirModal(`
    <div class="modal-card">
      <span class="eyebrow">Treino concluído</span>
      <h2>${esc(t.nome)}</h2>
      <div class="stats3">
        <div><span class="eyebrow">Duração</span><b>${t.duracao} min</b></div>
        <div><span class="eyebrow">Volume</span><b>${num(c.volume)} kg</b></div>
        <div><span class="eyebrow">Intensidade</span><b>${t.intensidade}/10</b></div>
      </div>
      <div class="xp-total">+${c.total} XP</div>
      <p class="muted center">${liberou > 0 ? `Liberou <b>${brl(liberou)}</b> na quinzena (incluindo baú)` : `Vale ${brl((c.total * taxaXp().valor) / 100)} rumo à próxima liberação`}</p>
      ${c.nPrs ? `<p class="muted center">${ic('trophy')} ${c.nPrs} recorde${c.nPrs > 1 ? 's' : ''} pessoal${c.nPrs > 1 ? 'is' : ''}</p>` : ''}
      <button class="btn" data-fechar>Fechar</button>
    </div>`, '', (ov) => FX.treinoFeito(ov, c.total, c.nPrs));
}

// --- Grana ---
function renderGrana() {
  const q = S.quinzena;
  const abas = `<div class="seg grana-abas">${[['resumo', 'Resumo'], ['fixos', 'Fixos']].map(([k, n]) => `<button class="${(UI.granaAba || 'resumo') === k ? 'on' : ''}" data-a="granaAba" data-k="${k}">${n}${k === 'fixos' && !q.fixosOk && S.sim.data === q.inicio ? ' <i class="dot-alerta"></i>' : ''}</button>`).join('')}</div>`;
  return `
  <div class="page-head"><span class="eyebrow">${q.fator < 1 ? `Quinzena de adaptação · ${dataCurta(inicioUtil(q))} a ${dataCurta(q.fim)}` : `Quinzena ${dataCurta(q.inicio)} a ${dataCurta(q.fim)}`}</span><h1>Grana</h1></div>
  ${q.fator < 1 ? `<section class="card aviso adapt">${ic('calendar')}<div><b>Adaptação · ${Math.round(q.fator * 100)}%</b><small>${intervalo(inicioUtil(q), q.fim).length} de ${intervalo(q.inicio, q.fim).length} dias. Quinzena cheia a partir do dia ${paraData(somaDias(q.fim, 1)).getDate()}.</small></div></section>` : ''}
  ${abas}
  ${(UI.granaAba || 'resumo') === 'fixos' ? renderGranaFixos() : renderGranaResumo()}`;
}

function renderGranaResumo() {
  const q = S.quinzena, f = financas(q), iso = S.sim.data, cfg = S.config;
  const total = q.livre + q.saldoAnterior || 1;
  const pSac = Math.min(100, ((f.sacado + f.descontos) / total) * 100);
  const pDisp = Math.min(100 - pSac, (f.disponivel / total) * 100);

  // insights dos gastos
  const ins = insightsGastos(q);
  const top = ins.cats[0];
  const fds = cfg.fimDeSemanaSantos;
  const dif = ins.anterior === null ? null : ins.total - ins.anterior;
  const insights = `
    <div class="ins">
      <div><span class="eyebrow">Na quinzena</span><b>${brl(ins.total)}</b><small>${brl(ins.porDia)} por dia</small></div>
      <div><span class="eyebrow">Mais gasto em</span><b>${top ? esc(top[0]) : '—'}</b><small>${top ? `${Math.round((top[1] / ins.total) * 100)}% do total` : 'sem gastos ainda'}</small></div>
      <div><span class="eyebrow">Fast food</span><b>${ins.ff}×</b><small>${ins.ff ? `${brl(ins.ffValor)} = ${fds ? Math.round((ins.ffValor / fds) * 100) : 0}% de uma viagem` : 'nenhum na quinzena'}</small></div>
      <div><span class="eyebrow">Vs. anterior</span><b class="${dif > 0 ? 'neg' : ''}">${dif === null ? '—' : (dif > 0 ? '+' : dif < 0 ? '−' : '') + brl(Math.abs(dif))}</b><small>${dif === null ? 'primeira quinzena' : dif > 0 ? 'gastou mais' : dif < 0 ? 'gastou menos' : 'igual'}</small></div>
    </div>
    ${ins.cats.length > 1 ? `<div class="cat-bar">${ins.cats.map(([c, v], k) => `<i style="flex:${v};opacity:${Math.max(0.3, 1 - k * 0.18)}" title="${esc(c)}"></i>`).join('')}</div>
      <div class="cat-leg">${ins.cats.slice(0, 4).map(([c, v], k) => `<span><i style="opacity:${Math.max(0.3, 1 - k * 0.18)}"></i>${esc(c)} ${brl(v)}</span>`).join('')}</div>` : ''}`;

  // histórico: gastos e saques juntos
  const itens = [
    ...q.gastos.map((g) => ({ ...g, k: 'gasto' })),
    ...q.saques.map((s) => ({ ...s, k: 'saque' }))
  ].sort((a, b) => (a.data < b.data ? 1 : a.data > b.data ? -1 : 0));
  const mostrar = UI.histTudo ? itens : itens.slice(0, 5);
  const hist = mostrar.map((g) => g.k === 'saque'
    ? `<div class="hist"><span class="hist-ic saque">${ic('wallet')}</span><span class="task-tx"><b>Saque</b><small>${dataCurta(g.data)} · saiu do montante</small></span><span class="pos">${brl(g.valor)}</span></div>`
    : `<div class="hist"><span class="hist-ic">${ic(g.categoria === 'Delivery' ? 'burger' : 'wallet')}</span><span class="task-tx"><b>${esc(g.categoria)}</b><small>${dataCurta(g.data)}${g.nota ? ' · ' + esc(g.nota) : ''}${g.descontado ? ' · descontado' : ''}</small></span><span class="neg">−${brl(g.valor)}</span>
       <button class="icon-sm" data-a="apagarGasto" data-id="${g.id}" aria-label="Apagar gasto">${ic('x')}</button></div>`).join('');

  // potes
  const libSem = somaLib(q, ['terca', 'sexta']);
  const libBau = somaLib(q, ['bau', 'nivel']);
  const r = taxaXp(q), xpQ = xpQuinzena(q);
  const desProg = progressoDesafio(q);
  const pote = (icone, nome, lib, cap, sub) => `
    <div class="pote"><span class="task-ic">${ic(icone)}</span>
      <div class="pote-tx"><div class="pote-top"><b>${nome}</b><span>${brl(lib)} <small>de ${brl(cap)}</small></span></div>
      <div class="bar thin"><i style="width:${cap ? Math.min(100, (lib / cap) * 100) : 0}%"></i></div><small>${sub}</small></div></div>`;

  // próximas liberações
  const prox = [];
  for (let k = 0, d = iso; k < 8 && d <= q.fim; k++, d = somaDias(d, 1)) {
    const w = diaSemana(d);
    if (w !== 2 && w !== 5) continue;
    if (d === iso && diaLer(d).fechado) continue;
    const c = calcSemanal(q, d);
    const teto = Math.max(0, tetoAcumulado(q, d) - f.sacado - f.descontos);
    prox.push(`<div><b>${w === 2 ? 'Terça' : 'Sexta'} ${dataCurta(d)}${d === iso ? ' · hoje' : ''}</b><span>${d === iso ? `teto ${brl(f.teto)}` : `corte até ${brl(Math.min(c.cheio * (w === 5 ? 1.4 : 1), capPote(q, 'semana') - somaLib(q, ['terca', 'sexta'])))} · teto ${brl(teto)}`}</span></div>`);
    if (prox.length >= 2) break;
  }
  if (!q.desafio.concluido) prox.push(`<div><b>Desafio</b><span>${brl(capPote(q, 'desafio'))} · ${Math.min(desProg, q.desafio.meta)}/${q.desafio.meta}</span></div>`);
  if (f.tickets.liberados < f.tickets.max) prox.push(`<div><b>Ticket de delivery</b><span>${f.tickets.run}/${cfg.delivery.diasSeguidos} dias bons seguidos</span></div>`);

  const tickets = Array.from({ length: f.tickets.max }, (_, k) => {
    const st = k < f.tickets.usados ? 'usado' : k < f.tickets.liberados ? 'livre' : 'travado';
    return `<div class="ticket ${st}">${ic(st === 'travado' ? 'lock' : 'ticket')}<span>${brl(cfg.delivery.ticket)}</span><small>${st === 'usado' ? 'usado' : st === 'livre' ? 'liberado' : `${cfg.delivery.diasSeguidos} dias bons`}</small></div>`;
  }).join('');

  return `
  <section class="hero money">
    <span class="eyebrow light">${f.hojeSaque ? 'Saque de hoje' : `Próximo saque · ${SEMANA[diaSemana(f.dataSaque)]} ${dataCurta(f.dataSaque)}`}</span>
    <div class="money-big" data-contar="${f.sacouHoje || f.valorSaque}">${brl(f.sacouHoje || f.valorSaque)}</div>
    ${f.sacouHoje && f.valorSaque > 0 ? `<p class="money-nota">${brl(f.disponivel)} ficaram para o próximo saque.</p>` : ''}
    <p class="money-nota">${f.sacouHoje ? 'Saque de hoje feito. O que liberar agora fica para o próximo.'
      : f.hojeSaque ? (f.manha.ok ? 'Um saque por dia de saque: tudo ou só uma parte. O que ficar, e o que passar do teto, soma no próximo.' : `Complete as obrigações da manhã (${f.manha.feitas} de ${f.manha.total}) para liberar. O XP da manhã ainda entra, até o teto.`)
      : `Fecha ${SEMANA[diaSemana(somaDias(f.dataSaque, -1))]} à meia-noite.`}
      ${f.paraDepois > 0 && !f.sacouHoje ? `<br>Teto deste saque: ${brl(f.teto)} · ${brl(f.paraDepois)} ficam para o próximo.` : ''}</p>
    <div class="money-row">
      <div><span class="eyebrow light">Já sacado</span><b>${brl(f.sacado)}</b></div>
      <div><span class="eyebrow light">Travado</span><b>${brl(f.travado)}</b></div>
      <div><span class="eyebrow light">Montante</span><b>${brl(f.montante)}</b></div>
    </div>
    <div class="bar duo"><i class="sac" style="width:${pSac.toFixed(1)}%"></i><i style="width:${pDisp.toFixed(1)}%"></i></div>
    <div class="bar-leg"><span><i class="sac"></i>Sacado</span><span><i></i>Liberado</span><span><i class="trav"></i>Travado</span></div>
    <button class="btn ${f.podeSacar ? 'light' : 'off'}" data-a="sacar" ${f.podeSacar ? '' : 'disabled'}>${f.podeSacar ? `Sacar (até ${brl(f.valorSaque)})`
      : f.sacouHoje ? `${ic('check')} Saque de hoje feito`
      : f.hojeSaque ? (f.manha.ok ? 'Nada liberado ainda' : `${ic('lock')} Feche a manhã para sacar`)
      : `Saque na ${SEMANA[diaSemana(f.dataSaque)]} ${dataCurta(f.dataSaque)}`}</button>
  </section>

  <button class="btn dark add" data-a="gasto">${ic('plus')} Gasto</button>

  <h3 class="sec">Gastos</h3>
  <section class="card">${insights}</section>

  <h3 class="sec">Histórico</h3>
  <section class="card list">${hist || '<p class="vazio">Nenhum gasto ou saque nesta quinzena.</p>'}
    ${itens.length > 5 ? `<button class="link" data-a="histTudo">${UI.histTudo ? 'Mostrar menos' : `Ver tudo (${itens.length})`}</button>` : ''}</section>

  <h3 class="sec">Próximas liberações</h3>
  <section class="card lista-mini">${prox.join('') || '<p class="vazio">Fim da quinzena chegando.</p>'}</section>

  <h3 class="sec">Potes · ${brl(f.liberado)} liberados</h3>
  <section class="card list">
    ${pote('bolt', 'XP', f.xp, capPote(q, 'xp'), f.xp >= capPote(q, 'xp') ? 'Pote cheio' : `${num(xpQ)} XP na quinzena · faltam ${r.xp - (xpQ % r.xp)} XP para +${brl(r.valor)}`)}
    ${pote('calendar', 'Terça e sexta', libSem, capPote(q, 'semana'), `Corte de terça (sex a seg) e de sexta (ter a qui), à meia-noite`)}
    ${pote('chest', 'Baú surpresa', libBau, capPote(q, 'bau'), `Um baú por dia (primeiro bônus) · até ${brl(bauMax())}`)}
    ${pote('target', 'Desafio', q.desafio.concluido ? capPote(q, 'desafio') : 0, capPote(q, 'desafio'), `${esc(q.desafio.texto)} · ${q.desafio.concluido ? 'cumprido' : `${Math.min(desProg, q.desafio.meta)} de ${q.desafio.meta}`}`)}
  </section>

  <h3 class="sec">Delivery</h3>
  <section class="card"><div class="tickets">${tickets}</div>
    <p class="nota">Cada ticket abre com ${cfg.delivery.diasSeguidos} dias bons seguidos. O que sobrar vira disponível para saque no fim.</p></section>

  <section class="card santos">
    <span class="task-ic">${ic('wave')}</span>
    <div class="task-tx"><span class="eyebrow">Caixa de viagem</span><b>${brl(S.santos)}</b><small>+${brl(santosFixo(q))} liberados no dia do pagamento (${dataCurta(q.inicio)}). Para hospedagem e os custos mais pesados; o resto vem dos saques.</small></div>
    <button class="santos-usar" data-a="usarSantos">Usar</button>
  </section>`;
}

// Editor dos fixos da quinzena atual (usado na aba Fixos e na folha do dia de pagamento)
function fixosEditorHtml() {
  const q = S.quinzena;
  return `
    <label class="inline">Entrada<input type="number" inputmode="decimal" value="${q.entrada}" data-qf="entrada" id="qf-entrada"></label>
    <label class="inline">Travado da anterior<input type="number" inputmode="decimal" value="${q.travadoAnterior || 0}" data-qf="travado" id="qf-travado"></label>
    <label class="inline">Liberado da anterior<input type="number" inputmode="decimal" value="${q.saldoAnterior || 0}" data-qf="saldo" id="qf-saldo"></label>
    ${q.fixos.map((fx, i) => `
      <div class="fixo-ed q">
        <button class="check-box ${fx.pago ? 'on' : ''}" data-a="pagarFixo" data-k="${i}" aria-label="Pago">${ic('check')}</button>
        <input type="text" value="${esc(fx.nome)}" data-qf="${i}|nome" id="qf-${i}-n" aria-label="Nome">
        <input type="number" inputmode="decimal" value="${fx.valor}" data-qf="${i}|valor" id="qf-${i}-v" aria-label="Valor">
        <button class="icon-sm" data-a="qRemFixo" data-i="${i}" aria-label="Remover">${ic('x')}</button>
      </div>`).join('')}
    <button class="link" data-a="qAddFixo">${ic('plus')} Fixo</button>
    <div class="fixo total"><span class="task-tx"><b>Dinheiro livre</b><small data-livre-sub>${livreSub(q)}</small></span><b data-livre>${brl(q.livre)}</b></div>`;
}
const livreSub = (q) => `entrada menos fixos${q.fator < 1 ? ` × ${Math.round(q.fator * 100)}% (começou dia ${paraData(inicioUtil(q)).getDate()})` : ''}${q.travadoAnterior ? ` + ${brl(q.travadoAnterior)} travados da anterior` : ''}`;

function renderGranaFixos() {
  const q = S.quinzena;
  const pagos = q.fixos.filter((f) => f.pago).length;
  return `
  ${q.fixosOk || S.sim.data !== q.inicio ? '' : `<section class="card aviso">${ic('calendar')}<div><b>Dia de pagamento</b><small>Confira quanto foi cada fixo nesta quinzena e confirme.</small></div></section>`}
  <section class="card form" data-fixos>${fixosEditorHtml()}</section>
  <p class="nota">Vale só para esta quinzena (${dataCurta(q.inicio)} a ${dataCurta(q.fim)}). Marque cada fixo quando pagar: ${pagos} de ${q.fixos.length} pagos.</p>
  ${q.fixosOk ? '' : `<button class="btn" data-a="confirmarFixos">Confirmar fixos</button>`}
  <button class="btn ghost" data-a="fixosPadrao">Usar como padrão nas quinzenas do dia ${q.tipo}</button>`;
}

function abrirFixosFolha() {
  const q = S.quinzena;
  abrirFolha(`
    <div class="sheet-head"><span class="sheet-ic">${ic('calendar')}</span><div><span class="eyebrow">Dia de pagamento · dia ${q.tipo}</span><h3>Custos fixos</h3></div></div>
    <p class="nota">Confira quanto foi cada fixo nestes 15 dias. O dinheiro livre da quinzena sai daqui e entra travado.</p>
    <div class="form" data-fixos>${fixosEditorHtml()}</div>
    <button class="btn" data-a="confirmarFixos">Confirmar fixos</button>`);
}
// Redesenha o editor de fixos onde ele estiver aberto
function atualizarFixos() {
  document.querySelectorAll('#folha [data-fixos]').forEach((el) => { el.innerHTML = fixosEditorHtml(); });
}

function abrirGasto() {
  let valor = null;
  abrirFolha(`
    <div class="sheet-head"><span class="sheet-ic">${ic('wallet')}</span><div><span class="eyebrow">Dois toques</span><h3>Novo gasto</h3></div></div>
    <p class="nota">Registro do que você gastou com o dinheiro já sacado. Entra no histórico e nos insights.</p>
    <span class="eyebrow">1. Valor</span>
    <div class="chips" data-s="v">${[10, 20, 35, 50, 100].map((v) => `<button class="chip" data-v="${v}">${brl(v)}</button>`).join('')}
      <input class="chip-in" type="number" inputmode="decimal" placeholder="Outro" min="1"></div>
    <span class="eyebrow">2. Categoria</span>
    <div class="chips cats off" data-s="c">${categorias().map((c) => `<button class="chip" data-c="${esc(c)}">${esc(c)}</button>`).join('')}<button class="chip nova" data-s="nova">${ic('plus')} Nova</button></div>
    <div class="nova-cat" data-s="novacat" hidden><input type="text" maxlength="24" placeholder="Nome da categoria"><button class="btn dark" data-s="criar">Criar e usar</button></div>`,
  (el) => {
    const cats = el.querySelector('[data-s="c"]');
    const escolhe = (v) => { valor = v; cats.classList.toggle('off', !(v > 0)); };
    el.querySelector('[data-s="v"]').addEventListener('click', (e) => {
      const b = e.target.closest('[data-v]'); if (!b) return;
      el.querySelectorAll('[data-s="v"] .chip').forEach((c) => c.classList.toggle('on', c === b));
      escolhe(Number(b.dataset.v));
    });
    el.querySelector('.chip-in').addEventListener('input', (e) => { el.querySelectorAll('[data-s="v"] .chip').forEach((c) => c.classList.remove('on')); escolhe(Number(e.target.value)); });
    const lancar = (cat) => {
      S.quinzena.gastos.push({ id: uid(), data: S.sim.data, valor, categoria: cat });
      salvar(); fecharFolha(); render();
      toast(`${brl(valor)} em ${cat}`);
    };
    cats.addEventListener('click', (e) => {
      if (e.target.closest('[data-s="nova"]')) { const box = el.querySelector('[data-s="novacat"]'); box.hidden = false; box.querySelector('input').focus(); return; }
      const b = e.target.closest('[data-c]'); if (!b || !(valor > 0)) return;
      lancar(b.dataset.c);
    });
    el.querySelector('[data-s="criar"]').addEventListener('click', () => {
      const nome = el.querySelector('[data-s="novacat"] input').value.trim().replace(/\s+/g, ' ');
      if (!nome) return toast('Dê um nome para a categoria');
      if (!(valor > 0)) return toast('Escolha o valor primeiro');
      const lista = categorias();
      const existe = lista.find((c) => c.toLowerCase() === nome.toLowerCase());
      if (!existe) S.config.categorias = [...lista.filter((c) => c !== 'Outro'), nome, ...(lista.includes('Outro') ? ['Outro'] : [])];
      lancar(existe || nome);
    });
  });
}

// --- Progresso ---
// Grana já conquistada e presa até a próxima liberação (próximo saque), com o XP que gerou.
// Conta só o que entrou desde o último saque: XP (em blocos de 100), baús e o corte de dias bons.
function pendenteSaque(q = S.quinzena) {
  const iso = S.sim.data, f = financas(q), r = taxaXp(q);
  const ult = q.saques[q.saques.length - 1];
  const xpAntes = ult ? (ult.xpQ ?? xpEntre(q.inicio, ult.data)) : 0;
  const nLib = ult ? (ult.nLib ?? q.liberacoes.filter((l) => l.data <= ult.data).length) : 0;
  const novas = q.liberacoes.slice(nLib);
  // nesta tela o XP conta de 1 em 1: cada XP vale valor/100 (o saque real ainda libera em blocos de 100)
  const porXp = r.valor / r.xp;
  const xpNovo = Math.max(0, xpQuinzena(q) - xpAntes);
  const restaPote = Math.max(0, capPote(q, 'xp') - Math.min(capPote(q, 'xp'), xpAntes * porXp));
  const doXp = Math.floor(Math.min(restaPote, xpNovo * porXp) * 100) / 100;
  const doXpBloco = Math.max(0, liberadoXp(q) - Math.min(capPote(q, 'xp'), Math.floor(xpAntes / r.xp) * r.valor));
  const baus = soma(novas.filter((l) => ['bau', 'nivel'].includes(l.tipo)).map((l) => l.valor));
  const cortesFeitos = soma(novas.filter((l) => ['terca', 'sexta'].includes(l.tipo)).map((l) => l.valor));
  // corte de dias bons que ainda vai cair à meia-noite antes do próximo saque
  const alvo = f.hojeSaque && !f.sacouHoje ? iso : proximoSaque(somaDias(iso, 1));
  const naQuinzena = entre(alvo, q.inicio, q.fim);
  const corte = naQuinzena && alvo > iso ? calcSemanal(q, alvo) : null;
  const cortes = cortesFeitos + (corte ? corte.valor : 0);
  const antes = Math.max(0, f.disponivel - doXpBloco - baus - cortesFeitos); // sobra de liberações anteriores
  const bruto = Math.max(0, f.disponivel - doXpBloco + doXp) + (corte ? corte.valor : 0);
  const teto = naQuinzena ? Math.max(0, tetoAcumulado(q, alvo) - q.sacado - f.descontos) : bruto;
  const total = Math.max(0, Math.min(bruto, teto));
  const bonusCurto = soma(S.xpLog.filter((e) => e.id.startsWith('cb:') && entre(e.data, q.inicio, q.fim) && (!ult || e.data >= ult.data)).map((e) => e.xp));
  return { bonusCurto, alvo, naQuinzena, hoje: alvo === iso, total, bruto, teto, xpNovo, doXp, porXp, baus, cortes, corte, antes, r, cheio: liberadoXp(q) >= capPote(q, 'xp') };
}
function cardPendente() {
  const p = pendenteSaque();
  const quando = p.naQuinzena ? `${p.hoje ? 'Hoje' : SEMANA[diaSemana(p.alvo)]} ${dataCurta(p.alvo)}` : 'no pagamento';
  const linha = (rot, sub, v) => `<div class="pend-linha"><span><b>${rot}</b>${sub ? `<small>${sub}</small>` : ''}</span><em>${brl(v)}</em></div>`;
  return `
  <section class="card pend">
    <span class="eyebrow">Pendente para sacar · ${quando}</span>
    <div class="pend-topo"><b class="pend-valor">${brl(p.total)}</b><span class="pend-xp">${ic('star')} ${num(p.xpNovo)} XP</span></div>
    <div class="pend-lista">
      ${linha('XP', `${num(p.xpNovo)} XP desde o último saque${p.bonusCurto ? ` · inclui +${num(p.bonusCurto)} XP de bônus de saque curto (+${(S.config.saqueCurto || {}).bonusXp}%)` : ''}`, p.doXp)}
      ${p.cortes || p.corte ? linha('Dias bons', p.corte ? `${p.corte.bons} de ${p.corte.total} dias · corte ${SEMANA_CURTA[diaSemana(somaDias(p.alvo, -1))]} à meia-noite` : 'corte de hoje', p.cortes) : ''}
      ${p.baus ? linha('Baús', '', p.baus) : ''}
      ${p.antes > 0.009 ? linha('Sobra de antes', 'liberado e ainda não sacado', p.antes) : ''}
    </div>
    <small class="pend-nota">${p.cheio ? 'Pote de XP da quinzena cheio: XP agora conta só para o nível.' : `Cada XP soma R$${p.porXp.toFixed(4).replace('.', ',')} · ${num(p.xpNovo)} XP = ${brl(p.doXp)}`}</small>
    ${p.bruto > p.teto + 0.009 ? `<small class="pend-nota">Teto deste saque: ${brl(p.teto)}. O resto fica para o seguinte.</small>` : ''}
  </section>`;
}

// Progresso › Danos: metas, semanas anteriores, gasto e registros
function renderDanos() {
  const iso = S.sim.data, q = S.quinzena;
  const cards = TIPOS_DANO.map((t) => {
    const s = statusDano(t.id);
    const pct = s.meta ? Math.min(100, (s.n / s.meta) * 100) : (s.n ? 100 : 0);
    const estado = s.n > s.meta ? 'passou' : s.n === s.meta && s.meta > 0 ? 'limite' : '';
    const gasto = soma(q.gastos.filter((g) => g.categoria === t.categoria).map((g) => g.valor));
    // últimas 4 semanas (ou quinzenas, no delivery: só a atual)
    const semanas = t.periodo === 'semana' ? [3, 2, 1, 0].map((k) => {
      const ref = somaDias(semanaDe(iso).ini, -7 * k), fimS = minIso(somaDias(ref, 6), iso);
      const n = registrosDano(t.id, ref, fimS).length;
      return `<div class="dsem ${n > s.meta ? 'passou' : ''}"><i style="height:${Math.max(4, Math.min(100, s.meta ? (n / s.meta) * 100 : n * 25))}%"></i><span>${k === 0 ? 'esta' : dataCurta(ref)}</span><b>${n}</b></div>`;
    }).join('') : '';
    return `
    <section class="card dano-card ${estado}">
      <div class="dano-topo">
        <span class="task-ic">${ic(t.icone)}</span>
        <div class="dano-tt"><b>${t.nome}</b><small>${t.periodo === 'semana' ? `meta: até ${s.meta} por semana` : `meta: ${s.meta} na quinzena (tickets)`}</small></div>
        <b class="dano-num">${s.n}<small>/${s.meta}</small></b>
      </div>
      <div class="rumo-bar"><i class="essa" style="width:${pct.toFixed(1)}%"></i></div>
      <div class="dano-pe">
        <span>${s.rotulo}${estado === 'passou' ? ' · passou da meta' : estado === 'limite' ? ' · no limite' : ` · ${Math.max(0, s.meta - s.n)} de folga`}${gasto ? ` · ${brl(gasto)} gastos na quinzena` : ''}</span>
        ${t.periodo === 'semana' ? `<button class="editar-meta" data-a="editarMetaDano" data-k="${t.id}">${ic('sliders')} Editar meta</button>`
          : `<span class="dano-tk">${s.ti.liberados} ticket${s.ti.liberados === 1 ? '' : 's'} liberado${s.ti.liberados === 1 ? '' : 's'}</span>`}
      </div>
      ${semanas ? `<div class="dsemanas">${semanas}</div>` : ''}
      <button class="btn ghost sm" data-a="dano" data-k="${t.id}">${ic('plus')} Registrar ${t.nome.toLowerCase()}</button>
    </section>`;
  }).join('');
  const recentes = intervalo(somaDias(iso, -13), iso).reverse().flatMap((d) => TIPOS_DANO.flatMap((t) => registrosDano(t.id, d, d).map((r) => ({ ...r, t }))));
  const lista = recentes.slice(0, 12).map((r) => `<div class="hist"><span class="hist-ic">${ic(r.t.icone)}</span><span class="task-tx"><b>${r.t.nome}</b><small>${dataCurta(r.data)}${r.valor ? ` · ${brl(r.valor)}` : ''}${r.ticket ? ' · ticket' : ''}</small></span>${r.t.id !== 'delivery' ? `<button class="icon-sm" data-a="apagarDano" data-iso="${r.data}" data-id="${r.id}" aria-label="Apagar">${ic('trash')}</button>` : ''}</div>`).join('');
  const c = cfgBloqueio(), bloq = somaBloqueio(q), nBloq = (q.bloqueios || []).length;
  const caixa = `
  <section class="card caixa-bloq ${c.ativo ? '' : 'off'}">
    <div class="caixa-topo"><span class="eyebrow">${ic('lock')} Caixa bloqueada</span><button class="editar-meta" data-a="configBloqueio">${ic('sliders')} Configurar</button></div>
    <b class="caixa-valor" data-bloq="${bloq.toFixed(2)}">${brl(bloq)}</b>
    <small>${c.ativo ? `${nBloq} ${nBloq === 1 ? 'punição' : 'punições'} nesta quinzena · sai do montante desta quinzena (o disponível para saque não muda) e entra no livre da próxima (${dataCurta(somaDias(q.fim, 1))})` : 'Desligada: os danos não bloqueiam dinheiro.'}</small>
    ${c.ativo ? `<div class="caixa-regras">${TIPOS_DANO.map((t) => `<span>${ic(t.icone)} ${brl(Number(c.valores[t.id]) || 0)}</span>`).join('')}<span class="muted">${c.soAcimaMeta ? 'só acima da meta' : 'a cada vez'}</span></div>` : ''}
  </section>`;
  return `
  ${caixa}
  <p class="nota">Registre em Hoje › Danos. Beber e fumar contam por semana (seg a dom); delivery segue os tickets da quinzena.</p>
  ${cards}
  <h3 class="sec">Últimos 14 dias</h3>
  <section class="card list danos-hist">${lista || '<p class="vazio">Nenhum registro. Boa.</p>'}</section>`;
}

// Configurar a caixa bloqueada: liga/desliga, valor por tipo e quando cobra
function abrirConfigBloqueio() {
  const c = clone(cfgBloqueio()); c.valores = c.valores || {};
  abrirFolha(`
    <div class="sheet-head"><span class="sheet-ic warn">${ic('lock')}</span><div><span class="eyebrow">Punição por dano</span><h3>Caixa bloqueada</h3></div></div>
    <p class="nota">Cada dano tira esse valor do montante desta quinzena (a parte que ainda não foi liberada). O disponível para saque não muda. O dinheiro não some: entra no livre da próxima quinzena.</p>
    <label class="tg-linha"><span><b>Ligada</b><small>Bloquear dinheiro nos danos</small></span><input type="checkbox" data-s="ativo" ${c.ativo ? 'checked' : ''}></label>
    <div class="bloq-valores">${TIPOS_DANO.map((t) => `
      <label class="bloq-v"><span class="task-ic">${ic(t.icone)}</span><b>${t.nome}</b><span class="bloq-in">R$<input type="number" inputmode="decimal" min="0" step="1" value="${Number(c.valores[t.id]) || 0}" data-k="${t.id}"></span></label>`).join('')}</div>
    <label class="tg-linha"><span><b>Só acima da meta</b><small>Dentro da meta não bloqueia nada</small></span><input type="checkbox" data-s="acima" ${c.soAcimaMeta ? 'checked' : ''}></label>
    <div class="row2"><button class="btn ghost" data-fechar>Cancelar</button><button class="btn dark" data-s="ok">Salvar</button></div>`,
  (el) => el.querySelector('[data-s="ok"]').addEventListener('click', () => {
    c.ativo = el.querySelector('[data-s="ativo"]').checked;
    c.soAcimaMeta = el.querySelector('[data-s="acima"]').checked;
    el.querySelectorAll('[data-k]').forEach((i) => { c.valores[i.dataset.k] = Math.max(0, Number(i.value) || 0); });
    S.config.bloqueio = c; salvar(); fecharFolha(); render();
    toast(c.ativo ? 'Caixa bloqueada atualizada' : 'Caixa bloqueada desligada');
  }));
}

function renderProgresso() {
  const iso = S.sim.data, xp = xpTotal(), n = nivelInfo(xp);
  const seq = sequencia(iso);
  // últimos 7 dias
  const sete = intervalo(somaDias(iso, -6), iso).map((d) => {
    const st = d < S.inicioApp ? 'fora' : ehBom(d) ? 'on' : d === iso ? 'hoje' : diaLer(d).fechado ? 'off' : 'fora';
    return `<div class="wk ${st}"><span>${SEMANA_LETRA[diaSemana(d)]}</span><i>${st === 'on' ? ic('check') : ''}</i></div>`;
  }).join('');

  // caminho até Surfista
  const r = xp % CICLO_NIVEL;
  const caminho = NIVEIS.map(([nv, nome, min]) => {
    const st = nv < n.nivel ? 'ok' : nv === n.nivel ? 'atual' : 'prox';
    return `<div class="path ${st}"><span class="path-n">${st === 'ok' ? ic('check') : nv}</span><div><b>${esc(nome)}</b><small>${st === 'prox' ? `faltam ${num(min - r)} XP` : st === 'atual' ? `${num(n.atual)} de ${num(n.falta)} XP` : `${num(min)} XP`}</small></div></div>`;
  }).join('');

  // mapa de 14 dias
  const dias14 = intervalo(somaDias(iso, -13), iso);
  const mapa = habitos().map((h) => `
    <div class="map-row"><span class="map-lbl">${esc(h.nome)}</span>${dias14.map((d) => {
      const fr = partesFeitas(d, h) / h.partes.length;
      return `<i class="${fr >= 1 ? 'on' : fr > 0 ? 'meio' : ''} ${d < S.inicioApp ? 'fora' : ''}"></i>`;
    }).join('')}</div>`).join('');
  const mapaHead = `<div class="map-row head"><span class="map-lbl"></span>${dias14.map((d) => `<span>${paraData(d).getDate()}</span>`).join('')}</div>`;

  // médias dos últimos 30 dias (dias que já existem)
  const d30 = intervalo(somaDias(iso, -29), iso).filter((d) => d >= S.inicioApp && (diaLer(d).fechado || d === iso));
  const ag = habito('agua');
  const litros = ag && d30.length ? soma(d30.map((d) => partesFeitas(d, ag))) * S.config.garrafaMl / 1000 / d30.length : 0;
  const treinos30 = treinosEntre(somaDias(iso, -29), iso);
  let fruta = 0;
  for (let d = habitoFeitoId(iso, 'frutas') ? iso : somaDias(iso, -1); d >= S.inicioApp && habitoFeitoId(d, 'frutas'); d = somaDias(d, -1)) fruta++;
  const bons30 = d30.filter(ehBom).length;

  const hist = S.historico.map((h) => `<div><b>${dataCurta(h.inicio)} a ${dataCurta(h.fim)}</b><span>${h.diasBons}/${h.dias} bons · ${brl(h.liberado)} liberados${h.travadoPassa ? ` · ${brl(h.travadoPassa)} passaram` : ''}</span></div>`).join('');

  const abaP = UI.progAba || 'evolucao';
  const abasP = `<div class="seg grana-abas">${[['evolucao', 'Evolução'], ['danos', 'Danos']].map(([k, nm]) => `<button class="${abaP === k ? 'on' : ''}" data-a="progAba" data-k="${k}">${nm}</button>`).join('')}</div>`;
  if (abaP === 'danos') return `
  <div class="page-head"><span class="eyebrow">${num(xp)} XP no total</span><h1>Progresso</h1></div>
  ${abasP}
  ${renderDanos()}`;
  return `
  <div class="page-head"><span class="eyebrow">${num(xp)} XP no total</span><h1>Progresso</h1></div>
  ${abasP}
  ${cardPendente()}
  <section class="card">
    <div class="card-head"><div><span class="eyebrow">Sequência</span><h2>${seq} <small>${seq === 1 ? 'dia' : 'dias'} · melhor ${maiorSequencia()}</small></h2></div>${ic('flame', 'flame-big')}</div>
    <div class="week">${sete}</div>
  </section>

  <h3 class="sec">Médias de 30 dias</h3>
  <div class="grid2">
    <div class="card stat"><span class="eyebrow">Água por dia</span><b>${litros.toFixed(1).replace('.', ',')} L</b><small>meta ${(S.config.metaAguaMl / 1000).toFixed(1).replace('.', ',')} L</small></div>
    <div class="card stat"><span class="eyebrow">Treinos</span><b>${treinos30}</b><small>nos últimos 30 dias</small></div>
    <div class="card stat"><span class="eyebrow">Fruta seguida</span><b>${fruta}</b><small>${fruta === 1 ? 'dia' : 'dias'} com 2 frutas</small></div>
    <div class="card stat"><span class="eyebrow">Dias bons</span><b>${bons30}<small>/${d30.length}</small></b><small>${d30.length ? Math.round((bons30 / d30.length) * 100) : 0}% dos dias</small></div>
  </div>

  <h3 class="sec">Últimos 14 dias</h3>
  <section class="card map">${mapaHead}${mapa}</section>

  <h3 class="sec">Caminho até Surfista${n.estrelas ? ` · ${n.estrelas} estrela${n.estrelas > 1 ? 's' : ''}` : ''}</h3>
  <section class="card paths">${caminho}</section>

  ${hist ? `<h3 class="sec">Quinzenas fechadas</h3><section class="card lista-mini">${hist}</section>` : ''}

  <h3 class="sec">Ajustes</h3>
  <section class="menu">
    <div class="menu-linha tema">
      <span class="menu-ic">${ic(S.config.tema === 'claro' ? 'sun' : 'moon')}</span>
      <span class="menu-tx"><b>Tema</b><small>${S.config.tema === 'claro' ? 'Claro' : 'Escuro'}</small></span>
      <div class="seg mini">${[['escuro', 'Escuro'], ['claro', 'Claro']].map(([k, n]) => `<button class="${(S.config.tema || 'escuro') === k ? 'on' : ''}" data-a="tema" data-k="${k}">${n}</button>`).join('')}</div>
    </div>
    ${[
      ['voce', 'sliders', 'Perfil', `${esc(S.config.nome)} · dormir ${S.config.horaDormir}`],
      ['habitos', 'check', 'Hábitos', `${minimos().length} obrigações · ${extras().length} bônus`],
      ['desafios', 'target', 'Desafios', (() => { const a = listaDesafios().filter((dz) => dz.status === 'ativo').length, t = listaDesafios().length; return t ? `${a} em andamento · ${t - a} anteriores` : 'Nenhum desafio ainda'; })()],
      ['orcamento', 'wallet', 'Orçamento', 'Entradas e fixos padrão'],
      ['saque-curto', 'bolt', 'Saque curto', `+${(S.config.saqueCurto || {}).bonusXp ?? 50}% de XP quando o saque cai a menos de ${(S.config.saqueCurto || {}).dias ?? 2} dias do pagamento`],
      ['logo', 'image', 'Logo e pet', `Logo ${S.config.logo || 6} · ${esc((S.config.pet || {}).nome || 'João Frango')}`],
      ['ia', 'spark', 'IA do coach', CHAT.provedores && CHAT.provedores.length ? 'Escolher a IA' : 'Gemini, Groq ou OpenAI'],
      ['modo', 'calendar', 'Modo', S.sim.teste ? 'Teste (simulador)' : 'Valendo'],
      ['regras', 'book', 'Regras', 'XP, saques, baús e potes']
    ].map(([sec, icone, nome, sub]) => `<button class="menu-linha" data-a="irAjustes" data-sec="${sec}"><span class="menu-ic">${ic(icone)}</span><span class="menu-tx"><b>${nome}</b><small>${sub}</small></span>${ic('next')}</button>`).join('')}
  </section>`;
}

// --- Ajustes ---
function renderAjustes() {
  const c = S.config;
  const hab = habitos().map((h) => `
    <button class="hist" data-a="editarHabito" data-h="${h.id}"><span class="task-ic">${ic(h.icone)}</span>
      <span class="task-tx"><b>${esc(h.nome)}</b><small>${h.tipo === 'minimo' ? 'Mínimo' : 'Extra'} · ${h.xp} XP · ${h.partes.map((p) => PERIODOS[p.periodo] || 'Todos').join(', ')}</small></span>${ic('next')}</button>`).join('');

  const dzs = listaDesafios().map((dz) => `
    <button class="hist" data-a="editarDesafio" data-id="${dz.id}"><span class="task-ic">${ic(dz.status === 'concluido' ? 'trophy' : dz.status === 'falhou' ? 'x' : 'target')}</span>
      <span class="task-tx"><b>${esc(dz.nome)}</b><small>${dz.status === 'ativo' ? `${ticksDesafio(dz)} de ${dz.dias} dias · até ${dataCurta(fimDesafio(dz))}` : dz.status === 'concluido' ? `${dz.dias} dias · completo` : `${dz.dias} dias · quebrou no dia ${ticksDesafio(dz) + 1}`}</small></span>${ic('next')}</button>`).join('');

  const orc = (k, rot) => {
    const o = c.orcamento[k];
    return `<section class="card form">
      <div class="card-head"><div><span class="eyebrow">${rot}</span><h2>${brl(o.entrada - soma(o.fixos.map((f) => f.valor)))} <small>livre</small></h2></div></div>
      <label class="inline">Entrada<input type="number" inputmode="decimal" value="${o.entrada}" data-orc="${k}|entrada"></label>
      ${o.fixos.map((f, i) => `<div class="fixo-ed"><input type="text" value="${esc(f.nome)}" data-orc="${k}|${i}|nome" aria-label="Nome"><input type="number" inputmode="decimal" value="${f.valor}" data-orc="${k}|${i}|valor" aria-label="Valor"><button class="icon-sm" data-a="removerFixo" data-k="${k}" data-i="${i}" aria-label="Remover">${ic('x')}</button></div>`).join('')}
      <button class="link" data-a="addFixo" data-k="${k}">${ic('plus')} Fixo</button>
    </section>`;
  };

  const frases = c.frases.map((f, i) => `
    <button class="hist" data-a="editarFrase" data-i="${i}"><span class="quote-img sm">${f.imagem ? `<img src="${f.imagem}" alt="">` : `<span>${esc(iniciais(f.autor))}</span>`}</span>
    <span class="task-tx"><b>${esc(f.texto)}</b><small>${esc(f.autor)}</small></span></button>`).join('');

  const p = c.potes, b = c.xpBonus;
  return `
  <div class="page-head row"><button class="icon-btn dark" data-a="ir" data-aba="progresso" aria-label="Voltar">${ic('back')}</button><div><span class="eyebrow">Configuração</span><h1>Ajustes</h1></div></div>

  <h3 class="sec" id="aj-voce">Você</h3>
  <section class="card form">
    <label class="inline">Nome<input type="text" value="${esc(c.nome)}" data-cfg="nome"></label>
    <label class="inline">Horário de dormir<input type="time" value="${esc(c.horaDormir)}" data-cfg="horaDormir"></label>
    <label class="inline">Garrafa (ml)<input type="number" inputmode="numeric" value="${c.garrafaMl}" data-cfg="garrafaMl" data-num></label>
    <label class="inline">Meta de água (ml)<input type="number" inputmode="numeric" value="${c.metaAguaMl}" data-cfg="metaAguaMl" data-num></label>
    <label class="inline">Fim de semana de viagem (custo)<input type="number" inputmode="decimal" value="${c.fimDeSemanaSantos}" data-cfg="fimDeSemanaSantos" data-num></label>
  </section>

  <h3 class="sec" id="aj-modo">Modo</h3>
  <section class="card form">
    <div class="modo"><b>${S.sim.teste ? 'Modo teste' : 'Valendo'}</b><small>${S.sim.teste ? 'Data simulada e botões para avançar os dias.' : `Data e hora reais desde ${dataCurta(S.inicioApp)}.`}${NUVEM.ativo ? ' Salvo na nuvem.' : ' Salvo só neste aparelho.'}</small></div>
    ${S.sim.teste ? '<button class="btn" data-a="comecarDeVerdade">Começar de verdade hoje</button>' : '<button class="btn ghost" data-a="abrirModoTeste">Abrir modo teste</button>'}
  </section>

  ${CHAT.provedores && CHAT.provedores.length ? `
  <h3 class="sec" id="aj-ia">IA do coach</h3>
  <section class="card list">
    ${[{ id: '', nome: 'Padrão do servidor', modelo: (CHAT.provedores.find((x) => x.id === CHAT.padrao) || {}).nome || '' }, ...CHAT.provedores].map((x) => `
      <button class="fixo ${(S.config.iaProvedor || '') === x.id ? 'pago' : ''}" data-a="iaProvedor" data-id="${x.id}">
        <span class="check-box">${ic('check')}</span><span class="task-tx"><b>${esc(x.nome)}</b><small>${esc(x.modelo)}${x.gratis ? ' · gratuito' : ''}</small></span>
      </button>`).join('')}
  </section>` : ''}

  <h3 class="sec" id="aj-habitos">Hábitos</h3>
  <section class="card list">${hab}<button class="link" data-a="editarHabito" data-h="">${ic('plus')} Novo hábito</button></section>

  <h3 class="sec" id="aj-desafios">Desafios</h3>
  <section class="card list">${dzs || '<p class="nota">Nenhum desafio ainda.</p>'}<button class="link" data-a="abrirDesafios">${ic('plus')} Novo desafio</button></section>

  <h3 class="sec" id="aj-orcamento">Orçamento</h3>
  <p class="nota">Padrão usado quando cada quinzena abre. Para mudar só a quinzena atual, use Grana › Fixos.</p>
  ${orc('d15', 'Quinzena do dia 15')}
  ${orc('d30', 'Quinzena do dia 30')}
  <section class="card form">
    <label class="inline">Delivery por quinzena<input type="number" value="${c.delivery.total}" data-cfg="delivery.total" data-num></label>
    <label class="inline">Valor do ticket<input type="number" value="${c.delivery.ticket}" data-cfg="delivery.ticket" data-num></label>
    <label class="inline">Dias bons para 1 ticket<input type="number" value="${c.delivery.diasSeguidos}" data-cfg="delivery.diasSeguidos" data-num></label>
  </section>
  <h3 class="sec" id="aj-saque-curto">Saque curto</h3>
  <section class="card form">
    <label class="inline">Bônus de XP do saque curto (%)<input type="number" value="${(c.saqueCurto || {}).bonusXp ?? 50}" data-cfg="saqueCurto.bonusXp" data-num></label>
    <label class="inline">Saque curto: menos de quantos dias<input type="number" value="${(c.saqueCurto || {}).dias ?? 2}" data-cfg="saqueCurto.dias" data-num></label>
    <p class="nota">Quando o primeiro saque da quinzena chega em menos desses dias depois do pagamento, o XP desses dias ganha o bônus (inclusive o que já foi feito).</p>
  </section>

  <h3 class="sec" id="aj-categorias">Categorias de gasto</h3>
  <section class="card cats-aj"><div class="chips">${categorias().map((c) => `<span class="chip cat-x">${esc(c)}<button data-a="apagarCategoria" data-c="${esc(c)}" aria-label="Apagar ${esc(c)}">${ic('x')}</button></span>`).join('')}</div>
    <p class="nota">Crie novas na hora de registrar um gasto (Grana › Novo gasto › Nova).</p></section>

  <h3 class="sec" id="aj-regras">Regras</h3>
  <section class="card lista-mini regras">
    <div><b>Dia bom (todos os mínimos)</b><span>+${c.xpDiaBom} XP</span></div>
    <div><b>Recorde no treino (até ${b.maxRecordes})</b><span>+${b.recorde} cada</span></div>
    <div><b>Intensidade 8+ / mais de 45 min</b><span>+${b.intensidade} / +${b.duracao}</span></div>
    <div><b>3 treinos na semana (sex a qui)</b><span>+${b.semana3} XP no corte de sexta</span></div>
    <div><b>7 dias bons seguidos</b><span>+${b.sequencia7} XP</span></div>
    <div><b>Potes do dinheiro livre</b><span>XP ${p.xp * 100}% · terça/sexta ${p.semana * 100}% · baú ${p.bau * 100}% · desafio ${p.desafio * 100}%</span></div>
    <div><b>XP em dinheiro</b><span>${brl(taxaXp().valor)} a cada 100 XP nesta quinzena. O pote de XP enche na meta de ${num(taxaXp().meta)} XP = ${diasUteis(S.quinzena)} dias × ${xpDiaIdeal()} XP (obrigações ${xpObrigacoesDia()} + dia bom ${c.xpDiaBom} + bônus ${c.xpBonusAlvoDia ?? 150}). Passou da meta, o XP conta só para o nível.</span></div>
    <div><b>Baú do dia</b><span>O primeiro bônus de cada dia abre um baú: vazio, ${brl(bauBase())}, ${brl(bauBase() * 3)} ou ${brl(bauBase() * 8)}. Em média, a quinzena paga o pote inteiro.</span></div>
    <div><b>Corte</b><span>Meia-noite que começa a terça (dias bons de sex a seg) e a sexta (ter a qui). O valor do saque fecha aí.</span></div>
    <div><b>Saque</b><span>Um por terça e sexta, depois das obrigações da manhã. O XP da manhã ainda entra.</span></div>
    <div><b>Saque curto</b><span>Primeiro saque a menos de ${(c.saqueCurto || {}).dias ?? 2} dias do pagamento: +${(c.saqueCurto || {}).bonusXp ?? 50}% de XP nesses dias</span></div>
    <div><b>Teto do saque</b><span>Sobe aos poucos: terça 1 fatia, sexta 2 fatias do montante; 100% no último saque. O excedente vai para o próximo.</span></div>
    <div><b>Não liberado no fim</b><span>Continua travado e soma no dinheiro livre da próxima quinzena</span></div>
    <div><b>Caixa de viagem</b><span>Custo fixo (R$300), liberado inteiro no dia do pagamento, para hospedagem e os custos mais pesados</span></div>
  </section>

  <h3 class="sec" id="aj-logo">Logo</h3>
  <section class="card logos">${[1, 2, 3, 4, 5, 6].map((k) => `<button class="logo-op ${(c.logo || 6) === k ? 'on' : ''}" data-a="logo" data-n="${k}" aria-label="Logo ${k}: ${LOGO_NOMES[k - 1]}">${logoSvg(k, 54)}<small>${k}</small></button>`).join('')}</section>

  <h3 class="sec">Pet</h3>
  <section class="card form pet-ajuste">
    <div class="pet-ajuste-topo"><span class="pet-mini">${(c.pet || {}).imagem ? `<img src="${c.pet.imagem}" alt="">` : petSvg('de-boa')}</span>
      <label>Nome<input type="text" value="${esc((c.pet || {}).nome || 'João Frango')}" data-cfg="pet.nome" id="pet-nome"></label></div>
    <div class="img-up"><label class="btn ghost">Trocar imagem<input type="file" accept="image/*" hidden data-pet-img></label>
      ${(c.pet || {}).imagem ? '<button class="link" data-a="petPadrao">Voltar ao desenho</button>' : ''}</div>
    <p class="nota">O pet aparece no topo do Hoje e comemora suas missões.</p>
  </section>

  ${S.sim.teste ? `<button class="btn ghost danger-tx" data-a="reset">${ic('reset')} Resetar tudo</button>` : ''}
  ${NUVEM.ativo && NUVEM.comSenha ? '<button class="btn ghost" data-a="sair">Sair deste aparelho</button>' : ''}
  <p class="nota center">Lifemaxxing · ${NUVEM.ativo ? 'dados no Supabase e neste aparelho' : 'dados só neste aparelho'}</p>`;
}

function abrirEditarHabito(id) {
  const novo = !id;
  const h = novo ? { id: 'c_' + uid(), nome: '', tipo: 'extra', xp: 20, icone: 'dot', partes: [{ periodo: 'manha', rotulo: '' }], motivos: [] } : habito(id);
  const especial = !!h.especial;
  const opPer = (v) => ['manha', 'tarde', 'noite', 'todos'].map((p) => `<option value="${p}" ${p === v ? 'selected' : ''}>${PERIODOS[p] || 'Todos'}</option>`).join('');
  abrirFolha(`
    <div class="sheet-head"><span class="sheet-ic">${ic(h.icone)}</span><div><span class="eyebrow">${novo ? 'Novo' : 'Editar'} hábito</span><h3>${esc(h.nome) || 'Hábito'}</h3></div></div>
    <div class="form">
      <label>Nome<input type="text" data-f="nome" value="${esc(h.nome)}"></label>
      <div class="row2">
        <label>Tipo<select data-f="tipo" ${especial ? 'disabled' : ''}><option value="minimo" ${h.tipo === 'minimo' ? 'selected' : ''}>Mínimo</option><option value="extra" ${h.tipo === 'extra' ? 'selected' : ''}>Extra</option></select></label>
        <label>XP<input type="number" inputmode="numeric" data-f="xp" value="${h.xp}"></label>
      </div>
      ${h.partes.map((pt, i) => `<div class="row2"><label>${h.partes.length > 1 ? 'Parte ' + (i + 1) : 'Rótulo'}<input type="text" data-parte="${i}|rotulo" value="${esc(pt.rotulo)}"></label><label>Período<select data-parte="${i}|periodo">${opPer(pt.periodo)}</select></label></div>
      <label class="inline">Tempo (min, 0 = sem cronômetro)<input type="number" inputmode="numeric" min="0" data-parte="${i}|duracaoMin" value="${pt.duracaoMin || 0}"></label>`).join('')}
      ${h.id === 'agua' ? '<p class="nota">O número de garrafas muda com o tamanho da garrafa (Ajustes › Você).</p>' : ''}
      <label>Ícone<div class="chips icons">${ICONES_HABITO.map((n) => `<button type="button" class="chip ${n === h.icone ? 'on' : ''}" data-ic="${n}">${ic(n)}</button>`).join('')}</div></label>
      <label>Porquê (um por linha)<textarea rows="3" data-f="motivos">${esc(h.motivos.join('\n'))}</textarea></label>
    </div>
    <div class="row2">${!novo && !especial ? `<button class="btn ghost danger-tx" data-s="apagar">Apagar</button>` : '<button class="btn ghost" data-fechar>Cancelar</button>'}<button class="btn" data-s="salvar">Salvar</button></div>`,
  (el) => {
    let icone = h.icone;
    el.querySelector('.icons').addEventListener('click', (e) => {
      const b = e.target.closest('[data-ic]'); if (!b) return;
      icone = b.dataset.ic; el.querySelectorAll('.icons .chip').forEach((c) => c.classList.toggle('on', c === b));
    });
    el.querySelector('[data-s="salvar"]').addEventListener('click', () => {
      const v = (f) => el.querySelector(`[data-f="${f}"]`).value;
      h.nome = v('nome').trim() || 'Hábito';
      if (!especial) h.tipo = v('tipo');
      h.xp = Math.max(0, Number(v('xp')) || 0);
      h.icone = icone;
      h.motivos = v('motivos').split('\n').map((s) => s.trim()).filter(Boolean);
      el.querySelectorAll('[data-parte]').forEach((inp) => {
        const [i, k] = inp.dataset.parte.split('|');
        if (k === 'duracaoMin') { const v = Number(inp.value) || 0; if (v > 0) h.partes[i].duracaoMin = v; else delete h.partes[i].duracaoMin; }
        else h.partes[i][k] = inp.value;
      });
      if (novo) S.config.habitos.push(h);
      salvar(); fecharFolha(); render();
    });
    const ap = el.querySelector('[data-s="apagar"]');
    if (ap) ap.addEventListener('click', () => confirmar(`Apagar o hábito ${h.nome}?`, 'Apagar', () => {
      S.config.habitos = S.config.habitos.filter((x) => x.id !== h.id);
      salvar(); fecharFolha(); render();
    }));
  });
}

// Editar um desafio: nome, dias (só em andamento) e excluir
function abrirEditarDesafio(id) {
  const dz = listaDesafios().find((x) => x.id === id); if (!dz) return;
  const ativo = dz.status === 'ativo', feitos = ticksDesafio(dz), min = Math.max(1, feitos);
  const st = ativo ? `Em andamento · ${feitos} de ${dz.dias} dias` : dz.status === 'concluido' ? `Completo · +${dz.pago || 0} XP` : `Quebrou no dia ${feitos + 1}`;
  abrirFolha(`
    <div class="sheet-head"><span class="sheet-ic">${ic('target')}</span><div><span class="eyebrow">Editar desafio</span><h3>${esc(dz.nome)}</h3></div></div>
    <div class="form">
      <label>Nome<input type="text" maxlength="40" data-f="nome" value="${esc(dz.nome)}"></label>
      ${ativo ? `<label>Dias<input type="number" inputmode="numeric" min="${min}" max="365" data-f="dias" value="${dz.dias}"></label>
      <p class="nota" data-s="info"></p>` : `<p class="nota">${st}. A quantidade de dias só muda em desafios em andamento.</p>`}
    </div>
    <div class="row2"><button class="btn ghost danger-tx" data-s="apagar">Excluir</button><button class="btn" data-s="salvar">Salvar</button></div>`,
  (el) => {
    const inDias = el.querySelector('[data-f="dias"]');
    const lerDias = () => Math.min(365, Math.max(min, Math.round(Number(inDias.value)) || dz.dias));
    const info = () => {
      const d = lerDias();
      el.querySelector('[data-s="info"]').textContent = `${feitos} de ${d} dias feitos · termina ${dataCurta(somaDias(dz.inicio, d - 1))} · +${recompensaPrevista(d)} XP ao completar` + (d <= feitos ? '. Com esse total ele já fica completo.' : '');
    };
    if (inDias) { inDias.addEventListener('input', info); info(); }
    el.querySelector('[data-s="salvar"]').addEventListener('click', () => {
      const nome = el.querySelector('[data-f="nome"]').value.trim();
      if (!nome) return toast('Dê um nome ao desafio');
      if (dz.status === 'concluido' && nome !== dz.nome) S.xpLog.forEach((e) => { if (e.id === 'dz:' + dz.id) e.rotulo = 'Desafio: ' + nome; });
      dz.nome = nome;
      let msg = 'Desafio salvo';
      if (ativo) {
        const d = lerDias();
        if (d !== dz.dias) {
          dz.dias = d; dz.recompensa = recompensaPrevista(d);
          if (feitos >= d) { const pago = concluirDesafio(dz, S.sim.data); msg = `Desafio completo! +${pago} XP`; }
        }
      }
      salvar(); fecharFolha(); render(); toast(msg);
    });
    el.querySelector('[data-s="apagar"]').addEventListener('click', () => confirmar(`Excluir o desafio "${dz.nome}"?${dz.status === 'concluido' && dz.pago ? ' O XP já ganho continua.' : ''}`, 'Excluir', () => {
      S.desafios = listaDesafios().filter((x) => x.id !== dz.id);
      salvar(); fecharFolha(); render();
    }));
  });
}

function abrirEditarFrase(i) {
  const nova = i < 0;
  const f = nova ? { texto: '', autor: '', imagem: '' } : S.config.frases[i];
  let imagem = f.imagem;
  abrirFolha(`
    <div class="sheet-head"><span class="sheet-ic">${ic('book')}</span><div><span class="eyebrow">Biblioteca</span><h3>${nova ? 'Nova frase' : 'Editar frase'}</h3></div></div>
    <div class="form">
      <label>Frase<textarea rows="3" data-f="texto">${esc(f.texto)}</textarea></label>
      <label>Autor<input type="text" data-f="autor" value="${esc(f.autor)}"></label>
      <div class="img-up"><span class="quote-img lg" data-s="prev">${imagem ? `<img src="${imagem}" alt="">` : ic('image')}</span>
        <label class="btn ghost">Escolher imagem<input type="file" accept="image/*" hidden data-s="file"></label>
        <button class="link" data-s="semimg">Sem imagem</button></div>
    </div>
    <div class="row2">${nova ? '<button class="btn ghost" data-fechar>Cancelar</button>' : '<button class="btn ghost danger-tx" data-s="apagar">Apagar</button>'}<button class="btn" data-s="salvar">Salvar</button></div>`,
  (el) => {
    const prev = el.querySelector('[data-s="prev"]');
    el.querySelector('[data-s="file"]').addEventListener('change', (e) => {
      const file = e.target.files[0]; if (!file) return;
      reduzirImagem(file, 240).then((url) => { imagem = url; prev.innerHTML = `<img src="${url}" alt="">`; });
    });
    el.querySelector('[data-s="semimg"]').addEventListener('click', () => { imagem = ''; prev.innerHTML = ic('image'); });
    el.querySelector('[data-s="salvar"]').addEventListener('click', () => {
      const texto = el.querySelector('[data-f="texto"]').value.trim();
      if (!texto) return toast('Escreva a frase');
      const obj = { texto, autor: el.querySelector('[data-f="autor"]').value.trim(), imagem };
      if (nova) S.config.frases.push(obj); else S.config.frases[i] = obj;
      salvar(); fecharFolha(); render();
    });
    const ap = el.querySelector('[data-s="apagar"]');
    if (ap) ap.addEventListener('click', () => { S.config.frases.splice(i, 1); salvar(); fecharFolha(); render(); });
  });
}

// Reduz a imagem para caber no localStorage
function reduzirImagem(file, lado) {
  return new Promise((ok) => {
    const fr = new FileReader();
    fr.onload = () => {
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, lado / Math.min(img.width, img.height));
        const w = Math.round(img.width * k), h = Math.round(img.height * k);
        const cv = document.createElement('canvas');
        cv.width = Math.min(w, lado); cv.height = Math.min(h, lado);
        cv.getContext('2d').drawImage(img, (cv.width - w) / 2, (cv.height - h) / 2, w, h);
        ok(cv.toDataURL('image/jpeg', 0.8));
      };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  });
}

// Folha de saque: tudo ou só uma parte
function abrirSacar() {
  const f = financas();
  if (!f.podeSacar) return;
  const max = Math.floor(f.valorSaque * 100) / 100;
  let valor = max;
  const prox = proximoSaque(somaDias(S.sim.data, 1));
  const info = () => `<div class="custo"><b>${brl(valor)}</b><span class="azul">${valor < max ? `${brl(max - valor)} ficam para ${SEMANA[diaSemana(prox)]} ${dataCurta(prox)}` : 'saque total'}</span></div>`;
  abrirFolha(`
    <div class="sheet-head"><span class="sheet-ic">${ic('wallet')}</span><div><span class="eyebrow">Saque de hoje · até ${brl(max)}</span><h3>Quanto sacar?</h3></div></div>
    <div class="chips" data-s="op">
      <button class="chip on" data-v="${max}">Tudo</button>
      <button class="chip" data-v="${Math.round(max / 2 * 100) / 100}">Metade</button>
      <input class="chip-in" type="number" inputmode="decimal" placeholder="Outro" min="1" max="${max}" id="sq-valor">
    </div>
    <div data-s="info">${info()}</div>
    <p class="nota">Um saque por dia de saque. O que você deixar soma com o que liberar até o próximo saque.</p>
    ${slideHtml('Deslize para sacar')}`,
  (el) => {
    const up = () => { el.querySelector('[data-s="info"]').innerHTML = info(); };
    el.querySelector('[data-s="op"]').addEventListener('click', (e) => {
      const b = e.target.closest('[data-v]'); if (!b) return;
      valor = Number(b.dataset.v); el.querySelector('#sq-valor').value = '';
      el.querySelectorAll('[data-s="op"] .chip').forEach((c) => c.classList.toggle('on', c === b)); up();
    });
    el.querySelector('#sq-valor').addEventListener('input', (e) => {
      const v = Number(e.target.value);
      if (v > 0) { valor = Math.min(max, v); el.querySelectorAll('[data-s="op"] .chip').forEach((c) => c.classList.remove('on')); up(); }
    });
    montarSlide(el, () => {
      const v = sacar(valor);
      fecharFolha(); render();
      if (v) FX.saque(v);
      if (v) toast(v < max ? `${brl(v)} sacados. ${brl(max - v)} ficam para o próximo saque.` : `${brl(v)} sacados. Saíram do montante.`);
    });
  });
}

// Registrar uso da Caixa de viagem (hospedagem, passagem...)
function abrirUsarSantos() {
  abrirFolha(`
    <div class="sheet-head"><span class="sheet-ic">${ic('wave')}</span><div><span class="eyebrow">Caixa de viagem · ${brl(S.santos)}</span><h3>Usar da caixa</h3></div></div>
    <div class="form">
      <label>Valor<input type="number" inputmode="decimal" id="us-valor" placeholder="300"></label>
      <label>Para quê<input type="text" id="us-nota" placeholder="Hospedagem, passagem..."></label>
    </div>
    ${(S.santosUsos || []).length ? `<div class="lista-mini">${S.santosUsos.slice(-4).reverse().map((u) => `<div><b>${esc(u.nota || 'Uso')}</b><span>${dataCurta(u.data)} · −${brl(u.valor)}</span></div>`).join('')}</div>` : ''}
    <button class="btn" data-s="ok">Registrar</button>`,
  (el) => el.querySelector('[data-s="ok"]').addEventListener('click', () => {
    const v = Number(el.querySelector('#us-valor').value);
    if (!(v > 0)) return toast('Coloque o valor');
    S.santosUsos = S.santosUsos || [];
    S.santosUsos.push({ id: uid(), data: S.sim.data, valor: v, nota: el.querySelector('#us-nota').value.trim() });
    S.santos -= v;
    salvar(); fecharFolha(); render(); toast(`${brl(v)} usados da Caixa de viagem`);
  }));
}

/* ---------------------------------------------------------
   12b. Novo bônus (hábito opcional criado por você)
   --------------------------------------------------------- */
function abrirNovoBonus() {
  let xp = 20, icone = 'book';
  abrirFolha(`
    <div class="sheet-head"><span class="sheet-ic" data-s="ic">${ic(icone)}</span><div><span class="eyebrow">Bônus · opcional</span><h3>Novo bônus</h3></div></div>
    <div class="form">
      <label>O que é<input type="text" id="nb-nome" placeholder="Ler um livro" maxlength="40"></label>
      <span class="eyebrow">XP</span>
      <div class="chips" data-s="xp">${[10, 20, 30, 40, 60].map((v) => `<button class="chip ${v === xp ? 'on' : ''}" data-v="${v}">${v} XP</button>`).join('')}</div>
      <span class="eyebrow">Ícone</span>
      <div class="chips icons" data-s="icones">${ICONES_HABITO.map((n) => `<button type="button" class="chip ${n === icone ? 'on' : ''}" data-ic="${n}">${ic(n)}</button>`).join('')}</div>
      <label>Por que é bom (opcional, um por linha)<textarea rows="2" id="nb-motivos" placeholder="Desliga a cabeça do celular"></textarea></label>
    </div>
    <p class="nota">Bônus não conta para o dia bom. Dá XP, libera dinheiro e pode abrir um baú surpresa.</p>
    <button class="btn" data-s="salvar">Adicionar bônus</button>`,
  (el) => {
    el.querySelector('[data-s="xp"]').addEventListener('click', (e) => {
      const b = e.target.closest('[data-v]'); if (!b) return;
      xp = Number(b.dataset.v);
      el.querySelectorAll('[data-s="xp"] .chip').forEach((c) => c.classList.toggle('on', c === b));
    });
    el.querySelector('[data-s="icones"]').addEventListener('click', (e) => {
      const b = e.target.closest('[data-ic]'); if (!b) return;
      icone = b.dataset.ic;
      el.querySelectorAll('[data-s="icones"] .chip').forEach((c) => c.classList.toggle('on', c === b));
      el.querySelector('[data-s="ic"]').innerHTML = ic(icone);
    });
    el.querySelector('[data-s="salvar"]').addEventListener('click', () => {
      const nome = el.querySelector('#nb-nome').value.trim();
      if (!nome) { el.querySelector('#nb-nome').focus(); return toast('Dê um nome ao bônus'); }
      S.config.habitos.push({
        id: 'c_' + uid(), nome, tipo: 'extra', xp, icone,
        partes: [{ periodo: 'todos', rotulo: nome }],
        motivos: el.querySelector('#nb-motivos').value.split('\n').map((s) => s.trim()).filter(Boolean)
      });
      salvar(); fecharFolha(); render();
      toast(`Bônus “${nome}” adicionado`);
    });
  });
}

/* ---------------------------------------------------------
   12c. Chat de IA (coach)
   A IA recebe um resumo compacto de TODOS os dados a cada pergunta
   (sem queries). Na versão publicada no claude.ai usa o Claude da
   própria conta; fora de lá mostra como ligar (docs/chat-ia.md).
   --------------------------------------------------------- */
const CHAT = { turnos: [], enviando: null, sample: undefined, dictation: undefined, base: '' };
const r2 = (v) => Math.round(v * 100) / 100;

async function iniciarIA() {
  CHAT.turnos = Array.isArray(S.chat) ? S.chat : [];
  if (NUVEM.ativo) {
    // Vercel: a IA roda em /api/chat (Gemini, Groq, OpenAI...). Voz pelo navegador.
    CHAT.sample = null;
    CHAT.servidor = true;
    CHAT.dictation = ditadoNavegador();
    registrarDitado(CHAT.dictation);
    try {
      const r = await fetch('/api/chat', { credentials: 'same-origin' });
      if (r.ok) { const j = await r.json(); CHAT.provedores = j.provedores; CHAT.padrao = j.padrao; }
    } catch (e) { /* offline */ }
    if ($('#chat')) { renderChatBarra(); renderChatCabecalho(); }
    return;
  }
  if (!window.claude || !window.claude.use) { CHAT.sample = null; CHAT.dictation = null; return; }
  try { CHAT.sample = await window.claude.use('sample'); } catch (e) { CHAT.sample = null; }
  try { CHAT.dictation = await window.claude.use('dictation'); } catch (e) { CHAT.dictation = null; }
  registrarDitado(CHAT.dictation);
  if ($('#chat')) renderChatBarra();
}

function registrarDitado(d) {
  if (d) {
    d.onPartial(({ text }) => { const t = $('#chat-in'); if (t) { t.value = (CHAT.base + ' ' + text).trim(); autoAltura(t); } });
    d.onFinal(({ text }) => { CHAT.base = (CHAT.base + ' ' + text).trim(); const t = $('#chat-in'); if (t) { t.value = CHAT.base; autoAltura(t); } });
    d.onState(({ state }) => { const b = $('#chat-mic'); if (b) b.classList.toggle('ouvindo', state === 'listening'); });
  }
}

// Voz pelo próprio navegador (Safari do iPhone e Chrome têm). Mesma interface do ditado do claude.ai.
function ditadoNavegador() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return null;
  let rec = null, cbP = () => {}, cbF = () => {}, cbS = () => {};
  return {
    onPartial(f) { cbP = f; }, onFinal(f) { cbF = f; }, onState(f) { cbS = f; },
    start() {
      return new Promise((ok, nao) => {
        try {
          rec = new SR();
          rec.lang = 'pt-BR'; rec.interimResults = true; rec.continuous = true;
          rec.onresult = (e) => {
            let parcial = '';
            for (let i = e.resultIndex; i < e.results.length; i++) {
              const r = e.results[i];
              if (r.isFinal) cbF({ text: r[0].transcript.trim() }); else parcial += r[0].transcript;
            }
            cbP({ text: parcial.trim() });
          };
          rec.onend = () => cbS({ state: 'idle' });
          rec.onerror = (e) => { cbS({ state: 'idle' }); if (e.error === 'not-allowed') nao({ code: 'not_granted' }); };
          rec.start(); cbS({ state: 'listening' }); ok();
        } catch (e) { nao({ code: 'erro' }); }
      });
    },
    stop() { try { if (rec) rec.stop(); } catch (e) { /* ignora */ } return Promise.resolve(); }
  };
}

// Nome da IA no cabeçalho do chat
function renderChatCabecalho() {
  const el = $('.chat-tt small'); if (!el) return;
  if (CHAT.servidor && CHAT.provedores) {
    const id = S.config.iaProvedor || CHAT.padrao;
    const p = CHAT.provedores.find((x) => x.id === id) || CHAT.provedores[0];
    el.textContent = p ? `${p.nome} · lê seus hábitos, treinos e grana` : 'Nenhuma IA configurada no servidor';
  }
}

// Envia para /api/chat e lê a resposta em streaming
async function perguntarServidor(hist, resp, signal) {
  const r = await fetch('/api/chat', {
    method: 'POST', credentials: 'same-origin', signal,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ provedor: S.config.iaProvedor || null, sistema: promptIA(), mensagens: hist })
  });
  if (!r.ok) {
    let j = {}; try { j = await r.json(); } catch (e) { /* ignora */ }
    throw { code: r.status === 401 ? 'login' : 'servidor', message: j.erro || `Erro ${r.status}` };
  }
  const leitor = r.body.getReader(), dec = new TextDecoder();
  let txt = '';
  for (;;) {
    const { done, value } = await leitor.read();
    if (done) break;
    txt += dec.decode(value, { stream: true });
    resp.pensando = false; resp.content = txt; atualizarUltima();
  }
  return txt;
}

// Tudo o que a IA sabe: um retrato compacto do app
function contextoIA() {
  const iso = S.sim.data, q = S.quinzena, f = financas(q), n = nivelInfo(xpTotal());
  const hab = habitos();
  const ini = somaDias(iso, -59) > S.inicioApp ? somaDias(iso, -59) : S.inicioApp;
  const dias = intervalo(ini, iso).map((d) => {
    const dd = diaLer(d);
    const feitos = hab.filter((h) => habitoFeito(d, h)).map((h) => h.id);
    const parc = hab.filter((h) => !habitoFeito(d, h) && partesFeitas(d, h) > 0).map((h) => `${h.id}(${partesFeitas(d, h)}/${h.partes.length})`);
    return `${d} ${SEMANA_CURTA[diaSemana(d)]} | ${ehBom(d) ? 'DIA BOM' : 'não'} | ${xpDoDia(d)} XP | feitos: ${feitos.join(',') || 'nada'}`
      + (parc.length ? ` | parcial: ${parc.join(',')}` : '')
      + (dd.fastfood.length ? ` | delivery: ${dd.fastfood.map((x) => brl(x.valor) + (x.ticket ? ' (ticket)' : '')).join(', ')}` : '')
        + ((dd.danos || []).length ? ` | danos: ${dd.danos.map((x) => x.tipo + (x.valor ? ' ' + brl(x.valor) : '')).join(', ')}` : '')
      + (d === iso ? ' | HOJE (em andamento)' : '');
  });
  const dados = {
    hoje: `${dataLonga(iso)} (${iso}), período ${PERIODOS[S.sim.periodo]}`,
    nivel: `${n.nivel} ${n.nome}${n.estrelas ? ` (${n.estrelas} estrela)` : ''}, ${n.atual}/${n.falta} XP no nível, ${xpTotal()} XP no total`,
    sequenciaDiasBons: sequencia(iso), melhorSequencia: maiorSequencia(),
    habitos: hab.map((h) => ({ id: h.id, nome: h.nome, tipo: h.tipo === 'minimo' ? 'obrigação' : 'bônus', xp: h.xp, partes: h.partes.length })),
    quinzena: {
      periodo: `${q.inicio} a ${q.fim} (pagamento do dia ${q.tipo})`, entrada: q.entrada,
      fixos: q.fixos.map((x) => ({ nome: x.nome, valor: x.valor, pago: !!x.pago })), fixosConfirmados: !!q.fixosOk,
      dinheiroLivre: q.livre, travadoQueVeioDaAnterior: q.travadoAnterior || 0, quinzenaDeAdaptacao: q.fator < 1 ? `começou ${inicioUtil(q)}, vale ${Math.round(q.fator * 100)}% (livre, metas e desafio proporcionais)` : false, liberado: r2(f.liberado), disponivelParaSaque: r2(f.disponivel), jaSacado: r2(f.sacado),
      travado: r2(f.travado), montanteRestante: r2(f.montante), saldoQueVeioDaAnterior: q.saldoAnterior,
      potes: { xp: [r2(f.xp), r2(capPote(q, 'xp'))], tercaESexta: [r2(somaLib(q, ['terca', 'sexta'])), r2(capPote(q, 'semana'))], bau: [r2(somaLib(q, ['bau', 'nivel'])), r2(capPote(q, 'bau'))], desafio: [q.desafio.concluido ? r2(capPote(q, 'desafio')) : 0, r2(capPote(q, 'desafio'))] }, caixaBloqueada: r2(somaBloqueio(q)), suplementos: supls().map((s) => `${s.nome} ${doseTxt(s)} ${PERIODOS[s.periodo]}`), desafiosPessoais: listaDesafios().slice(0, 6).map((dz) => ({ nome: dz.nome, dias: dz.dias, marcados: ticksDesafio(dz), status: dz.status })), poteDesafiosXp: poteD().saldo,
      saque: { hojeEDiaDeSaque: f.hojeSaque, proximoSaque: f.dataSaque, valorDoSaque: r2(f.valorSaque), tetoDoSaque: r2(f.teto), ficaParaDepois: r2(f.paraDepois), jaSacouHoje: f.sacouHoje, manhaFeita: `${f.manha.feitas}/${f.manha.total}` },
      desafio: { texto: q.desafio.texto, progresso: Math.min(progressoDesafio(q), q.desafio.meta), meta: q.desafio.meta, cumprido: q.desafio.concluido },
      ticketsDelivery: { liberados: f.tickets.liberados, usados: f.tickets.usados, de: f.tickets.max, diasBonsSeguidosAgora: f.tickets.run },
      gastos: q.gastos.map((g) => ({ data: g.data, valor: g.valor, categoria: g.categoria, nota: g.nota || undefined, descontadoDoMontante: !!g.descontado })),
      saques: q.saques.map((s) => ({ data: s.data, valor: r2(s.valor) })),
      liberacoes: q.liberacoes.map((l) => ({ data: l.data, tipo: l.tipo, valor: r2(l.valor) }))
    },
    quinzenasFechadas: S.historico,
    caixaDeViagem: { saldo: r2(S.santos), usos: S.santosUsos || [] },
    treinos: S.treinos.slice(-30).map((t) => ({
      data: t.data, nome: t.nome, minutos: t.duracao, intensidade: t.intensidade, volumeKg: t.volume, recordes: t.prs, xp: t.xp,
      series: (t.exercicios || []).map((e) => `${e.nome}: ${e.series.filter((s) => s.feito).map((s) => `${s.kg}kg×${s.reps}`).join(' ')}`)
    }))
  };
  return { dados, dias };
}

function promptIA() {
  const c = S.config, { dados, dias } = contextoIA();
  return `Você é o coach do Lifemaxxing, o app pessoal de hábitos de ${c.nome}. Responda em português do Brasil, curto e direto (2 a 6 frases, ou uma lista curta), como um amigo que treina junto. Sem emoji. Use só os dados abaixo; se faltar um dado, diga que não tem. Dinheiro em R$. Você não altera nada no app: se pedirem para registrar algo, diga onde tocar.

Como o app funciona: dia bom = todas as obrigações feitas (+${c.xpDiaBom} XP). Bônus são opcionais e valem mais. Tudo é porcentagem do montante da quinzena (entrada menos fixos, mais o que sobrou travado da anterior): cada 100 XP libera ${brl(taxaXp().valor)} nesta quinzena; o pote de XP enche na meta de ${taxaXp().meta} XP (dias × obrigações + dia bom + ${c.xpBonusAlvoDia ?? 150} XP de bônus por dia) e XP além disso só conta para o nível. Algumas missões têm tempo (ex.: 1h sem celular): começam ao deslizar e concluem sozinhas. À meia-noite que começa a terça há um corte que libera pelos dias bons de sexta a segunda (1 parte); à meia-noite que começa a sexta, pelos dias bons de terça a quinta (2 partes, +20% com a semana toda boa e +20% com 3 treinos de sexta a quinta). O primeiro bônus de cada dia abre o baú do dia (vazio, ${brl(bauBase())}, ${brl(bauBase() * 3)} ou ${brl(bauBase() * 8)}). Subir de nível dá um baú de ${brl(bauBase() * 2)} a ${brl(bauBase() * 4)}. Desafio cumprido libera o pote inteiro. ${c.delivery.diasSeguidos} dias bons seguidos liberam um ticket de delivery de ${brl(c.delivery.ticket)}. Saque: um único por terça e sexta, total ou parcial (o que não sacar fica para o próximo saque), liberado depois de completar as obrigações da manhã; o XP da manhã ainda entra. Cada saque tem um teto que sobe aos poucos na quinzena (terça vale 1 fatia e sexta 2 do montante, 100% no último saque); o que passar do teto fica para o próximo saque. Sacar tira o valor do montante. No fim da quinzena o que ficou travado passa para a próxima quinzena (soma no dinheiro livre dela). A Caixa de viagem é um custo fixo (R$300 por quinzena), liberado inteiro no dia do pagamento para hospedagem e custos pesados de viagem; o saldo dela é caixaDeViagem.

DADOS (JSON):
${JSON.stringify(dados)}

DIAS (mais antigo primeiro):
${dias.join('\n')}`;
}

function erroIA(code) {
  if (['not_granted', 'sampling_disabled', 'not_declared', 'capability_disabled', 'capability_removed'].includes(code)) return 'Esta página não tem permissão para usar o Claude. Libere em Permissões, no menu do artifact.';
  if (code === 'rate_limited') return 'Muitas perguntas seguidas. Espere um pouco e tente de novo.';
  if (code === 'session_expired') return 'Sua sessão expirou. Entre de novo no claude.ai.';
  if (code === 'refused') return 'O Claude não respondeu isso. Tente perguntar de outro jeito.';
  if (code === 'prompt_too_large') return 'Contexto grande demais. Limpe a conversa e tente de novo.';
  return 'A conexão falhou. Envie de novo.';
}

// Markdown leve: **negrito**, listas com "-" e quebras de linha
function mdLeve(t) {
  const out = [];
  let lista = null;
  String(t).split('\n').forEach((l) => {
    const m = l.match(/^\s*(?:[-•*]|\d+[.)])\s+(.*)$/);
    const fmt = (x) => esc(x).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    if (m) { if (!lista) { lista = []; out.push(lista); } lista.push(`<li>${fmt(m[1])}</li>`); }
    else { lista = null; if (l.trim()) out.push(`<p>${fmt(l)}</p>`); }
  });
  return out.map((x) => (Array.isArray(x) ? `<ul>${x.join('')}</ul>` : x)).join('');
}

// Enquanto a IA pensa (como o "Pondering…" do Claude, mas no mar)
const FRASES_ESPERA = ['Surfando…', 'Remando…', 'Lendo a maré…', 'Esperando a série…', 'Passando a arrebentação…', 'Dropando…', 'Encaixando a manobra…', 'Checando o swell…'];
const SUGESTOES = ['Como está minha quinzena?', 'Quanto posso liberar na sexta?', 'Onde estou gastando mais?', 'O que falta hoje para o dia bom?', 'Como evoluiu meu supino?'];

function chatHtml() {
  return `
    <div class="chat-back" data-chat="fechar"></div>
    <section class="chat" role="dialog" aria-label="Coach">
      <header class="chat-head" data-chat="arrasto">
        <div class="grab"></div>
        <div class="chat-head-row">
          <span class="chat-av">${ic('spark')}</span>
          <div class="chat-tt"><b>Coach</b><small>conhece seus hábitos, treinos e grana</small></div>
          <button class="icon-sm" data-chat="limpar" aria-label="Limpar conversa">${ic('trash')}</button>
          <button class="icon-sm" data-chat="fechar" aria-label="Fechar">${ic('x')}</button>
        </div>
      </header>
      <div class="chat-msgs" id="chat-msgs"></div>
      <div class="chat-bar" id="chat-bar"></div>
    </section>`;
}

function renderChatMsgs() {
  const box = $('#chat-msgs'); if (!box) return;
  if (!CHAT.turnos.length) {
    box.innerHTML = `<div class="chat-vazio">
      <span class="chat-av lg">${ic('spark')}</span>
      <b>Pergunte sobre você</b>
      <p>O coach lê seus últimos 60 dias, treinos, gastos e a quinzena inteira.</p>
      <div class="chips sug">${SUGESTOES.map((s) => `<button class="chip" data-chat="sug">${esc(s)}</button>`).join('')}</div>
    </div>`;
    return;
  }
  box.innerHTML = CHAT.turnos.map((t, k) => `<div class="msg ${t.role === 'user' ? 'eu' : 'ia'} ${t.erro ? 'erro' : ''}" data-k="${k}">${t.pensando ? `<span class="pensando-surf">${ic('spark')}<em id="chat-frase">${esc(FRASES_ESPERA[CHAT.fraseIdx % FRASES_ESPERA.length])}</em></span>` : t.role === 'user' ? esc(t.content) : mdLeve(t.content)}</div>`).join('');
  box.scrollTop = box.scrollHeight;
}
function atualizarUltima() {
  const box = $('#chat-msgs'); if (!box) return;
  const k = CHAT.turnos.length - 1, el = box.querySelector(`[data-k="${k}"]`);
  if (!el) return renderChatMsgs();
  el.innerHTML = mdLeve(CHAT.turnos[k].content);
  box.scrollTop = box.scrollHeight;
}

function renderChatBarra() {
  const bar = $('#chat-bar'); if (!bar) return;
  const valor = $('#chat-in') ? $('#chat-in').value : '';
  const semIA = CHAT.sample === null;
  bar.innerHTML = `
    ${semIA && !CHAT.servidor ? '<p class="chat-aviso">Sem IA aqui. Na Vercel o coach usa Gemini, Groq ou OpenAI (docs/DEPLOY.md).</p>' : ''}
    <div class="chat-input">
      ${CHAT.dictation ? `<button class="chat-btn" id="chat-mic" data-chat="mic" aria-label="Falar">${ic('mic')}</button>` : ''}
      <textarea id="chat-in" rows="1" placeholder="Fale com o coach…" enterkeyhint="send">${esc(valor)}</textarea>
      <button class="chat-btn envia ${CHAT.enviando ? 'parar' : ''}" data-chat="${CHAT.enviando ? 'parar' : 'enviar'}" aria-label="${CHAT.enviando ? 'Parar' : 'Enviar'}">${CHAT.enviando ? '<i class="sq"></i>' : ic('arrow')}</button>
    </div>`;
  const t = $('#chat-in');
  t.addEventListener('input', () => autoAltura(t));
  t.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); enviarChat(t.value); } });
}
function autoAltura(t) { t.style.height = 'auto'; t.style.height = Math.min(120, t.scrollHeight) + 'px'; }

async function enviarChat(texto) {
  texto = String(texto || '').trim();
  if (!texto || CHAT.enviando) return;
  if (CHAT.dictation) { try { CHAT.dictation.stop(); } catch (e) { /* ignora */ } }
  CHAT.base = '';
  CHAT.turnos.push({ role: 'user', content: texto });
  const resp = { role: 'assistant', content: '', pensando: true };
  CHAT.turnos.push(resp);
  const ctl = new AbortController();
  CHAT.enviando = ctl;
  CHAT.fraseIdx = Math.floor(Math.random() * FRASES_ESPERA.length);
  clearInterval(CHAT.fraseTimer);
  CHAT.fraseTimer = setInterval(() => { // troca a frase de espera a cada 1,4 s
    const el = $('#chat-frase'); if (!el) return;
    CHAT.fraseIdx++;
    el.textContent = FRASES_ESPERA[CHAT.fraseIdx % FRASES_ESPERA.length];
    FX.anim(el, { opacity: [0, 1], y: [4, 0] }, { duration: 0.3 });
  }, 1400);
  if ($('#chat-in')) $('#chat-in').value = '';
  renderChatMsgs(); renderChatBarra();

  if (CHAT.servidor) {
    const hist = CHAT.turnos.filter((t) => t !== resp && !t.erro && !t.pensando).slice(-12);
    try {
      resp.content = (await perguntarServidor(hist, resp, ctl.signal)) || 'Sem resposta.';
    } catch (e) {
      resp.pensando = false;
      if (e && e.name === 'AbortError') resp.content = resp.content || 'Parado.';
      else if (e && e.code === 'login') { resp.erro = true; resp.content = 'Sua sessão expirou. Entre de novo.'; }
      else if (e && e.code === 'servidor') { resp.erro = true; resp.content = e.message; }
      else { resp.erro = true; resp.content = (resp.content ? resp.content + '\n\n' : '') + 'Sem conexão. Envie de novo quando a internet voltar.'; }
    }
  } else if (!CHAT.sample) {
    resp.pensando = false; resp.erro = true;
    resp.content = CHAT.sample === undefined ? 'Conectando ao Claude. Tente de novo em alguns segundos.' : 'Aqui ainda não tem IA ligada. Publique na Vercel com uma chave de IA (veja docs/DEPLOY.md).';
  } else {
    // conversa curta: instruções + dados sempre na frente, e as últimas trocas
    const hist = CHAT.turnos.filter((t) => t !== resp && !t.erro && !t.pensando).slice(-12);
    try {
      const { text } = await CHAT.sample([{ role: 'user', content: promptIA() }, ...hist], {
        cache: false, modelTier: 'quick', signal: ctl.signal,
        onText: ({ text: tx }) => { resp.pensando = false; resp.content = tx; atualizarUltima(); }
      });
      resp.content = text;
    } catch (e) {
      resp.pensando = false;
      if (e && e.code === 'cancelled') resp.content = (e.text || '') || 'Parado.';
      else { resp.erro = true; resp.content = (e && e.text ? e.text + '\n\n' : '') + erroIA(e && e.code); }
    }
  }
  resp.pensando = false;
  CHAT.enviando = null;
  clearInterval(CHAT.fraseTimer);
  S.chat = CHAT.turnos.filter((t) => !t.pensando).slice(-40);
  salvar();
  renderChatMsgs(); renderChatBarra();
}

// Abre/fecha com animação. Arrastar o botão central para cima abre seguindo o dedo.
function montarChat() {
  if ($('#chat')) return $('#chat');
  const ov = document.createElement('div');
  ov.id = 'chat';
  ov.className = 'chat-ov';
  ov.innerHTML = chatHtml();
  document.body.appendChild(ov);
  renderChatMsgs(); renderChatBarra(); renderChatCabecalho();
  ov.addEventListener('click', (e) => {
    const a = e.target.closest('[data-chat]'); if (!a) return;
    const k = a.dataset.chat;
    if (k === 'fechar') { if (a.classList.contains('chat-back') && performance.now() - CHATMOV.abertoEm < 500) return; fecharChat(); }
    else if (k === 'enviar') enviarChat($('#chat-in').value);
    else if (k === 'parar') { if (CHAT.enviando) CHAT.enviando.abort(); }
    else if (k === 'sug') enviarChat(a.textContent);
    else if (k === 'limpar') { if (CHAT.enviando) CHAT.enviando.abort(); CHAT.turnos = []; S.chat = []; salvar(); renderChatMsgs(); }
    else if (k === 'mic') {
      const d = CHAT.dictation; if (!d) return;
      if (a.classList.contains('ouvindo')) { d.stop().catch(() => {}); return; }
      CHAT.base = $('#chat-in').value.trim();
      d.start().catch((err) => { if (err && err.code === 'not_granted') { CHAT.dictation = null; renderChatBarra(); } });
    }
  });
  // arrastar o cabeçalho para baixo fecha (acompanha o dedo, solta com mola)
  const head = ov.querySelector('[data-chat="arrasto"]');
  let y0 = null, ult = null;
  head.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    y0 = e.clientY; ult = { y: e.clientY, t: performance.now(), v: 0 };
    pararMolaChat(); head.setPointerCapture(e.pointerId);
  });
  head.addEventListener('pointermove', (e) => {
    if (y0 === null) return;
    const t = performance.now(), h = ov.querySelector('.chat').offsetHeight;
    ult.v = (e.clientY - ult.y) / h / Math.max(1, t - ult.t); ult.y = e.clientY; ult.t = t;
    posChat(Math.max(0, e.clientY - y0) / h);
  });
  const solta = () => {
    if (y0 === null) return;
    const dy = ult.y - y0; y0 = null;
    const vel = ult.v * 1000; // fração da altura por segundo
    if (dy > 90 || vel > 1.2) fecharChat(vel); else abrirChat(vel);
  };
  head.addEventListener('pointerup', solta); head.addEventListener('pointercancel', solta);
  return ov;
}
// ---------- Movimento do chat ----------
// p = 0 aberto, 1 fechado. Tudo é desenhado a partir de p, então o dedo, a mola e o
// fechamento passam pelas mesmas etapas: fundo escurece → folha sobe → cabeçalho →
// conteúdo em cascata → barra de digitar. O botão do menu gira junto.
const CHATMOV = { p: 1, mola: null, abertoEm: 0 };
const faixa = (q, ini, fim) => Math.max(0, Math.min(1, (q - ini) / (fim - ini)));
const suave = (x) => 1 - Math.pow(1 - x, 3);
function posChat(p) {
  CHATMOV.p = p;
  const ov = $('#chat'); if (!ov) return;
  const q = 1 - p; // quanto já abriu
  const folha = ov.querySelector('.chat');
  const sobe = p > 0 ? p : 0;
  const elastico = p < 0 ? p * 0.25 : 0; // passa um pouco do topo e volta
  folha.style.transform = `translate3d(0, calc(${(sobe * 100).toFixed(3)}% + ${(elastico * 100).toFixed(2)}px), 0) scale(${(0.94 + 0.06 * suave(faixa(q, 0, 0.9))).toFixed(4)})`;
  folha.style.borderRadius = `${Math.round(22 - 8 * faixa(q, 0.6, 1))}px ${Math.round(22 - 8 * faixa(q, 0.6, 1))}px 0 0`;
  ov.querySelector('.chat-back').style.opacity = (0.85 * suave(faixa(q, 0, 0.7))).toFixed(3);
  const etapa = (el, ini, fim, dy) => {
    if (!el) return; const k = suave(faixa(q, ini, fim));
    el.style.opacity = k.toFixed(3); el.style.transform = `translate3d(0, ${((1 - k) * dy).toFixed(1)}px, 0)`;
  };
  etapa(ov.querySelector('.grab'), 0.15, 0.45, 6);
  const av = ov.querySelector('.chat-head .chat-av');
  etapa(ov.querySelector('.chat-head-row'), 0.3, 0.65, 14);
  if (av) av.style.transform = `rotate(${((1 - suave(faixa(q, 0.3, 0.8))) * -120).toFixed(1)}deg) scale(${(0.5 + 0.5 * suave(faixa(q, 0.3, 0.75))).toFixed(3)})`;
  const itens = ov.querySelectorAll('.chat-vazio > *, .chat-vazio .chip, .chat-msgs > .msg');
  const n = itens.length;
  itens.forEach((el, k) => { const ini = 0.45 + (0.4 * k) / Math.max(1, n); etapa(el, ini, Math.min(1, ini + 0.3), 18); });
  etapa(ov.querySelector('.chat-bar'), 0.7, 1, 26);
  const span = $('#nav-ia span');
  if (span) span.style.transform = `rotate(${(45 * suave(faixa(q, 0, 0.8))).toFixed(1)}deg) scale(${(1 - 0.1 * Math.sin(Math.PI * faixa(q, 0, 1))).toFixed(3)})`;
}
function pararMolaChat() { if (CHATMOV.mola) { CHATMOV.mola.stop(); CHATMOV.mola = null; } }
// Leva p até o alvo com mola (Motion) ou com uma curva simples se a Motion não estiver disponível
function molaChat(alvo, vel, fim) {
  pararMolaChat();
  const de = CHATMOV.p;
  if (FX.ativo && window.Motion && Motion.animate) {
    CHATMOV.mola = Motion.animate(de, alvo, {
      type: 'spring', stiffness: alvo === 0 ? 260 : 340, damping: alvo === 0 ? 24 : 32, mass: 1,
      velocity: vel || 0, restDelta: 0.0005,
      onUpdate: posChat, onComplete: () => { CHATMOV.mola = null; posChat(alvo); if (fim) fim(); }
    });
    return;
  }
  const t0 = performance.now(), dur = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 320;
  let id = 0;
  const passo = (t) => {
    const k = Math.min(1, (t - t0) / dur);
    posChat(de + (alvo - de) * suave(k));
    if (k < 1) id = requestAnimationFrame(passo);
    else { CHATMOV.mola = null; if (fim) fim(); }
  };
  id = requestAnimationFrame(passo);
  CHATMOV.mola = { stop: () => cancelAnimationFrame(id) };
}
function prepararChat() {
  const ov = montarChat();
  if (!ov.classList.contains('on')) { posChat(1); ov.classList.add('on'); }
  return ov;
}
// vel: fração da altura por segundo (positiva = para baixo)
function abrirChat(vel) {
  prepararChat();
  CHATMOV.abertoEm = performance.now();
  document.body.classList.add('chat-aberto');
  molaChat(0, vel || 0);
  if (navigator.vibrate) navigator.vibrate(12);
}
function fecharChat(vel) {
  const ov = $('#chat'); if (!ov) return;
  if (document.activeElement) document.activeElement.blur();
  document.body.classList.remove('chat-aberto');
  molaChat(1, vel || 0, () => { if (!document.body.classList.contains('chat-aberto')) ov.classList.remove('on'); });
}

document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('chat-aberto')) fecharChat(); });

/* ---------------------------------------------------------
   13. Ações (cliques com data-a)
   --------------------------------------------------------- */
const acoes = {
  ir(el) { UI.aba = el.dataset.aba; render(); window.scrollTo(0, 0); },
  periodo(el) { S.sim.periodo = el.dataset.p; UI.periodoAba = null; salvar(); render(); },
  abaPeriodo(el) { UI.periodoAba = el.dataset.p; render(); FX.lista($('.tasks.obrigacoes')); },
  pet() { FX.petToque(); },
  logo(el) { S.config.logo = Number(el.dataset.n); salvar(); render(); },
  tema(el) { S.config.tema = el.dataset.k; salvar(); aplicarTema(); render(); },
  irAjustes(el) {
    UI.aba = 'ajustes'; render();
    const alvo = document.getElementById('aj-' + el.dataset.sec);
    if (alvo) window.scrollTo(0, Math.max(0, alvo.getBoundingClientRect().top + scrollY - 120)); else window.scrollTo(0, 0);
  },
  tarefa(el) { abrirTarefa(el.dataset.h, Number(el.dataset.i)); },
  fastfood() { abrirFastFood(); },
  danos() { abrirDanos(); },
  dano(el) { if (el.dataset.k === 'delivery') abrirFastFood(); else abrirDano(el.dataset.k); },
  editarMetaDano(el) { abrirMetaDano(el.dataset.k); },
  abrirDesafios() { abrirDesafios(); },
  abrirDesafioDia(el) { abrirDesafioDia(el.dataset.id); },
  tickDesafio(el) { marcarDesafio(el.dataset.id, el.getBoundingClientRect()); },
  _marcarDesafio(id, origem) {
    const el = { dataset: { id } };
    const antes = nivelInfo(xpTotal());
    const r = tickDesafio(id); if (!r) return;
    render();
    const dzAtual = listaDesafios().find((x) => x.id === el.dataset.id);
    if (r.marcou && modeloDesafio(dzAtual)) { if (r.concluiu) celebrarXp({ h: 'dz', i: 0, origem, ganho: r.pago, antes }); modalDiaLimpo(dzAtual); if (navigator.vibrate) navigator.vibrate(12); return; }
    if (r.concluiu) {
      celebrarXp({ h: 'dz', i: 0, origem, ganho: r.pago, antes });
      FX.confete(innerWidth / 2, innerHeight / 3, 40, 200);
      toast(r.pago ? `Desafio completo! +${r.pago} XP` : 'Desafio completo!');
      const sub = checarNivel(); if (sub.length) { fila.push(() => modalNivel(sub)); rodarFila(); }
    } else if (r.marcou) {
      const linha = document.querySelector(`.task.dz[data-id="${el.dataset.id}"]`);
      if (linha) FX.anim(linha.querySelector('.task-ok'), { scale: [0, 1.3, 1], rotate: [-40, 0] }, { type: 'spring', stiffness: 500, damping: 14 });
      if (navigator.vibrate) navigator.vibrate(10);
    }
  },
  frAdd() { abrirAddFruta(); },
  verSup(el) { abrirSup(el.dataset.id); },
  editarSup(el) { abrirEditarSup(el.dataset.id); },
  novoSup() { abrirEditarSup(null); },
  frQtd(el) {
    const e = frutasQ().estoque.find((x) => x.id === el.dataset.f); if (!e) return;
    e.qtd = Math.max(0, e.qtd + Number(el.dataset.d));
    if (e.qtd === 0 && !(usoFrutas()[e.id])) frutasQ().estoque = frutasQ().estoque.filter((x) => x !== e);
    salvar(); render();
  },
  frSlot(el) { abrirEscolherFruta(el.dataset.d, Number(el.dataset.i)); },
  frDistribuir() { const n = distribuirFrutas(); render(); toast(n ? `${n} frutas distribuídas` : 'Nada para distribuir: aumente o estoque'); },
  configBloqueio() { abrirConfigBloqueio(); },
  metaDano(el) { const k = el.dataset.k; S.config.danos = S.config.danos || {}; S.config.danos[k] = Math.max(0, (S.config.danos[k] ?? 0) + Number(el.dataset.d)); salvar(); render(); },
  apagarDano(el) { confirmar('Apagar este registro? O gasto ligado a ele também sai.', 'Apagar', () => { apagarDano(el.dataset.iso, el.dataset.id); render(); }); },
  progAba(el) { UI.progAba = el.dataset.k; render(); window.scrollTo(0, 0); },
  apagarCategoria(el) { S.config.categorias = categorias().filter((c) => c !== el.dataset.c); salvar(); render(); },
  novoBonus() { abrirNovoBonus(); },
  usarSantos() { abrirUsarSantos(); },

  proximoDia() {
    if (S.treinoAtivo) return toast('Finalize ou cancele o treino antes');
    const r = fecharDia();
    fila.push(() => modalResumoDia(r));
    if (r.quinzena) { fila.push(() => modalPagamento(r.quinzena, r.novaQuinzena)); fila.push(() => abrirFixosFolha()); }
    if (r.subidas.length) fila.push(() => modalNivel(r.subidas));
    render(); rodarFila();
  },
  pular7() {
    if (S.treinoAtivo) return toast('Finalize ou cancele o treino antes');
    const xp0 = xpTotal(), t0 = S.treinos.length;
    const r = { bons: 0, xp: 0, treinos: 0, ff: 0, msgs: [] };
    const subidas = [];
    let ultimaQ = null;
    for (let k = 0; k < 7; k++) {
      preencherAleatorio();
      r.ff += diaLer(S.sim.data).fastfood.length;
      const d = fecharDia();
      if (d.bom) r.bons++;
      subidas.push(...d.subidas);
      if (d.quinzena) { ultimaQ = d; r.msgs.push(`Quinzena fechada: ${brl(d.quinzena.liberado)} liberados, ${brl(d.quinzena.travadoPassa)} passaram travados`); }
      // os baús de nível que saem no meio do pulo são somados na tela de nível
    }
    r.xp = xpTotal() - xp0;
    r.treinos = S.treinos.length - t0;
    fila.push(() => modalPulo(r));
    if (ultimaQ) { fila.push(() => modalPagamento(ultimaQ.quinzena, ultimaQ.novaQuinzena)); fila.push(() => abrirFixosFolha()); }
    if (subidas.length) fila.push(() => modalNivel(subidas));
    render(); rodarFila();
  },
  reset() {
    confirmar('Resetar tudo? Apaga hábitos, treinos, grana e ajustes deste aparelho.', 'Resetar', () => {
      UI.aba = 'hoje'; UI.descanso = null;
      recomecar(true, false); render(); window.scrollTo(0, 0);
      toast('Tudo zerado. Começando em 15/12/2026.');
    });
  },
  comecarDeVerdade() {
    confirmar('Começar de verdade hoje? Apaga os dados de teste e mantém seus ajustes (hábitos, orçamento, frases).', 'Começar', () => {
      UI.aba = 'hoje'; recomecar(false, true); render(); window.scrollTo(0, 0); toast('Valendo! Começou hoje.');
    });
  },
  abrirModoTeste() {
    confirmar('Abrir o modo teste? Apaga seus dados reais e começa a simulação em 15/12/2026. Os ajustes ficam.', 'Apagar e testar', () => {
      UI.aba = 'hoje'; recomecar(true, true); render(); window.scrollTo(0, 0);
    });
  },
  sair() { fetch('/api/logout', { method: 'POST' }).finally(() => { try { localStorage.removeItem(CHAVE); localStorage.removeItem(CHAVE_V); localStorage.removeItem(CHAVE_P); } catch (e) { /* ignora */ } location.reload(); }); },
  iaProvedor(el) { S.config.iaProvedor = el.dataset.id || null; salvar(); render(); },

  // treino
  iniciarTreino(el) { if (S.treinoAtivo) { UI.treinoTela = ''; render(); return toast('Já tem um treino em andamento'); } iniciarTreino(el.dataset.t); UI.treinoTela = ''; UI.bibAlvo = null; render(); window.scrollTo(0, 0); },
  cancelarTreino() { confirmar('Cancelar este treino? Nada será salvo.', 'Cancelar treino', () => { S.treinoAtivo = null; UI.descanso = null; salvar(); render(); }); },
  finalizarTreino() {
    const t = S.treinoAtivo;
    const tt = tipoTreino(t.tipo);
    if (!tt.cardio && !t.exercicios.some((e) => e.series.some((s) => s.feito))) return toast('Marque pelo menos uma série feita');
    abrirFinalizar();
  },
  serie(el) {
    const s = S.treinoAtivo.exercicios[el.dataset.e].series[el.dataset.s];
    s.feito = !s.feito;
    salvar(); render();
    if (s.feito) {
      const ex = S.treinoAtivo.exercicios[el.dataset.e];
      FX.serie($(`.set-ok[data-e="${el.dataset.e}"][data-s="${el.dataset.s}"]`), serieRecorde(ex, S.treinoAtivo.id) === Number(el.dataset.s));
      iniciarDescanso(ex.descanso || UI.ultimoDescanso || 90);
    }
  },
  addSerie(el) {
    const e = S.treinoAtivo.exercicios[el.dataset.e];
    const u = e.series[e.series.length - 1] || { kg: 0, reps: 10 };
    e.series.push({ kg: u.kg, reps: u.reps, feito: false });
    salvar(); render();
  },
  descanso(el) { UI.ultimoDescanso = Number(el.dataset.seg); render(); iniciarDescanso(UI.ultimoDescanso); },
  maisDescanso() { if (UI.descanso) { UI.descanso.fim += 15000; UI.descanso.total += 15; renderDescanso(); } },
  pularDescanso() { UI.descanso = null; renderDescanso(); },
  exercicio(el) { UI.exercicio = el.dataset.n; render(); },
  abrirBib(el) { UI.treinoTela = 'biblioteca'; UI.bibAlvo = (el && el.dataset.alvo) || null; render(); window.scrollTo(0, 0); },
  voltarTreino() { const volta = UI.bibAlvo && UI.bibAlvo !== 'ativo' ? 'ficha:' + UI.bibAlvo : ''; UI.treinoTela = UI.treinoTela === 'biblioteca' ? volta : ''; UI.bibAlvo = null; render(); window.scrollTo(0, 0); },
  bibGrupo(el) { UI.bibGrupo = el.dataset.k; const l = $('#bib-lista'); if (l) { l.innerHTML = htmlListaBib(); document.querySelectorAll('.bib-grupos .chip').forEach((c) => c.classList.toggle('on', c === el)); } else render(); },
  bibCatalogo() { if (UI.bibCatalogo) { UI.bibCatalogo = false; render(); return; } carregarCatalogo(() => { UI.bibCatalogo = true; render(); }); },
  verEx(el) { if (!el.dataset.id) return toast('Este exercício não tem demonstração'); const go = () => abrirExercicio(el.dataset.id); if (exInfo(el.dataset.id)) go(); else carregarCatalogo(go); },
  novaFicha() {
    const id = novoIdFicha();
    S.config.fichas[id] = { titulo: 'Treino ' + id, nome: '', exercicios: [] };
    salvar(); UI.treinoTela = 'ficha:' + id; render(); window.scrollTo(0, 0);
  },
  editarFicha(el) { UI.treinoTela = 'ficha:' + el.dataset.f; render(); window.scrollTo(0, 0); },
  fichaMover(el) {
    const f = S.config.fichas[el.dataset.f], k = Number(el.dataset.k), j = k + Number(el.dataset.d);
    if (!f || j < 0 || j >= f.exercicios.length) return;
    [f.exercicios[k], f.exercicios[j]] = [f.exercicios[j], f.exercicios[k]]; salvar(); render();
  },
  fichaTirar(el) { const f = S.config.fichas[el.dataset.f]; if (!f) return; f.exercicios.splice(Number(el.dataset.k), 1); salvar(); render(); },
  excluirFicha(el) {
    const fid = el.dataset.f;
    confirmar(`Excluir ${tipoTreino(fid).nome}? O histórico dos treinos continua salvo.`, 'Excluir', () => { delete S.config.fichas[fid]; salvar(); UI.treinoTela = ''; render(); window.scrollTo(0, 0); });
  },

  // grana
  sacar() { abrirSacar(); },
  gasto() { abrirGasto(); },
  apagarGasto(el) { S.quinzena.gastos = S.quinzena.gastos.filter((g) => g.id !== el.dataset.id); salvar(); render(); },
  pagarFixo(el) { const f = S.quinzena.fixos[el.dataset.k]; f.pago = !f.pago; salvar(); render(); atualizarFixos(); },
  granaAba(el) { UI.granaAba = el.dataset.k; render(); },
  histTudo() { UI.histTudo = !UI.histTudo; render(); },
  abrirFixos() { abrirFixosFolha(); },
  confirmarFixos() { S.quinzena.fixosOk = true; salvar(); fecharFolha(); render(); toast('Fixos da quinzena registrados'); },
  qAddFixo() { const q = S.quinzena; mudarQuinzena(q, () => q.fixos.push({ id: 'f_' + uid(), nome: 'Novo fixo', valor: 0, pago: false })); render(); atualizarFixos(); },
  qRemFixo(el) { const q = S.quinzena; mudarQuinzena(q, () => q.fixos.splice(Number(el.dataset.i), 1)); render(); atualizarFixos(); },
  fixosPadrao() {
    const q = S.quinzena;
    S.config.orcamento['d' + q.tipo] = { entrada: q.entrada, fixos: q.fixos.map(({ pago, ...f }) => ({ ...f })) };
    salvar(); toast(`Padrão das quinzenas do dia ${q.tipo} atualizado`);
  },

  // ajustes
  editarHabito(el) { abrirEditarHabito(el.dataset.h); },
  editarDesafio(el) { abrirEditarDesafio(el.dataset.id); },
  editarFrase(el) { abrirEditarFrase(Number(el.dataset.i)); },
  petPadrao() { S.config.pet.imagem = ''; salvar(); render(); },
  addFixo(el) { S.config.orcamento[el.dataset.k].fixos.push({ id: 'f_' + uid(), nome: 'Novo fixo', valor: 0 }); salvar(); render(); },
  removerFixo(el) { S.config.orcamento[el.dataset.k].fixos.splice(Number(el.dataset.i), 1); salvar(); render(); }
};

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-a]');
  if (!el || el.tagName === 'INPUT' && el.type !== 'checkbox') return;
  const fn = acoes[el.dataset.a];
  if (fn) fn(el, e);
});

// Busca da biblioteca: redesenha só a lista para não perder o foco
document.addEventListener('input', (e) => {
  if (e.target.id !== 'bib-busca') return;
  UI.bibBusca = e.target.value;
  const l = $('#bib-lista'); if (l) l.innerHTML = htmlListaBib();
});

// Inputs: séries do treino, campos de cardio, ajustes e orçamento (salvam sem redesenhar)
document.addEventListener('change', (e) => {
  const el = e.target;
  if (el.dataset.petImg !== undefined && el.files && el.files[0]) {
    reduzirImagem(el.files[0], 320).then((url) => { S.config.pet = { ...(S.config.pet || {}), imagem: url }; salvar(); render(); });
    return;
  }
  if (el.dataset.serie) {
    const [ei, si, k] = el.dataset.serie.split('|');
    S.treinoAtivo.exercicios[ei].series[si][k] = Math.max(0, Number(String(el.value).replace(',', '.')) || 0);
    salvar(); // sem render: mantém o foco no próximo campo
  } else if (el.dataset.fx) {
    const [fid, k, campo] = el.dataset.fx.split('|');
    const e = (S.config.fichas[fid] || { exercicios: [] }).exercicios[k];
    if (e) { e[campo] = Math.max(campo === 'series' || campo === 'reps' ? 1 : 0, Number(String(el.value).replace(',', '.')) || 0); salvar(); }
  } else if (el.dataset.fxn) {
    const [fid, campo] = el.dataset.fxn.split('|');
    if (S.config.fichas[fid]) { S.config.fichas[fid][campo] = el.value.trim(); salvar(); }
  } else if (el.dataset.campo && S.treinoAtivo) {
    S.treinoAtivo[el.dataset.campo] = el.value; salvar();
  } else if (el.dataset.cfg) {
    const path = el.dataset.cfg.split('.');
    let o = S.config;
    while (path.length > 1) o = o[path.shift()];
    o[path[0]] = el.dataset.num !== undefined ? Math.max(0, Number(el.value) || 0) : el.value;
    if (['garrafaMl', 'metaAguaMl'].includes(path[0])) reconstruirAgua();
    if (el.dataset.cfg.startsWith('delivery')) calcularPotes(S.quinzena);
    if (el.dataset.cfg.startsWith('saqueCurto')) recalcularBonusCurto();
    salvar(); render();
  } else if (el.dataset.orc) {
    const [k, a, b] = el.dataset.orc.split('|');
    const o = S.config.orcamento[k];
    if (a === 'entrada') o.entrada = Math.max(0, Number(el.value) || 0);
    else o.fixos[a][b] = b === 'valor' ? Math.max(0, Number(el.value) || 0) : el.value;
    salvar(); render();
  } else if (el.dataset.qf) {
    // fixos da quinzena atual (Grana › Fixos): salva sem redesenhar para não perder o foco
    const q = S.quinzena, [a, b] = el.dataset.qf.split('|');
    mudarQuinzena(q, () => {
      if (a === 'entrada') q.entrada = Math.max(0, Number(el.value) || 0);
      else if (a === 'saldo') q.saldoAnterior = Math.max(0, Number(el.value) || 0); // disponível que veio da anterior (entra no saque e no montante)
      else if (a === 'travado') q.travadoAnterior = Math.max(0, Number(el.value) || 0); // corrige o que veio da anterior (ex.: já foi gasto)
      else q.fixos[a][b] = b === 'valor' ? Math.max(0, Number(el.value) || 0) : el.value;
    });
    document.querySelectorAll('[data-livre]').forEach((x) => { x.textContent = brl(q.livre); });
    document.querySelectorAll('[data-livre-sub]').forEach((x) => { x.textContent = livreSub(q); });
  }
});

/* ---------------------------------------------------------
   14. Relógio (cronômetro e descanso)
   --------------------------------------------------------- */
setInterval(() => {
  if (S && UI.aba === 'treino' && S.treinoAtivo) {
    const c = $('#crono');
    if (c) c.textContent = fmtTempo(Date.now() - S.treinoAtivo.inicio);
    if (UI.descanso) {
      if (UI.descanso.fim <= Date.now() && !UI.descanso.avisou) {
        UI.descanso.avisou = true;
        if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
      }
      renderDescanso();
    }
  }
}, 500);


// Contagem das missões com tempo (atualiza a tela e conclui quando acaba)
setInterval(() => {
  if (!S || document.body.classList.contains('login')) return;
  document.querySelectorAll('[data-timer]').forEach((el) => {
    const [hid, i] = el.dataset.timer.split(':');
    const r = restanteMs(S.sim.data, habito(hid), Number(i));
    if (r !== null) el.textContent = fmtTempo(Math.max(0, r));
  });
  timersProntos(S.sim.data).forEach(([h, i]) => concluirTempo(h, i));
}, 1000);

/* ---------------------------------------------------------
   15. Nuvem (Vercel + Supabase)
   Na Vercel o app guarda tudo no Supabase por /api/state, com uma cópia
   no aparelho para abrir na hora e funcionar sem internet.
   Abrindo o arquivo direto ou no claude.ai, fica só no aparelho.
   --------------------------------------------------------- */
const CHAVE_V = 'lifemaxxing_versao';    // versão do banco que o aparelho conhece
const CHAVE_P = 'lifemaxxing_pendente';  // há mudanças ainda não enviadas
const NUVEM = { ativo: false, versao: 0, pendente: false, timer: null, enviando: false };
const ls = {
  get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* ignora */ } },
  del: (k) => { try { localStorage.removeItem(k); } catch (e) { /* ignora */ } }
};
const podeTerServidor = () => location.protocol.startsWith('http') && !window.claude;

function marcarPendente() {
  NUVEM.pendente = true;
  ls.set(CHAVE_P, '1');
  clearTimeout(NUVEM.timer);
  NUVEM.timer = setTimeout(enviarAgora, 1200);
}

async function enviarAgora() {
  if (!NUVEM.ativo || NUVEM.enviando || !NUVEM.pendente) return;
  NUVEM.enviando = true;
  NUVEM.pendente = false;
  try {
    const r = await fetch('/api/state', {
      method: 'PUT', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dados: S, versao: NUVEM.versao })
    });
    if (r.ok) {
      NUVEM.versao = (await r.json()).versao;
      ls.set(CHAVE_V, String(NUVEM.versao));
      if (!NUVEM.pendente) ls.del(CHAVE_P);
    } else if (r.status === 409) {
      // outro aparelho salvou antes: fica a versão do banco
      const j = await r.json();
      S = j.dados; migrar(); NUVEM.versao = j.versao; NUVEM.pendente = false;
      ls.set(CHAVE_V, String(j.versao)); ls.del(CHAVE_P);
      salvarLocal(); CHAT.turnos = Array.isArray(S.chat) ? S.chat : [];
      render(); toast('Atualizado com os dados do outro aparelho');
    } else if (r.status === 401) {
      NUVEM.pendente = true; telaLogin();
    } else {
      NUVEM.pendente = true;
    }
  } catch (e) {
    NUVEM.pendente = true; // sem internet: tenta de novo depois
  }
  NUVEM.enviando = false;
  if (NUVEM.pendente) { clearTimeout(NUVEM.timer); NUVEM.timer = setTimeout(enviarAgora, 15000); }
}

// Consulta o servidor. Devolve 'local' (sem servidor), 'login', 'ok' ou 'offline'.
async function conectarNuvem() {
  if (!podeTerServidor()) return 'local';
  let r;
  try { r = await fetch('/api/state', { credentials: 'same-origin', cache: 'no-store' }); }
  catch (e) { return ls.get('lifemaxxing_nuvem') ? 'offline' : 'local'; }
  if (r.status === 401) return 'login';
  const tipo = r.headers.get('content-type') || '';
  if (r.status === 404 || !tipo.includes('json')) return 'local'; // hospedagem sem /api
  if (!r.ok) {
    let j = {}; try { j = await r.json(); } catch (e) { /* ignora */ }
    toast(j.erro ? 'Servidor: ' + j.erro : 'Servidor fora do ar. Usando os dados do aparelho.');
    return ls.get('lifemaxxing_nuvem') ? 'offline' : 'local';
  }
  const j = await r.json();
  NUVEM.ativo = true;
  NUVEM.comSenha = r.headers.get('x-login') === 'senha';
  ls.set('lifemaxxing_nuvem', '1');
  const vLocal = Number(ls.get(CHAVE_V) || 0), pendente = ls.get(CHAVE_P) === '1';
  if (!j.dados) {
    // banco vazio: começa valendo hoje (mantém ajustes de um teste anterior, se houver)
    recomecarDaNuvem();
  } else if (pendente && S && vLocal === j.versao) {
    NUVEM.versao = j.versao; marcarPendente(); // o aparelho tem mudanças novas em cima da mesma versão
  } else {
    S = j.dados; NUVEM.versao = j.versao;
    ls.set(CHAVE_V, String(j.versao)); ls.del(CHAVE_P);
    salvarLocal();
  }
  return 'ok';
}
function recomecarDaNuvem() {
  const manter = !!S;
  recomecar(false, manter);
  NUVEM.versao = 0;
  marcarPendente();
}

// Tela de login (senha definida em APP_PASSWORD na Vercel)
function telaLogin(erro) {
  document.body.classList.add('login');
  $('#simbar').innerHTML = '';
  $('#view').innerHTML = `
    <div class="login-box">
      <div class="login-logo">${ic('wave')}</div>
      <h1>Lifemaxxing</h1>
      <p>Entre com a sua senha.</p>
      <form id="f-login" autocomplete="on">
        <input type="password" id="senha" name="password" autocomplete="current-password" placeholder="Senha" required>
        <button class="btn" type="submit">Entrar</button>
        <p class="login-erro" role="alert">${erro ? esc(erro) : ''}</p>
      </form>
    </div>`;
  $('#f-login').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector('button');
    btn.disabled = true; btn.textContent = 'Entrando...';
    try {
      const r = await fetch('/api/login', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ senha: $('#senha').value }) });
      if (r.ok) { document.body.classList.remove('login'); iniciar(); return; }
      const j = await r.json().catch(() => ({}));
      telaLogin(j.erro || 'Não deu para entrar');
    } catch (err) { telaLogin('Sem internet'); }
  });
  setTimeout(() => { const s = $('#senha'); if (s) s.focus(); }, 50);
}

/* ---------------------------------------------------------
   16. Relógio real (fora do modo teste)
   Fecha os dias que passaram, acompanha manhã/tarde/noite.
   --------------------------------------------------------- */
function sincronizarRelogio() {
  if (!S || S.sim.teste) return false;
  let mudou = false;
  const hoje = hojeReal();
  if (S.sim.data < hoje) {
    const res = [];
    while (S.sim.data < hoje && res.length < 400) res.push(fecharDia());
    const ultimo = res[res.length - 1];
    if (res.length === 1) fila.push(() => modalResumoDia(ultimo));
    else {
      const xp = soma(res.map((r) => r.xp));
      fila.push(() => modalPulo({ titulo: `Você ficou ${res.length} dias sem abrir`, dias: res.length, bons: res.filter((r) => r.bom).length, xp, treinos: 0, ff: 0, msgs: res.flatMap((r) => r.msgs).slice(-4) }));
    }
    const q = [...res].reverse().find((r) => r.quinzena);
    if (q) { fila.push(() => modalPagamento(q.quinzena, q.novaQuinzena)); fila.push(() => abrirFixosFolha()); }
    const sub = res.flatMap((r) => r.subidas);
    if (sub.length) fila.push(() => modalNivel(sub));
    mudou = true;
  }
  const p = periodoReal();
  if (S.sim.periodo !== p) { S.sim.periodo = p; UI.periodoAba = null; mudou = true; }
  if (mudou) salvar();
  return mudou;
}
function telaLivre() { return !$('#folha') && !modalAberto && !document.body.classList.contains('chat-aberto') && !document.body.classList.contains('login'); }

/* ---------------------------------------------------------
   17. Início
   --------------------------------------------------------- */
// Atualiza dados salvos por versões antigas
function migrar() {
  if (!S) return;
  const renomear = (f) => { if (f && f.nome === 'Caixa de Santos') f.nome = 'Caixa de viagem'; };
  Object.values(S.config.orcamento || {}).forEach((o) => (o.fixos || []).forEach(renomear));
  if (S.quinzena) (S.quinzena.fixos || []).forEach(renomear);
  if (!S.santosUsos) S.santosUsos = [];
  if (!S.config.pet) S.config.pet = { nome: 'João Frango', imagem: '' };
  S.config.migracoes = S.config.migracoes || [];
  if (!S.config.migracoes.includes('logo2')) { S.config.logo = 2; S.config.migracoes.push('logo2'); }
  if (!S.config.migracoes.includes('logo6')) { S.config.logo = 6; S.config.migracoes.push('logo6'); }
  S.config.migracoes = S.config.migracoes || [];
  if (!S.config.bloqueio) { S.config.bloqueio = clone(DADOS_INICIAIS.bloqueio); salvarLocal(); }
  // bloqueios antigos (sem partes): tira dos potes agora, na proporção do que falta liberar
  if (S.quinzena && (S.quinzena.bloqueios || []).some((b) => !b.partes)) {
    const q = S.quinzena;
    q.bloqueios.filter((b) => !b.partes).forEach((b) => {
      const r = restoPotes(q), tot = soma(Object.values(r)) || 1, ks = Object.keys(r).filter((k) => r[k] > 0);
      b.partes = {}; let usado = 0;
      ks.forEach((k, i) => { const p = i === ks.length - 1 ? Math.round((b.valor - usado) * 100) / 100 : Math.floor((b.valor * r[k] / tot) * 100) / 100; b.partes[k] = p; usado += p; });
    });
    salvarLocal();
  }
  // suplementos das fotos (Shot Matinal, Fit Hair, Anti-Aging, complexo B, magnésio, creatina)
  if (!S.config.migracoes.includes('sup1')) {
    const ja = new Set(supls().map((s) => s.id));
    SUPLEMENTOS_INICIAIS.forEach((s) => { if (!ja.has(s.id)) supls().push(clone(s)); });
    S.config.migracoes.push('sup1');
    salvar();
  }
  // pedido: desafio de 15 dias sem crack e sem maconha, começando hoje
  if (!S.config.migracoes.includes('limpo15')) {
    if (!listaDesafios().some((dz) => dz.modelo === 'limpo' && dz.status === 'ativo')) {
      const m = MODELOS_DESAFIO.find((x) => x.id === 'limpo');
      criarDesafio(m.nome, m.dias, 'limpo');
    }
    S.config.migracoes.push('limpo15');
    salvar();
  }
  // pote 2: reserva por quinzena (30 XP × dias), em vez de somar só quando surfa
  if (!S.config.migracoes.includes('pote2')) {
    const p = poteD();
    p.log.filter((x) => String(x.ref || '').startsWith('t:')).forEach((x) => { p.saldo = Math.max(0, p.saldo - x.xp); });
    p.log = p.log.filter((x) => !String(x.ref || '').startsWith('t:'));
    if (S.quinzena) reservarPoteQuinzena(S.quinzena);
    S.config.migracoes.push('pote2');
    salvarLocal();
  }
  // desafios pessoais: surf passa a 120 XP (30 vão para o pote dos desafios)
  if (!S.config.migracoes.includes('desafios1')) {
    const sf = habito('surf'); if (sf && sf.xp === 150) sf.xp = 120;
    S.config.desafios = S.config.desafios || clone(DADOS_INICIAIS.desafios);
    S.desafios = S.desafios || []; S.poteDesafios = S.poteDesafios || { saldo: 0, log: [] };
    S.config.migracoes.push('desafios1');
    salvarLocal();
  }
  // fichas 2: nome próprio, descanso e ligação com a biblioteca (foto e dicas)
  if (!S.config.migracoes.includes('fichas2')) {
    Object.entries(S.config.fichas || {}).forEach(([id, f]) => {
      if (!f.titulo) f.titulo = 'Musculação ' + id;
      f.exercicios.forEach((e) => { if (!e.ex) e.ex = exDoNome(e.nome); if (e.descanso === undefined) e.descanso = 90; });
    });
    S.config.migracoes.push('fichas2');
    salvarLocal();
  }
  // danos: metas, categorias de gasto e o desafio de fast food vira delivery
  if (!S.config.migracoes.includes('danos1')) {
    S.config.danos = S.config.danos || clone(DADOS_INICIAIS.danos);
    const cats = [...(S.config.categorias || CATEGORIAS_GASTO)];
    ['Bebida', 'Fumo', 'Roupa'].forEach((c) => { if (!cats.includes(c)) cats.splice(Math.max(0, cats.indexOf('Outro')), 0, c); });
    S.config.categorias = cats;
    [S.quinzena, ...(S.historico || [])].forEach((q) => { if (q && q.desafio && q.desafio.id === 'semfastfood') q.desafio.texto = q.desafio.texto.replace('fast food', 'delivery'); });
    S.config.migracoes.push('danos1');
    salvar();
  }
  // dentes 3x ao dia (manhã, tarde, noite). Dias abertos: a escovada da noite (parte 0) vira a parte 2.
  if (!S.config.migracoes.includes('dentes3')) {
    const h = habito('dentes'), pad = DADOS_INICIAIS.habitos.find((x) => x.id === 'dentes');
    if (h && h.partes.length === 1) {
      h.partes = clone(pad.partes); h.xp = pad.xp;
      Object.entries(S.dias).forEach(([iso, d]) => {
        if (d.fechado || !d.feitos['dentes:0']) return;
        delete d.feitos['dentes:0']; d.feitos['dentes:2'] = true;
        const e = S.xpLog.find((x) => x.id === `p:${iso}:dentes:0`); if (e) e.id = `p:${iso}:dentes:2`;
      });
    }
    S.config.migracoes.push('dentes3');
    salvar();
  }
  if (!S.config.migracoes.includes('quarto')) {
    if (!habito('quarto')) {
      const novo = clone(DADOS_INICIAIS.habitos.find((h) => h.id === 'quarto'));
      const pos = S.config.habitos.findIndex((h) => h.tipo === 'extra');
      S.config.habitos.splice(pos < 0 ? S.config.habitos.length : pos, 0, novo);
    }
    S.config.migracoes.push('quarto');
    salvar(); // vai para o banco também
  }
  // economia 2: XP por dificuldade, missões com tempo, bônus novos, baú do dia, níveis maiores
  if (!S.config.migracoes.includes('economia2')) {
    const pad = (id) => DADOS_INICIAIS.habitos.find((x) => x.id === id);
    S.config.habitos.forEach((h) => {
      const pd = pad(h.id); if (!pd) return;
      h.xp = pd.xp;
      h.partes = h.partes.map((pt, k) => (pd.partes[k] && pd.partes[k].duracaoMin ? { ...pt, duracaoMin: pd.partes[k].duracaoMin } : pt));
    });
    ['celular', 'estudar', 'desenvolver'].forEach((id) => {
      if (habito(id)) return;
      const novo = clone(pad(id));
      const lista = S.config.habitos;
      const pos = novo.tipo === 'minimo' ? lista.findIndex((h) => h.tipo === 'extra') : lista.findIndex((h) => h.id === 'surf');
      lista.splice(pos < 0 ? lista.length : pos, 0, novo);
    });
    S.config.xpDiaBom = DADOS_INICIAIS.xpDiaBom;
    if (S.config.xpBonusAlvoDia == null) S.config.xpBonusAlvoDia = DADOS_INICIAIS.xpBonusAlvoDia;
    delete S.config.metaXpQuinzena;
    S.config.migracoes.push('economia2');
    salvar();
  }
  // motivos novos (5 por hábito: aparência e como você se sente) para os hábitos padrão
  if (!S.config.saqueCurto) { S.config.saqueCurto = clone(DADOS_INICIAIS.saqueCurto); salvar(); }
  if (S.quinzena) { recalcularBonusCurto(); salvarLocal(); } // retroativo ao que já foi feito
  if (!S.config.migracoes.includes('motivos6')) {
    S.config.habitos.forEach((h) => { const pad = DADOS_INICIAIS.habitos.find((x) => x.id === h.id); if (pad) h.motivos = clone(pad.motivos); });
    S.config.migracoes.push('motivos6');
    salvar();
  }
  const q = S.quinzena;
  if (q && q.fator === undefined && !S.sim.teste && S.inicioApp > q.inicio && q.inicio === inicioQuinzena(S.inicioApp).inicio) {
    ajustarComecoNoMeio(q, S.inicioApp); calcularPotes(q); salvarLocal();
  }
}

FX.formatoDinheiro = brl;
FX.montarToque();

let jaMontou = false;
function posCarregar() {
  migrar();
  sincronizarRelogio();
  render();
  jaMontou = true;
  iniciarIA();
  rodarFila();
}

async function iniciar() {
  const temCache = lerLocal();
  if (!podeTerServidor()) { if (!temCache) recomecar(true, false); posCarregar(); return; }
  // Na web: mostra o que está no aparelho na hora e confere o servidor em seguida
  if (temCache) posCarregar(); else $('#view').innerHTML = '<div class="splash">' + ic('wave') + '</div>';
  const modo = await conectarNuvem();
  if (modo === 'login') return telaLogin();
  if (modo === 'offline') NUVEM.ativo = true;
  if (!S) recomecar(modo === 'local', false);
  posCarregar();
}
iniciar();

// Volta ao app: confere a data, o período e envia o que ficou pendente
document.addEventListener('visibilitychange', () => {
  if (!S) return;
  if (document.visibilityState === 'hidden') { enviarAgora(); return; }
  if (sincronizarRelogio() && telaLivre()) { render(); rodarFila(); }
  // busca mudanças feitas em outro aparelho (só com a tela livre, para não trocar dados no meio de um registro)
  if (NUVEM.ativo && !NUVEM.pendente && telaLivre()) conectarNuvem().then((m) => { if (m === 'ok' && telaLivre()) { CHAT.turnos = Array.isArray(S.chat) ? S.chat : []; render(); } });
});
setInterval(() => { if (S && sincronizarRelogio() && telaLivre()) { render(); rodarFila(); } }, 60000);
window.addEventListener('online', () => { if (NUVEM.pendente) enviarAgora(); });

// Service worker só funciona em http(s) (na Vercel). Abrindo o arquivo direto, é ignorado.
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
  // já tem permissão: garante que este aparelho está inscrito (a chave pode ter mudado)
  setTimeout(() => { if (NUVEM.ativo) inscreverPush(); }, 3000);
}
