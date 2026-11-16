const CACHE_PREFIX = "mcm-aceites-offline-";
const CACHE_VERSION = `${CACHE_PREFIX}v8`;
const APP_SHELL = ["/solicitacoes", "/favicon.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then(async (cache) => {
      for (const url of APP_SHELL) {
        try {
          await cache.add(url);
        } catch {
          // O shell também será preenchido dinamicamente no primeiro acesso online.
        }
      }
    }),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_VERSION)
          .map((key) => caches.delete(key)),
      ),
    ),
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    // A verificação pública do QR nunca usa cache: seu status precisa vir do servidor.
    if (url.pathname.startsWith("/verificar-documento")) {
      event.respondWith(fetch(request));
      return;
    }

    const ehSolicitacoes = url.pathname.startsWith("/solicitacoes");
    const ehRetiradas = url.pathname.startsWith("/retiradas");
    if (!ehSolicitacoes && !ehRetiradas) return;

    const fallback = "/solicitacoes";
    event.respondWith(
      fetch(request)
        .then(async (response) => {
          if (response.ok) {
            const cache = await caches.open(CACHE_VERSION);
            await cache.put(request, response.clone());
            await cache.put(fallback, response.clone());
          }
          return response;
        })
        .catch(async () => {
          const cache = await caches.open(CACHE_VERSION);
          return (
            (await cache.match(request)) ||
            (await cache.match(fallback)) ||
            new Response(
              "Aplicação indisponível offline. Abra Solicitações online pelo menos uma vez antes de sair da área com conexão.",
              { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } },
            )
          );
        }),
    );
    return;
  }

  // Scripts e estilos precisam priorizar a rede para evitar executar uma versão
  // antiga da aplicação após deploy/atualização.
  if (["script", "style"].includes(request.destination)) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const clone = response.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put(request, clone));
          }
          return response;
        })
        .catch(() => caches.match(request)),
    );
    return;
  }

  if (["image", "font"].includes(request.destination)) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (response.ok) {
            const clone = response.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put(request, clone));
          }
          return response;
        });
      }),
    );
  }
});
