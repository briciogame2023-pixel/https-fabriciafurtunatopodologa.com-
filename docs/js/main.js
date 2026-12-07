(function(){
  'use strict';
  var C=window.SITE_CONFIG||{}, d=document;
  var rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  d.documentElement.classList.add('js');

  /* 1. links configuraveis */
  var links={
    agenda:C.agenda,
    whatsapp:'https://wa.me/'+C.whatsapp+'?text='+encodeURIComponent(C.whatsappMensagem||''),
    instagram:C.instagram,
    maps:'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(C.endereco||'')
  };
  d.querySelectorAll('[data-link]').forEach(function(a){
    var u=links[a.getAttribute('data-link')];
    if(u){a.setAttribute('href',u);if(/^https?:/.test(u)){a.setAttribute('target','_blank');a.setAttribute('rel','noopener')}}
  });
  d.querySelectorAll('[data-text="endereco"]').forEach(function(a){if(C.endereco)a.textContent=C.endereco});
  var fh=d.getElementById('f-horarios');
  if(fh&&C.horarios){fh.hidden=false;fh.textContent='Horários: '+C.horarios}

  /* 2. secoes opcionais (so aparecem se houver material) */
  function vidBlock(title,items,cls){
    var s=d.createElement('section');s.className='sec';
    s.innerHTML='<div class="wrap"><h2 class="title rv"><span></span></h2><div class="'+cls+'"></div></div>';
    s.querySelector('span').textContent=title;
    var box=s.querySelector('.'+cls);
    items.forEach(function(v){
      var f=d.createElement('div');f.className='vid-wide rv';
      var el=d.createElement('video');el.src=v.src;if(v.poster)el.poster=v.poster;el.controls=true;el.playsInline=true;el.preload='none';
      if(v.nome)el.setAttribute('aria-label',v.nome);
      f.appendChild(el);box.appendChild(f)});
    return s;
  }
  if(C.video_apresentacao&&C.video_apresentacao.src){var si=d.getElementById('slot-intro');if(si)si.replaceWith(vidBlock('Prazer, sou Fabrícia!',[C.video_apresentacao],'intro'))}
  if(C.depoimentos&&C.depoimentos.length){var sd=d.getElementById('slot-dep');if(sd)sd.replaceWith(vidBlock('Experiências e depoimentos',C.depoimentos,'deps'))}

  /* 3. menu */
  var b=d.getElementById('burger'),n=d.getElementById('nav');
  function menu(o){n.classList.toggle('open',o);b.setAttribute('aria-expanded',o);b.setAttribute('aria-label',o?'Fechar menu':'Abrir menu')}
  b.addEventListener('click',function(){menu(!n.classList.contains('open'))});
  n.addEventListener('click',function(e){if(e.target.closest('a'))menu(false)});
  d.addEventListener('keydown',function(e){if(e.key==='Escape')menu(false)});

  /* 4. cabecalho, voltar ao topo */
  var top=d.getElementById('topo'),tt=d.getElementById('totop'),tick=false;
  function onScroll(){var y=scrollY;top.classList.toggle('scrolled',y>10);tt.classList.toggle('show',y>700);tick=false}
  addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(onScroll)}},{passive:true});onScroll();
  tt.addEventListener('click',function(){scrollTo({top:0,behavior:rm?'auto':'smooth'})});

  /* 5. carrosseis */
  d.querySelectorAll('.rail-box').forEach(function(box){
    var rail=box.querySelector('.rail'),pv=box.querySelector('.prev'),nx=box.querySelector('.next');
    function step(){var c=rail.firstElementChild;return c?c.getBoundingClientRect().width+18:300}
    function upd(){
      var max=rail.scrollWidth-rail.clientWidth;
      box.classList.toggle('can-scroll',max>8);
      pv.disabled=rail.scrollLeft<=4;nx.disabled=rail.scrollLeft>=max-4;
    }
    pv.addEventListener('click',function(){rail.scrollBy({left:-step(),behavior:rm?'auto':'smooth'})});
    nx.addEventListener('click',function(){rail.scrollBy({left:step(),behavior:rm?'auto':'smooth'})});
    rail.addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);upd();
    rail.addEventListener('keydown',function(e){
      if(e.key==='ArrowRight'){rail.scrollBy({left:step(),behavior:'smooth'});e.preventDefault()}
      if(e.key==='ArrowLeft'){rail.scrollBy({left:-step(),behavior:'smooth'});e.preventDefault()}});
  });

  /* 6. modais */
  var vm=d.getElementById('vmodal'),vv=d.getElementById('vmodal-v'),vt=d.getElementById('vmodal-t');
  var sm=d.getElementById('smodal');
  var info={
    unhas:['Tratamento de unhas','Atenção ao conforto e à saúde das unhas, com avaliação individual de cada caso.'],
    calos:['Remoção de calosidades','Cuidado com a pele dos pés para mais conforto no dia a dia.'],
    fissuras:['Tratamento de fissuras','Atendimento atento às necessidades específicas de cada pessoa.'],
    prev:['Podologia preventiva','Avaliação e cuidados voltados à saúde e ao conforto dos pés.']
  };
  function open(m){if(m.showModal)m.showModal();else m.setAttribute('open','')}
  function closeV(){vv.pause();vv.removeAttribute('src');vv.load()}
  d.querySelectorAll('[data-video]').forEach(function(t){
    t.addEventListener('click',function(){
      vt.textContent=t.getAttribute('data-title')||'';vv.src=t.getAttribute('data-video');
      vv.poster=(t.querySelector('img')||{}).src||'';open(vm);
      var p=vv.play();if(p&&p.catch)p.catch(function(){});
    })});
  d.querySelectorAll('.scard[data-sid]').forEach(function(t){
    function go(){var i=info[t.getAttribute('data-sid')];
      d.getElementById('smodal-t').textContent=i[0];d.getElementById('smodal-p').textContent=i[1]+' Valores, duração e horários ficam na agenda online.';open(sm)}
    t.addEventListener('click',go);
    t.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}})});
  [vm,sm].forEach(function(m){
    m.addEventListener('click',function(e){if(e.target===m||e.target.hasAttribute('data-close'))m.close()});
    m.addEventListener('close',function(){if(m===vm)closeV()});
  });
  sm.addEventListener('click',function(e){if(e.target.closest('a'))sm.close()});

  /* 7. entrada suave */
  var els=[].slice.call(d.querySelectorAll('.rv'));
  if('IntersectionObserver' in window&&!rm){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
    els.forEach(function(el){io.observe(el)});
    setTimeout(function(){els.forEach(function(el){el.classList.add('in')})},5000);
  }else els.forEach(function(el){el.classList.add('in')});

  /* videos de ambiente: tocar so quando visiveis */
  var vs=[].slice.call(d.querySelectorAll('.cons-vids video'));
  if('IntersectionObserver' in window){
    var vo=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;if(e.isIntersecting){v.preload='auto';var p=v.play();if(p&&p.catch)p.catch(function(){})}else v.pause()})},{threshold:.25});
    vs.forEach(function(v){vo.observe(v)});
  }
})();
