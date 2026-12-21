/* Retailmerken Nederland – interactie */
(function () {
  var doc = document.documentElement;
  doc.classList.add('js');

  /* --- Sticky header: van transparant naar vol bij scrollen --- */
  var header = document.querySelector('.site-header');
  function onScroll() { header.classList.toggle('scrolled', window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* --- Mobiel menu --- */
  var toggle = document.getElementById('navToggle');
  var nav = document.getElementById('nav');
  function setMenu(open) {
    document.body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'Menu sluiten' : 'Menu openen');
  }
  toggle.addEventListener('click', function () { setMenu(!document.body.classList.contains('menu-open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  /* --- Actief menu-item --- */
  var links = Array.prototype.slice.call(nav.querySelectorAll('a:not(.btn)'));
  /* Bepaald op scrollpositie: bovenaan altijd Home, onderaan altijd de laatste sectie */
  var secties = Array.prototype.slice.call(document.querySelectorAll('main section[id]'));
  function zetActief() {
    var id = secties[0].id;
    if (window.scrollY > 10) {
      var lijn = window.innerHeight * 0.4;
      secties.forEach(function (s) { if (s.getBoundingClientRect().top <= lijn) id = s.id; });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) id = secties[secties.length - 1].id;
    }
    links.forEach(function (a) { a.classList.toggle('actief', a.getAttribute('href') === '#' + id); });
  }
  var spyTik = false;
  window.addEventListener('scroll', function () { if (!spyTik) { spyTik = true; requestAnimationFrame(function () { spyTik = false; zetActief(); }); } }, { passive: true });
  window.addEventListener('resize', zetActief);
  zetActief();

  /* --- Hero-video: pauzeknop + respecteer 'minder beweging' --- */
  var video = document.getElementById('heroVideo');
  var vBtn = document.getElementById('videoToggle');
  function setPaused(p) {
    if (p) { video.pause(); } else { var pr = video.play(); if (pr && pr.catch) pr.catch(function () {}); }
    vBtn.classList.toggle('paused', p);
    vBtn.setAttribute('aria-label', p ? 'Video afspelen' : 'Video pauzeren');
  }
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPaused(true);
  vBtn.addEventListener('click', function () { setPaused(!video.paused); });

  /* --- Nieuws: zie media.js --- */

  /* --- Scroll-animatie --- */
  var rev = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('in'); rev.unobserve(en.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  document.querySelectorAll('.reveal').forEach(function (el, i) {
    el.style.transitionDelay = (i % 4) * 70 + 'ms';
    rev.observe(el);
  });

  /* --- Pop-up aanmelden --- */
  var dlg = document.getElementById('aanmeldDialog');
  var aForm = document.getElementById('aanmeldForm');
  var aStatus = document.getElementById('aanmeldStatus');
  document.querySelectorAll('[data-open="aanmeldDialog"]').forEach(function (b) {
    b.addEventListener('click', function () {
      aStatus.textContent = ''; aStatus.className = 'form-status';
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
      document.body.classList.add('dialog-open');
    });
  });
  function sluit() { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); }
  dlg.addEventListener('close', function () { document.body.classList.remove('dialog-open'); });
  dlg.querySelector('[data-close]').addEventListener('click', sluit);
  dlg.addEventListener('click', function (e) { if (e.target === dlg) sluit(); }); // klik op achtergrond

  /* Formulier: knop pas actief als alles goed is ingevuld (testversie: nog niet gekoppeld) */
  var aSubmit = document.getElementById('aanmeldSubmit');
  var MAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
  function veldOk(f) {
    var v = f.value.trim();
    if (f.type === 'email') return MAIL.test(v);
    if (f.type === 'tel') return v.replace(/\D/g, '').length >= 10;
    return v.length > 0;
  }
  function checkForm(toon) {
    var velden = aForm.querySelectorAll('input[required]');
    var ok = true;
    velden.forEach(function (f) {
      var goed = veldOk(f);
      if (!goed) ok = false;
      f.classList.toggle('fout', toon && f.dataset.aangeraakt && !goed);
    });
    var aantal = aForm.querySelectorAll('input[name=criteria]:checked').length;
    if (aantal < 1) ok = false;
    aSubmit.disabled = !ok;
    return ok;
  }
  aForm.addEventListener('input', function (e) { if (e.target.dataset) e.target.dataset.aangeraakt = '1'; checkForm(true); });
  aForm.addEventListener('focusout', function (e) { if (e.target.matches && e.target.matches('input[required]')) { e.target.dataset.aangeraakt = '1'; checkForm(true); } });
  aForm.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!checkForm(true)) return;
    aStatus.className = 'form-status ok';
    aStatus.textContent = 'Testversie: het formulier is nog niet gekoppeld. Er is niets verstuurd.';
  });
  checkForm(false);

  /* --- Links zonder bestemming (data-leeg) doen voorlopig niets --- */
  document.querySelectorAll('a[data-leeg]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); });
  });

  /* --- Ledenmerken: letters los, voor de hover-beweging --- */
  document.querySelectorAll('.merken li').forEach(function (li) {
    var tekst = li.textContent;
    li.setAttribute('aria-label', tekst);
    li.innerHTML = tekst.split('').map(function (ch) {
      return ch === ' ' ? ' ' : '<span class="letter" aria-hidden="true">' + ch + '</span>';
    }).join('');
  });

  /* --- Ledenmerken: geen scheidingslijn aan het begin van een regel --- */
  var merken = document.querySelectorAll('.merken li');
  function lijnen() {
    var top = null;
    merken.forEach(function (li) {
      li.classList.remove('regelstart');
      var t = li.offsetTop;
      if (top !== null && t > top + 4) li.classList.add('regelstart');
      top = t;
    });
  }
  lijnen();
  window.addEventListener('resize', lijnen);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(lijnen);
})();
