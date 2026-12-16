/* 3.3: runs before the page's own <title> is even parsed, so with the website
   cloak on the tab's name is the cloak's from the very first moment, never
   the launcher's stock name. Setting document.title here creates the first
   <title> element; the stock one in the markup comes after it and is the
   one the browser ignores (preboot.js then removes it). The icon and
   everything else is done in preboot.js. Title only; it reads the snapshot
   the main script keeps in ckNow, or the default cloak on a fresh install. */
(function(){
  try{
    function get(k,d){try{var v=localStorage.getItem('ichl.'+k);return v===null?d:JSON.parse(v)}catch(_){return d}}
    if(get('cloakMode','cloak')==='normal'||get('cloakSelf',true)===false)return;
    var s=get('ckNow',undefined),T;
    if(s&&typeof s==='object'&&s.t)T=String(s.t);
    else if(s===undefined&&get('cloakSite','wp-algebra')==='wp-algebra')T='Algebra - Wikipedia';
    if(T)document.title=T;
  }catch(_){}
})();
