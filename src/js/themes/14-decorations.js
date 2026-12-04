/* ===================== DECORATIONS ===================== */
let hwBurstOn=false;
function buildDeco(t){
  let h='';
  if(t.special==='xmas')h+=xmBuild();
  if(t.special==='hanukkah')h+=hkBuild();
  if(t.special==='halloween')h+=hwBuild();
  if(t.special==='aurora')h+='<i class="aur"></i><i class="aur b"></i>';
  if(t.special==='neon')h+='<i class="grid3d"></i>';
  if(t.special==='pride')h+='<i class="rbar"></i>';
  if(t.lights&&t.special!=='xmas')h+='<div class="lights">'+Array.from({length:22},(_,i)=>'<i style="--lc:'+t.lights[i%t.lights.length]+';--ld:-'+(i*.37).toFixed(2)+'s"></i>').join('')+'</div>';
  (t.hang||[]).forEach(([e,x,l,s])=>{h+='<span class="hang" style="left:'+x+'%;--l:'+l+'px;--s:'+s+'px;animation-delay:-'+(x%5)+'s"><u></u><b>'+e+'</b></span>'});
  (t.dc||[]).forEach(([e,c],i)=>{h+='<span class="dc" style="'+c+';animation-delay:-'+i*2+'s">'+e+'</span>'});
  return h;
}
function hwBurst(){
  const em=['🎃','🦇','👻','🕸️','🍬','💀'];
  for(let i=0;i<22;i++){const e=document.createElement('b');e.className='hw-pop';e.style.cssText='--x:'+(20+Math.random()*60)+'vw;--y:'+(55+Math.random()*25)+'vh;--dx:'+((Math.random()-.5)*220)+'px;--r:'+((Math.random()-.5)*80)+'deg;animation-delay:'+(Math.random()*.35)+'s;font-weight:400';e.textContent=em[i%em.length];document.body.appendChild(e);setTimeout(()=>e.remove(),2200)}
}

