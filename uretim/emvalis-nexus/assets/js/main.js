
    /* ===== Helper & DOM ready safety ===== */
    const $ = sel => document.querySelector(sel);
    const $$ = sel => Array.from(document.querySelectorAll(sel));
    const root = document.documentElement;
    const themeMeta = document.getElementById('themeColorMeta');

    /* ===== Scroll spy / active link + backtop + changelog btn ===== */
    (function(){
      const sections = ['ozellikler','ekran-goruntuleri','indir'];
      const links = $$('nav .nav-links a');
      const backtop = document.getElementById('backtop');
      const changelogBtn = document.getElementById('changelogBtn');

      const onScroll = () => {
        const pos = window.scrollY + 140; let active = null;
        for(const id of sections){ const el = document.getElementById(id); if(el && el.offsetTop <= pos) active = id; }
        links.forEach(a=>a.classList.toggle('active', a.getAttribute('href')==='#'+active));
        if(backtop) backtop.style.display = window.scrollY > 600 ? 'inline-flex' : 'none';
        if(changelogBtn) changelogBtn.style.display = window.scrollY > 400 ? 'inline-flex' : 'none';
      }
      window.addEventListener('scroll', onScroll); onScroll();
      backtop && backtop.addEventListener('click', ()=> window.scrollTo({top:0, behavior:'smooth'}));
      changelogBtn && changelogBtn.addEventListener('click', ()=> openDetail('modal-changelog'));
    })();

    /* ===== Intersection reveal & counters ===== */
    (function(){
      const io = new IntersectionObserver((entries, obs)=>{
        entries.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); obs.unobserve(e.target);} });
      }, {threshold:.1});
      $$('*').forEach(el=>{ /* cheap: only some classes will be observed below */ });
      $$('.reveal, .card').forEach(el=>io.observe(el));

      const countIo = new IntersectionObserver((entries, obs)=>{
        entries.forEach(e=>{
          if(e.isIntersecting){
            const el = e.target; const to = +el.dataset.count; let val = 0;
            const step = Math.max(1, Math.floor(to/80));
            const t = setInterval(()=>{ val += step; if(val>=to){val=to; clearInterval(t);} el.textContent = val.toLocaleString('tr-TR'); }, 20);
            obs.unobserve(el);
          }
        })
      },{threshold:.5});
      document.querySelectorAll('.num[data-count]').forEach(el=>countIo.observe(el));
    })();

    /* ===== Feature search/filter ===== */
    (function(){
      const search = document.getElementById('featureSearch');
      const cards = [...document.querySelectorAll('#featureGrid .card')];
      if(!search) return;
      search.addEventListener('input', (e)=>{
        const fold=t=>t.toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,''); const q = fold(e.target.value.trim());
        cards.forEach(c=>{
          const text = fold(c.textContent + ' ' + (c.dataset.tags||''));
          c.style.display = text.includes(q) ? '' : 'none';
        });
      });

      // quick focus with '/'
      window.addEventListener('keydown', (e)=>{ if(e.key==='/' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)){ e.preventDefault(); search.focus(); } });
    })();

    /* ===== FAQ accordion (keyboard friendly) ===== */
    (function(){
      document.querySelectorAll('.faq-item').forEach(item=>{
        function toggle(){ item.classList.toggle('open'); }
        item.addEventListener('click', toggle);
        item.addEventListener('keypress', (e)=>{ if(e.key==='Enter') toggle(); });
      });
    })();

    /* ===== Tiny toast ===== */
    function toast(msg, ms=1600){
      const el = document.createElement('div');
      el.className = 'tb-toast';
      el.textContent = msg;
      Object.assign(el.style, {
        position:'fixed', left:'50%', bottom:'22px', transform:'translateX(-50%)',
        background:'linear-gradient(120deg, var(--brand-2), var(--brand-1))', color:'#fff',
        padding:'10px 16px', borderRadius:'999px', boxShadow:'var(--shadow-strong)',
        zIndex:99999, opacity: '1'
      });
      document.body.appendChild(el);
      setTimeout(()=>{ el.style.transition='opacity .4s'; el.style.opacity='0'; setTimeout(()=>el.remove(),400); }, ms);
    }
    window.toast = toast;

    /* ===== Copy mail quick action ===== */
    (function(){
      const copyMail = document.getElementById('copyMail');
      if(copyMail){
        copyMail.addEventListener('click', async ()=>{
          try{ await navigator.clipboard.writeText('tkgmplus@gmail.com'); toast('E-Mail kopyalandı.'); }
          catch{ toast('Kopyalama izin verilmedi'); }
        });
      }
    })();

    /* ===== Share (Web Share API) ===== */
    (function(){
      const shareBtn = document.getElementById('shareBtn');
      if(!shareBtn) return;
      shareBtn.addEventListener('click', async ()=>{
        try{
          if(navigator.share){ await navigator.share({title:document.title, text:'Emvalis | Akıllı iş asistanınız', url:location.href}); }
          else{ await navigator.clipboard.writeText(location.href); toast('Bağlantı kopyalandı'); }
        }catch(err){}
      });
    })();

    /* ===== Copy download link ===== */
    (function(){
      const copyDl = document.getElementById('copyDl');
      if(copyDl){
        copyDl.addEventListener('click', async (e)=>{
          e.preventDefault();
          const url = new URL('src/exe/Kurulum.exe', location.href).href;
          try{ await navigator.clipboard.writeText(url); toast('İndirme linki kopyalandı'); }catch{ toast('Kopyalama izin verilmedi'); }
        });
      }
    })();



    /* ===== Generic detail modals handling ===== */
    function openDetail(id){
      const m = document.getElementById(id);
      if(!m) return;
      m.style.display = 'block';
      m.setAttribute('open','');
      m.setAttribute('aria-hidden','false');
      // focus first focusable inside modal if any
      const focusable = m.querySelector('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
      if(focusable) focusable.focus();
      document.body.style.overflow = 'hidden';
    }

    function closeDetail(id){
      const m = document.getElementById(id);
      if(!m) return;
      m.style.display = 'none';
      m.removeAttribute('open');
      m.setAttribute('aria-hidden','true');
      document.body.style.overflow = ''; // overflow'ı geri aç
    }

    // global erişim
    window.openDetail = openDetail;
    window.closeDetail = closeDetail;

    // close on click outside for modals
    window.addEventListener('click', (e) => { 
      if (e.target.classList && e.target.classList.contains('modal')) {
        // modal id'si varsa closeDetail kullan
        const id = e.target.id;
        closeDetail(id);
      }
    });

    /* ===== Gallery modal: advanced zoom/pan/keyboard/touch ===== */
    (function(){
      const thumbs = Array.from(document.querySelectorAll('.gallery-thumb'));
      if(!thumbs.length) return;

      const modal = document.getElementById('galleryModal');
      const gmBackdrop = document.getElementById('gmBackdrop');
      const gmPanel = modal.querySelector('.gm-panel');
      const gmStage = document.getElementById('gmStage');
      const gmImage = document.getElementById('gmImage');
      const gmLoader = document.getElementById('gmLoader');
      const gmClose = document.getElementById('gmClose');
      const gmPrev = document.getElementById('gmPrev');
      const gmNext = document.getElementById('gmNext');
      const gmMeta = document.getElementById('gmMeta');
      const gmThumbs = document.getElementById('gmThumbs');
      const gmZoom = document.getElementById('gmZoom');
      const gmFull = document.getElementById('gmFull');

      let idx = 0, lastFocused = null;
      let scale = 1, baseScale = 1, minScale = 1, maxScale = 4;
      let panX = 0, panY = 0;
      let isPanning = false, startX = 0, startY = 0;

      thumbs.forEach((figure, i) => {
        const img = figure.querySelector('img');
        const thumb = document.createElement('img');
        thumb.src = img.currentSrc || img.src;
        thumb.alt = img.alt || figure.dataset.alt || `Görsel ${i+1}`;
        thumb.dataset.index = i;
        thumb.addEventListener('click', ()=> open(i));
        thumb.addEventListener('keydown', (e)=>{ if(e.key==='Enter') open(i); });
        thumb.setAttribute('role','button');
        thumb.tabIndex = 0;
        gmThumbs.appendChild(thumb);
      });

      function setMeta(){
        gmMeta.textContent = `${idx+1} / ${thumbs.length}`;
        const captionText = thumbs[idx].dataset.alt || thumbs[idx].querySelector('figcaption')?.textContent || '';
        document.getElementById('gmCaption').textContent = captionText;
        gmThumbs.querySelectorAll('img').forEach(t=> t.classList.toggle('active', +t.dataset.index === idx));
      }

      function preload(i){
        const j = (i + thumbs.length) % thumbs.length;
        const src = thumbs[j].dataset.src || thumbs[j].querySelector('img').src;
        const im = new Image(); im.src = src;
      }

      async function open(i){
        idx = (i + thumbs.length) % thumbs.length;
        lastFocused = document.activeElement;
        modal.setAttribute('aria-hidden','false');
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
        gmLoader.style.display = 'block';
        scale = 1; panX = 0; panY = 0; updateTransform();

        const src = thumbs[idx].dataset.src || thumbs[idx].querySelector('img').src;
        gmImage.src = '';
        try {
          await loadImage(src);
          gmImage.src = src;
          gmImage.alt = thumbs[idx].dataset.alt || thumbs[idx].querySelector('img').alt || '';
          const cw = gmStage.clientWidth, ch = gmStage.clientHeight;
          const iw = gmImage.naturalWidth, ih = gmImage.naturalHeight;
          baseScale = Math.min(cw / iw, ch / ih, 1) || 1;
          scale = baseScale; minScale = baseScale; maxScale = Math.max(baseScale * 4, baseScale + 1);
          updateTransform();
          gmLoader.style.display = 'none';
          setMeta();
          preload(idx+1); preload(idx-1);
          setTimeout(()=> gmClose.focus(), 60);
        } catch(err){
          gmLoader.style.display = 'none';
          gmMeta.textContent = 'Yükleme hatası';
        }
      }

      function loadImage(src){
        return new Promise((resolve, reject)=>{
          const img = new Image();
          img.onload = ()=> resolve(img);
          img.onerror = ()=> reject();
          img.src = src;
        });
      }

      function close(){
        modal.setAttribute('aria-hidden','true');
        modal.style.display = 'none';
        document.body.style.overflow = '';
        if(lastFocused) lastFocused.focus();
      }

      function updateTransform(){
        clampPan();
        gmImage.style.transform = `translate(${panX}px, ${panY}px) scale(${scale})`;
      }

      function clampPan(){
        const cw = gmStage.clientWidth, ch = gmStage.clientHeight;
        const iw = gmImage.naturalWidth || gmImage.width, ih = gmImage.naturalHeight || gmImage.height;
        const dispW = iw * scale, dispH = ih * scale;
        const maxPanX = Math.max(0, (dispW - cw)/2);
        const maxPanY = Math.max(0, (dispH - ch)/2);
        panX = Math.max(-maxPanX, Math.min(maxPanX, panX));
        panY = Math.max(-maxPanY, Math.min(maxPanY, panY));
      }

      function next(){ open(idx+1); }
      function prev(){ open(idx-1); }

      gmNext.addEventListener('click', next);
      gmPrev.addEventListener('click', prev);
      gmClose.addEventListener('click', close);
      gmBackdrop.addEventListener('click', close);

      window.addEventListener('keydown', (e)=>{
        if(modal.style.display !== 'flex') return;
        if(e.key === 'Escape') close();
        else if(e.key === 'ArrowRight') next();
        else if(e.key === 'ArrowLeft') prev();
        else if(e.key === '+') { scale = Math.min(maxScale, scale * 1.2); updateTransform(); }
        else if(e.key === '-') { scale = Math.max(minScale, scale / 1.2); updateTransform(); }
      });

      gmStage.addEventListener('wheel', function(e){
        if(modal.style.display !== 'flex') return;
        e.preventDefault();
        const rect = gmStage.getBoundingClientRect();
        const mx = e.clientX - rect.left - rect.width/2;
        const my = e.clientY - rect.top - rect.height/2;
        const prev = scale;
        scale = Math.max(minScale, Math.min(maxScale, e.deltaY > 0 ? scale * 0.95 : scale * 1.05));
        panX = (panX - mx) * (scale/prev) + mx;
        panY = (panY - my) * (scale/prev) + my;
        updateTransform();
      }, { passive:false });

      gmStage.addEventListener('mousedown', (e)=>{
        if(e.button !== 0) return;
        isPanning = true; startX = e.clientX; startY = e.clientY; gmStage.style.cursor = 'grabbing';
      });
      window.addEventListener('mousemove', (e)=>{
        if(!isPanning) return;
        const dx = e.clientX - startX, dy = e.clientY - startY;
        startX = e.clientX; startY = e.clientY;
        panX += dx; panY += dy; updateTransform();
      });
      window.addEventListener('mouseup', ()=>{ if(isPanning){ isPanning=false; gmStage.style.cursor='grab'; } });

      gmStage.addEventListener('dblclick', ()=>{
        if(scale > minScale*1.02){ scale = minScale; panX = 0; panY = 0; }
        else { scale = Math.min(maxScale, minScale * 2); }
        updateTransform();
      });

      let touchStartX=0, touchStartY=0, touchStartTime=0, pinchStartDist=null, pinchStartScale=null;
      gmStage.addEventListener('touchstart', (e)=>{
        if(e.touches.length === 1){
          touchStartX = e.touches[0].clientX; touchStartY = e.touches[0].clientY; touchStartTime = Date.now();
        } else if(e.touches.length === 2){
          const dx = e.touches[0].clientX - e.touches[1].clientX;
          const dy = e.touches[0].clientY - e.touches[1].clientY;
          pinchStartDist = Math.hypot(dx,dy);
          pinchStartScale = scale;
        }
      }, {passive:true});

      gmStage.addEventListener('touchmove', (e)=>{
        if(e.touches.length === 1 && pinchStartDist === null){
          e.preventDefault();
          const dx = e.touches[0].clientX - touchStartX, dy = e.touches[0].clientY - touchStartY;
          touchStartX = e.touches[0].clientX; touchStartY = e.touches[0].clientY;
          panX += dx; panY += dy; updateTransform();
        } else if(e.touches.length === 2){
          e.preventDefault();
          const dx = e.touches[0].clientX - e.touches[1].clientX;
          const dy = e.touches[0].clientY - e.touches[1].clientY;
          const dist = Math.hypot(dx,dy);
          scale = Math.max(minScale, Math.min(maxScale, pinchStartScale * (dist/pinchStartDist)));
          updateTransform();
        }
      }, {passive:false});

      gmStage.addEventListener('touchend', (e)=>{
        if(pinchStartDist === null && e.changedTouches.length === 1 && scale <= minScale*1.02){
          const dx = e.changedTouches[0].clientX - touchStartX;
          const dt = Date.now() - touchStartTime;
          if(Math.abs(dx) > 60 && dt < 450){
            if(dx < 0) next(); else prev();
          }
        }
        if(e.touches.length < 2){ pinchStartDist = null; pinchStartScale = null; }
      });

      gmZoom && gmZoom.addEventListener('click', ()=>{
        if(scale > minScale*1.05){ scale = minScale; panX = 0; panY = 0; }
        else { scale = Math.min(maxScale, minScale*2); }
        updateTransform();
      });

      gmFull && gmFull.addEventListener('click', async ()=>{
        try{ if(!document.fullscreenElement) await gmPanel.requestFullscreen(); else await document.exitFullscreen(); }catch(err){}
      });

      thumbs.forEach((figure, i)=>{
        figure.addEventListener('click', (e)=>{ e.preventDefault(); open(i); });
        figure.addEventListener('keydown', (e)=>{ if(e.key === 'Enter') open(i); });
        figure.style.cursor = 'zoom-in';
      });

      modal.addEventListener('click', (e)=>{ if(e.target === modal || e.target === gmBackdrop) close(); });
      window.addEventListener('resize', ()=> setTimeout(updateTransform, 120));
    })();

    /* ===== PWA: manifest + inline service worker registration (best-effort) ===== */
    (function(){
      if(false){
        try{
          const manifest = { name:'Emvalis', short_name:'Emvalis', start_url:'./', display:'standalone', background_color:'#ffffff', theme_color:'#1f5e3b', icons:[{src:'src/img/0.png',sizes:'512x512',type:'image/png'}] };
          const mBlob = new Blob([JSON.stringify(manifest)], {type:'application/manifest+json'});
          const mUrl = URL.createObjectURL(mBlob);
          const link = document.createElement('link'); link.rel='manifest'; link.href=mUrl; document.head.appendChild(link);
        }catch(e){}
        // Inline simple SW script
        const swCode = `
          const CACHE = 'tb-cache-v1-1';
          const CORE = [ './', './src/img/0.png', './src/img/1.png', './src/img/2.png', './src/img/3.png' ];
          self.addEventListener('install', e=>{ e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())); });
          self.addEventListener('activate', e=>{ e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))))); self.clients.claim(); });
          self.addEventListener('fetch', e=>{ const req = e.request; if(req.method!=='GET') return; e.respondWith(caches.match(req).then(cached=> cached || fetch(req).then(res=>{ const copy=res.clone(); caches.open(CACHE).then(c=>c.put(req, copy)).catch(()=>{}); return res; }).catch(()=>cached))); });
        `;
        const swBlob = new Blob([swCode], {type:'text/javascript'});
        const swUrl = URL.createObjectURL(swBlob);
        navigator.serviceWorker.register(swUrl).catch(()=>{ /* ignore */ });

        // beforeinstallprompt
        let deferredPrompt;
        const installBtn = document.getElementById('installBtn');
        const hint = document.getElementById('installHint');
        window.addEventListener('beforeinstallprompt', (e)=>{
          e.preventDefault(); deferredPrompt = e;
          if(installBtn){ installBtn.style.display='inline-flex'; }
          if(hint){ hint.style.display='inline-flex'; }
        });
        if(installBtn){
          installBtn.addEventListener('click', async ()=>{
            if(!deferredPrompt) return toast('PWA yükleme hazır değil');
            deferredPrompt.prompt();
            const choice = await deferredPrompt.userChoice;
            if(choice.outcome === 'accepted') toast('Uygulama ana ekrana eklendi');
            deferredPrompt = null;
          });
        }
      }
    })();

    /* ===== Lightbox (GLightbox) init if available ===== */
    (function(){
      
    })();

    /* ===== Footer year ===== */
    (function(){ const y = document.getElementById('year'); if(y) y.textContent = new Date().getFullYear(); })();
  
;

(()=>{const bar=document.querySelector('.prog'),hd=document.querySelector('header');
const top=()=>{const p=getComputedStyle(hd).position;document.documentElement.style.setProperty('--top',(p==='sticky'||p==='fixed'?hd.offsetHeight+8:8)+'px')};top();addEventListener('resize',top);
addEventListener('scroll',()=>{bar.style.transform='scaleX('+scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)+')'},{passive:true});
const v=document.querySelector('.hero-visual'),f=v&&v.querySelector('.shot');
if(f&&matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches){v.onpointermove=e=>{const r=v.getBoundingClientRect();f.style.transform=`rotateY(${((e.clientX-r.left)/r.width-.5)*9}deg) rotateX(${(.5-(e.clientY-r.top)/r.height)*9}deg)`};v.onpointerleave=()=>f.style.transform=''}})();

;

(()=>{const t=[...document.querySelectorAll('.task')];let i=0;
setInterval(()=>{if(i===t.length){t.forEach(x=>{x.className='task';x.lastElementChild.textContent='Sırada'});i=0;return}
if(i){const p=t[i-1];p.className='task ok';p.lastElementChild.textContent='Tamam ✓'}
if(i<t.length){t[i].className='task run';t[i].lastElementChild.textContent='Çalışıyor';i++;if(i===t.length)setTimeout(()=>{t[i-1]&&(t[i-1].className='task ok',t[i-1].lastElementChild.textContent='Tamam ✓')},1300)}},1500);
document.querySelectorAll('.fgrid').forEach(g=>[...g.children].forEach((c,n)=>c.style.transitionDelay=(n%4)*90+'ms'));
document.addEventListener('transitionend',e=>{if(e.target.classList.contains('card'))e.target.style.transitionDelay=''})})();

;

(()=>{
const still=()=>document.documentElement.classList.contains('still')||matchMedia('(prefers-reduced-motion:reduce)').matches;
/* sesler: diğer sayfalarla aynı ayar (emv-ses) */
const b=document.getElementById('snd'),N={tap:[700],on:[523,784],ok:[523,659,784,1047],theme:[660,990],open:[600,900],close:[900,600]};
const SV='<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4z"/>';
let on=true,ac;
const paint=()=>{const l=on?'Sesi kapat':'Sesi aç';b.innerHTML=SV+(on?'<path d="M15.5 8.5a5 5 0 010 7M18.5 5.5a9 9 0 010 13"/></svg>':'<path d="M16 9l5 6M21 9l-5 6"/></svg>');b.title=l;b.setAttribute('aria-label',l)};
const read=()=>{try{on=localStorage.getItem('emv-ses')!=='0'}catch(e){}paint()};
const play=n=>{const C=window.AudioContext||window.webkitAudioContext;if(!on||!C)return;try{ac=ac||new C();ac.resume();N[n].forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.08;o.frequency.value=f;g.gain.setValueAtTime(.08,t);g.gain.exponentialRampToValueAtTime(.001,t+.16);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.18)})}catch(e){}};
b.onclick=()=>{on=!on;try{localStorage.setItem('emv-ses',on?'1':'0')}catch(e){}paint();play('on')};
read();addEventListener('pageshow',read);
const MAP=[['#snd',null],['#tog','theme'],['a[download],#copyDl,#copyMail','ok'],['.modal-close,#gmClose','close'],['.gallery-thumb,.fgrid .card,#changelogBtn,.helpbtn','open'],['.btn,.nav-links a,summary,.gm-btn,.mo,#backtop','tap']];
document.addEventListener('click',e=>{const m=MAP.find(x=>e.target.closest(x[0]));if(m&&m[1])play(m[1])},true);
/* klavye: kartlar açılsın, Esc pencereyi kapatsın */
document.querySelectorAll('.card[onclick]').forEach(c=>{c.tabIndex=0;c.setAttribute('role','button');c.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();c.click()}})});
addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelectorAll('.detail-modal').forEach(m=>{if(m.style.display==='block')window.closeDetail(m.id)})});
})();

;
(()=>{
const app=document.querySelector('.nx-app'),svg=app&&app.querySelector('svg');if(!svg)return;
svg.removeAttribute('aria-hidden');
const el=(t,a={},p=svg,s)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',t);for(const k in a)n.setAttribute(k,a[k]);if(s!=null)n.textContent=s;p.append(n);return n};
const act=(n,label,fn)=>{n.classList.add('hv');n.setAttribute('tabindex',0);n.setAttribute('role','button');n.setAttribute('aria-label',label);el('title',{},n,label);
 n.addEventListener('click',fn);n.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fn()}})};
const all=s=>[...svg.querySelectorAll(s)],pics=all('image'),texts=all('text'),btns=all('.nx-btn');
const msg=el('text',{x:232,y:217,'text-anchor':'middle','font-size':10,fill:'#ffd166'});
let tm;const say=s=>{msg.textContent=s;clearTimeout(tm);tm=setTimeout(()=>msg.textContent='',2200)};
const ip=document.getElementById('ipTxt');
[['Menü',()=>say('Menü açılıyor…')],['IP Yenile',()=>{ip.textContent='Yenileniyor…';setTimeout(()=>{ip.textContent='10.29.10.23';say('IP yenilendi ✓')},1200)}],['TK Reset',()=>say('TK sıfırlandı ✓')]].forEach(([l,f],i)=>{
 const t=texts.find(x=>x.textContent===l),g=el('g');t.setAttribute('fill','#fff');t.setAttribute('font-family',"'Times New Roman',serif");t.style.pointerEvents='none';g.append(btns[i],t);act(g,l,f)});
[['Oturum açan kullanıcı',60],['IP: 29 Ekim 1923',100],['Bilgisayar adı',140]].forEach(([l,y])=>act(el('rect',{x:30,y,width:261,height:34,rx:17,fill:'#fff','fill-opacity':0,class:'satir'}),l,()=>say(l)));
/* namaz vakti kartı */
const card=el('g',{class:'vakit'});card.style.display='none';
const T=(x,y,s,a={},p=card)=>el('text',{x,y,fill:'#fff','font-size':10,'font-family':'Sora,sans-serif',...a},p,s);
el('rect',{x:28,y:60,width:266,height:118,rx:16,fill:'#153426',stroke:'#fff','stroke-opacity':.15},card);
el('circle',{cx:76,cy:115,r:36,fill:'none',stroke:'#fff','stroke-opacity':.15,'stroke-width':5},card);
const ring=el('circle',{cx:76,cy:115,r:36,fill:'none',stroke:'#ffd166','stroke-width':5,'stroke-linecap':'round',pathLength:100,'stroke-dasharray':'0 100',transform:'rotate(-90 76 115)'},card);
const left=T(76,118,'--:--',{'text-anchor':'middle','font-size':16,'font-weight':700}),sec=T(76,131,'',{'text-anchor':'middle','font-size':9,'fill-opacity':.7});
T(126,76,'Sıradaki vakit',{'font-size':8,'fill-opacity':.7});
const next=T(126,95,'Yükleniyor…',{fill:'#ffd166','font-size':15,'font-weight':700});
const keys=['Fajr','Sunrise','Dhuhr','Asr','Maghrib','Isha'],names=['İmsak','Güneş','Öğle','İkindi','Akşam','Yatsı'];
const rows=names.map((n,i)=>{const x=i<3?126:209,y=114+(i%3)*16,g=el('g',{class:'hv'},card);el('rect',{x:x-3,y:y-11,width:80,height:15,rx:4,fill:'#fff','fill-opacity':0},g);T(x,y,n,{},g);return{g,v:T(x+74,y,'--:--',{'text-anchor':'end'},g)}});
const cities='Adana Adıyaman Afyonkarahisar Ağrı Aksaray Amasya Ankara Antalya Ardahan Artvin Aydın Balıkesir Bartın Batman Bayburt Bilecik Bingöl Bitlis Bolu Burdur Bursa Çanakkale Çankırı Çorum Denizli Diyarbakır Düzce Edirne Elazığ Erzincan Erzurum Eskişehir Gaziantep Giresun Gümüşhane Hakkari Hatay Iğdır Isparta İstanbul İzmir Kahramanmaraş Karabük Karaman Kars Kastamonu Kayseri Kilis Kırıkkale Kırklareli Kırşehir Kocaeli Konya Kütahya Malatya Manisa Mardin Mersin Muğla Muş Nevşehir Niğde Ordu Osmaniye Rize Sakarya Samsun Siirt Sinop Sivas Şanlıurfa Şırnak Tekirdağ Tokat Trabzon Tunceli Uşak Van Yalova Yozgat Zonguldak'.split(' ');
let konum=null;try{konum=JSON.parse(localStorage.getItem('nx_konum'))}catch(e){}
const ilk=!konum;konum=konum&&(konum.il||konum.lat!=null)?konum:{il:'Ankara'};
const sakla=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const place=T(286,76,'',{'text-anchor':'end','font-size':9,fill:'#b8f5d8'});
const panel=(baslik,html)=>{document.querySelector('.nx-panel')?.remove();const d=document.createElement('div');d.className='nx-panel';d.setAttribute('role','dialog');d.setAttribute('aria-label',baslik);
 d.innerHTML=`<div class="nx-kutu"><div class="nx-bas"><b>${baslik}</b><button type="button" class="kapa" aria-label="Kapat">✕</button></div>${html}</div>`;document.body.append(d);
 d.querySelector('.kapa').onclick=()=>d.remove();d.onkeydown=e=>{if(e.key==='Escape')d.remove()};d.onclick=e=>{if(e.target===d)d.remove()};return d};
const konumAl=(ok,hata)=>navigator.geolocation?navigator.geolocation.getCurrentPosition(p=>{konum={lat:+p.coords.latitude.toFixed(3),lon:+p.coords.longitude.toFixed(3)};sakla('nx_konum',JSON.stringify(konum));load();ok&&ok()},hata,{timeout:10000,maximumAge:36e5}):hata&&hata();
const ayarlar=()=>{const d=panel('⚙️ Ayarlar','<label>İl<select class="il"></select></label><label>İlçe<select class="ilce"></select></label><button type="button" class="kaydet">Kaydet</button><button type="button" class="gps">📍 Konumumu kullan</button><small aria-live="polite"></small>'),il=d.querySelector('.il'),ilce=d.querySelector('.ilce'),not=d.querySelector('small'),V=window.NX_ILCE||{};
 il.add(new Option('İl seçin',''));cities.forEach(c=>il.add(new Option(c,c)));
 const doldur=()=>{ilce.length=0;ilce.add(new Option('Merkez (il geneli)',''));(V[il.value]||[]).filter(x=>x!=='Merkez').forEach(x=>ilce.add(new Option(x,x)))};
 il.value=konum.il||'';doldur();ilce.value=konum.ilce||'';il.onchange=()=>{doldur();not.textContent=''};il.focus();
 d.querySelector('.kaydet').onclick=()=>{if(!il.value){not.textContent='Önce il seçin';return}konum={il:il.value,ilce:ilce.value};sakla('nx_konum',JSON.stringify(konum));load();not.textContent=(konum.ilce?konum.ilce+' / ':'')+konum.il+' kaydedildi ✓'};
 d.querySelector('.gps').onclick=()=>{not.textContent='Konum alınıyor…';konumAl(()=>{not.textContent='Konumunuz kaydedildi ✓';il.value='';doldur()},()=>not.textContent='Konum alınamadı, listeden seçin')}};
act(place,'Konumu değiştir',ayarlar);
/* hicri - miladi */
const hf=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn',{day:'numeric',month:'numeric',year:'numeric',timeZone:'UTC'});
const aylar=['Muharrem','Safer','Rebiülevvel','Rebiülahir','Cemaziyelevvel','Cemaziyelahir','Recep','Şaban','Ramazan','Şevval','Zilkade','Zilhicce'];
const hicri=d=>{const o={};hf.formatToParts(d).forEach(p=>o[p.type]=parseInt(p.value));return o};
const cevirici=()=>{const d=panel('📅 Hicri - Miladi',`<label>Miladi → Hicri<input type="date" class="m" min="1938-01-01" max="2076-12-31"></label><output class="h"></output><label>Hicri → Miladi<span><input type="number" class="g" min="1" max="30" placeholder="Gün"><select class="a">${aylar.map((a,i)=>`<option value="${i+1}">${a}</option>`).join('')}</select><input type="number" class="y" min="1357" max="1500" placeholder="Yıl"></span></label><output class="s"></output>`),q=c=>d.querySelector('.'+c);
 const m=q('m'),n=now();m.value=`${n.getFullYear()}-${String(n.getMonth()+1).padStart(2,'0')}-${String(n.getDate()).padStart(2,'0')}`;
 const a=()=>{if(!m.value)return;const h=hicri(new Date(m.value+'T12:00Z'));q('h').textContent=`${h.day} ${aylar[h.month-1]} ${h.year}`};
 const t=hicri(new Date(m.value+'T12:00Z'));q('g').value=t.day;q('a').value=t.month;q('y').value=t.year;
 const b=()=>{const g=+q('g').value,ay=+q('a').value,y=+q('y').value;let r='Geçerli bir tarih girin';
  if(g>0&&y>=1357&&y<=1500){const c=Date.UTC(622,6,19,12)+((y-1)*354.367+(ay-1)*29.53+g-1)*864e5;
   for(let k=-40;k<=40;k++){const x=new Date(c+k*864e5),h=hicri(x);if(h.day===g&&h.month===ay&&h.year===y){r=x.toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric',weekday:'long',timeZone:'UTC'});break}}}
  q('s').textContent=r};
 m.oninput=a;q('g').oninput=q('a').onchange=q('y').oninput=b;a();b()};
let times=null,day='',busy=0;
const now=()=>new Date(new Date().toLocaleString('en-US',{timeZone:'Europe/Istanbul'}));
const load=async()=>{const d=now(),k=konum,id=++busy;day=d.toDateString();times=null;place.textContent='📍 '+(k.ilce||k.il||'Konumum');next.textContent='Yükleniyor…';left.textContent='--:--';sec.textContent='';rows.forEach(r=>r.v.textContent='--:--');
 const t=`${d.getDate()}-${d.getMonth()+1}-${d.getFullYear()}`,q=k.ilce?`timingsByAddress/${t}?address=${encodeURIComponent(k.ilce+', '+k.il+', Turkey')}`:k.il?`timingsByCity/${t}?city=${encodeURIComponent(k.il)}&country=Turkey`:`timings/${t}?latitude=${k.lat}&longitude=${k.lon}`;
 try{const res=await fetch(`https://api.aladhan.com/v1/${q}&method=13`);if(!res.ok)throw 0;const j=await res.json();if(id!==busy)return;times=keys.map(x=>j.data.timings[x].slice(0,5));times.forEach((v,i)=>rows[i].v.textContent=v);tick()}
 catch(e){if(id===busy)next.textContent='Vakit alınamadı'}};
const tick=()=>{if(card.style.display==='none')return;const d=now();if(day!==d.toDateString())return load();if(!times)return;
 const s=d.getHours()*3600+d.getMinutes()*60+d.getSeconds(),a=times.map(t=>t.split(':')[0]*3600+t.split(':')[1]*60);
 let i=a.findIndex(v=>v>s);const n=i<0?0:i,end=i<0?a[0]+86400:a[i],start=i<0?a[5]:i?a[i-1]:a[5]-86400,r=end-s,p=v=>String(Math.floor(v)).padStart(2,'0');
 left.textContent=p(r/3600)+':'+p(r%3600/60);sec.textContent=p(r%60)+' sn';next.textContent=names[n]+'  '+times[n];
 ring.setAttribute('stroke-dasharray',Math.min(100,(s-start)/(end-start)*100)+' 100');
 rows.forEach((x,k)=>x.g.setAttribute('font-weight',k===n?700:400));rows.forEach((x,k)=>x.g.querySelectorAll('text').forEach(t=>t.setAttribute('fill',k===n?'#ffd166':'#fff')))};
setInterval(tick,1000);
const goster=v=>{card.style.display=v?'':'none';if(v)times?tick():load()};
const flip=()=>{const v=card.style.display==='none';goster(v);sakla('nx_kart',v?'1':'0')};
try{if(localStorage.getItem('nx_kart')==='1')goster(true)}catch(e){}
if(ilk)konumAl();
/* üst ve alt simgeler */
const top=['Sabitle','Kartı değiştir','Ayarlar','Küçült','Kapat'],foot=['EBYS','Mail','Portal','WhatsApp','YouTube','Not defteri','E-İmza','Belge Onay','Hicri - Miladi Çevirici'];
pics.filter(i=>+i.getAttribute('y')<55).sort((a,b)=>a.getAttribute('x')-b.getAttribute('x')).forEach((i,n)=>{
 let t=i;if(n>2){t=el('g');t.append(i);el('rect',{x:+i.getAttribute('x')-3,y:12,width:30,height:28,fill:'transparent'},t)}
 const l=top[n];act(t,l,n===1?flip:n===0?()=>say(app.classList.toggle('sabit')?'Sabitlendi 📌':'Sabitleme kaldırıldı'):n===2?ayarlar:()=>say(l+' (tanıtım)'))});
pics.filter(i=>+i.getAttribute('y')>180).sort((a,b)=>a.getAttribute('x')-b.getAttribute('x')).forEach((i,n)=>{act(i,foot[n],n===8?cevirici:()=>say(foot[n]+' açılıyor…'));i.addEventListener('mouseenter',()=>say(foot[n]));i.addEventListener('focus',()=>say(foot[n]))});
svg.append(msg);
/* her şey çizildikten sonra pencere sayfaya girsin */
let done=0;const go=()=>{if(!done++)app.classList.add('hazir')};
Promise.all(pics.map(i=>new Promise(r=>{const m=new Image();m.onload=m.onerror=r;m.src=i.getAttribute('href')}))).then(go);setTimeout(go,2500);
})();
