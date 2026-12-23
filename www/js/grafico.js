// Gráficos do app. O gráfico é um palco: faixa de borda a borda, luz do treino, linha reta, recorde em cor quente.
// T.grafico.palco(el, o) → { muda(o), solta(), para() }     T.grafico.mini(ys, { inv }) → SVG em texto
//
// o = { e: "A".."L" (cor do palco; vazio = neutro), pts: [{ id, x, y, tipo: "cheia" | "leve" | "retomada", ... }] do mais antigo ao mais novo,
//   x0, x1 (janela em ms; vazio = tudo), medida: "kg" (mudou a medida, os pontos deslizam na vertical), inv: menor é melhor,
//   fmt(y) → "85 kg", eixoFmt(y) → "80", rec: id do recorde, recTxt, quebra(a, b) → true quando há pausa entre dois pontos,
//   fichas: [{ x, nome }] emendas, ficha0: nome da ficha antes da 1ª emenda, eixo: [{ x, t }] no lugar dos meses,
//   ref: { y, t } linha de limite, metas: [{ x, y }] alvos ligados por pontos, faixa: [[x, lo, hi]] caminho esperado, inclui: [y] valores que a escala precisa ter,
//   passos: saltos aceitos no eixo, como [15, 30, 60] segundos,
//   marca: "ultimo" escreve o valor mais novo no lugar do melhor (peso, cintura), minimo: menor variação que a escala mostra,
//   aria: "resumo em frase", frase: "texto para quando há 1 ponto", toca(ponto | null) }
window.T = window.T || {};
{
const DIA = 864e5, ALT = 268, TOPO = 60, PISO = 222, BASE = 240;
const MES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const calmo = () => T.calmo();
const n = v => v.toFixed(1), esc = v => T.esc(v);
let uid = 0;

// Três valores redondos que cabem entre lo e hi
const redondos = (lo, hi, passos, max = 3) => {
  if (passos) { const s = hi - lo, p = passos.find(p => s / p <= max) || passos.at(-1), t = []; for (let y = Math.ceil(lo / p - 1e-9) * p; y <= hi + 1e-6; y += p) t.push(y); return t.slice(0, max); }
  const s = hi - lo; let melhor = [];
  for (let e = Math.floor(Math.log10(s / 4)); e < 9; e++) for (const k of [1, 2, 2.5, 5]) {
    const p = k * 10 ** e; if (s / p > max + 1) continue; const t = []; for (let y = Math.ceil(lo / p - 1e-9) * p; y <= hi + p * 1e-6; y += p) t.push(+y.toFixed(4));
    if (t.length <= max) return t.length > 1 || !melhor.length ? t : melhor; melhor = t.slice(0, max);
  } return melhor; };

// Largura aproximada de um texto na Gabarito, para posicionar sem medir
const larg = (t, px, peso = 600) => [...String(t)].reduce((s, c) => s + (/[ilj.,:'| ]/.test(c) ? .27 : /[mwMW]/.test(c) ? .86 : /[A-Z]/.test(c) ? .66 : .56), 0) * px * (peso > 700 ? 1.06 : 1);

// Muitos treinos numa faixa estreita viram rabisco: fica o melhor de cada semana, quinzena ou mês. São treinos de verdade, não médias
const enxuga = (pts, inv, W, rec, ultimo) => {
  if (pts.length <= W / 4) return { pts, junta: 0 };
  for (const d of [7, 14, 28, 56, 112]) { const m = new Map();
    for (const p of pts) { const k = Math.floor(p.x / DIA / d) + ":" + (p.tipo === "cheia" ? "c" : p.tipo), a = m.get(k); if (!a || ultimo || p.id === rec || a.id !== rec && (inv ? p.y < a.y : p.y > a.y)) m.set(k, p); }
    if (m.size <= W / 4 || d === 112) return { pts: [...m.values()].sort((a, b) => a.x - b.x), junta: d }; } };

const eixoX = (x0, x1, X, W) => {
  const dias = (x1 - x0) / DIA, out = [], d0 = new Date(x0), poe = (x, t) => out.push({ x: X(x), t });
  if (dias <= 46) { const p = [1, 2, 3, 5, 7, 10, 14].find(k => dias / k <= 4) || 14; for (let x = x1; x >= x0 - DIA / 2; x -= p * DIA) { const d = new Date(x); poe(x, d.getDate() + " " + MES[d.getMonth()]); } return out.reverse(); }
  const meses = dias / 30.4, passo = [1, 2, 3, 6, 12].find(k => (W - 60) / meses * k >= (k > 2 ? 46 : 38)) || 12;
  for (let y = d0.getFullYear(), m = d0.getMonth(); ; m++) { if (m > 11) { m = 0; y++; } const x = +new Date(y, m, 15); if (x > x1 + 6 * DIA) break; if (x < x0 - 6 * DIA) continue; if (m % passo === 0) poe(x, m === 0 && meses > 11 ? String(y) : MES[m]); }
  return out; };

// Conta tudo que o desenho precisa, sem tocar na tela
const planeja = (o, W) => {
  const todos = o.pts.filter(p => p.y != null), x0b = o.x0 ?? todos[0]?.x ?? 0, x1b = o.x1 ?? todos.at(-1)?.x ?? 1;
  let dentro = todos.filter(p => p.x >= x0b && p.x <= x1b + DIA / 2);
  const e = enxuga(dentro, o.inv, W, o.rec, o.marca === "ultimo"); dentro = e.pts;
  const antes = o.x0 != null ? todos.filter(p => p.x < x0b).at(-1) : null;
  const ys = [...dentro.map(p => p.y), ...(o.inclui || []), ...(o.metas || []).map(p => p.y), ...(o.ref ? [o.ref.y] : []), ...(o.faixa || []).flatMap(f => [f[1], f[2]])];
  let lo = ys.length ? Math.min(...ys) : 0, hi = ys.length ? Math.max(...ys) : 1, s = hi - lo;
  if (s < (Math.abs(hi) || 1) * .04) { const f = Math.max(Math.abs(hi) * .12, o.minimo || 2); lo -= f; hi += f * .5; s = hi - lo; }
  // Folga embaixo para a linha não encostar no chão; do lado do recorde quase nenhuma
  const folga = s * .14; if (o.inv) hi += folga; else lo -= folga; if (lo < 0 && ys.every(y => y >= 0)) lo = 0;
  const ticks = redondos(lo, hi, o.passos), ef = o.eixoFmt || (v => T.br(v, 2)), dir = Math.max(...ticks.map(t => larg(ef(t), 14)), 12) + 12;
  const esq = 20, fim = W - dir - 16, um = x1b - x0b < DIA / 2;
  const X = x => um ? esq + (fim - esq) * .5 + (x - x0b) / DIA * 30 : esq + (x - x0b) / (x1b - x0b) * (fim - esq);
  const Y = y => o.inv ? TOPO + (y - lo) / (hi - lo) * (PISO - TOPO) : PISO - (y - lo) / (hi - lo) * (PISO - TOPO);
  const P = (antes && dentro.length ? [antes] : []).concat(dentro).map(p => ({ p, id: p.id, x: X(p.x), y: Y(p.y), fora: p === antes }));
  // Trechos: cheia com cheia, sem pausa no meio = linha; o resto = pontilhado. Semana leve fica de fora da linha
  const cheia = [], ponti = [], vaz = [], fortes = [], quebra = o.quebra || ((a, b) => b.x - a.x > 10.5 * DIA);
  let ant = null, corte = false, run = null, ult = null, melhor = null;
  P.forEach((q, i) => { const p = q.p, c = p.tipo === "cheia" || !p.tipo; if (ult && quebra(ult, p)) corte = true; ult = p;
    if (!c && !q.fora) vaz.push(i);
    if (p.tipo === "leve" && ant !== null) return;
    if (ant !== null && c && !corte && !P[ant].solto) run.push(i); else { if (ant !== null) ponti.push([ant, i]); run = c ? [i] : null; if (run) cheia.push(run); }
    if (!run) q.solto = true; if (c) { if (!q.fora && melhor !== null && (o.inv ? p.y < melhor : p.y > melhor)) fortes.push(i); if (melhor === null || (o.inv ? p.y < melhor : p.y > melhor)) melhor = p.y; }
    ant = i; corte = false; });
  for (const r of cheia) if (r.length === 1 && !P[r[0]].fora && !fortes.includes(r[0])) fortes.push(r[0]);
  if (dentro.length <= 3) P.forEach((q, i) => { if (!q.fora && !vaz.includes(i) && !fortes.includes(i)) fortes.push(i); });
  if (o.marca === "ultimo" && dentro.length > 3) fortes.splice(0, 99, P.length - 1);
  // Valor escrito: o recorde, ou o melhor da janela quando o recorde ficou fora dela
  let rec = P.findIndex(q => q.id === o.rec && !q.fora), topo = null; if (rec < 0 && dentro.length) { if (o.marca === "ultimo") topo = P.length - 1; else { const c = P.map((q, i) => i).filter(i => !P[i].fora && !vaz.includes(i)); topo = (c.length ? c : vaz).reduce((a, i) => a === null || (o.inv ? P[i].p.y < P[a].p.y : P[i].p.y > P[a].p.y) ? i : a, null); } }
  return { o, W, X, Y, P, cheia, ponti, vaz, fortes, rec, topo, ticks, ef, dir, fim, junta: e.junta, area: dentro.length > 3, denso: dentro.length > 60, eixo: o.eixo ? o.eixo.map(t => ({ x: X(t.x), t: t.t })) : um && dentro[0] ? [{ x: X(x0b), t: new Date(x0b).getDate() + " " + MES[new Date(x0b).getMonth()] }] : eixoX(x0b, x1b, X, W) }; };

// Fundo: papéis de cada ficha, fios de carga e eixos
const fundo = (L, id) => { const { o, W, X, Y } = L; let g = "";
  const em = (o.fichas || []).map(f => ({ x: X(f.x), nome: f.nome })).filter(f => f.x > 6 && f.x < W - 6);
  // Quem ficou antes da janela dá nome ao papel da esquerda
  const antes = (o.fichas || []).filter(f => X(f.x) <= 6).at(-1);
  g += `<rect width="${W}" height="${ALT}" fill="url(#${id}p)"/>`;
  for (const f of em) g += `<rect x="${n(f.x)}" width="${n(W - f.x)}" height="${ALT}" fill="url(#${id}p)"/>`;
  for (const f of em) g += `<path d="M${n(f.x - 9)} 0H${n(f.x)}V${ALT}H${n(f.x - 9)}Z" fill="var(--tinta)" opacity=".1"/><path d="M${n(f.x)} 0V${BASE}" stroke="var(--tinta)" stroke-opacity=".55" stroke-width="1.5"/>`;
  const nomes = [{ x: em.length || antes ? 0 : -1, nome: antes?.nome || o.ficha0 }, ...em].filter(f => f.nome && f.x >= 0);
  nomes.forEach((f, i) => { const lim = (nomes[i + 1]?.x ?? W) - f.x, x = f.x ? f.x + 10 : 20; if (lim < 60 || larg(f.nome, 14) + (x - f.x) + 8 > lim) return; g += `<text x="${n(x)}" y="24">${esc(f.nome)}</text>`; });
  for (const t of L.ticks) g += `<path d="M0 ${n(Y(t))}H${n(W - L.dir)}" stroke="var(--tinta)" stroke-opacity=".17"/><text x="${W - 9}" y="${n(Y(t) + 5)}" text-anchor="end">${esc(L.ef(t))}</text>`;
  let fim = -9; for (const e of L.eixo) { const w = larg(e.t, 14), x = Math.min(W - 9 - w / 2, Math.max(9 + w / 2, e.x)); if (x - w / 2 < fim + 9 || Math.abs(x - e.x) > w) continue; fim = x + w / 2; g += `<text x="${n(x)}" y="259" text-anchor="middle">${esc(e.t)}</text>`; }
  if (o.faixa) g += `<path d="M${o.faixa.map(f => n(X(f[0])) + " " + n(Y(f[2]))).join("L")}L${[...o.faixa].reverse().map(f => n(X(f[0])) + " " + n(Y(f[1]))).join("L")}Z" fill="var(--tinta)" opacity=".13"/>`;
  if (o.ref) g += `<path d="M0 ${n(Y(o.ref.y))}H${n(W - L.dir)}" stroke="var(--tinta)" stroke-width="2" stroke-dasharray="7 6"/><text x="20" y="${n(Y(o.ref.y) - 8)}">${esc(o.ref.t)}</text>`;
  if (o.metas) g += `<path d="M${o.metas.map(p => n(X(p.x)) + " " + n(Y(p.y))).join("L")}" fill="none" stroke="var(--tinta)" stroke-width="2" stroke-dasharray="1 6" stroke-linecap="round"/>` + o.metas.map(p => `<circle cx="${n(X(p.x))}" cy="${n(Y(p.y))}" r="6" fill="var(--meio)" stroke="var(--tinta)" stroke-width="2"/>${p.t ? `<text x="${n(X(p.x))}" y="${n(Y(p.y) + 24)}" text-anchor="middle">${esc(p.t)}</text>` : ""}`).join("");
  return `<defs><radialGradient id="${id}p" cx=".28" cy=".1" r="1.1"><stop stop-color="var(--luz)"/><stop offset=".6" stop-color="var(--meio)"/><stop offset="1" stop-color="var(--sombra)"/></radialGradient></defs>${g}`; };

const bola = (x, y, r) => `M${n(x - r)} ${n(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;

T.grafico = {
  palco(el, o) {
    const id = "gf" + ++uid; let L, pos = new Map(), quadro = 0, solta = 0, W = 0, preso = null, viva = true;
    el.classList.add("gf"); el.style.height = ALT + "px";
    el.innerHTML = `<div class="gf-f" aria-hidden="true"></div><div class="gf-r" aria-hidden="true"><div><svg><defs><linearGradient id="${id}a" x1="0" y1="${TOPO - 20}" x2="0" y2="${BASE}" gradientUnits="userSpaceOnUse"><stop stop-color="var(--tinta)" stop-opacity=".32"/><stop offset="1" stop-color="var(--tinta)" stop-opacity=".03"/></linearGradient><clipPath id="${id}c"><rect x="-10" y="0" width="3000" height="${BASE}"/></clipPath></defs>
      <g clip-path="url(#${id}c)"><path class="gf-ar" fill="url(#${id}a)"/><path class="gf-po"/><path class="gf-li"/></g><path class="gf-va"/><path class="gf-fo"/><g class="gf-re"><circle r="17" class="gf-ha"/><circle r="9" class="gf-bo"/></g><text class="gf-vl"></text></svg></div></div>
      <div class="gf-mi" aria-hidden="true"><i></i><b></b></div><p class="gf-fr"></p>`;
    const q = s => el.querySelector(s), svg = q("svg"), [ar, po, li, va, fo, re, vl, mi, fr] = ["ar", "po", "li", "va", "fo", "re", "vl", "mi", "fr"].map(c => q(".gf-" + c));

    // Desenha as marcas nas posições do mapa pos (que pode estar no meio de um deslize)
    const marcas = () => { const at = i => pos.get(L.P[i].id) || [L.P[i].x, L.P[i].y], xy = i => { const [x, y] = at(i); return n(x) + " " + n(y); };
      li.setAttribute("d", L.cheia.filter(r => r.length > 1).map(r => "M" + r.map(xy).join("L")).join(""));
      ar.setAttribute("d", L.area ? L.cheia.filter(r => r.length > 1).map(r => `M${r.map(xy).join("L")}L${n(at(r.at(-1))[0])} ${BASE - 2}L${n(at(r[0])[0])} ${BASE - 2}Z`).join("") : "");
      po.setAttribute("d", L.ponti.map(([a, b]) => `M${xy(a)}L${xy(b)}`).join(""));
      va.setAttribute("d", L.vaz.map(i => bola(...at(i), L.denso ? 3 : 4.5)).join(""));
      fo.setAttribute("d", L.denso ? "" : L.fortes.filter(i => i !== L.rec).map(i => bola(...at(i), 5.5)).join(""));
      const m = L.rec >= 0 ? L.rec : L.topo; re.style.display = L.rec >= 0 ? "" : "none"; vl.style.display = m == null || m < 0 ? "none" : "";
      if (m == null || m < 0) return; const [x, y] = at(m), t = L.o.recTxt && L.rec >= 0 ? L.o.recTxt : L.o.fmt(L.P[m].p.y), w = larg(t, 20, 800); if (L.rec >= 0) re.setAttribute("transform", `translate(${n(x)} ${n(y)})`);
      // O valor fica à esquerda do ponto, longe da linha que sobe. Sem espaço, ou com uma emenda no caminho, tenta à direita; por fim, por cima
      const d = L.rec >= 0 ? 16 : 6, livre = (a, b) => a > 8 && b < W - 8 && !(L.o.fichas || []).some(f => { const e = L.X(f.x); return e - 9 < b + 3 && e > a - 3; });
      const lado = livre(x - d - w, x - d) ? "e" : livre(x + d, x + d + w) ? "d" : x - d - w > 8 ? "e" : "c", esq = lado === "e", cx = esq ? x - d : lado === "d" ? x + d : Math.min(Math.max(8, x - 10), W - w - 8);
      // Nada da linha por baixo do texto: sobe até passar do ponto mais alto daquele trecho
      const a = esq ? cx - w : cx, alto = Math.min(y, ...L.P.map((q, i) => at(i)).filter(q => q[0] > a - 6 && q[0] < a + w + 6 && q[0] !== x).map(q => q[1])), by = Math.max(L.o.fichas?.length || L.o.ficha0 ? 46 : 26, Math.min(y - (lado === "c" ? 24 : 14), alto - 13));
      vl.textContent = t; vl.setAttribute("text-anchor", esq ? "end" : "start"); vl.setAttribute("x", n(cx)); vl.setAttribute("y", n(by)); };

    const pinta = (novo, anima) => { const velho = L; W = el.clientWidth; if (!W) return; L = planeja(novo, W); cancelAnimationFrame(quadro);
      if (novo.e) el.dataset.e = novo.e; else delete el.dataset.e; el.classList.toggle("gf-neutro", !novo.e);
      el.setAttribute("role", "img"); el.setAttribute("aria-label", novo.aria || ""); svg.setAttribute("width", W); svg.setAttribute("height", ALT); svg.classList.toggle("denso", L.denso);
      const f = q(".gf-f"), s = `<svg width="${W}" height="${ALT}">${fundo(L, id + "f" + ++uid)}</svg>`; f.innerHTML = s; if (velho && anima && !calmo()) f.firstChild.classList.add("gf-novo");
      fr.textContent = novo.frase || ""; solto();
      const ate = new Map(L.P.map(p => [p.id, [p.x, p.y]]));
      if (!velho || !anima || calmo()) { pos = ate; return marcas(); }
      // De onde cada ponto parte: do lugar em que está; quem não estava desenhado parte de cima da linha antiga
      const naLinha = x => { const P = velho.P; if (!P.length) return PISO; let i = P.findIndex(p => p.x >= x); if (i < 0) return P.at(-1).y; if (!i) return P[0].y; const a = P[i - 1], b = P[i]; return a.y + (b.y - a.y) * (x - a.x) / (b.x - a.x || 1); };
      const de = new Map(L.P.map(p => { const x = velho.X(p.p.x); return [p.id, pos.get(p.id) || [x, velho.o.medida === novo.medida ? velho.Y(p.p.y) : naLinha(x)]]; })), t0 = performance.now();
      const passo = t => { if (!viva) return; const k = Math.min(1, (t - t0) / 360), s = k < .5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2; pos = new Map(L.P.map(p => { const a = de.get(p.id), b = ate.get(p.id); return [p.id, [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s]]; })); marcas(); if (k < 1) quadro = requestAnimationFrame(passo); };
      passo(t0); };

    // Toque: o fio prende no treino mais próximo. Arrastou e soltou, volta logo; tocou, espera a pessoa ler
    const solto = () => { clearTimeout(solta); mi.classList.remove("vis"); if (preso !== null) { preso = null; o.toca?.(null); } };
    const prende = x => { let m = null; for (const p of L.P) if (!p.fora && (!m || Math.abs(p.x - x) < Math.abs(m.x - x))) m = p; if (!m) return; clearTimeout(solta);
      mi.firstChild.style.transform = `translateX(${n(m.x)}px)`; mi.lastChild.style.transform = `translate(${n(m.x)}px,${n(m.y)}px)`; mi.classList.add("vis"); if (preso !== m.id) { preso = m.id; o.toca?.(m.p, L.junta); } };
    let x0 = 0, moveu = false, baixo = false;
    el.onpointerdown = e => { if (e.button) return; baixo = true; moveu = false; x0 = e.clientX; prende(e.clientX - el.getBoundingClientRect().left); };
    el.onpointermove = e => { if (!baixo && e.pointerType !== "mouse") return; if (Math.abs(e.clientX - x0) > 6) moveu = true; if (baixo && !el.hasPointerCapture(e.pointerId)) try { el.setPointerCapture(e.pointerId); } catch {} prende(e.clientX - el.getBoundingClientRect().left); };
    el.onpointerup = () => { baixo = false; clearTimeout(solta); solta = setTimeout(solto, moveu ? 700 : 4000); };
    el.onpointercancel = () => { baixo = false; solto(); };
    el.onpointerleave = e => { if (e.pointerType === "mouse" && !baixo) solto(); };

    const ob = new ResizeObserver(() => { if (el.clientWidth && el.clientWidth !== W) pinta(o, false); }); ob.observe(el);
    pinta(o, false); if (!calmo()) { el.classList.add("gf-abre"); setTimeout(() => el.classList.remove("gf-abre"), 700); }
    return { muda(x) { o = { ...o, ...x }; pinta(o, true); return L?.junta || 0; }, solta: solto, get junta() { return L?.junta || 0; }, para() { viva = false; cancelAnimationFrame(quadro); clearTimeout(solta); ob.disconnect(); } };
  },

  // Linha pequena para listas. ys do mais antigo ao mais novo
  mini(ys, { inv = false, w = 68, h = 30 } = {}) {
    const v = (ys || []).filter(y => y != null); if (!v.length) return `<svg class="gf-mini" width="${w}" height="${h}" aria-hidden="true"></svg>`;
    const lo = Math.min(...v), hi = Math.max(...v), X = i => v.length < 2 ? w - 6 : 3 + i / (v.length - 1) * (w - 9), Y = y => { const k = hi === lo ? .5 : (y - lo) / (hi - lo); return 5 + (inv ? k : 1 - k) * (h - 10); };
    return `<svg class="gf-mini" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${v.length > 1 ? `<path d="M${v.map((y, i) => n(X(i)) + " " + n(Y(y))).join("L")}"/>` : ""}<circle cx="${n(X(v.length - 1))}" cy="${n(Y(v.at(-1)))}" r="3.8"/></svg>`; }
};
}
