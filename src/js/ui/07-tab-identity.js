/* ===================== TAB IDENTITY =====================
   The launcher tab says what this actually is, unless the user types their own
   name for it. (Website cloaks — see WEBSITE CLOAKS — change the title and
   icon of launched app tabs and, from 3.3 and by default, of this tab too;
   they never imitate a page's content. launcherTitle()/launcherIcon() there
   decide which of the two this tab shows.) */
const APP_TITLE='Itsukis Chat Hub Launcher';
const tabName=()=>String(store.get('tabName','')||'').trim();
const tabTitle=()=>tabName()||APP_TITLE;

/* ---------- the tab's icon ----------
   Two choices: the launcher's own mark, or one the user makes here — an
   emoji, or one or two letters, on the same dark disc. Both are drawn as
   SVG data URIs, which is what makes this reliable rather than fiddly:

   · nothing is fetched, so there is no favicon lookup to time out, no
     third-party request, and no blank tab while something loads;
   · the result is cached against its own spec, so repeated reads during a
     launch cost one string lookup rather than rebuilding the SVG;
   · the whole thing is wrapped, and anything unexpected in storage falls
     back to the launcher's mark. A stored value can never break the tab.

   TABICON is the storage key 1.x used, kept deliberately so an older
   install's key is still the one being read and written.                 */
const ICON_KINDS=['mark','emoji','mono'];
function iconKind(){
  const v=store.get('tabIcon',null);
  if(!v||typeof v!=='object')return 'mark';
  return ICON_KINDS.includes(v.t)?v.t:'mark';
}
function iconChar(){
  const v=store.get('tabIcon',null);
  if(!v||typeof v!=='object')return '';
  return String(v.v==null?'':v.v).trim();
}
/* one glyph for an emoji, up to two characters for a monogram */
function iconClamp(kind,ch){
  const a=Array.from(String(ch==null?'':ch).trim());
  return a.slice(0,kind==='mono'?2:1).join('');
}
let iconCache={k:'',v:''};
function tabIcon(){
  try{
    const kind=iconKind();
    if(kind==='mark')return ICH_FAVICON;
    const ch=iconClamp(kind,iconChar());
    if(!ch)return ICH_FAVICON;                 /* nothing chosen yet */
    const k=kind+'|'+ch;
    if(iconCache.k===k)return iconCache.v;
    const body=kind==='mono'
      ? '<text x="32" y="34" text-anchor="middle" dominant-baseline="central"'
        +' font-family="Inter,system-ui,-apple-system,Segoe UI,Roboto,sans-serif"'
        +' font-size="'+(Array.from(ch).length>1?27:36)+'" font-weight="700"'
        +' fill="#ffffff">'+esc(ch.toUpperCase())+'</text>'
      : '<text x="32" y="35" text-anchor="middle" dominant-baseline="central"'
        +' font-size="40">'+esc(ch)+'</text>';
    const uri='data:image/svg+xml,'+encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'
     +'<circle cx="32" cy="32" r="32" fill="#09090e"/>'+body+'</svg>');
    iconCache={k:k,v:uri};
    return uri;
  }catch(_){return ICH_FAVICON}
}
function applyTabIdentity(){
  try{document.title=tabTitle()}catch(_){}
  try{
    document.querySelectorAll('link[rel~="icon"]').forEach(x=>x.remove());
    const l=document.createElement('link');l.rel='icon';l.type='image/svg+xml';l.href=tabIcon();
    document.head.appendChild(l);
  }catch(_){}
}

