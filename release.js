'use strict';
(()=>{
 const names=Object.keys(rates).slice(0,4);
 const extra=['Личный кабинет и регистрация пользователей','Админка, CRM и сложные интеграции','Написание текстов и покупка изображений','Индивидуальная анимация и 3D-сцены','Домен, хостинг, подписки и сопровождение'];
 const websites=[
  ['Для одной услуги или акции','2–4 дня · 2 круга правок',
   ['Одна страница, до 5 смысловых блоков','Дизайн и адаптация под телефон','Контакты и кнопка заявки','Размещение ваших текстов и изображений','Базовые метаданные и запуск'],
   ['Форма с доставкой заявок и аналитика','Дополнительные страницы, корзина и оплата']],
  ['Для презентации компании','4–7 дней · 3 круга правок',
   ['Одна страница, до 10 смысловых блоков','Индивидуальная композиция и адаптация','Карточки услуг, галерея и частые вопросы','Форма заявки с согласованным каналом доставки','Аналитика, метаданные и запуск'],
   ['Дополнительные страницы','Корзина и онлайн-оплата']],
  ['Для нескольких направлений','5–10 дней · 3 круга правок',
   ['До 5 страниц в едином стиле','Навигация, структура и адаптация','Карточки услуг и форма заявки','Метаданные и аналитика','Запуск, исходный код, доступы и инструкция'],
   ['Страницы сверх пяти','Корзина и онлайн-оплата']],
  ['Для продажи товаров','Обычно 1–2 недели',
   ['Каталог товаров','Корзина','Приём заказов'],
   ['Онлайн-оплата, синхронизация остатков и служб доставки','Массовый импорт и наполнение каталога']]
 ];
 const mini=[
  [['Один экран с контактами','Ссылки на сайт и чат'],['Отдельные разделы и галерея','Каталог, калькулятор и приём заявок на сервере']],
  [['Разделы, услуги и портфолио','Контакты и переход в чат'],['Каталог с расчётом','Приём заявок на сервере и аналитика']],
  [['Каталог услуг','Калькулятор и черновик заявки для отправки клиентом'],['Серверная отправка и аналитика','Авторская анимация запуска']],
  [['Каталог и калькулятор','Черновик заявки в Telegram','Индивидуальная графика и анимация запуска'],['Серверная отправка и аналитика']],
  [['Всё из Premium','Серверный приём заявок','Аналитика обращений'],['Аренда сервера и платные сервисы']]
 ];
 function tag(name,txt,cls=''){
  const el=document.createElement(name);el.className=cls;el.textContent=txt;return el;
 }
 function checklist(yes,no,notes){
  const block=tag('div','','checklist');
  for(const [title,items,mark,cls] of [['Входит в стоимость',yes,'✓','inc'],['Не входит в базовую цену',no,'×','exc']]){
   block.append(tag('h4',title));
   const list=tag('ul','',cls);
   for(const text of items){
    const row=tag('li',''),sign=tag('b',mark);sign.setAttribute('aria-hidden','true');
    row.append(sign,tag('span',text));list.append(row);
   }
   block.append(list);
  }
  block.append(tag('p',notes));return block;
 }
 function details(name){
  const i=names.indexOf(name),j=plans.indexOf(name);
  if(i>=0){
   const [,time,yes,no]=websites[i];
   return checklist(yes,[...no,...extra],time+'. '+(i===3?'Число товаров, страниц и правок согласуем до старта.':'Срок идёт с получения материалов. Дополнительные правки согласуем отдельно.'));
  }
  if(j>=0)return checklist(mini[j][0],[...mini[j][1],'Личный кабинет клиента, CRM и полная админка','Онлайн-оплата и сторонние подписки'],'Всё, что выходит за рамки тарифа, согласуем до старта.');
 }
 window.siteSummary=name=>{
  const w=websites[names.indexOf(name)];
  return w?w[2].join(' · ')+'. '+w[1]+'. Личный кабинет и админка оцениваются отдельно.':'';
 };
 function fold(name){
  const d=tag('details','','scope');d.append(tag('summary','Состав тарифа · что входит'),details(name));return d;
 }
 let last;
 window.showScope=name=>{
  if(last===name)return;
  last=name;get('scope').replaceChildren();
  if(names.includes(name)||plans.includes(name))get('scope').append(fold(name));
 };
 showScope(get('kind').value);
 const accordions=[];
 names.forEach((name,i)=>{
  const panel=tag('details','','webRate'),summary=tag('summary','');
  summary.append(tag('strong',name),tag('b','от '+money(rates[name])),tag('small',websites[i][0]+' · '+websites[i][1]));
  const btn=tag('button','Рассчитать стоимость','cta');
  btn.onclick=()=>{pricing.close();selectRate(name)};
  panel.append(summary,details(name),btn);get('webPlans').append(panel);accordions.push(panel);
  summary.onclick=()=>{if(!panel.open){
   for(const other of accordions)if(panel!==other)other.open=false;
   requestAnimationFrame(()=>panel.scrollIntoView({block:'start'}));
  }};
 });
 accordions[0].open=true;
 document.querySelectorAll('#plans .pair').forEach((el,i)=>el.after(fold(plans[i])));
 function webPrices(i){
  openPrices('web');
  accordions.forEach((el,k)=>el.open=k===i);
  requestAnimationFrame(()=>accordions[i].scrollIntoView({block:'start'}));
 }
 [3,1,0].forEach((tier,i)=>{
  const btn=tag('button','Состав тарифа · '+names[tier],'seePrice');
  btn.onclick=()=>webPrices(tier);cards[i].append(btn);
 });
 menu.children[3].addEventListener('click',()=>{
  const link=get('detail').querySelector('.cta');
  link.onclick=e=>{e.preventDefault();openPrices('web')};
 });
 const albums=[
  [['home.jpg','Макет главного экрана'],['splash.jpg','Заставка'],['winter.jpg','Зимние обои'],['neon.jpg','Неоновый город']],
  [['bmshome.webp','Главная · демо'],['bmscells.webp','Ячейки · демо'],['bms.webp','Заставка']]
 ];
 albums.forEach((album,i)=>{
  const card=cards[5+i],img=card.querySelector('img'),tray=card.querySelector('.frames'),caption=tag('small',album[0][1],'picLabel');
  img.after(caption);img.onclick=()=>get('zoom').click();
  album.forEach(([file,label],j)=>{
   const btn=tag('button','');
   const thumb=tag('img','');thumb.alt=label;thumb.loading='lazy';thumb.src='assets/apps/'+file;
   btn.append(thumb);btn.setAttribute('aria-pressed',String(!j));tray.append(btn);
   btn.onclick=()=>{
    img.src=thumb.src;img.alt=label;caption.textContent=label;
    for(const entry of tray.children)entry.setAttribute('aria-pressed',String(entry===btn));
   };
  });
 });
 function openApp(i){
  group(5);show(i);get('portfolio').scrollIntoView();
 }
 menu.children[5].addEventListener('click',()=>{
  const deck=tag('div','','appDeck');
  ['Гусь ТВ','BMS Russian'].forEach((name,i)=>{
   const btn=tag('button',''),img=tag('img','');img.src='assets/apps/'+albums[i][0][0];img.alt='';
   btn.append(img,tag('b',name),tag('small',i?'Android · Bluetooth':'Android TV · 1.8.0'),tag('span','Снимки и APK →'));
   btn.onclick=()=>openApp(i);deck.append(btn);
  });
  get('detail').querySelector('.cta').before(deck);
 });
 // Public channel links use a query parameter so Telegram's launch hash stays intact.
 const dest=new URLSearchParams(location.search).get('section');
 if(['goose','bms','sites','mini','apps'].includes(dest)){
  document.addEventListener('DOMContentLoaded',()=>{
   if(dest==='sites')openPrices('web');
   else if(dest==='mini')openPrices(true);
   else if(dest==='apps')menu.children[5].click();
   else openApp(dest==='bms'?1:0);
  });
 }
})();
