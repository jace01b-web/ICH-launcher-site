/* ======== js_updates.js ======== */
/* ===================== UPDATE LOG =====================
   To announce an update: add a new entry at the TOP of UPDATES. That's all.
   - v      version shown everywhere (sidebar, About, footer) — the newest entry is "the" version
   - date   shown next to it
   - notes  plain bullet points; keep them short
   - intro  optional: true adds a "Watch the intro" button
   - open   optional: name of an app in the library, adds an "Open <name>" button
   tools/build.py also puts the newest entry in version.json, which is how older launchers find out about it.
   The newest entry pops up once per browser. Older ones sit under "Earlier updates". */
const UPDATES=[
  {v:'4.2',date:'December 2026',intro:true,notes:[
    'The launcher has sounds now: an airy swish when you change tabs, and soft ones for buttons, switches, favorites and opening apps.',
    'Change how loud they are, or turn them off, in Settings › Effects › Interface sounds.'
  ]},
  {v:'4.1',date:'December 2026',intro:true,notes:[
    'The opening animations have sound now: real splashes, waves and bubbles, made to fit each one.',
    'Change how loud it is, or turn it off, in Settings › Effects › Opening sound.'
  ]},
  {v:'4.0',date:'December 2026',intro:true,notes:[
    'New name! The launcher is now Sukis Cove. The Chat Hub keeps its name, and everything saved here stays.',
    'It has an intro now. Watch it again any time in Settings › Personalization.',
    'The launcher opens with a splash. Pick a different opening animation in Settings › Effects.',
    'Ocean sound: press the wave button at the top for waves and gulls in the background.',
    'Today’s pick on Home shows a different game every day. Close it with the X and a new one comes tomorrow.',
    'The tutorial talks. You can mute it.',
    'A new loading screen, and games no longer show through the top bar when you scroll.'
  ]},
  {v:'3.9.4',date:'December 2026',notes:[
    'Fixed: an app could sit on “Preparing…” forever. The loading screen now shows progress, says when nothing is coming through, and has a Try again button.',
    'Apps now ask before closing or refreshing while they’re still loading too.'
  ]},
  {v:'3.9.3',date:'December 2026',notes:[
    'Closing or refreshing the about:blank launcher, or any app, game or hub you opened from it, now asks you to confirm first. No more losing your game to a wrong click.'
  ]},
  {v:'3.9.2',date:'December 2026',notes:[
    'Moving to about:blank on the first click is back on for everyone. You can still turn it off in Settings.'
  ]},
  {v:'3.9.1',date:'December 2026',notes:[
    'If your browser won’t let the old tab close itself, it now tells you to close it, then goes to Google.'
  ]},
  {v:'3.9',date:'December 2026',notes:[
    'Fixed: clicking the launcher sometimes didn’t move it to about:blank. It now works in every tab.',
    'The old tab closes by itself. If your browser won’t allow that, it says where the launcher went.',
    'Apps and the launcher now stay at a real about:blank address the whole time.'
  ]},
  {v:'3.8',date:'December 2026',notes:[
    'The launcher now tells you when there is a newer version. One click opens it in a new about:blank tab and closes the old one.'
  ]},
  {v:'3.7',date:'December 2026',open:'Halcyon',notes:[
    'New name! Itsuki’s Chat Hub is now Sukis Chat Hub, and this is the Sukis Chat Hub Launcher. Your account and everything saved here stay the same.',
    'A whole new look, inspired by Halcyon: a dock instead of the sidebar, a big clock on Home, real pictures of every app, Halcyon’s clock in your theme’s colors, a calendar, new icons, and new Games, Proxies and Settings pages. Click the clock to preview another day.',
    'Ocean is the new default theme for everyone, and holiday themes are off until you turn them on in Settings › Themes.',
    'Everything fits your screen: it’s no longer zoomed in on Chromebooks. Change it in Settings › Appearance › Interface size.',
    'Apps always open in their own about:blank tab, and the launcher is back as soon as you are.',
    'Games and Settings remember where you were in every tab.',
    'Search finds apps, themes and settings, and forgives typos. Press / or Ctrl K.',
    'A click effect, smooth scrolling, and a frame rate setting from 30 to unlimited (Settings › Effects).',
    'Much faster, most of all on Chromebooks. The blur, glow and ripple effects that caused the lag are gone, and backgrounds slow down in smooth slow motion as you scroll.',
    'Halcyon now sits right under the Chat Hub on Home.',
    'Rain (it takes the place of Midnight), Ocean and Valentine’s are now animated videos.',
    'Holiday themes follow the USA calendar and never share dates any more.',
    'Removed: Desktop mode, and the Lunar New Year, Eid, Cinco de Mayo, Sunset, Neon City and Aurora themes.',
    'Fixed: the cloak site (Wikipedia) sometimes didn’t show when you switched away or opened an app.'
  ]},
  {v:'3.6',date:'December 2026',notes:[
    'Apps open right away. The launch delay is now 0 seconds for everyone. You can still add one in Settings › Launcher Behavior.',
    'New Year is completely redone: a city at midnight, a drone show that draws in the sky, fireworks over the water, a live countdown and a “Light the fireworks” button. Keep the launcher open for the last minute of the year. 🎆',
    'Sakura is completely redone too, and it’s the new default theme: it has an animated Yae Sakura background. The old Default is still there, now called Midnight.',
    'New setting: Background quality (1080p, 720p, 480p or Still) in Settings › Themes. Auto turns itself down on slower computers.'
  ]},
  {v:'3.5',date:'December 2026',open:'Halcyon',notes:[
    'Halcyon is here! It’s a whole desktop in your browser, made by Suki, and the official OS of Sukis Chat Hub. Find it on Home and in Suki’s Games.',
    'Chat Hub, music, games, files, notes, and a terminal, each in its own window, with moving wallpapers.',
    'Use it as a guest, or make an account so your settings, notes and songs follow you.',
    'It updates by itself: you get the newest version each time you open it, and if one comes out while it’s open you’ll see an “Update now” button.',
    'Halcyon takes the place of Surge, which is no longer in the launcher. Halcyon has its own AI app.'
  ]},
  {v:'3.4.2',date:'December 2026',notes:[
    'Sukis Chat Hub now opens from the site’s own files instead of one big file. After the first time it starts faster, and updates only download what changed.'
  ]},
  {v:'3.4.1',date:'December 2026',notes:[
    'Smoother: the Home dashboard no longer redraws its progress ring and bars every second, and the music panel no longer re-blurs the decorations behind it.',
    'On a slow computer the launcher now switches Glass to Light by itself, once, unless you picked a Glass setting yourself.',
    'Holiday music now plays when the launcher is opened straight from its files, shows “Loading…” while a song loads, and says clearly when the songs can’t be found.'
  ]},
  {v:'3.4',date:'December 2026',notes:[
    'Christmas music! While the Christmas theme is on, nine cozy holiday songs can play softly in the background.',
    'The first time, the launcher asks whether you want it. Change it any time with the new music button at the top, or in Settings › Themes.',
    'Switch songs, pick one from the list, shuffle, or change the volume. Songs cross-fade into each other and are all the same loudness.',
    'The music fades out and pauses when you switch tabs, open a game or use Quick Pause, and fades back in where it left off.'
  ]},
  {v:'3.3.4',date:'December 2026',notes:[
    'Fixed: after pressing K to hide the launcher, pressing K again now brings it back (Esc still works too).',
    'The default cloak is now the Wikipedia article on Algebra.'
  ]},
  {v:'3.3.3',date:'December 2026',notes:[
    'Quick hide is now only the website: no bar, no buttons, nothing from the launcher on screen. Press Esc to come back.',
    'New default cloak: the Wikipedia article on Photosynthesis, which always shows properly. There are 10 Wikipedia articles to choose from, like the Pythagorean theorem, the Periodic table and World War II.',
    'Launched apps’ tabs now always show the cloak’s icon.',
    'With Cloak on, apps opened in a separate tab keep the cloak’s name and icon too.'
  ]},
  {v:'3.3.2',date:'December 2026',notes:[
    'Quick hide in Cloak mode now just shows your cloak website over the launcher, with no bar on top. Press Esc to come back, or move the mouse to the very top edge and click ×.',
    'The top-bar Quick Pause button becomes “Quick hide” in Cloak mode.',
    'Every cloak website is shown directly now. A few (like Google Classroom) block that, so you’ll see the browser’s own “refused to connect” page with a button to open it in its own tab.',
    'Added credits for all the cloak websites in Settings › Privacy & Quick Pause, and as CREDITS-CLOAKS.md in the launcher’s files.'
  ]},
  {v:'3.3.1',date:'December 2026',notes:[
    'Launched apps now show the cloak’s icon in their tab instead of a grey globe.',
    'When you open an app in a new tab, the launcher tab switches to your cloak website, full-screen. Press Esc or × to come back. You can turn this off in Settings › Privacy & Quick Pause.'
  ]},
  {v:'3.3',date:'December 2026',notes:[
    'The website cloak now covers the launcher tab itself, not just the apps you open. It’s on by default and kicks in from the very first second the page loads.',
    'When you launch an app, its tab gets the same cloak name and icon, in about:blank too.',
    'Way more cloaks: Edgenuity, Imagine Learning, Apex, Blooket, Gimkit, Prodigy, Savvas, McGraw Hill, Blackboard, Aeries, StudentVUE, Lexia, MAP Growth, NoRedInk and lots more school and learning sites.',
    'Use your own website as the cloak, like your school’s homepage: type a title and the address in Settings › Privacy and it grabs the icon for you.',
    'Turn the cloak off any time with Normal mode in Settings, or keep it on only for apps with “Cloak this launcher tab too”.'
  ]},
  {v:'3.2',date:'December 2026',notes:[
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
