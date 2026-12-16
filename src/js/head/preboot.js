/* Runs before the first paint, after the sheets exist so it can switch them.
   Three jobs: hide the page while it boots, restore a tab name and icon the
   user chose themselves, and put the website cloak on this tab (title and
   icon only) when Cloak is on, so the stock name never flashes up first. */
(function(){
  var R=document.documentElement;
  R.classList.add('booting');
  function get(k,d){try{var v=localStorage.getItem('ichl.'+k);return v===null?d:JSON.parse(v)}catch(_){return d}}
  /* 3.0: Modern is the only design. A stored "classic" is migrated by the
     main script; nothing here reads it any more. */
  R.dataset.design='modern';
  try{var n=get('tabName','');if(n&&String(n).trim())document.title=String(n).trim()}catch(_){}
  /* The icon is stamped here too, before the first paint, so a custom one is
     what the tab shows from the very first frame. Done later it would mean a
     visible flick from the stock mark to the user's own on every load — the
     same halfway identity change the launch path is careful to avoid. The
     main script's tabIcon() is the single source of truth for the drawing;
     this is the same shape kept deliberately small, and any failure simply
     leaves the markup's own icon in place. */
  try{
    var ic=get('tabIcon',null);
    if(ic&&typeof ic==='object'&&(ic.t==='emoji'||ic.t==='mono')){
      var ch=Array.from(String(ic.v==null?'':ic.v).trim()).slice(0,ic.t==='mono'?2:1).join('');
      if(ch){
        var mono=ic.t==='mono',sz=mono?(Array.from(ch).length>1?27:36):40;
        var t=document.createElement('div');t.textContent=mono?ch.toUpperCase():ch;
        var body=mono
          ? '<text x="32" y="34" text-anchor="middle" dominant-baseline="central"'
            +' font-family="Inter,system-ui,-apple-system,Segoe UI,Roboto,sans-serif"'
            +' font-size="'+sz+'" font-weight="700" fill="#ffffff">'+t.innerHTML+'</text>'
          : '<text x="32" y="35" text-anchor="middle" dominant-baseline="central"'
            +' font-size="'+sz+'">'+t.innerHTML+'</text>';
        var href='data:image/svg+xml,'+encodeURIComponent(
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'
         +'<circle cx="32" cy="32" r="32" fill="#09090e"/>'+body+'</svg>');
        var old=document.querySelectorAll('link[rel~="icon"]');
        for(var i=0;i<old.length;i++)old[i].parentNode.removeChild(old[i]);
        var l=document.createElement('link');
        l.rel='icon';l.type='image/svg+xml';l.href=href;
        document.head.appendChild(l);
      }
    }
  }catch(_){}
  /* 3.3: the website cloak, on by default, also names this tab. The main
     script keeps a snapshot of it in ckNow (title + icon), because the list
     of websites doesn't exist yet at this point. A fresh install has no
     snapshot, so the default cloak (a Wikipedia article) is used. Normal mode, or
     "Cloak this launcher tab" off, leaves the name and icon above alone. */
  try{
    if(get('cloakMode','cloak')!=='normal'&&get('cloakSelf',true)!==false){
      var snap=get('ckNow',undefined),T,I;
      if(snap&&typeof snap==='object'&&snap.t){T=String(snap.t);I=String(snap.i||'')}
      else if(snap===undefined&&get('cloakSite','wp-algebra')==='wp-algebra'){T='Algebra - Wikipedia';I='https://en.wikipedia.org/static/favicon/wikipedia.ico'}
      if(T){
        /* drop the markup's stock <title> that came after cloak-early.js's */
        var ts=document.getElementsByTagName('title');
        for(var q=ts.length-1;q>0;q--)ts[q].parentNode.removeChild(ts[q]);
        document.title=T;
        if(I){
          var o=document.querySelectorAll('link[rel~="icon"]');
          for(var j=0;j<o.length;j++)o[j].parentNode.removeChild(o[j]);
          var k=document.createElement('link');k.rel='icon';k.href=I;k.setAttribute('data-id','1');
          document.head.appendChild(k);
        }
      }
    }
  }catch(_){}
})();
