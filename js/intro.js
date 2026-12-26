/* ============================================================
   Page d'entrée
   ------------------------------------------------------------
   Le mot de bienvenue s'affiche une fois par visite, avec le
   monogramme qui se met en place en volume et un anneau d'or qui
   se remplit pendant le chargement.

   - Le bouton « Entrer » marche tout de suite, même si le reste
     du site n'a pas fini de se charger : personne n'est enfermé.
   - La durée et les textes viennent de l'administration (1 à 10
     secondes, 4 par défaut).
   - Animations coupées dans le système : l'entrée s'ouvre tout de
     suite.
   - Sans JavaScript, cette page n'existe pas : le site s'affiche
     directement, complet.
   ============================================================ */
window.INTRO = (function () {
  'use strict';

  var rien = { demarrer: function () {} };
  var intro = document.getElementById('intro');
  if (!intro || intro.hidden) { return rien; }

  var anneau = document.getElementById('intro-anneau');
  var bouton = document.getElementById('intro-entrer');
  var saut = document.getElementById('intro-saut');
  var html = document.documentElement;

  var reduit = false;
  try { reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  var frame = 0;
  var debut = 0;
  var sortie = false;
  var lance = false;
  var duree = 4;

  function dessiner(p) {
    if (anneau) { anneau.style.strokeDashoffset = String(100 - Math.round(p * 100)); }
  }

  function boucle(ts) {
    if (!debut) { debut = ts; }
    var p = Math.min(1, (ts - debut) / (duree * 1000));
    dessiner(p);
    if (p >= 1) {
      intro.classList.add('pret');
      intro.removeAttribute('aria-busy');
      return;
    }
    frame = requestAnimationFrame(boucle);
  }

  function entrer() {
    if (sortie) { return; }
    sortie = true;
    if (frame) { cancelAnimationFrame(frame); frame = 0; }
    try { sessionStorage.setItem('yo_entree', '1'); } catch (e) {}
    html.classList.remove('intro-ouverte');
    intro.classList.add('sortie');
    setTimeout(function () {
      intro.hidden = true;
      if (intro.parentNode) { intro.parentNode.removeChild(intro); }
    }, 460);
  }

  /* Le bouton est branché tout de suite : on peut toujours entrer. */
  bouton.addEventListener('click', entrer);
  if (saut) {
    saut.addEventListener('click', function (e) {
      e.preventDefault();
      entrer();
      setTimeout(function () {
        var c = document.getElementById('contenu');
        if (c && c.scrollIntoView) { c.scrollIntoView({ behavior: reduit ? 'auto' : 'smooth' }); }
      }, 480);
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' || e.key === 'Enter') { entrer(); }
  });

  function demarrer(S) {
    if (lance || sortie) { return; }
    lance = true;
    S = S || {};
    var d = Number(S.introDuree);
    duree = (isFinite(d) && d > 0) ? Math.min(10, Math.max(1, d)) : 4;
    if (reduit) { entrer(); return; }
    dessiner(0);
    intro.setAttribute('aria-busy', 'true');
    frame = requestAnimationFrame(boucle);
    try { bouton.focus({ preventScroll: true }); } catch (e) {}
  }

  if (reduit) { entrer(); return rien; }

  /* Filet de sécurité : si le reste du site ne démarre pas, l'anneau
     se remplit quand même et l'entrée reste possible. */
  setTimeout(function () { demarrer(null); }, 2500);

  return { demarrer: demarrer };
})();
