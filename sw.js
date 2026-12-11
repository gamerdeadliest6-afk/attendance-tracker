"use strict";

// Bump VERSION whenever a deployment changes an application file.
const VERSION = "1";
const scope = self.registration.scope;
const prefix = "attendance-shell:" + scope + ":";
const cacheName = prefix + VERSION;
const assets = [
  "./", "./index.html", "./style.css", "./app.js", "./manifest.json",
  "./privacy-policy.html", "./icons/icon-192.png", "./icons/icon-512.png",
  "./icons/maskable-512.png"
].map(path => new URL(path, scope).href);
const assetSet = new Set(assets);
self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    // Installation only succeeds after every essential local asset has arrived.
    await cache.addAll(assets.map(url => new Request(url, {cache: "reload"})));
  })());
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(n => n.startsWith(prefix) && n !== cacheName).map(n => caches.delete(n)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  url.hash = "";
  url.search = "";
  if (!assetSet.has(url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    const hit = await cache.match(url.href);
    if (hit) return hit;
    const response = await fetch(event.request);
    if (response.ok) await cache.put(url.href, response.clone());
    return response;
  })());
});

