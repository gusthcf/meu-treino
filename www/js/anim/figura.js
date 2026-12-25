// O boneco 3D no lugar do desenho antigo. Mesma interface: T.anim.monta(elemento, nome, { mini, parado, cor, velocidade, palido })
// Um só desenhista WebGL para a tela toda. O boneco grande que está se mexendo ("dono") mostra o canvas do desenhista direto, sem cópia;
// miniaturas e bonecos parados recebem uma cópia no canvas deles.
// O corpo (corpo-2.js, dele, ou corpof-2.js, dela; 3 MB) entra depois da primeira tela, assim que se sabe quem treina. Sem WebGL 2 ou sem o arquivo, volta o desenho antigo.
{
const antigo = T.anim.monta, { soma, pt } = T.anim._, max = Math.max, min = Math.min, CORPOS = { h: "js/anim/corpo-2.js", m: "js/anim/corpof-2.js" };
const calmo = matchMedia("(prefers-reduced-motion: reduce)"), folha = document.getElementById("folha"), lin = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2), PANO = lin("#16191b");
let estado = "espera", G = null, cv = null, dono = null, d = null, raf = 0, quieto = 0; const vivos = new Set(), cenas = {}, molde = {};
// O músculo trabalhado pulsa: acende e apaga devagar, igual em todos os bonecos da tela. Parado ou com menos movimento, fica aceso
const PULSO = 1500, pulso = () => .5 + .5 * Math.cos(performance.now() / PULSO * 2 * Math.PI);
const cena = nome => cenas[nome] ||= T.cena3(nome, d, "#5b9bea");
// ── Desenhista ──
const liga = () => { cv = document.createElement("canvas"); const meu = cv; cv.addEventListener("webglcontextlost", e => { e.preventDefault(); if (cv !== meu) return; G = null; if (dono) { const a = dono; dono = null; a._larga(); } setTimeout(() => { repinta(); acorda(); }, 60); }); G = GL4(d, 16, 16, cv); }; // o iPhone recolhe o desenhista com o app no fundo: na volta, faz outro
const solta = () => { const a = dono; if (!a) return; dono = null; a._larga(); a._refaz(); }; // o dono fica com uma foto e devolve o canvas
const desenha = (a, ctx, W, H, op) => { if (!G) liga(); if (dono === a) { if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } G.desenha(op, W, H); return; }
  if (dono && !dono._ativa()) solta(); if (cv.width < W || cv.height < H) { cv.width = max(cv.width, W); cv.height = max(cv.height, H); } G.desenha(op, W, H); ctx.drawImage(cv, 0, cv.height - H, W, H, 0, 0, W, H); dono?._refaz(); };
// ── Relógio único ──
const passo = t => { raf = 0; let algum = false; if (t < quieto) { raf = requestAnimationFrame(passo); return; } for (const a of vivos) if (a._ativa()) { algum = true; a._anda(t); } if (algum) raf = requestAnimationFrame(passo); }, acorda = () => { if (!raf && estado === "pronto") raf = requestAnimationFrame(passo); }, repinta = () => { for (const a of vivos) a._tema(); };
document.addEventListener("visibilitychange", () => { if (!document.hidden) { repinta(); acorda(); } }); folha?.addEventListener("close", acorda);
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", repinta); calmo.addEventListener("change", () => { repinta(); acorda(); });
new MutationObserver(repinta).observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme", "data-tema"] });
// Instante em que a pose x (0 = começo, 1 = fim do movimento) aparece
const instante = (E, x) => { if (E.ciclo) return 0; const n = E.P.length - 1; let t = 0; for (const [a, b, dur, pausa] of E.seq) { if (b === "fim" || b === n) return x >= 1 ? t + dur + pausa * .5 : t + dur * x; t += dur + pausa; } return 0; };
const monta3 = (el, nome, { mini = false, parado = false, cor, velocidade = 1, palido = false } = {}) => {
  const tela = document.createElement("canvas"), ctx = tela.getContext("2d"), pequeno = mini; tela.setAttribute("role", "img"); tela.setAttribute("aria-label", "Execução: " + nome);
  // fora das miniaturas o canvas passa um pouco do lugar, para a sombra não terminar num corte
  let SX = 0, SY = 0; tela.style.cssText = pequeno ? "display:block;width:100%;height:100%" : "position:absolute;max-width:none;pointer-events:none"; const volta = el.closest(".pl,.mini") || el.parentElement; if (!pequeno && getComputedStyle(el).position === "static") el.style.position = "relative"; el.replaceChildren(tela);
  let K = null, q0 = null, tons = null, t = 0, antes = 0, toca = !parado, fixo = parado ? 1 : null, visto = false, w = 0, h = 0, nitidez = 1, flash = 0, reserva = null, pintou = false, soma1 = 0, n1 = 0, lento = 0, ultimo = 0, chega = false;
  const cores = () => { const st = getComputedStyle(el), v = k => { const x = st.getPropertyValue(k).trim(); return /^#[0-9a-f]{6}$/i.test(x) ? x : null; }; return { peso: v("--anim-disco") || "#5b9bea", musc: lin(cor || v("--anim-musculo") || "#d2231a") }; };
  const enquadra = () => { const V = K.vista; if (!pequeno) return { centro: K.centro, hw: K.caixa[0], hh: K.caixa[1], raio: K.raio }; const c = K.E.caixaMini, x = (c[0] + c[2]) / 2 - pt(K.centro, V.r), y = -(c[1] + c[3]) / 2 - pt(K.centro, V.u); return { centro: soma(soma(K.centro, V.r, x), V.u, y), hw: (c[2] - c[0]) / 2 + 3, hh: (c[3] - c[1]) / 2 + 3, raio: K.raio + Math.hypot(x, y) }; };
  const quadro = q => { const W = tela.width, H = tela.height, m = max(q0.hw / (W / (1 + 2 * SX)), q0.hh / (H / (1 + 2 * SY))), f = palido ? .22 : 1, b = tons.musc.map((x, i) => x + ([1, .42, .22][i] - x) * .6 * flash);
    desenha(a, ctx, W, H, { B: q.B, mao: q.mao, vista: K.vista, centro: q0.centro, meia: [m * W, m * H], raio: q0.raio, itens: q.itens, faixa: lin(tons.peso), musc: b, pano: PANO, forca: min(1, (toca && fixo == null && !calmo.matches ? .16 + .84 * pulso() : 1) * f + .3 * flash), musculos: K.musculos, lado: K.lado, deitado: K.deitado }); };
  const esperou = estado !== "pronto", pinta = () => { if (estado !== "pronto" || !w || !h || !tela.isConnected) return; if (!K) { K = cena(nome); q0 = enquadra(); } tons ||= cores(); K.pinta(tons.peso);
    if (dono === a && calmo.matches) solta(); try { if (dono !== a) ctx.clearRect(0, 0, tela.width, tela.height); const E = K.E;
      if (calmo.matches && fixo == null && !pequeno) { ctx.globalAlpha = .35; quadro(K.noTempo(E.ciclo ? E.total / 2 : instante(E, 1))); ctx.globalAlpha = 1; quadro(K.noTempo(0)); } // sem movimento: o começo cheio e o fim a 35%
      else quadro(K.noTempo(fixo != null || calmo.matches ? instante(E, fixo ?? 1) : t));
      if (!pintou) { pintou = true; if (esperou && !calmo.matches) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: "ease-out" }); }
    } catch (e) { console.warn("Boneco 3D:", nome, e); if (estado === "pronto") falha(); } };
  const mede = () => { const r = { width: el.clientWidth, height: el.clientHeight }, p = min(pequeno ? 3 : 2.5, devicePixelRatio || 1) * nitidez; w = r.width; h = r.height || r.width; if (!pequeno && w) { SX = max(.12, min(1.2, (volta.clientWidth - w) / 2 / w)); SY = .09; Object.assign(tela.style, { left: -SX * 100 + "%", top: -SY * 100 + "%", width: 100 + SX * 200 + "%", height: 100 + SY * 200 + "%" }); if (dono === a) { cv.style.cssText = tela.style.cssText; cv.style.visibility = ""; } } const W = Math.round(w * (1 + 2 * SX) * p), H = Math.round(h * (1 + 2 * SY) * p); if (W && H && (W !== tela.width || H !== tela.height)) { tela.width = W; tela.height = H; } pinta(); };
  // Aparelho lento: menos pontos. Se não adiantar (economia de bateria trava em 30 quadros), volta à nitidez cheia e não mexe mais
  const ritmo = dt => { if (chega || pequeno || dt > 300) return; soma1 += dt; n1++; if (soma1 < 1000) return; const f = n1 / soma1 * 1000; soma1 = n1 = 0; if (ultimo) { if (f < ultimo * 1.12) { nitidez = 1; chega = true; mede(); ultimo = 0; return; } ultimo = 0; } if (f < 42) { if (++lento > 1) { lento = 0; if (nitidez > .5) { ultimo = f; nitidez *= .75; mede(); } else chega = true; } } else lento = 0; };
  const a = {
    _ativa: () => !reserva && estado === "pronto" && toca && visto && !calmo.matches && !document.hidden && tela.isConnected && !(folha?.open && !folha.contains(tela)),
    _tema: () => { if (reserva) return; if (!tela.isConnected) { if (pintou) a.fim(); return; } tons = null; if (visto || pintou) pinta(); }, _volta2D: () => { if (reserva || !tela.isConnected) return; if (dono === a) { dono = null; a._larga(); } io.disconnect(); ro.disconnect(); vivos.delete(a); reserva = antigo(el, nome, { mini, parado: !toca, cor, velocidade, palido }); },
    _larga: () => { cv?.remove(); tela.style.visibility = ""; }, _refaz: () => pinta(),
    _anda: agora => { if (!pequeno && dono !== a && G && !dono?._ativa()) { solta(); dono = a; cv.style.cssText = tela.style.cssText; tela.after(cv); tela.style.visibility = "hidden"; }  const dt = antes ? agora - antes : 0; t += min(.05, dt / 1000) * velocidade; antes = agora; pinta(); if (dt) ritmo(dt); },
    para() { reserva?.para(); toca = false; }, toca() { reserva?.toca(); toca = true; fixo = null; antes = 0; pinta(); acorda(); },
    fase(x) { reserva?.fase(x); toca = false; fixo = max(0, min(1, x)); pinta(); }, tempo(s) { reserva?.tempo(s); toca = false; fixo = null; t = s; pinta(); }, get total() { return T.anim._.prepara(nome).total; }, tocando: () => toca,
    clareia() { if (reserva) return reserva.clareia(); if (calmo.matches) return; const i = performance.now(), f = n => { const x = (n - i) / 360; flash = x < 1 ? Math.sin(Math.PI * max(0, x)) : 0; if (!a._ativa()) pinta(); if (x < 1 && tela.isConnected) requestAnimationFrame(f); }; requestAnimationFrame(f); }, // o músculo clareia uma vez (série concluída)
    palido(x) { reserva?.palido(x); palido = x; pinta(); }, velocidade(x) { reserva?.velocidade(x); velocidade = x; },
    fim() { if (dono === a) { dono = null; a._larga(); } reserva?.fim(); io.disconnect(); ro.disconnect(); vivos.delete(a); tela.width = tela.height = 0; tela.remove(); },
  };
  const io = new IntersectionObserver(l => { visto = l[l.length - 1].isIntersecting; antes = 0; if (visto) { if (!pintou) pinta(); acorda(); } }), ro = new ResizeObserver(mede); vivos.add(a); io.observe(tela); ro.observe(el); mede(); return a;
};
const falha = () => { if (estado === "antigo") return; estado = "antigo"; for (const a of [...vivos]) a._volta2D(); };
// ── Entrada do corpo: depois da primeira tela ──
let quem = null; const deQuem = () => T.store?.estado?.sexo === "m" ? "m" : "h";
const carrega = q => { quem = q; const s = document.createElement("script"); s.src = CORPOS[q]; s.onerror = falha; s.onload = async () => { try { d = CORPO.real; if (d.ombro) { T.anim._.O.ombro = d.ombro; T.anim.define({}); } navigator.serviceWorker?.ready.then(r => r.active?.postMessage({ guarda: CORPOS[q] })).catch(() => {}); d.im = {}; await Promise.all(Object.entries(d.tex).map(async ([c, u]) => { const i = new Image(); i.src = u; await i.decode(); d.im[c] = i; })); d.tex = null; liga(); estado = "pronto"; const fila = [...vivos], um = () => { const i = performance.now(); while (fila.length && performance.now() - i < 8) { const a = fila.shift(); a._tema(); a._pronto?.(); } fila.length ? requestAnimationFrame(um) : acorda(); }; for (const f of T.anim.aoAbrir) f(); um(); } catch (e) { console.warn("Boneco 3D:", e); falha(); } }; document.head.append(s); };
if (!window.WebGL2RenderingContext) estado = "antigo"; else requestAnimationFrame(() => setTimeout(() => { const e = T.store?.estado; if (!quem && (!e || e.sexo || e.comecou || e.tot)) carrega(deQuem()); T.store?.ouve?.(q => { if (q === "dados" && quem && quem !== deQuem()) location.reload(); }); }, 30));
T.anim.monta = (el, nome, op = {}) => estado === "antigo" || !T.anim.tem(nome) ? antigo(el, nome, op) : monta3(el, nome, op);
{ const segura = T.anim.segura, larg = T.anim.proporcao; T.anim.segura = ms => { segura(ms); quieto = performance.now() + ms; }; T.anim.aoAbrir = []; T.anim.proporcao = nome => { if (estado === "antigo") return larg(nome); const m = T.anim.MEDIDAS?.[nome]; return m || (d && estado === "pronto" ? cena(nome).caixa[0] / cena(nome).caixa[1] : larg(nome)); }; T.anim.estado = () => estado; T.anim.corpo = q => { if (estado === "antigo" || quem === q) return; if (!quem) return carrega(q); T.store.muda(e => { e.sexo = q; }); location.reload(); }; /* mudou de ideia: recomeça com o outro corpo */ T.anim.cena = cena; }
}
