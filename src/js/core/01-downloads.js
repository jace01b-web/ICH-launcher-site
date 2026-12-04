/* ======== js_dl.js ======== */
function downloadText(name,text,mime){const b=new Blob([text],{type:mime||'text/html'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000)}
const LOADER=/*@jsstring assets/loader.html*/null;   // the page lives in src/assets/loader.html
/* The downloadable loader is a static document, so the tab name and icon are
   stamped into it at download time. Without this it is the one place that
   would still show stock branding while every other step of a launch — the
   launcher tab, the splash, the about:blank document — shows the user's own,
   which is exactly the halfway identity change this is meant to avoid. Its
   icon also stops being a network fetch, so the loader shows the right icon
   even on a connection that can't reach GitHub. */
function loaderDoc(){
  try{
    return LOADER
      .replace('<title>Itsukis Chat Hub Launcher</title>','<title>'+esc(tabTitle())+'</title>')
      .replace('<link rel="icon" type="image/png" href="https://aniitsukicoded.github.io/backups/icon.png">',
               '<link rel="icon" type="image/svg+xml" href="'+tabIcon()+'">');
  }catch(_){return LOADER}
}
const dlLauncher=()=>{downloadText('itsukis-launcher-loader.html',loaderDoc());try{toast('Auto-updating launcher downloaded')}catch(_){}};
const slug=n=>String(n||'app').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'app';
function wrapHtml(name,url){return '<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(name)+'</title><style>html,body{margin:0;height:100%;background:#000}iframe{border:0;width:100%;height:100%}</style></head><body><iframe src="'+esc(url)+'" allow="fullscreen; clipboard-read; clipboard-write; autoplay; microphone; camera; geolocation; encrypted-media" allowfullscreen></iframe></body></html>'}
async function dlApp(name,url,text){
  try{
    if(!text)text=await fetchText(url);
    downloadText(slug(name)+'.html',text);toast('Downloaded '+name);
  }catch(e){
    downloadText(slug(name)+'.html',wrapHtml(name,url));toast('Saved a shortcut page (the site blocks direct download)');
  }
}

