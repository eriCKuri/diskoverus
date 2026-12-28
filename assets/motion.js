/* Diskover Us: motion cues. Loaded on every page by assets/site.js.
   The seven cues (page change, section change, depth, scroll, cursor light, photo entrance, small reactions)
   are described in the project file claude/motion-cues.md.

   HOW TO ADD A CUE TO SOMETHING NEW
   1. New cards or sections made with the usual class names get their cue by themselves, also when they load late.
   2. For a new kind of block, add its class to CUES below.
   3. Or write it in the page: data-mo="rise", data-mo="unveil", data-mo="heading", or data-mo="off" for none.

   Rules: nothing on the first screen is ever hidden, reading text is never animated, and everything stays still
   for people who ask their device for less motion. Without this file the site looks normal. */
(function(){
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  if(!Element.prototype.animate || !('IntersectionObserver' in window)) return;

  var EASE = 'cubic-bezier(.2,.7,.2,1)';
  var CUES = {
    /* cards come up softly, one after another */
    rise: '.trend-card, .home-news > a, .pc-card, .pc-season, .jr-card, .nw-card, .pc-nearby-card, .rev-card, .pc-snap-card, .pc-good-in, .itin-fan, .newsletter-inner',
    /* photos and films open like a shutter */
    unveil: '.pc-film, .pc-shot, .home-gal-card, .vid-card, .trend-panels, .gal-panels, .x3d, .post-body figure',
    /* section titles rise while a gold line draws itself */
    heading: '.trending-head, .pc-group-head, .pc-mine > h2, .pc-when > h2, .pc-nearby > h2, .jr-place > h2'
  };
  var MEDIA = 'img, video';

  /* ───── scroll, section and photo cues ───── */
  function kindOf(el){
    var own = el.getAttribute('data-mo'); if(own) return own;
    for(var k in CUES) if(el.matches(CUES[k])) return k;
    return 'off';
  }
  function sideways(el){
    var p = el.parentElement; if(!p) return null;
    var o = getComputedStyle(p).overflowX;
    return (o === 'auto' || o === 'scroll') && p.scrollWidth > p.clientWidth + 4 ? p : null;
  }
  function play(el, i){
    var kind = el._mo, delay = Math.min(i, 4) * 80;
    el.classList.remove('mo-wait');
    if(calm.matches) return;
    if(kind === 'heading'){
      el.classList.add('mo-line');
      var h = el.matches('h2,h3') ? el : el.querySelector('h2,h3');
      if(h) h.animate([{clipPath:'inset(0 0 100% 0)', transform:'translateY(60%)'}, {clipPath:'inset(-20% -5% -30% -5%)', transform:'none'}], {duration:800, easing:EASE});
      return;
    }
    if(kind === 'unveil'){
      el.animate([{opacity:0, clipPath:'inset(14% 5% 14% 5% round 22px)'}, {opacity:1, offset:.35}, {opacity:1, clipPath:'inset(0 0 0 0 round 0px)'}], {duration:950, delay:delay, easing:EASE, fill:'backwards'});
      if(el.matches('.pc-film, .pc-shot, .home-gal-card, figure')){
        var m = el.querySelector(MEDIA);
        if(m && !el.matches('figure')) m.animate([{scale:'1.14'}, {scale:'1'}], {duration:1300, delay:delay, easing:EASE, fill:'backwards'});
      }
      return;
    }
    el.animate([{opacity:0, translate:'0 26px'}, {opacity:1, translate:'0 0'}], {duration:700, delay:delay, easing:EASE, fill:'backwards'});
  }

  var seen = new WeakSet(), rows = new WeakMap();
  var io = new IntersectionObserver(function(entries){
    var n = 0;
    entries.forEach(function(en){
      if(!en.isIntersecting) return;
      io.unobserve(en.target);
      var group = rows.get(en.target);
      if(group){ rows.delete(en.target); group.forEach(play); }
      if(en.target._mo && en.target.classList.contains('mo-wait')) play(en.target, n++);
    });
  }, {rootMargin:'100000px 0px -7% 0px'}); /* the big first number: anything scrolled past very fast shows too */

  function look(root){
    if(calm.matches) return;
    var all = [CUES.rise, CUES.unveil, CUES.heading, '[data-mo]'].join(',');
    var found = Array.prototype.slice.call(root.querySelectorAll(all));
    if(root.matches && root.matches(all)) found.unshift(root);
    /* measure everything first, then change classes, so the page is laid out only once */
    var todo = [];
    found.forEach(function(el){
      if(seen.has(el)) return;
      var kind = kindOf(el);
      if(kind === 'off'){ seen.add(el); return; }
      var r = el.getBoundingClientRect();
      if(!r.width && !r.height) return;                       /* hidden for now: checked again when it opens */
      seen.add(el);
      if(r.top < innerHeight * .98) return;                   /* already on screen: leave it alone */
      if(el.parentElement && el.parentElement.closest('.mo-wait')) return;
      todo.push([el, kind, sideways(el)]);
    });
    todo.forEach(function(t){
      var el = t[0], row = t[2];
      el._mo = t[1]; el.classList.add('mo-wait');
      if(row){ if(!rows.has(row)) rows.set(row, []); rows.get(row).push(el); io.observe(row); }
      else io.observe(el);
    });
  }

  var due = 0;
  function later(){ if(due) return; due = setTimeout(function(){ due = 0; look(document.body); }, 120); }
  look(document.body);
  /* cards that arrive late (homepage rows, filters, "show more") */
  new MutationObserver(function(list){
    for(var i = 0; i < list.length; i++){
      var m = list[i];
      if(m.type === 'childList' ? m.addedNodes.length && !m.target.closest('svg,.mo-light') : m.target.matches('section')) return later();
    }
  }).observe(document.body, {childList:true, subtree:true, attributes:true, attributeFilter:['style','hidden']});
  /* never leave something hidden when printing or when motion is switched off halfway */
  function showAll(){ document.querySelectorAll('.mo-wait').forEach(function(el){ el.classList.remove('mo-wait'); }); }
  addEventListener('beforeprint', showAll);
  if(calm.addEventListener) calm.addEventListener('change', function(){ if(calm.matches) showAll(); });

  /* ───── page change: the photo you tap grows into the next page's main photo ───── */
  document.addEventListener('click', function(e){
    if(e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || calm.matches) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if(!a || a.target || a.origin !== location.origin || !/\/(places|journal)\//.test(a.pathname) || a.pathname === location.pathname) return;
    var img = a.querySelector('img'); if(!img) return;
    var r = img.getBoundingClientRect(); if(r.width < 60 || r.bottom < 0 || r.top > innerHeight) return;
    document.querySelectorAll('.pc-hero-inner, .post-img').forEach(function(h){ h.style.viewTransitionName = 'none'; });
    document.querySelectorAll('[data-mo-from]').forEach(function(o){ o.style.viewTransitionName = ''; o.removeAttribute('data-mo-from'); });
    img.style.viewTransitionName = 'du-hero'; img.setAttribute('data-mo-from', '');
  });
  addEventListener('pageshow', function(e){
    if(e.persisted) setTimeout(function(){
      document.querySelectorAll('[data-mo-from]').forEach(function(o){ o.style.viewTransitionName = ''; o.removeAttribute('data-mo-from'); });
      document.querySelectorAll('.pc-hero-inner, .post-img').forEach(function(h){ h.style.viewTransitionName = ''; });
    }, 900);
  });

  /* ───── small reactions ───── */
  var PRESS = '.trend-card, .jr-card, .pc-nearby-card, .pc-film, .pc-shot, .home-gal-card, .home-news > a, .map-cta, .nav-btn.solid, .hero-ask, .pc-chip, .nw-chip, .bf-chip, .chip, .see-all, .x3d, .vid-card, .itin-dl-btn, .itin-preview-btn';
  var held = null, wait = 0;
  document.addEventListener('pointerdown', function(e){
    if(calm.matches || e.button) return;
    var el = e.target.closest && e.target.closest(PRESS); if(!el) return;
    clearTimeout(wait);
    wait = setTimeout(function(){ held = el.animate([{scale:'1'}, {scale:'.972'}], {duration:140, easing:'ease-out', fill:'forwards'}); held._el = el; }, e.pointerType === 'touch' ? 70 : 0);
  }, {passive:true});
  function letGo(){
    clearTimeout(wait);
    if(!held) return;
    var h = held; held = null; h.cancel();
    h._el.animate([{scale:'.972'}, {scale:'1'}], {duration:320, easing:'cubic-bezier(.3,1.6,.5,1)'});
  }
  ['pointerup','pointercancel','dragend'].forEach(function(n){ document.addEventListener(n, letGo, {passive:true}); });
  addEventListener('pagehide', letGo);

  /* adding a stop: the button pops and My Trip answers */
  document.addEventListener('click', function(e){
    var b = e.target.closest && e.target.closest('.pc-add, .add-btn'); if(!b || calm.matches) return;
    setTimeout(function(){
      if(!b.classList.contains('added')) return;
      b.animate([{scale:'.7'}, {scale:'1.22'}, {scale:'1'}], {duration:420, easing:EASE});
      b.animate([{boxShadow:'0 0 0 0 rgba(201,168,118,.65)'}, {boxShadow:'0 0 0 16px rgba(201,168,118,0)'}], {duration:620, easing:'ease-out'});
      document.querySelectorAll('.du-count, [data-b="trip"] i').forEach(function(c){ c.animate([{scale:'1'}, {scale:'1.5'}, {scale:'1'}], {duration:460, delay:160, easing:EASE}); });
    }, 30);
  });

  /* "More facts" and other fold-outs open softly */
  document.addEventListener('toggle', function(e){
    var d = e.target; if(calm.matches || d.tagName !== 'DETAILS' || !d.open || d.closest('header')) return;
    Array.prototype.forEach.call(d.children, function(c){ if(c.tagName !== 'SUMMARY') c.animate([{opacity:0, translate:'0 -8px'}, {opacity:1, translate:'0 0'}], {duration:320, easing:EASE}); });
  }, true);

  /* ───── photos that arrive late fade in instead of popping ───── */
  document.addEventListener('load', function(e){
    var m = e.target; if(calm.matches || m.tagName !== 'IMG' || m.loading !== 'lazy' || m._moIn) return;
    m._moIn = 1;
    var r = m.getBoundingClientRect(); if(!r.width || r.top > innerHeight || r.bottom < 0) return;
    m.animate([{opacity:0}, {opacity:1}], {duration:450, easing:'ease-out'});
  }, true);

  /* ───── filters: the cards that stay glide into place ───── */
  document.addEventListener('click', function(e){
    if(calm.matches || !e.target.closest || !e.target.closest('.pc-chip, .nw-chip, .bf-chip')) return;
    setTimeout(function(){
      var n = 0;
      document.querySelectorAll('.pc-card, .nw-card, .jr-card').forEach(function(c){
        if(n > 8 || c.classList.contains('mo-wait')) return;
        var r = c.getBoundingClientRect(); if(!r.height || r.top > innerHeight || r.bottom < 0 || r.left > innerWidth) return;
        c.animate([{opacity:0, translate:'0 14px'}, {opacity:1, translate:'0 0'}], {duration:420, delay:45 * n++, easing:EASE, fill:'backwards'});
      });
    }, 20);
  });

  /* ───── journal posts: a thin gold line shows how far you've read ───── */
  if(document.querySelector('main.jr article.post') && CSS.supports('animation-timeline:scroll()')){
    var bar = document.createElement('div'); bar.className = 'mo-read'; bar.setAttribute('aria-hidden', 'true'); document.body.appendChild(bar);
  }

  /* ───── cursor light: only with a mouse or trackpad ───── */
  if(matchMedia('(hover:hover) and (pointer:fine)').matches){
    var LIT = '.trend-card, .jr-card, .pc-card, .pc-nearby-card, .nw-card, .home-news > a, .pc-snap-card';
    var light = document.createElement('span'), on = null, frame = 0, x = 0, y = 0;
    light.className = 'mo-light'; light.setAttribute('aria-hidden', 'true');
    document.addEventListener('pointermove', function(e){
      if(e.pointerType !== 'mouse' || calm.matches) return;
      x = e.clientX; y = e.clientY;
      var card = e.target.closest && e.target.closest(LIT);
      if(card !== on){
        if(on) on.classList.remove('mo-lit');
        on = card;
        if(card){ card.classList.add('mo-lit'); card.appendChild(light); } else light.remove();
      }
      if(on && !frame) frame = requestAnimationFrame(function(){
        frame = 0; if(!on) return;
        var r = on.getBoundingClientRect();
        light.style.setProperty('--x', (x - r.left) + 'px'); light.style.setProperty('--y', (y - r.top) + 'px');
      });
    }, {passive:true});
  }
})();
