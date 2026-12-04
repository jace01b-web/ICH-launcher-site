/* ===================== BRANDING =====================
   An original ICH mark: black disc, white conversation bubble, two dots.
   Drawn as SVG so it is crisp at 16, 32, 48, 64 and 128px, and so it never
   depends on the network. `solid` drops the dots for the smallest sizes. */
function ichMark(opts){
  opts=opts||{};
  const solid=!!opts.solid,id='g'+Math.random().toString(36).slice(2,8);
  return '<svg viewBox="0 0 64 64" role="img" aria-label="'+esc(opts.label||'ICH')+'" xmlns="http://www.w3.org/2000/svg">'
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

/* ---- icon set: one place, so every control uses the same line weight ---- */
const PATHS={
  home:'M4 11.2 12 4l8 7.2M6 9.8V20h12V9.8',
  games:'M7 11h2m-1-1v2m7.5 0h.01M18 13h.01M8.5 7h7a5.5 5.5 0 0 1 5.4 6.5l-.6 3.2A3 3 0 0 1 15.4 19L14 17.5h-4L8.6 19a3 3 0 0 1-2.9-2.3l-.6-3.2A5.5 5.5 0 0 1 8.5 7Z',
  globe:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 0c2.5 2.3 3.8 5.3 3.8 9S14.5 18.7 12 21m0-18C9.5 5.3 8.2 8.3 8.2 12s1.3 6.7 3.8 9M3.3 9h17.4M3.3 15h17.4',
  star:'m12 4 2.5 5.2 5.5.8-4 3.9 1 5.6-5-2.8-5 2.8 1-5.6-4-3.9 5.5-.8Z',
  cog:'M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Zm7.4-3.2c0 .5 0 1-.1 1.4l2 1.5-1.9 3.3-2.3-1a7.6 7.6 0 0 1-2.4 1.4l-.3 2.4h-3.8l-.3-2.4a7.6 7.6 0 0 1-2.4-1.4l-2.3 1-1.9-3.3 2-1.5a8 8 0 0 1 0-2.8l-2-1.5L5.6 5.8l2.3 1a7.6 7.6 0 0 1 2.4-1.4l.3-2.4h3.8l.3 2.4a7.6 7.6 0 0 1 2.4 1.4l2.3-1 1.9 3.3-2 1.5c.1.4.1.9.1 1.4Z',
  search:'M10.8 17.5a6.8 6.8 0 1 0 0-13.6 6.8 6.8 0 0 0 0 13.6Zm4.9-1.9 4.3 4.3',
  x:'M6 6l12 12M18 6 6 18',
  chevd:'m6 9.5 6 6 6-6',
  chevr:'m9.5 6 6 6-6 6',
  arrow:'M4.5 12h14m-5.5-5.5 5.5 5.5-5.5 5.5',
  ext:'M14 4h6v6m0-6-8.5 8.5M18 14.5V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3.5',
  dl:'M12 3.5v11m-4.5-4.5L12 14.5l4.5-4.5M5 19.5h14',
  check:'m5 12.5 4.5 4.5L19 7',
  play:'M8 5.5l11 6.5-11 6.5Z',
  pause:'M9.5 5.5v13M14.5 5.5v13',
  rocket:'M12 3c3.5 2.3 5.5 6 5.5 10.2L12 17l-5.5-3.8C6.5 9 8.5 5.3 12 3Zm0 5.2v.01M8.6 17.4c-1 1-1.4 2.4-1.3 4.1 1.7.1 3.1-.3 4.1-1.3m1.2 0c1 1 2.4 1.4 4.1 1.3.1-1.7-.3-3.1-1.3-4.1',
  clock:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-13.5V12l3 2',
  sliders:'M5 7h7m4 0h3M5 12h3m4 0h7M5 17h9m4 0h2M14 7a2 2 0 1 0-4 0 2 2 0 0 0 4 0Zm-4 5a2 2 0 1 0 4 0 2 2 0 0 0-4 0Zm8 5a2 2 0 1 0-4 0 2 2 0 0 0 4 0Z',
  palette:'M12 21a9 9 0 1 1 9-9c0 2-1.6 3.2-3.5 3.2h-1.3a2 2 0 0 0-1.4 3.4A1.8 1.8 0 0 1 12 21Zm-4.2-9.8h.01M10.5 7.8h.01M15 8.5h.01',
  spark:'M12 3.5 13.6 9l5.4 1.6-5.4 1.6L12 19l-1.6-5.8L5 11.6 10.4 9ZM18.5 4v3M17 5.5h3',
  shield:'M12 21c4.3-1.6 6.5-4.8 6.5-9.6V6.3L12 4 5.5 6.3v5.1C5.5 16.2 7.7 19.4 12 21Z',
  monitor:'M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm4 15h6m-3-4v4',
  user:'M12 11.5a3.75 3.75 0 1 0 0-7.5 3.75 3.75 0 0 0 0 7.5ZM5 20.5c.6-3.6 3.3-5.5 7-5.5s6.4 1.9 7 5.5',
  wrench:'M14.5 6.5a3.5 3.5 0 0 1 4.8-3.3l-2.6 2.6 1.5 1.5 2.6-2.6a3.5 3.5 0 0 1-4.6 4.7L6.8 18.9a2 2 0 1 1-2.8-2.8l9.4-9.4a3.6 3.6 0 0 1 1.1-.2Z',
  info:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-12.5h.01M12 11.5v5',
  alert:'M12 9v4m0 3h.01M10.3 4.5 3.5 16.4A1.9 1.9 0 0 0 5.2 19.3h13.6a1.9 1.9 0 0 0 1.7-2.9L13.7 4.5a1.9 1.9 0 0 0-3.4 0Z',
  heart:'M12 20S4 15.3 4 9.9A4.4 4.4 0 0 1 12 7.3 4.4 4.4 0 0 1 20 9.9C20 15.3 12 20 12 20Z',
  plus:'M12 5.5v13M5.5 12h13',
  minus:'M5.5 12h13',
  refresh:'M19.5 12a7.5 7.5 0 1 1-2.6-5.7M19.5 4.5V9H15',
  max:'M4.5 9V4.5H9m6 0h4.5V9m0 6v4.5H15m-6 0H4.5V15',
  trash:'M5 7h14M9 7V4.5h6V7m-7.5 0 .8 12a1.5 1.5 0 0 0 1.5 1.4h4.4A1.5 1.5 0 0 0 15.7 19l.8-12',
  key:'M4 20h4v-3h3v-3h2.2a5.5 5.5 0 1 0-5.4-5.5L4 15.6Zm12-11.5h.01',
  zap:'M13 3 5.5 13.5H11l-1 7.5L18.5 10H13Z',
  link:'M9.5 14.5 14.5 9.5M8 11 5.6 13.4a3.4 3.4 0 0 0 4.8 4.8L12.8 16m-1.6-8 2.4-2.4a3.4 3.4 0 0 1 4.8 4.8L16 12.8',
  chat:'M20 13.5c0 3.3-3.6 6-8 6a9.7 9.7 0 0 1-2.6-.3L5 21l1.3-3.4A6.6 6.6 0 0 1 4 12.5c0-3.3 3.6-6 8-6s8 2.7 8 6Z',
  music:'M9 18V6.5l9-2v11M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Zm9-2.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z',
  gift:'M4.5 9h15v3h-15Zm1 3v7.5h13V12M12 9v10.5M12 9c-1-3-2-4.5-3.8-4.5A2.2 2.2 0 0 0 8 9Zm0 0c1-3 2-4.5 3.8-4.5A2.2 2.2 0 0 1 16 9Z',
  ticket:'M4 9.5V6.5h16v3a2.5 2.5 0 0 0 0 5v3H4v-3a2.5 2.5 0 0 0 0-5Zm6-3v11',
  calendar:'M5 7h14a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Zm3-3v4m8-4v4M4 11.5h16',
  moon:'M19 14.5A7.5 7.5 0 0 1 9.5 5 7.5 7.5 0 1 0 19 14.5Z',
  chart:'M4.5 19.5h15M7 16V9.5M12 16V5M17 16v-4.5',
  layers:'M12 3.5 20 8l-8 4.5L4 8Zm8 8-8 4.5L4 11.5m16 4.5-8 4.5L4 16',
  box:'M12 3.5 20 8v8l-8 4.5L4 16V8Zm0 0v17m8-12.5-8 4.5-8-4.5',
  eye:'M12 5.5c4 0 7.3 2.4 9 6.5-1.7 4.1-5 6.5-9 6.5s-7.3-2.4-9-6.5c1.7-4.1 5-6.5 9-6.5Zm0 9.3a2.8 2.8 0 1 0 0-5.6 2.8 2.8 0 0 0 0 5.6Z',
  menu:'M4 7h16M4 12h16M4 17h16',
  grid:'M4.5 4.5h6v6h-6Zm9 0h6v6h-6Zm-9 9h6v6h-6Zm9 0h6v6h-6Z',
  rows:'M4 6.5h16M4 12h16M4 17.5h16',
  book:'M5 4.5h5.5A2.5 2.5 0 0 1 13 7v12.5a2 2 0 0 0-2-2H5Zm16 0h-5.5A2.5 2.5 0 0 0 13 7v12.5a2 2 0 0 1 2-2H21Z',
  folder:'M4 7.5A1.5 1.5 0 0 1 5.5 6h3.2l2 2.5h7.8A1.5 1.5 0 0 1 20 10v8a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18Z',
  bell:'M12 4a5.5 5.5 0 0 1 5.5 5.5c0 4 1.5 5.5 1.5 5.5H5s1.5-1.5 1.5-5.5A5.5 5.5 0 0 1 12 4Zm-2 14.5a2 2 0 0 0 4 0',
  tab:'M4.5 6.5h5l1.5 2h8.5v9a1.5 1.5 0 0 1-1.5 1.5H6a1.5 1.5 0 0 1-1.5-1.5Zm11 4v6m-3-3h6'
};
/* The size and stroke go on as presentation attributes, which any CSS rule still
   overrides. Without them an inline <svg> with only a viewBox renders 0x0 (or as a
   black blob) wherever no rule happens to size it. */
function svgi(n,cls){
  const d=PATHS[n]||PATHS.info;
  return '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor"'
   +' stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"'
   +(cls?' class="'+cls+'"':'')+' aria-hidden="true"><path d="'+d+'"/></svg>';
}
/* section-heading icons (Classic used emoji here; 3.0 always uses the icon set) */
const modeIc=name=>svgi(name);

