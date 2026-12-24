// A semana: em que dias a pessoa vai e qual treino cai em cada um. Usada por Hoje, Plano e Evolução. A conta é T.regras.semana, em js/store.js
window.T = window.T || {};
{
const X = T.esc, S = () => T.store, E = () => S().estado, R = () => T.regras;
const DIAS = ["segunda", "terça", "quarta", "quinta", "sexta", "sábado", "domingo"];
const corre = t => t === "P" || t === "L", maius = s => s[0].toUpperCase() + s.slice(1);
const nome = t => t === "P" ? "Corrida principal" : t === "L" ? "Corrida leve" : R().fichaAtual(E()).TREINOS[t]?.nome || "Treino " + t;
const letra = (t, cls = "") => `<span class="letra ${cls}" data-e="${corre(t) ? "P" : t}" aria-hidden="true">${corre(t) ? T.ic("corre", 22) : X(t)}</span>`;
const iDia = d => (T.data2(d).getDay() + 6) % 7;
const quando = (d, hoje = T.hoje()) => { const n = T.dias(hoje, d); return n === 0 ? "hoje" : n === 1 ? "amanhã" : n > 1 && n < 7 ? DIAS[iDia(d)] : n < 14 ? "próxima " + DIAS[iDia(d)] : "depois"; };
const lista = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " e " + l.at(-1);

// Uma linha por dia que tem treino, para mostrar como a semana fica
const listaDias = w => `<ol class="lista sm-l">${w.dias.filter(x => x.t).map(x => `<li><div class="li">${letra(x.t)}<span class="cresce"><b>${X(nome(x.t))}</b><span class="fraco">${maius(DIAS[iDia(x.d)])}${x.leve ? ". Depois, corrida leve" : ""}</span></span></div></li>`).join("")}</ol>`;

let aberta = false;
const naD = d => (/^(sáb|dom)/.test(DIAS[iDia(d)]) ? "no " : "na ") + DIAS[iDia(d)];
// Sua semana: sete linhas, uma por dia. Tocar num dia abre as escolhas dele. Fica em rascunho (quer, fixo, marc, rep) até Guardar.
// o.dia abre direto nas escolhas daquele dia, e aí a escolha já vale
const abre = (o = {}) => { if (aberta) return; const hoje = T.hoje(), w0 = R().semana(E(), S().logs(), hoje), inicio = w0.ini, dias7 = w0.dias.map(x => x.d), direto = dias7.includes(o.dia);
  const feitos = w0.dias.filter(x => !x.marcado && x.feito.some(t => t !== "L")).map(x => x.d), marc = { ...E().marcados }, fixo = { ...(E().semana?.ini === inicio && E().semana.fixo) }, quer = new Set(w0.dias.filter(x => !x.passou && x.quer && !feitos.includes(x.d)).map(x => x.d));
  const idos = () => [...feitos, ...dias7.filter(d => marc[d] && !feitos.includes(d))], conta = () => R().semana({ ...E(), marcados: marc, semana: { ini: inicio, dias: [...idos(), ...quer], fixo } }, S().logs(), hoje);
  let rep = false; const cost = () => { const h = R().habitoDe(E(), [...idos(), ...quer], hoje).map(n => DIAS[n].slice(0, 3)); return `<button class="li sm-rep tq" data-faz="rep" role="switch" aria-checked="${rep}"><span class="cresce"><b>Fazer assim toda semana</b><span class="fraco">${rep && h.length ? maius(lista(h)) : "Só esta semana"}</span></span><i class="chave" aria-hidden="true"></i></button>`; };
  const linha = x => { const fe = x.feito.find(t => t !== "L") || x.feito[0], t = fe || x.t, fixa = fe && !x.marcado, tit = fe ? lista([...new Set(x.feito)].map(nome)) : t ? nome(t) : x.passou ? "Sem treino" : "Descanso";
    const sub = fe ? (x.marcado ? "Você marcou" : "Feito") : x.passou ? "Treinou? Toque para marcar" : t ? [x.fixo ? "Você escolheu" : "", x.leve ? "Depois, corrida leve" : ""].filter(Boolean).join(". ") : "";
    const m = `<span class="sm-dd${x.hoje ? " hj" : ""}"><b>${x.hoje ? "Hoje" : maius(DIAS[iDia(x.d)].slice(0, 3))}</b><small class="num">${+x.d.slice(8)}</small></span>${t ? letra(t) : '<span class="letra sm-v" aria-hidden="true"></span>'}<span class="cresce${t ? "" : " fraco"}"><b>${X(tit)}</b>${sub ? `<span class="fraco">${sub}</span>` : ""}</span>${fe ? T.ic("ok", 22, 3.2) : T.ic("vai", 20)}`;
    return `<li>${fixa ? `<div class="li">${m}</div>` : `<button class="li tq" data-faz="abreDia" data-d="${x.d}">${m}</button>`}</li>`; };
  const corpo = () => { const w = conta(), forca = w.ficam.filter(t => t !== "P").map(nome), l = [...forca, ...(w.ficam.includes("P") ? ["corrida principal"] : [])];
    const sobra = !quer.size && !idos().length ? "Semana de folga. Na volta, eu recomeço do ponto certo." : l.length ? `Fica para a próxima semana: ${lista(l)}.` : "";
    return `<ol class="lista sm-7">${w.dias.map(linha).join("")}</ol>${sobra ? `<p class="apoio sm-r">${X(sobra)}</p>` : ""}${cost()}`; };
  const tela = () => `<h2>Sua semana</h2><p class="apoio">Toque num dia para mudar.</p><div class="sm-c">${corpo()}</div><div class="fl-pe fixo"><button class="bt" data-faz="guarda">Guardar a semana</button></div>`;
  // Um dia só: qual treino fazer nele, folga, ou qual foi feito
  let dia = null; const escolhe = d => { const w = conta(), x = w.dias.find(y => y.d === d), passou = d < hoje, F = R().fichaAtual(E()).TREINOS, atual = passou ? marc[d] : quer.has(d) ? x.t : null, qd = d === hoje ? "hoje" : naD(d);
    const onde = t => { const y = w.dias.find(y => y.d !== d && (y.feito.includes(t) || y.t === t)); return y ? { feito: y.feito.includes(t), txt: `${y.feito.includes(t) ? "Feito" : "Está"} ${y.hoje ? "hoje" : naD(y.d)}` } : null; };
    const op = (dados, ic, tit, sub, on, fora) => `<li><button class="li tq" ${dados} aria-pressed="${!!on}"${fora ? " disabled" : ""}>${ic}<span class="cresce"><b>${X(tit)}</b>${sub ? `<span class="fraco">${X(sub)}</span>` : ""}</span>${on ? T.ic("ok", 24, 3.2) : ""}</button></li>`, vago = '<span class="letra sm-v" aria-hidden="true"></span>';
    const treinos = R().trocaveis(E()).map(t => { const p = onde(t), fora = !passou && p?.feito; return op(`data-faz="poe" data-t="${t}"`, letra(t), nome(t), !passou && p ? p.txt : t === "P" ? "Um dia só para correr" : F[t].sub, t === atual, fora); }).join("");
    const nada = passou ? op('data-faz="poe"', vago, "Não treinei", "", !marc[d]) : op('data-faz="folga"', vago, d === hoje ? "Hoje não vou" : "Descanso", d === hoje ? "Eu refaço o resto da semana" : "", !quer.has(d));
    return `<h2>${passou ? `O que você treinou ${qd}?` : `Qual treino ${qd}?`}</h2><p class="apoio">${passou ? "Conta na semana. Só as cargas daquele dia ficam de fora." : "Os outros dias se arrumam em volta."}</p><ul class="lista sm-l sm-op">${treinos}${nada}</ul><div class="fl-pe">${!passou && fixo[d] ? '<button class="bt sup bx" data-faz="solta">Deixar o app escolher</button>' : ""}<button class="bt txt" data-faz="semana">${direto ? "Ver a semana toda" : "Voltar"}</button></div>`; };
  const grava = txt => { for (const d of dias7) if ((marc[d] || null) !== (E().marcados[d] || null)) S().marca(d, marc[d], hoje); S().planeja([...quer], hoje, rep, fixo); f.fecha(); T.aviso(txt); o.depois?.(); }, volta = txt => direto ? grava(txt) : f.troca(tela(), -1);
  aberta = true; if (direto) dia = o.dia;
  const f = T.folha(direto ? escolhe(dia) : tela(), {
    abreDia(b) { dia = b.dataset.d; f.troca(escolhe(dia), 1); }, semana() { f.troca(tela(), -1); },
    poe(b) { const t = b.dataset.t; if (dia < hoje) { t ? marc[dia] = t : delete marc[dia]; } else { for (const d in fixo) if (fixo[d] === t) delete fixo[d]; fixo[dia] = t; quer.add(dia); } volta(t ? `${maius(dia === hoje ? "hoje" : DIAS[iDia(dia)])}: ${nome(t)}` : "Semana guardada"); },
    solta() { delete fixo[dia]; quer.add(dia); volta("O app escolhe"); }, folga() { if (dia === hoje && direto) { f.fecha(); return setTimeout(() => folga(o), 260); } delete fixo[dia]; quer.delete(dia); volta(`${maius(DIAS[iDia(dia)])}: descanso`); },
    rep(b) { rep = !rep; b.outerHTML = cost(); f.el.querySelector(".sm-rep").focus({ preventScroll: true }); }, guarda() { grava(quer.size || idos().length ? "Semana guardada" : "Boa folga"); } },
    () => { aberta = false; if (E().visto.sem !== inicio) S().vi("sem", inicio); const p = w0.perdidos.at(-1); if (p && E().visto.perdido !== p) S().vi("perdido", p); o.fechou?.(); });
  return f; };

// Hoje não vai dar: mostra como fica o resto e oferece um dia livre para compensar
const folga = (o = {}) => { const hoje = T.hoje(), e = E(), logs = S().logs(), x = R().semHoje(e, logs, hoje), t = R().semana(e, logs, hoje).dias.find(y => y.hoje)?.t, com = d => R().semana({ ...e, semana: { ini: R().semana(e, logs, hoje).ini, dias: d ? [...x.dias, d] : x.dias } }, logs, hoje);
  const w = com(), vai = w.dias.find(y => y.d > hoje && y.t === t), resto = w.dias.some(y => y.d > hoje && y.t), frase = vai ? `${nome(t)} passa para ${quando(vai.d)}.` : `${nome(t)} volta na próxima semana.`;
  const f = T.folha(`<h2>Sem problema</h2><p class="apoio">${X(frase)}${resto ? " O resto fica assim:" : ""}</p>${resto ? listaDias({ dias: w.dias.filter(y => y.d > hoje) }) : ""}<div class="fl-pe"><button class="bt" data-faz="folgo">Folgar hoje</button>${x.livre ? `<button class="bt sup" data-faz="troco">Trocar por ${quando(x.livre)}</button>` : ""}<button class="bt txt" data-faz="fecha">Vou treinar hoje</button></div><p class="apoio peq">Se um dia você não abrir o app, tudo bem: no dia seguinte ele já se ajusta.</p>`, {
    folgo() { S().folgaHoje(null, hoje); f.fecha(); T.aviso("Boa folga"); o.depois?.(); }, troco() { S().folgaHoje(x.livre, hoje); f.fecha(); T.aviso("Trocado por " + quando(x.livre)); o.depois?.(); } }); };

// Começou a usar no meio da semana e ainda não contou o que já fez: vira um aviso discreto em Hoje. Nada abre sozinho
const pergunta = () => { const e = E(); return e.comecou && !e.cur && !e.habito.length && !e.visto.sem && !e.semana && iDia(T.hoje()) > 0 && !S().logs().some(l => l.d < T.hoje()); };
// Dia marcado que passou sem treino e que a pessoa ainda não viu
const faltou = () => { const p = R().semana(E(), S().logs()).perdidos.at(-1); return p && E().visto.perdido !== p ? p : null; };
const nomeDia = d => T.dias(d, T.hoje()) === 1 ? "ontem" : DIAS[iDia(d)];

// A diferença entre as duas corridas
const corridas = () => { const wk = E().wk || 1, c = t => T.data.corrida(t, wk), it = (t, tit, txt) => `<section class="sm-co"><h3>${T.ic("corre", 24)}${tit}</h3><p>${txt}</p><p class="fraco num">Agora: ${X(c(t).titulo)}. ${c(t).min} min.</p></section>`;
  T.folha(`<h2>São duas corridas diferentes</h2>${it("P", "Principal", "É a que melhora seu ritmo. Tem um dia só dela na semana, longe do treino de pernas, e fica mais forte aos poucos: trote, tiros e testes de 2,4 km.")}${it("L", "Leve", "É curta e devagar, num ritmo em que dá para conversar. Faça toda semana, depois de um treino sem pernas, de preferência o " + X(nome("A")) + ".")}<p class="apoio">As duas juntas é que dão fôlego. Se numa semana só couber uma, faça a principal: é ela que avança o plano.</p><div class="fl-pe"><button class="bt sup" data-faz="fecha">Entendi</button></div>`, {}, null, { t: "P" }); };

T.semana = { abre, folga, pergunta, faltou, corridas, nome, quando, nomeDia };
}
