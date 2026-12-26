/* ============================================================
   Scène 3D du site
   ------------------------------------------------------------
   Trois effets, en CSS 3D seulement, sans bibliothèque :
     1. l'accueil : le monogramme et l'écran du projet flottent en
        volume, et suivent la souris, le doigt ou l'inclinaison du
        téléphone ;
     2. les tuiles de projets s'inclinent doucement au survol, et
        au défilement sur téléphone ;
     3. le passage de la liste à la page d'un projet se fait en
        volume (transition de page du navigateur).

   Rien de tout cela ne porte le contenu : si le téléphone est
   lent, si les animations sont désactivées dans le système, ou si
   le navigateur ne sait pas faire, le site reste complet et lisible.
   ============================================================ */
window.SCENE3D = (function () {
  'use strict';

  var html = document.documentElement;
  var reduit = false;
  try { reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  var scene = null, pile = null;
  var tuiles = [];
  var cible = { x: 0, y: 0 };      /* -1 .. 1, la main ou le doigt */
  var courant = { x: 0, y: 0 };
  var orientation = { x: 0, y: 0 };
  var tactile = false;
  var frame = 0;
  var enAttente = false;
  var actif = false;
  var mesure = { n: 0, total: 0, fini: false };

  function limiter(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function doux(a, b, f) { return a + (b - a) * f; }

  /* ---------- mesure de la fluidité ----------
     Si l'appareil n'arrive pas à tenir, on coupe la 3D et on
     laisse une composition fixe, nette et complète. */
  function mesurer(dt) {
    if (mesure.fini) { return; }
    mesure.n++;
    mesure.total += dt;
    if (mesure.n >= 45) {
      mesure.fini = true;
      if (mesure.total / mesure.n > 34) { arreter('lent'); }
    }
  }

  function arreter(raison) {
    actif = false;
    if (frame) { cancelAnimationFrame(frame); frame = 0; }
    html.classList.add('sans-3d');
    html.setAttribute('data-3d', raison || 'off');
    window.removeEventListener('pointermove', surPointeur);
    window.removeEventListener('scroll', demander);
    window.removeEventListener('deviceorientation', surOrientation);
  }

  /* ---------- boucle ---------- */
  function demander() {
    if (!actif || enAttente) { return; }
    enAttente = true;
    frame = requestAnimationFrame(tour);
  }

  function tour(ts) {
    enAttente = false;
    frame = 0;
    var dt = tour.dernier ? (ts - tour.dernier) : 16;
    tour.dernier = ts;
    if (dt > 0 && dt < 200) { mesurer(dt); }
    if (!actif) { return; }

    courant.x = doux(courant.x, cible.x + orientation.x, 0.09);
    courant.y = doux(courant.y, cible.y + orientation.y, 0.09);

    if (pile) {
      pile.style.setProperty('--rx', (-courant.y * 7).toFixed(2) + 'deg');
      pile.style.setProperty('--ry', (courant.x * 9).toFixed(2) + 'deg');
      pile.style.setProperty('--fx', (-courant.x * 14).toFixed(1) + 'px');
      pile.style.setProperty('--fy', (-courant.y * 10).toFixed(1) + 'px');
    }

    inclinerTuiles();

    var bouge = Math.abs(cible.x - courant.x) > 0.002 ||
                Math.abs(cible.y - courant.y) > 0.002 ||
                Math.abs(orientation.x) > 0.002 || Math.abs(orientation.y) > 0.002 ||
                defilement > 0.5;
    defilement *= 0.9;
    if (bouge) { demander(); }
  }

  var defilement = 0;

  /* ---------- tuiles ---------- */
  function inclinerTuiles() {
    if (!tuiles.length) { return; }
    var h = window.innerHeight || 800;
    for (var i = 0; i < tuiles.length; i++) {
      var t = tuiles[i];
      if (!t.visible) { continue; }
      var r = t.el.getBoundingClientRect();
      if (r.bottom < -80 || r.top > h + 80) { continue; }
      if (t.survol) { continue; }              /* la souris pilote déjà */
      var centre = (r.top + r.bottom) / 2;
      var d = limiter((centre - h / 2) / (h / 2), -1, 1);
      t.el.style.setProperty('--tx', (d * 2.4).toFixed(2) + 'deg');
      t.el.style.setProperty('--ty', (orientation.x * 2.2).toFixed(2) + 'deg');
    }
  }

  function brancherTuiles() {
    var noeuds = document.querySelectorAll('.tuile, .grille__tuile');
    tuiles = [];
    for (var i = 0; i < noeuds.length; i++) {
      (function (n) {
        var t = { el: n, survol: false, visible: true };
        tuiles.push(t);

        n.addEventListener('pointerenter', function (e) {
          if (e.pointerType === 'touch') { return; }
          t.survol = true;
        });
        n.addEventListener('pointermove', function (e) {
          if (e.pointerType === 'touch') { return; }
          var r = n.getBoundingClientRect();
          var px = limiter((e.clientX - r.left) / r.width, 0, 1);
          var py = limiter((e.clientY - r.top) / r.height, 0, 1);
          n.style.setProperty('--ty', ((px - 0.5) * 5).toFixed(2) + 'deg');
          n.style.setProperty('--tx', (-(py - 0.5) * 3.4).toFixed(2) + 'deg');
          n.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
          n.style.setProperty('--my', (py * 100).toFixed(1) + '%');
        });
        n.addEventListener('pointerleave', function () {
          t.survol = false;
          n.style.setProperty('--ty', '0deg');
          n.style.setProperty('--tx', '0deg');
        });
        /* le doigt qui touche : la tuile s'enfonce un instant */
        n.addEventListener('touchstart', function () {
          n.classList.add('presse');
        }, { passive: true });
        n.addEventListener('touchend', function () {
          setTimeout(function () { n.classList.remove('presse'); }, 220);
        }, { passive: true });
      })(noeuds[i]);
    }
  }

  /* ---------- entrées ---------- */
  function surPointeur(e) {
    if (e.pointerType === 'touch') { return; }
    var w = window.innerWidth || 1, h = window.innerHeight || 1;
    cible.x = limiter((e.clientX / w) * 2 - 1, -1, 1);
    cible.y = limiter((e.clientY / h) * 2 - 1, -1, 1);
    demander();
  }

  function surOrientation(e) {
    if (e.gamma == null && e.beta == null) { return; }
    var g = limiter(e.gamma || 0, -40, 40) / 40;
    var b = limiter((e.beta || 0) - 35, -40, 40) / 40;
    orientation.x = g * 0.55;
    orientation.y = b * 0.45;
    demander();
  }

  function surDefilement() {
    defilement = 1;
    demander();
  }

  function demanderOrientation() {
    if (!window.DeviceOrientationEvent) { return; }
    if (typeof DeviceOrientationEvent.requestPermission === 'function') {
      /* iPhone : la permission ne peut être demandée que sur un geste */
      var tenter = function () {
        document.removeEventListener('touchstart', tenter);
        document.removeEventListener('click', tenter);
        DeviceOrientationEvent.requestPermission().then(function (r) {
          if (r === 'granted') {
            window.addEventListener('deviceorientation', surOrientation, { passive: true });
            html.classList.add('avec-inclinaison');
          }
        }).catch(function () {});
      };
      document.addEventListener('touchstart', tenter, { passive: true });
      document.addEventListener('click', tenter);
      return;
    }
    window.addEventListener('deviceorientation', surOrientation, { passive: true });
    html.classList.add('avec-inclinaison');
  }

  /* ---------- départ ---------- */
  function init(racine) {
    try {
      tactile = window.matchMedia('(pointer: coarse)').matches;
    } catch (e) { tactile = false; }

    if (tactile) { html.classList.add('tactile'); }

    scene = racine || document.getElementById('scene');
    if (scene) { pile = document.getElementById('scene-pile') || scene.firstElementChild; }

    brancherTuiles();

    if (reduit) {
      html.classList.add('sans-3d');
      html.setAttribute('data-3d', 'reduit');
      return;
    }
    /* Un appareil qui annonce 1 Go de mémoire ne reçoit pas la 3D. */
    if (navigator.deviceMemory && navigator.deviceMemory <= 1) {
      arreter('memoire');
      return;
    }

    actif = true;
    html.classList.add('avec-3d');
    html.setAttribute('data-3d', 'on');

    if (!tactile) {
      window.addEventListener('pointermove', surPointeur, { passive: true });
    } else {
      demanderOrientation();
    }
    window.addEventListener('scroll', surDefilement, { passive: true });
    window.addEventListener('resize', surDefilement, { passive: true });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        if (frame) { cancelAnimationFrame(frame); frame = 0; enAttente = false; }
      } else {
        demander();
      }
    });

    demander();
  }

  return { init: init };
})();
