/* ============================================================
   Mise en page du site
   ------------------------------------------------------------
   Ce fichier lit contenu.js et remplit les pages. Il ne contient
   aucun texte du site : pour changer un mot, ouvre contenu.js.
   ============================================================ */
(function () {
  'use strict';

  var C = window.CONTENU || { site: {}, projets: [] };
  var S = C.site || {};
  var projets = C.projets || [];

  /* ---------- petits outils ---------- */
  function el(tag, classe, texte) {
    var n = document.createElement(tag);
    if (classe) { n.className = classe; }
    if (texte != null) { n.textContent = texte; }
    return n;
  }
  function img(src, alt, w, h, classe) {
    var i = document.createElement('img');
    i.src = src;
    i.alt = alt || '';
    if (w) { i.width = w; }
    if (h) { i.height = h; }
    if (classe) { i.className = classe; }
    i.loading = 'lazy';
    i.decoding = 'async';
    return i;
  }
  function lien(classe, href, texte, externe) {
    var a = el('a', classe, texte);
    a.href = href;
    if (externe) { a.target = '_blank'; a.rel = 'noopener'; }
    return a;
  }
  function trouver(id) {
    for (var i = 0; i < projets.length; i++) {
      if (projets[i].id === id) { return projets[i]; }
    }
    return null;
  }

  /* ---------- textes communs ---------- */
  function remplirTextes() {
    var champs = document.querySelectorAll('[data-site]');
    for (var i = 0; i < champs.length; i++) {
      var cle = champs[i].getAttribute('data-site');
      if (!S[cle]) { continue; }
      /* Le grand titre se coupe en deux lignes : le nom, puis le prénom en or. */
      if (cle === 'titre' && champs[i].tagName === 'H1') {
        var mots = String(S[cle]).trim().split(' ');
        champs[i].textContent = '';
        if (mots.length > 1) {
          champs[i].appendChild(document.createTextNode(mots[0] + ' '));
          var or = document.createElement('span');
          or.className = 'or';
          or.textContent = mots.slice(1).join(' ');
          champs[i].appendChild(or);
        } else {
          champs[i].textContent = mots[0];
        }
        continue;
      }
      champs[i].textContent = S[cle];
    }
    var liens = document.querySelectorAll('[data-site-lien]');
    for (var j = 0; j < liens.length; j++) {
      var k = liens[j].getAttribute('data-site-lien');
      if (S[k]) { liens[j].setAttribute('href', S[k]); }
    }
    var tel = document.querySelectorAll('[data-site-mail]');
    for (var m = 0; m < tel.length; m++) {
      var e = tel[m].getAttribute('data-site-mail');
      if (S[e]) { tel[m].setAttribute('href', 'mailto:' + S[e]); }
    }
    var listes = document.querySelectorAll('[data-site-liste]');
    for (var n = 0; n < listes.length; n++) {
      var cleListe = listes[n].getAttribute('data-site-liste');
      var valeurs = S[cleListe];
      if (Object.prototype.toString.call(valeurs) === '[object Array]') {
        for (var q = 0; q < valeurs.length; q++) {
          listes[n].appendChild(el('p', null, valeurs[q]));
        }
      }
    }
    if (S.titre) { document.title = S.nom || document.title; }
  }

  /* ---------- accueil : les tuiles de projets ---------- */
  function tuiles() {
    var zone = document.getElementById('tuiles');
    if (!zone) { return; }
    for (var i = 0; i < projets.length; i++) {
      var p = projets[i];
      var a = el('a', 'tuile');
      a.href = 'projet.html?p=' + encodeURIComponent(p.id);

      var visuel = el('span', 'tuile__visuel');
      visuel.appendChild(img(p.visuel, p.visuelAlt, 420, 933));
      a.appendChild(visuel);

      var corps = el('span', 'tuile__corps');
      corps.appendChild(img(p.icone, '', 40, 40, 'tuile__icone'));
      var bloc = el('span');
      bloc.appendChild(el('span', 'tuile__nom', p.nom));
      bloc.appendChild(el('span', 'tuile__role', p.tuileRole || p.role));
      corps.appendChild(bloc);
      corps.appendChild(el('span', 'tuile__fleche', '→'));
      a.appendChild(corps);

      zone.appendChild(a);
    }
  }

  /* ---------- page projet ---------- */
  function pageProjet() {
    var zone = document.getElementById('projet');
    if (!zone) { return; }
    var id = (location.search.match(/[?&]p=([^&]+)/) || [])[1] || '';
    var p = trouver(decodeURIComponent(id));

    if (!p) {
      var vide = el('section', 'fiche');
      var env = el('div', 'enveloppe');
      env.appendChild(lien('fiche__retour', 'index.html#projets', '← Tous les projets'));
      var h = el('h1', null, 'Projet introuvable');
      h.style.marginTop = '18px';
      env.appendChild(h);
      env.appendChild(el('p', 'fiche__intro', 'Ce projet n’existe pas ou n’est plus en ligne. Revenez à la liste des projets.'));
      vide.appendChild(env);
      zone.appendChild(vide);
      return;
    }

    document.title = p.nom + ' · ' + (S.titre || 'Portfolio');

    /* --- en-tête du projet --- */
    var fiche = el('section', 'fiche');
    var e1 = el('div', 'enveloppe');
    e1.appendChild(lien('fiche__retour', 'index.html#projets', '← Tous les projets'));

    var tete = el('div', 'fiche__tete');
    tete.appendChild(img(p.icone, 'Icône de l’application ' + p.nom, 66, 66, 'fiche__icone'));
    var boite = el('div');
    boite.appendChild(el('h1', null, p.nom));
    boite.appendChild(el('p', 'fiche__role', p.role));
    tete.appendChild(boite);
    e1.appendChild(tete);

    if (p.probleme) {
      var pb = el('div', 'probleme');
      pb.appendChild(el('p', 'probleme__label', 'La problématique'));
      var bq = el('blockquote', null, p.probleme);
      pb.appendChild(bq);
      e1.appendChild(pb);
    }
    if (p.intro) { e1.appendChild(el('p', 'fiche__intro', p.intro)); }

    var actions = el('div', 'fiche__actions');
    if (p.lien && p.lien.url) {
      actions.appendChild(lien('btn btn--primary', p.lien.url, p.lien.texte || 'Essayer l’application', true));
    }
    if (p.attente) {
      var b = el('span', 'btn btn--attente', p.attente.texte || 'Bientôt en ligne');
      b.setAttribute('aria-disabled', 'true');
      actions.appendChild(b);
    }
    if (p.pdf) {
      actions.appendChild(lien('btn btn--ghost', p.pdf.fichier, 'Ouvrir le dossier (PDF)', true));
    }
    if (actions.childNodes.length) { e1.appendChild(actions); }
    if (p.attente && p.attente.note) { e1.appendChild(el('p', 'projet__note', p.attente.note)); }

    fiche.appendChild(e1);
    zone.appendChild(fiche);

    /* --- blocs --- */
    var sec = el('section', 'section');
    var e2 = el('div', 'enveloppe');

    if (p.pdf) {
      var bpdf = el('div', 'bloc');
      bpdf.appendChild(el('h2', 'bloc__titre', p.pdf.titre || 'Le dossier'));
      if (p.pdf.note) { bpdf.appendChild(el('p', 'bloc__note', p.pdf.note)); }
      var cpdf = el('div', 'bloc__corps');
      cpdf.appendChild(lien('btn btn--ghost', p.pdf.fichier, p.pdf.bouton || 'Ouvrir le PDF', true));
      bpdf.appendChild(cpdf);
      e2.appendChild(bpdf);
    }

    if (p.video && p.video.fichier) {
      var bv = el('div', 'bloc');
      bv.appendChild(el('h2', 'bloc__titre', p.video.titre || 'La vidéo'));
      if (p.video.note) { bv.appendChild(el('p', 'bloc__note', p.video.note)); }
      var cv = el('div', 'bloc__corps');
      var cadre = el('div', 'video');
      var v = document.createElement('video');
      v.controls = true;
      v.preload = 'none';
      v.playsInline = true;
      v.width = 1280;
      v.height = 720;
      if (p.video.affiche) { v.poster = p.video.affiche; }
      var src = document.createElement('source');
      src.src = p.video.fichier;
      src.type = 'video/mp4';
      v.appendChild(src);
      v.appendChild(document.createTextNode('Votre navigateur ne lit pas la vidéo. '));
      v.appendChild(lien(null, p.video.fichier, 'La télécharger'));
      v.appendChild(document.createTextNode('.'));
      cadre.appendChild(v);
      cv.appendChild(cadre);
      if (p.video.verticale) {
        var note = el('p', 'projet__note', 'Version verticale : ');
        note.appendChild(lien(null, p.video.verticale, '9:16', true));
        cv.appendChild(note);
      }
      bv.appendChild(cv);
      e2.appendChild(bv);
    }

    if (p.ecrans && p.ecrans.length) {
      var be = el('div', 'bloc');
      be.appendChild(el('h2', 'bloc__titre', 'Les écrans'));
      be.appendChild(el('p', 'bloc__note', p.ecrans.length + ' écrans de l’application, en haute fidélité.'));
      var ce = el('div', 'ecrans');
      for (var k = 0; k < p.ecrans.length; k++) {
        ce.appendChild(img(p.ecrans[k].fichier, p.ecrans[k].alt, 420, 933));
      }
      be.appendChild(ce);
      e2.appendChild(be);
    }

    if (p.logo && p.logo.fichier) {
      var bl = el('div', 'bloc');
      bl.appendChild(el('h2', 'bloc__titre', p.logo.titre || 'Le logo'));
      var cl = el('div', 'bloc__corps logo-bloc');
      var cadreL = el('div', 'logo-bloc__cadre');
      cadreL.appendChild(img(p.logo.fichier, p.logo.titre || 'Logo', 92, 92));
      cl.appendChild(cadreL);
      if (p.logo.texte) { cl.appendChild(el('p', 'logo-bloc__texte', p.logo.texte)); }
      bl.appendChild(cl);
      e2.appendChild(bl);
    }

    var suite = el('div', 'suite');
    suite.appendChild(el('h2', 'bloc__titre', 'Un projet dans cet esprit ?'));
    suite.appendChild(el('p', null, 'Dites-moi ce que vous voulez construire, je vous réponds avec une proposition.'));
    var sa = el('div', 'suite__actions');
    sa.appendChild(lien('btn btn--primary', 'index.html#contact', 'Demander un projet'));
    if (S.whatsapp) { sa.appendChild(lien('btn btn--ghost', S.whatsapp, 'Écrire sur WhatsApp', true)); }
    suite.appendChild(sa);
    e2.appendChild(suite);

    sec.appendChild(e2);
    zone.appendChild(sec);
  }

  /* ---------- départ ----------
     Si Firebase est configuré, les textes et projets enregistrés
     depuis l'administration prennent le pas sur contenu.js.
     Sinon, contenu.js est utilisé tel quel. */
  function demarrer() {
    remplirTextes();
    tuiles();
    pageProjet();
  }

  var cfg = window.FIREBASE_CONFIG || {};
  var configure = cfg.projectId && cfg.apiKey &&
    cfg.projectId.indexOf('REMPLACER') !== 0 && cfg.apiKey.indexOf('REMPLACER') !== 0;

  if (configure && window.fetch) {
    var urlContenu = 'https://firestore.googleapis.com/v1/projects/' +
      encodeURIComponent(cfg.projectId) + '/databases/(default)/documents/contenu/site?key=' +
      encodeURIComponent(cfg.apiKey);
    var fini = false;
    var lancer = function () { if (!fini) { fini = true; demarrer(); } };
    setTimeout(lancer, 1500);
    fetch(urlContenu).then(function (r) {
      return r.ok ? r.json() : null;
    }).then(function (doc) {
      var brut = doc && doc.fields && doc.fields.json && doc.fields.json.stringValue;
      if (brut) {
        var c = JSON.parse(brut);
        if (c && c.site && c.projets && c.projets.length) {
          window.CONTENU = c; C = c; S = c.site; projets = c.projets;
        }
      }
    }).catch(function () { /* on garde contenu.js */ }).then(lancer);
  } else {
    demarrer();
  }
})();
