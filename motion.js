'use strict';
(() => {
  const menu = document.querySelector('#menu');
  const nav = document.querySelector('#nav');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  function menuState(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
  }
  menu.onclick = () => menuState(!nav.classList.contains('open'));
  document.addEventListener('click', e => { if (!menu.contains(e.target)) menuState(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {menuState(false);menu.focus();}
  });
  const copy = document.querySelector('#copy');
  if (copy && navigator.clipboard) {
    copy.hidden = false;
    const status = document.querySelector('#copied');
    let timer;
    copy.onclick = async () => {
      clearTimeout(timer);
      const address = document.querySelector('#address');
      try {
        await navigator.clipboard.writeText(address.textContent);
        status.textContent = 'Copied!';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(address);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        status.textContent = 'Select Copy';
      }
      timer = setTimeout(()=>status.textContent='',2400);
    };
  }

  // Keep each effect aligned with the artwork as the hero crops at different widths.
  const layer = document.querySelector('.weather');
  const toggle = document.querySelector('.motion-toggle');
  let paused = false;
  try { paused = localStorage.getItem('weather-paused') === 'yes'; } catch {}
  const reel = document.querySelector('.reel');
  const setPlayback = reel ? setupReel() : null;
  function renderMotion() {
    toggle.hidden = motion.matches;
    layer.classList.toggle('paused',paused);
    if (reel) setPlayback(paused || motion.matches);
    toggle.title = (paused ? 'Play' : 'Pause') + (reel ? ' scene previews' : ' weather animation');
    toggle.setAttribute('aria-label',toggle.title);
    toggle.querySelector('path').setAttribute('d',paused?'M6 4L19 12L6 20Z':'M8 5v14M16 5v14');
  }
  // Keep gameplay muted and only decode the active shot while the banner is visible.
  function setupReel() {
    const hero = document.querySelector('.hero');
    const scenes = [...hero.querySelectorAll('.scene')];
    const switches = [...reel.querySelectorAll('.scene-buttons button')];
    const title = reel.querySelector('.scene-title');
    const overlay = document.querySelector('#overlay');
    let active = 0, inView = false, stopped = false;
    if (navigator.connection?.saveData) paused = true;
    function sync() {
      const hold = stopped || !inView || document.hidden || overlay.open;
      reel.classList.toggle('hold', hold);
      scenes.forEach((el,i) => {
        const video = el.querySelector('video');
        if (!video) return;
        if (i !== active || hold) {
          video.pause();
          return;
        }
        if (!video.src) video.src = video.dataset.file;
        video.muted = true;
        video.play().catch(err => {
          if (err.name === 'NotAllowedError' && active === i) {
            paused = true;
            renderMotion();
          }
        });
      });
    }
    function change(next) {
      if (active === next) return;
      hero.classList.toggle('cut', stopped);
      const old = active;
      active = next;
      scenes.forEach((scene,i) => {
        scene.classList.toggle('active',i===active);
        scene.classList.toggle('previous',i===old);
        switches[i].setAttribute('aria-pressed', String(i===active));
      });
      layer.classList.toggle('covered',active!==0);
      title.textContent=switches[active].getAttribute('aria-label');
      const video=scenes[active].querySelector('video');
      if (video && video.readyState >= 1) video.currentTime=0;
      sync();
    }
    switches.forEach((button,i)=>{
      button.addEventListener('click',()=>change(i));
      button.addEventListener('animationend',event=>{
        if(event.animationName==='shot-progress' && i===active) change((i+1)%scenes.length);
      });
    });
    document.addEventListener('visibilitychange',sync);
    new MutationObserver(sync).observe(overlay,{attributes:true,attributeFilter:['open']});
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry])=>{
        inView=entry.isIntersecting;
        sync();
      }).observe(hero);
    } else inView=true;
    reel.hidden=false;
    return value=>{
      stopped=value;
      hero.classList.toggle('still',value);
      sync();
    };
  }
  toggle.onclick = () => {
    paused = !paused;
    try { localStorage.setItem('weather-paused',paused?'yes':'no'); } catch {}
    renderMotion();
  };
  motion.addEventListener('change',renderMotion);
  renderMotion();
  const shapes = [['petals',14,5,3,0,32],['rain',38,.72,.55,12,45],['snow',34,4,3,37,46]];
  for (const [type,count,duration,range,start,width] of shapes) {
    const group = document.createElement('div');
    group.className = type;
    for (let i=0;i<count;i++) {
      const bit=document.createElement('i');
      const seconds=duration + Math.random()*range;
      bit.style.cssText='left:'+(start+width*(i+Math.random())/count)+'%;animation-duration:'+seconds+'s;animation-delay:-'+Math.random()*seconds+'s;--size:'+(.45+Math.random()*.75)+';';
      group.append(bit);
    }
    layer.append(group);
  }
  for(const [x,y] of [[92.7,9.9],[88.8,33],[88.6,74.4]]) {
    const light=document.createElement('i');
    light.className='lamp';
    light.style.cssText='left:'+x+'%;top:'+y+'%;animation-delay:-'+y/20+'s';
    layer.append(light);
  }
  if ('IntersectionObserver' in window) {
    const visible = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.target === layer) layer.classList.toggle('away',!entry.isIntersecting);
        else if (entry.isIntersecting) {
          if(entry.target.classList.contains('steps')) entry.target.classList.add('arrived');
          if (!motion.matches && !paused) entry.target.animate([{opacity:.3,transform:'translateY(16px)'},{opacity:1,transform:'translateY(0)'}],{duration:480,easing:'cubic-bezier(.22,1,.36,1)'});
          visible.unobserve(entry.target);
        }
      }
    });
    visible.observe(layer);
    document.querySelectorAll('.gallery,.steps,.faq,.contact section,.support .questions,.back-game').forEach(el=>visible.observe(el));
  }
  // Keep the native disclosure keyboard controls and allow fast taps to reverse direction.
  document.querySelectorAll('details').forEach(details=>{
    const summary=details.querySelector('summary');
    let running, opening;
    summary.addEventListener('click',event=>{
      if (motion.matches || !details.animate) return;
      event.preventDefault();
      const height=details.getBoundingClientRect().height;
      opening=running ? !opening : !details.open;
      if (running) running.cancel();
      details.open=true;
      const full=details.getBoundingClientRect().height;
      const target=opening?full:summary.getBoundingClientRect().height+1;
      details.style.overflow='hidden';
      running=details.animate([{height:height+'px'},{height:target+'px'}],{duration:240,easing:'cubic-bezier(.2,.75,.3,1)'});
      running.onfinish=()=>{
        details.open=opening;
        details.style.overflow='';
        running=null;
      };
    });
  });
})();
