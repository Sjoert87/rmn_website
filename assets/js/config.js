/* =========================================================
   Retailmerken Nederland – instellingen + Sanity-koppeling
   ---------------------------------------------------------
   projectId / dataset  Sanity-project waar de inhoud in staat.
                        projectId leeg = demomodus: voorbeeldberichten uit nieuws.js
                        en de teksten die in de HTML staan.
   studioUrl            Adres van de Sanity Studio (knop "Inloggen" in de footer).
   artikelUrl           Adres van een artikelpagina; {slug} = webadres uit Sanity.
                        vercel.json stuurt /artikel/<slug> door naar artikel/index.html.

   Zo werkt het:
   - Persberichten en de teksten van de homepage komen live uit Sanity (publieke dataset,
     alleen gepubliceerde documenten). Publiceren in de Studio = zichtbaar na herladen.
   - Een leeg veld in Sanity laat de tekst/foto uit de HTML staan.
   ========================================================= */
window.RMN_CONFIG = {
  projectId: "7qeyzarh",
  dataset: "production",
  apiVersion: "2025-02-19",
  studioUrl: "https://retailmerken-studio.vercel.app",
  artikelUrl: "/artikel/{slug}"
};

/* --- Kleine Sanity-client (zonder bibliotheek) --- */
window.RMN_SANITY = (function () {
  var c = window.RMN_CONFIG;
  if (!c.projectId) return null;
  var base = 'https://' + c.projectId + '.apicdn.sanity.io/v' + c.apiVersion + '/data/query/' + c.dataset;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]; }); }

  function query(groq, params) {
    var url = base + '?query=' + encodeURIComponent(groq) + '&perspective=published';
    Object.keys(params || {}).forEach(function (k) { url += '&' + encodeURIComponent('$' + k) + '=' + encodeURIComponent(JSON.stringify(params[k])); });
    return fetch(url, { credentials: 'omit' }).then(function (r) {
      if (!r.ok) throw new Error('Sanity HTTP ' + r.status);
      return r.json();
    }).then(function (j) { return j.result; });
  }

  /* image-<id>-<w>x<h>-<ext>  →  cdn.sanity.io/images/<project>/<dataset>/<id>-<w>x<h>.<ext> */
  function beeld(img, breedte) {
    var ref = img && img.asset && (img.asset._ref || img.asset._id);
    if (!ref) return '';
    var m = ref.match(/^image-([a-f0-9]+-\d+x\d+)-(\w+)$/);
    if (!m) return '';
    return 'https://cdn.sanity.io/images/' + c.projectId + '/' + c.dataset + '/' + m[1] + '.' + m[2] +
      '?auto=format&fit=max' + (breedte ? '&w=' + breedte : '');
  }

  /* Portable Text → HTML (alinea, tussenkop, citaat, lijsten, vet/cursief, links, afbeeldingen) */
  function tekstNaarHtml(blokken) {
    var uit = '', lijst = null;
    (blokken || []).forEach(function (b) {
      if (lijst && (!b.listItem || b.listItem !== lijst)) { uit += lijst === 'number' ? '</ol>' : '</ul>'; lijst = null; }
      if (b._type === 'image') { var src = beeld(b, 1400); if (src) uit += '<figure><img src="' + esc(src) + '" alt="' + esc(b.alt || '') + '" loading="lazy"></figure>'; return; }
      if (b._type !== 'block') return;
      var defs = {}; (b.markDefs || []).forEach(function (d) { defs[d._key] = d; });
      var inner = (b.children || []).map(function (s) {
        var t = esc(s.text).replace(/\n/g, '<br>');
        (s.marks || []).forEach(function (m) {
          if (m === 'strong') t = '<strong>' + t + '</strong>';
          else if (m === 'em') t = '<em>' + t + '</em>';
          else if (defs[m] && defs[m]._type === 'link' && /^(https?:|mailto:|tel:|\/|#)/.test(defs[m].href || '')) t = '<a href="' + esc(defs[m].href) + '">' + t + '</a>';
        });
        return t;
      }).join('');
      if (b.listItem) {
        if (!lijst) { lijst = b.listItem; uit += lijst === 'number' ? '<ol>' : '<ul>'; }
        uit += '<li>' + inner + '</li>';
        return;
      }
      var tag = { h2: 'h2', h3: 'h3', blockquote: 'blockquote' }[b.style] || 'p';
      uit += '<' + tag + '>' + inner + '</' + tag + '>';
    });
    if (lijst) uit += lijst === 'number' ? '</ol>' : '</ul>';
    return uit;
  }

  return { query: query, beeld: beeld, tekstNaarHtml: tekstNaarHtml, esc: esc };
})();
