/* Retailmerken Nederland – "Inloggen" in de footer
   Opent de Sanity Studio (eigen, veilige login van Sanity) in een nieuw tabblad.
   Redacteuren worden toegevoegd via sanity.io/manage → project → Members. */
(function () {
  var url = (window.RMN_CONFIG || {}).studioUrl;
  document.querySelectorAll('[data-login]').forEach(function (a) {
    if (!url) { a.addEventListener('click', function (e) { e.preventDefault(); }); return; }
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener';
  });
})();
