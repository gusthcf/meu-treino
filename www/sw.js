// Guarda o app no aparelho para abrir sem internet. VERSAO muda a cada envio (o GitHub troca o texto)
const VERSAO = "local", C = "meutreino-" + VERSAO;
const lista = (pasta, fim, nomes) => nomes.split(" ").map(x => pasta + x + fim);
const ARQ = ["./", "index.html", "manifest.webmanifest", "fontes/archivo.woff2", "icones/m180.png", "icones/m192.png", "img/ela.webp", "img/ele.webp", ...lista("css/", ".css", "app hoje treino correr inicio resumo evolucao plano ficha semana"),
  ...lista("js/", ".js", "data dicas ui store grafico semana hoje treino mobilidade voz voz-f voz-m correr inicio resumo evolucao plano ficha capacitor plataforma"), ...lista("js/anim/", ".js", "motor especiais ex-a ex-b ex-c ex-d ex-e piso mob esqueleto gl4 acerto desvio apoio cena figura medidas")];
// O corpo do boneco tem 3 MB e só um dos dois é usado: a página avisa qual, e ele fica guardado. Na versão nova, aproveita o que já está
// no aparelho. Mudou o arquivo, muda o número no nome, aqui e em figura.js
const PESADO = ["js/anim/corpo-2.js", "js/anim/corpof-2.js"], tipo = u => /corpof?-/.exec(u)?.[0];
const herda = async c => { const tem = []; for (const k of await caches.keys()) if (k !== C && k.startsWith("meutreino-")) for (const r of await (await caches.open(k)).keys()) if (tipo(r.url)) tem.push(tipo(r.url));
  for (const u of PESADO) { if (!tem.includes(tipo(u))) continue; const ja = await caches.match(u); if (ja) await c.put(u, ja); else await c.add(u); } };
addEventListener("install", e => e.waitUntil(caches.open(C).then(c => c.addAll(ARQ.map(u => new Request(u, { cache: "reload" }))).then(() => herda(c))).then(() => skipWaiting())));
addEventListener("message", e => { const u = e.data?.guarda; if (PESADO.includes(u)) e.waitUntil(caches.open(C).then(async c => await c.match(u) || c.add(u)).catch(() => {})); });
addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("meutreino-") && k !== C).map(k => caches.delete(k)))).then(() => clients.claim())));
addEventListener("fetch", e => { if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return; e.respondWith(caches.open(C).then(async c => await c.match(e.request, { ignoreSearch: true }) || fetch(e.request).catch(r => e.request.mode === "navigate" ? c.match("index.html") : Response.error()))); });
