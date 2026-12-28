// T.regras = contas puras do plano. T.hist = contas puras do histórico, base dos gráficos. T.store = estado, histórico e medidas, guardados no aparelho.
// O estado e o histórico só mudam pelas funções de T.store, que gravam e avisam as telas
window.T = window.T || {};
{
const copia = x => JSON.parse(JSON.stringify(x));
const num = x => typeof x === "number" && Number.isFinite(x);
const red = v => Math.round(v * 100) / 100;
const kgTxt = v => String(red(v)).replace(".", ",") + " kg";
const quandoFoi = s => s.fim || s.ini || (s.d ? T.data2(s.d).getTime() : 0);
const recente = (a, b) => quandoFoi(b) - quandoFoi(a);
const feitas = x => (x?.sets || []).filter(y => y.ok);
const ehCorrida = t => t === "P" || t === "L";
// Fez alguma coisa que mereça ir para o histórico?
const feito = s => ehCorrida(s.t) ? !!s.run && (s.run.sec > 0 || s.run.km > 0) : (s.ex || []).some(x => feitas(x).length);
const proximaWk = wk => wk >= 16 ? 13 : wk + 1;
const mediana = l => { if (!l.length) return null; const a = [...l].sort((x, y) => x - y), m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; };
const soma = l => l.reduce((a, b) => a + b, 0), media = l => soma(l) / l.length;
const plural = (n, um, varios) => n + " " + (n === 1 ? um : varios);
const somaDias = (d, n) => { const x = T.data2(d); x.setDate(x.getDate() + n); return T.hoje(x); };
const segunda = d => somaDias(d, -((T.data2(d).getDay() + 6) % 7)); // segunda-feira da semana de d

// ---------- Índice do histórico ----------
// Só guarda na memória o que veio de lista congelada (a de T.store.logs()), que não muda por baixo. Outra lista é recalculada sempre
const memo = nome => { const m = new WeakMap(); return (logs, fn) => { if (!Object.isFrozen(logs)) return fn(); if (!m.has(logs)) m.set(logs, fn()); return m.get(logs); }; };
const mNomes = memo(), mForca = memo(), mFreq = memo();
const forca = logs => mForca(logs, () => logs.filter(l => !ehCorrida(l.t)).sort(recente)); // musculação, mais recente primeiro
// Fase de um registro. Os da v1 só têm a semana: 1 e 2 eram de retomada e a 8ª, a 14ª... leves
const faseDe = l => { if (l.fase?.tipo) return l.fase; const c = !num(l.sem) ? 3 : l.sem <= 2 ? Math.max(1, l.sem) : (l.sem - 3) % 6 + 3; return c <= 2 ? { tipo: "retomada", pct: c === 1 ? .7 : .8 } : c === 8 ? { tipo: "leve", pct: 1 } : { tipo: "cheia", pct: 1 }; };
// { nome: [{ l, sets, faixa, sobra, dor, tipo, pct }] }, do mais antigo ao mais novo. O mesmo nome duas vezes na sessão vira uma entrada só
const porNome = logs => mNomes(logs, () => { const m = new Map();
  for (const l of [...logs].sort(recente).reverse()) { const f = faseDe(l);
    for (const x of l.ex || []) { const sets = feitas(x); if (!sets.length) continue; const n = R.nome(x.n); if (!m.has(n)) m.set(n, []); const h = m.get(n), u = h[h.length - 1];
      if (u?.l === l) { u.sets = [...u.sets, ...sets]; u.sobra = x.sobra ?? u.sobra; u.dor = x.dor ?? u.dor; } else h.push({ l, sets, faixa: x.faixa ?? null, sobra: x.sobra ?? null, dor: x.dor ?? null, tipo: f.tipo, pct: f.pct }); } }
  return m; });
const historico = (nome, logs) => porNome(logs || []).get(R.nome(nome)) || [];
// Carga de trabalho: a da maioria das séries (no empate, a mais difícil), com as repetições feitas nela
const trabalho = (nome, sets) => { const inv = R.inverso(nome), q = new Map(); for (const s of sets) if (num(s.kg)) q.set(s.kg, (q.get(s.kg) || 0) + 1);
  if (!q.size) return { kg: null, n: sets.length, reps: sets.map(s => s.reps).filter(num) };
  const kg = [...q].sort((a, b) => b[1] - a[1] || (inv ? a[0] - b[0] : b[0] - a[0]))[0][0], l = sets.filter(s => s.kg === kg); return { kg, n: l.length, reps: l.map(s => s.reps).filter(num) }; };
// Carga mais difícil da sessão: a maior ou, no contrapeso, a menor
const extremo = (nome, sets) => { const c = sets.map(s => s.kg).filter(num); return !c.length ? null : R.inverso(nome) ? Math.min(...c) : Math.max(...c); };

// ---------- Regras ----------
const ETAPA = 5; // treinos de força em cada etapa do plano
// Retomada por nível de pausa: [séries, parte da carga, repetições de sobra]
const RET = [[], [["alta", .9, 3]], [["media", .8, 4], ["alta", .9, 3]], [["minima", .7, 4], ["media", .8, 4], ["alta", .9, 3]]];
const ORDEM_PADRAO = ["A", "B", "C", "P", "D", "E"];
// A semana é consultada várias vezes por tela: guarda a última conta enquanto nada mudar
let ultSem = []; const mSemana = (e, logs, hoje, fn) => { if (!Object.isFrozen(logs)) return fn(); const k = hoje + e.upd + "|" + (e.ficha?.id || "") + e.meta + e.sexo + e.corre + JSON.stringify([e.semana, e.habito, e.fora, e.troca, e.marcados]), x = ultSem.find(y => y.k === k && y.logs === logs); if (x) return x.v; const v = fn(); ultSem = [{ k, logs, v }, ...ultSem].slice(0, 4); return v; };
const antesDoTeste = wk => { const t = T.data.METAS_TESTE.find(m => m.w >= wk && m.w < wk + 3); return t ? Math.max(1, t.w - 3) : wk; };
const nivel = dias => dias <= 10 ? 0 : dias <= 21 ? 1 : dias <= 90 ? 2 : 3;
const SERIES = { minima: n => Math.min(n, 2), media: n => n > 2 ? n - 1 : n, alta: n => Math.min(n, 3), cheia: n => n, leve: n => Math.ceil(n / 2) };
const CORPO = 70; // peso usado na barra assistida enquanto a pessoa não anota o dela
const PERNAS = ["Quadríceps", "Posterior de coxa", "Glúteo", "Glúteo médio"];
const nomeDe = t => ehCorrida(t) ? "a corrida " + (t === "P" ? "principal" : "leve") : "o treino " + t;
// A cada vez que bate o topo sem carga, um jeito mais difícil
const valorDe = (l, vez) => l ? l[Math.min(l.length, Math.max(1, vez)) - 1] : "Desça mais devagar, em 3 segundos";
const valor = (x, v) => Array.isArray(x) ? x[v] ?? x[0] : x;
const contaFase = (tot, tot0, nv) => { const f = Math.max(0, tot - tot0), k = Math.floor(f / ETAPA), r = RET[nv] || [], faltam = ETAPA - f % ETAPA;
  if (k < r.length) { const [s, pct, rir] = r[k]; return { tipo: "retomada", s, pct, rir, etapa: k + 1, de: r.length, semana: k + 1, faltam, txt: `Retomada, etapa ${k + 1} de ${r.length}: ${Math.round(pct * 100)}% da carga, com ${rir} repetições de sobra` }; }
  const c = (k - r.length) % 6; if (c === 5) return { tipo: "leve", s: "leve", pct: 1, rir: 4, etapa: null, de: null, semana: 6, faltam, txt: "Semana leve: metade das séries, mesma carga, com 4 repetições de sobra" };
  return { tipo: "cheia", s: "cheia", pct: 1, rir: 2, etapa: null, de: null, semana: c + 1, faltam, txt: `Semana ${c + 1} de 5: todas as séries` }; };
const contaVolta = (e, dias) => { const f = contaFase(e.tot, e.tot0, e.nv); // o que nv e tot0 passam a ser depois de uma pausa
  return f.tipo === "retomada" && dias <= 21 ? { nv: e.nv, tot0: e.tot - (f.etapa - 1) * ETAPA } : { nv: f.tipo === "retomada" ? Math.max(e.nv, nivel(dias)) : nivel(dias), tot0: e.tot }; };
// Períodos de treino separados por mais de 10 dias sem musculação, do mais antigo ao mais novo
const periodos = logs => { const p = []; for (const l of [...forca(logs)].reverse()) { const u = p[p.length - 1]; if (u && nivel(T.dias(u.ate, l.d)) === 0) { if (l.d > u.ate) u.ate = l.d; u.treinos++; } else p.push({ de: l.d, ate: l.d, treinos: 1 }); }
  return p.map(x => ({ ...x, semanas: Math.max(1, Math.round((T.dias(x.de, x.ate) + 1) / 7)) })); };
// Regiões que um treino (def da ficha ou registro) trabalha de verdade, para os avisos de descanso
const regioes = pares => { const q = {}; for (const [n, s] of pares) { const g = R.ex(n).grupo, r = PERNAS.includes(g) ? "pernas" : g; q[r] = (q[r] || 0) + s; } return ["pernas", "Peito", "Costas"].filter(r => q[r] >= 3); };
const daFicha = t => { const x = T.data.TREINOS[t]; return x ? regioes(x.ex.map(d => [d[0][0], d[1]])) : []; };
const doLog = l => l.ex?.length ? regioes(l.ex.map(x => [x.n, feitas(x).length * 2])) : daFicha(l.t); // 2 séries já pesam

const R = T.regras = {
  nome(n) { for (let i = 0; i < 9 && T.data.EX_ANTIGO[n]; i++) n = T.data.EX_ANTIGO[n]; return n; },
  ex: n => T.data.EX[R.nome(n)] || { grupo: null, outros: [], tipo: "maquina", passo: 2.5 },
  inverso: n => R.ex(n).tipo === "contrapeso",
  fichaAtual: e => e?.ficha || T.data.padrao(e),
  // A corrida faz parte do plano? Para o homem, sim, até ele tirar; para a mulher, só se ela pedir
  corre: e => e?.corre ?? e?.sexo !== "m",
  escolhido(t, def, e) { const i = def[0].indexOf(e?.troca?.[t + "|" + def[0][0]]); return Math.max(0, i); },
  // Hora em que a sessão acabou. Treino esquecido aberto: vale a hora da última série (ult), não a de quando a pessoa lembrou de encerrar
  fimDe: (s, agora = Date.now()) => s.fim || (s.ult && agora - s.ult > 36e5 ? s.ult : agora),
  dose(def, v = 0) { const txt = valor(def[2], v), m = String(txt).match(/(\d+)(?:\s*[–-]\s*(\d+))?/) || [0, 8, 12];
    return { txt, lo: +m[1], hi: +(m[2] ?? m[1]), tempo: /\d\s*s(?![a-zà-ú])/i.test(txt), lado: /\/\s*lado/.test(txt) }; },
  descanso: (def, v = 0) => valor(def[3], v),
  series: (def, fase) => Math.max(1, (SERIES[fase?.s] || SERIES.cheia)(def[1])),
  sobra: (n, fase) => fase && fase.tipo !== "cheia" ? fase.rir : R.ex(n).comp ? 2 : 1,

  // ---- cargas possíveis
  passo(n, kg, e) { const meu = e?.passo?.[R.nome(n)]; if (meu > 0) return meu; const x = R.ex(n), lim = x.tipo === "halter" || x.tipo === "corpo" ? 10 : 60; return (kg ?? 0) < lim ? x.passo : x.passo * 2; },
  mais: (n, kg, e) => red((kg ?? 0) + R.passo(n, kg, e)),
  // Para baixo não passa do menor peso; no contrapeso vai até zero, que é sem ajuda
  menos(n, kg, e) { const v = red(kg - R.passo(n, kg - .01, e)); return v > 0 ? v : R.inverso(n) ? 0 : kg; },
  // Parte da carga que existe no aparelho. No contrapeso a conta é sobre o que a pessoa levanta: peso dela menos a ajuda
  parte(n, kg, pct, e, abaixo = false) { const inv = R.inverso(n), c = e?.peso || CORPO, v = inv ? c - pct * (c - kg) : kg * pct, p = R.passo(n, v, e), k = v / p;
    return red(inv ? Math.min(c, (abaixo ? Math.ceil(k - 1e-9) : Math.round(k)) * p) : (abaixo ? Math.floor(k + 1e-9) : Math.max(1, Math.round(k))) * p); },

  // ---- em que ponto do plano está
  fase(e, logs, agora = Date.now()) { const v = logs && R.volta(e, logs, agora), x = v ? contaVolta(e, v.dias) : e, f = contaFase(e.tot || 0, x.tot0 || 0, x.nv || 0);
    return e.novo && !v && f.tipo === "retomada" ? { ...f, novo: true, txt: `Começo, etapa ${f.etapa} de ${f.de}: carga leve, com ${f.rir} repetições de sobra` } : f; }, // novo = nunca treinou: não há carga de antes para voltar
  proximas(e, logs, n = 8) { const v = logs && R.volta(e, logs), x = v ? contaVolta(e, v.dias) : e, feitos = Math.floor(Math.max(0, e.tot - x.tot0) / ETAPA), ex = Object.values(R.fichaAtual(e).TREINOS).flatMap(t => t.ex);
    return Array.from({ length: n }, (_, i) => { const f = contaFase((feitos + i) * ETAPA, 0, x.nv); return { i, tipo: f.tipo, s: f.s, pct: f.pct, txt: f.txt, series: soma(ex.map(d => R.series(d, f))), atual: i === 0 }; }); },
  // Mais de 10 dias sem musculação. "Treinei fora do app" e o primeiro uso ficam em visto.volta: dali em diante a contagem recomeça
  volta(e, logs = [], agora = Date.now()) { const u = forca(logs)[0], m = e.visto?.volta, desde = m?.em && (!u || m.em >= quandoFoi(u)) ? T.hoje(new Date(m.em)) : u?.d; if (!desde) return null;
    const dias = T.dias(desde, T.hoje(new Date(agora))); if (nivel(dias) === 0) return null;
    const d = contaVolta(e, dias); if (d.nv === e.nv && d.tot0 === e.tot0) return null; // já está no começo da etapa: nada muda
    const f = contaFase(e.tot, d.tot0, d.nv), treinos = (f.de - f.etapa + 1) * ETAPA, repete = contaFase(e.tot, e.tot0, e.nv).tipo === "retomada" && dias <= 21, p = u ? periodos(logs) : [], n = p.length, durou = n ? p[n - 1].semanas : 0;
    return { dias, nv: d.nv, treinos, n, durou, txt: `Que bom ver você de volta. Foram ${dias} dias: ${repete ? `repita a etapa ${f.etapa} da retomada` : treinos + " treinos para voltar à carga normal"}.`,
      conquista: n > 1 ? `É a sua ${n}ª volta, e a última durou ${plural(durou, "semana", "semanas")}.` : "" }; },
  aceitaVolta(e, v, agora = Date.now()) { e.visto = { ...e.visto }; if (v) { Object.assign(e, contaVolta(e, v.dias)); e.novo = false; delete e.visto.volta; } else e.visto.volta = { em: agora }; return e; },
  // Pausa na corrida: até 21 dias repete a semana anterior, até 42 volta duas (com pelo menos 3 corridas antes de um teste), depois recomeça
  voltaCorrida(e, logs = [], agora = Date.now()) { const u = logs.filter(l => ehCorrida(l.t)).sort(recente)[0]; if (!u) return null; const m = e.visto?.corrida, vale = m?.em >= quandoFoi(u), dias = T.dias(vale && !m.de ? T.hoje(new Date(m.em)) : u.d, T.hoje(new Date(agora)));
    if (dias <= 10) return null; const de = vale && m.de || e.wk, wk = dias <= 21 ? Math.max(1, de - 1) : dias <= 42 ? antesDoTeste(Math.max(1, de - 2)) : 1; if (wk >= e.wk) return null;
    return { dias, de, wk, txt: `Foram ${dias} dias sem correr. Volte para a semana ${wk}.` }; },
  aceitaCorrida(e, v, agora = Date.now()) { e.visto = { ...e.visto, corrida: v ? { em: agora, de: v.de } : { em: agora } }; if (v) e.wk = v.wk; return e; },

  // ---- séries antes das válidas. Ficam fora de volume, recordes e contagem
  preparo(def, v, kg, e, logs, agora = Date.now()) { const n = def[0][v], x = R.ex(n), inv = R.inverso(n), hi = R.dose(def, v).hi; if (x.tipo === "corpo" || (kg != null && !inv && kg < 4)) return [];
    let alvo = def[5] === 2 ? [["aquecimento", .5, 8, 45], ["reconhecimento", hi <= 10 ? .8 : .75, 3, 60]] : def[5] === 1 ? [["reconhecimento", .7, 4, 45]] : [];
    if (!alvo.length && logs) { const u = historico(n, logs).at(-1); if (!u || T.dias(u.l.d, T.hoje(new Date(agora))) > 21) alvo = [["reconhecimento", .6, 5, 45]]; } // nunca feito ou parado há 3 semanas
    const l = alvo.map(([tipo, pct, reps, desc]) => ({ tipo, pct, reps, desc, kg: kg == null ? null : R.parte(n, kg, pct, e, true), ok: false }));
    return kg == null ? l : l.filter((y, i) => (inv ? y.kg > kg : y.kg > 0 && y.kg < kg) && (!i || y.kg !== l[i - 1].kg)); },

  // ---- progressão. sobra = resposta da última série (0, 1, 3, 5 ou null). p = passo para cima, menos = carga de baixo
  proxima({ kg, reps, sobra = null, lo, hi, p, menos = Math.max(p, kg - p), inv = false, corpo = CORPO, tempo = false }) {
    const pri = reps[0], pior = Math.min(...reps), salto = p / (inv ? Math.max(1, corpo - kg) : kg), topo = salto > .1 + 1e-9 ? pior >= hi : pri >= hi && pior >= hi - (tempo ? 5 : 2);
    const sobe = { kg: red(inv ? Math.max(0, kg - p) : kg + p), reps: lo, tipo: "sobe" };
    if (topo && sobra !== 0 && !(inv && !kg)) return sobe;
    // As que fez e as que ainda davam, somadas: 8 feitas + 3 de sobra valem o mesmo que 10 feitas + 1 de sobra
    if (!tempo && sobra && pior >= lo && salto <= .2 + 1e-9 && pior + sobra > hi && !(inv && !kg)) return sobe;
    if (sobra >= 5 && pior >= (salto > .2 ? hi : lo) && !(inv && !kg)) return sobe; // estava leve. Salto grande demais ainda pede o topo
    if (pri < lo) { const b = inv ? red(Math.min(corpo, kg + p)) : menos; return { kg: b, reps: lo, tipo: b === kg ? "mantem" : "baixa" }; }
    if (pior < lo) return { kg, reps: lo, tipo: "mantem", maisDescanso: 30 };
    return { kg, reps: Math.min(hi, pior + (tempo ? 5 : 1)), tipo: "mantem" }; },

  // O que fazer hoje neste exercício. Semanas leves e de retomada não contam para a progressão
  dica(nome, def, v, e, logs = [], agora = Date.now(), faseDada) {
    const f = faseDada || R.fase(e, logs, agora), { txt: faixa, lo, hi, tempo } = R.dose(def, v), x = R.ex(nome), inv = R.inverso(nome), H = historico(nome, logs), ult = H.at(-1), n = R.series(def, f), sobra = R.sobra(nome, f), corpo = e.peso || CORPO;
    const rep = plural(sobra, "repetição", "repetições"), un = tempo ? "segundos" : "repetições", com = kg => inv ? (kg ? kgTxt(kg) + " de ajuda" : "sem ajuda") : kgTxt(kg), sub = def[0].find((y, i) => i !== v && y !== nome), p = kg => R.passo(nome, inv ? kg - .01 : kg, e);
    const da = (tipo, kg, reps, txt, mais = {}) => ({ kg, reps, tipo, txt, alvos: Array(n).fill(reps), ...mais });
    const conta = (b, s = b.sobra) => R.proxima({ kg: b.kg, reps: b.reps, sobra: s, lo, hi, p: p(b.kg), menos: R.menos(nome, b.kg, e), inv, corpo, tempo });
    const pesa = (a, b) => inv ? a < b : a > b, carrega = y => y && { ...y, ...trabalho(nome, y.sets) };
    if (!ult) return da("primeira", num(e.kg?.[nome]) ? e.kg[nome] : null, lo, x.tipo === "corpo" ? (tempo ? "Primeira vez: pare antes de perder a postura" : "Primeira vez: pare quando a postura começar a falhar") : inv ? `Primeira vez: comece com bastante ajuda e tire até sobrar só ${rep}` : `Primeira vez: use uma carga em que ${sobra === 1 ? "sobre" : "sobrem"} ${rep}`);
    const U = carrega(ult);
    if (U.dor === "parei") { const kg = U.kg == null ? null : inv ? red(Math.min(corpo, U.kg + p(U.kg))) : R.menos(nome, U.kg, e); return da("troca", kg, lo, "Da última vez você parou por dor. " + (sub ? "Troque por " + sub + " ou faça bem leve" : "Faça bem leve ou pule"), { troca: sub }); }
    if (U.dor === "incomodou" && H.at(-2)?.dor === "incomodou") return sub ? da("troca", U.kg, lo, "Incomodou duas vezes seguidas. Troque por " + sub, { troca: sub }) : da("baixa", U.kg == null ? null : inv ? red(Math.min(corpo, U.kg + p(U.kg))) : R.menos(nome, U.kg, e), lo, "Incomodou duas vezes seguidas. Faça mais leve ou pule");
    // Base da progressão: a última sessão completa na mesma faixa. Se a faixa mudou, converte a carga pela estimativa de força
    const cheias = H.filter(y => y.tipo === "cheia"), nova = cheias.at(-1), igual = cheias.filter(y => !y.faixa || y.faixa === faixa).at(-1); let B = carrega(igual), mudou = false;
    if (nova && nova !== igual && (!igual || T.dias(igual.l.d, nova.l.d) > 45)) { B = carrega(nova); if (B.kg != null && B.reps.length && x.tipo !== "corpo" && !tempo) { mudou = true;
      const c = inv ? corpo - B.kg : B.kg, alvo = c * (1 + Math.min(30, Math.max(...B.reps) + (B.sobra ?? 1)) / 30) / (1 + (lo + sobra) / 30); B = { ...B, kg: R.parte(nome, inv ? 0 : alvo, inv ? alvo / corpo : 1, e), reps: [lo], n: 9, sobra: null }; } }
    const alvoLeve = com0 => da("mantem", B?.kg ?? U.kg, lo, com0);
    if (f.tipo === "leve") { const kg = B?.kg ?? U.kg; return alvoLeve("Semana leve: " + (kg == null ? "" : com(kg) + ", ") + lo + " " + un + (kg == null || tempo ? ", com folga" : " e 4 de sobra")); }
    if (f.tipo === "retomada") {
      if (U.kg == null && B?.kg == null) return da("retoma", null, lo, `${f.novo ? "Comece leve" : "Retomada"}: ${lo} ${un}, com folga`);
      // Folga de verdade: a sobra respondida mais o que passou do pedido. Pediu 6, fez 8 e ainda davam 3: folga de 5
      const pri = U.reps[0], folga = U.sobra == null ? null : U.sobra + (tempo || !U.reps.length ? 0 : Math.max(0, Math.min(...U.reps) - lo)), pesou = U.tipo === "retomada" && (pri < lo || (folga != null && folga <= 1)), menos = U.kg == null ? null : inv ? red(Math.min(corpo, U.kg + p(U.kg))) : R.menos(nome, U.kg, e);
      if (B?.kg != null) { const cheio = R.parte(nome, B.kg, f.pct, e), kg = pesou && U.pct === f.pct && !pesa(menos, cheio) ? menos : cheio; return da("retoma", kg, lo, `Retomada: ${com(kg)}, ${lo} ${un} e ${sobra} de sobra`); }
      // Nunca treinou completo com ele: não há de onde tirar a porcentagem, então vale só a sobra
      if (pesou) return da("baixa", menos, lo, `Pesou da última vez. ${inv ? "Use " : "Baixe para "}${com(menos)} e pare com ${sobra} de sobra`);
      const salto = p(U.kg) / (inv ? corpo - U.kg : U.kg); if (U.sobra && folga >= 5 && salto <= .2 && !(inv && !U.kg)) { const kg = inv ? red(Math.max(0, U.kg - p(U.kg))) : R.mais(nome, U.kg, e); return da("sobe", kg, lo, `Estava leve. ${inv ? "Baixe a ajuda para " + kgTxt(kg) : "Suba para " + kgTxt(kg)} e pare com ${sobra} de sobra`); }
      return da("retoma", U.kg, lo, `Repita ${com(U.kg)} e pare com ${sobra} de sobra`); }

    // Semana completa. Primeiro, a volta da retomada
    if (mudou) return da("primeira", B.kg, lo, `Faixa nova: comece com ${com(B.kg)} e ${lo} ${un}`);
    if (U.tipo === "retomada") { const falhou = U.reps[0] < lo;
      if (!B) { if (U.kg != null && U.reps.length && !falhou) { const s = p(U.kg) / (inv ? Math.max(1, corpo - U.kg) : U.kg); if (s <= .1 + 1e-9 && (U.sobra == null ? 3 : U.sobra + (tempo ? 0 : Math.min(...U.reps) - lo)) >= 3 && Math.min(...U.reps) >= lo && !(inv && !U.kg)) { const kg = inv ? red(Math.max(0, U.kg - p(U.kg))) : R.mais(nome, U.kg, e); return da("sobe", kg, lo, `Acabou a retomada. ${inv ? "Baixe a ajuda para " : "Suba para "}${kgTxt(kg)} e pare com ${sobra} de sobra`); } }
        B = U; }
      else if (B.kg != null && U.kg != null) {
        if (falhou && U.kg === B.kg) { const m = inv ? red(Math.min(corpo, U.kg + p(U.kg))) : R.menos(nome, U.kg, e); return m === U.kg ? da("mantem", m, lo, `Repita ${com(m)} e busque ${lo} ${un}`) : da("baixa", m, lo, `${inv ? "Use " : "Baixe para "}${com(m)} e feche ${lo} ${un}`); } // a porcentagem arredondou para a carga cheia
        if (falhou && U.pct >= .9) return da("mantem", U.kg, lo, `Repita ${com(U.kg)} até fechar ${lo} ${un}. Depois, volte para ${com(B.kg)}`);
        if (!falhou && !pesa(B.kg, U.kg)) B = U;
        else { const c = B.reps.length ? conta(B) : B, kg = c.tipo === "baixa" ? c.kg : B.kg; return da("retoma", kg, lo, `Volte para ${com(kg)}, com ${lo} ${un}`); } } }
    B ||= U; // só fez em semana leve
    const { kg, reps } = B, pior = Math.min(...reps);
    if (!reps.length) return da("mantem", kg, lo, `Repita${kg == null ? "" : " " + com(kg)} e anote ${tempo ? "o tempo" : "as repetições"}`);
    const mesmos = (mais, ganha = true) => { const a = Array.from({ length: n }, (_, i) => Math.min(hi, Math.max(lo, reps[i] ?? pior))), i = a.indexOf(Math.min(...a)); if (ganha) a[i] = Math.min(hi, a[i] + mais); return a; };
    const passoR = tempo ? 5 : 1, ganho = tempo ? "5 segundos" : "1 repetição";
    // Sem avançar: três vezes no mesmo treino (A com A: em outro dia mudam a ordem e o cansaço) com a mesma carga e nenhuma repetição a mais.
    // Conta só desde a última retomada, e quem ignora o conselho só volta a vê-lo três treinos depois
    const desde = H.slice(H.findLastIndex(y => y.tipo === "retomada") + 1).filter(y => y.tipo === "cheia" && y.l.t === B.l.t && (!y.faixa || y.faixa === faixa)).map(carrega), corrida = desde.slice(desde.findLastIndex(y => y.kg !== kg || !y.reps.length) + 1);
    const parou = corrida.at(-1)?.l === B.l && (() => { const q = Math.min(...corrida.map(y => y.reps.length)), t = corrida.map(y => soma(y.reps.slice(0, q))), sem = t.length - 1 - t.indexOf(Math.max(...t)); return sem >= 2 && (sem - 2) % 3 === 0; })();
    if (kg == null) { const topo = t => { const y = def[0].find((n, i) => i !== v && t.toLowerCase().includes(n.toLowerCase())); return da(y ? "troca" : "sobe", null, y ? hi : lo, "Bateu o topo. " + t, y ? { troca: y } : {}); };
      const falta = x.tipo === "corpo" ? "" : ". Anote a carga desta vez";
      if (pior >= hi && x.tipo === "corpo") return reps.length < 2 ? da("mantem", null, hi, `Chegue a ${hi} ${un} em todas as séries`) : topo(valorDe(x.topo, cheias.filter(y => { const r = trabalho(nome, y.sets).reps; return r.length > 1 && Math.min(...r) >= hi; }).length));
      if (parou && pior < hi && sub) return da("troca", null, Math.max(lo, pior), `Três treinos no mesmo ponto. Que tal ${sub} por umas semanas?`, { troca: sub });
      if (pior < lo) return da("mantem", null, lo, "Descanse 30 s a mais entre as séries" + falta, { maisDescanso: 30 });
      return da("mantem", null, Math.min(hi, pior + passoR), (pior >= hi ? "Repita" : "Tente " + ganho + " a mais") + falta, { alvos: mesmos(passoR) }); }
    const c = conta(B), subir = kg2 => inv ? (kg2 ? "Baixe a ajuda para " + kgTxt(kg2) : "Faça sem ajuda") : "Suba para " + kgTxt(kg2);
    if (B.dor === "incomodou" && c.tipo !== "baixa") return da("mantem", kg, Math.max(lo, Math.min(hi, pior)), `Repita ${com(kg)}. Se incomodar de novo, ${sub ? "troque por " + sub : "baixe a carga"}`, { alvos: mesmos(0, false), troca: sub });
    if (c.tipo === "sobe" || (parou && pior >= hi && !(inv && !kg))) { const novo = c.tipo === "sobe" ? c.kg : inv ? red(Math.max(0, kg - p(kg))) : R.mais(nome, kg, e), salto = Math.abs(novo - kg) / (inv ? Math.max(1, corpo - kg) : kg);
      if (B.n < Math.min(2, n)) return da("mantem", kg, Math.min(hi, pior), `Repita ${com(kg)} em todas as séries antes de ${inv ? "tirar ajuda" : "subir"}`);
      // Salto grande (halter leve, polia) que já foi tentado e não deu: ganha mais repetições antes de tentar de novo
      const tentou = salto > .1 && cheias.slice(-6).map(carrega).some(y => y.kg != null && !pesa(novo, y.kg) && y.reps[0] < lo);
      if (tentou && pior < hi + (tempo ? 10 : 3)) return da("mantem", kg, pior + passoR, `Ainda é cedo para ${com(novo)}. Antes, faça ${pior + passoR} ${un} com ${com(kg)}`);
      return da("sobe", novo, lo, `${subir(novo)}, com ${lo} ${un}`); }
    if (parou && c.tipo !== "baixa") { const corte = R.parte(nome, kg, .9, e), menor = inv ? Math.max(corte, red(Math.min(corpo, kg + p(kg)))) : Math.min(corte, R.menos(nome, kg, e)), perto = menor !== kg && Math.abs(menor - kg) / (inv ? Math.max(1, corpo - kg) : kg) <= .15;
      // Peso leve não tem 10% a menos: melhor variar o exercício do que voltar um passo inteiro
      return perto ? da("troca", menor, Math.min(hi, Math.max(lo, pior)), `Três treinos sem avançar. ${inv ? "Use " : "Baixe para "}${com(menor)} e reconstrua${sub ? ", ou troque por " + sub : ""}`, { troca: sub })
        : da("troca", kg, Math.min(hi, Math.max(lo, pior)), `Três treinos sem avançar com ${com(kg)}. ${sub ? "Troque por " + sub + " por umas semanas ou descanse" : "Descanse"} 30 s a mais`, { troca: sub, maisDescanso: 30, alvos: mesmos(passoR) }); }
    if (c.tipo === "baixa") return da("baixa", c.kg, lo, `${inv ? "Use " : "Baixe para "}${com(c.kg)} e feche ${lo} ${un}`);
    if (c.maisDescanso) return da("mantem", kg, lo, `Repita ${com(kg)} e descanse 30 s a mais entre as séries`, { maisDescanso: 30 });
    if (reps[0] < lo) return da("mantem", kg, lo, `Repita ${com(kg)} e busque ${lo} ${un}`);
    if (pior >= hi) return da("mantem", kg, hi, inv && !kg ? "Bateu o topo sem ajuda. Desça em 3 segundos" : `Repita ${com(kg)}, com pelo menos 1 de sobra, antes de ${inv ? "tirar ajuda" : "subir"}`);
    return da("mantem", kg, c.reps, `Tente ${ganho} a mais com ${com(kg)}`, { alvos: mesmos(passoR) }); },

  ultima(nome, logs, soCheias = false) { const u = historico(nome, logs || []).filter(x => !soCheias || x.tipo === "cheia").at(-1); if (!u) return null; const { kg, reps } = trabalho(nome, u.sets); return { d: u.l.d, id: u.l.id, sets: u.sets, fase: u.tipo, kg, reps }; },

  // ---- sessões
  entrada(def, s, v, e, logs = [], agora = Date.now(), fase) { const f = fase || R.fase(e, logs, agora), n = def[0][v], q = R.dica(n, def, v, e, logs, agora, f);
    return { s, v, n, def: copia(def), desc: R.descanso(def, v) + (q.maisDescanso || 0), sets: q.alvos.map(reps => ({ kg: q.kg, reps, ok: false })), prep: R.preparo(def, v, q.kg, e, logs, agora), sobra: null, dor: null, sep: false }; },
  // O treino t da ficha em uso; com casa, a versão sem aparelhos
  treino(t, e, casa) { const F = R.fichaAtual(e).TREINOS[t]; return casa && T.data.emCasa(F) || F; },
  nova(t, e, logs = [], agora = Date.now(), casa = false) { const base = { id: agora.toString(36) + "-" + Math.random().toString(36).slice(2, 8), t, d: T.hoje(new Date(agora)), ini: agora, fim: null };
    if (ehCorrida(t)) { const wk = R.voltaCorrida(e, logs, agora)?.wk ?? e.wk; return { ...base, sem: wk, run: { wk, titulo: T.data.corrida(t, wk).titulo, sec: 0, km: 0, i: 0, base: null, pausa: null } }; }
    const f = R.fase(e, logs, agora), fi = R.fichaAtual(e), { faltam, txt, ...fase } = f;
    const F = R.treino(t, e, casa); return { ...base, sem: f.semana, ficha: fi.id, ...(F.casa ? { casa: true } : {}), fase, mob: [], ex: F.ex.map((def, i) => R.entrada(def, t + i, R.escolhido(t, def, e), e, logs, agora, f)) }; },
  // Minutos previstos, sem a mobilidade, que é à parte: do horário calmo ao cheio. Em casa não há fila nem troca de aparelho
  duracao(t, e, logs, casa = false) { const f = R.fase(e, logs), fi = R.fichaAtual(e), l = R.treino(t, e, casa).ex.map(def => { const v = R.escolhido(t, def, e), n = def[0][v], x = logs && historico(n, logs).at(-1), kg = x ? trabalho(n, x.sets).kg : null; return { b: def[4], q: R.series(def, f), s: R.dose(def, v).lado ? 80 : 45, d: R.descanso(def, v), p: [0, 65, 155][R.preparo(def, v, kg, e, logs).length] }; });
    const conta = (junto, cheio) => { let s = 60; l.forEach((x, i) => { s += x.p + x.q * x.s; const y = l[i + 1], so = !(junto && x.b);
      if (so) s += (x.q - 1) * x.d + (casa ? cheio ? 60 : 30 : cheio ? 120 : 75); else if (x.b === 1 && y) { const r = Math.max(x.q, y.q); s += (r - 1) * y.d + r * 15 + (casa ? cheio ? 70 : 40 : cheio ? 150 : 100); } }); return Math.round(s / 60); };
    const iguais = forca(logs || []).filter(x => x.t === t && x.fase?.s === f.s && x.ficha === fi.id && !!x.casa === !!casa && x.fim && x.ini).map(x => (x.fim - x.ini) / 6e4).filter(m => m >= 10 && m <= 180).slice(0, 8);
    return { lo: conta(true, false), hi: conta(true, true), series: soma(l.map(x => x.q)), real: iguais.length >= 4 ? Math.round(mediana(iguais)) : null, sep: { lo: conta(false, false), hi: conta(false, true) } }; },
  // ---- a semana. e.semana = { ini: segunda, dias: ["2026-12-23", ...] }: os dias em que a pessoa disse que vai
  // Distribui os treinos nos dias livres. Testa todas as combinações e fica com a que cobre melhor o corpo, traz o que está há mais tempo parado,
  // guarda um dia para a corrida (a partir de 3 dias) e separa treinos parecidos. A conta olha a semana inteira, então fazer o previsto não muda o resto
  // `fixos` = [{ t, d }] que a pessoa escolheu: contam como feitos naquele dia, e o resto se arruma em volta
  distribui(e, logs, livres, seg, fixos = []) { const F = R.fichaAtual(e).TREINOS, O = [...Object.keys(F), ...(R.corre(e) ? ["P"] : [])].sort((a, b) => ORDEM_PADRAO.indexOf(a) - ORDEM_PADRAO.indexOf(b)), dom = somaDias(seg, 6), val = {}, alvo = {};
    for (const t in F) { const v = val[t] = {}; for (const d of F[t].ex) { const x = R.ex(d[0][R.escolhido(t, d, e)]), p = (g, n) => { if (g) { v[g] = (v[g] || 0) + n; alvo[g] = (alvo[g] || 0) + n; } }; p(x.grupo, d[1]); for (const o of x.outros) p(o, d[1] / 2); } } val.P = {};
    const perna = t => ["Quadríceps", "Posterior de coxa", "Glúteo"].some(g => (val[t]?.[g] || 0) >= 3), tam = t => soma(Object.values(val[t] || {})), comum = (a, b) => { const m = Math.min(tam(a), tam(b)); return m ? soma(Object.keys(val[a]).map(g => Math.min(val[a][g], val[b]?.[g] || 0))) / m : 0; };
    const feito = [...logs.filter(l => l.t !== "L" && l.d <= dom), ...fixos], antes = feito.filter(l => l.d < seg && T.dias(l.d, seg) <= 5), nesta = feito.filter(l => l.d >= seg), usados = new Set(nesta.map(l => l.t)), restam = O.filter(t => !usados.has(t));
    const ult = {}; for (const l of feito) if (l.d < seg && (!ult[l.t] || l.d > ult[l.t])) ult[l.t] = l.d;
    const prim = [...feito].filter(l => l.d < seg && O.includes(l.t)).sort(recente)[0], i0 = prim ? (O.indexOf(prim.t) + 1) % O.length : 0, vez = t => (O.indexOf(t) - i0 + O.length) % O.length;
    if (R.fichaAtual(e).dias === 3 && !restam.includes("P")) { const l = restam.sort((a, b) => vez(a) - vez(b)); return livres.map((_, i) => l[i] || null); } // corpo todo: um depois do outro
    const total = new Set(nesta.map(l => l.d)).size + livres.length, corre = restam.includes("P") && total >= 3, gs = Object.keys(alvo), pesoG = soma(gs.map(g => Math.sqrt(alvo[g])));
    const base = {}; for (const l of antes) for (const g in val[l.t] || {}) base[g] = (base[g] || 0) + val[l.t][g] * .35; for (const l of nesta) for (const g in val[l.t] || {}) base[g] = (base[g] || 0) + val[l.t][g];
    const perto = [...antes, ...nesta].map(l => ({ t: l.t, d: l.d }));
    const mp = {}, par = (a, b, n) => n > 2 || n < 1 ? 0 : mp[a + b + n] ??= parDe(a, b, n), parDe = (a, b, n) => { const c = comum(a, b); let q = (n === 1 ? .55 : .1) * (c > .12 ? c : 0); if (n === 1 && b === "P" && perna(a)) q += .3; if (n === 1 && a === "P" && perna(b)) q += .03; if (perna(a) && perna(b)) q += n === 1 ? .4 : .04; return q; };
    let melhor = null, nota = -Infinity; const n = Math.min(livres.length, restam.length), folga = livres.length - n, lugar = Array(livres.length).fill(null);
    // Quanto cada conjunto de treinos cobre do corpo (não depende do dia) e quanto cada treino está atrasado naquele dia
    const mc = {}, cobre = l => mc[l] ??= (() => { let v = 0; for (const g of gs) { let q = base[g] || 0; for (const t of l) q += val[t][g] || 0; v += Math.sqrt(alvo[g]) / pesoG * Math.sqrt(Math.min(1, q / alvo[g])); } return v * 1.4; })();
    const antigo = feito.reduce((a, l) => l.d < a ? l.d : a, seg), atraso = Object.fromEntries(restam.map(t => { const q = Math.min(28, ult[t] ? T.dias(ult[t], seg) : 9 + T.dias(antigo, seg)) / 7; return [t, .1 * q * q - .015 * vez(t)]; }));
    const valor = livres.map(d => Object.fromEntries(restam.map(t => { let v; if (t === "P") v = corre ? 1 : ult.P && T.dias(ult.P, d) < 10 ? -.2 : .02; else { v = atraso[t]; } for (const o of perto) { const k = T.dias(o.d, d); v -= k < 0 ? par(t, o.t, -k) : par(o.t, t, k); } return [t, v]; }))), dist = livres.map(a => livres.map(b => T.dias(a, b)));
    const avalia = () => { let v = 0; const l = []; lugar.forEach((t, i) => { if (!t) { v -= .002 * (livres.length - i); return; } v += valor[i][t]; for (const [o, k] of l) { v -= par(o, t, dist[k][i]); if (vez(o) > vez(t)) v -= .03; } l.push([t, i]); }); // dia sobrando fica no fim; empate segue a ordem
      v += cobre(l.map(x => x[0]).sort().join("").split("")); if (v > nota + 1e-9) { nota = v; melhor = lugar.slice(); } };
    const anda = (i, usa, vagos) => { if (i === livres.length) return avalia(); for (const t of restam) if (!usa.has(t)) { usa.add(t); lugar[i] = t; anda(i + 1, usa, vagos); usa.delete(t); lugar[i] = null; } if (vagos > 0) { lugar[i] = null; anda(i + 1, usa, vagos - 1); } };
    if (livres.length) anda(0, new Set(), folga); return melhor || []; },
  // Dias marcados para a semana de seg: os escolhidos nela ou, se nada foi dito, os de costume. null = nunca respondeu
  diasDa(e, seg) { if (e.semana?.ini === seg) return e.semana.dias; if (!e.habito?.length) return null; return R.diasProvaveis(e, seg).filter(d => !(e.fora || []).some(f => d >= f.de && d <= f.ate)); },
  // Se `dias` virar costume: o que já passou nesta semana fica como era
  habitoDe(e, dias, hoje = T.hoje()) { const ini = segunda(hoje); return [...new Set([...(e.habito?.length ? e.habito : [0, 1, 2, 3, 4, 5]).filter(n => somaDias(ini, n) < hoje), ...dias.map(d => T.dias(ini, d))])].sort(); },
  // Os dias que sobram se hoje não der, e o primeiro dia livre depois, para quem quiser compensar
  semHoje(e, logs, hoje = T.hoje()) { const w = R.semana(e, logs, hoje), feitos = w.dias.filter(x => x.feito.some(t => t !== "L")).map(x => x.d), nunca = !w.definida, dom = w.dias[6].d;
    const resto = nunca ? R.folgados(e, R.diasProvaveis(e, w.ini).filter(d => d > hoje && !(e.fora || []).some(f => d >= f.de && d <= f.ate)), feitos).slice(0, Math.max(0, (e.meta || 5) - feitos.length)) : w.dias.filter(x => x.d > hoje && x.quer).map(x => x.d);
    return { dias: [...feitos, ...resto], livre: w.dias.find(x => x.d > hoje && x.d <= dom && !resto.includes(x.d) && !feitos.includes(x.d))?.d || null }; },
  // Treinos que podem cair num dia: os da ficha, na ordem do plano, e a corrida principal
  trocaveis: e => [...Object.keys(R.fichaAtual(e).TREINOS), ...(R.corre(e) ? ["P"] : [])].sort((a, b) => ORDEM_PADRAO.indexOf(a) - ORDEM_PADRAO.indexOf(b)),
  // Dias em que a pessoa treinou sem o app e me contou. Entram na conta da semana, mas não no histórico de cargas
  comMarcados(e, logs) { const m = Object.entries(e?.marcados || {}); if (!m.length) return logs; const foi = new Set(logs.filter(conta).map(l => l.d)); return [...logs, ...m.filter(([d]) => !foi.has(d)).map(([d, t]) => ({ id: "~" + d, d, t, marcado: true }))]; },
  // Como está a semana de `hoje`. Se a pessoa nunca respondeu, supõe os dias seguidos a partir de hoje, sem domingo, até a meta
  semana(e, logs = [], hoje = T.hoje()) { return mSemana(e, logs, hoje, () => { const reais = new Set(logs.filter(conta).map(l => l.d)); logs = R.comMarcados(e, logs); const seg = segunda(hoje), dd = R.diasDa(e, seg), S = dd && { dias: dd }, fora = d => (e.fora || []).some(f => d >= f.de && d <= f.ate), L7 = Array.from({ length: 7 }, (_, i) => somaDias(seg, i)), ts = d => logs.filter(l => l.d === d).sort(recente).reverse().map(l => l.t), foi = d => ts(d).some(t => t !== "L");
    const nf = L7.filter(foi).length, livres = S ? S.dias.filter(d => d >= hoje && !foi(d)).sort() : R.folgados(e, R.diasProvaveis(e, seg).filter(d => d >= hoje && !foi(d) && !fora(d)), L7.filter(foi)).slice(0, Math.max(0, (e.meta || 5) - nf)), fx = S && e.semana?.ini === seg && e.semana.fixo || {}, jaFoi = new Set(L7.flatMap(ts)), pos = R.trocaveis(e), fixo = Object.fromEntries(livres.filter(d => pos.includes(fx[d]) && !jaFoi.has(fx[d])).map(d => [d, fx[d]])), soltos = livres.filter(d => !fixo[d]), auto = R.distribui(e, logs, soltos, seg, Object.entries(fixo).map(([d, t]) => ({ d, t }))), lugar = livres.map(d => fixo[d] || auto[soltos.indexOf(d)] || null);
    const dias = L7.map(d => { const i = livres.indexOf(d); return { d, hoje: d === hoje, passou: d < hoje, feito: ts(d), t: i < 0 ? null : lugar[i] || null, quer: S ? S.dias.includes(d) : i >= 0, livre: i >= 0 && !lugar[i], fixo: !!fixo[d], marcado: !!(e.marcados?.[d] && ts(d).length && !reais.has(d)), leve: false }; });
    // Corrida leve: a segunda da semana, depois do Superior ou de outro treino sem pernas, nunca colada na corrida principal
    if (R.corre(e) && !logs.some(l => l.t === "L" && l.d >= seg && l.d <= L7[6])) { const corr = dias.findIndex(y => y.t === "P" || y.feito.includes("P")), perna = y => [y.t, ...y.feito].some(t => daFicha(t).includes("pernas")), pode = dias.filter((y, i) => !y.passou && !perna(y) && (corr < 0 || Math.abs(i - corr) > 1) && (y.t ? y.t !== "P" : y.hoje && y.feito.some(t => t !== "P"))), x = pode.find(y => y.hoje && y.feito.length) || pode.find(y => y.t === "A" || y.feito.includes("A")) || pode[0]; if (x) x.leve = true; }
    const na = new Set([...dias.map(y => y.t), ...dias.flatMap(y => y.feito)]); return { ini: seg, definida: !!S, dias, ficam: T.data.ORDEM.filter(t => !na.has(t)), perdidos: S ? S.dias.filter(d => d < hoje && !foi(d)) : [], total: S ? S.dias.length : nf + livres.length }; }); },
  // Ficha de corpo todo: um dia de descanso entre os treinos. Nas outras, os dias podem ser seguidos
  folgados(e, dias, feitos = []) { if ((R.fichaAtual(e).dias || 9) > 3) return dias; const l = [...feitos]; return dias.filter(d => l.every(x => Math.abs(T.dias(x, d)) > 1) && l.push(d)); },
  // Dias da semana de costume: os da última semana planejada; sem isso, de segunda em diante
  diasProvaveis(e, seg) { const h = (e.habito || []).filter(n => n >= 0 && n <= 6), l = h.length ? h : [0, 1, 2, 3, 4, 5]; return l.map(n => somaDias(seg, n)).sort(); },
  // O próximo treino. Com o estado, segue a semana planejada e diz o dia; sem ele, só a ordem
  sugestao(logs, hoje = T.hoje(), e) {
    const O = T.data.ORDEM, lista = (logs || []).filter(l => O.includes(l.t)).sort(recente), u = lista[0], feitoHoje = lista.some(l => l.d === hoje);
    if (e) { for (const ref of [hoje, somaDias(segunda(hoje), 7), somaDias(segunda(hoje), 14)]) { const x = R.semana(e, logs, ref).dias.find(y => y.d >= ref && y.t); if (x) return { t: x.t, d: x.d, motivo: x.d === hoje ? "É o treino de hoje" : "", feitoHoje }; } }
    if (!u) return { t: O[0], motivo: "Comece pelo treino " + O[0], feitoHoje };
    const t = O[(O.indexOf(u.t) + 1) % O.length], q = T.quando(u.d, hoje);
    return { t, motivo: "O último foi " + nomeDe(u.t) + ", " + (/^\d/.test(q) ? "em " : "") + q + ". O próximo é " + nomeDe(t), feitoHoje };
  },
  alerta(t, logs, agora = Date.now()) {
    const lista = (logs || []).filter(l => agora - quandoFoi(l) < 48 * 36e5).sort(recente), horas = l => Math.max(0, (agora - quandoFoi(l)) / 36e5), ha = l => horas(l) < 1 ? "há menos de 1 h" : "há " + Math.floor(horas(l)) + " h";
    let l = lista.find(l => l.t === t); if (l) return "Você fez " + nomeDe(t) + " " + ha(l) + ". O ideal é esperar 48 h";
    const meu = t === "P" ? ["pernas"] : t === "L" ? [] : daFicha(t), usa = (l, r) => !ehCorrida(l.t) && doLog(l).includes(r);
    // Pernas na terça à noite e corrida na quinta à tarde dão umas 47 h: vale
    if (meu.includes("pernas") && (l = lista.find(l => usa(l, "pernas") && horas(l) < (t === "P" ? 40 : 48)))) return "Você treinou pernas " + ha(l) + ", no treino " + l.t + ". O ideal é esperar 48 h";
    if (l = lista.find(l => horas(l) < 24 && meu.some(r => r !== "pernas" && usa(l, r)))) return "O treino " + l.t + " foi " + ha(l) + " e usa músculos em comum. O ideal é esperar 24 h";
    return null;
  },
  confereFicha(F) { if (!F || typeof F !== "object" || Array.isArray(F) || !Object.keys(F).length) return "A ficha está sem treinos";
    for (const t in F) { const x = F[t], q = "O treino " + t; if (!/^[A-E]$/.test(t)) return "Use só os treinos de A a E"; if (!x?.nome) return q + " está sem nome"; if (!x.ex?.length) return q + " está sem exercícios"; if (x.ex.length > 15) return q + " tem exercícios demais";
      const vistos = new Set(); for (const d of x.ex) { const n = d?.[0]?.[0]; if (!Array.isArray(d?.[0]) || !d[0].length || d[0].some(y => typeof y !== "string" || !y.trim())) return q + " tem um exercício sem nome"; if (vistos.has(n)) return `${q} repete ${n}`; vistos.add(n);
        if (!(Number.isInteger(d[1]) && d[1] >= 1 && d[1] <= 10)) return `${n}: use de 1 a 10 séries`; if (![d[2]].flat().length || [d[2]].flat().some(y => { const m = String(y ?? "").match(/(\d+)(?:\s*[–-]\s*(\d+))?/); return !m || +m[1] < 1 || (m[2] && +m[2] < +m[1]); })) return `${n}: confira as repetições`; if (![d[3]].flat().length || [d[3]].flat().some(y => !(num(y) && y >= 0 && y <= 600))) return `${n}: confira o descanso`; } }
    return null; },
};

// ---------- Histórico ----------
const MARCOS = [10, 25, 50, 100, 150, 200, 300, 400, 500, 750, 1000, 1500, 2000];
const conta = l => l.t !== "L"; // a corrida leve vem depois do treino A: aparece, mas não conta como ida
const minutos = s => { const m = s.run?.sec ? s.run.sec / 60 : s.fim && s.ini ? (s.fim - s.ini) / 6e4 : 0; return m >= 1 && m <= 300 ? Math.round(m) : null; };
const epley = (kg, reps) => red(kg * (1 + reps / 30));
const forcaDe = (p, inv) => p.kg == null ? p.tempo ?? p.maisReps ?? 0 : (inv ? CORPO - p.kg : p.kg) * (1 + Math.min(30, p.reps || 0) / 30); // só para comparar um dia com outro
const pontosDe = (nome, H) => { const x = R.ex(nome), inv = R.inverso(nome);
  const l = H.map(({ l, sets, tipo }) => { const kg = extremo(nome, sets), noKg = sets.filter(s => s.kg === kg && num(s.reps)).map(s => s.reps), rs = sets.map(s => s.reps).filter(num), todas = rs.length ? Math.max(...rs) : null, rms = inv ? [] : sets.filter(s => s.kg > 0 && s.reps >= 1 && s.reps <= 12).map(s => epley(s.kg, s.reps));
    return { id: l.id, d: l.d, t: l.t, ficha: l.ficha ?? null, fase: tipo, kg, reps: noKg.length && !x.tempo ? Math.max(...noKg) : null, rm: rms.length && !x.tempo ? Math.max(...rms) : null, vol: inv || kg == null || x.tempo ? null : red(soma(sets.map(s => (s.kg || 0) * (s.reps || 0)))) || null, sets: sets.length, maisReps: x.tempo ? null : todas, tempo: x.tempo ? todas : null }; });
  const comKg = l.filter(p => p.kg != null).length * 2 >= l.length, unidade = comKg ? "kg" : x.tempo ? "s" : "reps"; for (const p of l) p.y = comKg ? p.kg : x.tempo ? p.tempo : p.maisReps; return { pontos: l, unidade, inv: inv && comKg }; };
const melhorDe = (l, k, menor) => { let m = null; for (const p of l) if (p[k] != null && (!m || (menor ? p[k] < m[k] : p[k] > m[k]))) m = p; return m; };
// Mobilidade feita no treino: metade dos movimentos ou mais. Treino pela metade não entra no tempo médio
const fezMob = l => { const n = l.mob?.length || 0; return n > 0 && l.mob.filter(Boolean).length * 2 >= n; }, inteiro = l => !l.ex || !num(l.plano) || soma(l.ex.map(x => feitas(x).length)) * 2 >= l.plano;
const idas = logs => mFreq(logs, () => { const dias = new Map(); for (const l of [...logs].sort(recente).reverse()) { if (!dias.has(l.d)) dias.set(l.d, []); dias.get(l.d).push(l); } const contam = logs.filter(conta).sort(recente).reverse(); return { dias, contam, foi: new Set(contam.map(l => l.d)), desde: contam.length ? contam.map(l => l.d).sort()[0] : null }; });
const MES = m => T.data2(`2026-${String(m).padStart(2, "0")}-01`).toLocaleDateString("pt-BR", { month: "long" });
const nomeFicha = (id, e) => [...T.data.FICHAS, ...(e.fichas || []), ...(e.ficha ? [e.ficha] : [])].find(f => f.id === id)?.nome || "Outra ficha";

const Hi = T.hist = {
  exercicio(nome, logs) { const n = R.nome(nome), H = historico(n, logs); if (!H.length) return null; const { pontos, unidade, inv } = pontosDe(n, H), ch = pontos.filter(p => p.fase === "cheia" && p.y != null); let ganho = null;
    if (ch.length > 1) { const a = ch[0].y, b = inv ? Math.min(...ch.slice(1).slice(-3).map(p => p.y)) : Math.max(...ch.slice(1).slice(-3).map(p => p.y)), v = red(inv ? a - b : b - a); ganho = { v, kg: unidade === "kg" ? v : null, pct: inv || !a ? null : Math.round(v / a * 100), desde: ch[0].d }; }
    const rk = melhorDe(pontos, "kg", R.inverso(n)), rr = melhorDe(pontos, "rm"), rp = melhorDe(pontos, unidade === "s" ? "tempo" : "maisReps"), rv = melhorDe(pontos, "vol");
    return { nome: n, vezes: H.length, primeira: H[0].l.d, ultima: H.at(-1).l.d, unidade, inv, pontos, ganho,
      recorde: { kg: rk && { v: rk.kg, d: rk.d, reps: rk.reps }, rm: rr && { v: rr.rm, d: rr.d }, reps: rp && { v: rp.maisReps ?? rp.tempo, d: rp.d, kg: rp.kg }, vol: rv && { v: rv.vol, d: rv.d } } }; },
  mudancas(e, logs) { const m = []; let antes; for (const l of [...forca(logs)].reverse()) { const f = l.ficha ?? null; if (antes !== undefined && f !== antes && f) m.push({ d: l.d, ficha: f, nome: nomeFicha(f, e) }); antes = f; } return m; },
  lista(logs, e) { const m = porNome(logs), daFicha = [...new Set(Object.values(R.fichaAtual(e).TREINOS).flatMap(t => t.ex.flatMap(d => d[0].map(R.nome))))];
    const item = n => { const H = m.get(n), { pontos, unidade, inv } = pontosDe(n, H), u = H.at(-1), w = trabalho(n, u.sets), f = pontos.filter(p => p.fase === "cheia").map(p => forcaDe(p, R.inverso(n))); let tendencia = "nova";
      if (f.length > 2) { const a = media(f.slice(-2)), b = media(f.slice(-5, -2)); tendencia = a > b * 1.01 ? "sobe" : a < b * .99 ? "desce" : "igual"; }
      return { nome: n, grupo: R.ex(n).grupo, vezes: H.length, ultima: { d: u.l.d, kg: w.kg, reps: w.reps }, tendencia, unidade, inv, y: pontos.map(p => p.y).filter(num).slice(-12) }; };
    return { atual: daFicha.filter(n => m.has(n)).map(item), antigos: [...m.keys()].filter(n => !daFicha.includes(n)).map(item).sort((a, b) => a.ultima.d < b.ultima.d ? 1 : -1), semRegistro: daFicha.filter(n => !m.has(n)) }; },
  frequencia(logs, e, hoje = T.hoje()) { const tudo = R.comMarcados(e, logs), { dias, contam, foi, desde } = idas(tudo), ts = d => (dias.get(d) || []).map(l => l.t), fora = d => (e.fora || []).some(f => d >= f.de && d <= f.ate), seg = segunda(hoje);
    const semana = Array.from({ length: 7 }, (_, i) => somaDias(seg, i)), noDia = (s, i = 0) => { let n = 0; for (; i < 7; i++) if (foi.has(somaDias(s, i))) n++; return n; }, feitos = noDia(seg), meta = Math.max(1, R.diasDa(e, seg)?.length ?? (e.meta || 5));
    const noMes = (a, m) => { const p = `${a}-${String(m).padStart(2, "0")}-`; let n = 0; for (const d of foi) if (d.startsWith(p)) n++; return n; }, [ano, mes] = hoje.split("-").map(Number), [ya, ma] = mes === 1 ? [ano - 1, 12] : [ano, mes - 1];
    // Semanas para trás a partir de `ini`: fica de fora a que é anterior ao começo e a que ele avisou que não viria
    const vale = s => desde && s >= segunda(desde) && (noDia(s) > 0 || !Array.from({ length: 7 }, (_, i) => somaDias(s, i)).some(fora));
    const doze = Array.from({ length: 12 }, (_, i) => somaDias(seg, -7 * (i + (feitos >= 2 ? 0 : 1)))).filter(vale), quatro = Array.from({ length: 4 }, (_, i) => somaDias(seg, -7 * (i + 1))).filter(vale);
    const porTreino = {}; for (const t of [...Object.keys(R.fichaAtual(e).TREINOS), "P", "L", ...tudo.map(l => l.t)]) porTreino[t] ||= { n: 0, ultima: null, ha: null, min: null }; for (const l of tudo) { const p = porTreino[l.t]; p.n++; if (!p.ultima || l.d > p.ultima) { p.ultima = l.d; p.ha = Math.max(0, T.dias(l.d, hoje)); } }
    for (const t in porTreino) { const m = tudo.filter(l => l.t === t && !l.marcado && !l.casa && inteiro(l)).map(minutos).filter(num); if (m.length) porTreino[t].min = Math.round(media(m)); }
    // Dias de cada atividade, no mês (p = "2026-12-") ou desde o começo (p = "")
    const dm = new Set([...Object.keys(e.mobDias || {}), ...logs.filter(fezMob).map(l => l.d)]), diasDe = (f, p) => new Set(tudo.filter(l => f(l) && l.d.startsWith(p)).map(l => l.d)).size;
    const tipos = (p = "") => ({ musculacao: diasDe(l => !ehCorrida(l.t), p), corrida: diasDe(l => l.t === "P", p), leve: diasDe(l => l.t === "L", p), mobilidade: [...dm].filter(d => d.startsWith(p)).length, ativos: new Set([...tudo.map(l => l.d), ...dm].filter(d => d.startsWith(p))).size });
    const total = contam.length, prox = MARCOS.find(m => m > total) ?? (Math.floor(total / 500) + 1) * 500, feitosM = MARCOS.filter(m => m <= total), p = periodos(logs), min = logs.map(minutos).filter(num), mf = forca(logs).map(minutos).filter(num);
    return { tipos, mob: [...dm].sort(), semana: { feitos, meta, alem: Math.max(0, feitos - meta), dias: semana.map(d => ({ d, ts: ts(d), hoje: d === hoje, futuro: d > hoje })) },
      mes: { n: noMes(ano, mes), anterior: noMes(ya, ma), nome: MES(mes), nomeAnterior: MES(ma) },
      mesDias(a, m) { const p = `${a}-${String(m).padStart(2, "0")}-`, q = new Date(a, m, 0).getDate(); return { nome: MES(m), ano: a, n: noMes(a, m), tipos: tipos(p), vazios: (new Date(a, m - 1, 1).getDay() + 6) % 7, dias: Array.from({ length: q }, (_, i) => { const d = p + String(i + 1).padStart(2, "0"); return { d, dia: i + 1, ts: ts(d), ids: (dias.get(d) || []).map(l => l.id), marcado: (dias.get(d) || []).some(l => l.marcado), hoje: d === hoje, futuro: d > hoje, fora: fora(d), mob: dm.has(d) }; }) }; },
      semanasAtivas: { n: doze.filter(s => noDia(s) >= 2).length, de: doze.length }, media4: quatro.length ? Math.round(media(quatro.map(s => noDia(s))) * 10) / 10 : null, total, desde, porTreino,
      tempoTotal: soma(min), medianaMin: mf.length ? Math.round(mediana(mf)) : null, km: Math.round(soma(logs.map(l => l.run?.km || 0)) * 10) / 10,
      marcos: { proximo: prox, falta: prox - total, feitos: feitosM, datas: Object.fromEntries(feitosM.map(m => [m, contam[m - 1].d])) }, voltas: { n: Math.max(0, p.length - 1), periodos: p } }; },
  musculos(logs, e, hoje = T.hoje()) { const q = {}, seg = segunda(hoje), dom = somaDias(seg, 6), f = R.fase(e, logs), poe = (n, s, a, b) => { const x = R.ex(n), g = g => q[g] ||= { feitas: 0, planejadas: 0, indiretas: 0, planejadasInd: 0 }; if (x.grupo) g(x.grupo)[a] += s; for (const o of x.outros) g(o)[b] += s / 2; };
    for (const l of logs) if (l.d >= seg && l.d <= dom) for (const x of l.ex || []) poe(x.n, feitas(x).length, "feitas", "indiretas");
    const F = R.fichaAtual(e).TREINOS; for (const t in F) for (const d of F[t].ex) poe(d[0][R.escolhido(t, d, e)], R.series(d, f), "planejadas", "planejadasInd");
    return T.data.GRUPOS.map(grupo => ({ grupo, ...(q[grupo] || { feitas: 0, planejadas: 0, indiretas: 0, planejadasInd: 0 }) })).filter(g => g.feitas || g.planejadas || g.indiretas || g.planejadasInd); }, // só os músculos que o plano trabalha
  // Só vale contra uma semana completa anterior: sair da retomada não é recorde
  recordes(s, logs) { const out = [], q = quandoFoi(s), feitos = new Map(); for (const x of s.ex || []) { const n = R.nome(x.n), l = feitas(x); if (l.length) feitos.set(n, [...(feitos.get(n) || []), ...l]); }
    for (const [nome, sets] of feitos) { const H = historico(nome, logs).filter(h => h.l.id !== s.id && quandoFoi(h.l) < q); if (!H.some(h => h.tipo === "cheia")) continue; const inv = R.inverso(nome), x = R.ex(nome), kg = extremo(nome, sets), antes = H.map(h => ({ d: h.l.d, sets: h.sets, kg: extremo(nome, h.sets) })), m = melhorDe(antes, "kg", inv);
      if (kg != null && m && (inv ? kg < m.kg : kg > m.kg)) { out.push({ nome, tipo: "kg", v: kg, antes: m.kg, dAntes: m.d, kg, inv }); continue; }
      let r = null; for (const y of sets) { if (!num(y.reps)) continue; let a = null, exata = false; // mais repetições do que nunca com esta carga ou com uma mais difícil
        for (const h of antes) for (const z of h.sets) if (num(z.reps) && (y.kg == null ? z.kg == null : z.kg != null && (inv ? z.kg <= y.kg : z.kg >= y.kg))) { if (z.kg === y.kg) exata = true; if (!a || z.reps > a.reps) a = { reps: z.reps, d: h.d }; }
        const rm = z => (inv ? CORPO - z.kg : z.kg) * (1 + z.reps / 30); if (!a || !exata || y.reps <= a.reps || (y.kg != null && antes.some(h => h.sets.some(z => z.kg != null && num(z.reps) && rm(z) >= rm(y))))) continue;
        if (!r || y.reps > r.v) r = { nome, tipo: x.tempo ? "tempo" : "reps", v: y.reps, antes: a.reps, dAntes: a.d, kg: y.kg ?? null, inv }; }
      if (r) out.push(r); }
    return out.sort((a, b) => (b.tipo === "kg") - (a.tipo === "kg")); },
  marco(s, logs) { if (!conta(s)) return null; const n = logs.filter(l => conta(l) && l.id !== s.id && quandoFoi(l) <= quandoFoi(s)).length + 1; return MARCOS.includes(n) || (n > 2000 && n % 500 === 0) ? n : null; },
  sessao(s) { const f = (s.ex || []).flatMap(x => feitas(x).map(y => ({ ...y, inv: R.inverso(x.n), tempo: R.ex(x.n).tempo })));
    return { series: f.length, de: s.plano ?? ((s.ex || []).some(x => x.def) ? soma(s.ex.map(x => x.sets.length)) : null), vol: red(soma(f.map(y => y.inv || y.tempo ? 0 : (y.kg || 0) * (y.reps || 0)))), min: minutos(s), km: s.run?.km || null, exercicios: new Set((s.ex || []).filter(x => feitas(x).length).map(x => x.n)).size }; },
};

// ---------- Armazém ----------
// Duas chaves: o estado, pequeno, é gravado a cada toque; o histórico, que cresce por anos, só quando muda.
// "meutreino.v1" é o nome antigo e continua, porque js/plataforma.js olha para ela. "antes" guarda a v1 como estava, até faltar espaço
const CHAVE = "meutreino.v1", HIST = "meutreino.log", ANTES = "meutreino.v1.antes";
const PADRAO = () => ({ v: 2, kg: {}, wk: 1, tot: 0, tot0: 0, nv: 2, cur: null, upd: 0, meta: 5, passo: {}, troca: {}, ficha: null, fichas: [], fora: [], visto: {}, comecou: false, novo: false, sexo: null, corre: null, peso: null, semana: null, habito: [], marcados: {}, mobDias: {} });
const estado = PADRAO(), guarda = { log: {}, med: {} }, ouvintes = new Set();
let lista = null, iniciado = false, sit = "salvo", sujo = false; // sujo = o histórico mudou e ainda não foi gravado

const objeto = x => x && typeof x === "object" && !Array.isArray(x) ? x : {};
const entre = (x, a, b, padrao) => num(x) ? Math.min(b, Math.max(a, Math.round(x))) : padrao;
const ehData = d => /^\d{4}-\d\d-\d\d$/.test(d || "");
const porDia = o => Object.fromEntries(Object.entries(objeto(o)).filter(([d, t]) => ehData(d) && typeof t === "string" && /^\w{1,3}$/.test(t))); // { "2026-12-23": "B" }
const numeros = o => Object.fromEntries(Object.entries(objeto(o)).filter(([, v]) => num(v) && v >= 0).map(([n, v]) => [R.nome(n), v]));
const fichaBoa = f => f?.id && f.nome && !R.confereFicha(f.TREINOS) ? f : null;
// Sessão aberta, de qualquer versão: garante os campos que as telas usam. A da v1 não tem `def`, e os lugares dos exercícios mudaram: procura pelo nome
const arrumaCur = c => { if (!c?.id || !c.t || !(ehCorrida(c.t) ? c.run : Array.isArray(c.ex))) return null; if (ehCorrida(c.t)) return c;
  const F = T.data.TREINOS, fase = c.fase?.tipo ? c.fase : { ...faseDe(c), s: "cheia", rir: 2, etapa: null, de: null, semana: c.sem || 1 };
  const def = x => { const d = [...(F[c.t]?.ex || []), ...Object.values(F).flatMap(t => t.ex)].find(d => d[0].includes(x.n)); if (!d) return [[x.n], x.sets.length, "8–12", 75, 0, 0]; const y = copia(d); y[4] = 0; return y; };
  c.ex = c.ex.filter(x => x?.n && Array.isArray(x.sets) && x.sets.length); if (!c.ex.length) return null;
  c.ex = c.ex.map(x => { const d = x.def || def(x), v = Math.max(0, d[0].indexOf(x.n)); return { prep: [], sobra: null, dor: null, sep: false, ...x, v, def: d, desc: x.desc ?? R.descanso(d, v) }; });
  const antiga = !c.fase; c.mob = c.mob?.length ? T.data.mob(c.t).map((_, i) => !!c.mob[i]) : []; if (antiga) { delete c.desc; delete c.foco; } return { ...c, fase }; };
// Estado de qualquer versão → v2, sem campo estranho nem número impossível. Troca por posição (opt) sai: as posições mudaram
const limpa = bruto => { const e = copia(objeto(bruto)), tot = Math.max(0, entre(e.tot, 0, 1e6, 0)); delete e.opt;
  return { ...PADRAO(), ...e, v: 2, kg: numeros(e.kg), wk: entre(e.wk, 1, 16, 1), tot, tot0: entre(e.tot0, 0, tot, 0), nv: entre(e.nv, 0, 3, 2), upd: num(e.upd) ? e.upd : 0, meta: entre(e.meta, 2, 6, 5), novo: e.novo === true, sexo: e.sexo === "m" || e.sexo === "h" ? e.sexo : null, corre: typeof e.corre === "boolean" ? e.corre : null,
    passo: Object.fromEntries(Object.entries(numeros(e.passo)).filter(x => x[1] > 0)), troca: objeto(e.troca), mobDias: Object.fromEntries(Object.keys(objeto(e.mobDias)).filter(ehData).map(d => [d, true])), ficha: fichaBoa(e.ficha), fichas: (Array.isArray(e.fichas) ? e.fichas : []).filter(f => f?.id && f.nome), fora: (Array.isArray(e.fora) ? e.fora : []).filter(f => ehData(f?.de) && ehData(f?.ate)), visto: objeto(e.visto), semana: ehData(e.semana?.ini) && Array.isArray(e.semana.dias) ? { ini: e.semana.ini, dias: e.semana.dias.filter(ehData), fixo: porDia(e.semana.fixo) } : null, marcados: porDia(e.marcados), habito: Array.isArray(e.habito) ? [...new Set(e.habito.filter(n => Number.isInteger(n) && n >= 0 && n <= 6))] : [], comecou: !!e.comecou, peso: num(e.peso) && e.peso > 0 ? e.peso : null }; };
const poe = novo => { for (const k in estado) if (!(k in novo)) delete estado[k]; Object.assign(estado, novo); }; // sem trocar o objeto, porque as telas podem estar com ele na mão
const registros = (x, serve) => Object.fromEntries(Object.entries(objeto(x)).filter(([, v]) => v && typeof v === "object" && serve(v)));
const logBom = l => !!l.id && !!l.t && ehData(l.d) && (!l.ex || (Array.isArray(l.ex) && l.ex.every(x => x?.n && Array.isArray(x.sets)))), medBoa = m => ehData(m.d);
const adota = (e, log, med) => { poe(limpa(e)); guarda.log = registros(log, logBom); guarda.med = registros(med, medBoa); lista = null; estado.cur = arrumaCur(estado.cur);
  if (estado.cur && guarda.log[estado.cur.id]) estado.cur = null; estado.peso = pesoAtual(); };
const pesoAtual = () => T.store.meds().find(m => num(m.kg))?.kg ?? estado.peso;

const emite = q => { for (const fn of [...ouvintes]) try { fn(q); } catch (e) { console.error(e); } };
const marca = s => { if (s !== sit) { sit = s; emite("situacao"); } };
const le = ch => { let t = null; try { t = window.localStorage.getItem(ch); return t ? JSON.parse(t) : null; } catch { if (t) try { window.localStorage.setItem(ch + ".ruim", t); } catch {} return null; } }; // texto estragado fica guardado à parte
const escreve = (ch, x) => { const t = JSON.stringify(x), L = () => window.localStorage.setItem(ch, t); try { L(); return true; } catch { try { window.localStorage.removeItem(ANTES); L(); return true; } catch { return false; } } };
// O histórico vai primeiro: se ele não couber, o estado antigo (com o treino ainda aberto) continua no aparelho e nada se perde
const salva = () => { const ok = (!sujo || escreve(HIST, { v: 2, log: guarda.log, med: guarda.med })) && (sujo = false, true) && escreve(CHAVE, { v: 2, estado }); marca(ok ? "salvo" : "erro"); return ok; };
const mudou = (hist = false) => { if (hist) { sujo = true; lista = null; } estado.upd = Math.max(Date.now(), estado.upd + 1); return salva(); };
const carrega = () => { const x = le(CHAVE); if (!x || typeof x !== "object") return false;
  if (x.log || x.v !== 2) { adota(x.estado, x.log, x.med); sujo = true; try { window.localStorage.setItem(ANTES, JSON.stringify(x)); } catch {} salva(); } // v1: tudo numa chave só
  else { const h = objeto(le(HIST)); adota(x.estado, h.log, h.med); } return true; };
// Voltou para a tela ou outra aba gravou: fica com o mais novo. Se o iPhone limpou a memória com o app aberto, grava de novo
const rele = () => { const x = le(CHAVE); if (!x) { if (estado.upd) { sujo = true; salva(); } } else if (objeto(x.estado).upd > estado.upd) { carrega(); emite("dados"); } else if (sit === "erro") salva(); };

// Versão de histórico: só o que foi feito
const compacta = (s, fim) => { const l = { id: s.id, t: s.t, d: s.d, ini: s.ini, fim, sem: s.sem };
  if (s.run) { const { i, base, pausa, ...run } = s.run; l.run = run; }
  if (s.ex) { if (s.ficha) l.ficha = s.ficha; if (s.casa) l.casa = true; if (s.fase) l.fase = s.fase; l.mob = s.mob; l.plano = s.plano ?? soma(s.ex.map(x => x.sets.length));
    l.ex = s.ex.map(x => { const y = { s: x.s, v: x.v, n: x.n, sets: feitas(x).map(z => ({ kg: z.kg ?? null, reps: z.reps ?? null, ok: true })) }, prep = (x.prep || []).filter(z => z.ok).map(({ tipo, kg, reps }) => ({ tipo, kg, reps, ok: true })), faixa = x.faixa ?? (x.def ? R.dose(x.def, x.v).txt : null);
      if (faixa) y.faixa = faixa; if (prep.length) y.prep = prep; if (x.sobra != null) y.sobra = x.sobra; if (x.dor) y.dor = x.dor; if (x.sep) y.sep = true; return y; }).filter(x => x.sets.length); }
  return copia(l); };
// Põe a sessão no histórico e conta. Repetir a mesma sessão troca o registro, mas não conta de novo
const conclui = (s, fim) => { const nova = !guarda.log[s.id];
  if (nova) { const logs = T.store.logs(); // pausa que ninguém respondeu: vale a retomada que o treino já usou
    if (ehCorrida(s.t)) { const v = R.voltaCorrida(estado, logs, s.ini); if (v) R.aceitaCorrida(estado, v, s.ini); if (s.t === "P") estado.wk = proximaWk(s.run.wk || estado.wk); }
    else { const v = R.volta(estado, logs, s.ini); if (v) R.aceitaVolta(estado, v, s.ini); estado.tot++; } }
  guarda.log[s.id] = compacta(s, fim); lista = null; };
const ultimaCarga = nomes => { for (const n of nomes) { const kg = historico(n, T.store.logs()).map(h => extremo(n, h.sets)).filter(num).at(-1); if (kg == null) delete estado.kg[n]; else estado.kg[n] = kg; } };
const nomesDe = l => (l.ex || []).map(x => R.nome(x.n));
const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
// Dupla sem par vira exercício sozinho; preenche o que falta
const arrumaFicha = F => { F = copia(F); for (const t in F) { const x = F[t]; x.id = t; x.sub ||= [...new Set(x.ex.map(d => R.ex(d[0][0]).grupo).filter(Boolean))].slice(0, 3).join(", "); x.dia ||= ""; x.ex.forEach(d => { d[4] = d[4] || 0; d[5] = d[5] || 0; }); x.ex.forEach((d, i) => { if ((d[4] === 1 && x.ex[i + 1]?.[4] !== 2) || (d[4] === 2 && x.ex[i - 1]?.[4] !== 1)) d[4] = 0; }); } return F; };
const usada = f => Object.values(guarda.log).some(l => l.ficha === f.id) || estado.cur?.ficha === f.id;
const arquiva = () => { const f = estado.ficha; if (f && usada(f)) estado.fichas.push({ ...f, ate: T.hoje() }); };

T.store = {
  inicia() { if (iniciado) return; iniciado = true; carrega();
    document.addEventListener("visibilitychange", () => { if (!document.hidden) rele(); });
    window.addEventListener("storage", e => { if (e.key === CHAVE) rele(); }); },
  get estado() { return estado; },
  muda(fn) { const r = fn(estado); mudou(); return r; },
  // Congelada e reaproveitada até o histórico mudar: quem quiser ordenar copia antes
  logs: () => lista ||= Object.freeze(Object.values(guarda.log).reverse().sort(recente)),
  // Devolve o registro salvo, ou false se nada foi feito
  grava(s) { const vale = feito(s);
    if (vale) { s.fim ||= R.fimDe(s); conclui(s, s.fim); ultimaCarga(nomesDe(guarda.log[s.id])); }
    if (!estado.cur || estado.cur.id === s.id) estado.cur = null;
    mudou(vale); return vale && guarda.log[s.id]; },
  // Apaga e desfaz a contagem: o treino, se foi depois da última volta, e a semana de corrida que ele avançou
  apagaLog(id) { const l = guarda.log[id]; if (!l) return; const antes = T.store.logs();
    if (ehCorrida(l.t)) { if (l.t === "P" && antes.find(x => x.t === "P") === l && l.run?.wk && estado.wk === proximaWk(l.run.wk)) estado.wk = l.run.wk; }
    else if (forca(antes).indexOf(l) < estado.tot - estado.tot0) estado.tot--;
    delete guarda.log[id]; lista = null; ultimaCarga(nomesDe(l)); mudou(true); },
  mudaLog(id, fn) { const l = guarda.log[id]; if (!l) return null; const c = copia(l); fn(c); c.id = id; if (!feito(c) || !logBom(c)) return null; const { fim, ...x } = compacta(c, c.fim); guarda.log[id] = { ...x, fim }; if (l.plano == null) delete guarda.log[id].plano; lista = null; ultimaCarga([...new Set([...nomesDe(l), ...nomesDe(c)])]); mudou(true); return guarda.log[id]; },
  meds: () => Object.values(guarda.med).sort((a, b) => a.d < b.d ? 1 : -1),
  gravaMed(m) { const d = m.d || T.hoje(), kg = m.kg ?? null, cin = m.cin ?? null; if (kg === null && cin === null) return T.store.apagaMed(d); guarda.med[d] = { d, kg, cin }; estado.peso = pesoAtual(); mudou(true); },
  apagaMed(d) { if (!guarda.med[d]) return; delete guarda.med[d]; estado.peso = null; estado.peso = pesoAtual(); mudou(true); },
  // Primeiro uso. Pulou a pergunta: nível 2, ou o ponto em que já estava, se veio da versão antiga
  comeca({ nv, meta, sexo, corre, novo } = {}) { estado.novo = !!novo; if (sexo) estado.sexo = sexo; if (typeof corre === "boolean") estado.corre = corre; if (num(nv) || !estado.tot) { estado.nv = entre(nv, 0, 3, 2); estado.tot0 = estado.tot; } if (num(meta)) estado.meta = entre(meta, 2, 6, 5); estado.comecou = true; if (num(nv) || !estado.tot) estado.visto.volta = { em: Date.now() }; mudou(); },
  // Dias em que a pessoa vai nesta semana. Os já feitos entram sozinhos. Com `repete`, viram o costume das próximas
  // `fixo` = { dia: treino } escolhido à mão; sem ele, fica o que já havia
  planeja(dias, hoje = T.hoje(), repete = !estado.habito.length, fixo) { const ini = segunda(hoje), fim = somaDias(ini, 6), fx = porDia(fixo || (estado.semana?.ini === ini && estado.semana.fixo)), feitos = R.comMarcados(estado, T.store.logs()).filter(l => l.t !== "L" && l.d >= ini && l.d <= fim).map(l => l.d), l = [...new Set([...feitos, ...dias.filter(d => ehData(d) && d >= ini && d <= fim)])].sort(); estado.semana = { ini, dias: l, fixo: Object.fromEntries(Object.entries(fx).filter(([d]) => l.includes(d) && !feitos.includes(d))) }; estado.visto.sem = ini;
    if (repete && l.length) estado.habito = R.habitoDe(estado, l.filter(d => d >= hoje || feitos.includes(d)), hoje); mudou(); },
  // Hoje não vai dar: tira o dia e, se quiser, põe outro no lugar. Só vale para esta semana
  folgaHoje(outro, hoje = T.hoje()) { const x = R.semHoje(estado, T.store.logs(), hoje); const fx = { ...(estado.semana?.ini === segunda(hoje) && estado.semana.fixo) }; if (outro && fx[hoje]) fx[outro] = fx[hoje]; T.store.planeja([...x.dias, ...(outro ? [outro] : [])], hoje, false, fx); },
  // "Neste dia eu já treinei": t = treino, ou null para tirar. Só vale para dias que já passaram
  marca(d, t, hoje = T.hoje()) { if (!ehData(d) || d >= hoje) return; if (t) estado.marcados[d] = t; else delete estado.marcados[d]; mudou(); },
  // Dia em que fez a mobilidade, mesmo sem treinar depois
  poeMob(d = T.hoje(), sim = true) { if (!ehData(d) || !!estado.mobDias[d] === sim) return; if (sim) estado.mobDias[d] = true; else delete estado.mobDias[d]; mudou(); },
  poeMeta(n) { estado.meta = entre(n, 2, 6, estado.meta); mudou(); },
  aceitaVolta(v) { R.aceitaVolta(estado, v); mudou(); },
  aceitaCorrida(v) { R.aceitaCorrida(estado, v); mudou(); },
  pulaLeve() { if (R.fase(estado, T.store.logs()).tipo !== "leve") return; estado.nv = 0; estado.tot0 = estado.tot; mudou(); },
  escolhe(t, principal, nome) { const k = t + "|" + principal; if (!nome || nome === principal) delete estado.troca[k]; else estado.troca[k] = nome; mudou(); },
  poePasso(nome, kg) { const n = R.nome(nome); if (num(kg) && kg > 0 && kg <= 50) estado.passo[n] = red(kg); else delete estado.passo[n]; mudou(); },
  marcaFora(de, ate) { if (!ehData(de) || !ehData(ate)) return; if (ate < de) [de, ate] = [ate, de]; estado.fora.push({ de, ate }); estado.fora.sort((a, b) => a.de < b.de ? -1 : 1); mudou(); },
  tiraFora(i) { estado.fora.splice(i, 1); mudou(); },
  vi(chave, v = true) { estado.visto[chave] = v; mudou(); },
  // Passa a valer a ficha nova. A anterior vai para `fichas`, com o nome que o histórico mostra; se nunca foi usada, é só trocada
  novaFicha(TREINOS, nome) { if (R.confereFicha(TREINOS)) return false; const F = arrumaFicha(TREINOS), f = estado.ficha, n = Math.max(0, ...[...estado.fichas, ...(f ? [f] : [])].map(x => +(/^Ficha (\d+)$/.exec(x.nome)?.[1] || 0))) + 1, no = String(nome || "").trim().slice(0, 40);
    if (igual(F, R.fichaAtual(estado).TREINOS)) { if (f && no) { f.nome = no; mudou(); } return R.fichaAtual(estado); }
    const outros = new Set([...T.data.FICHAS, ...estado.fichas, ...(f && usada(f) ? [f] : [])].map(x => x.id)); let id = T.hoje(), i = 2; while (outros.has(id)) id = T.hoje() + "-" + i++;
    const era = f && !usada(f) ? f.nome : null; arquiva(); estado.ficha = { id, nome: no || era || "Ficha " + n, desde: T.hoje(), TREINOS: F }; mudou(); return estado.ficha; },
  fichaPadrao() { if (!estado.ficha) return; arquiva(); estado.ficha = null; mudou(); },
  // Cópia de segurança: texto, conferência e troca completa (recarrega a tela)
  copia: () => JSON.stringify({ app: "meutreino", v: 2, quando: Date.now(), estado, log: guarda.log, med: guarda.med }),
  confere(txt) { let x; try { x = JSON.parse(txt); } catch { return null; } if (x?.app !== "meutreino" || !x.estado || !x.log || !x.med || typeof x.log !== "object" || typeof x.med !== "object") return null;
    return { estado: limpa(x.estado), log: registros(x.log, logBom), med: registros(x.med, medBoa) }; },
  restaura(x) { const antes = window.localStorage.getItem(HIST); if (escreve(HIST, { v: 2, log: x.log, med: x.med })) { if (escreve(CHAVE, { v: 2, estado: { ...limpa(x.estado), upd: Date.now() } })) { location.reload(); return true; } antes ? escreve(HIST, JSON.parse(antes)) : window.localStorage.removeItem(HIST); } marca("erro"); return false; },
  // Troca tudo sem recarregar (cópia que chegou da nuvem). Mantém a data da cópia
  recebe(x) { const upd = objeto(x.estado).upd; adota(x.estado, x.log, x.med); sujo = true; const ok = salva(); if (num(upd)) estado.upd = Math.max(upd, estado.upd); emite("dados"); return ok; },
  // fn("dados") quando outra aba trouxe algo novo, fn("situacao") quando situacao() mudou. Devolve a função que para de ouvir
  ouve(fn) { ouvintes.add(fn); return () => ouvintes.delete(fn); },
  situacao: () => sit,
  // Tudo que altera algo. js/plataforma.js envolve cada uma para marcar avisos e guardar a cópia nativa
  ESCRITAS: ["muda", "grava", "apagaLog", "mudaLog", "gravaMed", "apagaMed", "comeca", "poeMeta", "planeja", "folgaHoje", "marca", "aceitaVolta", "aceitaCorrida", "pulaLeve", "escolhe", "poePasso", "marcaFora", "tiraFora", "vi", "novaFicha", "fichaPadrao", "poeMob"],
};
}
