Browser PC's Web browser files.

Browser PC is injected into about:blank from GitHub, so it runs as part of this launcher's website.
Browsers only allow its Web browser (Scramjet) to start from real files on that website, so these
files must stay here, at /bpc/ on every copy of the launcher:
  bpc/sw.js      the service worker
  bpc/web/       Scramjet, its controller and the libcurl transport
Without them the PC still works; only its 🌐 Web window is turned off, with a message saying why.

When you update Browser PC's web/ folder or sw.js on GitHub, copy them here too.
Scramjet is AGPL-3.0: https://github.com/MercuryWorkshop/scramjet
