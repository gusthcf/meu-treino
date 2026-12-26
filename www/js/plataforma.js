// O que muda quando o app está instalado: avisos com a tela bloqueada, vibração e cópia automática (app nativo); uso sem internet (Tela de Início)
{
const cap = window.Capacitor, nativo = !!cap?.isNativePlatform?.(), P = n => window.capacitorExports.registerPlugin(n), quieto = p => p?.catch?.(() => {});
T.copia = async () => { const nome = "meu-treino-" + T.hoje() + ".json", arq = new File([T.store.copia()], nome, { type: "application/json" });
  try { if (navigator.canShare?.({ files: [arq] })) return await navigator.share({ files: [arq] }); } catch (e) { if (e?.name === "AbortError") return; }
  const a = document.createElement("a"), u = URL.createObjectURL(arq); a.href = u; a.download = nome; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5e3); };
if (nativo) {
  const Av = P("LocalNotifications"), Vi = P("Haptics"), Me = P("Preferences"), CH = "meutreino.copia";
  // Avisos do descanso e da troca de trecho. O iPhone guarda até 64 marcados; uso 50
  const lista = () => { const c = T.store.estado.cur, ag = Date.now(), l = []; if (!c) return l; const mais = (ate, title, body) => { if (ate > ag + 500 && l.length < 50) l.push({ id: l.length + 1, title, body, schedule: { at: new Date(ate) } }); };
    if (c.desc) { const x = c.ex?.[c.desc.prox?.i]; mais(c.desc.ate, "Descanso acabou", x ? "Próxima série: " + x.n : "Volte para a próxima série"); }
    const r = c.run; if (r?.base && !r.livre && !r.pausa && !r.acabou) { const s = T.data.corrida(c.t, r.wk).segs; let fim = r.base;
      for (let i = r.i || 0; i < s.length && s[i].s !== null; i++) { fim += s[i].s * 1e3; const d = s[i + 1]; mais(fim, d ? d.n : "Corrida concluída", d ? (d.s === null ? "" : d.s >= 60 ? T.br(d.s / 60) + " min, " : d.s + " s, ") + T.br(d.kmh) + " km/h" : "Caminhe uns 5 minutos e abra o app para salvar"); } }
    return l; };
  let marcados = 0, chave = "", rel, pediu = false;
  const marca = async () => { const l = lista(), k = JSON.stringify(l.map(n => [n.title, n.body, +n.schedule.at])); if (k === chave) return; chave = k;
    try { if (marcados) { const n = marcados; marcados = 0; await Av.cancel({ notifications: Array.from({ length: n }, (_, i) => ({ id: i + 1 })) }); }
      if (!l.length) return; if (!pediu) { pediu = true; await Av.requestPermissions(); } marcados = l.length; await Av.schedule({ notifications: l }); } catch (e) { console.warn("Avisos:", e?.message || e); } };
  const depois = () => { clearTimeout(rel); rel = setTimeout(() => { fila = fila.then(marca).then(() => Me.set({ key: CH, value: T.store.copia() })).catch(() => {}); }, 200); };
  let fila = Promise.resolve();
  for (const f of T.store.ESCRITAS || ["muda", "grava", "apagaLog", "gravaMed", "apagaMed"]) { if (!T.store[f]) continue; const era = T.store[f].bind(T.store); T.store[f] = (...a) => { const r = era(...a); depois(); return r; }; }
  // Se o iPhone limpar a memória da página, a cópia nativa devolve tudo
  if (!localStorage.getItem("meutreino.v1")) Me.get({ key: CH }).then(({ value }) => { const x = value && T.store.confere(value); if (x && (x.estado.upd || Object.keys(x.log).length)) T.store.restaura(x); }).catch(() => {});
  const toca = T.som.toca; T.som.toca = q => { toca(q); quieto(q === "conta" ? Vi.impact({ style: "LIGHT" }) : Vi.notification({ type: "SUCCESS" })); };
  document.addEventListener("click", e => { if (e.target.closest?.("[data-faz=ok]")) quieto(Vi.impact({ style: "MEDIUM" })); }, true);
} else { quieto(navigator.storage?.persist?.()); if ("serviceWorker" in navigator && location.protocol !== "file:") { quieto(navigator.serviceWorker.register("sw.js"));
    // Versão nova baixada logo ao abrir: recarrega uma vez, se não houver treino aberto nem folha na tela. Depois disso, fica para a próxima abertura
    if (navigator.serviceWorker.controller) { const abriu = Date.now(); let foi = false; navigator.serviceWorker.addEventListener("controllerchange", () => { if (foi || T.store.estado.cur || T.folhaAberta?.() || T.tela?.() === "ficha" || Date.now() - abriu > 15e3) return; foi = true; location.reload(); }); } } }
}
