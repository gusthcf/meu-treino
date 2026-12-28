// Tela "correr": preparação e corrida guiada. O resumo fica em js/resumo.js; a corrida é gravada assim que acaba.
// Andamento em estado.cur.run (js/plataforma.js lê estes campos para marcar os avisos), sempre por horário real:
//   i = trecho atual | base = ms em que ele começou | t0 = ms em que a corrida começou (os dois andam para a frente a cada pausa)
//   pausa = ms em que pausou | null | modo = "esteira" | "rua" | est = km pelas velocidades do plano
//   acabou = ms do fim, só quando o relógio terminou sozinho com o app fechado e falta a pessoa dizer o que correu
//   livre = true: só cronômetro, sem trechos; no fim a pessoa anota os km
// No histórico: run = { wk, livre?, titulo, sec, km, modo, parcial?, kmEst? (km pelas velocidades do plano), teste?: { seg, km } }
window.T = window.T || {}; T.telas = T.telas || {};
{
const SEM = 16, CONTA = 3e3; // contagem antes do primeiro trecho
let root, R = {}, etapa, relogio, para, plano, segs, visto = {}, pulo = null, seco = -1, falou = "", volta = null, ultima = null, pal = null;
const E = T.esc, S = () => T.store, cur = () => S().estado.cur, run = () => cur()?.run, ehCorrida = c => !!c?.run && (c.t === "P" || c.t === "L");
const grava = fn => S().muda(e => { if (e.cur?.run) fn(e.cur.run, e.cur); });

// ---------- textos e contas ----------
const NB = "\u00a0";
const dur = s => s < 60 ? s + NB + "s" : s % 60 ? Math.floor(s / 60) + NB + "min " + (s % 60) + NB + "s" : s / 60 + NB + "min";
const kmTxt = v => T.br(v, 2) + NB + "km", junto = t => E(t).replace(/ × /g, NB + "×" + NB);
const previsto = (g, p = plano) => g.s ?? (p.meta ? p.meta.seg : Math.round(g.km / g.kmh * 3600));
const total = () => segs.reduce((n, g) => n + previsto(g), 0);
const nome = g => g.s === null && g.k === "forte" ? "Teste de " + kmTxt(g.km) : g.n;
const minusc = t => t[0].toLowerCase() + t.slice(1);
const ritmo = g => (g.s === null && plano.meta ? plano.meta.pace + "/km" : T.pace(g.kmh));
const alvo = (g, m) => m === "rua" ? ritmo(g) : T.br(g.kmh) + NB + "km/h";
const alvoGrande = (g, m) => { const [a, b] = m === "rua" ? [ritmo(g).replace("/km", ""), "/km"] : [T.br(g.kmh), NB + "km/h"]; return E(a) + "<small>" + b + "</small>"; };
const porKm = (seg, km) => T.tempo(seg / km) + "/km";
const agora = r => r.pausa || Date.now();
const corrido = r => Math.max(0, Math.floor((agora(r) - r.t0) / 1000));
const MEU = { bipe: '<path d="M4 9.5v5h3.5L12 18.6V5.4L7.5 9.5zM15.8 9a4.2 4.2 0 0 1 0 6M18.4 6.4a8 8 0 0 1 0 11.2"/>', mudo: '<path d="M4 9.5v5h3.5L12 18.6V5.4L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5"/>', voz: '<path d="M20 11.5c0 4-3.6 7-8 7-1 0-2-.2-2.9-.5L4.5 19.5l1.3-3.6A6.5 6.5 0 0 1 4 11.5c0-4 3.6-7 8-7s8 3 8 7zM9 11.5h.01M12 11.5h.01M15 11.5h.01"/>', trava: '<rect x="5" y="10.5" width="14" height="9.5" rx="2.5"/><path d="M8.3 10.5V7.8a3.7 3.7 0 0 1 7.4 0v2.7"/>' };
const svg = (n, t = 24) => MEU[n] ? '<svg class="ic" width="' + t + '" height="' + t + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + MEU[n] + "</svg>" : T.ic(n, t);

// ---------- perfil: largura = tempo, altura = esforço ----------
const perfil = (p, classe = "") => { const topo = Math.max(...p.segs.map(g => g.kmh)), alt = g => Math.round((topo > 5 ? .4 + .6 * (g.kmh - 5) / (topo - 5) : 1) * 100);
  return '<div class="co-perf ' + classe + '" aria-hidden="true">' + p.segs.map(g => '<i data-k="' + g.k + '" style="flex-grow:' + previsto(g, p) + ";height:" + alt(g) + '%"><b></b></i>').join("") + "</div>"; };

// ---------- som: voz, bipe ou mudo (estado.visto.corridaSom) ----------
const SONS = [["bipe", "Bipe"], ["voz", "Voz"], ["mudo", "Sem som"]];
const comVoz = () => !!T.voz?.tem();
const modoSom = () => { const m = S().estado.visto?.corridaSom; return m === "mudo" ? "mudo" : m === "voz" && comVoz() ? "voz" : "bipe"; };
const poeSom = m => S().muda(e => { e.visto = { ...e.visto, corridaSom: m }; });
// As frases são gravações (js/voz.js). A espera deixa o bipe da troca terminar antes
const FRASE = { "Caminhe": "anda", "Trote leve": "leve", "Acelere, solto": "solto", "Forte": "forte", "Forte e constante": "constante" }, assunto = g => g.s === null && plano.meta ? "teste" : FRASE[g.n];
const fala = (ks, espera = 0) => T.voz.fala([].concat(ks), espera), cala = () => T.voz?.cala();
const toca = q => { if (modoSom() !== "mudo") T.som.toca(q); };
const anuncia = g => { if (modoSom() !== "voz") return; fala([assunto(g) + (g.s ?? g.km), run()?.modo === "rua" ? "" : "v" + g.kmh], .5); };

// ---------- montagem ----------
const fase = r => r.acabou ? "confere" : r.base ? r.livre ? "livre" : "corre" : "pronto";
// Livre (tempo e km) ou com trechos: vale a última escolha
const jeito = () => S().estado.visto?.corridaJeito === "trechos" ? "trechos" : "livre";
const monta = () => { const c = cur(); if (!ehCorrida(c)) return T.vai("hoje");
  const wk = Math.min(SEM, Math.max(1, c.run.wk || S().estado.wk || 1)); plano = T.data.corrida(c.t, wk); segs = plano.segs;
  clearInterval(relogio); relogio = 0; pal?.fim(); pal = null; visto = {}; R = {}; seco = -1; falou = "";
  const f = fase(c.run); etapa = c.id + f; root.dataset.e = "P"; root.classList.toggle("fixa", f !== "pronto"); root.classList.remove("noite", "co-travada"); delete root.dataset.k; root.dataset.f = f; root.dataset.j = jeito();
  T.acesa(f === "corre"); ({ pronto, corre, confere, livre: correLivre })[f](c, wk); scrollTo(0, 0); T.barra?.(); };

// ---------- 1. preparação ----------
const modo = () => run().modo || S().logs().find(l => l.run?.modo)?.run.modo || "esteira";
const linhas = m => { const g = []; for (const s of segs) { const a = g.find(x => x.s.n === s.n && x.s.s === s.s && x.s.kmh === s.kmh); a ? a.q++ : g.push({ s, q: 1 }); }
  return g.map(({ s, q }) => '<li class="li"><i class="co-nivel" data-k="' + s.k + '" aria-hidden="true"></i><span class="cresce"><b>' + E(nome(s)) + '</b><span class="fraco">' + (s.s === null ? (plano.meta ? "Meta: " + T.tempo(plano.meta.seg) : kmTxt(s.km) + ", uns " + Math.round(previsto(s) / 60) + " min") : (q > 1 ? q + " vezes de " : "") + dur(s.s)) + '</span></span><strong class="num co-vel">' + alvoGrande(s, m) + "</strong></li>").join(""); };
const dicaModo = m => { const livre = segs.find(g => g.s === null); return m === "rua" ? (livre ? "Marque " + kmTxt(livre.km) + " no mapa antes de sair. O app não mede distância." : "Use o ritmo como guia. O app não mede distância.") : cur().t === "P" ? "Coloque a esteira em 1% de inclinação." : "Deixe a esteira sem inclinação."; };
const dicaSom = m => m === "mudo" ? "As trocas aparecem só na tela." : m === "voz" ? "Uma voz diz cada troca e a velocidade. Deixe o app aberto e tire o iPhone do silencioso." : "Um bipe avisa cada troca. Deixe o app aberto e tire o iPhone do silencioso.";
// Últimas corridas com ritmo conhecido, da mais nova para a mais velha
const historico = (t, n = 3, menos) => S().logs().filter(l => l.run && l.t === t && l.id !== menos && (l.run.teste || (l.run.km > 0 && l.run.sec > 0))).slice(0, n);
const dataCurta = d => T.data2(d).toLocaleDateString("pt-BR", { day: "numeric", month: "short" }).replace(/ de |\./g, " ").trim();
const linhaHist = l => { const t = l.run.teste, seg = t?.seg ?? l.run.sec, km = t?.km ?? l.run.km; return '<li class="li num"><span class="co-dia">' + dataCurta(l.d) + '</span><span class="cresce">' + (t ? "<b>Teste, " + T.tempo(seg) + "</b>" : "<span>" + Math.round(seg / 60) + " min, " + kmTxt(km) + "</span>") + "</span><b>" + porKm(seg, km) + "</b></li>"; };
const pronto = (c, wk) => { const m = modo(), nm = T.data.CORRIDAS[c.t].nome, logs = S().logs(), al = T.regras.alerta(c.t, logs), hist = historico(c.t), prox = T.data.METAS_TESTE.find(x => x.w > wk), som = modoSom(), livre = segs.some(g => g.s === null);
  if (som === "voz") T.voz.prepara();
  volta = T.regras.voltaCorrida?.(S().estado, logs, c.ini) || null; if (volta && c.run.wk !== volta.wk) volta = null;
  root.innerHTML = '<section class="co-hero sangra"><div data-pl></div><button class="co-voltar" data-faz="volta">' + svg("volta") + "Voltar</button>" +
    '<h1 class="t-tela">' + nm + '</h1><p class="co-tit so-tre">' + junto(plano.titulo) + '</p><div class="co-vaga"></div>' + perfil(plano, "gde so-tre") +
    '<p class="co-meta num"><span><b>' + (livre ? "Uns " : "") + plano.min + '</b> min</span><span class="so-tre"><b>' + T.br(plano.km) + "</b> km</span><span>Semana <b>" + wk + "</b> de " + SEM + "</span></p></section>" +
    '<section class="chao sangra co-chao">' +
    (volta ? '<div class="co-bloco co-volta-p"><h2 class="t-sec">Que bom ver você de volta</h2><p>Foram ' + volta.dias + " dias sem correr. Esta é a semana " + volta.wk + ", para as pernas se acostumarem de novo.</p>" + '<button class="bt sup bx" data-faz="fora">Corri fora do app, seguir na ' + volta.de + "</button></div>" : "") +
    (al ? '<p class="nota co-bloco">' + svg("alerta") + "<span>" + E(al) + ". Se as pernas estiverem pesadas, deixe para amanhã.</span></p>" : "") +
    '<div class="co-bloco">' + T.seg([["livre", "Livre"], ["trechos", "Com trechos"]], jeito(), "jeito", "Como vai ser a corrida") + '<p class="co-dica so-liv">O app conta o tempo. No fim, você anota os km.</p><p class="co-dica so-liv">Corra uns ' + plano.min + ' min. Cansou? Caminhe um pouco e volte.</p>' + (livre && plano.meta ? '<p class="co-dica so-liv">Esta semana tem teste de ' + kmTxt(segs.find(g => g.s === null).km) + '. Para fazer, escolha “Com trechos”.</p>' : "") + '<p class="co-dica so-tre">O app avisa a hora de caminhar e de correr.</p></div>' +
    '<div class="co-bloco so-tre">' + T.seg([["esteira", "Esteira"], ["rua", "Rua"]], m, "modo", "Onde você vai correr") + '<ul class="lista co-trechos">' + linhas(m) + '</ul><p class="fraco co-dica" data-d="modo">' + dicaModo(m) + "</p></div>" +
    '<div class="co-bloco so-tre"><h2 class="t-sec">Aviso de troca</h2>' + T.seg(SONS.filter(x => x[0] !== "voz" || comVoz()), som, "som", "Aviso de troca") + '<p class="fraco co-dica" data-d="som">' + dicaSom(som) + '</p>' + (comVoz() ? '<div class="co-qual" data-d="qual"' + (som === "voz" ? "" : " hidden") + ">" + T.seg(T.voz.VOZES, T.voz.qual(), "qualVoz", "Qual voz") + "</div>" : "") + "</div>" +
    '<div class="co-bloco"><h2 class="t-sec">Foco de hoje</h2><button class="co-foco tq" data-faz="dicas"><span class="cresce"><b>' + E(foco().t) + "</b><span>" + E(foco().x) + '</span></span>' + svg("vai", 22) + '</button></div>' +
    '<div class="co-bloco"><h2 class="t-sec">Antes de sair</h2><p>Dor na canela, no joelho ou no pé que muda a passada: pare.</p>' + (c.t === "P" ? "<p>Sem condições de correr? Pedale 25 minutos leve.</p>" : "") + "</div>" +
    (hist.length ? '<div class="co-bloco"><h2 class="t-sec">Suas últimas corridas</h2><ul class="lista fina">' + hist.map(linhaHist).join("") + "</ul></div>" : "") +
    (c.t === "P" && prox ? '<p class="fraco co-bloco">Próximo teste de ' + kmTxt(prox.km) + ": semana " + prox.w + ", com meta de " + T.tempo(prox.seg) + ".</p>" : "") +
    '<div class="co-pe"><button class="bt" data-faz="comeca">' + svg("play", 22) + 'Começar corrida</button><button class="bt txt" data-faz="jaCorri">Já corri, só anotar</button></div></section>';
  pal = palco("Corrida"); };
const palco = (anim, luz = 1) => T.palco(root.querySelector("[data-pl]"), { t: "P", anim, luz, vaga: root.querySelector(".co-vaga"), raiz: root });

// ---------- como correr melhor: um foco por corrida, na ordem, e a lista toda ----------
const foco = () => { const l = T.dicasCorrida.flatMap(g => g.l).filter(x => x.foco); return l[S().logs().filter(x => x.run).length % l.length]; };
const dicas = () => { const f = foco(); T.folha('<h2>Como correr melhor</h2><p class="apoio">Pense em uma coisa por corrida.</p>' + T.dicasCorrida.map((g, i) => (i < 2 ? '<span class="mini g co-fig" data-e="P" data-anim="' + (i ? "Caminhada" : "Corrida") + '" data-vivo data-cheio aria-hidden="true"></span>' : "") + '<h3 class="co-gr">' + E(g.g) + '</h3><ul class="co-ds">' + g.l.map(x => "<li" + (x === f ? ' class="ja"' : "") + "><b>" + E(x.t) + (x === f ? "<em>foco de hoje</em>" : "") + "</b><p>" + E(x.x) + "</p>" + (x.y ? "<p>" + E(x.y) + "</p>" : "") + "</li>").join("") + "</ul>").join("") +
  '<p class="apoio peq">Passos curtos e macios reduzem a carga no joelho e no quadril. Ainda não há prova de que evitem lesão. Fontes: Colégio Americano de Medicina do Esporte, Clínica Mayo e revisões de estudos publicadas entre 2014 e 2025.</p><div class="fl-pe"><button class="bt sup bx" data-faz="fecha">Entendi</button></div>', {}, null, { t: "P" }); };

// ---------- 2. correndo ----------
const corre = c => { root.innerHTML = '<div data-pl></div>' +
    '<div class="co-corre">' + perfil(plano) + '<p class="co-linha1 num"><span data-r="n"></span><span data-r="tot"></span></p><div class="co-linha2"><h1 data-r="nome" aria-live="polite"></h1><p class="num" data-r="alvo"></p></div>' +
    '<p class="co-rel num" data-r="hora" role="timer"></p><div class="co-palco"><div class="co-vaga"></div><button class="icb co-lado e" data-faz="trava" aria-label="Travar a tela contra toques">' + svg("trava") + '</button><button class="icb co-lado d" data-faz="trocaSom"></button></div>' +
    '<div class="co-baixo"><p class="co-dep" data-r="dep"></p><div class="co-ctl" data-r="ctl"></div></div></div>' +
    '<div class="co-trava"><button class="bt" data-solta><i></i><span>' + svg("trava") + "Segure para destravar</span></button></div>";
  for (const e of root.querySelectorAll("[data-r]")) R[e.dataset.r] = e; R.b = [...root.querySelectorAll(".co-perf>i")]; R.som = root.querySelector("[data-faz=trocaSom]"); if (R.b.length > 20) root.querySelector(".co-perf").classList.add("muitos");
  pal = palco("Em pé"); const noite = root.querySelector(".pl-noite"); // entre o papel e o boneco: meia-luz da caminhada e o chão que corre
  noite?.insertAdjacentHTML("beforebegin", '<div class="co-meia"></div><div class="co-vento"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>');
  pintaSom(); solta(); passo(); if (R.nome && run()?.base) { clearInterval(relogio); relogio = setInterval(passo, 200); } };
const pintaSom = () => { const m = modoSom(); R.som.innerHTML = svg(m); R.som.setAttribute("aria-label", "Aviso de troca: " + SONS.find(x => x[0] === m)[1].toLowerCase() + ". Tocar para mudar"); };
const txt = (k, v) => { if (visto[k] === v) return false; visto[k] = v; R[k].textContent = v; return true; };
const entra = el => T.entra(el, { y: 12, dur: 220 });
// Avança pelos trechos que já venceram. Devolve o atraso (ms) da última troca, ou -1 se nada mudou
const avanca = () => { const r = run(); if (r.pausa) return -1; let i = r.i || 0, base = r.base, est = r.est || 0, n = 0; const t = Date.now();
  while (i < segs.length && segs[i].s !== null && t - base >= segs[i].s * 1000) { base += segs[i].s * 1000; est += segs[i].kmh * segs[i].s / 3600; i++; n++; }
  if (!n) return -1; pulo = null;
  if (i >= segs.length) { acaba(base, est); return t - base; }
  grava(x => { x.i = i; x.base = base; x.est = est; }); return t - base; };
const passo = () => { if (!R.nome || !run()?.base || run().acabou) return;
  const atraso = avanca(); if (!run() || run().acabou || !R.nome) return; if (atraso >= 0 && atraso < 2500) toca("troca");
  const r = run(), g = segs[r.i], d = segs[r.i + 1], cru = agora(r) - r.base, antes = r.i === 0 && cru < 0, ms = Math.max(0, cru), m = r.modo || "esteira";
  const resta = antes ? Math.ceil(-cru / 1000) : g.s === null ? null : Math.ceil((g.s * 1000 - ms) / 1000);
  const chave = [r.i, !!r.pausa, m, antes].join();
  if (visto.chave !== chave) { const novo = visto.trecho !== r.i, primeira = visto.chave === undefined; visto.chave = chave; visto.trecho = r.i; seco = -1;
    root.dataset.k = r.pausa ? "pausa" : antes ? "antes" : g.k; root.style.setProperty("--passo", (1.5 * 6.5 / g.kmh).toFixed(2) + "s");
    txt("n", segs.length > 1 ? "Trecho " + (r.i + 1) + " de " + segs.length : "Semana " + r.wk + " de " + SEM);
    if (txt("nome", r.pausa ? "Pausada" : antes ? "Prepare-se" : nome(g)) && !primeira) entra(R.nome); R.nome.className = visto.nome.length > 14 ? "longo" : visto.nome.length > 10 ? "medio" : "";
    R.alvo.innerHTML = alvoGrande(g, m); if (novo && !primeira) entra(R.alvo);
    const falta = g.s === null ? (plano.meta ? "Meta: <b>" + T.tempo(plano.meta.seg) + "</b>, no ritmo de " + plano.meta.pace + " por km" : "<b>" + kmTxt(g.km) + " leves</b>, uns " + Math.round(previsto(g) / 60) + " min") : null;
    R.dep.innerHTML = antes ? (m === "rua" ? "Comece: <b>" : "Ajuste a esteira: <b>") + minusc(nome(g)) + "</b>, a " + alvo(g, m) : falta || (d ? "Depois: <b>" + E(minusc(nome(d).split(",")[0])) + (d.s === null ? "" : " " + dur(d.s)) + "</b>, a " + alvo(d, m) : "Depois: <b>fim da corrida</b>");
    R.b.forEach((b, i) => { b.className = i < r.i ? "ok" : i === r.i ? "ja" : ""; b.firstChild.style.transform = i < r.i ? "none" : ""; });
    const lado = (faz, rot, n, off) => '<button class="bt sec rd" data-faz="' + faz + '" aria-label="' + rot + '"' + (off ? " disabled" : "") + ">" + svg(n) + "</button>";
    R.ctl.innerHTML = r.pausa ? '<button class="bt sec co-enc" data-faz="encerra">Encerrar corrida</button>' + lado("ant", "Trecho anterior", "recua", !r.i) + '<button class="bt" data-faz="pausa">' + svg("play", 22) + "Continuar</button>" + (g.s === null ? lado("nada", "Próximo trecho", "pula", true) : lado("prox", d ? "Próximo trecho" : "Terminar agora", "pula"))
      : g.s === null ? lado("ant", "Trecho anterior", "recua", !r.i) + '<button class="bt" data-faz="terminei">' + svg("ok", 26) + "Terminei</button>" + lado("pausa", "Pausar", "pausa")
      : lado("ant", "Trecho anterior", "recua", !r.i) + '<button class="bt" data-faz="pausa">' + svg("pausa", 22) + "Pausar</button>" + lado("prox", d ? "Próximo trecho" : "Terminar agora", "pula");
    pal?.luz(r.pausa ? .3 : 1, r.pausa || antes ? "Em pé" : g.k === "anda" ? "Caminhada" : "Corrida"); pal?.boneco?.velocidade?.(r.pausa || antes || g.k === "anda" ? 1 : Math.min(1.35, Math.max(.95, g.kmh / 6.5)));
    if (!r.pausa && !antes && falou !== r.i + ":" + r.base) { falou = r.i + ":" + r.base; if (ms < 2500) anuncia(g); } }
  const hora = antes ? String(resta) : T.tempo(resta === null ? Math.floor(ms / 1000) : resta); if (txt("hora", hora)) { const t = hora.length; if (visto.larg !== t) { visto.larg = t; R.hora.dataset.n = t; }
    if (resta !== null && resta <= 10 && !r.pausa && !T.calmo()) R.hora.animate?.([{ transform: "scale(1.045)" }, { transform: "none" }], { duration: 480, easing: "cubic-bezier(.2,.8,.2,1)" }); }
  txt("tot", T.tempo(antes ? 0 : corrido(r)) + " no total");
  if (R.b[r.i]) R.b[r.i].firstChild.style.transform = "scaleX(" + (antes ? 0 : Math.min(1, ms / 1000 / previsto(g))).toFixed(3) + ")";
  if (resta !== null && !r.pausa && seco !== resta) { seco = resta; if (resta <= 3 && resta > 0) toca("conta"); else if (resta === 10 && g.s >= 45 && !antes && modoSom() === "voz") fala(d ? "em_" + assunto(d) : "faltam"); } };
const pula = i => { const r = run(), t = agora(r), g = segs[r.i], est = (r.est || 0) + g.kmh * Math.max(0, t - r.base) / 36e5; grava(x => { if (t < x.t0) x.t0 = t; x.i = i; x.base = t; x.est = est; }); };

// ---------- 2b. corrida livre: só o cronômetro. Conta por horário, então o iPhone pode ficar bloqueado ----------
const correLivre = c => { root.innerHTML = '<div data-pl></div><div class="co-corre"><div class="co-perf" aria-hidden="true"><i class="ja" style="height:100%"><b></b></i></div><div class="co-linha2"><h1 data-r="nome" aria-live="polite"></h1></div>' +
    '<p class="co-rel num" data-r="hora" role="timer"></p><div class="co-palco"><div class="co-vaga"></div><button class="icb co-lado e" data-faz="trava" aria-label="Travar a tela contra toques">' + svg("trava") + '</button></div>' +
    '<div class="co-baixo"><p class="co-dep" data-r="dep"></p><div class="co-ctl co-duas" data-r="ctl"></div></div></div>' +
    '<div class="co-trava"><button class="bt" data-solta><i></i><span>' + svg("trava") + "Segure para destravar</span></button></div>";
  for (const e of root.querySelectorAll("[data-r]")) R[e.dataset.r] = e; R.b = root.querySelector(".co-perf b"); pal = palco("Corrida"); solta(); passoLivre(); relogio = setInterval(passoLivre, 250); };
const passoLivre = () => { const r = run(); if (!R.hora || !r?.base) return; const s = corrido(r), alvo = plano.min, falta = Math.ceil((alvo * 60 - s) / 60), n = T.tempo(s);
  if (visto.pausa !== !!r.pausa) { visto.pausa = !!r.pausa; root.dataset.k = r.pausa ? "pausa" : "leve"; txt("nome", r.pausa ? "Pausada" : T.data.CORRIDAS[cur().t].nome); R.nome.className = visto.nome.length > 14 ? "longo" : visto.nome.length > 10 ? "medio" : "";
    R.ctl.innerHTML = '<button class="bt sec" data-faz="pausa">' + (r.pausa ? svg("play", 22) + "Continuar" : svg("pausa", 22) + "Pausar") + '</button><button class="bt" data-faz="fimLivre">' + svg("ok", 24) + "Terminei</button>"; pal?.luz(r.pausa ? .3 : 1, r.pausa ? "Em pé" : "Corrida"); }
  if (txt("hora", n)) R.hora.dataset.n = n.length;
  txt("dep", s < 10 && !r.pausa ? "Pode bloquear o iPhone. O tempo continua contando." : falta > 0 ? "Faltam uns " + falta + " min para os " + alvo + " de hoje" : "Os " + alvo + " min de hoje estão feitos");
  R.b.style.transform = "scaleX(" + Math.min(1, s / alvo / 60).toFixed(3) + ")"; };
// Folha de tempo e distância: fim da corrida livre, corrida já feita e correção no resumo
const lerKm = v => v === "" ? null : /^\d{1,2}([.,]\d{1,3})?$/.test(v) && T.num(v) > 0 && T.num(v) <= 50 ? T.num(v) : NaN;
const anota = ({ titulo, sec, km, dia, rotuloKm = "Distância, em km", botao, pe = "", semRitmo }, pronto, aoFechar) => { let ontem = false;
  const f = T.folha("<h2>" + titulo + "</h2>" + (dia ? '<div class="co-quando">' + T.seg([["hoje", "Hoje"], ["ontem", "Ontem"]], "hoje", "dia", "Quando você correu") + "</div>" : "") +
    '<div class="re-campos"><label class="campo largo"><span>' + rotuloKm + '</span><input data-c="k" inputmode="decimal" autocomplete="off" placeholder="Como 3,2" value="' + (km ? T.br(km, 2) : "") + '"></label><label class="campo"><span>Minutos</span><input data-c="m" inputmode="numeric" maxlength="3" placeholder="25" value="' + (sec ? Math.floor(sec / 60) : "") + '"></label><label class="campo"><span>Segundos</span><input data-c="s" inputmode="numeric" maxlength="2" placeholder="00" value="' + (sec && sec % 60 ? String(sec % 60).padStart(2, "0") : "") + '"></label></div>' +
    '<p class="co-ritmo num" aria-live="polite"></p><p class="re-erro" role="alert"></p><div class="fl-pe"><button class="bt" data-faz="ok">' + botao + "</button>" + pe + "</div>",
    { dia(b) { ontem = b.dataset.k === "ontem"; }, ok() { const x = le(), e = !x.sec ? "Escreva quantos minutos você correu." : x.sec < 60 ? "O tempo precisa ter pelo menos 1 minuto." : Number.isNaN(x.km) ? "Escreva a distância só com números, como 3,2." : x.km && x.sec / x.km < 130 ? "Isso daria " + porKm(x.sec, x.km) + ", rápido demais. Confira o tempo e a distância." : "";
      if (e) return void (f.el.querySelector(".re-erro").textContent = e); f.fecha(); pronto({ ...x, ontem }); } }, aoFechar);
  const v = c => f.el.querySelector("[data-c=" + c + "]").value.trim(), le = () => { const m = v("m") || "0", g = v("s") || "0"; return { sec: /^\d+$/.test(m) && /^\d+$/.test(g) && +g < 60 ? +m * 60 + +g : 0, km: lerKm(v("k")) }; };
  const ve = () => { const x = le(); f.el.querySelector(".re-erro").textContent = ""; if (semRitmo) return; f.el.querySelector(".co-ritmo").textContent = x.km && x.sec >= 60 ? "Ritmo: " + porKm(x.sec, x.km) : "Não sabe a distância? Deixe em branco."; };
  f.el.addEventListener("input", ve); ve(); return f; };
// Menos de 80% do tempo da semana: a semana não anda; o resumo deixa mudar
const contou = (r, p) => !!r.teste || r.sec >= p.min * 60 * .8;
const gravaLivre = ({ sec, km, ontem }, fim) => { const c = JSON.parse(JSON.stringify(cur())), wk = c.run.wk; if (ontem) fim -= 864e5;
  const s = { ...c, d: T.hoje(new Date(fim)), ini: fim - sec * 1e3, fim, run: { wk, titulo: "Corrida livre", sec, km, livre: true } }; ultima = null; S().grava(s);
  if (c.t === "P" && !contou(s.run, plano)) S().muda(e => { e.wk = wk; }); T.vai("resumo", { id: c.id, fresco: true, ja: !c.run.livre }); };

// ---------- 3. fim ----------
// Soou o fim do último trecho. Se faz mais de 30 min, o app ficou fechado: pergunta antes de gravar
const acaba = (quando, est) => { const tarde = Date.now() - quando > 18e5; if (!tarde) { toca("fim"); if (modoSom() === "voz") fala("fim", .95); }
  if (tarde) { grava(x => { x.i = segs.length; x.base = quando; x.est = est; x.acabou = quando; }); return monta(); }
  conclui(quando, { est, fim: true }); };
const conclui = (quando, { est = run().est || 0, fim = false, sec } = {}) => { const c = JSON.parse(JSON.stringify(cur())), r = c.run, i = Math.min(r.i || 0, segs.length - 1), g = segs[i], livre = fim && g.s === null;
  sec = Math.max(1, sec ?? Math.round((quando - r.t0) / 1000)); const seg = Math.max(1, Math.round((quando - r.base) / 1000)), inteira = livre || sec >= total() * .9, m = r.modo || "esteira";
  let km = null, kmEst = false; if (livre && !plano.meta) km = g.km; else if (m === "esteira" && est >= .05) { km = Math.round(est * 100) / 100; kmEst = true; }
  ultima = { id: c.id, cur: c, wk: S().estado.wk, quando };
  const s = { ...c, fim: quando, run: { wk: r.wk, titulo: plano.titulo, sec, km, modo: m } }; if (kmEst) s.run.kmEst = true; if (!inteira) s.run.parcial = true; if (livre && plano.meta) s.run.teste = { seg, km: g.km };
  S().grava(s);
  // Semana feita só com a corrida inteira, ou quase; o resumo deixa mudar
  if (c.t === "P" && !(livre || sec >= total() * .8)) S().muda(e => { e.wk = r.wk; });
  T.vai("resumo", { id: c.id }); };
const confere = c => { const r = c.run, sec = r.sec || Math.round((r.acabou - r.t0) / 1000);
  root.innerHTML = '<div data-pl></div><div class="co-confere"><h1 class="t-tela">O tempo da corrida acabou</h1><p>O app ficou fechado e o relógio foi até o fim sozinho. Você correu até o fim?</p><div class="co-palco"><div class="co-vaga"></div></div>' +
    '<button class="bt" data-faz="inteira">Corri os ' + Math.round(sec / 60) + ' min</button><div class="co-dois"><button class="bt sec" data-faz="antesDoFim">Parei antes</button><button class="bt sec" data-faz="descarta">Não corri</button></div></div>';
  pal = palco("Em pé"); };

// ---------- trava contra toques: segurar 0,7 s ----------
const solta = () => { const b = root.querySelector("[data-solta]"), abre = () => { clearTimeout(t); b.classList.remove("indo"); root.classList.remove("co-travada"); }; let t;
  b.addEventListener("pointerdown", () => { b.classList.add("indo"); t = setTimeout(abre, 700); }); for (const n of ["pointerup", "pointerleave", "pointercancel"]) b.addEventListener(n, () => { clearTimeout(t); b.classList.remove("indo"); });
  b.addEventListener("contextmenu", e => e.preventDefault()); b.addEventListener("click", e => { if (e.detail === 0) abre(); }); };

// ---------- toques ----------
const semNada = () => { const f = T.folha('<h2>Encerrar a corrida?</h2><p class="apoio">Você correu menos de 1 minuto, então nada será registrado.</p><div class="fl-pe"><button class="bt" data-faz="fecha">Voltar para a corrida</button><button class="bt sup" data-faz="ok">Encerrar sem registrar</button></div>', { ok() { f.fecha(); if (run()) sai(); } }); };
const sai = () => { S().muda(e => { e.cur = null; }); T.vai("hoje"); };
const acoes = {
  volta: sai, nada() {},
  dicas, jeito(b) { root.dataset.j = b.dataset.k; S().muda(e => { e.visto = { ...e.visto, corridaJeito: b.dataset.k }; }); },
  jaCorri() { anota({ titulo: "Anotar corrida", dia: true, botao: "Salvar corrida" }, x => cur() && gravaLivre(x, Date.now())); },
  fimLivre() { const r = run(); if (corrido(r) < 60) return semNada(); const corria = !r.pausa; if (corria) { grava(x => { x.pausa = Date.now(); }); passoLivre(); }
    const quando = run().pausa; anota({ titulo: "Quantos km você correu?", sec: corrido(run()), botao: "Salvar corrida", pe: '<button class="bt sup" data-faz="fecha">Ainda não terminei</button>' }, x => run() && gravaLivre(x, quando), () => { if (corria && run()?.pausa === quando) { grava(x => { x.pausa = null; }); passoLivre(); } }); },
  modo(b) { const m = b.dataset.k; grava(r => { r.modo = m; }); root.querySelector(".co-trechos").innerHTML = linhas(m); root.querySelector("[data-d=modo]").textContent = dicaModo(m); },
  som(b) { const m = b.dataset.k; poeSom(m); root.querySelector("[data-d=som]").textContent = dicaSom(m); root.querySelector("[data-d=qual]").hidden = m !== "voz"; m === "voz" ? T.voz.exemplo() : (cala(), toca("troca")); },
  qualVoz(b) { T.voz.escolhe(b.dataset.k); T.voz.exemplo(b.dataset.k); },
  fora() { S().aceitaCorrida(null); grava((r, c) => { r.wk = S().estado.wk; r.titulo = T.data.corrida(c.t, r.wk).titulo; c.sem = r.wk; }); volta = null; monta(); },
  comeca() { const t = Date.now(), m = modo(), v = volta; pulo = null; ultima = null; if (v) S().aceitaCorrida(v); volta = null;
    if (jeito() === "livre") { grava((r, c) => { Object.assign(r, { base: t, t0: t, pausa: null, livre: true, wk: r.wk || S().estado.wk || 1 }); c.ini = t; }); return monta(); }
    grava((r, c) => { Object.assign(r, { i: 0, base: t + CONTA, t0: t + CONTA, pausa: null, est: 0, modo: m, acabou: null, wk: r.wk || S().estado.wk || 1 }); c.ini = t; }); if (modoSom() === "voz") fala("prepara"); monta(); },
  pausa() { const t = Date.now(); if (run().livre) { grava(r => { if (r.pausa) { r.t0 += t - r.pausa; r.pausa = null; } else r.pausa = t; }); return passoLivre(); } if (!run().pausa) { avanca(); if (!run() || run().acabou) return; } pulo = null; cala();
    grava(r => { if (r.pausa) { const x = t - r.pausa; r.base += x; r.t0 += x; r.pausa = null; } else r.pausa = t; }); T.acesa(true); passo(); },
  prox() { avanca(); const r = run(); if (!r || r.acabou) return; if (r.i >= segs.length - 1) return acoes.encerra(); pulo = r.pausa ? null : { i: r.i, base: r.base, est: r.est, t: Date.now() }; pula(r.i + 1); toca("troca"); passo(); },
  // Logo depois de pular sem querer (10 s), volta exatamente ao ponto em que estava. Senão, recomeça o trecho anterior
  ant() { avanca(); const r = run(); if (!r || r.acabou || !r.i) return; if (pulo && Date.now() - pulo.t < 1e4 && pulo.i === r.i - 1) { const p = pulo; grava(x => { x.i = p.i; x.base = p.base; x.est = p.est; }); } else pula(r.i - 1); pulo = null; passo(); },
  terminei() { const r = run(), t = agora(r); if (t - r.base < 6e4) return void T.aviso("Ainda não deu 1 minuto. Toque quando terminar"); toca("fim"); if (modoSom() === "voz") fala("bem", .95); conclui(t, { est: (r.est || 0) + segs[r.i].km, fim: true }); },
  encerra() { const r = run(), s = corrido(r), curta = s < 60, est = (r.est || 0) + segs[r.i].kmh * Math.max(0, agora(r) - r.base) / 36e5;
    const f = T.folha("<h2>Encerrar a corrida?</h2>" + '<p class="apoio">' + (curta ? "Você correu menos de 1 minuto, então nada será registrado." : 'Você fez <b class="num">' + T.tempo(s) + "</b> de " + Math.round(total() / 60) + " min. Fica registrado só isso.") + '</p><div class="fl-pe"><button class="bt" data-faz="fecha">Voltar para a corrida</button><button class="bt sup" data-faz="ok">' + (curta ? "Encerrar sem registrar" : "Encerrar e registrar") + "</button></div>",
      { ok() { f.fecha(); if (!run()) return; curta ? sai() : conclui(agora(run()), { est }); } }); },
  trava() { root.classList.add("co-travada"); },
  trocaSom() { const l = SONS.map(x => x[0]).filter(x => x !== "voz" || comVoz()), m = l[(l.indexOf(modoSom()) + 1) % l.length]; cala(); poeSom(m); pintaSom(); T.aviso(m === "mudo" ? "Sem som" : m === "voz" ? "Voz ligada" : "Bipe ligado"); m === "voz" ? fala("ligada") : toca("troca"); },
  inteira() { conclui(run().acabou, {}); }, descarta() { sai(); T.aviso("Nada foi registrado"); },
  antesDoFim() { const max = Math.max(1, Math.round((run().acabou - run().t0) / 6e4) - 1); let n = Math.max(1, Math.round(max / 2));
    const f = T.folha('<h2>Quanto tempo você correu?</h2><p class="co-min num"><b>' + n + '</b> min</p><div class="co-dois"><button class="bt aj" data-faz="menos" aria-label="Menos 1 minuto">−1</button><button class="bt aj" data-faz="mais" aria-label="Mais 1 minuto">+1</button></div><div class="fl-pe"><button class="bt" data-faz="ok">Registrar</button></div>',
      { menos() { muda(-1); }, mais() { muda(1); }, ok() { f.fecha(); const r = run(); if (!r) return; let s = n * 60, est = 0, i = 0; for (; i < segs.length && s > 0; i++) { const q = Math.min(s, segs[i].s); est += q * segs[i].kmh / 3600; s -= q; } conclui(r.t0 + n * 6e4, { est, sec: n * 60 }); } }), muda = x => { n = Math.min(max, Math.max(1, n + x)); f.el.querySelector(".co-min b").textContent = n; }; },
};
// Todo toque reacorda o som: o iPhone o desliga quando o app sai da tela
const acorda = () => T.som.acorda(), voltou = () => { if (document.hidden) return; T.som.acorda(); run()?.livre ? passoLivre() : passo(); };

// Usado pelo resumo
T.corrida = { dicas, jeito, anota, contou, perfil, historico, linhaHist, porKm, dataCurta, ico: svg, SONS, comVoz, poeSom, fala, dur,
  // "Encerrei sem querer": até 10 min depois, volta para a corrida como pausa
  podeSeguir: id => ultima?.id === id && Date.now() - ultima.quando < 6e5 && !cur() && ultima.cur.run.i < T.data.corrida(ultima.cur.t, ultima.cur.run.wk).segs.length,
  segue(id) { if (!T.corrida.podeSeguir(id)) return; const u = ultima; S().apagaLog(id); S().muda(e => { e.wk = u.wk; e.cur = u.cur; e.cur.run.pausa ||= u.quando; }); ultima = null; T.vai("correr"); } };

T.telas.correr = {
  render(r) { root = r; pulo = null; if (!ehCorrida(cur())) return T.vai("hoje");
    T.liga(root, acoes); root.addEventListener("click", acorda, true); document.addEventListener("visibilitychange", voltou);
    para = S().ouve?.(() => { if (T.tela() !== "correr") return; const c = cur(); if (!ehCorrida(c)) return; if (c.id + fase(c.run) !== etapa) monta(); });
    monta(); },
  sai() { clearInterval(relogio); relogio = 0; R = {}; pal = null; root?.removeEventListener("click", acorda, true); document.removeEventListener("visibilitychange", voltou); para?.(); para = null; T.acesa(false); }, // quem encerra o palco é T.vai
};
}
