/* ======== js_fetchtext.js ======== */
async function fetchText(url){
  let last;
  for(let i=0;i<3;i++){
    const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),20000);
    try{
      const r=await fetch(url+(url.includes('?')?'&':'?')+'v='+Date.now()+i,{cache:'no-store',signal:ctl.signal});
      if(!r.ok)throw new Error('HTTP '+r.status);
      const t=await r.text();clearTimeout(to);
      if(t.trim().length<80)throw new Error('Empty file');
      return t;
    }catch(e){clearTimeout(to);last=e;if(i<2)await new Promise(res=>setTimeout(res,500*(i+1)))}
  }
  throw last;
}

/* ======== js_openhelp.js ======== */
const isRaw=u=>/raw\.githubusercontent\.com/.test(u||'');

