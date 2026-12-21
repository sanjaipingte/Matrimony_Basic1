// SAANJH Matrimony Service Worker — Safe Public Shell Caching ONLY
// SECURITY RULE: NEVER cache /api/*, authenticated pages, or private member photos.

const CACHE_NAME = "saanjh-public-shell-v1";
const PUBLIC_SHELL_ASSETS = ["/", "/offline", "/icon.svg", "/manifest.webmanifest"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PUBLIC_SHELL_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
        )
      )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Never cache private/authenticated/API paths
  const sensitivePrefixes = [
    "/api/",
    "/profile",
    "/onboarding",
    "/verify",
    "/discover",
    "/interests",
    "/consent",
    "/billing",
    "/support",
    "/admin",
  ];
  if (sensitivePrefixes.some((p) => url.pathname.startsWith(p))) {
    return;
  }

  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req).catch(async () => {
        const cached = await caches.match("/offline");
        return (
          cached ||
          new Response("You appear to be offline. Please reconnect and reload.", {
            status: 503,
            headers: { "Content-Type": "text/plain; charset=utf-8" },
          })
        );
      })
    );
  }
});
