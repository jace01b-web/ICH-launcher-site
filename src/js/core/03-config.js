/* ======== js_config.js ======== */
const MAIN_APP={
  name:"Itsuki's Chat Hub",
  url:'https://raw.githubusercontent.com/jace01b-web/itsukis-chat-hub-obfuscated/refs/heads/main/launch.html',
  repo:{o:'jace01b-web',r:'itsukis-chat-hub-obfuscated',b:'main',file:'launch.html'}
};
const ICON=window.__ICON;   // embedded so school filters can't block the image
/* App icons. To give a library entry a real picture, drop a square image in src/assets/icons/, add it to
   window.__ICONS in launcher.html (it is embedded as a data: URI, same as the launcher icon above) and set
   img:'thatKey' on the entry. Entries without img keep their coloured letter tile. */
const ICONS=window.__ICONS||{};
const iconSrc=h=>(h&&h.img&&ICONS[h.img])||'';

