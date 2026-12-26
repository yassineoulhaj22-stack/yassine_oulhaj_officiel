/* ============================================================
   Compteur de visites
   ------------------------------------------------------------
   Enregistre chaque ouverture de page dans Firestore, avec un
   identifiant de visiteur anonyme gardé dans le navigateur.
   Cela donne deux chiffres dans l'administration :
     - ouvertures de page (une par page vue)
     - visiteurs distincts (un même navigateur = une personne)

   Si Firebase n'est pas encore configuré, ce fichier ne fait
   rien : le site s'affiche normalement, sans erreur.
   ============================================================ */
(function () {
  'use strict';

  var c = window.FIREBASE_CONFIG || {};
  if (!c.projectId || !c.apiKey) { return; }
  if (c.projectId.indexOf('REMPLACER') === 0 || c.apiKey.indexOf('REMPLACER') === 0) { return; }

  /* identifiant de visiteur : anonyme, stable, propre au navigateur */
  var vid = '';
  try {
    vid = localStorage.getItem('yo_visiteur') || '';
    if (!vid) {
      vid = 'v' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
      localStorage.setItem('yo_visiteur', vid);
    }
  } catch (e) {
    vid = 'v-session';
  }

  /* la page vue : accueil, projet (avec son nom), ou autre */
  var fichier = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  var page = 'accueil';
  if (fichier.indexOf('projet') === 0) {
    var p = '';
    try { p = new URLSearchParams(location.search).get('p') || ''; } catch (e2) { p = ''; }
    page = p ? 'projet:' + p : 'projet';
  }

  var d = new Date();
  var jour = d.getFullYear() + '-' +
    ('0' + (d.getMonth() + 1)).slice(-2) + '-' +
    ('0' + d.getDate()).slice(-2);

  var url = 'https://firestore.googleapis.com/v1/projects/' + encodeURIComponent(c.projectId) +
    '/databases/(default)/documents/visites?key=' + encodeURIComponent(c.apiKey);

  var corps = {
    fields: {
      jour: { stringValue: jour },
      page: { stringValue: page },
      vid: { stringValue: vid },
      ts: { integerValue: String(Date.now()) }
    }
  };

  try {
    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(corps),
      keepalive: true
    }).catch(function () { /* jamais d'erreur visible */ });
  } catch (e3) { /* jamais d'erreur visible */ }
})();
