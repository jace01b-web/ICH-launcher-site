/* ======== js_repoloader.js ======== */
/* ===================== MULTI-FILE APPS (whole GitHub repos) =====================
   Some games are a folder of files (loader, .wasm, .data, css, images...). They can't be one srcdoc string, so:
   1. The file list comes from the GitHub API (git tree, with each file's hash). If that is rate-limited or
      blocked it falls back to jsDelivr's listing, then to the last list this device saw, then to the list
      baked into this launcher. A repo is never "unavailable" just because one service is down.
   2. Every file is downloaded from raw.githubusercontent.com, with jsDelivr mirrors as backup, and checked
      against its git hash. Downloads are kept in the browser cache keyed by that hash, so the next launch
      only re-downloads files that actually changed on GitHub (that's the auto-update).
   3. Site Saver ".js" packs (base64 files) and Brotli/gzip files are unpacked here, then every file gets a
      blob: URL. A tiny virtual file system is injected into the page so fetch/XHR/<script>/<img>/CSS all
      find their files, which works the same in about:blank, an iframe or a tab.
   Nothing here is per-game: a new repo only needs an entry in HUBS with a `repo` field.
   Very big apps can add `lazy` and `live` to it (see HALCYON in js/data/10-library.js). */
const RLCAM=`(function(){try{if(window.__rlCam)return;window.__rlCam=1;
var MP=MouseEvent.prototype,dx=Object.getOwnPropertyDescriptor(MP,'movementX'),dy=Object.getOwnPropertyDescriptor(MP,'movementY');
if(!dx||!dx.get||!dy||!dy.get)return;
var pn=function(){return window.performance&&performance.now?performance.now():Date.now()},quiet=0,skip=0,V=new WeakMap(),SPIKE=450;
function arm(ms,n){quiet=Math.max(quiet,pn()+ms);skip=Math.max(skip,n)}
['pointerlockchange','visibilitychange','fullscreenchange'].forEach(function(t){document.addEventListener(t,function(){arm(t==='pointerlockchange'?240:140,3)},true)});
['focus','blur','pageshow'].forEach(function(t){addEventListener(t,function(){arm(140,2)},true)});
arm(700,3);
function bad(e){var v=V.get(e);if(v!==undefined)return v;v=false;
 if(e.isTrusted){var t=e.type,mv=(t==='mousemove'||t==='pointermove'||t==='pointerrawupdate');
  if(pn()<quiet)v=true;
  else if(mv&&skip>0){skip--;v=true}
  else if(document.pointerLockElement){var x=dx.get.call(e),y=dy.get.call(e);if(Math.abs(x)>SPIKE||Math.abs(y)>SPIKE)v=true}}
 V.set(e,v);return v}
Object.defineProperty(MP,'movementX',{configurable:true,enumerable:true,get:function(){var v=dx.get.call(this);return bad(this)?0:v}});
Object.defineProperty(MP,'movementY',{configurable:true,enumerable:true,get:function(){var v=dy.get.call(this);return bad(this)?0:v}});
}catch(_){}})();`;

/* the virtual file system that runs inside the opened page. Its source is sent over as text, M is {path: blob url}. */
const RLVFS=function(M,B,K){try{   /* B: where the repo's files live on GitHub (streamed apps only). K: keep working after the launcher closes */
/* a page written into about:blank / an iframe has document.URL "about:srcdoc", and Unity (and plenty of other code) does new URL(x, document.URL), which throws. Give it a real-looking address. */
var fb=(location.origin&&location.origin!=='null'?location.origin:'https://game.invalid')+'/index.html';
try{if(!/^https?:/i.test(document.URL)){Object.defineProperty(document,'URL',{configurable:true,get:function(){return fb}});Object.defineProperty(document,'documentURI',{configurable:true,get:function(){return fb}})}}catch(_){}
var L={},KV={};for(var k in M){L[k.toLowerCase()]=M[k];KV[M[k]]=1}
function norm(p){var o=[];p.split('/').forEach(function(s){if(s==='..')o.pop();else if(s&&s!=='.')o.push(s)});return o.join('/')}
function look(u){
 if(u==null)return null;if(typeof u!=='string')u=String(u.url||u.href||u);
 if(B&&u.indexOf(B)===0)u=u.slice(B.length);
 if(/^blob:/i.test(u)){if(KV[u.split('#')[0]])return null;var r=u.replace(/^blob:(?:[a-z]+:\/\/[^\/]*|null)\//i,'');if(r===u)return null;u=r}
 if(/^(data:|javascript:|about:)/i.test(u))return null;
 var p=u.split('#')[0].split('?')[0];
 if(/^[a-z][a-z0-9+.\-]*:/i.test(p)||p.slice(0,2)==='//'){
  try{var a=new URL(u,location.href);if(a.origin!==location.origin&&a.protocol!=='about:')return null;p=a.pathname}catch(_){return null}}
 try{p=decodeURIComponent(p)}catch(_){}
 p=norm(p);var s=p.split('/');
 for(var i=0;i<s.length;i++){var c=s.slice(i).join('/');if(M[c])return M[c];if(L[c.toLowerCase()])return L[c.toLowerCase()]}
 return null}
var rf=window.fetch;
window.fetch=function(i,n){var m=look(i);if(m){return rf.call(this,m,(i&&i.url)?undefined:n)}return rf.apply(this,arguments)};
var xo=XMLHttpRequest.prototype.open;
XMLHttpRequest.prototype.open=function(a,u){var m=look(u);if(m){arguments[1]=m}return xo.apply(this,arguments)};
function hook(P,prop){try{var d=Object.getOwnPropertyDescriptor(P,prop);if(!d||!d.set)return;
 Object.defineProperty(P,prop,{configurable:true,enumerable:d.enumerable,get:d.get,set:function(v){var m=look(v);d.set.call(this,m||v)}})}catch(_){}}
hook(HTMLScriptElement.prototype,'src');hook(HTMLLinkElement.prototype,'href');hook(HTMLImageElement.prototype,'src');
hook(HTMLMediaElement.prototype,'src');hook(HTMLSourceElement.prototype,'src');hook(HTMLIFrameElement.prototype,'src');
var sa=Element.prototype.setAttribute;
Element.prototype.setAttribute=function(n,v){if((n==='src'||n==='href')&&typeof v==='string'){var m=look(v);if(m)v=m}return sa.call(this,n,v)};
var W=window.Worker;if(W){window.Worker=function(u,o){var m=look(u);return new W(m||u,o)};window.Worker.prototype=W.prototype}
var A=window.Audio;if(A){window.Audio=function(u){var a=new A();if(u!==undefined)a.src=u;return a};window.Audio.prototype=A.prototype}
/* the files handed over are blobs owned by the launcher tab, and they die with it. A desktop opens files all the time, so
   once it has started this page makes its own copies; pages inside it get their links pointed at the copies too. */
if(K)setTimeout(function(){
 var N={},pages=[],jobs=[];
 function own(k,b){var n=URL.createObjectURL(b);N[M[k]]=n;KV[n]=1;L[k.toLowerCase()]=n;M[k]=n}
 Object.keys(M).forEach(function(k){if(!/^blob:/i.test(M[k]))return;if(/\.html?$/i.test(k)){pages.push(k);return}
  jobs.push(rf.call(window,M[k]).then(function(r){return r.blob()}).then(function(b){own(k,b)}).catch(function(){}))});
 Promise.all(jobs).then(function(){pages.forEach(function(k){rf.call(window,M[k]).then(function(r){return r.text()}).then(function(t){
  t=t.replace(/blob:[^"'\s)<>\\]+/g,function(u){return N[u]||u});own(k,new Blob([t],{type:'text/html'}))}).catch(function(){})})});
},4000);
}catch(e){try{console.error('vfs',e)}catch(_){}}};

const RLSKIP=/(^|\/)(\.gitattributes|\.gitignore|license[^\/]*|readme[^\/]*|[^\/]*\.(bat|sh|md))$/i;
/* server-only files (Cloudflare Pages functions/config). A page never asks for them, and a
   failed download of one used to stop the whole app from opening, so they are never downloaded. */
const RLSERVER=/^(functions\/.*|_routes\.json|_headers|_redirects|wrangler\.(toml|jsonc?))$/i;
const RLPACK=/\.(ssp|br|gz|unityweb)\.js$/i;
const rlEnc=p=>p.split('/').map(encodeURIComponent).join('/');
const rlLS={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(_){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}}};
const RLNOW={};                   // repo -> the version opened last, for rlWatch
const rlVerKey=plan=>plan.map(p=>p.path+':'+p.ver).sort().join('|');   // sorted: each source lists the files in its own order
const RLMEM=new Map();            // repo -> {ver, urls:{path:blobUrl}} kept for this session so reopening is instant

function rlMime(p){
  p=p.toLowerCase().replace(/\.(br|gz|gzip|unityweb)$/,'');
  const m={wasm:'application/wasm',js:'application/javascript',mjs:'application/javascript',json:'application/json',css:'text/css',html:'text/html',htm:'text/html',
    png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',webp:'image/webp',svg:'image/svg+xml',ico:'image/x-icon',
    mp3:'audio/mpeg',ogg:'audio/ogg',wav:'audio/wav',mp4:'video/mp4',webm:'video/webm',woff:'font/woff',woff2:'font/woff2',ttf:'font/ttf',otf:'font/otf',txt:'text/plain'};
  const e=(p.match(/\.([a-z0-9]+)$/)||[])[1];
  return m[e]||'application/octet-stream';
}
async function rlJSON(url){
  const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),9000);
  try{const r=await fetch(url,{signal:ctl.signal,cache:'no-store'});if(!r.ok)throw new Error('HTTP '+r.status);return await r.json()}
  finally{clearTimeout(to)}
}
/* file list: [[path, version, size], ...] and which source it came from */
async function rlTree(R){
  const key='rl_tree_'+R.o+'/'+R.r;
  const srcs=[
    ['api',async()=>{const j=await rlJSON('https://api.github.com/repos/'+R.o+'/'+R.r+'/git/trees/'+encodeURIComponent(R.b)+'?recursive=1');
      if(!j.tree||j.truncated)throw new Error('bad tree');return j.tree.filter(x=>x.type==='blob').map(x=>[x.path,x.sha,x.size])}],
    ['jsdelivr',async()=>{const j=await rlJSON('https://data.jsdelivr.com/v1/package/gh/'+R.o+'/'+R.r+'@'+encodeURIComponent(R.b)+'/flat');
      if(!j.files||!j.files.length)throw new Error('bad list');return j.files.map(f=>[f.name.replace(/^\//,''),'jd:'+f.hash,f.size])}]
  ];
  if(R.live)srcs.push(['raw',()=>rlProbe(R,key)]);
  for(const [name,fn] of srcs){
    try{const t=await fn();if(t.length){rlLS.set(key,t);return{files:t,from:name}}}catch(_){}
  }
  const saved=rlLS.get(key);if(saved&&saved.length)return{files:saved,from:'saved'};
  return{files:R.files,from:'built-in'};
}
/* The file list without GitHub's API. The API allows 60 requests an hour for a whole network (a school shares one
   allowance) and jsDelivr doesn't take repos over 50 MB, so a big app would quietly stop updating. This asks
   raw.githubusercontent.com about each code file we know of, plus any new ones the page links to. Unchanged files are
   answered from the browser's cache, and the hashes come out the same as the API's. */
async function rlProbe(R,key){
  const saved=rlLS.get(key),known=saved&&saved.length?saved:(R.files||[]),entry=R.entry||'index.html';
  const at=p=>'https://raw.githubusercontent.com/'+R.o+'/'+R.r+'/refs/heads/'+encodeURIComponent(R.b)+'/'+rlEnc(p);
  const code=p=>/\.(js|css|html?|json)$/i.test(p)&&!(R.lazy&&R.lazy.test(p));
  const get=async p=>{const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),20000);
    try{const r=await fetch(at(p),{cache:'no-cache',signal:ctl.signal});if(r.status===404)return null;if(!r.ok)throw new Error('HTTP '+r.status);
      const b=new Uint8Array(await r.arrayBuffer()),sha=await rlGitSha(b);if(!sha)throw new Error('no hashing here');return{b,row:[p,sha,b.length]}}
    finally{clearTimeout(to)}};
  const first=await get(entry);if(!first)throw new Error('no entry page');
  const list=new Set(known.map(f=>f[0]).filter(code));list.delete(entry);
  for(const m of new TextDecoder().decode(first.b).matchAll(/(?:src|href)="([\w.\-\/]+\.(?:js|css))"/g))list.add(m[1]);
  const out=known.filter(f=>!code(f[0])).concat([first.row]),todo=[...list];
  await Promise.all(Array.from({length:8},async()=>{while(todo.length){const g=await get(todo.pop());if(g)out.push(g.row)}}));
  return out;
}
async function rlFetchBuf(url,onBytes){
  const ctl=new AbortController();let idle=setTimeout(()=>ctl.abort(),30000);
  try{
    const r=await fetch(url,{signal:ctl.signal});
    if(!r.ok)throw new Error('HTTP '+r.status);
    const total=+r.headers.get('content-length')||0;
    if(!r.body||!r.body.getReader){const b=new Uint8Array(await r.arrayBuffer());onBytes&&onBytes(b.length);return b}
    const rd=r.body.getReader(),parts=[];let n=0;
    for(;;){
      const {done,value}=await rd.read();if(done)break;
      parts.push(value);n+=value.length;onBytes&&onBytes(value.length);
      clearTimeout(idle);idle=setTimeout(()=>ctl.abort(),30000);
    }
    const out=new Uint8Array(n);let o=0;for(const p of parts){out.set(p,o);o+=p.length}
    return out;
  }finally{clearTimeout(idle)}
}
async function rlGitSha(b){
  if(!(window.crypto&&crypto.subtle))return null;
  const h=new TextEncoder().encode('blob '+b.length+'\0'),all=new Uint8Array(h.length+b.length);all.set(h);all.set(b,h.length);
  const d=new Uint8Array(await crypto.subtle.digest('SHA-1',all));
  return Array.from(d,x=>x.toString(16).padStart(2,'0')).join('');
}
/* downloads one file with mirrors. Checks the git hash; a mirror serving an old copy is skipped, but if every
   source disagrees the newest-looking copy is still used rather than failing. */
async function rlDownload(R,path,ver,onBytes){
  const e=rlEnc(path),base=R.o+'/'+R.r;
  const urls=[
    'https://raw.githubusercontent.com/'+base+'/refs/heads/'+encodeURIComponent(R.b)+'/'+e,
    'https://cdn.jsdelivr.net/gh/'+base+'@'+encodeURIComponent(R.b)+'/'+e,
    'https://fastly.jsdelivr.net/gh/'+base+'@'+encodeURIComponent(R.b)+'/'+e,
    'https://gcore.jsdelivr.net/gh/'+base+'@'+encodeURIComponent(R.b)+'/'+e,
    'https://raw.githubusercontent.com/'+base+'/'+encodeURIComponent(R.b)+'/'+e+(/^[0-9a-f]{40}$/.test(ver||'')?'?v='+ver:'')   // the ?v= gets past a copy GitHub still has cached from before a push
  ];
  let fallback=null,last;
  for(let round=0;round<2;round++){
    for(const u of urls){
      let got=0;
      try{
        const b=await rlFetchBuf(u,n=>{got+=n;onBytes&&onBytes(n)});
        if(!/^[0-9a-f]{40}$/.test(ver||''))return b;
        const sha=await rlGitSha(b);
        if(sha===null||sha===ver)return b;
        fallback=b;last=new Error('hash mismatch');
      }catch(err){last=new Error(path+' ('+u.split('/')[2]+'): '+(err&&err.message||err))}
      onBytes&&onBytes(-got);          // this attempt didn't count
    }
    if(fallback){fallback.rlOld=true;return fallback}      // an older copy: fine to run, but never saved as the new version
    await new Promise(r=>setTimeout(r,700));
  }
  throw last||new Error('download failed');
}
/* Site Saver pack: __ss_pack("path","BASE64") -> the real bytes */
function rlUnpack(buf){
  const dec=new TextDecoder('latin1'),head=dec.decode(buf.subarray(0,1024));
  const m=head.match(/^\s*__ss_pack\(\s*"(?:[^"\\]|\\.)*"\s*,\s*"/);
  if(!m)return buf;
  const start=m[0].length;let end=buf.length;
  while(end>start&&buf[end-1]!==34)end--;            // closing quote
  end--;
  let n=end-start,pad=0;
  if(buf[end-1]===61)pad++;if(buf[end-2]===61)pad++;
  const out=new Uint8Array((n/4)*3-pad),CH=4194304;let o=0;
  for(let i=start;i<end;i+=CH){
    const bin=atob(dec.decode(buf.subarray(i,Math.min(end,i+CH))));
    for(let j=0;j<bin.length;j++)out[o++]=bin.charCodeAt(j);
  }
  return out;
}
let rlBrotli=null;
async function rlBrotliSrc(R,treeFiles){
  if(rlBrotli)return rlBrotli;
  const own=treeFiles.find(f=>/(^|\/)brotli-decode\.js$/i.test(f[0]));
  let b;
  if(own)b=await rlDownload(R,own[0],own[1]);
  else b=await rlDownload({o:'dadasuki',r:'Shrek-Escape-The-Swamp',b:'main'},'_sdk/brotli-decode.js','');
  return rlBrotli=new TextDecoder().decode(b);
}
async function rlInflate(R,treeFiles,path,bytes){
  const head=new TextDecoder('latin1').decode(bytes.subarray(0,64));
  if(/UnityWeb Compressed Content \(brotli\)/.test(head)||/\.br$/i.test(path)){
    const src=await rlBrotliSrc(R,treeFiles);
    try{
      const wsrc=src+';onmessage=function(e){try{var r=BrotliDecode(new Int8Array(e.data));var b=r.byteLength===r.buffer.byteLength?r.buffer:r.buffer.slice(r.byteOffset,r.byteOffset+r.byteLength);postMessage({ok:b},[b])}catch(x){postMessage({err:String(x)})}};';
      const url=URL.createObjectURL(new Blob([wsrc],{type:'application/javascript'}));
      const w=new Worker(url);
      const copy=bytes.slice().buffer;
      const res=await new Promise((ok,bad)=>{w.onmessage=e=>e.data.ok?ok(new Uint8Array(e.data.ok)):bad(new Error(e.data.err));w.onerror=e=>bad(new Error('worker'));w.postMessage(copy,[copy])});
      w.terminate();URL.revokeObjectURL(url);return res;
    }catch(e){
      const fn=new Function(src+';return BrotliDecode')();       // no worker allowed: do it on this thread
      const r=fn(new Int8Array(bytes.buffer,bytes.byteOffset,bytes.length));return new Uint8Array(r.buffer,r.byteOffset,r.length);
    }
  }
  if(bytes[0]===0x1f&&bytes[1]===0x8b&&/\.(gz|gzip|unityweb)$/i.test(path)&&window.DecompressionStream){
    const st=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Uint8Array(await new Response(st).arrayBuffer());
  }
  return bytes;
}
/* turn the raw file list into the files the page actually asks for: packs become their real names, and the
   copy of a file that exists in both forms is only downloaded once */
function rlPlan(files){
  const have=new Set(files.map(f=>f[0])),plan=[];
  for(const [p,v,s] of files){
    if(RLSKIP.test(p)||RLSERVER.test(p))continue;
    if(RLPACK.test(p)){
      const real=p.replace(/\.ssp\.js$/i,'').replace(/\.js$/i,'');
      if(have.has(real))continue;                   // the plain file is there, ignore the pack copy
      plan.push({path:p,key:real,ver:v,size:s,pack:true});
    }else plan.push({path:p,key:p,ver:v,size:s,pack:false});
  }
  return plan;
}
const rlJoin=(dir,p)=>{const o=dir?dir.split('/'):[];p.split('/').forEach(s=>{if(s==='..')o.pop();else if(s&&s!=='.')o.push(s)});return o.join('/')};
function rlLookup(urls,dir,ref){
  if(!ref||/^(data:|blob:|#|[a-z][a-z0-9+.\-]*:|\/\/)/i.test(ref))return null;
  let p=ref.split('#')[0].split('?')[0];try{p=decodeURIComponent(p)}catch(_){}
  p=p.replace(/^\//,'');
  return urls[rlJoin(dir,p)]||urls[rlJoin('',p)]||null;
}
function rlRewriteCss(css,urls,dir){
  return css.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/gi,(m,q,u)=>{const b=rlLookup(urls,dir,u.trim());return b?'url('+q+b+q+')':m});
}
function rlInject(text,snippet){
  const tag='<script>'+snippet.replace(/<\/script/gi,'<\\/script')+'<\/script>';
  let m=text.match(/<head(\s[^>]*)?>/i);
  if(m)return text.slice(0,m.index+m[0].length)+tag+text.slice(m.index+m[0].length);
  m=text.match(/<html(\s[^>]*)?>/i);
  if(m)return text.slice(0,m.index+m[0].length)+'<head>'+tag+'</head>'+text.slice(m.index+m[0].length);
  m=text.match(/<!doctype[^>]*>/i);
  if(m)return text.slice(0,m.index+m[0].length)+tag+text.slice(m.index+m[0].length);
  return tag+text;
}
/* progress: fn(fraction 0..1, label) */
async function rlBuild(h,progress){
  const R=h.repo,id=R.o+'/'+R.r;
  progress&&progress(0,'Checking for updates');
  const t=await rlTree(R);
  const plan=rlPlan(t.files);
  const verKey=rlVerKey(plan);
  const entryPath=R.entry||'index.html';
  const base=R.lazy?'https://raw.githubusercontent.com/'+id+'/refs/heads/'+encodeURIComponent(R.b)+'/':'';
  const later=f=>!!(R.lazy&&R.lazy.test(f.path)),now=plan.filter(f=>!later(f));
  const mem=RLMEM.get(id);
  let urls,old=false;
  if(mem&&mem.ver===verKey){urls=mem.urls}
  else{
    let cache=null;try{if(window.caches)cache=await caches.open('rl-'+id)}catch(_){}
    const total=now.reduce((a,p)=>a+(p.size||0),0)||1;let done=0;
    const tick=(n,label)=>{done=Math.max(0,done+n);progress&&progress(Math.min(.97,done/total),label)};
    const data={};                                   // key -> Uint8Array (final bytes)
    const order=now.slice().sort((a,b)=>(b.size||0)-(a.size||0));
    let ni=0,err=null,fresh=0;const missing=[];
    const worker=async()=>{
      while(ni<order.length&&!err){
        const f=order[ni++],ck='https://rl.local/'+rlEnc(f.path);
        try{
          let bytes=null;
          if(cache){
            try{const r=await cache.match(ck);if(r&&r.headers.get('x-v')===String(f.ver)){bytes=new Uint8Array(await r.arrayBuffer());tick(f.size||bytes.length,'Loading')}}catch(_){}
          }
          if(!bytes){
            let b=await rlDownload(R,f.path,f.ver,n=>tick(n,'Downloading'));
            const was=b.rlOld;if(was)old=true;
            if(f.pack)b=rlUnpack(b);
            bytes=b;fresh++;
            if(cache&&!was){try{await cache.put(ck,new Response(bytes.slice(),{headers:{'x-v':String(f.ver)}}))}catch(_){}}
          }
          data[f.key]=await rlInflate(R,t.files,f.key,bytes);
        }catch(e){
          if(/\.(ico|png|jpe?g|gif|svg|webp|mp3|ogg|wav|woff2?|ttf|otf)$/i.test(f.key)){missing.push(f.key);try{console.warn('Relay loader: skipped',f.key,e)}catch(_){}}   // an icon or picture that won't download shouldn't stop the game
          else err=e;
        }
      }
    };
    await Promise.all([worker(),worker(),worker()]);
    if(err)throw err;
    if(cache){                                       // drop files that no longer exist on GitHub
      try{const keep=new Set(now.map(p=>'https://rl.local/'+rlEnc(p.path)));for(const rq of await cache.keys())if(!keep.has(rq.url))await cache.delete(rq)}catch(_){}
    }
    progress&&progress(.98,'Starting');
    urls={};
    const css=[],pages=[];
    for(const f of plan)if(later(f))urls[f.key]=base+rlEnc(f.path)+'?v='+encodeURIComponent(String(f.ver).slice(0,16));
    for(const f of now){
      if(!data[f.key])continue;
      if(/\.css$/i.test(f.key)){css.push(f);continue}
      if(base&&f.key!==entryPath&&/\.html?$/i.test(f.key)){pages.push(f);continue}
      let fb=data[f.key];
      for(const [file,a,b] of R.patch||[])if(file===f.key)fb=new TextEncoder().encode(new TextDecoder().decode(fb).split(a).join(b));
      if(/(^|\/)offline-shim\.js$/i.test(f.key))fb=new TextEncoder().encode(new TextDecoder().decode(fb).replace(/document\.currentScript/g,'null'));   // our file system does its job; this keeps only its resolution cap
      urls[f.key]=URL.createObjectURL(new Blob([fb],{type:rlMime(f.key)}));
    }
    for(const f of css){                             // stylesheets point at images, so they go last
      const dir=f.key.includes('/')?f.key.replace(/\/[^\/]*$/,''):'';
      const txt=rlRewriteCss(new TextDecoder().decode(data[f.key]),urls,dir);
      urls[f.key]=URL.createObjectURL(new Blob([txt],{type:'text/css'}));
    }
    for(const f of pages)urls[f.key]=URL.createObjectURL(new Blob([rlPage(new TextDecoder().decode(data[f.key]),f.key,urls,base)],{type:'text/html'}));   // pages the app opens inside itself get the file system too
    if(!old)RLMEM.set(id,{ver:verKey,urls});
    while(RLMEM.size>2)RLMEM.delete(RLMEM.keys().next().value);   // don't hold every game's files at once
    rlLS.set('rl_ver_'+id,{ver:verKey,at:Date.now(),from:t.from,fresh});
  }
  /* the entry page */
  let entry=entryPath;
  if(!plan.some(p=>p.key===entry)){const e=plan.find(p=>/^[^\/]+\.html?$/i.test(p.key));if(e)entry=e.key;else throw new Error('No page to open in '+id)}
  RLNOW[id]=old?verKey+'!':verKey;
  progress&&progress(1,'Ready');
  return rlPage(await (await fetch(urls[entry])).text(),entry,urls,base,!!base);
}
/* one page with its links pointed at our copies and the file system in front of it */
function rlPage(html,entry,urls,base,keep){
  html=html.replace(/<meta[^>]+http-equiv\s*=\s*["']?content-security-policy["']?[^>]*>/gi,'');
  const dir=entry.includes('/')?entry.replace(/\/[^\/]*$/,''):'';
  /* offline-shim.js from the export tries to serve files itself; ours does that now, so it only keeps the resolution cap */
  html=html.replace(/(\s(?:src|href|poster|data-src)\s*=\s*)(["'])(.*?)\2/gi,(m,a,q,v)=>{const b=rlLookup(urls,dir,v);return b?a+q+b+q:m});
  html=rlRewriteCss(html,urls,dir);
  const map={};for(const k in urls){map[k]=urls[k];if(dir&&k.startsWith(dir+'/'))map[k.slice(dir.length+1)]=urls[k]}
  const snip='('+RLVFS.toString()+')('+JSON.stringify(map).replace(/<\//g,'<\\/')+(base?','+JSON.stringify(base)+','+!!keep:'')+');\n'+RLCAM;
  html=rlInject(html,snip);
  /* anything the file system can't catch (a background picture set from a style) still finds its file on GitHub */
  if(base)html=html.replace('<script>','<base href="'+esc(base+(dir?rlEnc(dir)+'/':''))+'"><script>');
  return html;
}
/* every app that opens as text goes through here: whole repos are built, single files get the camera guard */
async function appText(h,progress){
  if(h.repo)return rlBuild(h,progress);
  return rlInject(await fetchText(h.url),RLCAM);
}
const needsText=h=>!!h.repo||isRaw(h.url);
/* a progress toast that stays until the app is ready */
function rlProgress(name){
  const t=document.createElement('div');t.className='toast load';t.innerHTML='<i></i><span></span>';
  const s=t.querySelector('span');s.textContent='Loading '+name+'…';
  toasts.appendChild(t);
  let last=0;
  return{fn:(f,label)=>{const now_=Date.now();if(f<1&&now_-last<150)return;last=now_;s.textContent=(label||'Loading')+' '+name+(f>0&&f<1?' · '+Math.round(f*100)+'%':'…')},
    done:()=>t.remove()};
}
/* Live updates for an app with `live:true`: every launch already gets the newest version, and while it stays open this
   looks again every 10 minutes. A new version is offered, never forced, so nobody loses what they're doing.
   f: the app's frame. alive(): false once that frame shows something else. */
const RLWATCH=600000;
function rlWatch(h,f,alive){
  if(!h.repo||!h.repo.live)return;
  const id=h.repo.o+'/'+h.repo.r;let mine=RLNOW[id],skip='',busy=false,bar=null,last=Date.now();
  const ok=()=>{try{return f.isConnected&&!!f.ownerDocument.defaultView&&!f.ownerDocument.defaultView.closed&&(!alive||alive())}catch(_){return false}};
  const hide=()=>{if(bar){bar.remove();bar=null}};
  const stop=()=>{clearInterval(iv);hide();removeEventListener('pagehide',stop)};      // the update comes from this launcher tab, so the offer goes when it does
  const update=async()=>{
    const s=bar&&bar.querySelector('span'),bs=bar?[...bar.querySelectorAll('button')]:[];
    bs.forEach(b=>b.disabled=true);busy=true;
    try{const text=await rlBuild(h,(fr)=>{if(s)s.textContent='Updating '+h.name+(fr>0&&fr<1?' · '+Math.round(fr*100)+'%':'…')});
      if(ok()){mine=RLNOW[id];f.srcdoc=text}hide()}
    catch(_){if(s)s.textContent='Couldn’t download the update.';bs.forEach(b=>b.disabled=false)}
    busy=false;
  };
  const offer=ver=>{
    if(bar)return;const d=f.ownerDocument;
    bar=d.createElement('div');bar.setAttribute('role','status');
    bar.style.cssText='position:fixed;left:50%;top:64px;transform:translateX(-50%);z-index:2147483000;display:flex;align-items:center;gap:8px;max-width:calc(100vw - 24px);box-sizing:border-box;padding:8px 8px 8px 12px;border-radius:14px;background:#101013;border:1px solid rgba(255,255,255,.18);box-shadow:0 18px 50px -14px rgba(0,0,0,.9);color:#f4f4f5;font:550 13px/1.35 Inter,system-ui,sans-serif';
    bar.innerHTML='<img alt="" width="24" height="24" style="border-radius:7px;flex:none" src="'+iconSrc(h)+'"><span style="margin-right:6px">'+esc(h.name)+' has an update. It reloads the page, so finish up first.</span>'
      +'<button type="button" style="font:650 13px Inter,system-ui,sans-serif;border:0;border-radius:9px;padding:8px 12px;background:#fff;color:#0b0b0d;cursor:pointer;white-space:nowrap">Update now</button>'
      +'<button type="button" style="font:550 13px Inter,system-ui,sans-serif;border:0;border-radius:9px;padding:8px 10px;background:transparent;color:#c4c4cc;cursor:pointer">Later</button>';
    const b=bar.querySelectorAll('button');b[0].onclick=update;b[1].onclick=()=>{skip=ver;hide()};
    d.body.appendChild(bar);
  };
  const look=async()=>{
    if(!ok()){stop();return}
    if(busy||bar||Date.now()-last<RLWATCH-5000)return;
    last=Date.now();busy=true;
    try{const t=await rlTree(h.repo);if(t.from==='api'||t.from==='raw'){const v=rlVerKey(rlPlan(t.files));   // jsDelivr's hashes are a different kind, so they can't be compared
      if(v!==mine&&v!==skip&&ok())offer(v)}}catch(_){}
    busy=false;
  };
  const iv=setInterval(look,60000);addEventListener('pagehide',stop);
}
