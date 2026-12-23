(()=>{
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const stage=document.createElement('button');
 stage.id='altaiIntro';
 stage.type='button';
 stage.setAttribute('aria-label','Пропустить заставку и открыть меню');
 stage.innerHTML='<span class="mint"><span class="disc"><i></i><i></i></span></span><span class="signature">GUSEVMADE<small>Здесь зарождается<br>цифровое будущее</small></span><span class="skip">Пропустить ›</span>';
 const disc=stage.querySelector('.disc');
 for(let i=0;i<80;i++){
  const edge=document.createElement('b');
  edge.style.transform='rotateZ('+i*4.5+'deg) translateY(-49.94em) rotateX(90deg)';
  edge.style.filter='brightness('+(0.76+0.36*Math.cos(i*Math.PI/40))+')';
  disc.append(edge);
 }
 let timer;
 function close(){
  clearTimeout(timer);
  stage.remove();
  document.querySelector('main').inert=false;
  document.removeEventListener('keydown',key);
 }
 function key(e){if(e.key==='Escape')close()}
 stage.onclick=close;
 const ready=['altai.webp','eagle-gold.webp'].map(src=>{
  const img=new Image();img.src=src;return img.decode();
 });
 const start=performance.now();
 function show(){
  if(reduce.matches||!document.body)return;
  document.body.append(stage);
  document.querySelector('main').inert=true;
  document.addEventListener('keydown',key);
  stage.focus({preventScroll:true});
  timer=setTimeout(close,4600);
 }
 Promise.all(ready).then(()=>{
  const replay=document.createElement('button');
  replay.type='button';replay.textContent='Повторить заставку';replay.className='cta';
  document.querySelector('footer').before(replay);
  replay.onclick=show;
  function sync(){replay.hidden=reduce.matches;if(reduce.matches)close()}
  reduce.addEventListener('change',sync);sync();
  let first=true;
  try{first=!sessionStorage.getItem('altaiSeen')}catch{}
  if(first&&performance.now()-start<1300&&!scrollY&&!location.hash&&!document.hidden&&document.activeElement===document.body&&!reduce.matches){
   show();try{sessionStorage.setItem('altaiSeen','1')}catch{}
  }
 }).catch(()=>{});
})();
