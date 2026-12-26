// Tela "resumo": fim de treino e de corrida. T.vai("resumo", { id, volta }). volta = nome da tela de onde veio (padrão: "hoje")
// Comemora uma vez só, logo depois do fim (estado.visto.resumo guarda o último). Aberto pelo histórico, mostra os mesmos dados sem festa.
window.T = window.T || {}; T.telas = T.telas || {};
{
let root, s, args, H, nova, parcial, pal, tempos = [];
const E = T.esc, NB = "\u00a0", S = () => T.store, corrida = () => !!s.run, plural = (n, um, uns) => n + " " + (n === 1 ? um : uns);
const kmTxt = v => T.br(v, 2) + NB + "km", porKm = (seg, km) => T.tempo(seg / km) + "/km", quandoFoi = l => l.ini || T.data2(l.d).getTime();
const dia = d => T.data2(d).toLocaleDateString("pt-BR", { day: "numeric", month: "short" }).replace(/ de |\./g, " ").trim();
const nomeT = t => T.data.CORRIDAS[t] ? "Corrida" : T.regras.fichaAtual?.(S().estado).TREINOS[t]?.nome || T.data.TREINOS[t]?.nome || "Treino " + t;
const min1 = t => t[0].toLowerCase() + t.slice(1), dif = x => x < 60 ? x + NB + "s" : T.tempo(x) + NB + "min";
const feitas = x => x.sets.filter(y => y.ok !== false);
const letra = t => t === "P" || t === "L" ? T.ic("corre", 23) : E(t);

// ---------- textos de recorde ----------
const ganho = r => { const n = Math.abs(r.v - r.antes), sinal = r.v < r.antes ? "−" : "+"; return r.tipo === "kg" ? sinal + T.br(n, 2) + "<small>kg</small>" : r.tipo === "tempo" ? sinal + n + "<small>s</small>" : sinal + n + "<small>" + (n === 1 ? "repetição" : "repetições") + "</small>"; };
const marca = r => { if (r.tipo === "tempo") return r.v + " s"; const kg = T.kg(r.kg, r.nome), x = s.ex.find(x => T.regras.nome(x.n) === r.nome), reps = r.tipo === "reps" ? r.v : x ? Math.max(...feitas(x).filter(y => y.kg === r.kg).map(y => y.reps || 0)) : 0; return r.kg == null ? plural(reps, "repetição", "repetições") : kg + (reps > 0 ? " × " + reps : ""); };
// No teste de corrida também existe recorde: o menor tempo na mesma distância
const recordeTeste = () => { const t = s.run?.teste; if (!t) return null; const ant = H.filter(l => l.id !== s.id && l.run?.teste?.km === t.km && quandoFoi(l) < quandoFoi(s)); if (!ant.length) return null; const m = Math.min(...ant.map(l => l.run.teste.seg)); return t.seg < m ? m - t.seg : null; };
const faixa = () => { if (corrida()) { const x = recordeTeste(); return x ? '<div class="faixa-rec re-rec"><p>Seu melhor teste de ' + kmTxt(s.run.teste.km) + '</p><b class="num">' + T.tempo(s.run.teste.seg) + '</b><strong class="num">−' + dif(x).replace(NB + "s", "<small>s</small>").replace(NB + "min", "<small>min</small>") + "</strong></div>" : ""; }
  const l = T.hist.recordes(s, H); if (!l.length) return ""; const r = l[0];
  return '<div class="faixa-rec re-rec"><p>' + (l.length > 1 ? l.length + " recordes. " : "Recorde: ") + E(l.length > 1 ? r.nome : min1(r.nome)) + '</p><b class="num">' + marca(r) + '</b><strong class="num">' + ganho(r) + "</strong></div>"; };

// ---------- números e semana ----------
const totais = () => { const x = T.hist.sessao(s), l = [], r = s.run;
  if (r) { l.push(r.teste ? [T.tempo(r.teste.seg), "nos " + kmTxt(r.teste.km)] : [T.tempo(r.sec), "de corrida"]); if (r.teste) l.push([porKm(r.teste.seg, r.teste.km).replace("/km", ""), "por km"], [Math.round(r.sec / 60) + " min", "no total"]); else if (r.km) l.push([(r.kmEst ? "≈" : "") + kmTxt(r.km), r.kmEst ? "pelo plano" : "corridos"], [porKm(r.sec, r.km).replace("/km", ""), "por km"]); }
  else { if (x.min) { const md = H.filter(l => l.t === s.t).length > 1 && T.hist.frequencia(H, S().estado).porTreino[s.t]?.min; l.push([x.min + " min", md ? "sua média: " + md : "de treino"]); }; l.push([x.series + (parcial || (x.de && x.series < x.de) ? " de " + x.de : ""), "séries"]); if (x.vol) l.push([T.br(x.vol, 0) + " kg", "levantados"]); }
  return '<ul class="re-tot num">' + l.map(([a, b]) => "<li><b>" + a + "</b>" + b + "</li>").join("") + "</ul>"; };
const semana = () => { const w = T.hist.frequencia(H, S().estado, s.d).semana, hoje = T.hoje(), n = w.feitos, L = "STQQSSD", nomes = ["segunda", "terça", "quarta", "quinta", "sexta", "sábado", "domingo"], desta = w.dias.some(x => x.d === hoje);
  const txt = n > w.meta ? "<b>" + plural(n, "treino", "treinos") + "</b>, " + (n - w.meta) + " além da meta" : n === w.meta ? "<b>Meta da semana feita</b>, " + n + " de " + w.meta : "<b>" + n + " de " + w.meta + "</b> " + (desta ? "nesta semana" : "naquela semana");
  const cel = (x, i) => { const ts = [...new Set(x.ts)], a = x.d === s.d && ts.includes(s.t) ? s.t : ts[0], b = ts.find(t => (t === "P" || t === "L") !== (a === "P" || a === "L")) || ts.find(t => t !== a), eu = x.d === s.d, rot = nomes[i] + (ts.length ? ": " + ts.map(nomeT).join(" e ") : "");
    return '<li aria-label="' + E(rot) + '"' + (a ? ' data-e="' + (a === "L" ? "P" : a) + '"' : "") + ' class="' + (eu ? "hj re-hoje" : "") + '">' + (a ? letra(a) + (b ? '<i class="re-canto" data-e="' + (b === "L" ? "P" : b) + '"></i>' : "") : L[i]) + "</li>"; };
  return '<div class="re-sem"><p>' + txt + '</p><ol class="sem7">' + w.dias.map(cel).join("") + "</ol></div>"; };

// ---------- o que vem depois ----------
const depois = () => { const h = T.hoje(), g = T.regras.sugestao(H, h, S().estado), q = g.d ? T.semana.quando(g.d) : "", leve = s.d === h && !parcial && s.t !== "P" && s.t !== "L" && T.regras.semana(S().estado, H, h).dias.find(x => x.hoje).leve, n = nomeT(g.t), t = T.data.TREINOS[g.t], c = g.t === "P" ? T.data.corrida("P", S().estado.wk) : null;
  return '<section class="re-prox" data-x="' + g.t + '"><span class="letra" data-e="' + g.t + '">' + letra(g.t) + '</span><p class="cresce"><b>' + E(n) + (q ? ", " + q : "") + '</b><span class="fraco">' + E(c ? c.titulo : t?.sub || "Próximo treino").replace(/ × /g, NB + "×" + NB) + '</span></p><button class="icb re-mais" data-faz="mais" aria-label="Ver os detalhes">' + T.ic("desce") + "</button></section>" +
    (leve ? '<button class="bt sup bx re-leve" data-faz="leve">' + T.ic("corre", 22) + "Fazer a corrida leve agora</button>" : ""); };

// ---------- comparação justa: mesmo treino, mesma fase, exercício por exercício ----------
const tipoDe = l => l.fase?.tipo || "cheia";
const series = (x, rot = true) => { const l = feitas(x), tempo = T.regras.ex(x.n).tempo, ks = new Set(l.map(y => y.kg)), reps = l.map(y => y.reps ?? "–"); if (tempo) return (l[0]?.kg ? T.kg(l[0].kg, x.n) + " × " : "") + reps.join(", ") + " s";
  if (ks.size > 1) return l.map(y => (y.kg == null ? "0" : T.br(y.kg, 2)) + " × " + (y.reps ?? "–")).join(", ") + (rot ? T.regras.inverso(x.n) ? " (kg de ajuda)" : " (kg)" : ""); const kg = l[0]?.kg; return kg == null ? reps.join(", ") + (rot ? " repetições" : "") : T.kg(kg, x.n) + " × " + reps.join(", "); };
const compara = (x, a) => { const inv = T.regras.inverso(x.n), p = feitas(x), q = feitas(a), n = Math.min(p.length, q.length); if (!n) return 0; const so = l => l.slice(0, n), kg = l => so(l).reduce((m, y) => m + (y.kg || 0), 0) * (inv ? -1 : 1), re = l => so(l).reduce((m, y) => m + (y.reps || 0), 0); return Math.sign(kg(p) - kg(q)) || Math.sign(re(p) - re(q)); };
const exercicios = () => { const antes = H.filter(l => l.id !== s.id && l.t === s.t && l.ex && quandoFoi(l) < quandoFoi(s)), ant = antes.find(l => tipoDe(l) === tipoDe(s)), rec = new Set(T.hist.recordes(s, H).map(r => r.nome)), nomes = x => T.regras.nome(x.n), F = tipoDe(s);
  let subiu = 0, iguais = 0, comuns = 0; const juntos = []; for (const x of s.ex) { const y = juntos.find(z => nomes(z) === nomes(x)); y ? y.sets = [...y.sets, ...x.sets] : juntos.push({ ...x, sets: [...x.sets] }); }
  const li = juntos.map(x => { const a = ant?.ex.find(y => nomes(y) === nomes(x)), c = a ? compara(x, a) : 0; if (a) { comuns++; c > 0 ? subiu++ : c === 0 && iguais++; }
    const etiqueta = rec.has(nomes(x)) ? '<em class="t-rec">recorde</em>' : a && c > 0 ? "<em>" + T.ic("sobe", 16, 3) + "subiu</em>" : "";
    return '<li><button class="li re-ex" data-faz="ex" data-n="' + E(nomes(x)) + '"><span class="cresce"><b>' + E(x.n) + '</b><span class="num">' + series(x) + "</span>" + (a ? '<span class="fraco num">antes: ' + series(a, false) + "</span>" : "") + (x.dor ? '<span class="fraco">' + (x.dor === "parei" ? "Você parou por dor" : "Incomodou") + "</span>" : "") + "</span>" + etiqueta + "</button></li>"; }).join("");
  const frase = !ant ? (F === "leve" ? "Semana leve: menos séries, de propósito." : F === "retomada" && antes.length ? (S().estado.novo ? "Começo: a carga leve faz parte do plano." : "Treino de retomada: a carga menor faz parte do plano.") : antes.length ? "" : "Primeira vez neste treino. Ele vira a sua referência.")
    : (F === "leve" ? "Comparado com a última semana leve, em " : F === "retomada" && !S().estado.novo ? "Comparado com o treino anterior da retomada, em " : "Comparado com a última vez, em ") + dia(ant.d) + "."; const tit = ant && comuns && subiu ? "Subiu em " + subiu + " de " + plural(comuns, "exercício", "exercícios") : ant && comuns && iguais === comuns ? "Tudo igual à última vez" : "O que você fez";
  return '<section class="re-bloco"><h2 class="t-sec">' + tit + "</h2>" + (frase ? '<p class="fraco">' + frase + "</p>" : "") + '<ul class="lista">' + li + "</ul></section>"; };
const sobem = () => { const e = S().estado, F = T.data.TREINOS[s.t]; if (!F || H.find(l => l.t === s.t)?.id !== s.id) return ""; const l = [], troca = [];
  for (const x of s.ex) { const def = F.ex.find(d => d[0].includes(x.n)); if (!def || l.some(y => y.n === x.n)) continue; let q; try { q = T.regras.dica(x.n, def, def[0].indexOf(x.n), e, H); } catch { continue; } if (q?.troca) troca.push([x.n, q.troca]); else if (q?.tipo === "sobe") l.push({ n: x.n, kg: q.kg, reps: q.reps, txt: q.txt }); }
  return (l.length ? '<section class="re-bloco"><h2 class="t-sec">Na próxima, pode subir</h2><ul class="lista fina">' + l.map(x => '<li class="li"><span class="cresce">' + E(x.n) + (x.kg == null ? '<span class="fraco">' + E(x.txt) + "</span></span>" : '</span><b class="num">' + T.kg(x.kg, x.n) + " × " + x.reps + "</b>") + "</li>").join("") + "</ul></section>" : "") +
    troca.map(([a, b]) => '<p class="nota re-bloco">' + T.ic("alerta", 24) + "<span>" + E(a) + " tem incomodado. Na próxima, experimente " + E(min1(b)) + ".</span></p>").join(""); };

// ---------- corrida ----------
const plano = () => T.data.corrida(s.t, Math.min(16, Math.max(1, s.run.wk || 1)));
const teste = () => { const t = s.run.teste, m = plano().meta; if (!t) return ""; const x = m ? t.seg - m.seg : 0, ant = H.find(l => l.id !== s.id && l.run?.teste?.km === t.km && quandoFoi(l) < quandoFoi(s)), y = ant ? t.seg - ant.run.teste.seg : 0, maior = Math.max(t.seg, m?.seg || 0, ant?.run.teste.seg || 0);
  const lin = (n, v, eu) => '<li class="' + (eu ? "eu" : "") + '"><span>' + n + '</span><i><u style="transform:scaleX(' + (v / maior).toFixed(3) + ')"></u></i><b class="num">' + T.tempo(v) + "</b></li>";
  return '<section class="re-bloco"><h2 class="t-sec">' + (m && x <= 0 ? "Meta batida" + (x ? ", com " + dif(-x) + " de folga" : "") : m ? "Faltaram " + dif(x) + " para a meta" : "Teste") + "</h2><p class=fraco>" + (ant ? y < 0 ? "Você baixou " + dif(-y) + " do teste anterior." : y > 0 ? "Ficou " + dif(y) + " acima do teste anterior." : "Igual ao teste anterior." : "Este é o seu primeiro teste: ele vira a sua referência.") + '</p><ul class="re-comp">' + lin(nova ? "Hoje" : "Este", t.seg, 1) + (m ? lin("Meta", m.seg) : "") + (ant ? lin(dia(ant.d), ant.run.teste.seg) : "") + "</ul></section>"; };
const blocoCorrida = () => { const r = s.run, p = plano(), hist = T.corrida.historico(s.t, 4, s.id).filter(l => quandoFoi(l) < quandoFoi(s)).slice(0, 3), eu = r.km || r.teste ? [s] : [], ultimaP = s.t === "P" && H.find(l => l.t === "P")?.id === s.id, wk = S().estado.wk, volta = ultimaP && wk === r.wk, prox = r.wk >= 16 ? 13 : r.wk + 1, tit = w => E(T.data.corrida("P", w).titulo).replace(/ × /g, NB + "×" + NB);
  return teste() + (parcial ? '<section class="re-bloco"><h2 class="t-sec">Você fez ' + Math.round(r.sec / 60) + " de " + p.min + " min</h2><p class=fraco>Fica registrado só o que você correu.</p></section>" : "") +
    (ultimaP ? '<section class="re-bloco"><h2 class="t-sec">' + (volta ? "A semana " + r.wk + " continua" : r.wk >= 16 ? "Você terminou as 16 semanas" : "A próxima é a semana " + wk) + "</h2><p>" + (r.wk >= 16 && !volta ? "A corrida volta para a semana 13: " : "") + "<b>" + tit(wk) + '</b></p><button class="bt sup bx" data-faz="semana">' + (volta ? "Foi suficiente, ir para a semana " + prox : "Foi difícil, repetir a semana " + r.wk) + "</button></section>" : "") +
    (hist.length ? '<section class="re-bloco"><h2 class="t-sec">Ritmo nas últimas corridas</h2><p class=fraco>Média por km, com as caminhadas.</p><ul class="lista fina">' + [...eu, ...hist].map(T.corrida.linhaHist).join("") + "</ul></section>" : "") +
    '<section class="re-bloco re-acoes"><button class="bt sup bx" data-faz="corrige">' + T.ic("lapis", 22) + (r.km ? "Corrigir tempo ou distância" : "Anotar a distância") + "</button>" + (T.corrida.podeSeguir(s.id) ? '<button class="bt txt" data-faz="segue">Encerrei sem querer, continuar</button>' : "") + "</section>"; };
const calma = () => { if (!nova) return ""; const g = plano().segs.at(-1); return g.k === "anda" && !parcial ? "" : '<p class="nota re-bloco">' + T.ic("info", 24) + "<span>Caminhe uns 5 minutos antes de parar de vez.</span></p>"; };

// ---------- montagem ----------
const titulo = (marco) => { const r = s.run; if (marco) return { sobre: nomeT(s.t) + (r ? " feita" : " feito"), h: "<b>" + marco + "</b>treinos", marco: true };
  if (!nova) return { sobre: T.dataLonga ? T.dataLonga(s.d) : dia(s.d), h: E(r?.teste ? "Teste de corrida" : s.t === "L" ? "Corrida leve" : nomeT(s.t)) };
  if (parcial) return { h: E(nomeT(s.t)) + "<br>em parte" }; if (r?.teste) { const m = plano().meta; return { h: m && r.teste.seg <= m.seg ? "Meta<br>batida" : "Teste<br>feito" }; }
  return { h: E(s.t === "L" ? "Corrida leve" : nomeT(s.t)) + "<br>" + (r ? "feita" : "feito") }; };
const monta = () => { H = S().logs(); s = H.find(l => l.id === args.id); if (!s) return T.vai("hoje");
  const x = T.hist.sessao(s), marco = T.hist.marco(s, T.regras.comMarcados(S().estado, H)), antigo = !args.fresco; parcial = s.run ? !!s.run.parcial : !!x.de && x.series < x.de * .75; nova = args.fresco;
  const festa = nova && !parcial, t = titulo(nova && !parcial ? marco : null), marcoTxt = marco && !t.marco ? '<p class="re-marco">' + T.ic("medalha", 24) + "Este foi o treino número " + marco + "</p>" : "";
  root.dataset.e = s.run ? "P" : s.t; root.classList.toggle("re-novo", nova); root.classList.toggle("re-parte", parcial);
  root.innerHTML = '<section class="re-hero sangra"><div data-pl></div>' + (antigo ? '<button class="co-voltar" data-faz="sai">' + T.ic("volta") + "Voltar</button>" : "") +
    (t.sobre ? '<p class="re-sobre">' + E(t.sobre) + "</p>" : "") + '<h1 class="t-fim' + (t.marco ? " re-num" : "") + '">' + t.h + '</h1><div class="re-vaga"></div>' + marcoTxt + faixa() + totais() + semana() + "</section>" +
    '<section class="chao sangra re-chao sobe-junto">' + (nova ? depois() : "") + (s.run ? calma() + blocoCorrida() : sobem() + exercicios()) +
    (antigo ? '<button class="bt txt re-apaga" data-faz="apaga">' + T.ic("lixo", 22) + "Apagar este registro</button>" : "") + (nova ? '<div class="re-pe"><button class="bt" data-faz="sai">Voltar ao início</button></div>' : "") + "</section>";
  pal = T.palco(root.querySelector("[data-pl]"), { t: root.dataset.e, anim: parcial ? "Em pé" : "Comemoração", luz: 1, vaga: root.querySelector(".re-vaga"), raiz: root, parado: antigo });
  if (festa) { if (T.calmo() || args.visto) { pal.luz("festa"); root.classList.add("re-ja"); } else { requestAnimationFrame(() => root.isConnected && pal.luz("festa")); anima(); } }
  if (nova) args.visto = true; T.barra?.(); };
// Refletores (do palco), boneco, faixa, números e o dia na semana. Tudo em 1,2 s; um toque termina na hora
const anima = () => { const q = c => root.querySelector(c), l = [T.entra(q(".t-fim"), { y: 22, dur: 360, espera: 80 }), T.entra(q(".re-sobre"), { y: 12, dur: 300, espera: 40 }), T.entra(q(".re-rec"), { y: 64, mola: true, dur: 460, espera: 420 }), T.entra(q(".re-tot"), { y: 14, dur: 320, espera: 600 }), T.entra(q(".re-sem"), { y: 14, dur: 320, espera: 680 }),
    q(".re-hoje")?.animate([{ transform: "scale(.4)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 360, delay: 840, easing: "cubic-bezier(.3,1.25,.5,1)", fill: "backwards" })].filter(Boolean);
  const pula = () => { l.forEach(a => { try { a.finish(); } catch {} }); root.classList.add("re-ja"); root.removeEventListener("pointerdown", pula, true); }; root.addEventListener("pointerdown", pula, true); tempos.push(setTimeout(pula, 1250)); };
const denovo = () => { const y = scrollY; monta(); scrollTo(0, y); };

// ---------- correção da corrida ----------
const lerKm = v => v === "" ? null : /^\d{1,2}([.,]\d{1,3})?$/.test(v) && T.num(v) > 0 && T.num(v) <= 50 ? T.num(v) : NaN;
const corrige = () => { const r = s.run, seg = r.teste ? r.teste.seg : r.sec, f = T.folha("<h2>" + (r.teste ? "Corrigir o teste" : "Tempo e distância") + '</h2><div class="re-campos"><label class="campo"><span>Minutos</span><input data-c="m" inputmode="numeric" maxlength="3" value="' + Math.floor(seg / 60) + '"></label><label class="campo"><span>Segundos</span><input data-c="s" inputmode="numeric" maxlength="2" value="' + String(seg % 60).padStart(2, "0") + '"></label>' +
    '<label class="campo largo"><span>' + (r.teste ? "Distância total, com o aquecimento" : "Distância") + ', em km</span><input data-c="k" inputmode="decimal" autocomplete="off" enterkeyhint="done" placeholder="Como 3,2" value="' + (r.km ? T.br(r.km, 2) : "") + '"></label></div><p class="re-erro" role="alert"></p><div class="fl-pe"><button class="bt" data-faz="ok">Guardar</button></div>',
    { ok() { const v = c => f.el.querySelector("[data-c=" + c + "]").value.trim(), m = v("m"), g = v("s") || "0", k = lerKm(v("k")), n = +m * 60 + +g; if (!/^\d+$/.test(m) || !/^\d+$/.test(g) || +g > 59 || n < 60) return void (f.el.querySelector(".re-erro").textContent = "Escreva minutos e segundos, como 20 e 48."); if (Number.isNaN(k)) return void (f.el.querySelector(".re-erro").textContent = "Escreva a distância só com números, como 3,2.");
      S().mudaLog(s.id, l => { const x = l.run; x.sec = Math.max(1, x.sec + n - seg); if (x.teste) x.teste.seg = n; if (k !== x.km && !(k && T.br(k, 2) === T.br(x.km || 0, 2))) { x.km = k; delete x.kmEst; } }); f.fecha(); denovo(); } }); };

const acoes = {
  mais() { const a = root.querySelector(".re-prox"); scrollTo({ top: scrollY + a.getBoundingClientRect().top - 60, behavior: T.calmo() ? "auto" : "smooth" }); },
  sai() { args.fresco ? T.vai("hoje") : T.vai(args.volta?.tela || args.volta || "hoje", args.volta?.args || {}); },
  ex(b) { if (T.telas.exercicio) T.vai("exercicio", { nome: b.dataset.n, volta: { tela: "resumo", args } }); },
  leve() { S().muda(e => { e.cur = T.regras.nova("L", e, H); }); T.vai("correr"); },
  semana() { const r = s.run, prox = r.wk >= 16 ? 13 : r.wk + 1; S().muda(e => { e.wk = e.wk === r.wk ? prox : r.wk; }); denovo(); },
  corrige, segue() { T.corrida.segue(s.id); },
  apaga() { const f = T.folha("<h2>Apagar este registro?</h2><p class=apoio>" + E(nomeT(s.t)) + ", " + dia(s.d) + ". Ele sai do histórico, dos gráficos e da contagem. Não dá para desfazer.</p><div class=fl-pe><button class=\"bt per\" data-faz=\"ok\">Apagar</button><button class=\"bt sup\" data-faz=\"fecha\">Manter</button></div>", { ok() { S().apagaLog(s.id); f.fecha(); acoes.sai(); T.aviso("Registro apagado"); } }); },
};

T.telas.resumo = {
  render(r, a = {}) { root = r; args = a; tempos = []; const l = S().logs().find(x => x.id === a.id); if (!l) return T.vai("hoje");
    // Fresco = acabou agora e ainda não foi comemorado. Voltando da história de um exercício, args guarda que já foi
    if (args.fresco === undefined) { args.fresco = !args.volta && Date.now() - (l.fim || 0) < 6e5 && S().estado.visto?.resumo !== l.id; if (args.fresco) S().vi("resumo", l.id); }
    T.liga(root, acoes); monta(); },
  sai() { tempos.forEach(clearTimeout); tempos = []; pal = null; },
};
}
