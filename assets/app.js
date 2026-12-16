(function(){
  document.documentElement.classList.add('js');
  var KEY='zeko-lang';
  function applyLang(l){
    var html=document.documentElement;
    html.setAttribute('data-lang',l);
    html.setAttribute('lang',l);
    html.setAttribute('dir', l==='ar'?'rtl':'ltr');
    document.querySelectorAll('[data-en]').forEach(function(el){
      if(!el.hasAttribute('data-ar')) el.setAttribute('data-ar', el.textContent);
      el.textContent = (l==='en') ? el.getAttribute('data-en') : el.getAttribute('data-ar');
    });
    document.querySelectorAll('[data-en-ph]').forEach(function(el){
      if(!el.hasAttribute('data-ar-ph')) el.setAttribute('data-ar-ph', el.getAttribute('placeholder')||'');
      el.setAttribute('placeholder', (l==='en') ? el.getAttribute('data-en-ph') : el.getAttribute('data-ar-ph'));
    });
    document.querySelectorAll('[data-lang-btn]').forEach(function(b){
      b.setAttribute('aria-pressed', b.getAttribute('data-lang-btn')===l ? 'true':'false');
    });
    try{ localStorage.setItem(KEY,l); }catch(e){}
  }
  document.querySelectorAll('[data-lang-btn]').forEach(function(b){
    b.addEventListener('click',function(){ applyLang(b.getAttribute('data-lang-btn')); });
  });
  var saved='ar'; try{ saved=localStorage.getItem(KEY)||'ar'; }catch(e){}
  var m=/[?&]lang=(ar|en)\b/.exec(location.search);
  if(m) saved=m[1];
  if(saved==='en') applyLang('en');

  var grid=document.getElementById('grid');
  if(grid){
    var cards=[].slice.call(grid.querySelectorAll('.card'));
    var q=document.getElementById('q');
    var empty=document.getElementById('empty');
    var chips=[].slice.call(document.querySelectorAll('[data-cat-btn]'));
    var cat='all';
    function norm(s){ return (s||'').toLowerCase().replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').trim(); }
    function run(){
      var term=norm(q?q.value:'');
      var shown=0;
      cards.forEach(function(c){
        var okCat = cat==='all' || c.getAttribute('data-cat')===cat;
        var okTerm = !term || norm(c.getAttribute('data-search')).indexOf(term)>-1;
        var ok = okCat && okTerm;
        c.style.display = ok ? '' : 'none';
        if(ok) shown++;
      });
      if(empty) empty.classList.toggle('show', shown===0);
      grid.style.display = shown===0 ? 'none' : '';
    }
    if(q) q.addEventListener('input', run);
    chips.forEach(function(b){
      b.addEventListener('click', function(){
        cat=b.getAttribute('data-cat-btn');
        chips.forEach(function(x){ x.setAttribute('aria-pressed', x===b?'true':'false'); });
        run();
      });
    });
    var reset=document.getElementById('reset');
    if(reset) reset.addEventListener('click', function(){ if(q) q.value=''; cat='all'; chips.forEach(function(x){ x.setAttribute('aria-pressed', x.getAttribute('data-cat-btn')==='all'?'true':'false'); }); run(); });
    document.addEventListener('keydown', function(ev){
      if(ev.key==='/' && document.activeElement!==q && q){ ev.preventDefault(); q.focus(); }
    });
    run();
  }

  var cardsAll=document.querySelectorAll('.card');
  setTimeout(function(){ cardsAll.forEach(function(c){ c.classList.add('in'); }); }, 900);
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){
      es.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target);} });
    },{rootMargin:'0px 0px -40px 0px', threshold:.05});
    cardsAll.forEach(function(c){ io.observe(c); });
  } else {
    cardsAll.forEach(function(c){ c.classList.add('in'); });
  }
})();
