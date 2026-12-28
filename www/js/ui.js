// Base das telas: navegação, palco com o boneco, folha, números, aviso, som, formatação. Guia em /UI.md do time.
// Cada tela se registra em T.telas.<nome> = { render(root, args), sai() }
window.T = window.T || {};
{
const $ = id => document.getElementById(id), midia = q => window.matchMedia ? window.matchMedia(q) : { matches: false, addEventListener() {} }, calmo = midia("(prefers-reduced-motion:reduce)");
const SAI = "cubic-bezier(.2,.8,.2,1)", SOME = "cubic-bezier(.4,0,1,1)", MOLA = "cubic-bezier(.3,1.25,.5,1)";
T.telas = T.telas || {};
T.calmo = () => calmo.matches;
T.esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const eTreino = t => T.data?.CORRIDAS?.[t] ? "P" : t; // P e L usam o mesmo palco

// ---------- Ícones: T.ic("play", 24) ----------
const TRACO = { ok: '<path d="m5 12.8 4.6 4.6L19.2 7"/>', volta: '<path d="m14.5 5-7 7 7 7"/>', vai: '<path d="m9.5 5 7 7-7 7"/>', desce: '<path d="m5 9 7 7 7-7"/>', sobe: '<path d="m5 15 7-7 7 7"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', mais: '<path d="M12 5v14M5 12h14"/>', menos: '<path d="M5 12h14"/>',
  troca: '<path d="M4 8.5h14M14 4.5l4 4-4 4M20 15.5H6M10 11.5l-4 4 4 4"/>', lista: '<path d="M9 6h11M9 12h11M9 18h11M4.2 6h.01M4.2 12h.01M4.2 18h.01"/>', info: '<circle cx="12" cy="12" r="8.6"/><path d="M12 11.2v5M12 7.8h.01"/>', alerta: '<path d="M12 4.2 21 19.5H3Z"/><path d="M12 10v4.2M12 16.9h.01"/>', relogio: '<circle cx="12" cy="12" r="8.6"/><path d="M12 7.4V12l3 2.2"/>',
  ajuste: '<path d="M4 7.500h9M18.500 7.500H20M4 16.500h2M11.500 16.500H20"/><circle cx="15.800" cy="7.500" r="2.600"/><circle cx="8.800" cy="16.500" r="2.600"/>', lapis: '<path d="m4.5 19.5.9-4L16 4.9a1.6 1.6 0 0 1 2.3 0l.8.8a1.6 1.6 0 0 1 0 2.3L8.5 18.6Z"/><path d="m14.2 6.8 3 3"/>', lixo: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l.9 12.5h9.2L17.5 7"/>', grafico: '<path d="M4 17.5l5-6 4 3.2 7-8.7"/><path d="M15.5 5.7H20v4.6"/>', evo: '<path d="M4.5 19v-5M9.5 19V9M14.5 19v-3.5M19.5 19V5"/>', plano: '<rect x="5" y="3.8" width="14" height="16.4" rx="1.6"/><path d="M8.7 9h6.6M8.7 13.2h6.6"/>', halter: '<path d="M8.6 12h6.8M8.6 7v10M15.4 7v10M5 9v6M19 9v6M2.4 11v2M21.6 11v2"/>',
  dupla: '<path d="M9.5 14.5 14.5 9.5M8 11l-2.3 2.3a3.5 3.5 0 0 0 5 5L13 16M16 13l2.3-2.3a3.5 3.5 0 0 0-5-5L11 8"/>', coracao: '<path d="M12 19.5S4 14.8 4 9.3A4.2 4.2 0 0 1 12 7.5a4.2 4.2 0 0 1 8 1.8c0 5.5-8 10.2-8 10.200Z"/>', corre: '<circle cx="15.4" cy="4.3" r="1.8" fill="currentColor"/><path d="M13 8.6 10 14l4.2 2.6-1 4.900M9.6 15.2 7.6 18.400H3.800M12.8 8.6 8.6 9.200l-1.9 3M13.5 9l2.3 3 3.6.2"/>', medalha: '<circle cx="12" cy="14.5" r="5.5"/><path d="M9 9.7 6.5 3.500h11L15 9.7"/>', nuvem: '<path d="M12 4v11M7.5 10.8 12 15.300l4.5-4.500M4.5 19.500h15"/>', casa: '<path d="M4 11.2 12 4.500l8 6.700M6.200 9.800V19.500h11.600V9.800M10 19.500v-5h4v5"/>', mobil: '<circle cx="12" cy="4.600" r="1.900" fill="currentColor"/><path d="M4.500 9.200 12 10.400l7.500-1.200M12 10.400v4.200M12 14.600 8.500 20.500M12 14.600l3.500 5.900"/>', calendario: '<rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10.200h16M8.5 3.500v4M15.5 3.500v4"/>' };
const CHEIO = { play: '<path d="M7 4.600v14.800a1 1 0 0 0 1.5.86l12-7.400a1 1 0 0 0 0-1.720l-12-7.400A1 1 0 0 0 7 4.600Z"/>', pausa: '<rect x="5" y="4" width="5" height="16" rx="1.6"/><rect x="14" y="4" width="5" height="16" rx="1.6"/>', pula: '<path d="M4.5 5.200v13.600a1 1 0 0 0 1.560.82l9.6-6.800a1 1 0 0 0 0-1.640l-9.6-6.800A1 1 0 0 0 4.5 5.200Z"/><rect x="17" y="4.3" width="3.2" height="15.4" rx="1.4"/>', recua: '<path d="M19.5 5.200v13.600a1 1 0 0 1-1.560.82l-9.6-6.800a1 1 0 0 1 0-1.640l9.6-6.800a1 1 0 0 1 1.560.820Z"/><rect x="3.8" y="4.3" width="3.2" height="15.4" rx="1.4"/>', pontos: '<circle cx="5.5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="18.5" cy="12" r="2"/>' };
T.ic = (n, tam = 24, traco = 2.4) => CHEIO[n] ? `<svg class="ic" width="${tam}" height="${tam}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${CHEIO[n]}</svg>` : `<svg class="ic" width="${tam}" height="${tam}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${traco}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TRACO[n] || ""}</svg>`;

// ---------- Toque: responde ao encostar, não ao soltar ----------
let preso = null, soltaEm = 0;
const solta = () => { const b = preso; preso = null; if (b) setTimeout(() => { if (b !== preso) b.classList.remove("apertado"); }, Math.max(0, soltaEm - Date.now())); };
document.addEventListener("pointerdown", e => { const b = e.target.closest?.(".bt,.tq,.seg button,.opc button,.li[data-faz]"); if (!b || b.disabled) return; solta(); preso = b; soltaEm = Date.now() + 110; if (!b.closest(".seg") && !b.matches(".li")) b.classList.add("apertado"); }, { passive: true });
for (const n of ["pointerup", "pointercancel"]) document.addEventListener(n, solta, { passive: true });
document.addEventListener("touchstart", () => {}, { passive: true }); // o iOS só aplica :active com um ouvinte de toque

// Ligar cliques: <button data-faz="nome" data-x="..."> → acoes.nome(botao, evento). Um ouvinte por raiz, trocado a cada chamada
T.liga = (root, acoes) => { root.onclick = e => { const b = e.target.closest("[data-faz]"); if (b && root.contains(b) && !b.disabled) acoes[b.dataset.faz]?.(b, e); }; };

// ---------- Escolha única com o fundo que desliza ----------
// T.seg([["kg","Carga"],["rm","Força"]], "kg", "medida", "Medida do gráfico") → html. O clique chega em acoes.medida(botao) com botao.dataset.k. O fundo anda sozinho: não redesenhe o segmento
T.seg = (itens, atual, faz, rotulo = "") => { const k = Math.max(0, itens.findIndex(x => String(x[0]) === String(atual))); return `<div class="seg" role="group"${rotulo ? ` aria-label="${T.esc(rotulo)}"` : ""} style="--n:${itens.length};--k:${k}"><i aria-hidden="true"></i>${itens.map(([v, txt], i) => `<button data-faz="${faz}" data-k="${T.esc(v)}" aria-pressed="${i === k}">${txt}</button>`).join("")}</div>`; };
document.addEventListener("click", e => { const b = e.target.closest?.(".seg button"), s = b?.parentNode; if (!s) return; const bs = [...s.querySelectorAll("button")]; s.style.setProperty("--k", bs.indexOf(b)); bs.forEach(x => x.setAttribute("aria-pressed", x === b)); }, true);

// ---------- Bonecos ----------
// Fora dos exercícios existem: "Em pé", "Descanso sentado", "Comemoração", "Corrida", "Caminhada" (js/anim/especiais.js)
const DE_PE = "Em pé";
// Monta um boneco com segurança: o exercício pedido, senão o boneco em pé, senão nada
const monta = (el, nome, op = {}) => { if (!T.anim?.monta) return null; for (const n of [nome, DE_PE]) try { if (n && T.anim.tem(n)) { const a = T.anim.monta(el, n, n === nome ? op : { ...op, parado: true }); if (a) { a.nome = n; return a; } } } catch (e) { console.warn("Boneco:", n, e); } return null; };
const proporcao = nome => { try { return T.anim.proporcao(T.anim.tem(nome) ? nome : DE_PE) || 1; } catch { return 1; } };
// Miniaturas: liga todo [data-anim] dentro da raiz. Paradas; data-vivo anima. Só monta quando entra na tela
const olho = window.IntersectionObserver && new IntersectionObserver(l => { for (const x of l) if (x.isIntersecting) { olho.unobserve(x.target); espera.push(x.target); } if (espera.length && !vez) vez = requestAnimationFrame(monteUns); }, { rootMargin: "120px" });
// Montar um boneco custa uns milissegundos: entram poucos por quadro, os que se mexem primeiro, para nenhuma folha engasgar enquanto abre
let espera = [], vez = 0;
const monteUns = () => { const t = performance.now(); espera.sort((a, b) => b.hasAttribute("data-vivo") - a.hasAttribute("data-vivo")); do { const e = espera.shift(); if (e.isConnected) { encaixa(e); if (!calmo.matches) e.firstChild?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, easing: "ease-out" }); } } while (espera.length && performance.now() - t < 5); vez = espera.length ? requestAnimationFrame(monteUns) : 0; };
const encaixa = e => { if (!e.isConnected) return; const n = e.dataset.anim, vivo = e.hasAttribute("data-vivo"), s = document.createElement("span"); s.setAttribute("aria-hidden", "true"); e.replaceChildren(s); e._boneco = monta(s, n, { mini: !e.hasAttribute("data-cheio"), parado: !vivo }); };
T.anima = (raiz = document) => { for (const e of raiz.querySelectorAll("[data-anim]")) if (e._anim !== e.dataset.anim) { e._anim = e.dataset.anim; e._boneco?.fim?.(); olho ? olho.observe(e) : encaixa(e); } };

// ---------- Palco ----------
// const p = T.palco(el, { t, anim, luz, vaga, raiz, pisca }): enche `el` com o papel do treino e o boneco. Ver UI.md
const palcos = new Set();
T.palco = (el, op = {}) => {
  const raiz = op.raiz || el.parentElement; let vaga = op.vaga || null, papel = null, t = null, anim = null, luz = op.luz ?? 1, fila = 0, fechado = false, morno = !!op.morno;
  el.classList.add("pl"); el.setAttribute("aria-hidden", "true"); el.replaceChildren();
  const alvo = () => { const r = el.getBoundingClientRect(); if (!vaga) return { x: 0, y: 0, w: r.width, h: r.height * .94, H: r.height }; const v = vaga.getBoundingClientRect(); return { x: v.left - r.left, y: v.top - r.top, w: v.width, h: v.height, H: r.height }; };
  const mede = c => { const a = alvo(), pr = proporcao(c.nome), h = Math.max(1, Math.min(a.h, a.w / pr)), w = h * pr; Object.assign(c.el.style, { width: w + "px", height: h + "px", left: a.x + (a.w - w) / 2 + "px", top: a.y + a.h - h + "px" }); if (a.H) for (const p of el.children) p.style.setProperty("--piso", ((a.y + a.h) / a.H * 100).toFixed(1) + "%"); };
  const novoPapel = t => { const d = document.createElement("div"); d.className = "pl-papel"; d.dataset.e = eTreino(t); d.innerHTML = '<div class="pl-papel palco"></div><div class="pl-noite"></div><div class="pl-feixes"><i></i><i></i><i></i><b></b></div>'; return d; };
  const poeLuz = () => { const noite = luz !== "festa" && luz < 1; raiz.classList.toggle("noite", noite); if (papel) { papel.classList.toggle("noite", noite); papel.querySelector(".pl-noite").style.opacity = noite ? 1 - .42 * Math.max(0, luz) : 0; papel.querySelector(".pl-feixes").classList.toggle("on", luz === "festa"); } };
  // Troca o boneco: o novo aparece por cima do antigo, que some
  const cena = (nome, { dir = 0, dur } = {}) => { const velhas = [...papel.querySelectorAll(".pl-cena")], d = document.createElement("div"); d.className = "pl-cena"; const c = { el: d, nome }; papel.append(d); mede(c); d._c = c; c.a = monta(d, nome, { parado: op.parado, palido: morno }); anim = nome;
    if (dur) d.style.transitionDuration = dur + "ms"; if (dir && !calmo.matches) { d.style.transform = `translateX(${dir * 42}%)`; } d.offsetWidth; d.classList.add("on"); d.style.transform = "";
    for (const v of velhas) { v._c?.a?.para?.(); v.classList.remove("on"); if (dur) v.style.transitionDuration = dur * .6 + "ms"; if (dir && !calmo.matches) v.style.transform = `translateX(${-dir * 42}%)`; setTimeout(() => { v._c?.a?.fim?.(); v.remove(); }, (dur || 400) + 40); } };
  const ro = window.ResizeObserver ? new ResizeObserver(() => { if (!fechado) p.mede(); }) : null;
  const p = {
    el, get anim() { return anim; }, get t() { return t; }, get boneco() { return papel?.querySelector(".pl-cena:last-child")?._c?.a || null; },
    // troca({ t, anim, dir: 1 | -1 | 0, luz, morno }): outro treino cobre com papel novo; outro exercício desliza; mesma coisa não faz nada
    troca(o = {}) { if (fechado) return p; const nt = o.t ?? t, na = o.anim ?? anim, dir = o.dir || 0, mn = o.morno ?? morno, mudaMorno = mn !== morno, antesNoite = luz !== "festa" && luz < 1; morno = mn; if (o.vaga && o.vaga !== vaga) { vaga = o.vaga; ro?.observe(vaga); } if (o.luz != null) luz = o.luz; const noite = luz !== "festa" && luz < 1;
      raiz.dataset.e = eTreino(nt); barra();
      if (nt !== t || !papel) { const velho = papel, meu = ++fila; t = nt; papel = novoPapel(nt); el.append(papel); poeLuz(); cena(na, {}); const c = papel.querySelector(".pl-cena"); c.style.transition = "none"; c.offsetWidth; c.style.transition = "";
        if (velho) { velho.querySelectorAll(".pl-cena").forEach(v => v._c?.a?.para?.()); const fim = () => { velho.querySelectorAll(".pl-cena").forEach(v => v._c?.a?.fim?.()); velho.remove(); };
          const k = papel.animate(calmo.matches || !dir ? [{ opacity: 0 }, { opacity: 1 }] : [{ transform: `translateX(${dir * 100}%)` }, { transform: "none" }], { duration: calmo.matches ? 120 : 400, easing: SAI }); k.onfinish = k.oncancel = fim; } return p; }
      if (na === anim && noite === antesNoite && mudaMorno) p.boneco?.palido?.(morno); if (na !== anim || noite !== antesNoite) { poeLuz(); cena(na, { dir, dur: noite !== antesNoite ? 600 : 0 }); } else if (o.luz != null) poeLuz(); return p; },
    // luz(1) acesa; luz(0..0.99) baixa, clareando conforme sobe; luz("festa") refletores
    luz(x, nome) { return p.troca({ luz: x, ...(nome ? { anim: nome } : {}) }); },
    // O músculo clareia uma vez: a série foi feita
pulsa() { p.boneco?.clareia?.(); },
    mede(v) { if (v) vaga = v; for (const c of el.querySelectorAll(".pl-cena")) mede(c._c); },
    para() { p.boneco?.para?.(); }, toca() { if (!op.parado) p.boneco?.toca?.(); },
    fim() { if (fechado) return; fechado = true; ro?.disconnect(); palcos.delete(p); for (const c of el.querySelectorAll(".pl-cena")) c._c?.a?.fim?.(); },
  };
  ro?.observe(el); if (vaga) ro?.observe(vaga); palcos.add(p);
  if (op.t || op.anim) p.troca({ t: op.t || "B", anim: op.anim || DE_PE }); return p;
};

// ---------- Cor da barra de cima do aparelho: acompanha o palco ----------
const hex = s => { const m = /^#(..)(..)(..)$/.exec(s.trim()); return m ? m.slice(1).map(x => parseInt(x, 16)) : null; };
const barra = () => requestAnimationFrame(() => { const m = $("app"); if (!m) return; const c = getComputedStyle(m), v = n => hex(c.getPropertyValue(n)), noite = m.classList.contains("noite"), a = m.querySelector(".pl") ? noite ? [v("--n3"), v("--n3")] : [v("--luz"), v("--meio")] : [v("--sup"), v("--sup")]; if (!a[0] || !a[1]) return;
  const cor = "#" + a[0].map((x, i) => Math.round(x * .55 + a[1][i] * .45).toString(16).padStart(2, "0")).join(""); for (const e of document.querySelectorAll("meta[name=theme-color]")) if (e.content !== cor) e.content = cor; });
T.barra = barra; midia("(prefers-color-scheme:dark)").addEventListener("change", barra);

// ---------- Navegação ----------
let atual = null, limpaVelha = null;
const ABAS = ["hoje", "evolucao", "plano"], EMPURRA = ["exercicio", "ficha"];
// T.vai("treino", {...}) troca de tela. A anterior recebe sai() e vira uma cópia muda que sai de cena
// Entre abas: opacidade. Para exercicio e ficha: empurra. Para treino, corrida e fim: funde, e o que tiver .sobe-junto entra de baixo
T.vai = (nome, args = {}) => {
  if (!T.telas[nome]) { console.warn("Tela que não existe:", nome); T.aviso("Esta tela ainda não está pronta"); return; }
  limpaVelha?.(); limpaVelha = null; fechaJa();
  const de = atual, velho = $("app"), y = scrollY, r = velho.getBoundingClientRect(), idos = [...palcos]; try { if (de) T.telas[de]?.sai?.(); } catch (e) { console.error(e); } atual = nome;
  const m = document.createElement("main"), aba = ABAS.includes(nome), nav = $("abas"); m.id = "app"; m.tabIndex = -1; m.className = "tela-" + nome + (aba ? " com-abas" : "");
  const volta = EMPURRA.includes(de) && !EMPURRA.includes(nome), empurra = EMPURRA.includes(nome) && de, seca = aba && ABAS.includes(de);
  if (de) { velho.removeAttribute("id"); velho.onclick = null; velho.inert = true; velho.setAttribute("aria-hidden", "true"); velho.classList.add("fantasma"); Object.assign(velho.style, { top: r.top + "px", left: r.left + "px", width: r.width + "px", height: r.height + "px" }); velho.before(m); } else velho.replaceWith(m);
  nav.classList.toggle("fora", !aba); nav.inert = !aba; nav.classList.remove("no-palco"); delete nav.dataset.e;
  for (const b of nav.querySelectorAll("[data-aba]")) b.dataset.aba === nome ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current");
  try { T.telas[nome].render(m, args); } catch (e) { console.error(e); if (atual === nome) quebrou(m, nome); }
  if ($("app") !== m) return; // a própria tela mandou para outra
  scrollTo(0, 0); barra(); m.focus({ preventScroll: true });
  if (!de) return;
  for (const p of idos) p.para();
  const fim = () => { velho.remove(); for (const p of idos) p.fim(); m.style.zIndex = ""; velho.style.zIndex = ""; }, anda = (e, q, d, c = SAI) => e.animate(q, { duration: d, easing: c });
  let ks; const c = calmo.matches;
  if (c || seca) { m.style.zIndex = 2; ks = [anda(m, [{ opacity: 0 }, { opacity: 1 }], 120, "linear")]; }
  else if (empurra) { m.style.zIndex = 2; ks = [anda(m, [{ transform: "translateX(100%)" }, { transform: "none" }], 360), anda(velho, [{ transform: "none" }, { transform: "translateX(-26%)" }], 360)]; }
  else if (volta) { velho.style.zIndex = 2; ks = [anda(velho, [{ transform: "none" }, { transform: "translateX(100%)" }], 300), anda(m, [{ transform: "translateX(-26%)" }, { transform: "none" }], 300)]; }
  else { m.style.zIndex = 2; ks = [anda(m, [{ opacity: 0 }, { opacity: 1 }], 240)]; for (const e of m.querySelectorAll(".sobe-junto")) anda(e, [{ transform: "translateY(60%)" }, { transform: "none" }], 400); }
  let acabou = false; const uma = () => { if (acabou) return; acabou = true; for (const k of ks) k.cancel(); fim(); if (limpaVelha === uma) limpaVelha = null; }; limpaVelha = uma; ks[0].onfinish = uma; setTimeout(uma, 700); };
const quebrou = (m, nome) => { m.className = ""; m.innerHTML = `<div class="vazio"><h1 class="t-sec">Esta tela não abriu</h1><p>Seus treinos estão guardados.</p><button class="bt">${nome === "hoje" ? "Tentar de novo" : "Voltar ao início"}</button></div>`; m.querySelector("button").onclick = () => nome === "hoje" ? location.reload() : T.vai("hoje"); };
T.tela = () => atual;
// Abas em cima de um palco: T.abas("B") pinta com a tinta do treino e tira o fundo. T.abas() volta ao normal
T.abas = t => { const n = $("abas"); n.classList.toggle("no-palco", !!t); if (t) n.dataset.e = eTreino(t); else delete n.dataset.e; };

// ---------- Folha ----------
// T.folha(html, acoes, aoFechar, { t }) → { fecha(), el, troca(html, dir) }. Fecha arrastando, tocando fora, com Esc ou data-faz="fecha"
// Chamar com outra aberta troca o conteúdo na hora, sem fechar; o aoFechar da anterior não roda
let fo = null, limpaFolha = 0;
const dlg = () => $("folha"), corpo = () => dlg().querySelector(".fl-corpo"), rola = () => dlg().querySelector(".fl-rola");
const esvazia = () => { const d = dlg(); if (d.open) d.close(); d.className = ""; d.replaceChildren(); };
const fechaFolha = (f, ja) => { if (!f || fo !== f) return; fo = null; const d = dlg(), c = corpo(); if (c) c.style.transform = ""; d.querySelector(".fl-veu")?.removeAttribute("style"); d.classList.remove("fl-aberta", "fl-mao", "fl-solta"); d.classList.add("fl-fecha"); clearTimeout(limpaFolha);
  if (ja) esvazia(); else limpaFolha = setTimeout(() => { if (!fo) esvazia(); }, calmo.matches ? 130 : 245); f.aoFechar?.(); };
const fechaJa = () => { if (fo) { fo.aoFechar = null; fechaFolha(fo, true); } };
T.folha = (html, acoes = {}, aoFechar, op = {}) => {
  const d = dlg(), m = $("app"), nova = !d.open; clearTimeout(limpaFolha);
  const e = op.t ? eTreino(op.t) : m?.dataset.e; e ? d.dataset.e = e : delete d.dataset.e; d.classList.toggle("noite", !op.t && !!m?.classList.contains("noite"));
  if (!d.querySelector(".fl-corpo")) { d.innerHTML = '<div class="fl-veu"></div><div class="fl-corpo"><div class="fl-alca"></div><div class="fl-rola"><div class="fl-dentro"></div></div></div>'; }
  const el = d.querySelector(".fl-dentro"), c = corpo(), f = { el, aoFechar, fecha: () => fechaFolha(f), troca(h, dir = 1) { if (fo !== f) return; poe(h, dir); } };
  const poe = (h, dir) => { const antes = c.offsetHeight; el.innerHTML = h; rola().scrollTop = 0; T.anima(el); (el.querySelector("[autofocus],h2") || c).focus?.({ preventScroll: true }); if (dir && !calmo.matches) { el.animate([{ opacity: 0, transform: `translateX(${dir * 28}px)` }, { opacity: 1, transform: "none" }], { duration: 220, easing: SAI }); const dif = c.offsetHeight - antes; if (dif && !d.classList.contains("fl-mao")) c.animate([{ transform: `translateY(${dif}px)` }, { transform: "none" }], { duration: 280, easing: SAI }); } };
  const reabre = fo || d.classList.contains("fl-fecha"); fo = f; el.innerHTML = html; for (const h of el.querySelectorAll("h2")) h.tabIndex = -1; rola().scrollTop = 0; d.classList.remove("fl-fecha", "fl-solta", "fl-mao"); c.style.transform = "";
  T.liga(d, { fecha: f.fecha, ...acoes }); const clique = d.onclick; d.onclick = ev => { if (ev.target.classList?.contains("fl-veu")) return f.fecha(); clique(ev); };
  d.oncancel = ev => { ev.preventDefault(); f.fecha(); }; d.onclose = () => { if (fo === f && !d.open) { fo = null; esvazia(); f.aoFechar?.(); } };
  if (nova) { T.anim?.segura?.(400); c.style.visibility = "hidden"; d.showModal(); c.style.visibility = ""; d.scrollTop = 0; c.getBoundingClientRect(); } // escondida, ela não recebe o foco; com foco fora da tela, o navegador rolava a folha até o meio e a subida sumia
  else if (reabre && !calmo.matches) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: SAI });
  d.classList.add("fl-aberta"); T.anima(el); const foca = () => { if (fo === f && !el.contains(document.activeElement)) el.querySelector("h2")?.focus({ preventScroll: true }); }; nova ? setTimeout(foca, 420) : foca(); return f; };
T.folhaAberta = () => !!fo;
// Arrastar para fechar: segue o dedo 1:1; fecha pela distância ou pela velocidade
{ let y0 = 0, x0 = 0, dy = 0, v = 0, ty = 0, tt = 0, modo = null;
  const desce = (y, x, alvo) => { if (!fo || alvo.closest?.("input,textarea,select,[data-nao-arrasta]")) { modo = null; return; } y0 = ty = y; x0 = x; tt = performance.now(); dy = v = 0; modo = "espera"; };
  const anda = (y, x, ev) => { if (!modo || !fo) return; const c = corpo(), n = performance.now(); if (modo === "espera") { const a = y - y0; if (Math.abs(a) < 6 && Math.abs(x - x0) < 6) return; if (a > 0 && a > Math.abs(x - x0) && rola().scrollTop <= 0) { modo = "puxa"; y0 = y; dlg().classList.add("fl-mao"); } else { modo = null; return; } }
    ev.cancelable && ev.preventDefault(); if (n > tt) v = v * .4 + (y - ty) / (n - tt) * .6; ty = y; tt = n; dy = y - y0; const t = dy > 0 ? dy : dy / 5; c.style.transform = `translateY(${t}px)`; dlg().querySelector(".fl-veu").style.opacity = .45 * (1 - Math.min(1, Math.max(0, dy) / c.offsetHeight)); };
  const larga = () => { if (modo !== "puxa") { modo = null; return; } modo = null; const d = dlg(), c = corpo(), parado = performance.now() - tt > 90; d.classList.remove("fl-mao"); if (!fo) return; c.offsetWidth; if (dy > c.offsetHeight * .36 || (v > .5 && !parado && dy > 12)) return fechaFolha(fo); d.classList.add("fl-solta"); c.style.transform = ""; d.querySelector(".fl-veu").style.opacity = ""; };
  const { addEventListener } = window;
  addEventListener("touchstart", e => { if (e.touches.length === 1 && e.target.closest?.(".fl-corpo")) desce(e.touches[0].clientY, e.touches[0].clientX, e.target); else modo = null; }, { passive: true });
  addEventListener("touchmove", e => { if (modo) anda(e.touches[0].clientY, e.touches[0].clientX, e); }, { passive: false }); addEventListener("touchend", larga); addEventListener("touchcancel", larga);
  addEventListener("mousedown", e => { if (e.target.closest?.(".fl-alca")) desce(e.clientY, e.clientX, e.target); }); addEventListener("mousemove", e => { if (modo && e.buttons) anda(e.clientY, e.clientX, e); }); addEventListener("mouseup", larga); }

// ---------- Número que rola ----------
// T.numero(el, "72,5", { dir }): o antigo sobe e some, o novo vem de baixo; diminuindo, o contrário. Pode ser chamado em seguida
const valor = s => parseFloat(String(s).replace(/\./g, "").replace(",", "."));
T.numero = (el, txt, { dir } = {}) => { txt = String(txt); let a = el.querySelector(":scope>.nr>[data-n]"); if (!a) { const era = el.textContent; el.innerHTML = '<span class="nr"><span data-n></span></span>'; a = el.querySelector("[data-n]"); a.textContent = era; } if (a.textContent === txt) return; const era = a.textContent, d = dir ?? (valor(txt) < valor(era) ? -1 : 1), nr = a.parentNode; a.textContent = txt;
  for (const g of nr.querySelectorAll("[data-g]")) g.remove(); if (calmo.matches || !era || document.hidden) return; const g = document.createElement("span"); g.dataset.g = ""; g.setAttribute("aria-hidden", "true"); g.textContent = era; nr.append(g); for (const k of a.getAnimations()) k.cancel();
  g.animate([{ transform: "none", opacity: 1 }, { transform: `translateY(${-12 * d}px)`, opacity: 0 }], { duration: 160, easing: SAI, fill: "forwards" }).onfinish = () => g.remove(); a.animate([{ transform: `translateY(${14 * d}px)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 220, easing: SAI }); };
// Entrada com função: T.entra(el, { y, x, mola, dur, espera }). Não faz nada com movimento reduzido
T.entra = (el, { y = 16, x = 0, mola = false, dur = 360, espera = 0 } = {}) => { if (el && !calmo.matches) return el.animate([{ opacity: 0, transform: `translate(${x}px,${y}px)` }, { opacity: 1, transform: "none" }], { duration: dur, delay: espera, easing: mola ? MOLA : SAI, fill: "backwards" }); };

let ta; T.aviso = txt => { const a = $("aviso"); a.textContent = txt; a.classList.toggle("alto", !!$("abas")?.classList.contains("fora") || T.tela() === "hoje"); const e = $("app")?.dataset.e; e ? a.dataset.e = e : delete a.dataset.e; a.classList.add("on"); clearTimeout(ta); ta = setTimeout(() => a.classList.remove("on"), 2600); };

// ---------- Datas e números ----------
T.hoje = (d = new Date()) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
T.data2 = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
T.dias = (a, b) => Math.round((T.data2(b) - T.data2(a)) / 864e5); // dias de a até b
T.quando = (s, hoje = T.hoje()) => { const n = T.dias(s, hoje); return n === 0 ? "hoje" : n === 1 ? "ontem" : n > 1 && n < 7 ? "há " + n + " dias" : T.data2(s).toLocaleDateString("pt-BR", { day: "numeric", month: "short" }).replace(".", ""); };
T.dataLonga = d => { const x = T.data2(d).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" }).replace("-feira", ""); return x[0].toUpperCase() + x.slice(1); };
T.br = (v, c = 1) => Number(v).toLocaleString("pt-BR", { maximumFractionDigits: c });
T.num = v => { const x = parseFloat(String(v).replace(",", ".")); return Number.isFinite(x) ? x : null; };
T.tempo = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), r = String(s % 60).padStart(2, "0"); return h ? h + ":" + String(m).padStart(2, "0") + ":" + r : m + ":" + r; };
T.pace = kmh => T.tempo(Math.round(3600 / kmh / 5) * 5) + "/km";
T.kg = (kg, nome) => { const inv = nome && T.regras?.inverso?.(nome); return kg == null ? (nome && T.regras?.ex?.(nome)?.tipo === "corpo" ? "peso do corpo" : "sem carga") : inv ? (kg ? T.br(kg, 2) + " kg de ajuda" : "sem ajuda") : T.br(kg, 2) + " kg"; };

// ---------- Som: T.som.acorda() dentro de um toque; T.som.toca("fim" | "troca" | "conta" | "feito" | "festa"). Só soa com o app na tela ----------
let ac; const nota = (f, t, d = .16, v = .35) => { const o = ac.createOscillator(), g = ac.createGain(), z = ac.currentTime + t; o.frequency.value = f; o.connect(g); g.connect(ac.destination); g.gain.setValueAtTime(0, z); g.gain.linearRampToValueAtTime(v, z + .01); g.gain.exponentialRampToValueAtTime(.001, z + d); o.start(z); o.stop(z + d + .02); };
T.som = { acorda() { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== "running") ac.resume().catch(() => {}); return ac; } catch {} },
  toca(q) { try { if (!ac || ac.state !== "running") return; if (q === "conta") nota(660, 0, .09, .2); else if (q === "feito") nota(988, 0, .1, .16); else if (q === "troca") { nota(880, 0); nota(1175, .18, .25); } else if (q === "festa") { nota(784, 0, .2); nota(988, .14, .2); nota(1175, .28, .2); nota(1568, .42, .5); } else { nota(880, 0); nota(880, .22); nota(1318, .44, .4); } } catch {} } };
// Tela acesa durante treino e corrida: T.acesa(true | false)
let trava, quer = false; T.acesa = async on => { quer = on; try { if (on && !trava) { const t = await navigator.wakeLock.request("screen"); if (!quer || trava) return void t.release(); trava = t; t.onrelease = () => { if (trava === t) trava = null; }; } else if (!on && trava) { await trava.release(); trava = null; } } catch {} };
document.addEventListener("visibilitychange", () => { if (!document.hidden && quer) T.acesa(true); });
}
// Com a tela rolada, um véu cobre a faixa do relógio do iPhone
addEventListener("scroll", () => document.body.classList.toggle("rolou", scrollY > 6), { passive: true });
