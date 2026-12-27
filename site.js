(()=>{
  const $=id=>document.getElementById(id);

  // Üst menü
  const hdr=$('hdr'),burger=$('burger');
  const onScroll=()=>hdr.classList.toggle('shrink',scrollY>40);
  addEventListener('scroll',onScroll,{passive:true});onScroll();
  const setMenu=on=>{document.body.classList.toggle('open',on);burger.setAttribute('aria-expanded',on);};
  burger.addEventListener('click',()=>setMenu(!document.body.classList.contains('open')));
  $('scrim').addEventListener('click',()=>setMenu(false));
  $('drawer').querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
  addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false);});
  matchMedia('(min-width:1001px)').addEventListener('change',()=>setMenu(false));

  // Kapak videosu: durdur/oynat
  const v=$('hero-video'),vb=$('hero-dur');
  if(v){
    const yaz=()=>{vb.classList.toggle('durdu',v.paused);vb.setAttribute('aria-label',v.paused?'Videoyu oynat':'Videoyu durdur');};
    let elleDurdu=false;
    const oynat=()=>{if(elleDurdu||!v.paused)return;v.muted=true;v.play().catch(()=>{});};
    v.addEventListener('play',yaz);v.addEventListener('pause',yaz);
    vb.addEventListener('click',e=>{e.stopPropagation();if(v.paused){elleDurdu=false;oynat();}else{elleDurdu=true;v.pause();}});
    // Telefon (ör. düşük güç modu) kendiliğinden oynatmayı engellerse ilk dokunuşta başlat
    oynat();
    v.addEventListener('canplay',oynat,{once:true});
    ['touchend','click','keydown'].forEach(t=>addEventListener(t,e=>{if(!vb.contains(e.target))oynat();},{passive:true}));
    addEventListener('pageshow',oynat);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)oynat();});
    yaz();
  }

  // Görünme efekti
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:.1,rootMargin:'0px 0px -6% 0px'});
  document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

  // Google haritası yalnızca ziyaretçi isterse yüklenir
  const h=$('harita');
  if(h)h.querySelector('button').addEventListener('click',()=>{
    const f=document.createElement('iframe');f.src=h.dataset.src;f.title='Tuna Gold konumu';h.replaceWith(f);
  });

  // Ürün şeridi okları
  document.querySelectorAll('.rail-nav button').forEach(b=>b.addEventListener('click',()=>{
    const rail=$(b.dataset.rail),card=rail.querySelector('.pcard');
    const step=card?card.getBoundingClientRect().width+parseFloat(getComputedStyle(rail).columnGap||20):300;
    rail.scrollBy({left:step*b.dataset.dir,behavior:'smooth'});
  }));

  // Eski kategori adreslerini yeni sayfalara taşı
  const eski={yuzuk:'altin-yuzuk.html',kolye:'altin-kolye.html',kupe:'altin-kupe.html',bilezik:'altin-bilezik.html'}[new URLSearchParams(location.search).get('cat')];
  if(eski&&location.pathname.endsWith('collections.html'))location.replace(eski);

  // Az ürün varsa şerit oklarını gizle
  const serit=$('prods');
  if(serit&&serit.children.length<3)document.querySelector('.rail-nav').hidden=true;

  // Ayar süzgeci (ürünler sayfanın kodunda hazır gelir)
  const grid=$('grid'),fa=$('f-ayar');
  if(grid&&grid.querySelector('.pcard')){
    fa.hidden=false;
    fa.addEventListener('click',e=>{
      const b=e.target.closest('button');if(!b)return;
      fa.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));
      let n=0;
      grid.querySelectorAll('.pcard').forEach(k=>{k.hidden=!!b.dataset.ayar&&k.dataset.ayar!==b.dataset.ayar;if(!k.hidden)n++;});
      $('bos').hidden=n>0;
    });
  }
})();
