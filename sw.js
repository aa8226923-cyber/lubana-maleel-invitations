/* Lubana Maleel Invitations — offline shell (network-first for pages) */
"use strict";
var CACHE = "lubana-maleel-pwa-v107";
var SHELL = ["./", "./index.html", "./manifest.webmanifest", "./manifest-fr.webmanifest", "./manifest-en.webmanifest", "./manifest-es.webmanifest", "./manifest-pt.webmanifest", "./manifest-de.webmanifest", "./manifest-it.webmanifest", "./manifest-ar.webmanifest", "./manifest-nl.webmanifest", "./manifest-tr.webmanifest", "./manifest-ru.webmanifest", "./icon-192.png", "./icon-512.png", "./logo.webp"];
self.addEventListener("install", function (event) {
  event.waitUntil(caches.open(CACHE).then(function (cache) { return cache.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return; /* Stripe, fonts, WhatsApp: network only */
  if (req.headers.has("range") || /\.mp4$/i.test(url.pathname)) return; /* story videos: network only */
  if (req.mode === "navigate") {
    event.respondWith(fetch(req).then(function (res) {
      if (res && res.ok && !/[?&]paid=/.test(url.search)) {
        var copy = res.clone();
        caches.open(CACHE).then(function (cache) { cache.put("./index.html", copy); });
      }
      return res;
    }).catch(function () {
      return caches.match("./index.html").then(function (hit) { return hit || caches.match("./"); });
    }));
    return;
  }
  event.respondWith(caches.match(req).then(function (hit) {
    var network = fetch(req).then(function (res) {
      if (res && res.ok) {
        var copy = res.clone();
        caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
      }
      return res;
    }).catch(function () { return hit; });
    return hit || network;
  }));
});
