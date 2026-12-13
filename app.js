'use strict';
const assetRoot=document.currentScript.src;
const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));
const photos = JSON.parse($('#photos').textContent);
const menu = $('#menu');
function menuState(open){
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open?'Close menu':'Open menu');
  $('header').classList.toggle('expanded',open);
}
menu.addEventListener('click',()=>{
  const open=menu.getAttribute('aria-expanded')!=='true';
  menuState(open);
  if(open)$('#links a').focus({preventScroll:true});
});
document.addEventListener('click', e=>{
  if (!menu.contains(e.target)) menuState(false);
});
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))menuState(false)});
window.addEventListener('keydown',e=>{
  if (e.key==='Escape' && $('header').classList.contains('expanded')) {menuState(false);menu.focus()}
});
matchMedia('(min-width: 901px)').addEventListener('change',()=>menuState(false));
const visit=$('#visit'),request=$('#request'),review=$('#review'),message=$('#message');
let styleName='';
function editRequest(){
  review.hidden=true;
  visit.hidden=false;
  $('#copy').textContent='Copy message';
  $('#requestTitle').textContent='Request a visit';
  request.scrollTop=0;
}
$$('[data-book]').forEach(b=>b.addEventListener('click',()=>{
  editRequest();
  styleName=b.dataset.style||'';
  visit.elements.service.value=b.dataset.book||'Haircut';
  request.showModal();
  visit.elements.service.focus({preventScroll:true});
}));
visit.elements.service.addEventListener('change',()=>styleName='');
visit.addEventListener('submit',e=>{
  e.preventDefault();
  const data=new FormData(visit);
  const service=data.get('service');
  const time=data.get('when').trim();
  const start=service==='Help me choose'?'I’d like some advice on a cut':'I’d like to book '+(service==='Beard shaping'?'':'a ')+service.toLowerCase();
  message.value='Hi TechNico, '+start+(styleName?' ('+styleName+')':'')+' in '+data.get('town').trim()+'.'+(time?' My preferred time is '+time+'.':'')+' Do you cover this area? Please let me know the price and your availability. Thanks!';
  const body=encodeURIComponent(message.value);
  const apple=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  $('#sms').href='sms:+447731935022'+(apple?'&':'?')+'body='+body;
  $('#email').href='mailto:TechNico@gmail.com?subject=Mobile%20barber%20request&body='+body;
  visit.hidden=true;
  review.hidden=false;
  $('#requestTitle').textContent='Review request';
  request.scrollTop=0;
  message.focus({preventScroll:true});
});
$('#edit').addEventListener('click',()=>{editRequest();visit.elements.town.focus()});
$('#copy').addEventListener('click',async()=>{
  try {await navigator.clipboard.writeText(message.value);$('#copy').textContent='Copied'}
  catch {message.select();$('#copy').textContent='Select and copy'}
});
$$('dialog').forEach(modal=>{
  modal.querySelector('.dismiss').onclick=()=>modal.close();
  modal.addEventListener('click',e=>{
    const r=modal.getBoundingClientRect();
    if(e.target===modal&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))modal.close();
  });
});
const cover=$('#cover');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function switchImage(img,k){
  img.alt=photos[k][1];img.src=new URL('./media/'+k+'.webp',assetRoot).href;img.dataset.current=k;
  if (!reduced.matches)img.animate([{opacity:0.5,clipPath:'inset(0 3% 0 0)'},{opacity:1,clipPath:'inset(0)'}],{duration:420,easing:'cubic-bezier(.2,1,.3,1)'});
}
const thumbs=$$('[data-thumb]');
const tour=['studio','van','mirror','drinks','screen'];
const roll=thumbs.length?thumbs.map(t=>t.dataset.thumb):tour;
function choose(k){
  switchImage(cover,k);
  thumbs.forEach(t=>t.setAttribute('aria-pressed',String(t.dataset.thumb===k)));
  if($('#scene'))$('#scene').textContent=photos[k][0];
}
const cycle=(list,k,n)=>list[(list.indexOf(k)+n+list.length)%list.length];
const slide=n=>choose(cycle(roll,cover.dataset.current,n));
thumbs.forEach(t=>t.onclick=()=>choose(t.dataset.thumb));
$$('[data-step]').forEach(b=>b.onclick=()=>slide(Number(b.dataset.step)));
function swipe(el,fn){
  let pos;
  el.addEventListener('touchstart',e=>{pos=e.touches.length===1?e.touches[0]:null},{passive:true});
  el.addEventListener('touchcancel',()=>{pos=null});
  el.addEventListener('touchend',e=>{
    if(!pos)return;
    const dx=pos.clientX-e.changedTouches[0].clientX,dy=pos.clientY-e.changedTouches[0].clientY;
    if(Math.abs(dx)>50&&Math.abs(dx)>1.5*Math.abs(dy))fn(Math.sign(dx));
    pos=null;
  },{passive:true});
}
if(cover)swipe($('.hero'),slide);
const viewer=$('#viewer'),large=$('#large');
function show(k){switchImage(large,k);$('#caption').textContent=photos[k][0]}
function step(n){show(cycle(Object.keys(photos),large.dataset.current,n))}
$$('[data-photo]').forEach(b=>b.onclick=()=>{show(b.dataset.photo);viewer.showModal()});
$('#back').onclick=()=>step(-1);
$('#forward').onclick=()=>step(1);
viewer.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight')step(1);
  if(e.key==='ArrowLeft')step(-1);
});
swipe(viewer,step);
