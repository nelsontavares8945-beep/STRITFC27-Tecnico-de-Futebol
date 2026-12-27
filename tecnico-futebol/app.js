/* ============ STRITFC27 — Técnico de Futebol (v4) ============ */
(() => {
'use strict';

// ===== Utilidades =====
const $ = (s) => document.querySelector(s);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const randi = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = (pre) => (pre || 'x') + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const fmt1 = (n) => (Math.round(n * 10) / 10).toFixed(1).replace('.', ',');
// Escolhe a palavra no singular ou no plural conforme o número.
function plural(n, one, many) { return Number(n) === 1 ? one : many; }
function money(v) {
  const n = Math.round(v);
  const sign = n < 0 ? '-' : '';
  const a = Math.abs(n);
  if (a >= 1000000) return sign + 'R$ ' + (a / 1000000).toFixed(a >= 10000000 ? 1 : 2).replace('.', ',') + ' mi';
  return sign + 'R$ ' + Math.round(a / 1000) + ' mil';
}
function abbrOf(name) {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'SFC';
  if (parts.length === 1) return parts[0].slice(0, 3).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
function shortName(n) { const p = String(n).split(' '); return p.length > 1 ? p[0] + ' ' + p[p.length - 1][0] + '.' : n; }
const condColor = (c) => (c >= 75 ? '#46e0a1' : c >= 50 ? '#ffd23f' : '#ff6b6b');
const ovClass = (o) => (o >= 78 ? 'hi' : o >= 68 ? 'mid' : 'lo');
const stars = (n) => { const f = clamp(Math.round(n / 20), 0, 5); return '★'.repeat(f) + '☆'.repeat(5 - f); };
function weekDate(w) {
  const d = new Date(2027 + ((S ? S.season : 1) - 1), 0, 9);
  d.setDate(d.getDate() + w * 7);
  const dd = String(d.getDate()).padStart(2, '0'), mm = String(d.getMonth() + 1).padStart(2, '0');
  return dd + '/' + mm;
}
const formLabel = (f) => (f >= 74 ? 'Ótima' : f >= 60 ? 'Boa' : f >= 45 ? 'Normal' : f >= 32 ? 'Baixa' : 'Péssima');
const formColor = (f) => (f >= 60 ? '#46e0a1' : f >= 45 ? '#ffd23f' : '#ff6b6b');

// ===== Dados do jogo =====
const FORMATIONS = {
  '4-4-2': [{ pos: 'GOL', x: .5, y: .93 }, { pos: 'LAT', x: .12, y: .74 }, { pos: 'ZAG', x: .38, y: .79 }, { pos: 'ZAG', x: .62, y: .79 }, { pos: 'LAT', x: .88, y: .74 }, { pos: 'MEI', x: .12, y: .50 }, { pos: 'MEI', x: .38, y: .54 }, { pos: 'MEI', x: .62, y: .54 }, { pos: 'MEI', x: .88, y: .50 }, { pos: 'ATA', x: .38, y: .23 }, { pos: 'ATA', x: .62, y: .23 }],
  '4-3-3': [{ pos: 'GOL', x: .5, y: .93 }, { pos: 'LAT', x: .12, y: .74 }, { pos: 'ZAG', x: .38, y: .79 }, { pos: 'ZAG', x: .62, y: .79 }, { pos: 'LAT', x: .88, y: .74 }, { pos: 'MEI', x: .28, y: .53 }, { pos: 'MEI', x: .5, y: .57 }, { pos: 'MEI', x: .72, y: .53 }, { pos: 'ATA', x: .15, y: .25 }, { pos: 'ATA', x: .5, y: .19 }, { pos: 'ATA', x: .85, y: .25 }],
  '4-2-3-1': [{ pos: 'GOL', x: .5, y: .93 }, { pos: 'LAT', x: .12, y: .74 }, { pos: 'ZAG', x: .38, y: .79 }, { pos: 'ZAG', x: .62, y: .79 }, { pos: 'LAT', x: .88, y: .74 }, { pos: 'MEI', x: .36, y: .63 }, { pos: 'MEI', x: .64, y: .63 }, { pos: 'MEI', x: .15, y: .39 }, { pos: 'MEI', x: .5, y: .41 }, { pos: 'MEI', x: .85, y: .39 }, { pos: 'ATA', x: .5, y: .19 }],
  '3-5-2': [{ pos: 'GOL', x: .5, y: .93 }, { pos: 'ZAG', x: .25, y: .79 }, { pos: 'ZAG', x: .5, y: .81 }, { pos: 'ZAG', x: .75, y: .79 }, { pos: 'LAT', x: .08, y: .53 }, { pos: 'MEI', x: .3, y: .56 }, { pos: 'MEI', x: .5, y: .59 }, { pos: 'MEI', x: .7, y: .56 }, { pos: 'LAT', x: .92, y: .53 }, { pos: 'ATA', x: .4, y: .23 }, { pos: 'ATA', x: .6, y: .23 }],
  '5-3-2': [{ pos: 'GOL', x: .5, y: .93 }, { pos: 'LAT', x: .08, y: .71 }, { pos: 'ZAG', x: .28, y: .81 }, { pos: 'ZAG', x: .5, y: .83 }, { pos: 'ZAG', x: .72, y: .81 }, { pos: 'LAT', x: .92, y: .71 }, { pos: 'MEI', x: .28, y: .53 }, { pos: 'MEI', x: .5, y: .56 }, { pos: 'MEI', x: .72, y: .53 }, { pos: 'ATA', x: .4, y: .23 }, { pos: 'ATA', x: .6, y: .23 }],
  '4-1-4-1': [{ pos: 'GOL', x: .5, y: .93 }, { pos: 'LAT', x: .12, y: .74 }, { pos: 'ZAG', x: .38, y: .79 }, { pos: 'ZAG', x: .62, y: .79 }, { pos: 'LAT', x: .88, y: .74 }, { pos: 'MEI', x: .5, y: .63 }, { pos: 'MEI', x: .12, y: .45 }, { pos: 'MEI', x: .38, y: .48 }, { pos: 'MEI', x: .62, y: .48 }, { pos: 'MEI', x: .88, y: .45 }, { pos: 'ATA', x: .5, y: .19 }],
  '3-4-3': [{ pos: 'GOL', x: .5, y: .93 }, { pos: 'ZAG', x: .25, y: .79 }, { pos: 'ZAG', x: .5, y: .81 }, { pos: 'ZAG', x: .75, y: .79 }, { pos: 'LAT', x: .1, y: .54 }, { pos: 'MEI', x: .38, y: .57 }, { pos: 'MEI', x: .62, y: .57 }, { pos: 'LAT', x: .9, y: .54 }, { pos: 'ATA', x: .2, y: .25 }, { pos: 'ATA', x: .5, y: .18 }, { pos: 'ATA', x: .8, y: .25 }],
};
const FORM_KEYS = Object.keys(FORMATIONS);
const STYLES = {
  posse: { label: 'Posse de bola', desc: 'Troca passes e controla o ritmo do jogo.', atk: 1.02, def: 1.02, drain: 0.98, mid: 1.06, counter: 0.85, direct: 0.95 },
  contra: { label: 'Contra-ataque', desc: 'Recua e sai rápido nos espaços.', atk: 0.97, def: 1.06, drain: 0.95, mid: 0.95, counter: 1.32, direct: 1.05 },
  direto: { label: 'Jogo direto', desc: 'Bola longa para os atacantes brigarem.', atk: 1.08, def: 0.95, drain: 1.02, mid: 0.93, counter: 1.05, direct: 1.32 },
};
const PRESS = {
  baixa: { label: 'Baixa', desc: 'Time atrás, poupa fôlego.', atk: 0.97, def: 1.05, drain: 0.85, recover: 0.88, fouls: 0.85, pressW: 0 },
  media: { label: 'Média', desc: 'Equilíbrio entre marcar e poupar.', atk: 1.0, def: 1.0, drain: 1.0, recover: 1.0, fouls: 1.0, pressW: 1 },
  alta: { label: 'Alta', desc: 'Pressiona a saída: recupera mais bolas, mas cansa e comete mais faltas.', atk: 1.06, def: 0.95, drain: 1.25, recover: 1.20, fouls: 1.22, pressW: 2 },
};
const TEMPO = {
  lento: { label: 'Lento', desc: 'Menos chances, menos desgaste.', chances: 0.85, drain: 0.85 },
  normal: { label: 'Normal', desc: 'Ritmo equilibrado de jogo.', chances: 1.0, drain: 1.0 },
  rapido: { label: 'Rápido', desc: 'Mais chances para os dois lados e mais desgaste.', chances: 1.18, drain: 1.22 },
};
const POSTURE_M = {
  def: { label: 'Retranca', atk: 0.68, def: 1.42, drain: 0.80, shift: -0.075 },
  eq: { label: 'Equilibrada', atk: 1.0, def: 1.0, drain: 1.0, shift: 0 },
  of: { label: 'Ofensiva', atk: 1.36, def: 0.68, drain: 1.45, shift: 0.085 },
};
const POSTURE_KEYS = ['def', 'eq', 'of'];
const BUILD = {
  curto: { label: 'Curta', desc: 'Passes curtos: mais posse, ataque mais lento e menor risco de perder a bola longa.', mid: 1.07, prog: 0.92, direct: 0.85, drain: 0.96 },
  misto: { label: 'Mista', desc: 'Equilíbrio entre trocar passes e acelerar.', mid: 1.0, prog: 1.0, direct: 1.0, drain: 1.0 },
  longo: { label: 'Longa', desc: 'Lançamentos: chega rápido à frente, mas perde a posse com facilidade.', mid: 0.93, prog: 1.08, direct: 1.25, drain: 1.02 },
};
const WIDTH = {
  estreita: { label: 'Estreita', desc: 'Concentra o jogo pelo meio: mais posse e menos cruzamentos.', mid: 1.03, winW: 0.7, cross: 0.78, oppWide: 0.9, drain: 1.0 },
  normal: { label: 'Normal', desc: 'Equilíbrio entre o meio e os lados.', mid: 1.0, winW: 1.0, cross: 1.0, oppWide: 1.0, drain: 1.0 },
  larga: { label: 'Larga', desc: 'Abre o campo: mais jogadas pelos lados e cruzamentos, mas cede espaço por dentro.', mid: 0.98, winW: 1.35, cross: 1.25, oppWide: 1.12, drain: 1.05 },
};
const LINE = {
  baixa: { label: 'Baixa', desc: 'Defesa recuada: protege as costas, mas o time ataca de longe e cede a posse.', atk: 0.93, def: 1.10, oppCounter: 0.75, recover: 0.9, drain: 0.95, oppStarts: -0.05 },
  media: { label: 'Média', desc: 'Bloco no meio-campo.', atk: 1.0, def: 1.0, oppCounter: 1.0, recover: 1.0, drain: 1.0, oppStarts: 0 },
  alta: { label: 'Alta', desc: 'Time adiantado: rouba a bola mais perto do gol rival, mas fica exposto ao contra-ataque.', atk: 1.08, def: 0.92, oppCounter: 1.28, recover: 1.12, drain: 1.08, oppStarts: 0.05 },
};
const MARK = {
  zona: { label: 'Por zona', desc: 'Cada um cobre um setor: menos faltas e menos desgaste.', def: 1.0, fouls: 0.85, drain: 0.97 },
  individual: { label: 'Individual', desc: 'Marca o rival de perto: mais roubadas e segurança, mas mais faltas, cartões e desgaste.', def: 1.08, fouls: 1.35, drain: 1.07 },
};
const TRANS_OF = {
  controlada: { label: 'Controlada', desc: 'Mantém a posse depois de recuperar a bola.', counter: 0.8, mid: 1.04 },
  rapida: { label: 'Rápida', desc: 'Ataque vertical depois de recuperar: mais oportunidades em contra-ataque.', counter: 1.35, mid: 0.97 },
};
const TRANS_DEF = {
  recompor: { label: 'Recompor', desc: 'Volta em bloco ao ataque do rival: seguro contra contra-ataques.', oppCounter: 0.78, recover: 0.95, drain: 0.95, fouls: 0.95 },
  pressionar: { label: 'Pressionar', desc: 'Tenta recuperar a bola na hora: rouba mais, mas cansa e comete mais faltas.', oppCounter: 1.12, recover: 1.12, drain: 1.08, fouls: 1.12 },
};
const PLAN_KEYS = ['principal', 'defensivo', 'ofensivo'];
const PLAN_LABEL = { principal: 'Principal', defensivo: 'Defensivo', ofensivo: 'Ofensivo' };
const PLAN_DEFS = {
  principal: { style: 'posse', press: 'media', tempo: 'normal', ment: 'eq', build: 'misto', width: 'normal', line: 'media', mark: 'zona', tOf: 'controlada', tDef: 'recompor' },
  defensivo: { style: 'contra', press: 'baixa', tempo: 'lento', ment: 'def', build: 'misto', width: 'estreita', line: 'baixa', mark: 'zona', tOf: 'rapida', tDef: 'recompor' },
  ofensivo: { style: 'direto', press: 'alta', tempo: 'rapido', ment: 'of', build: 'misto', width: 'larga', line: 'alta', mark: 'individual', tOf: 'rapida', tDef: 'pressionar' },
};
const ROLE_OPTS = {
  GOL: [{ k: 'goleiro', label: 'Goleiro', desc: 'Comanda a área e a defesa.', m: { def: 1.01 } }, { k: 'linha', label: 'Goleiro-linha', desc: 'Arrisca passes: ajuda a posse, mas erra mais.', m: { mid: 1.03, def: 0.975 } }],
  ZAG: [{ k: 'zagueiro', label: 'Zagueiro', desc: 'Foco em marcar.', m: { def: 1.025, mid: 0.985 } }, { k: 'construtor', label: 'Zagueiro construtor', desc: 'Sai jogando: mais posse, menos combate.', m: { def: 0.98, mid: 1.03 } }, { k: 'libero', label: 'Líbero', desc: 'Cobre atrás: seguro contra contra-ataques.', m: { def: 1.02, oppCounter: 0.9 } }],
  LAT: [{ k: 'defensivo', label: 'Lateral defensivo', desc: 'Segura a posição e fecha o lado.', m: { def: 1.045, atk: 0.9, wing: 0.8, drain: 0.97 } }, { k: 'equilibrado', label: 'Lateral equilibrado', desc: 'Apoia e defende.', m: { atk: 1.0, def: 1.0 } }, { k: 'alas', label: 'Lateral ala', desc: 'Sobe o tempo todo: mais cruzamentos e mais cansaço.', m: { atk: 1.055, wing: 1.22, def: 0.94, drain: 1.12 } }],
  MEI: [{ k: 'volante', label: 'Volante', desc: 'Protege a defesa.', m: { def: 1.05, atk: 0.92, drain: 0.97 } }, { k: 'meia', label: 'Meia', desc: 'Liga a defesa ao ataque.', m: { atk: 1.0, def: 1.0 } }, { k: 'atacante', label: 'Meia-atacante', desc: 'Chega à área: mais criação, menos marcação.', m: { atk: 1.06, def: 0.93, drain: 1.06 } }],
  ATA: [{ k: 'centroavante', label: 'Centroavante', desc: 'Referência na área e finalizador.', m: { atk: 1.03, wing: 0.85, def: 0.98 } }, { k: 'ponta', label: 'Ponta', desc: 'Ataca pelos lados e cruza.', m: { atk: 1.0, wing: 1.25, cross: 1.15, drain: 1.08 } }, { k: 'segundo', label: 'Segundo atacante', desc: 'Móvel, aparece entre linhas.', m: { atk: 1.02, mid: 1.03, def: 0.95 } }],
};
const TRAINING = {
  ataque: { label: 'Ataque', desc: 'Finalização e passe.', gain: { fin: 0.30, pas: 0.18 }, cond: -6 },
  defesa: { label: 'Defesa', desc: 'Marcação e força.', gain: { def: 0.32, fis: 0.14 }, cond: -6 },
  posse: { label: 'Posse de bola', desc: 'Passe e controle.', gain: { pas: 0.34, vel: 0.08 }, cond: -5 },
  finalizacao: { label: 'Finalização', desc: 'Chute e frieza na frente do gol.', gain: { fin: 0.38 }, cond: -5 },
  fisico: { label: 'Físico', desc: 'Velocidade e força.', gain: { vel: 0.22, fis: 0.32 }, cond: -10 },
  recuperacao: { label: 'Recuperação', desc: 'Descanso ativo: devolve condição e ajuda a curar lesões.', gain: {}, cond: 0, heal: true },
  entrosamento: { label: 'Entrosamento', desc: 'Trabalho de conjunto: sobe o ajuste do plano de jogo.', gain: { pas: 0.08 }, cond: -5, fit: 6 },
  tatico: { label: 'Preparação tática', desc: 'Treino de jogadas: sobe o ajuste do plano de jogo.', gain: {}, cond: -4, fit: 8 },
  bolaParada: { label: 'Bola parada', desc: 'Faltas e escanteios: melhora a execução ofensiva e defensiva em lances parados.', gain: { fin: 0.12, def: 0.10, pas: 0.06 }, cond: -4, fit: 4 },
  goleiros: { label: 'Treino de goleiros', desc: 'Reflexo, saída de gol e reposição: evolução focada nos goleiros.', gain: { ref: 0.20, mao: 0.15, posg: 0.15, fis: 0.05 }, cond: -5, pos: ['GOL'] },
  jovens: { label: 'Promoção de base', desc: 'Desenvolvimento de jovens: acelera a evolução de atletas com menos de 23 anos.', gain: { pas: 0.10, fin: 0.10, def: 0.10, vel: 0.10, fis: 0.10 }, cond: -5, ageMax: 23 },
  resistencia: { label: 'Resistência e carga', desc: 'Trabalho de carga: melhora a condição física e reduz o desgaste no jogo.', gain: { fis: 0.18, vel: 0.10 }, cond: -8, rest: 6 },
};
const TRAIN_KEYS = ['ataque', 'defesa', 'posse', 'finalizacao', 'fisico', 'recuperacao', 'entrosamento', 'tatico', 'bolaParada', 'goleiros', 'jovens', 'resistencia'];
const INTENSITY = {
  leve: { label: 'Leve', gain: 0.55, risk: 0.006, rest: 12, desc: 'Poupa o elenco; evolução mais lenta.' },
  media: { label: 'Moderada', gain: 1.0, risk: 0.02, rest: 0, desc: 'Equilíbrio entre evolução e desgaste.' },
  pesada: { label: 'Pesada', gain: 1.5, risk: 0.055, rest: -10, desc: 'Mais evolução, mais desgaste e risco de lesão.' },
};
const INTENSITY_KEYS = ['leve', 'media', 'pesada'];
const PERIODS = {
  pretemporada: { label: 'Pré-temporada', desc: 'Carga alta e base física: mais evolução, mais desgaste.', gain: 1.25, cond: -4, risk: 1.15 },
  manutencao: { label: 'Manutenção', desc: 'Equilíbrio: evolução estável e baixo risco de lesão.', gain: 1.0, cond: 0, risk: 0.85 },
  pico: { label: 'Pico de forma', desc: 'Afinamento: menos carga, mais frescor para as partidas.', gain: 0.75, cond: 8, risk: 0.7 },
  recuperacao: { label: 'Recuperação', desc: 'Descanso ativo: prioriza a condição e a cura de lesões.', gain: 0.5, cond: 12, risk: 0.5 },
};
const PERIOD_KEYS = ['pretemporada', 'manutencao', 'pico', 'recuperacao'];
const STAFF_ROLES = {
  assistant: { label: 'Auxiliar técnico', icon: '🎓', desc: 'Acelera a evolução dos atletas e o entrosamento no treino.' },
  fitness: { label: 'Preparador físico', icon: '🏃', desc: 'Melhora a recuperação de condição física e reduz o desgaste.' },
  medical: { label: 'Equipe médica', icon: '🩺', desc: 'Recupera lesões mais rápido e reduz o risco de novas lesões.' },
  scout: { label: 'Observador', icon: 'eye', desc: 'Relatórios do adversário mais completos e precisos.' },
  goalieCoach: { label: 'Treinador de goleiros', icon: '🧤', desc: 'Acelera a evolução de goleiros e melhora a defesa em bolas aéreas.' },
  analyst: { label: 'Analista de desempenho', icon: 'chart', desc: 'Gera relatórios pós-jogo e melhora a leitura tática do elenco.' },
  physio: { label: 'Fisioterapeuta chefe', icon: '🩹', desc: 'Acelera a recuperação de lesões e reduz o risco em treinos pesados.' },
};
const STAFF_KEYS = ['assistant', 'fitness', 'medical', 'scout', 'goalieCoach', 'analyst', 'physio'];
function staffWageOf(q) { return Math.round((7000 + q * 230) / 100) * 100; }
function staffSignCost(q) { return staffWageOf(q) * 4; }
const FAC = {
  stadium: { label: 'Estádio', icon: 'stadium', desc: 'Mais lugares e bilheteria maior.', cost: [0, 4000000, 7000000, 11000000, 16000000, 0] },
  training: { label: 'Centro de treinamento', icon: '🏋️', desc: 'Acelera a evolução nos treinos.', cost: [0, 3000000, 6000000, 10000000, 15000000, 0] },
  medical: { label: 'Departamento médico', icon: 'cross', desc: 'Acelera a recuperação de lesões e reduz o risco.', cost: [0, 2500000, 5000000, 9000000, 14000000, 0] },
  youth: { label: 'Categorias de base', icon: 'seed', desc: 'Traz jovens mais promissores e acelera a evolução na base.', cost: [0, 2500000, 5500000, 9000000, 13000000, 0] },
  analysis: { label: 'Centro de análise', icon: 'chart', desc: 'Melhora a leitura tática e a preparação de partidas.', cost: [0, 2000000, 4500000, 8000000, 12000000, 0] },
  goleiros: { label: 'Centro de goleiros', icon: '🧤', desc: 'Acelera a evolução de goleiros e reduz erros em bolas aéreas.', cost: [0, 2200000, 4800000, 8500000, 13000000, 0] },
};
const FAC_KEYS = ['stadium', 'training', 'medical', 'youth', 'analysis', 'goleiros'];
const COLORS = [
  { id: 'azul', c1: '#3fa9ff', c2: '#0a4d9a' }, { id: 'vermelho', c1: '#ff5a5a', c2: '#8a1414' },
  { id: 'verde', c1: '#46d17a', c2: '#0e6b34' }, { id: 'amarelo', c1: '#ffc94d', c2: '#8a5a00' },
  { id: 'roxo', c1: '#b07cff', c2: '#4a1e9a' }, { id: 'rosa', c1: '#ff7fb0', c2: '#8a1e52' },
];
const DIFFS = {
  facil: { label: 'Fácil', strength: 84, cash: 120000000, desc: 'Time forte e orçamento cheio.' },
  normal: { label: 'Normal', strength: 79, cash: 75000000, desc: 'Desafio equilibrado.' },
  dificil: { label: 'Difícil', strength: 73, cash: 45000000, desc: 'Time modesto e orçamento curto.' },
};
const DIFF_KEYS = ['facil', 'normal', 'dificil'];
// Orcamento dos clubes (regra do Nelson): minimo R$ 30 mi, maximo R$ 120 mi,
// distribuido pela forca/tamanho do clube em degraus de R$ 5 mi (30, 35, 40... 120).
function clubBudget(strength, name) {
  const t = clamp(((strength == null ? 75 : strength) - 62) / 30, 0, 1);
  const jitter = name ? ((hashStr(name + '|budget') % 5) - 2) : 0;
  const raw = 30 + 90 * Math.pow(t, 1.15) + jitter;
  return clamp(Math.round(raw / 5) * 5, 30, 120) * 1000000;
}
const CLUB_BUDGET_BONUS = { 'Flamengo': 6, 'Palmeiras': 5, 'Corinthians': 4, 'São Paulo': 3, 'Atlético-MG': 3, 'Grêmio': 2, 'Internacional': 2, 'Botafogo': 3, 'Fluminense': 2, 'Santos': 2, 'Cruzeiro': 2, 'Vasco': 1, 'Bahia': 1, 'Real Madrid': 9, 'Barcelona': 8, 'Atlético Madrid': 4, 'Manchester City': 4, 'Liverpool': 5, 'Arsenal': 5, 'Chelsea': 4, 'Manchester United': 4, 'Tottenham Hotspur': 3, 'Newcastle United': 3, 'Paris Saint-Germain': 7, 'Bayern Munich': 7, 'Borussia Dortmund': 4, 'Inter': 5, 'Milan': 4, 'Juventus': 4, 'Napoli': 3, 'Benfica': 4, 'FC Porto': 3, 'Sporting CP': 3, 'Ajax': 3, 'PSV Eindhoven': 3, 'Boca Juniors': 4, 'River Plate': 4, 'Al Hilal': 5, 'Al Nassr': 5, 'Celtic FC': 3, 'Rangers FC': 2 };
function clubBudgetFor(name, strength, leagueId) {
  const st = ((name && leagueId) ? worldClubStrength(name, leagueId) : strength) + (CLUB_BUDGET_BONUS[name] || 0);
  return clubBudget(st, name);
}
const OPP_CLUBS = [
  { id: 'aguia', name: 'Águia Real', abbr: 'AGU', c1: '#ffc94d', c2: '#a86a00', strength: 72 },
  { id: 'leoes', name: 'Leões do Norte', abbr: 'LEO', c1: '#ff7b6b', c2: '#7a1f17', strength: 75 },
  { id: 'tubaroes', name: 'Tubarões FC', abbr: 'TUB', c1: '#ff9f45', c2: '#7a3d00', strength: 78 },
  { id: 'coruja', name: 'Coruja Atlética', abbr: 'COR', c1: '#b58cff', c2: '#3f1f8a', strength: 81 },
  { id: 'furacao', name: 'Furacão Sul', abbr: 'FUR', c1: '#4fe0b0', c2: '#06604a', strength: 84 },
  { id: 'cacador', name: 'Caçador EC', abbr: 'CAC', c1: '#9fe04f', c2: '#2f6006', strength: 86 },
  { id: 'portovelho', name: 'Porto Velho', abbr: 'POR', c1: '#ff5a7a', c2: '#7a1130', strength: 88 },
];
const OBJECTIVES = {
  champ: { text: 'Ser campeão', need: 1 },
  top4: { text: 'Terminar entre os 4 primeiros', need: 4 },
  top6: { text: 'Terminar entre os 6 primeiros', need: 6 },
};
const DAILY_TIPS = [
  'Mantenha a moral alta conversando com jogadores insatisfeitos.',
  'Treine intensidade moderada para evitar lesões.',
  'Renove contratos com 1 ano de antecedência para evitar perda de valor.',
  'Use substituições a partir dos 60 minutos para manter a condição.',
  'Jogadores jovens com alto potencial valorizam mais rápido.',
  'Ajuste a postura tática conforme o placar.',
  'Salve sua carreira regularmente para não perder progresso.',
  'Aproveite a janela de transferências para reforçar o elenco.',
];
const CUP_PHASES = ['Quartas de final', 'Semifinal', 'Final'];
const CUP_SHORT = ['Quartas', 'Semi', 'Final'];
const CUP_PRIZE = 6000000;
const CUP_PHASE_PRIZE = [1200000, 2200000];
const INJ_TYPES = ['Lesão muscular', 'Torção no tornozelo', 'Estiramento na coxa', 'Dores no joelho'];
const INJ_INFO = {
  'Lesão muscular': { procs: ['Fisioterapia diária', 'Alongamento e mobilidade', 'Retorno gradual ao gramado'] },
  'Torção no tornozelo': { procs: ['Gelo e imobilização', 'Fisioterapia com carga progressiva', 'Treino de equilíbrio'] },
  'Estiramento na coxa': { procs: ['Repouso ativo', 'Fisioterapia e massagem', 'Fortalecimento leve'] },
  'Dores no joelho': { procs: ['Avaliação médica', 'Fortalecimento da musculatura', 'Controle de carga no treino'] },
};
const LEAGUE_ROUNDS = 14;
const FIRST = ['Léo', 'Rafa', 'Caio', 'Dudu', 'Tico', 'Nando', 'Vini', 'Juba', 'Zé', 'Igor', 'Beto', 'Kauã', 'Murilo', 'Davi', 'Tato', 'Ruan', 'Fábio', 'Nino', 'Cadu', 'Yuri', 'Breno', 'Gael', 'Iago', 'Luan', 'Sérgio', 'Hugo', 'Pablo', 'Renan', 'Alan', 'Elias'];
const LAST = ['Silva', 'Souza', 'Costa', 'Rocha', 'Lima', 'Moraes', 'Pinto', 'Ramos', 'Teixeira', 'Vieira', 'Batista', 'Farias', 'Guedes', 'Nunes', 'Melo', 'Freitas', 'Lopes', 'Campos', 'Pires', 'Mendes', 'Cardoso', 'Tavares', 'Bastos', 'Aragão'];
const SQUAD_TEMPLATE = ['GOL', 'GOL', 'ZAG', 'ZAG', 'ZAG', 'ZAG', 'LAT', 'LAT', 'LAT', 'LAT', 'MEI', 'MEI', 'MEI', 'MEI', 'ATA', 'ATA', 'ATA', 'ATA'];
const MARKET_POS = ['GOL', 'GOL', 'ZAG', 'ZAG', 'ZAG', 'LAT', 'LAT', 'MEI', 'MEI', 'MEI', 'ATA', 'ATA', 'ATA', 'ATA', 'ATA', 'MEI'];
const OVR_W = {
  GOL: { vel: 0, fin: 0, pas: 0, def: 0, fis: 0 },
  ZAG: { vel: .15, fin: .05, pas: .15, def: .45, fis: .2 },
  LAT: { vel: .2, fin: .1, pas: .25, def: .3, fis: .15 },
  MEI: { vel: .15, fin: .2, pas: .35, def: .15, fis: .15 },
  ATA: { vel: .25, fin: .4, pas: .15, def: .05, fis: .15 },
};
const ATTR_OFF = {
  GOL: { vel: -12, fin: -45, pas: -8, def: 9, fis: 2 },
  ZAG: { vel: -4, fin: -18, pas: -4, def: 9, fis: 6 },
  LAT: { vel: 5, fin: -8, pas: 2, def: 3, fis: 0 },
  MEI: { vel: -2, fin: -2, pas: 8, def: -4, fis: -2 },
  ATA: { vel: 5, fin: 10, pas: -4, def: -20, fis: 1 },
};
const ATTR_LABEL = { vel: 'Velocidade', fin: 'Finalização', pas: 'Passe', def: 'Marcação', fis: 'Força', ref: 'Reflexos', mao: 'Mãos', posg: 'Posicionamento' };
const ATTRS_OUT = ['vel', 'fin', 'pas', 'def', 'fis'];
const ATTRS_GK = ['ref', 'mao', 'posg', 'pas', 'fis'];
const attrsFor = (p) => (p.pos === 'GOL' ? ATTRS_GK : ATTRS_OUT);
const NEAR_POS = { ZAG: ['LAT'], LAT: ['ZAG', 'MEI'], MEI: ['LAT', 'ATA'], ATA: ['MEI'] };
const POS_ORDER = { GOL: 0, ZAG: 1, LAT: 2, MEI: 3, ATA: 4 };
const MISS_USER = ['chuta de fora da área e a bola passa perto!', 'cabeceia firme e a bola vai na trave!', 'fica cara a cara com o goleiro, mas ele salva!', 'cruza na área e a zaga afasta o perigo.', 'bate colocado e a bola passa raspando!', 'arrisca de longe e manda por cima!'];
const MISS_OPP = ['chuta de longe e a bola passa por cima.', 'cabeceia pra fora!', 'recebe na área, mas a nossa zaga corta!', 'bate forte e a bola sai pela linha de fundo.', 'tenta o chute cruzado e manda pra fora!'];

// ===== Estado =====
const SAVE_PREFIX = 'stritfc27_v4_slot';
const THEME_KEY = 'stritfc27_theme';
function readTheme() { try { return localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark'; } catch (e) { return 'dark'; } }
function writeTheme(t) { try { localStorage.setItem(THEME_KEY, t === 'light' ? 'light' : 'dark'); } catch (e) {} }
function applyTheme(t) {
  const light = t === 'light';
  if (document.body) document.body.classList.toggle('light-theme', light);
  writeTheme(light ? 'light' : 'dark');
  syncThemeBtn(light);
  if (light) scheduleLightFix(); else clearLightFix();
}
// O botão de tema mostra o modo atual e o próximo passo.
function syncThemeBtn(light) {
  const el = document.getElementById('tb-theme');
  if (!el) return;
  el.textContent = light ? '☀️' : '🌙';
  const label = light ? 'Modo claro ligado. Mudar para modo escuro' : 'Modo escuro ligado. Mudar para modo claro';
  el.setAttribute('aria-label', label);
  el.title = label;
}
const LEGACY_V3_KEY = 'stritfc27_career_v3';
let S = null;   // carreira
let M = null;   // partida ao vivo
const ui = {
  screen: 'landing', sameScreen: false,
  landingForm: false, slot: 1,
  nc: { name: 'STRITFC27', coach: 'Professor', age: 38, color: 'azul', diff: 'normal', step: 'country', country: null, leagueId: null, teamName: null, online: false, onlineMode: 'create', roomCode: '', roomName: '' },
  selSlot: null,
  squadFilter: 'TODOS', squadSort: 'pos', squadQ: '',
  marketTab: 'buy', marketPos: 'TODOS', marketSort: 'ovr', marketAge: 'todas', marketCountry: 'todos', marketQ: '', marketShow: 30, soundOn: true,
  clubView: null,
  leagueRound: null, arrival: null,
  compare: null, comparePid: null,
  nego: null, renew: null, raisePid: null,
  staffRole: 'assistant',
  ledgerAll: false,
  calOpen: {},
  navGroup: null,
};

// ===== Toast e modal =====
let toastTimer = null;
function toast(msg) {
  const t = $('#toast');
  if (!t) return;
  t.textContent = msg;
  t.hidden = false;
  try {
    const s = String(msg || '');
    if (/recus|insuficiente|fechada|não está|não pode|cheio|curto|desistiu|apenas|não foi|indispon|faltam/i.test(s)) sfx.play('error');
    else if (/vendido|contrata|chega|salv|assinad|venceu|reforço|emprest|cheg|volta/i.test(s)) sfx.play('notify');
  } catch (e) {}
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 2600);
  scheduleLightFix();
}

// ===== Contraste do modo claro =====
// Muitas cores claras estão fixas no CSS/inline. No tema claro elas somem no fundo branco.
// Quando o body tem .light-theme, escurecemos qualquer texto claro sobre fundo claro.
const LIGHT_MIN_LUM = 0.55;
let lightFixRaf = 0;
function rgbOf(css) {
  const m = String(css || '').match(/rgba?\(([^)]+)\)/);
  if (!m) return null;
  const p = m[1].split(',').map((v) => parseFloat(v));
  if (p.length < 3 || p.some((v) => isNaN(v))) return null;
  return { r: p[0], g: p[1], b: p[2], a: p.length > 3 && !isNaN(p[3]) ? p[3] : 1 };
}
function lumOf(c) { return (0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b) / 255; }
function darkenColor(c) {
  const r = c.r / 255, g = c.g / 255, b = c.b / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0, s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }
  if (s < 0.14) return '#1a2332';
  const L = Math.min(l, 0.34) * 100;
  const S = Math.min(s, 0.85) * 100;
  return `hsl(${Math.round(h * 360)}, ${Math.round(S)}%, ${Math.round(L)}%)`;
}
function fixLightText(root) {
  if (!root || root.nodeType !== 1) return;
  const bgMemo = new Map();
  const colMemo = new Map();
  const pageBg = { r: 240, g: 244, b: 248 };
  const bgOf = (el) => {
    if (!el || el.nodeType !== 1) return pageBg;
    if (bgMemo.has(el)) return bgMemo.get(el);
    const par = bgOf(el.parentElement);
    const st = getComputedStyle(el);
    const c = rgbOf(st.backgroundColor);
    let out = par;
    if (c && c.a > 0) out = { r: c.r * c.a + par.r * (1 - c.a), g: c.g * c.a + par.g * (1 - c.a), b: c.b * c.a + par.b * (1 - c.a) };
    // Gradientes (badges, escudos, botões) têm backgroundColor transparente: usamos a média das cores do gradiente.
    const bi = st.backgroundImage || '';
    if (bi.indexOf('gradient') >= 0) {
      const cols = (bi.match(/rgba?\\([^)]+\\)/g) || []).map(rgbOf).filter(Boolean);
      if (cols.length) {
        const avg = { r: 0, g: 0, b: 0 };
        cols.forEach((x) => { avg.r += x.r; avg.g += x.g; avg.b += x.b; });
        avg.r /= cols.length; avg.g /= cols.length; avg.b /= cols.length;
        out = avg;
      }
    }
    bgMemo.set(el, out);
    return out;
  };
  const els = [root].concat(Array.prototype.slice.call(root.querySelectorAll('*')));
  for (let i = 0; i < els.length; i++) {
    const el = els[i];
    const tag = el.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'BR' || tag === 'IMG' || tag === 'SVG') continue;
    const field = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
    if (!field) {
      let hasText = false;
      for (let n = el.firstChild; n; n = n.nextSibling) {
        if (n.nodeType === 3 && n.nodeValue && n.nodeValue.trim()) { hasText = true; break; }
      }
      if (!hasText) continue;
    }
    const st = getComputedStyle(el);
    if (st.display === 'none' || st.visibility === 'hidden') continue;
    const col = rgbOf(st.color);
    if (!col || col.a < 0.05) continue;
    const lum = lumOf(col);
    const bg = bgOf(el);
    if (lum <= LIGHT_MIN_LUM || lumOf(bg) < 0.5) {
      if (el.hasAttribute('data-ltxt')) { el.style.removeProperty('color'); el.removeAttribute('data-ltxt'); }
      continue;
    }
    const key = `${col.r},${col.g},${col.b}`;
    let out = colMemo.get(key);
    if (!out) { out = darkenColor(col); colMemo.set(key, out); }
    el.style.setProperty('color', out, 'important');
    el.setAttribute('data-ltxt', '1');
  }
}
function scheduleLightFix() {
  if (!document.body || !document.body.classList.contains('light-theme')) return;
  cancelAnimationFrame(lightFixRaf);
  lightFixRaf = requestAnimationFrame(() => {
    ['#landing', '.topbar', '#drawer', '#nav-dropdown', '#view', '#modal-card', '#toast'].forEach((sel) => {
      const el = document.querySelector(sel);
      if (!el || el.hidden) return;
      try { fixLightText(el); } catch (e) {}
    });
  });
}
function clearLightFix() {
  const els = document.querySelectorAll('[data-ltxt]');
  for (let i = 0; i < els.length; i++) { els[i].style.removeProperty('color'); els[i].removeAttribute('data-ltxt'); }
}
// ===== Sons do jogo (WebAudio, sem arquivos) =====
const sfx = (() => {
  let ctx = null, enabled = true;
  try { enabled = localStorage.getItem('stritfc27_sound') !== 'off'; } catch (e) {}
  function ac() {
    if (!enabled) return null;
    try {
      if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); }
      if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
      return ctx;
    } catch (e) { return null; }
  }
  function tone(freq, dur, type, gain, slideTo, delay) {
    const c = ac(); if (!c) return;
    try {
      const t0 = c.currentTime + (delay || 0);
      const o = c.createOscillator(), g = c.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, t0);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain || 0.08), t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(c.destination); o.start(t0); o.stop(t0 + dur + 0.04);
    } catch (e) {}
  }
  function noise(dur, gain, freq, delay) {
    const c = ac(); if (!c) return;
    try {
      const t0 = c.currentTime + (delay || 0);
      const n = Math.max(1, Math.floor(c.sampleRate * dur));
      const buf = c.createBuffer(1, n, c.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.4);
      const s = c.createBufferSource(); s.buffer = buf;
      const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq || 700; f.Q.value = 0.7;
      const g = c.createGain(); g.gain.value = gain || 0.1;
      s.connect(f); f.connect(g); g.connect(c.destination); s.start(t0);
    } catch (e) {}
  }
  function play(kind) {
    if (!enabled) return;
    switch (kind) {
      case 'click': tone(620, .045, 'triangle', .03); break;
      case 'whistle': tone(2100, .16, 'square', .05, 1900); tone(2100, .16, 'square', .05, 1900, .22); break;
      case 'fulltime': tone(2050, .18, 'square', .055, 1880); tone(2050, .18, 'square', .055, 1880, .24); tone(2000, .5, 'square', .06, 1700, .5); break;
      case 'goal': noise(.9, .16, 700); [523, 659, 784, 1047].forEach((f, i) => tone(f, .22, 'triangle', .1, null, i * .11)); break;
      case 'goalOpp': noise(.6, .09, 500); tone(330, .3, 'sawtooth', .05, 220, .05); break;
      case 'card': tone(180, .2, 'square', .06, 140); break;
      case 'win': [523, 659, 784, 1047].forEach((f, i) => tone(f, .28, 'triangle', .09, null, i * .12)); break;
      case 'lose': [392, 330, 262].forEach((f, i) => tone(f, .3, 'sine', .07, null, i * .16)); break;
      case 'draw': tone(440, .2, 'sine', .06); tone(440, .2, 'sine', .06, null, .22); break;
      case 'deal': [784, 988, 1319].forEach((f, i) => tone(f, .18, 'triangle', .08, null, i * .08)); break;
      case 'money': tone(1047, .12, 'sine', .07); tone(1319, .2, 'sine', .07, null, .1); break;
      case 'injury': tone(440, .25, 'sawtooth', .07, 220); tone(220, .35, 'sine', .06, 150, .18); break;
      case 'error': tone(200, .18, 'square', .06, 150); break;
      case 'notify': tone(880, .07, 'sine', .045); tone(1175, .1, 'sine', .045, null, .08); break;
      case 'crowd': noise(.8, .12, 420); noise(.6, .08, 900, .1); break;
      case 'build': [180, 150, 200, 160].forEach((f, i) => tone(f, .07, 'square', .05, f * .8, i * .16)); break;
      case 'trophy': [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .32, 'triangle', .09, null, i * .13)); noise(1.1, .1, 700, .1); break;
      default: break;
    }
  }
  function toggle() {
    enabled = !enabled;
    try { localStorage.setItem('stritfc27_sound', enabled ? 'on' : 'off'); } catch (e) {}
    if (enabled) play('notify');
    return enabled;
  }
  return { play, toggle, get enabled() { return enabled; } };
})();

function openModal(html, cls) { const mc = $('#modal-card'); mc.className = 'modal-card' + (cls ? ' ' + cls : ''); mc.innerHTML = html; mc.scrollTop = 0; $('#modal').hidden = false; scheduleLightFix(); }
function closeModal() { $('#modal').hidden = true; }
function confirmModal(title, desc, okLabel, action, id, danger, extra) {
  openModal(`<h3>${esc(title)}</h3><div class="m-desc">${desc}</div><div class="m-actions">${extra || ''}<button class="btn ghost small" data-action="close-modal">Cancelar</button><button class="btn ${danger ? 'danger' : 'primary'} small" data-action="${action}" data-id="${esc(id || '')}">${okLabel}</button></div>`);
}
// ===== Jogadores =====
function emptyStats() { return { apps: 0, mins: 0, goals: 0, assists: 0, yc: 0, rc: 0, ratingSum: 0, ratingN: 0 }; }
function overallOf(p) {
  if (p.pos === 'GOL') return clamp(Math.round((p.ref || 50) * .34 + (p.mao || 50) * .24 + (p.posg || 50) * .24 + p.pas * .10 + p.fis * .08), 30, 99);
  const w = OVR_W[p.pos];
  return clamp(Math.round(p.vel * w.vel + p.fin * w.fin + p.pas * w.pas + p.def * w.def + p.fis * w.fis), 30, 99);
}
function valueOf(p) {
  if (p.legend && p.legendValue) return p.legendValue;
  let v = Math.pow(Math.max(0, p.ovr - 40), 2.15) * 2600;
  if (p.age <= 22) v *= 1.18; else if (p.age >= 31) v *= Math.max(0.35, 1 - (p.age - 30) * 0.12);
  if (p.age <= 23 && p.pot > p.ovr) v *= 1 + (p.pot - p.ovr) * 0.012;
  if (p.contract != null) v *= p.contract <= 1 ? 0.82 : p.contract >= 4 ? 1.08 : 1;
  return Math.round(v / 10000) * 10000;
}
function wageOf(p) { return Math.round(p.ovr * p.ovr * 12 / 100) * 100; }
function wageDemand(p, mode) {
  const ask = (p.legend ? (p.wage || wageOf(p)) : wageOf(p)) * (1 + 0.05 + (p.ovr >= 78 ? 0.12 : 0) + (p.age <= 23 && p.pot > p.ovr + 6 ? 0.08 : 0) + (mode === 'renew' && (p.contract || 0) <= 1 ? 0.08 : 0)) * (0.95 + Math.random() * 0.15);
  return Math.round(ask / 100) * 100;
}
function refreshPlayer(p) { p.ovr = overallOf(p); p.value = valueOf(p); p.wage = p.wage || wageOf(p); }
function makePlayer(pos, base, spread, opts) {
  opts = opts || {};
  const off = ATTR_OFF[pos];
  const sp = spread == null ? 5 : spread;
  const b = base + randi(-sp, sp + 2) - 2;
  const age = opts.age != null ? opts.age : randi(18, 35);
  const used = window.__namesUsed && window.__namesUsed;
  let name = opts.name || (pick(FIRST) + ' ' + pick(LAST));
  if (used && !opts.name) { let n = 0; while (used.has(name) && n++ < 20) name = pick(FIRST) + ' ' + pick(LAST); }
  const p = {
    id: uid('p'), name, pos, age,
    foot: Math.random() < 0.72 ? 'D' : 'E',
    vel: clamp(b + off.vel + randi(-4, 4), 25, 99),
    fin: clamp(b + off.fin + randi(-5, 5), 15, 99),
    pas: clamp(b + off.pas + randi(-4, 4), 20, 99),
    def: clamp(b + off.def + randi(-5, 5), 15, 99),
    fis: clamp(b + off.fis + randi(-4, 4), 25, 99),
    ref: pos === 'GOL' ? clamp(b + 4 + randi(-4, 4), 25, 99) : clamp(Math.round(b * 0.35) + randi(-6, 6), 8, 55),
    mao: pos === 'GOL' ? clamp(b + 1 + randi(-5, 5), 25, 99) : clamp(Math.round(b * 0.35) + randi(-6, 6), 8, 55),
    posg: pos === 'GOL' ? clamp(b + 2 + randi(-4, 4), 25, 99) : clamp(Math.round(b * 0.45) + randi(-6, 6), 8, 60),
    cond: randi(88, 100), morale: randi(68, 90),
    inj: 0, injType: null, injCause: null, injProc: null, injAt: null, injRound: null, injTotal: 0, dmState: null, susp: 0,
    form: 55, pot: 70, contract: randi(1, 4), pos2: null,
    st: emptyStats(), tot: emptyStats(),
  };
  p.ovr = overallOf(p);
  if (opts.pot != null) p.pot = opts.pot; else {
    const room = age <= 20 ? randi(6, 20) : age <= 23 ? randi(3, 13) : age <= 26 ? randi(0, 8) : age <= 29 ? randi(0, 4) : 0;
    p.pot = clamp(p.ovr + room, p.ovr, 96);
  }
  if (opts.pos2) p.pos2 = opts.pos2;
  else if (p.pos !== 'GOL' && Math.random() < 0.38) p.pos2 = pick(NEAR_POS[p.pos] || []);
  p.value = valueOf(p); p.wage = wageOf(p);
  return p;
}
function normalizePlayer(p) {
  if (!p) return p;
  if (p.ref == null) { p.ref = p.pos === 'GOL' ? clamp(p.ovr + 2, 25, 99) : clamp(Math.round((p.ovr || 60) * 0.35) + randi(-6, 6), 8, 55); }
  if (p.mao == null) { p.mao = p.pos === 'GOL' ? clamp(p.ovr - 2, 25, 99) : clamp(Math.round((p.ovr || 60) * 0.35) + randi(-6, 6), 8, 55); }
  if (p.posg == null) { p.posg = p.pos === 'GOL' ? clamp(p.ovr, 25, 99) : clamp(Math.round((p.ovr || 60) * 0.45) + randi(-6, 6), 8, 60); }
  if (!p.foot) p.foot = Math.random() < 0.72 ? 'D' : 'E';
  if (p.pot == null) { const room = p.age <= 20 ? randi(6, 20) : p.age <= 23 ? randi(3, 13) : p.age <= 26 ? randi(0, 8) : p.age <= 29 ? randi(0, 4) : 0; p.pot = clamp(p.ovr + room, p.ovr, 96); }
  if (p.contract == null && !p.freeAgent) p.contract = randi(1, 4);
  if (p.form == null) p.form = 55;
  if (p.arrivalPending === undefined) p.arrivalPending = false;
  if (p.integration === undefined) p.integration = null;
  if (p.integrationMode === undefined) p.integrationMode = null;
  if (p.pos2 === undefined) p.pos2 = p.pos !== 'GOL' && Math.random() < 0.38 ? pick(NEAR_POS[p.pos] || []) : null;
  if (!p.st) p.st = emptyStats();
  if (!p.tot) p.tot = emptyStats();
  if (p.inj == null) p.inj = 0;
  if (p.susp == null) p.susp = 0;
  if (p.injType === undefined) p.injType = null;
  if (p.dmState === undefined) p.dmState = null;
  if (p.trait === undefined) p.trait = deriveTrait(p);
  p.ovr = overallOf(p);
  return p;
}
function genSquad(base) {
  const used = new Set();
  const arr = SQUAD_TEMPLATE.map((pos, i) => {
    for (let k = 0; k < 30; k++) { const p = makePlayer(pos, base + (i < 11 ? 1 : -2), 5); if (!used.has(p.name)) { used.add(p.name); return p; } }
    const p = makePlayer(pos, base + (i < 11 ? 1 : -2), 5); used.add(p.name); return p;
  });
  arr.forEach((p) => { p.contract = randi(2, 5); });
  return arr;
}
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
const CLUB_PALETTES = [
  { c1: '#1f4e79', c2: '#4a90d9' }, { c1: '#7a1f17', c2: '#ff7b6b' }, { c1: '#06604a', c2: '#4fe0b0' },
  { c1: '#7a3d00', c2: '#ff9f45' }, { c1: '#3f1f8a', c2: '#b58cff' }, { c1: '#2f6006', c2: '#9fe04f' },
  { c1: '#7a1130', c2: '#ff5a7a' }, { c1: '#a86a00', c2: '#ffc94d' }, { c1: '#1a1a2e', c2: '#4a4a8a' },
  { c1: '#0d3b66', c2: '#3a86ff' },
];
function clubColors(name) { const h = hashStr(name || 'club'); return CLUB_PALETTES[h % CLUB_PALETTES.length]; }
function crestIndex(name) { const m = (typeof window !== 'undefined' && window.SFC_CREST_MAP) ? window.SFC_CREST_MAP : (typeof SFC_CREST_MAP !== 'undefined' ? SFC_CREST_MAP : null); if (!m || name == null) return undefined; return Object.prototype.hasOwnProperty.call(m, name) ? m[name] : undefined; }
function extraCrestIndex(name) { const m = (typeof window !== 'undefined' && window.SFC_EXTRA_CREST_MAP) ? window.SFC_EXTRA_CREST_MAP : (typeof SFC_EXTRA_CREST_MAP !== 'undefined' ? SFC_EXTRA_CREST_MAP : null); if (!m || name == null) return undefined; return Object.prototype.hasOwnProperty.call(m, name) ? m[name] : undefined; }
function crestStyle(name, c1, c2) { if (name === 'Vasco') return `background-color:transparent;background-image:url(&quot;data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMAAAADACAYAAABS3GwHAAAACXBIWXMAAA7DAAAOwwHHb6hkAAAgAElEQVR4nO2dB5QUVdbHr6gECSI5CCISFDELRgyYEBPoGjAtCAZUxJxZEyjmiBgwSxZQEXPeNbumz1VREQZFQVAUQcn3O7+qejOv31T1dPd0dw1Y/3PuyvZUd1fXu/e9m69IggQJEhQIjUWkvYh0CIh/dxaRXUWkh4gcLiKHisg+ItJFRDZ3rt9MROrF/SMSJLBRU0Q2EpHtRWQnEekjIpeLyCUico+IPB/QSyIyXUR+suhHEVkgIn+JiFq0UkT+EJF5wTVcOzf492fWZ04TkVuD77o0EJ6dAqFCUGrE/XASrD2oJiKNRGS7gNGGiMidIvKeiHwuIn8GjKsxE/fwm4h8LCJvicgNInKhiOwXCEb9uB9kgjUDtURkSxHpKyK3iciLIvKViCypAkyeKy0Ukf8Tkakicq2IHCUim4jIenE/7ATxA3VhWxE5XkRGiMg7AcNkzWjrr7++NmzYUDfddFPddtttde+999bevXvrCSecoAMHDtQLL7xQr7nmGr3tttv0vvvu04cfflgff/xxHTt2rI4ZM0Yfe+wxffDBB/Xuu+/WG2+8Uf/1r3/p4MGDdcCAAXr00UfrgQceqDvvvLNuscUW2qJFC61du7ZWq1YtV6FAzXpFRK4PbJAOwWmX4G8A9OS9ROSaQJXJeHevVauWtm3bVnfffXePKS+55BKPYadMmaL/+c9/dPr06Tpv3jxdsmSJLl++XPOJVatW6V9//aW//fablpSU6Mcff6wvvviiJzjDhw/X0047TXv06KFbb721NmrUKJdTgtNuUGCI14p7kRLkFxithwX6O+rA8oqYom7dut5ODqMPHTpUx48fr//973917ty5+ueff+aVufOF1atX68KFC/Wbb77Rl156SUeMGKGDBg3SvfbaSzfeeONMhWFxsDFcJyK7x71wCXLH+iKydWC4fljRwjdt2lS7deumZ599trerfv75595umwnTFRvZfufKlSu9U+Pll1/2Tot//OMf2qFDB11vvfUqEgY2ipeDk2GTuBc0QXaoHuxkoYtbvXp13XLLLfXUU0/1dHDUl3yrLQaoL8uWLdM//vhDf/31V/3555/1p59+0jlz5uj333+vP/zwg/dvTpcFCxZ4gscps2LFioLcD0BVe/PNN73Tbb/99stEbbon7gVNkD2GuDr8Lrvs4hmYb7zxRtodnl22op0Wxl60aJHHxKhHzzzzjD700EN6880366WXXqonn3yyHnnkkZ5uvueee2qXLl10q6220o4dO3q2ROvWrbVVq1YetWnTRtu1a+cZudttt53uuuuuuu++++phhx2mxx9/vGcQDxs2zFNrJkyY4N3/119/7QnM0qVL095nJr/lyy+/9O79mGOO0ebNm7vMv0pEese9mAmyx1YissgsZK9evTx1IFvAPDDae++959kC1113needwTODndCsWTPPC1RM9+Y666zj2Snt27fXPfbYQ4866ijP03Tvvfd6+v+3337rnTq5AKPe+T5iHnXjXswE2QM74A2zkOi9v/zySznmdoGq8tFHH3luyvPOO8/bwXFv1qxZs6hMniutu+66nkuWE+ef//yndyKh/6NqhQm3+2/ctc5n3hD3QibIHYPsxZw6dWo5Bli8eLF++umnev/99+tJJ53kuRLr1asXOyPnkzB48QRxal1xxRWeC/XHH38sdyKiTu222272e5eJyC5xL2KC3NFRRH4xC4qa4GLIkCG64YYbxs6kxaZtttlGZ86cmbL7f/HFF+6z+G/gRk6whgJv0JtmQdndXKMRFSFuZoyDOnXq5J1+NjCEnetGxr2ACSqP28yCNmjQwAsU2fj3v/9ddCO2KhDqnotTTjnFve6kuBcvQeXRz15UvBz2sY9PPotIad4JvfyOO+7QOnXqFPV7b7311pTnQKoF+UbWNX8GqREJ1nBsYy88Xg574fHn77PPPrEJgGFEYgPF+k48RS+88ELKc/juu+/cGMB3QTp4gjUc9YMcIG9hCSy56N+/f1GZvkaNGl5AjIxOAly4XnG1Fuv7N9poIy/dw8brr7/uCYZ13dgkS3TtwUSzsBzzriF81VVXFZzpiEQT3b3pppv0k08+0dGjR3sCwIlUbAEg6kw6hA3cwM5118S9aAnyh+vNwm622Wae3m/jgQceKOhuj8H57rvvpgSeiN7ydyLLxRYAUkLc3Cfcwc51R8a9aAnyh9PNwpL49dVXX6UsPnk8pBfkm9HI6yFvxwURacPwcQgAOUYZeIAOinvREuQPp5mFJROU3djGW2+9VZBUB4pmwoD6YTxPcQgANo8LhMK6hkKhneNetAT5w4FBVqO3wKQC2CD3pxDpD+TfR4G8/LgEgLoHG6hmFM5Y18wUkeZxL1qC/GFHuxXJk08+mcIA//d//+clkOWLwcixnzx5ckqklRx/EtLwvmAEE3UlAHf11VcXXQAuvvjilN9P5uhOO+1kX4MLtFnci5Ygf+hqC8CkSZNSGIAcmBxqacsRTPzII4+kGJgknd1yyy3as2dPrwaAk4agV5MmTTwBuPbaa4suAJdddlnK7ycIRvZocgKsvUg5Adidbfzvf/+r9AlAF4jZs2eXU3XY+T/44AOvloCdd5NNNkl53w033OAV0hdTACjYsYFb2DkBEgFYy7C7XQz/3HPPpTAAKkn9+vVzZijqBgxgZmwKaovJPj388MO9emPSrCnDdE8a0pOpTitmJNi+Xw2i4dyjdQ0qUJO4Fy1B/lCaD0RuPF4fG1R7bbDBBlkzEpFTgmjgtdde03PPPddTJejbk+lnkH7M7ot3qlgCQBsVFwcffLB9zS9Bk7AEawnSxgGef/75nOIARHbJ5SHNuqIuC0R9sQHoK0StMLsw+j/p2KhBJMRhK3AiEDjr3r17OXUpX3TEEUeUE4CQOECPuBctQf4w3CxsWBoAXdlyYaR0ahMCRZH7iSeeqHfeeafXPAsvUEVF7AZUa9EtAuFEWMgdypcAUHTvRoJD0kGOiXvREuQPU83CsrO6pYBXXnll3pirc+fOesEFF+grr7yi8+fPz4jZMwFCSyc6BLiy94jBjXfKBu1hnOuSWuC1BK3tskj0dBfHHXdcpRiKk4AsU1Iqfv/997wxfRg4Ffr161ep+yU/CcPfBnXRdJqwrnsraZO4diClIAZ3pA3clHhosmUiDGB2Unb7zz77rKBMHwZ8+bkKwPnnn1+uxSNBu+23396+7q9gBkKCNRzjzKJS8EGbQBs0ms3FA4T3hu5qNorRKtH+jr59+2Z93whsFEiRcK6/MO7FS1A50NNyvlnQY489thwj3XXXXTnvpAcccIDXHa7YsMs5swmg2f7/sJ5AFMU43qyPRKRO3IuYIHfcZTPAtGnTUhac/zr+77zuqMVASCOrrJjfBh4q3LTOe8+MexET5AYaOi01C8nCkvNig8S0yvYEoryQPp1x4cMPP6ww8IbObwt9GMzrDO9w3v9tkhi35oFBGO+aRcQn/9RTT5VjgJAqqJyIyS+ZIJ2NgMuUJrt0ryOhbuTIkd40mYkTJ3qR6ijvEh2naftYGea3gXHsdIeAHox7QRNkDjqZjbcXkEEXLhPgB89XpBU3arYg/+fVV1/1WpQfcsghnn+fuuGwzydNgk5uBKvcIB4Bra5du0Yyv0EmzG+uocFuSGR7SNwLm6Bi1A66GZQuHEaiaQFoI5+F8LRViernbzMeATg8R3hbCJjl0pCL6DInhQG5/I770vtck6OUDex7JXPV+W6mUV4Q9wIniAYDpp+0Fw33JruZC3KByMfPlwDQ/z9dO3JqgCm8R1AIQuXyHfwW7rlx48ZeNZnxPtG6PSxN4pxzzvGi0WSn5gLspYMOOijsXm4PBoAniADRw54i0q5I39c42JnmuWoDLc7dnY1/k7ufL+aHDj300FAVA8bHPmDXzvSzYPIdd9zRU6tI0cAeoL05kdoZM2Z4AzlmzZrleWz4TgSPE4Ein+uvv9573+abb176eZw0uHozGflkPyMN0i+cNGlDzAw4tkiR4vWCaZ77FeG78oJagf8Yhnw26C/zDxHZIo9Dm/FNdxORq0XkS3eBKG4ZN25c6KKSvZlP5je7rQ30cnZ8GtBW9F6yU8kqvfzyyz0DmHFNlR3Eh+CRnn366aeX1joznYZUjbBnUpEQpHEVM1r2vGAg9/p5WtuGIrKDiJwgIrcEzY3/CPK51gjUCPJI3IdFPs4nIvKwiAwLsg0PDYpVWgSutjBqEkx7OVhE+ovIHSLyftS0RyamUJASBgphssnVz5RsYaMNSkWtFlu2bKl9+vTxXI5uanZlEMbQtDxEnzdd3xgRlW3EGoFEQNN0zvg9mD3MdMk+QSr1ZiLSNGJNeb2ViOwjIocEw8lJvpsQdPFbHPIdE+Nm7EwRJQBRRM7JbBGZJSIlIUR53q8VfQ4VVeTTm0J0d5FxJYbMv6o0keOPno1OftFFF0UyCR4edlKK4d10jGLg/fff91Qr7oXhgJmOi7KfIwZ8hF3g0moRmZtmTXn9+8CwzvRZr7UCkDNRZEKXM9QasiSjFo4W6IUqLsGNSUCN+wj7O+5NdmACVnGMVbWBaoTLVZyeRdncF9dykpL9yny0YqzzGi0AO+ywg9cHEyagMwK6KA8ul0ZUqC+0NiQHBzcfjF2RlwNDOJ8tT2zC+0Jbk7COEgTfSL12/fZxCYH5XgJqeK24RxMczPYzDFCvONGYRUYXPDxUbErZPEOeE9F41pXKOlK9Mdo5TdcKAUAftkHkkimG77zzjj7xxBNekQcdkvnBZ555pjdelCmM1K3CQHhCeCB4OfB2uIUc6uT2GLDbYZxmuyDZEB6bqFpeFhbhqEowz4fnz7AQvEUmwlxZweRzMOBxvVJhh0eKTY81pdySdWVNWRPsENRVPFw0KaMvEye4XS1HBHytEIC99967YEOow8BDfPTRRzPywBSayBMyRm7c6o8LMxrqnnvu8f5/Vbs/Tu61RgDCoqS5PPB072HHh/Ej/NaVIlyJLVq08FSdiqhp06YptcJuD56qAk5inAJ0pCjmBuUiak3XegHIB4iCUjROaoEd/Mk3EciicAbVgczPKGL+GB4eWiOa91JtFkfNQCYYNGiQ5x6lMVhc+FsKALoiXhH0PtoCpksj4L1cQwSUDmsYbuTA01oED4sz1aRglKk+T+dpu8KMpDI6QlRFYINxjyZiHidcHlirBYAdm/6YtAhHV6dNBxPZ6aJG5uYxxxzj5bvgNyewRUc1gkdO0XZRCaMRwdU0uxa+dX6H+14MvqoIjE+MdXoRaUx2ALyBUUx/VhtrtQAMHjw4NkauDEX1+zeMgw0S9j4CT1URP//8s+eCNJ3iiiUA9oBCPH5shqiXNtZqAcAVFjcz50IUnmA8hi0mun9UsI3gU1XEwoULPaMdP36xYAsZLlIJ3MluynoiAFWQUBfsxrp2/IF2g1HvY/hEpqkHxQROBFQ7fPTFgP28MMDN88EblQjAGkJhhSYE8tK9h8hrVRQAvFYY6e7AjELAVnts5k8EIA2xOBSzky6Mfz+MMJIpCSxWXorbWJaFqsgTRQJZVQTFQtwf0fhCwjA/m8BZZ51V7vkkApBG5aDAAzcowRpcZUR6+a9NZICigzPr1i0PzDeR9GZC9rhkM0mvLpaKkSkMQ9K0l/sLq5rL93eF7fyJAGRI5IxkCoShkCoWLll+z5QpUzJ2y954440pzFBVwKxifgNdqwsBW+c3Bm8iADkIgN3RjZ2EyColfngxaCcC4Z2xh9IxkT3X+tt01KZNG88dmmlBO8l4VGflwjiFBAYw3hfWh2eab4R5exIBCJCtAFDDa4DvmnRoosCk0OJ6pCiFghh2Z2wG3HoMnMgkIQ4GJXeHnRB1piIiLwjmR7jC/s7n2O1NSKPIph7XBSre3LlzvUARk21QV/BEvfDCC146OK+TB+UKTUVCZLItSYorFLiHTGI+iQBUQLbhSTo0SWdEj5mwcvvtt3vMTvot7f9IkSDBC4HIRD9HAPgMsjbp8lwR0VYcokg97O9ffvml19TKfL47jysdMBLxzGBbkHpB2SS/EyEnsxShw+A2RCo2r7dv396LmvMeKt9sBjTkMiaGOTUZfJ8W4NThVMk04JkIQJYCQGYmRTbpHj4nBTsmaQicGOn09XwHqqhdkKCVCYKSDqhx5NDT7px4QWXHtfKdPC/ypgxc5qZmGgeDrVrmA7bOH9JpOhEAg0wFgN2ZMDk5QgZGAJjCmM3CsGsztZHIZ9j35NMTwonC5w4cODD07/TcoRMzzwE1rRAJfTw3TiL7GRgwtgkBoE4438hU7UkEoIKHgvpCuR1JcaQXGyAArVq18o77t99+25v5Cz377LPe/6d3TjqdmyMfxnSN2FzaG0YBBkBIyWC1wf+nTxCu1GJlsZqT0ggATE98xTTXopKLU8gmbArczmHqUzrkwvyJAIQQRikMrYGrzi6rxCCk3SH6sNu/Ep0Yzwa1ugceeKBXLE/GowuMSNdDRD2ruwi56MXo8WSzmhRjdntSpOnRQ9pBMZjeJuqhqd3VoL0JQUVeJ3BIDQWOBJd43WSIVgT7GeWa5JgIgEUw9dixY0uvRZ9l0QyMAKR7oHQ3xiiEqRGmww47zNOzNRgqwSKHvW/UqFHlFpiidnOiZCIQXGuEF+anwzM2CEXjzBDGSxUV1S4E0Qrl6aef9u4HrxEOAl7nv9wTgUOXUAlx97qJf+mYPxudPxGANALgDnFGAMJOgHQP1DAgzG5C7xiH+OND5uGWkm1rGFDpxeKiGmQC26fO78bfjqrhRq+LRQgh/4VZOQGgqGtRe7hn47fHTqmI+bM1eBMBSCMAqC92XjiuSY5qO5emIgGgF6bNrNTkmr/xvnTtWCi6cfsLAXp/4l6tapHcQsFUil133XXe/083VCMfUfdEAALCO2GALm2aONk7MwLA8Rz2fpjbTleuaHiESxz95vSwYfz6poNC3pClkVkssPGgiqI6RoGTrrI7fyIADtEr0wB91XhK3DhAWItDdn630RPpENkuBqnNLvCpcy8YlCZwlA/A/Kvo8DzjG/1jzKO6eOqTuuTZqbpk2tMV07P+fxeNflSXfvaJ5lOMUJuIYHNiRnnU8sX8iQAExI5DY1kDIrvmb7YAoMMSaEJYiAVQhsjwO9dgg2mJkma7GGHBIfR4oq2SxrefCzw3I7bCvJ90/gWD9bu66+nMxnV0VssGOqvFRtHUciOd2ayezqgtOq/vsbp85oy8CgDATYrQh/U1yifzJwIQEC5MOzBjTyhxc/ArAh0nDMNmS3hN3GF6HPd4cvg7EeV8tBEx7GQz1sIRt+vMJnV1VqvGWtK2uZa0beZQcy3ZtJmWtGmq3zWspQuGXJxijOZTnaJQXSyHguZR508EIOQhstvYWZOmc1k2AsBOzclRmXQC3ssAChf48c01UcXxmWL1ypW6KhACj2mDkwAsvOV6j7lh9tmbtShHJZu10O82qqnzzzsrRYhKBSH4/JzvzSnwHzFiROnrtKrMN/MnAmARPnMDTgMTrHJVICK/RIlpikWxjAGMW9mWiBjS9C11GcIWyMo2u1qxYL4uGj/aZ1ZNNYb537l9++jMBrV09mYtywnAzCZ1dE6PvXSl9bvVOlEWTZqgy76bkfO9mftgKo1Y/ZAKxfyJAFhE1NdeCNITJJjyaIARbOfzENQh/cGAbEzSoyuzIGFdk+0FwV6hV36uWPXnn/rDHl3194f8wNtqyx4Ay77+Sks6ttZZrRqm7v5tmnj2wZ//fq30ffZ/l7z4vH6/Q2dd/v3snO/NADUSrxg2Dw2KC8X8iQBYRNSWXvsG5M6woxMLIJlNg+xJ1w26//77p/S3JKIb9vmMGs2kiovTxQWnjX0Nqdi5YvXyZTpnr108fX/xU5P81yxGBr8MuUi/a1CzTADatdSZjTbQef2OS7nevOevt/+tJR021tlbttUVP88L+dbsgPGLE6EYzcgSAbDI3u01aOVN2J6FoLSQ9GKKYdz32WkMRDVNzov9kHnvBRdcUOGChA2+tlUyiYgaZ4rVy5bpjz320pn1a+is1o30tztv8dQgG3998pHO2rS5lmzSRGd7xm9zndm0ni5+zp/zZV+9aNxjWtKhlc5sUFN/6LqVrpg3N+d7M4AhCzFR528nALQEyTYZjgIXG/iiiehyQkQllHEq2LMDqAUg4xPfPfqrycsn07Giwnl6j7qg8sru+kz1Wa6VXp4AHLCXlrSo7wnAzIa1dO7RvfSvt95MYeyfDuuhs5rU9QQA9+cPu2yrKy3bY+knH+vPp/TV75rW1ZKWDbSkVSP9oUt+BIA64cqqkpURAFzca4UAoKO7jU/Jy0/3QNhpmbLoAl1/+PDhXv9NIrwwJPq4GVJBNqINujGgPv3hGIx4m9LVC1Oc4oIFsluvYIfkGhQrFYDmG/q6fdvmnnozq3VjnXvckbpo7GO6/LtvdcEl5+vMhhv46k/jOp5xvLxkli5+arLOO6WvlrTf2BMeXKNcU9KqYd4EgM2kUGOlXKJHrJs6jhq6VggAue/uGKMhQ4ZU+FAwwLjOLnS3QcUX/nhqAJgcQ/ou77M9OOT1cGLYCXb8Ha+Sm0ptE9NqXPBZNkNQ92t/VzZwBcDo+J6R27i2x+yzt2qn32/fyfP5l3gGcFOdvXUHnb1NR+9UQGBKWjf2PEUlxkjOowDAkDBmMQSAiDMpLjbuvfde97on4mbsTFFuRpgZw2OAAZnpwyF9+Mknn6xwiAPBKlQbBM6+lt43xBjwZ/fv3z+ldXkUhfn56Tzh5hWF5Q1lglABsL096PytGmnJJo1TX9+kiff67KgYQR4FANuLdPJiCAD1B6imNlCD1+QT4F1z4+ToEKCyYUoGsyGYm9weCs+jfPCcBOj9tkGMMNA9Lpvvwu3nglQLN8ZA1mQuqEgASoXAZnT+bSjqPXkUAAqJbJunkLTtttuWO+lRdZ3rhsTN2JmimohMMTdO8Ql5+Tai3JRRxClywgkneFFavEEIA7kqdBrDOEZnp/sCOj9/50hFRTLAZx81zC6MTCMrGxi8CLN9nV24kw3SCcCsjX2jeGbj2lqyadMy9aatLxSe+oPev3HDggoAqqXd3qWQROcL11FiUjEsOjRuxs4Gl5gbpzbWTS2YMGFCVg/IBMgQJIQnk4ZX559/fsp3EtDJ9PvQP10gAHh+CiIA6P8bN/TcmCWd23uenT/GPa4/DzrFixV4EeCm9fSnY3rrH0+M1/mDT9fvd9zSEwS8Q7w/XwJgIsFTp071CueLIQA4NVyEeArXKAG4yNw4jaTculyaOmVTFH7SSSeVvheVJpN0B04CVCIDvBqZpkkgoDYzaAFVIHZ2GHl2p7a68MZrdcWsMnfgvJNO8LxAJYEAzOnRvdRNunLeXP3t3hH6fZfOOnOjmn6SXB4FAJupGMwP0f/IBbUhznWHxc3U2eBSc+MwOrn9NvCeZHq8stu7LUsqcqMaopLMZmJ8+QzqTvcevEOmftgGKpWdYerOCsiKyQIBmNnUV2fmHnuELvsqdUQQ7k48QcboxQuEm/SvD95LuW7Fj3N0/hkn+27UZhtmHQiLyiIt5hQftwwWUNPtXNcrbqbOBufaN2+Ksg3coFIU4QqlPhUfPGoU3Q34L2kRFJhn8nBp/U3naN6Lq42BdVSaRQ3Q5uSw0zEMcIPagaHKukHn7LeHzqgluuDS83V14LWy2ZDd3TsZ7FSIBjX1lyHhvfwX3nGTfrdRDf1+u80rFICXXnrZs3PGjx8fOrcAjxpdNYolAK7XjbgR3j/rmt9EZOu4mTobdBeRleYHMDncBrp8JkEWmBSDFn80QSgihvyX18IaXIURxi92CO+DMMppmxglANwXLk8XYYEwCuZzAQLw/U7b6M9nWTuftROv/O03/b5bF53lGMlectyWm3kFMPb7DFChSjq01hU//Zj6fVaL8iFXDNV11/dPXzaRMPcyp11U54xCEF5BG6ibjsNhlog0iZups8GOIrLC/ABTXG2AhOPZKdYDzoaiuiVzatkVZmG+60yxcsECXfCvi3XVH4tSmNiw8q/XD/P1esflWRKcAvMHnZKaPBdkkq5etVp/uXKILvumvGDOnDlLux/QWxvXFj27p/8bdujSNVQAOCWz8ZpVllxbilOe5mfWNd+LSLO4mTob7CAiS80PIBfHRTGP2EyIHjniGNw2KLG0O0rguci1AmvVX3/qygjmX/LS8zqLIFjrxuG+/k2bep6hRY8+VPo+U1QDVi5ZoisXL065t+dfeFFbtO6o27US/fBW0bMPMjvvHaG/IZc4Ta6EzeW2XyHWw/RK67pPRKRe3EydDRqJyJfmB7gZnoCobNxMb4hYwl133eX9OywGAF588cUUt2A2XZ9duJVcpSnN77/jGb6zmtfXkvYtffdmCCEgs9o01SXPPJ0iBC4zc5JddTVR9xradw/RWfeJ9tndv//h199Qeg8uyHQt1rMnVcXYXHYxjuMlfDpuhs4WG4jIh+YHZBjoiIUodVSr5BEXbRhjjBkzJuV9+ZquzresWvqX/jH6EZ3ZspHOqCk6q1FtndVwg0ia2ai2fldnHf2ufg397Y6bddWiReXuF7fvoYcf7d3rbf1Fv71XtNvm/r1fM7Ss84VdUwxmz56dsX2VD8Keo/ueDRoeONc9GTdDZwvSIV4zP4Bena5hmW00uBBEcMx4QbBJ6KjsZiUa2LkpHM95KYwPdv+lX/5PF5xzps4/a6AuuOhcXXDhORXSLxedq/PPOUPnn3GK/vXu2ymf+8qrr2nLNp20QQ3Rt4eJfnCT6CYN/XsPS/NQSwBCmK+g5OZuafjUzWvjZuhccI/5ARiPpr2GAb79YnVIDiN2fMP8GF10o6Y/f5Rej8pjL5rbOSJXeL2BKjlC1X7/DTferNWq19U9O4r+8KDoUxeL1qnh3/fll19e4Wf16tWrqOtAI2EXIe0rB8fNzLngRvMD0JjxV6MAAB6qSURBVJ3dOVlEh3Pp25Mv5rdVMlPuOHTo0EjGoEuaeT+BuKoAW1SJUxxx1LHe/Q3qIbriCdGb+pb9ZjvFO0rI0cWLUQJpk5t6zr3RDt+6ZrWIHBU3M+eCE+wf6rYVxIWYTdvCfBFqj+vmNLUEJICFgexT6okliGynaxobB15/4w1t22ErrY5tMlh0+WTRAfuU/eZzzynvhQtDphH2fJLdCUSdJmQBLV/TgmAGhwTS6/0Qdxp5iKQXnAi5u0YfoGyTwI9bOWZApwnjlqNxFq1ZqgZW622336FSrbZuUl/0w1tEf3tctMc2qadd6dVp3LaUQNIcuJjrwWby6quvptwH8RbKWK3rfhCRjeNm5lzQMghgeD/EbnlicMYZZxSV+Y3ObzMC+j/+fbIPo2AmKkpE79B8INuYAqdYv5N8V/LhO4r+OU70f3eKdm5V9pvRpc1pl67DM6D/T7F3/7CyUtzNjm34bNyMnCtqishH5oeQw++WRoZU/RSM+V03rFl40jS4hikuUTCdJLBZpk+fnhPDZgOYlio63IOkYKCbM9iOzhRMgSRQNG3asyqyvp6wm+iyyaKjzxGtuX7ZbyagZ35zRffKJkC6SLEFgOCje+qGZKE+EDcjVwaPh0m7WRA8QVE5Ofki29UZxgg9e/b02q7YSWH2dTAiFUt8FsG7fAJVCtWDbFlaEeKi7Nu3r9fSBbds+/YdvPwjUsprbVBb1yOHp1pNT+WR9TBW19FRA0VXjhe9pLfo/tuIrreO6EEHH1rhd2czyLpQFBYgpcjJue68uJm4MrjG/BA7zdg8fOpOC9l7BuZ3d377++kygfvTNcQ0YPxHHnlEd9ttN++zqCWmW5rLPNmAJDO8YZx8/fr18z4bvTtdgb5NMHfrBqLdtxTtua3oOiJ65wBRnSyqT4rOvlu0bnXRjptv6WVYputeZ34DHbmLVfnlkvG62c+TJmfWNatE5PC4mbgyOMr+wQyts7F06VJvnlchHm6Uzm+D4nySruyJMgTsYFCS3ezPY/p8tiCrEYanYS/+dXoXZcrsUO0aort0FD2zh+jDZ4p+MFz0l/tEV08S/fRW0Wp4UQaK6iRRfUL02ctS3099NLaXyVp1HQAIeaZp5YUgmh3YQOVzkuAWi8j2cTNxZdBFRP40Pygs0Yw63nw/2FNPPbVC448ibNywMKdhVjrCmbaLGMbG9Ynuj3ciE3CqMJoUdYnPzzarskEd0YO3F71jgOinN4oueTzY4Sf7TK4TRPVp0beG+SfA+HOC1yeLXn98+GeS/h02E7iQDW8rojB7iixUZ3ztdBHZMG4mrgzI4Z5pflDXrl29Xd8GBSv5fLB4PtLt/HbIHyOMeAT/Nr5nFoZqKBgefVzSpA/YTH///fd7hfq5GJPV1hHdtYMfuPryVlEdL6pTAqafVMb8y8aI/jxKtOQB0ZGn+QLw/GWiOtGno3YTrbFe+HcgzHZ3DnKb4ozE4052nSIhvYCmxs3A+cALpbtbgwalUm9AVVUmRe6ZEDt/Jp4P0hjQv+k+bQZfYItcddVVpTN1qScmgg3jhLVhQZ+HiVAxcrVjNtxA9MQ9RV8eIrr08YDpDU0UnXef/7fhx4v22VV0u7aiLTbyUxvWXddn9veG+ULy+8OiHZqLDjpQtHfX8O8zhUl4kuKYWWxTmEMBtdW5bljczJsPDDE/CIaaMmVKCoOyK+UjIhzm6nThuj4hyhzp/W+3bkF96t69u7dD0mPUfp1oMTEDEvxyvVfUnDN7in5yc7B7G6afIPrtHaIjTxE9dEfRxvXK3oOLs3Nr0YN3ED1lf//E2LCW6Ne3+Qbwf4eL1lpf9MUrRN8dJrp+tfLfSwYu5aG5Ts/JJ7mdNyiSMg6HgFataYXwUdjXrg4L67tJq8LKPEx2fpNRmInPm92PNFwYP6z8ER1erC7RtEShWSsNttKpDY3r+kbreiHMB9WpKTqwh+jnt1nqzRTRPx4RnXie6KFdRNdb17+2Xi3RA7YTHX6c6AtXiH4/QnTFY4EN8Lzoxb1Em9QVnXevbxPcc7Jo/Q1Ef77PV5f27pz63bibBwwY4CX8xc38nPiuTYKh7uSGzRORTeNm3nxgkyCc7f0wVA7XG5HLNEeb+Svy9hhg6BJ9xvhzm3WZ91I4z6mACxU1hw5lpn4ZoalTp3bK97Mzb9NGtOd2ojNGin5xq2jdmuXvs21T0XeGB4w/0Wf+hQ+L3jVAtEOL4LOqix6xsx/UmjPSOh0wcseJ6mhRfcx/vVcX0fYtRJc85l9zwh6itaqLvn+tLyAPDEz9fk7ffKmalSU6c7jtMs1sYoveEJF142befIAf8Yr5YQzDNjn3hulQM7JxDxrKJNRvMzj6vfHlu38z70c3ZUQo0V90exiH9iq47Dgttgtaq3dqJXpRL9F3rxf9/FbRAd19Rl38qGinjcvf65VHieozASNPFB09uIzxEaBb+onOGGEZvWNF9fGA6YP3eK9P8VWeru1F99rSv37RI6JbBikQu20hunyC6Nx7RVtuFD+zhxExEBchjbBujZtx84mb7R9n7AADjEy361omzF+Rzh+2w0f9f7VUHyOoREg//vjjlGu67tpdD9hK9NfRZe7J30eJ7thW9OPrRfU50RuOS73XhnVEv7ndF4BZI3xVBx9/r66i0y4V/WtM8Flmlx9fpiKtHCM6e6Tou0NFxw4WvaWv6EWHi9ZGndpPVKeJ/vsq3zg+eV//+/h+ToEjIozhuMmeB62WU8K57ti4mTafSAmIsbu6yCYeYDN/vnJyyAVCRcBnzoAM4w1y0fvovtq9Y7BTPx6oJE+IHrmzaM8dRJdN9HXyK48uu9+bT/AZcspFolu1Fj2mm+gH1wWqDTSmjOlXjvOFhbTmMw4Q3XEz31sU9hxu7yeqL4heeaRop5Z+Qty+nf3rv7xTdM8t4md2l+gH5RZHUV3nFMHTB6hz3EybT7QSkbnmByLtZmiGYeCQiSBFY352eSK1ZHq69akurhx6g25cT/SXByw1ZaLoO8NEq68rum0b0fMO9dUT7he35LInfL3+n3uJvnZVIDwTgx0/YPqPbvTdnbttXmZEr7OOaPtmokfu4jP5uLNE37hO9LYB/t+fvURUnxLdpb3oeYf4wvDmFX5cYZtNRDeoET/DuxQ2MitkGMbrQTLlWoXSjtHk35h+oXZejpMHXo4y9fNnA7xH5KTbkybT4cWXX9Ua1dfV/1zpM/Hqx3zi309f7Lsq11/X18nvPdV/feZdok9eLLp8jMX8k0Rn3i06YoBot05lv7FlA9Hj9xR95AzRz24W/fPR4JSYErz3OdE7+/vG9+wRvndo3Wqih3URXTHBvwaDOG5GjyJiLS7o/O1ct8a0Qs8Gg+wfSRsSdfJTaFmYjvkz9fZkg2w/6/dFi7TFJlvoxYf4u3epAARCsORR0Vl3iS5+pExNWv6w5dEZK/rGlaJ9u/tuUX5bs/qip+0n+sxlogsftAzhCYF69HhAY/zPOHpX0bZNfMEYdZrouuv4n3NdH1F9RXT0mfEzehiR5mDiKua541hwutBRAbZH3MxaCNAsa4n5ob179y7HfFFpEdgHYd3a4sJpZ56nbRv4Hh/PaH3cYdJxwX8fLWPaPx4THXu26B7Wbt9jW9FHz/LTG0pzfQzDj7U8P8HfVowV/WGUaJumor27+LYGOj9G8TFBvx9iBgduFz+zhxEp3iYVxqw9U3ac674WkQZxM2shQGevT80PpT7ATAY0D8PMprUfCMGbbLw9hYS5z7ffecdrNvXYmQFzPpYqBN6JEDA+vv67Ty1zjWKgDj5I9OMbgh1+kuX9mWClQYzy0xzI98emIP1569aiGzfyP2fkANGSu/2T4Js7RH8aJbpxQ//zq60TP7OHEQ3IXIR0oZ4QN6MWEinuUDOQ2laD7LbYGLyZRniLCU6jfXv00s2biv5pdn2jCgXuUaK7I04W3ayZ/1taNRK97njRWfdYwbAxZbs8pwkpDMNP8Hfwlg1TmadRXdEu7fzYAUlwpENjNFMC6XmQpvnfFzeTRxFZsW6b/LChIyJyRNxMWkjQNHeZ+bFkT7owGYGoPVWR+ctSd99SkZo67Gg/MOWdApNEl48WffgM0c1b+r+RCPAd/UXnPxjs7uPKdnrsheeHiA7uWXY91GxD0YO2E73sCNFJ54v+9ybRBaP87zltf9HWDUXnPeS7SLn+RtysU0X771N4Rs6VyAQ2vZTMM6QdjZNaMnNN6wGaLWqJyAfmBxNscr0vZIuSL+Q+rKoEc0+nDhzsFaV8cK2vjz93qeguHcp2/NtOEl34ULDjjw/UnfGiH1wvevkRou2blzHItpuKXnSY6OvDRL++S/TcQ0R/ftB3c3oCM8EXmFYN/YDXc//y3Z//2Nn3Oh2zm+8NipvRo+iGG24o9xxNO0qL7oubQYuBYfaPpghaHTXIZbSqBnNfv/76i3baekft0ET02L3831O3lujVxziG7STR3x4WHXeOX7drfjsu06uO8iu9VnAyvCQ694Gya567JBCaINj2yhD/9ckXivbdW/TOfr6AdG0XP4OnI5IPTfDL9v6QW+Vce0zczFkM7GYPzyDtOGxKSVVlfgNzf9Onf6UNG/v9dPp0E50zyvLZB77+Ycf6qhDX1NvAV1XI8/eqvaaK6rOiy8aJ3ntaav7O8d0sAZgiOvAA0Rb1RZ+93G90u2Ss6NcjfEGKm8nTEd2mXTBg0LmOFjpN42bOYoDkuJfMD6f0kAINXQOYPgxkmFIjsEWnrXS3jqIz7vZ19S9uET3nkLI0BrxAt/xTdM49ZUwPU8+9X/TBM0V33byMGajTPeCAnp5//4XL/euJD8D8pFNfcJgfZJvzYGofoKpKkydP9p6Vvb4hLdhvjJsxi4lT7B8flhu0JoAaVmqIKZhnCk7zlm21VQM/5YEEuOrr+enNL/7LL2THU0NZ41e3io49R/SUfUXbNU9llo4dOnjuYdIzpFp13bSR6OwH/XoBvD93nSx6+oGir10rukXLwjNvZYmyU3cINrk/zow46sZ3iZspi4k2IvKzeQBRc7mKjWxOIFI57KowEunq1a2Xsvh7bOGrP8P6iJ62r+hhO/q5QvVrhzML6uBMKwmP1ia8TgJdx419g/eao33VqF2z+Jk7E6LWw4XpxWrR2yJSPW6mLDYeth8CReXZMmEhQDE8UWqS89wCfg1Stx944IGUiZGVJU4RJtOYmgXTqYKEQTtLlshx+woYn/qFYg24rohoEMDADRuojCElsGtk+/PKYm8R+at0t9xjj9CBbcUEBfoUw5h7omMc1WO33HKLt5PRtcy0SjFEgMftbkdxD/ktNayZYi6R+EdmJGWXdIfTIDFvn3328aLkMIoGGwL9lJiUWRHDYTvQbaHQ3fYyJbf1OaDZmHPdDBFpGDczxoUXzYNg0czg6UKeAm5aBVFddNLzzz+/lHGc5kyRxKAM0qjdHZfPIbFv6tSpXrSbDEjsHFQadnqMQmpg7XuB4QkMms+gJsEGtcwIIdVpRE+pW2AnJbWc4R3M1cJ2qEyxfj4JAXfHyCLgdOJ2rr05biaME/3sh3HooYcWXAWiDxAqzNlnn63HH3+8l6BlyjHpBod7jmObarCoAR4MkSCHhbaCMGIUE3Tr1s3rdpwOMAWDxM2USkO0K5wwYULoe0ghoG7B9NWB0cwpwiYSR6NblzgtDcyaTps2zT2dSI7cJm4mjBP1ReQz80BQJ9x02XyDz6UmmZbnjAwiGklrcBYHxrKBoYv6Q0Ie/X/obEdEEzsBxs101Cu7Hu8j9E9nZ4h/8xqGb9T7EALuMWpuGcGlIUOGeIEmHAlG2Cjs53chCDxT0g2KqRbZ/Z/sACenl3PtWBFZJ24mjBspLtGwmVHFAupQWBMsF/QSpau0u/C49hillI7Z7FaJmRqrFOeTJIg9grDC3LQ3obDIvZbnx4nCUA8KfVC5UNPCri0UhY2Qokeq0yYS+69r3MxXFYAB9K15MLgT7WZUxQReH0Y5McEybFoMTbxoqmUbyjaNHDnSu+6pp57yDNyorsvt2rXzmlTZheA0q6JlTM0Iw5kdfvfddy/3Oi1GMJK9OITToQ5jGnsBg7xYJwDGulHHDIj021m+AT2Z7P5luNB+OEQJ43KHom7AvOSp0L6DxDzGO9FGMaqDHZ4h2qZg1GKMGtBeESOYLtQYtXfeeae3E9ITB++P3acHe4O8KNQr7BDUI95Hdiy2BtFy5ga43829fvLJJ973IaDjx4/31CJsGOwc7ruYNoHbAVwDu8TJ+qTqq3vcTFeVQAfgz80DYreKGlhdSJjvoiFWRfo9vnvqFSjt5MRikXv06OHdOzWueG3CgBEOY4Z9JioC6oOt8zNEA6ZO593hfbhP8TYRv2CIN6oSAuNEXAtKOBTMyWmeJZtCSDe68XEzXFXEqfZDwoPido4oJjByaZ0YFfBiYAbqBb73MLcp6ge7L5/BKcDOSLfpTAbRYUTiYmV3R10qFgNXhhB8yhvd9WLyjXMtu3+3uJmtKgKP0P/ZD8t0My427AVkN0Z1QYfF5VnMHXVNIrvbc1m6+K9h9tKjcTNaVUYvO1UaPfzHH3+MRQjCgJuUuVZxM1tVI9bJNXwBLlzn2gUi0i5uJqvKwCswzX5oGHNxwj4N0KurSoPZqkK4compuM8KBwDD/Zzrr4mbwdYEbB+0xvMeGgae8awU2xawvw/PStzMVhWJuQzu88J+ChmCjpOjUdzMtabgavvhMabUDLKLwyAOOcoTCty/eLVcAcDFG3J9r7iZak3CRnYPIYgoaBwgDlARI5BLFBZoquwMrqhIcbaD9wpBNLMle9ZlfmISITlUj4lItbiZak3DXiKy1DxE2uqZsZqFPAXsz8505yfzkUgs/npaf+P6I+3XDNjOlWB0BJBZZHwun0mQrCpMeTHNDGwQA8B97VxLrW/zuJlpTcUN9sMk+OQWWMTN/GanJjfIBt6rxo0bV5rRiAbbQBiIQcTJ/GEDLgAR85Drj4+bidZk1AvK5UofKCnTJkBWKJCnkwtjkDlqwAimkLYfWRNDuw3mzJmTUSCtkESDK1OsY4OhJ86MX2hk3Ay0NoCmur/bD3bo0KGlDz4f6pD9GbkyP7T11lunZJNSBFMZZiNBzk7RjjAui0ZEt0nldvHNN9+ERcP/93eu9Mo3TheR1ebhohuTv58PAchV7QkjewwsgFnq1KlT7jr842RNkqVJqgOqXbNmzbxCG/s6yhuZaWb6JrH7xsX87O5kubrPjVwl8pCc638P+j8lyCMetR8yOTrsPPli/nz5+akHsGFGwMK8nAiTJk3Sjz76yEuWoxMGGZzYC/wWgkfPPPOMl8NPtRrCQUo1+UYU44SoGEWjsO4OICKx75y4mWVtRGO7ryiEN8SoHNmeBIUKcsGw9iRKTgRcpK+//npW96dBLg0CQVJdnDlIFOCEPTtKS0Ouf+Tv2OKkWKC79C/2A6dcMYypM2X+yuj8UcTITwNUBFKZ2cErA5oII6jo4cVse8KJxm9wQV2DM9hOg9jNWjncoiqhb5BSW/rgURkyFYJipDdQgGIP4qa4hR2cwBGdInAX9unTx3OdUkOAZ4vuctQCUADz5ptvlka+XVAY06hRo6Iw/6677urVRoQJozPWCPo1SGNJUARcZz98IrFMGs8GhWJ+gl8YuXZlFJmSCEVIclgoYeTj7jzxxBO94nm7fQq6eDEiwZ06ddJvv/223KZBNVtIsAsHxZFxM8XfCRuIyBP2IlBEkmktcaGYH08OvXlQy2ixYmYcALJaM/0MsiuvvPJKr1UKniFqEXCHsvtH1Qznk6g/NmWWNvBGUXQf8p5hcTPE3xHkC31iLwTuRLohuLuWAQxZyMQ2s+ujH5MHhLpjAPNGFcnbRJmlAX1/TL8gqsnonldo5sfGoOlvGELmeWngnUuK22PClsFUwdIF2X777UuLM1whiPBa5IVwWeLSNN+78847p6RHsHuG9MVJIWIG9s6LLVDM+gNO0ZdeeimU+cl1CnnPG0mwK350t3uMStBl2e6taUAeUUVMmCvZrkLagSOI2Ca0XTRAtUn3GdgPDJIzlG5ucr6JDE5T0+vivvvuC/M8kd/fIu7FT+Cjrz18D6IZlNuXXgPfeiGEwHS31qANiHmdbE4DYhadO3f2Xke3J6kNtcgQbkU8PGSXQuz+9t/N9fl2g8L8JrLuguzTkFPo16SpVdUDXSVW2At17LHHpnSWMKcBngxcj/lkIpOqrU7ODu5CoxoB8ph4nV2VIRjvv/9+KWEnMG3GEP/f/juR4ldeecWzdfJ136g9pgWNC2yYkI5yC0WkR9yLnSAc17gLTADKnjJvhIDc9XwWuJsxQOD2229P+ZuZhwzo/88uPnDgwFCmqwgYxrgo83HP5CPRPjEMCEVIoItJLgfFvcgJolHdHbwhwcxhk1Bm2wREOHFZ5oOZCGAZ0KTW/hspG/bsA1IbEAI7WJYpyB/CxVrZ+8Vof/fdd0s/134u3D8nQ8j7Tot7gRNUjBpu4pwRgrBGW5wOEYUcWRGfb4DtQQKb+RtJbLQ3NCAviNcxcuk0QUIZhJuRhDlctYaIDnOC2ONFKysAGOhR7mLsF+yPkPddFvfCJsgcNUXkIXcRiayanvruwhNhNXMCciGKX+jZb4BHxY7Y2rlAnEZ2W3RyhfD3w5hhk2BoomtOsMoKAN0aotzE2DERSXdXxr2gCbIHJ8Hj7mLSeNedA2BAT80QvTdjwldug45yRqjYVU1qgVotA8m3wR5BReI0Cpme7gXAjB1TGQFgA4jKnuW3R7RQHxr3QibIHesFHQlSFpU25Lb+bTMDXpaQRK+MCCbHs2ODKS+mNNIee4RniKirnTNEG0Zesz+T1AfGN1VGBSIqjToVZgcB2rpH1BpcHfcCJqg8Qm0CdHQmrISBbMewVuSZEL1ySkpKUj6PWl7yeXBf4oI1uPvuu0t1cQ2yRiWIEaASYQ/gDiUZzvZe0ZQ30/vhRGN3t2ELADlHEXGFROdfi4AQjHIXmZ0eBgtjDlSFU089NSchQJdnvJKNTz/91CuMMczo7sIYztgCGMacInYinQ1OqEy7TSBE7u8zwCGAKzbkfQQUz4x7wRLkHyRsXW7XFkNEXtOlUqMeZJrGbBPGLN2tbUbff//9PYPWjksY0FMIAaFcMgyff/65nnXWWeXqhqOIeoOoxsKofxS6hLyPWt7ecS9UgsLiZLsDtQRuSjOcWkN2Z7Ij2dVzOQ3wumAHsMOze6PTu9mWCASzANzeQnhrEE7qgzMtiURYmUlg/xb793C6MMgi5L3zReTAuBcnQXHQzy2tlMBVaTxELuOQQ5SrSiTBLC8aycKgdkNZQA0xLlPqFBhwh15OqkYmw7Fd1YsM0ijmpz6ZeoOQ936WdHH4+4EF/8ZlBlyOYb1vDEaPHp01Y7pEdZjdT5++pxJMncnl83C1oh7ZZZQ242NEE3CL8PSQ0twq7sVIEA86isgrLlOYqqyonZSqLxLtKiMERk1BH6+MQJFdyqkRBTxQ9gR6h0YFk3kS/I1RJyxqjO+cNAQTOQ4DA+no3pYL46KuIFTkEOXyfnZz0icYih2262uQ0BYx0nVF4BBIkKAUg4Nsx3Iqkd3nx2U0imyo9822UB2PDz1/wgZuV0RMnqfsMgq4UNNMsylJPD0JorB/mF1AZiRpDWHuSwOm2GTbtpyhe2GtE6OIQBpjWRnobQujLZDYLyHTWQy9KSKd437ICao2WovI5DAGosrMjty6zEc+D3XHUZPkcyVcoOedd16K4eyqOwgFaRURacz0Ubo9SBJMkKBCrB9Mr//dZSYCZzBaVKRWgzwfEuOiZgxnSniF6MVv5xeFdbugWoz8pojP+Tbp2ZMgV+wiIu+GMRaBK9vnHsag2AdXXHGF12cnW8anaMYeQRQGYhZ8fpoM1ieCEy1BgpxBr8sb3egxRPow/nc3+c0FgkCimymIT6fqEIyzK7Widn1SJ0i8i/isH4OIdzKXK0HesLeI/CfKOKUQ3s70DAOBKuoAUFfsoBQ1vkSByfepCJw6ZJamEaSJQb+kBAnyjpqB//zXMOZjoAXZnraXJmwHJy+fNo6XXHKJN/guqhGuDbw7nA5p3K1fB+1hEiQoOLYRkfFRuzDNY0mAsw3lXFq3gy+++EIHDRqUTs9fHAwTbBb3Q0nw9wL69dEi8l6UIJD6TEF7Jju8C4Jv5OtHFKgbmiQiu8f9IBL8vVE3iCLPiGJUhudRdM9YpHQg7YLoMP2KIupzDb2fuDYTVDUwDPp8t1mvTc2bN9f+/ft7Pf/tHKPp06d7yXE77bRTRS7SdwI9v07cPzZBgijQMHaIiEyPYmRqcClKIbpLpmZE9Nbd8U9KIrkJ1iTQNvwsd4ZBFrQqyNXvIyK14v4xCRLkinqBvo5//rcMGH+OiNwrIvsFbV0SJFhrsHXQwPcjJ/Wajsuvich5ItIm7ptMkKDQqBPkGZ0tIgMDwUh2+wQJEhQX/w91IGFsiHGytAAAAABJRU5ErkJggg==&quot;);background-size:contain;background-position:center;background-repeat:no-repeat;color:transparent;font-size:0`; let n = crestIndex(name); let sprite = ''; let extra = false; if (n === undefined) { n = extraCrestIndex(name); if (n !== undefined) { extra = true; } } if (n === undefined) return `background:linear-gradient(135deg,${c1 || '#1f4e79'},${c2 || '#4a90d9'})`; if (extra) { sprite = (typeof window !== 'undefined' && window.SFC_EXTRA_CREST_SPRITE) ? window.SFC_EXTRA_CREST_SPRITE : (typeof SFC_EXTRA_CREST_SPRITE !== 'undefined' ? SFC_EXTRA_CREST_SPRITE : ''); } else { sprite = (typeof window !== 'undefined' && window.SFC_CREST_SPRITE) ? window.SFC_CREST_SPRITE : (typeof SFC_CREST_SPRITE !== 'undefined' ? SFC_CREST_SPRITE : ''); } return `background-color:transparent;background-image:url(&quot;${sprite}&quot;);background-size:2000% 1400%;background-position:${(n % 20) * 100 / 19}% ${Math.floor(n / 20) * 100 / 13}%;background-repeat:no-repeat;color:transparent;font-size:0`; }
function clubStrength(teamObj, base) {
  if (!teamObj || !Array.isArray(teamObj.players) || !teamObj.players.length) return base || 75;
  const ovrs = teamObj.players.map((pl) => {
    // gera ovr aproximado a partir de makePlayer? Usa base heurístico por idade/pos
    const age = (typeof pl.age === 'number') ? pl.age : 25;
    let ovr = 70;
    if (pl.pos === 'G') ovr = 72; else if (pl.pos === 'D') ovr = 73; else if (pl.pos === 'M') ovr = 74; else ovr = 75;
    ovr += Math.max(0, 28 - age) * 0.3;
    return Math.round(clamp(ovr + (hashStr(pl.name) % 9) - 4, 55, 92));
  });
  return Math.round(ovrs.reduce((a, b) => a + b, 0) / ovrs.length);
}
function genSquadFromCatalog(teamObj, base) {
  const arr = [];
  const defs = teamObj.players.filter((p) => p.pos === 'D');
  let dCount = 0;
  for (const pl of teamObj.players) {
    let pos = 'MEI';
    if (pl.pos === 'G') pos = 'GOL';
    else if (pl.pos === 'D') { pos = (dCount++ < Math.ceil(defs.length / 2)) ? 'ZAG' : 'LAT'; }
    else if (pl.pos === 'M') pos = 'MEI';
    else if (pl.pos === 'F') pos = 'ATA';
    const age = (typeof pl.age === 'number' && pl.age > 0) ? pl.age : randi(18, 33);
    const p = makePlayer(pos, base, 3, { name: pl.name, age });
    arr.push(p);
  }
  while (arr.length < 18) { const pos = SQUAD_TEMPLATE[arr.length % SQUAD_TEMPLATE.length]; arr.push(makePlayer(pos, base, 5)); }
  arr.forEach((p) => { p.contract = randi(2, 5); });
  return arr;
}
// ===== Mercado mundial =====
const WORLD_LEAGUE_LEVEL = { 'bra.1': 82, 'bra.2': 75, 'esp.1': 85, 'esp.2': 77, 'eng.1': 86, 'eng.2': 79, 'eng.3': 74, 'eng.4': 69, 'fra.1': 82, 'fra.2': 75, 'ger.1': 84, 'ger.2': 76, 'ksa.1': 78 };
const WORLD_REGION = { 'Brasil': 'SA', 'Argentina': 'SA', 'Chile': 'SA', 'Colômbia': 'SA', 'Uruguai': 'SA', 'Paraguai': 'SA', 'Arábia Saudita': 'ME' };
function worldRegion(country) { return WORLD_REGION[country] || 'EU'; }
function worldLeagueLevel(id) { return WORLD_LEAGUE_LEVEL[id] || 75; }
function worldClubStrength(name, leagueId) { return clamp(worldLeagueLevel(leagueId) + (hashStr(name || 'club') % 9) - 4, 62, 92); }
function clubCatalog() { try { return (typeof SFC_CATALOG !== 'undefined') ? SFC_CATALOG : null; } catch (e) { return null; } }
function marketCtx(opts) {
  opts = opts || {};
  const country = opts.country != null ? opts.country : (S && S.country != null ? S.country : ((ui && ui.nc && ui.nc.country) || null));
  const leagueId = opts.leagueId != null ? opts.leagueId : (S && S.leagueId != null ? S.leagueId : ((ui && ui.nc && ui.nc.leagueId) || null));
  const season = opts.season != null ? opts.season : ((S && S.season != null) ? S.season : 1);
  return { country, leagueId, season };
}
function aiTeamIndexByName(name) {
  if (!S || !Array.isArray(S.teams)) return -1;
  for (let i = 1; i < S.teams.length; i++) { if (S.teams[i] && S.teams[i].name === name) return i; }
  return -1;
}
function playerClub(p) {
  if (!p) return null;
  if (p.clubIdx != null && p.clubIdx !== 0 && S && S.teams && S.teams[p.clubIdx]) {
    const t = S.teams[p.clubIdx];
    return { name: t.name, country: S.country || '', league: S.leagueName || '', teamIdx: p.clubIdx, strength: t.strength, c1: t.c1, c2: t.c2 };
  }
  if (p.wClub && p.wClub.name) {
    const aiIdx = aiTeamIndexByName(p.wClub.name);
    if (aiIdx > 0) { const t = S.teams[aiIdx]; return { name: t.name, country: S.country || '', league: S.leagueName || '', teamIdx: aiIdx, strength: t.strength, c1: t.c1, c2: t.c2 }; }
    const w = (S && S.world) ? S.world[p.wClub.name] : null;
    const cc = w ? { c1: w.c1, c2: w.c2 } : clubColors(p.wClub.name);
    return { name: p.wClub.name, country: p.wClub.country || (w && w.country) || '', league: p.wClub.league || (w && w.league) || '', teamIdx: null, strength: (w && w.strength) || p.wClub.strength || 75, c1: cc.c1, c2: cc.c2 };
  }
  return null;
}
function isFreeAgent(p) { return !playerClub(p); }
function sellerLabel(club) { return club ? `${club.name}${club.league ? ' (' + club.league + ')' : ''}${club.country ? ' · ' + club.country : ''}` : 'Agente livre'; }
function clearArrival(p) { if (!p) return; p.arriveAt = null; p.arrivalPending = false; p.integrationMode = null; p.integration = null; p.arrivedAt = null; p.arrivedFrom = null; p.arrivalFee = null; p.arrivalBonus = null; }
function setClubInMarket(p, club) {
  if (!p) return;
  p.ask = null; delete p.demand; delete p.loan; delete p.loanOut; delete p.freeAgent;
  if (club && club.teamIdx != null) { p.clubIdx = club.teamIdx; delete p.wClub; }
  else if (club && club.name) { p.clubIdx = null; p.wClub = { name: club.name, country: club.country || '', league: club.league || '', strength: club.strength || 75 }; }
  else { p.clubIdx = null; delete p.wClub; }
  clearArrival(p);
}
function pickCatalogPlayer(teamObj, base) {
  const ps = (teamObj && Array.isArray(teamObj.players)) ? teamObj.players.filter((x) => x && x.name) : [];
  if (!ps.length) return null;
  const pl = pick(ps);
  const raw = String(pl.pos || 'M').toUpperCase();
  let pos = 'MEI';
  if (raw === 'G' || raw === 'GOL' || raw === 'GK') pos = 'GOL';
  else if (raw === 'D' || raw === 'DEF' || raw === 'ZAG') pos = Math.random() < 0.55 ? 'ZAG' : 'LAT';
  else if (raw === 'F' || raw === 'ATA' || raw === 'ST') pos = 'ATA';
  const age = (typeof pl.age === 'number' && pl.age >= 15 && pl.age <= 40) ? pl.age : randi(19, 34);
  return makePlayer(pos, base, 3, { name: pl.name, age });
}
function marketPlayerFromClub(it) {
  const base = it.strength + randi(-2, 3);
  let p = Math.random() < 0.85 ? pickCatalogPlayer(it.team, base) : null;
  if (!p) p = makePlayer(pick(MARKET_POS), base, 4, { age: randi(18, 34) });
  p.clubIdx = null;
  p.wClub = { name: it.team.name, country: it.country, league: (it.league && it.league.name) || '', leagueId: (it.league && it.league.id) || '', strength: it.strength };
  delete p.freeAgent;
  p.ask = null; delete p.demand;
  p.contract = randi(1, 5);
  p.st = emptyStats(); p.tot = emptyStats(); refreshPlayer(p);
  return p;
}
function makeFreeAgentPlayer(pos) {
  const quality = Math.random() < 0.25 ? randi(78, 85) : randi(66, 77);
  const p = makePlayer(pos || pick(MARKET_POS), quality, 4, { age: Math.random() < 0.3 ? randi(31, 35) : randi(19, 30) });
  p.clubIdx = null; delete p.wClub; p.freeAgent = true; p.ask = null; p.contract = null; p.wage = wageOf(p);
  p.st = emptyStats(); p.tot = emptyStats(); refreshPlayer(p);
  return p;
}
function genWorldMarketPlayers(opts) {
  const ctx = marketCtx(opts);
  const cat = clubCatalog();
  const out = []; const seen = new Set();
  if (cat) {
    for (const country of Object.keys(cat)) {
      const clubs = [];
      for (const lg of (cat[country] || [])) {
        if (ctx.leagueId && lg.id === ctx.leagueId) continue;
        for (const tm of (lg.teams || [])) clubs.push({ country, league: lg, team: tm, strength: worldClubStrength(tm.name, lg.id) });
      }
      shuffle(clubs);
      const take = Math.min(clubs.length, 3);
      for (let i = 0; i < take; i++) {
        const it = clubs[i];
        const meta = catalogTeamMeta(it.country, it.league, it.team);
        const ps = Array.isArray(it.team.players) ? it.team.players : [];
        if (!ps.length) continue;
        const ranked = ps.map((pl, idx) => ({ pl, idx, h: hashStr(it.team.name + '|sell|' + idx + '|' + (pl.name || '')) })).sort((x, y) => x.h - y.h).slice(0, 3);
        ranked.forEach(({ pl, idx }) => {
          if (!pl || !pl.name) return;
          const p = materializeWorldPlayer(meta, pl, idx);
          if (!p || seen.has(p.id)) return;
          if (S && ((S.squad || []).some((x) => x.id === p.id) || (S.loanOut || []).some((x) => x.id === p.id))) return;
          p.ask = null; delete p.demand; p.freeAgent = false; p.listed = true;
          seen.add(p.id); out.push(p);
        });
      }
    }
  }
  for (let i = 0; i < 12; i++) {
    const f = makeFreeAgentPlayer(MARKET_POS[(i * 3 + (ctx.season || 1)) % MARKET_POS.length]);
    if (!seen.has(f.id)) { seen.add(f.id); out.push(f); }
  }
  return out;
}

// ===== Jogadores lendas: aposentados contrataveis (agentes livres) =====
const LEGENDS = [
  ['Pelé','ATA',97,40],['Maradona','MEI',96,40],['Ronaldo Fenômeno','ATA',96,39],['Ronaldinho Gaúcho','MEI',95,38],
  ['Zidane','MEI',95,40],['Cruyff','ATA',95,39],['Puskás','ATA',95,40],['Di Stéfano','MEI',95,40],
  ['Beckenbauer','ZAG',95,40],['Zico','MEI',94,40],['Romário','ATA',94,40],['Garrincha','ATA',94,38],
  ['Eusébio','ATA',94,40],['Van Basten','ATA',94,39],['Platini','MEI',94,40],['Maldini','ZAG',94,40],
  ['George Best','ATA',94,38],['Yashin','GOL',94,40],['Gerd Müller','ATA',93,39],['Henry','ATA',93,39],
  ['Buffon','GOL',93,42],['Matthäus','MEI',93,40],['Kaká','MEI',92,38],['Rivaldo','MEI',92,40],
  ['Rivelino','MEI',92,40],['Shevchenko','ATA',92,40],['Ibrahimović','ATA',92,42],['Iniesta','MEI',92,40],
  ['Laudrup','MEI',92,40],['Baresi','ZAG',92,40],['Casillas','GOL',92,40],['Kahn','GOL',92,41],
  ['Jairzinho','ATA',91,39],['Sócrates','MEI',91,39],['Batistuta','ATA',91,40],['Bergkamp','ATA',91,40],
  ['Del Piero','ATA',91,40],['Totti','MEI',91,40],['Xavi','MEI',91,40],['Pirlo','MEI',91,41],
  ['Gerrard','MEI',91,40],['Figo','MEI',91,40],['Roberto Carlos','LAT',91,40],['Cannavaro','ZAG',91,40],
  ['Nesta','ZAG',91,40],['Schmeichel','GOL',91,40],['Rijkaard','ZAG',91,40],['Adriano Imperador','ATA',90,39],
  ['Falcão','MEI',90,40],['Tostão','ATA',90,39],['Didi','MEI',90,40],['Raúl','ATA',90,40],
  ['Eto\'o','ATA',90,40],['Drogba','ATA',90,41],['Rooney','ATA',90,39],['Lampard','MEI',90,41],
  ['Scholes','MEI',90,41],['Nedved','MEI',90,40],['Hagi','MEI',90,40],['Cafu','LAT',90,41],
  ['Carlos Alberto','LAT',90,40],['Nilton Santos','LAT',90,40],['Puyol','ZAG',90,40],['Vieira','MEI',90,40],
  ['Stanley Matthews','ATA',90,42],['Bebeto','ATA',89,40],['Careca','ATA',89,40],['Villa','ATA',89,40],
  ['Lineker','ATA',89,40],['Riquelme','MEI',90,41],['Gérson','MEI',89,40],['Beckham','MEI',89,41],
  ['Rui Costa','MEI',89,40],['Francescoli','MEI',89,40],['Redondo','MEI',89,40],['Breitner','LAT',89,40],
  ['Thuram','LAT',89,40],['Djalma Santos','LAT',89,40],['Klose','ATA',88,41],['Owen','ATA',88,40],
  ['Forlán','ATA',88,41],['Šuker','ATA',88,41],['Valderrama','MEI',88,41],['Júnior','LAT',88,40],
  ['Aldair','ZAG',88,40],['Lúcio','ZAG',88,41],['Makelele','MEI',88,41],['Taffarel','GOL',88,42],
  ['Rogério Ceni','GOL',88,42],['Chilavert','GOL',88,42],['Dunga','MEI',87,40],['Mauro Silva','MEI',87,40],
  ['Dida','GOL',87,41],['Marcos','GOL',87,41],['Higuita','GOL',87,42],
];
function legendId(name) { return 'legend-' + hashStr(name).toString(36); }
function makeLegend(entry) {
  const [name, pos, ovr, age] = entry;
  const p = makeSeededPlayer(pos, ovr, hashStr('legend|' + name), { name, age, id: legendId(name), spread: 1, contract: 0 });
  p.legend = true; p.freeAgent = true; p.listed = true; p.clubIdx = null; delete p.wClub;
  p.pot = p.ovr; p.cond = 84 + (hashStr(name) % 10); p.morale = 88;
  p.legendValue = Math.round(Math.max(12000000, Math.pow(Math.max(0, ovr - 76), 2) * 130000) / 100000) * 100000;
  p.value = p.legendValue;
  p.wage = Math.round(p.ovr * p.ovr * 28 / 100) * 100;
  p.trait = 'Lenda';
  return p;
}
function ensureLegendsInMarket() {
  if (!S || !Array.isArray(S.market)) return;
  const have = new Set([].concat(S.market, S.squad || [], S.loanOut || []).map((p) => p && p.id));
  LEGENDS.forEach((e) => { const id = legendId(e[0]); if (!have.has(id)) { S.market.push(makeLegend(e)); have.add(id); } });
}
function genMarket(opts) {
  const ctx = marketCtx(opts);
  const out = []; const seen = new Set();
  if (S && Array.isArray(S.teams) && S.teams.length > 1) {
    ensureAllAiSquads();
    for (let i = 1; i < S.teams.length; i++) {
      const t = S.teams[i];
      const sq = Array.isArray(t.squad) ? t.squad : [];
      if (!sq.length) continue;
      const listed = sq.filter((p) => p.listed);
      const pool = listed.length >= 2 ? listed : sq.slice().sort((a, b) => b.ovr - a.ovr);
      pool.slice(0, 3).forEach((p) => {
        if (seen.has(p.id)) return;
        p.clubIdx = i; delete p.wClub; delete p.freeAgent; p.ask = null; delete p.demand;
        if (p.contract == null) p.contract = randi(1, 4);
        p.st = p.st || emptyStats(); p.tot = p.tot || emptyStats();
        seen.add(p.id); out.push(p);
      });
    }
  }
  genWorldMarketPlayers(ctx).forEach((p) => {
    if (!p || seen.has(p.id)) return;
    if (S && ((S.squad || []).some((x) => x.id === p.id) || (S.loanOut || []).some((x) => x.id === p.id))) return;
    seen.add(p.id); out.push(p);
  });
  LEGENDS.forEach((e) => {
    const id = legendId(e[0]);
    if (seen.has(id)) return;
    if (S && ((S.squad || []).some((x) => x.id === id) || (S.loanOut || []).some((x) => x.id === id))) return;
    seen.add(id); out.push(makeLegend(e));
  });
  return out;
}
function genNames() {
  const used = new Set(); const out = [];
  while (out.length < 11) { const n = pick(FIRST) + ' ' + pick(LAST); if (used.has(n)) continue; used.add(n); out.push(n); }
  return out;
}
function makeAiPlan() {
  const style = pick(['posse', 'contra', 'direto']);
  const base = PLAN_DEFS[style === 'posse' ? 'principal' : style === 'contra' ? 'defensivo' : 'ofensivo'];
  return { ...base, style, press: pick(['baixa', 'media', 'media', 'alta']), tempo: pick(['lento', 'normal', 'normal', 'rapido']), ment: pick(['def', 'eq', 'eq', 'of']), mark: pick(['zona', 'zona', 'individual']) };
}
function makeStaff(role, q, name) {
  return { id: uid('st'), role, name: name || (pick(FIRST) + ' ' + pick(LAST)), quality: clamp(Math.round(q), 35, 95), wage: staffWageOf(q) };
}
function genStaffMarket() {
  const out = [];
  STAFF_KEYS.forEach((role) => { for (let i = 0; i < 3; i++) out.push(makeStaff(role, randi(42, 88))); });
  return out;
}

// ===== Clubes do mundo: elencos, mercado e autonomia dos clubes (v8) =====
function seededRng(seed) {
  let x = (seed >>> 0) || 1;
  return function () { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
}
function seededPick(rng, arr) { return arr[Math.floor(rng() * arr.length) % arr.length]; }
function seededInt(rng, a, b) { return a + Math.floor(rng() * (b - a + 1)); }
function makeSeededPlayer(pos, base, seed, opts) {
  opts = opts || {};
  const rng = seededRng(seed);
  const off = ATTR_OFF[pos] || ATTR_OFF.MEI;
  const sp = opts.spread == null ? 3 : opts.spread;
  const b = base + seededInt(rng, -sp, sp);
  const age = opts.age != null ? opts.age : seededInt(rng, 18, 34);
  const name = opts.name || (seededPick(rng, FIRST) + ' ' + seededPick(rng, LAST));
  const r = (n) => Math.round((rng() * 2 - 1) * n);
  const p = {
    id: opts.id || ('c' + hashStr(name + '|' + pos + '|' + seed + '|' + age).toString(36)),
    name, pos, age, foot: rng() < 0.72 ? 'D' : 'E',
    vel: clamp(b + off.vel + r(3), 25, 99), fin: clamp(b + off.fin + r(4), 15, 99), pas: clamp(b + off.pas + r(3), 20, 99),
    def: clamp(b + off.def + r(4), 15, 99), fis: clamp(b + off.fis + r(3), 25, 99),
    ref: pos === 'GOL' ? clamp(b + 4 + r(3), 25, 99) : clamp(Math.round(b * 0.35) + r(5), 8, 55),
    mao: pos === 'GOL' ? clamp(b + 1 + r(4), 25, 99) : clamp(Math.round(b * 0.35) + r(5), 8, 55),
    posg: pos === 'GOL' ? clamp(b + 2 + r(3), 25, 99) : clamp(Math.round(b * 0.45) + r(5), 8, 60),
    cond: seededInt(rng, 86, 100), morale: seededInt(rng, 68, 90),
    inj: 0, injType: null, injCause: null, injProc: null, injAt: null, injRound: null, injTotal: 0, dmState: null, susp: 0,
    form: 55, pot: 70, contract: opts.contract != null ? opts.contract : seededInt(rng, 1, 5), pos2: null,
    st: emptyStats(), tot: emptyStats(),
  };
  p.ovr = overallOf(p);
  const room = age <= 20 ? seededInt(rng, 6, 20) : age <= 23 ? seededInt(rng, 3, 13) : age <= 26 ? seededInt(rng, 0, 8) : age <= 29 ? seededInt(rng, 0, 4) : 0;
  p.pot = clamp(p.ovr + room, p.ovr, 96);
  p.pos2 = p.pos !== 'GOL' && rng() < 0.38 ? seededPick(rng, NEAR_POS[p.pos] || []) : null;
  p.value = valueOf(p); p.wage = wageOf(p);
  return p;
}
function catalogClub(name) {
  const cat = clubCatalog(); if (!cat || !name) return null;
  for (const country of Object.keys(cat)) {
    for (const lg of (cat[country] || [])) {
      for (const tm of (lg.teams || [])) {
        if (tm.name === name) return { name: tm.name, country, league: lg, leagueId: lg.id || '', leagueName: lg.name || '', team: tm, strength: worldClubStrength(tm.name, lg.id), players: Array.isArray(tm.players) ? tm.players : [] };
      }
    }
  }
  return null;
}
function posFromCatalog(raw) {
  const r = String(raw || 'M').toUpperCase();
  if (r === 'G' || r === 'GOL' || r === 'GK') return 'GOL';
  if (r === 'D' || r === 'DEF' || r === 'ZAG') return 'ZAG';
  if (r === 'F' || r === 'ATA' || r === 'ST') return 'ATA';
  return 'MEI';
}
function catalogPlayerId(clubName, pl, idx) { return 'c' + hashStr(clubName + '|' + (pl.name || '') + '|' + idx).toString(36); }
function catalogEntryToPlayer(meta, pl, idx) {
  let pos = posFromCatalog(pl.pos);
  if (pos === 'ZAG' && (hashStr(meta.name + '|' + (pl.name || '') + '|z') % 2) === 0) pos = 'LAT';
  const age = (typeof pl.age === 'number' && pl.age >= 15 && pl.age <= 40) ? pl.age : 19 + (hashStr(meta.name + '|' + (pl.name || '') + '|a') % 14);
  const base = clamp((meta.strength || 75) - 1 + ((hashStr(meta.name + '|' + (pl.name || '') + '|b') % 7) - 3), 48, 92);
  const id = catalogPlayerId(meta.name, pl, idx);
  return makeSeededPlayer(pos, base, hashStr(meta.name + '|' + (pl.name || '') + '|' + idx), { name: pl.name, age, id, spread: 2, contract: 1 + (hashStr(meta.name + '|' + (pl.name || '') + '|c') % 5) });
}
function attachToClubMeta(p, meta, teamIdx) {
  if (!p) return p;
  p.freeAgent = false; p.ask = null; delete p.demand;
  if (teamIdx != null) { p.clubIdx = teamIdx; delete p.wClub; }
  else { p.clubIdx = null; p.wClub = { name: meta.name, country: meta.country || '', league: meta.league || '', leagueId: meta.leagueId || '', strength: meta.strength || 75 }; }
  return p;
}
function genClubSquad(teamName, strength, opts) {
  opts = opts || {};
  const c = catalogClub(teamName);
  const meta = { name: teamName, country: opts.country != null ? opts.country : (c ? c.country : ''), league: opts.league != null ? opts.league : (c ? c.leagueName : ''), leagueId: opts.leagueId != null ? opts.leagueId : (c ? c.leagueId : ''), strength: strength || (c ? c.strength : 75) };
  const squad = []; const usedNames = new Set();
  const add = (p) => {
    if (!p) return;
    let n = p.name, k = 0;
    while (usedNames.has(n) && k++ < 12) n = p.name + ' ' + ['Júnior', 'Filho', 'Neto', 'II'][k % 4];
    if (n !== p.name) p.name = n;
    usedNames.add(p.name);
    attachToClubMeta(p, meta, opts.teamIdx);
    squad.push(p);
  };
  const seenIds = new Set();
  if (c && c.players.length) c.players.forEach((pl, idx) => {
    if (!pl || !pl.name) return;
    const id = catalogPlayerId(teamName, pl, idx);
    if (seenIds.has(id)) return; seenIds.add(id);
    add(catalogEntryToPlayer(meta, pl, idx));
  });
  const template = SQUAD_TEMPLATE;
  while (squad.length < 18) {
    const pos = template[squad.length % template.length];
    const seed = hashStr(teamName + '|academy|' + squad.length + '|' + (strength || 75));
    add(makeSeededPlayer(pos, (strength || meta.strength) - 2, seed, { age: 18 + (seed % 9), contract: 2 + (seed % 3) }));
  }
  squad.forEach((p, idx) => { p.listed = (hashStr(teamName + '|listed|' + p.name + '|' + idx) % 100) < 24; });
  if (squad.length > 18 && squad.filter((p) => p.listed).length < 2) squad.slice().sort((a, b) => a.ovr - b.ovr).slice(0, 2).forEach((p) => { p.listed = true; });
  if (squad.length <= 18) squad.forEach((p) => { p.listed = false; });
  const cash = clubBudgetFor(teamName, meta.strength || 75, meta.leagueId);
  return { name: teamName, country: meta.country, league: meta.league, leagueId: meta.leagueId, strength: Math.round(clamp(strength || meta.strength || 75, 60, 95)), cash, c1: opts.c1 || clubColors(teamName).c1, c2: opts.c2 || clubColors(teamName).c2, squad };
}
function aiPickLineup(club) {
  const formation = FORMATIONS[club && club.formation] ? club.formation : '4-4-2';
  const slots = FORMATIONS[formation];
  const squad = ((club && club.squad) || []).filter((p) => p && !(p.inj > 0) && !(p.susp > 0) && !p.loan);
  const used = new Set();
  const roundSeed = S ? (S.round || 0) : 0;
  const scoreOf = (p, pos, i) => {
    const aff = affinity(p, pos);
    const cond = 0.86 + 0.14 * ((p.cond == null ? 90 : p.cond) / 100);
    const rot = ((hashStr((club.name || '') + '|' + roundSeed + '|' + i + '|' + p.name) % 11) - 5) * 0.32;
    return p.ovr * aff * cond + rot;
  };
  const xi = slots.map((s, i) => {
    const avail = squad.filter((p) => !used.has(p.id)).sort((a, b) => scoreOf(b, s.pos, i) - scoreOf(a, s.pos, i));
    if (!avail.length) return null;
    used.add(avail[0].id);
    return avail[0];
  });
  return { formation, ids: xi.map((p) => (p ? p.id : null)), ovr: Math.round(xi.reduce((acc, p) => acc + (p ? p.ovr : 50), 0) / 11) };
}
function clubStrengthFromSquad(club) {
  const arr = ((club && club.squad) || []).filter((p) => p && !p.loan).map((p) => p.ovr).sort((a, b) => b - a);
  if (arr.length < 11) return club && club.strength != null ? club.strength : 75;
  return Math.round(clamp(arr.slice(0, 11).reduce((a, b) => a + b, 0) / 11, 60, 95));
}
function syncAiNames(team) {
  if (!team || !Array.isArray(team.squad) || !team.squad.length) return team;
  if (!Array.isArray(team.lineup) || team.lineup.length !== 11 || team.lineup.some((id) => id && !team.squad.some((x) => x.id === id))) team.lineup = aiPickLineup(team).ids;
  const byId = new Map(team.squad.map((x) => [x.id, x]));
  const names = team.lineup.map((id) => { const pl = byId.get(id); return pl ? pl.name : null; });
  if (names.filter(Boolean).length >= 8) team.names = names.map((n, i) => n || (team.names && team.names[i]) || 'Camisa ' + (i + 1));
  return team;
}
function ensureAiTeamSquad(team, idx) {
  if (!team || idx === 0) return team;
  if (!Array.isArray(team.squad) || !team.squad.length) {
    const sq = genClubSquad(team.name, team.strength, { country: S ? (S.country || '') : '', league: S ? (S.leagueName || '') : '', teamIdx: idx, c1: team.c1, c2: team.c2 });
    team.squad = sq.squad; team.cash = sq.cash;
    if (!FORMATIONS[team.formation]) team.formation = idx % 2 ? '4-3-3' : '4-4-2';
    team.lineup = aiPickLineup(team).ids;
  } else {
    team.squad.forEach((p) => { if (!p) return; normalizePlayer(p); p.clubIdx = idx; delete p.wClub; });
  }
  if (team.cash == null) team.cash = clubBudgetFor(team.name, team.strength || 75, S ? S.leagueId : null);
  if (!FORMATIONS[team.formation]) team.formation = '4-4-2';
  return syncAiNames(team);
}
function ensureAllAiSquads() {
  if (!S || !Array.isArray(S.teams)) return;
  for (let i = 1; i < S.teams.length; i++) ensureAiTeamSquad(S.teams[i], i);
}
function ensureWorldClub(name, meta) {
  if (!S || !name) return null;
  const aiIdx = aiTeamIndexByName(name);
  if (aiIdx > 0) { ensureAiTeamSquad(S.teams[aiIdx], aiIdx); return S.teams[aiIdx]; }
  if (!S.world || typeof S.world !== 'object') S.world = {};
  meta = meta || {};
  if (S.world[name]) {
    const ex = S.world[name];
    if (!Array.isArray(ex.squad)) ex.squad = [];
    if (meta.league && !ex.league) ex.league = meta.league;
    if (meta.country && !ex.country) ex.country = meta.country;
    if (meta.leagueId && !ex.leagueId) ex.leagueId = meta.leagueId;
    return ex;
  }
  const c = catalogClub(name);
  const cc = clubColors(name);
  const strength = clamp(meta.strength || (c ? c.strength : worldClubStrength(name, meta.leagueId || '')), 60, 95);
  const country = meta.country || (c ? c.country : '');
  const league = meta.league || (c ? c.leagueName : '');
  const leagueId = meta.leagueId || (c ? c.leagueId : '');
  const cm = { name, country, league, leagueId, strength };
  const mkt = new Map((S.market || []).map((p) => [p.id, p]));
  const owned = new Set([].concat(S.squad || [], S.loanOut || []).map((p) => p.id));
  const squad = []; const usedNames = new Set(); const seenIds = new Set();
  const add = (p) => {
    if (!p || seenIds.has(p.id)) return;
    let n = p.name, k = 0;
    while (usedNames.has(n) && k++ < 12) n = p.name + ' ' + ['Júnior', 'Filho', 'Neto', 'II'][k % 4];
    if (n !== p.name) p.name = n;
    usedNames.add(p.name); seenIds.add(p.id);
    attachToClubMeta(p, cm, null);
    squad.push(p);
  };
  const mkFromCatalog = (pl, idx) => {
    const id = catalogPlayerId(name, pl, idx);
    if (owned.has(id)) return null;
    const existing = mkt.get(id);
    if (existing) return existing;
    return catalogEntryToPlayer(cm, pl, idx);
  };
  if (c && c.players.length) c.players.forEach((pl, idx) => { if (pl && pl.name) add(mkFromCatalog(pl, idx)); });
  const template = SQUAD_TEMPLATE;
  while (squad.length < 18) {
    const pos = template[squad.length % template.length];
    const seed = hashStr(name + '|squad|' + squad.length + '|' + strength);
    add(makeSeededPlayer(pos, strength - 2, seed, { age: 18 + (seed % 9), contract: 2 + (seed % 3) }));
  }
  const fresh = new Set(squad.filter((p) => !mkt.has(p.id)).map((p) => p.id));
  squad.forEach((p, idx) => { if (fresh.has(p.id) || p.listed == null) p.listed = (hashStr(name + '|listed|' + p.name + '|' + idx) % 100) < 24; });
  if (squad.length > 18 && squad.filter((p) => p.listed).length < 2) squad.slice().sort((a, b) => a.ovr - b.ovr).slice(0, 2).forEach((p) => { p.listed = true; });
  const cash = clubBudgetFor(name, strength, leagueId);
  const club = { name, country, league, leagueId, strength, cash, c1: cc.c1, c2: cc.c2, squad, isWorld: true, formation: ['4-4-2', '4-3-3', '4-2-3-1', '3-5-2'][hashStr(name + '|form') % 4] };
  S.world[name] = club;
  club.lineup = aiPickLineup(club).ids;
  return club;
}
function catalogTeamMeta(country, lg, tm) {
  return { name: tm.name, country, league: lg.name || '', leagueId: lg.id || '', strength: worldClubStrength(tm.name, lg.id) };
}
function materializeWorldPlayer(meta, pl, idx) {
  if (!S) return null;
  if (!meta) return null;
  const id = catalogPlayerId(meta.name, pl, idx);
  if ((S.squad || []).some((p) => p.id === id) || (S.loanOut || []).some((p) => p.id === id)) return null;
  const inMkt = (S.market || []).find((p) => p.id === id);
  if (inMkt) return inMkt;
  if (S.world && S.world[meta.name] && Array.isArray(S.world[meta.name].squad)) {
    const inClub = S.world[meta.name].squad.find((p) => p.id === id);
    if (inClub) return inClub;
  }
  const p = catalogEntryToPlayer(meta, pl, idx);
  attachToClubMeta(p, meta, null);
  return p;
}
function ensureMarketSearch(q) {
  if (!S) return;
  const term = String(q || '').trim().toLowerCase();
  if (term.length < 2) return;
  if (!Array.isArray(S.market)) S.market = [];
  const existing = new Set(S.market.map((p) => p.id));
  const owned = new Set([].concat(S.squad || [], S.loanOut || []).map((p) => p.id));
  let added = 0;
  const push = (p) => {
    if (!p || existing.has(p.id) || owned.has(p.id)) return;
    p.ask = null; delete p.demand;
    S.market.push(p); existing.add(p.id); added++;
  };
  for (let i = 1; i < (S.teams || []).length && added < 90; i++) {
    const t = S.teams[i];
    (t.squad || []).forEach((p) => { if (added < 90 && (p.name || '').toLowerCase().includes(term)) push(p); });
  }
  const cat = clubCatalog();
  if (cat) {
    for (const country of Object.keys(cat)) {
      if (added >= 90) break;
      for (const lg of (cat[country] || [])) {
        if (added >= 90) break;
        const teamMatch = (lg.name || '').toLowerCase().includes(term);
        for (const tm of (lg.teams || [])) {
          if (added >= 90) break;
          if (myClub() && tm.name === myClub().name) continue;
          const meta = catalogTeamMeta(country, lg, tm);
          const loaded = S.world && S.world[tm.name];
          if (loaded && Array.isArray(loaded.squad) && loaded.squad.length) {
            const tMatch = (tm.name || '').toLowerCase().includes(term) || teamMatch;
            loaded.squad.forEach((p) => {
              if (added < 90 && (p.name || '').toLowerCase().includes(term)) push(p);
            });
            if (tMatch) loaded.squad.slice().sort((a, b) => (b.listed ? 1 : 0) - (a.listed ? 1 : 0) || b.ovr - a.ovr).slice(0, 8).forEach(push);
            continue;
          }
          const tMatch = (tm.name || '').toLowerCase().includes(term) || teamMatch;
          const ps = Array.isArray(tm.players) ? tm.players : [];
          ps.forEach((pl, idx) => {
            if (added >= 90 || !pl || !pl.name) return;
            if ((pl.name || '').toLowerCase().includes(term)) { const p = materializeWorldPlayer(meta, pl, idx); if (p) push(p); }
          });
          if (tMatch) {
            const idxs = ps.map((pl, idx) => ({ pl, idx, h: hashStr(tm.name + '|' + idx + '|' + (pl.name || '')) })).sort((x, y) => y.h - x.h).slice(0, 8);
            idxs.forEach(({ pl, idx }) => { if (added < 90 && pl && pl.name) { const p = materializeWorldPlayer(meta, pl, idx); if (p) { p.listed = true; push(p); } } });
          }
        }
      }
    }
  }
}

// Jogador fantasma: o mesmo jogador vive no mercado E no elenco do clube
// (mesma referência em memória). Ao salvar em JSON e recarregar, viram duas
// cópias com o mesmo id que divergem (idade, stats, listed). relinkPlayers
// reúne tudo numa referência só por id: elenco do usuário > clubes > mercado.
function relinkPlayers(o) {
  if (!o || typeof o !== 'object') return o;
  const canon = new Map();
  const owned = new Set();
  const claim = (list, isOwned) => {
    if (!Array.isArray(list)) return;
    list.forEach((p) => {
      if (!p || p.id == null) return;
      if (!canon.has(p.id)) canon.set(p.id, p);
      if (isOwned) owned.add(p.id);
    });
  };
  claim(o.squad, true); claim(o.loanOut, true); claim(o.youth, true);
  (o.teams || []).forEach((t, i) => { if (i > 0 && t) claim(t.squad, false); });
  if (o.world) Object.keys(o.world).forEach((k) => { const w = o.world[k]; if (w) claim(w.squad, false); });
  claim(o.market, false);
  const fix = (list) => {
    if (!Array.isArray(list)) return list;
    const seen = new Set(); const out = [];
    list.forEach((p) => {
      if (!p || p.id == null) { if (p) out.push(p); return; }
      if (seen.has(p.id)) return;
      seen.add(p.id); out.push(canon.get(p.id) || p);
    });
    return out;
  };
  o.squad = fix(o.squad); o.loanOut = fix(o.loanOut); o.youth = fix(o.youth);
  (o.teams || []).forEach((t, i) => { if (i > 0 && t && Array.isArray(t.squad)) t.squad = fix(t.squad); });
  if (o.world) Object.keys(o.world).forEach((k) => { const w = o.world[k]; if (w && Array.isArray(w.squad)) w.squad = fix(w.squad); });
  // Quem já é do usuário não pode continuar à venda no mercado (fantasma).
  o.market = fix(o.market).filter((p) => !(p && owned.has(p.id)));
  return o;
}
function ensureCareerWorld() {
  if (!S) return;
  if (!S.world || typeof S.world !== 'object') S.world = {};
  ensureAllAiSquads();
  if ((S.marketWorldVersion || 0) < 3) {
    S.market = (S.market || []).filter((p) => p && (p.clubIdx != null ? p.clubIdx !== 0 : !p.wClub));
    S.marketWorldVersion = 3;
    const extra = genWorldMarketPlayers({ country: S.country, leagueId: S.leagueId, season: S.season || 1 });
    const ids = new Set(S.market.map((p) => p.id));
    extra.forEach((p) => { if (p && !ids.has(p.id) && !(S.squad || []).some((x) => x.id === p.id)) { ids.add(p.id); S.market.push(p); } });
  }
  (S.market || []).forEach((p) => {
    if (p && p.clubIdx != null && p.clubIdx > 0 && S.teams[p.clubIdx]) {
      const t = S.teams[p.clubIdx];
      if (Array.isArray(t.squad) && !t.squad.some((x) => x.id === p.id)) t.squad.push(p);
    }
  });
  ensureLegendsInMarket();
  relinkPlayers(S);
}
function removePlayerFromClubSquad(p) {
  if (!p || !S) return;
  if (p.clubIdx != null && p.clubIdx > 0 && S.teams && S.teams[p.clubIdx]) {
    const t = S.teams[p.clubIdx];
    if (Array.isArray(t.squad)) t.squad = t.squad.filter((x) => x.id !== p.id);
  }
  if (p.wClub && p.wClub.name) {
    if (S.world && S.world[p.wClub.name]) {
      const w = S.world[p.wClub.name];
      if (Array.isArray(w.squad)) w.squad = w.squad.filter((x) => x.id !== p.id);
    }
    const aiIdx = aiTeamIndexByName(p.wClub.name);
    if (aiIdx > 0 && S.teams[aiIdx] && Array.isArray(S.teams[aiIdx].squad)) S.teams[aiIdx].squad = S.teams[aiIdx].squad.filter((x) => x.id !== p.id);
  }
}
function addPlayerToClubSquad(p, club) {
  if (!p || !club || !S) return;
  let sq = null;
  if (club.teamIdx != null && S.teams[club.teamIdx]) sq = S.teams[club.teamIdx].squad;
  else if (club.name && S.world && S.world[club.name]) sq = S.world[club.name].squad;
  else if (club.name) {
    const aiIdx = aiTeamIndexByName(club.name);
    if (aiIdx > 0) sq = S.teams[aiIdx].squad;
    else { const w = ensureWorldClub(club.name, club); sq = w ? w.squad : null; }
  }
  if (Array.isArray(sq) && !sq.some((x) => x.id === p.id)) sq.push(p);
}
function findClubForPlayer(p) {
  if (!p) return null;
  if (p.clubIdx != null && p.clubIdx > 0 && S.teams && S.teams[p.clubIdx]) return { kind: 'ai', idx: p.clubIdx, club: S.teams[p.clubIdx] };
  if (p.wClub && p.wClub.name) {
    const aiIdx = aiTeamIndexByName(p.wClub.name);
    if (aiIdx > 0) { ensureAiTeamSquad(S.teams[aiIdx], aiIdx); return { kind: 'ai', idx: aiIdx, club: S.teams[aiIdx] }; }
    return { kind: 'world', name: p.wClub.name, club: ensureWorldClub(p.wClub.name, { name: p.wClub.name, country: p.wClub.country || '', league: p.wClub.league || '', leagueId: p.wClub.leagueId || '', strength: p.wClub.strength || 75 }) };
  }
  return null;
}
function sellerSaleVerdict(p, club) {
  if (!p || !club) return { ok: true, premium: 0 };
  const contract = p.contract || 1;
  const lastRound = S ? (S.schedule ? S.schedule.length : 22) : 22;
  const midSeason = S ? (S.round >= 2 && S.round < lastRound - 1 && !S.seasonOver) : false;
  const strength = club.strength || 75;
  const keyPlayer = p.ovr >= strength + 1 || (p.pot >= 85 && p.ovr >= strength - 1);
  if (p.listed) return { ok: true, premium: -0.08, listed: true };
  if (midSeason && contract >= 3 && keyPlayer) return { ok: false, reason: 'essential', contract, premium: 0 };
  if (midSeason && contract >= 2 && p.ovr >= strength + 4) return { ok: false, reason: 'essential', contract, premium: 0 };
  let premium = 0;
  if (midSeason && contract >= 3) premium = 0.35;
  else if (midSeason && contract === 2) premium = 0.18;
  if (contract <= 1) premium -= 0.12;
  return { ok: true, premium, reason: '' };
}
function openClubProfile(kind, key) {
  if (!S) return;
  let club = null;
  if (kind === 'ai') {
    const idx = +key;
    if (!S.teams[idx] || idx === 0) return;
    ensureAiTeamSquad(S.teams[idx], idx);
    club = S.teams[idx];
  } else {
    club = ensureWorldClub(key, { name: key });
  }
  if (!club) return;
  club.lineup = aiPickLineup(club).ids;
  ui.clubView = { kind, key, q: '', sector: 'TODOS', tab: 'elenco', pid: null };
  openModal(clubProfileHTML(), 'wide');
}
const CLUB_POS_GROUPS = [['GOL', 'Goleiros'], ['ZAG', 'Zagueiros'], ['LAT', 'Laterais'], ['MEI', 'Meio-campistas'], ['ATA', 'Atacantes']];
const CLUB_SECTORS = [['TODOS', 'Todos'], ['GOL', 'Goleiros'], ['DEF', 'Defensores'], ['MEI', 'Meio-campistas'], ['ATA', 'Atacantes']];
function clubSectorOf(pos) { return pos === 'GOL' ? 'GOL' : (pos === 'ZAG' || pos === 'LAT') ? 'DEF' : pos === 'MEI' ? 'MEI' : 'ATA'; }
function clubPlayerTags(p, xiSet, mine) {
  let out = '';
  if (xiSet.has(p.id)) out += '<span class="tag cp-tag-starter">Titular</span>';
  else out += '<span class="tag">Reserva</span>';
  if (p.listed) out += '<span class="tag warn">À venda</span>';
  if (p.loan) out += '<span class="tag warn">🤝 Empréstimo</span>';
  if ((p.inj || 0) > 0) out += '<span class="tag red">🏥 Lesionado</span>';
  if ((p.susp || 0) > 0) out += '<span class="tag red">🟥 Suspenso</span>';
  else if ((p.contract || 1) <= 1) out += '<span class="tag warn">📄 Contrato acaba</span>';
  if (p.age <= 21) out += '<span class="tag">✨ Jovem</span>';
  return out;
}
function clubRowHTML(p, xiSet) {
  return `<button type="button" class="cp-row cp-click" data-action="club-player" data-id="${p.id}" title="Ver ${esc(p.name)} e contratar">
    <span class="ov ${ovClass(p.ovr)}">${p.ovr}</span>
    <span class="pos ${p.pos}">${p.pos}</span>
    <span class="grow cp-info">
      <span class="cp-nm">${esc(p.name)}</span>
      <span class="cp-tags">${clubPlayerTags(p, xiSet || new Set(), false)}</span>
    </span>
    <span class="cp-num"><span class="k">Idade</span><span class="v">${p.age}</span></span>
    <span class="cp-num"><span class="k">Contrato</span><span class="v">${p.contract || 1} ano${(p.contract || 1) > 1 ? 's' : ''}</span></span>
    <span class="cp-val"><span class="k">Valor</span><span class="v">${money(p.value)}</span></span>
    <span class="cp-go" aria-hidden="true">›</span>
  </button>`;
}
function clubGroupHTML(title, sub, list, xiSet) {
  if (!list.length) return '';
  const avg = Math.round(list.reduce((a, p) => a + p.ovr, 0) / list.length);
  return `<div class="cp-group">
    <div class="cp-group-head"><span class="cp-group-title">${title}</span><span class="small muted">${sub ? sub + ' · ' : ''}${list.length} jogador${list.length > 1 ? 'es' : ''} · média ${avg}</span></div>
    <div class="cp-list">${list.map((p) => clubRowHTML(p, xiSet)).join('')}</div>
  </div>`;
}

function clubPlayerHTML(club, p, xiSet, line) {
  const cc = { c1: club.c1 || clubColors(club.name).c1, c2: club.c2 || clubColors(club.name).c2 };
  const isAi = S.teams.indexOf(club) > 0;
  const verdict = sellerSaleVerdict(p, club);
  const mine = findSquadPlayer(p.id) || (S.squad || []).some((x) => x.id === p.id);
  const canDeal = !mine && isWindowOpen() && S.squad.length < 80;
  const busyWhy = mine ? 'Já está no seu elenco' : !isWindowOpen() ? 'Janela fechada' : S.squad.length >= 80 ? 'Elenco cheio (80)' : '';
  const attrList = attrsFor(p);
  const rows = attrList.map((k) => `<div class="attr-row"><span class="an">${ATTR_LABEL[k]}${p.pos === 'GOL' && k === 'pas' ? ' (pés)' : ''}</span><span class="av">${p[k]}</span><span class="bar"><i style="width:${p[k]}%;background:${condColor(p[k])}"></i></span></div>`).join('');
  const status = (p.inj || 0) > 0 ? `<span class="tag red">🏥 ${esc(p.injType || 'Lesionado')} · ${p.inj} ${plural(p.inj, 'semana', 'semanas')}</span>` : (p.susp || 0) > 0 ? `<span class="tag red">🟥 Suspenso · ${p.susp} ${plural(p.susp, 'jogo', 'jogos')}</span>` : '<span class="tag">Disponível</span>';
  return `<div class="cp-player">
    <div class="cp-player-top">
      <button type="button" class="btn small ghost" data-action="club-back">← Voltar ao elenco</button>
      <span class="spacer"></span>
      <button type="button" class="btn small ghost" data-action="close-modal">Fechar</button>
    </div>
    <div class="cp-player-head">
      <span class="crest" style="width:2.2rem;height:2.2rem;font-size:.68rem;${crestStyle(club.name, cc.c1, cc.c2)}">${esc(abbrOf(club.name))}</span>
      <div class="grow">
        <div class="small muted">${esc(club.name)}${club.country ? ' · ' + flagOf(club.country) + ' ' + esc(club.country) : ''}${club.league ? ' · ' + esc(club.league) : ''}</div>
        <div class="cp-player-name"><span class="pos ${p.pos}">${p.pos}</span> ${esc(p.name)}</div>
        <div class="small muted">${p.age} anos · pé ${p.foot === 'E' ? 'esquerdo' : 'direito'}${p.pos2 ? ` · também ${p.pos2}` : ''} · Potencial <b>${p.pot}</b></div>
      </div>
      <span class="ov big ${ovClass(p.ovr)}" title="Geral">${p.ovr}</span>
    </div>
    <div class="row wrap" style="gap:.3rem">${status}<span class="tag">Condição ${p.cond}%</span><span class="tag">Moral ${p.morale}%</span><span class="tag">Forma ${formLabel(p.form)}</span>${clubPlayerTags(p, xiSet || new Set(), mine)}</div>
    ${!mine && !verdict.ok ? `<div class="alert warn" style="margin:0"><span class="ai">🔒</span><span class="grow">O ${esc(club.name)} não quer vender <b>${esc(p.name)}</b> agora: é jogador importante e tem contrato de ${p.contract || 1} ano(s). No meio da temporada a venda costuma ser recusada. Você pode tentar mesmo assim ou pedir empréstimo; no fim da temporada ou com o contrato perto do fim a conversa muda.</span></div>` : ''}
    ${!mine && isWindowOpen() && S.squad.length >= 80 ? `<div class="alert red" style="margin:0"><span class="ai">👥</span><span class="grow">Seu elenco está cheio (80 jogadores). Venda ou empreste alguém antes de contratar.</span></div>` : ''}
    ${!mine && !isWindowOpen() ? `<div class="alert red" style="margin:0"><span class="ai">🔄</span><span class="grow">A janela está fechada. Você pode ver o elenco e a ficha, mas compras e empréstimos só abrem no início e no meio da temporada.</span></div>` : ''}
    <div class="cp-player-grid">
      <div class="stack" style="gap:.28rem">${rows}</div>
      <div class="stack" style="gap:.35rem">
        <div class="cp-action-card">
          <div class="cp-action-val">${money(p.value)}</div>
          <div class="small muted">Valor de mercado</div>
          ${verdict.ok && !mine ? `<div class="small muted" style="margin-top:.2rem">Pedido estimado do clube: <b class="gold">${money(computeAsk(p, club))}</b>${verdict.premium > 0 ? ' (acréscimo de meio de temporada)' : verdict.premium < 0 ? ' (desconto)' : ''}</div>` : ''}
        </div>
        <div class="kv"><span class="k">Salário</span><span class="v">${money(p.wage)}/semana</span></div>
        <div class="kv"><span class="k">Contrato</span><span class="v">${p.loan ? `Empréstimo até o fim da temporada ${p.loan.until}` : `${p.contract || 1} ${plural(p.contract || 1, 'temporada', 'temporadas')}`}</span></div>
        <div class="kv"><span class="k">Situação</span><span class="v">${p.listed ? 'Listado para venda' : verdict.ok ? 'Disponível para negociar' : 'Importante para o clube'}</span></div>
        <div class="kv"><span class="k">No clube</span><span class="v">${(xiSet || new Set()).has(p.id) ? 'Titular do XI provável (' + esc((line || aiPickLineup(club)).formation) + ')' : 'Reserva'}</span></div>
      </div>
    </div>
    <div class="cp-player-acts">
      <button type="button" class="btn ghost small" data-action="player-info" data-id="${p.id}">📋 Ficha completa</button>
      <span class="spacer"></span>
      <button type="button" class="btn ghost small" data-action="loan" data-id="${p.id}" ${canDeal ? '' : 'disabled'}>🤝 ${busyWhy || 'Pedir empréstimo'}</button>
      <button type="button" class="btn primary small" data-action="buy" data-id="${p.id}" ${canDeal ? '' : 'disabled'}>💰 ${busyWhy || (p.listed ? 'Contratar agora' : verdict.ok ? 'Fazer proposta de compra' : 'Tentar proposta de compra')}</button>
    </div>
  </div>`;
}

function clubProfileHTML() {
  const cv = ui.clubView; if (!cv) return '';
  const isAi = cv.kind === 'ai';
  const club = isAi ? S.teams[+cv.key] : (S.world && S.world[cv.key]);
  if (!club) return '<h3>Clube</h3><div class="m-desc">Clube não encontrado.</div>';
  const cc = { c1: club.c1 || clubColors(club.name).c1, c2: club.c2 || clubColors(club.name).c2 };
  const sq = (club.squad || []).slice().sort((a, b) => (POS_ORDER[a.pos] - POS_ORDER[b.pos]) || (b.ovr - a.ovr));
  const line = aiPickLineup(club);
  const xiSet = new Set(line.ids.filter(Boolean));
  if (cv.pid) {
    const p = sq.find((x) => x.id === cv.pid);
    if (p) return clubPlayerHTML(club, p, xiSet, line);
    cv.pid = null;
  }
  const avg = sq.length ? Math.round(sq.reduce((a, p) => a + p.ovr, 0) / sq.length) : 0;
  const listedCount = sq.filter((p) => p.listed).length;
  const q = (cv.q || '').trim().toLowerCase();
  const sector = cv.sector || 'TODOS';
  const tab = cv.tab || 'elenco';
  const matchQ = (p) => !q || (p.name || '').toLowerCase().includes(q) || (p.pos || '').toLowerCase() === q;
  const matchSector = (p) => sector === 'TODOS' || clubSectorOf(p.pos) === sector;
  const sectCount = (k) => k === 'TODOS' ? sq.length : sq.filter((p) => clubSectorOf(p.pos) === k).length;

  let body = '';
  if (tab === 'elenco') {
    const shown = sq.filter((p) => matchQ(p) && matchSector(p));
    const groups = CLUB_POS_GROUPS.map(([pos, label]) => clubGroupHTML(label, pos, shown.filter((p) => p.pos === pos), xiSet)).join('');
    body = `<div class="cp-chips">
        ${CLUB_SECTORS.map(([k, label]) => `<button type="button" class="chip ${sector === k ? 'on' : ''}" data-action="club-sector" data-v="${k}">${label} <b>${sectCount(k)}</b></button>`).join('')}
      </div>
      ${groups || '<div class="cp-empty">Nenhum jogador encontrado. Limpe a busca ou troque o setor.</div>'}
      <p class="small muted cp-hint">Toque em qualquer jogador para ver a ficha, o valor e contratar ou pedir empréstimo.</p>`;
  } else if (tab === 'xi') {
    const xi = sq.filter((p) => xiSet.has(p.id) && matchQ(p));
    const bench = sq.filter((p) => !xiSet.has(p.id) && matchQ(p));
    const xiBlocks = [['GOL', 'Goleiro'], ['DEF', 'Defesa'], ['MEI', 'Meio-campo'], ['ATA', 'Ataque']].map(([sec, label]) => clubGroupHTML(label, '', xi.filter((p) => clubSectorOf(p.pos) === sec), xiSet)).join('');
    body = `<div class="cp-xi-banner"><span class="tag">Formação ${esc(line.formation)}</span><span class="small muted">Força do XI provável <b class="gold">${line.ovr}</b> · toque em um titular ou reserva para ver a ficha</span></div>
      ${xiBlocks ? `<div class="cp-xi-title">Titulares</div>${xiBlocks}` : '<div class="cp-empty">Nenhum titular encontrado com essa busca.</div>'}
      ${bench.length ? `<div class="cp-xi-title">Banco e reservas</div><div class="cp-list">${bench.map((p) => clubRowHTML(p, xiSet)).join('')}</div>` : ''}`;
  } else {
    const shown = sq.filter((p) => p.listed && matchQ(p));
    body = shown.length
      ? `<div class="cp-empty" style="text-align:left;margin-bottom:.35rem">Estes jogadores foram listados pelo ${esc(club.name)} e costumam sair mais barato. Toque no nome para negociar.</div>
         <div class="cp-list">${shown.map((p) => clubRowHTML(p, xiSet)).join('')}</div>`
      : `<div class="cp-empty">Nenhum jogador listado pelo ${esc(club.name)} agora. Veja a aba <b>Elenco</b> para ver todos os jogadores do time.</div>`;
  }

  return `<div class="cp-head">
      <span class="crest" style="width:2.8rem;height:2.8rem;font-size:.82rem;${crestStyle(club.name, cc.c1, cc.c2)}">${esc(abbrOf(club.name))}</span>
      <div class="grow"><h3 style="margin:0">${esc(club.name)}</h3><div class="small muted">${club.country ? flagOf(club.country) + ' ' + esc(club.country) + ' · ' : ''}${esc(club.league || '')}</div></div>
      <button type="button" class="btn small ghost" data-action="close-modal">Fechar</button>
    </div>
    <div class="cp-stats">
      <div class="cp-stat"><span class="k">Caixa do clube</span><span class="v gold">${money(club.cash == null ? 0 : club.cash)}</span></div>
      <div class="cp-stat"><span class="k">Força do elenco</span><span class="v">${club.strength}</span></div>
      <div class="cp-stat"><span class="k">Jogadores</span><span class="v">${sq.length}</span></div>
      <div class="cp-stat"><span class="k">Média do elenco</span><span class="v">${avg}</span></div>
      <div class="cp-stat"><span class="k">Formação</span><span class="v">${esc(line.formation)}</span></div>
      <div class="cp-stat"><span class="k">Força do XI provável</span><span class="v">${line.ovr}</span></div>
    </div>
    <div class="cp-tabs" role="tablist">
      <button type="button" class="cp-tab ${tab === 'elenco' ? 'on' : ''}" data-action="club-tab" data-v="elenco">👥 Elenco (${sq.length})</button>
      <button type="button" class="cp-tab ${tab === 'xi' ? 'on' : ''}" data-action="club-tab" data-v="xi">📋 Escalação provável</button>
      <button type="button" class="cp-tab ${tab === 'listed' ? 'on' : ''}" data-action="club-tab" data-v="listed">💰 À venda (${listedCount})</button>
    </div>
    <div class="cp-tools">
      <input class="inp" id="cp-q" type="search" placeholder="Filtrar por nome ou posição (opcional)..." value="${esc(cv.q || '')}" data-inp="club-q" autocomplete="off">
      <span class="small muted">${tab === 'elenco' ? `${sq.filter((p) => matchQ(p) && matchSector(p)).length} de ${sq.length}` : ''}</span>
    </div>
    ${!isWindowOpen() ? `<div class="alert red" style="margin:0"><span class="ai">🔄</span><span class="grow">A janela está fechada. Você pode ver o elenco, mas compras e empréstimos só abrem no início e no meio da temporada.</span></div>` : ''}
    <div class="cp-body">${body}</div>
    <div class="small muted cp-foot">O clube cuida do próprio elenco: contrata, vende, lista jogadores e muda a escalação ao longo da temporada. Jogador importante com contrato longo pode recusar venda no meio da temporada; você pode tentar de novo no fim da temporada ou quando o contrato estiver acabando.</div>`;
}
function wNameOf(p) { return (playerClub(p) || {}).name || 'outro clube'; }
function refreshWorldClubStrength(club) {
  if (!club) return;
  club.strength = clubStrengthFromSquad(club);
  (club.squad || []).forEach((p) => { if (p.wClub && p.wClub.name === club.name) p.wClub.strength = club.strength; });
  club.lineup = aiPickLineup(club).ids;
}
function aiWeeklyActivity() {
  if (!S) return;
  ensureAllAiSquads();
  const news = [];
  const windowOpen = isWindowOpen();
  for (let i = 1; i < S.teams.length; i++) {
    const t = S.teams[i];
    const sq = t.squad || [];
    const xi = new Set((t.lineup || aiPickLineup(t).ids || []).filter(Boolean));
    sq.forEach((p) => {
      if (!p) return;
      if (p.inj > 0) { p.inj = Math.max(0, p.inj - 1); if (p.inj === 0) p.injType = null; }
      if (p.susp > 0 && !xi.has(p.id)) p.susp = Math.max(0, p.susp - 1);
      if (xi.has(p.id)) p.cond = clamp((p.cond || 90) - randi(10, 18), 35, 100);
      else p.cond = clamp((p.cond || 90) + randi(8, 15), 45, 100);
      p.form = clamp((p.form || 55) + randi(-4, 4), 20, 95);
    });
    t.formation = pick(FORM_KEYS);
    t.lineup = aiPickLineup(t).ids;
    if (sq.length > 18 && sq.filter((p) => p.listed).length === 0) {
      const cand = sq.filter((p) => !p.loan && p.age >= 21).sort((a, b) => (a.ovr - b.ovr));
      if (cand.length) cand[randi(0, Math.min(cand.length - 1, 4))].listed = true;
    }
  }
  if (windowOpen) {
    const movers = [];
    for (let i = 1; i < S.teams.length; i++) {
      const t = S.teams[i];
      const sq = t.squad || [];
      if (sq.length < 16) {
        for (let k = 0; k < 16 - sq.length; k++) {
          const pos = pick(['GOL', 'ZAG', 'LAT', 'MEI', 'ATA']);
          const np = makeSeededPlayer(pos, clamp((t.strength || 72) - 4, 50, 85), hashStr(t.name + '|fill|' + S.season + '|' + S.round + '|' + k), { age: randi(18, 23), contract: 3 });
          attachToClubMeta(np, { name: t.name, country: S.country || '', league: S.leagueName || '', strength: t.strength || 72 }, i);
          np.listed = false; sq.push(np);
        }
        movers.push(`${t.name} completou o elenco com jovens da base`);
      }
      const needBuy = sq.length < 24 || (t.cash > 25000000 && Math.random() < 0.6);
      if (needBuy) {
        const targets = [];
        for (let j = 1; j < S.teams.length; j++) {
          if (j === i) continue;
          const ot = S.teams[j];
          (ot.squad || []).forEach((p) => { if (p.listed && !p.loan) targets.push({ p, kind: 'ai', idx: j, club: ot, price: Math.round(p.value * 1.05) }); });
        }
        (S.market || []).forEach((p) => {
          if (p.wClub && p.wClub.name && p.listed && !p.loan) {
            const w = S.world && S.world[p.wClub.name];
            if (!w || !Array.isArray(w.squad) || !w.squad.some((x) => x.id === p.id)) return;
            targets.push({ p, kind: 'world', club: w, price: Math.round(p.value * 1.1) });
          }
        });
        const afford = targets.filter((x) => x.p.ovr >= (t.strength || 72) - 2 && x.p.ovr <= (t.strength || 72) + 5 && x.price <= (t.cash || 0) && x.price <= Math.max(4000000, (t.cash || 0) * 0.45));
        if (afford.length && Math.random() < 0.7) {
          const pickT = pick(afford);
          const p = pickT.p;
          let fromName = '';
          if (pickT.kind === 'ai') {
            const ot = pickT.club;
            fromName = ot.name;
            ot.squad = (ot.squad || []).filter((x) => x.id !== p.id);
            t.cash -= pickT.price; ot.cash = (ot.cash || 0) + pickT.price;
            ot.strength = clubStrengthFromSquad(ot); ot.lineup = aiPickLineup(ot).ids;
          } else {
            const w = pickT.club;
            fromName = w.name;
            w.squad = w.squad.filter((x) => x.id !== p.id); w.cash = (w.cash || 0) + pickT.price;
            t.cash -= pickT.price;
            refreshWorldClubStrength(w);
          }
          p.loan = null; delete p.loan; p.listed = false; delete p.wClub; p.clubIdx = i; p.ask = null; delete p.demand; p.contract = p.contract || randi(2, 4);
          S.market = (S.market || []).filter((x) => x.id !== p.id);
          t.squad.push(p); t.strength = clubStrengthFromSquad(t); t.lineup = aiPickLineup(t).ids;
          movers.push(`${t.name} contratou ${p.name} (${p.pos}, ${p.ovr}) de ${fromName} por ${money(pickT.price)}`);
        } else if (sq.length < 20 && Math.random() < 0.45) {
          const pos = pick(['GOL', 'ZAG', 'LAT', 'MEI', 'ATA']);
          const seed = hashStr(t.name + '|sign|' + S.season + '|' + S.round + '|' + sq.length);
          const np = makeSeededPlayer(pos, clamp((t.strength || 72) - 3, 50, 84), seed, { age: randi(19, 27), contract: randi(2, 4), spread: 4 });
          attachToClubMeta(np, { name: t.name, country: S.country || '', league: S.leagueName || '', strength: t.strength || 72 }, i);
          np.listed = false;
          const fee = Math.min(t.cash || 0, Math.round(np.value * 0.5 / 10000) * 10000);
          t.cash = (t.cash || 0) - fee;
          sq.push(np); t.strength = clubStrengthFromSquad(t); t.lineup = aiPickLineup(t).ids;
          movers.push(`${t.name} contratou ${np.name} (${np.pos}, ${np.ovr}) por ${money(fee)}`);
        }
      }
    }
    const wkeys = Object.keys(S.world || {});
    if (wkeys.length) {
      const wk = pick(wkeys); const w = S.world[wk];
      if (w && Array.isArray(w.squad)) {
        const listed = w.squad.filter((p) => p.listed && !p.loan);
        if (listed.length < 2) { const c = w.squad.filter((p) => !p.loan).sort((a, b) => a.ovr - b.ovr); if (c.length) { const p = pick(c.slice(0, Math.min(6, c.length))); if (!p.listed) { p.listed = true; if (!S.market.some((x) => x.id === p.id)) S.market.push(p); } } }
        if (w.squad.length < 16) {
          const pos = pick(['GOL', 'ZAG', 'LAT', 'MEI', 'ATA']);
          const np = makeSeededPlayer(pos, clamp((w.strength || 72) - 3, 50, 86), hashStr(wk + '|wfill|' + S.season + '|' + S.round), { age: randi(19, 26), contract: 3 });
          attachToClubMeta(np, w, null); np.listed = true; w.squad.push(np); S.market.push(np); refreshWorldClubStrength(w);
        }
      }
    }
    if (movers.length) {
      const txt = movers.slice(0, 3).map((x) => x.charAt(0).toUpperCase() + x.slice(1)).join('. ') + '.';
      mail('Mercado', 'Movimentação dos clubes', txt, false, { link: 'league' });
    }
  }
}
function aiSeasonTransition() {
  if (!S) return;
  ensureAllAiSquads();
  for (let i = 1; i < S.teams.length; i++) {
    const t = S.teams[i];
    const next = [];
    (t.squad || []).forEach((p) => {
      if (!p) return;
      p.age = (p.age || 24) + 1;
      if (p.age >= 36) return;
      let d = 0;
      if (p.age <= 23 && p.ovr < p.pot) d = randi(0, 2);
      else if (p.age >= 31) d = -randi(0, 2);
      if (d) { const attrs = attrsFor(p); const k = pick(attrs); p[k] = clamp(p[k] + d, 15, 99); refreshPlayer(p); }
      if (p.contract != null) p.contract = Math.max(0, p.contract - 1);
      if (p.contract <= 0 && !p.loan) return;
      p.cond = randi(88, 100); p.inj = 0; p.injType = null; p.susp = 0; p.form = 55; p.morale = randi(68, 86);
      next.push(p);
    });
    t.squad = next;
    while (t.squad.length < 18) {
      const pos = SQUAD_TEMPLATE[t.squad.length % SQUAD_TEMPLATE.length];
      const np = makeSeededPlayer(pos, clamp((t.strength || 72) - 3, 50, 84), hashStr(t.name + '|youth|' + S.season + '|' + t.squad.length), { age: randi(17, 20), contract: 3, spread: 4 });
      attachToClubMeta(np, { name: t.name, country: S.country || '', league: S.leagueName || '', strength: t.strength || 72 }, i);
      np.listed = false; t.squad.push(np);
    }
    t.squad.forEach((p, idx) => { if (p.loan) return; p.listed = (idx % 4 === 3) || (p.contract != null && p.contract <= 1); if (p.contract == null) p.contract = 2; });
    t.cash = clamp(clubBudgetFor(t.name, t.strength || 75, S.leagueId) + Math.max(0, Math.min(20000000, (t.cash || 0) * 0.25)), 30000000, 120000000);
    t.formation = pick(FORM_KEYS);
    t.strength = clubStrengthFromSquad(t);
    t.lineup = aiPickLineup(t).ids;
  }
  S.world = {};
}
// ===== Escalação =====
// Aceita o jogador inteiro ou só a sigla da posição (ex.: 'ZAG').
function affinity(p, slotPos) {
  const pos = typeof p === 'string' ? p : (p && p.pos);
  const pos2 = p && typeof p === 'object' ? p.pos2 : null;
  if (pos === slotPos) return 1;
  if (pos2 && pos2 === slotPos) return 0.95;
  if (slotPos === 'GOL') return pos === 'GOL' ? 1 : 0.55;
  if (pos === 'GOL') return 0.6;
  const near = { ZAG: ['LAT'], LAT: ['ZAG', 'MEI'], MEI: ['LAT', 'ATA'], ATA: ['MEI'] };
  return near[slotPos] && near[slotPos].includes(pos) ? 0.92 : 0.82;
}
function effectiveRating(p, slotPos) {
  const fit = 0.80 + 0.20 * (p.cond / 100);
  const formF = 0.96 + 0.06 * ((p.form == null ? 55 : p.form) / 100);
  const moraleF = 0.88 + 0.22 * ((p.morale == null ? 70 : p.morale) / 100);
  const boardF = 0.93 + 0.14 * ((S.board == null ? 60 : S.board) / 100);
  const integF = p.integration == null ? 1 : (0.86 + 0.14 * clamp(p.integration, 0, 100) / 100);
  return p.ovr * affinity(p, slotPos) * fit * formF * moraleF * boardF * integF;
}
function teamRatingFor(ids, formation) {
  const slots = FORMATIONS[formation];
  let sum = 0;
  (ids || []).forEach((id, i) => {
    if (!id || !slots[i]) return;
    const p = findSquadPlayer(id);
    if (!p) return;
    sum += effectiveRating(p, slots[i].pos) * (traitOf(p) === 'lider' ? 1.025 : 1);
  });
  const factor = 1 + 0.015 * coachSkillLevel('squad');
  return (sum / 11) * factor;
}
const isAbsent = (p) => !!(p && ((p.inj || 0) > 0 || (p.susp || 0) > 0 || p.dmState === 'ready' || (p.arriveAt != null && (S ? S.round : 0) < p.arriveAt) || p.arrivalPending || p.integrationMode === 'train'));
// ===== Departamento Médico =====
function dmStateOf(p) {
  if (!p) return null;
  if (p.dmState) return p.dmState;
  return (p.inj || 0) > 0 ? 'treat' : null;
}
function dmProcedures(type, weeks) {
  const info = INJ_INFO[type] || INJ_INFO['Lesão muscular'];
  const list = info.procs.slice();
  const lv = S && S.fac ? (S.fac.medical || 0) : 0;
  if (lv >= 2) list.push('Aparelhos de recuperação do DM nível ' + lv);
  list.push((weeks || 1) > 2 ? 'Reavaliação médica semanal' : 'Reavaliação médica na volta');
  return list;
}
function markInjury(p, type, weeks, cause) {
  try { const med = ensureMedicalState(); if (med) med.injuryHistory = (med.injuryHistory || 0) + 1; } catch (e) {}
  p.inj = Math.max(p.inj || 0, weeks);
  p.injType = type;
  p.injCause = cause || 'Atividades do clube';
  p.injAt = S.round;
  p.injRound = S.round;
  p.injTotal = Math.max(weeks, p.injTotal || 0, p.inj);
  p.injProc = dmProcedures(type, p.inj);
  p.dmState = 'pending';
  try { sfx.play('injury'); } catch (e) {}
}
function completeRecovery(p) {
  p.inj = 0;
  p.injType = null;
  const inDM = p.dmState === 'treat' || p.dmState === 'pending' || p.dmState === 'ready';
  if (inDM) {
    p.dmState = 'ready';
    mail('Departamento Médico', `${p.name} está em forma`, `${p.name} concluiu a recuperação e está em forma. Vá ao Departamento Médico e entregue o jogador novamente ao time.`, true, { link: 'medical' });
  } else {
    mail('Departamento Médico', `${p.name} está liberado`, `${p.name} concluiu a recuperação e está à disposição.`, true, { link: 'medical' });
  }
}
function openNextDMDecision() {
  if (!S || typeof document === 'undefined') return false;
  const p = S.squad.find((x) => x.dmState === 'pending' && (x.inj || 0) > 0);
  if (!p) return false;
  openDMDecision(p.id);
  return true;
}
function openDMDecision(id) {
  const p = findSquadPlayer(id);
  if (!p || p.dmState !== 'pending') return;
  const type = p.injType || 'Lesão';
  const weeks = p.inj || 1;
  const procs = (p.injProc && p.injProc.length) ? p.injProc : dmProcedures(type, weeks);
  const retWeek = S.round + weeks;
  const canSell = isWindowOpen() && S.squad.length > 14 && !p.loan;
  const sellNote = p.loan ? 'Jogador emprestado não pode ser vendido.' : !isWindowOpen() ? 'A janela de transferências está fechada: a venda só será possível com a janela aberta.' : S.squad.length <= 14 ? 'Elenco no mínimo de 14 atletas: não é possível vender agora.' : '';
  openModal(`<h3>🩹 ${esc(p.name)} se lesionou</h3>
    <div class="m-desc"><span class="pos ${p.pos}">${p.pos}</span> <b>${esc(p.name)}</b> (${p.age} anos, geral ${p.ovr}) sofreu <b>${esc(type.toLowerCase())}</b>.<br>
    Como aconteceu: ${esc(p.injCause || 'durante as atividades do clube')}.<br>
    Tempo estimado de recuperação: <b>${weeks} ${plural(weeks, 'semana', 'semanas')}</b> de jogo · retorno previsto: semana ${Math.min(retWeek + 1, S.schedule.length)} (${weekDate(retWeek)}).<br>
    Procedimentos: ${esc(procs.join(', '))}.<br>
    <span class="small muted">Você decide: mandar para o Departamento Médico (ele fica em recuperação pelo tempo estimado e depois você entrega ele novamente ao time) ou vender o jogador.</span>${sellNote ? `<br><span class="small tone-warn">${esc(sellNote)}</span>` : ''}</div>
    <div class="m-actions"><button class="btn ghost small" data-action="close-modal">Decidir depois</button><button class="btn danger small" data-action="dm-sell" data-id="${p.id}" ${canSell ? '' : 'disabled'}>💸 Vender</button><button class="btn primary small" data-action="dm-send" data-id="${p.id}">🏥 Departamento Médico</button></div>`);
}
function sendToDM(id) {
  const p = findSquadPlayer(id);
  if (!p) return;
  if (!((p.inj || 0) > 0 || p.dmState === 'ready')) { toast('Este jogador não está lesionado.'); return; }
  if (p.dmState === 'ready') { toast(`${p.name} já está em forma. Entregue ele novamente ao time.`); return; }
  p.dmState = 'treat';
  p.dmAt = S.round;
  if (!p.injCause) p.injCause = 'Lesão registrada pelo clube';
  if (!p.injType) p.injType = pick(INJ_TYPES);
  if (!p.injProc) p.injProc = dmProcedures(p.injType, p.inj || 1);
  if (!p.injTotal) p.injTotal = Math.max(p.inj || 1, 1);
  if (!p.injRound) p.injRound = S.round;
  if (!p.injAt) p.injAt = S.round;
  ensureLineup(); ensureRoles();
  closeModal();
  toast(`${p.name} foi para o Departamento Médico (${p.inj} ${plural(p.inj, 'semana', 'semanas')} de recuperação).`);
  saveCareer(false);
  render();
  if (!openNextArrival()) openNextDMDecision();
}
function returnToSquad(id) {
  const p = findSquadPlayer(id);
  if (!p) return;
  if (p.dmState !== 'ready') { toast('Este jogador ainda não está em forma.'); return; }
  const medLv = (S.fac && S.fac.medical) || 0;
  const risk = clamp(0.18 - medLv * 0.03, 0.04, 0.25);
  if (Math.random() < risk) {
    p.inj = randi(1, 2);
    p.injType = p.injType || pick(INJ_TYPES);
    p.injCause = 'Recaída na volta ao time';
    p.injProc = dmProcedures(p.injType, p.inj);
    p.injTotal = Math.max(p.inj, p.injTotal || 0);
    p.dmState = 'treat';
    p.dmAt = S.round;
    ensureLineup(); ensureRoles();
    closeModal();
    mail('Departamento Médico', `Recaída: ${p.name}`, `${p.name} teve uma recaída na volta ao time e voltou ao tratamento por ${p.inj} ${plural(p.inj, 'semana', 'semanas')}.`, true, { link: 'medical' });
    toast(`${p.name} teve recaída e voltou ao DM.`);
    saveCareer(false); render();
    return;
  }
  p.dmState = null;
  p.injCause = null; p.injProc = null; p.injAt = null; p.injRound = null; p.injTotal = 0;
  p.relapseFree = true;
  ensureLineup(); ensureRoles();
  closeModal();
  mail('Departamento Médico', `${p.name} de volta ao elenco`, `${p.name} está em forma e foi entregue novamente ao time. Ele já está à disposição do técnico.`, true, { link: 'medical' });
  toast(`${p.name} está em forma e foi entregue novamente ao time.`);
  saveCareer(false);
  render();
}
function dmSell(id) {
  const p = findSquadPlayer(id);
  if (!p) return;
  if (p.loan) { toast('Jogador emprestado não pode ser vendido. Devolva-o ao clube de origem primeiro.'); return; }
  if (S.squad.length <= 14) { toast('Elenco muito curto para vender (mínimo de 14 atletas).'); return; }
  if (!isWindowOpen()) { toast('Janela de transferências fechada. ' + windowText()); return; }
  openSellConfirm(id);
}
function openSellConfirm(id) {
  const p = findSquadPlayer(id); if (!p) return;
  if (p.loan) { toast('Jogador emprestado não pode ser vendido. Devolva-o ao clube de origem primeiro.'); return; }
  if (S.squad.length <= 14) { toast('Elenco muito curto para vender (mínimo de 14 atletas).'); return; }
  if (!isWindowOpen()) { toast('Janela de transferências fechada. ' + windowText()); return; }
  confirmModal('Vender jogador', `Vender <b>${esc(p.name)}</b> (${p.pos}, ${p.ovr}) por <b>${money(p.value)}</b>?<br>O dinheiro entra no caixa agora, o salário de ${money(p.wage)}/semana sai da folha e o comprador fica mais forte.${S.lineup.includes(p.id) ? '<br>Ele é titular: a escalação será ajustada.' : ''}${(p.inj || 0) > 0 ? '<br>Ele está lesionado: a lesão continua no clube comprador.' : ''}`, 'Confirmar venda', 'sell-do', p.id, true);
}
function autoLineup(squad, formation) {
  const slots = FORMATIONS[formation];
  const used = new Set(); const out = [];
  const ok = squad.filter((p) => !isAbsent(p));
  const base = ok.length >= slots.length ? ok : squad.slice();
  const score = (p) => (isAbsent(p) ? -1000 : 0) + p.ovr * (0.8 + 0.2 * p.cond / 100) * (0.96 + 0.06 * ((p.form == null ? 55 : p.form) / 100));
  const pool = base.slice().sort((a, b) => score(b) - score(a));
  for (const slot of slots) {
    let cands = pool.filter((p) => !used.has(p.id));
    if (!cands.length) { out.push(null); continue; }
    const nat = cands.filter((p) => affinity(p, slot.pos) >= 1);
    if (nat.length) cands = nat;
    else {
      const sec = cands.filter((p) => p.pos2 === slot.pos);
      if (sec.length) cands = sec;
      else if (slot.pos !== 'GOL') { const nonGk = cands.filter((p) => p.pos !== 'GOL'); if (nonGk.length) cands = nonGk; }
    }
    used.add(cands[0].id);
    out.push(cands[0].id);
  }
  return out;
}
function ensureLineup() {
  if (!S) return;
  const slots = FORMATIONS[S.formation];
  if (!Array.isArray(S.lineup) || S.lineup.length !== 11) S.lineup = autoLineup(S.squad, S.formation);
  const okCount = S.squad.filter((p) => !isAbsent(p)).length;
  const allowAbsent = okCount < slots.length;
  const okFor = (p) => !!p && (allowAbsent || !isAbsent(p));
  const used = new Set();
  S.lineup = S.lineup.map((id, i) => {
    const p = S.squad.find((x) => x.id === id);
    if (p && !used.has(id) && okFor(p)) { used.add(id); return id; }
    const avail = S.squad.filter((x) => !used.has(x.id) && okFor(x)).sort((a, b) => (affinity(b, slots[i].pos) * b.ovr + b.cond * 0.1) - (affinity(a, slots[i].pos) * a.ovr + a.cond * 0.1));
    if (!avail.length) return null;
    used.add(avail[0].id);
    return avail[0].id;
  });
  // Corrige escalações antigas salvas com jogador de linha no gol.
  const gkIdx = slots.findIndex((s) => s.pos === 'GOL');
  if (gkIdx >= 0) {
    const cur = S.squad.find((p) => p.id === S.lineup[gkIdx]);
    if (!cur || affinity(cur, 'GOL') < 1) {
      const gk = S.squad.filter((p) => p.pos === 'GOL' && !isAbsent(p) && !S.lineup.includes(p.id)).sort((a, b) => b.ovr - a.ovr)[0];
      if (gk) S.lineup[gkIdx] = gk.id;
    }
  }
}
function benchIds() { return S.squad.filter((p) => !S.lineup.includes(p.id)).map((p) => p.id); }
function findSquadPlayer(id) { return S.squad.find((p) => p.id === id) || null; }
function findAnyPlayer(id) {
  if (!id || !S) return null;
  const mine = S.squad.find((p) => p.id === id); if (mine) return mine;
  const mk = (S.market || []).find((p) => p.id === id); if (mk) return mk;
  for (let i = 1; i < (S.teams || []).length; i++) { const t = S.teams[i]; const p = (t.squad || []).find((x) => x.id === id); if (p) return p; }
  if (S.world) for (const k of Object.keys(S.world)) { const p = ((S.world[k] && S.world[k].squad) || []).find((x) => x.id === id); if (p) return p; }
  return null;
}
function findMarketPlayer(id) {
  if (!S) return null;
  let p = (S.market || []).find((x) => x.id === id);
  if (!p) {
    p = findAnyPlayer(id);
    if (p && !(S.squad || []).some((x) => x.id === id) && !(S.loanOut || []).some((x) => x.id === id)) { if (!Array.isArray(S.market)) S.market = []; S.market.unshift(p); }
  }
  return p || null;
}
function loanOriginName(p) { if (!p || !p.loan) return 'clube'; if (p.loan.fromName) return p.loan.fromName; const t = S.teams[p.loan.from]; return t ? t.name : 'clube'; }
function loanClubOf(l) { if (!l) return null; if (l.sellerIdx != null) return S.teams[l.sellerIdx] || null; if (l.worldName) return ensureWorldClub(l.worldName, l.sellerMeta || { name: l.worldName }); return null; }
function ensureRoles() {
  const slots = FORMATIONS[S.formation];
  if (!S.roles) S.roles = {};
  for (let i = 0; i < 11; i++) { const opts = ROLE_OPTS[slots[i].pos] || []; if (!opts.some((o) => o.k === S.roles[i])) S.roles[i] = opts[0].k; }
  const ids = (S.lineup || []).filter(Boolean);
  if (!ids.includes(S.captain)) S.captain = ids.slice().sort((a, b) => { const pa = findSquadPlayer(a), pb = findSquadPlayer(b); return (pb ? pb.ovr : 0) - (pa ? pa.ovr : 0); })[0] || null;
  if (!S.takers) S.takers = { pen: null, fk: null, corner: null };
  ['pen', 'fk', 'corner'].forEach((k) => { if (!ids.includes(S.takers[k])) S.takers[k] = S.captain || ids[0] || null; });
}

// ===== Tática: opções e efeitos =====
function defaultPlans() { return { principal: { ...PLAN_DEFS.principal }, defensivo: { ...PLAN_DEFS.defensivo }, ofensivo: { ...PLAN_DEFS.ofensivo } }; }
function curPlan() { return (S.plans && S.plans[S.plan]) || S.plans.principal; }
function syncPlan() { if (S.plans) S.tactics = S.plans[S.plan]; }
function planEffect(pl) {
  pl = pl || {};
  const st = STYLES[pl.style] || STYLES.posse, pr = PRESS[pl.press] || PRESS.media, tp = TEMPO[pl.tempo] || TEMPO.normal, po = POSTURE_M[pl.ment || 'eq'] || POSTURE_M.eq;
  const b = BUILD[pl.build] || BUILD.misto, w = WIDTH[pl.width] || WIDTH.normal, l = LINE[pl.line] || LINE.media, mk = MARK[pl.mark] || MARK.zona, to = TRANS_OF[pl.tOf] || TRANS_OF.controlada, td = TRANS_DEF[pl.tDef] || TRANS_DEF.recompor;
  // multiplicadores são comprimidos para evitar extremos: cada instrução soma seu efeito, sem estourar
  const comp = (v, k) => 1 + (v - 1) * k;
  return {
    atk: comp(st.atk * pr.atk * po.atk * l.atk * b.prog * w.mid, 0.6),
    def: comp(st.def * pr.def * po.def * l.def * mk.def * w.mid, 0.6),
    mid: comp(st.mid * b.mid * w.mid * to.mid, 0.5),
    counter: comp(st.counter * to.counter * b.prog, 0.55),
    wing: comp(w.winW * (pl.style === 'direto' ? 1.15 : 1), 0.6),
    cross: comp(w.cross, 0.6),
    direct: comp(st.direct * b.direct, 0.6),
    recover: comp(pr.recover * l.recover * td.recover, 0.6),
    oppCounter: comp(l.oppCounter * td.oppCounter * w.oppWide, 0.55),
    oppStarts: l.oppStarts,
    fouls: comp(pr.fouls * mk.fouls * td.fouls, 0.7),
    drain: comp(st.drain * pr.drain * tp.drain * po.drain * b.drain * w.drain * l.drain * mk.drain * td.drain, 0.42),
    chances: comp(tp.chances, 0.7),
    pressLevel: pl.press || 'media', lineLevel: pl.line || 'media', buildLevel: pl.build || 'misto',
  };
}
function roleMods(m) {
  const slots = FORMATIONS[m.formation || S.formation];
  const r = { atk: 1, def: 1, mid: 1, wing: 1, cross: 1, drain: 1, oppCounter: 1 };
  const active = [];
  (m.onField || []).forEach((id, i) => {
    if (!id || !slots[i]) return;
    const p = findSquadPlayer(id); if (!p) return;
    if (affinity(p, slots[i].pos) < 0.92) return;
    const opts = ROLE_OPTS[slots[i].pos] || [];
    const key = (S.roles && S.roles[i]) || (opts[0] && opts[0].k);
    const opt = opts.find((o) => o.k === key) || opts[0];
    if (!opt) return;
    active.push(opt);
    Object.keys(opt.m).forEach((k) => { if (r[k] != null) r[k] *= opt.m[k]; });
  });
  const root = (v) => Math.pow(v, 1 / Math.max(1, active.length));
  ['atk', 'def', 'mid', 'wing', 'cross', 'drain', 'oppCounter'].forEach((k) => { r[k] = root(r[k]); });
  return r;
}
function planNotes(pl) {
  const eff = planEffect(pl);
  const pros = [], cons = [];
  const add = (cond, arr, txt) => { if (cond) arr.push(txt); };
  add(pl.press === 'alta', pros, 'Pressão alta recupera a bola mais rápido no campo rival.');
  add(pl.press === 'alta', cons, 'Pressão alta gasta mais fôlego e gera mais faltas e cartões.');
  add(pl.press === 'baixa', pros, 'Pressão baixa poupa o time e protege a defesa.');
  add(pl.press === 'baixa', cons, 'Time recua e entrega a iniciativa ao adversário.');
  add(pl.style === 'contra', pros, 'Contra-ataque: perigo nas saídas rápidas com espaço.');
  add(pl.style === 'contra', cons, 'Contra-ataque cede a posse de bola ao rival.');
  add(pl.style === 'posse', pros, 'Posse de bola controla o jogo e reduz o desgaste.');
  add(pl.style === 'posse', cons, 'Posse de bola precisa de passe bom: erra mais contra pressão alta.');
  add(pl.style === 'direto', pros, 'Jogo direto leva a bola rápido à área.');
  add(pl.style === 'direto', cons, 'Jogo direto perde a posse com mais facilidade.');
  add(pl.line === 'alta', pros, 'Linha alta encurta o campo e aumenta a pressão na saída rival.');
  add(pl.line === 'alta', cons, 'Linha alta deixa as costas expostas ao contra-ataque.');
  add(pl.line === 'baixa', pros, 'Linha baixa protege as costas e reduz contra-ataques.');
  add(pl.line === 'baixa', cons, 'Linha baixa afasta o time do gol rival.');
  add(pl.mark === 'individual', pros, 'Marcação individual trava os finalizadores rivais.');
  add(pl.mark === 'individual', cons, 'Marcação individual gasta mais e comete mais faltas.');
  add(pl.width === 'larga', pros, 'Largura: mais jogadas pelos lados e cruzamentos.');
  add(pl.width === 'larga', cons, 'Largura abre espaço por dentro para o adversário.');
  add(pl.width === 'estreita', pros, 'Time compacto por dentro: mais posse no meio.');
  add(pl.width === 'estreita', cons, 'Sem largura, os cruzamentos e as jogadas de lado ficam limitados.');
  add(pl.build === 'curto', pros, 'Construção curta: mais posse e menos erros de passe longo.');
  add(pl.build === 'curto', cons, 'Construção curta torna o ataque mais lento diante de defesa fechada.');
  add(pl.build === 'longo', pros, 'Construção longa acelera o ataque e aproveita atacantes fortes.');
  add(pl.build === 'longo', cons, 'Construção longa entrega a bola ao adversário.');
  add(pl.tOf === 'rapida', pros, 'Transição rápida transforma roubadas em contra-ataques.');
  add(pl.tOf === 'rapida', cons, 'Transição rápida perde a posse mais rápido depois de recuperar.');
  add(pl.tDef === 'pressionar', pros, 'Transição com pressão recupera a bola mais perto do gol rival.');
  add(pl.tDef === 'pressionar', cons, 'Transição com pressão cansa e comete mais faltas.');
  add(pl.ment === 'of', pros, 'Mentalidade ofensiva: mais gols e mais volume de ataque.');
  add(pl.ment === 'of', cons, 'Mentalidade ofensiva abre espaço para o adversário.');
  add(pl.ment === 'def', pros, 'Mentalidade de retranca: defesa forte e time poupado.');
  add(pl.ment === 'def', cons, 'Retranca diminui muito o poder de ataque.');
  add(pl.tempo === 'rapido', pros, 'Ritmo rápido multiplica as chances dos dois lados.');
  add(pl.tempo === 'rapido', cons, 'Ritmo rápido desgasta o elenco rapidamente.');
  add(pl.tempo === 'lento', pros, 'Ritmo lento poupa o elenco e fecha o jogo.');
  add(pl.tempo === 'lento', cons, 'Ritmo lento reduz as chances criadas.');
  if (!pros.length) pros.push('Tática equilibrada, sem ganhos nem riscos grandes.');
  if (!cons.length) cons.push('Sem riscos evidentes, mas também sem nenhuma arma especial.');
  return { eff, pros, cons };
}

// ===== Competições =====
const pts = (r) => r.w * 3 + r.d;
function makeFixtures(n) {
  const fixed = 0;
  let rest = [];
  for (let i = 1; i < n; i++) rest.push(i);
  const rounds = [];
  for (let r = 0; r < n - 1; r++) {
    const arr = [fixed, ...rest];
    const pairs = [];
    for (let i = 0; i < n / 2; i++) { const a = arr[i], b = arr[n - 1 - i]; pairs.push(r % 2 === 0 ? { home: a, away: b } : { home: b, away: a }); }
    rounds.push(pairs);
    rest.unshift(rest.pop());
  }
  return rounds;
}
function catalogLeagueById(country, leagueId) {
  if (!leagueId) return null;
  const cats = [];
  try { if (typeof SFC_CATALOG !== 'undefined') cats.push(SFC_CATALOG); } catch (e) {}
  try { if (typeof SFC_EXTRA_CATALOG !== 'undefined') cats.push(SFC_EXTRA_CATALOG); } catch (e) {}
  const sc = [];
  if (country) { cats.forEach((c) => { if (c && c[country]) sc.push({ country, league: (c[country] || []).find((l) => l.id === leagueId) }); }); }
  cats.forEach((c) => { if (!c) return; Object.keys(c).forEach((ct) => { const lg = (c[ct] || []).find((l) => l.id === leagueId); if (lg) sc.push({ country: ct, league: lg }); }); });
  return sc.find((x) => x.league) || null;
}
function useFullLeague(leagueId) {
  if (!leagueId || typeof SFC_COMP === 'undefined' || !SFC_COMP.rulesFor) return false;
  try {
    const rules = SFC_COMP.rulesFor(leagueId);
    return rules.clubs >= 8;
  } catch (e) { return false; }
}
function makeLeagueFixtures() {
  const n = S && Array.isArray(S.teams) ? S.teams.length : 8;
  if (S && S.leagueFull && typeof SFC_COMP !== 'undefined' && n >= 8 && S.leagueId) {
    try {
      const teamNames = S.teams.map((t) => t.name);
      const season = (S.country === 'Brasil') ? '2026' : null;
      const sched = SFC_COMP.buildLeagueSchedule(S.leagueId, teamNames, season);
      const rounds = [];
      (sched.phases || []).forEach((ph) => {
        (ph.rounds || []).forEach((rd) => {
          rounds.push(rd.map((m) => ({ home: S.teams.findIndex((t) => t.name === m.home), away: S.teams.findIndex((t) => t.name === m.away) })));
        });
      });
      if (rounds.length && rounds.every((rd) => rd.every((m) => m.home >= 0 && m.away >= 0))) return rounds;
    } catch (e) {}
  }
  const first = makeFixtures(8);
  const second = first.map((round) => round.map((fx) => ({ home: fx.away, away: fx.home })));
  return [...first, ...second];
}
function updateRow(idx, gf, ga) {
  const row = S.table[idx];
  row.p++; row.gf += gf; row.ga += ga;
  if (gf > ga) row.w++; else if (gf === ga) row.d++; else row.l++;
}
// Recalcula a tabela a partir de todos os resultados guardados.
// Assim os dois técnicos chegam aos mesmos números, mesmo com índices de clube diferentes.
function rebuildLeagueTableFromResults() {
  if (!S || !Array.isArray(S.table) || !Array.isArray(S.teams)) return;
  const idx = {};
  S.teams.forEach((t, i) => { if (t && t.name) idx[t.name] = i; });
  S.table = S.teams.map(() => ({ p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0 }));
  (S.resultsByRound || []).forEach((rd) => {
    (rd || []).forEach((r) => {
      if (!r) return;
      const hi = (r.homeName && idx[r.homeName] != null) ? idx[r.homeName] : r.homeId;
      const ai = (r.awayName && idx[r.awayName] != null) ? idx[r.awayName] : r.awayId;
      if (hi == null || ai == null || !S.table[hi] || !S.table[ai]) return;
      updateRow(hi, r.hg, r.ag); updateRow(ai, r.ag, r.hg);
    });
  });
}
function sortedTable() {
  if (S.leagueFull && S.country && S.leagueId && typeof SFC_COMP !== 'undefined') {
    try {
      const rules = SFC_COMP.rulesFor(S.leagueId, S.country === 'Brasil' ? '2026' : null);
      const rb = (S.table || []).map((r) => ({ p: r.p, w: r.w, d: r.d, l: r.l, gf: r.gf, ga: r.ga, pts: r.w * 3 + r.d }));
      const names = S.teams.map((t) => t.name);
      const tb = SFC_COMP.newTable(names);
      names.forEach((nm, i) => { tb[nm] = Object.assign({ team: nm }, rb[i]); });
      const results = [];
      (S.resultsByRound || []).forEach((rd) => (rd || []).forEach((x) => { if (x && S.teams[x.homeId] && S.teams[x.awayId]) results.push({ home: S.teams[x.homeId].name, away: S.teams[x.awayId].name, hg: x.hg, ag: x.ag }); }));
      const order = SFC_COMP.sortTable(tb, rules, results);
      const byName = {};
      S.teams.forEach((t, i) => { byName[t.name] = i; });
      return order.map((r) => { const i = byName[r.team]; return { team: S.teams[i], idx: i, row: S.table[i] }; });
    } catch (e) {}
  }
  return S.teams.map((t, i) => ({ team: t, idx: i, row: S.table[i] })).sort((a, b) => {
    const ra = a.row, rb = b.row;
    if (pts(rb) !== pts(ra)) return pts(rb) - pts(ra);
    if (rb.w !== ra.w) return rb.w - ra.w;
    const da = ra.gf - ra.ga, db = rb.gf - rb.ga;
    if (db !== da) return db - da;
    if (rb.gf !== ra.gf) return rb.gf - ra.gf;
    return a.team.name.localeCompare(b.team.name);
  });
}
function poisson(l) { const L = Math.exp(-l); let k = 0, p = 1; do { k++; p *= Math.random(); } while (p > L); return k - 1; }
function simMatch(sh, sa) {
  const lh = clamp(1.27 * Math.pow(sh / sa, 1.45), 0.25, 3.4);
  const la = clamp(1.27 * Math.pow(sa / sh, 1.45), 0.25, 3.4);
  return [poisson(lh), poisson(la)];
}
// ===== Integração com o servidor (fonte da verdade) =====
function sfcToken() { try { return localStorage.getItem('sfc_token') || ''; } catch (e) { return ''; } }
function sfcTokenUsername() {
  try {
    const t = sfcToken(); if (!t) return '';
    const parts = t.split('.'); if (parts.length < 2) return '';
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    return payload && payload.username ? payload.username : '';
  } catch (e) { return ''; }
}
function sfcTokenUserId() {
  try {
    const t = sfcToken(); if (!t) return '';
    const parts = t.split('.'); if (parts.length < 2) return '';
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    return payload && payload.sub != null ? String(payload.sub) : '';
  } catch (e) { return ''; }
}
function sfcLeagueCode() { try { return (S && S.leagueCode) || localStorage.getItem('sfc_league') || ''; } catch (e) { return ''; } }
function sfcApiBase() {
  try {
    let base = '';
    if (window.SFC_API) base = window.SFC_API;
    else base = (localStorage.getItem('sfc_api_base') || '').trim();
    // Evita conteúdo misto em páginas HTTPS: tenta HTTPS quando possível.
    if (base && location.protocol === 'https:' && /^http:\/\//i.test(base)) {
      base = base.replace(/^http:\/\//i, 'https://');
    }
    if (!base) base = location.origin;
    return base.replace(/\/$/, '');
  } catch (e) { return ''; }
}
const SFC_SIM_TIMEOUT = 8000;
async function fetchWithTimeout(url, opts, ms) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms || SFC_SIM_TIMEOUT);
  try {
    return await fetch(url, Object.assign({}, opts || {}, { signal: ctrl.signal }));
  } finally {
    clearTimeout(t);
  }
}
async function fetchSimMatch(hs, as, cup, home, away, leagueCode) {
  const tok = sfcToken();
  if (!tok) throw new Error('no-token');
  // Os nomes dos times vão junto: na liga o servidor lê a força do banco, não daqui.
  const payload = { homeStrength: hs, awayStrength: as, cup: !!cup };
  if (home && away) { payload.home = home; payload.away = away; }
  if (leagueCode) payload.leagueCode = leagueCode;
  const r = await fetchWithTimeout(sfcApiBase() + '/api/sim/match', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + tok }, body: JSON.stringify(payload) }, SFC_SIM_TIMEOUT);
  if (!r.ok) throw new Error('sim-match-failed');
  return r.json();
}
async function fetchSimulateRound(code, round, fixtures) {
  const tok = sfcToken();
  if (!tok || !code) throw new Error('no-league');
  const r = await fetchWithTimeout(sfcApiBase() + '/api/leagues/' + encodeURIComponent(code) + '/simulate-round', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + tok }, body: JSON.stringify({ round: round, fixtures: fixtures }) }, SFC_SIM_TIMEOUT);
  if (!r.ok) throw new Error('simulate-round-failed');
  return r.json();
}
async function sfcClaimFixture(code, comp, phase, home, away, season) {
  const tok = sfcToken();
  if (!tok || !code) throw new Error('no-league');
  return sfcLeaguesRequest('/api/leagues/' + encodeURIComponent(code) + '/claim', { method: 'POST', body: JSON.stringify({ comp, phase, home, away, season: season || 0 }) });
}
async function sfcLeaguesRequest(path, opts) {
  const tok = sfcToken();
  if (!tok) throw new Error('no-token');
  const r = await fetchWithTimeout(sfcApiBase() + path, Object.assign({ headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + tok } }, opts || {}), SFC_SIM_TIMEOUT);
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || r.statusText);
  return d;
}
async function sfcCreateLeague(name) {
  return sfcLeaguesRequest('/api/leagues', { method: 'POST', body: JSON.stringify({ name: name }) });
}
async function sfcJoinLeague(code) {
  return sfcLeaguesRequest('/api/leagues/' + encodeURIComponent(code) + '/join', { method: 'POST' });
}
async function sfcSetTeam(code, teamName) {
  return sfcLeaguesRequest('/api/leagues/' + encodeURIComponent(code) + '/team', { method: 'POST', body: JSON.stringify({ teamName: teamName }) });
}
async function sfcStartLeague(code) {
  return sfcLeaguesRequest('/api/leagues/' + encodeURIComponent(code) + '/start', { method: 'POST' });
}
async function sfcListOpenLeagues() {
  return sfcLeaguesRequest('/api/leagues/open');
}
async function sfcListMyLeagues() {
  return sfcLeaguesRequest('/api/leagues');
}
function sfcLeagueStateVersion(code) {
  try { return +(localStorage.getItem('sfc_league_state_ver_' + code) || 0); } catch (e) { return 0; }
}
function sfcSetLeagueStateVersion(code, v) {
  try { localStorage.setItem('sfc_league_state_ver_' + code, String(v || 0)); } catch (e) {}
}
function sfcBuildSharedLeagueState() {
  if (typeof buildSharedLeagueState !== 'function' || !S) return null;
  const st = buildSharedLeagueState(S);
  // O seu clube viaja com a formação e o estilo de jogo escolhidos. Se o outro técnico
  // não estiver online, a IA joga com o seu time usando exatamente isso.
  try {
    const i = S.myClubIdx || 0;
    if (st && st.teams && st.teams[i]) {
      st.teams[i].formation = S.formation || st.teams[i].formation;
      const pl = (S.plans && S.plans[S.plan]) || (S.plans && S.plans.principal) || null;
      if (pl) st.teams[i].plan = JSON.parse(JSON.stringify(pl));
    }
  } catch (e) {}
  return st;
}
function sfcHydrateSharedLeagueState(state, targetName) { if (!S || !state || typeof hydrateSharedLeagueState !== 'function') return; hydrateSharedLeagueState(S, state, targetName, (typeof genSquad === 'function' ? genSquad : null)); }
// Jogo do técnico na semana (nome dos dois clubes), lido do estado local antes do merge.
function sfcUserFixtureFor(round) {
  try {
    const ev = weekEvent(round);
    if (!ev || !S || !S.teams) return null;
    if (ev.c === 'liga') {
      const fx = matchFixture(round);
      if (!fx || !S.teams[fx.home] || !S.teams[fx.away]) return null;
      return { c: 'liga', r: ev.r, home: S.teams[fx.home].name, away: S.teams[fx.away].name };
    }
    const cupObj = ev.c === 'continental' ? S.continental : S.cup;
    const ties = (cupObj && cupObj.ties && cupObj.ties[ev.r]) || [];
    const fx = ties.find((t) => t && (t.home === 0 || t.away === 0));
    if (!fx || !S.teams[fx.home] || !S.teams[fx.away]) return null;
    return { c: ev.c, r: ev.r, home: S.teams[fx.home].name, away: S.teams[fx.away].name };
  } catch (e) { return null; }
}
// Resultado desse confronto já presente no estado vindo do servidor.
function sfcResultInSharedState(state, wk) {
  try {
    let list = null;
    if (wk.c === 'liga') list = state.resultsByRound && state.resultsByRound[wk.r];
    else {
      const cup = wk.c === 'continental' ? state.continental : state.cup;
      list = cup && cup.results && cup.results[wk.r];
    }
    if (!Array.isArray(list) || !list.length) return null;
    return list.find((r) => r && r.homeName === wk.home && r.awayName === wk.away) || null;
  } catch (e) { return null; }
}
function sfcResultAlreadyLocal(wk) {
  try {
    let list = null;
    if (wk.c === 'liga') list = (S.resultsByRound && S.resultsByRound[wk.r]) || [];
    else {
      const cup = wk.c === 'continental' ? S.continental : S.cup;
      list = (cup && cup.results && cup.results[wk.r]) || [];
    }
    return list.some((r) => r && S.teams[r.homeId] && S.teams[r.awayId] && S.teams[r.homeId].name === wk.home && S.teams[r.awayId].name === wk.away);
  } catch (e) { return false; }
}
// Aviso: a sala avançou de semana porque o outro técnico já jogou o jogo do seu time.
function sfcShowPlayedByRivalNotice(wk, res) {
  const compLabel = wk.c === 'liga' ? 'Campeonato' : (wk.c === 'copa' ? 'Copa' : 'Continental');
  const pen = res.pen && res.pen.length === 2 ? ` (pênaltis ${res.pen[0]} × ${res.pen[1]})` : '';
  const score = `${esc(wk.home)} ${res.hg} × ${res.ag} ${esc(wk.away)}${pen}`;
  openModal(`<h3>Jogo da semana já jogado</h3><div class="m-desc"><p>O outro técnico já jogou o jogo desta semana (${compLabel}) entre o seu time e o dele. Você não precisa jogar essa partida.</p><p><b>${score}</b></p><p>O resultado já está na tabela da sala e a competição avançou para a semana ${S.round + 1}. Veja o resultado no calendário.</p></div><div class="m-actions"><button class="btn primary small" data-action="shared-played-ok">Entendi</button></div>`);
}
function sfcApplySharedState(state, targetName, version) {
  if (!state) return;
  // Não troca a rodada no meio da sua partida: a sua partida ainda é a da rodada atual.
  const liveRound = (typeof M !== 'undefined' && M && !M.ended && ui.screen === 'match') ? S.round : null;
  const prevRound = S.round;
  const prevWk = liveRound == null ? sfcUserFixtureFor(prevRound) : null;
  const prevPlayed = prevWk ? sfcResultAlreadyLocal(prevWk) : true;
  sfcHydrateSharedLeagueState(state, targetName);
  if (liveRound != null) S.round = liveRound;
  try { if (typeof ensureAllAiSquads === 'function') ensureAllAiSquads(); } catch (e) {}
  try { if (typeof ensureLineup === 'function') ensureLineup(); } catch (e) {}
  if (typeof version === 'number') sfcSetLeagueStateVersion(sfcLeagueCode(), version);
  // A formação ativa do jogador manda no clube dele, não a cópia vinda do servidor.
  try { const i = S.myClubIdx || 0; if (S.teams && S.teams[i] && FORMATIONS[S.formation]) S.teams[i].formation = S.formation; } catch (e) {}
  render();
  // O outro técnico jogou o jogo desta semana e a sala avançou. Sem isso o jogador
  // só via a semana passar, sem nenhuma explicação.
  if (prevWk && !prevPlayed && typeof S.round === 'number' && S.round > prevRound) {
    const res = sfcResultInSharedState(state, prevWk);
    if (res) { try { sfcShowPlayedByRivalNotice(prevWk, res); } catch (e) {} }
  }
}
let sfcWs = null; // legacy, unused
let sfcRt = null;
let sfcPollTimer = null;
function sfcStartPolling() {
  if (sfcPollTimer) return;
  sfcPollTimer = setInterval(() => {
    try { if (S && sfcToken() && sfcLeagueCode()) sfcPullLeagueState(); } catch (e) {}
  }, 20000);
}
function sfcStopPolling() {
  if (!sfcPollTimer) return;
  clearInterval(sfcPollTimer);
  sfcPollTimer = null;
}
// O servidor devolve só o caminho do WebSocket; aqui ele é ligado ao mesmo
// endereço de API que o jogo já usa (funciona atrás de proxy e em HTTPS).
function sfcWsUrl(path) {
  try {
    const base = sfcApiBase() || location.origin;
    const u = new URL(path, base + '/');
    u.protocol = u.protocol === 'https:' ? 'wss:' : 'ws:';
    return u.toString();
  } catch (e) { return path; }
}
function sfcConnectWs() {
  const tok = sfcToken(); const code = sfcLeagueCode();
  if (!tok || !code) return;
  if (typeof connectRealtime !== 'function') { sfcStartPolling(); return; }
  // close previous connection if league changed
  if (sfcRt) { try { sfcRt.close(); } catch (e) {} sfcRt = null; }
  try {
    sfcRt = connectRealtime({
      room: code,
      headers: { Authorization: 'Bearer ' + tok },
      websocketUrl: (u) => sfcWsUrl(u),
      onMessage: (msg) => {
        if (!msg) return;
        if (msg.type === 'ready') { sfcPullLeagueState(); return; }
        if (msg.type === 'broadcast') {
          const ev = msg.event;
          if (ev === 'league-state-updated' || ev === 'round-simulated') sfcPullLeagueState();
          return;
        }
        if (msg.type === 'league-state-updated') { sfcPullLeagueState(); return; }
        if (msg.type === 'round-simulated') { sfcPullLeagueState(); return; }
      },
      onStatus: (st) => {
        // Realtime is the main path. Polling only runs while the connection is down.
        if (st === 'connected') sfcStopPolling();
        else if (st === 'disconnected' || st === 'unauthorized') sfcStartPolling();
      }
    });
  } catch (e) { sfcRt = null; }
}
async function sfcPullLeagueState() {
  if (!S || !sfcToken() || !sfcLeagueCode()) return;
  const code = sfcLeagueCode();
  let targetName = '';
  try { targetName = localStorage.getItem('sfc_team_' + code) || ''; } catch (e) {}
  // Fallback: fetch member list from server and match by username.
  if (!targetName) {
    try {
      const d = await sfcLeaguesRequest('/api/leagues/' + encodeURIComponent(code));
      const uname = sfcTokenUsername();
      const uid = sfcTokenUserId();
      const mem = (d.members || []).find((m) => (uname && m.username === uname) || (uid && String(m.user_id) === uid));
      if (mem && mem.team_name) { targetName = mem.team_name; try { localStorage.setItem('sfc_team_' + code, targetName); } catch (e) {} }
    } catch (e) {}
  }
  try {
    const d = await sfcGetLeagueState(code);
    if (d && d.state) sfcApplySharedState(d.state, targetName, d.version || 0);
  } catch (e) {}
}
async function sfcPushLeagueState() {
  if (!S || !sfcToken() || !sfcLeagueCode()) return;
  const code = sfcLeagueCode();
  const state = sfcBuildSharedLeagueState();
  // O servidor aceita só a versão seguinte à que ele tem (compare-and-swap).
  const ver = sfcLeagueStateVersion(code) + 1;
  try {
    const d = await sfcSetLeagueState(code, state, ver, S.round);
    if (d && typeof d.version === 'number') sfcSetLeagueStateVersion(code, d.version);
  } catch (e) {
    try {
      const d = await sfcGetLeagueState(code);
      let tn = ''; try { tn = localStorage.getItem('sfc_team_' + code) || ''; } catch (e) {}
      if (d && d.state) sfcApplySharedState(d.state, tn, d.version || 0);
    } catch (e2) {}
  }
}
async function sfcGetLeagueState(code) {
  return sfcLeaguesRequest('/api/leagues/' + encodeURIComponent(code) + '/state');
}
async function sfcSetLeagueState(code, state, version, currentRound) {
  return sfcLeaguesRequest('/api/leagues/' + encodeURIComponent(code) + '/state', { method: 'PUT', body: JSON.stringify({ state: state, version: version, currentRound: currentRound }) });
}
async function simCupTieAsync(fx) {
  const h = S.teams[fx.home], a = S.teams[fx.away];
  let hg, ag, pn = null, w;
  const tok = sfcToken();
  let used = false;
  if (tok) {
    try {
      const d = await fetchSimMatch(h.strength, a.strength, true, h.name, a.name, sfcLeagueCode());
      hg = d.homeGoals; ag = d.awayGoals; pn = d.pen; w = d.winner === 0 ? fx.home : (d.winner === 1 ? fx.away : (hg > ag ? fx.home : (hg < ag ? fx.away : fx.home)));
      used = true;
    } catch (e) { used = false; }
  }
  if (!used) {
    const sim = simMatch(h.strength, a.strength);
    hg = sim[0]; ag = sim[1];
    if (hg === ag) {
      const homeWinsPen = Math.random() < clamp(0.5 + (h.strength - a.strength) * 0.02, 0.35, 0.65);
      let hp = randi(3, 5), ap = randi(3, 5);
      if (homeWinsPen) { if (hp <= ap) hp = ap + 1; } else { if (ap <= hp) ap = hp + 1; }
      pn = [hp, ap]; w = hp > ap ? fx.home : fx.away;
    } else w = hg > ag ? fx.home : fx.away;
  }
  simScorers('copa', fx.home, hg); simScorers('copa', fx.away, ag);
  return { res: { homeId: fx.home, awayId: fx.away, hg, ag, pen: pn }, w };
}
function buildSchedule() {
  const out = [];
  const rounds = S && Array.isArray(S.fixtures) && S.fixtures.length ? S.fixtures.length : LEAGUE_ROUNDS;
  for (let r = 0; r < rounds; r++) {
    out.push({ c: 'liga', r });
    const at = (f) => Math.min(rounds - 1, Math.max(0, Math.floor(rounds * f)));
    if (r === at(0.14)) out.push({ c: 'copa', r: 0 });
    if (r === at(0.43)) out.push({ c: 'copa', r: 1 });
    if (r === at(0.64)) out.push({ c: 'copa', r: 2 });
    if (r === at(0.28)) out.push({ c: 'continental', r: 0 });
    if (r === at(0.57)) out.push({ c: 'continental', r: 1 });
    if (r === at(0.78)) out.push({ c: 'continental', r: 2 });
  }
  return out;
}
function makeKnockout() {
  const n = (S && Array.isArray(S.teams) && S.teams.length) ? S.teams.length : 8;
  const others = shuffle(Array.from({ length: Math.max(0, n - 1) }, (_, i) => i + 1)).slice(0, 7);
  const idx = shuffle([0, ...others]);
  const qf = [];
  for (let i = 0; i + 1 < idx.length; i += 2) { const a = idx[i], b = idx[i + 1]; qf.push(Math.random() < 0.5 ? { home: a, away: b } : { home: b, away: a }); }
  return { ties: [qf, [], []], results: [[], [], []], champ: null, userOut: false, elimPhase: null };
}
function makeCup() { return makeKnockout(); }
function makeContinental() { return makeKnockout(); }
function emptyScorers() { return { liga: {}, copa: {} }; }
function weekEvent(w) { return S && Array.isArray(S.schedule) ? S.schedule[w] || null : null; }
function matchFixture(w) {
  const e = weekEvent(w);
  if (!e) return null;
  const arr = e.c === 'liga' ? (S.fixtures[e.r] || []) : (e.c === 'continental' ? ((S.continental && S.continental.ties[e.r]) || []) : ((S.cup.ties[e.r]) || []));
  return arr.find((fx) => fx && (fx.home === 0 || fx.away === 0)) || null;
}
function eventTitle(w) {
  const e = weekEvent(w);
  if (!e) return 'Fim de temporada';
  return e.c === 'liga' ? `Rodada ${e.r + 1} de ${S.fixtures.length}` : (e.c === 'continental' ? `Continental · ${CUP_PHASES[e.r]}` : `Copa · ${CUP_PHASES[e.r]}`);
}
function eventShort(e) { return !e ? '' : e.c === 'liga' ? `Rodada ${e.r + 1}` : `Copa · ${CUP_SHORT[e.r]}`; }
function addGoal(comp, teamIdx, name, pid) {
  if (!S.scorers[comp]) S.scorers[comp] = {};
  const key = (teamIdx === 0 && pid) ? 'u:' + pid : 'o:' + teamIdx + ':' + name;
  const cur = S.scorers[comp][key];
  if (cur) cur.goals++;
  else S.scorers[comp][key] = { name, teamIdx, goals: 1, pid: pid || null };
  if (teamIdx === 0 && pid) S.goals[pid] = (S.goals[pid] || 0) + 1;
}
function pickSimScorer(teamIdx) {
  const team = S.teams[teamIdx];
  let pool = [];
  if (teamIdx === 0) pool = (S.lineup || []).map(findSquadPlayer).filter(Boolean);
  else if (team) { ensureAiTeamSquad(team, teamIdx); const byId = new Map((team.squad || []).map((x) => [x.id, x])); pool = (team.lineup || []).map((id) => byId.get(id)).filter(Boolean); }
  pool = pool.filter((pl) => pl.pos !== 'GOL' && !(pl.inj > 0) && !(pl.susp > 0));
  if (!pool.length) { const names = (team && team.names) || []; return names.length ? pick(names.slice(1)) : 'Camisa 9'; }
  const wOf = (pl) => (pl.pos === 'ATA' ? 6 : pl.pos === 'MEI' ? 2.6 : pl.pos === 'LAT' ? 1 : 0.55) * (0.45 + (pl.fin || 60) / 100);
  let tot = 0; pool.forEach((pl) => { tot += wOf(pl); });
  let r = Math.random() * tot;
  for (const pl of pool) { r -= wOf(pl); if (r <= 0) return pl.name; }
  return pool[pool.length - 1].name;
}
function simScorers(comp, teamIdx, goals) { for (let i = 0; i < goals; i++) addGoal(comp, teamIdx, pickSimScorer(teamIdx), null); }
function artillery(comp, limit, key) {
  const map = (S.scorers && S.scorers[comp]) || {};
  return Object.keys(map).map((k) => map[k]).sort((a, b) => (b[key || 'goals'] - a[key || 'goals']) || b.goals - a.goals || a.name.localeCompare(b.name)).slice(0, limit || 10);
}
function artilleryHTML(comp, limit) {
  const list = artillery(comp, limit);
  if (!list.length) return '<div class="small muted">Ninguém marcou ainda.</div>';
  return `<div class="stack" style="gap:.24rem">${list.map((x, i) => {
    const t = S.teams[x.teamIdx] || myClub();
    return `<div class="lrow ${x.teamIdx === 0 ? 'me' : ''}"><span class="strong" style="width:1.5rem">${i + 1}º</span><span class="crest" style="width:1.3rem;height:1.3rem;font-size:.42rem;${crestStyle(t.name,t.c1,t.c2)}">${esc(t.abbr)}</span><span class="grow"><span class="nm">${esc(x.name)}</span></span><span class="gold strong">${x.goals} ${x.goals === 1 ? 'gol' : 'gols'}</span></div>`;
  }).join('')}</div>`;
}
function otherTeam(fx) { return S.teams[fx.home === 0 ? fx.away : fx.home]; }

// ===== Finanças =====
function fin(label, amount, cat) {
  if (!S.finance) S.finance = { ledger: [] };
  amount = Math.round(amount);
  S.cash += amount;
  S.finance.ledger.unshift({ s: S.season, w: S.round, label, amount, cat: cat || 'outros' });
  if (S.finance.ledger.length > 200) S.finance.ledger.length = 200;
  return amount;
}
function wageCost(p) { return p.loan ? Math.round(p.wage * clamp(p.loan.wagePct == null ? 100 : +p.loan.wagePct || 0, 0, 100) / 100) : p.wage; }
function squadWage() { return S.squad.reduce((a, p) => a + wageCost(p), 0); }
function removeFromSquad(p) {
  S.squad = S.squad.filter((x) => x.id !== p.id);
  S.lineup = (S.lineup || []).map((x) => (x === p.id ? null : x));
  delete S.goals[p.id]; if (S.cards) delete S.cards[p.id];
  S.offers = (S.offers || []).filter((o) => o.pid !== p.id);
  S.train.indiv = (S.train.indiv || []).filter((x) => x.pid !== p.id);
  S.promises = (S.promises || []).filter((x) => x.pid !== p.id);
}
function staffWage() { return STAFF_KEYS.reduce((a, k) => a + ((S.staff && S.staff[k]) ? S.staff[k].wage : 0), 0); }
function wageBill() { return squadWage() + staffWage(); }
function upkeepCost() { return (S.stadium + S.fac.training + S.fac.medical + S.fac.youth) * 80000; }
function stadiumIncome(level) { return 250000 + level * 450000; }
function roundIncome(isHome) {
  const factor = 1 + 0.1 * coachSkillLevel('finance');
  let income = Math.round(1800000 * factor + (isHome ? stadiumIncome(S.stadium) * factor : 250000));
  // Patrocínio semanal (master, material esportivo e CT) + sócios-torcedores
  income += sponsorWeeklyTotal();
  income += fansIncomeWeekly();
  // Merchandising baseado na felicidade da torcida
  const merch = Math.round((S.fanHappiness || 60) * 15000 * (S.stadium || 1));
  income += merch;
  S.merchRevenue = (S.merchRevenue || 0) + merch;
  // Preço do ingresso afeta bilheteria
  if (isHome) income = Math.round(income * (S.ticketPrice || 100) / 100);
  return income;
}
function weeklyBalance(isHome) { return roundIncome(isHome) - wageBill() - upkeepCost(); }
function objectiveFor() {
  const mine = myClub().strength;
  const stronger = S.teams.slice(1).filter((t) => t.strength > mine + 1).length;
  if (stronger === 0) return 'champ';
  if (stronger <= 2) return 'top4';
  return 'top6';
}
function objectiveText() { return OBJECTIVES[S.objective].text; }
function objectiveMet(pos) { return pos <= OBJECTIVES[S.objective].need; }
function bankLimit() {
  const weekly = Math.max(0, sponsorWeeklyTotal()) + Math.max(0, stadiumIncome(S.stadium || 1)) + 250000;
  return Math.max(10000000, Math.round(weekly * 20 / 100000) * 100000);
}
function bankInterest() { return (S.bankLoan || 0) > 0 ? Math.round(S.bankLoan * 0.02) : 0; }
function isWindowOpen() {
  const total = (S.schedule && S.schedule.length) || 14;
  const first = Math.max(2, Math.ceil(total * 0.14));
  const midStart = Math.floor(total * 0.55);
  const midLen = Math.max(3, Math.ceil(total * 0.18));
  return S.round < first || (S.round >= midStart && S.round < midStart + midLen);
}
function windowText() { return isWindowOpen() ? 'Janela de transferências aberta.' : 'Janela de transferências fechada. Abre no início e no meio da temporada, proporcional ao tamanho da liga.'; }
// ===== Salvar / carregar / migrar =====
function slotKey(n) { return SAVE_PREFIX + n; }
function migrateV3(o) {
  o.version = 4; o.slot = o.slot || 1; o.coachAge = o.coachAge || 38;
  o.squad = (o.squad || []).map(normalizePlayer);
  o.market = (o.market || []).map((p) => { normalizePlayer(p); if (p.clubIdx === undefined) p.clubIdx = Math.random() < 0.22 ? null : randi(1, 7); if (p.ask === undefined) p.ask = null; return p; });
  o.teams = (o.teams || []).map((t, i) => { const tt = { ...t }; if (i > 0) { tt.plan = tt.plan || makeAiPlan(); tt.names = tt.names || genNames(); } return tt; });
  const oldT = o.tactics || { style: 'posse', press: 'media', tempo: 'normal' };
  o.plans = { principal: { ...PLAN_DEFS.principal, style: oldT.style || 'posse', press: oldT.press || 'media', tempo: oldT.tempo || 'normal' }, defensivo: { ...PLAN_DEFS.defensivo }, ofensivo: { ...PLAN_DEFS.ofensivo } };
  o.plan = 'principal'; o.tactics = o.plans.principal;
  const tf = o.trainFocus && TRAINING[o.trainFocus] ? o.trainFocus : 'fisico';
  o.train = { focus: tf, focuses: [tf], intensity: 'media', period: 'manutencao', indiv: [] }; delete o.trainFocus;
  if (!o.staff) { o.staff = {}; STAFF_KEYS.forEach((k) => { o.staff[k] = makeStaff(k, randi(52, 66)); }); }
  if (!Array.isArray(o.staffMarket)) o.staffMarket = genStaffMarket();
  if (!o.fac) o.fac = { training: 1, medical: 1, youth: 1, analysis: 1, goleiros: 1 };
  if (!o.finance) o.finance = { ledger: [] };
  if (o.rep == null) o.rep = 35;
  if (!o.coachRecord) o.coachRecord = { seasons: Math.max(0, (o.season || 1) - 1), matches: 0, w: 0, d: 0, l: 0, leagueTitles: 0, cupTitles: 0, clubs: [{ name: o.teams[o.myClubIdx || 0].name, from: 1, to: null }] };
  o.unbeaten = o.unbeaten || 0;
  return o;
}
function parseSave(raw) {
  try {
    const o = JSON.parse(raw);
    if (!o || !Array.isArray(o.teams) || !o.teams[o.myClubIdx || 0]) return null;
    if (o.version === 3) return migrateV3(o);
    if (o.version === 4) return o;
    return null;
  } catch (e) { return null; }
}
function bakKey(n) { return SAVE_PREFIX + n + '_bak'; }
function readSlotRaw(n) { try { return localStorage.getItem(slotKey(n)); } catch (e) { return null; } }
function readBakRaw(n) { try { return localStorage.getItem(bakKey(n)); } catch (e) { return null; } }
function readSlot(n) {
  const raw = readSlotRaw(n);
  const o = raw ? parseSave(raw) : null;
  if (o) return o;
  // Save corrompido ou ilegível: tenta a cópia de segurança.
  const bak = readBakRaw(n);
  return bak ? parseSave(bak) : null;
}
function legacyV3() { try { const raw = localStorage.getItem(LEGACY_V3_KEY); return raw ? parseSave(raw) : null; } catch (e) { return null; } }
function ensureLegacyMigrated() {
  try {
    if (readSlotRaw(1)) return;
    if (!localStorage.getItem(LEGACY_V3_KEY)) return;
    const o = legacyV3();
    if (!o) return;
    o.slot = 1; o.savedAt = o.savedAt || Date.now();
    localStorage.setItem(slotKey(1), JSON.stringify(o));
  } catch (e) {}
}
function slotsInfo() {
  ensureLegacyMigrated();
  const out = [];
  for (let n = 1; n <= 3; n++) {
    const o = readSlot(n);
    out.push(o ? { slot: n, o, club: o.teams[o.myClubIdx || 0].name, coach: o.coach, season: o.season, round: o.round, schedLen: o.schedule ? o.schedule.length : 14, seasonOver: o.seasonOver, savedAt: o.savedAt || 0 } : { slot: n, o: null });
  }
  return out;
}
function migrateLeagueExpansion(o) {
  if (!o || !Array.isArray(o.teams) || o.teams.length !== 8 || !o.teams[o.myClubIdx || 0]) return false;
  if (!useFullLeague(o.leagueId)) return false;
  const found = catalogLeagueById(o.country, o.leagueId);
  const league = found && found.league;
  if (!league || !Array.isArray(league.teams) || league.teams.length < 8) return false;
  const prevS = S;
  try {
    S = o;
    const user = o.teams[o.myClubIdx || 0];
    const existing = new Map();
    o.teams.slice(1).forEach((t) => { if (t && t.name) existing.set(t.name, t); });
    const rest = [];
    league.teams.forEach((t) => {
      if (!t || !t.name || t.name === user.name) return;
      if (existing.has(t.name)) { rest.push(existing.get(t.name)); existing.delete(t.name); return; }
      const cc = clubColors(t.name);
      const st = (t.players && t.players.length) ? clubStrength(t, o.strength || 75) : clamp(worldClubStrength(t.name, o.leagueId), 60, 90);
      rest.push({ id: 'opp_' + Math.random().toString(36).slice(2), name: t.name, abbr: abbrOf(t.name), c1: cc.c1, c2: cc.c2, strength: st, isUser: false, formation: pick(FORM_KEYS), names: genNames(), plan: makeAiPlan() });
    });
    existing.forEach((t) => { (t.squad || []).forEach((p) => { p.clubIdx = null; p.wClub = { name: t.name, country: o.country || '', league: o.leagueName || '', strength: t.strength || 75 }; p.listed = true; if (!o.market.some((x) => x.id === p.id)) o.market.push(p); }); });
    o.teams = [user, ...shuffle(rest)];
    o.leagueFull = true; o.compVersion = 2;
    o.leagueRounds = (typeof SFC_COMP !== 'undefined' && SFC_COMP.rulesFor) ? (SFC_COMP.rulesFor(o.leagueId).rounds || league.rounds) : league.rounds;
    o.table = o.teams.map(() => ({ p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0 }));
    o.fixtures = makeLeagueFixtures();
    o.resultsByRound = [];
    o.round = 0; o.seasonOver = false; o.champ = null;
    o.schedule = buildSchedule(); o.cup = makeCup();
    o.goals = {}; o.lastResult = null; o.trainedRound = -1; o.trainReport = null; o.seasonSummary = null; o.unbeaten = 0; o.offers = []; o.cards = {}; o.scorers = emptyScorers(); o.jobOffers = []; o.promises = [];
    o.marketWorldVersion = 3;
    o.leagueExpandedSeason = o.season || 1;
    try { mail('Diretoria', 'Campeonato ampliado para a liga completa', `O ${o.leagueName || 'campeonato'} agora tem ${o.teams.length} clubes de verdade, como na liga real. A sua carreira, o elenco, o caixa, o histórico e a temporada ${o.season} foram mantidos, mas esta temporada recomeça do zero com o calendário completo de ${o.fixtures.length} rodadas.`, false, { link: 'league' }); } catch (e) {}
    return true;
  } catch (e) { return false; }
  finally { S = prevS; }
}
function myClub() { return (S && Array.isArray(S.teams)) ? S.teams[S.myClubIdx || 0] : null; }
function hydrate(o) {
  if (o.myClubIdx == null) o.myClubIdx = 0;
  if (!Array.isArray(o.resultsByRound)) o.resultsByRound = [];
  o.resultsByRound = o.resultsByRound.map((x) => (Array.isArray(x) ? x : (x && typeof x === 'object' ? [x] : [])));
  if (!o.goals) o.goals = {};
  if (!o.cup) o.cup = makeCup(); else { if (!Array.isArray(o.cup.ties)) o.cup.ties = [[], [], []]; if (!Array.isArray(o.cup.results)) o.cup.results = [[], [], []]; }
  if (!o.continental) o.continental = makeContinental(); else { if (!Array.isArray(o.continental.ties)) o.continental.ties = [[], [], []]; if (!Array.isArray(o.continental.results)) o.continental.results = [[], [], []]; }
  if (!Array.isArray(o.schedule)) o.schedule = buildSchedule();
  if (!o.plans) { o.plans = defaultPlans(); o.plan = 'principal'; }
  if (!o.plan) o.plan = 'principal';
  o.tactics = o.plans[o.plan] || o.plans.principal;
  if (!Array.isArray(o.market)) o.market = [];
  if ((o.marketWorldVersion || 0) < 2) {
    const prevS = S;
    try { S = o; const extra = genWorldMarketPlayers({ country: o.country, leagueId: o.leagueId, season: o.season || 1 }); const names = new Set(o.market.map((p) => p && p.name)); extra.forEach((p) => { if (p && !names.has(p.name)) { names.add(p.name); o.market.push(p); } }); } catch (e) {}
    finally { S = prevS; }
    o.marketWorldVersion = 2;
  }
  if (!Array.isArray(o.inbox)) o.inbox = [];
  if (!Array.isArray(o.offers)) o.offers = [];
  if (!o.cards) o.cards = {};
  if (!o.scorers) o.scorers = emptyScorers();
  if (!o.train) o.train = { focus: 'fisico', intensity: 'media', period: 'manutencao', indiv: [] };
  if (!Array.isArray(o.train.indiv)) o.train.indiv = [];
  if (!o.train.period || !PERIODS[o.train.period]) o.train.period = 'manutencao';
  if (o.trainedRound == null) o.trainedRound = -1;
  if (!o.roles) o.roles = {};
  if (!o.takers) o.takers = { pen: null, fk: null, corner: null };
  if (o.fit == null) o.fit = 55;
  if (!o.staff) { o.staff = {}; STAFF_KEYS.forEach((k) => { o.staff[k] = makeStaff(k, randi(52, 66)); }); }
  STAFF_KEYS.forEach((k) => { if (!o.staff[k]) o.staff[k] = makeStaff(k, randi(40, 60)); });
  if (!Array.isArray(o.staffMarket)) o.staffMarket = genStaffMarket();
  if (!o.fac) o.fac = { training: 1, medical: 1, youth: 1, analysis: 1, goleiros: 1 };
  FAC_KEYS.forEach((k) => { if (o.fac[k] == null) o.fac[k] = 1; });
  if (o.works === undefined) o.works = null;
  if (!o.finance) o.finance = { ledger: [] };
  if (o.rep == null) o.rep = 35;
  if (o.coachAge == null) o.coachAge = 38;
  if (!o.coachRecord) o.coachRecord = { seasons: 0, matches: 0, w: 0, d: 0, l: 0, leagueTitles: 0, cupTitles: 0, clubs: [{ name: o.teams[o.myClubIdx || 0].name, from: o.season || 1, to: null }] };
  if (!Array.isArray(o.history)) o.history = [];
  if (!Array.isArray(o.ach)) o.ach = [];
  if (!Array.isArray(o.jobOffers)) o.jobOffers = [];
  if (o.sacked == null) o.sacked = false;
  if (!Array.isArray(o.promises)) o.promises = [];
  if (!Array.isArray(o.retired)) o.retired = [];
  if (o.seasonSummary === undefined) o.seasonSummary = null;
  if (o.unbeaten == null) o.unbeaten = 0;
  if (o.trainReport === undefined) o.trainReport = null;
  if (!o.train || typeof o.train !== 'object') o.train = { focus: 'fisico', focuses: ['fisico'], intensity: 'media', period: 'manutencao', indiv: [] };
  if (!TRAINING[o.train.focus]) o.train.focus = 'fisico';
  if (!Array.isArray(o.train.focuses) || !o.train.focuses.length) o.train.focuses = [o.train.focus];
  o.train.focuses = o.train.focuses.filter((k, i, arr) => TRAINING[k] && arr.indexOf(k) === i).slice(0, 6);
  if (!o.train.focuses.length) o.train.focuses = ['fisico'];
  o.train.focus = o.train.focuses[0];
  if (!Array.isArray(o.trainHistory)) o.trainHistory = [];
  if (!o.trainingGoal || typeof o.trainingGoal !== 'object') o.trainingGoal = null;
  if (typeof o.staffMorale !== 'number') o.staffMorale = 65;
  if (typeof o.staffTalkRound !== 'number') o.staffTalkRound = -1;
  if (o.pendingEvent === undefined) o.pendingEvent = null;
  if (!Array.isArray(o.boardChecks)) o.boardChecks = [];
  if (typeof o.celebratedSeason !== 'number') o.celebratedSeason = 0;
  o.squad = (o.squad || []).map(normalizePlayer);
  o.squad.forEach((p) => { if (p.devFocus === undefined) p.devFocus = null; });
  o.market = (o.market || []).map(normalizePlayer);
  o.loanOut = Array.isArray(o.loanOut) ? o.loanOut.map(normalizePlayer) : [];
  o.squad.concat(o.market, o.loanOut).forEach((p) => {
    if (p.loan) {
      if (typeof p.loan !== 'object') { delete p.loan; return; }
      p.loan.wagePct = clamp(p.loan.wagePct == null ? 100 : +p.loan.wagePct || 0, 0, 100);
      if (p.loan.until == null) p.loan.until = o.season || 1;
      if (p.loan.from == null) p.loan.from = 1;
      if (p.loan.fee == null) p.loan.fee = 0;
    }
    if (p.loanOut && (typeof p.loanOut !== 'object' || p.loanOut.toIdx == null)) delete p.loanOut;
  });
  o.teams = (o.teams || []).map((t, i) => (i > 0 && !t.plan ? { ...t, plan: makeAiPlan() } : t));
  (o.inbox || []).forEach((mm) => { if (mm.done == null) mm.done = false; });
  o.slot = o.slot || 1;
  ensureMetaState(o);
  if (o.weeklyChallenge === undefined) o.weeklyChallenge = null;
  if (!Array.isArray(o.challenges)) o.challenges = [];
  if (o.preMatchTalk === undefined) o.preMatchTalk = null;
  if (typeof o.streakLosses !== 'number') o.streakLosses = 0;
  if (!o.promiseStats) o.promiseStats = { made: 0, kept: 0, broken: 0 };
  if (typeof o.coachLevel !== 'number' || o.coachLevel < 1) o.coachLevel = 1; o.coachLevel = clamp(o.coachLevel, 1, 200);
  if (typeof o.coachXp !== 'number' || o.coachXp < 0) o.coachXp = 0;
  if (typeof o.coachPoints !== 'number' || o.coachPoints < 0) o.coachPoints = 0;
  if (!o.coachSkills || typeof o.coachSkills !== 'object') o.coachSkills = { finance: 0, medical: 0, training: 0, squad: 0 };
  ['finance', 'medical', 'training', 'squad'].forEach((k) => { if (typeof o.coachSkills[k] !== 'number') o.coachSkills[k] = 0; o.coachSkills[k] = clamp(o.coachSkills[k], 0, 5); });
  if (!Array.isArray(o.coachXpGranted)) o.coachXpGranted = [];
  if (typeof o.coachTop3RewardedSeason !== 'number') o.coachTop3RewardedSeason = 0;
  // Novas propriedades v2 (features incrementais)
  if (typeof o.fanHappiness !== 'number') o.fanHappiness = 60;
  if (typeof o.ticketPrice !== 'number') o.ticketPrice = 100;
  if (o.sponsorDeal === undefined) o.sponsorDeal = null;
  if (typeof o.bankLoan !== 'number') o.bankLoan = 0;
  if (!Array.isArray(o.favorites)) o.favorites = [];
  if (!o.gamePlans || typeof o.gamePlans !== 'object') o.gamePlans = {};
  if (typeof o.theme !== 'string') o.theme = 'dark';
  if (typeof o.tutorialDone !== 'boolean') o.tutorialDone = false;
  if (typeof o.merchRevenue !== 'number') o.merchRevenue = 0;
  if (o.weeklyChallenge === undefined) o.weeklyChallenge = null;
  if (o.division === undefined) o.division = 1;
  if (o.prevCupChamp === undefined) o.prevCupChamp = null;
  if (o.superCupPending === undefined) o.superCupPending = false;
  if (o.lastUndo === undefined) o.lastUndo = null;
  if (o.challenges === undefined) o.challenges = [];
  if (o.notifLast === undefined) o.notifLast = 0;
  if (o.country === undefined) o.country = null;
  if (o.leagueId === undefined) o.leagueId = null;
  if (o.leagueName === undefined) o.leagueName = null;
  if (o.leagueRounds === undefined) o.leagueRounds = 14;
  if (!o.world || typeof o.world !== 'object') o.world = {};
  Object.keys(o.world).forEach((k) => { const w = o.world[k]; if (w && Array.isArray(w.squad)) w.squad = w.squad.map(normalizePlayer); });
  migrateLeagueExpansion(o);
  for (let i = 1; i < (o.teams || []).length; i++) {
    const t = o.teams[i];
    if (!t) continue;
    if (!Array.isArray(t.squad) || !t.squad.length) {
      const sq = genClubSquad(t.name, t.strength, { country: o.country || '', league: o.leagueName || '', teamIdx: i, c1: t.c1, c2: t.c2 });
      t.squad = sq.squad; t.cash = sq.cash;
      if (!FORMATIONS[t.formation]) t.formation = i % 2 ? '4-3-3' : '4-4-2';
      t.lineup = aiPickLineup(t).ids;
    } else {
      t.squad = t.squad.map(normalizePlayer);
      t.squad.forEach((p) => { p.clubIdx = i; delete p.wClub; });
    }
    if (t.cash == null) t.cash = clubBudgetFor(t.name, t.strength || 75, o.leagueId);
    if (!FORMATIONS[t.formation]) t.formation = '4-4-2';
  }
  if (o.marketWorldVersion === undefined) o.marketWorldVersion = 2;
  if ((o.marketWorldVersion || 0) < 3) {
    const prevS = S;
    try { S = o; ensureCareerWorld(); } catch (e) {}
    finally { S = prevS; }
  }
  // v29: categorias de base, olheiros e coletiva de imprensa
  if (!Array.isArray(o.youth)) o.youth = [];
  o.youth = o.youth.filter((p) => p && typeof p === 'object').map(normalizePlayer);
  if (o.youthInitSeason === undefined) o.youthInitSeason = null;
  if (o.youthReport === undefined) o.youthReport = null;
  if (o.youthPeneiraRound === undefined) o.youthPeneiraRound = null;
  if (o.youthPeneiraSeason === undefined) o.youthPeneiraSeason = null;
  if (typeof o.youthPromoted !== 'number') o.youthPromoted = 0;
  if (!Array.isArray(o.scoutMissions)) o.scoutMissions = [];
  if (!Array.isArray(o.scoutReports)) o.scoutReports = [];
  if (typeof o.scoutDone !== 'number') o.scoutDone = 0;
  if (o.press === undefined) o.press = null;
  if (typeof o.pressDone !== 'number') o.pressDone = 0;
  // v30: torcida e sócios, central de patrocínios e foco tático da semana
  if (!o.fans || typeof o.fans !== 'object') o.fans = { plan: null, members: 0, campaignRound: -99, total: 0, campaigns: 0, history: [], lastWeek: null };
  if (!o.sponsors || typeof o.sponsors !== 'object') o.sponsors = { master: null, kit: null, ct: null };
  ['master', 'kit', 'ct'].forEach((k) => { if (o.sponsors[k] === undefined) o.sponsors[k] = null; });
  if (o.weekPrep === undefined) o.weekPrep = null;
  if (!Array.isArray(o.sponsorOffers)) o.sponsorOffers = [];
  if (typeof o.sponsorOffersSeason !== 'number') o.sponsorOffersSeason = 0;
  // v31: vestiário e liderança, rivalidades e análise de adversário
  if (!o.dressing || typeof o.dressing !== 'object') o.dressing = { cohesion: 60, leaders: [], conflicts: [], talks: 0, lastTalkRound: -1, classicWins: 0 };
  if (!Array.isArray(o.dressing.leaders)) o.dressing.leaders = [];
  if (!Array.isArray(o.dressing.conflicts)) o.dressing.conflicts = [];
  if (typeof o.dressing.cohesion !== 'number') o.dressing.cohesion = 60;
  if (typeof o.dressing.lastTalkRound !== 'number') o.dressing.lastTalkRound = -1;
  if (typeof o.dressing.talks !== 'number') o.dressing.talks = 0;
  if (typeof o.dressing.classicWins !== 'number') o.dressing.classicWins = 0;
  if (!o.rivalries || typeof o.rivalries !== 'object') o.rivalries = {};
  if (o.oppStudy === undefined) o.oppStudy = null;
  if (typeof o.classicWins !== 'number') o.classicWins = 0;
  if (typeof o.oppStudies !== 'number') o.oppStudies = 0;
  // v32: contratos, academia e finanças
  if (!o.contracts || typeof o.contracts !== 'object') o.contracts = { renewals: 0, releases: 0, lastRenewRound: -1 };
  if (typeof o.contracts.renewals !== 'number') o.contracts.renewals = 0;
  if (typeof o.contracts.releases !== 'number') o.contracts.releases = 0;
  if (typeof o.contracts.lastRenewRound !== 'number') o.contracts.lastRenewRound = -1;
  if (!o.academy || typeof o.academy !== 'object') o.academy = { level: 1, trained: 0, promoted: 0, lastPromoRound: -1, budget: 0, gems: 0 };
  if (typeof o.academy.level !== 'number') o.academy.level = 1;
  if (typeof o.academy.trained !== 'number') o.academy.trained = 0;
  if (typeof o.academy.promoted !== 'number') o.academy.promoted = 0;
  if (typeof o.academy.lastPromoRound !== 'number') o.academy.lastPromoRound = -1;
  if (typeof o.academy.budget !== 'number') o.academy.budget = 0;
  if (typeof o.academy.gems !== 'number') o.academy.gems = 0;
  if (!o.medical || typeof o.medical !== 'object') o.medical = { injuryRisk: 30, rehabProgress: 0, medicalBudget: 0, injuryHistory: 0 };
  if (typeof o.medical.injuryRisk !== 'number') o.medical.injuryRisk = 30;
  if (typeof o.medical.rehabProgress !== 'number') o.medical.rehabProgress = 0;
  if (typeof o.medical.medicalBudget !== 'number') o.medical.medicalBudget = 0;
  if (typeof o.medical.injuryHistory !== 'number') o.medical.injuryHistory = 0;
  if (!o.finance || typeof o.finance !== 'object') o.finance = { ledger: [], debt: 0, creditRating: 60, budget: 0, interest: 0, revenue: 0, expenses: 0 };
  if (!Array.isArray(o.finance.ledger)) o.finance.ledger = [];
  if (typeof o.finance.debt !== 'number') o.finance.debt = 0;
  if (typeof o.finance.creditRating !== 'number') o.finance.creditRating = 60;
  if (typeof o.finance.budget !== 'number') o.finance.budget = 0;
  if (typeof o.finance.interest !== 'number') o.finance.interest = 0;
  if (typeof o.finance.revenue !== 'number') o.finance.revenue = 0;
  if (typeof o.finance.expenses !== 'number') o.finance.expenses = 0;
  // v35: sistemas aprofundados de torcida, patrocínios e vestiário
  if (!o.fans || typeof o.fans !== 'object') o.fans = { plan: null, members: 0, campaignRound: -99, total: 0, campaigns: 0, history: [], lastWeek: null, engagement: 50, seasonTickets: 0, churn: 0, merchRevenue: 0, lastMilestone: 0, happinessHistory: [] };
  if (typeof o.fans.engagement !== 'number') o.fans.engagement = 50;
  if (typeof o.fans.seasonTickets !== 'number') o.fans.seasonTickets = 0;
  if (typeof o.fans.churn !== 'number') o.fans.churn = 0;
  if (typeof o.fans.merchRevenue !== 'number') o.fans.merchRevenue = 0;
  if (typeof o.fans.lastMilestone !== 'number') o.fans.lastMilestone = 0;
  if (!Array.isArray(o.fans.happinessHistory)) o.fans.happinessHistory = [];
  if (!o.sponsors || typeof o.sponsors !== 'object') o.sponsors = { master: null, kit: null, ct: null };
  ['master', 'kit', 'ct'].forEach((k) => { if (o.sponsors[k] === undefined) o.sponsors[k] = null; });
  if (!o.sponsors.meta || typeof o.sponsors.meta !== 'object') o.sponsors.meta = { satisfaction: 60, reputation: 50, renewals: 0, lost: 0, bonusPaid: 0, earlyTerminations: 0, lastTick: -1 };
  const _sp = o.sponsors.meta;
  if (typeof _sp.satisfaction !== 'number') _sp.satisfaction = 60;
  if (typeof _sp.reputation !== 'number') _sp.reputation = 50;
  if (typeof _sp.renewals !== 'number') _sp.renewals = 0;
  if (typeof _sp.lost !== 'number') _sp.lost = 0;
  if (typeof _sp.bonusPaid !== 'number') _sp.bonusPaid = 0;
  if (typeof _sp.earlyTerminations !== 'number') _sp.earlyTerminations = 0;
  if (typeof _sp.lastTick !== 'number') _sp.lastTick = -1;
  if (!o.dressing || typeof o.dressing !== 'object') o.dressing = { cohesion: 60, leaders: [], conflicts: [], talks: 0, lastTalkRound: -1, classicWins: 0, cohesionHistory: [], moraleEvents: 0, lastConflictRound: -1, talksThisSeason: 0, transferRequests: 0 };
  if (!Array.isArray(o.dressing.leaders)) o.dressing.leaders = [];
  if (!Array.isArray(o.dressing.conflicts)) o.dressing.conflicts = [];
  if (typeof o.dressing.cohesion !== 'number') o.dressing.cohesion = 60;
  if (typeof o.dressing.lastTalkRound !== 'number') o.dressing.lastTalkRound = -1;
  if (typeof o.dressing.talks !== 'number') o.dressing.talks = 0;
  if (typeof o.dressing.classicWins !== 'number') o.dressing.classicWins = 0;
  if (!Array.isArray(o.dressing.cohesionHistory)) o.dressing.cohesionHistory = [];
  if (typeof o.dressing.moraleEvents !== 'number') o.dressing.moraleEvents = 0;
  if (typeof o.dressing.lastConflictRound !== 'number') o.dressing.lastConflictRound = -1;
  if (typeof o.dressing.talksThisSeason !== 'number') o.dressing.talksThisSeason = 0;
  if (typeof o.dressing.transferRequests !== 'number') o.dressing.transferRequests = 0;
  relinkPlayers(o);
  return o;
}
function setRaw(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
function delRaw(k) { try { localStorage.removeItem(k); } catch (e) {} }
function saveCareer(showMsg) {
  if (!S) return false;
  // Durante a partida ao vivo o estado já sofreu efeitos parciais (lesão, cartão);
  // salvar agora gravaria meia partida. O save volta no finishMatch (M.ended).
  if (typeof M !== 'undefined' && M && !M.ended) return false;
  S.savedAt = Date.now();
  S.slot = S.slot || 1;
  let raw = '';
  try { raw = JSON.stringify(S); } catch (e) { toast('Não foi possível salvar neste navegador.'); return false; }
  // A cópia de segurança fica em chave separada e NUNCA bloqueia o save principal.
  const prevRaw = readSlotRaw(S.slot);
  if (!setRaw(slotKey(S.slot), raw)) {
    // Espaço cheio: libera cópias de segurança para abrir espaço e tenta de novo.
    delRaw(bakKey(S.slot)); delRaw(bakKey(S.slot) + '_at');
    if (!setRaw(slotKey(S.slot), raw)) {
      for (let n = 1; n <= 3; n++) { if (n !== S.slot) { delRaw(bakKey(n)); delRaw(bakKey(n) + '_at'); } }
      if (!setRaw(slotKey(S.slot), raw)) { toast('Não foi possível salvar neste navegador.'); return false; }
    }
  }
  // Só agora, e sem poder quebrar o save: guarda uma cópia do save anterior a cada 2 minutos.
  try {
    const bakAt = +(localStorage.getItem(bakKey(S.slot) + '_at') || 0);
    if (prevRaw && Date.now() - bakAt > 120000) {
      if (setRaw(bakKey(S.slot), prevRaw)) setRaw(bakKey(S.slot) + '_at', String(Date.now()));
    }
  } catch (e) {}
  if (showMsg) toast('Carreira salva no espaço ' + S.slot + '!');
  return true;
}
function snapshotUndo(label) {
  // Recurso de desfazer removido a pedido: não guarda mais cópias do save.
  return;
}
function undoLast() {
  if (!S || !S.lastUndo || !S.lastUndo.data) { toast('Nada para desfazer.'); return; }
  if (Date.now() - S.lastUndo.at > 120000) { toast('Tempo para desfazer expirou.'); S.lastUndo = null; render(); return; }
  const slot = S.slot;
  const theme = S.theme;
  S = hydrate(S.lastUndo.data);
  S.slot = slot; S.theme = theme;
  applyTheme(S.theme || 'dark');
  ensureCareerWorld(); ensureLineup(); ensureRoles(); syncPlan();
  S.lastUndo = null;
  saveCareer(false);
  toast('Ação desfeita.');
  render();
}
function saveToSlot(n) {
  if (!S) return;
  S.slot = n;
  if (saveCareer(true)) { ui.slot = n; render(); }
}
function loadSlot(n) {
  const o = readSlot(n);
  if (!o) { toast('Espaço vazio.'); return false; }
  S = hydrate(o); ui.slot = n;
  applyTheme(S.theme || 'dark');
  ensureWeeklyChallenge(); ensureCareerChallenges();
  ensureCareerWorld();
  ensureLineup(); ensureRoles(); syncPlan();
  go('home');
  toast('Carreira carregada.');
  if (S && S.leagueCode && sfcToken()) {
    try { sfcConnectWs(); } catch (e) {}
    sfcPullLeagueState();
  }
  return true;
}
function continueCareer() { return loadSlot(ui.slot || 1); }
function deleteSlot(n) { try { localStorage.removeItem(slotKey(n)); localStorage.removeItem(bakKey(n)); localStorage.removeItem(bakKey(n) + '_at'); } catch (e) {} toast('Espaço ' + n + ' apagado.'); render(); }
function exportSaveString() { if (!S) return ''; S.savedAt = Date.now(); return JSON.stringify(S); }
function importSaveString(text, slot) {
  let o = null;
  try { o = parseSave(String(text || '').trim()); } catch (e) { o = null; }
  if (!o) { toast('Backup inválido: não foi possível ler os dados.'); return false; }
  try { o.slot = slot; localStorage.setItem(slotKey(slot), JSON.stringify(o)); } catch (e) { toast('Sem espaço para salvar neste navegador.'); return false; }
  toast('Backup importado para o espaço ' + slot + '.');
  return true;
}
function mail(from, subject, body, read, opts) {
  if (!S) return null;
  opts = opts || {};
  const m = { id: uid('m'), from, subject, body, round: S.round + 1, read: !!read, link: opts.link || null, choices: opts.choices || null, done: false };
  S.inbox.unshift(m);
  if (S.inbox.length > 50) S.inbox.length = 50;
  return m;
}

// ===== Conquistas =====
const ACHS = [
  { id: 'primeiro_jogo', label: 'Estreia', desc: 'Dirija sua primeira partida.' },
  { id: 'primeira_vitoria', label: 'Primeira vitória', desc: 'Ganhe a primeira partida como técnico.' },
  { id: 'liga', label: 'Campeão', desc: 'Ganhe o campeonato.' },
  { id: 'copa', label: 'Campeão da Copa', desc: 'Ganhe a Copa.' },
  { id: 'dobradinha', label: 'Dobradinha', desc: 'Ganhe campeonato e Copa na mesma temporada.' },
  { id: 'rep70', label: 'Técnico respeitado', desc: 'Chegue a 70 de reputação.' },
  { id: 'rep85', label: 'Nome de peso', desc: 'Chegue a 85 de reputação.' },
  { id: 'invicto5', label: 'Sequência invicta', desc: 'Fique 5 partidas sem perder.' },
  { id: 'goleada', label: 'Show da equipe', desc: 'Vença uma partida por 4 gols ou mais de diferença.' },
  { id: 'estabilidade', label: 'Projeto de longo prazo', desc: 'Complete 3 temporadas no mesmo clube.' },
  { id: 'janela', label: 'Olho no mercado', desc: 'Conclua uma contratação.' },
  { id: 'cacador', label: 'Caçador de missões', desc: 'Cumpra 5 missões semanais.' },
  { id: 'nota_gala', label: 'Nota de gala', desc: 'Tenha um jogador com nota 9,0 ou mais em uma partida.' },
  { id: 'fiel_clube', label: 'Fiel ao clube', desc: 'Atinga 7 dias seguidos de bônus diário.' },
  { id: 'joia_base', label: 'Joia da base', desc: 'Promova um jovem da base ao time profissional.' },
  { id: 'formador', label: 'Formador de craques', desc: 'Promova 3 jovens da base.' },
  { id: 'olheiro_1', label: 'Olho de águia', desc: 'Conclua uma missão de olheiro.' },
  { id: 'olheiro_5', label: 'Rede de olheiros', desc: 'Conclua 5 missões de olheiro.' },
  { id: 'imprensa', label: 'Amigo da imprensa', desc: 'Atenda 10 coletivas de imprensa.' },
  { id: 'socios', label: 'Torcida apaixonada', desc: 'Chegue a 5.000 sócios-torcedores.' },
  { id: 'patrocinio', label: 'Casa cheia de patrocínio', desc: 'Assine um patrocínio master.' },
  { id: 'marketing', label: 'Marketing de rua', desc: 'Faça 5 campanhas de marketing.' },
  { id: 'foco_tatico', label: 'Estudo do jogo', desc: 'Vença uma partida usando um foco tático da semana.' },
  { id: 'vestiario', label: 'Vestiário unido', desc: 'Chegue a 85 de coesão no vestiário.' },
  { id: 'vestiario_max', label: 'Vestiário perfeito', desc: 'Chegue a 90 de coesão no vestiário.' },
  { id: 'classico', label: 'Senhor dos clássicos', desc: 'Vença 3 clássicos na carreira.' },
  { id: 'estudo_rival', label: 'Estudioso', desc: 'Estude o adversário antes de 5 partidas.' },
  { id: 'goleador', label: 'Goleador', desc: 'Marque 50 gols em uma temporada.' },
  { id: 'defesa_forte', label: 'Defesa de aço', desc: 'Fique 10 partidas sem sofrer gol na carreira.' },
  { id: 'mercado_livre', label: 'Mercado livre', desc: 'Faça 10 contratações na carreira.' },
  { id: 'venda_lucro', label: 'Negociante', desc: 'Venda um jogador por mais do que pagou.' },
  { id: 'treino_completo', label: 'CT completo', desc: 'Melhore todas as instalações do clube ao nível máximo.' },
  { id: 'carreira_longa', label: 'Lenda', desc: 'Complete 10 temporadas no mesmo clube.' },
  { id: 'sem_derrota', label: 'Imbatível', desc: 'Complete uma temporada sem perder.' },
  { id: 'top4', label: 'Top 4', desc: 'Termine uma temporada entre os 4 primeiros.' },
  { id: 'copa_final', label: 'Finalista', desc: 'Chegue à final da Copa.' },
  { id: 'invicto10', label: 'Muralha de ferro', desc: 'Fique 10 partidas sem perder.' },
  { id: 'goleada5', label: 'Atropelo', desc: 'Vença uma partida por 5 gols ou mais de diferença.' },
  { id: 'muralha_career', label: 'Goleiro lendário', desc: 'Fique 10 partidas sem sofrer gol na carreira (acumulado).' },
  { id: 'artilheiro100', label: 'Artilheiro lendário', desc: 'Marque 100 gols na carreira.' },
  { id: 'veterano', label: 'Veterano', desc: 'Complete 5 temporadas no mesmo clube.' },
  { id: 'milionario', label: 'Milionário', desc: 'Tenha mais de 50 milhões em caixa.' },
  { id: 'reputacao_max', label: 'Lenda do futebol', desc: 'Chegue a 95 de reputação.' },
  { id: 'treinador_lenda', label: 'Treinador lendário', desc: 'Complete 20 temporadas no mesmo clube.' },
  { id: 'elenco_forte', label: 'Elenco de elite', desc: 'Tenha um elenco com média de 80 ou mais.' },
  { id: 'sequencia_vitorias', label: 'Em chamas', desc: 'Vença 5 partidas seguidas.' },
  { id: 'nivel_25', label: 'Técnico experiente', desc: 'Chegue ao nível 25 como técnico.' },
  { id: 'nivel_50', label: 'Mestre tático', desc: 'Chegue ao nível 50 como técnico.' },
  { id: 'clean5_season', label: 'Muralha da temporada', desc: 'Fique 5 partidas sem sofrer gol em uma temporada.' },
  { id: 'vitorias_10_temporada', label: 'Campanha forte', desc: 'Vença 10 partidas em uma temporada.' },
  { id: 'gols_30_temporada', label: 'Ataque devastador', desc: 'Marque 30 gols em uma temporada.' },
  { id: 'forma_perfeita', label: 'Forma perfeita', desc: 'Vença 5 partidas seguidas sem sofrer gol.' },
  { id: 'invicto_15', label: 'Muralha de ferro', desc: 'Fique 15 partidas seguidas sem perder.' },
  { id: 'sequencia_3', label: 'Embalado', desc: 'Vença 3 partidas seguidas.' },
  { id: 'goleada_3', label: 'Goleada sólida', desc: 'Vença uma partida por 3 gols ou mais de diferença.' },
  { id: 'clean_streak_3', label: 'Muralha em sequência', desc: 'Fique 3 partidas seguidas sem sofrer gol.' },
  { id: 'clean_streak_5', label: 'Muralha impenetrável', desc: 'Fique 5 partidas seguidas sem sofrer gol.' },
  { id: '10_vitorias_career', label: 'Primeira dezena', desc: 'Some 10 vitórias como técnico na carreira.' },
  { id: '50_vitorias_career', label: 'Meio centenário', desc: 'Some 50 vitórias como técnico na carreira.' },
  { id: 'reputacao_75', label: 'Técnico de renome', desc: 'Chegue a 75 de reputação.' },
  { id: 'board_90', label: 'Diretoria satisfeita', desc: 'Chegue a 90 de confiança da diretoria.' },
  { id: 'caixa_10mi', label: 'Cofre cheio', desc: 'Tenha mais de 10 milhões em caixa.' },
  { id: 'elenco_75', label: 'Elenco competitivo', desc: 'Tenha um elenco com média de 75 ou mais.' },
  { id: 'gols_50_career', label: 'Artilheiro em ascensão', desc: 'Marque 50 gols na carreira.' },
  { id: 'clean_25_career', label: 'Goleiro seguro', desc: 'Fique 25 partidas sem sofrer gol na carreira.' },
  { id: 'segunda_temporada', label: 'Segunda temporada', desc: 'Dispute uma segunda temporada no mesmo clube.' },
  { id: 'hat_trick', label: 'Hat-trick', desc: 'Tenha um jogador marcando 3 gols na mesma partida.' },
];
function unlockAch(id) {
  if (!S.ach) S.ach = [];
  if (S.ach.some((a) => a.id === id)) return;
  const d = ACHS.find((a) => a.id === id);
  S.ach.push({ id, season: S.season, club: myClub().name });
  toast('🏆 Conquista: ' + (d ? d.label : id));
}

// ===== Metas extras de carreira =====
const METAS = [
  { id: 'clean3', scope: 'season', icon: '🧤', name: 'Muralha', desc: 'Termine 3 partidas da temporada sem sofrer gol.', target: 3, reward: { rep: 1, board: 3, cash: 500000 } },
  { id: 'streak3', scope: 'season', icon: '🔥', name: 'Embalo', desc: 'Vença 3 partidas seguidas na temporada.', target: 3, reward: { rep: 2, board: 3, cash: 600000 } },
  { id: 'rout2', scope: 'season', icon: '💥', name: 'Goleadas', desc: 'Vença 2 partidas da temporada por 3 gols ou mais de diferença.', target: 2, reward: { rep: 1, board: 2, cash: 400000 } },
  { id: 'cupsemi', scope: 'season', icon: 'trophy', name: 'Semi da Copa', desc: 'Leve o time à semifinal da Copa.', target: 1, reward: { rep: 2, board: 4, cash: 600000 } },
  { id: 'pos4', scope: 'season', icon: '💹', name: 'Contas em dia', desc: 'Feche 4 semanas seguidas com saldo semanal positivo.', target: 4, reward: { rep: 1, board: 4, cash: 300000 } },
  { id: 'youth5', scope: 'season', icon: 'seed', name: 'Aposta na base', desc: 'Dê 5 partidas na temporada a um jogador de 20 anos ou menos.', target: 5, reward: { rep: 2, board: 2, cash: 300000 } },
  { id: 'deals3', scope: 'season', icon: 'swap', name: 'Mercado ativo', desc: 'Conclua 3 negociações na temporada (compra, venda, troca ou empréstimo).', target: 3, reward: { rep: 1, board: 2, cash: 300000 } },
  { id: 'c_wins25', scope: 'career', icon: 'medal', name: '25 vitórias', desc: 'Some 25 vitórias como técnico na carreira.', target: 25, reward: { rep: 3, board: 4, cash: 1000000 } },
  { id: 'c_unbeaten10', scope: 'career', icon: '🛡️', name: '10 jogos invicto', desc: 'Fique 10 partidas seguidas sem perder.', target: 10, reward: { rep: 3, board: 3, cash: 800000 } },
  { id: 'c_rep60', scope: 'career', icon: '⭐', name: 'Reputação 60', desc: 'Chegue a 60 de reputação como técnico.', target: 60, reward: { rep: 3, board: 2, cash: 500000 } },
  { id: 'c_seasons3', scope: 'career', icon: 'cal', name: 'Projeto de 3 temporadas', desc: 'Complete 3 temporadas na carreira.', target: 3, reward: { rep: 3, board: 4, cash: 1200000 } },
  { id: 'c_cup', scope: 'career', icon: 'trophy', name: 'Campeão da Copa', desc: 'Conquiste a Copa.', target: 1, reward: { rep: 4, board: 5, cash: 1500000 } },
  { id: 'c_league', scope: 'career', icon: '👑', name: 'Campeão do campeonato', desc: 'Conquiste o campeonato.', target: 1, reward: { rep: 5, board: 6, cash: 2000000 } },
];
// ===== Árvore de habilidades do técnico =====
const SKILL_BRANCHES = [
  { key: 'finance', name: 'Financeiro', icon: 'money', nodes: ['Patrocínios', 'Bilheteria', 'Salários', 'Vendas', 'Fundo de reserva'], effect: (lv) => (lv ? `Receitas da semana +${lv * 10}% (máximo +50%).` : 'Sem bônus por enquanto: cada etapa soma +10% de receita, até +50%.') },
  { key: 'medical', name: 'Departamento Médico', icon: '🩺', nodes: ['Fisioterapia', 'Prevenção', 'Recuperação', 'Dieta e sono', 'Clínica de ponta'], effect: (lv) => (lv ? `Risco de lesão -${lv * 4}% no treino e -${lv * 3}% na partida; recuperação +${lv * 5}% por semana.` : 'Sem bônus por enquanto: cada etapa reduz o risco de lesão e acelera a recuperação.') },
  { key: 'training', name: 'Treino', icon: '🏋️', nodes: ['Técnico', 'Físico', 'Jovens', 'Tático', 'Elite'], effect: (lv) => (lv ? `Chance de evolução no treino +${lv * 25}% (máximo +125%).` : 'Sem bônus por enquanto: cada etapa soma +25% na chance de evolução no treino.') },
  { key: 'squad', name: 'Gestão de Elenco', icon: 'users', nodes: ['Vestiário', 'Rotação', 'Liderança', 'Análise', 'Visão'], effect: (lv) => (lv ? `Força da equipe no jogo +${(lv * 1.5).toFixed(1).replace('.', ',')}% (máximo +7,5%).` : 'Sem bônus por enquanto: cada etapa soma +1,5% de força no jogo, até +7,5%.') },
];
function skillBranch(key) { return SKILL_BRANCHES.find((b) => b.key === key); }
function coachLevelReq(L) { return Math.round(60 * (1 + 0.18 * ((L || 1) - 1))); }
function coachSkillLevel(branch) { if (!S || !S.coachSkills) return 0; const v = S.coachSkills[branch]; return typeof v === 'number' ? clamp(v, 0, 5) : 0; }
function awardCoachXp(amount, matchKey) {
  if (!S) return null;
  if (matchKey) {
    if (!Array.isArray(S.coachXpGranted)) S.coachXpGranted = [];
    if (S.coachXpGranted.includes(matchKey)) return null;
  }
  if (typeof S.coachLevel !== 'number' || S.coachLevel < 1) S.coachLevel = 1;
  if (S.coachLevel > 200) S.coachLevel = 200;
  if (typeof S.coachXp !== 'number' || S.coachXp < 0) S.coachXp = 0;
  if (typeof S.coachPoints !== 'number' || S.coachPoints < 0) S.coachPoints = 0;
  const beforeLevel = S.coachLevel;
  const beforeXp = S.coachXp;
  let levelsGained = 0, pointsGained = 0;
  let remaining = S.coachXp + (amount || 0);
  if (S.coachLevel >= 200) {
    S.coachXp = 0;
  } else {
    while (S.coachLevel < 200) {
      const req = coachLevelReq(S.coachLevel);
      if (remaining >= req) { remaining -= req; S.coachLevel++; levelsGained++; pointsGained++; S.coachPoints = (S.coachPoints || 0) + 1; }
      else break;
    }
    S.coachXp = remaining;
  }
  if (matchKey) { S.coachXpGranted.push(matchKey); if (S.coachXpGranted.length > 80) S.coachXpGranted = S.coachXpGranted.slice(-80); }
  return { amount: amount || 0, beforeLevel, afterLevel: S.coachLevel, beforeXp, afterXp: S.coachXp, levelsGained, pointsGained, maxed: S.coachLevel >= 200 };
}

function ensureMetaState(o) {
  o = o || S; if (!o) return;
  if (!o.metas || typeof o.metas !== 'object') o.metas = { claimed: {} };
  if (!o.metas.claimed || typeof o.metas.claimed !== 'object') o.metas.claimed = {};
  if (!o.track || typeof o.track !== 'object') o.track = {};
  ['posWeeks', 'bestPosWeeks', 'deals', 'bestUnbeaten'].forEach((k) => { if (typeof o.track[k] !== 'number' || !isFinite(o.track[k])) o.track[k] = 0; });
}
const WEEKLY_CHALLENGES = [
  { id: 'wc_wins2', name: 'Vitória da semana', desc: 'Vença a partida desta semana.', target: 1, reward: { cash: 400000, rep: 1 }, check: (ctx) => ctx.winsWeek },
  { id: 'wc_clean', name: 'Muralha', desc: 'Não sofra gol na próxima partida.', target: 1, reward: { cash: 300000, rep: 1 }, check: (ctx) => ctx.cleanWeek ? 1 : 0 },
  { id: 'wc_goals3', name: 'Artilheiro', desc: 'Marque 3 gols na próxima partida.', target: 3, reward: { cash: 350000, rep: 1 }, check: (ctx) => ctx.goalsWeek },
  { id: 'wc_pos4', name: 'Top 4', desc: 'Fique entre os 4 primeiros ao fim da rodada.', target: 1, reward: { cash: 500000, rep: 2 }, check: (ctx) => ctx.top4 ? 1 : 0 },
];
const CAREER_CHALLENGES = [
  { id: 'cc_unbeaten5', icon: '🛡️', name: 'Invicto', desc: 'Fique 5 partidas seguidas sem perder.', target: 5, reward: { cash: 1000000, rep: 3, points: 1 } },
  { id: 'cc_young3', icon: 'seed', name: 'Aposta na base', desc: 'Promova 3 jovens da base.', target: 3, reward: { cash: 600000, rep: 2, points: 1 } },
  { id: 'cc_title', icon: 'trophy', name: 'Campeão', desc: 'Seja campeão do campeonato.', target: 1, reward: { cash: 2000000, rep: 5, points: 2 } },
  { id: 'cc_clean5', icon: '🧤', name: 'Muralha total', desc: 'Termine 5 partidas da temporada sem sofrer gol.', target: 5, reward: { cash: 800000, rep: 2, points: 1 } },
  { id: 'cc_rep75', icon: '⭐', name: 'Nome de peso', desc: 'Chegue a 75 de reputação.', target: 75, reward: { cash: 500000, rep: 0, points: 2 } },
];
function ensureWeeklyChallenge() {
  if (!S) return;
  if (S.weeklyChallenge && S.weeklyChallenge.id === 'wc_wins2' && S.weeklyChallenge.target > 1) { S.weeklyChallenge.target = 1; S.weeklyChallenge.name = 'Vitória da semana'; S.weeklyChallenge.desc = 'Vença a partida desta semana.'; }
  if (!S.weeklyChallenge || S.weeklyChallenge.round !== S.round) {
    const c = WEEKLY_CHALLENGES[randi(0, WEEKLY_CHALLENGES.length - 1)];
    S.weeklyChallenge = { id: c.id, name: c.name, desc: c.desc, target: c.target, progress: 0, reward: c.reward, round: S.round, done: false, claimed: false };
  }
}
function ensureCareerChallenges() {
  if (!S) return;
  if (!Array.isArray(S.challenges) || !S.challenges.length) {
    S.challenges = CAREER_CHALLENGES.map((c) => ({ id: c.id, name: c.name, icon: c.icon, desc: c.desc, target: c.target, progress: 0, reward: c.reward, done: false, claimed: false }));
  }
}
function updateChallengeProgress() {
  if (!S || !Array.isArray(S.challenges)) return;
  const r = S.coachRecord || {};
  const ctx = (typeof metaContext === 'function') ? metaContext() : {};
  S.challenges.forEach((ch) => {
    if (ch.claimed) return;
    let prog = ch.progress || 0;
    if (ch.id === 'cc_unbeaten5') prog = Math.max(prog, S.unbeaten || 0);
    else if (ch.id === 'cc_young3') prog = Math.max(prog, S.squad.filter((p) => p.age <= 20).length >= 3 ? 3 : S.squad.filter((p) => p.age <= 20).length);
    else if (ch.id === 'cc_title') prog = Math.max(prog, (r.leagueTitles || 0) > 0 ? 1 : 0);
    else if (ch.id === 'cc_clean5') prog = Math.max(prog, ctx.clean || 0);
    else if (ch.id === 'cc_rep75') prog = Math.max(prog, S.rep || 0);
    ch.progress = Math.min(prog, ch.target);
    if (ch.progress >= ch.target) ch.done = true;
  });
}
function claimChallenge(id) {
  if (!S || !Array.isArray(S.challenges)) return;
  const ch = S.challenges.find((x) => x.id === id);
  if (!ch || !ch.done || ch.claimed) return;
  const reward = ch.reward || {};
  if (reward.cash) { fin('Desafio: ' + ch.name, reward.cash, 'premio'); }
  if (reward.rep) S.rep = clamp(S.rep + reward.rep, 5, 100);
  if (reward.points) S.coachPoints = (S.coachPoints || 0) + reward.points;
  ch.claimed = true;
  saveCareer(false);
  toast('Desafio concluído: ' + ch.name + '!');
  render();
}
function resetSeasonTrack() { ensureMetaState(); if (!S.track) return; S.track.posWeeks = 0; S.track.bestPosWeeks = 0; S.track.deals = 0; S.seasonWins = 0; S.seasonGoals = 0; S.seasonCleanSheets = 0; S.seasonLosses = 0; S.seasonDraws = 0; S.seasonHomeWins = 0; S.seasonAwayWins = 0; S.seasonGoleadas = 0; S.seasonBestRating = 0; S.seasonBestPossession = 0; S.seasonRedCards = 0; S.seasonBestCleanStreak = 0; S.recentForm = []; }
function trackDeal() { ensureMetaState(); S.track.deals = (S.track.deals || 0) + 1; }
function metaKey(m) { return m.scope === 'season' ? m.id + '_s' + S.season : m.id; }
function userMatchLog() {
  const out = [];
  if (!S) return out;
  const sched = S.schedule || [];
  const n = Math.min(S.round || 0, sched.length);
  for (let w = 0; w < n; w++) {
    const ev = sched[w]; if (!ev) continue;
    const cupObj = ev.c === 'continental' ? (S.continental || {}) : (S.cup || {});
    const arr = ev.c === 'liga' ? (S.resultsByRound || [])[ev.r] : ((cupObj.results) || [])[ev.r];
    if (!Array.isArray(arr)) continue;
    const g = arr.find((x) => x && (x.homeId === 0 || x.awayId === 0));
    if (!g) continue;
    const gf = g.homeId === 0 ? g.hg : g.ag, ga = g.homeId === 0 ? g.ag : g.hg;
    let won = gf > ga, drew = gf === ga, lost = gf < ga;
    if (drew && Array.isArray(g.pen) && g.pen[0] !== g.pen[1]) { const pw = g.homeId === 0 ? g.pen[0] > g.pen[1] : g.pen[1] > g.pen[0]; won = pw; lost = !pw; drew = false; }
    out.push({ w, comp: ev.c, r: ev.r, gf, ga, won, drew, lost });
  }
  return out;
}
function cupSemiReached() {
  const c = S.cup; if (!c) return false;
  if (c.champ === 0) return true;
  if (c.elimPhase != null) return c.elimPhase >= 1;
  return (c.ties || []).slice(1).some((ties) => Array.isArray(ties) && ties.some((x) => x && (x.home === 0 || x.away === 0)));
}
function metaContext() {
  ensureMetaState();
  const log = userMatchLog();
  let run = 0, bestStreak = 0, clean = 0, rout = 0;
  log.forEach((g) => {
    if (g.won) { run++; if (run > bestStreak) bestStreak = run; } else run = 0;
    if (g.ga === 0) clean++;
    if (g.won && g.gf - g.ga >= 3) rout++;
  });
  const u20 = S.squad.filter((p) => p.age <= 20).map((p) => (p.st && p.st.apps) || 0);
  const youth = u20.length ? Math.max.apply(null, u20) : 0;
  const r = S.coachRecord || {};
  return {
    log, clean, rout, bestStreak, cupSemi: cupSemiReached() ? 1 : 0, pos: S.track.bestPosWeeks || 0, youth, deals: S.track.deals || 0,
    wins: r.w || 0, unbeaten: Math.max(S.track.bestUnbeaten || 0, S.unbeaten || 0), rep: S.rep || 0, seasons: r.seasons || 0,
    cupChamp: !!(S.ach || []).some((a) => a.id === 'copa'), leagueChamp: !!(S.ach || []).some((a) => a.id === 'liga'),
  };
}
function metaProgress(m, ctx) {
  ctx = ctx || metaContext();
  switch (m.id) {
    case 'clean3': return ctx.clean;
    case 'streak3': return ctx.bestStreak;
    case 'rout2': return ctx.rout;
    case 'cupsemi': return ctx.cupSemi;
    case 'pos4': return ctx.pos;
    case 'youth5': return ctx.youth;
    case 'deals3': return ctx.deals;
    case 'c_wins25': return ctx.wins;
    case 'c_unbeaten10': return ctx.unbeaten;
    case 'c_rep60': return ctx.rep;
    case 'c_seasons3': return ctx.seasons;
    case 'c_cup': return ctx.cupChamp ? 1 : 0;
    case 'c_league': return ctx.leagueChamp ? 1 : 0;
    default: return 0;
  }
}
function metaStatus(m, ctx) {
  ensureMetaState();
  const key = metaKey(m);
  const claimed = !!(S.metas.claimed[key]);
  const prog = clamp(Math.round(metaProgress(m, ctx)), 0, m.target);
  const done = prog >= m.target;
  return { key, claimed, prog, done, claimable: !claimed && done };
}
function metaRewardText(r) { const p = []; if (r.cash) p.push(money(r.cash)); if (r.rep) p.push('reputação +' + r.rep); if (r.board) p.push('diretoria +' + r.board); p.push('1 ponto de habilidade'); return p.join(' · '); }
function grantMeta(m) {
  ensureMetaState();
  const key = metaKey(m);
  if (S.metas.claimed[key]) return false;
  const r = m.reward;
  S.metas.claimed[key] = { season: S.season, round: S.round };
  if (r.cash) fin('Bônus de meta: ' + m.name, r.cash, 'premio');
  if (r.rep) S.rep = clamp(S.rep + r.rep, 5, 100);
  if (r.board) S.board = Math.round(clamp(S.board + r.board, 5, 100));
  S.coachPoints = (S.coachPoints || 0) + 1;
  mail('Diretoria', `Meta extra cumprida: ${m.name}`, `${m.desc} Recompensa creditada: ${metaRewardText(r)}.${r.rep ? ' Sua reputação subiu para ' + S.rep + '.' : ''}${r.board ? ' A confiança da diretoria está em ' + S.board + '%.' : ''}${r.cash ? ' O bônus de ' + money(r.cash) + ' entrou no extrato como premiação.' : ''}`, true, { link: 'career' });
  toast(`🎯 Meta cumprida: ${m.name}! +${metaRewardText(r)}`);
  return true;
}
function claimMeta(key) {
  ensureMetaState();
  const m = METAS.find((x) => metaKey(x) === key);
  if (!m) return;
  if (S.metas.claimed[key]) { toast('Esta meta já foi resgatada.'); return; }
  const st = metaStatus(m, metaContext());
  if (!st.done) { toast('Meta ainda não cumprida.'); return; }
  grantMeta(m);
  saveCareer(false); render();
}
function readyMetasCount() {
  if (!S || !S.metas) return 0;
  const ctx = metaContext();
  return METAS.filter((m) => metaStatus(m, ctx).claimable).length;
}
function settleSeasonMetas() {
  ensureMetaState();
  const ctx = metaContext();
  const done = METAS.filter((m) => metaStatus(m, ctx).claimable);
  if (!done.length) return 0;
  let total = 0, rep = 0, board = 0;
  const names = [];
  done.forEach((m) => {
    S.metas.claimed[metaKey(m)] = { season: S.season, round: S.round, auto: true };
    const r = m.reward;
    if (r.cash) { fin('Bônus de meta: ' + m.name, r.cash, 'premio'); total += r.cash; }
    if (r.rep) { S.rep = clamp(S.rep + r.rep, 5, 100); rep += r.rep; }
    if (r.board) { S.board = Math.round(clamp(S.board + r.board, 5, 100)); board += r.board; }
    S.coachPoints = (S.coachPoints || 0) + 1;
    names.push(`${m.name} (${metaRewardText(r)})`);
  });
  mail('Diretoria', `${done.length} meta(s) extra(s) pagas no fim da temporada`, `A diretoria quitou as metas extras cumpridas e ainda não resgatadas: ${names.join('; ')}. Total em bônus: ${money(total)}.${rep ? ' Reputação +' + rep + '.' : ''}${board ? ' Confiança da diretoria +' + board + '.' : ''}`, true, { link: 'career' });
  return done.length;
}

// ===== Carreira =====
function syncNcInputs() {
  const n = document.getElementById('nc-name');
  const c = document.getElementById('nc-coach');
  const a = document.getElementById('nc-age');
  const r = document.getElementById('nc-roomcode');
  const rn = document.getElementById('nc-roomname');
  const co = document.getElementById('nc-coach-online');
  if (n) ui.nc.name = n.value;
  if (c) ui.nc.coach = c.value;
  if (a) ui.nc.age = +a.value || 38;
  if (r) ui.nc.roomCode = r.value;
  if (rn) ui.nc.roomName = rn.value;
  if (co) ui.nc.coach = co.value;
}
function startCareer() {
  syncNcInputs();
  const name = (ui.nc.name || '').trim().slice(0, 18) || 'STRITFC27';
  const coach = (ui.nc.coach || '').trim().slice(0, 18) || 'Professor';
  const age = clamp(+ui.nc.age || 38, 25, 70);
  const color = COLORS.find((c) => c.id === ui.nc.color) || COLORS[0];
  const diffKey = DIFFS[ui.nc.diff] ? ui.nc.diff : 'normal';
  const d = DIFFS[diffKey];
  // clube real selecionado no catálogo SFC 26
  const cat = (typeof SFC_CATALOG !== 'undefined') ? SFC_CATALOG : null;
  const country = ui.nc.country;
  const league = cat && country ? (cat[country] || []).find((l) => l.id === ui.nc.leagueId) : null;
  const teamObj = league ? league.teams.find((t) => t.name === ui.nc.teamName) : null;
  const realName = teamObj ? teamObj.name : name;
  const cols = teamObj ? clubColors(teamObj.name) : color;
  const user = { id: 'user', name: realName, abbr: abbrOf(realName), c1: cols.c1, c2: cols.c2, strength: d.strength, isUser: true, formation: '4-4-2', names: genNames() };
  // oponentes: liga completa (pontos corridos) ou 7 clubes no modo reduzido
  const fullLeague = !!(league && useFullLeague(league.id));
  const otherTeams = league ? league.teams.filter((t) => t.name !== realName) : [];
  const pickedOpps = fullLeague ? shuffle(otherTeams.slice()) : shuffle(otherTeams).slice(0, 7);
  const opps = shuffle(pickedOpps.map((t) => {
    const cc = clubColors(t.name);
    const st = (t.players && t.players.length) ? clubStrength(t, d.strength) : clamp(worldClubStrength(t.name, league ? league.id : ''), 60, 90);
    return { id: 'opp_' + Math.random().toString(36).slice(2), name: t.name, abbr: abbrOf(t.name), c1: cc.c1, c2: cc.c2, strength: st, isUser: false, formation: pick(FORM_KEYS), names: genNames(), plan: makeAiPlan() };
  }));
  // se faltarem oponentes, completa com clubes genéricos
  const oppNeed = fullLeague ? ((league && league.teams.length ? league.teams.length - 1 : 19)) : 7;
  while (opps.length < oppNeed) { const o = OPP_CLUBS[opps.length % OPP_CLUBS.length]; opps.push({ ...o, name: fullLeague ? ('Clube ' + (opps.length + 1)) : o.name, isUser: false, formation: pick(FORM_KEYS), names: genNames(), plan: makeAiPlan() }); }
  const formation = '4-4-2';
  const squad = (teamObj && Array.isArray(teamObj.players) && teamObj.players.length) ? genSquadFromCatalog(teamObj, d.strength) : genSquad(d.strength);
  const staff = {}; STAFF_KEYS.forEach((k) => { staff[k] = makeStaff(k, randi(50, 62)); });
  S = {
    version: 4, slot: ui.slot || 1, coach, coachAge: age, clubName: realName, color: color.id, difficulty: diffKey, strength: d.strength,
    country: country || null, leagueId: ui.nc.leagueId || null, leagueName: league ? league.name : null, leagueRounds: fullLeague ? league.rounds : 14, leagueFull: fullLeague, compVersion: 2,
    cash: teamObj ? clubBudgetFor(realName, d.strength, ui.nc.leagueId) : clubBudget(d.strength, realName), stadium: 1, board: 62, objective: 'top4',
    round: 0, season: 1, seasonOver: false, champ: null,
    myClubIdx: 0, teams: [user, ...opps], table: [user, ...opps].map(() => ({ p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0 })),
    fixtures: makeLeagueFixtures(), resultsByRound: [],
    schedule: buildSchedule(), cup: makeCup(), continental: makeContinental(), offers: [], cards: {}, scorers: emptyScorers(),
    squad, lineup: autoLineup(squad, formation), formation,
    plans: defaultPlans(), plan: 'principal', tactics: null, roles: {}, captain: null, takers: { pen: null, fk: null, corner: null }, fit: 55,
    train: { focus: 'fisico', focuses: ['fisico'], intensity: 'media', period: 'manutencao', indiv: [] }, trainedRound: -1, trainReport: null,
    staff, staffMarket: genStaffMarket(), fac: { training: 1, medical: 1, youth: 1, analysis: 1, goleiros: 1 }, works: null,
    finance: { ledger: [], debt: 0, creditRating: 60, budget: 0, interest: 0, revenue: 0, expenses: 0 }, rep: 34, unbeaten: 0,
    fanHappiness: 60, ticketPrice: 100, sponsorDeal: null, bankLoan: 0, favorites: [], gamePlans: {}, theme: readTheme(), tutorialDone: false, merchRevenue: 0,
    dressing: { cohesion: 60, leaders: [], conflicts: [], talks: 0, lastTalkRound: -1, classicWins: 0 }, rivalries: {}, oppStudy: null, classicWins: 0, oppStudies: 0,
    contracts: { renewals: 0, releases: 0, lastRenewRound: -1 }, academy: { level: 1, trained: 0, promoted: 0, lastPromoRound: -1, budget: 0, gems: 0 }, medical: { injuryRisk: 30, rehabProgress: 0, medicalBudget: 0, injuryHistory: 0 },
    weeklyChallenge: null, challenges: [], division: 1, prevCupChamp: null, superCupPending: false, lastUndo: null,
    coachRecord: { seasons: 0, matches: 0, w: 0, d: 0, l: 0, leagueTitles: 0, cupTitles: 0, clubs: [{ name: realName, from: 1, to: null }] },
    history: [], ach: [], jobOffers: [], sacked: false, promises: [], retired: [], seasonSummary: null,
    metas: { claimed: {} }, track: { posWeeks: 0, bestPosWeeks: 0, deals: 0, bestUnbeaten: 0 },
    preMatchTalk: null, streakLosses: 0, promiseStats: { made: 0, kept: 0, broken: 0 },
    coachLevel: 1, coachXp: 0, coachPoints: 0, coachSkills: { finance: 0, medical: 0, training: 0, squad: 0 }, coachXpGranted: [], coachTop3RewardedSeason: 0,
    youth: [], youthInitSeason: null, youthReport: null, youthPeneiraRound: null, youthPeneiraSeason: null, youthPromoted: 0,
    scoutMissions: [], scoutReports: [], scoutDone: 0, press: null, pressDone: 0,
    market: [], inbox: [], goals: {}, lastResult: null, savedAt: Date.now(),
  };
  S.tactics = S.plans.principal;
  applyTheme(S.theme || 'dark');
  if (S.leagueFull) { S.fixtures = makeLeagueFixtures(); S.schedule = buildSchedule(); }
  S.objective = objectiveFor();
  ensureWeeklyChallenge(); ensureCareerChallenges();
  S.world = {}; S.market = []; S.marketWorldVersion = 3;
  ensureAllAiSquads();
  S.market = genMarket();
  ensureLineup(); ensureRoles();
  mail('Diretoria', 'Bem-vindo ao comando!', `${coach}, você é o novo técnico do ${realName}. Objetivo da diretoria: ${objectiveText()}. A janela de transferências está aberta nas duas primeiras semanas.`, false);
  mail('Comissão Técnica', 'Semana de trabalho', 'Monte a escalação, escolha o plano de jogo e organize o treino da semana antes da primeira partida. Confira também a comissão e as instalações em Meu clube.', false);
  saveCareer(false);
  go('home');
  if (ui.nc && ui.nc.online) {
    const joinMode = ui.nc.onlineMode === 'join';
    const roomCode = (ui.nc.roomCode || '').trim().toUpperCase();
    const roomName = (ui.nc.roomName || '').trim().slice(0, 40);
    // Modo online: conecta como convidado e cria/entra em sala
    (async () => {
      try {
        const base = sfcApiBase();
        const apiBase = (base || location.origin).replace(/\/$/, '');
        const r = await fetchWithTimeout(apiBase + '/api/auth/guest', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: coach }) }, SFC_SIM_TIMEOUT);
        const d = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(d.error || r.statusText);
        try { localStorage.setItem('sfc_token', d.token); } catch (e) {}
        try { localStorage.setItem('sfc_api_base', apiBase); } catch (e) {}
        let code = '';
        if (joinMode && roomCode) {
          // Entrar em sala existente
          const jd = await sfcJoinLeague(roomCode);
          code = (jd && jd.league && jd.league.code) ? jd.league.code : roomCode;
        } else {
          // Criar nova sala
          const leagueName = roomName || (S.leagueName || S.clubName || 'Liga Online').slice(0, 40);
          const ld = await sfcCreateLeague(leagueName);
          code = ld.league && ld.league.code ? ld.league.code : '';
        }
        if (code) {
          try { localStorage.setItem('sfc_league', code); } catch (e) {}
          if (S) S.leagueCode = code;
          try { sfcConnectWs(); } catch (e) {}
          try { localStorage.setItem('sfc_team_' + code, realName); } catch (e) {}
          try { await sfcSetTeam(code, realName); } catch (e) { toast('Time indisponível: ' + (e.message || e)); }
          if (joinMode) { try { await sfcPullLeagueState(); } catch (e) {} } else { try { await sfcPushLeagueState(); } catch (e) {} }
          toast(joinMode ? ('Entrou na sala ' + code + '.') : ('Sala online criada: ' + code + '. Compartilhe o código.'));
          render();
        }
      } catch (e) {
        toast('Não foi possível conectar online: ' + (e.message || e));
      }
    })();
  } else if (S && S.leagueCode && sfcToken()) {
    try { localStorage.setItem('sfc_team_' + S.leagueCode, realName); } catch (e) {}
    sfcSetTeam(S.leagueCode, realName).catch(() => {});
    sfcPushLeagueState();
  }
}
function seasonTransition() {
  const notes = [];
  const fac = S.fac;
  const loanOutList = Array.isArray(S.loanOut) ? S.loanOut : [];
  S.squad.concat(loanOutList).forEach((p) => {
    if (!p.loan) ['apps', 'mins', 'goals', 'assists', 'yc', 'rc', 'ratingSum', 'ratingN'].forEach((k) => { p.tot[k] = (p.tot[k] || 0) + (p.st[k] || 0); p.st[k] = 0; });
    p.age++;
    let delta = 0;
    if (p.age <= 21) delta = p.ovr < p.pot ? randi(1, 3) : 0;
    else if (p.age <= 24) delta = p.ovr < p.pot ? randi(0, 2) : 0;
    else if (p.age <= 28) delta = p.ovr < p.pot ? randi(0, 1) : 0;
    else if (p.age === 29) delta = randi(-1, 0);
    else delta = -randi(1, 2 + Math.floor((p.age - 30) / 2));
    if (delta > 0 && p.age <= 23 && p.tot.mins >= 900) delta += 1;
    if (delta > 0 && fac.training >= 4 && p.age <= 24 && Math.random() < 0.5) delta += 1;
    if (delta > 0) delta = Math.min(delta, Math.max(0, p.pot - p.ovr));
    const attrs = attrsFor(p);
    for (let k = 0; k < Math.abs(delta); k++) { const a = pick(attrs); p[a] = clamp(p[a] + (delta > 0 ? 1 : -1), 15, 99); }
    if (p.age >= 29) p.pot = Math.max(p.ovr, p.pot - randi(0, 2));
    p.ovr = overallOf(p); p.pot = Math.max(p.pot, p.ovr); refreshPlayer(p);
    if (!p.loan) p.contract = (p.contract || 1) - 1;
  });
  const leaving = [], ageOut = [], loanEnd = [], loanReturned = [], loanOutLeaving = [];
  S.squad = S.squad.filter((p) => {
    if (p.loan) {
      if ((S.season + 1) > (p.loan.until || S.season)) { loanEnd.push(p); return false; }
      return true;
    }
    if (p.age >= 36) { ageOut.push(p.name); return false; }
    if (p.contract <= 0) { leaving.push(p); return false; }
    return true;
  });
  if (ageOut.length) notes.push(`Aposentadoria: ${ageOut.join(', ')} encerrou a carreira.`);
  if (leaving.length) {
    notes.push(`Saíram em fim de contrato: ${leaving.map((p) => `${p.name} (${p.pos}, ${p.ovr})`).join(', ')}.`);
    leaving.forEach((p) => { setClubInMarket(p, { teamIdx: 1 }); S.market.unshift(p); });
    ensureContracts(); S.contracts.releases = (S.contracts.releases || 0) + leaving.length;
  }
  if (loanEnd.length) {
    const parts = loanEnd.map((p) => {
      const fromIdx = p.loan.from != null ? p.loan.from : null;
      const fromWorld = p.loan.fromWorld || null;
      const club = fromWorld ? ensureWorldClub(fromWorld, { name: fromWorld }) : (S.teams[fromIdx] || null);
      const nm = club ? club.name : (p.loan.fromName || 'o clube de origem');
      delete p.loan; p.ask = null; delete p.demand; delete p.freeAgent; clearArrival(p); p.st = emptyStats();
      if (fromWorld) { p.clubIdx = null; p.wClub = { name: fromWorld, country: (club && club.country) || '', league: (club && club.league) || '', strength: (club && club.strength) || 75 }; }
      else { p.clubIdx = fromIdx; delete p.wClub; }
      if (club) {
        if (Array.isArray(club.squad) && !club.squad.some((x) => x.id === p.id)) club.squad.push(p);
        if (fromWorld) refreshWorldClubStrength(club);
        else { club.strength = clubStrengthFromSquad(club); club.lineup = aiPickLineup(club).ids; }
      }
      S.market.unshift(p);
      return `${p.name} voltou para ${nm}`;
    });
    notes.push(`Fim de empréstimo: ${parts.join('; ')}.`);
  }
  const stillOut = [];
  loanOutList.forEach((p) => {
    const lo = p.loanOut || {};
    if (p.age >= 36 || (p.contract || 0) <= 0) {
      const why = p.age >= 36 ? 'encerrou a carreira' : 'saiu em fim de contrato';
      delete p.loanOut; delete p.loan; p.clubIdx = 1; p.ask = null; delete p.demand; delete p.wClub; delete p.freeAgent; clearArrival(p); S.market.unshift(p);
      loanOutLeaving.push(`${p.name} (${why})`);
      return;
    }
    if ((S.season + 1) > (lo.until || S.season)) {
      const buyerIdx = p.loanOut && p.loanOut.toIdx != null ? p.loanOut.toIdx : null;
      const bt = buyerIdx != null ? S.teams[buyerIdx] : null;
      if (bt && Array.isArray(bt.squad)) { bt.squad = bt.squad.filter((x) => x.id !== p.id); bt.strength = clubStrengthFromSquad(bt); bt.lineup = aiPickLineup(bt).ids; }
      delete p.loanOut; delete p.loan; p.clubIdx = null; p.ask = null; delete p.demand; delete p.listed; delete p.wClub; delete p.freeAgent; clearArrival(p);
      p.morale = clamp(p.morale + 5, 55, 90);
      S.squad.push(p);
      loanReturned.push(p.name);
    } else stillOut.push(p);
  });
  S.loanOut = stillOut;
  if (loanOutLeaving.length) notes.push(`Empréstimos encerrados: ${loanOutLeaving.join(', ')}.`);
  if (loanReturned.length) notes.push(`Voltaram de empréstimo: ${loanReturned.join(', ')}.`);
  const youthN = Math.min(5, Math.max(2, 2 + Math.floor(fac.youth / 2)));
  const need = ['GOL', 'ZAG', 'LAT', 'MEI', 'ATA'];
  const baseLvl = clamp(S.strength - 14 + fac.youth * 2, 46, 66);
  const intake = [];
  for (let i = 0; i < youthN; i++) {
    const pos = i < 5 ? need[i] : pick(need);
    const y = makePlayer(pos, baseLvl + randi(-3, 4), 3, { age: randi(17, 19) });
    y.pot = clamp(y.ovr + randi(10, 24), y.ovr, 96);
    y.contract = randi(2, 4); y.wage = Math.max(y.wage, 15000);
    refreshPlayer(y);
    S.squad.push(y); intake.push(`${y.name} (${y.pos}, ${y.ovr}, potencial ${y.pot})`);
  }
  notes.push(`Categorias de base subiram ${youthN} jovens: ${intake.join('; ')}.`);
  if (S.squad.length < 16) {
    const add = 16 - S.squad.length;
    for (let i = 0; i < add; i++) { const pos = pick(['GOL', 'ZAG', 'LAT', 'MEI', 'ATA']); const y = makePlayer(pos, baseLvl - 6, 4, { age: randi(18, 22) }); y.contract = 2; S.squad.push(y); }
    notes.push('A diretoria completou o elenco com jogadores livres para atingir o mínimo de 16 atletas.');
  }
  S.squad.forEach((p) => { if (!p.tot) p.tot = emptyStats(); });
  return notes;
}
function newSeason() {
  if (!S) return;
  if (S.sacked) { toast('Você foi demitido. Procure um novo clube em Carreira.'); go('career'); return; }
  const notes = seasonTransition();
  const u = myClub();
  const divAdj = (S.division || 1) === 2 ? -8 : 0;
  const opps = shuffle(S.teams.slice(1).map((t) => ({ ...t, formation: pick(FORM_KEYS), names: genNames(), strength: clamp(t.strength + randi(-2, 2) + divAdj, 58, 92), plan: makeAiPlan() })));
  S.teams = [u, ...opps];
  S.table = S.teams.map(() => ({ p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0 }));
  S.fixtures = makeLeagueFixtures();
  S.round = 0; S.season++; S.seasonOver = false; S.champ = null; S.resultsByRound = []; S.goals = {}; S.lastResult = null; S.trainedRound = -1; S.trainReport = null;
  S.schedule = buildSchedule(); S.cup = makeCup(); S.continental = makeContinental(); S.offers = []; S.cards = {}; S.scorers = emptyScorers(); S.jobOffers = []; S.promises = []; S.seasonSummary = null; S.unbeaten = 0;
  S.superCupPending = !!S.prevCupChampName;
  S.superCupOpponent = S.prevCupChampName;
  aiSeasonTransition();
  S.world = {}; S.market = []; S.marketWorldVersion = 3;
  S.market = genMarket(); S.staffMarket = genStaffMarket();
  resetSeasonTrack();
  ensureWeeklyChallenge(); ensureCareerChallenges();
  S.preMatchTalk = null; S.streakLosses = 0; S.press = null;
  if (S.fans) S.fans.campaignRound = -99;
  S.weekPrep = null; S.sponsorOffers = []; S.sponsorOffersSeason = 0;
  ensureDressing(); S.dressing.conflicts = []; S.dressing.cohesion = clamp(S.dressing.cohesion, 50, 75); S.dressing.lastTalkRound = -1;
  ensureRivalries(); S.oppStudy = null;
  // Aposentadoria de jogadores (35+ anos)
  const retiring = S.squad.filter((p) => !p.legend && p.age >= 35 && Math.random() < 0.35);
  retiring.forEach((p) => { mail('Aposentadoria', `${p.name} se aposenta`, `${p.name} (${p.pos}, ${p.age} anos) anunciou sua aposentadoria do futebol. Agradecemos pelos serviços prestados!`, false, { link: 'squad' }); });
  S.squad = S.squad.filter((p) => !retiring.includes(p));
  if (S.squad.length < 14) { // reforçar elenco se necessário
    const extra = genSquad(myClub().strength).slice(0, 14 - S.squad.length);
    S.squad.push(...extra);
  }
  S.squad.forEach((p) => { p.cond = Math.round(clamp(Math.max(p.cond, 80) + 10, 0, 100)); p.morale = Math.round(clamp(p.morale + 8, 55, 90)); p.inj = 0; p.injType = null; p.susp = 0; p.form = 55; p.dmState = null; p.injCause = null; p.injProc = null; p.injAt = null; p.injRound = null; p.injTotal = 0; p.arrivalPending = false; p.arriveAt = null; p.integrationMode = null; p.integration = 100; p.arrivedAt = null; p.arrivedFrom = null; });
  S.sacked = false;
  S.objective = objectiveFor();
  ensureLineup(); ensureRoles();
  mail('Diretoria', `Temporada ${S.season} começando`, `Novo campeonato pela frente, ${S.coach}. Objetivo: ${objectiveText()}. A janela de transferências está aberta nas duas primeiras semanas.`, false, { link: 'prematch' });
  if (notes.length) mail('Comissão Técnica', 'Resumo da pré-temporada', notes.join(' '), false, { link: 'squad' });
  saveCareer(false);
  go('home');
  if (S && S.leagueCode && sfcToken()) { sfcPushLeagueState(); }
}
function seasonRecord() {
  const r = { p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0 };
  const add = (arr) => (arr || []).forEach((x) => {
    if (!x || (x.homeId !== 0 && x.awayId !== 0)) return;
    r.p++; const gf = x.homeId === 0 ? x.hg : x.ag, ga = x.homeId === 0 ? x.ag : x.hg;
    r.gf += gf; r.ga += ga;
    if (gf > ga) r.w++; else if (gf === ga) r.d++; else r.l++;
  });
  (S.resultsByRound || []).forEach(add);
  (S.cup && S.cup.results || []).forEach(add);
  return r;
}
function jobNeed(strength) { return 24 + Math.max(0, strength - 70) * 3.4; }
function generateJobOffers() {
  const u = myClub();
  S.teams.forEach((t, i) => {
    if (i === 0) return;
    const need = jobNeed(t.strength);
    if (S.rep < need) return;
    const chance = clamp(0.35 + (S.rep - need) * 0.05 + (S.cup.champ === 0 ? 0.15 : 0) + (S.champ === u.name ? 0.2 : 0), 0.15, 0.9);
    if (Math.random() < chance) S.jobOffers.push({ teamIdx: i, season: S.season });
  });
  if (!S.jobOffers.length && S.rep >= 50) {
    const weakest = S.teams.map((t, i) => ({ t, i })).filter((x) => x.i > 0).sort((a, b) => a.t.strength - b.t.strength)[0];
    if (weakest && Math.random() < 0.5) S.jobOffers.push({ teamIdx: weakest.i, season: S.season });
  }
  S.jobOffers = S.jobOffers.slice(0, 3);
}
function finishSeason() {
  const u = myClub();
  const sorted = sortedTable();
  const champ = sorted[0].team;
  S.seasonOver = true; S.champ = champ.name;
  const myPos = sorted.findIndex((s) => s.team === u) + 1;
  const met = objectiveMet(myPos);
  const c = S.cup;
  let cupResult = 'Não disputada';
  if (c.champ === 0) cupResult = 'Campeão';
  else if (c.elimPhase === 2) cupResult = 'Vice-campeão';
  else if (c.elimPhase === 1) cupResult = 'Semifinal';
  else if (c.elimPhase === 0) cupResult = 'Quartas de final';
  else if (c.champ != null) cupResult = 'Participou';
  const boardStart = S.board, repStart = S.rep;
  let dBoard = met ? 16 : -16;
  if (myPos === 1) dBoard += 6;
  if (c.champ === 0) dBoard += 10; else if (c.elimPhase === 2) dBoard += 3;
  if (S.cash >= 0) dBoard += 4; else dBoard -= (S.cash < -wageBill() ? 8 : 4);
  S.board = Math.round(clamp(S.board + dBoard, 5, 100));
  let dRep = met ? 6 : -3;
  if (myPos === 1) dRep += 12; else if (myPos <= 3) dRep += 4;
  if (c.champ === 0) dRep += 8; else if (c.elimPhase === 2) dRep += 3;
  if (S.board >= 80) dRep += 2;
  if (S.rep >= 60) dRep -= 1;
  S.rep = clamp(S.rep + dRep, 5, 100);
  S.coachRecord.seasons = (S.coachRecord.seasons || 0) + 1;
  // Premiação por posição na liga
  const prizeByPos = [0, 12000000, 7000000, 4500000, 3000000, 2000000, 1500000, 1000000, 800000, 600000, 500000, 400000, 300000, 250000, 200000, 150000, 100000, 80000, 60000, 50000, 40000];
  const leaguePrize = prizeByPos[Math.min(myPos, prizeByPos.length - 1)] || 0;
  if (leaguePrize > 0) { fin('Premiação do campeonato (' + myPos + 'º lugar)', leaguePrize, 'premio'); }
  if (myPos === 1) { S.coachRecord.leagueTitles = (S.coachRecord.leagueTitles || 0) + 1; unlockAch('liga'); }
  if (c.champ === 0) { S.coachRecord.cupTitles = (S.coachRecord.cupTitles || 0) + 1; unlockAch('copa'); }
  S.prevCupChampName = (c.champ != null && S.teams[c.champ]) ? S.teams[c.champ].name : null;
  if (myPos === 1 && c.champ === 0) unlockAch('dobradinha');
  if (S.rep >= 70) unlockAch('rep70');
  if (S.rep >= 85) unlockAch('rep85');
  if (S.history.filter((h) => h.club === u.name).length >= 2) unlockAch('estabilidade');
  if (S.history.filter((h) => h.club === u.name).length >= 5) unlockAch('veterano');
  if (S.history.filter((h) => h.club === u.name).length >= 20) unlockAch('treinador_lenda');
  if (myPos <= 3 && S.coachTop3RewardedSeason !== S.season) {
    S.coachPoints = (S.coachPoints || 0) + 3;
    S.coachTop3RewardedSeason = S.season;
    toast('🏆 Top 3 da temporada: +3 pontos de habilidade!');
  }
  settleSeasonMetas();
  const scorers = Object.keys(S.goals).map((id) => ({ p: findSquadPlayer(id), g: S.goals[id] })).filter((x) => x.p).sort((a, b) => b.g - a.g);
  const rec = { season: S.season, club: u.name, leaguePos: myPos, leaguePts: pts(S.table[0]), champion: champ.name, cupResult, cupChampion: c.champ != null ? S.teams[c.champ].name : '-', boardStart: Math.round(boardStart), boardEnd: Math.round(S.board), repStart, repEnd: S.rep, met, cash: S.cash, topScorer: scorers[0] ? `${scorers[0].p.name} (${scorers[0].g})` : '-', leaguePrize };
  S.history.unshift(rec);
  const nTeams = S.teams.length;
  if (S.division === 1) { if (myPos >= nTeams - 1) S.division = 2; }
  else { if (myPos <= 2) S.division = 1; }
  S.sacked = S.board < 22;
  S.seasonSummary = { ...rec, objective: objectiveText(), record: seasonRecord(), cupText: cupResult, leaguePrize, boardD: S.board - boardStart, repD: S.rep - repStart, division: S.division, sacked: !!S.sacked };
  S.jobOffers = [];
  if (!S.sacked) generateJobOffers();
  else {
    const cands = S.teams.map((t, i) => ({ t, i })).filter((x) => x.i > 0 && x.t.strength <= u.strength - 4).sort((a, b) => a.t.strength - b.t.strength);
    const c0 = cands[0] || S.teams.map((t, i) => ({ t, i })).filter((x) => x.i > 0).sort((a, b) => a.t.strength - b.t.strength)[0];
    if (c0) S.jobOffers.push({ teamIdx: c0.i, season: S.season, reason: 'sacked' });
  }
  const cupTxt = c.champ != null ? ` Na Copa, o campeão foi: ${S.teams[c.champ].name}.` : '';
  if (S.sacked) {
    mail('Diretoria', 'Fim do trabalho', `${S.coach}, a diretoria decidiu encerrar o seu ciclo no ${u.name} após um ${myPos}º lugar e a confiança cair para ${S.board}%. Obrigado pelo trabalho. Procure outro clube em Carreira.`, false, { link: 'career' });
  } else {
    mail('Diretoria', champ.isUser ? 'CAMPEÃO!' : `Temporada encerrada: ${myPos}º lugar`, champ.isUser ? `Parabéns, ${S.coach}! O ${u.name} é o campeão da temporada ${S.season}! Premiação: ${money(leaguePrize)}.${cupTxt} Objetivo da diretoria: ${objectiveText()} — cumprido. Confiança: ${S.board}%.` : `O ${u.name} terminou em ${myPos}º lugar. Objetivo da diretoria: ${objectiveText()} — ${met ? 'cumprido' : 'não cumprido'}. Premiação: ${money(leaguePrize)}.${cupTxt} Confiança da diretoria: ${S.board}%.`, true, { link: 'season' });
    if (champ.isUser) mail('Torcida', 'Festa na cidade!', 'A torcida tomou as ruas para celebrar o título. Obrigado, professor!', true);
    if (S.jobOffers.length) mail('Empresário', `${S.jobOffers.length} clube(s) querem você`, 'Outros clubes procuraram o seu empresário. Veja as propostas em Carreira antes de iniciar a nova temporada.', false, { link: 'career' });
    if (S.board < 32) mail('Diretoria', 'Atenção, professor', 'A diretoria está insatisfeita com a campanha. Melhore os resultados, o futebol e as finanças na próxima temporada.', false);
  }
}
function acceptJob(idx) {
  const o = S.jobOffers && S.jobOffers[idx]; if (!o) return;
  const t = S.teams[o.teamIdx]; if (!t || o.teamIdx === (S.myClubIdx || 0)) return;
  const old = myClub();
  const newClub = { ...t, isUser: true };
  // Invariante do jogo: clube do usuário no índice 0 (fixtures, copa e artilharia
  // referenciam 0). Troca as posições por completo em vez de sobrescrever o clube novo.
  S.teams[o.teamIdx] = { ...old, isUser: false, formation: pick(FORM_KEYS), names: genNames(), plan: makeAiPlan() };
  S.teams[0] = newClub;
  S.myClubIdx = 0;
  S.clubName = newClub.name; S.strength = newClub.strength;
  S.squad = genSquad(newClub.strength); S.market = genMarket(); S.marketWorldVersion = 2; S.loanOut = [];
  S.formation = '4-4-2'; S.lineup = autoLineup(S.squad, S.formation); S.roles = {}; S.captain = null; S.takers = { pen: null, fk: null, corner: null }; S.fit = 50;
  S.board = 58; S.rep = clamp(S.rep, 20, 95);
  S.fanHappiness = 55; S.ticketPrice = 100; S.sponsorDeal = null; S.bankLoan = 0; S.favorites = []; S.gamePlans = {}; S.merchRevenue = 0;
  resetSeasonTrack();
  S.preMatchTalk = null; S.streakLosses = 0; S.press = null;
  if (S.fans) S.fans.campaignRound = -99;
  S.weekPrep = null; S.sponsorOffers = []; S.sponsorOffersSeason = 0;
  ensureDressing(); S.dressing.conflicts = []; S.dressing.cohesion = clamp(S.dressing.cohesion, 50, 75); S.dressing.lastTalkRound = -1;
  ensureRivalries(); S.oppStudy = null;
  S.cash = clubBudgetFor(newClub.name, newClub.strength, S.leagueId);
  S.stadium = clamp(1 + Math.floor((newClub.strength - 70) / 8), 1, 3); S.fac = { training: 2, medical: 2, youth: 2, analysis: 2, goleiros: 2 }; S.works = null;
  S.staff = {}; STAFF_KEYS.forEach((k) => { S.staff[k] = makeStaff(k, randi(52, 68)); });
  S.staffMarket = genStaffMarket();
  (S.coachRecord.clubs || []).forEach((c) => { if (c.to == null) c.to = S.season; });
  S.coachRecord.clubs.push({ name: newClub.name, from: S.season + 1, to: null });
  S.jobOffers = []; S.sacked = false; S.seasonSummary = null;
  ensureLineup(); ensureRoles();
  mail('Diretoria', `Bem-vindo ao ${newClub.name}!`, `${S.coach} é o novo técnico do ${newClub.name}. Elenco novo, caixa de ${money(S.cash)} e o desafio de repetir o bom trabalho.`, false);
  saveCareer(false);
  newSeason();
}
function declineJob(idx) { if (!S.jobOffers) return; S.jobOffers.splice(idx, 1); toast('Proposta recusada.'); render(); }
// ===== Treino =====
function staffQ(role) { const s = S.staff && S.staff[role]; return s ? s.quality : 40; }
function staffSynergyBonus() {
  if (!S.staff) return 1;
  const filled = STAFF_KEYS.filter((k) => S.staff[k]).length;
  const total = STAFF_KEYS.length;
  const ratio = filled / total;
  const qAvg = STAFF_KEYS.reduce((a, k) => a + staffQ(k), 0) / total;
  let bonus = 1 + (ratio - 0.5) * 0.12 + (qAvg - 60) * 0.0015;
  if (ratio >= 1) bonus += 0.06;
  const moraleF = 0.94 + clamp(S.staffMorale == null ? 65 : S.staffMorale, 0, 100) * 0.0014;
  return clamp(bonus * moraleF, 0.85, 1.25);
}
function staffMoraleLabel(v) { return v >= 80 ? 'Excelente' : v >= 65 ? 'Boa' : v >= 45 ? 'Neutra' : v >= 30 ? 'Tensa' : 'Péssima'; }
function trainSlots() { const lv = (S && S.fac && S.fac.training) || 1; return clamp(2 + (lv - 1), 2, 6); }
function trainFocuses(tr) {
  const max = trainSlots();
  let arr = tr && Array.isArray(tr.focuses) ? tr.focuses.filter((k) => TRAINING[k]) : [];
  arr = arr.filter((k, i, a) => a.indexOf(k) === i).slice(0, max);
  if (!arr.length) arr = [tr && TRAINING[tr.focus] ? tr.focus : 'fisico'];
  return arr;
}
function addIndiv(pid) {
  const p = findSquadPlayer(pid); if (!p) return;
  if (!S.train.indiv) S.train.indiv = [];
  if (S.train.indiv.some((x) => x.pid === pid)) { toast('Jogador já está no treino individual.'); return; }
  if (S.train.indiv.length >= 3) { toast('Máximo de 3 treinos individuais por semana.'); return; }
  S.train.indiv.push({ pid, focus: S.train.focus === 'recuperacao' ? 'fisico' : S.train.focus });
  saveCareer(false); render();
}
function removeIndiv(pid) { S.train.indiv = (S.train.indiv || []).filter((x) => x.pid !== pid); saveCareer(false); render(); }
function setIndivFocus(pid, focus) { const it = (S.train.indiv || []).find((x) => x.pid === pid); if (!it) return; it.focus = focus; saveCareer(false); render(); }
function ensureTrainingGoal() {
  if (!S) return null;
  const g = S.trainingGoal;
  if (g && g.week === S.round) return g;
  const fitT = Math.min(100, Math.round(S.fit || 0) + 3);
  const opts = [
    { type: 'evolve', target: 2, desc: 'Evoluir 2 atletas no treino desta semana', reward: 'moral' },
    { type: 'noinjury', target: 1, desc: 'Aplicar o treino sem nenhuma lesão', reward: 'cond' },
    { type: 'fit', target: fitT, desc: `Levar o entrosamento do plano a ${fitT}%`, reward: 'board' },
  ];
  const o = opts[Math.abs((S.season || 1) * 7 + (S.round || 0) * 3) % opts.length];
  S.trainingGoal = { week: S.round, type: o.type, target: o.target, desc: o.desc, reward: o.reward, done: false, claimed: false, progress: 0 };
  return S.trainingGoal;
}
function applyTraining() { snapshotUndo('Treino aplicado');
  if (!S) return;
  if (S.trainedRound === S.round) { toast('O treino desta semana já foi aplicado. Conclua a partida para liberar a próxima semana.'); return; }
  const prevGoal = ensureTrainingGoal();
  const tr = S.train || (S.train = { focus: 'fisico', focuses: ['fisico'], intensity: 'media', period: 'manutencao', indiv: [] });
  if (!tr.period || !PERIODS[tr.period]) tr.period = 'manutencao';
  const focuses = trainFocuses(tr);
  if (!focuses.length) focuses.push('fisico');
  const fKeys = focuses;
  const fLabel = fKeys.map((k) => (TRAINING[k] || TRAINING.fisico).label).join(' + ');
  const multiF = 1 / (1 + 0.25 * (fKeys.length - 1));
  const f = TRAINING[fKeys[0]] || TRAINING.fisico;
  const it = INTENSITY[tr.intensity] || INTENSITY.media;
  const period = PERIODS[tr.period] || PERIODS.manutencao;
  const coachQ = staffQ('assistant'), fitQ = staffQ('fitness'), medQ = staffQ('medical');
  const fitLv = S.fac.training, medLv = S.fac.medical;
  const evolved = [], evolvedAttr = {}, injured = [], healed = [], indivDone = [], integrated = [];
  const indivMap = {}; (tr.indiv || []).forEach((x) => { indivMap[x.pid] = x.focus; });
  S.squad.forEach((p) => {
    if (p.age >= 35) { /* veteranos treinam, mas evoluem menos */ }
    const isInd = !!indivMap[p.id];
    const focusKey = isInd ? (TRAINING[indivMap[p.id]] ? indivMap[p.id] : 'fisico') : null;
    const ff = isInd ? (TRAINING[focusKey] || TRAINING.fisico) : f;
    const playerFocuses = isInd ? [focusKey] : fKeys;
    if ((p.inj || 0) > 0) {
      if (p.dmState == null) p.dmState = 'treat';
      p.cond = Math.round(clamp(p.cond + 6, 0, 100));
      const healP = (fKeys.includes('recuperacao') ? 0.55 : 0.18) + (medQ - 55) * 0.005 + medLv * 0.035 + (it.label === 'Leve' ? 0.06 : it.label === 'Pesada' ? -0.06 : 0) + coachSkillLevel('medical') * 0.05;
      if (Math.random() < clamp(healP, 0.05, 0.95)) {
        p.inj = Math.max(0, p.inj - 1);
        if (p.inj === 0) { completeRecovery(p); healed.push(p.name); }
      }
      return;
    }
    if (p.dmState === 'ready') {
      p.cond = Math.round(clamp(p.cond + 6, 0, 100));
      return;
    }
    if (p.arrivalPending || (p.arriveAt != null && S.round < p.arriveAt)) {
      p.cond = Math.round(clamp(p.cond + 6, 0, 100));
      return;
    }
    if (p.integrationMode === 'train' && p.integration != null && p.integration < 100) {
      p.cond = Math.round(clamp(p.cond + 8, 0, 100));
      if (progressIntegration(p, 25 + (fKeys.includes('entrosamento') ? 10 : 0))) integrated.push(p.name);
      return;
    }
    if (p.integrationMode === 'direct' && p.integration != null && p.integration < 100) progressIntegration(p, 8);
    const ageF = p.age <= 21 ? 1.35 : p.age <= 25 ? 1.1 : p.age <= 29 ? 0.85 : 0.5;
    const facF = 0.85 + fitLv * 0.05 + (coachQ - 55) * 0.006;
    const capF = p.ovr >= p.pot ? 0.3 : 1;
    const attrs = attrsFor(p);
    const periodGain = period.gain || 1;
    const synergy = staffSynergyBonus();
    const baseF = isInd ? 1.7 : multiF;
    playerFocuses.forEach((fk) => {
      const ff2 = TRAINING[fk] || TRAINING.fisico;
      if (ff2.pos && !ff2.pos.includes(p.pos)) return;
      if (ff2.ageMax && p.age > ff2.ageMax) return;
      if (!ff2.gain || !Object.keys(ff2.gain).length) return;
      const devF = (p.devFocus && ff2.gain[p.devFocus]) ? 1.1 : 1;
      Object.keys(ff2.gain).forEach((a) => {
        if (!attrs.includes(a)) return;
        const ch = clamp(ff2.gain[a] * it.gain * ageF * facF * capF * baseF * devF * traitGrowthFactor(p, fk) * (1 + 0.25 * coachSkillLevel('training')) * periodGain * synergy, 0, 0.75);
        if (Math.random() < ch) { p[a] = clamp(p[a] + 1, 15, 99); if (!evolved.includes(p.name)) evolved.push(p.name); (evolvedAttr[p.name] = evolvedAttr[p.name] || []).push(ATTR_LABEL[a] || a); }
      });
    });
    refreshPlayer(p);
    const dayFocuses = playerFocuses.map((fk) => TRAINING[fk] || TRAINING.fisico);
    const condVals = dayFocuses.map((d) => (d.heal ? 26 : d.cond) + it.rest + (period.cond || 0));
    let dCond = condVals.reduce((a, b) => a + b, 0) / Math.max(1, condVals.length);
    const fitFac = 1 + (fitQ - 55) * 0.004;
    if (dCond > 0) p.cond = Math.round(clamp(p.cond + dCond * fitFac, 0, 100));
    else p.cond = Math.round(clamp(p.cond + dCond / fitFac, 10, 100));
    let risk = it.risk * (p.cond < 60 ? 1.6 : 1) * (1 - (medQ - 55) * 0.008) * (1 - medLv * 0.07) * (1 - coachSkillLevel('medical') * 0.04) * (period.risk || 1);
    if (playerFocuses.includes('fisico')) risk *= 1.25;
    if (playerFocuses.every((k) => k === 'recuperacao')) risk = 0;
    risk *= 1 + 0.1 * (playerFocuses.length - 1);
    if (traitOf(p) === 'gigante') risk *= 0.8;
    if (Math.random() < Math.max(0, risk)) {
      const w = randi(1, 3); const type = pick(INJ_TYPES);
      const cause = isInd ? `Treino individual (${ff.label || focusKey})` : `Treino coletivo (${fLabel}, intensidade ${it.label.toLowerCase()})`;
      markInjury(p, type, w, cause);
      injured.push({ name: p.name, weeks: w, type });
      mail('Departamento Médico', `Lesão no treino: ${p.name}`, `${p.name} sofreu ${type.toLowerCase()} durante o treino e deve ficar fora por ${w} ${plural(w, 'semana', 'semanas')}. Escolha: mandar para o Departamento Médico ou vender o jogador.`, false, { link: 'medical' });
    }
    if (isInd) indivDone.push(p.name);
  });
  const fitGain = fKeys.reduce((a, k) => a + ((TRAINING[k] || {}).fit || 0), 0) * multiF * (tr.intensity === 'pesada' ? 1.1 : tr.intensity === 'leve' ? 0.8 : 1) * (1 + (coachQ - 55) * 0.006) * (period.gain || 1);
  if (fitGain) S.fit = clamp(S.fit + fitGain, 20, 100);
  else S.fit = clamp(S.fit + 1, 20, 100);
  S.trainedRound = S.round;
  let goalRes = null;
  if (prevGoal && prevGoal.week === S.round && !prevGoal.claimed) {
    prevGoal.progress = prevGoal.type === 'evolve' ? evolved.length : prevGoal.type === 'noinjury' ? (injured.length === 0 ? 1 : 0) : Math.round(S.fit);
    const met = prevGoal.progress >= prevGoal.target;
    goalRes = { desc: prevGoal.desc, met, reward: prevGoal.reward, progress: prevGoal.progress, target: prevGoal.target };
    if (met) {
      prevGoal.done = true; prevGoal.claimed = true;
      if (prevGoal.reward === 'moral') S.squad.forEach((p) => { p.morale = clamp(p.morale + 4, 10, 100); });
      else if (prevGoal.reward === 'cond') S.squad.forEach((p) => { p.cond = clamp(p.cond + 3, 0, 100); });
      else S.board = clamp(S.board + 2, 5, 100);
      mail('Comissão Técnica', 'Meta de treino cumprida', `Meta da semana: ${prevGoal.desc}. Recompensa aplicada: ${prevGoal.reward === 'moral' ? 'moral +4 no elenco' : prevGoal.reward === 'cond' ? 'condição +3 no elenco' : 'confiança da diretoria +2'}.`, true, { link: 'tactics' });
      toast('Meta de treino cumprida!');
    }
  }
  if (!Array.isArray(S.trainHistory)) S.trainHistory = [];
  S.trainHistory.push({ week: S.round + 1, focus: fKeys[0], focuses: fKeys.slice(), focusLabel: fLabel, evolvedN: evolved.length, injuredN: injured.length, fit: Math.round(S.fit) });
  if (S.trainHistory.length > 10) S.trainHistory = S.trainHistory.slice(-10);
  try { noteWeekTraining(evolved.length); } catch (e) {}
  let youthRes = null, scoutRes = [];
  try { youthRes = developYouth(); } catch (e) {}
  try { updateAcademyWeekly(youthRes && youthRes.count ? youthRes.count : 0); } catch (e) {}
  try { scoutRes = advanceScoutMissions(); } catch (e) {}
  S.trainReport = { week: S.round + 1, focus: fKeys[0], focuses: fKeys.slice(), focusLabel: fLabel, intensity: tr.intensity, period: tr.period, evolved: evolved.slice(0, 8), evolvedInfo: evolved.slice(0, 8).map((n) => ({ name: n, attrs: (evolvedAttr[n] || []).filter((v, i, arr) => arr.indexOf(v) === i) })), evolvedN: evolved.length, injured, healed, integrated, indiv: indivDone, fit: Math.round(S.fit), coachQ, fitQ, medQ, synergy: staffSynergyBonus(), goal: goalRes };
  if (S.trainReport) {
    S.trainReport.youth = youthRes && youthRes.gained ? youthRes.gained.slice(0, 4).map((g) => ({ name: g.name, attrs: g.attrs })) : [];
    S.trainReport.scout = (scoutRes || []).map((r) => r.title);
  }
  const parts = [];
  parts.push(`Treino coletivo: ${fLabel} (intensidade ${it.label.toLowerCase()}).`);
  if (indivDone.length) parts.push(`Individual: ${indivDone.join(', ')}.`);
  parts.push(evolved.length ? `Evoluíram: ${evolved.slice(0, 5).join(', ')}${evolved.length > 5 ? ' e mais ' + (evolved.length - 5) : ''}.` : 'O grupo assimilou bem o trabalho, sem evolução visível nos atributos.');
  if (healed.length) parts.push(`Liberados pelo DM: ${healed.join(', ')}.`);
  if (integrated.length) parts.push(`Entrosados e liberados para jogar: ${integrated.join(', ')}.`);
  if (injured.length) parts.push(`Lesões no treino: ${injured.map((x) => `${x.name} (${x.weeks} sem)`).join(', ')}.`);
  if (fitGain) parts.push(`Ajuste do plano de jogo: ${Math.round(S.fit)}%.`);
  if (youthRes && youthRes.gained && youthRes.gained.length) parts.push(`Base: ${youthRes.gained.map((g) => `${shortName(g.name)} (+${g.attrs.join(' + ')})`).join(', ')}.`);
  if (scoutRes && scoutRes.length) parts.push(`Olheiros: ${scoutRes.map((r) => r.title).join('; ')} — relatório pronto.`);
  mail('Comissão Técnica', `Relatório do treino: ${fLabel}`, parts.join(' '), true, { link: 'tactics' });
  toast(`Treino concluído: ${fLabel}.`);
  saveCareer(false);
  render();
  try { trainShowFx({ label: fLabel }, it, evolvedAttr, healed, injured, indivDone); } catch (e) {}
  if (!openNextArrival() && injured.length) openNextDMDecision();
}
function trainShowFx(f, it, evolvedAttr, healed, injured, indivDone) {
  if (typeof document === 'undefined' || !document.body) return;
  const old = document.getElementById('train-fx'); if (old) old.remove();
  const evo = Object.keys(evolvedAttr).slice(0, 4).map((n) => `<span class="tfx-chip evo">⭐ ${esc(shortName(n))}${evolvedAttr[n].length ? ' <em>+' + evolvedAttr[n].slice(0, 2).map(esc).join(' +') + '</em>' : ''}</span>`).join('');
  const good = healed.slice(0, 2).map((n) => `<span class="tfx-chip heal">💚 ${esc(shortName(n))}</span>`).join('');
  const bad = injured.slice(0, 2).map((x) => `<span class="tfx-chip hurt">🩹 ${esc(shortName(x.name))}</span>`).join('');
  const d = document.createElement('div');
  d.id = 'train-fx';
  d.className = 'train-fx';
  d.innerHTML = `<div class="tfx-card"><div class="tfx-pitch"><i class="tfx-cone c1"></i><i class="tfx-cone c2"></i><i class="tfx-cone c3"></i><span class="tfx-ball">⚽</span></div><div class="tfx-title">Treino concluído!</div><div class="tfx-sub">${esc(f.label)} · ${esc(it.label)}</div><div class="tfx-bar"><i></i></div>${(evo || good || bad) ? `<div class="tfx-tags">${evo}${good}${bad}</div>` : ''}</div>`;
  document.body.appendChild(d);
  setTimeout(() => { try { d.remove(); } catch (e) {} }, 2200);
}

// ===== Comissão técnica e instalações =====
function hireStaff(id) {
  const cand = S.staffMarket.find((c) => c.id === id); if (!cand) return;
  const cur = S.staff[cand.role];
  const cost = staffSignCost(cand.quality);
  const sev = cur ? staffSignCost(cur.quality) : 0;
  confirmModal('Contratar ' + STAFF_ROLES[cand.role].label, `<b>${esc(cand.name)}</b> — qualidade ${stars(cand.quality)} (${cand.quality}).<br>Salário: <b>${money(cand.wage)}/semana</b>. Custo de contratação (4 semanas): <b>${money(cost)}</b>.${cur ? `<br>O atual ${esc(cur.name)} (${cur.quality}) será dispensado com multa de <b>${money(sev)}</b>.` : ''}<br>Caixa atual: ${money(S.cash)}.`, 'Confirmar contratação', 'staff-hire-do', cand.id, false);
}
function hireStaffDo(id) { snapshotUndo('Contratação de comissão');
  closeModal();
  const cand = S.staffMarket.find((c) => c.id === id); if (!cand) return;
  const cur = S.staff[cand.role];
  const cost = staffSignCost(cand.quality);
  const sev = cur ? staffSignCost(cur.quality) : 0;
  if (S.cash < cost + sev) { toast('Caixa insuficiente para a contratação.'); return; }
  if (cur) fin('Dispensa de ' + cur.name, -sev, 'comissao');
  fin('Contratação: ' + cand.name, -cost, 'comissao');
  S.staff[cand.role] = cand;
  S.staffMarket = S.staffMarket.filter((c) => c.id !== id);
  mail('Comissão Técnica', `${STAFF_ROLES[cand.role].label}: ${cand.name}`, `${cand.name} (qualidade ${cand.quality}) integrou a comissão técnica como ${STAFF_ROLES[cand.role].label.toLowerCase()}. Custo: ${money(cost)}${cur ? ' + multa de ' + money(sev) : ''}. A folha salarial semanal aumentou.`, true, { link: 'staff' });
  toast(`${cand.name} contratado.`);
  saveCareer(false); render();
}
function fireStaff(role) {
  const cur = S.staff[role]; if (!cur) return;
  const sev = staffSignCost(cur.quality);
  confirmModal('Dispensar ' + cur.name, `Dispensar <b>${esc(cur.name)}</b> (${STAFF_ROLES[role].label}, qualidade ${cur.quality})?<br>Multa rescisória: <b>${money(sev)}</b>.<br>O cargo fica vago (qualidade 40) até você contratar outro profissional em Meu clube.`, 'Dispensar', 'staff-fire-do', role, true);
}
function fireStaffDo(role) {
  closeModal();
  const cur = S.staff[role]; if (!cur) return;
  const sev = staffSignCost(cur.quality);
  if (S.cash < sev) { toast('Caixa insuficiente para pagar a multa.'); return; }
  fin('Multa rescisória: ' + cur.name, -sev, 'comissao');
  S.staff[role] = null;
  toast(`${cur.name} foi dispensado.`);
  saveCareer(false); render();
}
function facLevel(key) { return key === 'stadium' ? S.stadium : (S.fac[key] || 1); }
function upgradeFacility(key) {
  const def = FAC[key]; if (!def) return;
  if (S.works) { toast(`Obra em andamento: ${FAC[S.works.key].label} nível ${S.works.level} pronta na semana ${S.works.ready + 1}.`); return; }
  const lv = facLevel(key);
  if (lv >= 5) { toast('Já está no nível máximo.'); return; }
  const cost = def.cost[lv];
  if (S.cash < cost) { toast('Caixa insuficiente para a obra.'); return; }
  confirmModal('Melhorar ' + def.label, `Subir do nível ${lv} para o nível ${lv + 1} por <b>${money(cost)}</b>?<br>A obra fica pronta na próxima semana e o efeito passa a valer depois disso.<br><br>${esc(def.desc)}<br>Caixa atual: ${money(S.cash)}.<br>Manutenção semanal sobe ${money(80000)}.`, 'Iniciar obra', 'fac-do', key, false);
}
function upgradeFacilityDo(key) { snapshotUndo('Melhoria de instalação');
  closeModal();
  const def = FAC[key]; if (!def) return;
  const lv = facLevel(key);
  if (S.works || lv >= 5) return;
  const cost = def.cost[lv];
  if (S.cash < cost) { toast('Caixa insuficiente para a obra.'); return; }
  fin('Obra: ' + def.label, -cost, 'obra');
  S.works = { key, level: lv + 1, ready: S.round + 1 };
  mail('Diretoria', `Obra iniciada: ${def.label}`, `A obra para o nível ${lv + 1} do ${def.label.toLowerCase()} começou. Custo: ${money(cost)}. Fica pronta na semana ${S.round + 2}.`, true, { link: 'club' });
  try { sfx.play('build'); } catch (e) {}
  toast('Obra iniciada!');
  saveCareer(false); render();
}
function completeWorks() {
  if (!S.works || S.round < S.works.ready) return;
  const k = S.works.key;
  if (k === 'stadium') S.stadium = S.works.level; else S.fac[k] = S.works.level;
  const def = FAC[k];
  mail('Diretoria', `Obra concluída: ${def.label}`, `O ${def.label.toLowerCase()} agora está no nível ${S.works.level}. ${def.desc} A partir de agora o efeito vale nas partidas, treinos e contas.`, true, { link: 'club' });
  S.works = null;
}

// ===== Chegada de reforços, coletiva e entrosamento =====
function travelWeeksFor(p, club) {
  const from = club && club.country ? club.country : ((p && p.arrivedFrom && p.arrivedFrom.country) || null);
  const my = S && S.country ? S.country : null;
  if (!from || !my || from === my) return 1;
  if (worldRegion(from) === worldRegion(my)) return 2;
  return 3;
}
function arrivalStatus(p) {
  if (!p) return null;
  const r = S ? S.round : 0;
  if (p.arriveAt != null && r < p.arriveAt) return { key: 'travel', weeks: p.arriveAt - r };
  if (p.arrivalPending) return { key: 'arrived' };
  if (p.integrationMode === 'train') return { key: 'training', pct: Math.round(p.integration || 0) };
  return null;
}
function openNextArrival() {
  if (!S || typeof document === 'undefined') return false;
  const p = S.squad.find((x) => x.arrivalPending && S.round >= (x.arriveAt || 0));
  if (!p) return false;
  openArrivalModal(p.id);
  return true;
}
function openArrivalModal(id) {
  const p = findSquadPlayer(id);
  if (!p) return;
  if (!p.arrivalPending) { toast(`${p.name} já foi apresentado ao time.`); return; }
  if (S.round < (p.arriveAt || 0)) { const w = (p.arriveAt || 0) - S.round; toast(`${p.name} ainda está em viagem: chega em ${w} ${plural(w, 'semana', 'semanas')}.`); return; }
  ui.arrival = { pid: id, step: 'press', answer: null };
  openModal(arrivalHTML());
}
function arrivalHTML() {
  const a = ui.arrival; if (!a) return '';
  const p = findSquadPlayer(a.pid); if (!p) return '';
  const u = myClub();
  const from = p.arrivedFrom;
  const headHtml = `<div class="nego-head"><span class="pill pos-${p.pos}">${p.pos}</span><div class="grow"><b>${esc(p.name)}</b><div class="small muted">${p.age} anos · geral ${p.ovr}/potencial ${p.pot}${from && from.name ? ' · veio do ' + esc(from.name) + (from.country ? ' (' + esc(from.country) + ')' : '') : ' · agente livre'}</div></div></div>`;
  if (a.step === 'press') {
    const qs = [['praise', 'Elogiar o jogador e prometer apoio', 'Moral +5 e entrosamento +10'], ['project', 'Falar do projeto do clube e da torcida', 'Moral +2, entrosamento +5 e confiança +1'], ['pressure', 'Cobrar entrosamento e intensidade desde já', 'Entrosamento +15, mas moral -3']];
    return `<h3>🏟️ Coletiva de imprensa · apresentação de ${esc(p.name)}</h3>${headHtml}
      <div class="m-desc"><b>${esc(p.name)}</b> desembarcou e já está no CT do <b>${esc(u.name)}</b>${p.arrivalFee ? ' após uma negociação de ' + money(p.arrivalFee) : ''}. A imprensa quer saber o que você espera do reforço.<br><span class="press-q">Pergunta da imprensa: “Qual é o plano para ${esc(shortName(p.name))}?”</span></div>
      <div class="stack" style="gap:.28rem;margin:.4rem 0">${qs.map(([k, t, s]) => `<button class="btn ghost small" style="justify-content:flex-start;text-align:left;flex-wrap:wrap" data-action="arrival-answer" data-v="${k}"><b>${esc(t)}</b> <span class="small muted">(${esc(s)})</span></button>`).join('')}</div><div class="m-actions"><button class="btn ghost small" data-action="arrival-later">Depois</button></div>`;
  }
  return `<h3>🏟️ Coletiva de imprensa · ${esc(p.name)} chegou ao ${esc(u.name)}!</h3>${headHtml}
    <div class="m-desc"><b>${esc(p.name)}</b> foi apresentado com a camisa do <b>${esc(u.name)}</b>. O jogador chegou ao time! Agora escolha como será a preparação:<br><br><b>🏋️ Colocar para treinar (entrosamento):</b> ele fica em treino de entrosamento por algumas semanas e só joga quando estiver integrado ao time (100%).<br><b>⚽ Colocar direto no time:</b> ele fica disponível na hora para a próxima partida, com 80% de entrosamento, e evolui jogando.</div>
    <div class="m-actions"><button class="btn ghost small" data-action="arrival-later">Decidir depois</button><button class="btn ghost small" data-action="arrival-plan" data-id="${p.id}" data-v="train">🏋️ Colocar para treinar</button><button class="btn primary small" data-action="arrival-plan" data-id="${p.id}" data-v="direct">⚽ Colocar direto no time</button></div>`;
}
function arrivalAnswer(k) {
  const a = ui.arrival; if (!a || a.step !== 'press') return;
  const p = findSquadPlayer(a.pid); if (!p) return;
  if (k === 'praise') { p.morale = clamp((p.morale || 70) + 5, 10, 100); p.integration = clamp((p.integration || 0) + 10, 0, 100); toast('Você elogiou o jogador na coletiva: moral +5 e entrosamento +10.'); }
  else if (k === 'project') { p.morale = clamp((p.morale || 70) + 2, 10, 100); p.integration = clamp((p.integration || 0) + 5, 0, 100); S.board = clamp((S.board || 60) + 1, 5, 100); toast('Você falou do projeto do clube: entrosamento +5 e confiança +1.'); }
  else if (k === 'pressure') { p.morale = clamp((p.morale || 70) - 3, 10, 100); p.integration = clamp((p.integration || 0) + 15, 0, 100); toast('Você cobrou intensidade: entrosamento +15, moral -3.'); }
  a.answer = k; a.step = 'plan';
  openModal(arrivalHTML());
}
function arrivalPlan(pid, mode) {
  const p = findSquadPlayer(pid); if (!p) return;
  if (!p.arrivalPending) { ui.arrival = null; closeModal(); return; }
  if (S.round < (p.arriveAt || 0)) { toast(`${p.name} ainda está em viagem.`); return; }
  p.arrivalPending = false; p.arrivedAt = S.round; p.arriveAt = null;
  if (mode === 'train') {
    p.integrationMode = 'train'; p.integration = clamp(p.integration || 0, 15, 45);
    toast(`${p.name} chegou ao time e foi colocado para treinar entrosamento.`);
    mail('Comissão Técnica', `${p.name} no treino de entrosamento`, `${p.name} chegou ao clube e vai treinar com o grupo para ganhar entrosamento. Ele fica à disposição quando atingir 100% de entrosamento.`, true, { link: 'tactics' });
  } else {
    p.integrationMode = 'direct'; p.integration = Math.max(p.integration || 0, 80);
    toast(`${p.name} chegou ao time e já está à disposição!`);
    mail('Comissão Técnica', `${p.name} à disposição`, `${p.name} chegou ao clube e foi colocado direto no time. Ele já pode jogar e ganha entrosamento a cada semana.`, true, { link: 'squad' });
  }
  ui.arrival = null; closeModal();
  ensureLineup(); ensureRoles(); saveCareer(false); render();
  if (!openNextArrival()) openNextDMDecision();
}
function progressIntegration(p, gained) {
  if (!p || p.integration == null) return false;
  if (p.integrationMode === 'train') {
    p.integration = clamp((p.integration || 0) + gained, 0, 100);
    if (p.integration >= 100) {
      p.integrationMode = 'direct'; p.integration = 100;
      mail('Comissão Técnica', `${p.name} está entrosado`, `${p.name} concluiu o treino de entrosamento e está à disposição para jogar.`, true, { link: 'lineup' });
      return true;
    }
    return false;
  }
  if (p.integrationMode === 'direct' && p.integration < 100) p.integration = clamp(p.integration + gained, 0, 100);
  return false;
}

// ===== Mercado e contratos =====
function computeAsk(p, seller, premium) {
  const club = (seller && typeof seller === 'object') ? seller : ((S.teams[seller] && typeof seller !== 'object') ? S.teams[seller] : null);
  const strength = club && club.strength != null ? club.strength : 75;
  const prem = premium != null ? premium : (() => { const v = sellerSaleVerdict(p, club || {}); return v.ok ? (v.premium || 0) : 0; })();
  let f = 1.0 + Math.random() * 0.25 + (club ? (strength - 75) * 0.004 : 0) + prem;
  if (p.scoutDeal && (p.scoutDealSeason == null || p.scoutDealSeason >= S.season)) f *= (1 - clamp(p.scoutDeal, 0, 60) / 100);
  return Math.max(300000, Math.round(p.value * f / 10000) * 10000);
}
function negoSeller(n) {
  if (!n) return null;
  if (n.seller) return n.seller;
  if (n.sellerIdx != null && S.teams[n.sellerIdx]) {
    const t = S.teams[n.sellerIdx];
    return { name: t.name, country: S.country || '', league: S.leagueName || '', teamIdx: n.sellerIdx, strength: t.strength, c1: t.c1, c2: t.c2 };
  }
  return null;
}
function rivalSeed(p) { return hashStr(String(p.id || p.name) + '|' + (S ? S.season : 1) + '|' + (p.name || '')); }
function rivalChance(p, club) {
  if (!club) return 0;
  const strong = p.ovr || 70;
  let chance = 0.16 + (strong - 70) * 0.035 + Math.max(0, (p.pot || strong) - strong) * 0.012 + (p.age <= 24 ? 0.08 : 0) - (p.age >= 32 ? 0.12 : 0);
  if (club.teamIdx != null) chance += 0.05;
  return clamp(chance, 0.06, 0.85);
}
function isDisputed(p) {
  const club = playerClub(p);
  if (!club) return false;
  const seed = rivalSeed(p);
  return ((seed % 1000) / 1000) <= rivalChance(p, club);
}
function rivalInterestFor(p, club) {
  if (!club) return [];
  const seed = rivalSeed(p);
  if (((seed % 1000) / 1000) > rivalChance(p, club)) return [];
  const strong = p.ovr || 70;
  const count = clamp(1 + (((seed >> 4) % 3) === 0 ? 1 : 0) + ((strong >= 82 || (p.pot || 0) >= 88) && ((seed >> 8) % 2) === 0 ? 1 : 0), 1, 3);
  const pool = []; const seen = new Set(); const cat = clubCatalog();
  if (cat) {
    for (const country of Object.keys(cat)) for (const lg of (cat[country] || [])) for (const tm of (lg.teams || [])) {
      if (club.name && tm.name === club.name) continue;
      if (myClub() && tm.name === myClub().name) continue;
      if (seen.has(tm.name)) continue;
      seen.add(tm.name);
      pool.push({ name: tm.name, country, league: lg.name || '', strength: worldClubStrength(tm.name, lg.id) });
    }
  }
  S.teams.forEach((t, i) => {
    if (i === 0 || seen.has(t.name) || (club.name && t.name === club.name)) return;
    seen.add(t.name);
    pool.push({ name: t.name, country: S.country || '', league: S.leagueName || '', teamIdx: i, strength: t.strength });
  });
  if (!pool.length) return [];
  const out = []; let k = seed >>> 0, guard = 0;
  while (out.length < count && guard++ < 120) {
    k = (Math.imul(k, 1103515245) + 12345) >>> 0;
    const c = pool[(k >>> 8) % pool.length];
    if (!c || out.some((r) => r.name === c.name)) continue;
    const vary = 1.02 + (((k >>> 4) % 34) / 100);
    const baseVal = Math.max(300000, p.value || 300000);
    const rawMax = baseVal * vary + Math.max(0, (c.strength || 75) - 78) * baseVal * 0.008;
    const floorAsk = Math.max(300000, p.ask || p.value || 300000);
    const max = Math.max(Math.round(floorAsk / 10000) * 10000, Math.round(rawMax / 10000) * 10000);
    out.push({ name: c.name, country: c.country || '', league: c.league || '', teamIdx: c.teamIdx != null ? c.teamIdx : null, strength: c.strength || 75, max, bid: 0 });
  }
  return out;
}
const AUCTION_FACTORS = [0.72, 0.83, 0.93, 1.0];
function auctionRound10k(v) { return Math.max(10000, Math.round((+v || 0) / 10000) * 10000); }
function openNego(pid) {
  let p = (S.market || []).find((x) => x.id === pid);
  if (!p) p = findMarketPlayer(pid);
  if (!p) { toast('Jogador não encontrado. Abra o clube ou busque pelo nome no mercado.'); return; }
  if (!isWindowOpen()) { toast('Janela de transferências fechada. ' + windowText()); return; }
  if (S.squad.length >= 80) { toast('Elenco cheio (máximo 80 atletas). Veja uma venda ou troca antes.'); return; }
  const club = playerClub(p);
  if (club && club.teamIdx === 0) { toast('Jogador não está mais disponível.'); return; }
  if (!club) p.freeAgent = true;
  const free = !club;
  if (!free) {
    const verdict = sellerSaleVerdict(p, club);
    if (!verdict.ok) {
      ui.nego = { pid, stage: 'refused', p: { id: p.id, name: p.name, pos: p.pos, age: p.age, ovr: p.ovr, pot: p.pot }, seller: club, refusal: verdict, years: p.contract || 1, demand: 0, ask: 0 };
      openModal(negoHTML());
      return;
    }
    p.ask = null;
  }
  const ask = free ? 0 : (p.ask || (p.ask = computeAsk(p, club)));
  const demand = p.demand || (p.demand = wageDemand(p, 'buy'));
  ui.nego = { pid, stage: free ? 'wage' : 'fee', ask, counter: null, fee: 0, free, sellerIdx: club && club.teamIdx != null ? club.teamIdx : null, seller: club || null, demand, pct: 100, years: 3, bonusPct: 8, refused: 0, swap: null, auction: null };
  if (!free) {
    const rivals = rivalInterestFor(p, club);
    if (rivals.length) {
      ui.nego.stage = 'auction';
      ui.nego.auction = { total: 4, round: 0, userBid: 0, top: 0, topRival: 0, rivals, log: [], done: false, player: { id: p.id, name: p.name, pos: p.pos, age: p.age, ovr: p.ovr, pot: p.pot }, sellerName: club.name };
    }
  }
  openModal(negoHTML());
}
function auctionBid(amount) {
  const n = ui.nego; if (!n || n.stage !== 'auction' || !n.auction) return;
  const a = n.auction;
  const p = findAnyPlayer(n.pid);
  if (!p) { toast('Jogador não está mais disponível.'); ui.nego = null; closeModal(); return; }
  if (a.done) return;
  const amt = auctionRound10k(amount);
  if (amt > S.cash) { toast('Caixa insuficiente para esse lance. Faltam ' + money(amt - S.cash) + '.'); return; }
  a.round++;
  a.userBid = amt;
  const f = AUCTION_FACTORS[Math.min(a.round - 1, 3)];
  a.rivals.forEach((r) => {
    const seed = hashStr(String(p.id) + '|' + r.name + '|' + a.round);
    const jitter = 0.96 + ((seed % 9) / 100);
    const bid = Math.min(r.max, auctionRound10k(r.max * f * jitter));
    r.bid = Math.max(r.bid || 0, bid);
  });
  a.topRival = a.rivals.reduce((m, r) => Math.max(m, r.bid || 0), 0);
  a.top = Math.max(a.userBid, a.topRival);
  const bestR = a.rivals.slice().sort((x, y) => (y.bid || 0) - (x.bid || 0))[0];
  a.log.unshift({ round: a.round, userBid: a.userBid, rivalBid: a.topRival, rivalName: bestR ? bestR.name : '' });
  if (a.round >= a.total) {
    a.done = true;
    if (a.userBid > a.topRival) {
      a.winner = 'user'; n.fee = a.userBid; n.stage = 'wage'; n.refused = 0; n.pct = 100; n.years = 3; n.bonusPct = 8;
      p.ask = null;
      toast(`Você venceu a disputa por ${p.name}: lance de ${money(a.userBid)}.`);
    } else {
      a.winner = 'rival'; const win = bestR || { name: 'Clube rival', bid: a.topRival, teamIdx: null };
      a.winRival = { name: win.name, country: win.country || '', league: win.league || '', teamIdx: win.teamIdx != null ? win.teamIdx : null, strength: win.strength || 75 };
      a.winBid = win.bid || a.topRival;
      n.stage = 'auctionLost';
      const prevRef = findClubForPlayer(p);
      if (prevRef) { removePlayerFromClubSquad(p); if (prevRef.kind === 'world') refreshWorldClubStrength(prevRef.club); else { prevRef.club.strength = clubStrengthFromSquad(prevRef.club); prevRef.club.lineup = aiPickLineup(prevRef.club).ids; } }
      S.market = S.market.filter((x) => x.id !== p.id);
      setClubInMarket(p, a.winRival);
      p.contract = randi(2, 5); p.st = emptyStats(); p.morale = 75; p.listed = false; refreshPlayer(p);
      const winRef = findClubForPlayer(p);
      if (winRef) {
        addPlayerToClubSquad(p, winRef.kind === 'ai' ? { name: winRef.club.name, teamIdx: winRef.idx } : { name: winRef.club.name, country: winRef.club.country, league: winRef.club.league });
        winRef.club.cash = Math.max(0, (winRef.club.cash || 0) - (a.winBid || 0));
        if (winRef.kind === 'ai') { winRef.club.strength = clamp(winRef.club.strength + 0.5, 68, 95); winRef.club.lineup = aiPickLineup(winRef.club).ids; }
        else refreshWorldClubStrength(winRef.club);
      }
      mail('Mercado', `Disputa perdida: ${p.name}`, `${a.winRival.name}${a.winRival.league ? ' (' + a.winRival.league + ')' : ''} ofereceu ${money(a.winBid)} e levou ${p.name} (${p.pos}, ${p.ovr})${a.sellerName ? ' do ' + a.sellerName : ''}. O jogador não está mais no mercado.`, false, { link: 'market' });
      saveCareer(false);
    }
  }
  openModal(negoHTML());
}
function negoWage() { const n = ui.nego; return Math.round(n.demand * n.pct / 100 / 100) * 100; }
function signingBonus() {
  const n = ui.nego; if (!n) return 0;
  const qv = n.swap ? (n.swap.val || 0) : 0;
  const base = (n.fee > 0 || qv > 0) ? n.fee + qv : (findAnyPlayer(n.pid) || {}).value || 0;
  const pct = n.bonusPct == null ? 8 : n.bonusPct;
  return Math.round(base * pct / 100 / 10000) * 10000;
}
function negoSatisfaction(p, n) {
  const wage = negoWage();
  const demand = Math.max(1, n.demand || wageOf(p));
  const r = wage / demand;
  const salarySat = clamp(45 + (r - 1) * 150, 0, 60);
  const years = n.years || 3;
  const yearsSat = years >= 5 ? 30 : years === 4 ? 26 : years === 3 ? 20 : 12;
  const bonusPct = n.bonusPct == null ? 8 : n.bonusPct;
  const bonusSat = clamp(bonusPct / 20, 0, 1) * 12;
  const mood = clamp(((p.morale == null ? 70 : p.morale) - 70) / 10, -3, 3);
  const rep = clamp(((S.rep == null ? 35 : S.rep) - 40) / 10, -2, 5);
  const club = playerClub(p);
  let bigClub = 0;
  if (club && club.teamIdx !== 0) { const myS = myClub() ? myClub().strength : 75; bigClub = clamp((club.strength - myS) * 0.25, -4, 6); }
  const score = clamp(Math.round(salarySat + yearsSat + bonusSat + mood + rep - bigClub), 0, 100);
  const need = 62;
  let reason = '';
  if (score < need) {
    if (salarySat < 38) reason = 'salário';
    else if (yearsSat < 20) reason = 'tempo de contrato';
    else reason = 'proposta';
  }
  return { score, need, reason, salarySat: Math.round(salarySat), yearsSat, bonusSat: Math.round(bonusSat) };
}
function negoHTML() {
  const n = ui.nego; if (!n) return '';
  if (n.stage === 'refused') {
    const pl = n.p || {}; const club = n.seller || {};
    const yrs = n.years || 3;
    const reasonTxt = n.refusal && n.refusal.reason === 'essential'
      ? `<b>${esc(club.name || 'O clube')}</b> recusou vender <b>${esc(pl.name || 'o jogador')}</b> agora: ele é peça importante do elenco e ainda tem <b>${yrs} ano(s) de contrato</b>. No meio da temporada o clube não abre mão dele nem por um valor alto.<br><br>Você pode pedir um <b>empréstimo</b> ou tentar comprar de novo no <b>fim da temporada</b>, ou quando o contrato estiver no último ano.`
      : `<b>${esc(club.name || 'O clube')}</b> não quer vender <b>${esc(pl.name || 'o jogador')}</b> agora. Tente novamente mais tarde ou peça um empréstimo.`;
    return `<h3>Venda recusada</h3>
      <div class="nego-head"><span class="pill pos-${pl.pos || 'MEI'}">${pl.pos || ''}</span><div class="grow"><b>${esc(pl.name || 'Jogador')}</b><div class="small muted">${pl.age || '-'} anos · geral ${pl.ovr || '-'}/potencial ${pl.pot || '-'} · clube: ${esc(sellerLabel(club))}</div></div></div>
      <div class="m-desc">${reasonTxt}</div>
      <div class="m-actions"><button class="btn primary small" data-action="loan" data-id="${pl.id}">Pedir empréstimo</button><button class="btn ghost small" data-action="nego-cancel">Fechar</button></div>`;
  }
  if (n.stage === 'auctionLost') {
    const a = n.auction || {}; const pl = a.player || {}; const wr = a.winRival || {};
    return `<h3>Disputa encerrada</h3><div class="m-desc"><b>${esc(wr.name || 'Clube rival')}</b>${wr.league ? ' (' + esc(wr.league) + ')' : ''} deu o maior lance na disputa: <b>${money(a.winBid || 0)}</b>, contra ${money(a.userBid || 0)} seus.<br>O rival levou <b>${esc(pl.name || 'o jogador')}</b> (${esc(pl.pos || '')}, geral ${pl.ovr || '-'}). O jogador não está mais no mercado.</div><div class="m-actions"><button class="btn primary small" data-action="nego-cancel">Ver outros jogadores</button></div>`;
  }
  if (n.stage === 'walkout') {
    const p0 = findAnyPlayer(n.pid);
    return `<h3>O jogador desistiu da conversa</h3><div class="m-desc"><b>${esc((p0 && p0.name) || 'O jogador')}</b> recusou as últimas propostas e encerrou as negociações com o seu clube. Você pode tentar de novo com outro jogador ou na próxima janela.</div><div class="m-actions"><button class="btn primary small" data-action="nego-cancel">Fechar</button></div>`;
  }
  const p = findAnyPlayer(n.pid); if (!p) return '<h3>Negociação</h3><div class="m-desc">Jogador não encontrado.</div><div class="m-actions"><button class="btn ghost small" data-action="nego-cancel">Fechar</button></div>';
  const seller = n.free ? null : negoSeller(n);
  const head = `<div class="nego-head"><span class="pill pos-${p.pos}">${p.pos}</span><div class="grow"><b>${esc(p.name)}</b><div class="small muted">${p.age} anos · geral ${p.ovr}/potencial ${p.pot} · ${n.free ? 'agente livre' : 'clube: ' + esc(sellerLabel(seller))}</div></div></div>`;
  if (n.stage === 'auction') {
    const a = n.auction || {};
    const topRival = (a.rivals || []).reduce((m, r) => Math.max(m, r.bid || 0), 0);
    const ref = Math.max(n.ask || 0, topRival || 0);
    let opts;
    if ((a.round || 0) === 0) {
      opts = [
        { label: 'Ofertar 85% do pedido · ' + money(auctionRound10k((n.ask || 0) * 0.85)), v: auctionRound10k((n.ask || 0) * 0.85) },
        { label: 'Ofertar o pedido · ' + money(n.ask || 0), v: (n.ask || 0) },
        { label: 'Ofertar 15% acima · ' + money(auctionRound10k((n.ask || 0) * 1.15)), v: auctionRound10k((n.ask || 0) * 1.15) }
      ];
    } else {
      opts = [
        { label: 'Cobrir / subir 3% · ' + money(auctionRound10k(ref * 1.03)), v: auctionRound10k(ref * 1.03) },
        { label: 'Subir 15% · ' + money(auctionRound10k(ref * 1.15)), v: auctionRound10k(ref * 1.15) },
        { label: 'Subir 28% · ' + money(auctionRound10k(ref * 1.28)), v: auctionRound10k(ref * 1.28) }
      ];
    }
    return `<h3>🔥 Disputa pelo jogador · ${a.round || 0}/${a.total || 4} chances</h3>${head}
      <div class="m-desc"><b>${esc(seller ? seller.name : 'O clube')}</b> pede <b>${money(n.ask)}</b> por <b>${esc(p.name)}</b>, mas outros clubes também querem o jogador.<br>Como funciona: são <b>4 chances</b> de lance. Em cada chance você e os rivais dão um lance; quem tiver o maior lance na 4ª chance leva o jogador. Em caso de empate, o jogador fica com o clube rival.<br>${(a.round || 0) > 0 ? `Maior lance rival agora: <b>${topRival ? money(topRival) : '—'}</b>${a.userBid ? ` · seu último lance: <b>${money(a.userBid)}</b>` : ''}` : `Clubes interessados: ${(a.rivals || []).map((r) => '🔥 ' + esc(r.name) + (r.league ? ' (' + esc(r.league) + ')' : '')).join(', ')}`}</div>
      ${(a.log || []).length ? `<div class="auc-log">${a.log.map((l) => `<div class="auc-item"><span><b>${l.round}ª chance</b> · você ${money(l.userBid)}</span><span>${esc(l.rivalName)} ${money(l.rivalBid)}</span></div>`).join('')}</div>` : ''}
      <div class="m-desc"><span class="small muted">Seu caixa: ${money(S.cash)}. O lance vencedor sai do caixa como taxa de transferência; depois você negocia o contrato com o jogador.</span></div>
      <div class="m-actions"><button class="btn ghost small" data-action="nego-cancel">Desistir</button>${opts.map((o) => `<button class="btn ${o.v > S.cash ? '' : 'primary'} small" data-action="auction-bid" data-id="${o.v}">${esc(o.label)}</button>`).join('')}</div>`;
  }
  if (n.stage === 'fee') {
    return `<h3>Negociar contratação</h3>${head}<div class="m-desc">O ${esc(seller.name)} pede <b>${money(n.ask)}</b> pelo jogador.<br>Valor de mercado: ${money(p.value)}. Salário pedido: ${money(n.demand)}/semana.<br>Você pode pagar o valor pedido ou tentar uma oferta menor.</div><div class="m-actions"><button class="btn ghost small" data-action="nego-cancel">Desistir</button><button class="btn ghost small" data-action="nego-offer" data-id="70">Ofertar 70% (${money(n.ask * 0.7)})</button><button class="btn ghost small" data-action="nego-offer" data-id="88">Ofertar 88% (${money(n.ask * 0.88)})</button><button class="btn ghost small" data-action="nego-swap-open">🔄 Trocar por jogador do elenco</button><button class="btn primary small" data-action="nego-pay" data-id="ask">Pagar ${money(n.ask)}</button></div>`;
  }
  if (n.stage === 'counter') {
    return `<h3>Contraproposta</h3>${head}<div class="m-desc">O ${esc(seller.name)} recusou a sua oferta de ${money(n.offer)}, mas fez uma contraproposta: <b>${money(n.counter)}</b>.<br>Valor de mercado: ${money(p.value)}.</div><div class="m-actions"><button class="btn ghost small" data-action="nego-cancel">Desistir</button><button class="btn primary small" data-action="nego-pay" data-id="counter">Aceitar ${money(n.counter)}</button></div>`;
  }
  if (n.stage === 'swap') {
    const q = findSquadPlayer(n.swap && n.swap.qid);
    if (!q) return `<h3>Troca de jogadores</h3><div class="m-desc">O jogador escolhido não está mais no elenco.</div><div class="m-actions"><button class="btn ghost small" data-action="nego-swap-open">Escolher outro</button><button class="btn ghost small" data-action="nego-cancel">Desistir</button></div>`;
    const val = swapValueOf(q, seller);
    const cash = Math.max(0, Math.round((n.ask - val) / 10000) * 10000);
    const bonus = Math.round((cash + val) * 0.08 / 10000) * 10000;
    const after = S.cash - cash - bonus;
    return `<h3>Troca de jogadores</h3>${head}<div class="m-desc">O ${esc(seller.name)} avalia o seu jogador <b>${esc(q.name)}</b> (${q.pos}, ${q.ovr}) em <b>${money(val)}</b> na troca.<br>Valor de mercado de ${esc(q.name)}: ${money(q.value)}${val !== q.value ? ' (ajuste por idade e força no elenco)' : ''}.<br>O ${esc(seller.name)} pede ${money(n.ask)} por ${esc(p.name)}: ${cash > 0 ? `falta pagar <b>${money(cash)}</b> em dinheiro.` : '<b>não precisa pagar nada em dinheiro</b>.'}${cash === 0 && val > n.ask ? '<br><span class="small muted">O clube não devolve dinheiro: a troca é aceita sem volta de caixa.</span>' : ''}<br>Luvas de assinatura (8% da troca): ${money(bonus)}.<br>Custo imediato: <b>${money(cash + bonus)}</b> · caixa depois: <b>${money(after)}</b>${after < 0 ? ' (atenção: caixa negativo!)' : ''}<br><span class="small muted">${esc(q.name)} vai para o ${esc(seller.name)}, sai do seu elenco e o salário dele sai da sua folha. Depois da troca ainda falta combinar o salário com ${esc(p.name)}.</span></div><div class="m-actions"><button class="btn ghost small" data-action="nego-swap-back">← Voltar</button><button class="btn ghost small" data-action="nego-cancel">Desistir</button><button class="btn primary small" data-action="nego-swap-try">Propor troca</button></div>`;
  }
  if (n.stage === 'wage') {
    const wage = negoWage();
    const bonus = signingBonus();
    const sat = negoSatisfaction(p, n);
    const satColor = sat.score >= sat.need ? '#46e0a1' : sat.score >= sat.need - 12 ? '#ffd23f' : '#ff6b6b';
    const bonusOpts = ['0', '5', '8', '15', '25'];
    const bonusBase = (n.fee > 0 || (n.swap && n.swap.val)) ? n.fee + (n.swap ? n.swap.val : 0) : p.value;
    return `<h3>Negociar com o jogador</h3>${head}<div class="m-desc">${n.swap ? `Troca acertada: <b>você cede ${esc(n.swap.name)}${n.fee > 0 ? ' + ' + money(n.fee) : ''}</b>.` : n.fee > 0 ? `Taxa acertada com o ${esc(seller ? seller.name : 'clube')}: <b>${money(n.fee)}</b>.` : 'O jogador é agente livre: negocie direto o contrato.'}<br>O jogador pede salário de <b>${money(n.demand)}/semana</b>. Ele aceita se estiver satisfeito com o salário, o tempo de contrato e as luvas. Se não estiver satisfeito, pode recusar e não vir para o seu time.<br><br>Salário ofertado: ${['95', '100', '115', '130'].map((pc) => `<button class="chip sm ${n.pct === +pc ? 'on' : ''}" data-action="nego-pct" data-id="${pc}">${pc}% · ${money(Math.round(n.demand * pc / 100 / 100) * 100)}</button>`).join(' ')}<br>Duração do contrato: ${['2', '3', '4', '5'].map((y) => `<button class="chip sm ${n.years === +y ? 'on' : ''}" data-action="nego-years" data-id="${y}">${y} anos</button>`).join(' ')}<br>Luvas de assinatura: ${bonusOpts.map((bp) => `<button class="chip sm ${(n.bonusPct == null ? 8 : n.bonusPct) === +bp ? 'on' : ''}" data-action="nego-bonus" data-id="${bp}">${bp}% · ${money(Math.round(bonusBase * bp / 100 / 10000) * 10000)}</button>`).join(' ')}<br><b>Moral / satisfação do jogador:</b> <b style="color:${satColor}">${sat.score}%</b> <span class="small muted">(precisa de ${sat.need}% para aceitar)</span><div class="sat-wrap"><span class="bar" style="flex:1"><i style="width:${clamp(sat.score, 0, 100)}%;background:${satColor}"></i></span></div><span class="small muted">Salário ${sat.salarySat}/60 · Contrato ${sat.yearsSat}/30 · Luvas ${sat.bonusSat}/12 · Moral atual ${p.morale}%</span><br>Luvas: ${money(bonus)} · Salário: ${money(wage)}/semana (${money(wage * 52)}/ano)<br><span class="small muted">O salário entra na folha semanal; luvas e taxa saem do caixa agora.</span>${n.refused ? `<br><span class="small" style="color:#ff8a8a">O jogador recusou a última proposta: não está satisfeito com ${esc(n.refuseReason || 'a proposta')} (${n.refuseScore || sat.score}% de satisfação; precisa de ${n.refuseNeed || sat.need}%).</span>` : ''}</div><div class="m-actions"><button class="btn ghost small" data-action="nego-cancel">Desistir</button><button class="btn primary small" data-action="nego-try">Fazer proposta ao jogador</button></div>`;
  }
  const wage = n.acceptedWage || negoWage();
  const bonus = n.bonus != null ? n.bonus : signingBonus();
  const totalNow = n.fee + bonus;
  const afterCash = S.cash - totalNow;
  const tw = travelWeeksFor(p, seller || playerClub(p));
  const arriveW = S.round + tw;
  const dealLine = n.swap ? `Troca: você cede <b>${esc(n.swap.name)}</b>${n.fee > 0 ? ` + <b>${money(n.fee)}</b> em dinheiro` : ' (sem dinheiro)'}` : `Taxa de transferência: ${n.fee > 0 ? money(n.fee) : 'sem custo (agente livre)'}`;
  return `<h3>Confirmar contratação</h3>${head}<div class="m-desc"><b>${esc(p.name)}</b> aceitou o contrato! (satisfação ${n.sat ? n.sat.score + '%' : 'ok'})<br>${dealLine}<br>Luvas de assinatura (${n.bonusPct == null ? 8 : n.bonusPct}%): ${money(bonus)}<br>Salário: <b>${money(wage)}/semana</b> por <b>${n.years} anos</b><br>Custo imediato: <b>${money(totalNow)}</b><br>Caixa depois: <b>${money(afterCash)}</b>${afterCash < 0 ? ' (atenção: caixa negativo!)' : ''}<br>Folha salarial semanal: ${money(wageBill())} → ${money(wageBill() + wage)}${n.swap ? `<br>O ${esc((seller && seller.name) || 'clube')} recebe <b>${esc(n.swap.name)}</b>: ele sai do seu elenco e aparece no mercado do clube.` : ''}<br>✈️ <b>Chegada estimada:</b> ${tw} ${plural(tw, 'semana', 'semanas')} de viagem — o jogador chega na semana ${Math.min(arriveW + 1, S.schedule.length)} (${weekDate(arriveW)}). Ao chegar, ele será apresentado em uma coletiva de imprensa; depois você escolhe: colocar para treinar entrosamento ou colocar direto no time.</div><div class="m-actions"><button class="btn ghost small" data-action="nego-cancel">Cancelar</button><button class="btn primary small" data-action="nego-confirm">Confirmar contratação</button></div>`;
}
function negoOffer(pct) {
  const n = ui.nego; if (!n || n.stage !== 'fee') return;
  const p = findAnyPlayer(n.pid); if (!p) return;
  const offer = Math.round(n.ask * pct / 100 / 10000) * 10000;
  const floor = Math.round(p.value * 0.78 / 10000) * 10000;
  if (offer >= floor) {
    n.offer = offer; n.counter = Math.max(offer, Math.round((offer + n.ask) / 2 / 10000) * 10000); n.stage = 'counter';
    openModal(negoHTML());
  } else {
    toast(`O ${(negoSeller(n) || { name: 'clube' }).name} recusou ${money(offer)}: quer perto de ${money(n.ask)}.`);
  }
}
function negoPay(which) {
  const n = ui.nego; if (!n) return;
  n.fee = which === 'counter' ? n.counter : n.ask;
  n.stage = 'wage'; n.refused = 0;
  openModal(negoHTML());
}
function negoTry() {
  const n = ui.nego; if (!n || n.stage !== 'wage') return;
  const p = findAnyPlayer(n.pid); if (!p) return;
  const sat = negoSatisfaction(p, n);
  if (sat.score >= sat.need) {
    n.acceptedWage = negoWage(); n.bonus = signingBonus(); n.sat = sat; n.refused = 0; n.stage = 'confirm';
    openModal(negoHTML());
  } else {
    n.refused = (n.refused || 0) + 1; n.refuseReason = sat.reason; n.refuseScore = sat.score; n.refuseNeed = sat.need;
    toast(`${p.name} recusou: não está satisfeito com ${sat.reason} (${sat.score}% de satisfação; precisa de ${sat.need}%).`);
    if (n.refused >= 4) n.stage = 'walkout';
    openModal(negoHTML());
  }
}
function negoConfirm() { snapshotUndo('Contratação de jogador');
  const n = ui.nego; if (!n || n.stage !== 'confirm') return;
  closeModal();
  const p = findMarketPlayer(n.pid); if (!p) { toast('Jogador não está mais disponível.'); ui.nego = null; return; }
  const swapP = n.swap ? findSquadPlayer(n.swap.qid) : null;
  if (n.swap && !swapP) { toast('O jogador da troca não está mais no elenco.'); ui.nego = null; return; }
  const bonus = n.bonus != null ? n.bonus : signingBonus();
  const total = n.fee + bonus;
  if (S.cash < total) { toast('Caixa insuficiente. Faltam ' + money(total - S.cash) + '.'); return; }
  if (S.squad.length - (swapP ? 1 : 0) + 1 > 80) { toast('Elenco cheio (máximo 80 atletas).'); return; }
  const seller = negoSeller(n) || playerClub(p);
  const fromClub = (seller && seller.teamIdx != null) ? S.teams[seller.teamIdx] : null;
  let swapFromClubName = '';
  let swapInClubName = '';
  if (swapP) {
    swapFromClubName = swapP.name;
    removeFromSquad(swapP);
    setClubInMarket(swapP, seller);
    swapP.st = emptyStats(); swapP.morale = 70; swapP.listed = null;
    refreshPlayer(swapP);
    S.market.unshift(swapP);
  }
  if (n.fee > 0) fin((swapP ? 'Troca: ' + p.name + ' por ' + swapP.name + ' (ajuste em dinheiro)' : 'Contratação: ' + p.name + ' (taxa)'), -n.fee, 'transferencia');
  if (bonus > 0) fin('Luvas: ' + p.name, -bonus, 'transferencia');
  if (n.acceptedWage == null) n.acceptedWage = negoWage();
  const tw = travelWeeksFor(p, seller);
  const arriveWeek = S.round + tw;
  const fromInfo = (seller && seller.name) ? { name: seller.name, country: seller.country || '', league: seller.league || '' } : null;
  const sRef = findClubForPlayer(p);
  if (sRef) {
    const sclub = sRef.club;
    removePlayerFromClubSquad(p);
    if (swapP) addPlayerToClubSquad(swapP, sRef.kind === 'ai' ? { name: sclub.name, teamIdx: sRef.idx } : { name: sclub.name, country: sclub.country || '', league: sclub.league || '' });
    sclub.cash = (sclub.cash || 0) + n.fee;
    if (sRef.kind === 'ai') { sclub.strength = clubStrengthFromSquad(sclub); sclub.lineup = aiPickLineup(sclub).ids; }
    else refreshWorldClubStrength(sclub);
    swapInClubName = sclub.name;
  }
  p.wage = n.acceptedWage; p.contract = n.years; p.clubIdx = null; delete p.wClub; delete p.freeAgent; delete p.ask; delete p.demand; delete p.loan; delete p.scoutDeal; delete p.scoutDealSeason; delete p.scouted;
  p.morale = clamp(n.sat ? 50 + n.sat.score * 0.4 : 72, 55, 92); p.cond = clamp(p.cond, 70, 100); p.form = 55;
  p.arriveAt = arriveWeek; p.arrivalPending = true; p.integration = 10; p.integrationMode = 'travel'; p.arrivedAt = null; p.arrivedFrom = fromInfo; p.arrivalFee = n.fee; p.arrivalBonus = bonus;
  S.market = S.market.filter((x) => x.id !== p.id);
  S.squad.push(p);
  if (fromClub) swapInClubName = fromClub.name;
  const dealTxt = swapP ? `Em troca, o ${swapInClubName || (seller && seller.name) || 'clube'} recebeu ${swapFromClubName} (${swapP.pos}, ${swapP.ovr})${n.fee > 0 ? ' e ' + money(n.fee) : ''}. ${swapFromClubName} saiu do seu elenco, o salário dele saiu da folha e ele aparece no mercado do clube.` : '';
  mail('Mercado', swapP ? `Troca concluída: ${p.name} por ${swapFromClubName}` : `Contratação concluída: ${p.name}`, `${p.name} (${p.pos}, ${p.ovr}) assinou por ${n.years} ${plural(n.years, 'ano', 'anos')}. Custo: ${n.fee > 0 ? money(n.fee) + (swapP ? ' em dinheiro + ' : ' de taxa + ') : ''}${money(bonus)} de luvas. Salário de ${money(p.wage)}/semana entra na folha a partir de agora.${fromInfo ? ' Veio do ' + sellerLabel(fromInfo) + '.' : ' É agente livre.'}${dealTxt}${fromClub && !swapP ? ' O ' + fromClub.name + ' recebeu o dinheiro e perdeu força no elenco.' : ''} Chegada estimada: ${tw} ${plural(tw, 'semana', 'semanas')} de viagem — semana ${Math.min(arriveWeek + 1, S.schedule.length)} (${weekDate(arriveWeek)}). Ao chegar, o jogador será apresentado em coletiva de imprensa.`, true, { link: 'squad' });
  unlockAch('janela');
  trackDeal();
  ui.nego = null;
  sfx.play('deal');
  toast(swapP ? `${p.name} chega em troca de ${swapFromClubName}! Viagem: ${tw} ${plural(tw, 'semana', 'semanas')}.` : `${p.name} é o novo reforço do ${myClub().name}! Chega em ${tw} ${plural(tw, 'semana', 'semanas')}.`);
  ensureLineup(); ensureRoles();
  saveCareer(false); render();
}
// ===== Troca de jogadores =====
function swapValueOf(q, seller) {
  let v = q.value * (q.age <= 24 ? 1.08 : q.age >= 31 ? 0.9 : 1);
  if (seller && q.ovr > seller.strength + 4) v *= 1.05;
  return Math.round(v / 10000) * 10000;
}
function negoSwapOpen() {
  const n = ui.nego; if (!n || n.stage !== 'fee' || n.free) return;
  const list = S.squad.filter((q) => !q.loan).sort((a, b) => b.value - a.value);
  if (!list.length) { toast('Você não tem jogadores disponíveis para oferecer na troca.'); return; }
  const seller = negoSeller(n);
  openModal(`<h3>Quem você oferece na troca?</h3><div class="m-desc">Escolha um jogador do seu elenco para oferecer ao ${esc(seller ? seller.name : 'clube')} por ${esc((findAnyPlayer(n.pid) || {}).name || 'o reforço')}. O valor dele na troca aparece em cada linha.</div><div class="sq-grid" style="max-height:52vh;overflow:auto">${list.map((q) => { const val = swapValueOf(q, seller); const cash = Math.max(0, Math.round((n.ask - val) / 10000) * 10000); return `<button type="button" class="brow" data-action="nego-swap-pick" data-id="${q.id}"><span class="pos ${q.pos}">${q.pos}</span><span class="grow"><b>${esc(q.name)}</b> <span class="small muted">${q.age} anos · geral ${q.ovr}${S.lineup.includes(q.id) ? ' · titular' : ''}</span></span><span class="small gold">${money(val)}</span><span class="small muted">${cash > 0 ? '+ ' + money(cash) : 'troca direta'}</span></button>`; }).join('')}</div><div class="m-actions"><button class="btn ghost small" data-action="nego-cancel">Desistir</button></div>`);
}
function negoSwapPick(qid) {
  const n = ui.nego; if (!n || n.stage !== 'fee' || n.free) return;
  const q = findSquadPlayer(qid); if (!q) return;
  if (q.loan) { toast('Jogador emprestado não pode entrar na troca.'); return; }
  const seller = negoSeller(n);
  const val = swapValueOf(q, seller);
  n.swap = { qid, name: q.name, val };
  n.stage = 'swap';
  openModal(negoHTML());
}
function negoSwapTry() {
  const n = ui.nego; if (!n || n.stage !== 'swap' || !n.swap) return;
  const q = findSquadPlayer(n.swap.qid); if (!q) { toast('Jogador não está mais no elenco.'); return; }
  const val = swapValueOf(q, negoSeller(n));
  n.swap.name = q.name; n.swap.val = val;
  n.fee = Math.max(0, Math.round((n.ask - val) / 10000) * 10000);
  n.stage = 'wage'; n.refused = 0;
  openModal(negoHTML());
}
// ===== Empréstimos =====
function loanMinShare(p, club) {
  const st = club ? club.strength : 75;
  if (p.ovr > st + 1) return 100;
  if (p.ovr >= st - 2) return 75;
  return 50;
}
function loanFeeOf(p, club) {
  const st = club ? club.strength : 75;
  const base = p.value * (p.age <= 23 ? 0.05 : 0.09) + (p.ovr > st + 1 ? p.value * 0.04 : 0);
  return Math.max(100000, Math.round(base / 50000) * 50000);
}
function openLoan(pid) {
  let p = (S.market || []).find((x) => x.id === pid);
  if (!p) p = findMarketPlayer(pid);
  if (!p) { toast('Jogador não encontrado. Abra o clube ou busque pelo nome no mercado.'); return; }
  if (!isWindowOpen()) { toast('Janela de transferências fechada. ' + windowText()); return; }
  if (S.squad.length >= 80) { toast('Elenco cheio (máximo 80 atletas). Veja uma venda, empréstimo ou troca antes.'); return; }
  const pClub = playerClub(p);
  if (!pClub) { toast('Jogador é agente livre: negocie a contratação dele.'); return; }
  if (pClub.teamIdx === 0) { toast('Jogador não está mais disponível.'); return; }
  const sellerIdx = pClub.teamIdx != null ? pClub.teamIdx : null;
  const worldName = pClub.teamIdx == null ? pClub.name : null;
  const club = sellerIdx != null ? S.teams[sellerIdx] : ensureWorldClub(worldName, { name: pClub.name, country: pClub.country || '', league: pClub.league || '', strength: pClub.strength || 75 });
  if (!club) { toast('Clube de origem não encontrado.'); return; }
  const ask = loanFeeOf(p, club);
  ui.loan = { pid, sellerIdx, worldName, sellerMeta: pClub, base: ask, fee: ask, share: loanMinShare(p, club), discounted: false };
  openModal(loanHTML());
}
function loanHTML() {
  const l = ui.loan; if (!l) return '';
  const p = findAnyPlayer(l.pid); if (!p) return '<h3>Empréstimo</h3><div class="m-desc">Jogador não encontrado.</div>';
  const club = loanClubOf(l) || {};
  const minShare = loanMinShare(p, club);
  const share = clamp(+l.share || 0, 0, 100);
  const mine = Math.round(p.wage * share / 100);
  const theirs = p.wage - mine;
  const can = share >= minShare;
  return `<h3>Pedir empréstimo</h3><div class="nego-head"><span class="pill pos-${p.pos}">${p.pos}</span><div class="grow"><b>${esc(p.name)}</b><div class="small muted">${p.age} anos · geral ${p.ovr}/potencial ${p.pot} · ${esc(club.name || 'clube')} (força ${club.strength})</div></div></div><div class="m-desc">O ${esc(club.name)} aceita emprestar o jogador <b>até o fim da temporada ${S.season}</b>: ele volta ao clube de origem no fim da temporada (ou antes, se você devolver com a janela aberta).<br>Taxa de empréstimo pedida: <b>${money(l.fee)}</b>${l.discounted && l.fee < l.base ? ' (desconto aplicado)' : ''}. Valor de mercado: ${money(p.value)} · salário: ${money(p.wage)}/semana.<br><br>Quanto do salário você paga: ${['50', '75', '100'].map((pc) => `<button class="chip sm ${share === +pc ? 'on' : ''}" data-action="loan-share" data-id="${pc}">${pc}%</button>`).join(' ')}<br>Você paga <b>${money(mine)}/semana</b> · o ${esc(club.name)} paga ${money(theirs)}/semana.<br>O ${esc(club.name)} só libera o jogador com <b>${minShare}% ou mais</b> do salário.${can ? '' : `<br><span class="small" style="color:#ff8a8a">Aumente a sua parte para ${minShare}% para fechar o empréstimo.</span>`}<br><span class="small muted">A taxa sai do caixa agora. A sua parte do salário entra na folha semanal. Jogador emprestado não pode ser vendido nem renovado.</span></div><div class="m-actions"><button class="btn ghost small" data-action="nego-cancel">Desistir</button><button class="btn ghost small" data-action="loan-discount" ${l.discounted ? 'disabled' : ''}>Pedir 30% de desconto</button><button class="btn primary small" data-action="loan-confirm" ${can ? '' : 'disabled'}>Confirmar empréstimo</button></div>`;
}
function loanDiscount() {
  const l = ui.loan; if (!l || l.discounted) return;
  const p = findAnyPlayer(l.pid); const club = loanClubOf(l);
  l.discounted = true;
  if (p && club && p.ovr <= club.strength) { l.fee = Math.max(100000, Math.round(l.base * 0.7 / 10000) * 10000); toast(`O ${club.name} aceitou reduzir a taxa em 30%.`); }
  else { l.fee = l.base; toast(`O ${club ? club.name : 'clube'} recusou o desconto: o jogador é importante para o time.`); }
  openModal(loanHTML());
}
function loanConfirm() { snapshotUndo('Empréstimo de jogador');
  const l = ui.loan; if (!l) return;
  const p = findMarketPlayer(l.pid); if (!p) { toast('Jogador não está mais disponível.'); ui.loan = null; closeModal(); return; }
  const club = loanClubOf(l);
  if (!isWindowOpen()) { toast('Janela de transferências fechada. ' + windowText()); closeModal(); return; }
  if (S.squad.length >= 80) { toast('Elenco cheio (máximo 80 atletas).'); return; }
  if (l.share < loanMinShare(p, club)) { toast(`O ${club.name} só aceita com ${loanMinShare(p, club)}% ou mais do salário.`); return; }
  if (S.cash < l.fee) { toast('Caixa insuficiente. Faltam ' + money(l.fee - S.cash) + '.'); return; }
  closeModal();
  if (l.fee > 0) fin('Empréstimo: ' + p.name + ' (taxa)', -l.fee, 'transferencia');
  const originRef = findClubForPlayer(p);
  const originName = club ? club.name : (l.worldName || 'clube');
  if (originRef) {
    removePlayerFromClubSquad(p);
    originRef.club.cash = (originRef.club.cash || 0) + l.fee;
    if (originRef.kind === 'ai') { originRef.club.strength = clubStrengthFromSquad(originRef.club); originRef.club.lineup = aiPickLineup(originRef.club).ids; }
    else refreshWorldClubStrength(originRef.club);
  }
  p.loan = { from: l.sellerIdx != null ? l.sellerIdx : null, fromWorld: l.worldName || null, fromName: originName, until: S.season, wagePct: l.share, fee: l.fee };
  p.clubIdx = null; delete p.wClub; delete p.freeAgent; delete p.ask; delete p.demand; delete p.loanOut; clearArrival(p);
  p.st = emptyStats(); p.cond = clamp(p.cond, 70, 100); p.morale = 70; p.form = 55;
  S.market = S.market.filter((x) => x.id !== p.id);
  S.squad.push(p);
  if (club && !originRef) club.strength = clamp(club.strength - 0.4, 68, 95);
  mail('Mercado', `Empréstimo fechado: ${p.name}`, `${p.name} (${p.pos}, ${p.ovr}) chega por empréstimo do ${club.name} até o fim da temporada ${S.season}. Taxa: ${money(l.fee)}. Você paga ${l.share}% do salário (${money(wageCost(p))}/semana) e o ${club.name} paga o restante. Ele não pode ser vendido nem renovado e volta ao clube de origem no fim da temporada.`, true, { link: 'squad' });
  unlockAch('janela');
  trackDeal();
  ui.loan = null;
  sfx.play('deal');
  toast(`${p.name} chega por empréstimo do ${club.name}!`);
  ensureLineup(); ensureRoles();
  saveCareer(false); render();
}
function loanOutOpen(pid) {
  const p = findSquadPlayer(pid); if (!p) return;
  if (p.loan) { toast('Jogador emprestado a você não pode ser emprestado de novo.'); return; }
  if (!isWindowOpen()) { toast('Janela de transferências fechada. ' + windowText()); return; }
  if (S.squad.length <= 15) { toast('Elenco curto: você precisa de pelo menos 16 atletas para emprestar alguém.'); return; }
  const pool = S.teams.map((t, i) => ({ t, i })).filter((x) => x.i > 0);
  const good = pool.filter((x) => x.t.strength <= p.ovr + 3);
  const chosen = pick(good.length ? good : pool);
  const fee = Math.max(100000, Math.round(p.value * 0.04 / 50000) * 50000);
  ui.loanOut = { pid, toIdx: chosen.i, fee };
  confirmModal('Emprestar jogador', `Emprestar <b>${esc(p.name)}</b> (${p.pos}, ${p.ovr}) ao <b>${esc(chosen.t.name)}</b> até o fim da temporada ${S.season}?<br>Você recebe <b>${money(fee)}</b> de taxa agora. O salário de ${money(p.wage)}/semana sai da sua folha (o clube paga tudo).${S.lineup.includes(p.id) ? '<br>Ele é titular: a escalação será ajustada.' : ''}<br>Ele volta ao seu elenco no fim da temporada. O contrato continua contando e ele evolui jogando no clube novo.`, 'Confirmar empréstimo', 'loan-out-do', p.id, false);
}
function loanOutDo(pid) { snapshotUndo('Empréstimo de saída');
  closeModal();
  const lo = ui.loanOut && ui.loanOut.pid === pid ? ui.loanOut : null;
  const p = findSquadPlayer(pid); if (!p || !lo) return;
  ui.loanOut = null;
  if (p.loan) { toast('Jogador emprestado a você não pode ser emprestado de novo.'); return; }
  if (!isWindowOpen()) { toast('Janela de transferências fechada. ' + windowText()); return; }
  if (S.squad.length <= 15) { toast('Elenco curto: você precisa de pelo menos 16 atletas para emprestar alguém.'); return; }
  const buyer = S.teams[lo.toIdx];
  fin('Empréstimo de ' + p.name + ' (taxa)', lo.fee, 'transferencia');
  trackDeal();
  ['apps', 'mins', 'goals', 'assists', 'yc', 'rc', 'ratingSum', 'ratingN'].forEach((k) => { p.tot[k] = (p.tot[k] || 0) + (p.st[k] || 0); p.st[k] = 0; });
  removeFromSquad(p);
  setClubInMarket(p, { teamIdx: lo.toIdx });
  p.morale = 70; p.listed = null;
  p.loanOut = { toIdx: lo.toIdx, until: S.season, fee: lo.fee };
  S.loanOut = S.loanOut || [];
  S.loanOut.push(p);
  buyer.strength = clamp(buyer.strength + 0.4, 68, 95);
  if (Array.isArray(buyer.squad) && !buyer.squad.some((x) => x.id === p.id)) buyer.squad.push(p);
  buyer.lineup = aiPickLineup(buyer).ids;
  mail('Mercado', `Empréstimo: ${p.name}`, `${p.name} (${p.pos}, ${p.ovr}) foi emprestado ao ${buyer.name} até o fim da temporada ${S.season}. Taxa recebida: ${money(lo.fee)}. O salário de ${money(p.wage)}/semana sai da sua folha e ele volta ao elenco no fim da temporada.`, true, { link: 'market' });
  toast(`${p.name} emprestado ao ${buyer.name}.`);
  ensureLineup(); ensureRoles();
  saveCareer(false); render();
}
function loanReturn(pid) {
  const p = findSquadPlayer(pid); if (!p || !p.loan) return;
  if (!isWindowOpen()) { toast('Devoluções só podem ser feitas com a janela aberta. ' + windowText()); return; }
  if (S.squad.length - 1 < 14) { toast('Elenco muito curto para devolver o jogador (mínimo de 14 atletas).'); return; }
  const club = p.loan.fromWorld ? ensureWorldClub(p.loan.fromWorld, { name: p.loan.fromWorld }) : (S.teams[p.loan.from] || null);
  confirmModal('Devolver ao clube de origem', `Devolver <b>${esc(p.name)}</b> ao <b>${esc(club ? club.name : 'clube de origem')}</b> antes do fim do empréstimo?<br>A taxa paga não é devolvida. A sua parte do salário (${money(wageCost(p))}/semana) sai da folha.${S.lineup.includes(p.id) ? '<br>Ele é titular: a escalação será ajustada.' : ''}`, 'Devolver jogador', 'loan-return-do', p.id, true);
}
function loanReturnDo(pid) {
  closeModal();
  const p = findSquadPlayer(pid); if (!p || !p.loan) return;
  if (!isWindowOpen()) { toast('Devoluções só podem ser feitas com a janela aberta. ' + windowText()); return; }
  if (S.squad.length - 1 < 14) { toast('Elenco muito curto para devolver o jogador (mínimo de 14 atletas).'); return; }
  const fromIdx = p.loan.from != null ? p.loan.from : null;
  const fromWorld = p.loan.fromWorld || null;
  const club = fromWorld ? ensureWorldClub(fromWorld, { name: fromWorld }) : (S.teams[fromIdx] || null);
  removeFromSquad(p);
  delete p.loan; p.ask = null; delete p.demand; delete p.freeAgent; clearArrival(p); p.st = emptyStats();
  if (fromWorld) { p.clubIdx = null; p.wClub = { name: fromWorld, country: (club && club.country) || '', league: (club && club.league) || '', strength: (club && club.strength) || 75 }; }
  else { p.clubIdx = fromIdx; delete p.wClub; }
  if (club) {
    if (Array.isArray(club.squad) && !club.squad.some((x) => x.id === p.id)) club.squad.push(p);
    if (fromWorld) refreshWorldClubStrength(club);
    else { club.strength = clubStrengthFromSquad(club); club.lineup = aiPickLineup(club).ids; }
  }
  S.market.unshift(p);
  mail('Mercado', `Empréstimo encerrado: ${p.name}`, `${p.name} foi devolvido ao ${club ? club.name : 'clube de origem'} antes do fim do empréstimo. A sua parte do salário saiu da sua folha.`, true, { link: 'market' });
  toast(`${p.name} devolvido ao ${club ? club.name : 'clube de origem'}.`);
  ensureLineup(); ensureRoles();
  saveCareer(false); render();
}
function renderMedical() {
  const lv = S.fac.medical || 0;
  const med = S.staff ? S.staff.medical : null;
  const q = med ? med.quality : 0;
  const pend = S.squad.filter((p) => p.dmState === 'pending' && (p.inj || 0) > 0);
  const treat = S.squad.filter((p) => (p.inj || 0) > 0 && dmStateOf(p) !== 'pending');
  const ready = S.squad.filter((p) => p.dmState === 'ready');
  const procList = (p) => {
    const type = p.injType || 'Lesão muscular';
    const weeks = p.inj || 0;
    const procs = (p.injProc && p.injProc.length) ? p.injProc : dmProcedures(type, weeks);
    const total = Math.max(p.injTotal || weeks || 1, 1);
    const pct = dmStateOf(p) === 'treat' ? clamp(1 - weeks / total, 0, 1) : 0;
    const doneN = Math.floor(procs.length * pct);
    return procs.map((x, i) => `<li class="${i < doneN ? 'done' : ''}">${i < doneN ? '✅' : '⏳'} ${esc(x)}</li>`).join('');
  };
  const typeTag = (p) => {
    const type = p.injType || 'Lesionado';
    const weeks = p.inj || 0;
    return `<span class="tag red">🩹 ${esc(type)} · ${weeks} sem</span>`;
  };
  const base = (p) => `<div class="dm-head"><span class="pos ${p.pos}">${p.pos}</span><div class="grow"><div class="dm-name">${esc(p.name)}</div><div class="small muted">${p.age} anos · geral ${p.ovr} · condição ${p.cond}%</div></div><button class="btn small ghost" data-action="player-info" data-id="${p.id}">Ficha</button></div>`;
  const pendCard = (p) => {
    const weeks = p.inj || 0;
    const retWeek = S.round + weeks;
    const canSell = isWindowOpen() && S.squad.length > 14 && !p.loan;
    return `<div class="card dm-card">${base(p)}
      <div class="row wrap" style="gap:.25rem">${typeTag(p)}<span class="tag warn">Aguardando sua decisão</span></div>
      <div class="dm-meta"><b>Como se lesionou:</b> ${esc(p.injCause || 'Atividades do clube')}<br><b>Tempo estimado:</b> ${weeks} ${plural(weeks, 'semana', 'semanas')} de jogo · retorno previsto na semana ${Math.min(retWeek + 1, S.schedule.length)} (${weekDate(retWeek)})<br><b>Procedimentos:</b></div>
      <ul class="dm-procs">${procList(p)}</ul>
      <div class="row wrap" style="gap:.3rem;margin-top:.15rem">
        <button class="btn small primary" data-action="dm-send" data-id="${p.id}">🏥 Mandar ao Departamento Médico</button>
        <button class="btn small danger" data-action="dm-sell" data-id="${p.id}" ${canSell ? '' : 'disabled'}>💸 Vender jogador</button>
      </div>
      ${canSell ? '' : `<div class="small" style="color:#ffb35c">${p.loan ? 'Jogador emprestado não pode ser vendido.' : !isWindowOpen() ? 'Venda disponível só com a janela de transferências aberta.' : 'Elenco no mínimo de 14 atletas: venda indisponível agora.'}</div>`}
    </div>`;
  };
  const treatCard = (p) => {
    const type = p.injType || 'Lesão muscular';
    const weeks = p.inj || 0;
    const total = Math.max(p.injTotal || weeks || 1, 1);
    const pct = Math.round(100 * clamp(1 - weeks / total, 0, 1));
    const retWeek = S.round + weeks;
    return `<div class="card dm-card">${base(p)}
      <div class="row wrap" style="gap:.25rem">${typeTag(p)}<span class="tag">No departamento médico</span></div>
      <div class="dm-meta"><b>Como se lesionou:</b> ${esc(p.injCause || 'Atividades do clube')}<br><b>Tempo restante:</b> ${weeks} ${plural(weeks, 'semana', 'semanas')} de jogo · retorno previsto na semana ${Math.min(retWeek + 1, S.schedule.length)} (${weekDate(retWeek)})</div>
      <div class="row" style="gap:.4rem"><span class="bar" style="flex:1"><i style="width:${pct}%;background:#46e0a1"></i></span><span class="small"><b>${pct}%</b></span></div>
      <div class="dm-meta"><b>Procedimentos para a recuperação:</b></div>
      <ul class="dm-procs">${procList(p)}</ul>
    </div>`;
  };
  const readyCard = (p) => `<div class="card dm-card">${base(p)}
      <div class="row wrap" style="gap:.25rem"><span class="tag" style="color:#9ff5cf;border-color:rgba(70,224,161,.4)">✅ Em forma</span><span class="tag">${esc(p.injType || 'Recuperado')} · recuperação concluída</span></div>
      <div class="dm-meta"><b>${esc(p.name)} está em forma. Deseja entregar novamente no time?</b></div>
      <div class="row wrap" style="gap:.3rem"><button class="btn small primary" data-action="dm-return" data-id="${p.id}">✅ Entregar novamente ao time</button></div>
    </div>`;
  return `${head('Departamento Médico', `DM nível ${lv}/5 · equipe médica ${med ? esc(med.name) + ' (' + q + ')' : 'sem médico'} · ${treat.length} em tratamento · ${pend.length} aguardando decisão · ${ready.length} em forma`, `<button class="btn small ghost" data-action="go" data-screen="staff">Comissão e obras →</button>`)}
    <div class="card" style="margin-bottom:.5rem;border-color:rgba(90,170,255,.35)"><div class="row" style="align-items:center;gap:.5rem"><span style="font-size:1.2rem">💡</span><div><div class="strong" style="font-size:.85rem">Dica de departamento médico</div><div class="small muted">Trate jogadores lesionados para recuperá-los rapidamente. Invista em DM e médico de qualidade para acelerar a recuperação. Jogadores em forma voltam ao time titular.</div></div></div></div>
    <div class="tiles" style="margin-bottom:.5rem">
      <div class="tile"><div class="k">Em tratamento</div><div class="v">${treat.length}</div><div class="s">lesionados no DM</div></div>
      <div class="tile"><div class="k">Aguardando decisão</div><div class="v">${pend.length}</div><div class="s">DM ou vender</div></div>
      <div class="tile"><div class="k">Em forma</div><div class="v">${ready.length}</div><div class="s">entregar ao time</div></div>
      <div class="tile"><div class="k">Departamento</div><div class="v">Nível ${lv}</div><div class="s">recuperação mais rápida</div></div>
      <div class="tile"><div class="k">Risco de lesão</div><div class="v">${S.medical.injuryRisk || 0}%</div><div class="s">baseado em treino e carga</div></div>
      <div class="tile"><div class="k">Reabilitação</div><div class="v">${S.medical.rehabProgress || 0}%</div><div class="s">progresso do DM</div></div>
      <div class="tile"><div class="k">Orçamento médico</div><div class="v">${money(S.medical.medicalBudget || 0)}</div><div class="s">investimento em saúde</div></div>
    </div>
    ${pend.length ? `<div class="section-title">🩹 Aguardando sua decisão</div><div class="grid cols-2">${pend.map(pendCard).join('')}</div>` : ''}
    ${ready.length ? `<div class="section-title">✅ Em forma · deseja entregar novamente no time?</div><div class="grid cols-2">${ready.map(readyCard).join('')}</div>` : ''}
    ${treat.length ? `<div class="section-title">🏥 Em tratamento</div><div class="grid cols-2">${treat.map(treatCard).join('')}</div>` : ''}
    ${(!pend.length && !ready.length && !treat.length) ? `<div class="card"><h3>Nenhum jogador lesionado</h3><div class="small muted" style="line-height:1.45">Quando um jogador se lesionar no treino ou na partida, ele aparece aqui. Você escolhe: mandar para o Departamento Médico ou vender o jogador. No DM ele cumpre o tempo estimado em semanas do jogo; quando terminar, ele fica em forma e você decide se entrega ele novamente ao time.</div><div class="row wrap" style="margin-top:.45rem"><button class="btn small ghost" data-action="go" data-screen="squad">Ver elenco</button><button class="btn small ghost" data-action="go" data-screen="staff">Comissão e obras</button></div></div>` : ''}
    <div class="card" style="margin-top:.5rem"><div class="small muted" style="line-height:1.45">🩺 O Departamento Médico (nível ${lv}/5) e a equipe médica ${q ? '(' + q + ')' : ''} deixam a recuperação mais rápida nos treinos e reduzem o risco de lesões. O tempo estimado é contado em semanas do jogo: cada rodada jogada desconta uma semana de quem está lesionado. Lesionados e jogadores em forma aguardando retorno não podem jogar até a definição.</div></div>`;
}
function sellPlayer(id) { snapshotUndo('Venda de jogador');
  closeModal();
  const p = findSquadPlayer(id); if (!p) return;
  if (p.loan) { toast('Jogador emprestado não pode ser vendido. Devolva-o ao clube de origem primeiro.'); return; }
  if (S.squad.length <= 14) { toast('Elenco muito curto para vender (mínimo de 14 atletas).'); return; }
  if (!isWindowOpen()) { toast('Janela de transferências fechada. ' + windowText()); return; }
  const fee = p.value;
  const buyerIdx = randi(1, S.teams.length - 1);
  const buyer = S.teams[buyerIdx];
  fin('Venda: ' + p.name, fee, 'transferencia');
  trackDeal();
  S.squad = S.squad.filter((x) => x.id !== id);
  S.lineup = (S.lineup || []).map((x) => (x === id ? null : x));
  delete S.goals[id]; if (S.cards) delete S.cards[id];
  S.offers = (S.offers || []).filter((o) => o.pid !== id);
  S.train.indiv = (S.train.indiv || []).filter((x) => x.pid !== id);
  S.promises = (S.promises || []).filter((x) => x.pid !== id);
  setClubInMarket(p, { teamIdx: buyerIdx });
  p.st = emptyStats(); p.morale = 70;
  p.dmState = null; p.injCause = null; p.injProc = null; p.injAt = null; p.injRound = null; p.injTotal = 0;
  S.market.unshift(p);
  buyer.strength = clamp(buyer.strength + 0.5, 68, 95);
  mail('Mercado', `Venda concluída: ${p.name}`, `${p.name} (${p.pos}, ${p.ovr}) foi vendido ao ${buyer.name} por ${money(fee)}. O dinheiro entrou no caixa e o salário de ${money(p.wage)}/semana saiu da folha. Ele aparece no mercado do ${buyer.name}.`, true, { link: 'market' });
  ensureLineup(); ensureRoles();
  toast(`${p.name} vendido por ${money(fee)}.`);
  saveCareer(false); render();
  if (!openNextArrival()) openNextDMDecision();
}
function cleanOffers() { S.offers = (S.offers || []).filter((o) => o.expires >= S.round && findSquadPlayer(o.pid)); }
function generateOffers() {
  cleanOffers();
  if (S.seasonOver) return;
  const cands = S.squad.filter((p) => !isAbsent(p) && !p.loan);
  if (!cands.length || S.offers.length >= 3) return;
  const chance = isWindowOpen() ? 0.5 : 0.28;
  if (Math.random() > chance) return;
  const n = Math.min(randi(1, 2), 3 - S.offers.length, cands.length);
  const used = new Set(S.offers.map((o) => o.pid));
  for (let i = 0; i < n; i++) {
    const pool = cands.filter((p) => !used.has(p.id)); if (!pool.length) break;
    const p = pick(pool);
    const buyerIdx = randi(1, S.teams.length - 1);
    const buyer = S.teams[buyerIdx];
    const mult = 0.82 + Math.random() * 0.62 + (buyer.strength - 78) * 0.008;
    const amount = Math.max(300000, Math.round(p.value * mult / 10000) * 10000);
    S.offers.push({ id: uid('o'), pid: p.id, buyerIdx, amount, expires: S.round + 2 });
    used.add(p.id);
    mail('Mercado', `Proposta por ${p.name}`, `${buyer.name} ofereceu ${money(amount)} por ${p.name} (${p.pos}, ${p.ovr}, valor de mercado ${money(p.value)}). A proposta vale por 2 semanas. Responda em Propostas.`, false, { link: 'offers' });
  }
}
function acceptOffer(id) { snapshotUndo('Aceite de proposta');
  closeModal();
  cleanOffers();
  const idx = (S.offers || []).findIndex((o) => o.id === id);
  if (idx < 0) { toast('Proposta não está mais disponível.'); render(); return; }
  const o = S.offers[idx];
  const p = findSquadPlayer(o.pid);
  if (!p) { S.offers.splice(idx, 1); render(); return; }
  if (p.loan) { S.offers = S.offers.filter((x) => x.id !== o.id); toast('Jogador emprestado não pode ser vendido.'); render(); return; }
  if (S.squad.length <= 14) { toast('Elenco muito curto para vender (mínimo de 14).'); return; }
  const buyer = S.teams[o.buyerIdx];
  fin('Venda: ' + p.name, o.amount, 'transferencia');
  trackDeal();
  S.squad = S.squad.filter((x) => x.id !== p.id);
  S.lineup = (S.lineup || []).map((x) => (x === p.id ? null : x));
  delete S.goals[p.id]; if (S.cards) delete S.cards[p.id];
  S.offers = S.offers.filter((x) => x.pid !== p.id);
  S.train.indiv = (S.train.indiv || []).filter((x) => x.pid !== p.id);
  S.promises = (S.promises || []).filter((x) => x.pid !== p.id);
  setClubInMarket(p, { teamIdx: o.buyerIdx });
  p.st = emptyStats();
  p.dmState = null; p.injCause = null; p.injProc = null; p.injAt = null; p.injRound = null; p.injTotal = 0;
  p.listed = false;
  S.market.unshift(p);
  ensureAiTeamSquad(buyer, o.buyerIdx);
  if (Array.isArray(buyer.squad) && !buyer.squad.some((x) => x.id === p.id)) buyer.squad.push(p);
  buyer.cash = Math.max(0, (buyer.cash || 0) - o.amount);
  buyer.strength = clubStrengthFromSquad(buyer);
  buyer.lineup = aiPickLineup(buyer).ids;
  sfx.play('money');
  mail('Mercado', `Venda aceita: ${p.name}`, `${p.name} foi vendido ao ${buyer.name} por ${money(o.amount)}. O dinheiro entrou no caixa e o salário de ${money(p.wage)}/semana saiu da folha.`, true, { link: 'market' });
  ensureLineup(); ensureRoles();
  toast(`${p.name} vendido ao ${buyer.name} por ${money(o.amount)}.`);
  saveCareer(false); render();
}
function rejectOffer(id) {
  closeModal();
  const o = (S.offers || []).find((x) => x.id === id); if (!o) return;
  const p = findSquadPlayer(o.pid);
  S.offers = S.offers.filter((x) => x.id !== id);
  if (p) { p.morale = clamp(p.morale - 4, 10, 100); }
  toast('Proposta recusada.');
  saveCareer(false); render();
}

// ===== Renovação de contrato =====
function openRenew(pid) {
  const p = findSquadPlayer(pid); if (!p) return;
  if (p.loan) { toast('Jogador emprestado não pode ser renovado. O contrato é com o clube de origem.'); return; }
  if (!isWindowOpen()) { toast('Renovações só podem ser assinadas com a janela aberta. ' + windowText()); return; }
  ui.renew = { pid, demand: wageDemand(p, 'renew'), pct: 100, years: 3, refused: 0 };
  openModal(renewHTML());
}
function renewWage() { const r = ui.renew; return Math.round(r.demand * r.pct / 100 / 100) * 100; }
function renewHTML() {
  const r = ui.renew; if (!r) return '';
  const p = findSquadPlayer(r.pid); if (!p) return '<h3>Renovação</h3>';
  const wage = renewWage();
  return `<h3>Renovar contrato</h3><div class="nego-head"><span class="pill pos-${p.pos}">${p.pos}</span><div class="grow"><b>${esc(p.name)}</b><div class="small muted">${p.age} anos · geral ${p.ovr}/potencial ${p.pot} · contrato atual: ${p.contract} ${plural(p.contract, 'temporada', 'temporadas')} · salário atual ${money(p.wage)}/semana</div></div></div><div class="m-desc">O empresário pede <b>${money(r.demand)}/semana</b>.<br>Salário ofertado: ${['95', '100', '115', '130'].map((pc) => `<button class="chip sm ${r.pct === +pc ? 'on' : ''}" data-action="renew-pct" data-id="${pc}">${pc}% · ${money(Math.round(r.demand * pc / 100 / 100) * 100)}</button>`).join(' ')}<br>Duração: ${['2', '3', '4', '5'].map((y) => `<button class="chip sm ${r.years === +y ? 'on' : ''}" data-action="renew-years" data-id="${y}">${y} anos</button>`).join(' ')}<br>Novo salário: ${money(wage)}/semana (${money((wage - p.wage) * 52)}/ano de diferença na folha)<br><span class="small muted">Contratos terminam no fim da temporada: quem chegar a zero sai de graça.</span>${r.refused ? `<br><span class="small" style="color:#ff8a8a">O jogador recusou: quer pelo menos ${money(r.need)}/semana.</span>` : ''}</div><div class="m-actions"><button class="btn ghost small" data-action="close-modal">Cancelar</button><button class="btn primary small" data-action="renew-offer">Enviar proposta</button></div>`;
}
function renewOffer() {
  const r = ui.renew; if (!r) return;
  const p = findSquadPlayer(r.pid); if (!p) return;
  const wage = renewWage();
  const need = Math.round(r.demand * (r.years >= 4 ? 0.93 : 0.98) / 100) * 100;
  if (wage < need) { r.refused = 1; r.need = need; openModal(renewHTML()); return; }
  closeModal();
  p.wage = wage; p.contract = r.years; p.morale = clamp(p.morale + 10, 10, 100);
  ensureContracts(); S.contracts.renewals = (S.contracts.renewals || 0) + 1; S.contracts.lastRenewRound = S.round;
  mail('Diretoria', `Contrato renovado: ${p.name}`, `${p.name} renovou por ${r.years} ano(s) com salário de ${money(wage)}/semana. A folha semanal passou a ser ${money(wageBill())}.`, true, { link: 'contracts' });
  ui.renew = null;
  toast(`${p.name} renovou até o fim da temporada +${r.years}.`);
  saveCareer(false); render();
}

// ===== Mensagens com decisão =====
function resolveMsgChoice(msgId, idx) {
  const m = (S.inbox || []).find((x) => x.id === msgId); if (!m || !m.choices || m.done) return;
  const ch = m.choices[idx]; if (!ch) return;
  m.done = true; m.read = true;
  const p = m.pid ? findSquadPlayer(m.pid) : null;
  if (ch.a === 'promise' && p) {
    S.promises.push({ pid: p.id, made: S.round, until: S.round + 3, played: 0 });
    if (!S.promiseStats) S.promiseStats = { made: 0, kept: 0, broken: 0 };
    S.promiseStats.made++;
    p.morale = clamp(p.morale + 8, 10, 100); S.board = clamp(S.board + 1, 5, 100);
    m.choiceText = 'Você prometeu dar mais tempo de jogo. Moral +8, confiança da diretoria +1. Cumpra nas próximas 4 semanas.';
    toast(`Promessa feita a ${p.name}: moral +8 e confiança +1. Use o jogador nas próximas 4 semanas.`);
  } else if (ch.a === 'train' && p) {
    p.morale = clamp(p.morale - 6, 10, 100); p.form = clamp(p.form + 4, 0, 100);
    if (!(S.train.indiv || []).some((x) => x.pid === p.id) && S.train.indiv.length < 3) S.train.indiv.push({ pid: p.id, focus: 'fisico' });
    m.choiceText = 'Você exigiu mais dedicação: ele entrou no treino individual e a forma subiu, mas a moral caiu.';
    toast(`${p.name} entrou no treino individual.`);
  } else if (ch.a === 'list' && p) {
    p.listed = S.season; p.morale = clamp(p.morale - 10, 10, 100); S.board = clamp(S.board - 1, 5, 100);
    m.choiceText = 'Ele foi colocado na lista de vendas e vai receber propostas do mercado. Moral -10, confiança -1.';
    const buyerIdx = randi(1, S.teams.length - 1);
    const amount = Math.max(300000, Math.round(p.value * (0.9 + Math.random() * 0.25) / 10000) * 10000);
    S.offers.push({ id: uid('o'), pid: p.id, buyerIdx, amount, expires: S.round + 2 });
    toast(`Proposta de ${S.teams[buyerIdx].name} por ${p.name} criada em Propostas.`);
  } else if (ch.a === 'rest' && p) {
    p.cond = clamp(p.cond + 12, 0, 100); p.morale = clamp(p.morale + 4, 10, 100);
    m.choiceText = 'Você deu folga: condição +12 e moral +4.';
    toast(`${p.name} descansou e está mais inteiro.`);
  } else if (ch.a === 'fine' && p) {
    p.morale = clamp(p.morale - 12, 10, 100); S.board = clamp(S.board + 1, 5, 100);
    m.choiceText = 'Você multou o jogador. Moral -12, confiança +1.';
    toast(`${p.name} foi multado.`);
  } else if (ch.a === 'wage' && p) {
    const add = Math.round(p.wage * 0.15 / 100) * 100;
    p.wage += add; p.morale = clamp(p.morale + 12, 10, 100); S.board = clamp(S.board - 1, 5, 100);
    m.choiceText = `Você concedeu aumento de ${money(add)}/semana. Moral +12, confiança -1 (custo na folha).`;
    toast(`${p.name} recebeu aumento de ${money(add)}/semana.`);
  }
  else if (ch.a === 'praise') {
    S.squad.forEach((pp) => { pp.morale = clamp(pp.morale + 3, 10, 100); });
    m.choiceText = 'Você elogiou o elenco na entrevista: moral +3.';
    toast('Elenco elogiado: moral +3.');
  } else if (ch.a === 'focus') {
    S.squad.forEach((pp) => { pp.form = clamp(pp.form + 2, 5, 100); pp.morale = clamp(pp.morale - 1, 10, 100); });
    S.board = clamp(S.board + 1, 5, 100);
    m.choiceText = 'Você cobrou foco: forma +2, moral -1, confiança +1.';
    toast('Cobrança de foco: forma +2, confiança +1.');
  } else if (ch.a === 'restteam') {
    S.squad.forEach((pp) => { pp.cond = clamp(pp.cond + 5, 0, 100); pp.morale = clamp(pp.morale + 1, 10, 100); });
    m.choiceText = 'Você deu folga ao elenco: condição +5 e moral +1.';
    toast('Folga ao elenco: condição +5, moral +1.');
  } else if (ch.a === 'turnaround') {
    S.squad.forEach((pp) => { pp.morale = clamp(pp.morale - 2, 10, 100); });
    S.board = clamp(S.board + 2, 5, 100);
    m.choiceText = 'Você prometeu reação à diretoria: confiança +2, moral -2.';
    toast('Promessa de reação: confiança +2, moral -2.');
  } else if (ch.a === 'assume') {
    S.squad.forEach((pp) => { pp.morale = clamp(pp.morale + 2, 10, 100); });
    S.board = clamp(S.board - 1, 5, 100);
    m.choiceText = 'Você assumiu a responsabilidade: moral +2, confiança -1.';
    toast('Responsabilidade assumida: moral +2, confiança -1.');
  } else if (ch.a === 'blame') {
    S.squad.forEach((pp) => { pp.morale = clamp(pp.morale - 3, 10, 100); });
    S.board = clamp(S.board + 1, 5, 100);
    m.choiceText = 'Você cobrou o elenco: moral -3, confiança +1.';
    toast('Cobrança ao elenco: moral -3, confiança +1.');
  } else if (ch.a === 'press') {
    S.squad.forEach((pp) => { pp.form = clamp(pp.form + 2, 5, 100); pp.morale = clamp(pp.morale - 1, 10, 100); });
    S.board = clamp(S.board + 1, 5, 100);
    m.choiceText = 'Você pressionou o time: forma +2, moral -1, confiança +1.';
    toast('Pressão aplicada: forma +2, confiança +1.');
  }
  saveCareer(false); render();
}

// ===== v28: Tracos de craque e Central de missoes =====
const TRAITS = {
  artilheiro: { icon: '\uD83C\uDFAF', name: 'Artilheiro nato', desc: 'Chance de converter finaliza\u00e7\u00f5es +8%. Treino de ataque e finaliza\u00e7\u00e3o rende +15%.' },
  xerife: { icon: '\uD83D\uDEE1\uFE0F', name: 'Xerife da zaga', desc: 'Defesa do time +3% para cada xerife em campo (m\u00e1x. 2).' },
  maratonista: { icon: '\u26A1', name: 'Maratonista', desc: 'O time gasta 6% menos f\u00f4lego por maratonista em campo (m\u00e1x. 3).' },
  muralha: { icon: '\uD83E\uDDE4', name: 'Pared\u00e3o', desc: 'Reduz em 6% a chance de gol do advers\u00e1rio quando est\u00e1 no gol.' },
  lider: { icon: '\u00A9\uFE0F', name: 'L\u00edder de vesti\u00e1rio', desc: 'For\u00e7a do time +2,5% para cada l\u00edder escalado (m\u00e1x. 2).' },
  joia: { icon: '\uD83C\uDF1F', name: 'Joia da base', desc: 'Evolu\u00e7\u00e3o no treino +25% enquanto tiver at\u00e9 23 anos.' },
  gigante: { icon: '\uD83D\uDCAA', name: 'Gigante', desc: 'Risco de les\u00e3o no treino -20%. Treino f\u00edsico e de resist\u00eancia rende +15%.' },
  cerebro: { icon: '\uD83E\uDDE0', name: 'C\u00e9rebro t\u00e1tico', desc: 'Posse de bola do time +2% por c\u00e9rebro em campo (m\u00e1x. 2). Treino de posse rende +15%.' },
};
function deriveTrait(p) {
  if (!p) return null;
  const h = hashStr((p.id || '') + '|' + (p.name || '') + '|trait');
  if (h % 100 >= 62) return null;
  const cands = [];
  if (p.pos === 'GOL') { cands.push('muralha', 'muralha', 'lider', 'gigante'); }
  else {
    if ((p.age || 30) <= 23 && ((p.pot || 0) - (p.ovr || 0)) >= 6) cands.push('joia', 'joia');
    if ((p.fin || 0) >= 66) cands.push('artilheiro');
    if ((p.def || 0) >= 66 && (p.pos === 'ZAG' || p.pos === 'LAT' || p.pos === 'MEI')) cands.push('xerife');
    if ((p.fis || 0) >= 68) cands.push('maratonista', 'gigante');
    if ((p.pas || 0) >= 68) cands.push('cerebro');
    if ((p.ovr || 0) >= 74) cands.push('lider');
  }
  if (!cands.length) cands.push('maratonista', 'gigante', 'lider');
  return cands[(h >>> 3) % cands.length];
}
function traitOf(p) {
  if (!p) return null;
  if (p.trait === undefined) p.trait = deriveTrait(p);
  return p.trait && TRAITS[p.trait] ? p.trait : null;
}
function traitGrowthFactor(p, fk) {
  const k = traitOf(p);
  if (!k) return 1;
  if (k === 'joia' && (p.age || 30) <= 23) return 1.25;
  if (k === 'artilheiro' && (fk === 'ataque' || fk === 'finalizacao')) return 1.15;
  if (k === 'cerebro' && fk === 'posse') return 1.15;
  if (k === 'gigante' && (fk === 'fisico' || fk === 'resistencia')) return 1.15;
  return 1;
}
const DAILY_REWARDS = [150000, 200000, 250000, 300000, 400000, 500000, 800000];
function localDayKey(offsetDays) {
  const d = new Date(Date.now() - (offsetDays || 0) * 86400000);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function ensureDaily() {
  if (!S) return;
  if (!S.daily || typeof S.daily !== 'object') S.daily = { last: null, streak: 0, total: 0 };
  if (typeof S.daily.streak !== 'number') S.daily.streak = 0;
  if (typeof S.daily.total !== 'number') S.daily.total = 0;
}
function dailyCanClaim() { ensureDaily(); return S.daily.last !== localDayKey(0); }
function dailyNextStreak() { ensureDaily(); return S.daily.last === localDayKey(1) ? (S.daily.streak || 0) + 1 : 1; }
function claimDaily() {
  if (!S) return;
  if (!dailyCanClaim()) { toast('Voc\u00ea j\u00e1 pegou o b\u00f4nus de hoje. Volte amanh\u00e3!'); return; }
  ensureDaily();
  const st = dailyNextStreak();
  const idx = (Math.min(7, st) - 1) % 7;
  const cash = DAILY_REWARDS[idx];
  const xp = 6 + idx * 3;
  S.daily.streak = st; S.daily.last = localDayKey(0); S.daily.total = (S.daily.total || 0) + 1;
  fin('B\u00f4nus di\u00e1rio (dia ' + st + ')', cash, 'premio');
  awardCoachXp(xp, 'daily:' + S.season + ':' + localDayKey(0));
  if (idx === 6) { S.coachPoints = (S.coachPoints || 0) + 1; toast('\uD83C\uDF81 B\u00f4nus di\u00e1rio: ' + money(cash) + ', ' + xp + ' XP e +1 ponto de habilidade!'); }
  else toast('\uD83C\uDF81 B\u00f4nus di\u00e1rio: ' + money(cash) + ' e ' + xp + ' XP!');
  if (st >= 7) unlockAch('fiel_clube');
  try { sfx.play('money'); } catch (e) {}
  saveCareer(false); render();
}
const MISSION_POOL = [
  { id: 'win1', icon: '\uD83C\uDFC6', name: 'Vit\u00f3ria na rodada', desc: 'Ven\u00e7a 1 partida nesta semana.', stat: 'wins', target: 1, reward: { cash: 250000, xp: 15, rep: 1 } },
  { id: 'goals3', icon: '\u26BD', name: 'Poder de fogo', desc: 'Marque 3 gols nesta semana.', stat: 'goals', target: 3, reward: { cash: 300000, xp: 15 } },
  { id: 'clean1', icon: '\uD83E\uDDE4', name: 'Port\u00e3o fechado', desc: 'Termine uma partida sem sofrer gol.', stat: 'cleanSheets', target: 1, reward: { cash: 280000, xp: 15 } },
  { id: 'evo2', icon: '\uD83D\uDCC8', name: 'Evolu\u00e7\u00e3o no CT', desc: 'Fa\u00e7a a meta de treino render: os atletas precisam evoluir no treino da semana.', stat: 'evolved', target: 2, reward: { cash: 220000, xp: 20 } },
  { id: 'train1', icon: '\uD83C\uDFCB\uFE0F', name: 'Semana puxada', desc: 'Aplique o treino da semana.', stat: 'trained', target: 1, reward: { cash: 150000, xp: 10 } },
  { id: 'star8', icon: '\u2B50', name: 'Show individual', desc: 'Tenha um jogador com nota 8,0 ou mais em uma partida.', stat: 'star8', target: 1, reward: { cash: 300000, xp: 20, rep: 1 } },
  { id: 'win2', icon: '\uD83D\uDD25', name: 'Dobradinha na semana', desc: 'Ven\u00e7a 2 partidas nesta semana.', stat: 'wins', target: 2, reward: { cash: 500000, xp: 25, rep: 1 } },
  { id: 'goals5', icon: '\uD83D\uDCA5', name: 'Poder de fogo total', desc: 'Marque 5 gols nesta semana.', stat: 'goals', target: 5, reward: { cash: 450000, xp: 25 } },
  { id: 'clean2', icon: '\uD83D\uDEE1\uFE0F', name: 'Muralha da semana', desc: 'Fique 2 partidas sem sofrer gol.', stat: 'cleanSheets', target: 2, reward: { cash: 550000, xp: 25, rep: 1 } },
  { id: 'evo4', icon: '\uD83C\uDF1F', name: 'F\u00e1brica de craques', desc: 'Fa\u00e7a 4 atletas evolu\u00edrem no treino da semana.', stat: 'evolved', target: 4, reward: { cash: 400000, xp: 25 } },
  { id: 'goals1', icon: '\u26BD', name: 'Primeiro gol', desc: 'Marque 1 gol nesta semana.', stat: 'goals', target: 1, reward: { cash: 120000, xp: 8 } },
  { id: 'win3', icon: '\uD83D\uDD25', name: 'Semana perfeita', desc: 'Ven\u00e7a 3 partidas nesta semana.', stat: 'wins', target: 3, reward: { cash: 700000, xp: 35, rep: 2 } },
  { id: 'clean3', icon: '\uD83D\uDEE1\uFE0F', name: 'Muralha impenetr\u00e1vel', desc: 'Fique 3 partidas sem sofrer gol.', stat: 'cleanSheets', target: 3, reward: { cash: 700000, xp: 35, rep: 2 } },
  { id: 'goals7', icon: '\uD83D\uDCA5', name: 'Ataque arrasador', desc: 'Marque 7 gols nesta semana.', stat: 'goals', target: 7, reward: { cash: 600000, xp: 30 } },
  { id: 'evo6', icon: '\uD83C\uDF1F', name: 'CT fervendo', desc: 'Fa\u00e7a 6 atletas evolu\u00edrem no treino da semana.', stat: 'evolved', target: 6, reward: { cash: 550000, xp: 30 } },
  { id: 'star9', icon: '\u2B50', name: 'Atua\u00e7\u00e3o de gala', desc: 'Tenha um jogador com nota 9,0 ou mais em uma partida.', stat: 'star9', target: 1, reward: { cash: 400000, xp: 25, rep: 1 } },
  { id: 'train2', icon: '\uD83C\uDFCB\uFE0F', name: 'Treino intenso', desc: 'Aplique o treino da semana e fa\u00e7a pelo menos 3 atletas evolu\u00edrem.', stat: 'evolved', target: 3, reward: { cash: 300000, xp: 20 } },
  { id: 'win0concede', icon: '\uD83D\uDEE1\uFE0F', name: 'Defesa s\u00f3lida', desc: 'Ven\u00e7a uma partida sem sofrer gol.', stat: 'cleanSheets', target: 1, reward: { cash: 350000, xp: 20, rep: 1 } },
  { id: 'goals2', icon: '\u26BD', name: 'Dobradinha de gols', desc: 'Marque 2 gols em uma partida.', stat: 'goals', target: 2, reward: { cash: 180000, xp: 12 } },
  { id: 'wins4', icon: '\uD83D\uDD25', name: 'Semana impec\u00e1vel', desc: 'Ven\u00e7a 4 partidas nesta semana.', stat: 'wins', target: 4, reward: { cash: 900000, xp: 40, rep: 2 } },
  { id: 'goals10', icon: '\uD83D\uDCA5', name: 'Ataque implac\u00e1vel', desc: 'Marque 10 gols nesta semana.', stat: 'goals', target: 10, reward: { cash: 800000, xp: 35 } },
  { id: 'clean4', icon: '\uD83D\uDEE1\uFE0F', name: 'Muralha da semana', desc: 'Fique 4 partidas sem sofrer gol.', stat: 'cleanSheets', target: 4, reward: { cash: 850000, xp: 35, rep: 2 } },
  { id: 'evo8', icon: '\uD83C\uDF1F', name: 'CT a todo vapor', desc: 'Fa\u00e7a 8 atletas evolu\u00edrem no treino da semana.', stat: 'evolved', target: 8, reward: { cash: 700000, xp: 35 } },
  { id: 'star10', icon: '\u2B50', name: 'Atua\u00e7\u00e3o perfeita', desc: 'Tenha um jogador com nota 10,0 em uma partida.', stat: 'star10', target: 1, reward: { cash: 600000, xp: 35, rep: 2 } },
  { id: 'goals4', icon: '\u26BD', name: 'Poker de gols', desc: 'Marque 4 gols em uma partida.', stat: 'goals', target: 4, reward: { cash: 350000, xp: 20 } },
  { id: 'clean5', icon: '\uD83E\uDDE4', name: 'Goleiro imbat\u00edvel', desc: 'Fique 5 partidas sem sofrer gol nesta semana.', stat: 'cleanSheets', target: 5, reward: { cash: 950000, xp: 40, rep: 2 } },
  { id: 'train3', icon: '\uD83C\uDFCB\uFE0F', name: 'Treino maratona', desc: 'Aplique o treino da semana e fa\u00e7a pelo menos 5 atletas evolu\u00edrem.', stat: 'evolved', target: 5, reward: { cash: 400000, xp: 25 } },
  { id: 'wins5', icon: '\uD83C\uDFC6', name: 'Semana de ouro', desc: 'Ven\u00e7a 5 partidas nesta semana.', stat: 'wins', target: 5, reward: { cash: 1000000, xp: 50, rep: 3 } },
  { id: 'goals12', icon: '\uD83D\uDCA5', name: 'M\u00e1quina de gols', desc: 'Marque 12 gols nesta semana.', stat: 'goals', target: 12, reward: { cash: 900000, xp: 45 } },
  { id: 'noloss_week', icon: '\uD83D\uDEE1\uFE0F', name: 'Semana sem derrota', desc: 'Não perca nenhuma partida nesta semana.', stat: 'noLoss', target: 3, reward: { cash: 500000, xp: 25, rep: 1 } },
  { id: 'goleada_semana', icon: '\uD83D\uDCA5', name: 'Semana goleadora', desc: 'Vença ao menos 1 partida por 3 gols ou mais de diferença.', stat: 'goleadas', target: 1, reward: { cash: 450000, xp: 25, rep: 1 } },
  { id: 'rating_95', icon: '\u2B50', name: 'Atuação quase perfeita', desc: 'Tenha um jogador com nota 9,5 ou mais em uma partida.', stat: 'bestRating95', target: 1, reward: { cash: 500000, xp: 30, rep: 1 } },
  { id: 'wins_streak_week', icon: '\uD83D\uDD25', name: 'Embalado na semana', desc: 'Vença 3 partidas seguidas nesta semana.', stat: 'wins', target: 3, reward: { cash: 600000, xp: 30, rep: 1 } },
  { id: 'clean_2_week', icon: '\uD83E\uDDE4', name: 'Muralha da semana', desc: 'Fique 2 partidas sem sofrer gol nesta semana.', stat: 'cleanSheets', target: 2, reward: { cash: 400000, xp: 20 } },
  { id: 'invicto_3_week', icon: '\uD83D\uDEE1\uFE0F', name: 'Semana invicta', desc: 'Não perca nenhuma partida em 3 jogos nesta semana.', stat: 'noLoss', target: 3, reward: { cash: 550000, xp: 30, rep: 1 } },
  { id: 'goleada_2_week', icon: '\uD83D\uDCA5', name: 'Duas goleadas', desc: 'Vença 2 partidas por 3 gols ou mais de diferença nesta semana.', stat: 'goleadas', target: 2, reward: { cash: 650000, xp: 35, rep: 1 } },
  { id: 'rating_85', icon: '\u2B50', name: 'Atuação de alto nível', desc: 'Tenha um jogador com nota 8,5 ou mais em uma partida.', stat: 'bestRating85', target: 1, reward: { cash: 320000, xp: 18, rep: 1 } },
  { id: 'vitoria_casa_week', icon: '\uD83C\uDFE0', name: 'Forte em casa', desc: 'Vença 1 partida em casa nesta semana.', stat: 'homeWins', target: 1, reward: { cash: 260000, xp: 15 } },
  { id: 'vitoria_fora_week', icon: '\u2708\uFE0F', name: 'Visitante indigesto', desc: 'Vença 1 partida fora de casa nesta semana.', stat: 'awayWins', target: 1, reward: { cash: 320000, xp: 18, rep: 1 } },
  { id: 'empate_week', icon: '\uD83E\uDD1D', name: 'Ponto fora', desc: 'Empate 1 partida nesta semana.', stat: 'draws', target: 1, reward: { cash: 200000, xp: 12 } },
  { id: 'clean_streak_week', icon: '\uD83E\uDDE4', name: 'Muralha em sequência', desc: 'Fique 2 partidas seguidas sem sofrer gol nesta semana.', stat: 'cleanStreak', target: 2, reward: { cash: 480000, xp: 25, rep: 1 } },
  { id: 'posse_week', icon: '\uD83D\uDCC8', name: 'Domínio de jogo', desc: 'Tenha 55% ou mais de posse em uma partida.', stat: 'bestPossession', target: 1, reward: { cash: 280000, xp: 18 } },
];
function ensureMissions() {
  if (!S) return;
  if (!S.weekStats || S.weekStats.round !== S.round) S.weekStats = { round: S.round, wins: 0, goals: 0, conceded: 0, cleanSheets: 0, evolved: 0, trained: 0, bestRating: 0, noLoss: 0, goleadas: 0, homeWins: 0, awayWins: 0, draws: 0, cleanStreak: 0, bestPossession: 0 };
  if (!S.missions || typeof S.missions !== 'object') S.missions = { round: -1, season: -1, list: [], total: 0, pending: [] };
  if (!Array.isArray(S.missions.pending)) S.missions.pending = [];
  const needNew = S.missions.round !== S.round || S.missions.season !== S.season || !Array.isArray(S.missions.list) || !S.missions.list.length;
  if (needNew) {
    const pending = S.missions.pending.slice();
    if (Array.isArray(S.missions.list) && S.missions.list.length) {
      const oldRound = S.missions.round, oldSeason = S.missions.season;
      S.missions.list.forEach((m) => {
        if (m && m.done && !m.claimed && !pending.some((x) => x.pid === m.pid)) pending.push({ ...m, round: oldRound, season: oldSeason });
      });
    }
    while (pending.length > 12) pending.shift();
    const seed = Math.abs((S.season || 1) * 97 + (S.round || 0) * 13 + 5);
    const pool = MISSION_POOL.slice();
    const list = [];
    for (let i = 0; i < 3 && pool.length; i++) {
      const idx = (seed * (i + 3) + i * 7) % pool.length;
      const t = pool.splice(idx, 1)[0];
      list.push({ pid: 'm' + S.season + '_' + S.round + '_' + t.id, id: t.id, round: S.round, season: S.season, icon: t.icon, name: t.name, desc: t.desc, stat: t.stat, target: t.target, progress: 0, done: false, claimed: false, reward: t.reward });
    }
    S.missions = { round: S.round, season: S.season, list, total: S.missions.total || 0, pending };
  }
  refreshMissionProgress();
}
function refreshMissionProgress() {
  if (!S || !S.missions || !Array.isArray(S.missions.list) || !S.weekStats) return;
  const ws = S.weekStats;
  S.missions.list.forEach((m) => {
    if (m.claimed) return;
    let v;
    if (m.stat === 'star8') v = (ws.bestRating || 0) >= 8 ? 1 : 0;
    else if (m.stat === 'star9') v = (ws.bestRating || 0) >= 9 ? 1 : 0;
    else     if (m.stat === 'star10') v = (ws.bestRating || 0) >= 10 ? 1 : 0;
    else if (m.stat === 'bestRating95') v = (ws.bestRating || 0) >= 9.5 ? 1 : 0;
    else if (m.stat === 'bestRating85') v = (ws.bestRating || 0) >= 8.5 ? 1 : 0;
    else if (m.stat === 'trained') v = ws.trained ? 1 : 0;
    else if (m.stat === 'homeWins') v = ws.homeWins || 0;
    else if (m.stat === 'awayWins') v = ws.awayWins || 0;
    else if (m.stat === 'draws') v = ws.draws || 0;
    else if (m.stat === 'cleanStreak') v = ws.cleanStreak || 0;
    else if (m.stat === 'bestPossession') v = (ws.bestPossession || 0) >= 55 ? 1 : 0;
    else v = ws[m.stat] || 0;
    m.progress = Math.min(m.target, Math.max(m.progress || 0, v));
    if (m.progress >= m.target) m.done = true;
  });
}
function noteWeekResult(r) {
  if (!S) return;
  ensureMissions();
  const ws = S.weekStats;
  if (r.userWon) { ws.wins = (ws.wins || 0) + 1; S.seasonWins = (S.seasonWins || 0) + 1; if (r.userIsHome) { ws.homeWins = (ws.homeWins || 0) + 1; S.seasonHomeWins = (S.seasonHomeWins || 0) + 1; } else { ws.awayWins = (ws.awayWins || 0) + 1; S.seasonAwayWins = (S.seasonAwayWins || 0) + 1; } if ((r.ug || 0) - (r.og || 0) >= 3) { ws.goleadas = (ws.goleadas || 0) + 1; S.seasonGoleadas = (S.seasonGoleadas || 0) + 1; } }
  else if (r.draw) { ws.draws = (ws.draws || 0) + 1; S.seasonDraws = (S.seasonDraws || 0) + 1; }
  else { S.seasonLosses = (S.seasonLosses || 0) + 1; }
  ws.goals = (ws.goals || 0) + (r.ug || 0);
  ws.conceded = (ws.conceded || 0) + (r.og || 0);
  if ((r.og || 0) === 0) { ws.cleanSheets = (ws.cleanSheets || 0) + 1; S.seasonCleanSheets = (S.seasonCleanSheets || 0) + 1; ws.cleanStreak = (ws.cleanStreak || 0) + 1; S.cleanStreak = (S.cleanStreak || 0) + 1; if (S.cleanStreak > (S.seasonBestCleanStreak || 0)) S.seasonBestCleanStreak = S.cleanStreak; }
  else { ws.cleanStreak = 0; S.cleanStreak = 0; }
  S.goalsCareer = (S.goalsCareer || 0) + (r.ug || 0);
  S.seasonGoals = (S.seasonGoals || 0) + (r.ug || 0);
  if ((r.og || 0) === 0) S.cleanSheetsCareer = (S.cleanSheetsCareer || 0) + 1;
  ws.bestRating = Math.max(ws.bestRating || 0, r.bestRating || 0);
  S.seasonBestRating = Math.max(S.seasonBestRating || 0, r.bestRating || 0);
  ws.noLoss = (ws.noLoss || 0) + (r.userWon || r.draw ? 1 : 0);
  ws.bestPossession = Math.max(ws.bestPossession || 0, r.poss || 0);
  S.seasonBestPossession = Math.max(S.seasonBestPossession || 0, r.poss || 0);
  S.seasonRedCards = (S.seasonRedCards || 0) + (r.redCards || 0);
  if (!Array.isArray(S.recentForm)) S.recentForm = [];
  S.recentForm.unshift(r.userWon ? 'V' : (r.draw ? 'E' : 'D'));
  if (S.recentForm.length > 5) S.recentForm.pop();
  if ((r.bestRating || 0) >= 9) unlockAch('nota_gala');
  if ((S.winStreak || 0) >= 3) { S.cash = (S.cash || 0) + 100000; toast('🔥 Sequência de vitórias: +R$ 100 mil bônus!'); }
  refreshMissionProgress();
}
function noteWeekTraining(evolvedN) {
  if (!S) return;
  ensureMissions();
  S.weekStats.evolved = (S.weekStats.evolved || 0) + (evolvedN || 0);
  S.weekStats.trained = 1;
  refreshMissionProgress();
}
function claimableMissionsCount() {
  if (!S) return 0;
  ensureMissions();
  return S.missions.list.filter((m) => m.done && !m.claimed).length + (S.missions.pending || []).filter((m) => m.done && !m.claimed).length;
}
function claimMission(id) {
  if (!S) return;
  ensureMissions();
  const m = S.missions.list.find((x) => x.pid === id || x.id === id) || (S.missions.pending || []).find((x) => x.pid === id || x.id === id);
  if (!m) return;
  if (m.claimed) return;
  if (!m.done) { toast('Miss\u00e3o ainda em andamento.'); return; }
  m.claimed = true;
  const rw = m.reward || {};
  if (rw.cash) { fin('Miss\u00e3o cumprida: ' + m.name, rw.cash, 'premio'); }
  if (rw.rep) S.rep = clamp(S.rep + rw.rep, 5, 100);
  if (rw.xp) awardCoachXp(rw.xp, 'mission:' + (m.season || S.season) + ':' + (m.round != null ? m.round : S.missions.round) + ':' + (m.id || m.pid));
  if (rw.morale) S.squad.forEach((p) => { p.morale = clamp(p.morale + rw.morale, 10, 100); });
  S.missions.total = (S.missions.total || 0) + 1;
  if (S.missions.total >= 5) unlockAch('cacador');
  toast('Miss\u00e3o cumprida: ' + m.name + '! +' + money(rw.cash || 0) + (rw.xp ? ' e ' + rw.xp + ' XP' : ''));
  try { sfx.play('deal'); } catch (e) {}
  saveCareer(false); render();
}
function renderMissions() {
  ensureMissions(); ensureDaily();
  const ws = S.weekStats;
  const canClaim = S.daily.last !== localDayKey(0);
  const nextStreak = dailyNextStreak();
  const curIdx = canClaim ? (Math.min(7, nextStreak) - 1) : Math.max(0, ((S.daily.streak || 1) - 1) % 7);
  const dailyDays = DAILY_REWARDS.map((v, i) => `<div class="daily-day ${i === curIdx ? (canClaim ? 'on' : 'done') : ''}"><span class="dd-n">Dia ${i + 1}</span><span class="dd-v">${money(v)}</span><span class="dd-x">+${6 + i * 3} XP${i === 6 ? ' · +1 pt' : ''}</span></div>`).join('');
  const missionHtml = S.missions.list.map((m) => {
    const pct = Math.round((Math.min(m.progress || 0, m.target) / m.target) * 100);
    const rw = m.reward || {};
    const rwTxt = `${rw.cash ? money(rw.cash) : ''}${rw.xp ? ' \u00b7 ' + rw.xp + ' XP' : ''}${rw.rep ? ' \u00b7 reputa\u00e7\u00e3o +' + rw.rep : ''}`;
    return `<div class="mission-card ${m.claimed ? 'done' : m.done ? 'ready' : ''}">
      <div class="mc-head"><span class="mc-ico">${iconOrEmoji(m.icon)}</span><div class="grow"><div class="strong">${m.claimed ? '\u2713 ' : ''}${esc(m.name)}</div><div class="small muted">${esc(m.desc)}</div></div><span class="pill-score">${Math.min(m.progress || 0, m.target)}/${m.target}</span></div>
      <div class="bar sm" style="margin-top:.25rem"><i style="width:${pct}%;background:${m.claimed ? '#46e0a1' : m.done ? 'linear-gradient(90deg,#f5c542,#ff9f45)' : ''}"></i></div>
      <div class="row wrap" style="margin-top:.3rem"><span class="small muted grow">Recompensa: ${rwTxt}</span>${m.claimed ? '<span class="tag">Resgatada</span>' : m.done ? `<button class="btn small gold" data-action="claim-mission" data-id="${m.pid || m.id}">Resgatar</button>` : '<span class="tag warn">Em andamento</span>'}</div>
    </div>`;
  }).join('');
  const pendHtml = (S.missions.pending || []).filter((m) => !m.claimed).map((m) => {
    const rw = m.reward || {};
    const rwTxt = `${rw.cash ? money(rw.cash) : ''}${rw.xp ? ' \u00b7 ' + rw.xp + ' XP' : ''}${rw.rep ? ' \u00b7 reputa\u00e7\u00e3o +' + rw.rep : ''}`;
    return `<div class="mission-card ready">
      <div class="mc-head"><span class="mc-ico">${iconOrEmoji(m.icon)}</span><div class="grow"><div class="strong">${esc(m.name)} <span class="tag warn">Semana ${(m.round || 0) + 1}</span></div><div class="small muted">${esc(m.desc)}</div></div><span class="pill-score">${m.target}/${m.target}</span></div>
      <div class="row wrap" style="margin-top:.3rem"><span class="small muted grow">Recompensa: ${rwTxt}</span><button class="btn small gold" data-action="claim-mission" data-id="${m.pid || m.id}">Resgatar</button></div>
    </div>`;
  }).join('');
  return `${head('Central de miss\u00f5es', `Temporada ${S.season} \u00b7 Semana ${Math.min(S.round + 1, S.schedule.length)} de ${S.schedule.length} \u00b7 ${claimableMissionsCount()} ${plural(claimableMissionsCount(), 'miss\u00e3o', 'miss\u00f5es')} para resgatar`, `<button class="btn small ghost" data-action="go" data-screen="career">Desafios de carreira \u2192</button>`)}
    <div class="card" style="margin-bottom:.5rem;border-color:rgba(90,170,255,.35)"><div class="row" style="align-items:center;gap:.5rem"><span style="font-size:1.2rem">💡</span><div><div class="strong" style="font-size:.85rem">Dica de missões</div><div class="small muted">Cumpra missões para ganhar caixa, XP e reputação. Resgate as recompensas quando concluídas. O bônus diário dá prêmios crescentes ao longo de 7 dias.</div></div></div></div>
    <div class="grid cols-2">
      <div class="stack">
        <div class="card">
          <h3>\uD83C\uDF81 B\u00f4nus di\u00e1rio</h3>
          <div class="small muted" style="margin-bottom:.35rem">Entre todo dia e resgate uma recompensa. A sequ\u00eancia aumenta o pr\u00eamio at\u00e9 o 7\u00ba dia (ciclo de 7 dias). Se pular um dia, a sequ\u00eancia volta ao dia 1.</div>
          <div class="daily-strip">${dailyDays}</div>
          <div class="row wrap" style="margin-top:.5rem">
            ${canClaim ? `<button class="btn gold small sfc-glow" data-action="claim-daily">Resgatar b\u00f4nus de hoje (${money(DAILY_REWARDS[curIdx])})</button>` : '<button class="btn small" disabled>\u2713 B\u00f4nus de hoje j\u00e1 resgatado</button>'}
            <span class="small muted">Sequ\u00eancia atual: ${S.daily.streak || 0} ${plural(S.daily.streak || 0, 'dia', 'dias')} \u00b7 total resgatado: ${S.daily.total || 0}</span>
          </div>
        </div>
        <div class="card">
          <h3>\uD83D\uDCCA Resumo</h3>
          <div class="tiles">
            <div class="tile"><div class="k">Miss\u00f5es cumpridas</div><div class="v gold">${S.missions.total || 0}</div></div>
            <div class="tile"><div class="k">Sequ\u00eancia di\u00e1ria</div><div class="v">${S.daily.streak || 0} ${plural(S.daily.streak || 0, 'dia', 'dias')}</div></div>
            <div class="tile"><div class="k">B\u00f4nus resgatados</div><div class="v">${S.daily.total || 0}</div></div>
            <div class="tile"><div class="k">Semana atual</div><div class="v" style="font-size:.8rem">${ws.wins} vit. \u00b7 ${ws.goals} gols</div></div>
          </div>
          <div class="small muted" style="margin-top:.35rem">As miss\u00f5es mudam a cada semana. Cumpra e resgate para ganhar caixa, XP do t\u00e9cnico e reputa\u00e7\u00e3o. Os pr\u00eamios entram no extrato financeiro.</div>
        </div>
      </div>
      <div class="card">
        <h3>\uD83C\uDFAF Miss\u00f5es da semana</h3>
        ${pendHtml ? `<div class="lbl" style="margin-bottom:.2rem">Cumpridas em semanas anteriores \u2014 resgate aqui</div><div class="stack" style="gap:.4rem;margin-bottom:.5rem">${pendHtml}</div>` : ''}
        <div class="stack" style="gap:.4rem">${missionHtml}</div>
        <div class="small muted" style="margin-top:.45rem">Progresso da semana: ${ws.wins} ${plural(ws.wins, 'vit\u00f3ria', 'vit\u00f3rias')} \u00b7 ${ws.goals} ${plural(ws.goals, 'gol marcado', 'gols marcados')} \u00b7 ${ws.cleanSheets} ${plural(ws.cleanSheets, 'jogo sem sofrer gol', 'jogos sem sofrer gol')} \u00b7 ${ws.evolved} ${plural(ws.evolved, 'atleta evoluiu', 'atletas evolu\u00edram')} no treino.</div>
      </div>
    </div>`;
}

// ===== v29: Categorias de base, rede de olheiros e coletiva de imprensa =====
const YOUTH_FOCUS = {
  auto: { label: 'Automático', attrs: null, desc: 'A comissão desenvolve os atributos mais fracos do atleta.' },
  fin: { label: 'Finalização', attrs: ['fin', 'vel'], desc: 'Chute e velocidade.' },
  pas: { label: 'Passe', attrs: ['pas', 'vel'], desc: 'Passe e velocidade.' },
  def: { label: 'Marcação', attrs: ['def', 'fis'], desc: 'Marcação e força.' },
  gk: { label: 'Goleiro', attrs: ['ref', 'posg', 'mao'], desc: 'Reflexo, posicionamento e mãos (só para goleiros).' },
};
const YOUTH_MAX = 6;
const YOUTH_POS = ['GOL', 'ZAG', 'ZAG', 'LAT', 'LAT', 'MEI', 'MEI', 'MEI', 'ATA', 'ATA'];
const YOUTH_PENEIRA_COST = 300000;
const YOUTH_PENEIRA_CD = 3;

function genYouthProspect(opts) {
  opts = opts || {};
  const lv = facLevel('youth');
  const scoutQ = staffQ('scout');
  const pos = opts.pos || pick(YOUTH_POS);
  const age = opts.age != null ? opts.age : randi(15, 18);
  const base = clamp(Math.round(46 + lv * 2.2 + (scoutQ - 50) * 0.12 + randi(-4, 6)), 40, 74);
  const p = makePlayer(pos, base, 4, { age });
  p.ovr = overallOf(p);
  const room = clamp(randi(8, 20) + lv * 2 + Math.round((scoutQ - 50) * 0.2), 6, 42);
  p.pot = clamp(p.ovr + room, p.ovr + 2, 96);
  p.youth = true; p.prog = 0; p.focus = 'auto'; p.youthSeason = S.season; p.contract = 0;
  p.gem = (p.pot - p.ovr) >= 24;
  refreshPlayer(p);
  return p;
}
function genYouthIntake(n) {
  if (!Array.isArray(S.youth)) S.youth = [];
  const positions = shuffle(['GOL', 'ZAG', 'LAT', 'MEI', 'ATA', 'ATA']);
  let added = 0;
  for (let i = 0; i < n && S.youth.length < YOUTH_MAX; i++) {
    S.youth.push(genYouthProspect({ pos: positions[i % positions.length] }));
    added++;
  }
  return added;
}
function ensureYouth() {
  if (!S) return [];
  if (!Array.isArray(S.youth)) S.youth = [];
  S.youth = S.youth.filter((p) => p && typeof p === 'object');
  S.youth.forEach((p) => {
    let ch = false;
    attrsFor(p).forEach((a) => { if (typeof p[a] !== 'number' || p[a] !== Math.round(p[a])) { p[a] = Math.round(Number(p[a]) || 15); ch = true; } });
    if (typeof p.prog !== 'number' || p.prog !== Math.round(p.prog)) { p.prog = Math.round(Number(p.prog) || 0); ch = true; }
    if (ch) { p.ovr = overallOf(p); p.pot = Math.max(Math.round(p.pot || 0), p.ovr); refreshPlayer(p); }
  });
  if (S.youthInitSeason !== S.season) {
    const first = S.youthInitSeason == null;
    if (!first) {
      const left = [];
      S.youth.forEach((p) => {
        p.age = (p.age || 16) + 1;
        if (p.age >= 21) { left.push(p.name); return; }
        const k = pick(attrsFor(p));
        p[k] = clamp(p[k] + randi(0, 2), 15, 99);
        p.ovr = overallOf(p); p.pot = Math.max(p.pot || 0, p.ovr); refreshPlayer(p);
      });
      if (left.length) {
        S.youth = S.youth.filter((p) => (p.age || 16) < 21);
        mail('Categorias de base', 'Atletas deixaram a base', `${left.join(', ')} completou 21 anos e não foi promovido a tempo. ${left.length > 1 ? 'Eles deixaram' : 'Ele deixou'} o clube.`, false, { link: 'youth' });
      }
    }
    const lv = facLevel('youth');
    const n = 3 + (lv >= 3 ? 1 : 0) + (lv >= 5 ? 1 : 0);
    const added = genYouthIntake(n);
    S.youthInitSeason = S.season;
    if (!first && added) mail('Categorias de base', `Nova safra da base (temporada ${S.season})`, `${added} jovens chegaram às categorias de base do ${myClub().name}. Em Categorias de base você define o foco de cada um, marca uma peneira ou promove quem estiver pronto.`, false, { link: 'youth' });
  }
  return S.youth;
}
function developYouth() {
  ensureYouth();
  if (!S.youth || !S.youth.length) return { gained: [], count: 0 };
  const lv = facLevel('youth');
  const coachQ = staffQ('assistant');
  const scoutQ = staffQ('scout');
  const tr = S.train || {};
  const focuses = trainFocuses(tr);
  const inten = (INTENSITY[tr.intensity] || INTENSITY.media).gain || 1;
  const per = (PERIODS[tr.period] || PERIODS.manutencao).gain || 1;
  const factor = (0.62 + lv * 0.09) * (0.75 + (coachQ - 40) * 0.005) * (1 + scoutQ * 0.0015) * (0.72 + inten * 0.28) * (0.8 + per * 0.2) * (1 + 0.15 * coachSkillLevel('training')) * (focuses.includes('jovens') ? 1.3 : 1);
  const gained = [];
  S.youth.forEach((p) => {
    if (!p || !p.id) return;
    const fk = YOUTH_FOCUS[p.focus] ? p.focus : 'auto';
    let attrs = (YOUTH_FOCUS[fk].attrs || attrsFor(p)).filter((a) => attrsFor(p).includes(a));
    if (!attrs.length) attrs = attrsFor(p).slice();
    if ((p.pot || 99) <= p.ovr) { p.prog = Math.min(99, p.prog || 0); return; }
    const ageMul = p.age <= 16 ? 1.15 : p.age <= 18 ? 1 : 0.8;
    p.prog = (p.prog || 0) + 55 * factor * ageMul;
    const got = [];
    let guard = 0;
    while (p.prog >= 100 && guard++ < 3 && p.ovr < p.pot) {
      p.prog -= 100;
      const pool = attrs.slice().sort((a, b) => (fk === 'auto' ? p[a] - p[b] : 0));
      const n = Math.min(pool.length, Math.random() < 0.45 ? 2 : 1);
      for (let i = 0; i < n; i++) {
        const a = pool[i % pool.length];
        if (p[a] >= 99) continue;
        p[a] = clamp(p[a] + 1, 15, 99);
        const lbl = ATTR_LABEL[a] || a;
        if (!got.includes(lbl)) got.push(lbl);
      }
      refreshPlayer(p);
    }
    if (p.prog > 99) p.prog = 99;
    if (got.length) gained.push({ id: p.id, name: p.name, attrs: got });
  });
  S.youthReport = { week: S.round + 1, gained: gained.slice(0, 6) };
  if (gained.length) mail('Categorias de base', 'Relatório da base', `Evolução na base nesta semana: ${gained.map((g) => `${shortName(g.name)} (+${g.attrs.join(' + ')})`).join(', ')}. ${gained.length} jovem(ns) evoluíram. Veja em Categorias de base os atributos e o foco de cada atleta.`, true, { link: 'youth' });
  return { gained: gained.slice(0, 6), count: gained.length };
}
function youthSetFocus(pid, focus) {
  const p = (S.youth || []).find((x) => x.id === pid); if (!p || !YOUTH_FOCUS[focus]) return;
  p.focus = focus; saveCareer(false); render();
}
function youthRelease(pid) {
  const p = (S.youth || []).find((x) => x.id === pid); if (!p) return;
  confirmModal('Dispensar jovem', `Dispensar <b>${esc(p.name)}</b> (${p.pos}, ${p.age} anos, geral ${p.ovr}, potencial ${p.pot}) das categorias de base? Ele não volta.`, 'Dispensar', 'youth-release-do', pid, true);
}
function youthReleaseDo(pid) {
  closeModal();
  S.youth = (S.youth || []).filter((x) => x.id !== pid);
  saveCareer(false); toast('Jovem dispensado.'); render();
}
function youthPeneira() {
  ensureYouth();
  if (S.seasonOver) { toast('A temporada acabou.'); return; }
  if ((S.youth || []).length >= YOUTH_MAX) { toast(`A base está cheia (máximo ${YOUTH_MAX} atletas). Promova ou dispense alguém antes.`); return; }
  if (S.youthPeneiraRound != null && S.youthPeneiraSeason === S.season && S.round - S.youthPeneiraRound < YOUTH_PENEIRA_CD) { toast(`A próxima peneira fica disponível em ${YOUTH_PENEIRA_CD - (S.round - S.youthPeneiraRound)} ${plural(YOUTH_PENEIRA_CD - (S.round - S.youthPeneiraRound), 'semana', 'semanas')}.`); return; }
  if (S.cash < YOUTH_PENEIRA_COST) { toast('Caixa insuficiente: a peneira custa ' + money(YOUTH_PENEIRA_COST) + '.'); return; }
  confirmModal('Dia de peneira', `Realizar uma peneira aberta para captar novos talentos?<br>Custo: <b>${money(YOUTH_PENEIRA_COST)}</b>, lançado no extrato.<br>Chegam de 2 a 3 jovens. A qualidade depende do nível das categorias de base (atual ${facLevel('youth')}) e do seu observador (${staffQ('scout')}).<br>Nova peneira liberada após ${YOUTH_PENEIRA_CD} semanas.`, 'Fazer peneira', 'youth-peneira-do', '', false);
}
function youthPeneiraDo() {
  closeModal(); ensureYouth();
  if (S.seasonOver || (S.youth || []).length >= YOUTH_MAX || S.cash < YOUTH_PENEIRA_COST) return;
  if (S.youthPeneiraRound != null && S.youthPeneiraSeason === S.season && S.round - S.youthPeneiraRound < YOUTH_PENEIRA_CD) return;
  fin('Peneira da base', -YOUTH_PENEIRA_COST, 'outros');
  S.youthPeneiraRound = S.round; S.youthPeneiraSeason = S.season;
  const room = YOUTH_MAX - (S.youth || []).length;
  const added = genYouthIntake(Math.min(room, randi(2, 3)));
  const novos = (S.youth || []).slice(-added);
  novos.forEach((p) => { p.pot = clamp(p.pot + randi(1, 4), p.ovr, 96); p.gem = (p.pot - p.ovr) >= 24; });
  mail('Categorias de base', 'Resultado da peneira', `${added} jovem(ns) aprovados na peneira: ${novos.map((p) => `${p.name} (${p.pos}, ${p.age} anos, geral ${p.ovr}, potencial ${p.pot})`).join('; ')}. Defina o foco de treino de cada um em Categorias de base.`, false, { link: 'youth' });
  saveCareer(false); toast(`Peneira concluída: ${added} novo(s) talento(s) na base!`); render();
}
function promoteYouth(pid) {
  ensureYouth();
  const idx = (S.youth || []).findIndex((p) => p.id === pid);
  if (idx < 0) return;
  if (S.seasonOver) { toast('A temporada acabou. Continue para a próxima para promover.'); return; }
  if (S.squad.length >= 80) { toast('Elenco cheio (máximo 80 atletas).'); return; }
  const y = S.youth[idx];
  if ((y.age || 0) < 16) { toast(`${shortName(y.name)} tem ${y.age} anos: espere completar 16 para assinar contrato profissional.`); return; }
  const p = Object.assign({}, y);
  delete p.youth; delete p.prog; delete p.focus; delete p.youthSeason; delete p.gem;
  p.contract = 3; p.wage = wageOf(p);
  p.morale = 82; p.cond = 95; p.form = 58;
  p.arrivalPending = false; p.arriveAt = null; p.integration = 100; p.integrationMode = null; p.arrivedAt = null; p.arrivedFrom = null;
  p.youthGrad = true;
  refreshPlayer(p);
  S.youth.splice(idx, 1);
  S.squad.push(p);
  S.youthPromoted = (S.youthPromoted || 0) + 1;
  unlockAch('joia_base');
  if (S.youthPromoted >= 3) unlockAch('formador');
  mail('Categorias de base', `${p.name} agora é profissional`, `${p.name} (${p.pos}, ${p.age} anos, geral ${p.ovr}, potencial ${p.pot}) assinou o primeiro contrato profissional: 3 temporadas e salário de ${money(p.wage)}/semana. Ele já pode ser escalado e entra no treino do time principal.`, false, { link: 'squad' });
  ensureLineup(); ensureRoles();
  saveCareer(false); toast(`${p.name} promovido ao time profissional!`); render();
}
function renderYouth() {
  ensureYouth();
  const lv = facLevel('youth');
  const list = S.youth || [];
  const rep = S.youthReport;
  const cdLeft = (S.youthPeneiraRound != null && S.youthPeneiraSeason === S.season && S.round - S.youthPeneiraRound < YOUTH_PENEIRA_CD) ? YOUTH_PENEIRA_CD - (S.round - S.youthPeneiraRound) : 0;
  const canPeneira = !S.seasonOver && list.length < YOUTH_MAX && cdLeft <= 0;
  const cards = list.length ? list.map((p) => {
    const f = YOUTH_FOCUS[p.focus] ? p.focus : 'auto';
    const attrs = attrsFor(p);
    const canPromote = (p.age || 0) >= 16 && !S.seasonOver;
    return `<div class="mission-card youth-card">
      <div class="mc-head">
        <span class="ov ${ovClass(p.ovr)}">${p.ovr}</span>
        <div class="grow"><div class="strong">${esc(p.name)} ${p.gem ? '<span class="tag trait-tag">💎 Joia</span>' : ''}${(p.pot || 0) <= p.ovr ? '<span class="tag">No teto</span>' : ''}</div>
        <div class="small muted"><span class="pos ${p.pos}">${p.pos}</span> ${p.age} anos · potencial ${p.pot}${p.pos2 ? ' · também ' + p.pos2 : ''} · valor ${money(p.value)}</div></div>
        <span class="pill-score" title="Progresso até o próximo ganho de atributo">${Math.min(99, Math.round(p.prog || 0))}%</span>
      </div>
      <div class="bar sm" style="margin-top:.3rem"><i style="width:${Math.min(100, Math.round(p.prog || 0))}%;background:linear-gradient(90deg,#46e0a1,#3fa9ff)"></i></div>
      <div class="small muted" style="margin-top:.2rem">${attrs.map((a) => `${ATTR_LABEL[a]} <b>${p[a]}</b>`).join(' · ')}</div>
      <div class="row wrap" style="margin-top:.35rem;gap:.25rem">
        <span class="small muted" style="align-self:center">Foco:</span>
        ${Object.keys(YOUTH_FOCUS).map((k) => `<button class="chip sm ${f === k ? 'on' : ''}" data-action="youth-focus" data-id="${p.id}" data-v="${k}" title="${esc(YOUTH_FOCUS[k].desc)}">${YOUTH_FOCUS[k].label}</button>`).join('')}
      </div>
      <div class="row wrap" style="margin-top:.35rem">
        <span class="small muted grow">${f !== 'auto' ? esc(YOUTH_FOCUS[f].desc) : 'A comissão desenvolve os atributos mais fracos do atleta.'}</span>
        <button class="btn small ghost" data-action="youth-release" data-id="${p.id}">Dispensar</button>
        <button class="btn small gold" data-action="youth-promote" data-id="${p.id}" ${canPromote ? '' : 'disabled'}>${S.seasonOver ? 'Temporada encerrada' : (p.age || 0) < 16 ? 'Precisa ter 16 anos' : 'Promover ao profissional'}</button>
      </div>
    </div>`;
  }).join('') : '<div class="card small muted">Nenhum jovem na base agora. Faça uma peneira para captar talentos ou espere a nova safra da próxima temporada.</div>';
  const repHtml = rep && rep.gained && rep.gained.length ? `<div class="card" style="margin-bottom:.5rem"><h3>🌱 Relatório da base · Semana ${rep.week}</h3><div class="row wrap" style="gap:.3rem">${rep.gained.map((g) => `<span class="evo-chip up"><b>${esc(shortName(g.name))}</b> <em>+${g.attrs.map(esc).join(' + ')}</em></span>`).join('')}</div><div class="small muted" style="margin-top:.3rem">O foco de cada atleta e o trabalho de "Promoção de base" no treino coletivo aceleram a evolução. O nível das categorias de base melhora a qualidade dos jovens e a velocidade da evolução.</div></div>` : '';
  return `${head('Categorias de base', `Base nível ${lv} · ${list.length}/${YOUTH_MAX} jovens · observador ${staffQ('scout')} · promoções: ${S.youthPromoted || 0}`, `<button class="btn small ghost" data-action="go" data-screen="scout">🔭 Olheiros →</button>`)}
    <div class="card" style="margin-bottom:.5rem;border-color:rgba(90,170,255,.35)"><div class="row" style="align-items:center;gap:.5rem"><span style="font-size:1.2rem">💡</span><div><div class="strong" style="font-size:.85rem">Dica de categorias de base</div><div class="small muted">Promova jovens com alto potencial para o elenco principal. Invista em treino de base para acelerar o desenvolvimento. Jovens promovidos cedo rendem mais e se tornam craques.</div></div></div></div>
    <div class="tiles" style="margin-bottom:.5rem">
      <div class="tile"><div class="k">Jovens na base</div><div class="v">${list.length}/${YOUTH_MAX}</div></div>
      <div class="tile"><div class="k">Nível da base</div><div class="v gold">${lv}</div></div>
      <div class="tile"><div class="k">Joias (potencial alto)</div><div class="v">${list.filter((p) => p.gem).length}</div></div>
      <div class="tile"><div class="k">Promovidos na carreira</div><div class="v">${S.youthPromoted || 0}</div></div>
      <div class="tile"><div class="k">Orçamento da base</div><div class="v">${money(S.academy.budget || 0)}</div><div class="s">investimento em formação</div></div>
      <div class="tile"><div class="k">Joias captadas</div><div class="v">${S.academy.gems || 0}</div><div class="s">talentos de alto potencial</div></div>
    </div>
    ${repHtml}
    <div class="grid cols-2">
      <div class="card">
        <h3>Como funciona a base</h3>
        <div class="small muted" style="line-height:1.5">
          • A base recebe uma nova safra no início de cada temporada (mais jovens com a base em nível 3 e 5).<br>
          • Todo treino aplicado no time principal também desenvolve os jovens da base. Quem não treina, não evolui.<br>
          • Cada jovem tem um foco de desenvolvimento e um progresso até o próximo ganho de atributo.<br>
          • Escolha o foco e use a "Promoção de base" no treino coletivo para acelerar.<br>
          • Promova ao profissional quem estiver pronto: ele assina por 3 temporadas e passa a treinar e jogar pelo time principal.<br>
          • Jovens que completam 21 anos sem promoção deixam o clube.
        </div>
        <div class="row wrap" style="margin-top:.45rem">
          <button class="btn ${canPeneira ? 'gold' : ''} small" data-action="youth-peneira" ${canPeneira ? '' : 'disabled'}>${S.seasonOver ? 'Temporada encerrada' : list.length >= YOUTH_MAX ? 'Base cheia' : cdLeft > 0 ? `Próxima peneira em ${cdLeft} ${plural(cdLeft, 'semana', 'semanas')}` : `Realizar peneira (${money(YOUTH_PENEIRA_COST)})`}</button>
          <button class="btn small ghost" data-action="go" data-screen="staff">Melhorar categorias de base</button>
        </div>
        <div class="small muted" style="margin-top:.35rem">A peneira custa ${money(YOUTH_PENEIRA_COST)}, traz de 2 a 3 jovens com pequeno bônus de potencial e fica disponível a cada ${YOUTH_PENEIRA_CD} semanas.</div>
      </div>
      <div class="stack" style="gap:.45rem">${cards}</div>
    </div>`;
}
const SCOUT_SCOPES = {
  pais: { label: 'Seu país', weeks: 1, cost: 400000, desc: 'Observa jogadores do seu país.' },
  regiao: { label: 'Mesmo continente', weeks: 2, cost: 900000, desc: 'Observa jogadores do mesmo continente do seu clube.' },
  mundo: { label: 'Mundo inteiro', weeks: 3, cost: 1800000, desc: 'Observa jogadores de qualquer país.' },
};
const SCOUT_SCOPE_KEYS = ['pais', 'regiao', 'mundo'];
const SCOUT_PROFILES = {
  jovem: { label: 'Jovem promessa', desc: 'Busca atletas de até 23 anos com espaço para crescer.' },
  pronto: { label: 'Reforço pronto', desc: 'Busca atletas com geral 76 ou mais para jogar agora.' },
  barganha: { label: 'Barganha', desc: 'Busca atletas com valor de mercado de até R$ 4 milhões.' },
};
const SCOUT_PROFILE_KEYS = ['jovem', 'pronto', 'barganha'];
const SCOUT_POS = ['TODOS', 'GOL', 'ZAG', 'LAT', 'MEI', 'ATA'];
const SCOUT_MAX_MISSIONS = 1;
const SCOUT_DEAL = 15;
function ensureScout() {
  if (!S) return;
  if (!Array.isArray(S.scoutMissions)) S.scoutMissions = [];
  if (!Array.isArray(S.scoutReports)) S.scoutReports = [];
}
function scoutSel() {
  if (!ui.scout || typeof ui.scout !== 'object') ui.scout = { scope: 'pais', profile: 'jovem', pos: 'TODOS' };
  if (!SCOUT_SCOPES[ui.scout.scope]) ui.scout.scope = 'pais';
  if (!SCOUT_PROFILES[ui.scout.profile]) ui.scout.profile = 'jovem';
  if (!SCOUT_POS.includes(ui.scout.pos)) ui.scout.pos = 'TODOS';
  return ui.scout;
}
function scoutMatchClub(p, scope) {
  const club = playerClub(p);
  if (!club) return false;
  const c = club.country || '';
  if (!c) return false;
  if (scope === 'pais') return S.country ? c === S.country : true;
  if (scope === 'regiao') return S.country ? worldRegion(c) === worldRegion(S.country) : true;
  return true;
}
function scoutMatchProfile(p, profile) {
  if (profile === 'jovem') return p.age <= 23;
  if (profile === 'pronto') return p.ovr >= 76;
  if (profile === 'barganha') return p.value <= 4000000;
  return true;
}
function buildScoutReport(m) {
  ensureScout();
  const seen = new Set();
  const owned = new Set([].concat(S.squad || [], S.loanOut || []).map((p) => p.id));
  const pool = [];
  const consider = (p, allowFree) => {
    if (!p || seen.has(p.id) || owned.has(p.id)) return;
    const club = playerClub(p);
    if (club && club.teamIdx === 0) return;
    if (!club && !allowFree) return;
    if (club && !scoutMatchClub(p, m.scope)) return;
    if (m.pos !== 'TODOS' && p.pos !== m.pos) return;
    if (!scoutMatchProfile(p, m.profile)) return;
    seen.add(p.id); pool.push(p);
  };
  (S.market || []).forEach((p) => consider(p, false));
  if (pool.length < 8) {
    let extra = [];
    try { extra = genWorldMarketPlayers({ country: S.country, leagueId: S.leagueId, season: S.season || 1 }); } catch (e) { extra = []; }
    extra.forEach((p) => { if (pool.length < 60) consider(p, false); });
  }
  let guard = 0;
  while (pool.length < 3 && guard++ < 80) {
    const pos = m.pos === 'TODOS' ? pick(YOUTH_POS) : m.pos;
    const age = m.profile === 'jovem' ? randi(17, 23) : m.profile === 'pronto' ? randi(24, 30) : randi(20, 30);
    const base = m.profile === 'pronto' ? randi(77, 84) : m.profile === 'barganha' ? randi(56, 66) : randi(60, 74);
    const p = makePlayer(pos, base, 4, { age });
    p.ovr = overallOf(p);
    p.pot = clamp(Math.max(p.pot, p.ovr + (age <= 23 ? randi(6, 20) : randi(0, 6))), p.ovr, 96);
    if (!scoutMatchProfile(p, m.profile)) continue;
    p.freeAgent = true; p.contract = null; refreshPlayer(p);
    consider(p, true);
  }
  pool.sort((a, b) => {
    if (m.profile === 'pronto') return b.ovr - a.ovr || (b.pot - b.ovr) - (a.pot - a.ovr);
    if (m.profile === 'jovem') return (b.pot - b.ovr) - (a.pot - a.ovr) || b.pot - a.pot;
    return a.value - b.value;
  });
  const chosen = pool.slice(0, 3);
  if (!chosen.length) return null;
  chosen.forEach((p) => {
    p.scoutDeal = SCOUT_DEAL; p.scoutDealSeason = S.season; p.scouted = true; p.ask = null;
    if (!(S.market || []).some((x) => x.id === p.id)) {
      if (!Array.isArray(S.market)) S.market = [];
      delete p.demand;
      S.market.unshift(p);
    }
  });
  const title = `${SCOUT_SCOPES[m.scope].label} · ${SCOUT_PROFILES[m.profile].label}${m.pos !== 'TODOS' ? ' · ' + m.pos : ''}`;
  return {
    id: uid('rp'), week: S.round + 1, season: S.season, scope: m.scope, profile: m.profile, pos: m.pos, title,
    summary: `Missão concluída: ${title}.`,
    players: chosen.map((p) => { const c = playerClub(p); return { id: p.id, name: p.name, pos: p.pos, age: p.age, ovr: p.ovr, pot: p.pot, value: p.value, club: c ? c.name : 'Sem clube', country: c ? (c.country || '') : '' }; }),
  };
}
function scoutStart() {
  ensureScout();
  if (S.seasonOver) { toast('A temporada acabou.'); return; }
  const sel = scoutSel();
  if ((S.scoutMissions || []).length >= SCOUT_MAX_MISSIONS) { toast('Já existe uma missão em andamento. Aguarde o relatório ou cancele.'); return; }
  const sc = SCOUT_SCOPES[sel.scope];
  if (S.cash < sc.cost) { toast('Caixa insuficiente: essa missão custa ' + money(sc.cost) + '.'); return; }
  confirmModal('Enviar olheiro', `Enviar o olheiro para: <b>${esc(sc.label)}</b> · <b>${esc(SCOUT_PROFILES[sel.profile].label)}</b> · posição <b>${sel.pos === 'TODOS' ? 'qualquer' : sel.pos}</b>?<br>Custo: <b>${money(sc.cost)}</b>, lançado no extrato · duração: <b>${sc.weeks} ${plural(sc.weeks, 'semana', 'semanas')}</b> de treino.<br>O relatório chega quando você aplicar o treino da última semana da missão. Os jogadores encontrados ganham <b>${SCOUT_DEAL}% de desconto</b> na contratação e entram no mercado com a marca 🔭.`, 'Enviar olheiro', 'scout-start-do', '', false);
}
function scoutStartDo() {
  closeModal(); ensureScout();
  if (S.seasonOver) return;
  const sel = scoutSel(); const sc = SCOUT_SCOPES[sel.scope];
  if ((S.scoutMissions || []).length >= SCOUT_MAX_MISSIONS || S.cash < sc.cost) return;
  fin('Missão de olheiro: ' + sc.label, -sc.cost, 'outros');
  S.scoutMissions.push({ id: uid('sc'), scope: sel.scope, profile: sel.profile, pos: sel.pos, weeks: sc.weeks, weeksLeft: sc.weeks, cost: sc.cost, startedRound: S.round, season: S.season });
  mail('Olheiros', 'Olheiro a caminho', `Missão iniciada: ${sc.label}, perfil ${SCOUT_PROFILES[sel.profile].label.toLowerCase()}, posição ${sel.pos === 'TODOS' ? 'qualquer' : sel.pos}. Custo ${money(sc.cost)}. Duração: ${sc.weeks} ${plural(sc.weeks, 'semana', 'semanas')}. O relatório chega quando você aplicar o treino da última semana.`, true, { link: 'scout' });
  saveCareer(false); toast('Olheiro enviado!'); render();
}
function scoutCancel(id) {
  ensureScout();
  const m = (S.scoutMissions || []).find((x) => x.id === id); if (!m) return;
  S.scoutMissions = S.scoutMissions.filter((x) => x.id !== id);
  saveCareer(false); toast('Missão de observação cancelada (sem reembolso).'); render();
}
function advanceScoutMissions() {
  ensureScout();
  const done = [];
  (S.scoutMissions || []).forEach((m) => { m.weeksLeft = Math.max(0, (m.weeksLeft == null ? (m.weeks || 1) : m.weeksLeft) - 1); });
  const ready = (S.scoutMissions || []).filter((m) => m.weeksLeft <= 0);
  ready.forEach((m) => { let rep = null; try { rep = buildScoutReport(m); } catch (e) { rep = null; } if (rep) done.push(rep); });
  S.scoutMissions = (S.scoutMissions || []).filter((m) => m.weeksLeft > 0);
  if (done.length) {
    S.scoutReports = done.concat(S.scoutReports || []).slice(0, 12);
    done.forEach((rep) => {
      S.scoutDone = (S.scoutDone || 0) + 1;
      unlockAch('olheiro_1'); if (S.scoutDone >= 5) unlockAch('olheiro_5');
      mail('Olheiros', `Relatório de observação: ${rep.players.length} jogador(es) encontrado(s)`, `${rep.summary} ${rep.players.map((x) => `${x.name} (${x.pos}, ${x.age} anos, geral ${x.ovr}, potencial ${x.pot}, ${x.club})`).join('; ')}. Todos estão no mercado com ${SCOUT_DEAL}% de desconto na contratação e foram marcados com 🔭 Observado.`, false, { link: 'scout' });
    });
    toast('Relatório de olheiro pronto!');
  }
  return done;
}
function scoutStillAvail(id) {
  const p = (S.market || []).find((x) => x.id === id);
  if (!p) return false;
  if ((S.squad || []).some((x) => x.id === id)) return false;
  const club = playerClub(p);
  if (club && club.teamIdx === 0) return false;
  return true;
}
function renderScout() {
  ensureScout();
  const sel = scoutSel();
  const sc = SCOUT_SCOPES[sel.scope];
  const active = S.scoutMissions || [];
  const reports = S.scoutReports || [];
  const busy = active.length >= SCOUT_MAX_MISSIONS;
  const actHtml = active.length ? active.map((m) => {
    const total = Math.max(1, m.weeks || 1); const left = Math.max(0, m.weeksLeft == null ? (m.weeks || 1) : m.weeksLeft);
    const pct = Math.round(((total - left) / total) * 100);
    return `<div class="mission-card ready"><div class="mc-head"><span class="mc-ico">🔭</span><div class="grow"><div class="strong">Missão em andamento · ${esc(SCOUT_SCOPES[m.scope].label)}</div><div class="small muted">${esc(SCOUT_PROFILES[m.profile].label)}${m.pos !== 'TODOS' ? ' · ' + m.pos : ' · qualquer posição'} · volta em ${left} ${plural(left, 'semana', 'semanas')} de treino</div></div><span class="pill-score">${pct}%</span></div><div class="bar sm" style="margin-top:.3rem"><i style="width:${pct}%"></i></div><div class="row wrap" style="margin-top:.3rem"><span class="small muted grow">O relatório chega quando você aplicar o treino na última semana da missão.</span><button class="btn small ghost" data-action="scout-cancel" data-id="${m.id}">Cancelar missão</button></div></div>`;
  }).join('') : '<div class="small muted">Nenhuma missão em andamento. Envie um olheiro ao lado para encontrar reforços com desconto.</div>';
  const repHtml = reports.length ? reports.map((r) => `<div class="card scout-report">
    <div class="row wrap"><span class="grow"><b>${esc(r.title)}</b> <span class="small muted">· semana ${r.week} · temp. ${r.season}</span></span></div>
    <div class="stack" style="gap:.3rem;margin-top:.35rem">
      ${(r.players || []).map((x) => {
        const avail = scoutStillAvail(x.id);
        const mine = (S.squad || []).some((p) => p.id === x.id);
        const pl = (S.market || []).find((p) => p.id === x.id);
        const deal = pl && pl.scoutDeal ? pl.scoutDeal : SCOUT_DEAL;
        return `<div class="lrow" style="gap:.35rem;flex-wrap:wrap">
          <span class="ov ${ovClass(x.ovr)}">${x.ovr}</span>
          <span class="grow"><span class="nm">${esc(x.name)}</span><span class="small muted" style="display:block"><span class="pos ${x.pos}">${x.pos}</span> ${x.age} anos · geral ${x.ovr} · potencial ${x.pot} · ${esc(x.club)}${x.country ? ' (' + esc(x.country) + ')' : ''} · valor ${money(pl ? pl.value : x.value)}</span></span>
          <button class="btn small ghost" data-action="player-info" data-id="${x.id}">Ficha</button>
          <button class="btn small ${avail && isWindowOpen() ? 'primary' : ''}" data-action="buy" data-id="${x.id}" ${avail && isWindowOpen() ? '' : 'disabled'}>${mine ? 'No seu elenco' : !avail ? 'Fora do mercado' : !isWindowOpen() ? 'Janela fechada' : `Negociar -${deal}%`}</button>
        </div>`;
      }).join('')}
    </div>
  </div>`).join('') : '<div class="card small muted">Nenhum relatório ainda. Envie seu primeiro olheiro e descubra jogadores com desconto.</div>';
  return `${head('Rede de olheiros', `Missões concluídas: ${S.scoutDone || 0} · observador ${staffQ('scout')} · desconto nas indicações: ${SCOUT_DEAL}% · caixa: <b class="gold">${money(S.cash)}</b>`, `<button class="btn small ghost" data-action="go" data-screen="youth">🌱 Categorias de base →</button>`)}
    <div class="card" style="margin-bottom:.5rem;border-color:rgba(90,170,255,.35)"><div class="row" style="align-items:center;gap:.5rem"><span style="font-size:1.2rem">💡</span><div><div class="strong" style="font-size:.85rem">Dica de olheiros</div><div class="small muted">Envie olheiros para encontrar jogadores com desconto. Use o perfil "Barganha" para reforços baratos. Os relatórios chegam quando você aplicar o treino.</div></div></div></div>
    <div class="tiles" style="margin-bottom:.5rem">
      <div class="tile"><div class="k">Missões concluídas</div><div class="v">${S.scoutDone || 0}</div></div>
      <div class="tile"><div class="k">Qualidade do observador</div><div class="v">${staffQ('scout')}</div><div class="s">relatórios do rival e peneiras</div></div>
      <div class="tile"><div class="k">Desconto nas indicações</div><div class="v gold">-${SCOUT_DEAL}%</div><div class="s">na taxa de contratação</div></div>
      <div class="tile"><div class="k">Jogadores observados</div><div class="v">${(S.market || []).filter((p) => p.scoutDeal).length}</div><div class="s">no mercado agora</div></div>
    </div>
    <div class="grid cols-2" style="margin-bottom:.5rem">
      <div class="card">
        <h3>🔭 Enviar olheiro em missão</h3>
        <div class="small muted" style="margin-bottom:.3rem">Escolha onde observar, o perfil e a posição. O olheiro volta com até 3 nomes que entram no mercado com ${SCOUT_DEAL}% de desconto e a marca 🔭 Observado. O relatório chega quando você aplicar o treino da última semana da missão.</div>
        <div class="lbl" style="margin-bottom:.15rem">Onde observar</div>
        <div class="chips" style="margin-bottom:.35rem">${SCOUT_SCOPE_KEYS.map((k) => `<button class="chip sm ${sel.scope === k ? 'on' : ''}" data-action="scout-set" data-k="scope" data-v="${k}">${SCOUT_SCOPES[k].label} · ${SCOUT_SCOPES[k].weeks} sem · ${money(SCOUT_SCOPES[k].cost)}</button>`).join('')}</div>
        <div class="lbl" style="margin-bottom:.15rem">Perfil procurado</div>
        <div class="chips" style="margin-bottom:.35rem">${SCOUT_PROFILE_KEYS.map((k) => `<button class="chip sm ${sel.profile === k ? 'on' : ''}" data-action="scout-set" data-k="profile" data-v="${k}" title="${esc(SCOUT_PROFILES[k].desc)}">${SCOUT_PROFILES[k].label}</button>`).join('')}</div>
        <div class="lbl" style="margin-bottom:.15rem">Posição</div>
        <div class="chips" style="margin-bottom:.4rem">${SCOUT_POS.map((k) => `<button class="chip sm ${sel.pos === k ? 'on' : ''}" data-action="scout-set" data-k="pos" data-v="${k}">${k === 'TODOS' ? 'Qualquer' : k}</button>`).join('')}</div>
        <div class="small muted" style="margin-bottom:.35rem">${esc(sc.desc)} ${esc(SCOUT_PROFILES[sel.profile].desc)}${sel.pos !== 'TODOS' ? ' Posição: ' + sel.pos + '.' : ''}</div>
        <div class="row wrap"><button class="btn ${busy ? '' : 'primary'} small" data-action="scout-start" ${busy || S.seasonOver ? 'disabled' : ''}>${S.seasonOver ? 'Temporada encerrada' : busy ? 'Missão em andamento' : `Enviar olheiro · ${money(sc.cost)} · ${sc.weeks} sem`}</button><span class="small muted">Uma missão ativa por vez. Cancele para trocar o alvo, sem reembolso.</span></div>
      </div>
      <div class="card">
        <h3>Missão atual</h3>
        <div class="stack" style="gap:.35rem">${actHtml}</div>
        <div class="small muted" style="margin-top:.45rem">Dica: use o perfil "Barganha" no seu país (1 semana, R$ 400 mil) para achar reforços baratos, ou "Jovem promessa" no mundo inteiro para garimpar talentos com desconto. A contratação só pode ser assinada com a janela de transferências aberta.</div>
      </div>
    </div>
    <div class="section-title">Relatórios de observação</div>
    ${repHtml}`;
}
const PRESS_POOL = [
  { id: 'pressao', q: 'A diretoria cobra resultados melhores. O que muda no time?', opts: [
    { t: 'Assumo a responsabilidade pela fase', fx: { board: 2, morale: 2, fan: -1 }, res: 'A diretoria gostou da postura. O elenco se sentiu protegido.' },
    { t: 'Vou cobrar mais dos jogadores', fx: { form: 2, board: 2, morale: -2 }, res: 'O time sentiu a cobrança: mais forma, menos moral.' },
    { t: 'Peço calma e apoio da torcida', fx: { fan: 3, morale: 1, board: -1 }, res: 'A torcida apoiou. A diretoria queria mais firmeza.' },
  ] },
  { id: 'rival', q: 'O próximo adversário chega forte. Como o time encara o jogo?', opts: [
    { t: 'Respeito, mas vamos impor nosso jogo', fx: { board: 1, morale: 1, fan: 1 }, res: 'Discurso equilibrado, aprovado por todos.' },
    { t: 'Vamos pressionar do início ao fim', fx: { form: 2, fan: 3, morale: -1 }, res: 'A torcida aprovou a ousadia. O elenco sentiu a pressão.' },
    { t: 'Eles são favoritos, mas temos nossas armas', fx: { board: 1, rep: 1, fan: -1 }, res: 'A imprensa destacou a humildade do discurso.' },
  ] },
  { id: 'base', q: 'Os jovens da base pedem espaço. Vai dar chance a eles?', opts: [
    { t: 'Sim: quem treina bem joga', fx: { morale: 2, board: 1, fan: 2 }, res: 'A torcida e o vestiário aprovaram a valorização da base.' },
    { t: 'O momento é de resultados, não de testes', fx: { board: 2, morale: -2, fan: -1 }, res: 'A diretoria concordou. Os jovens ficaram desanimados.' },
    { t: 'Vou avaliar caso a caso', fx: { rep: 1, board: 1, fan: 1 }, res: 'Resposta prudente, bem recebida pela imprensa.' },
  ] },
  { id: 'mercado', q: 'A torcida pede reforços. Vai ao mercado?', opts: [
    { t: 'Confio no elenco que tenho', fx: { morale: 2, fan: -2, board: 1 }, res: 'O elenco gostou da confiança. A torcida ficou desconfiada.' },
    { t: 'Estamos atentos ao mercado', fx: { board: 1, fan: 1, rep: 1 }, res: 'A resposta agradou à diretoria e à torcida.' },
    { t: 'Vamos buscar um nome de peso', fx: { fan: 4, board: -1, morale: 1 }, res: 'A torcida se empolgou. A diretoria pediu cuidado com o caixa.' },
  ] },
  { id: 'torcida', q: 'O que você espera da torcida nesta semana?', opts: [
    { t: 'A torcida é o nosso 12º jogador', fx: { fan: 4, morale: 1 }, res: 'A torcida respondeu com carinho nas redes do clube.' },
    { t: 'Precisamos de mais apoio nas arquibancadas', fx: { fan: -2, board: 1, form: 1 }, res: 'A torcida estranhou a cobrança. O time treinou em silêncio.' },
    { t: 'O foco é dentro de campo', fx: { board: 2, rep: 1 }, res: 'A diretoria aprovou o foco no trabalho.' },
  ] },
  { id: 'comissao', q: 'Como avalia o trabalho da sua comissão técnica?', opts: [
    { t: 'Excelente: o time evolui a cada treino', fx: { board: 1, fan: 1, morale: 1 }, res: 'A comissão recebeu o reconhecimento em público.' },
    { t: 'Temos muito a melhorar ainda', fx: { form: 2, board: 1, morale: -1 }, res: 'A comissão trabalhou mais forte. O elenco sentiu a cobrança.' },
    { t: 'O mérito é todo dos jogadores', fx: { morale: 3, fan: 1 }, res: 'O vestiário retribuiu com moral alta.' },
  ] },
];
function pressQuestion() {
  if (!S || !S.teams || !myClub()) return PRESS_POOL[0];
  const idx = hashStr(String(S.season || 1) + '|' + String(S.round || 0) + '|' + (myClub().name || '')) % PRESS_POOL.length;
  return PRESS_POOL[idx];
}
function pressDoneThisWeek() { return !!(S && S.press && S.press.round === S.round && S.press.season === S.season); }
function pressFxText(fx) {
  if (!fx) return '';
  const p = [];
  if (fx.fan) p.push(`torcida ${fx.fan > 0 ? '+' : ''}${fx.fan}`);
  if (fx.board) p.push(`diretoria ${fx.board > 0 ? '+' : ''}${fx.board}`);
  if (fx.rep) p.push(`reputação ${fx.rep > 0 ? '+' : ''}${fx.rep}`);
  if (fx.morale) p.push(`moral do elenco ${fx.morale > 0 ? '+' : ''}${fx.morale}`);
  if (fx.form) p.push(`forma ${fx.form > 0 ? '+' : ''}${fx.form}`);
  return p.join(' · ');
}
function pressAnswer(optIdx) {
  if (!S || S.seasonOver) { toast('A temporada acabou.'); return; }
  if (pressDoneThisWeek()) { toast('Você já atendeu a imprensa nesta semana.'); return; }
  const q = pressQuestion(); const o = q && q.opts[optIdx]; if (!o) return;
  const fx = o.fx || {};
  if (fx.board) S.board = Math.round(clamp(S.board + fx.board, 5, 100));
  if (fx.fan) S.fanHappiness = Math.round(clamp((S.fanHappiness == null ? 60 : S.fanHappiness) + fx.fan, 0, 100));
  if (fx.rep) S.rep = clamp(S.rep + fx.rep, 5, 100);
  if (fx.morale) S.squad.forEach((p) => { p.morale = clamp(p.morale + fx.morale, 10, 100); });
  if (fx.form) S.squad.forEach((p) => { p.form = clamp(p.form + fx.form, 5, 100); });
  S.press = { round: S.round, season: S.season, id: q.id, opt: optIdx, q: q.q, optText: o.t, res: o.res, fx: fx };
  S.pressDone = (S.pressDone || 0) + 1;
  if (S.pressDone >= 10) unlockAch('imprensa');
  toast('🎙️ Coletiva: ' + o.res);
  saveCareer(false); render();
}

// ===== v30: torcida e sócios, central de patrocínios e foco tático da semana =====
const FAN_PLANS = {
  basico: { label: 'Sócio Bronze', fee: 40, appeal: 1.25, desc: 'Mensalidade de R$ 40 por semana. Atrai muito mais gente, mas rende menos por sócio.' },
  premium: { label: 'Sócio Prata', fee: 75, appeal: 1.0, desc: 'Mensalidade de R$ 75 por semana. Equilíbrio entre receita e número de sócios.' },
  elite: { label: 'Sócio Ouro', fee: 130, appeal: 0.72, desc: 'Mensalidade de R$ 130 por semana. Rende mais por sócio, mas o crescimento é mais lento.' },
};
const FAN_PLAN_KEYS = ['basico', 'premium', 'elite'];
const FANS_MAX = 25000;
const FAN_CAMPAIGNS = {
  redes: { label: 'Campanha nas redes sociais', icon: '📱', cost: 150000, fan: 5, members: 250, desc: 'torcida +5 e sócios +250' },
  aberto: { label: 'Treino aberto à torcida', icon: 'stadium', cost: 100000, fan: 5, members: 200, morale: 2, desc: 'torcida +5, moral do elenco +2 e sócios +200' },
  radio: { label: 'Campanha no rádio e na TV local', icon: '📻', cost: 350000, fan: 8, members: 600, desc: 'torcida +8 e sócios +600' },
  bairro: { label: 'Ação social no bairro', icon: 'hand', cost: 250000, fan: 9, members: 350, board: 2, desc: 'torcida +9, diretoria +2 e sócios +350' },
};
const FAN_CAMPAIGN_KEYS = ['redes', 'aberto', 'radio', 'bairro'];
function ensureFansState() {
  if (!S) return null;
  if (!S.fans || typeof S.fans !== 'object') S.fans = { plan: null, members: 0, campaignRound: -99, total: 0, campaigns: 0, history: [], lastWeek: null, engagement: 50, seasonTickets: 0, churn: 0, merchRevenue: 0, lastMilestone: 0, happinessHistory: [] };
  const f = S.fans;
  if (f.plan !== null && !FAN_PLANS[f.plan]) f.plan = null;
  if (typeof f.members !== 'number') f.members = 0;
  if (typeof f.campaignRound !== 'number') f.campaignRound = -99;
  if (typeof f.total !== 'number') f.total = 0;
  if (typeof f.campaigns !== 'number') f.campaigns = 0;
  if (!Array.isArray(f.history)) f.history = [];
  if (f.lastWeek === undefined) f.lastWeek = null;
  if (typeof f.engagement !== 'number') f.engagement = 50;
  if (typeof f.seasonTickets !== 'number') f.seasonTickets = 0;
  if (typeof f.churn !== 'number') f.churn = 0;
  if (typeof f.merchRevenue !== 'number') f.merchRevenue = 0;
  if (typeof f.lastMilestone !== 'number') f.lastMilestone = 0;
  if (!Array.isArray(f.happinessHistory)) f.happinessHistory = [];
  return f;
}
function fanPlan() { const f = ensureFansState(); return f && f.plan ? FAN_PLANS[f.plan] : null; }
function fansTarget() {
  const f = ensureFansState();
  const plan = fanPlan(); if (!plan) return 0;
  const fan = S.fanHappiness == null ? 60 : S.fanHappiness;
  const base = fan * 20 + (S.stadium || 1) * 220 + (S.rep || 35) * 10 + (S.board || 60) * 5;
  return Math.round(clamp(base * plan.appeal, 0, FANS_MAX));
}
function fansIncomeWeekly() {
  const f = ensureFansState();
  const plan = fanPlan(); if (!plan || !f.members) return 0;
  const fan = S.fanHappiness == null ? 60 : S.fanHappiness;
  return Math.round(f.members * plan.fee * (0.9 + 0.2 * (fan / 100)));
}
function fansSetPlan(key) {
  if (!S) return;
  if (!FAN_PLANS[key]) return;
  const f = ensureFansState();
  if (f.plan === key) { toast('Você já está nesse plano de sócio.'); return; }
  const had = f.plan && f.members > 0;
  f.plan = key;
  if (had) f.members = Math.max(0, Math.round(f.members * 0.9));
  else f.members = Math.round(fansTarget() * 0.35);
  saveCareer(false);
  toast(had ? `Plano alterado para ${FAN_PLANS[key].label}. Parte dos sócios não migrou.` : `Programa de sócios criado: ${FAN_PLANS[key].label}!`);
  render();
}
function fanCampaign(key) {
  if (!S) return;
  const c = FAN_CAMPAIGNS[key]; const f = ensureFansState();
  if (!c) return;
  if (S.seasonOver) { toast('A temporada acabou.'); return; }
  const plan = fanPlan();
  if (!plan) { toast('Crie primeiro um plano de sócio em Torcida e sócios.'); return; }
  if (f.campaignRound === S.round) { toast('Você já fez uma campanha nesta semana. A próxima libera na semana seguinte.'); return; }
  if (S.cash < c.cost) { toast('Caixa insuficiente: essa campanha custa ' + money(c.cost) + '.'); return; }
  fin('Campanha de marketing: ' + c.label, -c.cost, 'outros');
  f.campaignRound = S.round;
  f.campaigns = (f.campaigns || 0) + 1;
  if (c.fan) S.fanHappiness = Math.round(clamp((S.fanHappiness == null ? 60 : S.fanHappiness) + c.fan, 0, 100));
  if (c.board) S.board = Math.round(clamp(S.board + c.board, 5, 100));
  if (c.morale) S.squad.forEach((p) => { p.morale = clamp(p.morale + c.morale, 10, 100); });
  if (c.members) f.members = Math.min(FANS_MAX, f.members + Math.round(c.members * plan.appeal));
  if (f.campaigns >= 5) unlockAch('marketing');
  toast(`${iconText(c.icon)}${c.label}: ${c.desc}.`);
  saveCareer(false); render();
}
function updateFansWeekly() {
  if (!S) return 0;
  const f = ensureFansState();
  const plan = fanPlan();
  const before = f.members || 0;
  const fan = S.fanHappiness == null ? 60 : S.fanHappiness;
  f.happinessHistory.push({ week: (S.round || 0) + 1, value: fan });
  if (f.happinessHistory.length > 8) f.happinessHistory = f.happinessHistory.slice(-8);
  const winBoost = (S.lastResult && S.lastResult.userScore > S.lastResult.oppScore) ? 4 : (S.lastResult && S.lastResult.userScore < S.lastResult.oppScore) ? -4 : 1;
  f.engagement = Math.round(clamp((f.engagement || 50) + winBoost + (fan - 60) * 0.15, 0, 100));
  let income = 0;
  if (plan) {
    const target = fansTarget();
    const diff = target - f.members;
    const delta = Math.abs(diff) < 40 ? diff : Math.round(diff * 0.28);
    let churnLoss = 0;
    if (fan < 40) churnLoss = Math.round(f.members * 0.02);
    if (fan < 25) churnLoss = Math.round(f.members * 0.05);
    f.churn = churnLoss;
    f.members = Math.round(clamp(f.members + delta - churnLoss, 0, FANS_MAX));
    if (f.engagement >= 70 && f.members >= 1000) f.seasonTickets = Math.round(clamp(f.seasonTickets + Math.round(f.members * 0.02), 0, Math.round(f.members * 0.4)));
    if (f.members >= 2000 && f.lastMilestone < 2000) { f.lastMilestone = 2000; mail('Torcida', 'Marco de sócios', 'O clube alcançou 2.000 sócios-torcedores! A torcida ganha +1 de felicidade por semana.', true, { link: 'fans' }); }
    if (f.members >= 5000 && f.lastMilestone < 5000) { f.lastMilestone = 5000; unlockAch('socios'); mail('Torcida', 'Marco de sócios', 'O clube alcançou 5.000 sócios-torcedores! A torcida ganha +1 de felicidade por semana.', true, { link: 'fans' }); }
    if (f.members >= 8000 && f.lastMilestone < 8000) { f.lastMilestone = 8000; mail('Torcida', 'Marco de sócios', 'O clube alcançou 8.000 sócios-torcedores! A torcida ganha mais +1 de felicidade por semana.', true, { link: 'fans' }); }
    if (f.members >= 2000) S.fanHappiness = Math.round(clamp((S.fanHappiness == null ? 60 : S.fanHappiness) + 1, 0, 100));
    if (f.members >= 8000) S.fanHappiness = Math.round(clamp((S.fanHappiness == null ? 60 : S.fanHappiness) + 1, 0, 100));
    income = fansIncomeWeekly();
    if (f.seasonTickets > 0) { const stIncome = Math.round(f.seasonTickets * (plan.fee || 0) * 0.5); income += stIncome; f.total = (f.total || 0) + stIncome; }
    f.total = (f.total || 0) + income;
    if (fan < 30) S.board = clamp((S.board || 60) - 1, 5, 100);
    const merch = Math.round((fan / 100) * (f.members || 0) * 5);
    f.merchRevenue = (f.merchRevenue || 0) + merch;
  }
  f.lastWeek = { week: (S.round || 0) + 1, members: f.members, delta: f.members - before, income, plan: f.plan || null, engagement: f.engagement, churn: f.churn };
  if (!Array.isArray(f.history)) f.history = [];
  f.history.push({ week: (S.round || 0) + 1, members: f.members, income, engagement: f.engagement });
  if (f.history.length > 8) f.history = f.history.slice(-8);
  return income;
}
function renderFans() {
  const f = ensureFansState();
  const plan = fanPlan();
  const fan = Math.round(S.fanHappiness == null ? 60 : S.fanHappiness);
  const target = fansTarget();
  const inc = fansIncomeWeekly();
  const pct = target > 0 ? Math.min(100, Math.round(f.members / target * 100)) : 0;
  const plansHtml = FAN_PLAN_KEYS.map((k) => {
    const p = FAN_PLANS[k]; const on = f.plan === k;
    const est = Math.round((fan * 20 + (S.stadium || 1) * 220 + (S.rep || 35) * 10 + (S.board || 60) * 5) * p.appeal);
    return `<div class="fan-plan ${on ? 'on' : ''}">
      <div class="row wrap"><b>${p.label}</b><span class="tag gold">R$ ${p.fee}/semana por sócio</span>${on ? '<span class="tag">plano ativo</span>' : ''}</div>
      <div class="small muted" style="margin-top:.2rem">${esc(p.desc)}</div>
      <div class="small muted">Com a torcida, o estádio e a reputação de agora: até <b>${est.toLocaleString('pt-BR')}</b> sócios · cerca de <b class="gold">${money(Math.round(est * p.fee))}</b>/semana.</div>
      <button class="btn small ${on ? 'ghost' : 'primary'}" style="margin-top:.35rem" data-action="fan-set-plan" data-v="${k}" ${on ? 'disabled' : ''}>${on ? 'Plano ativo' : (f.plan ? 'Trocar para ' + p.label : 'Criar programa ' + p.label)}</button>
    </div>`;
  }).join('');
  const campHtml = FAN_CAMPAIGN_KEYS.map((k) => {
    const c = FAN_CAMPAIGNS[k];
    const done = f.campaignRound === S.round;
    return `<div class="fan-plan">
      <div class="row wrap"><b>${iconOrEmoji(c.icon)} ${c.label}</b><span class="tag gold">${money(c.cost)}</span></div>
      <div class="small muted" style="margin-top:.2rem">Efeito: ${esc(c.desc)}.</div>
      <button class="btn small primary" style="margin-top:.35rem" data-action="fan-campaign" data-v="${k}" ${(done || !plan || S.seasonOver) ? 'disabled' : ''}>${!plan ? 'Crie um plano de sócio primeiro' : done ? 'Feita nesta semana' : 'Fazer campanha'}</button>
    </div>`;
  }).join('');
  const lw = f.lastWeek;
  const lwTxt = lw ? `Na última semana: <b class="${lw.delta >= 0 ? 'gold' : 'red'}">${lw.delta >= 0 ? '+' : ''}${lw.delta}</b> sócios · renda <b class="gold">${money(lw.income)}</b>.` : 'A primeira atualização dos sócios acontece quando você avançar a semana (jogar a partida).';
  const hist = (f.history || []).slice(-6).reverse();
  const histHtml = hist.length ? hist.map((h) => `<div class="lrow"><span class="grow"><span class="nm">Semana ${h.week}</span></span><span>${Number(h.members || 0).toLocaleString('pt-BR')} sócios</span><span class="gold" style="margin-left:.6rem">+ ${money(h.income || 0)}</span></div>`).join('') : '<div class="small muted">Ainda sem histórico. Avance uma semana com jogo para começar a registrar.</div>';
  return `${head('Torcida e sócios', `Torcida <b>${fan}%</b> · <b>${Number(f.members || 0).toLocaleString('pt-BR')}</b> sócios · plano: <b>${plan ? esc(plan.label) : 'nenhum'}</b> · caixa ${money(S.cash)}`, `<button class="btn small ghost" data-action="go" data-screen="sponsors">🤝 Central de patrocínios →</button>`)}
    <div class="card" style="margin-bottom:.5rem;border-color:rgba(90,170,255,.35)"><div class="row" style="align-items:center;gap:.5rem"><span style="font-size:1.2rem">💡</span><div><div class="strong" style="font-size:.85rem">Dica de torcida</div><div class="small muted">Crie um programa de sócios-torcedores para aumentar a receita. Faça campanhas e eventos para melhorar a felicidade da torcida. Torcida feliz atrai mais sócios.</div></div></div></div>
    <div class="stack">
      ${plan ? `<div class="card">
        <h3>🎟️ Programa de sócios-torcedores</h3>
        <div class="tiles" style="margin-bottom:.45rem">
          <div class="tile"><div class="k">Sócios ativos</div><div class="v gold">${Number(f.members || 0).toLocaleString('pt-BR')}</div><div class="s">meta para o momento: ${target.toLocaleString('pt-BR')}</div></div>
          <div class="tile"><div class="k">Renda semanal estimada</div><div class="v gold">${money(inc)}</div><div class="s">${esc(plan.label)} · R$ ${plan.fee}/sócio</div></div>
          <div class="tile"><div class="k">Total arrecadado</div><div class="v">${money(f.total || 0)}</div><div class="s">desde o início do programa</div></div>
          <div class="tile"><div class="k">Campanhas feitas</div><div class="v">${f.campaigns || 0}</div><div class="s">${f.campaignRound === S.round ? 'uma nesta semana' : 'pode fazer uma agora'}</div></div>
        </div>
        <div class="row small muted"><span class="grow">Sócios x meta do momento</span><span>${pct}%</span></div>
        <div class="bar"><i style="width:${pct}%;background:#f5c542"></i></div>
        <div class="small muted" style="margin-top:.35rem">${lwTxt} A meta sobe com torcida feliz, estádio maior, boa reputação e diretoria confiante. Com 2.000 sócios a torcida ganha +1 de felicidade por semana; com 8.000, mais +1.</div>
      </div>` : `<div class="card" style="border-color:rgba(255,210,63,.4)"><h3>🎟️ Crie o programa de sócios-torcedores</h3><div class="small muted">Escolha um plano abaixo para começar. Todos os sócios pagam uma mensalidade semanal ao clube: a renda entra na receita toda semana, junto com patrocínio e bilheteria.</div></div>`}
      ${plan ? '' : '<div class="section-title">Planos de sócio</div>'}
      <div class="fan-plans">${plansHtml}</div>
      ${plan ? `<div class="section-title">Campanhas de marketing</div><div class="small muted" style="margin-bottom:.35rem">Uma campanha por semana (é preciso ter um plano de sócio ativo). O custo sai do caixa na hora e o efeito é imediato.</div><div class="fan-plans">${campHtml}</div>` : ''}
      ${plan ? `<div class="card"><h3>📈 Últimas semanas</h3>${histHtml}<div class="small muted" style="margin-top:.35rem">A renda dos sócios entra na receita semanal da partida. O valor estimado acima usa a felicidade atual da torcida (varia de -10% a +10%).</div></div>` : ''}
      <div class="card"><h3>Como a torcida e os sócios mexem no jogo</h3><div class="small muted">Torcida mais feliz aumenta o merchandising semanal e atrai mais sócios. Sócios rendem dinheiro todo jogo, ajudam a pagar a folha e a diretoria observa caixa e apoio popular. Preço do ingresso e campanhas também mudam a felicidade da torcida.</div></div>
    </div>`;
}

const SPONSOR_SLOTS = {
  master: { label: 'Patrocínio master', icon: 'shirt', base: 450000, desc: 'Marca principal no peito da camisa e nas placas do estádio.' },
  kit: { label: 'Material esportivo', icon: '👟', base: 220000, desc: 'Fornecedor de uniformes, bolas e material de treino.' },
  ct: { label: 'Naming rights do CT', icon: '🏗️', base: 150000, desc: 'Marca que dá nome ao centro de treinamento.' },
};
const SPONSOR_SLOT_KEYS = ['master', 'kit', 'ct'];
const SPONSOR_BRANDS = {
  master: ['Banco Vale', 'Energia Sul', 'Grupo Aurora', 'TeleSul', 'Ouro Verde Seguros', 'Mega Refrigerantes', 'Construtora Horizonte', 'Rede Farol', 'Pague Fácil', 'Varejo União'],
  kit: ['Kampe', 'Vértice Sports', 'Atleta BR', 'Corrida Norte', 'UniSports', 'Driblar', 'Esportiva Real', 'Toque Certo'],
  ct: ['Arena Fit', 'Centro Médico Vida', 'Clínica Mais', 'Academia Forte', 'Instituto Saúde+', 'Farma Popular', 'Rede Bem-Estar'],
};
const SPONSOR_BONUSES = {
  win: { label: 'bônus por vitória', unit: 'por vitória' },
  clean: { label: 'bônus por jogo sem sofrer gol', unit: 'por jogo sem sofrer gol' },
  goal: { label: 'bônus por gol marcado', unit: 'por gol (até 4 por jogo)' },
};
function ensureSponsorsState() {
  if (!S) return null;
  if (!S.sponsors || typeof S.sponsors !== 'object') S.sponsors = { master: null, kit: null, ct: null };
  SPONSOR_SLOT_KEYS.forEach((k) => { if (S.sponsors[k] === undefined) S.sponsors[k] = null; });
  if (!S.sponsors.meta || typeof S.sponsors.meta !== 'object') S.sponsors.meta = { satisfaction: 60, reputation: 50, renewals: 0, lost: 0, bonusPaid: 0, earlyTerminations: 0, lastTick: -1 };
  const m = S.sponsors.meta;
  if (typeof m.satisfaction !== 'number') m.satisfaction = 60;
  if (typeof m.reputation !== 'number') m.reputation = 50;
  if (typeof m.renewals !== 'number') m.renewals = 0;
  if (typeof m.lost !== 'number') m.lost = 0;
  if (typeof m.bonusPaid !== 'number') m.bonusPaid = 0;
  if (typeof m.earlyTerminations !== 'number') m.earlyTerminations = 0;
  if (typeof m.lastTick !== 'number') m.lastTick = -1;
  // migra o contrato antigo de patrocínio (save anterior à v30)
  if (!S.sponsors.master && S.sponsorDeal && typeof S.sponsorDeal === 'object' && S.sponsorDeal.weekly) {
    S.sponsors.master = { slot: 'master', name: S.sponsorDeal.name || 'Patrocínio', weekly: S.sponsorDeal.weekly, weeksLeft: S.sponsorDeal.weeksLeft == null ? 10 : S.sponsorDeal.weeksLeft, weeks: 20, bonus: null, signing: 0, legacy: true };
  }
  S.sponsorDeal = S.sponsors.master || null;
  if (!Array.isArray(S.sponsorOffers)) S.sponsorOffers = [];
  if (typeof S.sponsorOffersSeason !== 'number') S.sponsorOffersSeason = 0;
  return S.sponsors;
}
function sponsorWeeklyTotal() {
  if (!S) return 0;
  if (S.sponsors && typeof S.sponsors === 'object') {
    let sum = 0;
    SPONSOR_SLOT_KEYS.forEach((k) => { const d = S.sponsors[k]; if (d && d.weekly) sum += d.weekly; });
    return sum;
  }
  return (S.sponsorDeal && S.sponsorDeal.weekly) || 0;
}
function sponsorBonusText(d) {
  if (!d || !d.bonus || !d.bonus.amount || !SPONSOR_BONUSES[d.bonus.type]) return 'Sem cláusula de bônus.';
  const b = d.bonus;
  return `${SPONSOR_BONUSES[b.type].label}: ${money(b.amount)} ${SPONSOR_BONUSES[b.type].unit}`;
}
function reqOk(req) {
  if (!req) return true;
  if (req.board != null && (S.board || 0) < req.board) return false;
  if (req.fan != null && (S.fanHappiness == null ? 60 : S.fanHappiness) < req.fan) return false;
  if (req.rep != null && (S.rep || 0) < req.rep) return false;
  return true;
}
function reqText(req) {
  if (!req) return '';
  const p = [];
  if (req.board != null) p.push(`diretoria ${req.board} (atual ${Math.round(S.board || 0)})`);
  if (req.fan != null) p.push(`torcida ${req.fan} (atual ${Math.round(S.fanHappiness == null ? 60 : S.fanHappiness)})`);
  if (req.rep != null) p.push(`reputação ${req.rep} (atual ${Math.round(S.rep || 0)})`);
  return 'Exige ' + p.join(', ');
}
function makeSponsorOffer(slot, usedNames) {
  const def = SPONSOR_SLOTS[slot];
  const pool = SPONSOR_BRANDS[slot].filter((n) => !(usedNames || []).includes(n));
  const name = pick(pool.length ? pool : SPONSOR_BRANDS[slot]);
  const fan = S.fanHappiness == null ? 60 : S.fanHappiness;
  const factor = 0.7 + ((S.board || 60) - 50) * 0.006 + (fan - 50) * 0.005 + ((S.rep || 35) - 35) * 0.008 + Math.random() * 0.3;
  let req = null;
  const r = Math.random();
  if (r < 0.5) {
    const t = Math.random();
    if (t < 0.34) req = { board: Math.round(clamp((S.board || 60) + randi(3, 12), 5, 95)) };
    else if (t < 0.67) req = { fan: Math.round(clamp(fan + randi(4, 14), 0, 95)) };
    else req = { rep: Math.round(clamp((S.rep || 35) + randi(3, 12), 5, 95)) };
  }
  const rawWeekly = def.base * clamp(factor, 0.5, 1.8) * (req ? 1.22 : 1);
  const weekly = Math.max(40000, Math.round(rawWeekly / 10000) * 10000);
  const weeks = randi(10, 18);
  const btype = pick(['win', 'clean', 'goal']);
  const bmult = btype === 'win' ? 1.3 : btype === 'clean' ? 1.6 : 0.4;
  const bonus = { type: btype, label: SPONSOR_BONUSES[btype].label, amount: Math.max(20000, Math.round(weekly * bmult / 10000) * 10000) };
  return { id: uid('sp'), slot, name, weekly, weeks, bonus, req, signing: Math.max(40000, Math.round(weekly * 2 / 10000) * 10000) };
}
function genSponsorOffers() {
  ensureSponsorsState();
  S.sponsorOffers = [];
  SPONSOR_SLOT_KEYS.forEach((slot) => {
    const used = [];
    for (let i = 0; i < 2; i++) { const o = makeSponsorOffer(slot, used); used.push(o.name); S.sponsorOffers.push(o); }
  });
  S.sponsorOffersSeason = S.season;
  return S.sponsorOffers;
}
function ensureSponsorOffers() {
  ensureSponsorsState();
  if (S.sponsorOffersSeason !== S.season || !S.sponsorOffers.length) genSponsorOffers();
  const used = S.sponsorOffers.map((o) => o.name);
  SPONSOR_SLOT_KEYS.forEach((slot) => {
    if (!S.sponsors[slot] && !S.sponsorOffers.some((o) => o.slot === slot)) {
      for (let i = 0; i < 2; i++) { const o = makeSponsorOffer(slot, used); used.push(o.name); S.sponsorOffers.push(o); }
    }
  });
  return S.sponsorOffers;
}
function sponsorSign(id) {
  ensureSponsorsState();
  const o = (S.sponsorOffers || []).find((x) => x.id === id); if (!o) return;
  if (!reqOk(o.req)) { toast('O clube ainda não cumpre a exigência desse contrato.'); return; }
  const cur = S.sponsors[o.slot];
  const def = SPONSOR_SLOTS[o.slot];
  const desc = `<p>${iconOrEmoji(def.icon)} <b>${esc(def.label)}</b> — proposta de <b>${esc(o.name)}</b>.</p>
    <ul class="small" style="margin:.4rem 0 .4rem 1.1rem">
      <li>Pagamento semanal: <b class="gold">${money(o.weekly)}</b> durante <b>${o.weeks} semanas</b>.</li>
      <li>Luvas na assinatura: <b class="gold">${money(o.signing)}</b> (entra agora no caixa).</li>
      <li>Cláusula: ${esc(sponsorBonusText(o))}.</li>
      <li>Exigência: ${esc(reqText(o.req) || 'nenhuma')}.</li>
    </ul>${cur ? `<p class="small" style="color:#ffd23f">Atenção: o contrato atual com ${esc(cur.name)} será encerrado sem multa.</p>` : ''}`;
  confirmModal('Assinar patrocínio', desc, cur ? 'Trocar e assinar' : 'Assinar contrato', 'sponsor-offer-do', id, false);
}
function sponsorSignDo(id) {
  closeModal(); ensureSponsorsState();
  const o = (S.sponsorOffers || []).find((x) => x.id === id); if (!o) return;
  if (!reqOk(o.req)) { toast('O clube ainda não cumpre a exigência desse contrato.'); return; }
  const cur = S.sponsors[o.slot];
  S.sponsors[o.slot] = { slot: o.slot, name: o.name, weekly: o.weekly, weeks: o.weeks, weeksLeft: o.weeks, bonus: o.bonus ? Object.assign({}, o.bonus) : null, signing: o.signing, signedSeason: S.season };
  S.sponsorDeal = S.sponsors.master || null;
  S.sponsorOffers = S.sponsorOffers.filter((x) => x.id !== id);
  if (o.signing > 0) fin('Luvas de patrocínio: ' + o.name, o.signing, 'receita');
  if (o.slot === 'master') unlockAch('patrocinio');
  mail('Patrocínio', `${SPONSOR_SLOTS[o.slot].label}: ${o.name}`, `${cur ? 'O contrato anterior (' + cur.name + ') foi encerrado. ' : ''}Novo contrato assinado com ${o.name} para o ${SPONSOR_SLOTS[o.slot].label.toLowerCase()}: ${money(o.weekly)}/semana por ${o.weeks} semanas, luvas de ${money(o.signing)} e ${sponsorBonusText(o)}.`, false, { link: 'sponsors' });
  saveCareer(false); toast(`🤝 Patrocínio assinado: ${o.name}! Luvas de ${money(o.signing)}.`); render();
}
function sponsorCancelSlot(slot) {
  ensureSponsorsState();
  const d = S.sponsors[slot]; if (!d) return;
  confirmModal('Encerrar patrocínio', `Encerrar o contrato com <b>${esc(d.name)}</b> (${esc(SPONSOR_SLOTS[slot].label)})? Você deixa de receber ${money(d.weekly)}/semana e os bônus. Não há multa.`, 'Encerrar contrato', 'sponsor-cancel-do', slot, true);
}
function sponsorCancelDo(slot) {
  closeModal(); ensureSponsorsState();
  const d = S.sponsors[slot]; if (!d) return;
  S.sponsors[slot] = null; S.sponsorDeal = S.sponsors.master || null;
  saveCareer(false); toast('Contrato encerrado.'); render();
}
function tickSponsorsWeekly(userWon, ug, og) {
  ensureSponsorsState();
  const meta = S.sponsors.meta;
  const notes = [];
  // satisfação dos patrocinadores reage a resultados, diretoria e torcida
  const fan = S.fanHappiness == null ? 60 : S.fanHappiness;
  const board = S.board == null ? 60 : S.board;
  let satDelta = 0;
  if (userWon) satDelta += 4;
  else if (S.lastResult && S.lastResult.userScore < S.lastResult.oppScore) satDelta -= 3;
  if (ug - (S.lastResult ? S.lastResult.oppScore : 0) >= 3) satDelta += 2;
  satDelta += (board - 60) * 0.05;
  satDelta += (fan - 60) * 0.04;
  meta.satisfaction = Math.round(clamp((meta.satisfaction || 60) + satDelta, 0, 100));
  meta.reputation = Math.round(clamp((meta.reputation || 50) + (userWon ? 1 : -1) + (board > 70 ? 1 : 0), 0, 100));
  // bônus de satisfação: contratos ativos pagam 5% a mais quando satisfação alta
  const activeSlots = SPONSOR_SLOT_KEYS.filter((k) => S.sponsors[k]);
  if (meta.satisfaction >= 70 && activeSlots.length) {
    const bonus = Math.round(sponsorWeeklyTotal() * 0.05);
    if (bonus > 0) { fin('Bônus de satisfação dos patrocinadores', bonus, 'premio'); meta.bonusPaid = (meta.bonusPaid || 0) + bonus; notes.push(`Patrocinadores satisfeitos: +${money(bonus)}`); }
  }
  SPONSOR_SLOT_KEYS.forEach((slot) => {
    const d = S.sponsors[slot]; if (!d) return;
    if (d.bonus && d.bonus.amount && SPONSOR_BONUSES[d.bonus.type]) {
      let amt = 0;
      if (d.bonus.type === 'win' && userWon) amt = d.bonus.amount;
      else if (d.bonus.type === 'clean' && og === 0) amt = d.bonus.amount;
      else if (d.bonus.type === 'goal' && ug > 0) amt = Math.min(4, ug) * d.bonus.amount;
      if (amt > 0) { fin('Bônus de patrocínio (' + d.name + '): ' + SPONSOR_BONUSES[d.bonus.type].label, amt, 'premio'); meta.bonusPaid = (meta.bonusPaid || 0) + amt; notes.push(`${d.name}: +${money(amt)} (${SPONSOR_BONUSES[d.bonus.type].label})`); }
    }
    // rescisão antecipada por baixa satisfação
    if (meta.satisfaction < 30 && (d.weeksLeft || 0) > 4 && Math.random() < 0.2) {
      mail('Patrocínio', 'Contrato rescindido', `${d.name} (${SPONSOR_SLOTS[slot].label}) rescindiu o contrato por insatisfação com o desempenho do clube. O espaço fica livre para novas propostas.`, false, { link: 'sponsors' });
      S.sponsors[slot] = null;
      meta.lost = (meta.lost || 0) + 1;
      meta.earlyTerminations = (meta.earlyTerminations || 0) + 1;
      meta.satisfaction = Math.round(clamp(meta.satisfaction - 5, 0, 100));
      return;
    }
    d.weeksLeft = (d.weeksLeft == null ? 0 : d.weeksLeft) - 1;
    if (d.weeksLeft <= 0) {
      // renovação automática se satisfação alta
      if (meta.satisfaction >= 60) {
        const renew = makeSponsorOffer(slot, []);
        renew.name = d.name;
        renew.weekly = Math.round(d.weekly * 1.1);
        renew.weeks = randi(12, 20);
        renew.weeksLeft = renew.weeks;
        renew.signing = Math.max(40000, Math.round(renew.weekly * 1.5 / 10000) * 10000);
        renew.bonus = d.bonus ? Object.assign({}, d.bonus) : renew.bonus;
        S.sponsors[slot] = renew;
        meta.renewals = (meta.renewals || 0) + 1;
        fin('Luvas de renovação: ' + d.name, renew.signing, 'receita');
        mail('Patrocínio', 'Renovação automática', `${d.name} renovou o contrato de ${SPONSOR_SLOTS[slot].label} por ${renew.weeks} semanas com aumento de 10%. Luvas: ${money(renew.signing)}.`, true, { link: 'sponsors' });
      } else {
        mail('Patrocínio', 'Contrato encerrado', `O contrato com ${d.name} (${SPONSOR_SLOTS[slot].label}) terminou. A Central de Patrocínios já tem novas propostas para você avaliar.`, false, { link: 'sponsors' });
        S.sponsors[slot] = null;
        meta.lost = (meta.lost || 0) + 1;
      }
    }
  });
  S.sponsorDeal = S.sponsors.master || null;
  meta.lastTick = (S.round || 0) + 1;
  try { ensureSponsorOffers(); } catch (e) {}
  return notes;
}
function renderSponsors() {
  ensureSponsorsState(); ensureSponsorOffers();
  const offs = S.sponsorOffers || [];
  const activeN = SPONSOR_SLOT_KEYS.filter((k) => S.sponsors[k]).length;
  const slotsHtml = SPONSOR_SLOT_KEYS.map((slot) => {
    const def = SPONSOR_SLOTS[slot]; const d = S.sponsors[slot];
    if (d) {
      return `<div class="card sponsor-slot active">
        <div class="row wrap"><h3 style="margin:0">${iconOrEmoji(def.icon)} ${def.label}</h3><span class="tag gold">${money(d.weekly)}/semana</span></div>
        <div class="strong" style="margin-top:.25rem">${esc(d.name)}</div>
        <div class="small muted">${esc(def.desc)}</div>
        <div class="small" style="margin-top:.25rem">Contrato: <b>${Math.max(0, d.weeksLeft)}</b> semana(s) restante(s) · Cláusula: ${esc(sponsorBonusText(d))}.</div>
        <div class="row wrap" style="margin-top:.4rem"><button class="btn small danger" data-action="sponsor-cancel-slot" data-id="${slot}">Encerrar contrato</button><span class="small muted" style="align-self:center">Encerrar libera propostas novas para este espaço.</span></div>
      </div>`;
    }
    const list = offs.filter((o) => o.slot === slot);
    const cards = list.length ? list.map((o) => {
      const ok = reqOk(o.req);
      return `<div class="fan-plan">
        <div class="row wrap"><b>${esc(o.name)}</b><span class="tag gold">${money(o.weekly)}/semana</span>${o.req ? `<span class="tag ${ok ? '' : 'red'}">${esc(reqText(o.req))}</span>` : '<span class="tag">Sem exigências</span>'}</div>
        <div class="small muted" style="margin-top:.2rem">${o.weeks} semanas · luvas na assinatura: <b class="gold">${money(o.signing)}</b> · ${esc(sponsorBonusText(o))}.</div>
        <button class="btn small ${ok ? 'primary' : 'ghost'}" style="margin-top:.35rem" data-action="sponsor-offer-sign" data-id="${esc(o.id)}" ${ok ? '' : 'disabled'}>${ok ? 'Assinar contrato' : 'Exigência não cumprida'}</button>
      </div>`;
    }).join('') : '<div class="small muted">Nenhuma proposta para este espaço agora. Novas propostas chegam na próxima temporada ou quando um contrato terminar.</div>';
    return `<div class="card sponsor-slot"><h3>${iconOrEmoji(def.icon)} ${def.label} <span class="tag">livre</span></h3><div class="small muted" style="margin-bottom:.4rem">${esc(def.desc)}</div>${cards}</div>`;
  }).join('');
  return `${head('Central de patrocínios', `Patrocínio semanal: <b class="gold">${money(sponsorWeeklyTotal())}</b> · ${activeN} de 3 espaços com contrato · caixa ${money(S.cash)}`, `<button class="btn small ghost" data-action="go" data-screen="fans">🎟️ Torcida e sócios →</button>`)}
    <div class="card" style="margin-bottom:.5rem;border-color:rgba(90,170,255,.35)"><div class="row" style="align-items:center;gap:.5rem"><span style="font-size:1.2rem">💡</span><div><div class="strong" style="font-size:.85rem">Dica de patrocínios</div><div class="small muted">Assine contratos de patrocínio para aumentar a receita semanal. Escolha propostas com bônus que você pode cumprir. Encerre contratos para receber novas propostas.</div></div></div></div>
    <div class="stack">
      <div class="card"><div class="small muted">Três espaços: patrocínio master, material esportivo e naming rights do CT. O valor semanal de cada contrato entra na receita toda semana; as luvas entram no caixa na assinatura; e os bônus caem no extrato quando a cláusula é cumprida (vitória, jogo sem sofrer gol ou gols marcados). Quando as semanas acabam, o contrato termina e o espaço recebe propostas novas. Propostas com exigência pagam mais, mas só podem ser assinadas quando o clube cumpre o requisito.</div></div>
      ${slotsHtml}
    </div>`;
}

const WEEK_PREP = {
  ofensivo: { label: 'Ataque', icon: '⚽', desc: 'Trabalho de finalização e movimentação: +7% de força de ataque no próximo jogo.' },
  defensivo: { label: 'Defesa', icon: '🛡️', desc: 'Trabalho de linha defensiva e marcação: +7% de força de defesa no próximo jogo.' },
  posse: { label: 'Posse de bola', icon: 'target', desc: 'Trabalho de circulação: +6% de meio-campo e +3% de recuperação de bola no próximo jogo.' },
  pressao: { label: 'Pressão', icon: '🔥', desc: 'Trabalho de pressão e transição: +8% de recuperação de bola e -5% de desgaste no próximo jogo.' },
};
const WEEK_PREP_KEYS = ['ofensivo', 'defensivo', 'posse', 'pressao'];
function ensurePrep() {
  if (!S) return null;
  if (!S.weekPrep || typeof S.weekPrep !== 'object') return null;
  if (S.weekPrep.round !== S.round || S.weekPrep.season !== S.season) return null;
  if (!WEEK_PREP[S.weekPrep.key]) return null;
  return S.weekPrep;
}
function setWeekPrep(key) {
  if (!S) return;
  if (S.seasonOver) { toast('A temporada acabou.'); return; }
  if (!WEEK_PREP[key]) return;
  const cur = ensurePrep();
  if (cur && cur.key === key) { S.weekPrep = null; saveCareer(false); toast('Foco tático da semana removido.'); render(); return; }
  S.weekPrep = { round: S.round, season: S.season, key };
  saveCareer(false); toast(`${iconText(WEEK_PREP[key].icon)}Foco tático da semana: ${WEEK_PREP[key].label}.`); render();
}
function applyWeekPrep(eff) {
  const p = ensurePrep(); if (!p || !eff) return eff;
  if (p.key === 'ofensivo') eff.atk *= 1.07;
  else if (p.key === 'defensivo') eff.def *= 1.07;
  else if (p.key === 'posse') { eff.mid *= 1.06; eff.recover *= 1.03; }
  else if (p.key === 'pressao') { eff.recover *= 1.08; eff.drain *= 0.95; }
  return eff;
}

// ===== v31: vestiário e liderança, rivalidades e análise de adversário =====
function ensureDressing() {
  if (!S) return null;
  if (!S.dressing || typeof S.dressing !== 'object') S.dressing = { cohesion: 60, leaders: [], conflicts: [], talks: 0, lastTalkRound: -1, classicWins: 0, cohesionHistory: [], moraleEvents: 0, lastConflictRound: -1, talksThisSeason: 0, transferRequests: 0 };
  const d = S.dressing;
  if (!Array.isArray(d.leaders)) d.leaders = [];
  if (!Array.isArray(d.conflicts)) d.conflicts = [];
  if (typeof d.cohesion !== 'number') d.cohesion = 60;
  d.cohesion = clamp(d.cohesion, 0, 100);
  if (typeof d.lastTalkRound !== 'number') d.lastTalkRound = -1;
  if (typeof d.talks !== 'number') d.talks = 0;
  if (typeof d.classicWins !== 'number') d.classicWins = 0;
  if (!Array.isArray(d.cohesionHistory)) d.cohesionHistory = [];
  if (typeof d.moraleEvents !== 'number') d.moraleEvents = 0;
  if (typeof d.lastConflictRound !== 'number') d.lastConflictRound = -1;
  if (typeof d.talksThisSeason !== 'number') d.talksThisSeason = 0;
  if (typeof d.transferRequests !== 'number') d.transferRequests = 0;
  return d;
}
function ensureAcademyState() {
  if (!S) return null;
  if (!S.academy || typeof S.academy !== 'object') S.academy = { level: 1, trained: 0, promoted: 0, lastPromoRound: -1, budget: 0, gems: 0 };
  const a = S.academy;
  if (typeof a.level !== 'number') a.level = 1;
  if (typeof a.trained !== 'number') a.trained = 0;
  if (typeof a.promoted !== 'number') a.promoted = 0;
  if (typeof a.lastPromoRound !== 'number') a.lastPromoRound = -1;
  if (typeof a.budget !== 'number') a.budget = 0;
  if (typeof a.gems !== 'number') a.gems = 0;
  return a;
}
function ensureContracts() {
  if (!S) return null;
  if (!S.contracts || typeof S.contracts !== 'object') S.contracts = { renewals: 0, releases: 0, lastRenewRound: -1 };
  const c = S.contracts;
  if (typeof c.renewals !== 'number') c.renewals = 0;
  if (typeof c.releases !== 'number') c.releases = 0;
  if (typeof c.lastRenewRound !== 'number') c.lastRenewRound = -1;
  return c;
}
function ensureMedicalState() {
  if (!S) return null;
  if (!S.medical || typeof S.medical !== 'object') S.medical = { injuryRisk: 30, rehabProgress: 0, medicalBudget: 0, injuryHistory: 0 };
  const m = S.medical;
  if (typeof m.injuryRisk !== 'number') m.injuryRisk = 30;
  if (typeof m.rehabProgress !== 'number') m.rehabProgress = 0;
  if (typeof m.medicalBudget !== 'number') m.medicalBudget = 0;
  if (typeof m.injuryHistory !== 'number') m.injuryHistory = 0;
  m.injuryRisk = clamp(m.injuryRisk, 0, 100);
  return m;
}
function ensureFinanceState() {
  if (!S) return null;
  if (!S.finance || typeof S.finance !== 'object') S.finance = { ledger: [], debt: 0, creditRating: 60 };
  const f = S.finance;
  if (!Array.isArray(f.ledger)) f.ledger = [];
  if (typeof f.debt !== 'number') f.debt = 0;
  if (typeof f.creditRating !== 'number') f.creditRating = 60;
  f.creditRating = clamp(f.creditRating, 0, 100);
  if (typeof f.budget !== 'number') f.budget = 0;
  if (typeof f.interest !== 'number') f.interest = 0;
  if (typeof f.revenue !== 'number') f.revenue = 0;
  if (typeof f.expenses !== 'number') f.expenses = 0;
  if (typeof S.bankLoan !== 'number') S.bankLoan = 0;
  return f;
}
function dressingFactor() {
  ensureDressing();
  const d = S.dressing;
  const leadBonus = (d.leaders || []).length * 0.005;
  return clamp(0.94 + (d.cohesion / 100) * 0.12 + leadBonus, 0.90, 1.12);
}
function dressingLeaders() { ensureDressing(); return (S.dressing.leaders || []).map(findSquadPlayer).filter(Boolean); }
function dressingConflicts() { ensureDressing(); return S.dressing.conflicts || []; }
function dressingTalkOptions() {
  return [
    { key: 'calmo', label: 'Tom calmo', desc: 'Reduz a pressão e melhora a moral e a coesão.', fx: { morale: 2, cohesion: 4, form: 1 } },
    { key: 'motivar', label: 'Motivar', desc: 'Eleva a forma e a moral para a partida.', fx: { morale: 3, form: 3, cohesion: 2 } },
    { key: 'cobrar', label: 'Cobrar', desc: 'Aumenta a intensidade, mas pode gerar atrito.', fx: { form: 4, cohesion: -2, morale: -1 } },
    { key: 'tatico', label: 'Foco tático', desc: 'Melhora o entrosamento e a organização.', fx: { fit: 4, cohesion: 3 } }
  ];
}
function dressingTalk(key) {
  ensureDressing();
  if (S.seasonOver) { toast('A temporada acabou.'); return; }
  if (S.dressing.lastTalkRound === S.round) { toast('Você já fez a conversa com o elenco nesta semana.'); return; }
  const opt = dressingTalkOptions().find((x) => x.key === key); if (!opt) return;
  const fx = opt.fx || {};
  if (fx.morale) S.squad.forEach((p) => { p.morale = clamp(p.morale + fx.morale, 10, 100); });
  if (fx.form) S.squad.forEach((p) => { p.form = clamp(p.form + fx.form, 5, 100); });
  if (fx.fit) S.fit = clamp((S.fit || 55) + fx.fit, 40, 100);
  if (fx.cohesion) S.dressing.cohesion = clamp(S.dressing.cohesion + fx.cohesion, 0, 100);
  S.dressing.lastTalkRound = S.round;
  S.dressing.talks = (S.dressing.talks || 0) + 1;
  S.dressing.talksThisSeason = (S.dressing.talksThisSeason || 0) + 1;
  toast('💬 Conversa com o elenco: ' + opt.label + '.');
  saveCareer(false); render();
}
function dressingPromoteLeader(pid) {
  ensureDressing();
  const p = findSquadPlayer(pid); if (!p) return;
  if (S.dressing.leaders.includes(pid)) { toast('Jogador já é líder do vestiário.'); return; }
  if (S.dressing.leaders.length >= 3) { toast('Máximo de 3 líderes no vestiário.'); return; }
  S.dressing.leaders.push(pid);
  S.dressing.cohesion = clamp(S.dressing.cohesion + 3, 0, 100);
  toast('⭐ ' + p.name + ' virou líder do vestiário.');
  saveCareer(false); render();
}
function dressingResolveConflict(idx) {
  ensureDressing();
  const c = (S.dressing.conflicts || [])[idx]; if (!c) return;
  const p = findSquadPlayer(c.pid);
  if (p) p.morale = clamp(p.morale + 6, 10, 100);
  S.dressing.cohesion = clamp(S.dressing.cohesion + 5, 0, 100);
  S.dressing.conflicts.splice(idx, 1);
  toast('🤝 Conflito resolvido.');
  saveCareer(false); render();
}
function updateAcademyWeekly(youthGainCount) {
  if (!S) return;
  const a = ensureAcademyState();
  if (!a) return;
  const lv = facLevel('youth');
  const scoutQ = staffQ('scout');
  const funding = lv * 20000 + Math.round(scoutQ * 500);
  a.budget = (a.budget || 0) + funding;
  a.trained = (a.trained || 0) + (youthGainCount || 0);
  a.gems = (S.youth || []).filter((p) => p && ((p.gem) || ((p.pot || 0) - (p.ovr || 0)) >= 24)).length;
  if (a.trained >= a.level * 10 && a.level < 5) {
    a.level = Math.min(5, a.level + 1);
    mail('Categorias de base', 'Base evoluiu', `O trabalho da base elevou o nível da academia para ${a.level}. Novos talentos chegam com mais qualidade.`, true, { link: 'youth' });
  }
  if (a.gems > 0 && (S.round || 0) % 4 === 0) mail('Categorias de base', 'Joias na base', `A base tem ${a.gems} joia(s) em desenvolvimento. Considere promover quem já tem idade e nível.`, true, { link: 'youth' });
}
function updateMedicalWeekly() {
  if (!S) return;
  const m = ensureMedicalState();
  if (!m) return;
  const medLv = S.fac.medical || 0;
  const medQ = staffQ('medical');
  const trainingInt = (S.train && S.train.intensity) ? S.train.intensity : 'media';
  const intensityFactor = trainingInt === 'pesada' ? 1.35 : trainingInt === 'leve' ? 0.75 : 1;
  const risk = clamp(45 - medLv * 7 - (medQ - 55) * 0.5, 5, 70) * intensityFactor;
  m.injuryRisk = Math.round(clamp(risk, 0, 100));
  const treated = S.squad.filter((p) => (p.inj || 0) > 0 && (p.dmState === 'treat' || p.dmState === 'pending'));
  const total = Math.max(1, treated.length);
  const healedCount = treated.filter((p) => (p.inj || 0) <= 1).length;
  m.rehabProgress = Math.round(clamp((healedCount / total) * 100, 0, 100));
  m.medicalBudget = (m.medicalBudget || 0) + medLv * 15000 + Math.round(medQ * 200);
  if (m.injuryRisk >= 60 && (S.round || 0) % 3 === 0) mail('Departamento Médico', 'Alerta de lesões', `O risco de lesão está em ${m.injuryRisk}%. Considere treino mais leve, mais recuperação e melhor equipe médica.`, false, { link: 'medical' });
}
function updateFinanceWeekly(income, prize, wage, upk) {
  if (!S) return;
  const f = ensureFinanceState();
  if (!f) return;
  const med = ensureMedicalState();
  const acad = ensureAcademyState();
  const revenue = (income || 0) + (prize || 0);
  const expenses = (wage || 0) + (upk || 0) + (med ? medLvCost() : 0) + (acad ? Math.round((acad.budget || 0) * 0) : 0);
  f.revenue = (f.revenue || 0) + revenue;
  f.expenses = (f.expenses || 0) + expenses;
  f.budget = S.cash;
  const interest = S.bankLoan > 0 ? Math.round(S.bankLoan * 0.02) : 0;
  f.interest = (f.interest || 0) + interest;
  const debtRatio = S.bankLoan > 0 ? S.bankLoan / Math.max(1, S.cash + S.bankLoan) : 0;
  f.creditRating = Math.round(clamp(60 - debtRatio * 40 + ((S.board || 60) - 50) * 0.3, 0, 100));
  if (S.bankLoan > 0 && f.creditRating < 40 && (S.round || 0) % 4 === 0) mail('Financeiro', 'Crédito em alerta', `O rating de crédito caiu para ${f.creditRating}. Pague o empréstimo para reduzir juros e melhorar o crédito.`, false, { link: 'finance' });
}
function medLvCost() { return (S.fac.medical || 0) * 8000; }
function updateDressingWeekly(m) {
  ensureDressing();
  const d = S.dressing;
  const leaders = (d.leaders || []).length;
  S.squad.forEach((p) => {
    if (p.morale < 45 && Math.random() < 0.12) {
      if (!(d.conflicts || []).some((c) => c.pid === p.id)) d.conflicts.push({ pid: p.id, reason: 'Insatisfação com minutos ou resultado', weeks: 2 });
    }
    // líderes reduzem chance de conflito
    if (leaders > 0 && p.morale < 45 && Math.random() < 0.06 * leaders) {
      const idx = (d.conflicts || []).findIndex((c) => c.pid === p.id);
      if (idx >= 0) d.conflicts.splice(idx, 1);
    }
  });
  let delta = 0;
  if (m) {
    if (m.userScore > m.oppScore) delta += 3;
    else if (m.userScore < m.oppScore) delta -= 2;
    if (m.userScore - m.oppScore >= 3) delta += 2;
  }
  if ((d.conflicts || []).length) delta -= (d.conflicts || []).length * 2;
  if (leaders) delta += leaders;
  // conflitos não resolvidos escalam
  const unresolved = (d.conflicts || []).filter((c) => c.weeks > 1).length;
  if (unresolved >= 2) delta -= 2;
  d.cohesion = clamp(d.cohesion + delta, 0, 100);
  d.cohesionHistory.push({ week: (S.round || 0) + 1, value: Math.round(d.cohesion) });
  if (d.cohesionHistory.length > 8) d.cohesionHistory = d.cohesionHistory.slice(-8);
  d.conflicts = (d.conflicts || []).map((c) => ({ ...c, weeks: c.weeks - 1 })).filter((c) => c.weeks > 0);
  if (d.conflicts.length && d.lastConflictRound !== S.round) d.lastConflictRound = S.round;
  // evento de moral semanal
  if (d.cohesion >= 75) { S.squad.forEach((p) => { p.morale = clamp(p.morale + 1, 10, 100); }); d.moraleEvents = (d.moraleEvents || 0) + 1; }
  if (d.cohesion <= 35) { S.squad.forEach((p) => { p.morale = clamp(p.morale - 1, 10, 100); }); }
  if (d.cohesion >= 80) S.fanHappiness = clamp((S.fanHappiness == null ? 60 : S.fanHappiness) + 1, 0, 100);
  if ((d.conflicts || []).length >= 3) S.board = clamp(S.board - 1, 5, 100);
  // coesão muito baixa gera pedido de transferência
  if (d.cohesion <= 25 && Math.random() < 0.25) {
    const unhappy = S.squad.filter((p) => p.morale < 40);
    if (unhappy.length) {
      const p = unhappy[Math.floor(Math.random() * unhappy.length)];
      d.transferRequests = (d.transferRequests || 0) + 1;
      mail('Vestiário', `${p.name} quer sair`, `${p.name} (${p.pos}, geral ${p.ovr}) está insatisfeito com o ambiente do vestiário e pediu para ser negociado.`, false, { link: 'squad', choices: [{ t: 'Conversar', a: 'talk' }, { t: 'Colocar à venda', a: 'list' }] });
    }
  }
  if (d.cohesion >= 85 && !S.ach.some((a) => a.id === 'vestiario')) unlockAch('vestiario');
  if (d.cohesion >= 90) unlockAch('vestiario_max');
}
function renderDressing() {
  ensureDressing();
  const d = S.dressing;
  const leaders = dressingLeaders();
  const conflicts = dressingConflicts();
  const opts = dressingTalkOptions();
  const canTalk = d.lastTalkRound !== S.round && !S.seasonOver;
  const leaderIds = new Set(leaders.map((p) => p.id));
  return `${head('Vestiário e liderança', `Coesão ${Math.round(d.cohesion)}% · ${leaders.length} ${plural(leaders.length, 'líder', 'líderes')} · ${conflicts.length} ${plural(conflicts.length, 'conflito', 'conflitos')} · conversas ${d.talks || 0}`)}
    <div class="card" style="margin-bottom:.5rem;border-color:rgba(90,170,255,.35)"><div class="row" style="align-items:center;gap:.5rem"><span style="font-size:1.2rem">💡</span><div><div class="strong" style="font-size:.85rem">Dica de vestiário</div><div class="small muted">Resolva conflitos entre jogadores para melhorar a coesão. Converse com o elenco regularmente. Líderes ajudam a manter a moral alta e melhoram a força do time em jogo.</div></div></div></div>
    <div class="tiles" style="margin-bottom:.5rem">
      <div class="tile"><div class="k">Coesão</div><div class="v">${Math.round(d.cohesion)}%</div><div class="s">impacta a força do time</div></div>
      <div class="tile"><div class="k">Líderes</div><div class="v">${leaders.length}</div><div class="s">até 3 líderes</div></div>
      <div class="tile"><div class="k">Conflitos</div><div class="v ${conflicts.length ? 'red' : ''}">${conflicts.length}</div><div class="s">resolva para subir a coesão</div></div>
      <div class="tile"><div class="k">Bônus em jogo</div><div class="v gold">+${Math.round((dressingFactor() - 1) * 100)}%</div><div class="s">força do time na simulação</div></div>
    </div>
    <div class="card">
      <h3>Coesão do vestiário</h3>
      <div class="row" style="gap:.4rem"><span class="bar" style="flex:1"><i style="width:${d.cohesion}%;background:${condColor(d.cohesion)}"></i></span><b>${Math.round(d.cohesion)}%</b></div>
      <div class="small muted" style="margin-top:.35rem">Vitórias, líderes e conversas sobem a coesão. Derrotas e conflitos derrubam. A coesão afeta a força do time em jogo e a moral do elenco a cada semana.</div>
    </div>
    <div class="card">
      <h3>Líderes do vestiário</h3>
      <div class="small muted" style="margin-bottom:.4rem">Escolha até 3 jogadores para liderar o grupo. Líderes dão bônus de força e ajudam a resolver conflitos.</div>
      <div class="stack" style="gap:.3rem">
        ${S.squad.slice().sort((a, b) => b.ovr - a.ovr).slice(0, 12).map((p) => `<div class="lrow"><span class="grow"><span class="nm">${esc(p.name)}</span><span class="small muted" style="display:block">${p.pos} · geral ${p.ovr} · moral ${p.morale}%</span></span>${leaderIds.has(p.id) ? '<span class="tag gold">Líder</span>' : `<button class="btn small ghost" data-action="dressing-promote" data-id="${p.id}">Promover líder</button>`}</div>`).join('')}
      </div>
    </div>
    ${conflicts.length ? `<div class="card"><h3>Conflitos no vestiário</h3><div class="stack" style="gap:.3rem">${conflicts.map((c, i) => { const p = findSquadPlayer(c.pid); return `<div class="lrow"><span class="grow"><span class="nm">${p ? esc(p.name) : 'Jogador'}</span><span class="small muted" style="display:block">${esc(c.reason)} · ${c.weeks} semana(s) restante(s)</span></span><button class="btn small primary" data-action="dressing-resolve" data-id="${i}">Resolver</button></div>`; }).join('')}</div></div>` : ''}
    <div class="card">
      <h3>Conversa com o elenco</h3>
      <div class="small muted" style="margin-bottom:.4rem">Uma conversa por semana. Escolha o tom antes da próxima partida.</div>
      <div class="row wrap" style="gap:.3rem">
        ${opts.map((o) => `<button class="btn small ${canTalk ? 'ghost' : ''}" data-action="dressing-talk" data-id="${o.key}" ${canTalk ? '' : 'disabled'}">${esc(o.label)}</button>`).join('')}
      </div>
      <div class="stack" style="gap:.25rem;margin-top:.4rem">
        ${opts.map((o) => `<div class="small muted"><b>${esc(o.label)}:</b> ${esc(o.desc)}</div>`).join('')}
      </div>
      ${canTalk ? '' : '<div class="small muted" style="margin-top:.35rem">Você já fez a conversa do vestiário nesta semana.</div>'}
    </div>
  `;
}

// ===== Rivalidades e clássicos =====
function ensureRivalries() {
  if (!S) return null;
  if (!S.rivalries || typeof S.rivalries !== 'object') S.rivalries = {};
  if (typeof S.classicWins !== 'number') S.classicWins = 0;
  if (typeof S.oppStudies !== 'number') S.oppStudies = 0;
  return S.rivalries;
}
function rivalryScore(name) { ensureRivalries(); const r = S.rivalries[name]; return r ? (r.score || 0) : 0; }
function isDerby(name) { return rivalryScore(name) >= 60; }
function rivalryLabel(score) { if (score >= 80) return 'Clássico acirrado'; if (score >= 60) return 'Rivalidade forte'; if (score >= 35) return 'Adversário incômodo'; return 'Jogo normal'; }
function updateRivalry(name, m) {
  ensureRivalries();
  if (!S.rivalries[name]) S.rivalries[name] = { score: 25, matches: 0, w: 0, d: 0, l: 0 };
  const r = S.rivalries[name];
  r.matches = (r.matches || 0) + 1;
  if (m.userScore > m.oppScore) r.w = (r.w || 0) + 1;
  else if (m.userScore === m.oppScore) r.d = (r.d || 0) + 1;
  else r.l = (r.l || 0) + 1;
  let delta = 5;
  if (Math.abs(m.userScore - m.oppScore) <= 1) delta += 4;
  if (m.userScore === m.oppScore) delta += 3;
  if (r.matches >= 3) delta += 2;
  r.score = clamp((r.score || 0) + delta, 0, 100);
  Object.keys(S.rivalries).forEach((k) => { if (k !== name) S.rivalries[k].score = clamp((S.rivalries[k].score || 0) - 1, 0, 100); });
  if (isDerby(name) && m.userScore > m.oppScore) {
    S.classicWins = (S.classicWins || 0) + 1;
    if (S.classicWins >= 3 && !S.ach.some((a) => a.id === 'classico')) unlockAch('classico');
  }
}
function renderRivals() {
  ensureRivalries();
  const rows = Object.keys(S.rivalries).map((name) => ({ name, ...S.rivalries[name] })).sort((a, b) => (b.score || 0) - (a.score || 0));
  return `${head('Rivalidades e clássicos', `${rows.length} ${plural(rows.length, 'adversário acompanhado', 'adversários acompanhados')} · ${S.classicWins || 0} ${plural(S.classicWins || 0, 'clássico vencido', 'clássicos vencidos')}`)}
    <div class="card" style="margin-bottom:.5rem;border-color:rgba(90,170,255,.35)"><div class="row" style="align-items:center;gap:.5rem"><span style="font-size:1.2rem">💡</span><div><div class="strong" style="font-size:.85rem">Dica de rivalidades</div><div class="small muted">Jogue contra os mesmos adversários para aumentar a rivalidade. Clássicos dão mais moral e torcida, mas também mais desgaste. Vença clássicos para conquistas especiais.</div></div></div></div>
    <div class="tiles" style="margin-bottom:.5rem">
      <div class="tile"><div class="k">Rivais</div><div class="v">${rows.length}</div></div>
      <div class="tile"><div class="k">Clássicos</div><div class="v">${rows.filter((r) => (r.score || 0) >= 60).length}</div><div class="s">rivalidade forte ou acirrada</div></div>
      <div class="tile"><div class="k">Clássicos vencidos</div><div class="v gold">${S.classicWins || 0}</div></div>
      <div class="tile"><div class="k">Estudo do rival</div><div class="v">${S.oppStudies || 0}</div><div class="s">partidas estudadas</div></div>
    </div>
    <div class="card">
      <h3>Como funciona a rivalidade</h3>
      <div class="small muted" style="line-height:1.45">Toda vez que você enfrenta um adversário, a rivalidade cresce. Jogos apertados e empates aceleram. A partir de 60 pontos o jogo vira clássico: moral mais alta, torcida mais quente, mas também mais desgaste e risco de lesão. Vença 3 clássicos para a conquista Senhor dos clássicos.</div>
    </div>
    ${rows.length ? `<div class="card"><h3>Rivais acompanhados</h3><div class="stack" style="gap:.35rem">${rows.map((r) => `<div class="lrow"><span class="grow"><span class="nm">${esc(r.name)}</span><span class="small muted" style="display:block">${rivalryLabel(r.score || 0)} · ${r.matches || 0} jogos (${r.w || 0}V ${r.d || 0}E ${r.l || 0}D)</span></span><span class="bar" style="width:7rem"><i style="width:${r.score || 0}%;background:${condColor(r.score || 0)}"></i></span><b>${r.score || 0}</b></div>`).join('')}</div></div>` : '<div class="card small muted">Nenhuma rivalidade ainda. Jogue partidas para criar adversários incômodos e clássicos.</div>'}
  `;
}

// ===== Análise de adversário =====
function ensureOppStudy() {
  if (!S) return null;
  if (S.oppStudy === undefined) S.oppStudy = null;
  if (typeof S.oppStudies !== 'number') S.oppStudies = 0;
  return S.oppStudy;
}
function oppStudyOptions() {
  return [
    { key: 'ataque', label: 'Estudar o ataque rival', desc: 'Melhora a organização defensiva contra o rival.', fx: { atk: 1, def: 1.04, mid: 1, recover: 1 } },
    { key: 'defesa', label: 'Estudar a defesa rival', desc: 'Melhora a criação ofensiva e as finalizações.', fx: { atk: 1.04, def: 1, mid: 1, recover: 1 } },
    { key: 'transicao', label: 'Estudar a transição', desc: 'Melhora o meio-campo e a recuperação.', fx: { atk: 1, def: 1, mid: 1.03, recover: 1.03 } }
  ];
}
function studyOpponent(key) {
  ensureOppStudy();
  if (S.seasonOver) { toast('A temporada acabou.'); return; }
  const fx = matchFixture(S.round); if (!fx) { toast('Sem partida nesta semana.'); return; }
  if (S.oppStudy && S.oppStudy.round === S.round && S.oppStudy.season === S.season) { toast('Você já estudou o rival desta semana.'); return; }
  const opt = oppStudyOptions().find((x) => x.key === key); if (!opt) return;
  const oppIdx = fx.home === 0 ? fx.away : fx.home;
  S.oppStudy = { round: S.round, season: S.season, oppIdx, key };
  S.oppStudies = (S.oppStudies || 0) + 1;
  if (S.oppStudies >= 5 && !S.ach.some((a) => a.id === 'estudo_rival')) unlockAch('estudo_rival');
  toast('📊 Estudo do adversário: ' + opt.label + '.');
  saveCareer(false); render();
}
function oppStudyFx() {
  ensureOppStudy();
  if (!S.oppStudy || S.oppStudy.round !== S.round || S.oppStudy.season !== S.season) return { atk: 1, def: 1, mid: 1, recover: 1 };
  const opt = oppStudyOptions().find((x) => x.key === S.oppStudy.key);
  return opt ? opt.fx : { atk: 1, def: 1, mid: 1, recover: 1 };
}
function oppStudyActive() {
  ensureOppStudy();
  return !!(S.oppStudy && S.oppStudy.round === S.round && S.oppStudy.season === S.season);
}


// ===== Identidade visual STRITFC27 (redesign) =====
// Paleta: verde-gramado profundo #04140c, lima neon #b6f34a, dourado #f5c542, creme #f4f1e6.
const ICON_PATHS = {
 home:'M3 11 12 3l9 8v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
 target:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12zm0 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
 users:'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm7 1a3.5 3.5 0 1 0-2-6.3A6 6 0 0 1 15 11h1zM2 20c0-3.3 3.1-5 7-5s7 1.7 7 5v1H2zm16.5-.4c-.2-2.2-1.4-3.8-3.2-4.6 3.9.2 6.7 1.8 6.7 4.6v.4z',
 shirt:'M8 3 3 7l3 3 2-1v12h8V9l2 1 3-3-5-4a4 4 0 0 1-8 0z',
 trophy:'M5 3h14v2h3v3a5 5 0 0 1-5 5h-.4A6 6 0 0 1 13 16.9V19h4v2H7v-2h4v-2.1A6 6 0 0 1 7.4 13H7a5 5 0 0 1-5-5V5h3zm14 4v4.2A3 3 0 0 0 21 8V7zM5 7H3v1a3 3 0 0 0 2 3.2z',
 swap:'M7 4 3 8l4 4V9h11V7H7zm10 16 4-4-4-4v3H6v2h11z',
 chart:'M4 20V10h3v10zm6.5 0V4h3v16zM17 20v-7h3v7z',
 cal:'M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zm0 5v9h14V9zM8 2h2v4H8zm6 0h2v4h-2z',
 globe:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm7.9 6h-3.2a15 15 0 0 0-1.5-3.6A8 8 0 0 1 19.9 8zM12 4.1c1 .9 2 2.2 2.6 3.9H9.4C10 6.3 11 5 12 4.1zM4.1 10h3.4a17 17 0 0 0 0 4H4.1a8 8 0 0 1 0-4zm.9 6h3.2c.4 1.4.9 2.6 1.5 3.6A8 8 0 0 1 5 16zm7 3.9c-1-.9-2-2.2-2.6-3.9h5.2c-.6 1.7-1.6 3-2.6 3.9zm3.2-.3c.6-1 1.1-2.2 1.5-3.6h3.2a8 8 0 0 1-4.7 3.6zm1.3-5.6a15 15 0 0 0 0-4h3.4a8 8 0 0 1 0 4z',
 medal:'M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm-3.2.6L6 22l3.4-1.7L12 22l2.6-1.7L18 22l-2.8-8.4a7 7 0 0 1-6.4 0z',
 mail:'M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm9 7.4L4.2 7h15.6z',
 money:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 15.9V20h-2v-2.1c-1.8-.3-3-1.4-3.2-3h2.1c.2.9 1.1 1.5 2.3 1.5 1.3 0 2.2-.7 2.2-1.7 0-2.5-6.2-1.3-6.2-5 0-1.7 1.2-2.9 2.8-3.2V4h2v2.1c1.7.3 2.9 1.4 3 3h-2.1c-.1-.9-.9-1.5-2-1.5-1.2 0-2 .6-2 1.6 0 2.4 6.2 1.2 6.2 5 0 1.8-1.3 3-3.1 3.3z',
 shield:'M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5zm0 3.2 5 1.9V11c0 3.6-2.2 6.9-5 8.2C9.2 17.9 7 14.6 7 11V7.1z',
 list:'M8 6h13v2H8zm0 5h13v2H8zm0 5h13v2H8zM3.5 5.5 5 7 3.5 8.5 2 7zm0 5L5 12l-1.5 1.5L2 12zm0 5L5 17l-1.5 1.5L2 17z',
 cross:'M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7z',
 seed:'M12 22v-8m0 0C12 9 8.5 5.5 3 5c.3 5.5 3.6 9 9 9zm0 0c0-5 3.5-8.5 9-9-.3 5.5-3.6 9-9 9z',
 eye:'M12 5c5 0 9.3 3 11 7-1.7 4-6 7-11 7S2.7 16 1 12c1.7-4 6-7 11-7zm0 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm0 2.5A1.5 1.5 0 1 1 12 14a1.5 1.5 0 0 1 0-3.5z',
 ticket:'M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2.5 2.5 0 0 0 0 5v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1a2.5 2.5 0 0 0 0-5zm11 0v2h2V8zm0 5v2h2v-2z',
 hand:'M8 12V6.5a1.5 1.5 0 0 1 3 0V11m0-5.5v-1a1.5 1.5 0 0 1 3 0V11m0-6a1.5 1.5 0 0 1 3 0v7m0-4a1.5 1.5 0 0 1 3 0v5c0 5-3 9-8.5 9S4 18 2.8 14L1.6 10c-.3-1.2 1.3-2 2.2-1.1L5 10V7a1.5 1.5 0 0 1 3 0',
 stadium:'M3 20V9l9-5 9 5v11h-3v-8H6v8zm9-12.5L6.5 10h11zM9 20v-5h6v5z',
 swords:'M4 3l9 9-2 2-9-9zm16 0-9 9 2 2 9-9zM3 17l4 4-1.5 1.5L2 19zm18 0 1 2-3.5 3.5L17 21z',
 doc:'M7 2h7l5 5v15H7zm6 1.5V8h4.5zM9.5 12h5v1.8h-5zm0 4h5v1.8h-5z',
 brain:'M9 3a4 4 0 0 0-4 4c-1.7.5-3 2-3 3.8 0 .5.1 1 .4 1.4A4.5 4.5 0 0 0 6 20c.6 0 1-.4 1-1v-5.5A2.5 2.5 0 0 1 9.5 11H11V5.6A2.6 2.6 0 0 0 9 3zm6 0a4 4 0 0 1 4 4c1.7.5 3 2 3 3.8 0 .5-.1 1-.4 1.4A4.5 4.5 0 0 1 18 20c-.6 0-1-.4-1-1v-5.5A2.5 2.5 0 0 0 14.5 11H13V5.6A2.6 2.6 0 0 1 15 3z',
 save:'M5 3h12l4 4v14H5zm3 2v5h9V5zm0 14h8v-6H8z',
 ball:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 5 3.4 2.5-1.3 4h-4.2l-1.3-4zm-7.6 2.2 3.4.6 1.1 3.4-2.5 2.4a8 8 0 0 1-2-6.4zm15.2 0a8 8 0 0 1-2 6.4l-2.5-2.4 1.1-3.4zM8 18.6l1.7-2.1h4.6l1.7 2.1a8 8 0 0 1-8 0z',
};
function icon(name, cls) { return `<svg class="ic-svg ${cls || ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON_PATHS[name] || ICON_PATHS.ball}"/></svg>`; }
function iconOrEmoji(v) { return ICON_PATHS[v] ? icon(v) : (v || ''); }
function iconText(v) { return ICON_PATHS[v] ? '' : (v ? v + ' ' : ''); }
function logoSVG(cls) {
  return `<svg class="logo-svg ${cls || ''}" viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="lg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b6f34a"/><stop offset="1" stop-color="#f5c542"/></linearGradient></defs><path d="M60 4 108 18v38c0 30-20 50-48 60C32 106 12 86 12 56V18z" fill="#07271a" stroke="url(#lg1)" stroke-width="5"/><path d="M60 14 98 25v31c0 24-16 40-38 49C38 96 22 80 22 56V25z" fill="none" stroke="rgba(182,243,74,.35)" stroke-width="2"/><circle cx="60" cy="52" r="21" fill="#f4f1e6"/><path d="M60 40l9 6.5-3.4 10.5H54.4L51 46.5z" fill="#07271a"/><path d="M60 31v9M80 44l-11 2.5M72 68l-6.4-11M48 68l6.4-11M40 44l11 2.5" stroke="#07271a" stroke-width="3"/><path d="M34 92c8-5 17-7 26-7s18 2 26 7" fill="none" stroke="#b6f34a" stroke-width="5" stroke-linecap="round"/></svg>`;
}
function stadiumSVG(cls) {
  return `<svg class="illus ${cls || ''}" viewBox="0 0 640 220" aria-hidden="true" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a3d24"/><stop offset="1" stop-color="#04140c"/></linearGradient><radialGradient id="glow" cx=".5" cy=".2" r=".8"><stop offset="0" stop-color="#b6f34a" stop-opacity=".5"/><stop offset="1" stop-color="#b6f34a" stop-opacity="0"/></radialGradient></defs><rect width="640" height="220" fill="url(#sky)"/><ellipse cx="320" cy="40" rx="340" ry="120" fill="url(#glow)"/><g fill="#f4f1e6"><circle cx="70" cy="34" r="3"/><circle cx="180" cy="20" r="2.4"/><circle cx="470" cy="24" r="2.6"/><circle cx="575" cy="40" r="3"/><circle cx="320" cy="14" r="2"/></g><path d="M40 150 Q320 70 600 150 L600 220 L40 220Z" fill="#062a1a"/><path d="M40 150 Q320 70 600 150" fill="none" stroke="#b6f34a" stroke-width="4"/><g fill="#1d6b3a" opacity=".8"><circle cx="60" cy="138" r="3.2"/><circle cx="86" cy="131" r="3.2"/><circle cx="112" cy="124" r="3.2"/><circle cx="138" cy="138" r="3.2"/><circle cx="164" cy="131" r="3.2"/><circle cx="190" cy="124" r="3.2"/><circle cx="216" cy="138" r="3.2"/><circle cx="242" cy="131" r="3.2"/><circle cx="268" cy="124" r="3.2"/><circle cx="294" cy="138" r="3.2"/><circle cx="320" cy="131" r="3.2"/><circle cx="346" cy="124" r="3.2"/><circle cx="372" cy="138" r="3.2"/><circle cx="398" cy="131" r="3.2"/><circle cx="424" cy="124" r="3.2"/><circle cx="450" cy="138" r="3.2"/><circle cx="476" cy="131" r="3.2"/><circle cx="502" cy="124" r="3.2"/><circle cx="528" cy="138" r="3.2"/><circle cx="554" cy="131" r="3.2"/><circle cx="580" cy="124" r="3.2"/></g><path d="M70 158 Q320 88 570 158 L570 176 Q320 108 70 176Z" fill="#0b3d23"/><g stroke="#f5c542" stroke-width="3"><path d="M92 62v58M548 62v58"/></g><g fill="#fff7d6"><circle cx="80" cy="56" r="7"/><circle cx="104" cy="56" r="7"/><circle cx="536" cy="56" r="7"/><circle cx="560" cy="56" r="7"/></g><path d="M0 220 L120 168 H520 L640 220Z" fill="#14532d"/><path d="M120 168 L60 220M240 168 L210 220M400 168 L430 220M520 168 L580 220" stroke="#1d6b3a" stroke-width="26"/><ellipse cx="320" cy="202" rx="86" ry="17" fill="none" stroke="#f4f1e6" stroke-width="3" opacity=".85"/><path d="M320 168v52" stroke="#f4f1e6" stroke-width="3" opacity=".7"/></svg>`;
}
function trophySVG(cls) { return `<svg class="illus ${cls || ''}" viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="tg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9a3"/><stop offset=".55" stop-color="#f5c542"/><stop offset="1" stop-color="#b8860b"/></linearGradient></defs><path d="M34 12h52v10h16v8c0 15-10 25-23 27A30 30 0 0 1 64 72v12h14v10H42V84h14V72A30 30 0 0 1 41 57C28 55 18 45 18 30v-8h16zm52 18v17c5-2 8-6 8-11v-6zM34 30h-8v6c0 5 3 9 8 11z" fill="url(#tg)"/><path d="M60 30l4.7 9.5 10.5 1.5-7.6 7.4 1.8 10.4L60 54l-9.4 4.8 1.8-10.4-7.6-7.4 10.5-1.5z" fill="#07271a"/></svg>`; }

// ===== Navegação e renderização =====
const NAV = [
  ['home', 'home', 'Central'], ['missions', 'list', 'Missões'], ['squad', 'users', 'Elenco'], ['lineup', 'shirt', 'Escalação'], ['medical', 'cross', 'Departamento Médico'], ['tactics', 'target', 'Tática e treino'], ['stats', 'chart', 'Estatísticas'],
  ['calendar', 'cal', 'Calendário'], ['league', 'trophy', 'Campeonato'], ['cup', 'medal', 'Copa'], ['continental', 'globe', 'Continental'], ['market', 'swap', 'Mercado'], ['youth', 'seed', 'Categorias de base'], ['scout', 'eye', 'Olheiros'], ['fans', 'ticket', 'Torcida e sócios'], ['sponsors', 'hand', 'Patrocínios'],
  ['dressing', 'stadium', 'Vestiário'], ['rivals', 'swords', 'Rivalidades'], ['offers', 'mail', 'Propostas'], ['staff', 'users', 'Comissão e obras'],   ['club', 'stadium', 'Meu clube'], ['career', 'doc', 'Carreira'], ['skills', 'brain', 'Atributos'], ['inbox', 'mail', 'Mensagens'], ['save', 'save', 'Salvar carreira'],
  ['contracts', 'doc', 'Contratos'], ['finance', 'money', 'Finanças'],
];
const NAV_GROUPS = [
  { key:'main', label:'Principal', items:[['home','home','Central'], ['missions','list','Missões'], ['inbox','mail','Mensagens']] },
  { key:'squad', label:'Elenco', items:[['squad','users','Elenco'], ['lineup','shirt','Escalação'], ['medical','cross','DM'], ['contracts','doc','Contratos']] },
  { key:'tactics', label:'Tática', items:[['tactics','target','Tática e treino'], ['skills','brain','Atributos'], ['stats','chart','Estatísticas']] },
  { key:'comps', label:'Competições', items:[['calendar','cal','Calendário'], ['league','trophy','Campeonato'], ['cup','medal','Copa'], ['continental','globe','Continental']] },
  { key:'market', label:'Mercado', items:[['market','swap','Mercado'], ['youth','seed','Base'], ['scout','eye','Olheiros'], ['offers','mail','Propostas']] },
  { key:'club', label:'Clube', items:[['club','stadium','Meu clube'], ['finance','money','Finanças'], ['staff','users','Comissão'], ['fans','ticket','Torcida'], ['sponsors','hand','Patrocínios'], ['dressing','stadium','Vestiário'], ['rivals','swords','Rivalidades']] },
  { key:'career', label:'Carreira', items:[['career','doc','Carreira'], ['save','save','Salvar']] },
];
function go(screen) {
  ui.screen = screen;
  ui.sameScreen = false;
  ui.selSlot = null;
  ui.comparePid = null;
  closeDrawer();
  ui.navGroup = null;
  render();
}
function openDrawer() { const d = $('#drawer'); if (d) { d.removeAttribute('hidden'); d.classList.add('open'); } $('#scrim').classList.add('show'); }
function closeDrawer() { const d = $('#drawer'); if (d) { d.classList.remove('open'); d.setAttribute('hidden', ''); } $('#scrim').classList.remove('show'); }
function render() {
  const shell = $('#shell');
  const landing = $('#landing');
  if (ui.screen === 'landing' || !S) {
    shell.hidden = true;
    landing.style.display = 'flex';
    renderLanding();
    return;
  }
  try { ensureMissions(); } catch (e) {}
  try { ensureYouth(); ensureScout(); ensureFansState(); ensureSponsorsState(); ensureDressing(); ensureRivalries(); ensureOppStudy(); ensureContracts(); ensureFinanceState(); ensureAcademyState(); ensureMedicalState(); } catch (e) {}
  landing.style.display = 'none';
  shell.hidden = false;
  try { const mc = myClub(); if (mc && mc.c1) { document.documentElement.style.setProperty('--club', mc.c1); document.documentElement.style.setProperty('--club-2', mc.c2 || mc.c1); } } catch (e) {}
  shell.classList.toggle('in-match', ui.screen === 'match');
  renderTop();
  renderNav();
  if (ui.screen === 'match') return;
  const view = $('#view');
  const prevTop = ui.sameScreen ? view.scrollTop : 0;
  view.className = 'view';
  let html = '';
  switch (ui.screen) {
    case 'home': html = renderHome(); break;
    case 'missions': html = renderMissions(); break;
    case 'squad': html = renderSquad(); break;
    case 'lineup': html = renderLineup(); break;
    case 'medical': html = renderMedical(); break;
    case 'tactics': html = renderTactics(); break;
    case 'calendar': html = renderCalendar(); break;
    case 'league': html = renderLeague(); break;
    case 'cup': html = renderCup(); break;
    case 'continental': html = renderContinental(); break;
    case 'market': html = renderMarket(); break;
    case 'youth': html = renderYouth(); break;
    case 'scout': html = renderScout(); break;
    case 'fans': html = renderFans(); break;
    case 'sponsors': html = renderSponsors(); break;
    case 'dressing': html = renderDressing(); break;
    case 'rivals': html = renderRivals(); break;
    case 'offers': html = renderOffers(); break;
    case 'staff': html = renderStaff(); break;
    case 'club': html = renderClub(); break;
    case 'career': html = renderCareer(); break;
    case 'skills': html = renderSkills(); break;
    case 'stats': html = renderStats(); break;
    case 'inbox': html = renderInbox(); break;
    case 'save': html = renderSave(); break;
    case 'contracts': html = renderContracts(); break;
    case 'finance': html = renderFinance(); break;
    case 'prematch': html = renderPrematch(); break;
    case 'result': html = renderResult(); break;
    case 'summary': html = renderSummary(); break;
    default: html = renderHome();
  }
  view.innerHTML = html;
  view.classList.remove('view-enter'); void view.offsetWidth; view.classList.add('view-enter');
  view.scrollTop = prevTop;
  if (ui.focusId) { const el = document.getElementById(ui.focusId); if (el) { el.focus(); try { el.setSelectionRange(el.value.length, el.value.length); } catch (e) {} } ui.focusId = null; }
  ui.sameScreen = true;
  scheduleLightFix();
}
function renderTop() {
  const u = myClub();
  $('#tb-club').innerHTML = `<span class="crest" style="width:1.25rem;height:1.25rem;font-size:.44rem;${crestStyle(u.name,u.c1,u.c2)}">${esc(u.abbr)}</span>${esc(u.name)}`;
  $('#tb-cash').textContent = money(S.cash);
  const wk = document.getElementById('tb-week'); if (wk) wk.textContent = S.seasonOver ? 'Temporada encerrada' : `Sem ${Math.min(S.round + 1, S.schedule.length)}/${S.schedule.length}`;
  const inj = document.getElementById('tb-inj'); if (inj) { const n = (S.squad || []).filter((p) => (p.inj || 0) > 0).length; inj.hidden = n === 0; inj.title = n ? `${n} jogador(es) lesionado(s)` : ''; }
  sfcRenderRoomBar();
  const unread = S.inbox.filter((m) => !m.read).length;
  const b = $('#tb-badge');
  b.textContent = unread > 9 ? '9+' : String(unread);
  b.classList.toggle('show', unread > 0);
  const sb = document.getElementById('tb-sound');
  if (sb) { sb.textContent = sfx.enabled ? '🔊' : '🔇'; sb.setAttribute('aria-label', sfx.enabled ? 'Som ligado' : 'Som desligado'); sb.title = sfx.enabled ? 'Som ligado' : 'Som desligado'; }
  syncThemeBtn(document.body.classList.contains('light-theme'));
}
function sfcRenderRoomBar() {
  const bar = document.getElementById('roombar');
  if (!bar) return;
  const code = (S && S.leagueCode) || '';
  let online = false;
  try { online = !!(code && sfcToken()); } catch (e) { online = false; }
  if (!online) { bar.hidden = true; bar.innerHTML = ''; return; }
  bar.hidden = false;
  bar.innerHTML = `<span>Código da sala:</span> <b id="roombar-code">${esc(code)}</b> <button class="btn small ghost" type="button" data-action="copy-room-code">Copiar código</button>`;
}
function sfcCopyRoomCode() {
  const code = (S && S.leagueCode) || '';
  if (!code) { toast('Você não está em uma sala online.'); return; }
  const done = () => toast('Código ' + code + ' copiado.');
  const fallback = () => {
    try {
      const ta = document.createElement('textarea');
      ta.value = code; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      if (ok) { done(); return; }
    } catch (e) {}
    try { window.prompt('Copie o código da sala:', code); } catch (e2) { toast('Código da sala: ' + code); }
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(code).then(done, fallback);
    return;
  }
  fallback();
}
function renderNav() {
  const u = myClub();
  const unread = S.inbox.filter((m) => !m.read).length;
  const cntFor = (k) => (k === 'inbox' ? unread : k === 'offers' ? S.offers.length : k === 'missions' ? (claimableMissionsCount() + (dailyCanClaim() ? 1 : 0)) : 0);
  const drawer = document.getElementById('drawer');
  if (drawer) {
    drawer.innerHTML = `
    <div class="drawer-head">${logoSVG('drawer-logo')}<span class="crest big" style="background:linear-gradient(135deg,${u.c1},${u.c2})">${esc(u.abbr)}</span><div><div class="drawer-title">${esc(u.name)}</div><div class="drawer-sub">Técnico: ${esc(S.coach)}</div></div></div>
    ${NAV.map(([k, ic, lb]) => { const cnt = cntFor(k); return `<button type="button" class="dn-item ${ui.screen === k ? 'on' : ''}" ${ui.screen === k ? 'aria-current="page"' : ''} data-action="go" data-screen="${k}"><span class="ic">${icon(ic)}</span>${lb}${cnt ? `<span class="cnt">${cnt}</span>` : ''}</button>`; }).join('')}
    <div class="drawer-foot">STRITFC27 · Temporada ${S.season} · Semana ${Math.min(S.round + 1, S.schedule.length)} de ${S.schedule.length}<br>Dificuldade: ${esc(DIFFS[S.difficulty].label)} · Reputação ${S.rep}</div>`;
  }
  const tn = document.getElementById('topnav');
  if (tn) {
    tn.innerHTML = NAV_GROUPS.map((g) => {
      const active = g.items.some(([k]) => ui.screen === k);
      return `<button type="button" class="tn-group ${active ? 'on' : ''} ${ui.navGroup === g.key ? 'open' : ''}" data-action="nav-group" data-group="${g.key}" aria-expanded="${ui.navGroup === g.key}" aria-haspopup="true">${esc(g.label)} ▾</button>`;
    }).join('');
  }
  const bn = document.getElementById('bottomnav');
  if (bn) {
    const items = [['home','home','Central'],['squad','users','Elenco'],['tactics','target','Tática'],['league','trophy','Liga'],['market','swap','Mercado']];
    bn.innerHTML = items.map(([k, ic, lb]) => { const cnt = cntFor(k); return `<button type="button" class="bn-item ${ui.screen === k ? 'on' : ''}" ${ui.screen === k ? 'aria-current="page"' : ''} data-action="go" data-screen="${k}">${icon(ic)}<span>${lb}</span>${cnt ? `<span class="cnt">${cnt}</span>` : ''}</button>`; }).join('') + `<button type="button" class="bn-item" data-action="menu" aria-label="Abrir menu completo">${icon('list')}<span>Menu</span></button>`;
  }
  const dd = document.getElementById('nav-dropdown');
  if (dd) {
    if (!ui.navGroup) { dd.hidden = true; dd.innerHTML = ''; }
    else {
      const g = NAV_GROUPS.find((x) => x.key === ui.navGroup);
      dd.hidden = false;
      dd.innerHTML = g.items.map(([k, ic, lb]) => {
        const cnt = cntFor(k);
        return `<button type="button" class="tn-item ${ui.screen === k ? 'on' : ''}" ${ui.screen === k ? 'aria-current="page"' : ''} data-action="go" data-screen="${k}"><span class="ic">${icon(ic)}</span>${esc(lb)}${cnt ? `<span class="cnt">${cnt}</span>` : ''}</button>`;
      }).join('');
    }
  }
}
function slotLabel(sl) {
  return `${sl.club} · ${sl.coach} · Temporada ${sl.season} · Semana ${Math.min(sl.round + 1, sl.schedLen)} de ${sl.schedLen}${sl.seasonOver ? ' · encerrada' : ''}`;
}
function mergeExtraCatalog() {
  try {
    if (typeof SFC_EXTRA_CATALOG === 'undefined' || typeof SFC_CATALOG === 'undefined') return;
    for (const country of Object.keys(SFC_EXTRA_CATALOG)) {
      if (!SFC_CATALOG[country]) {
        SFC_CATALOG[country] = SFC_EXTRA_CATALOG[country].map((l) => ({
          id: l.id, name: l.name, rounds: l.rounds,
          teams: (l.clubs || []).map((c) => ({ name: c, logo: '', players: [] }))
        }));
      } else {
        // adiciona ligas faltantes
        const have = new Set(SFC_CATALOG[country].map((l) => l.id));
        SFC_EXTRA_CATALOG[country].forEach((l) => {
          if (!have.has(l.id)) SFC_CATALOG[country].push({ id: l.id, name: l.name, rounds: l.rounds, teams: (l.clubs || []).map((c) => ({ name: c, logo: '', players: [] })) });
        });
      }
    }
  } catch (e) { /* ignore */ }
}
mergeExtraCatalog();
function attachRealRosters() {
  try {
    const R = (typeof window !== 'undefined' && window.SFC_REAL_ROSTERS) ? window.SFC_REAL_ROSTERS : (typeof SFC_REAL_ROSTERS !== 'undefined' ? SFC_REAL_ROSTERS : null);
    if (!R || typeof SFC_CATALOG === 'undefined') return;
    const posMap = { GOL: 'G', DEF: 'D', MEI: 'M', ATA: 'F' };
    for (const country of Object.keys(R)) {
      if (!SFC_CATALOG[country]) continue;
      const clubsMap = R[country] || {};
      for (const league of SFC_CATALOG[country]) {
        for (const team of (league.teams || [])) {
          const players = clubsMap[team.name];
          if (Array.isArray(players) && players.length) {
            team.players = players.map((p) => ({ name: p.name, pos: (posMap[p.pos] || p.pos || 'M'), age: (typeof p.age === 'number' && p.age > 0) ? p.age : null }));
          }
        }
      }
    }
  } catch (e) { /* ignore */ }
}
attachRealRosters();

const COUNTRY_FLAGS = {
  'Brasil': '🇧🇷', 'Espanha': '🇪🇸', 'Inglaterra': '🏴󠁧󠁢󠁥󠁮󠁧󠁿', 'França': '🇫🇷', 'Alemanha': '🇩🇪', 'Arábia Saudita': '🇸🇦',
  'Portugal': '🇵🇹', 'Itália': '🇮🇹', 'Holanda': '🇳🇱', 'Argentina': '🇦🇷', 'Bélgica': '🇧🇪', 'Escócia': '🏴󠁧󠁢󠁳󠁣󠁴󠁿',
  'Suíça': '🇨🇭', 'Áustria': '🇦🇹', 'Dinamarca': '🇩🇰', 'Chile': '🇨🇱', 'Colômbia': '🇨🇴', 'Uruguai': '🇺🇾', 'Paraguai': '🇵🇾',
  'México': '🇲🇽', 'Estados Unidos': '🇺🇸', 'Japão': '🇯🇵', 'Turquia': '🇹🇷', 'Grécia': '🇬🇷', 'Rússia': '🇷🇺',
  'Noruega': '🇳🇴', 'Suécia': '🇸🇪', 'Polônia': '🇵🇱', 'Ucrânia': '🇺🇦', 'Croácia': '🇭🇷', 'Sérvia': '🇷🇸',
  'República Tcheca': '🇨🇿', 'Romênia': '🇷🇴', 'Hungria': '🇭🇺', 'Israel': '🇮🇱', 'Egito': '🇪🇬', 'Marrocos': '🇲🇦',
  'Tunísia': '🇹🇳', 'África do Sul': '🇿🇦', 'Austrália': '🇦🇺', 'Coreia do Sul': '🇰🇷', 'China': '🇨🇳',
};
function flagOf(country) { return COUNTRY_FLAGS[country] || '🏳️'; }

function renderLanding() {
  const c = $('#landing');
  const slots = slotsInfo();
  const nc = ui.nc;
  if (!['country','league','team'].includes(nc.step)) nc.step = 'country';
  ui.slot = ui.slot || 1;
  if (!ui.landingForm) {
    const cards = slots.map((s) => s.o ? `<div class="saved-box ${ui.slot === s.slot ? 'on' : ''}" data-action="select-slot" data-v="${s.slot}" role="button" tabindex="0"><span class="slot-n">Espaço ${s.slot}</span><span class="crest big" style="${crestStyle(s.o.teams[s.o.myClubIdx || 0].name,s.o.teams[s.o.myClubIdx || 0].c1,s.o.teams[s.o.myClubIdx || 0].c2)}">${esc(s.o.teams[s.o.myClubIdx || 0].abbr)}</span><div style="flex:1;min-width:0"><div class="strong">${esc(s.o.teams[s.o.myClubIdx || 0].name)}</div><div class="small muted">${esc(slotLabel(s))}</div><div class="small muted">${s.savedAt ? 'Salvo em ' + new Date(s.savedAt).toLocaleString('pt-BR') : ''}</div></div><button class="btn primary small" data-action="continue" data-v="${s.slot}">Continuar</button></div>` : `<div class="saved-box empty ${ui.slot === s.slot ? 'on' : ''}" data-action="select-slot" data-v="${s.slot}" role="button" tabindex="0"><span class="slot-n">Espaço ${s.slot}</span><div style="flex:1;min-width:0" class="small muted">Espaço vazio. Selecione e crie uma nova carreira aqui.</div>${ui.slot === s.slot ? '<span class="tag">Novo</span>' : ''}</div>`).join('');
    c.innerHTML = `<div class="landing-card landing-hero">
      <div class="hero-art">${stadiumSVG()}<div class="hero-logo">${logoSVG()}</div></div>
      <div class="brand-logo">STRITFC<span>27</span></div>
      <div class="brand-sub">Técnico de Futebol</div>
      <p class="brand-text">Assuma o comando do seu clube: escale o time, treine, contrate reforços, negocie propostas, cuide das finanças e dispute o Campeonato e a Copa ao longo de várias temporadas.</p>
      <div class="stack" style="gap:.35rem">${cards}</div>
      <div class="row wrap" style="justify-content:center;gap:.45rem;margin-top:.2rem">
        <button class="btn gold big" data-action="new-form">＋ Nova carreira no espaço ${ui.slot}</button>
        <button class="btn ghost small" data-action="import-open">Importar backup</button>
        <button class="btn ghost small" data-action="theme-toggle">${document.body.classList.contains('light-theme') ? '☀️ Modo claro' : '🌙 Modo escuro'}</button>
      </div>
      <p class="small muted">Funciona no celular deitado. Seu progresso fica salvo neste aparelho. Carreiras antigas da v3 são migradas automaticamente para o espaço 1 sem apagar os dados originais.</p>
    </div>`;
    return;
  }
  if (nc.step === 'country') {
    const countries = Object.keys(SFC_CATALOG);
    const onlineOn = !!ui.nc.online;
    c.innerHTML = `<div class="landing-card">
      <div class="brand-logo" style="font-size:1.7rem">STRITFC27</div>
      <div class="brand-sub">Nova carreira · espaço ${ui.slot} · escolha o país</div>
      <div class="row" style="align-items:center;gap:.5rem;margin-bottom:.5rem"><label style="display:flex;align-items:center;gap:.4rem;cursor:pointer"><input type="checkbox" id="nc-online-toggle" ${onlineOn ? 'checked' : ''} data-action="nc-online-toggle"> <span class="small">Jogar online (com amigos)</span></label></div>
      ${onlineOn ? `<div class="card" style="margin-bottom:.5rem;padding:.5rem"><div class="small muted" style="margin-bottom:.3rem">Modo online: informe o nome do técnico. Crie uma sala ou entre por código.</div>
        <input id="nc-coach-online" placeholder="Nome do técnico" style="width:100%;margin-top:.3rem;margin-bottom:.3rem" value="${esc(ui.nc.coach || 'Professor')}">
        <div class="row" style="gap:.4rem;margin-bottom:.3rem"><button class="btn small ${ui.nc.onlineMode === 'create' ? 'primary' : 'ghost'}" data-action="nc-online-mode" data-v="create">Criar sala</button><button class="btn small ${ui.nc.onlineMode === 'join' ? 'primary' : 'ghost'}" data-action="nc-online-mode" data-v="join">Entrar por código</button></div>
        ${ui.nc.onlineMode === 'join' ? `<input id="nc-roomcode" placeholder="Código da sala do amigo" style="width:100%;margin-bottom:.3rem" value="${esc(ui.nc.roomCode || '')}">` : `<input id="nc-roomname" placeholder="Nome da sala (ex: Liga dos Amigos)" style="width:100%;margin-bottom:.3rem" value="${esc(ui.nc.roomName || '')}">`}
      </div>` : ''}
      <div class="small muted" style="margin-bottom:.5rem">Selecione o país onde seu clube vai disputar o campeonato.</div>
      <div class="stack" style="gap:.35rem">${countries.map((ct) => `<button class="btn ghost" style="justify-content:flex-start" data-action="nc-country" data-v="${esc(ct)}">${flagOf(ct)} ${esc(ct)} · ${SFC_CATALOG[ct].length} liga(s)</button>`).join('')}</div>
      <div class="row" style="justify-content:center;gap:.5rem;flex-wrap:wrap;margin-top:.5rem"><button class="btn ghost" data-action="nc-back">Voltar</button></div>
    </div>`;
    return;
  }
  if (nc.step === 'league') {
    const leagues = SFC_CATALOG[nc.country] || [];
    c.innerHTML = `<div class="landing-card">
      <div class="brand-logo" style="font-size:1.7rem">STRITFC27</div>
      <div class="brand-sub">Nova carreira · ${esc(nc.country)} · escolha a liga</div>
      <div class="small muted" style="margin-bottom:.5rem">Selecione a liga do seu clube.</div>
      <div class="stack" style="gap:.35rem">${leagues.map((l) => `<button class="btn ghost" style="justify-content:flex-start" data-action="nc-league" data-v="${esc(l.id)}">${esc(l.name)} · ${l.teams.length} clubes · ${l.rounds} rodadas</button>`).join('')}</div>
      <div class="row" style="justify-content:center;gap:.5rem;flex-wrap:wrap;margin-top:.5rem"><button class="btn ghost" data-action="nc-back">Voltar</button></div>
    </div>`;
    return;
  }
  if (nc.step === 'team') {
    const leagues = SFC_CATALOG[nc.country] || [];
    const league = leagues.find((l) => l.id === nc.leagueId);
    const teams = league ? league.teams : [];
    c.innerHTML = `<div class="landing-card">
      <div class="brand-logo" style="font-size:1.7rem">STRITFC27</div>
      <div class="brand-sub">Nova carreira · ${esc(league ? league.name : '')} · escolha o clube</div>
      <div class="small muted" style="margin-bottom:.5rem">Selecione o clube que você vai comandar.</div>
      <div class="stack" style="gap:.35rem;max-height:16rem;overflow:auto">${teams.map((t) => `<button class="btn ghost" style="justify-content:flex-start" data-action="nc-team" data-v="${esc(t.name)}"><span class="crest" style="${crestStyle(t.name,'#1f4e79','#4a90d9')}">${esc(abbrOf(t.name))}</span> ${esc(t.name)} · ${(t.players && t.players.length) ? t.players.length + ' jogadores' : 'elenco gerado'}</button>`).join('')}</div>
      <div class="row" style="justify-content:center;gap:.5rem;flex-wrap:wrap;margin-top:.5rem"><button class="btn ghost" data-action="nc-back">Voltar</button></div>
    </div>`;
    return;
  }
  if (!['country','league','team'].includes(nc.step)) { nc.step = 'country'; }
  c.innerHTML = `<div class="landing-card">
    <div class="brand-logo" style="font-size:1.7rem">STRITFC27</div>
    <div class="brand-sub">Nova carreira · espaço ${ui.slot}</div>
    <div class="small muted">Dificuldade padrão: Normal. Escolha o país para começar.</div>
    <div class="row" style="justify-content:center;gap:.5rem;flex-wrap:wrap;margin-top:.5rem"><button class="btn gold" data-action="nc-back">Voltar</button></div>
  </div>`;
}

// ===== Central =====
function resTag(ug, og) {
  if (ug > og) return '<span class="tag">Vitória</span>';
  if (ug === og) return '<span class="tag warn">Empate</span>';
  return '<span class="tag red">Derrota</span>';
}
function homeAlertsHTML() {
  const u = myClub();
  const out = [];
  const push = (cls, ico, text, btnLabel, action, attrs) => out.push(`<div class="alert ${cls}"><span class="ai">${iconOrEmoji(ico)}</span><span class="grow">${text}</span><button class="btn small ${cls === 'red' ? 'danger' : cls === 'gold' ? 'gold' : 'ghost'}" data-action="${action}" ${attrs || ''}>${btnLabel}</button></div>`);
  if (S.seasonOver) {
    if (S.sacked) push('red', '🚪', 'Você foi demitido. Procure um novo clube em Carreira.', 'Ver propostas', 'go', 'data-screen="career"');
    else push('gold', '🏁', 'Temporada encerrada. Confira o resumo e inicie a próxima.', 'Resumo', 'go', 'data-screen="summary"');
  } else {
    if (S.trainedRound !== S.round) push('blue', '🏋️', 'O treino desta semana ainda não foi aplicado.', 'Treinar', 'go', 'data-screen="tactics"');
    if (matchFixture(S.round) && !pressDoneThisWeek()) push('blue', '🎙️', 'A coletiva de imprensa desta semana ainda não foi feita.', 'Atender', 'go', 'data-screen="prematch"');
  }
  const pend = (S.inbox || []).filter((m) => m.choices && !m.done && !m.read).length + (S.inbox || []).filter((m) => m.choices && !m.done).length;
  if (pend) push('gold', 'mail', `${pend} mensagem(ns) esperando uma decisão sua.`, 'Ler', 'go', 'data-screen="inbox"');
  if ((S.offers || []).length) push('gold', 'mail', `${S.offers.length} proposta(s) de compra por jogadores do elenco.`, 'Ver propostas', 'go', 'data-screen="offers"');
  if (S.jobOffers && S.jobOffers.length) push('gold', '💼', `${S.jobOffers.length} clube(s) fizeram proposta para você treinar.`, 'Ver em Carreira', 'go', 'data-screen="career"');
  const mReady = claimableMissionsCount();
  if (mReady) push('gold', 'list', `${mReady} ${plural(mReady, 'missão da semana cumprida esperando o resgate', 'missões da semana cumpridas esperando o resgate')}.`, 'Resgatar', 'go', 'data-screen="missions"');
  if (dailyCanClaim()) push('blue', '🎁', 'Bônus diário disponível para resgatar.', 'Resgatar', 'claim-daily');
  const metasReady = readyMetasCount();
  if (metasReady) push('gold', 'target', `${metasReady} meta(s) extra(s) de carreira pronta(s) para resgatar.`, 'Ver metas', 'go', 'data-screen="career"');
  if (!S.seasonOver) {
    const abs = S.lineup.map(findSquadPlayer).filter((p) => p && isAbsent(p));
    const gaps = S.lineup.filter((id) => !id).length;
    if (gaps) push('red', '⚠️', `Escalação com ${gaps} ${plural(gaps, 'vaga aberta', 'vagas abertas')}.`, 'Corrigir', 'go', 'data-screen="lineup"');
    if (abs.length) push('red', '🚫', `Desfalques na escalação: ${abs.map((p) => esc(p.name) + (p.susp > 0 ? ' (suspenso)' : ' (lesionado)')).join(', ')}.`, 'Ajustar', 'go', 'data-screen="lineup"');
  }
  const arrDue = S.squad.filter((p) => p.arrivalPending && S.round >= (p.arriveAt || 0));
  if (arrDue.length) push('blue', 'stadium', `${arrDue.length} ${plural(arrDue.length, 'reforço chegou', 'reforços chegaram')} ao clube: ${arrDue.slice(0, 3).map((p) => esc(shortName(p.name))).join(', ')}. Faça a coletiva de imprensa de apresentação.`, 'Apresentar', 'arrival-open', `data-id="${arrDue[0].id}"`);
  const traveling = S.squad.filter((p) => p.arriveAt != null && S.round < p.arriveAt);
  if (traveling.length) push('blue', '✈️', `Reforços em viagem: ${traveling.slice(0, 3).map((p) => `${esc(shortName(p.name))} (chega em ${p.arriveAt - S.round} sem)`).join(', ')}.`, 'Ver elenco', 'go', 'data-screen="squad"');
  const pendDM = S.squad.filter((p) => p.dmState === 'pending' && (p.inj || 0) > 0);
  if (pendDM.length) push('red', '🩹', `${pendDM.length} jogador(es) lesionado(s) aguardando sua decisão: mandar ao Departamento Médico ou vender (${pendDM.slice(0, 3).map((p) => esc(shortName(p.name))).join(', ')}${pendDM.length > 3 ? ' e mais ' + (pendDM.length - 3) : ''}).`, 'Decidir', 'go', 'data-screen="medical"');
  const readyDM = S.squad.filter((p) => p.dmState === 'ready');
  if (readyDM.length) push('gold', '✅', `${readyDM.length} jogador(es) em forma no Departamento Médico: ${readyDM.slice(0, 3).map((p) => esc(shortName(p.name))).join(', ')}. Deseja entregar novamente no time?`, 'Ver DM', 'go', 'data-screen="medical"');
  const inj = S.squad.filter((p) => (p.inj || 0) > 0);
  if (inj.length) push('red', 'cross', `Departamento Médico: ${inj.slice(0, 4).map((p) => `${esc(shortName(p.name))} (${p.inj} sem, ${esc((p.injType || '').toLowerCase())})`).join('; ')}${inj.length > 4 ? ' e mais ' + (inj.length - 4) : ''}.`, 'Abrir DM', 'go', 'data-screen="medical"');
  const susp = S.squad.filter((p) => (p.susp || 0) > 0);
  if (susp.length) push('red', '🟥', `Suspensos: ${susp.map((p) => esc(shortName(p.name))).join(', ')}.`, 'Ver ficha', 'player-info', `data-id="${susp[0].id}"`);
  const tired = S.squad.filter((p) => p.cond < 60 && !isAbsent(p));
  if (tired.length) push('gold', '🔋', `${tired.length} jogador(es) com condição abaixo de 60%: ${tired.slice(0, 4).map((p) => esc(shortName(p.name)) + ' ' + p.cond + '%').join(', ')}.`, 'Ver escalação', 'go', 'data-screen="lineup"');
  const unhappy = S.squad.filter((p) => p.morale < 42);
  if (unhappy.length) push('gold', '😠', `${unhappy.length} jogador(es) insatisfeito(s): ${unhappy.slice(0, 4).map((p) => esc(shortName(p.name))).join(', ')}.`, 'Ver elenco', 'squad-quick', 'data-v="unhappy"');
  const exp = S.squad.filter((p) => !p.loan && (p.contract || 1) <= 1);
  if (exp.length) push('gold', '📄', `${exp.length} jogador(es) com contrato até o fim desta temporada: ${exp.slice(0, 4).map((p) => esc(shortName(p.name))).join(', ')}.`, 'Ver contratos', 'squad-quick', 'data-v="expiring"');
  if (isWindowOpen() && !S.seasonOver) push('blue', 'swap', 'Janela de transferências aberta. Reforce o elenco ou negocie saídas.', 'Mercado', 'go', 'data-screen="market"');
  if (S.cash < 0) push('red', '💸', `Caixa negativo (${money(S.cash)}). A diretoria cobra controle das contas.`, 'Finanças', 'go', 'data-screen="club"');
  else if (wageBill() > roundIncome(false)) push('red', '💸', `Folha salarial (${money(wageBill())}/sem) maior que a receita mínima (${money(roundIncome(false))}).`, 'Finanças', 'go', 'data-screen="club"');
  if (S.works) push('blue', '🏗️', `Obra em andamento: ${FAC[S.works.key].label} nível ${S.works.level} (pronta na semana ${S.works.ready + 1}).`, 'Contas', 'go', 'data-screen="club"');
  if (!out.length) return '<div class="alert blue"><span class="ai">✅</span><span class="grow">Tudo em ordem: escalação completa, treino aplicado e nenhuma pendência.</span></div>';
  const lim = ui.alertsAll ? out.length : 4;
  let html = out.slice(0, lim).join('');
  if (out.length > 4) html += `<button class="btn small ghost" style="align-self:flex-start" data-action="alerts-toggle">${ui.alertsAll ? 'Mostrar menos avisos' : `Ver mais ${out.length - 4} ${plural(out.length - 4, 'aviso', 'avisos')}`}</button>`;
  return html;
}
function renderHome() {
  const u = myClub();
  const sorted = sortedTable();
  const pos = sorted.findIndex((s) => s.team === u) + 1;
  const avgMor = Math.round(S.squad.reduce((a, p) => a + p.morale, 0) / Math.max(1, S.squad.length));
  const nextFx = S.seasonOver ? null : matchFixture(S.round);
  const nextHome = nextFx ? nextFx.home === 0 : false;
  const nextOpp = nextFx ? otherTeam(nextFx) : null;
  const rating = teamRatingFor(S.lineup, S.formation);
  const lastUser = [];
  for (let r = S.resultsByRound.length - 1; r >= 0 && lastUser.length < 3; r--) {
    const res = S.resultsByRound[r]; if (!Array.isArray(res)) continue;
    const mine = res.find((x) => x.homeId === 0 || x.awayId === 0);
    if (mine) lastUser.push({ round: r, ...mine });
  }
  const upcoming = [];
  for (let w = S.round; w < S.schedule.length && upcoming.length < 3; w++) {
    const fx = matchFixture(w); if (fx) upcoming.push({ w, fx, ev: S.schedule[w] });
  }
  const news = S.inbox.slice(0, 3);
  let hero;
  if (S.seasonOver) {
    const sm = S.seasonSummary;
    hero = `<div class="card">
      <h3>Temporada ${S.season} encerrada</h3>
      <div class="next-card">
        <div class="next-vs"><span class="crest big" style="${crestStyle(u.name,u.c1,u.c2)}">${esc(u.abbr)}</span><div><div class="nm">🏆 Campeão: ${esc(S.champ || '-')}</div><div class="sub2">Você terminou em ${pos}º lugar · ${sm && sm.met ? 'objetivo cumprido' : 'objetivo não cumprido'}</div></div></div>
        <div class="hero-actions"><button class="btn gold" data-action="go" data-screen="summary">Ver resumo →</button>${S.sacked ? '<button class="btn small ghost" data-action="go" data-screen="career">Procurar clube</button>' : '<button class="btn small ghost" data-action="next-season">Iniciar nova temporada ▶</button>'}</div>
      </div>
    </div>`;
  } else if (nextFx && nextOpp && !S.sacked) {
    const hT = nextHome ? u : nextOpp, aT = nextHome ? nextOpp : u;
    hero = `<div class="card hero-match">
      <div class="hero-art sm">${stadiumSVG()}</div>
      <h3>Próximo jogo · ${eventTitle(S.round)} · ${weekDate(S.round)}</h3>
      <div class="next-card">
        <div class="next-vs">
          <div class="vs-team"><span class="crest huge" style="${crestStyle(hT.name,hT.c1,hT.c2)}">${esc(hT.abbr)}</span><div class="nm">${esc(hT.name)}</div><div class="sub2"><span class="mh-tag">CASA</span> Força: ${hT === u ? fmt1(rating) : hT.strength}</div></div>
          <span class="vs-x">VS</span>
          <div class="vs-team"><span class="crest huge" style="${crestStyle(aT.name,aT.c1,aT.c2)}">${esc(aT.abbr)}</span><div class="nm">${esc(aT.name)}</div><div class="sub2"><span class="mh-tag fora">FORA</span> Força: ${aT === u ? fmt1(rating) : aT.strength}</div></div>
        </div>
        <div class="hero-actions">
          <button class="btn gold" data-action="go" data-screen="prematch">Preparar partida →</button>
          <button class="btn small ghost" data-action="go" data-screen="lineup">Escalar time</button>
        </div>
      </div>
    </div>`;
  } else {
    hero = `<div class="card"><h3>Sem jogo nesta semana</h3><div class="small muted">Use o tempo para treinar, ajustar o time e negociar no mercado.</div><div class="row wrap" style="margin-top:.45rem"><button class="btn small ghost" data-action="go" data-screen="tactics">Treino</button><button class="btn small ghost" data-action="go" data-screen="market">Mercado</button><button class="btn small ghost" data-action="go" data-screen="calendar">Calendário</button></div></div>`;
  }
    return `${head('Central do clube', `Olá, ${esc(S.coach)}! ${S.seasonOver ? 'Temporada encerrada.' : `Temporada ${S.season} · Semana ${S.round + 1} de ${S.schedule.length} · ${weekDate(S.round)}.`}${S.leagueName ? ` · ${esc(S.leagueName)}${S.country ? ' (' + esc(S.country) + ')' : ''}` : ''}`)}
    <div class="card" style="margin-bottom:.5rem;border-color:rgba(90,170,255,.35)"><div class="row" style="align-items:center;gap:.5rem"><span style="font-size:1.2rem">💡</span><div><div class="strong" style="font-size:.85rem">Bem-vindo à Central do clube</div><div class="small muted">Aqui você acompanha o próximo jogo, alertas, missões e notícias. Use o menu (☰) para acessar todas as funções do jogo.</div></div></div></div>
    ${!S.tutorialDone ? `<div class="card" style="margin-bottom:.5rem;border-color:rgba(255,210,63,.4)">
      <h3>📖 Tutorial do jogo</h3>
      <div class="small muted" style="line-height:1.5;margin-bottom:.5rem">
        <b>1.</b> Monte sua escalação em Escalação.<br>
        <b>2.</b> Escolha a tática e o treino em Tática e treino.<br>
        <b>3.</b> Prepare a partida em Preparar partida e apite o início.<br>
        <b>4.</b> Use substituições e mudanças de postura durante o jogo.<br>
        <b>5.</b> Gerencie finanças, contrate reforços e cuide da comissão em Meu clube.<br>
        <b>6.</b> Salve sua carreira regularmente em Salvar carreira.<br>
        <b>7.</b> Trabalhe as categorias de base, envie olheiros e atenda a coletiva de imprensa toda semana.<br>
        <b>8.</b> Cuide da torcida: crie o programa de sócios, faça campanhas, assine patrocínios e escolha o foco tático da semana.
      </div>
      <button class="btn small gold" data-action="tutorial-done">Entendi, não mostrar mais</button>
    </div>` : ''}
    ${S.pendingEvent ? `<div class="card event-card" style="margin-bottom:.5rem"><h3>📣 ${esc(S.pendingEvent.title)}</h3><div class="small muted" style="margin-bottom:.4rem">${esc(S.pendingEvent.desc)}</div><div class="row wrap" style="gap:.35rem"><button class="btn small primary" data-action="event-answer" data-v="a">${esc(S.pendingEvent.a)}</button><button class="btn small ghost" data-action="event-answer" data-v="b">${esc(S.pendingEvent.b)}</button></div></div>` : ''}
    ${S.superCupPending ? `<div class="card" style="margin-bottom:.5rem;border-color:rgba(255,210,63,.4)"><h3>🏆 Super Copa</h3><div class="small muted" style="margin-bottom:.4rem">Você é o campeão da Copa da temporada passada. Dispute a Super Copa contra o campeão do campeonato anterior. Premiação: R$ 3 milhões.</div><button class="btn small gold" data-action="super-cup-play">Jogar Super Copa</button></div>` : ''}
    ${S.weeklyChallenge && !S.weeklyChallenge.claimed ? `<div class="card" style="margin-bottom:.5rem;border-color:rgba(90,170,255,.4)"><h3>🎯 Desafio da semana</h3><div class="small muted" style="margin-bottom:.3rem">${esc(S.weeklyChallenge.desc)} · Progresso: ${S.weeklyChallenge.progress || 0}/${S.weeklyChallenge.target}</div><div class="bar sm"><i style="width:${Math.round(((S.weeklyChallenge.progress || 0) / S.weeklyChallenge.target) * 100)}%"></i></div></div>` : ''}
    <div class="alert-list">${homeAlertsHTML()}</div>
    ${S.unbeaten > 0 ? `<div class="card" style="margin-top:.4rem;border-color:rgba(90,170,255,.35)"><div class="row" style="align-items:center;gap:.5rem"><span style="font-size:1.3rem">🛡️</span><div><div class="strong" style="font-size:.85rem">Sequência invicta: ${S.unbeaten} partida(s)</div><div class="small muted">Continue sem perder para desbloquear conquistas e bônus de reputação.</div></div></div></div>` : ''}
    ${(Array.isArray(S.recentForm) && S.recentForm.length) ? `<div class="card" style="margin-top:.4rem"><div class="strong" style="font-size:.85rem;margin-bottom:.3rem">📈 Forma recente</div><div class="row" style="gap:.3rem">${S.recentForm.map((x) => `<span class="badge ${x === 'V' ? 'green' : x === 'E' ? 'gold' : 'red'}" style="font-size:.85rem;padding:.2rem .5rem">${x}</span>`).join('')}</div><div class="small muted" style="margin-top:.3rem">Últimos ${S.recentForm.length} resultados · V=Vitória E=Empate D=Derrota</div></div>` : ''}
    <div class="card" style="margin-top:.4rem"><div class="strong" style="font-size:.85rem;margin-bottom:.3rem">📊 Desempenho da temporada</div><div class="tiles home-tiles" style="margin-top:.3rem"><div class="tile"><div class="k">Vitórias</div><div class="v green">${S.seasonWins || 0}</div></div><div class="tile"><div class="k">Empates</div><div class="v">${S.seasonDraws || 0}</div></div><div class="tile"><div class="k">Derrotas</div><div class="v red">${S.seasonLosses || 0}</div></div><div class="tile"><div class="k">Gols</div><div class="v">${S.seasonGoals || 0}</div></div><div class="tile"><div class="k">Clean sheets</div><div class="v">${S.seasonCleanSheets || 0}</div></div><div class="tile"><div class="k">Goleadas</div><div class="v">${S.seasonGoleadas || 0}</div></div></div><div class="small muted" style="margin-top:.3rem">Sequência invicta atual: ${S.unbeaten || 0} · Sequência sem sofrer gol: ${S.cleanStreak || 0} · Melhor nota: ${fmt1(S.seasonBestRating || 0)}</div></div>
    <div class="grid cols-2" style="margin-top:.5rem">
      <div class="card">
        <div class="row">
          <span class="crest xl" style="${crestStyle(u.name,u.c1,u.c2)}">${esc(u.abbr)}</span>
          <div style="flex:1;min-width:0"><div class="strong" style="font-size:1.05rem">${esc(u.name)}</div><div class="small muted">${pos}º lugar · ${pts(S.table[0])} pontos · meta: ${esc(OBJECTIVES[S.objective].text.toLowerCase())}</div></div>

        </div>
        <div class="tiles home-tiles" style="margin-top:.55rem">
          <div class="tile"><div class="k">Caixa</div><div class="v ${S.cash < 0 ? 'red' : 'gold'}">${money(S.cash)}</div><div class="s">folha ${money(wageBill())}/sem</div></div>
          <div class="tile"><div class="k">Moral</div><div class="v">${avgMor}%</div><div class="bar sm"><i style="width:${avgMor}%;background:${condColor(avgMor)}"></i></div></div>
          <div class="tile"><div class="k">Diretoria</div><div class="v">${S.board}%</div><div class="bar sm"><i style="width:${S.board}%;background:${condColor(S.board)}"></i></div></div>
          <div class="tile"><div class="k">Entrosamento</div><div class="v">${Math.round(S.fit)}%</div><div class="bar sm"><i style="width:${S.fit}%;background:${condColor(S.fit)};"></i></div></div>
        </div>
        <div class="small muted" style="margin-top:.45rem">Objetivo da diretoria: <b class="gold">${esc(objectiveText())}</b> · Reputação do técnico: <b>${S.rep}</b></div>
      </div>
      ${hero}
    </div>
    <div class="card" style="margin-top:.55rem;border-color:rgba(90,170,255,.25)"><div class="row"><span class="grow"><b>💡 Dica</b><div class="small muted">${esc(DAILY_TIPS[Math.floor(Math.random() * DAILY_TIPS.length)])}</div></span></div></div>
    <div class="grid cols-2" style="margin-top:.55rem">
      <div class="card">
        <h3>Classificação</h3>
        ${tableHTML(5)}
      </div>
      <div class="stack">
        <div class="card">
          <h3>Últimos resultados</h3>
          ${lastUser.length ? `<div class="stack">${lastUser.map((r) => {
            const h = S.teams[r.homeId], a = S.teams[r.awayId];
            const mineIsHome = r.homeId === 0;
            const ug = mineIsHome ? r.hg : r.ag, og = mineIsHome ? r.ag : r.hg;
            return `<div class="lrow result-row"><span class="pill-score">R${r.round + 1}</span><span class="crest" style="${crestStyle(h.name,h.c1,h.c2)}">${esc(h.abbr)}</span><span class="grow"><span class="nm">${esc(h.name)} <b>${r.hg} × ${r.ag}</b> ${esc(a.name)}</span><span class="sub2">${mineIsHome ? 'Em casa' : 'Fora de casa'}</span></span><span class="crest" style="${crestStyle(a.name,a.c1,a.c2)}">${esc(a.abbr)}</span>${resTag(ug, og)}</div>`;
          }).join('')}</div>` : '<div class="small muted">Você ainda não jogou nenhuma partida.</div>'}
        </div>
        <div class="card">
          <h3>Próximos compromissos</h3>
          ${upcoming.length ? `<div class="stack">${upcoming.map(({ w, fx, ev }) => {
            const h = S.teams[fx.home], a = S.teams[fx.away];
            return `<div class="lrow"><span class="pill-score">${weekDate(w)}</span><span class="grow"><span class="nm">${eventShort(ev)} · ${esc(h.name)} × ${esc(a.name)}</span></span><span class="small muted">${fx.home === 0 ? 'Casa' : 'Fora'}</span></div>`;
          }).join('')}</div>` : '<div class="small muted">Nenhum jogo pendente. Inicie uma nova temporada.</div>'}
        </div>
        <div class="card">
          <h3>Mensagens recentes</h3>
          ${news.length ? `<div class="stack">${news.map((m) => `<button type="button" class="msg ${m.read ? '' : 'unread'}" data-action="read-msg" data-id="${m.id}"><span class="from">${esc(m.from)}</span><span class="subj" style="display:block">${esc(m.subject)}</span></button>`).join('')}</div>` : '<div class="small muted">Sem mensagens.</div>'}
        </div>
      </div>
    </div>
  `;
}

// ===== Elenco =====
function head(title, sub, right) {
  return `<div class="screen-head"><div><div class="page-title">${title}</div><div class="page-sub">${sub || ''}</div></div><div class="spacer"></div>${right || ''}</div>`;
}
function tableHTML(limit) {
  const sorted = sortedTable();
  const rows = sorted.map((s, i) => ({ ...s, pos: i + 1 }));
  let list = rows;
  if (limit && rows.length > limit) {
    const top = rows.slice(0, limit);
    const me = rows.find((r) => r.team.isUser);
    list = me && !top.includes(me) ? [...top, me] : top;
  }
  const sg = (r) => { const d = r.gf - r.ga; return (d > 0 ? '+' : '') + d; };
  return `<div style="overflow-x:auto"><table class="tbl"><thead><tr><th>#</th><th>Time</th><th>P</th><th>V</th><th>E</th><th>D</th><th>GF</th><th>GC</th><th>SG</th><th>Pts</th></tr></thead><tbody>${list.map((s) => `<tr class="${s.team.isUser ? 'me' : ''} ${s.pos <= 4 ? 'z-top' : s.pos > rows.length - 4 ? 'z-drop' : s.pos <= 8 ? 'z-mid' : ''}"><td>${s.pos}</td><td><span class="tn">${s.team.isUser ? `<span class="crest" style="width:1.25rem;height:1.25rem;font-size:.44rem;${crestStyle(s.team.name,s.team.c1,s.team.c2)}">${esc(s.team.abbr)}</span><span>${esc(s.team.name)}</span>` : `<button type="button" class="crest crest-link" style="width:1.25rem;height:1.25rem;font-size:.44rem;${crestStyle(s.team.name,s.team.c1,s.team.c2)}" data-action="club-open" data-kind="ai" data-id="${s.idx}" title="Ver clube">${esc(s.team.abbr)}</button><button type="button" class="nm nm-link" data-action="club-open" data-kind="ai" data-id="${s.idx}" title="Ver clube">${esc(s.team.name)}</button>`}</span></td><td>${s.row.p}</td><td>${s.row.w}</td><td>${s.row.d}</td><td>${s.row.l}</td><td>${s.row.gf}</td><td>${s.row.ga}</td><td>${sg(s.row)}</td><td><b>${pts(s.row)}</b></td></tr>`).join('')}</tbody></table></div>
    <div class="zone-legend"><span class="zl top"></span>Topo <span class="zl mid"></span>Meio <span class="zl drop"></span>Rebaixamento</div><div class="small muted" style="margin-top:.3rem">Critérios de desempate: pontos, vitórias, saldo de gols, gols marcados, ordem alfabética.</div>`;
}
function statusTags(p) {
  const c = (S.cards && S.cards[p.id]) || null;
  let out = '';
  if ((p.inj || 0) > 0) out += `<span class="tag red">${p.dmState === 'pending' ? '🩹 ' + esc(p.injType || 'Lesionado') + ' · aguardando decisão' : '🏥 ' + esc(p.injType || 'Lesionado') + ' · ' + p.inj + ' sem'}</span>`;
  else if (p.dmState === 'ready') out += '<span class="tag warn">✅ Em forma · entregar ao time</span>';
  if ((p.susp || 0) > 0) out += '<span class="tag red">🟥 Suspenso</span>';
  if (c && c.y) out += `<span class="tag warn">🟨 ${c.y}/3</span>`;
  if (p.cond < 60 && !isAbsent(p)) out += `<span class="tag warn">🔋 Cansado</span>`;
  if (p.morale < 42) out += '<span class="tag red">😠 Insatisfeito</span>';
  const arr = arrivalStatus(p);
  if (arr) {
    if (arr.key === 'travel') out += `<span class="tag warn">✈️ Chegando · ${arr.weeks} sem</span>`;
    else if (arr.key === 'arrived') out += '<span class="tag warn">🏟️ Chegou · apresentar</span>';
    else if (arr.key === 'training') out += `<span class="tag">🏋️ Entrosamento ${arr.pct}%</span>`;
  } else if (p.integration != null && p.integration < 100) out += `<span class="tag">🤝 Entrosamento ${Math.round(p.integration)}%</span>`;
  if (p.loan) out += '<span class="tag warn">🤝 Empréstimo</span>';
  else if ((p.contract || 1) <= 1) out += '<span class="tag warn">📄 Contrato acaba</span>';
  return out;
}
function pcardHTML(p, extra) {
  const isXI = S.lineup.includes(p.id);
  const u = myClub();
  return `<button type="button" class="pcard fut" data-action="player-info" data-id="${p.id}" style="--pc1:${u.c1};--pc2:${u.c2}">
    <span class="fut-top"><span class="fut-ovr ${ovClass(p.ovr)}">${p.ovr}</span><span class="fut-pos pos ${p.pos}">${p.pos}</span><span class="fut-age">${p.age} anos</span></span>
    <span class="fut-face">${icon('shirt','fut-shirt')}<span class="fut-num">${p.ovr}</span></span>
    <span class="fut-name">${esc(p.name)}</span>
    <span class="meta">${isXI ? '<span class="tag">Titular</span>' : ''}${traitOf(p) ? `<span class="tag trait-tag">${TRAITS[traitOf(p)].icon} ${TRAITS[traitOf(p)].name}</span>` : ''}${S.goals[p.id] ? `<span class="tag warn">⚽ ${S.goals[p.id]}</span>` : ''}${statusTags(p)}${extra || ''}</span>
    <span class="fut-bars">
      <span class="fut-bar"><i>CON</i><span class="bar sm"><b style="width:${p.cond}%;background:${condColor(p.cond)}"></b></span><em>${p.cond}</em></span>
      <span class="fut-bar"><i>MOR</i><span class="bar sm"><b style="width:${p.morale}%;background:${condColor(p.morale)}"></b></span><em>${p.morale}</em></span>
    </span>
    <span class="fut-val">${money(p.value)}</span>
  </button>`;
}
const SQUAD_QUICK = [['all', 'Todos'], ['traits', 'Com traço'], ['fav', 'Favoritos'], ['xi', 'Titulares'], ['bench', 'Reservas'], ['inj', 'Lesionados'], ['susp', 'Suspensos'], ['tired', 'Cansados'], ['unhappy', 'Insatisfeitos'], ['expiring', 'Contrato acabando']];
function squadPass(p) {
  if (ui.squadFilter !== 'TODOS' && p.pos !== ui.squadFilter) return false;
  const q = ui.squadQuick || 'all';
  if (q === 'fav' && !(S.favorites || []).includes(p.id)) return false;
  if (q === 'xi' && !S.lineup.includes(p.id)) return false;
  if (q === 'bench' && S.lineup.includes(p.id)) return false;
  if (q === 'inj' && !((p.inj || 0) > 0 || p.dmState === 'ready')) return false;
  if (q === 'susp' && !((p.susp || 0) > 0)) return false;
  if (q === 'tired' && !(p.cond < 60)) return false;
  if (q === 'unhappy' && !(p.morale < 42)) return false;
  if (q === 'expiring' && (p.loan || (p.contract || 1) > 1)) return false;
  if (q === 'traits' && !traitOf(p)) return false;
  const term = (ui.squadQ || '').trim().toLowerCase();
  if (term && !p.name.toLowerCase().includes(term) && !p.pos.toLowerCase().includes(term)) return false;
  return true;
}
function squadSortFn(a, b) {
  const s = ui.squadSort || 'pos';
  switch (s) {
    case 'ovr': return b.ovr - a.ovr || a.name.localeCompare(b.name);
    case 'age': return a.age - b.age || b.ovr - a.ovr;
    case 'cond': return b.cond - a.cond;
    case 'morale': return b.morale - a.morale;
    case 'value': return b.value - a.value;
    case 'wage': return b.wage - a.wage;
    case 'contract': return (a.contract || 0) - (b.contract || 0) || b.ovr - a.ovr;
    case 'apps': return (b.st.apps + b.tot.apps) - (a.st.apps + a.tot.apps);
    case 'goals': return (b.st.goals + b.tot.goals) - (a.st.goals + a.tot.goals);
    case 'name': return a.name.localeCompare(b.name);
    default: return POS_ORDER[a.pos] - POS_ORDER[b.pos] || b.ovr - a.ovr;
  }
}
function renderSquad() {
  const positions = ['TODOS', 'GOL', 'ZAG', 'LAT', 'MEI', 'ATA'];
  const list = S.squad.slice().filter(squadPass).sort(squadSortFn);
  const avg = Math.round(S.squad.reduce((a, p) => a + p.ovr, 0) / Math.max(1, S.squad.length));
  const sorts = [['pos', 'Posição'], ['ovr', 'Geral'], ['age', 'Idade'], ['cond', 'Condição'], ['morale', 'Moral'], ['value', 'Valor'], ['wage', 'Salário'], ['contract', 'Contrato'], ['apps', 'Jogos'], ['goals', 'Gols'], ['name', 'Nome']];
  return `
    ${head('Elenco', `${S.squad.length}/80 jogadores · média ${avg} · folha ${money(wageBill())}/sem (jogadores ${money(squadWage())})`, `<button class="btn small ghost" data-action="go" data-screen="lineup">Escalação →</button>`)}
    <div class="card" style="margin-bottom:.5rem;border-color:rgba(90,170,255,.35)"><div class="row" style="align-items:center;gap:.5rem"><span style="font-size:1.2rem">💡</span><div><div class="strong" style="font-size:.85rem">Dica de elenco</div><div class="small muted">Mantenha um elenco balanceado com jogadores em todas as posições. Renove contratos antes do fim da temporada. Venda jogadores que não fazem parte do time titular.</div></div></div></div>
    <div class="sq-tools">
      <div class="small muted" style="margin-bottom:.3rem">Gols: ${S.squad.reduce((a, p) => a + (p.goals || 0), 0)} · Assistências: ${S.squad.reduce((a, p) => a + (p.assists || 0), 0)} · Média de idade: ${Math.round(S.squad.reduce((a, p) => a + (p.age || 25), 0) / Math.max(1, S.squad.length))} anos · Valor total: ${money(S.squad.reduce((a, p) => a + (p.value || 0), 0))}</div>
      <input class="inp" id="sq-q" type="search" placeholder="Buscar jogador..." value="${esc(ui.squadQ || '')}" data-inp="squad-q" autocomplete="off">
      <select class="sel" id="sq-sort" data-inp="squad-sort">${sorts.map(([k, l]) => `<option value="${k}" ${ui.squadSort === k ? 'selected' : ''}>Ordenar: ${l}</option>`).join('')}</select>
      <span class="small muted">${list.length} de ${S.squad.length}</span>
    </div>
    <div class="chips" style="margin-bottom:.35rem">${positions.map((p) => `<button class="chip ${ui.squadFilter === p ? 'on' : ''}" data-action="squad-filter" data-v="${p}">${p === 'TODOS' ? 'Todas as posições' : p}</button>`).join('')}</div>
    <div class="chips" style="margin-bottom:.5rem">${SQUAD_QUICK.map(([k, l]) => `<button class="chip sm ${(ui.squadQuick || 'all') === k ? 'on' : ''}" data-action="squad-quick" data-v="${k}">${l}</button>`).join('')}</div>
    <div class="sq-grid">${list.length ? list.map((p) => pcardHTML(p)).join('') : '<div class="card small muted">Nenhum jogador encontrado com esses filtros.</div>'}</div>
    <p class="small muted" style="margin-top:.5rem">Toque em um jogador para ver a ficha completa, comparar, renovar ou vender.</p>
    <div class="row wrap" style="margin-top:.5rem;justify-content:center"><button class="btn small gold" data-action="go" data-screen="youth">🌱 Categorias de base${(S.youth || []).length ? ' · ' + (S.youth || []).length + ' jovem(ns)' : ''}</button><button class="btn small ghost" data-action="go" data-screen="scout">🔭 Olheiros</button></div>
  `;
}
function statLine(st, label, extra) {
  return `<div class="kv"><span class="k">${label}</span><span class="v">${st}</span>${extra || ''}</div>`;
}
function requestRaise(id) {
  const p = findSquadPlayer(id); if (!p) return;
  const raise = Math.round(p.wage * 0.2);
  const newWage = p.wage + raise;
  confirmModal('Pedido de aumento', `${esc(p.name)} (${p.pos}, ${p.ovr}) pediu um aumento de ${money(raise)}/semana (${money(p.wage)} → ${money(newWage)}). Aceitar?`, 'Aceitar aumento', 'player-raise-do', p.id, false);
  // store pending
  ui.raisePid = p.id;
}
function doRaiseAccept(id) {
  const p = findSquadPlayer(id); if (!p) return;
  const raise = Math.round(p.wage * 0.2);
  p.wage += raise;
  p.morale = clamp(p.morale + 8, 10, 98);
  mail('Vestiário', `${p.name} renovou o salário`, `${p.name} recebeu um aumento de ${money(raise)}/semana. Moral +8.`, true, { link: 'squad' });
  toast(`${p.name}: aumento aceito.`);
  saveCareer(false); render();
}
function openPlayerInfo(id) {
  const p = findAnyPlayer(id);
  if (!p) return;
  const mine = !!findSquadPlayer(id);
  const pClub = playerClub(p);
  const c = (S.cards && S.cards[p.id]) || { y: 0, r: 0 };
  const attrList = attrsFor(p);
  const evoW = (S.trainReport && Array.isArray(S.trainReport.evolvedInfo)) ? S.trainReport.evolvedInfo.find((e) => e.name === p.name) : null;
  const rows = attrList.map((k) => { const up = !!(evoW && evoW.attrs && evoW.attrs.includes(ATTR_LABEL[k])); return `<div class="attr-row ${up ? 'evo-row' : ''}"><span class="an">${ATTR_LABEL[k]}${p.pos === 'GOL' && k === 'pas' ? ' (pés)' : ''}${up ? ' <span class="evo-up">▲</span>' : ''}</span><span class="av">${p[k]}</span><span class="bar"><i style="width:${p[k]}%;background:${condColor(p[k])}"></i></span></div>`; }).join('');
  const st = p.st || emptyStats(), tot = p.tot || emptyStats();
  const avg = st.ratingN ? fmt1(st.ratingSum / st.ratingN) : '-';
  const arrSt = mine ? arrivalStatus(p) : null;
  const status = (p.inj || 0) > 0 ? `<span class="tag red">${p.dmState === 'pending' ? '🩹 ' + esc(p.injType || 'Lesionado') + ' · aguardando decisão' : '🏥 ' + esc(p.injType || 'Lesionado') + ' · ' + p.inj + ' semana(s) no DM'}</span>` : p.dmState === 'ready' ? '<span class="tag warn">✅ Em forma · aguardando retorno ao time</span>' : (p.susp || 0) > 0 ? `<span class="tag red">🟥 Suspenso · ${p.susp} ${plural(p.susp, 'jogo', 'jogos')}</span>` : arrSt ? (arrSt.key === 'travel' ? `<span class="tag warn">✈️ Em viagem · chega em ${arrSt.weeks} semana(s)</span>` : arrSt.key === 'arrived' ? '<span class="tag warn">🏟️ Chegou ao clube · coletiva pendente</span>' : `<span class="tag">🏋️ Treino de entrosamento · ${arrSt.pct}%</span>`) : '<span class="tag">Disponível</span>';
  const acts = mine
    ? (p.loan
      ? `<button class="btn small ghost" data-action="compare-start" data-id="${p.id}">⚖ Comparar</button><button class="btn small ghost" data-action="fav-toggle" data-id="${p.id}">${(S.favorites || []).includes(p.id) ? '⭐ Desfavoritar' : '☆ Favoritar'}</button><button class="btn small ghost" data-action="talk-player" data-id="${p.id}">💬 Conversar</button><button class="btn small ghost" data-action="loan-return" data-id="${p.id}" ${isWindowOpen() ? '' : 'disabled'}>↩ Devolver ao ${esc(loanOriginName(p))}</button>`
      : `${(p.dmState === 'pending' && (p.inj || 0) > 0) ? `<button class="btn small primary" data-action="dm-send" data-id="${p.id}">🏥 Departamento Médico</button>` : p.dmState === 'ready' ? `<button class="btn small primary" data-action="dm-return" data-id="${p.id}">✅ Entregar novamente ao time</button>` : ''}${p.arrivalPending && S.round >= (p.arriveAt || 0) ? `<button class="btn small primary" data-action="arrival-open" data-id="${p.id}">🏟️ Coletiva de imprensa</button>` : ''}<button class="btn small ghost" data-action="compare-start" data-id="${p.id}">⚖ Comparar</button><button class="btn small ghost" data-action="fav-toggle" data-id="${p.id}">${(S.favorites || []).includes(p.id) ? '⭐ Desfavoritar' : '☆ Favoritar'}</button><button class="btn small ghost" data-action="talk-player" data-id="${p.id}">💬 Conversar</button><button class="btn small ghost" data-action="renew-open" data-id="${p.id}" ${isWindowOpen() ? '' : 'disabled'}>📄 Renovar</button><button class="btn small ghost" data-action="player-raise" data-id="${p.id}">💰 Pedir aumento</button><button class="btn small ghost" data-action="loan-out-open" data-id="${p.id}" ${isWindowOpen() && S.squad.length > 15 ? '' : 'disabled'}>📤 Emprestar</button><button class="btn small danger" data-action="sell-confirm" data-id="${p.id}" ${isWindowOpen() && S.squad.length > 14 ? '' : 'disabled'}>Vender</button>`)
    : `<button class="btn small ghost" data-action="buy" data-id="${p.id}">${isFreeAgent(p) ? 'Negociar contrato' : 'Negociar contratação'}</button>${pClub && pClub.teamIdx != null ? `<button class="btn small ghost" data-action="loan" data-id="${p.id}" ${isWindowOpen() && S.squad.length < 80 ? '' : 'disabled'}>Empréstimo</button>` : ''}`;
  openModal(`<div class="row"><span class="pos ${p.pos}">${p.pos}</span><div class="grow"><div class="strong" style="font-size:1rem">${esc(p.name)}</div><div class="small muted">${p.age} anos · pé ${p.foot === 'E' ? 'esquerdo' : 'direito'}${p.pos2 ? ` · também ${p.pos2}` : ''} · Geral <b class="gold">${p.ovr}</b> · Potencial <b>${p.pot}</b></div></div></div>
    <div class="row wrap" style="gap:.3rem;margin:.35rem 0">${status}<span class="tag">Condição ${p.cond}%</span><span class="tag">Moral ${p.morale}%</span><span class="tag ${p.morale < 42 ? 'red' : ''}">Forma ${formLabel(p.form)}</span></div>
    ${traitOf(p) ? `<div class="trait-box"><span class="tb-ico">${TRAITS[traitOf(p)].icon}</span><div><div class="strong">${esc(TRAITS[traitOf(p)].name)}</div><div class="small muted">${esc(TRAITS[traitOf(p)].desc)}</div></div></div>` : '<div class="small muted" style="margin:.1rem 0 .25rem">Sem traço especial. Traços de craque são raros e aparecem na base do jogador.</div>'}
    <div class="grid cols-2" style="gap:.5rem"><div class="stack" style="gap:.28rem">${rows}</div>
    <div class="stack" style="gap:.3rem">
      <div class="kv"><span class="k">Salário</span><span class="v">${p.loan ? `${money(wageCost(p))}/sem (você paga ${p.loan.wagePct}% de ${money(p.wage)})` : `${money(p.wage)}/sem`}</span></div>
      <div class="kv"><span class="k">Contrato</span><span class="v">${p.loan ? `Empréstimo até o fim da temporada ${p.loan.until}` : `${p.contract} ${plural(p.contract, 'temporada', 'temporadas')}`}</span></div>
      <div class="kv"><span class="k">Valor de mercado</span><span class="v">${money(p.value)}</span></div>
      <div class="kv"><span class="k">Clube</span><span class="v">${p.loan ? `Empréstimo do ${esc(loanOriginName(p))}` : (mine ? myClub().name : pClub ? esc(sellerLabel(pClub)) : 'Agente livre')}</span></div>
      ${mine ? `<div class="kv"><span class="k">Foco de desenvolvimento</span><select class="sel" data-inp="dev-focus" data-pid="${p.id}"><option value="">Nenhum</option>${attrList.map((k) => `<option value="${k}" ${p.devFocus === k ? 'selected' : ''}>${ATTR_LABEL[k]}</option>`).join('')}</select></div><div class="small muted">Escolha um atributo para ganhar +10% de chance de evolução quando o treino da semana trabalhar esse atributo.</div>` : ''}
      ${evoW ? '<div class="tag" style="display:inline-block;margin-top:.2rem">⭐ Evoluiu no treino desta semana</div>' : ''}
      <div class="small muted" style="margin-top:.15rem">Temporada ${S.season}: ${st.apps} jogos · ${st.mins} min · ${st.goals} gols · ${st.assists} assist. · ${st.yc}🟨 ${st.rc}🟥 · nota média ${avg}</div>
      <div class="small muted">Carreira: ${tot.apps} jogos · ${tot.goals} gols · ${tot.assists} assist. · ${tot.yc}🟨 ${tot.rc}🟥</div>
      <div class="row wrap" style="gap:.3rem;margin-top:.2rem">${mine ? `<span class="tag">Amarelos no campeonato: ${c.y || 0}/3</span>` : ''}</div>
    </div></div>
    <div class="m-actions" style="margin-top:.5rem"><button class="btn ghost small" data-action="close-modal">Fechar</button>${acts}</div>`);
}
function comparePickList(pid) {
  const list = S.squad.filter((p) => p.id !== pid).sort((a, b) => POS_ORDER[a.pos] - POS_ORDER[b.pos] || b.ovr - a.ovr);
  openModal(`<h3>Comparar com quem?</h3><div class="sq-grid" style="max-height:52vh;overflow:auto">${list.map((p) => `<button type="button" class="brow" data-action="compare-pick" data-id="${p.id}"><span class="pos ${p.pos}">${p.pos}</span><span class="grow">${esc(p.name)}</span><span class="ov">${p.ovr}</span></button>`).join('')}</div><div class="m-actions"><button class="btn ghost small" data-action="close-modal">Cancelar</button></div>`);
}
function openCompare(aId, bId) {
  const a = findAnyPlayer(aId), b = findAnyPlayer(bId);
  if (!a || !b) return;
  const keys = ['vel', 'fin', 'pas', 'def', 'fis', 'ref', 'mao', 'posg'];
  const row = (k) => {
    const va = a[k] || 0, vb = b[k] || 0;
    const ga = va >= vb, gb = vb >= va;
    return `<div class="cmp-row"><span class="cv ${ga ? 'win' : ''}">${va}</span><span class="bar"><i style="width:${va}%;background:${condColor(va)}"></i></span><span class="ck">${ATTR_LABEL[k]}</span><span class="bar"><i style="width:${vb}%;background:${condColor(vb)}"></i></span><span class="cv ${gb ? 'win' : ''}">${vb}</span></div>`;
  };
  const extra = [['Geral', a.ovr, b.ovr], ['Potencial', a.pot, b.pot], ['Idade', a.age, b.age], ['Condição', a.cond + '%', b.cond + '%'], ['Moral', a.morale + '%', b.morale + '%'], ['Valor', money(a.value), money(b.value)], ['Salário', money(a.wage), money(b.wage)], ['Contrato', a.contract + ' temp.', b.contract + ' temp.'], ['Jogos', a.st.apps, b.st.apps], ['Gols', a.st.goals, b.st.goals], ['Assist.', a.st.assists, b.st.assists], ['Nota média', a.st.ratingN ? fmt1(a.st.ratingSum / a.st.ratingN) : '-', b.st.ratingN ? fmt1(b.st.ratingSum / b.st.ratingN) : '-']];
  openModal(`<h3>Comparar jogadores</h3>
    <div class="cmp-head"><div><span class="pos ${a.pos}">${a.pos}</span> <b>${esc(a.name)}</b><div class="small muted">${a.age} anos · ${esc(attrsFor(a) === ATTRS_GK ? 'goleiro' : 'linha')}</div></div><div style="text-align:right"><b>${esc(b.name)}</b> <span class="pos ${b.pos}">${b.pos}</span><div class="small muted">${b.age} anos</div></div></div>
    <div class="stack" style="gap:.2rem;margin-top:.35rem">${keys.map(row).join('')}</div>
    <div class="stack" style="gap:.2rem;margin-top:.4rem">${extra.map(([k, va, vb]) => `<div class="cmp-row"><span class="cv">${va}</span><span class="ck grow" style="text-align:center">${k}</span><span class="cv">${vb}</span></div>`).join('')}</div>
    <div class="m-actions"><button class="btn ghost small" data-action="player-info" data-id="${a.id}">Ficha de ${esc(shortName(a.name))}</button><button class="btn ghost small" data-action="player-info" data-id="${b.id}">Ficha de ${esc(shortName(b.name))}</button><button class="btn small" data-action="close-modal">Fechar</button></div>`, 'wide');
}

// ===== Escalação =====
function roleLabelFor(slotPos, key) { const o = (ROLE_OPTS[slotPos] || []).find((x) => x.k === key); return o ? o.label : ''; }
function renderLineup() {
  ensureLineup(); ensureRoles();
  const slots = FORMATIONS[S.formation];
  const u = myClub();
  const bench = S.squad.filter((p) => !S.lineup.includes(p.id)).sort((a, b) => ((isAbsent(a) ? 1 : 0) - (isAbsent(b) ? 1 : 0)) || POS_ORDER[a.pos] - POS_ORDER[b.pos] || b.ovr - a.ovr);
  const absent = S.squad.filter(isAbsent);
  const absentTxt = absent.length ? `<p class="small" style="margin-top:.35rem;color:#ff9a9a">Desfalques: ${absent.map((p) => esc(shortName(p.name)) + ' (' + (p.susp > 0 ? 'suspenso' : 'lesionado') + ')').join(', ')}</p>` : '';
  const sel = ui.selSlot;
  const rating = teamRatingFor(S.lineup, S.formation);
  const selP = sel != null ? S.squad.find((p) => p.id === S.lineup[sel]) : null;
  const hint = sel == null ? 'Toque em um titular no campo para selecioná-lo. Depois toque em outro titular ou no banco para trocar.' : (selP ? `Selecionado: <b class="gold">${esc(selP.name)}</b> (${slots[sel].pos}). Toque em um jogador do banco para colocá-lo no lugar ou defina função e braçadeira abaixo.` : 'Vaga vazia. Toque em um jogador do banco para preencher.');
  const cap = findSquadPlayer(S.captain);
  const tk = S.takers || {};
  let roleCard = '';
  if (sel != null) {
    const sp = slots[sel].pos;
    const opts = ROLE_OPTS[sp] || [];
    roleCard = `<div class="card" style="margin-top:.45rem"><h3>Jogador selecionado · ${esc(selP ? selP.name : 'vaga ' + sp)}</h3>
      ${selP ? `<div class="small muted" style="margin-bottom:.35rem">Adequação à posição: <b>${affinity(selP, sp) >= 1 ? 'natural' : affinity(selP, sp) >= 0.95 ? 'posição secundária' : affinity(selP, sp) >= 0.9 ? 'adaptado (leve queda)' : 'fora da posição (queda forte)'}</b> · Condição ${selP.cond}% · Moral ${selP.morale}% · Forma ${formLabel(selP.form)}</div>` : ''}
      <div class="lbl" style="margin-bottom:.15rem">Função individual</div>
      <div class="chips">${opts.map((o) => `<button class="chip sm ${S.roles[sel] === o.k ? 'on' : ''}" data-action="slot-role" data-v="${o.k}">${o.label}</button>`).join('')}</div>
      <div class="small muted" style="margin-top:.3rem">${esc((opts.find((o) => o.k === S.roles[sel]) || opts[0] || {}).desc || '')}</div>
      ${selP ? `<div class="row wrap" style="gap:.3rem;margin-top:.35rem"><button class="chip sm ${S.captain === selP.id ? 'on' : ''}" data-action="set-role" data-k="captain" data-id="${selP.id}">© Capitão</button><button class="chip sm ${tk.pen === selP.id ? 'on' : ''}" data-action="set-role" data-k="pen" data-id="${selP.id}">⚽ Pênaltis</button><button class="chip sm ${tk.fk === selP.id ? 'on' : ''}" data-action="set-role" data-k="fk" data-id="${selP.id}">🎯 Faltas</button><button class="chip sm ${tk.corner === selP.id ? 'on' : ''}" data-action="set-role" data-k="corner" data-id="${selP.id}">🚩 Escanteios</button></div>` : ''}
    </div>`;
  }
  return `
    ${head('Escalação', `Formação ${S.formation} · força do XI: <b class="gold">${fmt1(rating)}</b> · capitão: ${cap ? esc(shortName(cap.name)) : '-'}`, `<button class="btn small ghost" data-action="go" data-screen="tactics">Tática e treino →</button>`)}
    <div class="card" style="margin-bottom:.5rem;border-color:rgba(90,170,255,.35)"><div class="row" style="align-items:center;gap:.5rem"><span style="font-size:1.2rem">💡</span><div><div class="strong" style="font-size:.85rem">Dica de escalação</div><div class="small muted">Escale os melhores jogadores nas posições corretas. Toque em um titular no campo e depois em um jogador do banco para trocar. Defina o capitão e os batedores de falta e pênalti.</div></div></div></div>
    <div class="lineup-layout">
      <div class="pitch-v">
        <svg viewBox="0 0 100 147" preserveAspectRatio="none" aria-hidden="true">
          <rect x="2" y="2" width="96" height="143" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1"/>
          <line x1="2" y1="73.5" x2="98" y2="73.5" stroke="rgba(255,255,255,.55)" stroke-width="1"/>
          <circle cx="50" cy="73.5" r="15" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1"/>
          <circle cx="50" cy="73.5" r="1.6" fill="rgba(255,255,255,.65)"/>
          <rect x="25" y="2" width="50" height="16" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1"/>
          <rect x="38" y="2" width="24" height="7" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1"/>
          <rect x="25" y="129" width="50" height="16" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1"/>
          <rect x="38" y="138" width="24" height="7" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1"/>
        </svg>
        ${slots.map((s, i) => {
          const p = S.squad.find((x) => x.id === S.lineup[i]);
          const isSel = sel === i;
          const aff = p ? affinity(p, s.pos) : 1;
          const okPos = aff >= 1;
          const ab = p ? isAbsent(p) : false;
          const rl = roleLabelFor(s.pos, S.roles[i]);
          return `<button type="button" class="pv-slot ${isSel ? 'sel' : ''} ${p ? '' : 'off'} ${ab ? 'bad' : ''}" style="left:${s.x * 100}%;top:${s.y * 100}%" data-action="lineup-slot" data-i="${i}">
            <span class="shirt" style="background:linear-gradient(135deg,${p ? (okPos ? u.c1 : aff >= 0.9 ? '#c79a3a' : '#8aa0ad') : '#556'},${p ? (okPos ? u.c2 : aff >= 0.9 ? '#6e5214' : '#5b6d78') : '#334'})">${p ? p.ovr : '+'}${S.captain === (p && p.id) ? '<i class="cap-mk">C</i>' : ''}</span>
            <span class="pv-name">${p ? esc(shortName(p.name)) : 'vazio'}${p && ab ? ' 🚫' : ''}${p && (p.inj || 0) > 0 ? ' 🩹' : (p && (p.susp || 0) > 0 ? ' 🟥' : '')}</span>
            <span class="pv-ovr">${p ? (okPos ? s.pos : (aff >= 0.95 ? '2ª ' : aff >= 0.9 ? 'adapt ' : 'fora ') + s.pos) : s.pos}</span>
            ${p ? `<span class="pv-role">${esc(rl)}</span>` : ''}
          </button>`;
        }).join('')}
      </div>
      <div class="stack" style="flex:1;min-width:13rem">
        <div class="card">
          <h3>Formação</h3>
          <div class="chips">${FORM_KEYS.map((k) => `<button class="chip ${S.formation === k ? 'on' : ''}" data-action="formation" data-v="${k}">${k}</button>`).join('')}</div>
          <div class="row wrap" style="margin-top:.5rem">
            <button class="btn small primary" data-action="auto-xi">✦ Melhor XI</button>
            <button class="btn small ghost" data-action="lineup-slot-clear">Limpar seleção</button>
          </div>
          <p class="small muted" style="margin-top:.4rem;line-height:1.35">${hint}</p>
          ${absentTxt}
          <div class="small muted" style="margin-top:.3rem">Cobradores: pênaltis ${esc(shortName((findSquadPlayer(tk.pen) || {}).name || '-'))} · faltas ${esc(shortName((findSquadPlayer(tk.fk) || {}).name || '-'))} · escanteios ${esc(shortName((findSquadPlayer(tk.corner) || {}).name || '-'))}</div>
        </div>
        ${roleCard}
        <div class="card">
          <h3>Banco de reservas (${bench.length})</h3>
          ${bench.length ? `<div class="bench-list">${bench.map((p) => { const ab = isAbsent(p); return `<button type="button" class="brow" data-action="lineup-bench" data-id="${p.id}" ${ab ? 'disabled style="opacity:.5"' : ''}><span class="pos ${p.pos}">${p.pos}</span><span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(shortName(p.name))}${(p.inj || 0) > 0 ? ` <span class="muted">🩹 ${p.inj} sem</span>` : (p.susp || 0) > 0 ? ' <span class="muted">🟥 susp.</span>' : (p.morale < 42 ? ' <span class="muted">😠</span>' : '')}</span><span class="bar sm" style="width:2.6rem"><i style="width:${p.cond}%;background:${condColor(p.cond)}"></i></span><span class="ov">${p.ovr}</span></button>`; }).join('')}</div>` : '<div class="small muted">Sem reservas.</div>'}
        </div>
      </div>
    </div>
  `;
}

// ===== Tática e treino =====
function optButtons(key, cur, map) {
  return Object.keys(map).map((k) => `<button type="button" class="opt ${cur === k ? 'on' : ''}" data-action="tac-set" data-k="${key}" data-v="${k}"><span class="t">${map[k].label}</span><span class="d">${map[k].desc}</span></button>`).join('');
}
function renderTactics() {
  const pl = curPlan();
  const rating = teamRatingFor(S.lineup, S.formation);
  const trained = S.trainedRound === S.round;
  const notes = planNotes(pl);
  const eff = notes.eff;
  const tr = S.train || { focus: 'fisico', focuses: ['fisico'], intensity: 'media', indiv: [] };
  const focuses = trainFocuses(tr);
  const maxFocus = trainSlots();
  const multiF = 1 / (1 + 0.25 * (Math.max(1, focuses.length) - 1));
  const fLabel = focuses.map((k) => (TRAINING[k] || TRAINING.fisico).label).join(' + ');
  const f = TRAINING[focuses[0]] || TRAINING.fisico;
  const impr = S.lineup.map((id, i) => ({ id, i, p: findSquadPlayer(id), pos: FORMATIONS[S.formation][i].pos })).filter((x) => x.p && affinity(x.p, x.pos) < 0.95);
  const reps = S.trainReport;
  const applied = trained && reps;
  const indiv = (tr.indiv || []).map((it) => ({ it, p: findSquadPlayer(it.pid) })).filter((x) => x.p);
  const per = PERIODS[tr.period || 'manutencao'] || PERIODS.manutencao;
  const avgCond = Math.round(S.squad.reduce((a, p) => a + (p.cond || 0), 0) / Math.max(1, S.squad.length));
  const synNow = staffSynergyBonus();
  const synPct = Math.max(0, Math.min(100, Math.round((synNow - 0.85) / 0.4 * 100)));
  const intenPct = Math.max(0, Math.min(100, Math.round(INTENSITY[tr.intensity].gain / 1.5 * 100)));
  const perPct = Math.max(0, Math.min(100, Math.round(per.gain / 1.25 * 100)));
  const growthPct = Math.round(focuses.reduce((a, k) => a + Object.values((TRAINING[k] || {}).gain || {}).reduce((x, y) => x + y, 0), 0) * multiF * INTENSITY[tr.intensity].gain * per.gain * synNow * (1 + 0.25 * coachSkillLevel('training')) * 100);
  const wp = ensurePrep();
  const tGoal = ensureTrainingGoal();
  const tHist = (S.trainHistory || []).slice(-8);
  const DIFF_LABEL = { atk: 'Ataque', def: 'Defesa', mid: 'Meio-campo', counter: 'Contra-ataque', drain: 'Desgaste', fouls: 'Faltas' };
  return `
    ${head('Tática e treino', `Formação ${S.formation} · força do XI <b class="gold">${fmt1(rating)}</b> · entrosamento ${Math.round(S.fit)}%`, `<button class="btn small ghost" data-action="go" data-screen="lineup">Escalação →</button>`)}
    ${S.prep && S.prep.oppIdx != null ? `<div class="card" style="margin-bottom:.5rem;border-color:rgba(90,170,255,.35)"><div class="row" style="align-items:center;gap:.5rem"><span style="font-size:1.2rem">💡</span><div><div class="strong" style="font-size:.85rem">Dica tática</div><div class="small muted">Seu próximo adversário tem força ${S.teams[S.prep.oppIdx].strength}. ${S.teams[S.prep.oppIdx].strength > rating ? 'Considere uma formação mais defensiva para compensar a diferença de força.' : 'Você tem vantagem de força. Considere ser mais ofensivo.'}</div></div></div></div>` : ''}
    <div class="card" style="margin-bottom:.5rem;border-color:rgba(90,170,255,.35)"><div class="row" style="align-items:center;gap:.5rem"><span style="font-size:1.2rem">💡</span><div><div class="strong" style="font-size:.85rem">Dica de treino</div><div class="small muted">Escolha o foco de treino adequado para o seu time. Treine condicionamento antes de jogos difíceis. Aplicar o treino antes da partida melhora o desempenho em campo.</div></div></div></div>
    <div class="stack">
      <div class="card">
        <h3>Planos táticos</h3>
        <div class="chips">${PLAN_KEYS.map((k) => `<button class="m-plan-btn ${S.plan === k ? 'on' : ''}" data-action="plan-select" data-v="${k}">${PLAN_LABEL[k]}${S.plan === k ? ' · ativo' : ''}</button>`).join('')}</div>
        <div class="small muted" style="margin-top:.35rem">O plano ativo vale para o próximo jogo e pode ser trocado durante a partida e no intervalo. Cada plano guarda suas próprias instruções.</div>
        <div class="row wrap" style="margin-top:.45rem">
          ${FORM_KEYS.map((k) => `<button class="chip sm ${S.formation === k ? 'on' : ''}" data-action="formation" data-v="${k}">${k}</button>`).join('')}
          <span class="small muted" style="align-self:center">Formação do time (muda a escalação automaticamente)</span>
        </div>
      </div>
      <div class="card">
        <h3>🎯 Foco tático da semana</h3>
        <div class="small muted" style="margin-bottom:.35rem">Escolha um trabalho extra para o próximo jogo. Vale só para esta semana e muda de verdade a força do time em campo.</div>
        <div class="row wrap">${WEEK_PREP_KEYS.map((k) => `<button class="chip sm ${wp && wp.key === k ? 'on' : ''}" data-action="week-prep" data-v="${k}">${iconOrEmoji(WEEK_PREP[k].icon)} ${WEEK_PREP[k].label}</button>`).join('')}</div>
        <div class="small muted" style="margin-top:.3rem">${wp ? `Ativo: <b class="gold">${WEEK_PREP[wp.key].label}</b> — ${esc(WEEK_PREP[wp.key].desc)} Clique de novo para cancelar.` : 'Nenhum foco escolhido nesta semana.'}</div>
      </div>
      <div class="grid cols-2">
        <div class="stack">
          <div class="card"><h3>Estilo de jogo</h3><div class="opts">${optButtons('style', pl.style, STYLES)}</div></div>
          <div class="card"><h3>Mentalidade</h3><div class="opts">${Object.keys(POSTURE_M).map((k) => `<button type="button" class="opt ${pl.ment === k ? 'on' : ''}" data-action="tac-set" data-k="ment" data-v="${k}"><span class="t">${POSTURE_M[k].label}</span></button>`).join('')}</div></div>
          <div class="card"><h3>Ritmo</h3><div class="opts">${optButtons('tempo', pl.tempo, TEMPO)}</div></div>
          <div class="card"><h3>Pressão</h3><div class="opts">${optButtons('press', pl.press, PRESS)}</div></div>
          <div class="card"><h3>Construção de jogadas</h3><div class="opts">${optButtons('build', pl.build, BUILD)}</div></div>
        </div>
        <div class="stack">
          <div class="card"><h3>Largura</h3><div class="opts">${optButtons('width', pl.width, WIDTH)}</div></div>
          <div class="card"><h3>Linha defensiva</h3><div class="opts">${optButtons('line', pl.line, LINE)}</div></div>
          <div class="card"><h3>Marcação</h3><div class="opts">${optButtons('mark', pl.mark, MARK)}</div></div>
          <div class="card"><h3>Transição ofensiva</h3><div class="opts">${optButtons('tOf', pl.tOf, TRANS_OF)}</div></div>
          <div class="card"><h3>Transição defensiva</h3><div class="opts">${optButtons('tDef', pl.tDef, TRANS_DEF)}</div></div>
        </div>
      </div>
      <div class="card">
        <h3>Análise do plano · ${PLAN_LABEL[S.plan]}</h3>
        <div class="tiles" style="margin-bottom:.45rem">
          <div class="tile"><div class="k">Ataque</div><div class="v">${fmt1(eff.atk * 100)}%</div></div>
          <div class="tile"><div class="k">Defesa</div><div class="v">${fmt1(eff.def * 100)}%</div></div>
          <div class="tile"><div class="k">Meio-campo</div><div class="v">${fmt1(eff.mid * 100)}%</div></div>
          <div class="tile"><div class="k">Contra-ataque</div><div class="v">${fmt1(eff.counter * 100)}%</div></div>
          <div class="tile"><div class="k">Desgaste</div><div class="v">${fmt1(eff.drain * 100)}%</div></div>
          <div class="tile"><div class="k">Faltas</div><div class="v">${fmt1(eff.fouls * 100)}%</div></div>
        </div>
        ${ui.tacDiff ? `<div class="row wrap" style="gap:.25rem;margin-bottom:.4rem"><span class="small muted">Mudança neste ajuste:</span>${Object.keys(ui.tacDiff).map((k) => `<span class="evo-chip ${ui.tacDiff[k] > 0 ? 'up' : 'down'}"><b>${DIFF_LABEL[k]}</b> <em>${ui.tacDiff[k] > 0 ? '+' : ''}${ui.tacDiff[k]}%</em></span>`).join('')}</div>` : ''}
        <div class="grid cols-2" style="gap:.5rem">
          <div><div class="lbl" style="color:#46e0a1;margin-bottom:.15rem">Pontos fortes</div><div class="stack" style="gap:.15rem">${notes.pros.map((t) => `<div class="small">✓ ${t}</div>`).join('')}</div></div>
          <div><div class="lbl" style="color:#ff9a9a;margin-bottom:.15rem">Riscos</div><div class="stack" style="gap:.15rem">${notes.cons.map((t) => `<div class="small">✗ ${t}</div>`).join('')}</div></div>
        </div>
        <div class="small muted" style="margin-top:.4rem">Entrosamento do plano: ${Math.round(S.fit)}% — cada ponto aumenta a execução da tática em campo (treinos de entrosamento e preparação tática, resultados e tempo juntos fazem subir).</div>
        ${impr.length ? `<div class="small" style="margin-top:.3rem;color:#ffd23f">Atenção à escalação: ${impr.map((x) => `${esc(shortName(x.p.name))} (${x.p.pos}) joga como ${x.pos}`).join(', ')}. Fora da posição, o rendimento cai.</div>` : ''}
      </div>
      <div class="card">
        <h3>Treino da semana · Semana ${S.round + 1}</h3>
        ${tGoal ? `<div class="train-goal ${tGoal.claimed ? 'done' : ''}"><span class="tg-ico">${tGoal.claimed ? 'medal' : 'target'}</span><div class="grow"><div class="strong">Meta da semana: ${esc(tGoal.desc)}</div><div class="small muted">${tGoal.claimed ? 'Meta cumprida! Recompensa: ' + (tGoal.reward === 'moral' ? 'moral +4' : tGoal.reward === 'cond' ? 'condição +3' : 'confiança +2') : 'Recompensa: ' + (tGoal.reward === 'moral' ? 'moral +4 no elenco' : tGoal.reward === 'cond' ? 'condição +3 no elenco' : 'confiança da diretoria +2')}</div></div></div>` : ''}
        <div class="tp-dash">
          <div class="tp-meter"><div class="k">Condição média</div><div class="v">${avgCond}%</div><div class="train-progress"><i style="width:${avgCond}%"></i></div></div>
          <div class="tp-meter"><div class="k">Intensidade</div><div class="v">${INTENSITY[tr.intensity].label}</div><div class="train-progress striped"><i style="width:${intenPct}%"></i></div></div>
          <div class="tp-meter"><div class="k">Periodização</div><div class="v">${per.label}</div><div class="train-progress"><i style="width:${perPct}%;background:linear-gradient(90deg,#3fa9ff,#b07cff)"></i></div></div>
          <div class="tp-meter"><div class="k">Sinergia da comissão</div><div class="v">${Math.round(synNow * 100)}%</div><div class="train-progress"><i style="width:${synPct}%;background:linear-gradient(90deg,#2dd4a0,#46e0a1)"></i></div></div>
          <div class="tp-meter"><div class="k">Evolução estimada</div><div class="v">+${growthPct}%</div><div class="train-progress"><i style="width:${Math.min(100, growthPct * 6)}%;background:linear-gradient(90deg,#f5c542,#ff9f45)"></i></div></div>
        </div>
        <div class="grid cols-2" style="gap:.5rem">
          <div>
            <div class="lbl" style="margin-bottom:.15rem">Treino coletivo · ${focuses.length} de ${maxFocus} focos por semana (CT nível ${S.fac.training})</div>
            <div class="small muted" style="margin-bottom:.25rem">Escolha até ${maxFocus} focos. Cada foco a mais divide a carga: a evolução de cada um fica um pouco menor, mas o time trabalha mais áreas na mesma semana. Melhore o Centro de treinamento em Meu clube para liberar mais focos.</div>
            <div class="opts">${TRAIN_KEYS.map((k) => `<button type="button" class="opt ${focuses.includes(k) ? 'on' : ''}" data-action="train-focus" data-v="${k}"><span class="t">${focuses.includes(k) ? '✓ ' : ''}${TRAINING[k].label}</span><span class="d">${TRAINING[k].desc}</span></button>`).join('')}</div>
          </div>
          <div class="stack">
            <div>
              <div class="lbl" style="margin-bottom:.15rem">Periodização</div>
              <div class="chips">${PERIOD_KEYS.map((k) => `<button class="chip sm ${tr.period === k ? 'on' : ''}" data-action="train-period" data-v="${k}">${PERIODS[k].label}</button>`).join('')}</div>
              <div class="small muted" style="margin-top:.2rem">${PERIODS[tr.period || 'manutencao'].desc}</div>
            <div class="lbl" style="margin-top:.4rem;margin-bottom:.15rem">Intensidade</div>
              <div class="chips">${INTENSITY_KEYS.map((k) => `<button class="chip sm ${tr.intensity === k ? 'on' : ''}" data-action="train-intensity" data-v="${k}">${INTENSITY[k].label}</button>`).join('')}</div>
              <div class="small muted" style="margin-top:.25rem">${INTENSITY[tr.intensity].desc} Risco de lesão no treino: ${(INTENSITY[tr.intensity].risk * 100).toFixed(1)}% por atleta.</div>
            </div>
            <div>
              <div class="lbl" style="margin-bottom:.15rem">Treinos individuais (${indiv.length}/3) — evolução 70% maior</div>
              <div class="stack" style="gap:.25rem">
                ${indiv.map(({ it, p }) => `<div class="indiv-row"><span class="pos ${p.pos}">${p.pos}</span><span class="grow">${esc(p.name)}</span><select class="sel" data-inp="indiv-focus" data-pid="${p.id}">${TRAIN_KEYS.filter((k) => !TRAINING[k].heal).map((k) => `<option value="${k}" ${it.focus === k ? 'selected' : ''}>${TRAINING[k].label}</option>`).join('')}</select><button class="btn small ghost" data-action="remove-indiv" data-id="${p.id}">✕</button></div>`).join('')}
                ${indiv.length < 3 ? '<button class="btn small ghost" data-action="indiv-open">＋ Adicionar jogador</button>' : ''}
              </div>
            </div>
          </div>
        </div>
        <div class="row wrap" style="margin-top:.5rem">
          <button class="btn ${trained ? '' : 'primary'} small ${trained ? '' : 'sfc-glow'}" data-action="apply-train" ${trained ? 'disabled' : ''}>${trained ? '✓ Treino da semana aplicado' : `Aplicar treino: ${fLabel} (${INTENSITY[tr.intensity].label})`}</button>
          <span class="small muted">${trained ? 'O elenco já treinou nesta semana. Depois da partida você escolhe outro foco.' : 'O treino vale para a semana atual. Jogadores lesionados só fazem recuperação.'}</span>
        </div>
        <div class="small muted" style="margin-top:.35rem">Comissão: auxiliar ${staffQ('assistant')} · preparador ${staffQ('fitness')} · médico ${staffQ('medical')} · CT nível ${S.fac.training} · DM nível ${S.fac.medical} · sinergia ${Math.round(staffSynergyBonus() * 100)}%. <button class="btn small ghost" data-action="go" data-screen="staff">Melhorar</button></div>
        ${tHist.length ? `<div class="train-hist"><div class="lbl">Histórico de treinos (atletas que evoluíram)</div><div class="th-bars">${tHist.map((x, i) => `<div class="th-col" title="Semana ${x.week} · ${x.evolvedN} evoluíram · ${x.injuredN} lesão(ões)"><span class="th-val">${x.evolvedN}</span><i style="height:${Math.max(8, Math.min(100, x.evolvedN * 14))}%;animation-delay:${i * 0.05}s" class="${x.injuredN ? 'hurt' : ''}"></i><span class="th-wk">S${x.week}</span></div>`).join('')}</div></div>` : ''}
        ${applied ? `<div class="report sfc-pop" style="margin-top:.5rem"><div class="lbl">Resultado do último treino · Semana ${reps.week}</div>
          <div class="small">${reps.focuses && reps.focuses.length ? reps.focuses.map((k) => TRAINING[k] ? TRAINING[k].label : k).join(' + ') : (TRAINING[reps.focus] ? TRAINING[reps.focus].label : reps.focus)} (${INTENSITY[reps.intensity] ? INTENSITY[reps.intensity].label : reps.intensity}) · ${PERIODS[reps.period] ? PERIODS[reps.period].label : 'Manutenção'}</div>
          <div class="small">${reps.evolvedN ? `<div class="evo-head">Evoluíram (${reps.evolvedN}):</div><div class="evo-grid">${(reps.evolvedInfo && reps.evolvedInfo.length ? reps.evolvedInfo : reps.evolved.map((n) => ({ name: n, attrs: [] }))).map((e, i) => `<span class="evo-chip" style="animation-delay:${i * 0.07}s"><b>${esc(shortName(e.name))}</b>${e.attrs && e.attrs.length ? ` <em>+${e.attrs.map(esc).join(' +')}</em>` : ''}</span>`).join('')}${reps.evolvedN > reps.evolved.length ? '<span class="evo-more">e mais…</span>' : ''}</div>` : 'Nenhum atributo evoluiu neste treino.'}</div>
          ${reps.indiv.length ? `<div class="small">Individuais: ${reps.indiv.map(esc).join(', ')}.</div>` : ''}
          ${reps.healed.length ? `<div class="small" style="color:#46e0a1">Liberados pelo DM: ${reps.healed.map(esc).join(', ')}.</div>` : ''}
          ${reps.injured.length ? `<div class="small" style="color:#ff9a9a">Lesões no treino: ${reps.injured.map((x) => esc(x.name) + ' (' + x.weeks + ' sem)').join(', ')}.</div>` : ''}
          ${reps.youth && reps.youth.length ? `<div class="small" style="color:#7df0bd">🌱 Base: ${reps.youth.map((g) => esc(shortName(g.name)) + (g.attrs && g.attrs.length ? ' (+' + g.attrs.map(esc).join(' + ') + ')' : '')).join(', ')}.</div>` : ''}
          ${reps.scout && reps.scout.length ? `<div class="small" style="color:#8ad4ff">🔭 Olheiros: ${reps.scout.map(esc).join('; ')} — relatório pronto na tela Olheiros.</div>` : ''}
          <div class="small muted">Entrosamento do plano: ${reps.fit}% · auxiliar ${reps.coachQ} · preparador ${reps.fitQ} · médico ${reps.medQ} · sinergia ${Math.round((reps.synergy || 1) * 100)}%</div></div>` : ''}
      </div>
    </div>
  `;
}
function openIndivPicker() {
  const chosen = new Set((S.train.indiv || []).map((x) => x.pid));
  const list = S.squad.filter((p) => !chosen.has(p.id) && !(p.inj > 0)).sort((a, b) => POS_ORDER[a.pos] - POS_ORDER[b.pos] || b.ovr - a.ovr);
  openModal(`<h3>Treino individual</h3><div class="small muted" style="margin-bottom:.35rem">Escolha até 3 atletas por semana. O foco individual dá 70% mais chance de evolução, mas o atleta treina no foco escolhido para ele.</div><div class="sq-grid" style="max-height:52vh;overflow:auto">${list.length ? list.map((p) => `<button type="button" class="brow" data-action="add-indiv" data-id="${p.id}"><span class="pos ${p.pos}">${p.pos}</span><span class="grow">${esc(p.name)}</span><span class="small muted">${p.age} anos</span><span class="ov">${p.ovr}</span></button>`).join('') : '<div class="small muted">Todos os atletas disponíveis já estão no treino individual.</div>'}</div><div class="m-actions"><button class="btn ghost small" data-action="close-modal">Fechar</button></div>`);
}
// ===== Calendário, Campeonato, Copa, Mercado =====
function fixtureRowHTML(fx, res) {
  const h = S.teams[fx.home], a = S.teams[fx.away];
  const me = fx.home === 0 || fx.away === 0;
  const r = res ? res.find((x) => x.homeId === fx.home && x.awayId === fx.away) : null;
  return `<div class="lrow ${me ? 'me' : ''}">
    ${fx.home === 0 ? `<span class="crest" style="width:1.35rem;height:1.35rem;font-size:.44rem;${crestStyle(h.name,h.c1,h.c2)}">${esc(h.abbr)}</span>` : `<button type="button" class="crest crest-link" style="width:1.35rem;height:1.35rem;font-size:.44rem;${crestStyle(h.name,h.c1,h.c2)}" data-action="club-open" data-kind="ai" data-id="${fx.home}" title="Ver clube">${esc(h.abbr)}</button>`}
    <span class="grow">${fx.home === 0 ? `<span class="nm" style="text-align:right">${esc(h.name)}</span>` : `<button type="button" class="nm nm-link" style="text-align:right;width:100%" data-action="club-open" data-kind="ai" data-id="${fx.home}" title="Ver clube">${esc(h.name)}</button>`}</span>
    <span class="pill-score">${r ? `${r.hg} × ${r.ag}` : 'vs'}</span>
    <span class="grow">${fx.away === 0 ? `<span class="nm">${esc(a.name)}</span>` : `<button type="button" class="nm nm-link" data-action="club-open" data-kind="ai" data-id="${fx.away}" title="Ver clube">${esc(a.name)}</button>`}</span>
    ${fx.away === 0 ? `<span class="crest" style="width:1.35rem;height:1.35rem;font-size:.44rem;${crestStyle(a.name,a.c1,a.c2)}">${esc(a.abbr)}</span>` : `<button type="button" class="crest crest-link" style="width:1.35rem;height:1.35rem;font-size:.44rem;${crestStyle(a.name,a.c1,a.c2)}" data-action="club-open" data-kind="ai" data-id="${fx.away}" title="Ver clube">${esc(a.abbr)}</button>`}
  </div>`;
}
function cupRowHTML(fx, res) {
  const h = S.teams[fx.home], a = S.teams[fx.away];
  if (!h || !a) return '';
  const me = fx.home === 0 || fx.away === 0;
  const r = Array.isArray(res) ? res.find((x) => x.homeId === fx.home && x.awayId === fx.away) : null;
  const score = r ? `${r.hg}${r.pen ? ` (${r.pen[0]})` : ''} × ${r.pen ? `(${r.pen[1]}) ` : ''}${r.ag}` : 'vs';
  return `<div class="lrow ${me ? 'me' : ''}">
    ${fx.home === 0 ? `<span class="crest" style="width:1.35rem;height:1.35rem;font-size:.44rem;${crestStyle(h.name,h.c1,h.c2)}">${esc(h.abbr)}</span>` : `<button type="button" class="crest crest-link" style="width:1.35rem;height:1.35rem;font-size:.44rem;${crestStyle(h.name,h.c1,h.c2)}" data-action="club-open" data-kind="ai" data-id="${fx.home}" title="Ver clube">${esc(h.abbr)}</button>`}
    <span class="grow">${fx.home === 0 ? `<span class="nm" style="text-align:right">${esc(h.name)}</span>` : `<button type="button" class="nm nm-link" style="text-align:right;width:100%" data-action="club-open" data-kind="ai" data-id="${fx.home}" title="Ver clube">${esc(h.name)}</button>`}</span>
    <span class="pill-score">${score}</span>
    <span class="grow">${fx.away === 0 ? `<span class="nm">${esc(a.name)}</span>` : `<button type="button" class="nm nm-link" data-action="club-open" data-kind="ai" data-id="${fx.away}" title="Ver clube">${esc(a.name)}</button>`}</span>
    ${fx.away === 0 ? `<span class="crest" style="width:1.35rem;height:1.35rem;font-size:.44rem;${crestStyle(a.name,a.c1,a.c2)}">${esc(a.abbr)}</span>` : `<button type="button" class="crest crest-link" style="width:1.35rem;height:1.35rem;font-size:.44rem;${crestStyle(a.name,a.c1,a.c2)}" data-action="club-open" data-kind="ai" data-id="${fx.away}" title="Ver clube">${esc(a.abbr)}</button>`}
  </div>`;
}
function cupStatusShort() {
  const c = S.cup;
  if (!c) return '';
  if (c.champ != null) return c.champ === 0 ? '🏆 campeão!' : `campeão: ${S.teams[c.champ].abbr}`;
  if (c.userOut) return `eliminado (${CUP_SHORT[c.elimPhase]})`;
  for (let w = S.round; w < S.schedule.length; w++) {
    const ev = S.schedule[w];
    if (ev.c === 'copa') return w === S.round ? `${CUP_SHORT[ev.r]} em campo` : `${CUP_SHORT[ev.r]} em breve`;
  }
  return 'em disputa';
}
function calWeekOpen(w) {
  if (ui.calOpen && Object.prototype.hasOwnProperty.call(ui.calOpen, w)) return !!ui.calOpen[w];
  return w === S.round && !S.seasonOver;
}
function renderCalendar() {
  const total = S.schedule.length;
  const rounds = [];
  for (let w = 0; w < total; w++) {
    const ev = S.schedule[w];
    const isCurrent = w === S.round && !S.seasonOver;
    const status = w < S.round ? '<span class="tag">Encerrada</span>' : isCurrent ? '<span class="tag warn">Atual</span>' : '<span class="tag">Próxima</span>';
    const isCup = ev.c === 'copa';
    const isCont = ev.c === 'continental';
    // Mata-mata (Copa e Continental) lê as chaves e os resultados da própria competição.
    const ko = isCup ? S.cup : (isCont ? S.continental : null);
    const isKo = !!(isCup || isCont);
    const title = isCup ? `Copa · ${CUP_PHASES[ev.r]}` : (isCont ? `Continental · ${CUP_PHASES[ev.r]}` : `Rodada ${ev.r + 1} do Campeonato`);
    const fxs = ((isKo ? ((ko && ko.ties[ev.r]) || []) : (S.fixtures[ev.r] || []))).filter((f) => f && f.home != null && f.away != null);
    const res = isKo ? ((ko && ko.results[ev.r]) || []) : (S.resultsByRound[ev.r] || null);
    const mine = fxs.find((f) => f && (f.home === 0 || f.away === 0));
    const notes = [];
    if (w >= S.round && !S.seasonOver) {
      notes.push(`🏋️ Treino: ${trainFocuses(S.train).map((k) => TRAINING[k] ? TRAINING[k].label : k).join(' + ')} (${INTENSITY[S.train.intensity] ? INTENSITY[S.train.intensity].label : '-'})${S.trainedRound === w ? ' ✓ aplicado' : (w === S.round ? ' · não aplicado' : '')}`);
      if (isWindowOpen()) notes.push('🔄 Janela de transferências aberta');
      if (S.works && S.works.ready === w) notes.push(`🏗️ Obra pronta: ${FAC[S.works.key].label} nível ${S.works.level}`);
    }
    const open = calWeekOpen(w);
    let mineSum = '';
    if (mine) {
      const mh = S.teams[mine.home], ma = S.teams[mine.away];
      const mr = Array.isArray(res) ? res.find((x) => x.homeId === mine.home && x.awayId === mine.away) : null;
      const opp = mine.home === 0 ? ma : mh;
      mineSum = mr ? `<span class="cal-mine">${esc(mh.abbr)} ${mr.hg}×${mr.ag} ${esc(ma.abbr)}</span>` : `<span class="cal-mine">${mine.home === 0 ? 'Em casa' : 'Fora'} · vs ${esc(opp.abbr)}</span>`;
    }
    rounds.push(`<div class="card cal-week ${isCurrent ? 'cur' : ''}">
      <button type="button" class="cal-head" data-action="cal-week" data-w="${w}" aria-expanded="${open}">
        <span class="pill-score">${weekDate(w)}</span>
        <span class="cal-title">Semana ${w + 1} · ${title}</span>
        <span class="spacer"></span>
        ${mineSum}
        ${status}
        <span class="cal-chev" aria-hidden="true">${open ? '▴' : '▾'}</span>
      </button>
      ${open ? `<div class="cal-body">
        <div class="stack" style="gap:.24rem">${fxs.slice(0, 4).map((f) => (isKo ? cupRowHTML(f, res) : fixtureRowHTML(f, res))).join('')}${fxs.length > 4 ? `<button class="btn small ghost" data-action="league-round" data-v="${ev.r}">Ver todos os ${fxs.length} jogos</button>` : ''}</div>
        ${notes.length ? `<div class="small muted" style="margin-top:.3rem">${notes.join(' · ')}</div>` : ''}
        ${isCurrent && mine ? `<div class="row wrap" style="margin-top:.45rem"><button class="btn gold small" data-action="go" data-screen="prematch">Preparar partida ▶</button><button class="btn small ghost" data-action="go" data-screen="lineup">Ajustar escalação</button><span class="small muted">${mine.home === 0 ? 'Em casa' : 'Fora de casa'}</span></div>` : ''}
      </div>` : ''}
    </div>`);
  }
  return `${head('Calendário', `Temporada ${S.season} · ${total} semanas · Campeonato ${(Array.isArray(S.fixtures) && S.fixtures.length) || LEAGUE_ROUNDS} rodadas (turno e returno) + Copa (quartas, semi e final)`)}
    ${S.seasonOver ? `<div class="card" style="margin-bottom:.5rem"><div class="row wrap"><span class="strong">🏆 Campeão: ${esc(S.champ || '-')}</span><span class="spacer"></span><span class="strong">🏅 Copa: ${esc(S.cup && S.cup.champ != null ? S.teams[S.cup.champ].name : '-')}</span><span class="spacer"></span><button class="btn gold small" data-action="go" data-screen="summary">Resumo da temporada</button></div></div>` : ''}
    <div class="card" style="margin-bottom:.5rem;border-color:rgba(90,170,255,.35)"><div class="row" style="align-items:center;gap:.5rem"><span style="font-size:1.2rem">💡</span><div><div class="strong" style="font-size:.85rem">Dica de calendário</div><div class="small muted">Prepare seu time antes de cada partida. Ajuste a tática, escale os melhores jogadores e escolha o foco de treino. Cada semana é uma oportunidade de melhorar.</div></div></div></div>
    <div class="stack">${rounds.join('')}</div>`;
}
function renderLeague() {
  const total = S.fixtures.length;
  const defRound = Math.max(0, Math.min(S.resultsByRound.length, total) - 1);
  const sel = ui.leagueRound == null ? defRound : clamp(ui.leagueRound, 0, total - 1);
  const res = Array.isArray(S.resultsByRound[sel]) ? S.resultsByRound[sel] : null;
  const fxs = (S.fixtures[sel] || []).filter((fx) => fx && fx.home != null && fx.away != null);
  return `${head('Campeonato', `Turno e returno · ${total} rodadas · temporada ${S.season}`, '<button class="btn small ghost" data-action="go" data-screen="cup">Copa →</button>')}
    <div class="card" style="margin-bottom:.5rem;border-color:rgba(90,170,255,.35)"><div class="row" style="align-items:center;gap:.5rem"><span style="font-size:1.2rem">💡</span><div><div class="strong" style="font-size:.85rem">Dica de campeonato</div><div class="small muted">Acompanhe a classificação e os resultados das rodadas. Vença partidas para subir na tabela e cumprir os objetivos da diretoria. Cada ponto conta.</div></div></div></div>
    <div class="grid cols-2">
      <div class="card"><h3>Classificação</h3>${tableHTML(0)}</div>
      <div class="stack">
        <div class="card">
          <h3>Resultados da rodada</h3>
          <div class="chips" style="margin-bottom:.4rem">${Array.from({ length: total }, (_, r) => `<button class="chip sm ${sel === r ? 'on' : ''}" data-action="league-round" data-v="${r}">R${r + 1}</button>`).join('')}</div>
          ${res ? `<div class="stack" style="gap:.28rem">${res.map((x) => fixtureRowHTML({ home: x.homeId, away: x.awayId }, [x])).join('')}</div>` : `<div class="small muted">A rodada ${sel + 1} ainda não foi jogada.</div><div class="stack" style="gap:.28rem;margin-top:.35rem">${fxs.map((fx) => fixtureRowHTML(fx, null)).join('')}</div>`}
        </div>
        <div class="card">
          <h3>Artilharia do campeonato</h3>
          ${artilleryHTML('liga', 12)}
        </div>
        <div class="card">
          <h3>Seus números na competição</h3>
          ${statLine(`${S.table[0].p} jogos · ${S.table[0].w}V ${S.table[0].d}E ${S.table[0].l}D`, 'Campanha')}
          ${statLine(`${S.table[0].gf} pró · ${S.table[0].ga} contra · saldo ${S.table[0].gf - S.table[0].ga > 0 ? '+' : ''}${S.table[0].gf - S.table[0].ga}`, 'Gols')}
          ${statLine(`${pts(S.table[0])} pontos · média ${(S.table[0].p ? pts(S.table[0]) / S.table[0].p : 0).toFixed(2).replace('.', ',')} por jogo`, 'Pontos')}
        </div>
      </div>
    </div>`;
}
function renderCup() {
  const c = S.cup;
  let status;
  if (c.champ != null) status = c.champ === 0 ? '🏆 O seu time é o campeão da Copa!' : `Campeão: ${esc(S.teams[c.champ].name)}.`;
  else if (c.userOut) status = `Você foi eliminado nas ${CUP_PHASES[c.elimPhase].toLowerCase()} e a competição seguiu sem o seu time.`;
  else status = 'Tudo em aberto: quem perde está fora.';
  const phases = CUP_PHASES.map((name, ph) => {
    const ties = (c.ties[ph] || []).filter((fx) => fx && fx.home != null && fx.away != null);
    const res = c.results[ph] || [];
    const mine = ties.some((fx) => fx.home === 0 || fx.away === 0);
    return `<div class="card">
      <div class="row" style="margin-bottom:.35rem"><b style="font-size:.9rem">${name}</b><span class="spacer"></span>${mine && ph === c.elimPhase && c.userOut ? '<span class="tag red">Você saiu aqui</span>' : mine && res.length ? '<span class="tag">Seu jogo</span>' : ''}</div>
      <div class="stack" style="gap:.28rem">${ties.length ? ties.map((fx) => cupRowHTML(fx, res)).join('') : '<div class="small muted">Jogos a definir.</div>'}</div>
    </div>`;
  }).join('');
  let nextW = null;
  for (let w = S.round; w < S.schedule.length; w++) { if (S.schedule[w].c === 'copa') { nextW = { w, ev: S.schedule[w] }; break; } }
  return `${head('Copa', `Mata-mata com os 8 clubes · temporada ${S.season}`, nextW && nextW.w === S.round && !S.seasonOver ? '<button class="btn gold small" data-action="go" data-screen="prematch">Preparar jogo ▶</button>' : '')}
    <div class="card" style="margin-bottom:.5rem;border-color:rgba(90,170,255,.35)"><div class="row" style="align-items:center;gap:.5rem"><span style="font-size:1.2rem">💡</span><div><div class="strong" style="font-size:.85rem">Dica de copa</div><div class="small muted">A Copa é mata-mata: quem perde está fora. Prepare seu time para cada fase. Empates levam a pênaltis. Vença todas as fases para ser campeão.</div></div></div></div>
    <div class="grid cols-2">
      <div class="stack">
        <div class="card" style="border-color:rgba(255,210,63,.35)"><div class="small">${status}</div><div class="small muted" style="margin-top:.25rem">Quem vence segue para a fase seguinte. Empate leva a decisão para os pênaltis.</div></div>
        ${phases}
      </div>
      <div class="stack">
        <div class="card">
          <h3>Artilharia da Copa</h3>
          ${artilleryHTML('copa', 10)}
        </div>
        <div class="card">
          <h3>Premiação da Copa</h3>
          <div class="stack" style="gap:.25rem">
            <div class="lrow"><span class="grow"><span class="nm">Avançar das quartas</span></span><span class="gold strong">+ ${money(CUP_PHASE_PRIZE[0])}</span></div>
            <div class="lrow"><span class="grow"><span class="nm">Avançar da semifinal</span></span><span class="gold strong">+ ${money(CUP_PHASE_PRIZE[1])}</span></div>
            <div class="lrow me"><span class="grow"><span class="nm">🏆 Campeão da Copa</span></span><span class="gold strong">+ ${money(CUP_PRIZE)}</span></div>
          </div>
          <div class="small muted" style="margin-top:.35rem">A premiação entra no extrato e no caixa na semana da partida.</div>
        </div>
      </div>
    </div>`;
}
function renderContinental() {
  const c = S.continental || { ties: [[], [], []], results: [[], [], []], champ: null, userOut: false, elimPhase: null };
  let status;
  if (c.champ != null) status = c.champ === 0 ? '🏆 O seu time é o campeão da Copa Continental!' : `Campeão: ${esc(S.teams[c.champ].name)}.`;
  else if (c.userOut) status = `Você foi eliminado nas ${CUP_PHASES[c.elimPhase].toLowerCase()} e a competição seguiu sem o seu time.`;
  else status = 'Tudo em aberto: quem perde está fora.';
  const phases = CUP_PHASES.map((name, ph) => {
    const ties = (c.ties[ph] || []).filter((fx) => fx && fx.home != null && fx.away != null);
    const res = c.results[ph] || [];
    const mine = ties.some((fx) => fx.home === 0 || fx.away === 0);
    return `<div class="card">
      <div class="row" style="margin-bottom:.35rem"><b style="font-size:.9rem">${name}</b><span class="spacer"></span>${mine && ph === c.elimPhase && c.userOut ? '<span class="tag red">Você saiu aqui</span>' : mine && res.length ? '<span class="tag">Seu jogo</span>' : ''}</div>
      <div class="stack" style="gap:.28rem">${ties.length ? ties.map((fx) => cupRowHTML(fx, res)).join('') : '<div class="small muted">Jogos a definir.</div>'}</div>
    </div>`;
  }).join('');
  let nextW = null;
  for (let w = S.round; w < S.schedule.length; w++) { if (S.schedule[w].c === 'continental') { nextW = { w, ev: S.schedule[w] }; break; } }
  return `${head('Copa Continental', `Mata-mata com os 8 clubes · temporada ${S.season}`, nextW && nextW.w === S.round && !S.seasonOver ? '<button class="btn gold small" data-action="go" data-screen="prematch">Preparar jogo ▶</button>' : '')}
    <div class="card" style="margin-bottom:.5rem;border-color:rgba(90,170,255,.35)"><div class="row" style="align-items:center;gap:.5rem"><span style="font-size:1.2rem">💡</span><div><div class="strong" style="font-size:.85rem">Dica de Copa Continental</div><div class="small muted">A Copa Continental é mata-mata com os melhores clubes do continente. Vença todas as fases para ser campeão. Empates levam a pênaltis.</div></div></div></div>
    <div class="grid cols-2">
      <div class="stack">
        <div class="card" style="border-color:rgba(255,210,63,.35)"><div class="small">${status}</div><div class="small muted" style="margin-top:.25rem">Quem vence segue para a fase seguinte. Empate leva a decisão para os pênaltis.</div></div>
        ${phases}
      </div>
      <div class="stack">
        <div class="card">
          <h3>Artilharia da Copa Continental</h3>
          ${artilleryHTML('copa', 10)}
        </div>
        <div class="card">
          <h3>Premiação da Copa Continental</h3>
          <div class="stack" style="gap:.25rem">
            <div class="lrow"><span class="grow"><span class="nm">Avançar das quartas</span></span><span class="gold strong">+ ${money(CUP_PHASE_PRIZE[0])}</span></div>
            <div class="lrow"><span class="grow"><span class="nm">Avançar da semifinal</span></span><span class="gold strong">+ ${money(CUP_PHASE_PRIZE[1])}</span></div>
            <div class="lrow me"><span class="grow"><span class="nm">🏆 Campeão da Continental</span></span><span class="gold strong">+ ${money(8000000)}</span></div>
          </div>
          <div class="small muted" style="margin-top:.35rem">A premiação entra no extrato e no caixa na semana da partida.</div>
        </div>
      </div>
    </div>`;
}
function marketPass(p) {
  if (p.clubIdx === 0) return false;
  if (ui.marketTab === 'legends') { if (!p.legend) return false; }
  else if (p.legend) return false;
  const club = playerClub(p);
  const cf = ui.marketCountry || 'todos';
  if (cf === 'livre') { if (club) return false; }
  else if (cf !== 'todos') { if (!club || club.country !== cf) return false; }
  if (ui.marketPos !== 'TODOS' && p.pos !== ui.marketPos) return false;
  const q = (ui.marketQ || '').trim().toLowerCase();
  if (q) {
    const hay = [p.name, p.pos, club ? club.name : 'agente livre', club ? (club.country || '') : '', club ? (club.league || '') : 'livre'].join(' ').toLowerCase();
    if (!hay.includes(q)) return false;
  }
  if (ui.marketAge === 'u21' && p.age > 21) return false;
  if (ui.marketAge === '21-25' && (p.age < 21 || p.age > 25)) return false;
  if (ui.marketAge === '26-29' && (p.age < 26 || p.age > 29)) return false;
  if (ui.marketAge === '30' && p.age < 30) return false;
  return true;
}
function marketSortFn(a, b) {
  switch (ui.marketSort) {
    case 'age': return a.age - b.age || b.ovr - a.ovr;
    case 'value': return a.value - b.value;
    case 'wage': return a.wage - b.wage;
    case 'contract': return (a.contract || 0) - (b.contract || 0) || b.ovr - a.ovr;
    case 'pot': return b.pot - a.pot;
    case 'club': { const ca = playerClub(a), cb = playerClub(b); return (ca ? ca.name : '').localeCompare(cb ? cb.name : '') || b.ovr - a.ovr; }
    default: return b.ovr - a.ovr;
  }
}
function renderMarket() {
  const tabs = `<div class="tabs" style="margin-bottom:.45rem"><button class="tab ${ui.marketTab === 'buy' ? 'on' : ''}" data-action="market-tab" data-v="buy">Contratar</button><button class="tab ${ui.marketTab === 'sell' ? 'on' : ''}" data-action="market-tab" data-v="sell">Vender e renovar</button><button class="tab ${ui.marketTab === 'loan' ? 'on' : ''}" data-action="market-tab" data-v="loan">Empréstimos</button><button class="tab ${ui.marketTab === 'legends' ? 'on' : ''}" data-action="market-tab" data-v="legends">👑 Lendas</button></div>`;
  const win = `<div class="alert ${isWindowOpen() ? 'blue' : 'red'}" style="margin-bottom:.45rem"><span class="ai">🔄</span><span class="grow">${windowText()}${isWindowOpen() ? ' O mercado é mundial: contrate jogadores de qualquer liga e país. Agentes livres negociam direto; jogadores com clube exigem taxa e, se houver disputa, 4 chances de lance. O jogador chega depois do tempo de viagem e é apresentado em coletiva de imprensa.' : ' Renovações, empréstimos, devoluções e vendas também só podem ser assinados com a janela aberta.'}</span></div>`;
  let body = '';
  const marketTip = `<div class="card" style="margin-bottom:.5rem;border-color:rgba(90,170,255,.35)"><div class="row" style="align-items:center;gap:.5rem"><span style="font-size:1.2rem">💡</span><div><div class="strong" style="font-size:.85rem">Dica de mercado</div><div class="small muted">Contrate jogadores com potencial alto e idade jovem. Agentes livres não exigem taxa de transferência. Verifique a moral e o condicionamento do jogador antes de contratar.</div></div></div></div>`;
  if (ui.marketTab === 'buy' || ui.marketTab === 'legends') {
    const positions = ['TODOS', 'GOL', 'ZAG', 'LAT', 'MEI', 'ATA'];
    ensureMarketSearch(ui.marketQ);
    const list = S.market.filter(marketPass).sort(marketSortFn);
    const shown = list.slice(0, ui.marketShow || 30);
    const ages = [['todas', 'Qualquer idade'], ['u21', 'Até 21'], ['21-25', '21 a 25'], ['26-29', '26 a 29'], ['30', '30 ou mais']];
    const sorts = [['ovr', 'Geral'], ['pot', 'Potencial'], ['age', 'Idade'], ['value', 'Valor'], ['wage', 'Salário'], ['contract', 'Contrato'], ['club', 'Clube']];
    const countries = Array.from(new Set(S.market.map((p) => { const c = playerClub(p); return c && c.country ? c.country : null; }).filter(Boolean))).sort((a, b) => a.localeCompare(b));
    const cf = ui.marketCountry || 'todos';
    body = `${ui.marketTab === 'legends' ? '<div class="card" style="margin-bottom:.5rem;border-color:rgba(245,197,66,.5)"><div class="strong" style="font-size:.9rem">👑 Jogadores lendas</div><div class="small muted">Lendas aposentadas dispostas a voltar a jogar pelo teu clube. Sem taxa de transferência: paga luvas e um salário de estrela. Overall de lenda, idade de lenda — e não se aposentam de novo.</div></div>' : ''}<div class="sq-tools">
        <input class="inp" id="mk-q" type="search" placeholder="Buscar jogador no mundo inteiro pelo nome..." value="${esc(ui.marketQ || '')}" data-inp="market-q" autocomplete="off">
        <select class="sel" data-inp="market-age">${ages.map(([k, l]) => `<option value="${k}" ${ui.marketAge === k ? 'selected' : ''}>${l}</option>`).join('')}</select>
        <select class="sel" data-inp="market-country"><option value="todos" ${cf === 'todos' ? 'selected' : ''}>Todos os países</option><option value="livre" ${cf === 'livre' ? 'selected' : ''}>Agentes livres</option>${countries.map((c) => `<option value="${esc(c)}" ${cf === c ? 'selected' : ''}>${flagOf(c)} ${esc(c)}</option>`).join('')}</select>
        <select class="sel" data-inp="market-sort">${sorts.map(([k, l]) => `<option value="${k}" ${ui.marketSort === k ? 'selected' : ''}>Ordenar: ${l}</option>`).join('')}</select>
      </div>
      <div class="chips" style="margin-bottom:.45rem">${positions.map((p) => `<button class="chip ${ui.marketPos === p ? 'on' : ''}" data-action="market-pos" data-v="${p}">${p === 'TODOS' ? 'Todas' : p}</button>`).join('')}</div>
      <div class="small muted" style="margin-bottom:.4rem">A busca procura em todos os clubes do jogo, inclusive elencos que ainda não estão listados. Você também pode clicar no escudo de qualquer time no Campeonato ou na Copa para ver o elenco, o caixa do clube e pedir compra ou empréstimo.</div>
      <div class="small muted" style="margin-bottom:.4rem">Mostrando ${shown.length} de ${list.length} jogador${list.length === 1 ? '' : 'es'}</div><div class="mk-grid">${shown.length ? shown.map((p) => {
        const club = playerClub(p);
        const ask = p.ask || null;
        const busy = !isWindowOpen() || S.squad.length >= 80;
        const disputed = club ? isDisputed(p) : false;
        return `<div class="pcard mk-card" style="cursor:default;flex-wrap:wrap">
          <button type="button" class="ov ${ovClass(p.ovr)}" style="border:none" data-action="player-info" data-id="${p.id}">${p.ovr}</button>
          <div class="grow"><span class="mk-top"><span class="nm">${esc(p.name)}</span><span class="val">${club ? money(ask || p.value) : p.legend ? money(p.value) : 'Livre'}</span></span><span class="meta"><span class="pos ${p.pos}">${p.pos}</span><span>${p.age} anos</span>${p.pos2 ? `<span>${p.pos2}</span>` : ''}${p.legend ? '<span class="tag trait-tag">👑 Lenda aposentada</span>' : ''}<span class="tag club">${club ? flagOf(club.country) + ' ' + esc(club.name) : p.legend ? 'Sem clube · volta pra jogar' : 'Agente livre'}</span>${club && club.league ? `<span class="tag">${esc(club.league)}</span>` : ''}${disputed ? '<span class="tag warn">🔥 Disputado</span>' : ''}${p.scoutDeal ? `<span class="tag trait-tag">🔭 Observado -${p.scoutDeal}%</span>` : ''}${club ? ((p.contract || 1) <= 1 ? '<span class="tag warn">Contrato acaba</span>' : `<span class="tag">Contrato ${p.contract} temp.</span>`) : '<span class="tag">Sem contrato</span>'}</span><span class="mk-stats"><span><i>Potencial</i><b>${p.pot}</b></span><span><i>Salário/sem</i><b>${money(p.wage)}</b></span><span><i>${club || p.legend ? 'Valor' : 'Vínculo'}</i><b>${club || p.legend ? money(p.value) : 'Livre'}</b></span></span></div>
          <div class="mk-acts"><button class="btn ${busy ? '' : 'primary'} small" data-action="buy" data-id="${p.id}" ${busy ? 'disabled' : ''}>${!isWindowOpen() ? 'Janela fechada' : S.squad.length >= 80 ? 'Elenco cheio' : club ? 'Negociar' : p.legend ? 'Contratar lenda' : 'Negociar contrato'}</button>${club && club.teamIdx != null ? `<button class="btn ghost small" data-action="loan" data-id="${p.id}" ${busy ? 'disabled' : ''}>Empréstimo</button>` : ''}</div>
        </div>`;
      }).join('') : '<div class="empty-state">🔍<b>Nenhum atleta encontrado</b><span>Limpe a busca ou mude os filtros para ver todos.</span></div>'}</div>${list.length > shown.length ? `<button class="btn primary" style="width:100%;margin-top:.6rem;min-height:48px" data-action="market-more">Mostrar mais (${list.length - shown.length} restantes)</button>` : ''}`;
  } else if (ui.marketTab === 'loan') {
    const ins = S.squad.filter((p) => p.loan);
    const outs = S.loanOut || [];
    const cardIn = (p) => { const c = { name: loanOriginName(p) }; return `<div class="pcard mk-card" style="cursor:default;flex-wrap:wrap"><button type="button" class="ov ${ovClass(p.ovr)}" style="border:none" data-action="player-info" data-id="${p.id}">${p.ovr}</button><div class="grow"><span class="nm">${esc(p.name)}</span><span class="meta"><span class="pos ${p.pos}">${p.pos}</span><span>${p.age} anos</span>${S.lineup.includes(p.id) ? '<span class="tag">Titular</span>' : ''}<span class="tag warn">🤝 Empréstimo</span></span><span class="cond">${money(wageCost(p))}/sem (${p.loan.wagePct}% do salário cheio de ${money(p.wage)}) · do ${esc(c ? c.name : 'clube')} · taxa ${money(p.loan.fee || 0)}</span></div><div class="right"><div class="val">empréstimo</div><div class="small muted">${p.loan.until > S.season ? 'volta ao fim da temp. ' + p.loan.until : 'volta no fim desta temporada'}</div></div><button class="btn small ghost" data-action="loan-return" data-id="${p.id}" ${isWindowOpen() ? '' : 'disabled'}>Devolver</button></div>`; };
    const cardOut = (p) => { const c = S.teams[p.loanOut.toIdx]; return `<div class="pcard mk-card" style="cursor:default;flex-wrap:wrap"><span class="ov ${ovClass(p.ovr)}">${p.ovr}</span><div class="grow"><span class="nm">${esc(p.name)}</span><span class="meta"><span class="pos ${p.pos}">${p.pos}</span><span>${p.age} anos</span><span class="tag warn">📤 Emprestado</span></span><span class="cond">no ${esc(c ? c.name : 'clube')} · taxa recebida ${money(p.loanOut.fee || 0)} · salário de ${money(p.wage)}/sem fora da sua folha · contrato ${p.contract} temp.</span></div><div class="right"><div class="val">${money(p.value)}</div><div class="small muted">volta no fim da temporada</div></div></div>`; };
    body = `<div class="card"><h3>Como funcionam os empréstimos</h3><div class="small muted" style="line-height:1.45">Para receber alguém emprestado, abra a aba Contratar e toque em Empréstimo (ou na ficha do jogador). O clube de origem cobra uma taxa e exige uma parte mínima do salário; o empréstimo dura até o fim da temporada. Para ceder um jogador seu, use a aba Vender e renovar e toque em Emprestar: você recebe uma taxa, o salário sai da folha e ele volta no fim da temporada. Jogador emprestado a você não pode ser vendido nem renovado, e você pode devolvê-lo com a janela aberta.</div></div>
      <div class="section-title">Emprestados ao seu clube (${ins.length})</div>
      ${ins.length ? `<div class="mk-grid">${ins.map(cardIn).join('')}</div>` : '<div class="card small muted">Nenhum jogador recebido por empréstimo. Veja em Contratar quem está disponível.</div>'}
      <div class="section-title">Emprestados a outros clubes (${outs.length})</div>
      ${outs.length ? `<div class="mk-grid">${outs.map(cardOut).join('')}</div>` : '<div class="card small muted">Nenhum jogador seu está emprestado. Em Vender e renovar você pode ceder alguém do elenco.</div>'}`;
  } else {
    const list = S.squad.slice().sort(squadSortFn);
    body = `<div class="mk-grid">${list.map((p) => `<div class="pcard mk-card mk-full" style="cursor:default;flex-wrap:wrap">
      <button type="button" class="ov ${ovClass(p.ovr)}" style="border:none" data-action="player-info" data-id="${p.id}">${p.ovr}</button>
      <div class="grow"><span class="mk-top"><span class="nm">${esc(p.name)}</span><span class="val">${money(p.value)}</span></span><span class="meta"><span class="pos ${p.pos}">${p.pos}</span><span>${p.age} anos</span>${S.lineup.includes(p.id) ? '<span class="tag">Titular</span>' : ''}${p.loan ? '<span class="tag warn">🤝 Empréstimo</span>' : ((p.contract || 1) <= 1 ? '<span class="tag warn">Contrato acaba</span>' : '')}</span><span class="mk-stats"><span><i>Salário/sem</i><b>${money(p.loan ? wageCost(p) : p.wage)}</b></span><span><i>Contrato</i><b>${p.loan ? 'Empréstimo' : p.contract + ' temp.'}</b></span><span><i>Potencial</i><b>${p.pot}</b></span></span></div>
      <div class="mk-acts">${p.loan ? `<button class="btn small ghost" data-action="loan-return" data-id="${p.id}" ${isWindowOpen() ? '' : 'disabled'}>Devolver</button>` : `<button class="btn small ghost" data-action="renew-open" data-id="${p.id}" ${isWindowOpen() ? '' : 'disabled'}>Renovar</button><button class="btn small ghost" data-action="loan-out-open" data-id="${p.id}" ${isWindowOpen() && S.squad.length > 15 ? '' : 'disabled'}>Emprestar</button><button class="btn small" data-action="sell-confirm" data-id="${p.id}" ${S.squad.length > 14 && isWindowOpen() ? '' : 'disabled'}>Vender</button>`}</div>
    </div>`).join('')}</div>`;
  }
  return `${head('Mercado', `Mercado mundial · ${S.market.length} jogadores listados · busque qualquer jogador do mundo · caixa: <b class="gold">${money(S.cash)}</b> · elenco: ${S.squad.length}/80 · folha: ${money(wageBill())}/sem`)}
    ${win}${marketTip}${tabs}${body}`;
}
function renderOffers() {
  cleanOffers();
  const list = S.offers.slice().sort((a, b) => b.amount - a.amount);
  const body = list.length ? `<div class="sq-grid">${list.map((o) => {
    const p = findSquadPlayer(o.pid); if (!p) return '';
    const b = S.teams[o.buyerIdx];
    const diff = o.amount - p.value;
    return `<div class="card" style="padding:.55rem .65rem;cursor:default;display:block">
      <div class="row">
        <span class="ov ${ovClass(p.ovr)}">${p.ovr}</span>
        <div style="flex:1;min-width:0"><div class="strong">${esc(p.name)}</div><div class="small muted"><span class="pos ${p.pos}">${p.pos}</span> ${p.age} anos · mercado ${money(p.value)}${S.lineup.includes(p.id) ? ' · Titular' : ''} · ${money(p.wage)}/sem</div></div>
        <div class="right"><div class="val gold">${money(o.amount)}</div><div class="small muted">${diff >= 0 ? '+' : ''}${money(diff)} vs mercado</div></div>
      </div>
      <div class="row" style="margin-top:.4rem">
        <span class="crest" style="width:1.35rem;height:1.35rem;font-size:.44rem;${crestStyle(b.name,b.c1,b.c2)}">${esc(b.abbr)}</span>
        <span class="grow"><span class="small">Proposta de <b>${esc(b.name)}</b> (força ${b.strength})</span></span>
        <span class="tag warn">expira na semana ${o.expires + 1}</span>
      </div>
      <div class="row wrap" style="margin-top:.4rem;justify-content:flex-end">
        <button class="btn small ghost" data-action="offer-reject" data-id="${o.id}">Recusar</button>
        <button class="btn small primary" data-action="offer-accept" data-id="${o.id}">Aceitar venda</button>
      </div>
    </div>`;
  }).join('')}</div>` : '<div class="card"><div class="small muted">Nenhuma proposta agora. Outros clubes costumam fazer ofertas depois das partidas — jogadores bons, jovens e na lista de vendas chamam mais atenção.</div></div>';
  return `${head('Propostas', `${S.offers.length} ${S.offers.length === 1 ? 'proposta esperando' : 'propostas esperando'} resposta · elenco: ${S.squad.length}/80`)}
    <div class="card" style="margin-bottom:.5rem;border-color:rgba(90,170,255,.35)"><div class="row" style="align-items:center;gap:.5rem"><span style="font-size:1.2rem">💡</span><div><div class="strong" style="font-size:.85rem">Dica de propostas</div><div class="small muted">Venda jogadores que não fazem parte do time titular para reduzir a folha salarial. Negocie valores acima do mercado. Propostas expiram em 2 semanas.</div></div></div></div>
    ${body}
    <p class="small muted" style="margin-top:.5rem">Aceitar a proposta vende o jogador na hora: o dinheiro entra no caixa, o salário sai da folha e o comprador fica mais forte. Recusar pode deixar o jogador um pouco desanimado. Propostas expiram depois de 2 semanas.</p>`;
}

// ===== Comissão e obras =====
function renderStaff() {
  const cur = S.staff || {};
  const synVal = staffSynergyBonus();
  const synRing = Math.max(0, Math.min(100, Math.round((synVal - 0.85) / 0.4 * 100)));
  const smo = Math.round(S.staffMorale == null ? 65 : S.staffMorale);
  const praised = S.staffTalkRound === S.round;
  const cands = (S.staffMarket || []).filter((c) => c.role === ui.staffRole).sort((a, b) => b.quality - a.quality);
  const roleCards = STAFF_KEYS.map((k) => {
    const s = cur[k];
    return `<div class="card staff-card" style="padding:.5rem .6rem"><div class="row"><span class="staff-ico">${iconOrEmoji(STAFF_ROLES[k].icon)}</span><div class="grow"><div class="strong">${STAFF_ROLES[k].label}</div><div class="small muted">${esc(STAFF_ROLES[k].desc)}</div></div></div>
      ${s ? `<div class="row" style="margin-top:.3rem"><span class="grow"><b>${esc(s.name)}</b> · <span class="gold">${stars(s.quality)}</span> ${s.quality} · ${money(s.wage)}/sem</span><button class="btn small ghost" data-action="staff-fire" data-id="${k}">Dispensar</button></div>` : '<div class="row" style="margin-top:.3rem"><span class="grow small" style="color:#ff9a9a">Cargo vago — qualidade 40</span><button class="btn small ghost" data-action="staff-tab" data-id="' + k + '">Contratar</button></div>'}
      <div class="train-progress" style="margin-top:.3rem"><i style="width:${s ? s.quality : 40}%;background:${s ? 'linear-gradient(90deg,#2dd4a0,#f5c542)' : 'rgba(255,255,255,.25)'}"></i></div></div>`;
  }).join('');
  const facCards = FAC_KEYS.map((k) => {
    const lv = facLevel(k);
    const def = FAC[k];
    const cost = lv < 5 ? def.cost[lv] : 0;
    const building = S.works && S.works.key === k;
    const effTxt = k === 'stadium' ? `Bilheteria em casa: ${money(stadiumIncome(lv))}/jogo · ${lv * 10} mil lugares` : k === 'training' ? `Bônus de evolução nos treinos: +${(0.85 + lv * 0.05).toFixed(2).replace('.', ',')}x` : k === 'medical' ? `Recuperação e prevenção de lesões (DM nível ${lv})` : `Base: ${Math.min(5, Math.max(2, 2 + Math.floor(lv / 2)))} jovens por temporada, potencial melhor com nível alto`;
    return `<div class="card staff-card ${building ? 'is-building' : ''}" style="padding:.5rem .6rem"><div class="row"><span class="staff-ico ${building ? 'sfc-hammer' : ''}">${iconOrEmoji(def.icon)}</span><div class="grow"><div class="strong">${def.label}</div><div class="small muted">${def.desc}</div></div><span class="gold stars" style="letter-spacing:.06em">${'★'.repeat(lv)}${'☆'.repeat(5 - lv)}</span></div>
      <div class="fac-pips">${[1, 2, 3, 4, 5].map((n) => `<i class="${building && n === S.works.level ? 'building' : n <= lv ? 'on' : ''}"></i>`).join('')}</div>
      ${building ? '<div class="obra-bar"><i></i></div>' : ''}
      <div class="small" style="margin-top:.25rem">${effTxt}</div>
      <div class="row" style="margin-top:.3rem"><span class="grow small muted">${building ? `<span class="sfc-blink">🏗️</span> Obra em andamento para o nível ${S.works.level} — pronta na semana ${S.works.ready + 1}.` : lv >= 5 ? 'Nível máximo.' : `Próximo nível: ${money(cost)} · manutenção +${money(80000)}/sem`}</span>${!building && lv < 5 ? `<button class="btn small ${S.cash >= cost && !S.works ? 'primary' : ''}" data-action="fac-upgrade" data-id="${k}" ${S.cash < cost || S.works ? 'disabled' : ''}>${S.works ? 'Obra em andamento' : S.cash < cost ? 'Caixa insuficiente' : 'Melhorar'}</button>` : ''}</div></div>`;
  }).join('');
  return `${head('Comissão e obras', `Comissão: ${money(staffWage())}/sem · manutenção: ${money(upkeepCost())}/sem · caixa ${money(S.cash)}`)}
    <div class="card" style="margin-bottom:.5rem;border-color:rgba(90,170,255,.35)"><div class="row" style="align-items:center;gap:.5rem"><span style="font-size:1.2rem">💡</span><div><div class="strong" style="font-size:.85rem">Dica de comissão</div><div class="small muted">Contrate profissionais de qualidade para melhorar treinos e recuperação. Elogie a comissão regularmente para manter a moral alta. Invista em obras para melhorar as instalações.</div></div></div></div>
    <div class="grid cols-2">
      <div class="stack">
        <div class="card syn-card" style="padding:.5rem .6rem"><div class="row"><span class="staff-ico">🤝</span><div class="grow"><div class="strong">Sinergia da comissão</div><div class="small muted">Quanto mais cargos preenchidos e mais qualidade, maior o bônus de treino, recuperação e desenvolvimento.</div></div><div class="syn-ring" style="--p:${synRing}"><b>${Math.round(synVal * 100)}%</b></div></div><div class="row" style="margin-top:.3rem"><span class="bar shimmer" style="flex:1"><i style="width:${synRing}%;background:#46e0a1"></i></span></div><div class="small muted" style="margin-top:.2rem">Cargos preenchidos: ${STAFF_KEYS.filter((k) => S.staff && S.staff[k]).length}/${STAFF_KEYS.length}.</div></div>
        <div class="card morale-card" style="padding:.5rem .6rem"><div class="row"><span class="staff-ico">🧑‍💼</span><div class="grow"><div class="strong">Clima da comissão · ${staffMoraleLabel(smo)} (${smo}%)</div><div class="small muted">O clima afeta a sinergia e o ganho de treino. Elogios e bônus melhoram o clima; cobranças pesadas e resultados ruins pioram.</div><div class="train-progress" style="margin-top:.3rem"><i style="width:${smo}%;background:${smo >= 65 ? 'linear-gradient(90deg,#2dd4a0,#f5c542)' : 'linear-gradient(90deg,#ff9a9a,#ffd23f)'}"></i></div></div></div><div class="row wrap" style="gap:.3rem;margin-top:.35rem"><button class="btn small ghost" data-action="staff-praise" ${praised ? 'disabled' : ''}>${praised ? '✓ Comissão elogiada esta semana' : '👏 Elogiar comissão'}</button><button class="btn small ghost" data-action="staff-bonus" ${praised ? 'disabled' : ''}>💵 Bônus (${money(staffWage())})</button></div></div>
        <div class="section-title" style="margin-top:0">Sua comissão técnica</div>
        ${roleCards}
        <div class="card">
          <h3>Contratar · ${STAFF_ROLES[ui.staffRole].label}</h3>
          <div class="chips" style="margin-bottom:.4rem">${STAFF_KEYS.map((k) => `<button class="chip sm ${ui.staffRole === k ? 'on' : ''}" data-action="staff-tab" data-id="${k}">${iconOrEmoji(STAFF_ROLES[k].icon)} ${STAFF_ROLES[k].label}</button>`).join('')}</div>
          <div class="stack" style="gap:.3rem">${cands.length ? cands.map((c) => `<div class="lrow"><span class="grow"><b>${esc(c.name)}</b> <span class="gold">${stars(c.quality)}</span> ${c.quality}<div class="small muted">${money(c.wage)}/sem · contratação ${money(staffSignCost(c.quality))}</div><div class="train-progress" style="margin-top:.2rem"><i style="width:${c.quality}%"></i></div></span><button class="btn small primary" data-action="staff-hire" data-id="${c.id}" ${S.cash < staffSignCost(c.quality) ? 'disabled' : ''}>Contratar</button></div>`).join('') : '<div class="small muted">Nenhum candidato disponível neste cargo. Novos profissionais aparecem a cada temporada.</div>'}</div>
          <div class="small muted" style="margin-top:.35rem">Contratar custa 4 semanas de salário adiantadas e o salário entra na folha semanal. Demitir paga multa de 4 semanas de salário.</div>
        </div>
      </div>
      <div class="stack">
        <div class="section-title" style="margin-top:0">Instalações do clube</div>
        ${facCards}
        <div class="card"><h3>Como a comissão atua</h3><div class="small muted" style="line-height:1.45">Auxiliar técnico: acelera a evolução dos atributos e o entrosamento no treino. Preparador físico: melhora a recuperação de condição e reduz o desgaste. Equipe médica: recupera lesões mais rápido e reduz o risco de novas lesões. Observador: define o nível de detalhe do relatório do adversário (acima de 70 revela a escalação provável e os pontos fracos).</div></div>
      </div>
    </div>`;
}

// ===== Meu clube e finanças =====
function ledgerLabel(cat) { return { receita: 'Receita', salario: 'Salários', manutencao: 'Manutenção', premio: 'Premiação', transferencia: 'Transferências', comissao: 'Comissão técnica', obra: 'Obras', outros: 'Outros' }[cat] || 'Outros'; }
function renderClub() {
  const u = myClub();
  const wage = wageBill();
  const homeInc = roundIncome(true), awayInc = roundIncome(false);
  const upk = upkeepCost();
  const homeBal = homeInc - wage - upk - bankInterest(), awayBal = awayInc - wage - upk - bankInterest();
  const led = (S.finance && S.finance.ledger) || [];
  const shown = ui.ledgerAll ? led : led.slice(0, 14);
  const sumIn = led.filter((x) => x.amount > 0).reduce((a, x) => a + x.amount, 0);
  const sumOut = led.filter((x) => x.amount < 0).reduce((a, x) => a + x.amount, 0);
  const boardTxt = S.board >= 75 ? 'A diretoria está muito satisfeita com o trabalho.' : S.board >= 50 ? 'A diretoria acompanha com confiança.' : S.board >= 32 ? 'A diretoria cobra melhores resultados.' : 'A diretoria está insatisfeita e cobra reação imediata.';
  return `${head('Meu clube', `Finanças, diretoria e estrutura · ${esc(u.name)}`)}
    <div class="card" style="margin-bottom:.5rem;border-color:rgba(90,170,255,.35)"><div class="row" style="align-items:center;gap:.5rem"><span style="font-size:1.2rem">💡</span><div><div class="strong" style="font-size:.85rem">Dica de clube</div><div class="small muted">Acompanhe a confiança da diretoria, a receita e as despesas. Cumpra os objetivos da diretoria para manter o emprego. Invista em obras para melhorar o clube.</div></div></div></div>
    <div class="grid cols-2">
      <div class="stack">
        ${(() => { const th = S.history || []; const lt = th.filter((h) => h.club === u.name && h.leaguePos === 1); const ct = th.filter((h) => h.club === u.name && h.cupResult === 'Campeão'); return `<div class="card trophy-card"><h3>🏆 Sala de troféus</h3><div class="trophy-row"><div class="trophy"><span class="tr-ico">🏆</span><b>${lt.length}</b><span>Liga</span></div><div class="trophy"><span class="tr-ico">🏅</span><b>${ct.length}</b><span>Copa</span></div><div class="trophy"><span class="tr-ico">📜</span><b>${th.length}</b><span>Temporadas</span></div></div>${(lt.length || ct.length) ? `<div class="small muted" style="margin-top:.3rem">${lt.slice(0, 5).map((h) => 'Liga T' + h.season).concat(ct.slice(0, 5).map((h) => 'Copa T' + h.season)).join(' · ')}</div>` : '<div class="small muted" style="margin-top:.3rem">Os títulos conquistados pelo clube aparecem aqui.</div>'}</div>`; })()}
        ${(() => { const top = S.squad.slice().sort((a, b) => b.ovr - a.ovr)[0]; if (!top) return ''; return `<div class="card" style="margin-bottom:.5rem;border-color:rgba(255,210,63,.35)"><div class="row" style="align-items:center;gap:.6rem"><span style="font-size:1.5rem">⭐</span><div style="flex:1"><div class="strong" style="font-size:.85rem">Melhor do elenco: ${esc(top.name)}</div><div class="small muted">${top.pos} · OVR ${top.ovr} · ${top.goals || 0} gols · ${top.apps || 0} jogos</div></div><span class="ov ${ovClass(top.ovr)}" style="font-size:1.1rem">${top.ovr}</span></div></div>`; })()}
        <div class="card">
          <h3>Finanças</h3>
          <div class="tiles">
            <div class="tile"><div class="k">Caixa</div><div class="v ${S.cash < 0 ? 'red' : 'gold'}">${money(S.cash)}</div></div>
            <div class="tile"><div class="k">Folha semanal</div><div class="v">${money(wage)}</div><div class="s">jogadores ${money(squadWage())} + comissão ${money(staffWage())}</div></div>
          </div>
          <div class="stack" style="margin-top:.5rem;gap:.25rem">
            <div class="lrow"><span class="grow"><span class="nm">Patrocínio por semana</span></span><span class="gold">+ ${money(sponsorWeeklyTotal())}</span></div>
            <div class="lrow"><span class="grow"><span class="nm">Bilheteria em casa (estádio nível ${S.stadium})</span></span><span class="gold">+ ${money(stadiumIncome(S.stadium))}</span></div>
            <div class="lrow"><span class="grow"><span class="nm">Cota de jogo fora de casa</span></span><span class="gold">+ ${money(250000)}</span></div>
            <div class="lrow"><span class="grow"><span class="nm">Folha salarial (jogadores + comissão)</span></span><span class="red">- ${money(wage)}</span></div>
            <div class="lrow"><span class="grow"><span class="nm">Manutenção (estádio, CT, DM e base)</span></span><span class="red">- ${money(upk)}</span></div>
            <div class="lrow me"><span class="grow"><span class="nm">Saldo semanal com jogo em casa</span></span><span class="${homeBal >= 0 ? 'gold' : 'red'} strong">${homeBal >= 0 ? '+' : ''} ${money(homeBal)}</span></div>
            <div class="lrow"><span class="grow"><span class="nm">Saldo semanal com jogo fora</span></span><span class="${awayBal >= 0 ? 'gold' : 'red'} strong">${awayBal >= 0 ? '+' : ''} ${money(awayBal)}</span></div>
            <div class="lrow"><span class="grow"><span class="nm">Projeção para o restante da temporada (${Math.max(0, S.schedule.length - S.round)} semanas, metade em casa)</span></span><span class="${(homeBal + awayBal) >= 0 ? 'gold' : 'red'}">${money(Math.round((homeBal + awayBal) / 2 * Math.max(0, S.schedule.length - S.round)))}</span></div>
          </div>
          <div class="small muted" style="margin-top:.35rem">A folha, a manutenção e a receita (patrocínio + bilheteria ou cota) são lançadas no extrato depois de cada partida. Se o saldo ficar negativo por muito tempo, a diretoria perde confiança.</div>
        </div>
        <div class="card">
          <h3>Banco e empréstimos</h3>
          <div class="tiles" style="margin-bottom:.5rem">
            <div class="tile"><div class="k">Dívida atual</div><div class="v ${S.bankLoan > 0 ? 'red' : ''}">${money(S.bankLoan || 0)}</div><div class="s">Juros: 2% por semana</div></div>
            <div class="tile"><div class="k">Patrocínio</div><div class="v gold">${money(sponsorWeeklyTotal())}/sem</div><div class="s">${SPONSOR_SLOT_KEYS.filter((k) => S.sponsors && S.sponsors[k]).length} de 3 contratos ativos</div></div>
          </div>
          <div class="section-title" style="margin-top:.5rem">Preço do ingresso</div>
          <div class="small muted" style="margin-bottom:.35rem">Preço atual: ${S.ticketPrice || 100}% do padrão. Afeta a bilheteria em casa.</div>
          <div class="chips" style="margin-bottom:.4rem">
            <button class="chip sm ${(S.ticketPrice || 100) === 80 ? 'on' : ''}" data-action="ticket-price" data-id="80">Popular (80%)</button>
            <button class="chip sm ${(S.ticketPrice || 100) === 100 ? 'on' : ''}" data-action="ticket-price" data-id="100">Padrão (100%)</button>
            <button class="chip sm ${(S.ticketPrice || 100) === 120 ? 'on' : ''}" data-action="ticket-price" data-id="120">Premium (120%)</button>
            <button class="chip sm ${(S.ticketPrice || 100) === 150 ? 'on' : ''}" data-action="ticket-price" data-id="150">VIP (150%)</button>
          </div>
          <div class="row wrap" style="gap:.3rem;margin-bottom:.4rem">
            <button class="btn small primary" data-action="bank-borrow" data-id="5000000">Pegar R$ 5M</button>
            <button class="btn small primary" data-action="bank-borrow" data-id="10000000">Pegar R$ 10M</button>
            <button class="btn small ghost" data-action="bank-repay" ${S.bankLoan > 0 ? '' : 'disabled'}>Pagar dívida</button>
          </div>
          <div class="small muted" style="margin-top:.25rem">Empréstimos do banco: 2% de juros por semana, cobrados uma única vez do caixa e já incluídos no saldo semanal. Limite de crédito pela receita do clube: ${money(bankLimit())}.</div>
          <div class="section-title" style="margin-top:.5rem">Patrocínio e torcida</div>
          <div class="small muted" style="margin-bottom:.35rem">${SPONSOR_SLOT_KEYS.some((k) => S.sponsors[k]) ? 'Contratos ativos: ' + SPONSOR_SLOT_KEYS.filter((k) => S.sponsors[k]).map((k) => esc(S.sponsors[k].name) + ' (' + SPONSOR_SLOTS[k].label.toLowerCase() + ', ' + Math.max(0, S.sponsors[k].weeksLeft) + ' sem)').join(' · ') : 'Nenhum contrato de patrocínio ativo.'}</div>
          <div class="row wrap" style="gap:.3rem">
            <button class="btn small ghost" data-action="go" data-screen="sponsors">🤝 Abrir Central de Patrocínios</button>
            <button class="btn small ghost" data-action="go" data-screen="fans">🎟️ Torcida e sócios</button>
          </div>
        </div>
        <div class="card">
          <h3>Extrato</h3>
          <div class="row small muted" style="margin-bottom:.25rem"><span class="grow">Entradas: <b class="gold">+ ${money(sumIn)}</b> · Saídas: <b style="color:#ff8a8a">- ${money(Math.abs(sumOut))}</b></span></div>
          <div class="ledger">${shown.length ? shown.map((x) => `<div class="lrow"><span class="grow"><span class="nm">${esc(x.label)}</span><span class="small muted" style="display:block">Temporada ${x.s} · Semana ${x.w + 1} · ${ledgerLabel(x.cat)}</span></span><span class="${x.amount >= 0 ? 'gold' : 'red'} strong">${x.amount >= 0 ? '+' : '-'} ${money(Math.abs(x.amount))}</span></div>`).join('') : '<div class="small muted">Nenhuma movimentação ainda. Jogue uma partida para ver receitas e despesas aqui.</div>'}</div>
          ${led.length > 14 ? `<button class="btn small ghost" style="margin-top:.35rem" data-action="ledger-toggle">${ui.ledgerAll ? 'Mostrar menos' : `Ver todas as ${led.length} movimentações`}</button>` : ''}
        </div>
      </div>
      <div class="stack">
        <div class="card">
          <h3>Diretoria</h3>
          <div class="small muted">Objetivo da temporada: <b class="gold">${esc(objectiveText())}</b></div>
          <div class="row" style="margin-top:.35rem"><span class="bar" style="flex:1"><i style="width:${S.board}%;background:${condColor(S.board)}"></i></span><b>${Math.round(S.board)}%</b></div>
          <div class="small muted" style="margin-top:.3rem">${boardTxt}</div>
          <div class="small muted" style="margin-top:.3rem">A avaliação final acontece no fim da temporada e considera a posição no campeonato, a Copa, as finanças e o objetivo. A confiança também oscila a cada rodada (vitórias sobem, derrotas pesam mais contra times fracos).</div>
        </div>
        <div class="card">
          <h3>Estádio e obras</h3>
          <div class="row"><div style="font-size:1.15rem;letter-spacing:.08em;color:#ffd23f">${'★'.repeat(S.stadium)}${'☆'.repeat(5 - S.stadium)}</div><span class="small muted">Nível ${S.stadium} de 5 · ${S.stadium * 10} mil lugares</span></div>
          ${S.works ? `<div class="alert blue" style="margin-top:.4rem"><span class="ai">🏗️</span><span class="grow">${FAC[S.works.key].label} nível ${S.works.level} — pronta na semana ${S.works.ready + 1}.</span></div>` : ''}
          <div class="stack" style="gap:.25rem;margin-top:.4rem">${FAC_KEYS.map((k) => { const lv = facLevel(k); const c = lv < 5 ? FAC[k].cost[lv] : 0; return `<div class="lrow"><span class="grow"><span class="nm">${iconOrEmoji(FAC[k].icon)} ${FAC[k].label} · nível ${lv}/5</span></span><button class="btn small ghost" data-action="fac-upgrade" data-id="${k}" ${lv >= 5 || S.works || S.cash < c ? 'disabled' : ''}>${lv >= 5 ? 'Máximo' : `Melhorar ${money(c)}`}</button></div>`; }).join('')}</div>
          <button class="btn small ghost" style="margin-top:.4rem" data-action="go" data-screen="staff">Comissão técnica e detalhes →</button>
        </div>
        <div class="card">
          <h3>Informações do clube</h3>
          ${statLine(`Força do elenco: ${myClub().strength}`, 'Nível do time')}
          ${statLine(`${S.squad.length} atletas · ${S.squad.reduce((a, p) => a + p.age, 0) / Math.max(1, S.squad.length) < 25 ? 'elenco jovem' : 'elenco experiente'}`, 'Elenco')}
          ${statLine(`${money(squadWage())} · comissão ${money(staffWage())}`, 'Folha por categoria')}
          ${statLine(`${S.history.length} ${plural(S.history.length, 'temporada concluída', 'temporadas concluídas')}`, 'Histórico')}
        </div>
      </div>
    </div>`;
}

// ===== Carreira =====
function metasSectionHTML() {
  ensureMetaState();
  const ctx = metaContext();
  const card = (m) => {
    const st = metaStatus(m, ctx);
    const pct = Math.round(100 * Math.min(st.prog, m.target) / m.target);
    const cl = S.metas.claimed[st.key];
    const tag = cl ? `<span class="tag">✓ Resgatada${cl.season ? ' · T' + cl.season : ''}</span>` : st.done ? '<span class="tag" style="color:#ffd23f;border-color:#ffd23f">Pronta</span>' : '';
    const btn = st.claimable ? `<button class="btn small primary" data-action="meta-claim" data-id="${st.key}">Resgatar</button>` : '';
    return `<div class="card" style="padding:.5rem .6rem;opacity:${cl ? .65 : 1}"><div class="row"><span style="font-size:1.05rem">${iconOrEmoji(m.icon)}</span><div class="grow"><div class="strong">${m.name}</div><div class="small muted">${m.desc}</div></div>${tag}</div><div class="row" style="margin-top:.3rem;gap:.4rem"><span class="bar" style="flex:1;display:block"><i style="width:${pct}%;background:${st.done ? '#46e0a1' : '#ffd23f'}"></i></span><span class="small"><b>${Math.min(st.prog, m.target)}/${m.target}</b></span>${btn}</div><div class="small" style="margin-top:.25rem">Recompensa: <b class="gold">${metaRewardText(m.reward)}</b></div></div>`;
  };
  const season = METAS.filter((m) => m.scope === 'season');
  const career = METAS.filter((m) => m.scope === 'career');
  const ready = season.concat(career).filter((m) => metaStatus(m, ctx).claimable).length;
  return `<div class="section-title">Metas extras de carreira${ready ? ` · <span class="gold">${ready} pronta(s) para resgatar</span>` : ''}</div>
    <div class="small muted" style="margin-bottom:.35rem">Objetivos opcionais além da meta da diretoria. Ao cumprir, resgate a recompensa: dinheiro entra no caixa (extrato), a reputação sobe e a confiança da diretoria aumenta. As metas de temporada valem para a temporada ${S.season}; as de carreira valem para sempre. Meta de temporada não resgatada é paga automaticamente no fim da temporada.</div>
    <div class="small" style="margin:.25rem 0">Temporada ${S.season}</div>
    <div class="grid cols-2" style="margin-bottom:.5rem">${season.map(card).join('')}</div>
    <div class="small" style="margin:.25rem 0">Carreira</div>
    <div class="grid cols-2" style="margin-bottom:.5rem">${career.map(card).join('')}</div>`;
}
function renderCareer() {
  const r = S.coachRecord || {};
  const clubs = r.clubs || [];
  const offers = S.jobOffers || [];
  let offerHtml = '';
  if (offers.length && S.seasonOver) {
    offerHtml = offers.map((o, i) => {
      const t = S.teams[o.teamIdx]; if (!t) return '';
      return `<div class="card" style="padding:.5rem .6rem"><div class="row"><span class="crest big" style="${crestStyle(t.name,t.c1,t.c2)}">${esc(t.abbr)}</span><div class="grow"><div class="strong">${esc(t.name)}</div><div class="small muted">Força do elenco: ${t.strength} · posição no último campeonato: ${sortedTable().findIndex((s) => s.team === t) + 1}º${o.reason === 'sacked' ? ' · clube disposto a te dar uma nova chance' : ''}</div></div><div class="row" style="gap:.25rem"><button class="btn small ghost" data-action="job-decline" data-v="${i}">Recusar</button><button class="btn small primary" data-action="job-accept" data-v="${i}">Aceitar e mudar de clube</button></div></div><div class="small muted" style="margin-top:.3rem">Ao aceitar: você assume o ${esc(t.name)} com elenco, caixa e estrutura do clube. Seu histórico, títulos, reputação e conquistas são mantidos. O ${esc(myClub().name)} passa a ser comandado por outro treinador.</div></div>`;
    }).join('');
  }
  const hist = (S.history || []).map((h) => `<div class="lrow"><span class="pill-score">T${h.season}</span><span class="grow"><span class="nm">${esc(h.club)} · ${h.leaguePos}º lugar (${h.leaguePts} pts)${h.met ? ' ✓' : ' ✗'} · ${esc(h.cupResult)}</span><span class="small muted" style="display:block">Campeão: ${esc(h.champion)} · Copa: ${esc(h.cupChampion)} · Artilheiro do time: ${esc(h.topScorer)} · Caixa: ${money(h.cash)} · Confiança ${Math.round(h.boardStart)}% → ${Math.round(h.boardEnd)}% · Reputação ${Math.round(h.repStart)} → ${Math.round(h.repEnd)}</span></span><span class="tag ${h.met ? '' : 'red'}">${h.met ? 'Meta cumprida' : 'Meta não cumprida'}</span></div>`).join('');
  return `${head('Carreira do técnico', `${esc(S.coach)}, ${S.coachAge || 38} anos · ${esc(myClub().name)} · ${esc(DIFFS[S.difficulty].label)}`)}
    <div class="card" style="margin-bottom:.5rem;border-color:rgba(90,170,255,.35)"><div class="row" style="align-items:center;gap:.5rem"><span style="font-size:1.2rem">💡</span><div><div class="strong" style="font-size:.85rem">Dica de carreira</div><div class="small muted">Seu técnico evolui com XP ganho em partidas. Cumpra objetivos da diretoria para manter o emprego. Se for demitido, procure outro clube para continuar a carreira.</div></div></div></div>
    ${S.sacked ? `<div class="alert red" style="margin-bottom:.5rem"><span class="ai">🚪</span><span class="grow">Você foi demitido do ${esc(myClub().name)}. ${offers.length ? 'Aceite uma proposta abaixo para continuar a carreira.' : 'Nenhum clube fez proposta ainda. Use o botão Procurar clube para oferecer o seu trabalho aos clubes.'}</span>${offers.length ? '' : '<button class="btn small gold" data-action="job-search">Procurar clube</button>'}</div>` : ''}
    ${offerHtml ? `<div class="section-title" style="margin-top:0">Propostas de outros clubes</div><div class="stack" style="margin-bottom:.5rem">${offerHtml}</div>` : ''}
    <div class="card" style="margin-bottom:.5rem">
      <h3>Perfil do técnico · nível ${S.coachLevel || 1} de 200</h3>
      <div class="row wrap" style="gap:.6rem;align-items:center">
        <div style="flex:1;min-width:12rem">
          <div class="small muted">XP: ${S.coachXp || 0} / ${coachLevelReq(S.coachLevel || 1)} · faltam ${Math.max(0, coachLevelReq(S.coachLevel || 1) - (S.coachXp || 0))} XP</div>
          <div class="bar" style="margin-top:.25rem"><i style="width:${Math.round(((S.coachXp || 0) / Math.max(1, coachLevelReq(S.coachLevel || 1))) * 100)}%"></i></div>
        </div>
        <div class="tile" style="min-width:8rem"><div class="k">Pontos disponíveis</div><div class="v gold">${S.coachPoints || 0}</div></div>
      </div>
      <div class="tiles" style="margin-top:.45rem">${SKILL_BRANCHES.map((b) => `<div class="tile"><div class="k">${esc(b.name)}</div><div class="v">${coachSkillLevel(b.key)}/5</div></div>`).join('')}</div>
      <div class="row wrap" style="margin-top:.45rem;gap:.35rem"><button class="btn small primary" data-action="go" data-screen="skills">Abrir árvore de habilidades →</button><span class="small muted">Reputação no futebol: <b class="gold">${S.rep}</b>/100 (informação separada).</span></div>
      <div class="small muted" style="margin-top:.25rem">Pontos de habilidade: +1 por nível, +1 por meta extra cumprida, +3 por top 3 da temporada. O objetivo da diretoria não dá ponto de habilidade.</div>
    </div>
    ${metasSectionHTML()}
    <div class="grid cols-2">
      <div class="stack">
        <div class="card">
          <h3>Perfil e reputação</h3>
          <div class="small muted">Reputação do técnico no futebol: <b class="gold">${S.rep}</b> de 100</div>
          <div class="bar" style="margin-top:.3rem"><i style="width:${S.rep}%;background:${condColor(S.rep)}"></i></div>
          <div class="small muted" style="margin-top:.3rem">A reputação cresce com bons resultados, títulos e objetivos cumpridos. Clubes maiores só fazem propostas quando a sua reputação é suficiente para o tamanho deles.</div>
          <div class="tiles" style="margin-top:.5rem">
            <div class="tile"><div class="k">Divisão</div><div class="v">${S.division === 2 ? 'Série B' : 'Série A'}</div></div>
            <div class="tile"><div class="k">Temporadas</div><div class="v">${r.seasons || 0}</div></div>
            <div class="tile"><div class="k">Jogos</div><div class="v">${r.matches || 0}</div></div>
            <div class="tile"><div class="k">V/E/D</div><div class="v" style="font-size:.85rem">${r.w || 0}/${r.d || 0}/${r.l || 0}</div></div>
            <div class="tile"><div class="k">Títulos</div><div class="v" style="font-size:.85rem">${r.leagueTitles || 0} liga · ${r.cupTitles || 0} copa</div></div>
            <div class="tile"><div class="k">Promessas</div><div class="v" style="font-size:.85rem">${(S.promiseStats && S.promiseStats.made) || 0} feitas · ${(S.promiseStats && S.promiseStats.kept) || 0} cumpridas · ${(S.promiseStats && S.promiseStats.broken) || 0} quebradas</div></div>
          </div>
        </div>
        <div class="card">
          <h3>Ranking de técnicos</h3>
          ${(() => {
            const list = aiCoachRanking();
            return `<div class="stack" style="gap:.25rem">${list.map((c, i) => `<div class="lrow ${c.isUser ? 'me' : ''}"><span class="strong" style="width:1.4rem">${i + 1}º</span><span class="grow"><span class="nm">${esc(c.name)}${c.isUser ? ' (você)' : ''}</span><span class="small muted" style="display:block">${esc(c.club)} · rep ${c.rep} · ${c.titles} título(s) · ${c.wins}V</span></span><span class="tag ${i === 0 ? '' : 'warn'}">${c.pts} pts</span></div>`).join('')}</div>`;
          })()}
        </div>
        <div class="card">
          <h3>Desafios da carreira</h3>
          ${(() => { updateChallengeProgress(); return (S.challenges || []).map((ch) => `<div class="lrow ${ch.done ? 'me' : ''}"><span class="grow"><span class="nm">${iconOrEmoji(ch.icon || 'target')} ${esc(ch.name)}</span><span class="small muted" style="display:block">${esc(ch.desc)} · ${ch.progress || 0}/${ch.target}</span></span>${ch.claimed ? '<span class="tag">Resgatado</span>' : ch.done ? `<button class="btn small primary" data-action="challenge-claim" data-id="${ch.id}">Resgatar</button>` : '<span class="tag warn">Em andamento</span>'}</div>`).join(''); })()}
        </div>
        <div class="card">
          <h3>Clubes treinados</h3>
          ${clubs.length ? clubs.map((c) => `<div class="lrow"><span class="grow"><span class="nm">${esc(c.name)}</span></span><span class="small muted">${c.from} – ${c.to == null ? 'atual' : c.to}</span></div>`).join('') : '<div class="small muted">Sem clubes registrados.</div>'}
          <div class="small muted" style="margin-top:.35rem">Objetivo atual da diretoria: <b class="gold">${esc(objectiveText())}</b> · confiança ${Math.round(S.board)}%.</div>
        </div>
        <div class="card">
          <h3>Conquistas</h3>
          <div class="grid cols-2 ach-grid" style="gap:.3rem">${ACHS.map((a) => { const got = (S.ach || []).find((x) => x.id === a.id); return `<div class="lrow" style="opacity:${got ? 1 : .55}"><span class="grow"><span class="nm">${got ? 'trophy' : '🔒'} ${a.label}</span><span class="small muted" style="display:block">${a.desc}${got ? ` · T${got.season} (${esc(got.club)})` : ''}</span></span></div>`; }).join('')}</div>
        </div>
      </div>
      <div class="stack">
        <div class="card">
          <h3>Histórico de temporadas</h3>
          ${(S.history || []).length ? `<div class="hist-chart">${S.history.slice().reverse().map((h) => `<div class="hc-col" title="T${h.season}: ${h.leaguePos}º lugar"><i style="height:${Math.max(12, 100 - (h.leaguePos - 1) * 7)}%"></i><span>T${h.season}</span></div>`).join('')}</div><div class="small muted" style="margin:.1rem 0 .3rem">Colunas mais altas = melhores posições no campeonato.</div>` : ''}
          ${hist ? `<div class="stack" style="gap:.3rem">${hist}</div>` : '<div class="small muted">Nenhuma temporada concluída ainda. O histórico aparece aqui depois da primeira temporada.</div>'}
        </div>
        <div class="card">
          <h3>Campeões anteriores</h3>
          ${hist ? `<div class="stack" style="gap:.2rem">${S.history.map((h) => `<div class="lrow"><span class="pill-score">T${h.season}</span><span class="grow"><span class="nm">🏆 ${esc(h.champion)}</span></span><span class="small muted">Copa: ${esc(h.cupChampion)}</span></div>`).join('')}</div>` : '<div class="small muted">Ainda sem campeões registrados nesta carreira.</div>'}
        </div>
      </div>
    </div>`;
}
function renderStats() {
  const cr = S.coachRecord || {};
  const led = (S.finance && S.finance.ledger) || [];
  const sumIn = led.filter((x) => x.amount > 0).reduce((a, x) => a + x.amount, 0);
  const sumOut = Math.abs(led.filter((x) => x.amount < 0).reduce((a, x) => a + x.amount, 0));
  const topScorers = Object.values(S.scorers.liga || {}).sort((a, b) => b.goals - a.goals).slice(0, 10);
  const topScorersCup = Object.values(S.scorers.copa || {}).sort((a, b) => b.goals - a.goals).slice(0, 5);
  const squadAvg = Math.round(S.squad.reduce((a, p) => a + p.ovr, 0) / Math.max(1, S.squad.length));
  const bestPlayer = S.squad.slice().sort((a, b) => b.ovr - a.ovr)[0];
  return `${head('Estatísticas da carreira', `${esc(S.coach)} · ${esc(myClub().name)} · Temporada ${S.season}`)}
    <div class="grid cols-2">
      <div class="stack">
        <div class="card">
          <h3>Carreira do técnico</h3>
          <div class="tiles">
            <div class="tile"><div class="k">Temporadas</div><div class="v">${cr.seasons || 0}</div></div>
            <div class="tile"><div class="k">Jogos</div><div class="v">${cr.matches || 0}</div></div>
            <div class="tile"><div class="k">Vitórias</div><div class="v">${cr.w || 0}</div></div>
            <div class="tile"><div class="k">Empates</div><div class="v">${cr.d || 0}</div></div>
            <div class="tile"><div class="k">Derrotas</div><div class="v">${cr.l || 0}</div></div>
            <div class="tile"><div class="k">Títulos liga</div><div class="v">${cr.leagueTitles || 0}</div></div>
            <div class="tile"><div class="k">Títulos copa</div><div class="v">${cr.cupTitles || 0}</div></div>
            <div class="tile"><div class="k">Reputação</div><div class="v">${S.rep}</div></div>
          </div>
        </div>
        <div class="card">
          <h3>Finanças</h3>
          <div class="tiles">
            <div class="tile"><div class="k">Caixa atual</div><div class="v ${S.cash < 0 ? 'red' : 'gold'}">${money(S.cash)}</div></div>
            <div class="tile"><div class="k">Total entradas</div><div class="v gold">${money(sumIn)}</div></div>
            <div class="tile"><div class="k">Total saídas</div><div class="v red">${money(sumOut)}</div></div>
            <div class="tile"><div class="k">Dívida</div><div class="v ${S.bankLoan > 0 ? 'red' : ''}">${money(S.bankLoan || 0)}</div></div>
            <div class="tile"><div class="k">Merchandising</div><div class="v">${money(S.merchRevenue || 0)}</div></div>
            <div class="tile"><div class="k">Felicidade torcida</div><div class="v">${S.fanHappiness || 0}%</div></div>
          </div>
        </div>
        <div class="card">
          <h3>Elenco</h3>
          <div class="tiles">
            <div class="tile"><div class="k">Jogadores</div><div class="v">${S.squad.length}</div></div>
            <div class="tile"><div class="k">Média geral</div><div class="v">${squadAvg}</div></div>
            <div class="tile"><div class="k">Melhor jogador</div><div class="v" style="font-size:.78rem">${bestPlayer ? esc(bestPlayer.name) + ' (' + bestPlayer.ovr + ')' : '-'}</div></div>
            <div class="tile"><div class="k">Favoritos</div><div class="v">${(S.favorites || []).length}</div></div>
          </div>
        </div>
        <div class="card">
          <h3>Recorde da carreira</h3>
          <div class="tiles">
            <div class="tile"><div class="k">Maior goleada</div><div class="v">${S.track && S.track.bestWin ? S.track.bestWin + ' gols' : '-'}</div></div>
            <div class="tile"><div class="k">Maior invencibilidade</div><div class="v">${S.track && S.track.bestUnbeaten ? S.track.bestUnbeaten + ' jogos' : '-'}</div></div>
            <div class="tile"><div class="k">Maior sequência de vitórias</div><div class="v">${S.track && S.track.bestStreak ? S.track.bestStreak + ' vitórias' : '-'}</div></div>
            <div class="tile"><div class="k">Melhor temporada</div><div class="v">${S.track && S.track.bestSeason ? 'T' + S.track.bestSeason : '-'}</div></div>
          </div>
        </div>
      </div>
      <div class="stack">
        <div class="card">
          <h3>Artilheiros da liga</h3>
          <div class="stack" style="gap:.25rem">${topScorers.length ? topScorers.map((s, i) => `<div class="lrow"><span class="grow"><span class="nm">${i + 1}. ${esc(s.name)}</span></span><span class="gold strong">${s.goals} gols</span></div>`).join('') : '<div class="small muted">Nenhum gol marcado ainda.</div>'}</div>
        </div>
        <div class="card">
          <h3>Artilheiros da copa</h3>
          <div class="stack" style="gap:.25rem">${topScorersCup.length ? topScorersCup.map((s, i) => `<div class="lrow"><span class="grow"><span class="nm">${i + 1}. ${esc(s.name)}</span></span><span class="gold strong">${s.goals} gols</span></div>`).join('') : '<div class="small muted">Nenhum gol marcado ainda.</div>'}</div>
        </div>
        <div class="card">
          <h3>Conquistas</h3>
          <div class="small muted">${(S.ach || []).length} conquistas desbloqueadas</div>
          <div class="stack" style="gap:.2rem;margin-top:.3rem">${(S.ach || []).slice(-5).map((a) => `<div class="lrow"><span class="grow"><span class="nm">🏆 ${esc((ACHS.find((x) => x.id === a.id) || {}).label || a.id)}</span><span class="small muted" style="display:block">Temporada ${a.season} · ${esc(a.club)}</span></span></div>`).join('')}</div>
        </div>
      </div>
    </div>`;
}
function renderSkills() {
  const lvl = S.coachLevel || 1;
  const xp = S.coachXp || 0;
  const req = lvl >= 200 ? 0 : coachLevelReq(lvl);
  const pct = req > 0 ? Math.round((xp / req) * 100) : 100;
  const branchesHtml = SKILL_BRANCHES.map((b) => {
    const lv = coachSkillLevel(b.key);
    const nodes = b.nodes.map((nm, i) => {
      const target = i + 1;
      const unlocked = lv >= target;
      const next = lv + 1 === target;
      const locked = target > lv + 1;
      const cls = unlocked ? 'chip on' : next ? 'chip' : 'chip';
      const style = unlocked ? 'background:#46e0a1;border-color:#6ff0bb;color:#052a1c;' : locked ? 'opacity:.45;' : '';
      const btn = (!unlocked && next) ? `<button class="btn small ${S.coachPoints >= target ? 'primary' : 'ghost'}" data-action="skill-buy" data-branch="${b.key}" data-level="${target}">Comprar (${target} pt${target > 1 ? 's' : ''})</button>` : (unlocked ? '<span class="tag">Desbloqueado</span>' : '<span class="small muted">Bloqueado</span>');
      return `<div class="lrow ${unlocked ? 'me' : ''}"><span class="pos" style="background:#1f4e79;color:#cfe2d7">${target}</span><span class="grow"><span class="nm">${esc(nm)}</span><span class="small muted" style="display:block">${unlocked ? 'Desbloqueado' : next ? 'Próxima etapa · custo ' + target + ' ' + plural(target, 'ponto', 'pontos') : 'Bloqueada até a etapa ' + (target - 1)}</span></span>${btn}</div>`;
    }).join('');
    return `<div class="card">
      <h3>${iconOrEmoji(b.icon)} ${esc(b.name)} · nível ${lv}/5</h3>
      <div class="small muted" style="margin-bottom:.35rem">${esc(b.effect(lv))}</div>
      <div class="bar sm" style="margin-bottom:.4rem"><i style="width:${lv * 20}%;background:#46e0a1"></i></div>
      <div class="stack" style="gap:.28rem">${nodes}</div>
    </div>`;
  }).join('');
  const summary = SKILL_BRANCHES.map((b) => `<div class="tile"><div class="k">${esc(b.name)}</div><div class="v">${coachSkillLevel(b.key)}/5</div><div class="s">${esc(b.effect(coachSkillLevel(b.key)))}</div></div>`).join('');
  return `${head('Atributos do técnico', `${esc(S.coach)} · ${esc(myClub().name)} · nível ${lvl} de 200`)}
    <div class="card" style="margin-bottom:.5rem;border-color:rgba(90,170,255,.35)"><div class="row" style="align-items:center;gap:.5rem"><span style="font-size:1.2rem">💡</span><div><div class="strong" style="font-size:.85rem">Dica de atributos</div><div class="small muted">Ganhe XP em partidas para subir de nível e desbloquear pontos de atributo. Use pontos para comprar habilidades em cada ramo. Atributos melhoram treinos, táticas e recuperação.</div></div></div></div>
    <div class="card">
      <h3>Perfil do técnico</h3>
      <div class="row wrap" style="gap:.6rem;align-items:center">
        <div style="flex:1;min-width:12rem">
          <div class="small muted">Nível atual</div>
          <div class="strong" style="font-size:1.6rem;line-height:1">${lvl} <span class="small muted">/ 200</span></div>
          <div class="small muted" style="margin-top:.25rem">XP: ${xp} / ${req || 'máximo'} · faltam ${lvl >= 200 ? 0 : Math.max(0, req - xp)} XP</div>
          <div class="bar" style="margin-top:.3rem"><i style="width:${pct}%"></i></div>
        </div>
        <div style="min-width:9rem">
          <div class="tile"><div class="k">Pontos disponíveis</div><div class="v gold">${S.coachPoints || 0}</div><div class="s">Ganhos ao subir de nível e por objetivos</div></div>
        </div>
      </div>
      <div class="small muted" style="margin-top:.45rem">Reputação no futebol: <b class="gold">${S.rep}</b>/100 (informação separada do nível do técnico).</div>
      <div class="small muted" style="margin-top:.25rem">Pontos de habilidade vêm de: +1 por nível do técnico, +1 por meta extra cumprida e +3 por terminar a temporada no top 3. O objetivo principal da diretoria não concede ponto de habilidade.</div>
    </div>
    <div class="card">
      <h3>Resumo dos ramos</h3>
      <div class="tiles">${summary}</div>
    </div>
    <div class="skills-grid" style="margin-top:.2rem">${branchesHtml}</div>
    <div class="row wrap" style="justify-content:center;margin-top:.6rem">
      <button class="btn ghost small" data-action="go" data-screen="career">Voltar à Carreira</button>
    </div>`;
}
function buySkill(branch, target) {
  if (!S) return;
  const b = skillBranch(branch); if (!b) return;
  const cur = coachSkillLevel(branch);
  if (target !== cur + 1) { toast('Etapa bloqueada: compre a anterior primeiro.'); return; }
  if (cur >= 5) { toast('Ramo no nível máximo.'); return; }
  if (target < 1 || target > 5) return;
  if ((S.coachPoints || 0) < target) { toast('Pontos de habilidade insuficientes.'); return; }
  S.coachPoints -= target;
  S.coachSkills[branch] = target;
  toast(`Habilidade desbloqueada: ${b.nodes[target - 1]}!`);
  saveCareer(false); render();
}
function jobSearch() {
  if (!S.seasonOver || !S.sacked) return;
  const elseTeams = S.teams.map((t, i) => ({ t, i })).filter((x) => x.i > 0);
  const pickT = pick(elseTeams);
  if (!S.jobOffers.some((o) => o.teamIdx === pickT.i)) { S.jobOffers.push({ teamIdx: pickT.i, season: S.season, reason: 'search' }); toast(`${pickT.t.name} aceitou conversar com você.`); }
  else toast('Nenhum clube novo demonstrou interesse agora.');
  saveCareer(false); render();
}

function aiCoachRanking() {
  const u = myClub();
  const r = S.coachRecord || {};
  const myPts = (r.w || 0) * 3 + (r.d || 0) + (r.leagueTitles || 0) * 10 + (r.cupTitles || 0) * 8 + Math.round((S.rep || 0) / 2);
  const list = [{ name: S.coach, club: u.name, rep: S.rep || 0, titles: (r.leagueTitles || 0) + (r.cupTitles || 0), wins: r.w || 0, pts: myPts, isUser: true }];
  const names = ['Ricardo Gomes', 'Fábio Carille', 'Abel Ferreira', 'Cuca', 'Jorge Jesus', 'Renato Portaluppi'];
  const clubs = S.teams.slice(1).map((t) => t.name);
  names.forEach((nm, i) => {
    const club = clubs[i % Math.max(1, clubs.length)] || 'Clube rival';
    const rep = clamp(randi(40, 90), 20, 95);
    const titles = randi(0, 3);
    const wins = randi(5, 40);
    const draws = randi(2, 12);
    const pts = wins * 3 + draws + titles * 10 + Math.round(rep / 2);
    list.push({ name: nm, club, rep, titles, wins, pts, isUser: false });
  });
  return list.sort((a, b) => b.pts - a.pts);
}

// ===== Mensagens =====
function renderInbox() {
  const all = S.inbox || [];
  const unread = all.filter((m) => !m.read).length;
  const shown = ui.inboxAll ? all : all.slice(0, 14);
  return `${head('Mensagens', `${unread} não lidas de ${all.length}`, `<button class="btn small ghost" data-action="read-all">Marcar todas como lidas</button>`)}
    <div class="card" style="margin-bottom:.5rem;border-color:rgba(90,170,255,.35)"><div class="row" style="align-items:center;gap:.5rem"><span style="font-size:1.2rem">💡</span><div><div class="strong" style="font-size:.85rem">Dica de mensagens</div><div class="small muted">Leia suas mensagens regularmente. Algumas contêm decisões que afetam o elenco e a diretoria. Responda às mensagens com escolhas quando solicitado.</div></div></div></div>
    <div class="stack">${shown.length ? shown.map((m) => `<div class="msg ${m.read ? '' : 'unread'}"><div class="row wrap"><span class="from">${esc(m.from)}</span><span class="spacer"></span><span class="small muted">${m.round > S.schedule.length ? 'Fim de temporada' : 'Semana ' + m.round}</span>${!m.read ? `<button class="btn small ghost" data-action="read-msg" data-id="${m.id}">Marcar lida</button>` : ''}</div><span class="subj" style="display:block">${esc(m.subject)}</span><span class="body" style="display:block">${esc(m.body)}</span>${m.choices && !m.done ? `<div class="choices">${m.choices.map((c, i) => `<button class="btn small ${i === 0 ? 'primary' : 'ghost'}" data-action="msg-choice" data-id="${m.id}" data-v="${i}">${esc(c.t)}</button>`).join('')}</div><div class="small muted" style="margin-top:.25rem">${esc(m.note || 'Escolha uma resposta. A decisão é registrada e tem consequência no elenco.')}</div>` : ''}${m.done && m.choiceText ? `<div class="small" style="margin-top:.3rem;color:#ffd23f">Sua decisão: ${esc(m.choiceText)}</div>` : ''}${m.link ? `<div style="margin-top:.35rem"><button class="btn small ghost" data-action="msg-link" data-id="${m.id}">Abrir ${m.link === 'prematch' ? 'preparação da partida' : m.link === 'career' ? 'Carreira' : m.link === 'squad' ? 'Elenco' : m.link === 'staff' ? 'Comissão' : m.link === 'club' ? 'Meu clube' : m.link === 'market' ? 'Mercado' : m.link === 'offers' ? 'Propostas' : m.link === 'tactics' ? 'Tática e treino' : m.link === 'season' ? 'Resumo da temporada' : 'a tela'} →</button></div>` : ''}</div>`).join('') : '<div class="card small muted">Nenhuma mensagem ainda.</div>'}</div>
    ${all.length > 14 ? `<div style="margin-top:.4rem"><button class="btn small ghost" data-action="inbox-toggle">${ui.inboxAll ? 'Mostrar menos' : `Ver todas as ${all.length} mensagens`}</button></div>` : ''}`;
}

// ===== Salvar =====
function renderSave() {
  const slots = slotsInfo();
  const cards = slots.map((sl) => `<div class="card save-slot ${S.slot === sl.slot ? 'on' : ''}"><div class="row"><span class="slot-n">Espaço ${sl.slot}</span><span class="spacer"></span>${S.slot === sl.slot ? '<span class="tag">Carreira atual</span>' : ''}</div>
    ${sl.o ? `<div class="row" style="margin-top:.3rem"><span class="crest big" style="${crestStyle(sl.o.teams[sl.o.myClubIdx || 0].name,sl.o.teams[sl.o.myClubIdx || 0].c1,sl.o.teams[sl.o.myClubIdx || 0].c2)}">${esc(sl.o.teams[sl.o.myClubIdx || 0].abbr)}</span><div class="grow"><div class="strong">${esc(sl.o.teams[sl.o.myClubIdx || 0].name)}</div><div class="small muted">${esc(slotLabel(sl))}</div><div class="small muted">${sl.savedAt ? 'Salvo em ' + new Date(sl.savedAt).toLocaleString('pt-BR') : ''}</div></div></div>` : '<div class="small muted" style="margin-top:.3rem">Espaço vazio.</div>'}
    <div class="row wrap" style="margin-top:.4rem;gap:.25rem"><button class="btn small primary" data-action="save-slot" data-v="${sl.slot}">💾 Salvar aqui</button><button class="btn small" data-action="load-slot" data-v="${sl.slot}" ${sl.o ? '' : 'disabled'}>Carregar</button><button class="btn small danger" data-action="delete-slot" data-v="${sl.slot}" ${sl.o ? '' : 'disabled'}>Apagar</button></div></div>`).join('');
  return `${head('Salvar carreira', 'O progresso é salvo automaticamente após cada ação importante. Você pode guardar a carreira em até 3 espaços e exportar um backup.')}
    <div class="card" style="margin-bottom:.5rem;border-color:rgba(90,170,255,.35)"><div class="row" style="align-items:center;gap:.5rem"><span style="font-size:1.2rem">💡</span><div><div class="strong" style="font-size:.85rem">Dica de salvamento</div><div class="small muted">Salve sua carreira regularmente em diferentes espaços. Exporte um backup para não perder o progresso. O jogo salva automaticamente após cada ação importante.</div></div></div></div>
    <div class="grid cols-2">
      <div class="stack">${cards}</div>
      <div class="stack">
        <div class="card"><h3>Exportar backup</h3><div class="small muted" style="margin-bottom:.3rem">Copie o texto abaixo ou baixe o arquivo para guardar a carreira atual (espaço ${S.slot}).</div><textarea class="textarea" id="export-txt" readonly rows="4">${esc(exportSaveString())}</textarea><div class="row wrap" style="margin-top:.35rem;gap:.25rem"><button class="btn small primary" data-action="export-copy">Copiar</button><button class="btn small ghost" data-action="export-download">Baixar arquivo</button></div></div>
        <div class="card"><h3>Importar backup</h3><div class="small muted" style="margin-bottom:.3rem">Cole o texto de um backup (v4 ou v3). O backup é gravado no espaço selecionado abaixo.</div><textarea class="textarea" id="import-txt" rows="4" placeholder="Cole aqui o backup..."></textarea><div class="row wrap" style="margin-top:.35rem;gap:.25rem"><select class="sel" id="import-slot" data-inp="none"><option value="1">Espaço 1</option><option value="2">Espaço 2</option><option value="3">Espaço 3</option></select><button class="btn small primary" data-action="import-do">Importar backup</button><button class="btn small ghost" data-action="to-landing">Voltar à tela inicial</button></div></div>
      </div>
    </div>`;
}

// ===== Preparação, resultado e resumo =====
function teamForm(teamIdx) {
  const out = [];
  for (let r = S.resultsByRound.length - 1; r >= 0 && out.length < 5; r--) {
    const res = S.resultsByRound[r]; if (!res) continue;
    const x = res.find((y) => y.homeId === teamIdx || y.awayId === teamIdx);
    if (x) { const gf = x.homeId === teamIdx ? x.hg : x.ag, ga = x.homeId === teamIdx ? x.ag : x.hg; out.push(gf > ga ? 'V' : gf === ga ? 'E' : 'D'); }
  }
  return out.reverse();
}
function formChips(arr) { return arr.length ? arr.map((c) => `<span class="tag ${c === 'V' ? '' : c === 'E' ? 'warn' : 'red'}">${c}</span>`).join('') : '<span class="small muted">sem jogos ainda</span>'; }
function scoutLevel() { const q = staffQ('scout'); return q >= 72 ? 'alto' : q >= 56 ? 'medio' : 'baixo'; }
const TALKS = [
  { key: 'motivar', label: 'Motivar', desc: 'Eleva a moral do elenco para a partida.', apply: () => { S.squad.forEach((p) => { p.morale = clamp(p.morale + 4, 10, 95); }); S.board = clamp(S.board + 1, 5, 100); }, toast: 'Time motivado: moral +4, confiança +1.' },
  { key: 'cobrar', label: 'Cobrar', desc: 'Exige mais: forma +3, moral -2.', apply: () => { S.squad.forEach((p) => { p.form = clamp(p.form + 3, 5, 100); p.morale = clamp(p.morale - 2, 10, 100); }); S.board = clamp(S.board + 2, 5, 100); }, toast: 'Cobrança feita: forma +3, moral -2, confiança +2.' },
  { key: 'acalmar', label: 'Acalmar', desc: 'Reduz a pressão: moral +2.', apply: () => { S.squad.forEach((p) => { p.morale = clamp(p.morale + 2, 10, 100); }); }, toast: 'Time acalmado: moral +2.' },
  { key: 'confianca', label: 'Dar confiança', desc: 'Titulares ganham +6 de moral.', apply: () => { S.lineup.map(findSquadPlayer).filter(Boolean).forEach((p) => { p.morale = clamp(p.morale + 6, 10, 98); }); }, toast: 'Confiança dada aos titulares: moral +6.' },
  { key: 'pressionar', label: 'Pressionar', desc: 'Forma +2, moral -1.', apply: () => { S.squad.forEach((p) => { p.form = clamp(p.form + 2, 5, 100); p.morale = clamp(p.morale - 1, 10, 100); }); S.board = clamp(S.board + 1, 5, 100); }, toast: 'Pressão aplicada: forma +2, moral -1, confiança +1.' },
];
function renderPrematch() {
  ensureLineup(); ensureRoles(); syncPlan();
  const fx = S.seasonOver ? null : matchFixture(S.round);
  if (!fx) return `${head('Preparação', `Semana ${S.round + 1}`)}<div class="card">Não há partida nesta semana.${S.seasonOver ? ' A temporada terminou: veja o resumo na Central.' : ''}</div><div class="row wrap" style="margin-top:.5rem"><button class="btn ghost small" data-action="go" data-screen="home">Voltar à Central</button><button class="btn ghost small" data-action="go" data-screen="calendar">Calendário</button></div>`;
  const u = myClub();
  const oppIdx = fx.home === 0 ? fx.away : fx.home;
  const opp = S.teams[oppIdx];
  const isHome = fx.home === 0;
  const rating = teamRatingFor(S.lineup, S.formation);
  const trained = S.trainedRound === S.round;
  const up = clamp(rating / (rating + opp.strength) * 100, 15, 85);
  const gaps = S.lineup.filter((id) => !id).length;
  const ev = weekEvent(S.round);
  const isCup = !!(ev && ev.c === 'copa');
  const absent = S.lineup.map(findSquadPlayer).filter((p) => p && isAbsent(p));
  const oppSorted = sortedTable().findIndex((s) => s.team === opp) + 1;
  const oppRow = S.table[oppIdx];
  const mySorted = sortedTable().findIndex((s) => s.team === u) + 1;
  const lvl = scoutLevel();
  const scout = S.staff.scout;
  const formO = teamForm(oppIdx), formU = teamForm(0);
  const plan = curPlan();
  const notes = planNotes(plan);
  const myTired = S.squad.filter((p) => p.cond < 60 && S.lineup.includes(p.id)).length;
  const rep = [];
  rep.push(`<div class="kv"><span class="k">Posição na tabela</span><span class="v">${oppSorted}º lugar · ${pts(oppRow)} pts em ${oppRow.p} jogos (${oppRow.w}V ${oppRow.d}E ${oppRow.l}D)</span></div>`);
  rep.push(`<div class="kv"><span class="k">Forma recente</span><span class="v">${formChips(formO)}</span></div>`);
  if (isDerby(opp.name)) rep.push(`<div class="kv"><span class="k">Rivalidade</span><span class="v">⚔️ ${esc(rivalryLabel(rivalryScore(opp.name)))} (${rivalryScore(opp.name)} pts) · clássico: moral mais alta, mais desgaste e risco de lesão</span></div>`);
  if (lvl !== 'baixo') {
    rep.push(`<div class="kv"><span class="k">Formação provável</span><span class="v">${esc(opp.formation)} · plano ${esc(PLAN_LABEL[planKeyOfOpp(opp)] || 'equilibrado')}</span></div>`);
    rep.push(`<div class="kv"><span class="k">Pontos fortes</span><span class="v">${opp.strength >= 84 ? 'Elenco muito forte tecnicamente; cuidado com o volume de jogo.' : opp.strength >= 78 ? 'Time organizado, forte no duelo físico e na bola aérea.' : 'Time compacto que aposta no erro do adversário.'}</span></div>`);
  }
  if (lvl === 'alto') {
    const starsO = opp.names ? [opp.names[9], opp.names[10], opp.names[8]].filter(Boolean) : [];
    rep.push(`<div class="kv"><span class="k">Destaques do rival</span><span class="v">${starsO.map(esc).join(', ')} (ataque) · ${esc((opp.names || [])[6] || '-')} (meio)</span></div>`);
    rep.push(`<div class="kv"><span class="k">Pontos fracos</span><span class="v">${opp.strength > rating ? 'Linha de defesa mais lenta: bola longa e contra-ataque funcionam. Explore as costas dos laterais.' : 'Time abaixo do seu elenco: pressione a saída e domine a posse no campo deles.'}</span></div>`);
    rep.push(`<div class="kv"><span class="k">Dica do observador</span><span class="v">${opp.plan && opp.plan.press === 'alta' ? 'Eles pressionam alto: use construção longa ou passes rápidos para superar a marcação.' : opp.plan && opp.plan.ment === 'def' ? 'Eles jogam fechados atrás: use largura e finalização de fora da área.' : 'Marcação por zona: jogue entre linhas com o meia-atacante.'}</span></div>`);
  } else if (lvl === 'baixo') {
    rep.push('<div class="kv"><span class="k">Observação</span><span class="v">Seu observador tem qualidade baixa: o relatório só traz posição e força do rival. Contrate um observador melhor para revelar escalação provável e pontos fracos.</span></div>');
  } else {
    rep.push('<div class="kv"><span class="k">Observação</span><span class="v">Relatório parcial. Um observador acima de 72 revela escalação provável e pontos fracos.</span></div>');
  }
  const pQ = pressQuestion();
  const pDone = pressDoneThisWeek();
  const wp = ensurePrep();
  const pressCard = `<div class="card press-card"><h3>🎙️ Coletiva de imprensa</h3>${pDone && S.press ? `<div class="small"><b>Pergunta:</b> ${esc(S.press.q || '')}</div><div class="small" style="margin-top:.2rem"><b>Sua resposta:</b> <span class="gold">${esc(S.press.optText || '')}</span></div><div class="small muted" style="margin-top:.2rem">${esc(S.press.res || '')}</div>` : `<div class="small muted" style="margin-bottom:.3rem">${esc(pQ.q)}</div><div class="stack" style="gap:.3rem">${pQ.opts.map((o, i) => `<button class="btn small ghost" style="justify-content:flex-start;text-align:left" data-action="press-answer" data-v="${i}">${esc(o.t)}<span class="small muted" style="display:block">${esc(pressFxText(o.fx))}</span></button>`).join('')}</div><div class="small muted" style="margin-top:.3rem">Uma coletiva por semana. As respostas mudam torcida, diretoria, moral, forma e reputação — e a coletiva feita entra no relatório do treino.</div>`}</div>`;
  return `${head(`Preparação · ${eventTitle(S.round)}`, `${weekDate(S.round)} · ${isHome ? '🏠 Em casa' : '✈️ Fora de casa'} · ${esc(opp.name)}${isCup ? ' · mata-mata' : ''}`)}
    <div class="card" style="margin-bottom:.5rem;border-color:rgba(90,170,255,.35)"><div class="row" style="align-items:center;gap:.5rem"><span style="font-size:1.2rem">💡</span><div><div class="strong" style="font-size:.85rem">Dica de preparação</div><div class="small muted">Prepare seu time antes da partida: ajuste a tática, escale os melhores jogadores e escolha o foco de treino. A coletiva de imprensa também afeta o desempenho em campo.</div></div></div></div>
    <div class="grid cols-2">
      <div class="card">
        <div class="versus">
          ${(() => { const hT = isHome ? u : opp, aT = isHome ? opp : u; const sub = (t) => t === u ? `XI: ${fmt1(rating)} · ${mySorted}º lugar` : `Força: ${opp.strength} · ${oppSorted}º lugar`; return `<div class="v-team"><span class="crest xl" style="${crestStyle(hT.name,hT.c1,hT.c2)}">${esc(hT.abbr)}</span><div><div class="nm">${esc(hT.name)}</div><div class="sub2"><span class="mh-tag">CASA</span> ${sub(hT)}</div></div></div><div class="vs-x">VS</div><div class="v-team right"><div><div class="nm">${esc(aT.name)}</div><div class="sub2"><span class="mh-tag fora">FORA</span> ${sub(aT)}</div></div><span class="crest xl" style="${crestStyle(aT.name,aT.c1,aT.c2)}">${esc(aT.abbr)}</span></div>`; })()}
        </div>
        <div class="row" style="margin-top:.55rem"><span class="small muted" style="width:6.5rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(u.name)}</span><span class="bar" style="flex:1"><i style="width:${up}%;background:#46e0a1"></i></span><span class="small muted" style="width:6.5rem;text-align:right;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(opp.name)}</span></div>
        <div class="row wrap" style="margin-top:.45rem"><span class="tag">${S.formation}</span><span class="tag">Plano ${esc(PLAN_LABEL[S.plan])}</span><span class="tag">${esc(STYLES[plan.style].label)}</span><span class="tag">Pressão ${esc(PRESS[plan.press].label)}</span><span class="tag">Ritmo ${esc(TEMPO[plan.tempo].label)}</span></div>
        <div class="mini-pitch" aria-label="Formação ${S.formation}">${FORMATIONS[S.formation].map((s, i) => { const pp = findSquadPlayer(S.lineup[i]); return `<span class="mp-dot ${pp ? 'pos-' + pp.pos : 'empty'}" style="left:${Math.round(s.x * 100)}%;top:${Math.round(s.y * 100)}%" title="${pp ? esc(pp.name) + ' · ' + pp.pos : s.pos}">${pp ? esc(pp.pos) : s.pos}</span>`; }).join('')}</div>
        <div class="small muted" style="margin-top:.2rem">Estilo: <b>${esc(STYLES[plan.style].label)}</b> · Pressão: <b>${esc(PRESS[plan.press].label)}</b> · Ritmo: <b>${esc(TEMPO[plan.tempo].label)}</b> · Linha: <b>${esc(LINE[plan.line].label)}</b> · Largura: <b>${esc(WIDTH[plan.width].label)}</b></div>
        <div class="row wrap" style="margin-top:.35rem;gap:.3rem"><button class="btn small ghost" data-action="save-gameplan" data-id="${esc(opp.name)}">💾 Salvar plano para ${esc(shortName(opp.name))}</button>${S.gamePlans && S.gamePlans[opp.name] ? `<button class="btn small ghost" data-action="load-gameplan" data-id="${esc(opp.name)}">📂 Carregar plano salvo</button>` : ''}</div>
        <div class="small muted" style="margin-top:.35rem">Seu time: forma ${formChips(formU)} · entrosamento ${Math.round(S.fit)}% · ${myTired ? `<span style="color:#ffd23f">${myTired} titular(es) abaixo de 60% de condição</span>` : 'titulares em boa condição'} · mando de campo e fôlego contam no jogo.</div>
        ${gaps ? '<div class="tag red" style="margin-top:.4rem;display:inline-block">Escalação incompleta: há vagas abertas.</div>' : ''}
        ${absent.length ? `<div class="tag red" style="margin-top:.4rem;display:inline-block">Desfalques no XI: ${absent.map((p) => esc(p.name) + (p.susp > 0 ? ' (suspenso)' : ' (lesionado)')).join(', ')}</div>` : ''}
        ${isCup ? '<p class="small muted" style="margin-top:.4rem">Mata-mata: em caso de empate, a vaga é decidida nos pênaltis. O campeão leva ' + money(CUP_PRIZE) + '.</p>' : ''}
        ${trained ? '<div class="tag" style="margin-top:.5rem;display:inline-block">✅ Treino da semana aplicado · time preparado</div>' : `<div class="lrow" style="margin-top:.5rem;border-color:rgba(255,210,63,.4)"><span class="grow"><span class="nm">Você ainda não aplicou o treino desta semana. Sem treino, o time entra mais fraco, mais cansado e com mais risco de lesão.</span></span><button class="btn small gold" data-action="go" data-screen="tactics">Treinar agora</button></div>`}
        <div class="row wrap" style="margin-top:.5rem"><span class="small muted">Plano rápido:</span>${PLAN_KEYS.map((k) => `<button class="chip sm ${S.plan === k ? 'on' : ''}" data-action="plan-select" data-v="${k}">${PLAN_LABEL[k]}</button>`).join('')}</div>
        <div class="row wrap" style="margin-top:.35rem"><span class="small muted">Foco tático da semana:</span>${WEEK_PREP_KEYS.map((k) => `<button class="chip sm ${wp && wp.key === k ? 'on' : ''}" data-action="week-prep" data-v="${k}">${iconOrEmoji(WEEK_PREP[k].icon)} ${WEEK_PREP[k].label}</button>`).join('')}</div>
        <div class="small muted" style="margin-top:.3rem">✓ ${notes.pros.slice(0, 2).join(' ')} ${notes.cons.slice(0, 1).join(' ')}</div>
      </div>
      <div class="stack">
        <div class="card">
          <h3>📊 Estudo do adversário</h3>
          ${oppStudyActive() ? `<div class="small muted">Estudo ativo: <b class="gold">${esc((oppStudyOptions().find((x) => x.key === S.oppStudy.key) || {}).label || S.oppStudy.key)}</b> · bônus aplicado na partida.</div>` : `<div class="small muted" style="margin-bottom:.35rem">Escolha um foco de estudo para esta partida. Um estudo por semana.</div>
          <div class="row wrap" style="gap:.3rem">${oppStudyOptions().map((o) => `<button class="btn small ghost" data-action="study-opp" data-id="${o.key}">${esc(o.label)}</button>`).join('')}</div>
          <div class="stack" style="gap:.2rem;margin-top:.35rem">${oppStudyOptions().map((o) => `<div class="small muted"><b>${esc(o.label)}:</b> ${esc(o.desc)}</div>`).join('')}</div>`}
        </div>
        ${pressCard}
        <div class="card">
          <h3>Relatório do adversário · observador ${scout ? scout.quality : 40}</h3>
          <div class="stack" style="gap:.25rem">${rep.join('')}</div>
          <div class="row wrap" style="margin-top:.4rem;gap:.25rem"><button class="btn small ghost" data-action="go" data-screen="staff">Comissão</button><button class="btn small ghost" data-action="go" data-screen="lineup">Escalação</button><button class="btn small ghost" data-action="go" data-screen="tactics">Táticas</button></div>
        </div>
        <div class="card">
          <h3>Conversa com o elenco</h3>
          ${S.preMatchTalk && S.preMatchTalk.round === S.round ? `<div class="small muted">Conversa desta semana: <b class="gold">${esc((TALKS.find((t) => t.key === S.preMatchTalk.key) || {}).label || S.preMatchTalk.key)}</b> · ${esc((TALKS.find((t) => t.key === S.preMatchTalk.key) || {}).desc || '')}</div>` : `<div class="small muted" style="margin-bottom:.35rem">Escolha o tom antes de apitar. Afeta a moral e a forma para esta partida.</div>
          <div class="row wrap" style="gap:.3rem">${TALKS.map((t) => `<button class="chip sm" data-action="talk-select" data-v="${t.key}">${t.label}</button>`).join('')}</div>`}
        </div>
        <div class="card">
          <h3>Últimos resultados do rival</h3>
          ${formO.length ? '' : '<div class="small muted">O rival ainda não jogou nesta temporada.</div>'}
          <div class="small muted">Sequência: ${formO.join(' ') || '-'} · ${oppRow.gf} gols marcados, ${oppRow.ga} sofridos em ${oppRow.p} jogos.</div>
        </div>
        <div class="row wrap" style="justify-content:center;margin-top:.1rem">
          <button class="btn gold big" data-action="start-match">Apitar o início ⚽</button>
          <button class="btn small ghost" data-action="go" data-screen="home">Voltar</button>
        </div>
      </div>
    </div>`;
}
function planKeyOfOpp(opp) {
  const p = opp.plan || {};
  if (p.ment === 'def') return 'defensivo';
  if (p.ment === 'of') return 'ofensivo';
  return 'principal';
}
function renderResult() {
  const r = S.lastResult;
  if (!r) return `<div class="card">Sem resultado recente.</div>`;
  const u = myClub();
  const opp = S.teams[r.oppIdx];
  const isCup = r.comp === 'copa';
  const win = r.userWon != null ? r.userWon : r.userScore > r.oppScore;
  const draw = r.pen ? false : r.userScore === r.oppScore;
  const tag = win ? `<span class="tag">${isCup ? 'Classificado!' : 'Vitória!'}</span>` : draw ? '<span class="tag warn">Empate</span>' : `<span class="tag red">${isCup ? 'Eliminado' : 'Derrota'}</span>`;
  const statRow = (label, a, b) => `<div class="statline"><span class="sv">${a}</span><span class="sk">${label}</span><span class="sv">${b}</span></div>`;
  const goals = r.goalList.length ? r.goalList.map((g) => `<div class="lrow"><span class="pill-score">${g.min}'</span><span class="pos ${g.side === 'user' ? 'ATA' : 'ZAG'}">${g.side === 'user' ? 'GOL' : 'ADV'}</span><span class="grow"><span class="nm">${esc(g.scorer)}${g.assist ? ` <span class="muted" style="font-weight:600">(assist. ${esc(g.assist)})</span>` : ''} <span class="muted" style="font-weight:600">(${esc(g.team)})</span></span></span>⚽</div>`).join('') : '<div class="small muted">Jogo sem gols.</div>';
  const resRows = r.results.map((x) => (isCup ? cupRowHTML({ home: x.homeId, away: x.awayId }, [x]) : fixtureRowHTML({ home: x.homeId, away: x.awayId }, [x]))).join('');
  const cardsHtml = (r.cards && r.cards.length) ? r.cards.map((c) => `<div class="lrow"><span class="pill-score">${c.min}'</span><span class="grow"><span class="nm">${c.type === 'y' ? '🟨' : '🟥'} ${esc(c.name)} <span class="muted" style="font-weight:600">(${c.side === 'user' ? esc(u.name) : esc(opp.name)})</span></span></span></div>`).join('') : '<div class="small muted">Nenhum cartão nesta partida.</div>';
  const injHtml = (r.injList && r.injList.length) ? `<div class="stack" style="gap:.28rem;margin-top:.4rem;border-top:1px solid rgba(255,255,255,.08);padding-top:.4rem">${r.injList.map((x) => `<div class="lrow"><span class="grow"><span class="nm">🩹 ${esc(x.name)}</span></span><span class="small muted">${esc(x.type)} · ${x.weeks} sem.</span></div>`).join('')}</div>` : '';
  const perfAll = r.perf || [];
  const perf = perfAll.slice(0, 6).map((x) => `<div class="lrow"><span class="pos ${x.pos}">${x.pos}</span><span class="grow"><span class="nm">${esc(x.name)}</span>${x.notes ? `<span class="small muted" style="display:block">${esc(x.notes)}</span>` : ''}</span><span class="ov ${ovClass(Math.round(x.rating * 10))}">${fmt1(x.rating)}</span></div>`).join('');
  const bestSector = (pss) => perfAll.filter((x) => pss.includes(x.pos)).sort((a, b) => b.rating - a.rating)[0];
  const sectors = [['Defesa', ['GOL', 'ZAG', 'LAT']], ['Meio-campo', ['MEI']], ['Ataque', ['ATA']]].map(([lb, ps]) => ({ lb, x: bestSector(ps) }));
  const stH = r.stats || {};
  const atkP = Math.min(100, Math.round((stH.uShots || 0) * 7 + (stH.uOn || 0) * 5 + r.userScore * 8));
  const midP = Math.min(100, Math.round(stH.poss || 50));
  const defP = Math.min(100, Math.round((stH.oShots || 0) * 5 + (stH.oOn || 0) * 4));
  const heatVal = (v) => Math.max(0, Math.min(100, Math.round(v)));
  const heatColor = (v) => {
    const t = Math.max(0, Math.min(1, v / 100));
    if (t < 0.33) return `rgba(30, 80, 200, ${0.25 + t * 0.6})`;
    if (t < 0.66) return `rgba(240, 180, 40, ${0.4 + (t - 0.33) * 0.9})`;
    return `rgba(220, 50, 40, ${0.5 + (t - 0.66) * 1.2})`;
  };
  const heatRows = [[atkP * .55, atkP, atkP * .6], [midP * .85, midP * 1.1, midP * .9], [defP * .7, defP, defP * .75]].map((row) => `<div class="heat-row">${row.map((v) => { const val = heatVal(v); return `<span class="heat-cell" style="background:${heatColor(val)};display:flex;align-items:center;justify-content:center;font-size:.7rem;font-weight:700;color:rgba(255,255,255,.9);text-shadow:0 1px 2px rgba(0,0,0,.6)">${val}</span>`; }).join('')}</div>`).join('');
  const title = isCup ? `Copa · ${CUP_PHASES[r.cupRound]} · Fim de jogo` : `Rodada ${r.round + 1} · Fim de jogo`;
  const penTxt = r.pen ? `<div class="small" style="margin-top:.2rem">Pênaltis: <b>${r.pen[0]} × ${r.pen[1]}</b></div>` : '';
  const st = r.stats;
  return `${head(title, `${r.userIsHome ? 'Em casa' : 'Fora de casa'} · receitas, salários e manutenção já lançados no extrato`)}
    <div class="result-hero">
      <div class="rs-team"><span class="crest xl" style="${crestStyle(u.name,u.c1,u.c2)}">${esc(u.abbr)}</span><span>${esc(u.name)}</span></div>
      <div><div class="rs-score">${r.userScore} × ${r.oppScore}</div>${penTxt}<div style="margin-top:.3rem">${tag}</div></div>
      <div class="rs-team"><span class="crest xl" style="${crestStyle(opp.name,opp.c1,opp.c2)}">${esc(opp.abbr)}</span><span>${esc(opp.name)}</span></div>
    </div>
    ${perfAll.length ? `<div class="card" style="margin-top:.55rem;border-color:rgba(255,210,63,.4)"><div class="row" style="align-items:center;gap:.6rem"><span style="font-size:1.6rem">⭐</span><div style="flex:1"><div class="strong" style="font-size:.9rem">Destaque da partida: ${esc(perfAll[0].name)}</div><div class="small muted">Nota ${fmt1(perfAll[0].rating)}${perfAll[0].notes ? ' · ' + esc(perfAll[0].notes) : ''}</div></div><span class="ov ${ovClass(Math.round(perfAll[0].rating * 10))}" style="font-size:1.1rem">${fmt1(perfAll[0].rating)}</span></div></div>` : ''}
    ${r.xp ? `<div class="card" style="margin-top:.55rem">
      <h3>Evolução do técnico</h3>
      <div class="row wrap" style="gap:.6rem;align-items:center">
        <div style="flex:1;min-width:12rem">
          <div class="small muted">XP recebida nesta partida: <b class="gold">+${r.xp.amount}</b> (${r.xp.levelsGained > 0 ? r.xp.levelsGained + ' nível(is) ganho(s)' : 'sem subir de nível'})</div>
          <div class="small muted" style="margin-top:.2rem">Antes: nível ${r.xp.beforeLevel} · ${r.xp.beforeXp} XP · Depois: nível ${r.xp.afterLevel} · ${r.xp.afterXp} XP</div>
          <div class="row wrap" style="gap:.6rem;margin-top:.35rem">
            <div style="flex:1;min-width:8rem"><div class="small muted">Antes</div><div class="bar"><i style="width:${Math.round((r.xp.beforeXp / Math.max(1, coachLevelReq(r.xp.beforeLevel))) * 100)}%"></i></div></div>
            <div style="flex:1;min-width:8rem"><div class="small muted">Depois</div><div class="bar"><i style="width:${r.xp.afterLevel >= 200 ? 100 : Math.round((r.xp.afterXp / Math.max(1, coachLevelReq(r.xp.afterLevel))) * 100)}%"></i></div></div>
          </div>
          <div class="small muted" style="margin-top:.3rem">Faltam ${r.xp.afterLevel >= 200 ? 0 : Math.max(0, coachLevelReq(r.xp.afterLevel) - r.xp.afterXp)} XP para o próximo nível · nível atual ${r.xp.afterLevel}/200</div>
          ${r.xp.levelsGained > 0 ? `<div class="tag" style="margin-top:.35rem;display:inline-block">🎉 Subiu ${r.xp.levelsGained} ${plural(r.xp.levelsGained, 'nível', 'níveis')}! +${r.xp.pointsGained} ${plural(r.xp.pointsGained, 'ponto', 'pontos')} de habilidade</div>` : ''}
          ${r.xp.maxed ? '<div class="tag gold" style="margin-top:.35rem;display:inline-block">Nível máximo (200) alcançado</div>' : ''}
        </div>
        <div><button class="btn small primary" data-action="go" data-screen="skills">Abrir árvore →</button></div>
      </div>
    </div>` : ''}
    <div class="grid cols-2" style="margin-top:.55rem">
      <div class="stack">
        <div class="card"><h3>Gols da partida</h3><div class="stack" style="gap:.28rem">${goals}</div></div>
        <div class="card"><h3>Estatísticas</h3><div class="stack" style="gap:.28rem">${statRow('Posse de bola', st.poss + '%', (100 - st.poss) + '%')}${statRow('Chutes', st.uShots, st.oShots)}${statRow('Chutes a gol', st.uOn, st.oOn)}${statRow('Gols', r.userScore, r.oppScore)}${statRow('Faltas', st.uFouls, st.oFouls)}${statRow('Escanteios', st.uCorners, st.oCorners)}${statRow('Impedimentos', st.uOffs, st.oOffs)}${statRow('Amarelos', r.cardsCount.yu, r.cardsCount.yo)}${statRow('Vermelhos', r.cardsCount.ru, r.cardsCount.ro)}</div></div>
        <div class="card"><h3>Desempenho individual</h3><div class="stack" style="gap:.28rem">${perf || '<div class="small muted">Sem dados.</div>'}</div></div>
        <div class="card"><h3>Melhores por setor</h3><div class="grid cols-3" style="gap:.35rem">${sectors.map((s) => `<div class="tile" style="animation:sfc-pop-in .4s ease both"><div class="k">${s.lb}</div>${s.x ? `<div class="v" style="font-size:.82rem">${esc(shortName(s.x.name))}</div><div class="s">nota ${fmt1(s.x.rating)}</div>` : '<div class="s">Sem dados</div>'}</div>`).join('')}</div></div>
        <div class="card"><h3>Mapa de calor do ataque</h3><div class="heat-grid">${heatRows}</div><div class="row wrap" style="gap:.5rem;margin-top:.3rem;align-items:center"><span class="small muted">Frio</span><div style="flex:1;height:6px;border-radius:3px;background:linear-gradient(to right, rgba(30,80,200,.4), rgba(240,180,40,.7), rgba(220,50,40,.9))"></div><span class="small muted">Quente</span></div><div class="small muted" style="margin-top:.2rem">Intensidade estimada por posse (${Math.round(stH.poss || 50)}%), chutes (${stH.uShots || 0}×${stH.oShots || 0}), chutes a gol (${stH.uOn || 0}×${stH.oOn || 0}) e gols. Quanto mais quente, mais o time atacou por aquela faixa do campo.</div></div>
        <div class="card"><h3>Cartões e lesões</h3><div class="stack" style="gap:.28rem">${cardsHtml}</div>${injHtml}</div>
        <div class="card"><h3>Finanças da semana</h3><div class="stack" style="gap:.25rem">
          <div class="lrow"><span class="grow"><span class="nm">Receita (patrocínio + ${r.userIsHome ? 'bilheteria' : 'cota de jogo fora'})</span></span><span class="gold">+ ${money(r.fin.income)}</span></div>
          ${r.prize ? `<div class="lrow"><span class="grow"><span class="nm">Premiação da Copa</span></span><span class="gold">+ ${money(r.prize)}</span></div>` : ''}
          <div class="lrow"><span class="grow"><span class="nm">Folha salarial (jogadores + comissão)</span></span><span class="red">- ${money(r.fin.wage)}</span></div>
          <div class="lrow"><span class="grow"><span class="nm">Manutenção (estádio, CT, DM, base)</span></span><span class="red">- ${money(r.fin.upkeep)}</span></div>
          <div class="lrow me"><span class="grow"><span class="nm">Saldo da semana</span></span><span class="${r.fin.net >= 0 ? 'gold' : 'red'} strong">${r.fin.net >= 0 ? '+' : ''} ${money(r.fin.net)}</span></div>
          <div class="small muted">Caixa atual: ${money(S.cash)} · todos os lançamentos estão no extrato em Meu clube.</div>
        </div></div>
      </div>
      <div class="stack">
        <div class="card"><h3>${isCup ? 'Resultados da fase' : 'Resultados da rodada'}</h3><div class="stack" style="gap:.28rem">${resRows}</div></div>
        <div class="card"><h3>Classificação</h3>${tableHTML(4)}</div>
        ${r.notes && r.notes.length ? `<div class="card"><h3>Observações do jogo</h3><div class="small" style="line-height:1.45">${r.notes.map(esc).join('<br>')}</div></div>` : ''}
        ${S.seasonOver ? `<div class="card"><div class="strong" style="font-size:1rem">🏆 Campeão: ${esc(S.champ || '-')}</div><div class="small muted" style="margin-top:.2rem">🏅 Copa: ${esc(S.cup && S.cup.champ != null ? S.teams[S.cup.champ].name : '-')}</div><div class="row wrap" style="margin-top:.45rem"><button class="btn gold small" data-action="go" data-screen="summary">Resumo da temporada ▶</button><button class="btn small ghost" data-action="go" data-screen="league">Ver classificação completa</button></div></div>` : ''}
      </div>
    </div>
    <div class="row wrap" style="justify-content:center;margin-top:.6rem">
      <button class="btn gold" data-action="go" data-screen="home">Continuar</button>
      <button class="btn ghost" data-action="share-result">📤 Compartilhar resultado</button>
    </div>`;
}
function renderSummary() {
  const sm = S.seasonSummary;
  if (!sm) {
    return `${head('Resumo da temporada', `Temporada ${S.season}`)}<div class="card"><div class="small muted">A temporada ainda está em andamento. O resumo aparece aqui quando a última rodada for jogada.</div><div class="row wrap" style="margin-top:.5rem"><button class="btn small ghost" data-action="go" data-screen="home">Voltar à Central</button></div></div>`;
  }
  const rec = sm.record || { p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0 };
  const offers = S.jobOffers || [];
  if (sm.champion === myClub().name && S.celebratedSeason !== S.season) { S.celebratedSeason = S.season; saveCareer(false); setTimeout(() => { try { celebrateTitle(); } catch (e) {} }, 250); }
  return `${head(`Temporada ${sm.season} encerrada`, `${esc(sm.club)} · objetivo: ${esc(sm.objective)} — ${sm.met ? 'cumprido' : 'não cumprido'}`)}
    <div class="card" style="margin-bottom:.5rem;border-color:rgba(90,170,255,.35)"><div class="row" style="align-items:center;gap:.5rem"><span style="font-size:1.2rem">💡</span><div><div class="strong" style="font-size:.85rem">Dica de resumo</div><div class="small muted">Analise sua temporada para identificar pontos fortes e fracos. Use o resumo para planejar a próxima temporada. Aceite propostas de outros clubes se quiser mudar de time.</div></div></div></div>
    <div class="grid cols-2">
      <div class="stack">
        <div class="card">
          <h3>Campanha</h3>
          <div class="tiles">
            <div class="tile"><div class="k">Campeonato</div><div class="v">${sm.leaguePos}º</div><div class="s">${sm.leaguePts} pontos</div></div>
            <div class="tile"><div class="k">Copa</div><div class="v" style="font-size:.82rem">${esc(sm.cupText)}</div><div class="s">${esc(sm.cupChampion)}</div></div>
            <div class="tile"><div class="k">Jogos oficiais</div><div class="v">${rec.p}</div><div class="s">${rec.w}V ${rec.d}E ${rec.l}D</div></div>
            <div class="tile"><div class="k">Gols</div><div class="v">${rec.gf}</div><div class="s">sofridos ${rec.ga}</div></div>
          </div>
          <div class="stack" style="gap:.25rem;margin-top:.45rem">
            <div class="lrow"><span class="grow"><span class="nm">🏆 Campeão do campeonato</span></span><span class="strong">${esc(sm.champion)}</span></div>
            <div class="lrow"><span class="grow"><span class="nm">🏅 Campeão da Copa</span></span><span class="strong">${esc(sm.cupChampion)}</span></div>
            <div class="lrow"><span class="grow"><span class="nm">⚽ Artilheiro do time</span></span><span class="strong">${esc(sm.topScorer)}</span></div>
            <div class="lrow"><span class="grow"><span class="nm">Premiação do campeonato</span></span><span class="gold strong">+ ${money(sm.leaguePrize || 0)}</span></div>
            <div class="lrow"><span class="grow"><span class="nm">Caixa ao fim da temporada</span></span><span class="${sm.cash < 0 ? 'red' : 'gold'} strong">${money(sm.cash)}</span></div>
          </div>
        </div>
        <div class="card">
          <h3>Diretoria e reputação</h3>
          <div class="lrow"><span class="grow"><span class="nm">Confiança da diretoria</span></span><span class="strong">${sm.boardStart}% → ${sm.boardEnd}% (${sm.boardD >= 0 ? '+' : ''}${sm.boardD})</span></div>
          <div class="lrow"><span class="grow"><span class="nm">Reputação do técnico</span></span><span class="strong">${sm.repStart} → ${sm.repEnd} (${sm.repD >= 0 ? '+' : ''}${sm.repD})</span></div>
          <div class="small muted" style="margin-top:.3rem">${sm.sacked ? 'A diretoria decidiu encerrar o seu trabalho no clube. Você pode procurar outro clube em Carreira.' : sm.met ? 'A diretoria aprovou a temporada.' : 'A diretoria cobrou melhores resultados: fique atento na próxima temporada.'}</div>
        </div>
      </div>
      <div class="stack">
        <div class="card">
          <h3>Próxima temporada</h3>
          ${sm.sacked ? `<div class="small muted">Você foi demitido. ${offers.length ? 'Veja as propostas de clubes abaixo ou em Carreira.' : 'Procure um novo clube em Carreira.'}</div>` : `<div class="small muted">Ao iniciar a nova temporada: atletas evoluem ou regridem conforme idade, potencial, minutos e estrutura; contratos vencidos saem; a base traz jovens; o calendário e os adversários são renovados; o objetivo da diretoria é recalculado conforme a força do elenco.</div><div class="small muted" style="margin-top:.25rem">Atenção: jogadores com contrato de 1 temporada saem de graça se não renovarem (janela aberta na semana 1).</div>`}
          ${offers.length ? `<div class="section-title" style="margin-top:.45rem">Propostas de clubes</div><div class="stack" style="gap:.3rem">${offers.map((o, i) => { const t = S.teams[o.teamIdx]; if (!t) return ''; return `<div class="lrow"><span class="crest" style="width:1.5rem;height:1.5rem;font-size:.46rem;${crestStyle(t.name,t.c1,t.c2)}">${esc(t.abbr)}</span><span class="grow"><span class="nm">${esc(t.name)}</span><span class="small muted" style="display:block">Força ${t.strength}${o.reason === 'sacked' ? ' · nova chance' : ''}</span></span><button class="btn small ghost" data-action="job-decline" data-v="${i}">Recusar</button><button class="btn small primary" data-action="job-accept" data-v="${i}">Aceitar</button></div>`; }).join('')}</div>` : ''}
          <div class="row wrap" style="margin-top:.5rem">${sm.sacked ? '<button class="btn gold" data-action="go" data-screen="career">Ir para Carreira</button>' : `<button class="btn gold" data-action="next-season">Iniciar nova temporada ${sm.season + 1} ▶</button><button class="btn small ghost" data-action="go" data-screen="career">Carreira</button>`}</div>
        </div>
        <div class="card"><h3>Resumo financeiro da temporada</h3><div class="small muted">Todas as receitas e despesas (patrocínio, bilheteria, premiações, salários, manutenção, contratações, vendas, comissão e obras) estão lançadas no extrato em Meu clube. Caixa atual: <b class="gold">${money(S.cash)}</b>.</div><div class="row wrap" style="margin-top:.4rem"><button class="btn small ghost" data-action="go" data-screen="club">Ver extrato completo</button><button class="btn small ghost" data-action="go" data-screen="home">Central</button></div></div>
      </div>
    </div>`;
}
// ===== Novos efeitos: comissão, eventos, metas da diretoria e celebração =====
function staffWeeklyEvent() {
  if (!S || S.seasonOver) return;
  if (Math.random() > 0.35) return;
  const good = Math.random() < 0.5;
  const d = good ? randi(3, 6) : -randi(3, 6);
  S.staffMorale = clamp((S.staffMorale == null ? 65 : S.staffMorale) + d, 10, 100);
  const goodTxt = ['A comissão está animada com o trabalho da semana.', 'O auxiliar elogiou o ambiente do CT.', 'A equipe médica comemorou a prevenção de lesões.'];
  const badTxt = ['Um desentendimento no CT abalou o clima da comissão.', 'A comissão reclamou da carga de trabalho.', 'O preparador físico pediu mais estrutura.'];
  mail('Comissão Técnica', good ? 'Clima positivo no CT' : 'Clima tenso no CT', `${good ? pick(goodTxt) : pick(badTxt)} Clima da comissão: ${Math.round(S.staffMorale)}% (${staffMoraleLabel(S.staffMorale)}). Elogios e bônus em Comissão e obras melhoram o clima.`, false, { link: 'staff' });
}
function staffPraise() {
  if (!S) return;
  if (S.staffTalkRound === S.round) { toast('A comissão já foi elogiada nesta semana.'); return; }
  S.staffTalkRound = S.round;
  S.staffMorale = clamp((S.staffMorale == null ? 65 : S.staffMorale) + 6, 10, 100);
  toast('Elogio público à comissão: clima +6%.');
  saveCareer(false); render();
}
function staffBonus() {
  if (!S) return;
  if (S.staffTalkRound === S.round) { toast('A comissão já recebeu reconhecimento nesta semana.'); return; }
  const cost = staffWage();
  if (S.cash < cost) { toast('Caixa insuficiente para o bônus da comissão.'); return; }
  S.staffTalkRound = S.round;
  fin('Bônus para a comissão técnica', -cost, 'comissao');
  S.staffMorale = clamp((S.staffMorale == null ? 65 : S.staffMorale) + 14, 10, 100);
  toast('Bônus pago à comissão: clima +14%.');
  saveCareer(false); render();
}
function boardCheckpoint() {
  if (!S || S.seasonOver) return;
  const wk = S.round;
  if (wk !== 4 && wk !== 8) return;
  if (!Array.isArray(S.boardChecks)) S.boardChecks = [];
  const key = S.season + ':' + wk;
  if (S.boardChecks.includes(key)) return;
  S.boardChecks.push(key);
  const pos = sortedTable().findIndex((s) => s.team === myClub()) + 1;
  const need = OBJECTIVES[S.objective] ? OBJECTIVES[S.objective].need : 4;
  if (pos <= need) { S.board = clamp(S.board + 3, 5, 100); mail('Diretoria', `Balanço da semana ${wk}: no caminho`, `Você está em ${pos}º lugar e dentro da meta (${objectiveText()}). A diretoria aprovou o rumo e a confiança subiu para ${Math.round(S.board)}%.`, true, { link: 'club' }); }
  else { S.board = clamp(S.board - 2, 5, 100); mail('Diretoria', `Balanço da semana ${wk}: atenção`, `Você está em ${pos}º lugar, fora da meta (${objectiveText()}). A diretoria cobra reação; confiança atual ${Math.round(S.board)}%.`, false, { link: 'club' }); }
}
function maybeSpawnEvent() {
  if (!S || S.seasonOver || S.pendingEvent) return;
  if (Math.random() > 0.3) return;
  const kinds = [
    { id: 'fans', title: 'Torcida pede ingressos mais baratos', desc: 'A torcida organizada pede preço popular no próximo jogo em casa.', a: 'Aceitar: ingressos a 80% e torcida mais feliz', b: 'Recusar: manter o preço e focar na receita' },
    { id: 'sponsor', title: 'Patrocinador quer ação extra no estádio', desc: 'O patrocinador oferece um pagamento extra por uma ação no estádio.', a: 'Aceitar: +R$ 2 milhões no caixa', b: 'Recusar: agradar a torcida' },
  ];
  S.pendingEvent = { ...pick(kinds), week: S.round };
}
function resolveEvent(v) {
  const ev = S && S.pendingEvent; if (!ev) return;
  if (ev.id === 'fans') {
    if (v === 'a') { S.ticketPrice = 80; S.fanHappiness = clamp((S.fanHappiness || 60) + 8, 0, 100); toast('Ingressos a 80%: a torcida aprovou.'); }
    else { S.fanHappiness = clamp((S.fanHappiness || 60) - 2, 0, 100); toast('Preço mantido.'); }
  } else if (ev.id === 'sponsor') {
    if (v === 'a') { fin('Ação extra do patrocinador', 2000000, 'receita'); S.board = clamp(S.board + 2, 5, 100); toast('Ação aceita: +R$ 2 milhões no caixa.'); }
    else { S.fanHappiness = clamp((S.fanHappiness || 60) + 3, 0, 100); toast('Ação recusada: a torcida aprovou.'); }
  }
  S.pendingEvent = null; saveCareer(false); render();
}
function celebrateTitle() {
  if (typeof document === 'undefined' || !document.body) return;
  const old = document.getElementById('title-fx'); if (old) old.remove();
  const d = document.createElement('div'); d.id = 'title-fx'; d.className = 'title-fx';
  let html = '<div class="tfx-banner">🏆 CAMPEÃO! 🏆</div>';
  for (let i = 0; i < 44; i++) { const l = Math.random() * 100, dl = Math.random() * .9, du = 2 + Math.random() * 1.8, c = ['#f5c542', '#46e0a1', '#3fa9ff', '#ff7fb0', '#ff9f45'][i % 5]; html += `<i class="confetti" style="left:${l}%;animation-delay:${dl}s;animation-duration:${du}s;background:${c}"></i>`; }
  d.innerHTML = html; document.body.appendChild(d);
  try { sfx.play('trophy'); } catch (e) {}
  setTimeout(() => { try { d.remove(); } catch (e) {} }, 4200);
}
// ===== Partida ao vivo: início, HUD e painéis =====
function remapFormation(ids, formation) {
  const slots = FORMATIONS[formation];
  const used = new Set(); const out = [];
  const pool = ids.filter(Boolean).map((id) => ({ id, p: findSquadPlayer(id) })).filter((x) => x.p);
  for (const s of slots) {
    let best = null, bs = -1;
    pool.forEach((x) => { if (used.has(x.id)) return; const sc = affinity(x.p, s.pos) * 100 + x.p.ovr; if (sc > bs) { bs = sc; best = x; } });
    if (best) { used.add(best.id); out.push(best.id); } else out.push(null);
  }
  return out;
}
async function startMatch() {
  if (!S || S.seasonOver) { toast('A temporada terminou.'); return; }
  ensureLineup(); ensureRoles(); syncPlan();
  const fx = matchFixture(S.round);
  if (!fx) { toast('Não há partida nesta semana.'); return; }
  if (S.lineup.some((id) => !id)) { toast('Complete a escalação antes de começar.'); return; }
  const ev = weekEvent(S.round) || { c: 'liga', r: 0 };
  const okCount = S.squad.filter((p) => !isAbsent(p)).length;
  if (okCount >= 11) {
    const bad = S.lineup.map(findSquadPlayer).find((p) => p && isAbsent(p));
    if (bad) { toast(`${bad.name} não pode jogar (${bad.susp > 0 ? 'suspenso' : 'lesionado'}). Ajuste a escalação.`); return; }
  }
  const oppIdx = fx.home === 0 ? fx.away : fx.home;
  const userIsHome = fx.home === 0;
  // Um jogo entre dois técnicos da sala tem um resultado só. O primeiro a jogar
  // fica com a partida; o outro vê o resultado na tabela.
  if (sfcToken() && sfcLeagueCode()) {
    try {
      const d = await sfcClaimFixture(sfcLeagueCode(), ev.c, ev.r, S.teams[fx.home].name, S.teams[fx.away].name, S.season);
      if (d && d.claimed === false) {
        toast('Este jogo está com o outro técnico. O resultado aparece na tabela da sala.');
        sfcPullLeagueState();
        return;
      }
    } catch (e) {}
  }
  sfx.play('whistle');
  const ids = S.lineup.slice();
  const bench = S.squad.filter((p) => !ids.includes(p.id) && !isAbsent(p)).map((p) => p.id);
  const opp = S.teams[oppIdx];
  M = {
    fx, oppIdx, userIsHome, comp: ev.c, cupRound: ev.c === 'copa' ? ev.r : null,
    minute: 0, userScore: 0, oppScore: 0, posture: 'eq', planKey: S.plan,
    onField: ids, bench, startIds: ids.slice(), subsLeft: 5, subbedOff: [],
    trainedWeek: S.trainedRound === S.round,
    callUsed: false, callMinutes: 0, prepKey: (ensurePrep() || {}).key || null,
    stamina: S.trainedRound === S.round ? 100 : 92, oppStamina: 100,
    ballX: .5, ballY: .5, adv: 0, possTeam: null, poss: 50,
    vis: { pts: [{ x: .5, y: .5 }], t0: 0, dur: 1, kind: 'idle', team: 'user', push: 0.4, slot: null },
    events: [], goalList: [],
    stats: { uShots: 0, uOn: 0, oShots: 0, oOn: 0, uPoss: 0, oPoss: 0, uFouls: 0, oFouls: 0, uCorners: 0, oCorners: 0, uOffs: 0, oOffs: 0, uSaves: 0, oSaves: 0, uPasses: 0, oPasses: 0 },
    played: {}, hurt: {},
    tab: 'feed', subOut: null,
    paused: false, speed: 2, running: true, ended: false, halfShown: false, justScored: false,
    _wasPaused: false,
    uRating: teamRatingFor(ids, S.formation),
    oppFormation: opp.formation || '4-4-2', oppNames: (ensureAiTeamSquad(opp, oppIdx), opp.names || []), oppPlan: opp.plan || PLAN_DEFS.principal,
    cards: [], cardsCount: { yu: 0, yo: 0, ru: 0, ro: 0 }, yellowInMatch: {}, oppY: {}, expelled: [], newInj: [], injList: [], oppOut: [], oppSent: 0,
    timer: null,
  };
  ui.screen = 'match';
  ui.sameScreen = false;
  closeDrawer();
  render();
  renderMatchShell();
  if (M) addEvent(0, M.trainedWeek ? '✅ Treino da semana aplicado: o time entra preparado e mais inteiro.' : '⚠️ Treino da semana não aplicado: o time entra mal preparado, mais cansado e com mais risco de lesão.', M.trainedWeek ? 'info' : 'card');
  return M;
}
function renderMatchShell() {
  const u = myClub(), opp = S.teams[M.oppIdx];
  const homeT = M.userIsHome ? u : opp, awayT = M.userIsHome ? opp : u;
  $('#view').className = 'view match-view';
  $('#view').innerHTML = `
  <div class="mv">
    <header class="mh">
      <div class="mh-team"><span class="crest" style="${crestStyle(homeT.name,homeT.c1,homeT.c2)}">${esc(homeT.abbr)}</span><span class="nm">${esc(homeT.name)}</span><span class="mh-tag">CASA</span></div>
      <div class="mh-score"><span id="m-us">0</span><span>×</span><span id="m-os">0</span><span class="mh-clock" id="m-clock">0'</span></div>
      <div class="mh-team right"><span class="mh-tag">FORA</span><span class="nm">${esc(awayT.name)}</span><span class="crest" style="${crestStyle(awayT.name,awayT.c1,awayT.c2)}">${esc(awayT.abbr)}</span></div>
      <button class="btn small m-pause-btn" type="button" data-action="match-pause" id="m-pause" aria-label="Pausar" title="Pausar a partida (Espaço)">⏸ Pausar</button>
      <button class="icon-btn" type="button" data-action="match-speed" id="m-speed" style="width:auto;padding:0 .45rem;font-size:.68rem;font-weight:900" aria-label="Velocidade">⏩ 2x</button>
    </header>
    <div class="mb">
      <div class="m-pitch"><canvas id="pitch"></canvas><div class="goal-flash" id="m-flash"><div><div class="gf-title" id="gf-title"></div><div class="gf-sub" id="gf-sub"></div></div></div></div>
      <aside class="m-side">
        <div class="m-posture" id="m-posture"></div>
        <div class="m-actions">
          <button class="btn" type="button" data-action="match-call" id="m-call">🔥 Pedir raça</button>
          <button class="btn" type="button" data-action="match-sub-tab" id="m-subbtn">🔄 Substituir (5)</button>
        </div>
        <div class="m-tabs">
          <button class="m-tab" type="button" data-action="match-tab" data-v="feed" id="mt-feed">Lances</button>
          <button class="m-tab" type="button" data-action="match-tab" data-v="stats" id="mt-stats">Estatísticas</button>
          <button class="m-tab" type="button" data-action="match-tab" data-v="subs" id="mt-subs">Substituição</button>
          <button class="m-tab" type="button" data-action="match-tab" data-v="plan" id="mt-plan">Time</button>
        </div>
        <div class="m-panel" id="m-panel"></div>
      </aside>
    </div>
    <div class="m-overlay" id="m-overlay"><div class="m-overlay-card" id="m-overlay-card"></div></div>
  </div>`;
  startMatchLoop();
}
function updateMatchHud() {
  if (!M || ui.screen !== 'match') return;
  const us = $('#m-us');
  if (!us) return;
  us.textContent = M.userIsHome ? M.userScore : M.oppScore; $('#m-os').textContent = M.userIsHome ? M.oppScore : M.userScore; $('#m-clock').textContent = M.minute + "'";
  const pb=$('#m-pause'); pb.textContent = M.paused ? '▶ Continuar' : '⏸ Pausar'; pb.setAttribute('aria-label', M.paused ? 'Continuar' : 'Pausar'); pb.title = M.paused ? 'Continuar a partida (Espaço)' : 'Pausar a partida (Espaço)'; pb.classList.toggle('paused', !!M.paused);
  $('#m-speed').textContent = `⏩ ${M.speed}x`;
  $('#m-posture').innerHTML = POSTURE_KEYS.map((k) => `<button type="button" class="chip ${M.posture === k ? 'on' : ''}" data-action="match-posture" data-v="${k}">${POSTURE_M[k].label}</button>`).join('');
  const cb = $('#m-call');
  cb.disabled = M.callUsed;
  cb.textContent = M.callMinutes > 0 ? `🔥 Raça ${M.callMinutes}'` : '🔥 Pedir raça';
  const sbt = $('#m-subbtn');
  sbt.disabled = M.subsLeft <= 0;
  const tiredN = (M.onField || []).map(findSquadPlayer).filter((p) => p && p.cond < 45).length;
  sbt.textContent = `🔄 Substituir (${M.subsLeft})${tiredN > 0 ? ' ⚠️' + tiredN : ''}`;
  const tabs = { feed: $('#mt-feed'), stats: $('#mt-stats'), subs: $('#mt-subs'), plan: $('#mt-plan') };
  Object.keys(tabs).forEach((k) => { if (tabs[k]) tabs[k].classList.toggle('on', M.tab === k); });
  $('#m-panel').innerHTML = renderMatchPanel();
}
function renderMatchPanel() {
  if (M.tab === 'stats') {
    const st = M.stats;
    const poss = Math.round(M.poss);
    const row = (label, a, b) => `<div class="statline"><span class="sv">${a}</span><span class="sk">${label}</span><span class="sv">${b}</span></div>`;
    return `<div class="p-title">Estatísticas ao vivo</div>
      <div class="statline"><span class="sv">${poss}%</span><span class="sk">Posse de bola</span><span class="sv">${100 - poss}%</span></div>
      <div class="bar sm"><i style="width:${poss}%;background:#46e0a1"></i></div>
      ${row('Chutes', st.uShots, st.oShots)}
      ${row('Chutes a gol', st.uOn, st.oOn)}
      ${row('Gols', M.userScore, M.oppScore)}
      ${row('Defesas do goleiro', st.uSaves, st.oSaves)}
      ${row('Faltas', st.uFouls, st.oFouls)}
      ${row('Escanteios', st.uCorners, st.oCorners)}
      ${row('Impedimentos', st.uOffs, st.oOffs)}
      ${row('Amarelos', M.cardsCount.yu, M.cardsCount.yo)}
      ${row('Vermelhos', M.cardsCount.ru, M.cardsCount.ro)}
      <div class="p-hint">Fôlego do time: ${Math.round(M.stamina)}% · adversário: ${Math.round(M.oppStamina)}% · passes: ${st.uPasses} × ${st.oPasses}</div>`;
  }
  if (M.tab === 'plan') {
    const pl = curPlan();
    const rowChips = (label, map, key) => `<div class="instr-row"><span class="ik">${label}</span><span class="chips">${Object.keys(map).map((k) => `<button type="button" class="chip sm ${pl[key] === k ? 'on' : ''}" data-action="match-instr" data-k="${key}" data-v="${k}">${map[k].label}</button>`).join('')}</span></div>`;
    return `<div class="p-title">Time em campo</div>
      <div class="instr-row"><span class="ik">Plano</span><span class="chips">${PLAN_KEYS.map((k) => `<button type="button" class="chip sm ${S.plan === k ? 'on' : ''}" data-action="plan-select" data-v="${k}">${PLAN_LABEL[k]}</button>`).join('')}</span></div>
      <div class="instr-row"><span class="ik">Formação</span><span class="chips">${FORM_KEYS.map((k) => `<button type="button" class="chip sm ${S.formation === k ? 'on' : ''}" data-action="formation" data-v="${k}">${k}</button>`).join('')}</span></div>
      ${rowChips('Estilo', STYLES, 'style')}
      ${rowChips('Mental.', POSTURE_M, 'ment')}
      ${rowChips('Ritmo', TEMPO, 'tempo')}
      ${rowChips('Pressão', PRESS, 'press')}
      ${rowChips('Construção', BUILD, 'build')}
      ${rowChips('Largura', WIDTH, 'width')}
      ${rowChips('Linha', LINE, 'line')}
      ${rowChips('Marcação', MARK, 'mark')}
      ${rowChips('Trans. of.', TRANS_OF, 'tOf')}
      ${rowChips('Trans. def.', TRANS_DEF, 'tDef')}
      <div class="p-hint">As mudanças valem na hora: estilo, pressão e ritmo alteram o jogo e o desgaste do time. A postura também pode ser trocada nos botões acima do painel.</div>`;
  }
  if (M.tab === 'subs') {
    if (M.subsLeft <= 0) return '<div class="p-hint">Você já usou as 5 substituições.</div>';
    const slots = FORMATIONS[S.formation];
    if (M.subOut == null) {
      const emptySlots = M.onField.map((id, i) => ({ id, i })).filter((x) => !x.id);
      const order = M.onField.map((id, i) => ({ id, i })).filter((x) => x.id).sort((a, b) => {
        const pa = findSquadPlayer(a.id), pb = findSquadPlayer(b.id);
        return (pa ? pa.cond : 100) - (pb ? pb.cond : 100);
      });
      return `<div class="p-title">Quem sai? (${M.subsLeft} restantes)</div>
        ${emptySlots.map(({ i }) => `<button type="button" class="sub-row" data-action="sub-out" data-v="${i}"><span class="pos ${slots[i] ? slots[i].pos : ''}">${slots[i] ? slots[i].pos : ''}</span><span style="flex:1;min-width:0">🟥 Vaga aberta (expulsão) — colocar reserva</span></button>`).join('')}
        <div class="p-hint" style="margin-bottom:.35rem">Ordenado do mais cansado para o mais inteiro. Toque em um jogador para escolher o reserva.</div>
        ${order.map(({ id, i }) => {
          const p = findSquadPlayer(id);
          if (!p) return '';
          const s = slots[i];
          const tired = p.cond < 50 ? ' 🔋' : '';
          return `<button type="button" class="sub-row" data-action="sub-out" data-v="${i}"><span class="pos ${p.pos}">${s ? s.pos : p.pos}</span><span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(shortName(p.name))}${(M.played[id] || 0) ? `<span class="muted"> ${M.played[id]}'</span>` : ''}${M.hurt[id] ? ' 🩹' : ''}${tired}</span><span class="bar sm" style="width:2.2rem"><i style="width:${p.cond}%;background:${condColor(p.cond)}"></i></span><span class="ov">${p.ovr}</span></button>`;
        }).join('')}`;
    }
    const outP = findSquadPlayer(M.onField[M.subOut]);
    return `<div class="p-title">Entra no lugar de ${esc(outP ? shortName(outP.name) : '...')}</div>
      <button type="button" class="btn small ghost" data-action="sub-cancel" style="align-self:flex-start">← Voltar</button>
      ${M.bench.filter((id) => !(M.subbedOff || []).includes(id)).map((id) => {
        const p = findSquadPlayer(id);
        if (!p || isAbsent(p)) return '';
        return `<button type="button" class="sub-row" data-action="sub-in" data-id="${p.id}"><span class="pos ${p.pos}">${p.pos}</span><span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(shortName(p.name))}</span><span class="bar sm" style="width:2.2rem"><i style="width:${p.cond}%;background:${condColor(p.cond)}"></i></span><span class="ov">${p.ovr}</span></button>`;
      }).join('') || '<div class="p-hint">Sem reservas disponíveis.</div>'}`;
  }
  if (!M.events.length) return '<div class="p-hint">A bola vai rolar...</div>';
  return '<div class="p-title">Lances da partida</div>' + M.events.map((e) => `<div class="feed-item ${e.type === 'goal' ? 'goal' : e.type === 'card' ? 'card-ev' : ''}"><span class="mn">${e.min}'</span>${esc(e.text)}</div>`).join('') + '<div class="p-hint" style="margin-top:.4rem">Atalhos: Espaço pausa · S substituições · 1/2/3 postura · Esc fecha painel.</div>';
}
function addEvent(min, text, type) {
  if (!M) return;
  M.events.unshift({ min, text, type: type || 'info' });
  if (M.events.length > 40) M.events.length = 40;
}
function showFlash(title, sub) {
  const el = $('#m-flash');
  if (!el) return;
  $('#gf-title').textContent = title;
  $('#gf-sub').textContent = sub;
  el.querySelectorAll('.confetti').forEach((n) => n.remove());
  if (/GOL/.test(title)) { const cols = ['#fbbf24','#22c55e','#38bdf8','#f472b6','#fff']; for (let i = 0; i < 90; i++) { const c = document.createElement('i'); c.className = 'confetti'; c.style.left = (Math.random()*100)+'%'; c.style.background = cols[i%5]; c.style.animationDelay = (Math.random()*.35)+'s'; c.style.transform = 'rotate('+(Math.random()*360)+'deg)'; el.appendChild(c); } }
  el.classList.add('show');
  const t = $('#gf-title');
  t.style.animation = 'none'; void t.offsetWidth; t.style.animation = '';
  clearTimeout(showFlash._t);
  showFlash._t = setTimeout(() => { const e2 = $('#m-flash'); if (e2) e2.classList.remove('show'); }, 2600);
}
function matchPosture(v) {
  if (!M || M.ended || M.posture === v) return;
  M.posture = v;
  addEvent(M.minute, `📋 Nova postura do time: ${POSTURE_M[v].label}.`, 'info');
  updateMatchHud();
}
function matchCall() {
  if (!M || M.ended || M.callUsed) return;
  M.callUsed = true; M.callMinutes = 12;
  addEvent(M.minute, '🔥 O técnico pede raça! O time ganha um gás por 12 minutos.', 'info');
  updateMatchHud();
}
function matchSpeed() {
  if (!M) return;
  M.speed = M.speed === 2 ? 4 : M.speed === 4 ? 1 : 2;
  updateMatchHud();
}
function matchPause() {
  if (!M || M.ended) return;
  M.paused = !M.paused;
  M._wasPaused = !!M.paused;
  updateMatchHud();
  const ov = $('#m-overlay');
  if (!M.paused && M.running && !(ov && ov.classList.contains('show'))) scheduleTick();
}
function matchTab(tab) {
  if (!M) return;
  const wasSubs = (M.tab === 'subs');
  const enteringSubs = (tab === 'subs' && M.tab !== 'subs');
  if (wasSubs && tab !== 'subs') {
    M.subOut = null;
    if (M._wasPaused !== true) { M.paused = false; }
  }
  if (enteringSubs) {
    if (M.subsLeft <= 0) { toast('Você já usou as 5 substituições.'); updateMatchHud(); return; }
    if (!M.paused) { M._wasPaused = false; M.paused = true; try { clearTimeout(M.timer); } catch (e) {} }
    else { M._wasPaused = true; }
    M.subOut = null;
  }
  M.tab = tab;
  if (M.tab !== 'subs') M.subOut = null;
  if (!M.paused && M.running) scheduleTick();
  updateMatchHud();
}
function matchSubTab() {
  if (!M) return;
  if (M.subsLeft <= 0) { toast('Você já usou as 5 substituições.'); }
  if (!M.paused) { M._wasPaused = false; M.paused = true; try { clearTimeout(M.timer); } catch (e) {} } else { M._wasPaused = true; }
  M.tab = 'subs'; M.subOut = null; updateMatchHud();
}
function subOut(i) { if (!M || M.ended) return; M.subOut = i; M.tab = 'subs'; updateMatchHud(); }
function subCancel() { if (!M) return; M.subOut = null; if (!M._wasPaused) { M.paused = false; scheduleTick(); } updateMatchHud(); }
function doSubIn(id) {
  if (!M || M.ended || M.subsLeft <= 0 || M.subOut == null || !M.bench.includes(id) || (M.subbedOff || []).includes(id)) return;
  const slot = M.subOut;
  const outId = M.onField[slot];
  const pin = findSquadPlayer(id), pout = outId ? findSquadPlayer(outId) : null;
  M.onField[slot] = id;
  M.bench = M.bench.filter((b) => b !== id);
  if (!M.subbedOff) M.subbedOff = [];
  if (outId) { M.bench.push(outId); M.subbedOff.push(outId); }
  if (outId) delete M.hurt[outId];
  M.subsLeft--;
  M.subOut = null;
  M.tab = 'feed';
  if (!M._wasPaused) { M.paused = false; scheduleTick(); }
  M.uRating = teamRatingFor(M.onField, S.formation);
  M.stamina = Math.min(100, M.stamina + 10);
  addEvent(M.minute, pout ? `🔄 Substituição: entra ${pin ? pin.name : ''}, sai ${pout.name}.` : `🔄 Substituição: entra ${pin ? pin.name : ''}.`, 'sub');
  toast('Substituição feita!');
  updateMatchHud();
}
// ===== Partida: cartões, lesões e ações do motor =====
function userCard(m, direct) {
  sfx.play('card');
  const slots = FORMATIONS[S.formation];
  const cands = [];
  m.onField.forEach((id, i) => {
    if (!id || !slots[i]) return;
    const p = findSquadPlayer(id); if (!p) return;
    const pos = slots[i].pos;
    const w = pos === 'GOL' ? 0.12 : pos === 'ZAG' ? 2.2 : pos === 'LAT' ? 2.4 : pos === 'MEI' ? 2.6 : 1.2;
    cands.push({ i, id, p, w: w * (1 + (70 - p.def) * 0.008) });
  });
  if (!cands.length) return;
  let tot = 0; cands.forEach((c) => { tot += c.w; });
  let r = Math.random() * tot; let ch = cands[0];
  for (const c of cands) { r -= c.w; if (r <= 0) { ch = c; break; } }
  const p = ch.p, slot = ch.i, id = ch.id;
  const c = S.cards[id] || (S.cards[id] = { y: 0, r: 0, susp: 0 });
  if (direct) {
    c.r++; c.susp = Math.max(c.susp || 0, 1);
    m.onField[slot] = null;
    if (!m.expelled.includes(id)) m.expelled.push(id);
    m.cardsCount.ru++;
    m.cards.push({ min: m.minute, side: 'user', type: 'r', name: p.name });
    addEvent(m.minute, `🟥 Vermelho direto para ${p.name}! O time fica com um a menos.`, 'card');
    return;
  }
  c.y++;
  m.yellowInMatch[id] = (m.yellowInMatch[id] || 0) + 1;
  m.cardsCount.yu++;
  m.cards.push({ min: m.minute, side: 'user', type: 'y', name: p.name });
  if (m.yellowInMatch[id] >= 2) {
    c.r++; c.susp = Math.max(c.susp || 0, 1);
    m.onField[slot] = null;
    if (!m.expelled.includes(id)) m.expelled.push(id);
    m.cardsCount.ru++;
    m.cards.push({ min: m.minute, side: 'user', type: 'r', name: p.name });
    addEvent(m.minute, `🟨🟥 Segundo amarelo: ${p.name} está expulso!`, 'card');
  } else addEvent(m.minute, `🟨 Cartão amarelo para ${p.name}.`, 'card');
}
function oppCard(m, direct) {
  sfx.play('card');
  const names = m.oppNames || [];
  if (!names.length) return;
  const pool = [8, 9, 10, 5, 6, 7, 1, 2, 3, 4].filter((i) => names[i] && !(m.oppOut || []).includes(i));
  if (!pool.length) return;
  const r = Math.random();
  const atk = pool.filter((i) => i >= 8), mid = pool.filter((i) => i >= 5 && i < 8), def = pool.filter((i) => i < 5);
  const idx = pick(r < 0.5 && atk.length ? atk : r < 0.85 && mid.length ? mid : (def.length ? def : pool));
  const name = names[idx];
  const oppName = S.teams[m.oppIdx].name;
  if (direct) {
    m.oppSent = (m.oppSent || 0) + 1;
    if (!m.oppOut.includes(idx)) m.oppOut.push(idx);
    m.cardsCount.ro++;
    m.cards.push({ min: m.minute, side: 'opp', type: 'r', name });
    addEvent(m.minute, `🟥 Vermelho para ${name} (${oppName})! O adversário fica com um a menos.`, 'card');
    return;
  }
  m.oppY[idx] = (m.oppY[idx] || 0) + 1;
  m.cardsCount.yo++;
  m.cards.push({ min: m.minute, side: 'opp', type: 'y', name });
  if (m.oppY[idx] >= 2) {
    m.oppSent = (m.oppSent || 0) + 1;
    if (!m.oppOut.includes(idx)) m.oppOut.push(idx);
    m.cardsCount.ro++;
    m.cards.push({ min: m.minute, side: 'opp', type: 'r', name });
    addEvent(m.minute, `🟨🟥 Segundo amarelo: ${name} (${oppName}) está expulso!`, 'card');
  } else addEvent(m.minute, `🟨 Amarelo para ${name} (${oppName}).`, 'card');
}
function userInjury(m) {
  const cand = [];
  m.onField.forEach((id, i) => { if (id && !m.newInj.includes(id)) cand.push({ id, i }); });
  if (cand.length <= 8) return;
  let total = 0;
  const weights = cand.map((x) => { const p = findSquadPlayer(x.id); const w = Math.max(1, 110 - (p ? p.cond : 70) - (m.stamina < 60 ? 10 : 0)); total += w; return w; });
  let r = Math.random() * total; let chosen = cand[0];
  for (let k = 0; k < cand.length; k++) { r -= weights[k]; if (r <= 0) { chosen = cand[k]; break; } }
  const p = findSquadPlayer(chosen.id);
  if (!p) return;
  const weeks = randi(1, 3);
  const oppName = (S.teams[m.oppIdx] || {}).name || 'adversário';
  const half = m.minute <= 45 ? '1º tempo' : '2º tempo';
  markInjury(p, pick(INJ_TYPES), weeks, `Partida contra ${oppName} (${half})`);
  p.cond = clamp(p.cond - 15, 18, 100);
  m.newInj.push(p.id);
  m.injList.push({ name: p.name, weeks, type: p.injType });
  addEvent(m.minute, `🩹 ${p.name} sente uma lesão (${p.injType.toLowerCase()}) e cai no gramado.`, 'card');
  if (m.subsLeft > 0 && m.bench.length) {
    const slots = FORMATIONS[S.formation];
    const slotPos = slots[chosen.i] ? slots[chosen.i].pos : p.pos;
    let bId = null; let best = -1;
    m.bench.forEach((id) => {
      if ((m.subbedOff || []).includes(id)) return;
      const b = findSquadPlayer(id); if (!b || isAbsent(b)) return;
      const score = b.ovr * affinity(b, slotPos) + b.cond * 0.1;
      if (score > best) { best = score; bId = id; }
    });
    if (bId) {
      const pin = findSquadPlayer(bId);
      m.onField[chosen.i] = bId;
      m.bench = m.bench.filter((x) => x !== bId);
      if (!m.subbedOff) m.subbedOff = [];
      m.bench.push(p.id); m.subbedOff.push(p.id);
      m.subsLeft--;
      m.stamina = Math.min(100, m.stamina + 6);
      addEvent(m.minute, `🔄 Substituição forçada: entra ${pin ? pin.name : ''}, sai ${p.name}.`, 'sub');
    } else { m.hurt[p.id] = true; }
  } else { m.hurt[p.id] = true; addEvent(m.minute, `${p.name} segue em campo no sacrifício.`, 'card'); }
}
function gkOf(m) {
  const slots = FORMATIONS[S.formation];
  const id = m.onField[0];
  const p = id ? findSquadPlayer(id) : null;
  if (!p) return 50;
  if (slots[0] && slots[0].pos === 'GOL' && p.pos === 'GOL') return p.ref * 0.5 + p.posg * 0.3 + p.mao * 0.2;
  return clamp(p.ovr * 0.7, 35, 70);
}
function buildMovePts(m, atkIsUser, kind) {
  const dir = atkIsUser ? 1 : -1;
  const pts = [];
  let x = clamp(m.ballX, 0.08, 0.92), y = clamp(m.ballY, 0.12, 0.88);
  pts.push({ x, y });
  const steps = kind === 'shot' ? randi(3, 4) : kind === 'corner' ? 2 : randi(2, 3);
  const progTotal = kind === 'lost' ? 0.4 : kind === 'foul' ? 0.35 : kind === 'offside' ? 0.8 : 1;
  for (let i = 0; i < steps; i++) {
    const step = (0.15 + Math.random() * 0.12) * progTotal;
    let nx = clamp(x + dir * step, 0.08, 0.92);
    if (dir > 0) nx = Math.max(nx, Math.min(x + 0.04, 0.92)); else nx = Math.min(nx, Math.max(x - 0.04, 0.08));
    x = nx;
    y = clamp(y + (Math.random() - 0.5) * 0.46, 0.1, 0.9);
    pts.push({ x, y });
  }
  return pts;
}
function setVis(m, pts, kind, atkIsUser, push, slot) {
  const delay = (kind === 'goal' ? 1700 : 620) / (m.speed || 2);
  m.vis = { pts, t0: performance.now(), dur: delay, kind, team: atkIsUser ? 'user' : 'opp', push: push != null ? push : (kind === 'shot' || kind === 'goal' || kind === 'miss' || kind === 'save' ? 0.9 : kind === 'corner' ? 0.85 : kind === 'lost' ? 0.25 : 0.45), slot: slot != null ? slot : null };
  const last = pts[pts.length - 1];
  m.ballX = last.x; m.ballY = last.y;
}
function takerOf(m, kind) {
  const conf = S.takers && S.takers[kind] ? findSquadPlayer(S.takers[kind]) : null;
  if (conf && m.onField.includes(conf.id)) return conf;
  const attr = kind === 'pen' ? 'fin' : 'pas';
  const pool = m.onField.map(findSquadPlayer).filter((pl) => pl && pl.pos !== 'GOL');
  if (!pool.length) return null;
  return pool.slice().sort((a, b) => ((b[attr] || 0) + (b.fin || 0) * 0.4) - ((a[attr] || 0) + (a.fin || 0) * 0.4))[0];
}
function oppTakerOf(m, kind) {
  const team = S.teams[m.oppIdx];
  if (!team) return null;
  ensureAiTeamSquad(team, m.oppIdx);
  const byId = new Map((team.squad || []).map((x) => [x.id, x]));
  const pool = (team.lineup || []).map((id, i) => ({ pl: byId.get(id), i })).filter((x) => x.pl && x.pl.pos !== 'GOL' && !(m.oppOut || []).includes(x.i)).map((x) => x.pl);
  if (!pool.length) return null;
  const attr = kind === 'pen' ? 'fin' : 'pas';
  return pool.slice().sort((a, b) => ((b[attr] || 0) + (b.fin || 0) * 0.4) - ((a[attr] || 0) + (a.fin || 0) * 0.4))[0];
}
function pickAttacker(m, excludeId) {
  const slots = FORMATIONS[S.formation];
  const cands = [];
  m.onField.forEach((id, i) => {
    if (!id || id === excludeId || !slots[i]) return;
    const p = findSquadPlayer(id); if (!p) return;
    const pos = slots[i].pos;
    if (pos === 'GOL') return;
    const w = pos === 'ATA' ? 5 : pos === 'MEI' ? 2.6 : pos === 'LAT' ? 1.1 : 0.55;
    cands.push({ slot: i, p, w });
  });
  if (!cands.length) return { slot: -1, p: null };
  let tot = 0; cands.forEach((c) => { tot += c.w; });
  let r = Math.random() * tot; let ch = cands[0];
  for (const c of cands) { r -= c.w; if (r <= 0) { ch = c; break; } }
  return ch;
}
function pickAssist(m, shooterSlot) {
  if (Math.random() > 0.72) return null;
  const slots = FORMATIONS[S.formation];
  const cands = [];
  m.onField.forEach((id, i) => {
    if (!id || i === shooterSlot || !slots[i]) return;
    const p = findSquadPlayer(id); if (!p) return;
    const pos = slots[i].pos;
    if (pos === 'GOL') return;
    const w = (pos === 'MEI' ? 3 : pos === 'ATA' ? 2.4 : pos === 'LAT' ? 1.6 : 0.6) * (0.6 + p.pas / 100);
    cands.push({ i, p, w });
  });
  if (!cands.length) return null;
  let tot = 0; cands.forEach((c) => { tot += c.w; });
  let r = Math.random() * tot; let ch = cands[0];
  for (const c of cands) { r -= c.w; if (r <= 0) { ch = c; break; } }
  return ch.p;
}
function pickOppShooter(m) {
  const names = m.oppNames || [];
  if (!names.length) return 'Camisa 9';
  const pool = [8, 9, 10, 5, 6, 7, 1, 2, 3, 4].filter((i) => names[i] && !(m.oppOut || []).includes(i));
  if (!pool.length) return names[9] || 'Camisa 9';
  const r = Math.random();
  const atk = pool.filter((i) => i >= 8), mid = pool.filter((i) => i >= 5 && i < 8), def = pool.filter((i) => i < 5);
  const arr = r < 0.55 && atk.length ? atk : r < 0.9 && mid.length ? mid : (def.length ? def : pool);
  return names[pick(arr)];
}
function matchGoal(m, side, scorer, pid, assist) {
  sfx.play(side === 'user' ? 'goal' : 'goalOpp');
  try { sfx.play('crowd'); } catch (e) {}
  if (side === 'user') m.userScore++; else m.oppScore++;
  m.justScored = true;
  const team = side === 'user' ? myClub() : S.teams[m.oppIdx];
  m.goalList.push({ min: m.minute, side, scorer, pid: pid || null, assist: assist && assist.name ? assist.name : null, assistPid: assist && assist.id ? assist.id : null, team: team.name });
  if (side === 'user') addGoal(m.comp || 'liga', 0, scorer, pid || null);
  else addGoal(m.comp || 'liga', m.oppIdx, scorer, null);
  addEvent(m.minute, `⚽ GOL! ${scorer} (${team.name})${assist ? ' — assistência de ' + assist.name : ''}`, 'goal');
  showFlash('⚽ GOL!', `${team.name} · ${scorer}${assist ? ' (assist. ' + assist.name + ')' : ''} · ${m.minute}'`);
}
function doShot(m, atkIsUser, opts) {
  opts = opts || {};
  const dir = atkIsUser ? 1 : -1;
  const pts = buildMovePts(m, atkIsUser, 'shot');
  if (atkIsUser) {
    const pl = curPlan(); const eff = planEffect(pl);
    const sh = opts.shooter ? { slot: m.onField.indexOf(opts.shooter.id), p: opts.shooter } : pickAttacker(m, opts.assist ? opts.assist.id : null);
    m.stats.uShots++;
    const shoot = sh.p ? (sh.p.fin * 0.62 + sh.p.vel * 0.16 + sh.p.pas * 0.22) + (opts.quality || 0) : 66;
    const onT = clamp(0.33 + (shoot - 65) * 0.005 + (eff.chances - 1) * 0.03, 0.2, 0.54);
    const gkOpp = S.teams[m.oppIdx].strength - 4;
    let conv = clamp(0.31 + (shoot - 66) * 0.005 - (gkOpp - 74) * 0.004, 0.15, 0.48);
    if (sh.p && traitOf(sh.p) === 'artilheiro') conv = Math.min(0.64, conv + 0.08);
    if (Math.random() < onT) {
      m.stats.uOn++;
      if (Math.random() < conv) {
        pts.push({ x: 0.995, y: 0.5 + (Math.random() - .5) * 0.2 });
        matchGoal(m, 'user', sh.p ? sh.p.name : 'Camisa 9', sh.p ? sh.p.id : null, opts.assist || pickAssist(m, sh.slot));
        setVis(m, pts, 'goal', true, 0.95, sh.slot); return;
      }
      m.stats.oSaves++;
      pts.push({ x: 0.97, y: 0.5 + (Math.random() - .5) * 0.35 });
      addEvent(m.minute, `🧤 ${sh.p ? sh.p.name : 'O atacante'} ${pick(['chuta forte e o goleiro salva!', 'bate colocado e o goleiro espalma!', 'finaliza de dentro da área e o goleiro pega!'])}`, 'shot');
      setVis(m, pts, 'save', true, 0.9, sh.slot);
    } else {
      pts.push({ x: 0.985, y: (Math.random() < 0.5 ? 0.16 : 0.84) + (Math.random() - .5) * 0.12 });
      addEvent(m.minute, `⚡ ${sh.p ? sh.p.name : 'O atacante'} ${pick(MISS_USER)}`, 'shot');
      setVis(m, pts, 'miss', true, 0.9, sh.slot);
    }
  } else {
    const opp = S.teams[m.oppIdx];
    m.stats.oShots++;
    const shoot = opp.strength * 0.95 + (opts.quality || 0);
    const onT = clamp(0.32 + (shoot - 74) * 0.005, 0.2, 0.5);
    const gk = gkOf(m);
    let conv = clamp(0.31 + (shoot - 76) * 0.005 - (gk - 72) * 0.004, 0.15, 0.48);
    if ((m.onField || []).map(findSquadPlayer).some((x) => x && x.pos === 'GOL' && traitOf(x) === 'muralha')) conv = Math.max(0.1, conv - 0.06);
    const shooter = opts.shooterName || pickOppShooter(m);
    if (Math.random() < onT) {
      m.stats.oOn++;
      if (Math.random() < conv) {
        pts.push({ x: 0.005, y: 0.5 + (Math.random() - .5) * 0.2 });
        matchGoal(m, 'opp', shooter, null, null);
        setVis(m, pts, 'goal', false, 0.95, null); return;
      }
      m.stats.uSaves++;
      pts.push({ x: 0.03, y: 0.5 + (Math.random() - .5) * 0.35 });
      addEvent(m.minute, `🧤 Nosso goleiro salva o chute de ${shooter}!`, 'shot');
      setVis(m, pts, 'save', false, 0.9, null);
    } else {
      pts.push({ x: 0.015, y: (Math.random() < 0.5 ? 0.16 : 0.84) + (Math.random() - .5) * 0.12 });
      addEvent(m.minute, `😬 ${shooter} ${pick(MISS_OPP)}`, 'shot');
      setVis(m, pts, 'miss', false, 0.9, null);
    }
  }
}
function doCorner(m, atkIsUser) {
  const dir = atkIsUser ? 1 : -1;
  if (atkIsUser) m.stats.uCorners++; else m.stats.oCorners++;
  const pts = buildMovePts(m, atkIsUser, 'corner');
  pts.push({ x: dir > 0 ? 0.985 : 0.015, y: Math.random() < 0.5 ? 0.04 : 0.96 });
  const teamName = atkIsUser ? myClub().name : S.teams[m.oppIdx].name;
  const taker = atkIsUser ? takerOf(m, 'corner') : oppTakerOf(m, 'corner');
  const pas = taker ? taker.pas : 68;
  const chance = clamp(0.085 + (pas - 65) * 0.003, 0.05, 0.26);
  if (Math.random() < chance) {
    setVis(m, pts, 'corner', atkIsUser, 0.9, null);
    addEvent(m.minute, `🚩 ${taker ? taker.name + ' cobra o escanteio' : 'Escanteio'} para o ${teamName}... e a bola é cabeceada na área!`, 'shot');
    doShot(m, atkIsUser, atkIsUser ? { assist: taker, quality: (pas - 70) * 0.12 } : { quality: (pas - 70) * 0.12 });
    return;
  }
  addEvent(m.minute, `🚩 Escanteio para o ${teamName}${taker ? ', cobrado por ' + taker.name : ''}.`, 'info');
  setVis(m, pts, 'corner', atkIsUser, 0.85, null);
}
function doOffside(m, atkIsUser) {
  if (atkIsUser) m.stats.uOffs++; else m.stats.oOffs++;
  const pts = buildMovePts(m, atkIsUser, 'offside');
  const teamName = atkIsUser ? myClub().name : S.teams[m.oppIdx].name;
  addEvent(m.minute, `🚫 Impedimento marcado contra o ${teamName}.`, 'info');
  setVis(m, pts, 'offside', atkIsUser, 0.7, null);
}
function doPenalty(m, atkIsUser) {
  if (atkIsUser) {
    m.stats.uShots++;
    const taker = takerOf(m, 'pen');
    const takerFin = taker ? taker.fin * 0.7 + taker.pas * 0.3 : 68;
    const gk = S.teams[m.oppIdx].strength - 4;
    const conv = clamp(0.76 + (takerFin - 70) * 0.004 - (gk - 72) * 0.003, 0.58, 0.9);
    addEvent(m.minute, `⚠️ PÊNALTI para o ${myClub().name}!`, 'goal');
    const pts = [{ x: m.ballX, y: m.ballY }, { x: 0.5, y: 0.5 }, { x: 0.84, y: 0.5 + (Math.random() - .5) * 0.3 }];
    if (Math.random() < conv) {
      m.stats.uOn++;
      pts.push({ x: 0.995, y: 0.5 + (Math.random() - .5) * 0.16 });
      matchGoal(m, 'user', taker ? taker.name : 'Camisa 9', taker ? taker.id : null, null);
      setVis(m, pts, 'goal', true, 0.6, null);
    } else {
      m.stats.oSaves++;
      addEvent(m.minute, `🧤 O goleiro pega a cobrança de pênalti de ${taker ? taker.name : 'o batedor'}!`, 'shot');
      setVis(m, pts, 'save', true, 0.6, null);
    }
  } else {
    m.stats.oShots++;
    const oppTaker = oppTakerOf(m, 'pen');
    const shooter = oppTaker ? oppTaker.name : ((m.oppNames || [])[9] || 'Camisa 9');
    const gk = gkOf(m);
    const penQ = oppTaker ? oppTaker.fin * 0.7 + oppTaker.pas * 0.3 : S.teams[m.oppIdx].strength;
    const conv = clamp(0.76 + (penQ - 72) * 0.004 - (gk - 72) * 0.003, 0.58, 0.9);
    addEvent(m.minute, `⚠️ PÊNALTI para o ${S.teams[m.oppIdx].name}!`, 'card');
    const pts = [{ x: m.ballX, y: m.ballY }, { x: 0.5, y: 0.5 }, { x: 0.16, y: 0.5 + (Math.random() - .5) * 0.3 }];
    if (Math.random() < conv) {
      m.stats.oOn++;
      pts.push({ x: 0.005, y: 0.5 + (Math.random() - .5) * 0.16 });
      matchGoal(m, 'opp', shooter, null, null);
      setVis(m, pts, 'goal', false, 0.6, null);
    } else {
      m.stats.uSaves++;
      addEvent(m.minute, `🧤 Nosso goleiro pega o pênalti de ${shooter}!`, 'shot');
      setVis(m, pts, 'save', false, 0.6, null);
    }
  }
}
function foulCardFor(m, byUser) {
  const defEff = byUser ? planEffect(curPlan()) : planEffect(S.teams[m.oppIdx].plan || PLAN_DEFS.principal);
  const pY = clamp(0.15 * defEff.fouls, 0, 0.4);
  const pR = clamp(0.011 * defEff.fouls, 0, 0.05);
  const r = Math.random();
  if (r < pR) { if (byUser) userCard(m, true); else oppCard(m, true); return true; }
  if (r < pR + pY) { if (byUser) userCard(m, false); else oppCard(m, false); return true; }
  return false;
}
function doFoul(m, atkIsUser) {
  const pts = buildMovePts(m, atkIsUser, 'foul');
  const atkTeam = atkIsUser ? myClub().name : S.teams[m.oppIdx].name;
  const defTeam = atkIsUser ? S.teams[m.oppIdx].name : myClub().name;
  if (Math.random() < 0.055) {
    setVis(m, pts, 'foul', atkIsUser, 0.6, null);
    if (atkIsUser) m.stats.oFouls++; else m.stats.uFouls++;
    foulCardFor(m, !atkIsUser);
    doPenalty(m, atkIsUser);
    return;
  }
  if (atkIsUser) m.stats.oFouls++; else m.stats.uFouls++;
  addEvent(m.minute, `Falta do ${defTeam} sobre o ${atkTeam}.`, 'info');
  setVis(m, pts, 'foul', atkIsUser, 0.45, null);
  foulCardFor(m, !atkIsUser);
  if (Math.random() < 0.07) {
    const fk = atkIsUser ? takerOf(m, 'fk') : oppTakerOf(m, 'fk');
    addEvent(m.minute, `🎯 Cobrança de falta perigosa para o ${atkTeam}${fk ? ' — ' + fk.name + ' na bola' : ''}!`, 'shot');
    if (atkIsUser) doShot(m, true, { shooter: fk, quality: fk ? (fk.pas - 70) * 0.15 : 0 });
    else doShot(m, false, { shooterName: fk ? fk.name : null, quality: fk ? (fk.pas - 70) * 0.15 : 0 });
  }
}
function doLost(m, atkIsUser) {
  const pts = buildMovePts(m, atkIsUser, 'lost');
  const dir = atkIsUser ? 1 : -1;
  pts.push({ x: clamp(m.ballX - dir * 0.12, 0.08, 0.92), y: clamp(m.ballY + (Math.random() - .5) * 0.3, 0.1, 0.9) });
  const atkTeam = atkIsUser ? myClub().name : S.teams[m.oppIdx].name;
  const defTeam = atkIsUser ? S.teams[m.oppIdx].name : myClub().name;
  if (atkIsUser) m.stats.uPasses += 1; else m.stats.oPasses += 1;
  if (Math.random() < 0.3) addEvent(m.minute, `Recuperação de bola do ${defTeam}.`, 'info');
  setVis(m, pts, 'lost', atkIsUser, 0.3, null);
}
// ===== Partida: relógio e simulação minuto a minuto =====
function startMatchLoop() {
  const m = M;
  addEvent(0, m.userIsHome ? '🏟️ Bola rolando em casa!' : '✈️ Bola rolando fora de casa!', 'info');
  updateMatchHud();
  scheduleTick();
}
function scheduleTick() {
  const m = M;
  if (!m || m.ended || m.paused || !m.running) return;
  clearTimeout(m.timer);
  const delay = (m.justScored ? 1900 : 650) / m.speed;
  m.timer = setTimeout(() => { tick(); }, delay);
}
function tick() {
  const m = M;
  if (!m || m.ended || m.paused || !m.running) return;
  m.minute++;
  m.justScored = false;
  const pl = curPlan();
  const eff = planEffect(pl);
  applyWeekPrep(eff);
  const trained = m.trainedWeek !== false;
  const rm = roleMods(m);
  const po = POSTURE_M[m.posture];
  const opp = S.teams[m.oppIdx];
  const oppPl = opp.plan || PLAN_DEFS.principal;
  const oEff = planEffect(oppPl);
  const fitQ = staffQ('fitness');
  const dressF = dressingFactor();
  const osFx = oppStudyFx();
  const derby = isDerby(S.teams[m.oppIdx].name);
  const derbyF = derby ? 1.02 : 1;
  const onF = (m.onField || []).map(findSquadPlayer).filter(Boolean);
  const cntTrait = (k) => onF.filter((p) => traitOf(p) === k).length;
  const nXer = Math.min(2, cntTrait('xerife'));
  const nCer = Math.min(2, cntTrait('cerebro'));
  const nMar = Math.min(3, cntTrait('maratonista'));
  // fôlego: a tática (pressão, ritmo, mentalidade, marcação, transições) muda o desgaste
  m.stamina = clamp(m.stamina - Math.max(0.08, (0.19 + 0.10 * (eff.drain * po.drain - 1)) * (1 - (fitQ - 55) * 0.003)) * (1 - 0.06 * nMar) * (derby ? 1.03 : 1) * (trained ? 0.92 : 1.12), 20, 100);
  m.oppStamina = clamp(m.oppStamina - Math.max(0.08, 0.19 * oEff.drain * (0.95 + Math.random() * 0.1)), 20, 100);
  if (m.callMinutes > 0) m.callMinutes--;
  const fatU = 0.72 + 0.28 * (m.stamina / 100);
  const fatO = 0.72 + 0.28 * (m.oppStamina / 100);
  const call = m.callMinutes > 0 ? 1.08 : 1;
  const homeF = m.userIsHome ? 1.03 : 0.98;
  const fitF = 0.98 + 0.04 * (S.fit / 100);
  const hurtN = Object.keys(m.hurt || {}).filter((id) => m.onField.includes(id)).length;
  const nulls = m.onField.filter((x) => !x).length;
  const menF = Math.pow(0.80, nulls + hurtN * 0.5);
  const oppMenF = Math.pow(0.80, m.oppSent || 0);
  const readyF = trained ? 1.02 : 0.93;
  m.uRating = teamRatingFor(m.onField, S.formation);
  const uAtk = m.uRating * menF * fatU * fitF * readyF * po.atk * eff.atk * rm.atk * call * homeF * dressF * (osFx.atk || 1) * derbyF;
  const uDef = m.uRating * menF * fatU * fitF * readyF * po.def * eff.def * rm.def * call * homeF * (1 + 0.03 * nXer) * dressF * (osFx.def || 1) * derbyF;
  const uMid = m.uRating * menF * fatU * fitF * readyF * eff.mid * rm.mid * call * dressF * (osFx.mid || 1);
  const oAtk = opp.strength * oppMenF * fatO * oEff.atk;
  const oDef = opp.strength * oppMenF * fatO * oEff.def;
  const oMid = opp.strength * oppMenF * fatO * oEff.mid;
  // quem fica com a bola neste minuto (meio-campo, recuperação e pressão contam)
  const pUserBall = clamp(0.5 + (uMid - oMid) * 0.016 + (eff.recover - oEff.recover) * 0.04 + (m.possTeam === 'user' ? 0.06 : -0.06) + 0.02 * nCer, 0.25, 0.75);
  const atkIsUser = Math.random() < pUserBall;
  m.possTeam = atkIsUser ? 'user' : 'opp';
  if (atkIsUser) m.stats.uPoss++; else m.stats.oPoss++;
  m.poss = clamp(100 * (m.stats.uPoss + 0.6) / (m.stats.uPoss + m.stats.oPoss + 1.2), 22, 78);
  const tempo = atkIsUser ? TEMPO[pl.tempo].chances : TEMPO[oppPl.tempo].chances;
  const atk = atkIsUser ? uAtk : oAtk * (m.userIsHome ? 0.97 : 1.03);
  const def = atkIsUser ? oDef : uDef;
  const ratio = clamp(Math.pow(atk / Math.max(20, def), 1.15), 0.45, 2.1);
  const atkEff = atkIsUser ? eff : oEff;
  const foulsDef = atkIsUser ? oEff.fouls : eff.fouls;
  const pShot = clamp(0.20 * tempo * Math.pow(ratio, 0.8), 0.06, 0.42);
  const pCorner = 0.05 * atkEff.cross * (atkIsUser ? rm.cross * (0.6 + 0.4 * rm.wing) : 1);
  const pOff = 0.026 * (atkIsUser ? (pl.ment === 'of' ? 1.3 : 1) * (pl.line === 'alta' ? 1.4 : 1) : 1);
  const pFoul = 0.07 * foulsDef;
  const r = Math.random();
  if (r < pShot) doShot(m, atkIsUser);
  else if (r < pShot + pCorner) doCorner(m, atkIsUser);
  else if (r < pShot + pCorner + pOff) doOffside(m, atkIsUser);
  else if (r < pShot + pCorner + pOff + pFoul) doFoul(m, atkIsUser);
  else doLost(m, atkIsUser);
  // passes contabilizados pelo trajeto da bola
  const nPass = m.vis && m.vis.pts ? Math.max(0, m.vis.pts.length - 2) : 0;
  if (atkIsUser) m.stats.uPasses += nPass; else m.stats.oPasses += nPass;
  // lesão durante o jogo (condição, tática e DM contam)
  const injP = 0.0011 * (1 + (1 - m.stamina / 100) * 0.8 + (pl.press === 'alta' ? 0.35 : 0) + (pl.tempo === 'rapido' ? 0.2 : 0)) * (1 - (staffQ('medical') - 55) * 0.004) * (1 - S.fac.medical * 0.06) * (1 - coachSkillLevel('medical') * 0.03) * (trained ? 0.92 : 2.2);
  if (Math.random() < Math.max(0, injP)) userInjury(m);
  m.onField.forEach((id) => { if (id) m.played[id] = (m.played[id] || 0) + 1; });
  updateMatchHud();
  if (m.minute >= 90) {
    m.running = false;
    addEvent(90, '🏁 Fim de jogo!', 'info');
    showFlash('FIM DE JOGO', `${myClub().name} ${m.userScore} × ${m.oppScore} ${S.teams[m.oppIdx].name}`);
    updateMatchHud();
    clearTimeout(m.timer);
    m.timer = setTimeout(() => { if (M === m) finishMatch(); }, 1500 / m.speed);
    return;
  }
  if (m.minute === 45) {
    m.running = false;
    clearTimeout(m.timer);
    if (m.justScored) m.timer = setTimeout(() => { if (M === m && !m.ended) showHalftime(); }, 1900 / m.speed);
    else showHalftime();
    return;
  }
  scheduleTick();
}
function showHalftime() {
  const m = M;
  if (!m || m.ended) return;
  sfx.play('whistle');
  m.halfShown = true;
  const u = myClub(), opp = S.teams[m.oppIdx];
  const poss = Math.round(m.poss);
  let tip;
  if (m.stamina < 55) tip = 'O time está cansado. Considere uma substituição e um plano mais econômico (Defensivo ou ritmo lento).';
  else if (m.userScore > m.oppScore) tip = 'Você está na frente. Pode segurar com Retranca ou ampliar com Ofensiva.';
  else if (m.userScore < m.oppScore) tip = 'Você está atrás. Tente a postura Ofensiva e uma substituição se precisar.';
  else tip = 'Jogo empatado. Ajuste a postura e observe o fôlego do time.';
  $('#m-overlay-card').innerHTML = `<h2>Intervalo</h2>
    <div class="score-big">${esc(u.name)} ${m.userScore} × ${m.oppScore} ${esc(opp.name)}</div>
    <div class="row" style="justify-content:center;gap:.8rem;flex-wrap:wrap"><span class="small">Posse: <b>${poss}%</b> × <b>${100 - poss}%</b></span><span class="small">Chutes: <b>${m.stats.uShots}</b> × <b>${m.stats.oShots}</b></span><span class="small">Fôlego: <b>${Math.round(m.stamina)}%</b></span></div>
    <p class="small muted">${tip}</p>
    <div class="row wrap" style="justify-content:center;gap:.3rem;margin-bottom:.35rem"><span class="small muted">Postura:</span>${POSTURE_KEYS.map((k) => `<button type="button" class="chip sm ${m.posture === k ? 'on' : ''}" data-action="match-posture" data-v="${k}">${POSTURE_M[k].label}</button>`).join('')}</div>
    <div class="row wrap" style="justify-content:center;gap:.3rem;margin-bottom:.5rem"><span class="small muted">Plano:</span>${PLAN_KEYS.map((k) => `<button type="button" class="chip sm ${S.plan === k ? 'on' : ''}" data-action="plan-select" data-v="${k}">${PLAN_LABEL[k]}</button>`).join('')}</div>
    <button class="btn gold" type="button" data-action="half-continue">Continuar para o 2º tempo ▶</button>`;
  $('#m-overlay').classList.add('show');
  updateMatchHud();
}
function halfContinue() {
  const m = M;
  if (!m || m.ended) return;
  $('#m-overlay').classList.remove('show');
  m.stamina = Math.min(100, (m.stamina || 0) + 12);
  m.oppStamina = Math.min(100, (m.oppStamina || 0) + 12);
  m.paused = false;
  m.running = true;
  addEvent(m.minute, '▶️ Bola rolando para o segundo tempo!', 'info');
  updateMatchHud();
  scheduleTick();
}
async function finishMatch() {
  const m = M;
  if (!m || m.ended) return;
  m.ended = true;
  m.running = false;
  clearTimeout(m.timer);
  clearTimeout(showFlash._t);
  await applyAfterMatch(m);
  // A rodada já avançou: agora o servidor recebe a tabela e o calendário atualizados.
  if (S && (S.leagueCode || sfcLeagueCode()) && sfcToken()) { try { await sfcPushLeagueState(); } catch (e) {} }
  try { sfx.play(m.userScore > m.oppScore ? 'win' : m.userScore < m.oppScore ? 'lose' : 'draw'); } catch (e) {}
  try { saveCareer(false); } catch (e) {}
  M = null;
  ui.screen = 'result';
  ui.sameScreen = false;
  render();
  if (!openNextArrival() && S && S.squad.some((p) => p.dmState === 'pending' && (p.inj || 0) > 0)) openNextDMDecision();
}
// ===== Consequências da partida =====
async function applyAfterMatch(m) {
  const u = myClub();
  const oppIdx = m.oppIdx;
  const playedWeek = S.round;
  const ev = weekEvent(playedWeek) || { c: 'liga', r: Math.min(playedWeek, S.fixtures.length - 1) };
  const comp = ev.c, ref = ev.r;
  const ug = m.userScore, og = m.oppScore;
  const pl = curPlan(); const eff = planEffect(pl);
  let results = [];
  let userWon = ug > og, userLost = ug < og, pen = null;
  let prize = 0;
  if (comp === 'liga') {
    const aiFixtures = (S.fixtures[ref] || []).filter((fx) => !(fx.home === 0 || fx.away === 0));
    let serverResults = null;
    const tok = sfcToken();
    if (tok && aiFixtures.length) {
      const code = sfcLeagueCode();
      const fixtures = aiFixtures.map((fx) => ({ home: S.teams[fx.home].name, away: S.teams[fx.away].name, homeStrength: S.teams[fx.home].strength, awayStrength: S.teams[fx.away].strength }));
      try {
        if (code) {
          const d = await fetchSimulateRound(code, ref, fixtures);
          serverResults = d.results || null;
        } else {
          serverResults = [];
          for (const fx of fixtures) {
            const d = await fetchSimMatch(fx.homeStrength, fx.awayStrength);
            serverResults.push({ home: fx.home, away: fx.away, hg: d.homeGoals, ag: d.awayGoals, pen: null, winner: null });
          }
        }
      } catch (e) { serverResults = null; }
    }
    const resultMap = new Map();
    if (serverResults) serverResults.forEach((r) => { if (r) resultMap.set(String(r.home) + ':' + String(r.away), r); });
    (S.fixtures[ref] || []).forEach((fx) => {
      if (fx.home === 0 || fx.away === 0) {
        const hg = m.userIsHome ? ug : og, ag = m.userIsHome ? og : ug;
        results.push({ homeId: fx.home, awayId: fx.away, hg, ag, homeName: S.teams[fx.home].name, awayName: S.teams[fx.away].name });
        updateRow(fx.home, hg, ag); updateRow(fx.away, ag, hg);
      } else {
        const sr = resultMap.get(S.teams[fx.home].name + ':' + S.teams[fx.away].name);
        let hg, ag;
        if (sr) { hg = sr.hg; ag = sr.ag; }
        else {
          const sim = simMatch(S.teams[fx.home].strength, S.teams[fx.away].strength);
          hg = sim[0]; ag = sim[1];
        }
        results.push({ homeId: fx.home, awayId: fx.away, hg, ag, homeName: S.teams[fx.home].name, awayName: S.teams[fx.away].name });
        updateRow(fx.home, hg, ag); updateRow(fx.away, ag, hg);
        simScorers('liga', fx.home, hg); simScorers('liga', fx.away, ag);
      }
    });
    S.resultsByRound[ref] = results;
    // O outro técnico pode ter jogado esta rodada antes de você. Mantém os jogos da IA
    // que já estão no servidor e troca só o jogo do seu clube pelo resultado real.
    try {
      const tok = sfcToken();
      const code = sfcLeagueCode();
      const mine = results.find((r) => r.homeId === 0 || r.awayId === 0);
      if (tok && code && mine) {
        const d = await sfcGetLeagueState(code);
        const base = (d && d.state && Array.isArray(d.state.resultsByRound)) ? ((d.state.resultsByRound[ref]) || []) : [];
        if (base.length && base.length >= results.length - 1) {
          const nameIdx = {};
          S.teams.forEach((t, i) => { if (t && t.name) nameIdx[t.name] = i; });
          const merged = [];
          base.forEach((r) => {
            if (!r || !r.homeName || !r.awayName) return;
            if (r.homeName === mine.homeName && r.awayName === mine.awayName) return;
            const hi = nameIdx[r.homeName], ai = nameIdx[r.awayName];
            if (hi == null || ai == null) return;
            merged.push({ homeId: hi, awayId: ai, hg: r.hg, ag: r.ag, pen: r.pen || null, homeName: r.homeName, awayName: r.awayName });
          });
          merged.push(mine);
          results = merged;
          S.resultsByRound[ref] = results;
          rebuildLeagueTableFromResults();
          if (typeof d.version === 'number') sfcSetLeagueStateVersion(code, d.version);
        }
      }
    } catch (e) {}
  } else {
    const cupObj = comp === 'continental' ? S.continental : S.cup;
    if (!cupObj) { /* noop */ }
    const ties = (cupObj.ties[ref] || []).slice();
    const winners = [];
    for (const fx of ties) {
      let hg, ag, pn = null, wIdx;
      if (fx.home === 0 || fx.away === 0) {
        hg = m.userIsHome ? ug : og; ag = m.userIsHome ? og : ug;
        if (hg === ag) {
          const prob = clamp(0.5 + ((m.uRating || 70) - S.teams[oppIdx].strength) * 0.012 + (m.userIsHome ? 0.03 : -0.03), 0.3, 0.72);
          const userWinsPen = Math.random() < prob;
          let pup = randi(3, 5), pop = randi(3, 5);
          if (userWinsPen) { if (pup <= pop) pup = pop + 1; } else { if (pop <= pup) pop = pup + 1; }
          pn = m.userIsHome ? [pup, pop] : [pop, pup];
          pen = [pup, pop];
          wIdx = pn[0] > pn[1] ? fx.home : fx.away;
        } else wIdx = hg > ag ? fx.home : fx.away;
      } else {
        const t = await simCupTieAsync(fx);
        hg = t.res.hg; ag = t.res.ag; pn = t.res.pen; wIdx = t.w;
      }
      results.push({ homeId: fx.home, awayId: fx.away, hg, ag, pen: pn });
      winners.push(wIdx);
    }
    // Jogos da copa que o outro técnico já jogou valem para a sala: mantém o resultado
    // do servidor e troca só o seu confronto.
    try {
      const tok = sfcToken();
      const code = sfcLeagueCode();
      if (tok && code) {
        const d = await sfcGetLeagueState(code);
        const key = comp === 'continental' ? 'continental' : 'cup';
        const base = (d && d.state && d.state[key] && Array.isArray(d.state[key].results)) ? (d.state[key].results[ref] || []) : [];
        if (base.length) {
          const mine = results.find((r) => r.homeId === 0 || r.awayId === 0);
          const nameOf = (i) => (S.teams[i] && S.teams[i].name) || '';
          const byPair = new Map();
          base.forEach((r) => { if (r && r.homeName && r.awayName) byPair.set(r.homeName + ':' + r.awayName, r); });
          results = results.map((r) => {
            if (!r) return r;
            if (mine && r.homeId === mine.homeId && r.awayId === mine.awayId) return r;
            const s = byPair.get(nameOf(r.homeId) + ':' + nameOf(r.awayId));
            if (!s) return r;
            return { homeId: r.homeId, awayId: r.awayId, hg: s.hg, ag: s.ag, pen: s.pen || null };
          });
          winners.length = 0;
          results.forEach((r) => {
            const w = r.pen ? (r.pen[0] > r.pen[1] ? r.homeId : r.awayId) : (r.hg > r.ag ? r.homeId : (r.hg < r.ag ? r.awayId : r.homeId));
            winners.push(w);
          });
          if (typeof d.version === 'number') sfcSetLeagueStateVersion(code, d.version);
        }
      }
    } catch (e) {}
    cupObj.results[ref] = results;
    if (pen) { userWon = pen[0] > pen[1]; userLost = !userWon; }
    if (ref < 2) {
      const next = [];
      for (let i = 0; i < winners.length; i += 2) next.push({ home: winners[i], away: winners[i + 1] });
      cupObj.ties[ref + 1] = next;
      if (userWon) prize += CUP_PHASE_PRIZE[ref];
    } else {
      cupObj.champ = winners[0];
      if (winners[0] === 0) prize += (comp === 'continental' ? 8000000 : CUP_PRIZE);
    }
    if (userLost) {
      cupObj.userOut = true;
      cupObj.elimPhase = ref;
      for (let ph = ref + 1; ph <= 2; ph++) {
        const tiesN = (cupObj.ties[ph] || []).filter((fx) => fx && fx.home != null && fx.away != null);
        if (!tiesN.length) break;
        const wn = []; const rn = [];
        for (const fx of tiesN) { const t = await simCupTieAsync(fx); rn.push(t.res); wn.push(t.w); }
                 cupObj.results[ph] = rn;
        if (ph < 2) { const nn = []; for (let i = 0; i < wn.length; i += 2) nn.push({ home: wn[i], away: wn[i + 1] }); cupObj.ties[ph + 1] = nn; }
        else cupObj.champ = wn[0];
      }
      S.schedule = S.schedule.filter((e, i) => !(i > playedWeek && (e.c === 'copa' || e.c === 'continental')));
    }
  }
  // ===== estatísticas individuais, condição, suspensões e lesões =====
  const startSet = new Set((m.startIds || m.onField).filter(Boolean));
  const playedIds = new Set(Object.keys(m.played || {}));
  const expelledIds = m.expelled || [];
  const newInj = m.newInj || [];
  const goalsU = m.goalList.filter((g) => g.side === 'user');
  const cardsU = (m.cards || []).filter((c) => c.side === 'user');
  const base = userWon ? 7.0 : userLost ? 6.25 : 6.55;
  const perf = [];
  S.squad.forEach((p) => {
    const c = S.cards[p.id];
    if ((p.susp || 0) > 0 && !startSet.has(p.id) && playedIds.size) {
      p.susp = Math.max(0, p.susp - 1);
      if (p.susp === 0) mail('Comissão Técnica', `${p.name} cumpriu a suspensão`, `${p.name} já pode voltar a jogar.`, true);
    }
    if (c) {
      if (expelledIds.includes(p.id) && c.y >= 3) c.y -= 3;
      if (c.y >= 3 && !expelledIds.includes(p.id) && !(p.susp > 0 && !startSet.has(p.id))) {
        c.y -= 3; p.susp = Math.max(p.susp || 0, 1);
        mail('Comissão Técnica', `${p.name} está suspenso`, `${p.name} levou o terceiro cartão amarelo e fica de fora da próxima partida.`, false, { link: 'lineup' });
      }
    }
    const mins = (m.played && m.played[p.id]) || 0;
    if (mins > 0) {
      const g = goalsU.filter((x) => x.pid === p.id).length;
      const a = goalsU.filter((x) => x.assistPid === p.id).length;
      const yc = cardsU.filter((x) => x.type === 'y' && x.name === p.name).length;
      const rc = cardsU.filter((x) => x.type === 'r' && x.name === p.name).length;
      p.st.apps++; p.st.mins += mins; p.st.goals += g; p.st.assists += a; p.st.yc += yc; p.st.rc += rc;
      const posDrain = p.pos === 'GOL' ? 0.22 : p.pos === 'ZAG' ? 0.75 : p.pos === 'LAT' ? 1.05 : p.pos === 'MEI' ? 1.0 : 0.9;
      const drain = mins * 0.13 * posDrain * eff.drain * (1 - (staffQ('fitness') - 55) * 0.003) * (m.trainedWeek === false ? 1.35 : 1);
      p.cond = Math.round(clamp(p.cond - drain + 6, 10, 100));
      let r = base + randi(-5, 5) / 10 + g * 0.8 + a * 0.35 + (p.ovr - 70) * 0.012;
      if (expelledIds.includes(p.id)) r -= 1.2;
      r = clamp(r, 4.5, 9.8);
      if (mins < 30) r = 6.0 + (r - 6.0) * 0.6;
      p.st.ratingSum += r; p.st.ratingN++;
      p.form = clamp(p.form * 0.72 + clamp(55 + (r - 6.4) * 28, 5, 100) * 0.28, 5, 100);
      perf.push({ name: shortName(p.name), pos: p.pos, rating: r, notes: `${mins}'${g ? ` · ${g} gol${g > 1 ? 's' : ''}` : ''}${a ? ` · ${a} assist.` : ''}${yc ? ' · 🟨' : ''}${rc ? ' · 🟥' : ''}` });
    } else {
      p.cond = Math.round(clamp(p.cond + randi(8, 14) + 6, 0, 100));
      p.form = clamp(p.form + (55 - p.form) * 0.05, 5, 100);
    }
    if ((p.inj || 0) > 0 && !newInj.includes(p.id) && p.injRound !== S.round) {
      if (p.dmState == null) p.dmState = 'treat';
      p.inj--;
      if (p.inj <= 0) completeRecovery(p);
    }
    if (!p.arrivalPending && !(p.arriveAt != null && playedWeek < p.arriveAt)) {
      if (p.integrationMode === 'train' && p.integration != null && p.integration < 100) progressIntegration(p, 25);
      else if (p.integrationMode === 'direct' && p.integration != null && p.integration < 100) progressIntegration(p, mins > 0 ? 10 : 5);
    }
  });
  perf.sort((x, y) => y.rating - x.rating);
  // ===== moral, promessas e reclamações =====
  const morDelta = userWon ? 6 : userLost ? -6 : 1;
  const xiAvg = m.uRating || teamRatingFor(S.lineup, S.formation);
  S.squad.forEach((p) => {
    const mins = (m.played && m.played[p.id]) || 0;
    let d = mins > 0 ? morDelta : morDelta * 0.3;
    if (mins > 60) d += 1;
    if (p.morale < 45) d -= 0.4;
    if ((p.contract || 1) <= 1) d -= 0.3;
    p.morale = Math.round(clamp(p.morale + d, 10, 100));
  });
  S.promises = (S.promises || []).filter((pr) => {
    const p = findSquadPlayer(pr.pid); if (!p) return false;
    const mins = (m.played && m.played[p.id]) || 0;
    if (mins > 0) pr.played = (pr.played || 0) + 1;
    if (S.round < pr.until) return true;
    if ((pr.played || 0) >= 2) { p.morale = clamp(p.morale + 10, 10, 100); if (!S.promiseStats) S.promiseStats = { made: 0, kept: 0, broken: 0 }; S.promiseStats.kept++; mail('Comissão Técnica', `Promessa cumprida com ${p.name}`, `${p.name} jogou o suficiente e está satisfeito. A moral do jogador subiu.`, true); }
    else { p.morale = clamp(p.morale - 12, 10, 100); S.rep = clamp(S.rep - 1, 5, 100); if (!S.promiseStats) S.promiseStats = { made: 0, kept: 0, broken: 0 }; S.promiseStats.broken++; mail('Comissão Técnica', `Promessa quebrada com ${p.name}`, `${p.name} não recebeu o tempo de jogo prometido. A moral caiu e a reputação do técnico foi levemente afetada.`, false); }
    return false;
  });
  const newComplaints = [];
  S.squad.forEach((p) => {
    if (isAbsent(p) || p.loan || p.complaintSeason === S.season) return;
    const starter = p.ovr >= xiAvg - 2;
    const lowMins = p.st.apps >= 3 && p.st.mins < p.st.apps * 24;
    if (p.morale < 42 && starter && lowMins && S.round >= 5) {
      p.complaintSeason = S.season;
      const mm = mail(p.name, `${p.name} está insatisfeito`, `${p.name} (${p.pos}, geral ${p.ovr}) procurou a comissão: são ${p.st.apps} jogos e ${p.st.mins} minutos em campo nesta temporada. Ele quer mais oportunidades.`, false, { choices: [{ t: 'Prometer mais tempo de jogo', a: 'promise' }, { t: 'Exigir mais dedicação no treino', a: 'train' }, { t: 'Colocar na lista de vendas', a: 'list' }], note: 'Prometer: a moral sobe agora, mas se ele não jogar ao menos 2 dos próximos 4 jogos a moral cai e a reputação sofre. Exigir treino: a forma sobe e ele entra no treino individual, mas a moral cai. Lista de vendas: gera proposta de outro clube e derruba a moral.' });
      if (mm) mm.pid = p.id;
      newComplaints.push(p.name);
    }
  });
  // ===== diretoria =====
  const oppStr = S.teams[oppIdx].strength;
  const stronger = oppStr > xiAvg + 2;
  let boardD = userWon ? 3 + (stronger ? 2 : 0) : userLost ? -3 + (stronger ? 2 : 0) : 0.5;
  boardD += (ug - og) * 0.4;
  if (comp === 'copa' && userWon) boardD += 2;
  if (userLost && S.board < 30) boardD -= 1;
  S.board = Math.round(clamp(S.board + boardD, 5, 100));
  // Felicidade da torcida: sobe com vitórias, cai com derrotas
  const fanD = userWon ? (ug - og >= 3 ? 6 : 3) : userLost ? (og - ug >= 3 ? -6 : -3) : 1;
  S.fanHappiness = Math.round(clamp((S.fanHappiness || 60) + fanD, 0, 100));
  try { updateFansWeekly(); } catch (e) {}
  try { updateDressingWeekly(m); } catch (e) {}
  try { updateMedicalWeekly(); } catch (e) {}
  try { updateRivalry(S.teams[oppIdx].name, m); } catch (e) {}
  if (isDerby(S.teams[oppIdx].name)) {
    if (userWon) S.fanHappiness = clamp((S.fanHappiness || 60) + 3, 0, 100);
    else if (userLost) S.fanHappiness = clamp((S.fanHappiness || 60) - 2, 0, 100);
  }
  S.oppStudy = null;
  // Jogadores com moral muito baixa podem pedir para sair
  S.squad.forEach((p) => {
    if (p.morale < 30 && Math.random() < 0.3) {
      mail('Vestiário', `${p.name} quer sair`, `${p.name} (${p.pos}, geral ${p.ovr}) está insatisfeito e pediu para ser negociado. Considere vender ou conversar com o jogador.`, false, { link: 'squad', choices: [{ t: 'Conversar', a: 'talk' }, { t: 'Colocar à venda', a: 'list' }] });
    }
  });
  if (S.board < 35 && S.round % 3 === 2) mail('Diretoria', 'Pressão na diretoria', `A confiança da diretoria está em ${S.board}%. Ela espera uma reação: melhores resultados, equilíbrio financeiro e o objetivo da temporada (${objectiveText()}).`, false, { link: 'club' });
  // ===== finanças: receita, folha, manutenção e premiação entram no extrato =====
  const income = roundIncome(m.userIsHome);
  const wage = wageBill();
  const upk = upkeepCost();
  fin('Receita semana ' + (playedWeek + 1) + ': patrocínio' + (m.userIsHome ? ' + bilheteria' : ' + cota fora'), income, 'receita');
  if (prize > 0) fin('Premiação da Copa: ' + CUP_PHASES[ref], prize, 'premio');
  fin('Folha salarial (jogadores + comissão) · semana ' + (playedWeek + 1), -wage, 'salario');
  fin('Manutenção (estádio, CT, DM, base) · semana ' + (playedWeek + 1), -upk, 'manutencao');
  // Juros do empréstimo bancário
  const interest = bankInterest();
  if (interest > 0) { fin('Juros do empréstimo bancário', -interest, 'outros'); }
  const net = income + prize - wage - upk - interest;
  try { updateFinanceWeekly(income, prize, wage, upk); } catch (e) {}
  ensureMetaState();
  if (net > 0) { S.track.posWeeks = (S.track.posWeeks || 0) + 1; if (S.track.posWeeks > S.track.bestPosWeeks) S.track.bestPosWeeks = S.track.posWeeks; } else S.track.posWeeks = 0;
  try { noteWeekResult({ round: playedWeek, userWon, userLost, draw: !userWon && !userLost, ug, og, bestRating: perf.length ? perf[0].rating : 0, userIsHome: m.userIsHome, poss: Math.round(m.poss || 0), redCards: (m.cardsCount && m.cardsCount.ru) || 0 }); } catch (e) {}
  // ===== avanço do tempo =====
  S.round = playedWeek + 1;
  // Auto-save: salva automaticamente a cada semana avançada
  // Patrocínio: conta semanas restantes
  const sponsorNotes = tickSponsorsWeekly(userWon, ug, og);
  if (userWon && m.prepKey) unlockAch('foco_tatico');
  saveCareer(false);
  aiWeeklyActivity();
  if (userLost) S.streakLosses = (S.streakLosses || 0) + 1; else S.streakLosses = 0;
  const rec = { p: 0, w: 0, d: 0, l: 0 };
  const agg = (r) => { if (r.userWon) r.w++; else if (r.userLost) r.l++; else r.d++; };
  S.coachRecord.matches = (S.coachRecord.matches || 0) + 1;
  if (userWon) S.coachRecord.w = (S.coachRecord.w || 0) + 1; else if (userLost) S.coachRecord.l = (S.coachRecord.l || 0) + 1; else S.coachRecord.d = (S.coachRecord.d || 0) + 1;
  if (userWon) { S.unbeaten = (S.unbeaten || 0) + 1; } else if (userLost) { S.unbeaten = 0; }
  else S.unbeaten = (S.unbeaten || 0) + 1;
  ensureMetaState();
  if ((S.unbeaten || 0) > (S.track.bestUnbeaten || 0)) S.track.bestUnbeaten = S.unbeaten;
  // Desafio da semana: progresso
  if (S.weeklyChallenge && !S.weeklyChallenge.claimed && S.weeklyChallenge.round === playedWeek) {
    const wc = S.weeklyChallenge;
    if (wc.id === 'wc_wins2' && userWon) wc.progress = (wc.progress || 0) + 1;
    if (wc.id === 'wc_clean' && og === 0) wc.progress = (wc.progress || 0) + 1;
    if (wc.id === 'wc_goals3') wc.progress = (wc.progress || 0) + ug;
    if (wc.id === 'wc_pos4') { const sorted = sortedTable(); const pos = sorted.findIndex((s) => s.team === myClub()) + 1; if (pos <= 4) wc.progress = 1; }
    if (wc.progress >= wc.target) { wc.done = true; if (!wc.claimed) { wc.claimed = true; const rw = wc.reward || {}; if (rw.cash) { fin('Desafio da semana', rw.cash, 'premio'); } if (rw.rep) S.rep = clamp(S.rep + rw.rep, 5, 100); toast('Desafio da semana concluído!'); } }
  }
  if (userWon) S.winStreak = (S.winStreak || 0) + 1; else S.winStreak = 0;
  unlockAch('primeiro_jogo');
  if (userWon) unlockAch('primeira_vitoria');
  if ((S.unbeaten || 0) >= 5) unlockAch('invicto5');
  if ((S.unbeaten || 0) >= 10) unlockAch('invicto10');
  if (userWon && ug - og >= 4) unlockAch('goleada');
  if (userWon && ug - og >= 5) unlockAch('goleada5');
  if ((S.cleanSheetsCareer || 0) >= 10) unlockAch('muralha_career');
  if ((S.goalsCareer || 0) >= 100) unlockAch('artilheiro100');
  if ((S.cash || 0) >= 50000000) unlockAch('milionario');
  if ((S.rep || 0) >= 95) unlockAch('reputacao_max');
  if ((S.winStreak || 0) >= 5) unlockAch('sequencia_vitorias');
  try { const avg = (S.squad || []).reduce((a,p)=>a+(p.ovr||0),0)/Math.max(1,(S.squad||[]).length); if (avg >= 80) unlockAch('elenco_forte'); } catch(e){}
  if ((S.coachLevel || 1) >= 25) unlockAch('nivel_25');
  if ((S.coachLevel || 1) >= 50) unlockAch('nivel_50');
  if ((S.seasonCleanSheets || 0) >= 5) unlockAch('clean5_season');
  if ((S.seasonWins || 0) >= 10) unlockAch('vitorias_10_temporada');
  if ((S.seasonGoals || 0) >= 30) unlockAch('gols_30_temporada');
  if ((S.unbeaten || 0) >= 15) unlockAch('invicto_15');
  if ((S.winStreak || 0) >= 3) unlockAch('sequencia_3');
  if (userWon && ug - og >= 3) unlockAch('goleada_3');
  if ((S.cleanStreak || 0) >= 3) unlockAch('clean_streak_3');
  if ((S.cleanStreak || 0) >= 5) unlockAch('clean_streak_5');
  if ((S.coachRecord.w || 0) >= 10) unlockAch('10_vitorias_career');
  if ((S.coachRecord.w || 0) >= 50) unlockAch('50_vitorias_career');
  if ((S.rep || 0) >= 75) unlockAch('reputacao_75');
  if ((S.board || 0) >= 90) unlockAch('board_90');
  if ((S.cash || 0) >= 10000000) unlockAch('caixa_10mi');
  try { const avg2 = (S.squad || []).reduce((a,p)=>a+(p.ovr||0),0)/Math.max(1,(S.squad||[]).length); if (avg2 >= 75) unlockAch('elenco_75'); } catch(e){}
  if ((S.goalsCareer || 0) >= 50) unlockAch('gols_50_career');
  if ((S.cleanSheetsCareer || 0) >= 25) unlockAch('clean_25_career');
  if ((S.season || 1) >= 2) unlockAch('segunda_temporada');
  if ((S.winStreak || 0) >= 5 && (S.recentForm || []).every((x) => x === 'V') && (S.recentForm || []).length >= 5) { try { const last5 = (S.resultsByRound || []).slice(-5); const noConcede = last5.every((r) => { const og = r.homeId === 0 ? r.ag : r.hg; return og === 0; }); if (noConcede) unlockAch('forma_perfeita'); } catch (e) {} }
  completeWorks();
  try { staffWeeklyEvent(); } catch (e) {}
  try { boardCheckpoint(); } catch (e) {}
  try { maybeSpawnEvent(); } catch (e) {}
  const notes = [];
  const planName = PLAN_LABEL[S.plan] || 'Principal';
  notes.push(`Plano ${planName}: ataque ${fmt1(eff.atk * 100)}%, defesa ${fmt1(eff.def * 100)}%, desgaste ${fmt1(eff.drain * 100)}%. Fôlego final do time: ${Math.round(m.stamina)}%.`);
  notes.push(m.trainedWeek ? '🏋️ Treino da semana aplicado: o time entrou preparado (força, fôlego e menos risco de lesão).' : '⚠️ Treino da semana não aplicado: o time entrou mal preparado (menos força, mais desgaste e mais risco de lesão).');
  if (m.stamina < 40) notes.push('O time terminou exausto: considere plano mais econômico, treino de recuperação ou poupar titulares no próximo jogo.');
  notes.push(`Posse ${Math.round(m.poss)}% · chutes ${m.stats.uShots}×${m.stats.oShots} · faltas ${m.stats.uFouls}×${m.stats.oFouls} · escanteios ${m.stats.uCorners}×${m.stats.oCorners}.`);
  notes.push(`Financeiro da semana: receita +${money(income)}${prize ? ' e premiação +' + money(prize) : ''}, salários -${money(wage)}, manutenção -${money(upk)} → saldo ${net >= 0 ? '+' : ''}${money(net)}.`);
  if (m.hurt && Object.keys(m.hurt).length) notes.push('Jogadores lesionados que seguiram em campo: ' + Object.keys(m.hurt).filter((id) => m.played[id]).map((id) => { const p = findSquadPlayer(id); return p ? p.name : ''; }).filter(Boolean).join(', ') + '.');
  S.lastResult = {
    comp, round: ref,     cupRound: (comp === 'copa' || comp === 'continental') ? ref : null, userScore: ug, oppScore: og, oppIdx, userIsHome: m.userIsHome,
    userWon, userLost, pen, prize,
    stats: { uShots: m.stats.uShots, uOn: m.stats.uOn, oShots: m.stats.oShots, oOn: m.stats.oOn, poss: Math.round(m.poss), uFouls: m.stats.uFouls, oFouls: m.stats.oFouls, uCorners: m.stats.uCorners, oCorners: m.stats.oCorners, uOffs: m.stats.uOffs, oOffs: m.stats.oOffs, uSaves: m.stats.uSaves, oSaves: m.stats.oSaves },
    goalList: m.goalList.slice(), results, income, boardD, morDelta, fin: { income, wage, upkeep: upk, prize, net },
    cards: (m.cards || []).slice(), cardsCount: m.cardsCount || { yu: 0, yo: 0, ru: 0, ro: 0 }, injList: (m.injList || []).slice(),
    perf: perf.slice(0, 8), notes,
  };
  // ===== mensagens =====
  const oppName = S.teams[oppIdx].name;
  const gU = m.goalList.filter((g) => g.side === 'user').map((g) => `${g.scorer} ${g.min}'`).join(', ');
  const gO = m.goalList.filter((g) => g.side === 'opp').map((g) => `${g.scorer} ${g.min}'`).join(', ');
  const head1 = userWon ? (comp === 'copa' ? `Classificado! ${u.name} ${ug} × ${og} ${oppName}` : `Vitória! ${u.name} ${ug} × ${og} ${oppName}`) : userLost ? (comp === 'copa' ? `Eliminado: ${u.name} ${ug} × ${og} ${oppName}` : `Derrota: ${u.name} ${ug} × ${og} ${oppName}`) : `Empate: ${u.name} ${ug} × ${og} ${oppName}`;
  const compLabel = comp === 'copa' ? `Copa · ${CUP_PHASES[ref]}` : (comp === 'continental' ? `Continental · ${CUP_PHASES[ref]}` : `Rodada ${ref + 1}`);
  let line;
  if (pen) line = `pela ${compLabel}, ${u.name} empatou em ${ug} a ${og} com ${oppName} e ${userWon ? 'venceu' : 'perdeu'} nos pênaltis por ${pen[0]} a ${pen[1]}.`;
  else line = `pela ${compLabel}, ${u.name} ${userWon ? 'venceu' : userLost ? 'perdeu para' : 'empatou com'} ${oppName} por ${ug} a ${og}.`;
  mail('Imprensa', head1, `${line.charAt(0).toUpperCase() + line.slice(1)}${gU ? ' Gols do time: ' + gU + '.' : ''}${gO ? ' Gols do adversário: ' + gO + '.' : ''}`, true, { link: 'result' });
  if (comp === 'copa') {
    if (userLost) {
      const cupObj2 = comp === 'continental' ? S.continental : S.cup;
      const linkScr = comp === 'continental' ? 'continental' : 'cup';
      const compName = comp === 'continental' ? 'Continental' : 'Copa';
      mail(compName, `Fim da linha no ${compName}`, `O ${u.name} se despede nas ${CUP_PHASES[ref].toLowerCase()}.${cupObj2 && cupObj2.champ != null ? ' O campeão é o ' + S.teams[cupObj2.champ].name + '.' : ''}`, true, { link: linkScr });
    }
    else if (ref === 2) mail('Diretoria', 'CAMPEÃO DA COPA!', `Parabéns, ${S.coach}! O ${u.name} venceu a Copa e levou ${money(CUP_PRIZE)} de premiação.`, true, { link: 'result' });
    else mail('Copa', `Vaga nas ${CUP_PHASES[ref + 1].toLowerCase()}`, `O ${u.name} venceu e avança na Copa. Prêmio: ${money(CUP_PHASE_PRIZE[ref])}, lançado no extrato.`, true, { link: 'cup' });
  }
  // ===== mensagens com decisão que afetam moral, diretoria e resultado em campo =====
  if (userLost && (S.streakLosses || 0) >= 2 && S.board < 60) {
    const dup = (S.inbox || []).some((mm) => mm.from === 'Diretoria' && /reuni.o de emerg.ncia/i.test(mm.subject) && mm.round >= S.round - 1 && !mm.done);
    if (!dup) mail('Diretoria', 'Reunião de emergência', `O ${u.name} perdeu ${S.streakLosses} seguidas e a confiança caiu para ${S.board}%. Como você reage? A escolha afeta a moral do elenco e a confiança da diretoria, que pesam no rendimento em campo.`, false, { choices: [{ t: 'Prometer reação (confiança +2, moral -2)', a: 'turnaround' }, { t: 'Assumir a culpa (moral +2, confiança -1)', a: 'assume' }, { t: 'Cobrar o elenco (moral -3, confiança +1)', a: 'blame' }], note: 'A escolha afeta a moral do elenco e a confiança da diretoria, que pesam no rendimento em campo.' });
  }
  if (userWon && (S.unbeaten || 0) >= 3 && S.round % 3 === 0) {
    const dup = (S.inbox || []).some((mm) => mm.from === 'Imprensa' && /manter o foco/i.test(mm.subject) && mm.round >= S.round - 1 && !mm.done);
    if (!dup) mail('Imprensa', 'Manter o foco', `O ${u.name} está invicto há ${S.unbeaten} jogos. Como você conduz o momento? A escolha afeta a moral e a forma do elenco, que pesam no rendimento em campo.`, false, { choices: [{ t: 'Elogiar o elenco (moral +3)', a: 'praise' }, { t: 'Cobrar foco (forma +2, moral -1, confiança +1)', a: 'focus' }, { t: 'Dar folga (condição +5, moral +1)', a: 'restteam' }], note: 'A escolha afeta a moral e a forma do elenco, que pesam no rendimento em campo.' });
  }
  if (userLost && S.board < 40) {
    const dup = (S.inbox || []).some((mm) => mm.from === 'Diretoria' && /press.o da diretoria/i.test(mm.subject) && mm.round >= S.round - 1 && !mm.done);
    if (!dup) mail('Diretoria', 'Pressão da diretoria', `A confiança caiu para ${S.board}%. A diretoria quer uma resposta imediata.`, false, { choices: [{ t: 'Prometer reação (confiança +2, moral -2)', a: 'turnaround' }, { t: 'Pressionar o time (forma +2, moral -1, confiança +1)', a: 'press' }, { t: 'Assumir a culpa (moral +2, confiança -1)', a: 'assume' }], note: 'A escolha afeta a moral do elenco e a confiança da diretoria, que pesam no rendimento em campo.' });
  }
  if (S.round >= S.schedule.length) {
    finishSeason();
  } else {
    generateOffers();
    S.squad.forEach((p) => { if (!p.loan && (p.contract || 1) <= 1 && p.contractWarn !== S.season && S.round % 3 === 1) { p.contractWarn = S.season; mail('Diretoria', `Contrato de ${p.name} termina nesta temporada`, `${p.name} (${p.pos}, geral ${p.ovr}) tem contrato até o fim da temporada ${S.season} e pode sair de graça se não renovar. Renove com a janela aberta (semanas 1–2 e 9–11).`, false, { link: 'squad' }); } });
    if (S.round === 0 || S.round === 8) mail('Diretoria', 'Janela de transferências aberta', `A janela está aberta até a semana ${S.round === 0 ? 2 : 11}. Contrate reforços, venda jogadores e renove contratos em Mercado.`, false, { link: 'market' });
    if (newComplaints.length) toast(`${newComplaints[0]} pediu para conversar. Veja Mensagens.`);
  }
  // ===== XP do técnico =====
  const xpAmount = userWon ? 30 : userLost ? 10 : 15;
  const xpKey = 'm:' + S.season + ':' + comp + ':' + ref;
  const xpInfo = awardCoachXp(xpAmount, xpKey);
  if (xpInfo) {
    if (!S.lastResult) S.lastResult = {};
    S.lastResult.xp = xpInfo;
  }
  // Conquistas de partida
  try {
    const _ug = m.goalList.filter((g) => g.side === 'user');
    const _sc = {};
    _ug.forEach((g) => { _sc[g.scorer] = (_sc[g.scorer] || 0) + 1; });
    if (Object.values(_sc).some((c) => c >= 3)) unlockAch('hat_trick');
  } catch (e) {}
  saveCareer(false);
}
// ===== Desenho do campo (2D) =====
function drawDot(ctx, x, y, R, color, num, ring) {
  if (ring) { ctx.beginPath(); ctx.arc(x, y, R * 1.45, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = Math.max(1.2, R * 0.28); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2);
  ctx.fillStyle = color; ctx.fill();
  ctx.lineWidth = Math.max(1, R * 0.3); ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.stroke();
  if (num) {
    ctx.fillStyle = 'rgba(4,19,31,.9)';
    ctx.font = `900 ${Math.max(6, R * 1.02)}px system-ui,sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(num, x, y + 0.5);
  }
}
function visBall(m, now) {
  const vis = m.vis || {};
  const pts = vis.pts || [];
  if (!pts.length || !vis.t0) return { x: m.ballX, y: m.ballY };
  if (now < vis.t0) return pts[0];
  const f = clamp((now - vis.t0) / Math.max(1, vis.dur), 0, 1);
  const idx = f * (pts.length - 1);
  const i0 = Math.floor(idx), i1 = Math.min(pts.length - 1, i0 + 1), k = idx - i0;
  return { x: pts[i0].x + (pts[i1].x - pts[i0].x) * k, y: pts[i0].y + (pts[i1].y - pts[i0].y) * k };
}
function teamPositions(m, isUser, ball, t) {
  const slots = FORMATIONS[isUser ? S.formation : m.oppFormation] || FORMATIONS['4-4-2'];
  const dir = isUser ? 1 : -1;
  const sideKey = isUser ? 'user' : 'opp';
  const attacking = !!(m.vis && m.vis.team === sideKey);
  const eff = isUser ? planEffect(curPlan()) : planEffect(S.teams[m.oppIdx].plan || PLAN_DEFS.principal);
  const po = POSTURE_M[isUser ? m.posture : 'eq'];
  const lineShift = eff.lineLevel === 'alta' ? 0.045 : eff.lineLevel === 'baixa' ? -0.035 : 0;
  const push = (attacking ? 0.05 + 0.08 * ((m.vis && m.vis.push) || 0.4) : -0.025) + po.shift * 0.45 + lineShift;
  const out = [];
  slots.forEach((s, i) => {
    if (isUser) { if (!m.onField[i]) { out.push(null); return; } }
    else if ((m.oppOut || []).includes(i)) { out.push(null); return; }
    let px = isUser ? (1 - s.y) : s.y;
    let py = s.x;
    const adv = s.pos === 'ATA' ? 1.25 : s.pos === 'MEI' ? 1 : s.pos === 'GOL' ? 0.25 : 0.8;
    px += dir * push * adv;
    if (s.pos !== 'GOL') {
      const dx = ball.x - px, dy = ball.y - py;
      const d = Math.hypot(dx, dy);
      const pull = (attacking ? 0.2 : 0.15) * Math.exp(-d * 2.2);
      px += dx * pull + Math.sin(t * 1.3 + i * 1.9 + (isUser ? 0 : 3)) * 0.008;
      py += dy * pull * 1.7 + Math.cos(t * 1.05 + i * 2.3 + (isUser ? 0 : 2)) * 0.016;
    } else {
      px += (ball.x - 0.5) * dir * 0.04;
      py = 0.5 + (ball.y - 0.5) * 0.22;
    }
    out.push({ x: clamp(px, 0.03, 0.97), y: clamp(py, 0.05, 0.95), pos: s.pos, id: isUser ? m.onField[i] : null });
  });
  return out;
}
function drawPitch(now) {
  const cv = document.getElementById('pitch');
  const m = M;
  if (!cv || !m) return;
  const rect = cv.getBoundingClientRect();
  if (rect.width < 20 || rect.height < 20) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = Math.round(rect.width * dpr), H = Math.round(rect.height * dpr);
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  const ctx = cv.getContext('2d');
  const w = rect.width, h = rect.height;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const stripes = 10;
  const colors = ['#1c7a43', '#218a4c'];
  for (let i = 0; i < stripes; i++) { ctx.fillStyle = colors[i % 2]; ctx.fillRect(i * w / stripes, 0, w / stripes + 1, h); }
  const pad = Math.max(7, Math.min(w, h) * 0.045);
  const fx = pad, fy = pad, fw = w - pad * 2, fh = h - pad * 2;
  ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = Math.max(1, w * 0.004);
  ctx.strokeRect(fx, fy, fw, fh);
  ctx.beginPath(); ctx.moveTo(fx + fw / 2, fy); ctx.lineTo(fx + fw / 2, fy + fh); ctx.stroke();
  ctx.beginPath(); ctx.arc(fx + fw / 2, fy + fh / 2, fh * 0.15, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(fx + fw / 2, fy + fh / 2, Math.max(1.5, w * 0.006), 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fill();
  const pbW = fw * 0.13, pbH = fh * 0.56;
  ctx.strokeRect(fx, fy + fh / 2 - pbH / 2, pbW, pbH);
  ctx.strokeRect(fx + fw - pbW, fy + fh / 2 - pbH / 2, pbW, pbH);
  const gbW = fw * 0.05, gbH = fh * 0.26;
  ctx.strokeRect(fx, fy + fh / 2 - gbH / 2, gbW, gbH);
  ctx.strokeRect(fx + fw - gbW, fy + fh / 2 - gbH / 2, gbW, gbH);
  const t = now / 1000;
  const u = myClub(), opp = S.teams[m.oppIdx];
  const ball = visBall(m, now);
  const mapX = (x) => fx + clamp(x, 0.02, 0.98) * fw;
  const mapY = (y) => fy + clamp(y, 0.02, 0.98) * fh;
  const R = Math.max(3.4, Math.min(w, h) * 0.03);
  const posU = teamPositions(m, true, ball, t);
  const posO = teamPositions(m, false, ball, t);
  const vis = m.vis || {};
  posU.forEach((p, i) => {
    if (!p) return;
    const ring = vis.team === 'user' && vis.slot === i && now - (vis.t0 || 0) < (vis.dur || 0);
    drawDot(ctx, mapX(p.x), mapY(p.y), R, u.c1, String(i + 1), ring);
  });
  posO.forEach((p, i) => {
    if (!p) return;
    drawDot(ctx, mapX(p.x), mapY(p.y), R, opp.c1, String(i + 1), false);
  });
  const bx = mapX(ball.x), by = mapY(ball.y);
  if (vis.pts && vis.pts.length > 1 && now - (vis.t0 || 0) < (vis.dur || 0)) {
    ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = Math.max(1, w * 0.003); ctx.setLineDash([3, 3]);
    ctx.beginPath();
    vis.pts.forEach((pt, i) => { const px = mapX(pt.x), py = mapY(pt.y); if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); });
    ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.beginPath(); ctx.arc(bx, by, R * 0.62, 0, Math.PI * 2); ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fill();
  ctx.beginPath(); ctx.arc(bx, by, R * 0.5, 0, Math.PI * 2); ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.stroke();
}
function loop(now) {
  if (ui.screen === 'match' && M) drawPitch(now);
  requestAnimationFrame(loop);
}
// ===== Ações de escalação, tática e treino =====
function inMatch() { return ui.screen === 'match' && M && !M.ended; }
function changeFormation(f) {
  if (!FORMATIONS[f] || S.formation === f) return;
  if (inMatch()) {
    S.formation = f;
    M.onField = remapFormation(M.onField, f);
    S.roles = {}; ensureRoles();
    M.uRating = teamRatingFor(M.onField, S.formation);
    addEvent(M.minute, `📋 Formação alterada para ${f}.`, 'info');
    toast(`Formação ${f} em campo.`);
    if (S && S.leagueCode && sfcToken()) sfcPushLeagueState();
    updateMatchHud();
    return;
  }
  S.formation = f;
  S.lineup = autoLineup(S.squad, f);
  S.roles = {};
  ui.selSlot = null;
  ensureLineup(); ensureRoles(); syncPlan();
  toast(`Formação ${f} aplicada.`);
  saveCareer(false);
  if (S && S.leagueCode && sfcToken()) sfcPushLeagueState();
  render();
}
function lineupSlotTap(i) {
  if (ui.selSlot == null) { ui.selSlot = i; render(); return; }
  if (ui.selSlot === i) { ui.selSlot = null; render(); return; }
  const a = S.lineup[ui.selSlot], b = S.lineup[i];
  const pb = b ? findSquadPlayer(b) : null;
  if (pb && isAbsent(pb)) { toast(`${pb.name} não pode jogar (${pb.susp > 0 ? 'suspenso' : 'lesionado'}).`); return; }
  S.lineup[ui.selSlot] = b; S.lineup[i] = a;
  ui.selSlot = null;
  toast('Titulares trocados de posição.');
  saveCareer(false);
  render();
}
function lineupBenchTap(id) {
  if (ui.selSlot == null) { toast('Toque primeiro em um titular no campo.'); return; }
  const pin = findSquadPlayer(id);
  if (pin && isAbsent(pin)) { toast(`${pin.name} não pode jogar (${pin.susp > 0 ? 'suspenso' : 'lesionado'}).`); return; }
  S.lineup[ui.selSlot] = id;
  ui.selSlot = null;
  ensureLineup(); ensureRoles();
  toast('Escalação atualizada.');
  saveCareer(false);
  render();
}
function autoXI() {
  S.lineup = autoLineup(S.squad, S.formation);
  S.roles = {};
  ui.selSlot = null;
  ensureRoles();
  toast('Melhor XI escalado.');
  saveCareer(false);
  render();
}
function setRole(kind, id) {
  if (!findSquadPlayer(id)) return;
  if (kind === 'captain') S.captain = id;
  else if (S.takers && S.takers[kind] != null) S.takers[kind] = id;
  saveCareer(false);
  render();
}
function slotRole(k) {
  if (ui.selSlot == null) return;
  S.roles[ui.selSlot] = k;
  toast('Função individual: ' + roleLabelFor(FORMATIONS[S.formation][ui.selSlot].pos, k));
  saveCareer(false);
  render();
}
function planSelect(v) {
  if (!S.plans || !S.plans[v]) return;
  S.plan = v; syncPlan();
  if (inMatch()) {
    M.planKey = v;
    addEvent(M.minute, `📋 Plano tático alterado para ${PLAN_LABEL[v]}.`, 'info');
    toast(`Plano ${PLAN_LABEL[v]} em campo.`);
    const ov = $('#m-overlay');
    if (ov && ov.classList.contains('show') && !M.running && M.minute === 45) showHalftime();
    else updateMatchHud();
    return;
  }
  toast(`Plano ${PLAN_LABEL[v]} ativo para o próximo jogo.`);
  saveCareer(false);
  if (S && S.leagueCode && sfcToken()) sfcPushLeagueState();
  render();
}
function tacSet(k, v) {
  const pl = curPlan();
  if (!pl || pl[k] === v) return;
  const before = planEffect(pl);
  pl[k] = v; syncPlan();
  const after = planEffect(pl);
  ui.tacDiff = null;
  const diff = {};
  ['atk', 'def', 'mid', 'counter', 'drain', 'fouls'].forEach((key) => { const d = Math.round((after[key] - before[key]) * 100); if (d) diff[key] = d; });
  if (Object.keys(diff).length) ui.tacDiff = diff;
  if (inMatch()) {
    addEvent(M.minute, `📋 Instrução alterada: ${k} → ${v}.`, 'info');
    updateMatchHud();
    return;
  }
  saveCareer(false);
  if (S && S.leagueCode && sfcToken()) sfcPushLeagueState();
  render();
}
function trainFocus(v) {
  if (!TRAINING[v]) return;
  const tr = S.train || (S.train = { focus: 'fisico', focuses: ['fisico'], intensity: 'media', period: 'manutencao', indiv: [] });
  const cur = trainFocuses(tr);
  const max = trainSlots();
  let next;
  if (cur.includes(v)) {
    if (cur.length <= 1) { toast('Escolha pelo menos um foco de treino.'); return; }
    next = cur.filter((k) => k !== v);
  } else {
    if (cur.length >= max) { toast(`Seu CT nível ${(S.fac && S.fac.training) || 1} permite ${max} focos por semana. Melhore o Centro de treinamento em Meu clube para liberar mais.`); return; }
    next = cur.concat(v);
  }
  tr.focuses = next; tr.focus = next[0];
  saveCareer(false); render();
}
function trainIntensity(v) { if (!INTENSITY[v]) return; S.train.intensity = v; saveCareer(false); render(); }
function trainPeriod(v) { if (!PERIODS[v]) return; S.train.period = v; saveCareer(false); render(); }

// ===== Ações (delegação de eventos) =====
const handlers = {
  'menu': () => openDrawer(),
  'nav-group': (el) => { const g = el.dataset.group; ui.navGroup = (ui.navGroup === g) ? null : g; renderNav(); },
  'close-drawer': () => closeDrawer(),
  'go': (el) => { if (ui.screen === 'match' && M && !M.ended) { closeDrawer(); toast('Termine a partida antes de sair.'); return; } ui.leagueRound = null; go(el.dataset.screen); },
  'alerts-toggle': () => { ui.alertsAll = !ui.alertsAll; render(); },
  'claim-daily': () => claimDaily(),
  'claim-mission': (el) => claimMission(el.dataset.id),
  'youth-focus': (el) => youthSetFocus(el.dataset.id, el.dataset.v),
  'youth-release': (el) => youthRelease(el.dataset.id),
  'youth-release-do': (el) => youthReleaseDo(el.dataset.id),
  'youth-peneira': () => youthPeneira(),
  'youth-peneira-do': () => youthPeneiraDo(),
  'scout-set': (el) => { const s = scoutSel(); s[el.dataset.k] = el.dataset.v; render(); },
  'scout-start': () => scoutStart(),
  'scout-start-do': () => scoutStartDo(),
  'scout-cancel': (el) => scoutCancel(el.dataset.id),
  'press-answer': (el) => pressAnswer(+el.dataset.v),
  'new-form': () => { ui.landingForm = true; ui.nc.step = 'country'; ui.nc.country = null; ui.nc.leagueId = null; ui.nc.teamName = null; renderLanding(); },
  'back-landing': () => { ui.landingForm = false; renderLanding(); },
  'nc-color': (el) => { syncNcInputs(); ui.nc.color = el.dataset.v; renderLanding(); },
  'nc-diff': (el) => { syncNcInputs(); ui.nc.diff = el.dataset.v; renderLanding(); },
  'start-career': () => { syncNcInputs(); ui.nc.step = 'country'; renderLanding(); },
           'nc-online-toggle': (el) => { syncNcInputs(); ui.nc.online = !!el.checked; try { localStorage.setItem('sfc_online_mode', ui.nc.online ? '1' : '0'); } catch (e) {} render(); },
      'nc-online-mode': (el) => { syncNcInputs(); ui.nc.onlineMode = el.dataset.v || 'create'; render(); },
   'nc-back': () => { if (ui.nc.step === 'team') ui.nc.step = 'league'; else if (ui.nc.step === 'league') ui.nc.step = 'country'; else { ui.landingForm = false; renderLanding(); return; } renderLanding(); },
  'nc-country': (el) => { syncNcInputs(); ui.nc.country = el.dataset.v; ui.nc.leagueId = null; ui.nc.teamName = null; ui.nc.step = 'league'; renderLanding(); },
  'nc-league': (el) => { syncNcInputs(); ui.nc.leagueId = el.dataset.v; ui.nc.teamName = null; ui.nc.step = 'team'; renderLanding(); },
  'nc-team': (el) => { syncNcInputs(); ui.nc.teamName = el.dataset.v; ui.nc.name = el.dataset.v; const slot = ui.slot || 1; if (readSlot(slot)) { const o = readSlot(slot); confirmModal('Sobrescrever carreira?', `O espaço ${slot} já tem uma carreira salva (${esc(o.teams[o.myClubIdx || 0].name)}). Criar uma nova carreira aqui vai apagar a anterior. Deseja continuar?`, 'Sobrescrever', 'nc-overwrite-do', el.dataset.v, true); return; } startCareer(); },
  'nc-overwrite-do': (el) => { closeModal(); ui.nc.teamName = el.dataset.id; ui.nc.name = el.dataset.id; startCareer(); },
  'select-slot': (el) => { ui.slot = +el.dataset.v || 1; renderLanding(); },
  'continue': (el) => { if (el && el.dataset.v) ui.slot = +el.dataset.v || ui.slot; loadSlot(ui.slot || 1); },
  'next-season': () => newSeason(),
  'import-open': () => openModal(`<h3>Importar backup</h3><div class="m-desc">Cole o texto do backup (v4 ou v3). Ele será gravado no espaço escolhido e não apaga os outros espaços.</div><textarea class="textarea" id="imp-land-txt" rows="5" placeholder="Cole aqui o backup..."></textarea><div class="row wrap" style="margin-top:.4rem;gap:.3rem"><select class="sel" id="imp-land-slot"><option value="1">Espaço 1</option><option value="2">Espaço 2</option><option value="3">Espaço 3</option></select></div><div class="m-actions"><button class="btn ghost small" data-action="close-modal">Cancelar</button><button class="btn primary small" data-action="import-land-do">Importar</button></div>`),
  'import-land-do': () => {
    const t = ($('#imp-land-txt') || {}).value; const sl = +($('#imp-land-slot') || {}).value || 1;
    if (importSaveString(t, sl)) { closeModal(); ui.slot = sl; renderLanding(); }
  },
  'squad-filter': (el) => { ui.squadFilter = el.dataset.v; render(); },
  'squad-quick': (el) => { ui.squadQuick = el.dataset.v; ui.screen = 'squad'; render(); },
  'player-info': (el) => openPlayerInfo(el.dataset.id),
  'close-modal': () => { ui.clubView = null; closeModal(); },
  'shared-played-ok': () => { closeModal(); },
  'club-open': (el) => openClubProfile(el.dataset.kind, el.dataset.id),
  'club-player': (el) => { if (ui.clubView) { ui.clubView.pid = el.dataset.id; openModal(clubProfileHTML(), 'wide'); const mc = $('#modal-card'); if (mc) mc.scrollTop = 0; } },
  'club-back': () => { if (ui.clubView) { ui.clubView.pid = null; openModal(clubProfileHTML(), 'wide'); } },
  'club-tab': (el) => { if (ui.clubView) { ui.clubView.tab = el.dataset.v; ui.clubView.pid = null; openModal(clubProfileHTML(), 'wide'); } },
  'club-sector': (el) => { if (ui.clubView) { ui.clubView.sector = el.dataset.v; ui.clubView.pid = null; openModal(clubProfileHTML(), 'wide'); } },
  'sound-toggle': () => { sfx.toggle(); renderTop(); },
  'quick-save': () => { if (!S) { toast('Nenhuma carreira ativa.'); return; } saveCareer(true); },
  'theme-toggle': () => {
    const next = document.body.classList.contains('light-theme') ? 'dark' : 'light';
    applyTheme(next);
    if (S) { S.theme = next; saveCareer(false); }
    document.body.classList.add('theme-swap'); setTimeout(() => { try { document.body.classList.remove('theme-swap'); } catch (e) {} }, 450);
    if (S) renderTop(); else renderLanding();
  },
  'staff-praise': () => staffPraise(),
  'staff-bonus': () => staffBonus(),
  'event-answer': (el) => resolveEvent(el.dataset.v),
  'bank-borrow': (el) => { const want = +el.dataset.id || 5000000; const room = Math.max(0, bankLimit() - (S.bankLoan || 0)); const amt = Math.min(want, room); if (amt <= 0) { toast('Limite de crédito atingido (' + money(bankLimit()) + '). Pague parte da dívida para liberar novo empréstimo.'); return; } S.bankLoan = (S.bankLoan || 0) + amt; fin('Empréstimo bancário', amt, 'outros'); saveCareer(false); toast('Empréstimo de ' + money(amt) + ' contratado.' + (amt < want ? ' (limite de crédito: ' + money(bankLimit()) + ')' : '')); render(); },
  'bank-repay': () => { if (!S.bankLoan) return; const amt = Math.min(S.bankLoan, S.cash); S.bankLoan -= amt; fin('Pagamento de empréstimo', -amt, 'outros'); saveCareer(false); toast('Pagamento de ' + money(amt) + ' realizado.'); render(); },
  'ticket-price': (el) => { S.ticketPrice = +el.dataset.id || 100; saveCareer(false); toast('Preço do ingresso: ' + S.ticketPrice + '%.'); render(); },
  'tutorial-done': () => { S.tutorialDone = true; saveCareer(false); toast('Tutorial concluído!'); render(); },
  'save-gameplan': (el) => { if (!S.gamePlans) S.gamePlans = {}; S.gamePlans[el.dataset.id] = JSON.parse(JSON.stringify(S.plans[S.plan] || {})); saveCareer(false); toast('Plano de jogo salvo para ' + el.dataset.id + '.'); render(); },
  'load-gameplan': (el) => { if (!S.gamePlans || !S.gamePlans[el.dataset.id]) return; const p = S.gamePlans[el.dataset.id]; if (!S.plans[S.plan]) S.plans[S.plan] = {}; Object.assign(S.plans[S.plan], p); S.tactics = S.plans[S.plan]; saveCareer(false); toast('Plano de jogo carregado.'); render(); },
  'youth-promote': (el) => { if (el.dataset.id) promoteYouth(el.dataset.id); else go('youth'); },
  'talk-player': (el) => {
    const p = findSquadPlayer(el.dataset.id); if (!p) return;
    p.morale = clamp(p.morale + 12, 30, 95);
    p.form = clamp(p.form + 3, 30, 90);
    mail('Vestiário', `${p.name} respondeu bem`, `${p.name} (${p.pos}, geral ${p.ovr}) conversou com você e melhorou sua moral e sua forma. Continue dando oportunidades para manter o jogador motivado.`, true, { link: 'squad' });
    saveCareer(false); toast('Conversa com ' + p.name + ' realizada.');
    const modal = document.getElementById('modal'); if (modal) modal.hidden = true;
    render();
  },
  'super-cup-play': () => {
    if (!S.superCupPending) return;
    const rating = teamRatingFor(S.lineup, S.formation);
    const oppStrength = 82;
    const winChance = clamp(rating / (rating + oppStrength), 0.25, 0.75);
    const won = Math.random() < winChance;
    const prize = won ? 3000000 : 1000000;
    fin('Super Copa', prize, 'premio');
    if (won) { S.rep = clamp(S.rep + 3, 5, 100); unlockAch('liga'); }
    S.superCupPending = false;
    saveCareer(false);
    toast(won ? '🏆 Você venceu a Super Copa!' : 'Super Copa disputada. Premiação garantida.');
    mail('Diretoria', 'Super Copa', won ? `Parabéns! O ${myClub().name} venceu a Super Copa e ganhou ${money(prize)}.` : `A Super Copa foi disputada. Premiação: ${money(prize)}.`, true, { link: 'home' });
    render();
  },
  'week-prep': (el) => setWeekPrep(el.dataset.v),
  'dressing-talk': (el) => dressingTalk(el.dataset.id),
  'dressing-promote': (el) => dressingPromoteLeader(el.dataset.id),
  'dressing-resolve': (el) => dressingResolveConflict(+el.dataset.id),
  'study-opp': (el) => studyOpponent(el.dataset.id),
  'fan-set-plan': (el) => fansSetPlan(el.dataset.v),
  'fan-campaign': (el) => fanCampaign(el.dataset.v),
  'sponsor-offer-sign': (el) => sponsorSign(el.dataset.id),
  'sponsor-offer-do': (el) => sponsorSignDo(el.dataset.id),
  'sponsor-cancel-slot': (el) => sponsorCancelSlot(el.dataset.id),
  'sponsor-cancel-do': (el) => sponsorCancelDo(el.dataset.id),
  'share-result': () => {
    const r = S.lastResult; if (!r) return;
    const u = myClub(), opp = S.teams[r.oppIdx];
    const text = `⚽ ${u.name} ${r.userScore} × ${r.oppScore} ${opp.name}\n${r.comp === 'copa' ? 'Copa' : 'Rodada ' + (r.round + 1)} · STRITFC27`;
    if (navigator.clipboard) { navigator.clipboard.writeText(text).then(() => toast('Resultado copiado!')).catch(() => toast(text)); }
    else toast(text);
  },
  'sponsor-sign': (el) => {
    const deals = { local: { name: 'Patrocínio Local', weekly: 200000, weeks: 20 }, regional: { name: 'Patrocínio Regional', weekly: 500000, weeks: 20 }, nacional: { name: 'Patrocínio Nacional', weekly: 1200000, weeks: 20 } };
    const d = deals[el.dataset.id]; if (!d) return;
    ensureSponsorsState(); S.sponsors.master = { slot: 'master', name: d.name, weekly: d.weekly, weeks: d.weeks, weeksLeft: d.weeks, bonus: null, signing: 0 }; S.sponsorDeal = S.sponsors.master;
    saveCareer(false); toast('Contrato de patrocínio assinado: ' + d.name + '.'); render();
  },
  'sponsor-cancel': () => { ensureSponsorsState(); if (!S.sponsors.master) return; S.sponsors.master = null; S.sponsorDeal = null; saveCareer(false); toast('Contrato de patrocínio cancelado.'); render(); },
  'compare-start': (el) => { ui.compare = el.dataset.id; comparePickList(el.dataset.id); },
  'fav-toggle': (el) => { if (!S.favorites) S.favorites = []; const idx = S.favorites.indexOf(el.dataset.id); if (idx >= 0) S.favorites.splice(idx, 1); else S.favorites.push(el.dataset.id); saveCareer(false); toast(idx >= 0 ? 'Removido dos favoritos.' : 'Adicionado aos favoritos.'); const p = findAnyPlayer(el.dataset.id); if (p) openPlayerInfo(p.id); },
  'compare-pick': (el) => { if (ui.compare) openCompare(ui.compare, el.dataset.id); },
  'formation': (el) => changeFormation(el.dataset.v),
  'lineup-slot': (el) => lineupSlotTap(+el.dataset.i),
  'lineup-bench': (el) => lineupBenchTap(el.dataset.id),
  'lineup-slot-clear': () => { ui.selSlot = null; render(); },
  'auto-xi': () => autoXI(),
  'slot-role': (el) => slotRole(el.dataset.v),
  'set-role': (el) => setRole(el.dataset.k, el.dataset.id),
  'plan-select': (el) => planSelect(el.dataset.v),
  'tac-set': (el) => tacSet(el.dataset.k, el.dataset.v),
  'train-focus': (el) => trainFocus(el.dataset.v),
  'train-intensity': (el) => trainIntensity(el.dataset.v),
  'train-period': (el) => trainPeriod(el.dataset.v),
  'apply-train': () => applyTraining(),
  'indiv-open': () => openIndivPicker(),
  'add-indiv': (el) => { addIndiv(el.dataset.id); closeModal(); render(); },
  'remove-indiv': (el) => removeIndiv(el.dataset.id),
  'league-round': (el) => { ui.leagueRound = +el.dataset.v; ui.screen = 'league'; render(); },
  'market-tab': (el) => { ui.marketTab = el.dataset.v; ui.marketShow = 30; render(); },
  'market-more': () => { ui.marketShow = (ui.marketShow || 30) + 30; render(); },
  'market-pos': (el) => { ui.marketPos = el.dataset.v; ui.marketShow = 30; render(); },
  'buy': (el) => openNego(el.dataset.id),
  'nego-offer': (el) => negoOffer(+el.dataset.id),
  'nego-pay': (el) => negoPay(el.dataset.id),
  'nego-pct': () => { if (ui.nego) { ui.nego.pct = +el.dataset.id; openModal(negoHTML()); } },
  'nego-years': () => {},
  'nego-try': () => negoTry(),
  'nego-confirm': () => negoConfirm(),
  'nego-cancel': () => { ui.nego = null; closeModal(); render(); },
  'nego-swap-open': () => negoSwapOpen(),
  'nego-swap-pick': (el) => negoSwapPick(el.dataset.id),
  'nego-swap-back': () => { if (ui.nego) { ui.nego.stage = 'fee'; ui.nego.swap = null; openModal(negoHTML()); } },
  'nego-swap-try': () => negoSwapTry(),
  'nego-bonus': (el) => { if (ui.nego) { ui.nego.bonusPct = +el.dataset.id; openModal(negoHTML()); } },
  'auction-bid': (el) => auctionBid(+el.dataset.id),
  'arrival-open': (el) => openArrivalModal(el.dataset.id),
  'arrival-answer': (el) => arrivalAnswer(el.dataset.v),
  'arrival-plan': (el) => arrivalPlan(el.dataset.id, el.dataset.v),
  'arrival-later': () => { ui.arrival = null; closeModal(); },
  'loan': (el) => openLoan(el.dataset.id),
  'loan-share': (el) => { if (ui.loan) { ui.loan.share = +el.dataset.id; openModal(loanHTML()); } },
  'loan-discount': () => loanDiscount(),
  'loan-confirm': () => loanConfirm(),
  'loan-out-open': (el) => loanOutOpen(el.dataset.id),
  'loan-out-do': (el) => loanOutDo(el.dataset.id),
  'loan-return': (el) => loanReturn(el.dataset.id),
  'loan-return-do': (el) => loanReturnDo(el.dataset.id),
  'sell-confirm': (el) => openSellConfirm(el.dataset.id),
  'sell-do': (el) => sellPlayer(el.dataset.id),
  'dm-send': (el) => sendToDM(el.dataset.id),
  'dm-sell': (el) => dmSell(el.dataset.id),
  'dm-return': (el) => returnToSquad(el.dataset.id),
  'dm-decide': (el) => openDMDecision(el.dataset.id),
  'renew-open': (el) => openRenew(el.dataset.id),
  'renew-pct': (el) => { if (ui.renew) { ui.renew.pct = +el.dataset.id; openModal(renewHTML()); } },
  'renew-years': (el) => { if (ui.renew) { ui.renew.years = +el.dataset.id; openModal(renewHTML()); } },
  'renew-offer': () => renewOffer(),
  'offer-accept': (el) => {
    cleanOffers();
    const o = S.offers.find((x) => x.id === el.dataset.id);
    if (!o) { render(); return; }
    const p = findSquadPlayer(o.pid); if (!p) { render(); return; }
    confirmModal('Aceitar proposta', `Vender <b>${esc(p.name)}</b> (${p.pos}, ${p.ovr}) ao <b>${esc(S.teams[o.buyerIdx].name)}</b> por <b>${money(o.amount)}</b>?<br>Caixa: ${money(S.cash)} → ${money(S.cash + o.amount)} · folha: -${money(p.wage)}/semana.`, 'Aceitar e vender', 'offer-accept-do', o.id, false);
  },
  'offer-accept-do': (el) => acceptOffer(el.dataset.id),
  'offer-reject': (el) => rejectOffer(el.dataset.id),
  'staff-tab': (el) => { ui.staffRole = el.dataset.id; render(); },
  'staff-hire': (el) => hireStaff(el.dataset.id),
  'staff-hire-do': (el) => hireStaffDo(el.dataset.id),
  'staff-fire': (el) => fireStaff(el.dataset.id),
  'staff-fire-do': (el) => fireStaffDo(el.dataset.id),
  'fac-upgrade': (el) => upgradeFacility(el.dataset.id),
  'fac-do': (el) => upgradeFacilityDo(el.dataset.id),
  'ledger-toggle': () => { ui.ledgerAll = !ui.ledgerAll; render(); },
  'cal-week': (el) => { const w = +el.dataset.w; ui.calOpen = ui.calOpen || {}; ui.calOpen[w] = !calWeekOpen(w); render(); },
  'job-accept': (el) => {
    const o = S.jobOffers && S.jobOffers[+el.dataset.v]; if (!o) return;
    const t = S.teams[o.teamIdx]; if (!t) return;
    confirmModal('Mudar de clube', `Assumir o <b>${esc(t.name)}</b> (força ${t.strength}) e iniciar a temporada ${S.season + 1}?<br>Você deixa o ${esc(myClub().name)}. Seu histórico, títulos, conquistas e reputação continuam com você. O elenco e o caixa passam a ser os do novo clube.`, 'Assumir o clube', 'job-accept-do', el.dataset.v, false);
  },
  'job-accept-do': (el) => { closeModal(); acceptJob(+el.dataset.id); },
  'job-decline': (el) => declineJob(+el.dataset.v),
  'job-search': () => jobSearch(),
  'meta-claim': (el) => claimMeta(el.dataset.id),
  'player-raise': (el) => requestRaise(el.dataset.id),
  'undo-last': () => undoLast(),
  'challenge-claim': (el) => claimChallenge(el.dataset.id),
  'skill-buy': (el) => {
    const branch = el.dataset.branch; const target = +el.dataset.level;
    const b = skillBranch(branch); if (!b) return;
    const cur = coachSkillLevel(branch);
    if (target !== cur + 1) { toast('Etapa bloqueada: compre a anterior primeiro.'); return; }
    if ((S.coachPoints || 0) < target) { toast('Pontos de habilidade insuficientes.'); return; }
    confirmModal('Desbloquear habilidade', `Desbloquear <b>${esc(b.nodes[target - 1])}</b> (${esc(b.name)}) por <b>${target} ${plural(target, 'ponto', 'pontos')}</b>?<br>Efeito do ramo no nível ${target}: ${esc(b.effect(target))}`, 'Confirmar', 'skill-buy-do', `${branch}|${target}`, false);
  },
  'skill-buy-do': (el) => {
    const parts = (el.dataset.id || '').split('|');
    if (parts.length !== 2) return; closeModal();
    buySkill(parts[0], +parts[1]);
  },
  'talk-select': (el) => {
    if (S.preMatchTalk && S.preMatchTalk.round === S.round) { toast('Você já conversou com o elenco nesta semana.'); return; }
    const t = TALKS.find((x) => x.key === el.dataset.v); if (!t) return;
    t.apply(); S.preMatchTalk = { round: S.round, key: t.key }; saveCareer(false); toast(t.toast); render();
  },
  'msg-choice': (el) => resolveMsgChoice(el.dataset.id, +el.dataset.v),
  'msg-link': (el) => {
    const m = (S.inbox || []).find((x) => x.id === el.dataset.id); if (!m || !m.link) return;
    m.read = true;
    if (m.link === 'result' && !S.lastResult) { go('home'); return; }
    if (m.link === 'season' && !S.seasonSummary) { go('home'); return; }
    ui.leagueRound = null; go(m.link);
  },
  'read-msg': (el) => { const m = S.inbox.find((x) => x.id === el.dataset.id); if (m && !m.read) { m.read = true; saveCareer(false); render(); } },
  'read-all': () => { S.inbox.forEach((m) => { m.read = true; }); saveCareer(false); render(); },
  'inbox-toggle': () => { ui.inboxAll = !ui.inboxAll; render(); },
  'save-slot': (el) => saveToSlot(+el.dataset.v || 1),
  'load-slot': (el) => { const n = +el.dataset.v || 1; if (!readSlot(n)) { toast('Espaço vazio.'); return; } confirmModal('Carregar espaço ' + n, `Carregar a carreira do espaço ${n}? O progresso atual não salvo no espaço ${S.slot || 1} será perdido.`, 'Carregar', 'load-slot-do', String(n), false); },
  'load-slot-do': (el) => { closeModal(); loadSlot(+el.dataset.id || 1); },
  'delete-slot': (el) => { const n = +el.dataset.v || 1; confirmModal('Apagar espaço ' + n, `Isso apaga a carreira salva no espaço ${n} deste aparelho. Não tem como desfazer.`, 'Apagar', 'delete-slot-do', String(n), true); },
  'delete-slot-do': (el) => { closeModal(); deleteSlot(+el.dataset.id || 1); },
  'export-copy': () => {
    const txt = exportSaveString();
    const ta = $('#export-txt');
    const done = () => toast('Backup copiado! Guarde em um lugar seguro.');
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done).catch(() => { if (ta) { ta.focus(); ta.select(); try { document.execCommand('copy'); done(); } catch (e) { toast('Selecione o texto e copie manualmente.'); } } });
    else if (ta) { ta.focus(); ta.select(); try { document.execCommand('copy'); done(); } catch (e) { toast('Selecione o texto e copie manualmente.'); } }
    render();
  },
  'export-download': () => {
    try {
      const blob = new Blob([exportSaveString()], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `stritfc27-temporada${S.season}-${(myClub().abbr || 'clube')}.json`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      toast('Arquivo de backup gerado.');
    } catch (e) { toast('Não foi possível baixar neste navegador. Use Copiar.'); }
    render();
  },
  'import-do': () => {
    const t = ($('#import-txt') || {}).value; const sl = +($('#import-slot') || {}).value || S.slot || 1;
    if (importSaveString(t, sl)) render();
  },
  'to-landing': () => { saveCareer(false); ui.screen = 'landing'; ui.landingForm = false; render(); },
  'start-match': () => startMatch(),
  'match-posture': (el) => matchPosture(el.dataset.v),
  'match-call': () => matchCall(),
  'match-tab': (el) => matchTab(el.dataset.v),
  'match-sub-tab': () => matchSubTab(),
  'sub-out': (el) => subOut(+el.dataset.v),
  'sub-cancel': () => subCancel(),
  'sub-in': (el) => doSubIn(el.dataset.id),
  'match-pause': () => matchPause(),
  'match-speed': () => matchSpeed(),
  'half-continue': () => halfContinue(),
  'match-instr': (el) => { if (inMatch()) tacSet(el.dataset.k, el.dataset.v); },
};
handlers['nego-pct'] = (el) => { if (ui.nego) { ui.nego.pct = +el.dataset.id; openModal(negoHTML()); } };
handlers['nego-years'] = (el) => { if (ui.nego) { ui.nego.years = +el.dataset.id; openModal(negoHTML()); } };
handlers['player-raise-do'] = () => { if (ui.raisePid) { doRaiseAccept(ui.raisePid); ui.raisePid = null; closeModal(); } };
handlers['copy-room-code'] = () => sfcCopyRoomCode();
handlers['connect-online'] = () => {
  const tokEl = document.getElementById('sfc-token-input');
  const codeEl = document.getElementById('sfc-league-input');
  const tok = tokEl ? (tokEl.value || '').trim() : '';
  const code = codeEl ? (codeEl.value || '').trim().toUpperCase() : '';
  try { if (tok) localStorage.setItem('sfc_token', tok); else localStorage.removeItem('sfc_token'); } catch (e) {}
  try { if (code) localStorage.setItem('sfc_league', code); else localStorage.removeItem('sfc_league'); } catch (e) {}
  if (S) S.leagueCode = code || null;
  try { sfcConnectWs(); } catch (e) {}
  toast(tok ? 'Conectado ao servidor online.' : 'Modo offline ativado.');
  render();
};
async function sfcAuth(mode) {
  const userEl = document.getElementById('sfc-user-input');
  const passEl = document.getElementById('sfc-pass-input');
  const baseEl = document.getElementById('sfc-base-input');
  const user = userEl ? (userEl.value || '').trim() : '';
  const pass = passEl ? (passEl.value || '') : '';
  const base = baseEl ? (baseEl.value || '').trim() : '';
  if (!user || !pass) { toast('Informe usuário e senha.'); return; }
  if (base) { try { localStorage.setItem('sfc_api_base', base); } catch (e) {} }
  let apiBase = (base || sfcApiBase()).replace(/\/$/, '');
  if (!apiBase) apiBase = location.origin;
  if (!apiBase) { toast('Informe a URL do servidor.'); return; }
  try {
    const r = await fetchWithTimeout(apiBase + '/api/auth/' + mode, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: user, password: pass }) }, SFC_SIM_TIMEOUT);
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || r.statusText);
    try { localStorage.setItem('sfc_token', d.token); } catch (e) {}
    toast(mode === 'login' ? 'Login realizado.' : 'Cadastro realizado.');
    render();
  } catch (e) {
    let msg = e && e.message ? e.message : String(e);
    if (location.protocol === 'https:' && /Failed to fetch|NetworkError|mixed/i.test(msg)) {
      msg = 'Servidor inacessível em HTTPS. Use uma URL https:// ou rode o servidor atrás de HTTPS.';
    }
    toast('Falha: ' + msg);
  }
}
handlers['sfc-login'] = () => { sfcAuth('login'); };
handlers['sfc-register'] = () => { sfcAuth('register'); };
handlers['sfc-guest'] = async () => {
  const baseEl = document.getElementById('sfc-base-input');
  const coachEl = document.getElementById('sfc-coach-input');
  const base = baseEl ? (baseEl.value || '').trim() : '';
  const coach = coachEl ? (coachEl.value || '').trim() : '';
  if (!coach) { toast('Informe o nome do técnico.'); return; }
  if (base) { try { localStorage.setItem('sfc_api_base', base); } catch (e) {} }
  let apiBase = (base || sfcApiBase()).replace(/\/$/, '');
  if (!apiBase) apiBase = location.origin;
  if (!apiBase) { toast('Informe a URL do servidor.'); return; }
  try {
    const r = await fetchWithTimeout(apiBase + '/api/auth/guest', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: coach }) }, SFC_SIM_TIMEOUT);
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || r.statusText);
    try { localStorage.setItem('sfc_token', d.token); } catch (e) {}
    toast('Conectado como ' + coach + '.');
    render();
  } catch (e) {
    let msg = e && e.message ? e.message : String(e);
    if (location.protocol === 'https:' && /Failed to fetch|NetworkError|mixed/i.test(msg)) {
      msg = 'Servidor inacessível em HTTPS. Use uma URL https:// ou rode o servidor atrás de HTTPS.';
    }
    toast('Falha: ' + msg);
  }
};
window.__sfcAuth = sfcAuth;
handlers['sfc-create-league'] = async () => {
  const inp = document.getElementById('sfc-newleague-input');
  const name = inp ? (inp.value || '').trim() : '';
  if (!name) { toast('Informe o nome da liga.'); return; }
  try {
    const d = await sfcCreateLeague(name);
    const code = d.league && d.league.code ? d.league.code : '';
    if (code) {
      try { localStorage.setItem('sfc_league', code); } catch (e) {}
      if (S) S.leagueCode = code;
      try { sfcConnectWs(); } catch (e) {}
      const li = document.getElementById('sfc-league-input'); if (li) li.value = code;
      const st = document.getElementById('sfc-league-status'); if (st) st.textContent = 'Liga criada: ' + code;
      toast('Liga criada: ' + code);
      if (S && sfcToken()) { sfcPushLeagueState(); }
      render();
    }
  } catch (e) { toast('Falha: ' + (e.message || e)); }
};
handlers['sfc-join-league'] = async () => {
  const inp = document.getElementById('sfc-joinleague-input');
  const code = inp ? (inp.value || '').trim().toUpperCase() : '';
  if (!code) { toast('Informe o código da liga.'); return; }
  try {
    const d = await sfcJoinLeague(code);
    try { localStorage.setItem('sfc_league', code); } catch (e) {}
    if (S) S.leagueCode = code;
    try { sfcConnectWs(); } catch (e) {}
    const li = document.getElementById('sfc-league-input'); if (li) li.value = code;
    const st = document.getElementById('sfc-league-status'); if (st) st.textContent = 'Liga ativa: ' + code;
    toast('Entrou na liga ' + code);
    if (S && sfcToken()) { sfcPullLeagueState(); }
    render();
  } catch (e) { toast('Falha: ' + (e.message || e)); }
};
handlers['sfc-list-open'] = async () => {
  const box = document.getElementById('sfc-open-leagues');
  if (!box) return;
  try {
    const d = await sfcListOpenLeagues();
    const list = (d.leagues || []).map(l => (l.code || '') + ' - ' + (l.name || '')).join('\n');
    box.textContent = list || 'Nenhuma liga aberta.';
  } catch (e) { box.textContent = 'Falha: ' + (e.message || e); }
};
handlers['sfc-set-team'] = async () => {
  const code = sfcLeagueCode();
  if (!code) { toast('Crie ou entre em uma liga primeiro.'); return; }
  const inp = document.getElementById('sfc-teamname-input');
  const name = inp ? (inp.value || '').trim() : '';
  if (!name) { toast('Informe o nome do time.'); return; }
  try {
    await sfcSetTeam(code, name);
    try { localStorage.setItem('sfc_team_' + code, name); } catch (e) {}
    toast('Time definido: ' + name);
  } catch (e) { toast('Falha: ' + (e.message || e)); }
};
handlers['sfc-start-league'] = async () => {
  const code = sfcLeagueCode();
  if (!code) { toast('Crie ou entre em uma liga primeiro.'); return; }
  try {
    const d = await sfcStartLeague(code);
    toast('Liga iniciada.');
    const st = document.getElementById('sfc-league-status'); if (st) st.textContent = 'Liga ativa: ' + code + ' (iniciada)';
  } catch (e) { toast('Falha: ' + (e.message || e)); }
};
document.addEventListener('click', (e) => {
  const inside = !!(e.target.closest('#topnav') || e.target.closest('#nav-dropdown'));
  if (!inside && ui.navGroup) { ui.navGroup = null; renderNav(); }
  const el = e.target.closest('[data-action]');
  if (el && !el.disabled) {
    const fn = handlers[el.dataset.action];
    if (fn) { if (el.dataset.action !== 'sound-toggle') sfx.play('click'); fn(el, e); }
  }

});
document.addEventListener('input', (e) => {
  const el = e.target.closest('[data-inp]');
  if (!el) return;
  const k = el.dataset.inp;
  if (k === 'squad-q') { ui.squadQ = el.value; ui.focusId = 'sq-q'; render(); }
  else if (k === 'market-q') { ui.marketQ = el.value; ui.marketShow = 30; ui.focusId = 'mk-q'; clearTimeout(ui._mkT); ui._mkT = setTimeout(() => render(), 260); }
  else if (k === 'club-q') { if (ui.clubView) { ui.clubView.q = el.value; openModal(clubProfileHTML(), 'wide'); const inp = document.getElementById('cp-q'); if (inp) { inp.focus(); try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch (e) {} } } }
});
document.addEventListener('change', (e) => {
  const el = e.target.closest('[data-inp]');
  if (!el) return;
  const k = el.dataset.inp;
  if (k === 'squad-sort') { ui.squadSort = el.value; render(); }
  else if (k === 'market-age') { ui.marketAge = el.value; ui.marketShow = 30; render(); }
  else if (k === 'market-sort') { ui.marketSort = el.value; ui.marketShow = 30; render(); }
  else if (k === 'market-country') { ui.marketCountry = el.value; ui.marketShow = 30; render(); }
  else if (k === 'indiv-focus') { setIndivFocus(el.dataset.pid, el.value); }
  else if (k === 'dev-focus') { const pp = findSquadPlayer(el.dataset.pid); if (pp) { pp.devFocus = el.value || null; saveCareer(false); toast(pp.devFocus ? `Foco de ${shortName(pp.name)}: ${ATTR_LABEL[pp.devFocus]}.` : `Foco de desenvolvimento de ${shortName(pp.name)} removido.`); render(); } }
});
$('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal') closeModal(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeModal(); closeDrawer(); if (ui.navGroup) { ui.navGroup = null; renderNav(); } } });

// ===== Início =====
// Reaplica o contraste do tema claro sempre que um painel é redesenhado.
if (window.MutationObserver) {
  const lightObserver = new MutationObserver(() => scheduleLightFix());
  ['#landing', '#view', '#drawer', '#nav-dropdown', '#modal-card', '#toast'].forEach((sel) => {
    const el = document.querySelector(sel);
    if (el) lightObserver.observe(el, { childList: true, subtree: true });
  });
}
applyTheme(readTheme());
render();
requestAnimationFrame(loop);
// Salva ao sair ou ao trocar de aba, para não perder progresso no celular.
document.addEventListener('visibilitychange', () => { try { if (document.hidden && S) saveCareer(false); } catch (e) {} });
window.addEventListener('pagehide', () => { try { if (S) saveCareer(false); } catch (e) {} });
// Auto-save silencioso a cada 3 minutos quando há carreira ativa.
setInterval(() => { try { if (S && !ui.landingForm) saveCareer(false); } catch (e) {} }, 180000);
// Atalho de teclado: Ctrl/Cmd+S salva a carreira.
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'S')) { e.preventDefault(); if (S) { saveCareer(true); } else toast('Nenhuma carreira ativa.'); return; }
  if (ui && ui.screen === 'match' && M && !M.ended) {
    if (e.key === ' ' || e.code === 'Space') { e.preventDefault(); matchPause(); }
    else if (e.key === 's' || e.key === 'S') { e.preventDefault(); matchSubTab(); }
    else if (e.key === 'Escape') { if (M.tab === 'subs') { e.preventDefault(); subCancel(); } }
    else if (e.key === '1') { e.preventDefault(); matchPosture('def'); }
    else if (e.key === '2') { e.preventDefault(); matchPosture('eq'); }
    else if (e.key === '3') { e.preventDefault(); matchPosture('of'); }
  }
});
function renderContracts() {
  ensureContracts();
  const list = (S.squad || []).slice().sort((a, b) => (a.contract || 0) - (b.contract || 0));
  const expiring = list.filter((p) => (p.contract || 0) <= 1);
  const tiles = `
    <div class="tiles" style="margin-bottom:.5rem">
      <div class="tile"><div class="k">Elenco</div><div class="v">${list.length}</div><div class="s">jogadores com contrato</div></div>
      <div class="tile"><div class="k">Terminando</div><div class="v red">${expiring.length}</div><div class="s">contrato em 1 temporada ou menos</div></div>
      <div class="tile"><div class="k">Renovações</div><div class="v">${S.contracts.renewals || 0}</div><div class="s">na carreira</div></div>
      <div class="tile"><div class="k">Folha semanal</div><div class="v">${money(wageBill())}</div><div class="s">salários + comissão</div></div>
    </div>`;
  const cards = list.map((p) => `
    <div class="card">
      <div class="row"><span class="pos ${p.pos}">${p.pos}</span><div class="grow"><b>${esc(p.name)}</b><div class="small muted">${p.age} anos · geral ${p.ovr} · contrato: ${p.contract || 0} ${plural(p.contract || 0, 'temporada', 'temporadas')} · salário ${money(p.wage)}/sem · valor ${money(p.value)}</div></div></div>
      <div class="row wrap" style="margin-top:.35rem;gap:.3rem">
        <button class="btn small ${isWindowOpen() ? 'primary' : ''}" data-action="renew-open" data-id="${p.id}" ${isWindowOpen() ? '' : 'disabled'}>Renovar contrato</button>
        <button class="btn small ghost" data-action="player-info" data-id="${p.id}">Ficha</button>
      </div>
      ${!isWindowOpen() ? '<div class="small" style="color:#ffb35c;margin-top:.25rem">Renovações só com a janela de transferências aberta.</div>' : ''}
    </div>`).join('');
  return `${head('Contratos', `Contratos e renovações · ${expiring.length} terminando · janela ${isWindowOpen() ? 'aberta' : 'fechada'}`, `<button class="btn small ghost" data-action="go" data-screen="squad">Elenco →</button>`)}
    <div class="card" style="margin-bottom:.5rem;border-color:rgba(90,170,255,.35)"><div class="row" style="align-items:center;gap:.5rem"><span style="font-size:1.2rem">💡</span><div><div class="strong" style="font-size:.85rem">Dica de contratos</div><div class="small muted">Renove contratos antes do fim da temporada para não perder jogadores de graça. Jogadores com contrato curto podem ser vendidos ou renovados. A renovação aumenta o salário.</div></div></div></div>
    ${tiles}
    ${S.finance.revenue > 0 || S.finance.expenses > 0 ? `<div class="card" style="margin-bottom:.5rem"><div class="row" style="align-items:center;gap:.5rem"><span style="font-size:1.2rem">📊</span><div><div class="strong" style="font-size:.85rem">Resumo financeiro</div><div class="small muted">Receita: ${money(S.finance.revenue)} · Despesas: ${money(S.finance.expenses)} · Resultado: <span class="${(S.finance.revenue - S.finance.expenses) >= 0 ? 'pos' : 'neg'}">${money(S.finance.revenue - S.finance.expenses)}</span></div></div></div></div>` : ''}
    <div class="card" style="margin-bottom:.5rem"><div class="small muted" style="line-height:1.45">Contratos terminam no fim da temporada. Jogadores que chegam a zero saem de graça e vão para o mercado. Renove antes da janela fechar para não perder atletas importantes. A renovação exige acordo salarial e pode durar de 2 a 5 anos.</div></div>
    <div class="grid cols-2">${cards || '<div class="card small muted">Elenco vazio.</div>'}</div>`;
}
function renderFinance() {
  ensureFinanceState();
  const f = S.finance;
  const ledger = (f.ledger || []).slice(-18).reverse();
  const wage = wageBill();
  const net = (S.cash || 0) - (S.bankLoan || 0) - (f.debt || 0);
  const tiles = `
    <div class="tiles" style="margin-bottom:.5rem">
      <div class="tile"><div class="k">Caixa</div><div class="v">${money(S.cash)}</div><div class="s">disponível</div></div>
      <div class="tile"><div class="k">Folha semanal</div><div class="v">${money(wage)}</div><div class="s">salários + comissão</div></div>
      <div class="tile"><div class="k">Empréstimo</div><div class="v">${money(S.bankLoan || 0)}</div><div class="s">dívida bancária</div></div>
      <div class="tile"><div class="k">Patrimônio líquido</div><div class="v">${money(net)}</div><div class="s">caixa menos dívidas</div></div>
      <div class="tile"><div class="k">Orçamento</div><div class="v">${money(S.finance.budget || 0)}</div><div class="s">verba disponível</div></div>
      <div class="tile"><div class="k">Juros</div><div class="v">${money(S.finance.interest || 0)}</div><div class="s">custo da dívida</div></div>
      <div class="tile"><div class="k">Receita</div><div class="v">${money(S.finance.revenue || 0)}</div><div class="s">entradas do clube</div></div>
      <div class="tile"><div class="k">Despesas</div><div class="v">${money(S.finance.expenses || 0)}</div><div class="s">saídas do clube</div></div>
    </div>`;
  const rows = ledger.map((e) => `<tr><td class="small">${esc(e.desc || e.type || 'Movimentação')}</td><td class="small ${ (e.amount || 0) >= 0 ? 'pos' : 'neg' }">${money(e.amount || 0)}</td></tr>`).join('');
  return `${head('Finanças', `Caixa ${money(S.cash)} · crédito ${f.creditRating || 60}/100 · dívida ${money((S.bankLoan || 0) + (f.debt || 0))}`, `<button class="btn small ghost" data-action="go" data-screen="club">Meu clube →</button>`)}
    <div class="card" style="margin-bottom:.5rem;border-color:rgba(90,170,255,.35)"><div class="row" style="align-items:center;gap:.5rem"><span style="font-size:1.2rem">💡</span><div><div class="strong" style="font-size:.85rem">Dica de finanças</div><div class="small muted">Acompanhe a receita e as despesas do clube. Pegue empréstimos para investir em obras e contratações. Pague as dívidas quando tiver caixa disponível.</div></div></div></div>
    ${tiles}
    ${S.finance.revenue > 0 || S.finance.expenses > 0 ? `<div class="card" style="margin-bottom:.5rem"><div class="row" style="align-items:center;gap:.5rem"><span style="font-size:1.2rem">📊</span><div><div class="strong" style="font-size:.85rem">Resumo financeiro</div><div class="small muted">Receita: ${money(S.finance.revenue)} · Despesas: ${money(S.finance.expenses)} · Resultado: <span class="${(S.finance.revenue - S.finance.expenses) >= 0 ? 'pos' : 'neg'}">${money(S.finance.revenue - S.finance.expenses)}</span></div></div></div></div>` : ''}
    <div class="card" style="margin-bottom:.5rem">
      <h3>Empréstimo bancário</h3>
      <div class="small muted" style="line-height:1.45;margin-bottom:.35rem">Pegue empréstimo para acelerar obras ou contratações e pague quando tiver caixa. O banco cobra 2% de juros por semana: esse valor entra na dívida a cada partida e aparece no extrato. A dívida também reduz o patrimônio líquido.</div>
      <div class="row wrap" style="gap:.3rem">
        <button class="btn small" data-action="bank-borrow" data-id="5000000">Pegar R$ 5 milhões</button>
        <button class="btn small" data-action="bank-borrow" data-id="10000000">Pegar R$ 10 milhões</button>
        <button class="btn small gold" data-action="bank-repay">Pagar o que puder</button>
      </div>
    </div>
    <div class="card">
      <h3>Últimas movimentações</h3>
      ${ledger.length ? `<table class="tbl"><tbody>${rows}</tbody></table>` : '<div class="small muted">Nenhuma movimentação registrada ainda.</div>'}
    </div>`;
}

window.__jogo = {
  get S() { return S; }, get M() { return M; }, ui,
  startCareer, continueCareer, newSeason, startMatch, tick, finishMatch, finishSeason, acceptJob, declineJob, jobSearch, applyTraining, buyPlayer: openNego, sellPlayer, render, go,
  generateOffers, acceptOffer, rejectOffer, cleanOffers, artillery, addGoal, drawPitch, userCard, oppCard, userInjury,
  saveCareer, loadSlot, saveToSlot, slotsInfo, readSlot, migrateV3, hydrate, exportSaveString, importSaveString,
  finishSeason, applyAfterMatch, newSeason, acceptJob, declineJob, generateJobOffers, resolveMsgChoice,
  openNego, negoOffer, negoPay, negoTry, negoConfirm, openRenew, renewOffer, hireStaffDo, fireStaffDo, upgradeFacilityDo,
  openLoan, loanDiscount, loanConfirm, loanOutOpen, loanOutDo, loanReturn, loanReturnDo, negoSwapOpen, negoSwapPick, negoSwapTry, wageCost, seasonTransition,
  applyTraining, skill: null, planEffect, curPlan, planNotes, roleMods, teamRatingFor, wageBill, roundIncome, upkeepCost, squadWage, staffWage, fin,
  showHalftime, halfContinue, matchGoal, doShot, doCorner, doFoul, doPenalty, doOffside, doLost, tick, takerOf, oppTakerOf, pickSimScorer, syncAiNames, ensureAiTeamSquad,
  METAS, metaContext, metaStatus, metaProgress, claimMeta, metaKey, settleSeasonMetas, userMatchLog, readyMetasCount, trackDeal, cupSemiReached, TALKS, resolveMsgChoice, mail,
  awardCoachXp, coachLevelReq, coachSkillLevel, buySkill,
  sendToDM, returnToSquad, dmSell, openDMDecision, openNextDMDecision, dmProcedures, dmStateOf, markInjury, completeRecovery,
  genMarket, genWorldMarketPlayers, clubBudget, clubBudgetFor, worldClubStrength, LEGENDS, ensureLegendsInMarket, playerClub, isFreeAgent, isDisputed, rivalInterestFor, auctionBid, negoSatisfaction, negoSeller,
  openArrivalModal, openNextArrival, arrivalAnswer, arrivalPlan, arrivalStatus, progressIntegration, travelWeeksFor, isAbsent, setClubInMarket, clearArrival, renderMarket,
  openClubProfile, clubProfileHTML, ensureWorldClub, ensureCareerWorld, ensureMarketSearch, sellerSaleVerdict, aiWeeklyActivity, aiSeasonTransition, sfx, findAnyPlayer,
  ensureFansState, fansIncomeWeekly, fansTarget, fansSetPlan, fanCampaign, updateFansWeekly, ensureSponsorsState, sponsorWeeklyTotal, genSponsorOffers, ensureSponsorOffers, sponsorSign, sponsorSignDo, sponsorCancelSlot, sponsorCancelDo, tickSponsorsWeekly, makeSponsorOffer, ensurePrep, setWeekPrep, applyWeekPrep,
  ensureDressing, dressingFactor, dressingTalk, dressingPromoteLeader, dressingResolveConflict, updateDressingWeekly, renderDressing, ensureRivalries, rivalryScore, isDerby, updateRivalry, renderRivals, ensureOppStudy, oppStudyOptions, studyOpponent, oppStudyFx, oppStudyActive,
  ensureYouth, genYouthProspect, developYouth, promoteYouth, youthPeneira, youthPeneiraDo, youthRelease, youthReleaseDo, youthSetFocus, ensureScout, scoutStart, scoutStartDo, scoutCancel, advanceScoutMissions, buildScoutReport, pressQuestion, pressDoneThisWeek, pressAnswer, pressFxText, renderYouth, renderScout,
};
})();
