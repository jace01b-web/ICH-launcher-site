/* ===================== BRANDING =====================
   An original ICH mark: black disc, white conversation bubble, two dots.
   Drawn as SVG so it is crisp at 16, 32, 48, 64 and 128px, and so it never
   depends on the network. `solid` drops the dots for the smallest sizes. */
function ichMark(opts){
  opts=opts||{};
  const solid=!!opts.solid,id='g'+Math.random().toString(36).slice(2,8);
  return '<svg class="hubmark" viewBox="0 0 64 64" role="img" aria-label="'+esc(opts.label||'Sukis Chat Hub')+'" xmlns="http://www.w3.org/2000/svg">'
   +'<defs><radialGradient id="'+id+'" cx="34%" cy="26%" r="78%">'
     +'<stop offset="0" stop-color="#232334"/><stop offset=".55" stop-color="#0d0d13"/><stop offset="1" stop-color="#000"/>'
   +'</radialGradient></defs>'
   +'<circle cx="32" cy="32" r="32" fill="url(#'+id+')"/>'
   +'<path fill="#fff" d="M21 15h22a9 9 0 0 1 9 9v12a9 9 0 0 1-9 9H31.6l-8.2 6.4A1.6 1.6 0 0 1 20.8 50v-5.4A9 9 0 0 1 12 35.6V24a9 9 0 0 1 9-9Z"/>'
   +(solid?'':'<circle cx="25.5" cy="30" r="3.9" fill="#0a0a10"/><circle cx="38.5" cy="30" r="3.9" fill="#0a0a10"/>')
   +'</svg>';
}
const ICH_FAVICON='data:image/svg+xml,'+encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'
 +'<circle cx="32" cy="32" r="32" fill="#09090e"/>'
 +'<path fill="#fff" d="M21 15h22a9 9 0 0 1 9 9v12a9 9 0 0 1-9 9H31.6l-8.2 6.4A1.6 1.6 0 0 1 20.8 50v-5.4A9 9 0 0 1 12 35.6V24a9 9 0 0 1 9-9Z"/>'
 +'<circle cx="25.5" cy="30" r="4.2" fill="#09090e"/><circle cx="38.5" cy="30" r="4.2" fill="#09090e"/></svg>');

/* ---- icons ----
   Phosphor Icons (MIT), in src/assets/icons/sprite.svg, which is part of the page: nothing is downloaded and each icon
   is one shared copy. tools/icons.py has the list. Apps have no icons on purpose; they get a picture (see cover). */
function svgi(n,cls){return '<svg class="gi'+(cls?' '+cls:'')+'" width="1em" height="1em" aria-hidden="true"><use href="#i-'+n+'"/></svg>'}
/* section-heading icons (Classic used emoji here; 3.0 always uses the icon set) */
const modeIc=name=>svgi(name);

