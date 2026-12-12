/* ======== js_updates.js ======== */
/* ===================== UPDATE LOG =====================
   To announce an update: add a new entry at the TOP of UPDATES. That's all.
   - v      version shown everywhere (sidebar, About, footer) — the newest entry is "the" version
   - date   shown next to it
   - notes  plain bullet points; keep them short
   - open   optional: name of an app in the library, adds an "Open <name>" button
   The newest entry pops up once per browser. Older ones sit under "Earlier updates". */
const UPDATES=[
  {v:'3.2',date:'December 2026',open:'Surge',notes:[
    'Added Surge, an AI chatbot made by Suki. It’s the featured card on Home. Ask it anything, get help with homework and writing, or drop in a file. It’s an AI, so double-check anything important.',
    'Surge loads even when GitHub is blocked: it falls back to jsDelivr mirrors, then to a file list built into the launcher.',
    '1v1.ARENA is now a regular card in Suki’s Games.',
    'A brand-new Christmas theme: a snowy village with a church, a clock tower and a town tree, a big decorated tree under the moon, Santa and his reindeer, falling snow, candy-cane buttons and a countdown to Christmas.',
    'Tap “Open a gift” on Home for a Christmas joke and a burst of confetti. 🎁',
    'Much smoother on Chromebooks and slower computers. The Christmas theme checks how your computer is doing and turns itself down if it needs to.',
    'Removed the Hanukkah theme. Christmas still turns on automatically in December.',
    'Added this update log. It shows once per browser after each update, and you can reopen it from Settings › About.'
  ]}
];
const LVER=UPDATES[0].v;                          /* the launcher's version everywhere comes from here */
