// A voz que guia a corrida: frases já gravadas em português do Brasil, que tocam sem internet. As gravações ficam em js/voz-f.js e js/voz-m.js
// (T.vozes[nome] = { n: { frase: [início, tamanho] }, b: mp3 em base64 }) e só entram na memória quando a voz é usada
window.T = window.T || {};
{
const VOZES = [["f", "Feminina"], ["m", "Masculina"]], pronto = {}, bytes = {}; let tocando = [], vez = 0;
const qual = () => { const v = T.store.estado.visto?.vozQual; return v === "m" ? "m" : "f"; };
const carrega = v => pronto[v] ||= new Promise((ok, erro) => { T.vozes ||= {}; if (T.vozes[v]) return ok(T.vozes[v]); const s = document.createElement("script"); s.src = "js/voz-" + v + ".js"; s.onload = () => T.vozes[v] ? ok(T.vozes[v]) : erro(); s.onerror = () => { delete pronto[v]; s.remove(); erro(); }; document.head.append(s); })
  .then(x => { const t = atob(x.b), b = bytes[v] = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) b[i] = t.charCodeAt(i); x.b = ""; x.som = {}; return x; });
// Cada frase é aberta uma vez e fica pronta para as próximas
const abre = (x, v, k, ac) => x.som[k] ||= new Promise((ok, erro) => { const p = x.n[k]; if (!p) return erro(); const r = ac.decodeAudioData(bytes[v].slice(p[0], p[0] + p[1]).buffer, ok, erro); r?.catch?.(erro); });
const cala = () => { vez++; for (const s of tocando) try { s.stop(); } catch {} tocando = []; };
// fala(["leve60", "v6.5"], espera em segundos): uma depois da outra. Se algo faltar, fica só o bipe
const fala = async (ks, espera = 0, v = qual()) => { cala(); const minha = vez, ac = T.som.acorda(); if (!ac) return false; try { const t0 = performance.now(), x = await carrega(v), sons = await Promise.all(ks.filter(Boolean).map(k => abre(x, v, k, ac))); if (ac.state !== "running") await Promise.race([ac.resume(), new Promise(r => setTimeout(r, 800))]); if (minha !== vez || ac.state !== "running") return false;
  let t = ac.currentTime + Math.max(.02, espera - (performance.now() - t0) / 1000); for (const b of sons) { const s = ac.createBufferSource(); s.buffer = b; s.connect(ac.destination); s.start(t); t += b.duration + .06; tocando.push(s); } return true; } catch { return false; } };
T.voz = { VOZES, qual, fala, cala, prepara: () => carrega(qual()).catch(() => {}), escolhe: v => T.store.muda(e => { e.visto = { ...e.visto, vozQual: v }; }),
  tem: () => !!(window.AudioContext || window.webkitAudioContext), exemplo: v => fala(["leve60", "v6.5"], 0, v) };
}
