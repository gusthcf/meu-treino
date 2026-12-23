// A semana: em que dias a pessoa vai e qual treino cai em cada um. Usada por Hoje, Plano e Evolução. A conta é T.regras.semana, em js/store.js
window.T = window.T || {};
{
const X = T.esc, S = () => T.store, E = () => S().estado, R = () => T.regras;
const DIAS = ["segunda", "terça", "quarta", "quinta", "sexta", "sábado", "domingo"], L7 = "STQQSSD";
const corre = t => t === "P" || t === "L", maius = s => s[0].toUpperCase() + s.slice(1);
const nome = t => t === "P" ? "Corrida principal" : t === "L" ? "Corrida leve" : R().fichaAtual(E()).TREINOS[t]?.nome || "Treino " + t;
const letra = (t, cls = "") => `<span class="letra ${cls}" data-e="${corre(t) ? "P" : t}" aria-hidden="true">${corre(t) ? T.ic("corre", 22) : X(t)}</span>`;
const iDia = d => (T.data2(d).getDay() + 6) % 7;
const quando = (d, hoje = T.hoje()) => { const n = T.dias(hoje, d); return n === 0 ? "hoje" : n === 1 ? "amanhã" : n > 1 && n < 7 ? DIAS[iDia(d)] : n < 14 ? "próxima " + DIAS[iDia(d)] : "depois"; };
const lista = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " e " + l.at(-1);

// Uma frase que explica a divisão
const razao = (w, total) => { const f = w.ficam, temP = !f.includes("P"), leve = w.dias.some(x => x.leve);
  if (!total) return "Semana de folga. Quando você voltar, eu recomeço do ponto certo.";
  if (!f.length) return "Cabe tudo nesta semana.";
  const forca = f.filter(t => t !== "P").map(nome), v = forca.length === 1 ? "vem" : "vêm";
  const a = forca.length ? `${total === 1 ? "Com um dia" : "Com " + total + " dias"}, cobri ${total === 1 ? "o mais importante" : "o corpo todo"}${temP ? " e guardei um para a corrida" : ""}. ${maius(lista(forca))} ${v} primeiro na próxima.` : "";
  return a + (temP ? "" : (a ? " " : "") + (leve ? "Para correr, use a leve." : "A corrida principal fica para a próxima semana.")); };

// Uma linha por dia: feito, previsto ou descanso. Com `troca`, tocar na linha muda o treino daquele dia
const listaDias = (w, troca) => { const itens = w.dias.filter(x => x.feito.length || x.t || x.livre); return `<ol class="lista sm-l">${itens.map(x => { const dd = x.hoje ? "Hoje" : maius(DIAS[iDia(x.d)]), fe = x.feito;
      const li = (ic, tit, sub, muda) => { const m = `${ic}<span class="cresce"><b>${X(tit)}</b><span class="fraco">${sub}</span></span>`; return `<li>${troca && muda ? `<button class="li tq" data-faz="abreDia" data-d="${x.d}">${m}<span class="sm-tr">${muda}</span></button>` : `<div class="li">${m}</div>`}</li>`; };
      if (fe.length) return li(letra(fe[0], "ok"), lista([...new Set(fe)].map(nome)), `${dd}, ${x.marcado ? "você marcou" : "feito"}${x.leve ? ". Com fôlego, corrida leve" : ""}`, x.marcado && "Mudar");
      if (!x.t) return li(`<span class="letra sm-v" aria-hidden="true">${T.ic("coracao", 22)}</span>`, "Descanso", `${dd}. Tudo já cabe nos outros dias`, "Trocar");
      return li(letra(x.t), nome(x.t), `${dd}${x.fixo ? ", você escolheu" : ""}${x.leve ? ". Com tempo, corrida leve" : ""}`, "Trocar"); }).join("")}</ol>`; };

let aberta = false;
const naD = d => (/^(sáb|dom)/.test(DIAS[iDia(d)]) ? "no " : "na ") + DIAS[iDia(d)];
// Tudo o que a pessoa mexe aqui fica em rascunho (quer, fixo, marc, rep) até tocar em Guardar
const abre = (o = {}) => { if (aberta) return; const hoje = T.hoje(), w0 = R().semana(E(), S().logs(), hoje), inicio = w0.ini, dias7 = w0.dias.map(x => x.d);
  const feitos = w0.dias.filter(x => !x.marcado && x.feito.some(t => t !== "L")).map(x => x.d), marc = { ...E().marcados }, fixo = { ...(E().semana?.ini === inicio && E().semana.fixo) }, quer = new Set(w0.dias.filter(x => !x.passou && x.quer && !feitos.includes(x.d)).map(x => x.d));
  const idos = () => [...feitos, ...dias7.filter(d => marc[d] && !feitos.includes(d))], conta = () => R().semana({ ...E(), marcados: marc, semana: { ini: inicio, dias: [...idos(), ...quer], fixo } }, S().logs(), hoje);
  let rep = false; const cost = () => { const h = R().habitoDe(E(), [...idos(), ...quer], hoje).map(n => DIAS[n].slice(0, 3)); return `<button class="sm-rep tq" data-faz="rep" aria-pressed="${rep}"><i aria-hidden="true">${T.ic("ok", 18, 3.6)}</i><span><b>Fazer assim toda semana</b><span class="fraco">${rep && h.length ? maius(lista(h)) : "Desligado: vale só esta"}</span></span></button>`; };
  const corpo = () => { const w = conta(), vagos = w.dias.filter(x => x.passou && !x.feito.length), v = vagos.slice(-3).map(x => DIAS[iDia(x.d)]), temP = w.ficam.includes("P"), forca = w.ficam.filter(t => t !== "P").map(nome);
    const sobra = !quer.size && !idos().length ? "Semana de folga. Quando você voltar, eu recomeço do ponto certo." : w.ficam.length ? `Fica para a próxima: ${lista([...forca, ...(temP ? ["corrida principal"] : [])])}.` : "";
    return `<div class="sm-dias" role="group" aria-label="Dias da semana">${w.dias.map((x, i) => { const fe = x.feito.find(t => t !== "L") || x.feito[0], on = quer.has(x.d), n = +x.d.slice(8), base = `${DIAS[i]}, dia ${n}`, cor = fe && (corre(fe) ? "P" : fe);
      return fe && !x.marcado ? `<span class="sm-d feito" data-e="${cor}" role="img" aria-label="${base}: ${X(nome(fe))}, feito"><small>${L7[i]}</small><b>${T.ic("ok", 20, 3.2)}</b></span>`
        : x.passou ? `<button class="sm-d tq ${fe ? "feito" : "foi"}" ${fe ? `data-e="${cor}"` : ""} data-faz="abreDia" data-d="${x.d}" aria-label="${base}: ${fe ? X(nome(fe)) + ", você marcou. Mudar" : "já passou. Marcar que treinei"}"><small>${L7[i]}</small><b class="num">${fe ? T.ic("ok", 20, 3.2) : n}</b></button>`
        : `<button class="sm-d tq${x.hoje ? " hj" : ""}" data-faz="dia" data-d="${x.d}" aria-pressed="${on}" aria-label="${base}${x.hoje ? ", hoje" : ""}"><small>${L7[i]}</small><b class="num">${n}</b></button>`; }).join("")}</div>
${v.length ? `<p class="sm-dica">${T.ic("info", 20)}<span>Já treinou ${v.length < 2 ? v[0] : v.slice(0, -1).join(", ") + " ou " + v.at(-1)}? Toque no dia e me conte.</span></p>` : ""}
${listaDias(w, true)}
${sobra ? `<p class="apoio sm-r">${X(sobra)}</p>` : ""}${cost()}`; };
  const tela = () => `<h2>Sua semana</h2><p class="apoio">${iDia(hoje) === 6 ? "Hoje é domingo, o último dia dela." : iDia(hoje) ? `Hoje é ${DIAS[iDia(hoje)]}: montei o que falta até domingo.` : "Montei de hoje até domingo."} Toque num dia para tirar ou pôr.</p><div class="sm-c">${corpo()}</div><div class="fl-pe fixo"><button class="bt" data-faz="guarda">Guardar a semana</button>${o.evo && w0.definida ? '<button class="bt txt" data-faz="evo">Ver quantas vezes fui</button>' : ""}</div>`;
  // Um dia só: qual treino fazer nele, ou qual foi feito
  let dia = null; const escolhe = d => { const w = conta(), x = w.dias.find(y => y.d === d), passou = d < hoje, F = R().fichaAtual(E()).TREINOS, atual = passou ? marc[d] : x.t;
    const onde = t => { const y = w.dias.find(y => y.d !== d && (y.feito.includes(t) || y.t === t)); return y ? { feito: y.feito.includes(t), txt: `${y.feito.includes(t) ? "Feito" : "Está"} ${y.hoje ? "hoje" : naD(y.d)}` } : null; };
    return `<h2>${passou ? `O que você treinou ${naD(d)}?` : `Qual treino ${d === hoje ? "hoje" : naD(d)}?`}</h2><p class="apoio">${passou ? "Conta na semana e ajusta o resto. Só as cargas daquele dia ficam de fora." : "Eu arrumo os outros dias em volta."}</p><ul class="lista sm-l sm-op">${R().trocaveis(E()).map(t => { const p = onde(t), fora = !passou && p?.feito; return `<li><button class="li tq" data-faz="poe" data-t="${t}" aria-pressed="${t === atual}"${fora ? " disabled" : ""}>${letra(t)}<span class="cresce"><b>${X(nome(t))}</b><span class="fraco">${X(!passou && p ? p.txt : t === "P" ? "Um dia só para correr" : F[t].sub || "")}</span></span>${t === atual ? T.ic("ok", 24, 3.2) : ""}</button></li>`; }).join("")}</ul><div class="fl-pe">${passou ? marc[d] ? '<button class="bt sup" data-faz="poe">Não treinei neste dia</button>' : "" : fixo[d] ? '<button class="bt sup" data-faz="poe">Deixar o app escolher</button>' : ""}<button class="bt txt" data-faz="semana">Voltar</button></div>`; };
  aberta = true;
  const f = T.folha(tela(), {
    dia(b) { const d = b.dataset.d, ant = f.el.querySelectorAll(".sm-l .li").length; quer.has(d) ? quer.delete(d) : quer.add(d); const c = f.el.querySelector(".sm-c"); c.innerHTML = corpo(); const li = c.querySelector(".sm-l"); if (!T.calmo() && ant) T.entra?.(li, { y: 6, x: 0, dur: 200 }); c.querySelector(`[data-d="${d}"]`)?.focus({ preventScroll: true }); },
    abreDia(b) { dia = b.dataset.d; f.troca(escolhe(dia), 1); }, semana() { f.troca(tela(), -1); },
    poe(b) { const t = b.dataset.t; if (dia < hoje) { t ? marc[dia] = t : delete marc[dia]; } else { for (const d in fixo) if (fixo[d] === t) delete fixo[d]; t ? fixo[dia] = t : delete fixo[dia]; quer.add(dia); } f.troca(tela(), -1); },
    rep(b) { rep = !rep; b.outerHTML = cost(); f.el.querySelector(".sm-rep").focus({ preventScroll: true }); },
    guarda() { for (const d of dias7) if ((marc[d] || null) !== (E().marcados[d] || null)) S().marca(d, marc[d], hoje); S().planeja([...quer], hoje, rep, fixo); f.fecha(); T.aviso(quer.size || idos().length ? "Semana guardada" : "Boa folga"); o.depois?.(); }, evo() { f.fecha(); T.vai("evolucao"); } },
    () => { aberta = false; if (E().visto.sem !== inicio) S().vi("sem", inicio); const p = w0.perdidos.at(-1); if (p && E().visto.perdido !== p) S().vi("perdido", p); o.fechou?.(); });
  return f; };

// Hoje não vai dar: mostra como fica o resto e oferece um dia livre para compensar
const folga = (o = {}) => { const hoje = T.hoje(), e = E(), logs = S().logs(), x = R().semHoje(e, logs, hoje), t = R().semana(e, logs, hoje).dias.find(y => y.hoje)?.t, com = d => R().semana({ ...e, semana: { ini: R().semana(e, logs, hoje).ini, dias: d ? [...x.dias, d] : x.dias } }, logs, hoje);
  const w = com(), vai = w.dias.find(y => y.d > hoje && y.t === t), resto = w.dias.some(y => y.d > hoje && y.t), frase = vai ? `${nome(t)} passa para ${quando(vai.d)}.` : `${nome(t)} volta na próxima semana.`;
  const f = T.folha(`<h2>Sem problema</h2><p class="apoio">${X(frase)}${resto ? " O resto fica assim:" : ""}</p>${resto ? listaDias({ dias: w.dias.filter(y => y.d > hoje) }) : ""}<div class="fl-pe"><button class="bt" data-faz="folgo">Folgar hoje</button>${x.livre ? `<button class="bt sup" data-faz="troco">Trocar por ${quando(x.livre)}</button>` : ""}<button class="bt txt" data-faz="fecha">Vou treinar hoje</button></div><p class="apoio peq">Se um dia você não abrir o app, tudo bem: no dia seguinte ele já se ajusta.</p>`, {
    folgo() { S().folgaHoje(null, hoje); f.fecha(); T.aviso("Boa folga"); o.depois?.(); }, troco() { S().folgaHoje(x.livre, hoje); f.fecha(); T.aviso("Trocado por " + quando(x.livre)); o.depois?.(); } }); };

// Pergunta uma vez só, no começo do uso. Depois, repete os dias de costume ou segue a meta
const pergunta = () => { const e = E(); return e.comecou && !e.cur && !e.habito.length && !e.visto.sem && !e.semana && iDia(T.hoje()) < 6; };
// Dia marcado que passou sem treino e que a pessoa ainda não viu
const faltou = () => { const p = R().semana(E(), S().logs()).perdidos.at(-1); return p && E().visto.perdido !== p ? p : null; };
const nomeDia = d => T.dias(d, T.hoje()) === 1 ? "ontem" : DIAS[iDia(d)];

// A diferença entre as duas corridas
const corridas = () => { const wk = E().wk || 1, c = t => T.data.corrida(t, wk), it = (t, tit, txt) => `<section class="sm-co"><h3>${T.ic("corre", 24)}${tit}</h3><p>${txt}</p><p class="fraco num">Agora: ${X(c(t).titulo)}. ${c(t).min} min.</p></section>`;
  T.folha(`<h2>São duas corridas diferentes</h2>${it("P", "Principal", "É a que melhora seu ritmo. Tem um dia só dela na semana, longe do treino de pernas, e fica mais forte aos poucos: trote, tiros e testes de 2,4 km.")}${it("L", "Leve", "É um extra curto e opcional, devagar, num ritmo em que dá para conversar. Vai depois de um treino sem pernas, de preferência o " + X(nome("A")) + ".")}<p class="apoio">Você pode começar qualquer uma, no dia que quiser. Se só couber uma, faça a principal: é ela que avança as 16 semanas do plano.</p><div class="fl-pe"><button class="bt sup" data-faz="fecha">Entendi</button></div>`, {}, null, { t: "P" }); };

T.semana = { abre, folga, pergunta, faltou, corridas, nome, quando, nomeDia, razao };
}
