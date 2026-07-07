/* Service worker SI-CEKAT — menangani Web Push (notifikasi kejadian kritis). */

self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { judul: 'SI-CEKAT', pesan: event.data ? event.data.text() : '' };
  }

  const judul = data.judul || 'SI-CEKAT';
  const opsi = {
    body: data.pesan || '',
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-192.png',
    data: { href: data.href || '/admin/notifikasi' },
    tag: data.href || 'sicekat',
  };

  event.waitUntil(self.registration.showNotification(judul, opsi));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const href = (event.notification.data && event.notification.data.href) || '/admin/notifikasi';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      // Fokuskan tab yang sudah terbuka bila ada
      for (const client of clientList) {
        if ('focus' in client) {
          client.navigate(href);
          return client.focus();
        }
      }
      if (self.clients.openWindow) return self.clients.openWindow(href);
    }),
  );
});
