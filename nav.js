const up=get('up');
const menu=get('tiles');
function home(){
 if(!get('player').hidden)get('play').click();
 const active=menu.querySelector('[aria-pressed=true]');
 active?.setAttribute('aria-pressed','false');
 get('detail').innerHTML='<h2>Добро пожаловать</h2><p>Выберите интересующее направление.</p>';
 group(1);
 if(location.hash&&document.getElementById(location.hash.slice(1)))history.replaceState(null,'',location.pathname+location.search);
 (active||menu.firstElementChild).focus({preventScroll:true});
 window.scrollTo({top:0,behavior:reduce.matches?'instant':'smooth'});
}
function back(){
 const modal=document.querySelector('dialog[open]');
 if(modal)modal.close();
 else if(get('altaiIntro'))get('altaiIntro').click();
 else home();
}
up.onclick=home;
document.addEventListener('click',e=>{
 if(e.target.closest('.homeLink,a[href="#tiles"]')){e.preventDefault();home()}
});
let backButton,shown;
function updateNav(){
 const down=menu.getBoundingClientRect().bottom<60;
 const modal=!!document.querySelector('dialog[open]');
 up.hidden=!down||modal||document.activeElement?.matches('textarea,input[type=text]');
 const visible=down||modal;
 if(backButton&&shown!==visible){
  shown=visible;
  if(visible)backButton.show();else backButton.hide();
 }
}
window.addEventListener('scroll',updateNav,{passive:true});
window.addEventListener('resize',updateNav);
document.addEventListener('focusin',updateNav);
document.addEventListener('focusout',()=>requestAnimationFrame(updateNav));
for(const el of document.querySelectorAll('dialog'))new MutationObserver(updateNav).observe(el,{attributes:true,attributeFilter:['open']});
document.addEventListener('DOMContentLoaded',()=>{
 if(tg?.initData&&tg.isVersionAtLeast?.('6.1')&&tg.BackButton){
  backButton=tg.BackButton;
  backButton.onClick(back);
 }
 updateNav();
});
