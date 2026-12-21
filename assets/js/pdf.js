/* Download-links (pdf van een artikel)
   De link opent de pdf in een nieuw venster (target="_blank") en dit script slaat hem
   tegelijk op in de downloadmap. In de preview op claude.ai gaat opslaan via claude.ai. */
(function () {
  var dl = null;
  if (window.claude && window.claude.use) {
    window.claude.use('downloads').then(function (d) { dl = d; }).catch(function () {});
  }
  function naam(url) { return decodeURIComponent(url.split('?')[0].split('/').pop() || 'artikel.pdf'); }

  document.addEventListener('click', function (e) {
    var a = e.target.closest('a.bericht-download, a.bericht-pdf');
    if (!a || a.getAttribute('href') === '#') return;
    var url = a.href;
    if (dl) { // preview op claude.ai
      e.preventDefault();
      fetch(url).then(function (r) { if (!r.ok) throw 0; return r.blob(); })
        .then(function (b) { return dl.save({ filename: naam(url), data: b }); })
        .catch(function () {});
      return;
    }
    // eigen server: link opent zelf het nieuwe venster; daarnaast opslaan
    setTimeout(function () {
      try {
        var x = document.createElement('a');
        x.href = url; x.download = naam(url); x.style.display = 'none';
        document.body.appendChild(x); x.click(); x.remove();
      } catch (err) {}
    }, 0);
  });
})();
