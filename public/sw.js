/* MINHAVIT · instalação do painel; avisos são exibidos apenas dentro da página. */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(Promise.all([
    self.clients.claim(),
    // Desliga o cadastro Web Push de instalações antigas, sem pedir permissão.
    Promise.resolve().then(function () {
      if (self.registration.pushManager) return self.registration.pushManager.getSubscription().then(function (sub) {
        if (sub) return sub.unsubscribe();
      });
    }).catch(function () {}),
    Promise.resolve().then(function () {
      if (self.registration.getNotifications) return self.registration.getNotifications().then(function (notes) {
        notes.forEach(function (note) { if (/^mv-/.test(note.tag)) note.close(); });
      });
    }).catch(function () {})
  ]));
});
/* Mantém o painel instalável sem interceptar ou guardar os dados dos pedidos. */
self.addEventListener('fetch', function () {});
