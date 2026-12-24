// 식당앱 껍데기 — 신호가 약해도 틀은 바로 열려요. 주문 · 값은 절대 담아 두지 않아요(다른 주소로 가는 것은 손대지 않음)
const BOX = "korice-shop-shell-2", FILES = ["./", "./index.html", "./logo.png", "./icon.png", "./manifest.webmanifest"];
self.addEventListener("install", function (e) { e.waitUntil(caches.open(BOX).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener("activate", function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (n) { return n.indexOf("korice-shop-shell-") === 0 && n !== BOX; }).map(function (n) { return caches.delete(n); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener("fetch", function (e) {
  const u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin || u.href.indexOf(self.registration.scope) !== 0) return;
  const key = e.request.mode === "navigate" ? "./index.html" : e.request;
  e.respondWith(new Promise(function (ok, no) {
    let done = false; const old = function () { return caches.match(key).then(function (r) { if (r && !done) { done = true; ok(r); } return r; }); };
    const t = setTimeout(old, 2500);   // 2초 반 안에 새것이 안 오면 담아 둔 틀로
    fetch(e.request).then(function (r) { clearTimeout(t); if (r.ok) { const c = r.clone(); caches.open(BOX).then(function (b) { b.put(key, c); }); } if (!done) { done = true; ok(r); } }, function (x) { clearTimeout(t); old().then(function (r) { if (!r) no(x); }); });
  }));
});
// 주문 소식 알림(사장님이 켰을 때만). 글은 '확인됐어요 · 도착했어요'뿐 — 물건 이름과 금액은 안 실려요
self.addEventListener("push", function (e) { let d = {}; try { d = e.data.json(); } catch (x) { /* 빈 알림 */ } e.waitUntil(self.registration.showNotification(String(d.title || "주문 소식이 있어요").slice(0, 40), { body: String(d.body || "").slice(0, 60), icon: "icon-192.png", tag: "korice-shop", renotify: true })); });
self.addEventListener("notificationclick", function (e) { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (l) { const w = l.find(function (c) { return c.url.indexOf(self.registration.scope) === 0; }); return w ? w.focus() : self.clients.openWindow("./"); })); });
