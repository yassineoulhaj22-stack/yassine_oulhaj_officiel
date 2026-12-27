/* ============================================================
   Mise en page du site
   ------------------------------------------------------------
   Ce fichier lit contenu.js et remplit les pages. Il ne contient
   aucun texte du site : pour changer un mot, ouvre contenu.js
   ou l'administration (admin.html).

   Il gère aussi l'aperçu local : quand tu modifies le site depuis
   l'administration, le brouillon enregistré dans ce navigateur
   s'affiche ici, avec un petit repère « aperçu local ». Les
   visiteurs, eux, voient toujours contenu.js.
   ============================================================ */
(function () {
  'use strict';

  var CLE_BROUILLON = 'yo_contenu_brouillon_v1';
  var PAGE = document.body.getAttribute('data-page') || '';

  var C = window.CONTENU || { site: {}, projets: [] };
  var S = C.site || {};
  var projets = C.projets || [];
  var brouillon = false;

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
  function texte(v) {
    return (v == null) ? '' : String(v);
  }
  function liste(v) {
    return Object.prototype.toString.call(v) === '[object Array]' ? v : [];
  }
  /* Un dossier est une application ou un site. Sans type, c'est une
     application : les anciens dossiers restent valides. */
  function typeDe(p) {
    return texte(p && p.type) === 'site' ? 'site' : 'application';
  }
  function nomType(t) { return t === 'site' ? 'Site' : 'Application'; }
  function initiale(nom) {
    var m = texte(nom).trim();
    return m ? m.charAt(0).toUpperCase() : '?';
  }

  /* ---------- brouillon local ---------- */
  function lireBrouillon() {
    var brut = '';
    try { brut = localStorage.getItem(CLE_BROUILLON) || ''; } catch (e) { return null; }
    if (!brut) { return null; }
    try {
      var c = JSON.parse(brut);
      /* Un brouillon enregistré en mode Firebase n'est jamais affiché
         sur le site public : c'est Firestore qui fait foi. */
      if (c && c.site && liste(c.projets) && c.mode !== 'firebase') { return c; }
    } catch (e2) { /* brouillon illisible : on garde contenu.js */ }
    return null;
  }

  function signalerApercu() {
    var b = el('div', 'apercu');
    b.appendChild(el('span', 'apercu__point'));
    b.appendChild(el('span', null, 'Aperçu local, pas encore publié'));
    document.body.appendChild(b);
  }

  /* ---------- textes communs ---------- */
  function remplirTextes() {
    var champs = document.querySelectorAll('[data-site]');
    for (var i = 0; i < champs.length; i++) {
      var cle = champs[i].getAttribute('data-site');
      if (!S[cle]) { continue; }
      /* Le grand titre se coupe en deux lignes : le prénom, puis le nom en or. */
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
    var mails = document.querySelectorAll('[data-site-mail]');
    for (var m = 0; m < mails.length; m++) {
      var e = mails[m].getAttribute('data-site-mail');
      if (S[e]) { mails[m].setAttribute('href', 'mailto:' + S[e]); }
    }
    var listes = document.querySelectorAll('[data-site-liste]');
    for (var n = 0; n < listes.length; n++) {
      var cleListe = listes[n].getAttribute('data-site-liste');
      var valeurs = S[cleListe];
      if (liste(valeurs).length) {
        for (var q = 0; q < valeurs.length; q++) {
          if (!valeurs[q]) { continue; }
          listes[n].appendChild(el('p', null, valeurs[q]));
        }
      }
    }
    if (PAGE === 'accueil' && S.nom) {
      document.title = S.titre ? (S.nom + ' — ' + S.titre) : S.nom;
    }
  }

  /* ---------- accueil : la ligne des chiffres ---------- */
  function chiffres() {
    var zone = document.getElementById('bandeau');
    if (!zone) { return; }
    if (S.montrerChiffres === false || !projets.length) { zone.hidden = true; return; }
    var ecrans = 0, sites = 0;
    for (var i = 0; i < projets.length; i++) {
      ecrans += liste(projets[i].ecrans).length;
      if (typeDe(projets[i]) === 'site') { sites++; }
    }
    var applis = projets.length - sites;
    var morceaux = [deux(projets.length) + (projets.length > 1 ? ' dossiers' : ' dossier')];
    if (applis) { morceaux.push(deux(applis) + (applis > 1 ? ' applications' : ' application')); }
    if (sites) { morceaux.push(deux(sites) + (sites > 1 ? ' sites' : ' site')); }
    if (ecrans) { morceaux.push(deux(ecrans) + (ecrans > 1 ? ' écrans' : ' écran')); }
    zone.textContent = morceaux.join(' · ');
    zone.hidden = false;
  }
  function deux(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- accueil : l'écran de la scène 3D ---------- */
  function sceneEcran() {
    var boite = document.getElementById('scene-tel');
    var im = document.getElementById('scene-ecran');
    if (!boite || !im) { return; }
    var src = texte(S.heroVisuel).trim();
    var alt = '';
    if (!src && projets.length) {
      var p = projets[0];
      src = texte(p.visuel).trim();
      alt = texte(p.visuelAlt) || ('Écran de l’application ' + texte(p.nom));
    }
    if (!src) {
      boite.hidden = true;
      var sc = document.getElementById('scene');
      if (sc) { sc.className += ' scene--seule'; }
      return;
    }
    im.src = src;
    im.alt = alt;
    boite.hidden = false;
  }

  /* ---------- accueil : la grille des icônes ---------- */
  function grille() {
    var zone = document.getElementById('grille');
    if (!zone) { return; }
    var vide = document.getElementById('grille-vide');

    if (!projets.length) {
      zone.hidden = true;
      if (vide) { vide.hidden = false; }
      return;
    }
    zone.hidden = false;
    if (vide) { vide.hidden = true; }

    for (var i = 0; i < projets.length; i++) {
      var p = projets[i];
      var a = el('a', 'grille__tuile');
      a.href = 'projet.html?p=' + encodeURIComponent(p.id);
      a.setAttribute('data-tuile', String(i));

      var boite = el('span', 'grille__icone');
      if (p.icone) {
        boite.appendChild(img(p.icone, '', 56, 56));
      } else {
        boite.className += ' grille__icone--lettre';
        boite.appendChild(el('span', null, initiale(p.nom)));
      }
      a.appendChild(boite);
      a.appendChild(el('span', 'grille__nom', texte(p.nom) || 'Dossier'));
      a.appendChild(el('span', 'grille__type', nomType(typeDe(p))));
      zone.appendChild(a);
    }
  }

  /* ---------- page projets : la liste complète ---------- */
  function carteProjet(p) {
    var a = el('a', 'tuile');
    a.href = 'projet.html?p=' + encodeURIComponent(p.id);

    var visuel = el('span', 'tuile__visuel');
    if (p.visuel) {
      visuel.appendChild(img(p.visuel, p.visuelAlt || ('Aperçu du projet ' + texte(p.nom)), 420, 933));
    } else {
      /* Pas de visuel : l'initiale, pas un cadre vide. */
      visuel.className += ' tuile__visuel--vide';
      visuel.appendChild(el('span', 'tuile__visuel-lettre', initiale(p.nom)));
    }
    a.appendChild(visuel);

    var corps = el('span', 'tuile__corps');
    if (p.icone) {
      corps.appendChild(img(p.icone, '', 40, 40, 'tuile__icone'));
    } else {
      corps.appendChild(el('span', 'tuile__icone tuile__icone--lettre', initiale(p.nom)));
    }
    var bloc = el('span', 'tuile__texte');
    bloc.appendChild(el('span', 'tuile__type', nomType(typeDe(p))));
    bloc.appendChild(el('span', 'tuile__nom', texte(p.nom) || 'Projet'));
    bloc.appendChild(el('span', 'tuile__role', texte(p.tuileRole) || texte(p.role)));
    corps.appendChild(bloc);
    corps.appendChild(el('span', 'tuile__fleche', '→'));
    a.appendChild(corps);

    a.appendChild(el('span', 'tuile__lueur'));
    return a;
  }

  function listeProjets() {
    var zone = document.getElementById('groupes');
    if (!zone) { return; }
    var vide = document.getElementById('projets-vide');

    if (!projets.length) {
      zone.hidden = true;
      if (vide) { vide.hidden = false; }
      return;
    }
    zone.hidden = false;
    if (vide) { vide.hidden = true; }

    var groupes = [['application', 'Applications'], ['site', 'Sites']];
    for (var g = 0; g < groupes.length; g++) {
      var type = groupes[g][0];
      var dedans = [];
      for (var i = 0; i < projets.length; i++) {
        if (typeDe(projets[i]) === type) { dedans.push(projets[i]); }
      }
      if (!dedans.length) { continue; }

      var blocG = el('div', 'groupe');
      var titre = el('h2', 'groupe__titre');
      titre.appendChild(document.createTextNode(groupes[g][1]));
      titre.appendChild(el('span', 'groupe__n', String(dedans.length)));
      blocG.appendChild(titre);

      var grilleG = el('div', 'tuiles');
      for (var k = 0; k < dedans.length; k++) { grilleG.appendChild(carteProjet(dedans[k])); }
      blocG.appendChild(grilleG);
      zone.appendChild(blocG);
    }
  }

  /* ---------- page projet ---------- */
  function pageProjet() {
    var zone = document.getElementById('projet');
    if (!zone) { return; }
    var id = (location.search.match(/[?&]p=([^&]+)/) || [])[1] || '';
    var p = trouver(decodeURIComponent(id.replace(/\+/g, ' ')));

    if (!p) {
      var vide = el('section', 'fiche');
      var env = el('div', 'enveloppe');
      env.appendChild(lien('fiche__retour', 'projets.html', '← Tous les projets'));
      var h = el('h1', null, 'Projet introuvable');
      h.style.marginTop = '18px';
      env.appendChild(h);
      env.appendChild(el('p', 'fiche__intro', 'Ce projet n’existe pas ou n’est plus en ligne. Revenez à la liste des projets.'));
      vide.appendChild(env);
      zone.appendChild(vide);
      return;
    }

    document.title = (texte(p.nom) || 'Projet') + ' · ' + (S.titre || S.nom || 'Portfolio');

    /* --- en-tête du projet --- */
    var fiche = el('section', 'fiche');
    var e1 = el('div', 'enveloppe');
    e1.appendChild(lien('fiche__retour', 'projets.html', '← Tous les projets'));

    var tete = el('div', 'fiche__tete');
    if (p.icone) { tete.appendChild(img(p.icone, 'Icône de l’application ' + texte(p.nom), 66, 66, 'fiche__icone')); }
    var boite = el('div');
    boite.appendChild(el('p', 'fiche__type', nomType(typeDe(p))));
    boite.appendChild(el('h1', null, texte(p.nom) || 'Projet'));
    if (p.role) { boite.appendChild(el('p', 'fiche__role', p.role)); }
    tete.appendChild(boite);
    e1.appendChild(tete);

    if (p.probleme) {
      var pb = el('div', 'probleme');
      pb.appendChild(el('p', 'probleme__label', 'La problématique'));
      pb.appendChild(el('blockquote', null, p.probleme));
      e1.appendChild(pb);
    }
    if (p.intro) { e1.appendChild(el('p', 'fiche__intro', p.intro)); }

    var actions = el('div', 'fiche__actions');
    if (p.lien && p.lien.url) {
      actions.appendChild(lien('btn btn--primary', p.lien.url, p.lien.texte || 'Essayer l’application', true));
    }
    if (p.apk && p.apk.url) {
      actions.appendChild(lien('btn btn--ghost', p.apk.url, p.apk.texte || 'Télécharger l’APK (Android)', true));
    }
    if (p.attente && p.attente.texte) {
      var b = el('span', 'btn btn--attente', p.attente.texte);
      b.setAttribute('aria-disabled', 'true');
      actions.appendChild(b);
    }
    var boutonPdf = null;
    if (p.pdf && p.pdf.fichier) {
      boutonPdf = lien('btn btn--ghost', p.pdf.fichier, p.pdf.bouton || 'Ouvrir le dossier (PDF)', true);
      actions.appendChild(boutonPdf);
    }
    if (actions.childNodes.length) { e1.appendChild(actions); }
    if (p.attente && p.attente.note) { e1.appendChild(el('p', 'projet__note', p.attente.note)); }

    fiche.appendChild(e1);
    zone.appendChild(fiche);

    /* --- blocs --- */
    var sec = el('section', 'section');
    var e2 = el('div', 'enveloppe');

    /* blocs de texte libres */
    var blocs = liste(p.blocs);
    for (var b1 = 0; b1 < blocs.length; b1++) {
      var bloc = blocs[b1] || {};
      if (!bloc.titre && !bloc.texte) { continue; }
      var zb = el('div', 'bloc');
      if (bloc.titre) { zb.appendChild(el('h2', 'bloc__titre', bloc.titre)); }
      var paragraphes = texte(bloc.texte).split(/\n{2,}/);
      for (var b2 = 0; b2 < paragraphes.length; b2++) {
        if (paragraphes[b2].trim()) { zb.appendChild(el('p', 'bloc__texte', paragraphes[b2].trim())); }
      }
      e2.appendChild(zb);
    }

    /* le dossier PDF */
    if (p.pdf && p.pdf.fichier) {
      var bpdf = el('div', 'bloc');
      bpdf.appendChild(el('h2', 'bloc__titre', p.pdf.titre || 'Le dossier'));
      if (p.pdf.note) { bpdf.appendChild(el('p', 'bloc__note', p.pdf.note)); }
      var cpdf = el('div', 'bloc__corps');
      cpdf.appendChild(lien('btn btn--ghost', p.pdf.fichier, p.pdf.bouton || 'Ouvrir le PDF', true));
      bpdf.appendChild(cpdf);
      e2.appendChild(bpdf);
    }

    /* la vidéo */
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

    /* les écrans */
    var ecrans = liste(p.ecrans);
    if (ecrans.length) {
      var be = el('div', 'bloc');
      be.appendChild(el('h2', 'bloc__titre', 'Les écrans'));
      be.appendChild(el('p', 'bloc__note', ecrans.length + (ecrans.length > 1 ? ' écrans de l’application, en haute fidélité.' : ' écran de l’application, en haute fidélité.')));
      var ce = el('div', 'ecrans');
      for (var k = 0; k < ecrans.length; k++) {
        var ec = ecrans[k] || {};
        if (!ec.fichier) { continue; }
        var figure = el('figure', 'ecran');
        figure.appendChild(img(ec.fichier, ec.legende || ('Écran de ' + texte(p.nom)), 420, 933));
        if (ec.legende) { figure.appendChild(el('figcaption', 'ecran__legende', ec.legende)); }
        ce.appendChild(figure);
      }
      be.appendChild(ce);
      e2.appendChild(be);
    }

    /* le logo */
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
    sa.appendChild(lien('btn btn--primary', 'contact.html', 'Demander un projet'));
    if (S.whatsapp) { sa.appendChild(lien('btn btn--ghost', S.whatsapp, 'Écrire sur WhatsApp', true)); }
    suite.appendChild(sa);
    e2.appendChild(suite);

    sec.appendChild(e2);
    zone.appendChild(sec);

    /* Un fichier annoncé mais absent (dossier pas encore déposé) :
       on le dit calmement au lieu d'un bouton qui renvoie une erreur. */
    verifierFichiers(p, boutonPdf);
  }

  function verifierFichiers(p, boutonPdf) {
    if (!window.fetch) { return; }
    function absent(url) {
      return fetch(url, { method: 'HEAD', cache: 'no-store' }).then(function (r) {
        return r.ok === false && (r.status === 404 || r.status === 403);
      }).catch(function () { return false; });
    }
    if (boutonPdf) {
      absent(p.pdf.fichier).then(function (manque) {
        if (!manque) { return; }
        var b = el('span', 'btn btn--attente', 'Dossier pas encore en ligne');
        b.setAttribute('aria-disabled', 'true');
        boutonPdf.parentNode.replaceChild(b, boutonPdf);
      });
    }
    if (p.video && p.video.fichier) {
      absent(p.video.fichier).then(function (manque) {
        if (!manque) { return; }
        var v = document.querySelector('.video');
        if (!v) { return; }
        var n = el('p', 'bloc__note', 'La vidéo n’est pas encore en ligne.');
        v.parentNode.replaceChild(n, v);
      });
    }
  }


  /* ---------- page Tarifs ----------
     Les textes viennent de contenu.js (ou de Firestore), et la grille
     de prix peut être un PDF ou des images envoyés depuis l'admin. */
  function pageTarifs() {
    var racine = document.querySelector('[data-tarifs]');
    if (!racine) { return; }
    var T = (S.tarifs && typeof S.tarifs === 'object') ? S.tarifs : {};

    /* les textes, un par un */
    var champs = document.querySelectorAll('[data-tarifs]');
    for (var i = 0; i < champs.length; i++) {
      var cle = champs[i].getAttribute('data-tarifs');
      if (T[cle] != null && String(T[cle]).trim()) { champs[i].textContent = T[cle]; }
      else { champs[i].textContent = ''; }
    }
    if (T.titre) { document.title = 'Tarifs · ' + (S.nom || 'Portfolio'); }

    /* à l'unité */
    var ul = document.getElementById('tarifs-prestations');
    var prestations = liste(T.prestations);
    if (ul) {
      ul.innerHTML = '';
      if (!prestations.length) { ul.hidden = true; }
      else {
        ul.hidden = false;
        for (var p1 = 0; p1 < prestations.length; p1++) {
          var pr = prestations[p1] || {};
          if (!pr.nom) { continue; }
          var li = el('li', 'presta');
          var tx = el('span', 'presta__texte');
          tx.appendChild(el('span', 'presta__nom', pr.nom));
          if (pr.texte) { tx.appendChild(el('span', 'presta__dit', pr.texte)); }
          li.appendChild(tx);
          li.appendChild(el('span', 'presta__prix', pr.prix || ''));
          ul.appendChild(li);
        }
      }
    }

    /* les deux formules */
    var zonePacks = document.getElementById('tarifs-packs');
    var packs = liste(T.packs);
    if (zonePacks) {
      zonePacks.innerHTML = '';
      for (var p2 = 0; p2 < packs.length; p2++) {
        var pk = packs[p2] || {};
        if (!pk.nom) { continue; }
        var art = el('article', 'pack' + (pk.phare ? ' pack--phare' : ''));
        art.appendChild(el('h3', 'pack__nom', pk.nom));
        if (pk.pour) { art.appendChild(el('p', 'pack__pour', pk.pour)); }
        var contient = liste(pk.contient);
        if (contient.length) {
          var ulc = el('ul', 'pack__liste');
          for (var c1 = 0; c1 < contient.length; c1++) {
            if (contient[c1]) { ulc.appendChild(el('li', null, contient[c1])); }
          }
          art.appendChild(ulc);
        }
        if (pk.note) { art.appendChild(el('p', 'pack__note', pk.note)); }
        var pied = el('div', 'pack__pied');
        pied.appendChild(el('span', 'pack__prix', pk.prix || ''));
        if (pk.delai) { pied.appendChild(el('span', 'pack__delai', pk.delai)); }
        art.appendChild(pied);
        var act = el('div', 'pack__action');
        var lienPack = lien('btn btn--primary', 'contact.html', 'Demander ce pack');
        act.appendChild(lienPack);
        art.appendChild(act);
        zonePacks.appendChild(art);
      }
    }

    /* la comparaison avec le marché */
    var zoneMarche = document.getElementById('tarifs-marche');
    var lignes = liste(T.marche);
    if (zoneMarche) {
      zoneMarche.innerHTML = '';
      if (!lignes.length) { zoneMarche.hidden = true; }
      else {
        zoneMarche.hidden = false;
        var entetes = liste(T.marcheEntetes);
        if (entetes.length < 4) { entetes = ['Prestation', 'Agence au Maroc', 'Freelance installé', 'Moi']; }
        var table = el('table', 'marche');
        var thead = el('thead');
        var trh = el('tr');
        for (var e1 = 0; e1 < 4; e1++) { trh.appendChild(el('th', null, entetes[e1])); }
        thead.appendChild(trh);
        table.appendChild(thead);
        var tbody = el('tbody');
        for (var m1 = 0; m1 < lignes.length; m1++) {
          var lg = lignes[m1] || {};
          if (!lg.poste) { continue; }
          var tr = el('tr');
          tr.appendChild(el('td', null, lg.poste));
          var cA = el('td', null, lg.agence || '');
          cA.setAttribute('data-label', entetes[1]);
          tr.appendChild(cA);
          var cF = el('td', null, lg.freelance || '');
          cF.setAttribute('data-label', entetes[2]);
          tr.appendChild(cF);
          var cM = el('td', 'marche__moi', lg.moi || '');
          cM.setAttribute('data-label', entetes[3]);
          tr.appendChild(cM);
          tbody.appendChild(tr);
        }
        table.appendChild(tbody);
        zoneMarche.appendChild(table);
      }
    }

    /* la grille de prix envoyée depuis l'admin (PDF ou images) */
    grillePrix(T);
  }

  /* Une page de PDF affichée en image : Cloudinary sait convertir le PDF,
     ce qui évite d'attendre que la livraison des PDF soit autorisée. */
  function pagePdf(url, n) {
    return String(url).replace('/upload/', '/upload/f_jpg,w_1200,pg_' + n + '/');
  }

  function grillePrix(T) {
    var zone = document.getElementById('tarifs-grille');
    var bloc = document.getElementById('tarifs-grille-bloc');
    if (!zone || !bloc) { return; }
    var fichiers = liste(T.grilleFichiers);
    zone.innerHTML = '';
    if (!fichiers.length) { bloc.hidden = true; return; }
    bloc.hidden = false;

    for (var i = 0; i < fichiers.length; i++) {
      var f = fichiers[i] || {};
      var url = texte(f.url).trim();
      if (!url) { continue; }
      var figure = el('figure', 'grille-prix__item');
      var pdf = texte(f.type) === 'pdf';
      var pages = Math.max(1, Math.min(6, parseInt(f.pages, 10) || 1));
      var lienPdf = null;

      if (pdf) {
        for (var n = 1; n <= pages; n++) {
          var a = lien('grille-prix__page', pagePdf(url, n), '', true);
          a.appendChild(img(pagePdf(url, n), (f.legende || 'Grille des prix') + ' — page ' + n, 900, 1273));
          figure.appendChild(a);
        }
        if (f.livrable) {
          lienPdf = lien('btn btn--ghost grille-prix__pdf', url, 'Ouvrir la grille (PDF)', true);
        }
      } else {
        var aim = lien('grille-prix__page', url, '', true);
        aim.appendChild(img(url, f.legende || 'Grille des prix', 1200, 1698));
        figure.appendChild(aim);
      }

      if (f.legende || lienPdf) {
        var cap = el('figcaption', 'grille-prix__legende');
        if (f.legende) { cap.appendChild(el('span', null, f.legende)); }
        if (lienPdf) { cap.appendChild(lienPdf); }
        figure.appendChild(cap);
      }
      zone.appendChild(figure);
    }
  }

  /* ---------- formulaire de contact ---------- */
  function formulaire() {
    var form = document.getElementById('demande');
    if (!form) { return; }
    var etat = document.getElementById('etat');
    var envoi = document.getElementById('envoi');
    var bouton = document.getElementById('envoyer');
    var encore = document.getElementById('encore');
    var pot = document.getElementById('societe');

    var CFG = window.FIREBASE_CONFIG || {};
    var PID = String(CFG.projectId || '').trim();
    var KEY = String(CFG.apiKey || '').trim();
    var pret = PID && KEY && PID.indexOf('REMPLACER') === -1 && KEY.indexOf('REMPLACER') === -1;

    function dire(t, erreur) {
      etat.textContent = t || '';
      if (erreur) { etat.className = 'form__etat erreur'; }
      else { etat.className = 'form__etat'; }
    }

    function whatsappDe(nom, tel, projet, budget) {
      var base = texte(S.whatsapp).trim() || 'https://wa.me/212642695329';
      var num = base.replace(/[^0-9]/g, '');
      var m = 'Bonjour Yassine, je suis ' + nom + ' (' + tel + '). ' + projet;
      if (budget) { m += ' Budget : ' + budget + '.'; }
      return 'https://wa.me/' + num + '?text=' + encodeURIComponent(m);
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (pot && pot.value) { return; }

      var nom = form.nom.value.trim();
      var tel = form.telephone.value.trim();
      var projet = form.projet.value.trim();
      var budget = form.budget.value.trim();

      if (nom.length < 2) { dire('Mettez votre nom.', true); form.nom.focus(); return; }
      if (tel.replace(/[^0-9]/g, '').length < 6) { dire('Vérifiez votre numéro.', true); form.telephone.focus(); return; }
      if (projet.length < 10) { dire('Décrivez votre projet en une phrase.', true); form.projet.focus(); return; }

      /* Pas de base de données : la demande part par WhatsApp, déjà écrite. */
      if (!pret) {
        var lienWa = whatsappDe(nom, tel, projet, budget);
        document.getElementById('envoi-titre').textContent = 'Votre demande est prête.';
        document.getElementById('envoi-texte').textContent = 'WhatsApp s’ouvre avec votre message déjà écrit : il ne reste qu’à l’envoyer. Je vous réponds au numéro que vous avez laissé.';
        var gros = envoi.querySelector('.btn--primary');
        if (gros) { gros.href = lienWa; }
        form.hidden = true;
        envoi.hidden = false;
        dire('');
        try { window.open(lienWa, '_blank', 'noopener'); } catch (e2) { /* le bouton reste là */ }
        return;
      }

      bouton.disabled = true;
      dire('Envoi en cours…');

      var url = 'https://firestore.googleapis.com/v1/projects/' + encodeURIComponent(PID) +
                '/databases/(default)/documents/demandes?key=' + encodeURIComponent(KEY);

      var corps = {
        fields: {
          nom: { stringValue: nom },
          telephone: { stringValue: tel },
          projet: { stringValue: projet },
          budget: { stringValue: budget },
          statut: { stringValue: 'nouveau' },
          source: { stringValue: 'site' },
          creeLe: { stringValue: new Date().toISOString() }
        }
      };

      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(corps)
      }).then(function (r) {
        if (!r.ok) { return r.text().then(function (t) { throw new Error(t); }); }
        form.hidden = true;
        envoi.hidden = false;
        envoi.scrollIntoView({ behavior: 'smooth', block: 'center' });
        dire('');
      }).catch(function () {
        dire('L’envoi n’a pas abouti. Réessayez, ou écrivez-moi sur WhatsApp.', true);
      }).then(function () {
        bouton.disabled = false;
      });
    });

    if (encore) {
      encore.addEventListener('click', function () {
        form.reset();
        form.hidden = false;
        envoi.hidden = true;
        dire('');
        form.nom.focus();
      });
    }
  }

  /* ---------- départ ---------- */
  function demarrer() {
    remplirTextes();
    sceneEcran();
    chiffres();
    grille();
    listeProjets();
    pageProjet();
    pageTarifs();
    formulaire();
    if (brouillon) { signalerApercu(); }
    if (window.SCENE3D && window.SCENE3D.init) {
      window.SCENE3D.init(document.getElementById('scene'));
    }
    /* La page d'entrée démarre ici : elle connaît alors les textes
       et la durée réglés dans l'administration. */
    if (window.INTRO && window.INTRO.demarrer) {
      window.INTRO.demarrer(S);
    }
  }

  /* Le brouillon local prend le pas sur contenu.js, mais seulement
     s'il contient quelque chose : sinon le site publie s'affiche. */
  var b = lireBrouillon();
  if (b && (b.site || liste(b.projets).length)) {
    C = b; S = b.site || S; projets = liste(b.projets);
    brouillon = true;
  }

  /* Si Firebase est configuré, le contenu enregistré dans la base
     prend le pas (c'est le mode d'administration en ligne). */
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
      if (brut && !brouillon) {
        var c = JSON.parse(brut);
        if (c && c.site) {
          /* Le contenu enregistre dans la base est fusionne avec contenu.js :
             une rubrique absente de la base (les tarifs, par exemple) garde
             la valeur ecrite dans contenu.js au lieu de disparaitre. */
          var fusion = function (base, dessus) {
            if (dessus === undefined) { return base; }
            if (!dessus || typeof dessus !== 'object' || Array.isArray(dessus)) { return dessus; }
            if (!base || typeof base !== 'object' || Array.isArray(base)) { return dessus; }
            var out = {}, k;
            for (k in base) { if (Object.prototype.hasOwnProperty.call(base, k)) { out[k] = base[k]; } }
            for (k in dessus) {
              if (!Object.prototype.hasOwnProperty.call(dessus, k)) { continue; }
              out[k] = fusion(base[k], dessus[k]);
            }
            return out;
          };
          var f = fusion(C, c);
          window.CONTENU = f; C = f; S = f.site; projets = f.projets;
        }
      }
    }).catch(function () { /* on garde contenu.js */ }).then(lancer);
  } else {
    demarrer();
  }
})();
