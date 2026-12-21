/* Retailmerken Nederland – inhoud uit Sanity
   1. Homepage-teksten (hero, thema's, bestuur, contact): lege velden laten de HTML staan.
   2. Media (nieuws & persberichten): uit Sanity, of de demo-inhoud uit nieuws.js als er
      geen projectId in config.js staat. */
(function () {
  var S = window.RMN_SANITY;
  var cfg = window.RMN_CONFIG || {};

  /* ---------- 1. Homepage-teksten ---------- */
  function zetTekst(el, waarde) { if (el && waarde) el.textContent = waarde; }
  function zetBeeld(img, veld, breedte) {
    if (!img || !S) return;
    var src = S.beeld(veld, breedte);
    if (!src) return;
    img.src = src;
    if (veld.alt) img.alt = veld.alt;
  }
  function telLink(t) { return 'tel:' + String(t).replace(/[^\d+]/g, ''); }
  function regels(t) { return S.esc(t).replace(/\n/g, '<br>'); }

  function vulHomepage(h) {
    if (!h) return;
    zetTekst(document.querySelector('.hero-title'), h.heroTitel);
    zetTekst(document.querySelector('.hero-lead'), h.heroIntro);
    zetTekst(document.querySelector('#themas .thema-intro'), h.themasIntro);

    var themas = document.querySelectorAll('#themas .thema');
    (h.themas || []).forEach(function (t, i) {
      var el = themas[i]; if (!el) return;
      zetTekst(el.querySelector('h3'), t.titel);
      zetTekst(el.querySelector('.thema-body p'), t.tekst);
      zetBeeld(el.querySelector('.thema-foto img'), t.beeld, 1000);
    });

    var personen = document.querySelectorAll('.bestuur .persoon');
    (h.bestuur || []).forEach(function (p, i) {
      var el = personen[i]; if (!el) return;
      zetTekst(el.querySelector('h4'), p.naam);
      zetTekst(el.querySelector('.rol'), p.rol);
      zetBeeld(el.querySelector('.avatar img'), p.foto, 400);
      if (p.naam && !(p.foto && p.foto.alt)) { var img = el.querySelector('.avatar img'); if (img) img.alt = 'Portret van ' + p.naam; }
    });

    var kanalen = document.querySelectorAll('.kanalen .kanaal');
    (h.kanalen || []).forEach(function (k, i) {
      var el = kanalen[i]; if (!el) return;
      zetTekst(el.querySelector('h4'), k.label);
      var p = el.querySelector('p');
      if (p && (k.telefoon || k.email)) {
        p.innerHTML = [
          k.telefoon ? '<a href="' + S.esc(telLink(k.telefoon)) + '">' + S.esc(k.telefoon) + '</a>' : '',
          k.email ? '<a href="mailto:' + S.esc(k.email) + '">' + S.esc(k.email) + '</a>' : ''
        ].filter(Boolean).join('<br>');
      }
    });

    var adres = document.querySelectorAll('.adressen > div p');
    if (h.postadres && adres[0]) adres[0].innerHTML = regels(h.postadres);
    if (h.bezoekadres && adres[1]) adres[1].innerHTML = regels(h.bezoekadres);
  }

  if (S) {
    S.query('*[_type == "homepage" && _id == "homepage"][0]{heroTitel, heroIntro, themasIntro, themas, bestuur, kanalen, postadres, bezoekadres}')
      .then(vulHomepage)
      .catch(function () { /* HTML blijft staan */ });
  }

  /* ---------- 2. Media ---------- */
  var lijst = document.getElementById('nieuws');
  if (!lijst) return;
  var meer = document.getElementById('meerNieuws');
  var minder = document.getElementById('minderNieuws');
  var ZICHTBAAR = 3, STAP = 5;
  var maanden = ['januari','februari','maart','april','mei','juni','juli','augustus','september','oktober','november','december'];

  var geladen = [];      // berichten die al binnen zijn (nieuwste eerst)
  var totaal = 0;        // totaal aantal berichten in de bron
  var getoond = 0;       // aantal zichtbare berichten
  var bezig = false;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function datum(d) { var p = String(d).slice(0, 10).split('-'); return +p[2] + ' ' + maanden[+p[1] - 1] + ' ' + p[0]; }
  function slug(t) { return String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, ' en ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); }
  function artikelLink(s) { return S ? (cfg.artikelUrl || '/artikel/{slug}').replace(/\{slug\}/g, encodeURIComponent(s)) : 'artikel/index.html?slug=' + encodeURIComponent(s); }

  var VELDEN = '{titel, "slug": slug.current, datum, samenvatting, beeld, "heeftTekst": count(inhoud) > 0, "pdf": pdf.asset->url}';

  function vanSanity(p) {
    return {
      datum: p.datum,
      titel: p.titel,
      tekst: p.samenvatting || '',
      beeld: S.beeld(p.beeld, 600),
      link: p.heeftTekst && p.slug ? artikelLink(p.slug) : '',
      download: p.pdf ? p.pdf + '?dl=' : ''
    };
  }

  function haalOp(aantal) {
    if (!S) {
      var demo = window.RMN_NIEUWS || [];
      totaal = demo.length;
      return Promise.resolve(demo.slice(geladen.length, geladen.length + aantal).map(function (n) {
        return Object.assign({}, n, { link: n.artikel ? artikelLink(slug(n.titel)) : '#' });
      }));
    }
    var van = geladen.length, tot = van + aantal;
    return S.query('{"totaal": count(*[_type == "persbericht" && defined(datum)]), ' +
      '"items": *[_type == "persbericht" && defined(datum)] | order(datum desc, _createdAt desc) [$van...$tot]' + VELDEN + '}',
      { van: van, tot: tot })
      .then(function (r) { totaal = r.totaal || 0; return (r.items || []).map(vanSanity); });
  }

  function item(n) {
    return '<li class="bericht in">' +
      '<div class="bericht-meta"><time datetime="' + esc(String(n.datum).slice(0, 10)) + '">' + datum(n.datum) + '</time>' +
      (n.beeld ? '<img class="bericht-thumb" src="' + esc(n.beeld) + '" alt="" loading="lazy">' : '<div class="bericht-thumb ph" data-ph="Beeld volgt"></div>') + '</div>' +
      '<div><h3>' + esc(n.titel) + '</h3><p>' + esc(n.tekst) + '</p>' +
      '<div class="bericht-links">' +
      (n.link ? '<a href="' + esc(n.link) + '">Lees meer</a>' : '') +
      (n.download ? '<a class="bericht-download" href="' + esc(n.download) + '" target="_blank" rel="noopener" type="application/pdf" aria-label="Download ' + esc(n.titel) + ' als pdf">Download</a>' : '') +
      '</div></div></li>';
  }

  function teken() {
    var nieuw = geladen.slice(lijst.children.length);
    if (nieuw.length) lijst.insertAdjacentHTML('beforeend', nieuw.map(item).join(''));
    Array.prototype.forEach.call(lijst.children, function (li, i) { li.hidden = i >= getoond; });
    meer.hidden = getoond >= totaal;
    minder.hidden = getoond <= ZICHTBAAR;
    meer.setAttribute('aria-expanded', getoond > ZICHTBAAR);
  }

  function toon(doel) {
    if (bezig) return;
    var tekort = Math.min(doel, totaal || doel) - geladen.length;
    if (tekort <= 0) { getoond = Math.min(doel, geladen.length); teken(); return; }
    bezig = true; meer.disabled = true;
    haalOp(tekort).then(function (rij) {
      geladen = geladen.concat(rij);
      getoond = Math.min(doel, geladen.length);
      teken();
      if (!geladen.length) lijst.innerHTML = '<li class="bericht-melding">Er zijn nog geen berichten.</li>';
    }).catch(function () {
      if (!geladen.length) lijst.innerHTML = '<li class="bericht-melding">De berichten konden niet worden geladen. Probeer het later opnieuw.</li>';
      meer.hidden = true;
    }).then(function () { bezig = false; meer.disabled = false; });
  }

  meer.hidden = true; minder.hidden = true;
  toon(ZICHTBAAR);
  meer.addEventListener('click', function () { toon(getoond + STAP); });
  minder.addEventListener('click', function () {
    getoond = ZICHTBAAR; teken();
    var media = document.getElementById('media');
    if (media.getBoundingClientRect().top < 0) media.scrollIntoView({ behavior: 'smooth' });
  });

  // demo-links (#) doen niets
  lijst.addEventListener('click', function (e) {
    var l = e.target.closest('a');
    if (l && l.getAttribute('href') === '#') e.preventDefault();
  });
})();
