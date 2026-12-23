// Guarda o app no aparelho para abrir sem internet. VERSAO muda a cada envio (o GitHub troca o texto)
const VERSAO = "local", C = "meutreino-" + VERSAO;
const lista = (pasta, fim, nomes) => nomes.split(" ").map(x => pasta + x + fim);
const ARQ = ["./", "index.html", "manifest.webmanifest", "fontes/gabarito.woff2", "icones/m180.png", "icones/m192.png", ...lista("css/", ".css", "app hoje treino correr inicio resumo evolucao plano ficha semana"),
  ...lista("js/", ".js", "data dicas ui store grafico semana hoje treino voz voz-f voz-m correr inicio resumo evolucao plano ficha capacitor plataforma"), ...lista("js/anim/", ".js", "motor especiais ex-a ex-b ex-c ex-d mob")];
addEventListener("install", e => e.waitUntil(caches.open(C).then(c => c.addAll(ARQ.map(u => new Request(u, { cache: "reload" })))).then(() => skipWaiting())));
addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("meutreino-") && k !== C).map(k => caches.delete(k)))).then(() => clients.claim())));
addEventListener("fetch", e => { if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return; e.respondWith(caches.open(C).then(async c => await c.match(e.request, { ignoreSearch: true }) || fetch(e.request).catch(() => c.match("index.html")))); });
