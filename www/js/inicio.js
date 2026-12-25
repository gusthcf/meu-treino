// Tela "inicio": primeiro uso, 4 passos. Quem já treinava na versão antiga vê só o que mudou e a pergunta.
// No navegador do iPhone, instalar vem primeiro: o que se anota no navegador não passa para o app da Tela de Início.
window.T = window.T || {}; T.telas = T.telas || {};
{
let root, pal, passos, i, resp;
const S = () => T.store, nativo = () => !!window.Capacitor?.isNativePlatform?.();
const falta = () => { const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1); return ios && !T.dentroDoClaude && !nativo() && !navigator.standalone && !matchMedia("(display-mode:standalone)").matches; };
const COMPARTILHA = '<svg class="ic" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 14.500V3.500M8.200 7 12 3.300 15.800 7M8 10.500H5.500v10h13v-10H16"/></svg>'.replace(/(\.\d)00\b/g, "$1");
const item = (ico, a, b) => '<li class="li"><span class="in-ico">' + ico + '</span><span class="cresce"><b>' + a + '</b><span class="fraco">' + b + "</span></span></li>";
const semana = n => { const T7 = resp.sexo === "m" ? { 2: ["A", "", "", "B", "", "", ""], 3: ["A", "", "B", "", "C", "", ""], 4: ["A", "B", "", "C", "D", "", ""], 5: ["A", "B", "C", "D", "E", "", ""], 6: ["A", "B", "C", "D", "E", "P", ""] }[n] : { 3: ["A", "", "B", "", "C", "", ""], 4: ["A", "B", "", "P", "D", "", ""], 5: ["A", "B", "C", "P", "D", "", ""], 6: ["A", "B", "C", "P", "D", "E", ""], 2: ["A", "", "", "B", "", "", ""] }[n]; return T7.map((t, k) => t ? '<li data-e="' + t + '">' + (t === "P" ? T.ic("corre", 23) : t) + "</li>" : "<li>" + "STQQSSD"[k] + "</li>").join(""); };

const PASSOS = {
  quem: { t: "D", anim: "Em pé", duo: true, h: "Quem vai treinar?", p: "Muda o treino e o boneco. Dá para trocar depois.", corpo: () => '<div class="opc in-quem">' + [["m", "Mulher"], ["h", "Homem"]].map(([k, n]) => '<button class="bt sup" data-faz="quem" data-k="' + k + '" aria-pressed="' + (resp.sexo === k) + '">' + n + "</button>").join("") + "</div>" },
  instala: { t: "D", anim: "Em pé", duo: true, h: "Instale antes de começar", p: "Assim ele abre em tela cheia, mesmo sem internet.", corpo: () => '<ol class="lista in-lista">' + item(COMPARTILHA, "Toque em Compartilhar", /CriOS/.test(navigator.userAgent) ? "É o quadrado com a seta, na barra de endereço" : "Na barra do navegador ou no menu de três pontos") + item(T.ic("mais"), "Adicionar à Tela de Início", "Role a lista até achar") + item(T.ic("ok"), "Abra pelo ícone novo", "O que você anotar aqui no navegador não vai para lá") + '</ol><button class="bt sup" data-faz="segue">Continuar no navegador</button>' },
  como: { t: "B", anim: "Agachamento hack", h: "Siga o boneco", p: "Escolha o treino, copie o movimento e toque no fim de cada série. O app guarda as cargas e diz quando subir.", corpo: () => '<button class="bt" data-faz="segue">Vamos lá</button>' },
  novo: { t: "B", anim: "Agachamento hack", h: "Novo por dentro e por fora", p: () => { const n = S().logs().length; return n > 1 ? "Seus " + n + " registros continuam aqui." : "O que você já anotou continua aqui."; },
    corpo: () => '<ul class="lista in-lista">' + item(T.ic("play"), "Todo exercício em movimento", "O boneco mostra a execução") + item(T.ic("halter"), "Aquecimento com a carga certa", "Antes dos exercícios pesados") + item(T.ic("grafico"), "A história de cada carga", "Um gráfico que continua quando a ficha muda") + '</ul><button class="bt" data-faz="segue">Continuar</button>' },
  pergunta: { t: "A", anim: "Supino reto com halteres", h: "Você está treinando agora?", p: "A resposta define a carga das primeiras semanas.", corpo: () => '<div class="in-op">' + T.data.NIVEIS.map((x, k) => '<button class="bt sup" data-faz="nivel" data-nv="' + x.nv + '" data-i="' + k + '" aria-pressed="' + (resp.nk === k) + '">' + T.esc(x.txt) + "</button>").join("") + "</div>" },
  meta: { t: "C", anim: "Elevação lateral com halteres", h: "Quantos dias por semana?", p: "Passar da meta é bônus. Ficar abaixo não zera nada.", corpo: () => '<div class="opc in-meta">' + (resp.sexo === "m" ? [2, 3, 4, 5] : [3, 4, 5, 6]).map(n => '<button class="tq num" data-faz="meta" data-n="' + n + '" aria-pressed="' + (resp.meta === n) + '" aria-label="' + n + ' dias por semana">' + n + "</button>").join("") + '</div><p class="fraco in-ex">Uma semana de exemplo</p><ol class="sem7 in-sem" aria-hidden="true">' + semana(resp.meta) + '</ol><button class="bt" data-faz="segue">Continuar</button>' },
  som: { t: "P", anim: "Corrida", h: "Como avisar você?", p: () => nativo() ? "Na corrida e no descanso. Com o iPhone bloqueado, chega uma notificação." : "Na corrida e no descanso. A tela fica acesa enquanto o app estiver aberto.", corpo: () => { const l = [["bipe", "Bipe"], ["voz", "Voz"], ["mudo", "Sem som"]].filter(x => x[0] !== "voz" || T.corrida?.comVoz?.()); return T.seg(l, resp.som, "som", "Aviso") + '<p class="fraco in-ex" data-d>' + dica() + '</p><button class="bt" data-faz="segue">Ver meu primeiro treino</button>'; } },
};
const dica = () => ({ bipe: "Um toque curto em cada troca. O som do iPhone precisa estar ligado.", voz: "Na corrida, uma voz diz o trecho e a velocidade. No descanso, um bipe.", mudo: "Na corrida, as trocas aparecem só na tela." })[resp.som];
const val = x => typeof x === "function" ? x() : x;

const mostra = (n, dir) => { i = n; const p = PASSOS[passos[i]], q = c => root.querySelector(c); root.dataset.e = p.t; root.classList.toggle("in-duo", !!p.duo); q("[data-faz=pula]").hidden = !resp.sexo && passos[i] === "quem"; q(".in-vaga").innerHTML = p.duo ? '<img src="img/ela.webp" alt=""><img src="img/ele.webp" alt="">' : "";
  q(".in-passos").innerHTML = passos.map((_, k) => '<i class="' + (k <= i ? "ok" : "") + '"></i>').join(""); q(".in-passos").setAttribute("aria-label", "Passo " + (i + 1) + " de " + passos.length);
  q(".in-volta").style.visibility = i ? "" : "hidden"; q("h1").textContent = p.h; q(".in-p").textContent = val(p.p); q(".in-corpo").innerHTML = p.corpo();
  const o = { t: p.t, anim: p.anim, dir }; pal ? pal.troca(o) : pal = T.palco(q("[data-pl]"), { ...o, vaga: q(".in-vaga"), raiz: root }); pal.mede?.();
  if (dir) { T.entra(q(".in-txt"), { x: 34 * dir, y: 0, dur: 360 }); T.entra(q(".in-corpo"), { x: 34 * dir, y: 0, dur: 360 }); q("h1").focus({ preventScroll: true }); } };
const acaba = pulou => { T.anim.corpo?.(resp.sexo || "h"); S().comeca(pulou ? { sexo: resp.sexo } : { sexo: resp.sexo, nv: resp.nv ?? undefined, novo: !!T.data.NIVEIS[resp.nk]?.novo, meta: passos.includes("meta") ? resp.meta : undefined }); if (!pulou && passos.includes("som")) T.corrida?.poeSom?.(resp.som); T.vai("hoje"); };
const segue = () => i < passos.length - 1 ? mostra(i + 1, 1) : acaba();
const acoes = {
  segue, pula: () => { const k = passos.indexOf("quem"); !resp.sexo && k > i ? mostra(k, 1) : acaba(true); }, // sem saber quem treina, não dá para pular tudo volta: () => mostra(i - 1, -1),
  quem(b) { resp.sexo = b.dataset.k; if (resp.meta === 6 && resp.sexo === "m") resp.meta = 5; passos = passos.filter(x => x !== "som"); if (resp.sexo === "h" && !falta()) passos.push("som"); T.anim.corpo?.(resp.sexo); for (const x of b.parentNode.children) x.setAttribute("aria-pressed", x === b); const eu = i; setTimeout(() => { if (root?.isConnected && T.tela() === "inicio" && i === eu) segue(); }, T.calmo() ? 0 : 160); },
  nivel(b) { resp.nv = +b.dataset.nv; resp.nk = +b.dataset.i; if (!resp.mexeu) resp.meta = T.data.NIVEIS[resp.nk].novo ? 3 : S().estado.meta || 5; for (const x of b.parentNode.children) x.setAttribute("aria-pressed", x === b); const eu = i; setTimeout(() => { if (root?.isConnected && T.tela() === "inicio" && i === eu) segue(); }, T.calmo() ? 0 : 160); },
  meta(b) { resp.mexeu = true; resp.meta = +b.dataset.n; for (const x of b.parentNode.children) x.setAttribute("aria-pressed", x === b); root.querySelector(".in-sem").innerHTML = semana(resp.meta); },
  som(b) { resp.som = b.dataset.k; root.querySelector("[data-d]").textContent = dica(); T.som.acorda(); resp.som === "voz" ? T.voz.exemplo() : resp.som === "bipe" && T.som.toca("troca"); },
};
T.telas.inicio = {
  render(r) { root = r; pal = null; const e = S().estado, antigo = S().logs().length > 0 || e.tot > 0; resp = { sexo: e.sexo || null, nk: null, nv: null, meta: e.meta || 5, som: e.visto?.corridaSom || "bipe" };
    passos = antigo ? ["novo", "pergunta"] : falta() ? ["instala", "quem", "como", "pergunta", "meta"] : ["quem", "como", "pergunta", "meta", "som"];
    r.classList.add("fixa"); r.innerHTML = '<div data-pl></div><div class="in"><div class="in-topo"><button class="icb in-volta" data-faz="volta" aria-label="Voltar">' + T.ic("volta") + '</button><div class="in-passos" role="img"></div><button class="bt txt" data-faz="pula">Pular</button></div>' +
      '<div class="in-txt"><h1 class="t-tela" tabindex="-1"></h1><p class="in-p"></p></div><div class="in-vaga"></div><section class="chao in-chao sobe-junto"><div class="in-corpo"></div></section></div>';
    T.liga(r, acoes); mostra(0, 0); },
  sai() { pal = null; },
};
}
