// Tela Hoje: o palco do treino escolhido, a semana e o botão que começa. Tocar numa miniatura só troca o palco
window.T = window.T || {}; T.telas = T.telas || {};
{
const D = T.data, R = T.regras, S = T.store, X = T.esc;
const corre = t => t === "P" || t === "L", palcoDe = t => corre(t) ? "P" : t;
const est = () => S.estado, treino = t => R.fichaAtual(est()).TREINOS[t];
const nome = t => corre(t) ? "Corrida" : treino(t)?.nome || "Treino " + t;
const plural = (n, um, varios) => n + " " + (n === 1 ? um : varios);
const feitas = s => (s.ex || []).reduce((n, x) => n + x.sets.filter(y => y.ok).length, 0), total = s => (s.ex || []).reduce((n, x) => n + x.sets.length, 0);
const hora = ms => new Date(ms).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
// Exercício que aparece no palco: o primeiro do treino, já com o substituto preferido, ou o da vez na sessão aberta
const boneco = t => { if (corre(t)) return "Corrida"; const c = est().cur; if (c?.t === t && c.ex) return (c.ex[c.foco] || c.ex.find(x => x.sets.some(y => !y.ok)) || c.ex[0]).n; const d = treino(t).ex[0]; return d[0][R.escolhido(t, d, est())]; };

let raiz, p, sel, selD, tipo, wk, larga, dia, pedida = null, voltaVista = false;
const $ = q => raiz.querySelector(q);
const ordem = () => D.ORDEM, maius = s => s[0].toUpperCase() + s.slice(1), hojeSem = () => R.semana(est(), S.logs()).dias.find(x => x.hoje);
const aberto = () => { const c = est().cur; return c && palcoDe(c.t) === sel ? c : null; };

const DIAS = ["seg", "ter", "qua", "qui", "sex", "sáb", "dom"];
const semana = () => R.semana(est(), S.logs(), T.hoje()), doDia = x => { const t = x.feito.find(y => y !== "L") || x.feito[0] || x.t; return t && palcoDe(t); };
// O dia da semana em que o treino escolhido cai: hoje, se der; senão o próximo; senão o último que passou
const achaDia = t => { const l = semana().dias.filter(x => doDia(x) === t); return (l.find(x => x.hoje) || l.find(x => !x.passou) || l.at(-1))?.d || null; };

const faseTxt = f => f.tipo === "retomada" ? `Retomada, etapa ${f.etapa} de ${f.de}: ${Math.round(f.pct * 100)}% da carga` : f.tipo === "leve" ? "Semana leve: menos séries" : `Semana ${f.semana} de 5, todas as séries`;
const corrida = () => D.corrida(tipo, wk);

// ---------- desenho ----------
const nota = (txt, faz, ic = "alerta") => faz ? `<button class="nota hj-nota tq" data-faz="${faz}">${T.ic(ic)}<span class="cresce">${txt}</span>${T.ic("vai", 20)}</button>` : `<p class="nota hj-nota">${T.ic(ic)}<span class="cresce">${txt}</span></p>`;
const avisos = () => { const logs = S.logs(), c = est().cur, a = [], ab = aberto();
  if (S.situacao() === "erro") a.push(nota("Não consegui guardar neste aparelho. Toque para salvar uma cópia.", "copia"));
  if (ab) return a.join("");
  if (!corre(sel)) { const v = !c && R.volta(est(), logs); if (v) a.push(nota(`<b>Bem-vindo de volta.</b> Foram ${v.dias} dias.`, "volta", "coracao")); }
  else { const v = R.voltaCorrida(est(), logs); if (v) a.push(nota(X(v.txt), "voltaC", "coracao")); }
  const h = T.hoje(), dh = logs.filter(l => l.d === h);
  if (sel === "P" && dh.some(l => l.t === "P") || dh.some(l => l.t === sel)) a.push(nota(`${nome(sel)} já ${corre(sel) ? "feita" : "feito"} hoje.`, null, "ok"));
  else { const al = R.alerta(corre(sel) ? tipo : sel, logs); if (al) a.push(nota(X(al.replace(/\. O ideal/, ". O ideal")))); else if (dh.length && sel !== "P" && hojeSem().leve) a.push(nota("Musculação feita. Agora, a corrida leve", "leve", "corre")); }
  const fa = T.semana.faltou(); if (fa) a.push(nota(`${maius(T.semana.nomeDia(fa))} ficou sem treino. Já refiz o resto da semana.`, "semana", "calendario")); else if (T.semana.pergunta()) a.push(nota("Já treinou nesta semana?", "semana", "calendario"));
  return a.slice(0, 1).join(""); };
const meio = () => { const e = est(), logs = S.logs(), ab = aberto();
  if (corre(sel)) { const c = corrida(); return `<p class="hj-sub">${ab ? (ab.run?.acabou ? "Você terminou. Falta salvar." : "Corrida aberta às " + hora(ab.ini)) : X(c.titulo)}</p><button class="hj-meta tq num" data-faz="corrida"><span><b>${c.min}</b> min</span><span><b>${T.br(c.km)}</b> km</span><span class="hj-ver">Semana ${wk}${T.ic("vai", 18, 2.8)}</span></button>`; }
  const t = treino(sel); if (ab) { const d = T.hoje(new Date(ab.ini)); return `<p class="hj-sub">Começou ${d === T.hoje() ? "" : T.quando(d) + " "}às ${hora(ab.ini)}</p><button class="hj-meta tq num" data-faz="lista"><span><b>${feitas(ab)} de ${total(ab)}</b> séries feitas</span><span class="hj-ver">Ver${T.ic("vai", 18, 2.8)}</span></button>`; }
  const u = R.duracao(sel, e, logs); return `<p class="hj-sub">${X(t.sub)}</p><button class="hj-meta tq num" data-faz="lista" aria-label="${u.real ? u.real : u.lo + " a " + u.hi} minutos, ${plural(u.series, "série", "séries")}, ${plural(t.ex.length, "exercício", "exercícios")}. Ver a lista"><span><b>${u.real ? u.real : u.lo + " a " + u.hi}</b> min</span><span><b>${u.series}</b> ${u.series === 1 ? "série" : "séries"}</span><span class="hj-ver">Ver treino${T.ic("vai", 18, 2.8)}</span></button>`; };
const faseLinha = () => { if (corre(sel)) return T.seg([["P", "Principal"], ["L", "Leve"]], tipo, "tipo", "Tipo de corrida"); if (aberto()) return `<button class="hj-fase tq" data-faz="encerra">Encerrar ou descartar${T.ic("vai", 18, 2.8)}</button>`; const f = R.fase(est(), S.logs()); return f.tipo === "cheia" ? "" : `<button class="hj-fase tq" data-faz="fase">${X(faseTxt(f))}${T.ic("vai", 18, 2.8)}</button>`; };
const botao = () => { const ab = aberto(); return `${T.ic("play", 22)}<span>${ab ? (ab.run?.acabou ? "Ver o resumo" : "Continuar " + X(corre(sel) ? "corrida" : nome(sel))) : "Começar " + X(corre(sel) ? "corrida" : nome(sel))}</span>`; };

// O nome do treino cabe sempre em uma linha, ou em duas se for uma ficha com nome muito longo
const cabe = () => { const h = $(".t-nome"); if (!h) return; h.style.fontSize = ""; h.classList.remove("duas"); const max = h.clientWidth, w = h.firstElementChild.offsetWidth; if (w > max) { const f = parseFloat(getComputedStyle(h).fontSize) * max / w; if (f < 44) { h.classList.add("duas"); h.style.fontSize = "44px"; } else h.style.fontSize = Math.floor(f) + "px"; } };
// A semana em anilhas, de segunda a domingo: feito com visto, hoje, os próximos e as folgas
const miudos = () => { const c = est().cur; return semana().dias.map((x, i) => { const ab = c && x.hoje, t = ab ? palcoDe(c.t) : doDia(x), ok = !ab && x.feito.length > 0, on = t && t === sel && x.d === selD, q = x.hoje ? "hoje" : DIAS[i];
    return `<button class="hj-d tq${x.hoje ? " hj" : ""}" data-faz="escolhe" data-d="${x.d}" ${t ? `data-t="${t}" data-e="${t}" aria-pressed="${!!on}"` : ""} aria-label="${T.dataLonga(x.d)}: ${t ? X(nome(t)) + (ab ? ", em andamento" : ok ? ", feito" : "") : x.passou ? "sem treino. Marcar" : "descanso. Mudar"}"><span class="hj-an${t ? "" : " vz"}">${t ? ok ? T.ic("ok", 20, 3.4) : corre(t) ? T.ic("corre", 21) : t : ""}</span><span class="hj-dia">${q}</span></button>`; }).join(""); };
// Embaixo do botão: mudar o treino do dia que está na tela
const mudar = () => { const x = semana().dias.find(y => y.d === (selD || T.hoje())); if (est().cur || !x || x.passou || x.feito.length) return ""; const d = T.semana.quando(x.d); return `<button class="bt txt hj-mu" data-faz="mudaDia" data-d="${x.d}">Mudar o treino de ${d}</button>`; };
const pinta = () => { const f = T.hist.frequencia(S.logs(), est()).semana;
  raiz.innerHTML = `<div class="hj-fundo"></div><div class="hj-topo"><p class="hj-data"><span>${innerWidth < 384 ? T.dataLonga(dia).replace(/ de (...).*/, " de $1") : T.dataLonga(dia)}</span><button class="hj-sem tq num" data-faz="semana" aria-label="${f.feitos} de ${f.meta} na semana. Ver a semana">${f.feitos} de ${f.meta} na semana</button></p><div class="hj-tit"><h1 class="t-nome"><span></span></h1><span class="anilha hj-pl" aria-hidden="true"></span></div><div class="hj-info"><div class="hj-meio"></div><div class="hj-faixa"></div><div class="hj-aviso"></div></div></div><div class="hj-vaga" data-faz="lista"></div>
<div class="hj-rolos" role="group" aria-label="Sua semana">${miudos()}</div><div class="hj-pe"><button class="bt" data-faz="comeca"></button><div class="hj-mp"></div></div>`;
  textos(); };
const textos = () => { $(".t-nome span").textContent = nome(sel); const an = $(".hj-pl"); an.dataset.e = sel; an.innerHTML = corre(sel) ? T.ic("corre", 28) : sel; $(".hj-mp").innerHTML = mudar(); $(".hj-meio").innerHTML = meio(); $(".hj-faixa").innerHTML = faseLinha(); $(".hj-aviso").innerHTML = avisos(); $(".bt[data-faz=comeca]").innerHTML = botao(); cabe(); };
const tudo = () => { if (!raiz || T.tela() !== "hoje") return; dia = T.hoje(); if (!treino(sel) && !corre(sel)) { sel = ordem()[0]; selD = achaDia(sel); } const velho = p; pinta(); velho?.fim(); T.abas(sel); p = T.palco($(".hj-fundo"), { t: sel, anim: boneco(sel), vaga: $(".hj-vaga") }); T.anima(raiz); };
const troca = (t, d = achaDia(t)) => { if (t === sel && d === selD) return; const dir = (d || "9") > (selD || "9") ? 1 : -1, igual = t === sel; sel = t; selD = d; for (const b of raiz.querySelectorAll(".hj-d[data-t]")) b.setAttribute("aria-pressed", b.dataset.d === d && b.dataset.t === t); if (igual) return textos();
  const fora = $(".hj-topo"); T.abas(t); p.troca({ t, anim: boneco(t), dir }); clearTimeout(pedida); const poe = () => { textos(); p.mede(); for (const e of [$(".t-nome"), $(".hj-info")]) T.entra(e, { y: 0, x: dir * 18, dur: 260 }); };
  if (T.calmo()) return poe(); fora.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 110 }); pedida = setTimeout(poe, 110); };

// ---------- começar, encerrar ----------
const abre = () => { const c = est().cur; T.vai(corre(c.t) ? "correr" : "treino"); };
const cria = t => { T.som.acorda(); S.muda(e => { e.cur = R.nova(t, e, S.logs()); }); abre(); };
const salvaCur = () => { const s = JSON.parse(JSON.stringify(est().cur)), w = est().wk, r = s.run; if (r) { s.fim = r.acabou || null; for (const k of ["natural", "pausaFim", "vale", "tarde"]) delete r[k]; } const l = S.grava(s); if (r?.repete) S.muda(e => { e.wk = w; }); return l; };
const temAlgo = s => corre(s.t) ? !!(s.run?.acabou && s.run.sec > 0 && s.run.vale) : feitas(s) > 0;
const comeca = t => { const c = est().cur; if (!c) return cria(t); const outro = corre(c.t) ? "a corrida" : "o treino " + nome(c.t), tem = temAlgo(c);
  const f = T.folha(`<h2>${X(corre(c.t) ? "A corrida ainda está aberta" : nome(c.t) + " ainda está aberto")}</h2><p class="apoio num">${corre(c.t) ? (tem ? "Você terminou, falta salvar." : "Para guardar, volte e encerre por lá.") : `${feitas(c)} de ${total(c)} séries feitas.`} O que faço com ${corre(c.t) ? "ela" : "ele"}?</p><div class="fl-pe"><button class="bt" data-faz="volta">Voltar para ${X(outro)}</button>${tem ? `<button class="bt sup" data-faz="salva">Salvar e começar ${X(corre(t) ? "a corrida" : nome(t))}</button>` : ""}<button class="bt txt" data-faz="joga" style="color:var(--perigo)">Descartar e começar ${X(corre(t) ? "a corrida" : nome(t))}</button></div>`, { volta() { f.fecha(); abre(); }, salva() { salvaCur(); cria(t); }, joga() { S.muda(e => { e.cur = null; }); cria(t); } }); };
const encerra = () => { const c = est().cur; if (!c) return tudo(); const tem = temAlgo(c), co = corre(c.t), n = feitas(c);
  const f = T.folha(`<h2>Encerrar ${co ? "a corrida" : X(nome(c.t))}?</h2><p class="apoio">${co ? (tem ? "Ela vai para o seu histórico." : "Só a tela de corrida sabe quanto você correu. Volte para lá se quiser guardar.") : n ? `Você fez ${plural(n, "série", "séries")} de ${total(c)}. Elas vão para o seu histórico.` : "Nenhuma série foi feita, então não há o que guardar."}</p><div class="fl-pe">${tem ? '<button class="bt" data-faz="salva">Encerrar e salvar</button>' : '<button class="bt" data-faz="cont">Continuar</button>'}<button class="bt txt" data-faz="joga" style="color:var(--perigo)">Descartar ${co ? "a corrida" : "este treino"}</button></div>`, {
    cont() { f.fecha(); abre(); }, salva() { const l = salvaCur(); f.fecha(); if (l && T.telas.resumo) T.vai("resumo", { id: l.id }); else { sel = null; inicial(); tudo(); T.aviso("Salvo"); } },
    joga() { f.troca(`<h2>Descartar mesmo?</h2><p class="apoio">${co ? "A corrida não entra" : n ? "As séries feitas somem e o treino não entra" : "O treino não entra"} no histórico. Não dá para desfazer.</p><div class="fl-pe"><button class="bt sup" data-faz="fecha">Manter aberto</button><button class="bt per" data-faz="mesmo">Descartar</button></div>`); }, mesmo() { S.muda(e => { e.cur = null; }); f.fecha(); tudo(); T.aviso(co ? "Corrida descartada" : "Treino descartado"); } }); };

// ---------- folhas ----------
const abreLista = () => { if (corre(sel)) return abreCorrida(); const t = sel, ab = aberto(), html = () => { const logs = S.logs(), e = est(), F = treino(t), fa = R.fase(e, logs);
    const itens = ab ? ab.ex.map(x => ({ n: x.n, d: x.def, v: x.v, k: x.sets.length, f: x.sets.filter(y => y.ok).length, kg: x.sets.find(y => !y.ok)?.kg ?? x.sets.at(-1)?.kg })) : F.ex.map(d => { const v = R.escolhido(t, d, e), n = d[0][v], q = R.dica(n, d, v, e, logs); return { n, d, v, k: R.series(d, fa), f: 0, kg: q.kg }; });
    return `<h2>${X(F.nome)}</h2><p class="apoio">${X(F.sub)}. Toque para ver como se faz.</p><ul class="lista hj-lista">${itens.map((x, i) => `<li class="${x.d[4] === 1 && itens[i + 1]?.d[4] === 2 ? "dupla" : ""}"><button class="li tq" data-faz="ex" data-i="${i}" data-n="${X(x.n)}"><span class="mini" data-anim="${X(x.n)}"></span><span class="cresce"><b>${X(x.n)}</b><span class="fraco num">${x.f ? `${x.f} de ${x.k} feitas` : `${x.k} × ${R.dose(x.d, x.v).txt.replace("–", " a ").replace("/lado", " por lado")}`}</span></span><span class="hj-kg num">${x.f === x.k ? T.ic("ok", 24, 3) : x.kg != null ? `<b>${T.br(x.kg, 2)}</b> kg` : R.ex(x.n).tipo === "corpo" ? "corpo" : "escolher"}</span></button></li>`).join("")}</ul>${itens.some(x => x.d[4]) ? `<p class="apoio peq hj-leg">${T.ic("dupla", 20)}<span>Ligados: uma série de cada, sem descanso entre eles.</span></p>` : ""}<div class="fl-pe fixo"><button class="bt" data-faz="ja">${botao()}</button></div>`; };
  const f = T.folha(html(), { ja() { if (ab) { f.fecha(); abre(); } else { f.fecha(); comeca(t); } }, volta() { f.troca(html(), -1); },
    ex(b) { const x = ab ? ab.ex[+b.dataset.i] : null, d = x ? x.def : treino(t).ex[+b.dataset.i], v = d[0].indexOf(b.dataset.n); f.troca(T.exercicio.como(b.dataset.n, d, v, { volta: "volta", troca: !ab }), 1); f.def = d; },
    opcoes() { f.troca(T.exercicio.opcoes(f.def, d => R.escolhido(t, d, est()), { volta: "volta" }), 1); }, esc(b) { S.escolhe(t, f.def[0][0], f.def[0][+b.dataset.v]); f.troca(html(), -1); tudo(); } }, null, { t }); };
const abreCorrida = () => { const miolo = () => { const c = corrida(), vm = Math.max(9, ...c.segs.map(x => x.kmh)), tipos = [...new Map(c.segs.map(x => [x.n + x.kmh, x])).values()];
    return `<div class="hj-passo"><button class="bt aj" data-faz="wk" data-n="-1" aria-label="Semana anterior" ${wk <= 1 ? "disabled" : ""}>${T.ic("volta")}</button><p class="centro num" aria-live="polite"><b class="t-sec">Semana ${wk}</b><span class="fraco">de 16, ${X(c.fase.toLowerCase())}</span></p><button class="bt aj" data-faz="wk" data-n="1" aria-label="Próxima semana" ${wk >= 16 ? "disabled" : ""}>${T.ic("vai")}</button></div>
<p class="t-sec hj-ct">${X(c.titulo)}</p><p class="fraco num hj-cs">${c.min} min e ${T.br(c.km)} km${c.meta ? `. Meta: ${T.tempo(c.meta.seg)}, ou ${c.meta.pace} por km` : ""}</p>
<div class="hj-perfil" role="img" aria-label="Trechos da corrida: barra mais alta, mais rápido">${c.segs.map(x => `<i style="flex:${Math.round(x.s ?? x.km / x.kmh * 3600)} 1 0;height:${Math.round((x.kmh - 3) / (vm - 3) * 100)}%" class="${x.k}"></i>`).join("")}</div>
<ul class="lista fina">${tipos.map(x => `<li class="li"><i class="hj-cor ${x.k}"></i><span class="cresce">${X(x.n)}</span><b class="num">${T.br(x.kmh)} km/h</b></li>`).join("")}</ul>`; };
  const f = T.folha(`<h2>${tipo === "L" ? "Corrida leve" : "Corrida principal"}</h2><div class="hj-miolo">${miolo()}</div><div class="fl-pe fixo"><button class="bt" data-faz="ja">${botao()}</button></div>`, { wk(b) { const n = +b.dataset.n; wk = Math.min(16, Math.max(1, wk + n)); f.el.querySelector(".hj-miolo").innerHTML = miolo(); if (raiz) textos(); f.el.querySelector(`[data-n="${n}"]`)?.focus({ preventScroll: true }); }, ja() { f.fecha(); vaiCorrer(); } }, null, { t: "P" }); };
const vaiCorrer = () => { if (aberto()) return abre(); const go = () => { if (est().wk !== wk) S.muda(e => { e.wk = wk; }); comeca(tipo); }, v = R.voltaCorrida(est(), S.logs()); v ? pergC(v, go) : go(); };
const pergC = (v, go) => { const f = T.folha(`<h2>Voltar para a semana ${v.wk}?</h2><p class="apoio">Foram ${v.dias} dias sem correr. Recomeçar um pouco antes evita dor na canela e no joelho.</p><div class="fl-pe"><button class="bt" data-faz="sim">Voltar para a semana ${v.wk}</button><button class="bt txt" data-faz="nao">Continuar na semana ${v.de}</button></div>`, { sim() { S.aceitaCorrida(v); fim(); }, nao() { S.aceitaCorrida(null); fim(); } }, null, { t: "P" }); const fim = () => { wk = est().wk; f.fecha(); textos(); go?.(); }; };
const pergVolta = () => { const v = !est().cur && R.volta(est(), S.logs()); if (!v) return; voltaVista = true;
  const f = T.folha(`<h2>Bem-vindo de volta</h2><p class="hj-vt">${X(v.txt.replace(/^Que bom ver você de volta\. /, ""))}</p>${v.conquista ? `<p class="apoio">${X(v.conquista)}</p>` : ""}<div class="fl-pe"><button class="bt" data-faz="sim">Certo, vamos voltar</button><button class="bt txt" data-faz="nao">Treinei fora do app</button></div>`, { sim() { S.aceitaVolta(v); f.fecha(); tudo(); }, nao() { S.aceitaVolta(null); f.fecha(); tudo(); T.aviso("Certo, sem retomada"); } }); };
const abreFase = () => { const e = est(), logs = S.logs(), a = R.fase(e, logs), px = R.proximas(e, logs, 6), tipo = { retomada: "Retomada", cheia: "Completa", leve: "Leve" };
  const f = T.folha(`<h2>${a.tipo === "retomada" ? "Voltando aos poucos" : a.tipo === "leve" ? "Semana leve" : `Semana ${a.semana} de 5`}</h2><p class="apoio">${X(a.tipo === "cheia" ? "Todas as séries, com " + a.rir + " repetições de sobra. Depois da quinta semana vem uma leve." : a.txt + ".")} ${a.faltam === 1 ? "Falta 1 treino" : `Faltam ${a.faltam} treinos`} para a próxima etapa.</p><ol class="hj-etapas">${px.map(x => `<li class="${x.atual ? "ja" : ""}"><i style="height:${Math.round(22 + x.series / 100 * x.pct * 62)}px"></i><b class="num">${x.tipo === "retomada" ? Math.round(x.pct * 100) + "%" : x.tipo === "leve" ? "Leve" : "100%"}</b></li>`).join("")}</ol><p class="apoio peq">Cada barra são 5 treinos.</p><div class="fl-pe">${a.tipo === "leve" ? '<button class="bt sup" data-faz="pula">Estou bem, seguir normal</button>' : ""}<button class="bt${a.tipo === "leve" ? " txt" : " sup"}" data-faz="plano">Ver o plano</button></div>`, { pula() { S.pulaLeve(); f.fecha(); tudo(); T.aviso("Semana completa"); }, plano() { T.vai("plano"); } }); };

// Arrastar no palco: para os lados troca o treino, para cima abre a lista
const gestos = m => { let x, y, on = false; m.addEventListener("touchstart", e => { on = e.touches.length === 1 && !e.target.closest(".hj-rolos,.hj-pe,.seg"); x = e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true });
  m.addEventListener("touchend", e => { if (!on) return; on = false; const dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y; if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.6) { const l = semana().dias.filter(doDia), i = l.findIndex(x => x.d === selD) + (dx < 0 ? 1 : -1); if (l[i]) troca(doDia(l[i]), l[i].d); } else if (dy < -56 && -dy > Math.abs(dx) * 1.4) abreLista(); }, { passive: true }); };

const inicial = () => { const c = est().cur, logs = S.logs(), sg = R.sugestao(logs, T.hoje(), est()), dh = logs.filter(l => l.d === T.hoje()); sel = c ? palcoDe(c.t) : palcoDe(sg.t); if (!ordem().includes(sel)) sel = ordem()[0]; selD = c ? T.hoje() : sg.d && semana().dias.some(x => x.d === sg.d) ? sg.d : achaDia(sel); wk = Math.min(16, Math.max(1, est().wk || 1)); tipo = c && corre(c.t) ? c.t : dh.length && hojeSem().leve ? "L" : "P"; };
const refaz = () => { inicial(); tudo(); }, textosSe = () => { if (raiz && T.tela() === "hoje" && !est().cur) { textos(); p?.mede(); } };
const visivel = () => { if (!document.hidden && dia !== T.hoje()) { inicial(); tudo(); } };
const redimensiona = () => { if (raiz) cabe(); };
T.telas.hoje = {
  render(m, a = {}) { raiz = m; m.classList.add("fixa"); inicial(); if (a.t && (corre(a.t) || treino(a.t))) { sel = palcoDe(a.t); if (corre(a.t)) tipo = a.t; selD = achaDia(sel); } p = null; tudo(); gestos(m);
    T.liga(m, { escolhe(b) { b.dataset.t ? troca(b.dataset.t, b.dataset.d) : T.semana.abre({ dia: b.dataset.d, depois: refaz }); }, mudaDia(b) { T.semana.abre({ dia: b.dataset.d, depois: refaz }); }, comeca() { if (aberto()) return abre(); corre(sel) ? vaiCorrer() : comeca(sel); }, lista: abreLista, corrida: abreCorrida, semana() { T.semana.abre({ depois: refaz, fechou: textosSe }); }, fase: abreFase, encerra, volta: pergVolta, voltaC() { const v = R.voltaCorrida(est(), S.logs()); if (v) pergC(v); }, copia() { T.copia?.(); }, leve() { tipo = "L"; troca("P"); },
      tipo(b) { tipo = b.dataset.k; $(".hj-meio").innerHTML = meio(); $(".hj-aviso").innerHTML = avisos(); p.mede(); } });
    larga = S.ouve(() => { if (!T.folhaAberta()) tudo(); }); document.addEventListener("visibilitychange", visivel); addEventListener("resize", redimensiona);
    document.fonts?.ready?.then(redimensiona); if (!voltaVista && !est().cur && R.volta(est(), S.logs())) setTimeout(() => { if (raiz === m && T.tela() === "hoje" && !T.folhaAberta()) pergVolta(); }, 500); },
  sai() { larga?.(); larga = null; document.removeEventListener("visibilitychange", visivel); removeEventListener("resize", redimensiona); clearTimeout(pedida); raiz = null; } };
}
