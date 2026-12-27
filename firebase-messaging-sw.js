// ShopMart notification worker
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

self.addEventListener("push", e => {
  let d = {};
  try{ d = e.data.json().data || {}; }catch(err){}
  e.waitUntil((async () => {
    const list = await self.clients.matchAll({type:"window", includeUncontrolled:true});
    if(list.some(c => c.focused)) return;   // app is already on screen
    await self.registration.showNotification(d.title || "ShopMart", {
      body: d.body || "New message",
      tag: d.chatId || "chat",
      renotify: true,
      vibrate: [200, 100, 200],
      data: {chatId: d.chatId || ""}
    });
  })());
});

self.addEventListener("notificationclick", e => {
  e.notification.close();
  const chatId = e.notification.data.chatId;
  e.waitUntil((async () => {
    const list = await self.clients.matchAll({type:"window", includeUncontrolled:true});
    const app = list.find(c => c.url.includes("dashboard"));
    if(app){ await app.focus(); app.postMessage({chatId}); return; }
    await self.clients.openWindow("dashboard.html?chat=" + encodeURIComponent(chatId));
  })());
});
