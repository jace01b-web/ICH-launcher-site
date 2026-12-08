/* Browser PC service worker: routes the Web browser's pages through Scramjet.
   It only touches addresses under ./~/sj/ ; everything else (the PC's disk files etc.) goes to the network as normal. */
importScripts('web/controller.sw.js');

const SJ_PREFIX = new URL('./~/sj/', self.registration.scope).pathname;
const sleep = ms => new Promise(r => setTimeout(r, ms));

addEventListener('fetch', e => {
  const path = new URL(e.request.url).pathname;
  if (!path.startsWith(SJ_PREFIX)) return;
  if ($scramjetController.shouldRoute(e)) { e.respondWith($scramjetController.route(e)); return; }
  // The browser stops idle service workers. When one wakes up it has forgotten the open Web window,
  // so ask the page to reconnect and wait a moment for it before answering.
  e.respondWith((async () => {
    for (const c of await clients.matchAll({ includeUncontrolled: true, type: 'window' })) c.postMessage({ $browserpc$revive: true });
    for (let i = 0; i < 80 && !$scramjetController.shouldRoute(e); i++) await sleep(50);
    if ($scramjetController.shouldRoute(e)) return $scramjetController.route(e);
    return new Response('<!doctype html><meta charset="utf-8"><body style="font:15px system-ui;padding:2em;color:#334">' +
      '<h3>This page was closed</h3><p>Open the Web browser in Browser PC again to keep browsing.</p>',
      { status: 503, headers: { 'content-type': 'text/html; charset=utf-8' } });
  })());
});
