/* ===================== CLICK EFFECT =====================
   A ring that opens where you press, with a few sparks on Full. The pieces are made once and used again, and only
   position, size and opacity move, so a click costs next to nothing. Clicks inside an app belong to the app. */
const CE={i:0,set:[]};
function ceMake(){
  const b=document.createElement('div');b.className='ce';b.setAttribute('aria-hidden','true');b.innerHTML='<i class="ce-r"></i>'+'<i class="ce-s"></i>'.repeat(7);
  document.body.appendChild(b);return{b,r:b.firstChild,s:[...b.querySelectorAll('.ce-s')]};
}
addEventListener('pointerdown',e=>{
  const lv=effects();if(lv==='off'||e.button||store.get('clickFx',true)===false||ROOT.classList.contains('covered'))return;
  const c=CE.set[CE.i%4]||(CE.set[CE.i%4]=ceMake());CE.i++;
  c.b.style.transform='translate3d('+e.clientX+'px,'+e.clientY+'px,0)';
  c.r.animate([{opacity:1,transform:'scale(.12)'},{opacity:.8,offset:.4},{opacity:0,transform:'scale(1)'}],{duration:480,easing:'cubic-bezier(.15,.8,.3,1)'});
  if(lv!=='full')return;
  const a0=Math.random()*6.28;
  c.s.forEach((s,i)=>{
    const a=a0+i*6.283/7+Math.random()*.4,d=26+Math.random()*16,t=n=>'translate3d('+(Math.cos(a)*n).toFixed(1)+'px,'+(Math.sin(a)*n).toFixed(1)+'px,0) rotate('+a.toFixed(2)+'rad)';
    s.animate([{opacity:1,transform:t(9)+' scaleX(1)'},{opacity:1,offset:.45},{opacity:0,transform:t(d)+' scaleX(.15)'}],{duration:430+Math.random()*120,easing:'cubic-bezier(.1,.7,.3,1)'});
  });
},{passive:true,capture:true});
