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

// Uma linha por dia: feito, previsto ou descanso
const listaDias = w => { const itens = w.dias.filter(x => x.feito.length || x.t || x.livre); return `<ol class="lista sm-l">${itens.map(x => { const dd = x.hoje ? "Hoje" : maius(DIAS[iDia(x.d)]), fe = x.feito;
      if (fe.length) return `<li class="li">${letra(fe[0], "ok")}<span class="cresce"><b>${X(lista([...new Set(fe)].map(nome)))}</b><span class="fraco">${dd}, feito${x.leve ? ". Com fôlego, corrida leve" : ""}</span></span></li>`;
      if (!x.t) return x.livre ? `<li class="li"><span class="letra sm-v" aria-hidden="true">${T.ic("coracao", 22)}</span><span class="cresce"><b>Descanso</b><span class="fraco">${dd}. Tudo já cabe nos outros dias</span></span></li>` : "";
      return `<li class="li">${letra(x.t)}<span class="cresce"><b>${X(nome(x.t))}</b><span class="fraco">${dd}${x.leve ? ". Com tempo, corrida leve" : ""}</span></span></li>`; }).join("")}</ol>`; };

let aberta = false;
const abre = (o = {}) => { if (aberta) return; const hoje = T.hoje(), w0 = R().semana(E(), S().logs(), hoje), inicio = w0.ini, feitos = w0.dias.filter(x => x.feito.some(t => t !== "L")).map(x => x.d);
  const quer = new Set(w0.dias.filter(x => !x.passou && x.quer && !feitos.includes(x.d)).map(x => x.d));
  const conta = () => R().semana({ ...E(), semana: { ini: inicio, dias: [...feitos, ...quer] } }, S().logs(), hoje), total = () => feitos.length + quer.size;
  let rep = !E().habito.length; const cost = () => { const h = R().habitoDe(E(), [...feitos, ...quer], hoje).map(n => DIAS[n].slice(0, 3)); return `<button class="sm-rep tq" data-faz="rep" aria-pressed="${rep}"><i aria-hidden="true">${T.ic("ok", 18, 3.6)}</i><span><b>Repetir toda semana</b><span class="fraco">${rep && h.length ? maius(lista(h)) : "Desligado: vale só para esta"}</span></span></button>`; };
  const corpo = () => { const w = conta(); return `<div class="sm-dias" role="group" aria-label="Dias da semana">${w.dias.map((x, i) => { const fe = x.feito.find(t => t !== "L") || x.feito[0], on = quer.has(x.d), n = +x.d.slice(8), base = `${DIAS[i]}, dia ${n}`;
      return fe ? `<span class="sm-d feito" data-e="${corre(fe) ? "P" : fe}" role="img" aria-label="${base}: ${X(nome(fe))}, feito"><small>${L7[i]}</small><b>${T.ic("ok", 20, 3.2)}</b></span>` : x.passou ? `<span class="sm-d foi" role="img" aria-label="${base}, já passou"><small>${L7[i]}</small><b class="num">${n}</b></span>`
        : `<button class="sm-d tq${x.hoje ? " hj" : ""}" data-faz="dia" data-d="${x.d}" aria-pressed="${on}" aria-label="${base}${x.hoje ? ", hoje" : ""}"><small>${L7[i]}</small><b class="num">${n}</b></button>`; }).join("")}</div>${cost()}
${listaDias(w)}
<p class="apoio sm-r">${X(razao(w, total()))}</p>`; };
  const nova = !S().logs().some(l => l.d >= inicio), tarde = iDia(hoje) >= 2;
  aberta = true;
  const f = T.folha(`<h2>${w0.definida ? "Sua semana" : "Que dias você vai?"}</h2><p class="apoio">${w0.definida ? "Não precisa avisar antes: se faltar, eu refaço o resto. Para mudar, toque nos dias." : nova && tarde ? `Começar ${/^(sáb|dom)/.test(DIAS[iDia(hoje)]) ? "no" : "na"} ${DIAS[iDia(hoje)]} não atrapalha. Toque nos dias em que você consegue.` : "Toque nos dias em que você consegue. Eu escolho o treino de cada um."}</p><div class="sm-c">${corpo()}</div><div class="fl-pe fixo"><button class="bt" data-faz="guarda">Guardar a semana</button>${o.evo ? '<button class="bt txt" data-faz="evo">Ver quantas vezes fui</button>' : ""}</div>`, {
    dia(b) { const d = b.dataset.d, ant = [...f.el.querySelectorAll(".sm-l .li")].length; quer.has(d) ? quer.delete(d) : quer.add(d); const c = f.el.querySelector(".sm-c"); c.innerHTML = corpo(); const li = c.querySelector(".sm-l"); if (!T.calmo() && ant) T.entra?.(li, { y: 6, x: 0, dur: 200 }); c.querySelector(`[data-d="${d}"]`)?.focus({ preventScroll: true }); },
    rep(b) { rep = !rep; b.outerHTML = cost(); f.el.querySelector(".sm-rep").focus({ preventScroll: true }); },
    guarda() { S().planeja([...quer], hoje, rep); f.fecha(); T.aviso(total() ? "Semana guardada" : "Boa folga"); o.depois?.(); }, evo() { f.fecha(); T.vai("evolucao"); } },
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
