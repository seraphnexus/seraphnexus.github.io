'use strict';
const $ = selector => document.querySelector(selector);
const track = $('.track');
const items = [...track.children];
const dialog = $('#overlay');
const caption = $('#caption');
const content = $('.content');
const pager = $('.pager');
const nav = $('#nav');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let current = 0;
document.addEventListener('keydown',e=>{
  if (!dialog.open || pager.hidden) return;
  if (e.key === 'ArrowRight') showImage(current + 1);
  if (e.key === 'ArrowLeft') showImage(current - 1);
});
function markSection(){
  let section = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2 ? '#faq' :
    $('#faq').getBoundingClientRect().top < innerHeight * .45 ? '#faq' :
    $('#how-to-play').getBoundingClientRect().top < innerHeight * .45 ? '#how-to-play' :
    $('#gameplay').getBoundingClientRect().top < innerHeight * .45 ? '#gameplay' : '#overview';
  nav.querySelectorAll('a').forEach(link => {
    if (link.hash === section) {
      if (!link.hasAttribute('aria-current')) link.setAttribute('aria-current','location');
    } else if(link.hasAttribute('aria-current')) link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', markSection, {passive:true});
markSection();
function updateControls(){
  const distance = Math.max(1,track.scrollWidth-track.clientWidth);
  $('.lane').style.setProperty('--progress', Math.min(100, Math.max(0,100*track.scrollLeft/distance))+'%');
  $('.controls .prev').disabled = track.scrollLeft <= 2;
  $('.controls .next').disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
}
function move(direction){
  const step = items[1].offsetLeft - items[0].offsetLeft;
  track.scrollTo({left: (Math.round(track.scrollLeft / step) + direction)*step, behavior:motion.matches?'instant':'smooth'});
}
$('.controls .prev').onclick = () => move(-1);
$('.controls .next').onclick = () => move(1);
track.addEventListener('scroll',updateControls,{passive:true});
window.addEventListener('resize',updateControls);
updateControls();
function openViewer(title, node, gallery=false){
  caption.textContent = title;
  content.replaceChildren(node);
  if(gallery && !motion.matches) node.animate([{opacity:.5, transform:'scale(.98)'},{opacity:1,transform:'scale(1)'}],{duration:220,easing:'ease-out'});
  pager.hidden = !gallery;
  if(!dialog.open) dialog.showModal();
}
function showImage(index){
  current = (index + items.length) % items.length;
  const el = items[current];
  const img = new Image();
  img.width=1600; img.height=900;
  img.src = el.href;
  img.alt = el.firstElementChild.alt;
  $('.pager span').textContent = (current+1)+' / '+items.length;
  openViewer(el.querySelector('span').textContent,img,true);
}
function enhance(el, action) {
  el.addEventListener('click',e=>{
    if(!dialog.showModal || e.ctrlKey || e.shiftKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    action();
  });
}
items.forEach((el,i)=>{
  el.insertAdjacentHTML('beforeend','<svg class="line" aria-hidden="true"><use href="#expand"/></svg>');
  enhance(el,()=>showImage(i));
});
$('.pager .prev').onclick = () => showImage(current-1);
$('.pager .next').onclick = () => showImage(current+1);
$('.close').onclick = () => dialog.close();
dialog.addEventListener('click',e=>{ if(e.target===dialog)dialog.close(); });
dialog.addEventListener('close',()=>{
  const clip=content.querySelector('video');
  if(clip){clip.pause();clip.removeAttribute('src');clip.load();}
  content.replaceChildren();
});
enhance($('#watch'),()=>{
  const clip=document.createElement('video');
  clip.src=$('#watch').href;
  clip.controls=true;
  clip.playsInline=true;
  clip.setAttribute('aria-label','Toll plaza gameplay in blossom season, rain, snow and nighttime, with music and game sounds');
  openViewer('Four seasons',clip);
  clip.play().catch(()=>{clip.controls=true;});
});
enhance($('#get'),()=>{
  const box=document.createElement('div');
  const text=document.createElement('p');
  text.className='download-info';
  text.textContent='Choose your store to play Transport & Toll.io: Tycoon on iPhone, iPad or Android.';
  const stores=$('#download').cloneNode(true);
  stores.removeAttribute('id');
  box.append(text,stores);
  openViewer('Play free',box);
});
