(function(){
  var reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Mobile menu ---------- */
  var nav = document.querySelector('nav');
  var menuBtn = nav && nav.querySelector('.menu-btn');
  if(menuBtn){
    var setMenu = function(open){
      nav.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    menuBtn.addEventListener('click', function(){ setMenu(!nav.classList.contains('open')); });
    nav.querySelectorAll('ul a').forEach(function(a){ a.addEventListener('click', function(){ setMenu(false); }); });
    document.addEventListener('click', function(e){ if(!nav.contains(e.target)) setMenu(false); });
    document.addEventListener('keydown', function(e){
      if(e.key === 'Escape' && nav.classList.contains('open')){ setMenu(false); menuBtn.focus(); }
    });
  }

  /* ---------- Galleries (photo list comes from gallery-data.js) ---------- */
  var data = window.GALLERY || {};
  var sets = {};           // folder -> [{src, alt}, ...]
  var io = !reduceMotion && 'IntersectionObserver' in window ? new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target);} });
  },{threshold:.08, rootMargin:'0px 0px 80px 0px'}) : null;

  document.querySelectorAll('.gallery').forEach(function(g){
    var folder = g.dataset.folder, items = data[folder] || [], list = sets[folder] = [];
    var label = g.dataset.alt || folder;
    items.forEach(function(it, i){
      var src = encodeURI(folder + '/' + it.f);
      var alt = label + ' (' + (i+1) + ' / ' + items.length + ')';
      var fig = document.createElement('figure');
      var btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'tile';
      var img = new Image();
      img.loading = 'lazy'; img.decoding = 'async';
      img.width = it.w; img.height = it.h;
      img.alt = alt;
      img.src = encodeURI(folder + '/thumbs/' + it.f);
      img.onerror = function(){
        fig.remove();
        var at = list.indexOf(entry);
        if(at > -1) list.splice(at, 1);
      };
      var entry = {src: src, alt: alt};
      btn.appendChild(img);
      btn.addEventListener('click', function(){ open(folder, entry, btn); });
      fig.appendChild(btn);
      g.appendChild(fig);
      list.push(entry);
      if(io) io.observe(fig); else fig.classList.add('in');
    });
  });

  window.addEventListener('beforeprint', function(){
    document.querySelectorAll('.gallery img').forEach(function(img){ img.loading = 'eager'; });
  });

  /* ---------- Lightbox ---------- */
  var lb = document.getElementById('lb'), lbImg = document.getElementById('lbImg'), lbCount = document.getElementById('lbCount');
  var buttons = lb.querySelectorAll('button');
  var cur = {folder:null, idx:0}, opener = null;

  function show(){
    var l = sets[cur.folder];
    if(!l || !l.length) return;
    var item = l[cur.idx];
    lbImg.src = item.src;
    lbImg.alt = item.alt;
    lbCount.textContent = (cur.idx+1) + ' / ' + l.length;
    // warm up the neighbours so next/prev feel instant
    [1, -1].forEach(function(d){ new Image().src = l[(cur.idx + d + l.length) % l.length].src; });
  }
  function open(folder, entry, from){
    var idx = (sets[folder] || []).indexOf(entry);
    if(idx === -1) return;
    cur.folder = folder; cur.idx = idx; opener = from; show();
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lb-open');
    lb.querySelector('.x').focus();
  }
  function close(){
    lb.classList.remove('open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lb-open');
    lbImg.removeAttribute('src');
    if(opener) opener.focus();
  }
  function step(d){
    var l = sets[cur.folder];
    if(!l || !l.length) return;
    cur.idx = (cur.idx + d + l.length) % l.length; show();
  }
  lb.querySelector('.x').onclick = close;
  lb.querySelector('.p').onclick = function(e){ e.stopPropagation(); step(-1); };
  lb.querySelector('.n').onclick = function(e){ e.stopPropagation(); step(1); };
  lb.addEventListener('click', function(e){ if(e.target === lb) close(); });
  document.addEventListener('keydown', function(e){
    if(!lb.classList.contains('open')) return;
    if(e.key === 'Escape') close();
    else if(e.key === 'ArrowLeft') step(-1);
    else if(e.key === 'ArrowRight') step(1);
    else if(e.key === 'Tab'){
      // keep keyboard focus inside the viewer
      var first = buttons[0], last = buttons[buttons.length-1];
      if(e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
      else if(!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
    }
  });

  // swipe left/right on touch screens
  var x0 = null;
  lb.addEventListener('touchstart', function(e){ x0 = e.touches[0].clientX; }, {passive:true});
  lb.addEventListener('touchend', function(e){
    if(x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0; x0 = null;
    if(Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
  });
})();
