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
 const replay=document.getElementById('replay');
 function show(){
  if(stage.isConnected)return;
  document.body.append(stage);
  document.querySelector('main').inert=true;
  document.addEventListener('keydown',key);
  stage.focus({preventScroll:true});
  timer=setTimeout(close,4600);
 }
 replay.onclick=show;
 reduce.addEventListener('change',()=>{if(reduce.matches)close()});
 let interacted=false;
 const cancelAuto=()=>interacted=true;
 for(const type of ['pointerdown','keydown','wheel'])document.addEventListener(type,cancelAuto,{once:true,passive:true});
 function launch(){
  if(document.hidden)return;
  document.removeEventListener('visibilitychange',launch);
  if(!interacted&&!reduce.matches)show();
 }
 const dom=new Promise(resolve=>{
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',resolve,{once:true});
  else resolve();
 });
 Promise.all([...ready,dom]).then(()=>{
  replay.hidden=false;
  // Telegram carries launch parameters in the fragment. Only skip real in-page links.
  if(['goose','bms','sites','mini','apps'].includes(new URLSearchParams(location.search).get('section')))return;
  if(location.hash.length>1&&document.getElementById(location.hash.slice(1)))return;
  document.addEventListener('visibilitychange',launch);
  launch();
 }).catch(()=>{});
})();
