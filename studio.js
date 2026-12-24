(() => {
  const home = document.querySelector('#home');
  const mast = document.querySelector('.mast');
  const toggle = document.querySelector('#sky-motion');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const lights = home.querySelector('.starlight');
  const sky = home.querySelector('.moonrise');
  let paused = !!navigator.connection?.saveData;
  try { paused ||= localStorage.getItem('sn-sky-paused') === 'yes'; } catch {}
  function mastStyle() {
    mast.classList.toggle('glass', window.scrollY > 30);
    mast.classList.toggle('game-nav', window.scrollY >= home.offsetHeight - mast.offsetHeight - 4);
  }
  mastStyle();
  addEventListener('scroll',mastStyle,{passive:true});
  addEventListener('resize',mastStyle);
  if ('ResizeObserver' in window) new ResizeObserver(mastStyle).observe(home);
  function render() {
    toggle.hidden = reduce.matches;
    home.classList.toggle('resting',paused || reduce.matches);
    toggle.setAttribute('aria-label',(paused?'Play':'Pause') + ' background animation');
    toggle.querySelector('path').setAttribute('d',paused ? 'M7 4v16l13-8z' : 'M7 5h3v14H7zm7 0h3v14h-3z');
  }
  toggle.addEventListener('click',()=>{
    paused = !paused;
    try {localStorage.setItem('sn-sky-paused',paused?'yes':'no')} catch {}
    render();
  });
  reduce.addEventListener('change',render);
  render();
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e])=>home.classList.toggle('out-of-view',!e.isIntersecting)).observe(home);
  }
  // Only the two layers move. Star placement is stable between visits.
  for(let n=0;n<54;n++){
    const star = document.createElement('i');
    star.style.cssText = 'left:'+((17+n*37.3)%99)+'%;top:'+((3+n*n*7.1+n*21.9)%99)+'%;--size:'+(1+n%5*.5)+'px;opacity:'+(0.26+n%7*.1);
    lights.append(star);
  }
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    home.addEventListener('pointermove', e=>{
      if (paused || reduce.matches || e.pointerType!=='mouse') return;
      sky.style.setProperty('--x',(0.5-e.clientX/innerWidth)*18+'px');
      sky.style.setProperty('--y',(0.5-e.clientY/innerHeight)*12+'px');
    },{passive:true});
    home.addEventListener('pointerleave',()=>{sky.style.removeProperty('--x');sky.style.removeProperty('--y');});
  }
})();
