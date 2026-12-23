const scene=document.querySelector('.scene');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
function tilt(x=0,y=0){
 if(light||reduce.matches)x=y=0;
 scene.style.backgroundPosition='center '+(50+Math.max(-1,Math.min(1,y))*4)+'%';
 scene.style.setProperty('--x',Math.max(-1,Math.min(x,1)));
 scene.style.setProperty('--y',Math.max(-1,Math.min(y,1)));
}
scene.onpointermove=e=>{
 const r=scene.getBoundingClientRect();
 tilt(2*(e.clientX-r.left)/r.width-1,2*(e.clientY-r.top)/r.height-1);
};
scene.onpointerleave=()=>tilt();
const motion=get('motion');
let baseline;
function orientation(e){
 if(e.beta==null||e.gamma==null)return;
 baseline??=[e.gamma,e.beta];
 tilt((e.gamma-baseline[0])/20,(e.beta-baseline[1])/20);
}
function stopTilt(){
 removeEventListener('deviceorientation',orientation);
 baseline=null;tilt();motion.setAttribute('aria-pressed','false');motion.textContent='Включить наклон';
 motion.hidden=light||reduce.matches||!window.DeviceOrientationEvent||!navigator.maxTouchPoints;
}
stopTilt();reduce.addEventListener('change',stopTilt);
motion.onclick=async()=>{
 if(motion.getAttribute('aria-pressed')==='true')return stopTilt();
 try{
  if(DeviceOrientationEvent.requestPermission&&await DeviceOrientationEvent.requestPermission()!=='granted')throw Error();
  addEventListener('deviceorientation',orientation);
  motion.setAttribute('aria-pressed','true');motion.textContent='Отключить наклон';
 }catch{motion.textContent='Нет доступа к датчику'}
};
const cards=[...get('gallery').querySelectorAll('article')];
let slides=cards,pos=0;
const groups={1:[0,1,2,3,4,5,6,7,8],3:[0,1,2],4:[4],5:[5,6],6:[3],7:[7],8:[8,4]};
function show(n){
 pos=(n+slides.length)%slides.length;
 for(const card of cards)card.hidden=card!==slides[pos];
 get('count').textContent=(pos+1)+' / '+slides.length;
 get('prev').disabled=get('next').disabled=slides.length<2;
 if(window.cardChanged)window.cardChanged(slides[pos]);
 const img=slides[pos].querySelector('img');
 get('zoom').hidden=!img;
 if(img)img.loading='eager';
}
function group(i){
 slides=groups[i].map(n=>cards[n]);show(0);
 get('portfolio').textContent=i===1?'Портфолио':items[i][1];
 get('all').hidden=i===1;
}
get('prev').onclick=()=>show(pos-1);
get('next').onclick=()=>show(pos+1);
get('all').onclick=()=>group(1);
get('zoom').onclick=()=>{
 const img=slides[pos].querySelector('img');
 get('full').src=img.src;get('full').alt=img.alt;get('photo').showModal();
};
get('gallery').onkeydown=e=>{
 if(e.key==='ArrowRight')show(pos+1);
 if(e.key==='ArrowLeft')show(pos-1);
};
let start;
get('gallery').ontouchstart=e=>start=e.touches.length===1?e.touches[0]:null;
get('gallery').ontouchend=e=>{
 if(!start)return;
 const t=e.changedTouches[0],dx=t.clientX-start.clientX;
 if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(t.clientY-start.clientY))show(pos-Math.sign(dx));
 start=null;
};
group(1);
function enrich(i,d){
 if(groups[i]){
  group(i);
  if(i!==1&&i!==5){
   const a=document.createElement('a');a.href='#portfolio';a.textContent='Посмотреть проекты ↓';d.append(a);
  }
 }
 if(i===0)d.querySelector('a').onclick=()=>group(1);
 if(i===7){
  const q=document.createElement('details');
  q.innerHTML='<summary>Мини-тест · Можно ли сообщить код входа сотруднику поддержки?</summary><p>Нет. Код открывает доступ к аккаунту. Вводите его только при собственном входе в официальное приложение.</p>';
  d.append(q);
 }
 if(i===10)d.querySelector('a').href='https://t.me/GusevmadeWork?text='+encodeURIComponent('Здравствуйте! Когда можно будет прочитать вашу книгу?');
 if(i===11){
  const a=document.createElement('a');a.href='#calc';a.textContent='Подготовить заявку ↓';d.append(a);
 }
 if(!light&&!reduce.matches)d.animate([{opacity:.3,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:280});
}
get('play').onclick=()=>{
 const frame=get('player');
 if(frame.hidden){
  frame.src='https://www.youtube-nocookie.com/embed/CCPUXyrc-x8?autoplay=1';
  frame.hidden=false;get('play').textContent='Закрыть плеер';
 }else{
  frame.hidden=true;frame.src='about:blank';get('play').textContent='▶ Слушать';
 }
};
const submitLead=get('lead');
let prepared='';
async function prepareLead(msg){
 prepared=msg;
 if(!tg?.initData)return;
 try{
  const r=await fetch('/api/lead',{cache:'no-store'});
  if(r.ok&&(await r.json()).enabled&&prepared===msg)submitLead.hidden=false;
 }catch{}
}
submitLead.onclick=async()=>{
 if(!prepared||submitLead.disabled)return;
 const message=prepared;
 submitLead.disabled=true;get('status').textContent='Отправляем…';
 try{
  const r=await fetch('/api/lead',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message,initData:tg.initData}),signal:AbortSignal.timeout(15000)});
  if(!r.ok||!(await r.json()).ok)throw Error();
  if(prepared===message){
   get('status').textContent='Заявка отправлена в GUSEVMADE.';
   submitLead.hidden=get('send').hidden=true;
  }
 }catch{
  if(prepared===message)get('status').textContent='Доставка не подтверждена. Можно написать напрямую через черновик.';
 }finally{submitLead.disabled=false}
};
