(()=>{
  const $=id=>document.getElementById(id);
  const WA='905337144284';
  const KAT={yuzuk:['Yüzükler','Yüzük'],kolye:['Kolyeler','Kolye'],kupe:['Küpeler','Küpe'],bilezik:['Bilezikler','Bilezik']};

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

  // Ürünler
  const el=(t,c,txt)=>{const e=document.createElement(t);if(c)e.className=c;if(txt)e.textContent=txt;return e;};
  const ad=u=>u.ad||`${u.ayar} Ayar Altın ${KAT[u.kategori][1]}`;
  const wa=m=>`https://wa.me/${WA}?text=${encodeURIComponent(m)}`;
  const kart=u=>{
    const a=el('a','pcard');a.target='_blank';a.rel='noopener';
    a.href=wa(`Merhaba, "${ad(u)}" ürününüzün fiyatını öğrenmek istiyorum.\n${new URL(u.foto,location.href)}`);
    const p=el('div','pimg'),i=el('img');i.src=u.foto;i.alt=ad(u);i.loading='lazy';p.append(i);
    const m=el('div','pmeta');m.append(el('div','pname',ad(u)));
    if(u.ad)m.append(el('div','ayar',`${u.ayar} Ayar · Altın`));
    m.append(el('div','price','Fiyat için sor'));
    a.append(p,m);return a;
  };
  const yukle=()=>fetch('urunler.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.json();}).then(l=>l.filter(u=>!u.gizli&&KAT[u.kategori]));

  if($('prods'))yukle().then(l=>{
    if(!l.length)return;
    $('prods').append(...l.slice(0,8).map(kart));
    $('yeniler').hidden=false;
    document.querySelector('.rail-nav').hidden=l.length<3;
  }).catch(()=>{});

  if($('grid')){
    const q=new URLSearchParams(location.search).get('cat');
    let kat=KAT[q]?q:'',ayar=0,liste=[],hata=false;
    const dugme=(kutu,secenek,al,yaz)=>secenek.forEach(([v,t])=>{
      const b=el('button','',t);b.type='button';b._g=()=>b.setAttribute('aria-pressed',al()===v);
      b.addEventListener('click',()=>{yaz(v);ciz();});kutu.append(b);
    });
    const ciz=()=>{
      document.querySelectorAll('.filters button').forEach(b=>b._g());
      $('baslik').textContent=kat?KAT[kat][0]:'Tüm ürünler';
      const s=liste.filter(u=>(!kat||u.kategori===kat)&&(!ayar||u.ayar===ayar));
      if(s.length)return $('grid').replaceChildren(...s.map(kart));
      const k=el('div','empty'),b=el('a','pill pill-dark',"WhatsApp'tan sorun");
      b.href=wa(`Merhaba, ${kat?KAT[kat][0].toLocaleLowerCase('tr'):'ürünleriniz'} hakkında bilgi almak istiyorum.`);b.target='_blank';b.rel='noopener';
      k.append(el('h2','',hata?'Ürünler yüklenemedi':'Yeni ürünler hazırlanıyor'),el('p','',hata?'Sayfayı yenileyebilir ya da bize doğrudan yazabilirsiniz.':'Mağazamızdaki güncel modeller için bize yazın, fotoğraf gönderelim.'),b);
      $('grid').replaceChildren(k);
    };
    dugme($('f-kat'),[['','Tümü'],...Object.entries(KAT).map(([k,v])=>[k,v[0]])],()=>kat,v=>{kat=v;history.replaceState(null,'',v?'?cat='+v:location.pathname);});
    dugme($('f-ayar'),[[0,'Tüm ayarlar'],[14,'14 Ayar'],[18,'18 Ayar'],[22,'22 Ayar']],()=>ayar,v=>ayar=v);
    yukle().then(l=>liste=l).catch(()=>hata=true).then(ciz);
  }
})();
