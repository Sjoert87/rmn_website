/* Retailmerken Nederland – artikelpagina (volledig persbericht uit Media)
   Live: /artikel/<slug> → vercel.json toont artikel/index.html; dit script haalt het
   persbericht met dat webadres (slug) op uit Sanity.
   Demo (geen projectId in config.js): artikel/index.html?slug=… met voorbeeldinhoud uit nieuws.js. */
(function () {
  var doel = document.getElementById('artikel');
  var S = window.RMN_SANITY;
  var maanden = ['januari','februari','maart','april','mei','juni','juli','augustus','september','oktober','november','december'];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function datum(d) { var p = String(d).slice(0, 10).split('-'); return +p[2] + ' ' + maanden[+p[1] - 1] + ' ' + p[0]; }
  function maakSlug(t) { return String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, ' en ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); }

  var q = new URLSearchParams(location.search).get('slug');
  var deel = location.pathname.replace(/\/+$/, '').split('/').pop() || '';
  var slug = q || (deel === 'index.html' || deel === 'artikel' ? '' : decodeURIComponent(deel));

  function toon(a) {
    document.title = a.titel + ' – Retailmerken Nederland';
    var md = document.querySelector('meta[name="description"]'); if (md && a.samenvatting) md.setAttribute('content', a.samenvatting);
    doel.innerHTML =
      (a.beeld ? '<figure class="artikel-beeld"><img src="' + esc(a.beeld) + '" alt="' + esc(a.alt || '') + '"></figure>' : '') +
      '<time class="artikel-datum" datetime="' + esc(String(a.datum).slice(0, 10)) + '">' + datum(a.datum) + '</time>' +
      '<h1 class="artikel-titel">' + esc(a.titel) + '</h1>' +
      '<div class="pagina-tekst artikel-tekst">' + a.inhoud + '</div>' +
      '<div class="artikel-knoppen">' +
        '<a class="btn btn-oranje" href="/#media">Terug naar Media</a>' +
        (a.pdf ? '<a class="btn btn-wit btn-download bericht-pdf" href="' + esc(a.pdf) + '" target="_blank" rel="noopener" type="application/pdf">Download als pdf</a>' : '') +
      '</div>';
    doel.removeAttribute('aria-busy');
  }
  function fout() {
    doel.innerHTML = '<h1 class="artikel-titel">Artikel niet gevonden</h1><p class="pagina-tekst">Dit artikel bestaat niet (meer). Bekijk de andere berichten bij Media.</p>' +
      '<div class="artikel-knoppen"><a class="btn btn-oranje" href="/#media">Terug naar Media</a></div>';
    doel.removeAttribute('aria-busy');
  }

  if (!slug) return fout();
  if (!S) {
    var n = (window.RMN_NIEUWS || []).filter(function (x) { return x.artikel && maakSlug(x.titel) === slug; })[0];
    if (!n) return fout();
    return toon({ datum: n.datum, titel: n.titel, samenvatting: n.tekst, beeld: n.beeld && '../' + n.beeld,
      pdf: n.download && n.download !== '#' ? '../' + n.download : '', inhoud: n.inhoud || '' });
  }
  S.query('*[_type == "persbericht" && slug.current == $slug][0]{titel, datum, samenvatting, beeld, inhoud, "pdf": pdf.asset->url}', { slug: slug })
    .then(function (p) {
      if (!p) return fout();
      toon({
        datum: p.datum,
        titel: p.titel,
        samenvatting: p.samenvatting,
        beeld: S.beeld(p.beeld, 1600),
        alt: p.beeld && p.beeld.alt,
        inhoud: S.tekstNaarHtml(p.inhoud),
        pdf: p.pdf ? p.pdf + '?dl=' : ''
      });
    }).catch(fout);
})();
