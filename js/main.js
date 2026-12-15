(function(){
  'use strict';
  // ---- Salon contact settings (edit here) ----
  var SALON_PHONE_SMS = '+18456638620';
  var SALON_EMAIL = 'fathyskins@gmail.com';
  var $ = function(id){return document.getElementById(id);};

  document.getElementById('yr').textContent = new Date().getFullYear();

  // ---- Booking form ----
  var form = $('booking-form'), dateEl = $('date');
  var today = new Date(); today.setMinutes(today.getMinutes()-today.getTimezoneOffset());
  dateEl.min = today.toISOString().slice(0,10);

  function prettyDate(v){
    if(!v) return '';
    var p = v.split('-'); var d = new Date(+p[0], +p[1]-1, +p[2]);
    return d.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'});
  }
  function validate(){
    var ok = true, req = ['svc','date','time','name','phone'];
    req.forEach(function(id){
      var el = $(id), bad = !el.value.trim();
      el.classList.toggle('invalid', bad); if(bad) ok = false;
    });
    var err = $('form-error');
    err.hidden = ok;
    if(!ok) err.textContent = 'Please fill in the service, date, time, your name and phone number.';
    return ok;
  }
  ['svc','date','time','name','phone'].forEach(function(id){
    var el = $(id);
    el.addEventListener('input', function(){ el.classList.remove('invalid'); if(['svc','date','time','name','phone'].every(function(i){return $(i).value.trim();})) $('form-error').hidden = true; });
    el.addEventListener('change', function(){ el.classList.remove('invalid'); if(['svc','date','time','name','phone'].every(function(i){return $(i).value.trim();})) $('form-error').hidden = true; });
  });
  function buildMessage(){
    var lines = [
      "Hi Rolling Heads Alternative Hair Salon! I'd like to request an appointment:",
      'Service: ' + $('svc').value,
      'Date: ' + prettyDate($('date').value) + ' (' + $('time').value + ')',
      'Name: ' + $('name').value.trim(),
      'Phone: ' + $('phone').value.trim()
    ];
    if($('email').value.trim()) lines.push('Email: ' + $('email').value.trim());
    if($('notes').value.trim()) lines.push('Notes: ' + $('notes').value.trim());
    lines.push('Please confirm. Thank you!');
    return lines.join('\n');
  }
  function smsLink(body){ return 'sms:' + SALON_PHONE_SMS + '?&body=' + encodeURIComponent(body); }
  function mailLink(body){
    return 'mailto:' + SALON_EMAIL + '?subject=' + encodeURIComponent('Appointment request — ' + $('svc').value) + '&body=' + encodeURIComponent(body);
  }
  function finish(href){
    var msg = buildMessage();
    $('summary').textContent = msg;
    form.hidden = true; $('confirm').hidden = false;
    $('confirm').scrollIntoView({behavior:'smooth',block:'center'});
    window.__lastBookingLink = href; // handy for testing
    window.location.href = href;
  }
  form.addEventListener('submit', function(e){
    e.preventDefault(); if(!validate()) return;
    finish(smsLink(buildMessage()));
  });
  $('btn-email').addEventListener('click', function(){
    if(!validate()) return; finish(mailLink(buildMessage()));
  });
  $('btn-again').addEventListener('click', function(){ $('confirm').hidden = true; form.hidden = false; });
  $('btn-copy').addEventListener('click', function(){
    var t = $('summary').textContent, b = this;
    function done(){ b.textContent = 'Copied!'; setTimeout(function(){b.textContent='Copy request';},1800); }
    if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done,done); else done();
  });

  // ---- Before / After slider ----
  var ba = $('ba'), dragging = false;
  function setPos(p){
    p = Math.max(0, Math.min(100, p));
    ba.style.setProperty('--pos', p + '%');
    ba.setAttribute('aria-valuenow', Math.round(p));
  }
  function fromEvent(e){
    var r = ba.getBoundingClientRect(); setPos((e.clientX - r.left) / r.width * 100);
  }
  ba.addEventListener('pointerdown', function(e){
    dragging = true; try{ba.setPointerCapture(e.pointerId);}catch(_){} fromEvent(e);
  });
  ba.addEventListener('pointermove', function(e){ if(dragging) fromEvent(e); });
  ['pointerup','pointercancel','lostpointercapture'].forEach(function(t){ ba.addEventListener(t,function(){dragging=false;}); });
  ba.addEventListener('keydown', function(e){
    var v = +ba.getAttribute('aria-valuenow');
    if(e.key==='ArrowLeft'||e.key==='ArrowDown'){ setPos(v-5); e.preventDefault(); }
    if(e.key==='ArrowRight'||e.key==='ArrowUp'){ setPos(v+5); e.preventDefault(); }
    if(e.key==='Home') setPos(0); if(e.key==='End') setPos(100);
  });
  var alts = {
    1:['Before: longer, tousled gray-brown hair and a fuller beard','After: shorter, neater gray hair and a tidier beard'],
    2:['Before: grown-out roots (sample)','After: midnight obsidian and deep amethyst color (sample)'],
    3:['Before: brassy blonde (sample)','After: moonlight silver and smoky violet color (sample)']
  };
  var pairSize = {1:[864,1080], 2:[800,1000], 3:[800,1000]};
  document.querySelectorAll('.thumb').forEach(function(b){
    b.addEventListener('click', function(){
      var n = b.dataset.pair;
      var q = n === '1' ? '?v=4' : '';
      var before = $('ba-before'), after = $('ba-after');
      before.src = 'images/pair'+n+'-before.webp'+q; before.alt = alts[n][0];
      after.src = 'images/pair'+n+'-after.webp'+q; after.alt = alts[n][1];
      if(pairSize[n]){ before.width = after.width = pairSize[n][0]; before.height = after.height = pairSize[n][1]; }
      $('ba-caption').textContent = b.dataset.cap;
      var badge = $('ba-sample');
      if(badge) badge.hidden = !b.dataset.sample;
      setPos(50);
      document.querySelectorAll('.thumb').forEach(function(t){t.classList.toggle('active',t===b);});
    });
  });

  // ---- Share your look ----
  function bindPreview(inputId, imgId){
    var input = $(inputId), img = $(imgId), hint = img.parentNode.querySelector('.drop-hint');
    input.addEventListener('change', function(){
      var f = input.files && input.files[0]; if(!f) return;
      if(img.dataset.url) URL.revokeObjectURL(img.dataset.url);
      var u = URL.createObjectURL(f); img.dataset.url = u; img.src = u; img.hidden = false; hint.hidden = true;
    });
  }
  bindPreview('pic-before','prev-before'); bindPreview('pic-after','prev-after');
  var shareMsg = $('share-msg');
  function say(t, good){ shareMsg.textContent = t; shareMsg.hidden = !t; shareMsg.classList.toggle('good', !!good); }
  $('btn-share').addEventListener('click', function(){
    var fb = $('pic-before').files[0], fa = $('pic-after').files[0];
    $('share-fallback').hidden = true; say('');
    if(!fb || !fa){ say('Please choose both a before and an after photo.'); return; }
    if(!$('share-ok').checked){ say('Please tick the box to let the salon feature your photos.'); return; }
    var caption = $('share-name').value.trim();
    var text = (caption ? caption + '\n' : '') + 'My before & after at Rolling Heads Alternative Hair Salon! #RollingHeadsSalon';
    $('share-mail').href = 'mailto:' + SALON_EMAIL + '?subject=' + encodeURIComponent('My before & after photos') + '&body=' + encodeURIComponent(text + '\n\n(Please attach your two photos)');
    $('share-mail').textContent = SALON_EMAIL;
    var data = { files:[fb, fa], title:"Rolling Heads Alternative Hair Salon", text:text };
    if(navigator.canShare && navigator.canShare({files:data.files}) && navigator.share){
      navigator.share(data).then(function(){ say('Thank you! Photos are reviewed by the salon before they appear on the site.', true); })
        .catch(function(err){ if(err && err.name!=='AbortError') $('share-fallback').hidden = false; });
    } else {
      $('share-fallback').hidden = false;
    }
  });

  // ---- Sticky bar: hide while booking form is on screen ----
  var bar = $('sticky-bar'), book = $('book');
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(en){ bar.classList.toggle('hide', en[0].isIntersecting); },{threshold:.25}).observe(book);
  }

  // ---- Share this site (QR code + link) ----
  var SITE_URL = 'https://coxdevlab.github.io/rolling-heads-goth/';
  var SITE_TITLE = 'Rolling Heads Alternative Hair Salon';
  var SITE_TEXT = 'Check out Rolling Heads Alternative Hair Salon in Rifton, NY \u2014 cuts $20, color starting at $50.';
  var modal = $('share-modal');
  if(modal){
    var dialog = modal.querySelector('.share-dialog'), lastFocus = null, statusT = null;
    var status = $('share-status');
    function say(t){ status.textContent = t || ''; clearTimeout(statusT); if(t) statusT = setTimeout(function(){ status.textContent = ''; }, 4000); }
    function openModal(trigger){
      lastFocus = trigger || document.activeElement;
      modal.hidden = false; document.body.classList.add('modal-open'); say('');
      $('btn-copy-site').textContent = 'Copy link';
      setTimeout(function(){ modal.querySelector('.share-close').focus(); }, 30);
    }
    function closeModal(){
      if(modal.hidden) return;
      modal.hidden = true; document.body.classList.remove('modal-open');
      if(lastFocus && lastFocus.focus) lastFocus.focus();
    }
    document.querySelectorAll('[data-share-open]').forEach(function(b){ b.addEventListener('click', function(){ openModal(b); }); });
    modal.querySelectorAll('[data-share-close]').forEach(function(b){ b.addEventListener('click', closeModal); });
    document.addEventListener('keydown', function(e){
      if(modal.hidden) return;
      if(e.key === 'Escape'){ closeModal(); return; }
      if(e.key === 'Tab'){ // keep keyboard focus inside the dialog
        var f = dialog.querySelectorAll('button, a[href]'); var first = f[0], last = f[f.length-1];
        if(e.shiftKey && (document.activeElement === first || document.activeElement === dialog)){ last.focus(); e.preventDefault(); }
        else if(!e.shiftKey && document.activeElement === last){ first.focus(); e.preventDefault(); }
      }
    });

    function copyText(t){
      return new Promise(function(resolve, reject){
        if(navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext){
          navigator.clipboard.writeText(t).then(resolve, function(){ legacy() ? resolve() : reject(); });
        } else if(legacy()) resolve(); else reject();
        function legacy(){
          try{
            var ta = document.createElement('textarea'); ta.value = t; ta.setAttribute('readonly','');
            ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
            var ok = document.execCommand('copy'); document.body.removeChild(ta); return ok;
          }catch(e){ return false; }
        }
      });
    }
    function manualHint(){ var u = $('share-url'); var r = document.createRange(); r.selectNodeContents(u); var s = getSelection(); s.removeAllRanges(); s.addRange(r); }

    $('btn-copy-site').addEventListener('click', function(){
      var b = this;
      copyText(SITE_URL).then(function(){ b.textContent = 'Copied!'; say('Link copied to your clipboard.'); setTimeout(function(){ b.textContent = 'Copy link'; }, 2000); },
        function(){ say('Couldn\'t copy automatically \u2014 the link is selected, so copy it from there.'); manualHint(); });
    });

    $('btn-share-site').addEventListener('click', function(){
      var data = { title: SITE_TITLE, text: SITE_TEXT, url: SITE_URL };
      if(navigator.share){
        navigator.share(data).then(function(){}, function(err){ if(err && err.name !== 'AbortError') fallbackShare(); });
      } else fallbackShare();
    });
    function fallbackShare(){
      // 1) copy the link; 2) if that fails, open a text message with the link
      copyText(SITE_URL).then(function(){ say('Sharing isn\'t available here, so the link was copied \u2014 paste it anywhere.'); $('btn-copy-site').textContent = 'Copied!'; setTimeout(function(){ $('btn-copy-site').textContent = 'Copy link'; }, 2000); },
        function(){ say('Opening a text message with the link\u2026'); window.location.href = 'sms:?&body=' + encodeURIComponent(SITE_TEXT + ' ' + SITE_URL); });
    }
  }

  // ---- Header glass tightens once the page has moved ----
  var header = document.querySelector('.site-header');
  if (header && window.requestAnimationFrame) {
    var headerTicking = false;
    var syncHeader = function() {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
      headerTicking = false;
    };
    window.addEventListener('scroll', function() {
      if (headerTicking) return;
      headerTicking = true;
      requestAnimationFrame(syncHeader);
    }, { passive: true });
    syncHeader();
  }

  // ---- Scroll reveals. Above-the-fold content is left alone.
  //      The booking form is never hidden, so "Book Now" lands on it immediately.
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function(entries) {
      entries.forEach(function(en) {
        if (!en.isIntersecting) return;
        var node = en.target;
        node.classList.add('is-in');
        revealObserver.unobserve(node);
        var clearDelay = function(ev) {
          if (ev && ev.target !== node) return;
          node.style.transitionDelay = '';
          node.removeEventListener('transitionend', clearDelay);
        };
        node.addEventListener('transitionend', clearDelay);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

    document.addEventListener('focusin', function(e) {
      var el = e.target && e.target.closest ? e.target.closest('.reveal') : null;
      if (el) el.classList.add('is-in');
    });

    document.querySelectorAll('.card, .review, .share-box, .faq details, .ba, .ba-thumbs, .about-photo, .about-copy, .visit-info, .map').forEach(function(el) {
      var rect = el.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return;
      if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) return;
      el.classList.add('reveal');
      var parent = el.parentNode;
      if (parent && parent.classList && (parent.classList.contains('grid-2') || parent.classList.contains('grid-3') || parent.classList.contains('faq'))) {
        var idx = 0, kids = parent.children, i;
        for (i = 0; i < kids.length; i++) if (kids[i] === el) idx = i;
        if (idx) el.style.transitionDelay = Math.min(idx, 4) * 70 + 'ms';
      }
      revealObserver.observe(el);
    });
  }
})();
