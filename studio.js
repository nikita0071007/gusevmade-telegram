'use strict';
const readLocal=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('gm:'+key))??fallback}catch{return fallback}};
function persist(key,value){
 try{localStorage.setItem('gm:'+key,JSON.stringify(value));return true}catch{return false}
}
const root=document.documentElement;
const ecoDefault=light;
const activeMotion=()=>!reduce.matches&&!light;
for(const btn of document.querySelectorAll('dialog .x')){
 btn.onclick=()=>btn.closest('dialog').close();
 if(btn.textContent==='×')btn.setAttribute('aria-label','Закрыть');
}
get('settings').onclick=()=>get('prefs').showModal();
let seasonKey='';
function clock(){
 const now=new Date(),y=now.getFullYear(),m=now.getMonth(),day=now.getDate(),hour=now.getHours();
 const winter=get('season').value==='yes'||(get('season').value==='auto'&&(m===11||m===0&&day<=14));
 const key=[day,m,hour,winter].join();
 if(key!==seasonKey){
  seasonKey=key;
  root.style.setProperty('--sky',hour<6||hour>=22?'#030a2870':hour<10?'linear-gradient(#130c2400,#ffbf7038)':hour<17?'#67c7ff1c':'linear-gradient(#41265e26,#ff810026)');
  get('fest').hidden=!winter;
  snow.checked=readLocal('snow',winter)&&!reduce.matches;
  snow.dispatchEvent(new Event('change'));
 }
 if(!winter)return;
 const t=get('clock');
 if(m===0&&day<=14){
  t.innerHTML='<b>С Новым '+y+'!</b><small>GUSEVMADE</small>';
  if(day===1&&hour===0&&now.getMinutes()===0&&now.getSeconds()<5&&!t.dataset.fired){
   t.dataset.fired='yes';salute();
  }
  return;
 }
 const diff=Math.ceil((new Date(y+1,0,1)-now)/1000);
 const parts=[Math.floor(diff/86400),Math.floor(diff/3600)%24,Math.floor(diff/60)%60,diff%60];
 t.innerHTML='До '+(y+1)+' года<b>'+parts.map(x=>String(x).padStart(2,'0')).join(' : ')+'</b><small>дни　часы　мин　сек</small>';
}
function quality(){
 const q=get('quality').value;
 root.dataset.quality=q;light=q==='eco'||q==='auto'&&ecoDefault;
 root.classList.toggle('light',light);stopTilt();seasonKey='';clock();
 get('fire').disabled=!activeMotion();
 snow.disabled=reduce.matches;
}
const translation={
 ru:['Настройки','Добро пожаловать','Заставка','К меню','Услуги и цены'],
 en:['Settings','Welcome','Replay','Menu','Services & prices'],
 kk:['Баптаулар','Қош келдіңіз','Қайталау','Мәзір','Қызметтер мен бағалар']
};
const labels={
 ru:items.map(x=>x[1]),
 en:['About me','Portfolio','Services & prices','Websites','Telegram bots','Apps','Games','Security','AI lab','My music','My book','Contact'],
 kk:['Мен туралы','Жобаларым','Қызметтер мен бағалар','Сайттар','Telegram-боттар','Қосымшалар','Ойындар','Қауіпсіздік','ЖИ зертханасы','Музыкам','Кітабым','Байланыс']
};
function language(){
 const lang=get('lang').value;
 const [settings,welcome,replay,homeTitle,prices]=translation[lang];
 const name=tg?.initDataUnsafe?.user?.first_name?.trim().slice(0,30);
 get('hello').textContent=welcome+(name?', '+name:'')+'!';
 get('settings').textContent='⚙ '+settings;
 get('replay').textContent='↻ '+replay;
 get('pricesOpen').textContent=prices;
 get('tiles').lang=lang;
 [...menu.children].forEach((el,i)=>{el.lastChild.textContent=labels[lang][i];items[i][1]=labels[lang][i]});
 document.querySelectorAll('.homeLink').forEach(el=>el.textContent='↑ '+homeTitle);
 get('up').setAttribute('aria-label',homeTitle);
}
for(const id of ['season','quality','sounds','vibrate','lang']){
 const field=get(id),prop=field.type==='checkbox'?'checked':'value';
 field[prop]=readLocal(id,id==='vibrate'?true:field[prop]);
 field.onchange=()=>{persist(id,field[prop]);language();quality()};
}
snow.addEventListener('input',()=>persist('snow',snow.checked));
document.addEventListener('gmready',language);
reduce.addEventListener('change',quality);
quality();language();setInterval(()=>{if(!document.hidden)clock()},1000);
function spark(host,x,y,n,r){
 if(!activeMotion())return;
 for(let j=0;j<n;j++){
  const p=document.createElement('i'),a=2*Math.PI*j/n,d=r*(.45+Math.random()*.55);
  p.style.cssText='position:fixed;pointer-events:none;z-index:1020;width:3px;height:3px;border-radius:50%;background:#ffe5a0;box-shadow:0 0 6px #ffae36;left:'+x+'px;top:'+y+'px';
  host.append(p);
  p.animate([{opacity:1,transform:'translate(0,0)'},{opacity:0,transform:'translate('+Math.cos(a)*d+'px,'+(Math.sin(a)*d+r*.22)+'px)'}],{duration:r>60?1200:520,easing:'ease-out'}).onfinish=()=>p.remove();
 }
}
function salute(){
 for(let n=0;n<6;n++)setTimeout(()=>spark(document.body,innerWidth*(.16+Math.random()*.68),innerHeight*(.14+Math.random()*.38),30,115),n*290);
}
get('fire').onclick=()=>{get('prefs').close();salute()};
let audio;
menu.addEventListener('click',e=>{
 if(!e.target.closest('button'))return;
 if(e.detail)spark(document.body,e.clientX,e.clientY,12,42);
 if(get('vibrate').checked&&tg?.isVersionAtLeast?.('6.1'))tg.HapticFeedback?.selectionChanged();
 if(get('sounds').checked&&window.AudioContext){
  audio??=new AudioContext();audio.resume();
  const o=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime;
  o.frequency.setValueAtTime(1900,now);o.frequency.exponentialRampToValueAtTime(460,now+.035);gain.gain.setValueAtTime(.055,now);gain.gain.exponentialRampToValueAtTime(.0001,now+.105);
  o.connect(gain).connect(audio.destination);o.start();o.stop(now+.23);
 }
});
function tab(mode){
 for(const [id,panel,flag] of [['miniTab','plans',true],['webTab','webPlans','web'],['otherTab','priceList',false]]){
  get(panel).hidden=mode!==flag;get(id).setAttribute('aria-pressed',String(mode===flag));
 }
 pricing.scrollTop=0;
}
get('webTab').onclick=()=>tab('web');
function openPrices(mini){tab(mini);pricing.showModal()}
get('miniTab').onclick=()=>tab(true);get('otherTab').onclick=()=>tab(false);
const plans=Object.keys(rates).filter(x=>x.startsWith('Mini App'));
const benefits=[
 'Один экран с контактами и ссылками. Для первого знакомства с брендом.',
 'Интерактивная визитка с разделами, услугами и портфолио.',
 'Каталог, калькулятор и черновик заявки в Telegram.',
 'Возможности Business, индивидуальная графика и анимация запуска.',
 'Возможности Premium, серверный приём заявок и аналитика. Аренда сервера оплачивается отдельно.'
];
function selectRate(name){
 get('kind').value=name;get('kind').dispatchEvent(new Event('input',{bubbles:true}));
 get('calc').scrollIntoView();
}
const sample=get('sample');
let exampleIndex=0;
function sampleURL(name){return 'assets/plans/'+name.slice(9).toLowerCase()+'.jpg'}
function renderPlan(n){
 exampleIndex=(n+plans.length)%plans.length;
 const name=plans[exampleIndex];
 get('sampleImage').src=sampleURL(name);
 get('sampleImage').alt='Демонстрационный экран бюро путешествий «Тропа». '+benefits[exampleIndex];
 get('whichPlan').textContent=(exampleIndex+1)+' / '+plans.length;
 get('sampleTitle').textContent=name.slice(9)+' · от '+money(rates[name]);
 get('usePlan').textContent='Рассчитать '+name.slice(9);
}
get('beforePlan').onclick=()=>renderPlan(exampleIndex-1);
get('afterPlan').onclick=()=>renderPlan(exampleIndex+1);
sample.onkeydown=e=>{
 if(e.key==='ArrowRight')renderPlan(exampleIndex+1);
 if(e.key==='ArrowLeft')renderPlan(exampleIndex-1);
};
let touch;
get('sampleImage').ontouchstart=e=>touch=e.touches.length===1?e.touches[0]:null;
get('sampleImage').ontouchend=e=>{
 if(!touch)return;
 const t=e.changedTouches[0],x=t.clientX-touch.clientX;
 if(Math.abs(x)>55&&Math.abs(x)>Math.abs(t.clientY-touch.clientY))renderPlan(exampleIndex-Math.sign(x));
 touch=null;
};
get('usePlan').onclick=()=>{sample.close();pricing.close();selectRate(plans[exampleIndex])};
get('miniService').onclick=()=>openPrices(true);
plans.forEach((name,i)=>{
 const b=document.createElement('button');
 b.innerHTML='<b>'+name.slice(9)+'<span>от '+money(rates[name])+'</span></b><small>'+benefits[i]+'</small>';
 b.onclick=()=>{pricing.close();selectRate(name)};
 const pair=document.createElement('div'),preview=document.createElement('button');
 pair.className='pair';preview.className='preview';
 preview.setAttribute('aria-label','Посмотреть пример '+name);
 preview.innerHTML='<span class="sampleCrop"><img loading="lazy" alt="" src="'+sampleURL(name)+'"></span><span>Пример</span>';
 preview.onclick=()=>{renderPlan(i);sample.showModal()};
 const action=document.createElement('span');action.textContent='Рассчитать →';b.append(action);
 pair.append(b,preview);get('plans').append(pair);
});
const wizard=get('wizard'),steps=get('steps');
function step(title,choices){
 const h=document.createElement('h3');h.textContent=title;steps.replaceChildren(h);
 for(const [text,fn] of choices){
  const b=document.createElement('button');b.textContent=text;b.onclick=fn;steps.append(b);
 }
}
get('guide').onclick=()=>{
 wizard.showModal();
 step('Что должен уметь Mini App?',[
  ['Представить меня или компанию',()=>step('Сколько информации?',[
    ['Только контакты и ссылки',()=>pick(0)],['Несколько разделов и портфолио',()=>pick(1)]])],
  ['Помочь подобрать услугу',()=>step('Как оформить каталог?',[
    ['Достаточно расчёта и заявки',()=>pick(2)],['Нужна авторская анимация',()=>pick(3)]])],
  ['Принимать заявки на сервере',()=>pick(4)]
 ]);
};
function pick(i){step(plans[i]+' · от '+money(rates[plans[i]]),[['Перейти к расчёту',()=>{wizard.close();selectRate(plans[i])}],['Сравнить тарифы',()=>{wizard.close();openPrices(true)}]])}
const savedCards=new Set(readLocal('favoritesV2',readLocal('favorites',[]).map(id=>id>5?id+1:id)));
const honey=cards[0].querySelector('img'),original=honey.getAttribute('src');
let view=0;
window.cardChanged=card=>{
 const on=savedCards.has(cards.indexOf(card));
 get('saveCard').textContent=on?'★ Убрать':'☆ В избранное';
 get('saved').textContent='Избранное · '+savedCards.size;
 get('saved').disabled=!savedCards.size;
 get('device').hidden=card!==cards[0];
};
get('device').onclick=()=>{
 view=(view+1)%3;honey.src=[original,'assets/shots/honey-mock-phone.webp','assets/shots/honey-mock-desk.webp'][view];
 get('device').textContent=['На телефоне','На компьютере','Исходный снимок'][view];
};
function favorites(){
 slides=cards.filter((_,i)=>savedCards.has(i));
 if(!slides.length)return group(1);
 get('portfolio').textContent='Избранное';get('all').hidden=false;show(0);
}
get('saveCard').onclick=()=>{
 const id=cards.indexOf(slides[pos]);
 if(savedCards.has(id))savedCards.delete(id);else savedCards.add(id);
 persist('favoritesV2',[...savedCards]);
 if(get('portfolio').textContent==='Избранное')favorites();else cardChanged(slides[pos]);
};
get('saved').onclick=favorites;cardChanged(cards[0]);
const historyKey='estimates';
get('storeQuote').onclick=()=>{
 const data={kind:get('kind').value,support:get('support').checked,extras:[...get('options').querySelectorAll('input')].map(e=>e.checked),date:new Date().toLocaleDateString('ru-RU'),cost:get('total').textContent.split('\n')[0]};
 const ok=persist(historyKey,[data,...readLocal(historyKey,[])].slice(0,10));
 get('notice').textContent=ok?'Расчёт сохранён на устройстве без текста заявки.':'Сохранение на устройстве недоступно.';
};
get('past').onclick=()=>{
 const wrap=get('entries'),list=readLocal(historyKey,[]);
 wrap.textContent=list.length?'При открытии применяются текущие цены.':'Здесь появятся сохранённые расчёты.';
 for(const entry of list){
  const b=document.createElement('button');b.textContent=[entry.date,entry.kind,entry.cost].join(' · ');
  b.onclick=()=>{
   get('historyBox').close();get('support').checked=entry.support;
   get('options').querySelectorAll('input').forEach((el,i)=>el.checked=entry.extras[i]);
   selectRate(entry.kind);
  };
  wrap.append(b);
 }
 if(list.length){
  const clear=document.createElement('button');clear.textContent='Очистить историю';
  clear.onclick=()=>{persist(historyKey,[]);persist("draft8",null);get('historyBox').close()};wrap.append(clear);
 }
 get('historyBox').showModal();
};
// One-page JPEG-backed PDF keeps Cyrillic printable without downloading fonts.
function offer(){
 const c=document.createElement('canvas');c.width=1240;c.height=1754;
 const ctx=c.getContext('2d');
 ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='#0a1a2e';ctx.fillRect(0,0,c.width,244);
 ctx.font='bold 62px Georgia';ctx.fillStyle='#e6c182';ctx.fillText('GUSEVMADE',84,114);
 ctx.font='32px sans-serif';ctx.fillStyle='#fff';ctx.fillText('Предварительная смета   /   '+new Date().toLocaleDateString('ru-RU'),84,180);
 ctx.fillStyle='#0a1a2e';ctx.font='bold 46px sans-serif';ctx.fillText(get('kind').value,84,345);
 let y=430;ctx.font='32px sans-serif';
 function line(label,price){ctx.fillText(label,84,y);ctx.fillText(price,880,y);y+=62}
 const cost=rates[get('kind').value];
 line('Разработка',cost?'от '+money(cost):'По запросу');
 if(!get('options').hidden)for(const e of get('options').querySelectorAll(':checked'))line(e.name,'от '+money(+e.value));
 ctx.fillStyle='#e9eff4';ctx.fillRect(70,760,1100,235);ctx.fillStyle='#0a1a2e';ctx.font='bold 35px sans-serif';
 get('total').textContent.split('\n').forEach((l,i)=>ctx.fillText(l,94,828+i*60));
 ctx.font='30px sans-serif';y=1080;
 const index=plans.indexOf(get('kind').value);
 const details=index<0?(window.siteSummary?.(get('kind').value)||''):benefits[index];
 for(const p of [details,'Итоговая стоимость и сроки согласуются до начала работ.','Предоплата составляет 50% от согласованной суммы.']){
  let row='';
  for(const word of p.split(' ')){
   if(ctx.measureText(row+word).width>1050){ctx.fillText(row,84,y);y+=43;row=''}
   row+=word+' ';
  }
  ctx.fillText(row,84,y);y+=65;
 }
 ctx.fillText('gusevmade.ru     /     t.me/GusevmadeWork',84,1620);
 const jpg=atob(c.toDataURL('image/jpeg',.94).split(',')[1]);
 let pdf='%PDF-1.4\n';const offsets=[];
 function obj(body){offsets.push(pdf.length);pdf+=offsets.length+' 0 obj\n'+body+'\nendobj\n'}
 obj('<< /Type /Catalog /Pages 2 0 R >>');
 obj('<< /Type /Pages /Count 1 /Kids [3 0 R] >>');
 obj('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /I 4 0 R >> >> /Contents 5 0 R >>');
 obj('<< /Type /XObject /Subtype /Image /Width 1240 /Height 1754 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpg.length+' >>\nstream\n'+jpg+'\nendstream');
 const ops='q 595 0 0 842 0 0 cm /I Do Q';
 obj('<< /Length '+ops.length+' >>\nstream\n'+ops+'\nendstream');
 const end=pdf.length;
 pdf+='xref\n0 6\n0000000000 65535 f \n'+offsets.map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+end+'\n%%EOF';
 return new File([Uint8Array.from(pdf,ch=>ch.charCodeAt(0))],'GUSEVMADE.pdf',{type:'application/pdf'});
}
get('pdf').onclick=async()=>{
 const file=offer();
 if(navigator.canShare?.({files:[file]})){
  try{await navigator.share({files:[file]});return}catch(e){if(e.name==='AbortError')return}
 }
 const link=document.createElement('a');link.href=URL.createObjectURL(file);link.download=file.name;
 document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),60000);
 get('notice').textContent='Если Telegram не сохранил PDF, откройте калькулятор во внешнем браузере.';
};
const reader=get('reader'),pages=get('chapters');
let chapters=[],bookKey='',font=readLocal('font',19);
function resizePage(d){font=Math.max(15,Math.min(32,font+d));get('page').style.fontSize=font+'px';persist('font',font)}
get('smaller').onclick=()=>resizePage(-2);get('larger').onclick=()=>resizePage(2);
pages.onchange=()=>{get('page').textContent=chapters[pages.selectedIndex];reader.scrollTop=0;get('bookmark').textContent='Закладка'};
get('bookmark').onclick=()=>{persist(bookKey,pages.selectedIndex);get('bookmark').textContent='✓ Сохранено'};
menu.children[10].addEventListener('click',()=>{
 const label=document.createElement('label'),file=document.createElement('input');
 label.textContent='Читать свой TXT на устройстве · до 2 МБ';file.type='file';file.accept='.txt,text/plain';file.style.cssText='display:block;width:100%;margin:12px 0';
 label.append(file);get('detail').append(label);
 file.onchange=async()=>{
  const f=file.files[0];if(!f)return;
  if(f.size>2097152||!f.size){label.firstChild.textContent='Выберите непустой TXT до 2 МБ';return}
  bookKey='book:'+f.size+':'+f.lastModified;
  chapters=(await f.text()).split(/(?=^глава\s+\S+)/gimu).flatMap(x=>x.match(/[\s\S]{1,3500}/gu)||[]);
  if(!chapters.length)return;
  pages.replaceChildren(...chapters.map((c,i)=>new Option((i+1)+' · '+c.trim().slice(0,32),i)));
  pages.selectedIndex=Math.min(chapters.length-1,readLocal(bookKey,0));pages.onchange();resizePage(0);reader.showModal();
 };
});
menu.children[4].addEventListener('click',()=>{
 const btn=document.createElement('button');btn.className='cta';btn.textContent='Сравнить Mini Apps';
 btn.onclick=()=>openPrices(true);get('detail').querySelector('.homeLink').before(btn);
});
