/* MINHAVIT · aviso de pedido novo no celular do lojista */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
/* deixa o painel instalável como app; a internet continua indo direto para o servidor */
self.addEventListener('fetch', function () {});
self.addEventListener('push', function (e) {
  e.waitUntil(self.registration.showNotification('Novo pedido na sua loja!', { body: 'Toque para abrir o painel do MINHAVIT.', icon: '/icon-192.png', badge: '/icon-192.png', tag: 'mv-pedido', renotify: true, requireInteraction: true, vibrate: [250, 100, 250, 100, 250], data: { url: '/painel#painel' } }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || '/painel';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (l) {
    for (var i = 0; i < l.length; i++) { if (l[i].url.indexOf('/painel') >= 0 && 'focus' in l[i]) return l[i].focus(); }
    return self.clients.openWindow(url);
  }));
});
