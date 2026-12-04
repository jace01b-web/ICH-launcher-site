function xmBuild(){
  const W=900,H=44,N=9,w=W/N,sag=30;
  let d='M0,0';for(let i=0;i<N;i++)d+=' Q'+(i*w+w/2)+','+(2*sag)+' '+((i+1)*w)+',0';
  const cols=['#ff4d5a','#ffd166','#3ddc84','#4cc9f0','#ff9ad5'];
  let bulbs='',k=0;
  for(let i=0;i<N;i++)for(let j=1;j<=3;j++){const t=j/4,x=(i*w+t*w)/W*100,y=4*sag*t*(1-t);
    bulbs+='<i class="xm-b" style="left:'+x.toFixed(2)+'%;top:'+(y*H/H).toFixed(1)+'px;--lc:'+cols[k%cols.length]+';--ld:-'+(k*.43).toFixed(2)+'s"></i>';k++}
  const garland='<div class="xm-gar"><svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-hidden="true"><path d="'+d+'" fill="none" stroke="#0f5a2e" stroke-width="9" stroke-linecap="round" vector-effect="non-scaling-stroke"/><path d="'+d+'" fill="none" stroke="#2fae5f" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 3" vector-effect="non-scaling-stroke"/><path d="'+d+'" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="1.5" stroke-dasharray="1 7" vector-effect="non-scaling-stroke"/></svg>'+bulbs+'</div>';
  const orn=[[12,46,30,'#ff4d5a'],[31,92,26,'#ffd166'],[56,64,32,'#4cc9f0'],[78,104,28,'#ff4d5a'],[93,58,24,'#3ddc84']].map(([x,l,s,c],i)=>'<span class="xm-o" style="left:'+x+'%;--l:'+l+'px;--s:'+s+'px;--oc:'+c+';animation-delay:-'+(i*1.1).toFixed(1)+'s"><u></u><b></b></span>').join('');
  const tree='<svg class="xm-tree" viewBox="0 0 160 220" aria-hidden="true"><defs><linearGradient id="xmg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2fae5f"/><stop offset="1" stop-color="#0d4a27"/></linearGradient><radialGradient id="xms"><stop offset="0" stop-color="#fff6c2"/><stop offset="1" stop-color="#ffd166"/></radialGradient></defs><rect x="68" y="188" width="24" height="26" rx="3" fill="#6b3f1d"/><path d="M80 52L130 112H30z" fill="url(#xmg)"/><path d="M80 82L142 154H18z" fill="url(#xmg)"/><path d="M80 118L154 196H6z" fill="url(#xmg)"/><path d="M80 14l6.4 16.5 17.6 1-13.6 11.2 4.5 17.1L80 49.8 65.1 59.8l4.5-17.1L56 31.5l17.6-1z" fill="url(#xms)" class="xm-star"/><g class="xm-tl"><circle cx="64" cy="98" r="4" fill="#ff4d5a"/><circle cx="98" cy="108" r="4" fill="#4cc9f0"/><circle cx="52" cy="140" r="4.5" fill="#ffd166"/><circle cx="82" cy="144" r="4.5" fill="#ff4d5a"/><circle cx="112" cy="136" r="4.5" fill="#ff9ad5"/><circle cx="36" cy="180" r="5" fill="#4cc9f0"/><circle cx="72" cy="178" r="5" fill="#ff9ad5"/><circle cx="104" cy="182" r="5" fill="#ffd166"/><circle cx="132" cy="178" r="5" fill="#ff4d5a"/><circle cx="82" cy="72" r="3.5" fill="#ffd166"/></g></svg>';
  const gifts='<div class="xm-gifts"><i style="--w:44px;--h:36px;--g:#ff4d5a"></i><i style="--w:34px;--h:46px;--g:#4cc9f0"></i><i style="--w:40px;--h:28px;--g:#ffd166"></i></div>';
  const pine=(x,h,o)=>'<svg class="xm-pine" style="left:'+x+'%;height:'+h+'px;opacity:'+o+'" viewBox="0 0 40 60" aria-hidden="true"><path d="M20 0L34 22H26L38 42H27L40 60H0L13 42H2L14 22H6z" fill="#0b3d22"/><path d="M20 0L26 12H14z" fill="rgba(255,255,255,.7)"/><path d="M14 22L20 30 26 22z" fill="rgba(255,255,255,.55)"/></svg>';
  const hills='<svg class="xm-hills" viewBox="0 0 1200 160" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="xmh1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9f3ff" stop-opacity=".5"/><stop offset="1" stop-color="#9fb8d8" stop-opacity=".08"/></linearGradient><linearGradient id="xmh2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="#bcd0ea" stop-opacity=".1"/></linearGradient></defs><path d="M0 90C140 40 260 60 400 84S650 30 800 62 1050 40 1200 80V160H0z" fill="url(#xmh1)"/><path d="M0 120C180 80 320 110 500 108S800 70 1000 104 1150 100 1200 112V160H0z" fill="url(#xmh2)"/></svg>';
  const stars='<i class="xm-stars"></i><i class="xm-aur"></i><i class="xm-aur b"></i>';
  const snowL='<i class="xm-sn s1"></i><i class="xm-sn s2"></i><i class="xm-sn s3"></i>';
  const sparks=[[3,3,1.5,-.2,-8],[9,4,1.9,-.9,10],[14,3,1.3,-1.1,-6],[6,5,1.7,-.5,12],[12,3,1.4,-.7,-12],[1,4,2,-1.5,6],[17,3,1.6,-1.3,-4]].map(([y,s,d,l,dy])=>'<i class="xm-spk" style="--y:'+y+'px;--s:'+s+'px;--d:'+d+'s;--dl:'+l+'s;--dy:'+dy+'px"></i>').join('');
  /* Santa, the sleigh and three reindeer drawn as one SVG that faces the way it flies (right).
     The red nose, its glow, the halo and the trail are all part of the same moving group. */
  const sleighSvg=`<svg class="xm-svg" viewBox="0 0 400 112" aria-hidden="true"><defs>
<linearGradient id="xs-red" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff5b6a"/><stop offset="1" stop-color="#b3202f"/></linearGradient>
<radialGradient id="xs-nose"><stop offset="0" stop-color="#ff4558" stop-opacity=".95"/><stop offset=".3" stop-color="#ff2b3d" stop-opacity=".5"/><stop offset="1" stop-color="#ff2b3d" stop-opacity="0"/></radialGradient>
<g id="xs-deer">
<path d="M16 36L3 56" stroke="#8a5428" stroke-width="4.2" stroke-linecap="round" fill="none"/>
<path d="M46 38L62 54" stroke="#8a5428" stroke-width="4.2" stroke-linecap="round" fill="none"/>
<ellipse cx="3" cy="29" rx="5.5" ry="3.4" fill="#fff4dc" transform="rotate(-25 3 29)"/>
<ellipse cx="29" cy="32" rx="23" ry="11.5" fill="#c47c3e"/>
<ellipse cx="30" cy="38" rx="16" ry="5" fill="#e8b782" opacity=".55"/>
<path d="M22 38L10 58" stroke="#a9692f" stroke-width="4.4" stroke-linecap="round" fill="none"/>
<path d="M40 40L51 59" stroke="#a9692f" stroke-width="4.4" stroke-linecap="round" fill="none"/>
<path d="M44 26L55 13L63 19L53 38Z" fill="#c47c3e"/>
<ellipse cx="63" cy="15" rx="9.5" ry="6" fill="#c47c3e" transform="rotate(22 63 15)"/>
<ellipse cx="70" cy="19" rx="4.4" ry="3.2" fill="#e5ab72" transform="rotate(22 70 19)"/>
<circle cx="65" cy="12.5" r="1.3" fill="#2b1a0f"/>
<path d="M57 9L54 2L61 7Z" fill="#a9692f"/>
<path d="M60 8L58 -4M58.5 -1L52 -5M59 3L54 1M64 8L69 -3M67.5 0L73 -3.5" stroke="#f3dca8" stroke-width="2" stroke-linecap="round" fill="none"/>
<path d="M44 25Q51 36 43 40" stroke="#ffd166" stroke-width="2.4" fill="none"/>
<circle cx="47.5" cy="34" r="2" fill="#ffd166"/>
</g></defs>
<path d="M108 66L194 68L276 58L358 48" stroke="#ffd166" stroke-width="1.3" fill="none" opacity=".8"/>
<g transform="translate(150 38)"><g class="xm-dr d1"><use href="#xs-deer"/></g></g>
<g transform="translate(232 28)"><g class="xm-dr d2"><use href="#xs-deer"/></g></g>
<g transform="translate(314 18)"><g class="xm-dr d3"><use href="#xs-deer"/>
<g class="xm-nl"><circle cx="70.5" cy="19" r="34" fill="url(#xs-nose)"/><circle cx="70.5" cy="19" r="3.6" fill="#ff2b3d"/><circle cx="69.6" cy="18" r="1.1" fill="#ffd0d4"/></g></g></g>
<g class="xm-slg">
<ellipse cx="22" cy="56" rx="15" ry="13" fill="#8a5a2b"/><path d="M14 46Q22 40 30 46" stroke="#ffd166" stroke-width="2.4" fill="none"/>
<rect x="26" y="38" width="12" height="11" rx="2" fill="#4cc9f0"/><path d="M32 38V49M26 43.5H38" stroke="#fff" stroke-width="1.6"/>
<path d="M44 66Q44 42 62 40Q80 42 80 66Z" fill="#e63946"/>
<rect x="44" y="58" width="36" height="5" fill="#2a1a10"/><rect x="58" y="57" width="8" height="7" rx="1" fill="#ffd166"/>
<g class="xm-arm"><path d="M74 50Q88 46 92 34" stroke="#e63946" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="92.5" cy="32.5" r="4.2" fill="#fff"/></g>
<circle cx="63" cy="30" r="8.5" fill="#f6c9a0"/>
<path d="M54.5 31Q56 47 63 48Q70 47 71.5 31Q63 37 54.5 31Z" fill="#fff"/>
<path d="M57 32Q63 36 69 32Q66 39 63 37Q60 39 57 32Z" fill="#fff"/>
<circle cx="66.5" cy="28.5" r="1.1" fill="#2b1a0f"/><circle cx="68.6" cy="31" r="1.6" fill="#f09a7a"/>
<path d="M53.5 25Q55 6 66 4Q76 6 73 25Z" fill="#e63946"/><rect x="52" y="22.5" width="23" height="6" rx="3" fill="#fff"/><circle cx="66" cy="3.5" r="4.2" fill="#fff"/>
<path d="M6 102H92C108 102 114 90 107 80" stroke="#f1d98f" stroke-width="4.5" stroke-linecap="round" fill="none"/>
<path d="M26 102V92M78 102V92" stroke="#c9a227" stroke-width="3" stroke-linecap="round"/>
<path d="M8 64H98Q104 62 108 54Q109 74 100 88Q95 95 84 95H22Q10 95 8 78Z" fill="url(#xs-red)"/>
<path d="M10 72H100" stroke="#ffd166" stroke-width="2.6" stroke-linecap="round" opacity=".9"/>
</g></svg>`;
  const sleigh='<div class="xm-lane"><div class="xm-fly"><div class="xm-arc"><div class="xm-bob"><div class="xm-row"><i class="xm-halo"></i><span class="xm-trail"><i class="xm-tb"></i>'+sparks+'</span>'+sleighSvg+'</div></div><span class="xm-gf g1">🎁</span><span class="xm-gf g2">🎁</span><span class="xm-gf g3">⭐</span></div></div></div>';
  /* far row (small, faint) then near row (taller), spread across the whole window */
  const pines2=[[1,50,.3],[4,66,.4],[8,44,.3],[11,78,.42],[16,52,.34],[22,40,.3],[27,70,.4],[31,48,.32],[37,86,.44],[43,46,.3],[48,62,.38],[53,42,.3],[58,90,.44],[63,50,.32],[69,72,.4],[74,44,.3],[79,84,.44],[84,54,.34],[89,46,.3],[93,76,.42],[97,58,.36]].map(([x,h,o])=>pine(x,h,o)).join('');
  const snowman=(x,w)=>'<svg class="xm-sm" style="left:'+x+'%;--w:'+w+'px" viewBox="-6 0 92 112" aria-hidden="true"><defs><radialGradient id="xsm" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#b9cde6"/></radialGradient></defs><g fill="none" stroke="#6b3f1d" stroke-width="3" stroke-linecap="round"><path d="M18 52L3 40M62 52L77 38M3 40L-2 34M77 38L82 32"/></g><circle cx="40" cy="84" r="25" fill="url(#xsm)"/><circle cx="40" cy="50" r="18" fill="url(#xsm)"/><circle cx="40" cy="24" r="13" fill="url(#xsm)"/><rect x="29" y="4" width="22" height="9" rx="1.5" fill="#222"/><rect x="25" y="12" width="30" height="3.5" rx="1.7" fill="#222"/><rect x="29" y="9" width="22" height="2.5" fill="#e63946"/><circle cx="35" cy="22" r="1.8" fill="#222"/><circle cx="45" cy="22" r="1.8" fill="#222"/><path d="M40 26L54 29L40 31Z" fill="#ff8c1a"/><path d="M26 37Q40 44 54 37L53 43Q40 50 27 43Z" fill="#e63946"/><rect x="48" y="40" width="6" height="16" rx="2" fill="#e63946"/><g fill="#222"><circle cx="40" cy="58" r="2"/><circle cx="40" cy="68" r="2"/><circle cx="40" cy="80" r="2.2"/><circle cx="40" cy="92" r="2.2"/></g></svg>';
  const snowmen=snowman(8.5,86)+snowman(17.5,60)+snowman(88,70);
  const tree2=tree.replace('class="xm-tree"','class="xm-tree t2"');
  return '<div class="xm-deco"><i class="xm-glow"></i>'+stars+hills+snowL+'<i class="xm-snow"></i>'+pines2+tree+tree2+snowmen+gifts+'<div class="xm-c">'+garland+orn+sleigh+'</div><i class="xm-frost"></i></div>';
}
