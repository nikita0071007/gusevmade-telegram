(()=>{
 const tiles=[...menu.children],ids=tiles.map((_,i)=>i);
 const icon=new Image();
 icon.onload=()=>menu.classList.add('loaded');
 icon.src='set0.webp';
 tiles.forEach((b,i)=>{
  const el=document.createElement('span');el.className='ingot';el.setAttribute('aria-hidden','true');
  el.style.setProperty('--xy',i%4*100/3+'% '+Math.floor(i/4)*50+'%');
  b.prepend(el);
 });
 const eye=document.querySelector('.eye');
 eye.insertAdjacentHTML('beforebegin','<div class="mist8"></div><div class="head8"></div>');
 document.querySelector('.head8').append(eye);
 get('lang').parentElement.insertAdjacentHTML('afterend',`
 <label>Золотые кнопки<select id="look8"><option>Классическое золото</option><option>Гранёное золото</option><option>Шампань</option><option>Матовый металл</option><option>Две колонки</option></select></label>
 <details><summary>Избранное и порядок разделов</summary><small>★ закрепляет раздел в начале меню. Стрелки меняют порядок внутри группы.</small><div id="arrange"></div><button id="reset8">Вернуть исходный порядок</button></details>`);
 const look=get('look8');
 look.selectedIndex=ids.slice(0,5).includes(readLocal('look8',0))?readLocal('look8',0):0;
 look.onchange=()=>{menu.dataset.look=look.selectedIndex;persist('look8',look.selectedIndex)};
 look.onchange();
 const saved=readLocal('layout8',{});
 let order=[...new Set([...(Array.isArray(saved.order)?saved.order:[]),...ids])].filter(i=>ids.includes(i));
 const stars=new Set(Array.isArray(saved.stars)?saved.stars:[]);
 function render(){
  order.sort((a,b)=>Number(stars.has(b))-Number(stars.has(a)));
  get('arrange').replaceChildren();
  order.forEach((i,k)=>{
   const btn=tiles[i],name=btn.lastChild.textContent;
   btn.style.order=k;btn.classList.toggle('marked',stars.has(i));
   const row=document.createElement('div'),title=document.createElement('strong');
   title.textContent=name;row.append(title);
   for(const step of [0,-1,1]){
    const b=document.createElement('button'),j=k+step;
    b.textContent=step===0?(stars.has(i)?'★':'☆'):step<0?'↑':'↓';
    b.setAttribute('aria-label',(step===0?'Закрепить ':step<0?'Выше ':'Ниже ')+name);
    if(!step)b.setAttribute('aria-pressed',stars.has(i));
    b.disabled=j<0||j>=order.length||stars.has(i)!==stars.has(order[j]);
    b.onclick=()=>{
     if(step)[order[k],order[j]]=[order[j],order[k]];
     else if(stars.has(i))stars.delete(i);else stars.add(i);
     persist('layout8',{order,stars:[...stars]});render();
     get('arrange').children[order.indexOf(i)].children[1].focus();
    };
    row.append(b);
   }
   get('arrange').append(row);
  });
 }
 get('reset8').onclick=()=>{order=ids.slice();stars.clear();persist('layout8',{});render()};
 get('lang').addEventListener('change',render);
 render();
 menu.addEventListener('click',e=>{
  if(!e.target.closest('button'))return;
  const d=get('detail');d.classList.remove('reveal8');void d.offsetWidth;d.classList.add('reveal8');
  if(e.isTrusted&&get('vibrate').checked&&!tg?.isVersionAtLeast?.('6.1'))navigator.vibrate?.(12);
 });
 const extras=[...get('options').querySelectorAll('input')],kind=get('kind'),support=get('support');
 const draft=readLocal('draft8',null);
 if(draft&&Object.hasOwn(rates,draft.kind)&&Array.isArray(draft.options)){
  kind.value=draft.kind;support.checked=!!draft.support;
  extras.forEach(x=>x.checked=draft.options.includes(x.name));estimate();
 }
 get('quote').addEventListener('input',e=>{
  if(e.target!==get('brief'))persist('draft8',{kind:kind.value,support:support.checked,options:extras.filter(x=>x.checked).map(x=>x.name)});
 });
 get('past').addEventListener('click',()=>{
  const clear=document.createElement('button');clear.textContent='Сбросить текущий расчёт';
  clear.onclick=()=>{kind.selectedIndex=0;support.checked=false;extras.forEach(x=>x.checked=false);kind.dispatchEvent(new Event('input',{bubbles:true}));persist('draft8',null);get('historyBox').close()};
  get('entries').append(clear);
 });
})();
