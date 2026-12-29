const CACHE_PREFIX = "jovix-pwa-";
const STATIC_CACHE = `${CACHE_PREFIX}static-v2`;

const PRECACHE_ASSETS = [
  "/icons/icon-192x192.png",
  "/icons/icon-512x512.png",
  "/icons/icon-maskable-192x192.png",
  "/icons/icon-maskable-512x512.png",
  "/favicon.ico",
];

const OFFLINE_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="theme-color" content="#F7F5F0" />
  <title>Offline — Jovix AI</title>
  <style>
    :root {
      color-scheme: light;
    }
    * {
      box-sizing: border-box;
    }
    body {
      margin: 0;
      min-height: 100dvh;
      display: grid;
      place-items: center;
      padding: 24px;
      background-color: #F7F5F0;
      color: #18221E;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    main {
      width: 100%;
      max-width: 420px;
      background: #FFFFFF;
      border: 1px solid #E5E0D5;
      border-radius: 16px;
      padding: 32px 24px;
      text-align: center;
    }
    img {
      width: 56px;
      height: 56px;
      border-radius: 12px;
      margin-bottom: 16px;
    }
    h1 {
      margin: 0 0 8px;
      font-size: 1.25rem;
      line-height: 1.3;
      letter-spacing: -0.02em;
    }
    p {
      margin: 0 0 24px;
      font-size: 0.9375rem;
      line-height: 1.55;
      color: #4A5752;
    }
    button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 44px;
      padding: 0 20px;
      border: 0;
      border-radius: 10px;
      background-color: #134E4A;
      color: #FFFFFF;
      font-size: 0.9375rem;
      font-weight: 600;
      cursor: pointer;
    }
    button:hover {
      background-color: #0F3F3C;
    }
    button:focus-visible {
      outline: 2px solid #134E4A;
      outline-offset: 2px;
    }
  </style>
</head>
<body>
  <main>
    <img src="/icons/icon-192x192.png" alt="Jovix AI" width="56" height="56" />
    <h1>You are currently offline</h1>
    <p>Reconnect to the internet to load your latest Jovix AI analytics and dashboards.</p>
    <button type="button" onclick="window.location.reload()">Try again</button>
  </main>
</body>
</html>`;

const isLocalhost =
  self.location.hostname === "localhost" ||
  self.location.hostname === "127.0.0.1";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) =>
        Promise.allSettled(
          PRECACHE_ASSETS.map((assetUrl) => cache.add(assetUrl))
        )
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (key) => key.startsWith(CACHE_PREFIX) && key !== STATIC_CACHE
            )
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

function isCacheableResponse(response) {
  return Boolean(response && response.ok && response.type === "basic");
}

function shouldBypassRequest(request, url) {
  if (request.method !== "GET") {
    return true;
  }

  if (url.origin !== self.location.origin) {
    return true;
  }

  if (request.headers.has("range")) {
    return true;
  }

  if (
    url.pathname.startsWith("/api/") ||
    url.pathname === "/sw.js" ||
    url.pathname === "/manifest.webmanifest"
  ) {
    return true;
  }

  if (url.searchParams.has("neon_auth_session_verifier")) {
    return true;
  }

  const acceptHeader = request.headers.get("accept") || "";
  if (
    request.headers.get("rsc") === "1" ||
    request.headers.get("next-router-prefetch") === "1" ||
    acceptHeader.includes("text/x-component")
  ) {
    return true;
  }

  return false;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (shouldBypassRequest(request, url)) {
    return;
  }

  // Page navigations: always Network-First (never cache private/auth HTML)
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(
        () =>
          new Response(OFFLINE_HTML, {
            status: 200,
            headers: {
              "Content-Type": "text/html; charset=utf-8",
              "Cache-Control": "no-store",
            },
          })
      )
    );
    return;
  }

  // Production immutable Next.js static bundles: Cache-First
  if (url.pathname.startsWith("/_next/static/") && !isLocalhost) {
    event.respondWith(
      caches.open(STATIC_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) {
          return cached;
        }
        const response = await fetch(request);
        if (isCacheableResponse(response)) {
          cache.put(request, response.clone());
        }
        return response;
      })
    );
    return;
  }

  // Public static icons & images: Stale-While-Revalidate
  if (
    url.pathname.startsWith("/icons/") ||
    url.pathname.startsWith("/images/") ||
    url.pathname === "/favicon.ico"
  ) {
    event.respondWith(
      caches.open(STATIC_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        const networkPromise = fetch(request).then((response) => {
          if (isCacheableResponse(response)) {
            cache.put(request, response.clone());
          }
          return response;
        });

        if (cached) {
          event.waitUntil(networkPromise.catch(() => undefined));
          return cached;
        }

        return networkPromise.catch(
          () => new Response("", { status: 503, statusText: "Offline" })
        );
      })
    );
  }
});
