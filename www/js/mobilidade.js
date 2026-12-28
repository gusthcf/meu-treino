// Tela Mobilidade: os movimentos do dia, um por vez, separados do treino. No fim, o dia fica marcado em estado.mobDias
window.T = window.T || {}; T.telas = T.telas || {};
{
let raiz, p, l, i, feitos, escolha, volta;
const X = T.esc, $ = q => raiz.querySelector(q), S = () => T.store, ela = () => S().estado.sexo === "m";
const nome = () => ela() ? "Aquecimento" : "Mobilidade", atual = () => [l[i], ...l[i].subs].find(x => x.n === escolha[i]) || l[i];
const casca = () => { raiz.innerHTML = `<div class="tr-fundo"></div><div class="tr-dia"><header class="tr-topo"><button class="icb tq" data-faz="sair" aria-label="Voltar">${T.ic("volta", 26, 2.8)}</button><p class="mb-onde num" aria-live="polite"></p></header><div class="tr-cab"></div><div class="tr-vaga"></div><section class="chao tr-chao sobe-junto"></section></div>`; };
const pinta = (dir = 0) => { const m = atual(), falta = l.some((_, k) => k !== i && !feitos.has(k)); $(".mb-onde").textContent = `${nome()}, ${i + 1} de ${l.length}`;
  $(".tr-cab").innerHTML = `<div class="tr-nl"><h1 class="t-ex${m.n.length > 24 ? " longo" : ""}" tabindex="-1">${X(m.n)}</h1><button class="icb tq" data-faz="como" aria-label="Como fazer">${T.ic("info", 27, 2.3)}</button></div><p>${X(m.x)}</p>`;
  $(".tr-chao").innerHTML = `<ol class="tr-series tr-mobs" style="--n:${l.length}">${l.map((_, k) => `<li class="${k === i ? "ja" : feitos.has(k) ? "ok" : ""}"><button data-faz="ir" data-i="${k}" class="tq" aria-label="Movimento ${k + 1}${feitos.has(k) ? ", feito" : ""}"></button></li>`).join("")}</ol><p class="tr-q num">${X(m.q)}</p><button class="bt" data-faz="ok">${T.ic("ok", 26, 3)}${falta ? "Feito, próximo" : "Feito, terminar"}</button><div class="tr-l2">${l[i].subs.length ? '<button class="bt txt" data-faz="troca">Trocar</button>' : ""}<button class="bt txt" data-faz="marca">Já fiz todos</button></div>`;
  const a = { anim: m.n, dir, vaga: $(".tr-vaga") }; if (!p) p = T.palco($(".tr-fundo"), { t: "E", ...a, raiz }); else { p.troca(a); for (const e of [$(".tr-cab"), ...$(".tr-chao").children]) T.entra(e, { y: 0, x: dir * 26, dur: 280 }); } p.mede(); };
const fim = () => { S().poeMob(T.hoje(), true); T.som.toca("feito"); const h = T.hoje(), n = T.hist.frequencia(S().logs(), S().estado).tipos(h.slice(0, 5)).mobilidade; T.vai(volta); T.aviso(`${nome()} ${ela() ? "feito" : "feita"}: ${n} ${n === 1 ? "dia" : "dias"} em ${h.slice(0, 4)}`); };
const folha = (html, acoes) => { p.para(); return T.folha(html, acoes, () => { if (raiz) p?.toca(); }); };
const vai = n => { const d = n > i ? 1 : -1; i = n; pinta(d); };
const acoes = {
  sair() { T.vai(volta); }, marca: fim, ir(b) { if (+b.dataset.i !== i) vai(+b.dataset.i); },
  ok() { T.som.acorda(); feitos.add(i); const n = [...l.keys()].find(k => k > i && !feitos.has(k)) ?? [...l.keys()].find(k => !feitos.has(k)); if (n == null) return fim(); T.som.toca("feito"); vai(n); },
  como() { const m = atual(); folha(T.exercicio.como(m.n, null, 0, { q: m.q }), {}); },
  troca() { const at = atual().n, f = folha(`<h2>Trocar movimento</h2><p class="apoio">Escolha pelo que você tem por perto.</p><ul class="lista tr-ops">${[l[i], ...l[i].subs].map(y => `<li><button class="li tq" data-faz="esc" data-n="${X(y.n)}" aria-pressed="${y.n === at}"><span class="mini m" data-anim="${X(y.n)}" data-vivo></span><span class="cresce"><b>${X(y.n)}</b><span class="fraco num">${X(y.q)}</span><span class="fraco">${X(y.x)}</span></span>${y.n === at ? `<span class="tr-at">${T.ic("ok", 24, 3)}</span>` : ""}</button></li>`).join("")}</ul>`, { esc(b) { escolha[i] = b.dataset.n; S().muda(e => { e.visto = { ...e.visto, mobTroca: { ...e.visto.mobTroca, [l[i].n]: b.dataset.n } }; }); f.fecha(); pinta(); } }); },
};
T.telas.mobilidade = {
  // t = treino do dia, que muda alguns movimentos; volta = tela para onde ir no fim
  render(r, a = {}) { raiz = r; p = null; volta = a.volta || "hoje"; r.classList.add("fixa"); l = T.data.mob(a.t); i = 0; feitos = new Set(); const g = S().estado.visto.mobTroca || {}; escolha = l.map(m => g[m.n]); casca(); pinta(); T.liga(r, acoes); T.acesa(true); },
  sai() { T.acesa(false); raiz = null; },
};
}
