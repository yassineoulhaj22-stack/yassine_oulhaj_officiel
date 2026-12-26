/* ============================================================
   Administration du site
   ------------------------------------------------------------
   Deux modes, dans cet ordre :
   1. Firebase branché (firebase-config.js rempli) : connexion
      e-mail + mot de passe, contenu dans Firestore, images dans
      Storage, demandes de contact dans Firestore.
   2. Sinon : mot de passe local, contenu gardé dans le navigateur,
      et « Télécharger contenu.js » pour le déposer sur GitHub.

   Cette page n'est jamais liée depuis le site public.
   ============================================================ */
(function () {
  'use strict';

  var CLE_BROUILLON = 'yo_contenu_brouillon_v1';
  var CLE_MDP = 'yo_admin_mdp';
  var CLE_SESSION = 'yo_admin_session';

  var cfg = window.FIREBASE_CONFIG || {};
  var fb = !!(cfg.projectId && cfg.apiKey &&
    String(cfg.projectId).indexOf('REMPLACER') !== 0 &&
    String(cfg.apiKey).indexOf('REMPLACER') !== 0);

  var etat = {
    contenu: null,
    idToken: null,
    email: null,
    index: -1,
    vue: 'projets',
    modifie: false,
    enCours: false
  };

  var minuterie = 0;

  /* ---------- petits outils ---------- */
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) { n.className = cls; }
    if (txt != null) { n.textContent = txt; }
    return n;
  }
  function clone(o) { return JSON.parse(JSON.stringify(o || {})); }
  function txt(v) { return v == null ? '' : String(v); }
  function liste(v) { return Object.prototype.toString.call(v) === '[object Array]' ? v : []; }
  function dire(t, ton) {
    var n = $('barre-etat');
    if (!n) { return; }
    n.textContent = t || '';
    n.className = 'barre__etat' + (ton ? ' ' + ton : '');
  }
  function msg(id, t, err) {
    var n = $(id);
    if (!n) { return; }
    n.textContent = t || '';
    n.className = 'msg' + (err ? ' msg--err' : '');
  }

  /* ============================================================
     Le contenu : lecture, écriture, brouillon
     ============================================================ */
  function contenuDeBase() {
    var c = window.CONTENU || {};
    var o = clone(c);
    if (!o.site) { o.site = {}; }
    if (!liste(o.projets)) { o.projets = []; }
    o.version = o.version || 1;
    return o;
  }

  function lireBrouillon() {
    try {
      var b = localStorage.getItem(CLE_BROUILLON);
      if (!b) { return null; }
      var c = JSON.parse(b);
      if (c && c.site && liste(c.projets)) { return c; }
    } catch (e) {}
    return null;
  }

  function garderBrouillon() {
    if (!etat.contenu) { return; }
    try {
      var c = clone(etat.contenu);
      c.mode = fb ? 'firebase' : 'local';
      localStorage.setItem(CLE_BROUILLON, JSON.stringify(c));
    } catch (e) {}
  }

  function touche() {
    etat.modifie = true;
    dire('Modifications pas encore enregistrées.');
    clearTimeout(minuterie);
    minuterie = setTimeout(garderBrouillon, 500);
  }

  /* ---------- Firebase : REST direct, sans bibliothèque ---------- */
  function baseFs() {
    return 'https://firestore.googleapis.com/v1/projects/' + encodeURIComponent(cfg.projectId) +
      '/databases/(default)/documents/';
  }
  function entetes() { return { Authorization: 'Bearer ' + etat.idToken }; }

  function lireFirebase() {
    return fetch(baseFs() + 'contenu/site?key=' + encodeURIComponent(cfg.apiKey))
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        var brut = d && d.fields && d.fields.json && d.fields.json.stringValue;
        if (!brut) { return null; }
        var c = JSON.parse(brut);
        return (c && c.site) ? c : null;
      })
      .catch(function () { return null; });
  }

  function ecrireFirebase(c) {
    return fetch(baseFs() + 'contenu/site?key=' + encodeURIComponent(cfg.apiKey) +
      '&updateMask.fieldPaths=json', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + etat.idToken },
      body: JSON.stringify({ fields: { json: { stringValue: JSON.stringify(c) } } })
    }).then(function (r) {
      if (r.status === 401 || r.status === 403) { throw new Error('Session expirée ou droits insuffisants. Reconnecte-toi.'); }
      if (!r.ok) {
        return r.text().then(function (t) {
          throw new Error('Enregistrement refusé (' + r.status + '). Vérifie que firestore.rules est publié. ' + t.slice(0, 160));
        });
      }
      return true;
    });
  }

  /* ---------- Firebase Auth ---------- */
  function connecterFirebase(email, mdp) {
    return fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=' +
      encodeURIComponent(cfg.apiKey), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email, password: mdp, returnSecureToken: true })
    }).then(function (r) {
      return r.json().then(function (d) { return { ok: r.ok, d: d }; });
    }).then(function (res) {
      if (!res.ok) {
        var c = (res.d && res.d.error && res.d.error.message) || '';
        if (c.indexOf('INVALID_LOGIN_CREDENTIALS') >= 0 || c.indexOf('EMAIL_NOT_FOUND') >= 0 ||
            c.indexOf('INVALID_PASSWORD') >= 0) { throw new Error('Adresse ou mot de passe incorrect.'); }
        if (c.indexOf('TOO_MANY_ATTEMPTS') >= 0) { throw new Error('Trop d’essais. Réessaie dans quelques minutes.'); }
        if (c.indexOf('OPERATION_NOT_ALLOWED') >= 0) {
          throw new Error('La connexion e-mail / mot de passe n’est pas activée dans Firebase (Authentication > Sign-in method).');
        }
        if (c.indexOf('API key') >= 0) { throw new Error('La clé API de firebase-config.js est refusée.'); }
        throw new Error('Connexion impossible. ' + c);
      }
      etat.idToken = res.d.idToken;
      etat.email = res.d.email;
      try {
        sessionStorage.setItem(CLE_SESSION, JSON.stringify({
          idToken: res.d.idToken, email: res.d.email, expire: Date.now() + 50 * 60 * 1000
        }));
      } catch (e) {}
    });
  }

  function reprendreSession() {
    try {
      var s = JSON.parse(sessionStorage.getItem(CLE_SESSION) || 'null');
      if (s && s.idToken && s.expire > Date.now()) {
        etat.idToken = s.idToken; etat.email = s.email;
        return true;
      }
    } catch (e) {}
    return false;
  }

  /* ---------- mot de passe local ---------- */
  function empreinte(t) {
    if (window.crypto && crypto.subtle && crypto.subtle.digest) {
      return crypto.subtle.digest('SHA-256', new TextEncoder().encode('yo:' + t)).then(function (b) {
        var a = new Uint8Array(b), s = '';
        for (var i = 0; i < a.length; i++) { s += ('0' + a[i].toString(16)).slice(-2); }
        return s;
      });
    }
    var h = 5381;
    for (var i = 0; i < t.length; i++) { h = ((h * 33) ^ t.charCodeAt(i)) >>> 0; }
    return Promise.resolve('d' + h.toString(16));
  }
  function mdpExiste() {
    try { return !!localStorage.getItem(CLE_MDP); } catch (e) { return false; }
  }
  function sessionLocaleValide() {
    try {
      var s = JSON.parse(sessionStorage.getItem('yo_admin_local') || 'null');
      return !!(s && s.expire > Date.now());
    } catch (e) { return false; }
  }
  function ouvrirSessionLocale() {
    try { sessionStorage.setItem('yo_admin_local', JSON.stringify({ expire: Date.now() + 45 * 60 * 1000 })); } catch (e) {}
  }

  /* ---------- images : redimensionner puis téléverser ---------- */
  function redimensionner(fichier, largeurMax, qualite) {
    return new Promise(function (res) {
      if (!fichier || !/^image\//.test(fichier.type || '')) { res(fichier); return; }
      var url = URL.createObjectURL(fichier);
      var im = new Image();
      im.onload = function () {
        var w = im.naturalWidth || im.width, h = im.naturalHeight || im.height;
        var trop = w > largeurMax;
        var c = document.createElement('canvas');
        c.width = trop ? largeurMax : w;
        c.height = trop ? Math.round(h * (largeurMax / w)) : h;
        var ctx = c.getContext('2d');
        ctx.drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);

        /* Une image qui a de la transparence (une icône, un logo) reste
           en PNG : sinon le fond deviendrait noir. Le reste part en JPEG
           0.82, parce qu'une photo de téléphone en PNG pèse trop lourd. */
        var alpha = false;
        if (/png|webp|svg/i.test(fichier.type || '')) {
          try {
            var d = ctx.getImageData(0, 0, c.width, c.height).data;
            for (var i = 3; i < d.length; i += 28) {
              if (d[i] < 250) { alpha = true; break; }
            }
          } catch (e) { alpha = true; }
        }
        if (!trop && !alpha && /jpe?g/i.test(fichier.type || '')) { res(fichier); return; }
        c.toBlob(function (b) {
          res(b || fichier);
        }, alpha ? 'image/png' : 'image/jpeg', qualite || 0.82);
      };
      im.onerror = function () { URL.revokeObjectURL(url); res(fichier); };
      im.src = url;
    });
  }

  function nomPropre(n) {
    return String(n || 'fichier').replace(/[^a-zA-Z0-9._-]+/g, '-').slice(-60);
  }

  /* ============================================================
     Fabriques de champs
     ============================================================ */
  function bloc(parent, titre, ouvert) {
    var d = document.createElement('details');
    d.className = 'bloc';
    if (ouvert) { d.open = true; }
    var s = document.createElement('summary');
    s.textContent = titre;
    d.appendChild(s);
    var dedans = el('div', 'bloc__in');
    d.appendChild(dedans);
    parent.appendChild(d);
    return dedans;
  }

  function champ(parent, libelle, valeur, cb, opts) {
    opts = opts || {};
    var d = el('div', 'champ');
    var l = el('label', null, libelle);
    d.appendChild(l);
    var n;
    if (opts.type === 'textarea') {
      n = document.createElement('textarea');
      n.rows = opts.rows || 4;
      if (opts.placeholder) { n.placeholder = opts.placeholder; }
    } else if (opts.type === 'select') {
      n = document.createElement('select');
      liste(opts.options).forEach(function (o) {
        var op = document.createElement('option');
        op.value = o.valeur; op.textContent = o.texte;
        if (String(o.valeur) === String(valeur)) { op.selected = true; }
        n.appendChild(op);
      });
    } else {
      n = document.createElement('input');
      n.type = opts.type || 'text';
      if (opts.placeholder) { n.placeholder = opts.placeholder; }
      if (opts.inputmode) { n.inputMode = opts.inputmode; }
      if (opts.min != null) { n.min = opts.min; }
      if (opts.max != null) { n.max = opts.max; }
    }
    n.value = txt(valeur);
    if (opts.type === 'checkbox') {
      n.checked = !!valeur;
      n.value = '';
    }
    n.addEventListener('input', function () {
      var v = opts.type === 'checkbox' ? n.checked : n.value;
      cb(v);
      touche();
    });
    d.appendChild(n);
    if (opts.aide) { d.appendChild(el('p', 'note note--petit', opts.aide)); }
    parent.appendChild(d);
    return n;
  }

  /* Storage demande le plan payant : on ne propose le téléversement que
     s'il est explicitement activé, et on l'oublie dès qu'il échoue. */
  /* ---------- Cloudinary : envoi des images et des vidéos ----------
     Cloudinary accepte un envoi non signé depuis la page : un nom de
     compte et un preset suffisent. Rien à installer, et ça marche
     depuis un téléphone. L'APK, lui, ne peut pas passer par là. */
  var CDN = cfg.cloudinary || {};

  function cdnPossible() {
    if (cfg.televersementImages === false) { return false; }
    var c = txt(CDN.cloudName).trim();
    var p = txt(CDN.uploadPreset).trim();
    if (!c || !p) { return false; }
    if (c.indexOf('REMPLACER') === 0 || p.indexOf('REMPLACER') === 0) { return false; }
    return true;
  }

  function messageEnvoi(reponse) {
    var m = txt(reponse);
    if (/preset|unsigned/i.test(m)) {
      return 'Cloudinary refuse l’envoi : le nom du preset dans firebase-config.js n’est pas le bon.';
    }
    if (/extension|not allowed|invalid/i.test(m)) {
      return 'Cloudinary n’accepte pas ce type de fichier.';
    }
    if (/too large|file size|maximum/i.test(m)) {
      return 'Le fichier est trop lourd pour Cloudinary.';
    }
    return 'L’envoi n’a pas abouti. Vérifie la connexion et réessaie.';
  }

  function envoyerCloudinary(fichier, genre, nom, progres) {
    return envoyerCloudinaryDoc(fichier, genre, nom, progres).then(function (d) { return d.secure_url; });
  }

  /* La même chose, mais on garde toute la réponse : elle donne le nombre
     de pages d'un PDF, ce qui sert à afficher la grille sur le site. */
  function envoyerCloudinaryDoc(fichier, genre, nom, progres) {
    return new Promise(function (res, rej) {
      var url = 'https://api.cloudinary.com/v1_1/' + encodeURIComponent(txt(CDN.cloudName).trim()) +
        '/' + genre + '/upload';
      var fd = new FormData();
      fd.append('upload_preset', txt(CDN.uploadPreset).trim());
      fd.append('file', fichier, nomPropre(nom || 'fichier'));
      var x = new XMLHttpRequest();
      x.open('POST', url, true);
      if (progres && x.upload) {
        x.upload.onprogress = function (e) {
          if (e.lengthComputable && e.total) { progres(e.loaded / e.total); }
        };
      }
      x.onload = function () {
        var d = null;
        try { d = JSON.parse(x.responseText); } catch (e) {}
        if (x.status >= 200 && x.status < 300 && d && d.secure_url) { res(d); return; }
        rej(new Error(messageEnvoi(d && d.error && d.error.message)));
      };
      x.onerror = function () { rej(new Error('L’envoi n’a pas abouti. Vérifie la connexion et réessaie.')); };
      x.send(fd);
    });
  }

  /* Une petite barre sous le bouton : on voit où en est l'envoi. */
  function barreEnvoi(parent, texte) {
    var d = el('div', 'envoi');
    var t = el('p', 'envoi__texte', texte || 'Préparation…');
    var rail = el('div', 'envoi__rail');
    var part = el('div', 'envoi__part');
    rail.appendChild(part);
    d.appendChild(t);
    d.appendChild(rail);
    parent.appendChild(d);
    return {
      texte: function (s) { t.textContent = s; },
      maj: function (f) { part.style.width = Math.round(Math.max(0, Math.min(1, f)) * 100) + '%'; },
      fin: function () { if (d.parentNode) { d.parentNode.removeChild(d); } }
    };
  }

  function choisirFichier(accept, cb) {
    var inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = accept || '';
    inp.style.display = 'none';
    document.body.appendChild(inp);
    inp.addEventListener('change', function () {
      var f = inp.files && inp.files[0];
      if (inp.parentNode) { inp.parentNode.removeChild(inp); }
      if (f) { cb(f); }
    });
    inp.click();
  }

  function envoyerImage(parent, cb) {
    choisirFichier('image/*', function (f) {
      dire('Préparation de l’image…');
      var barre = barreEnvoi(parent, 'Préparation de l’image…');
      redimensionner(f, 1600, 0.82)
        .then(function (blob) {
          barre.texte('Envoi de l’image…');
          var nom = f.name || 'image';
          if (blob && blob.type === 'image/jpeg' && !/\.jpe?g$/i.test(nom)) {
            nom = nom.replace(/\.[a-z0-9]+$/i, '') + '.jpg';
          }
          return envoyerCloudinary(blob, 'image', nom, function (p) { barre.maj(p); });
        })
        .then(function (url) {
          barre.fin();
          cb(url);
          touche();
          dire('Image envoyée.', 'ok');
        })
        .catch(function (e) {
          barre.fin();
          dire(e.message, 'err');
        });
    });
  }

  function envoyerVideo(parent, cb) {
    choisirFichier('video/*', function (f) {
      if (f.size > 200 * 1024 * 1024) {
        dire('Vidéo trop lourde : 200 Mo au maximum.', 'err');
        return;
      }
      var barre = barreEnvoi(parent, 'Envoi de la vidéo…');
      envoyerCloudinary(f, 'video', f.name, function (p) { barre.maj(p); })
        .then(function (url) {
          barre.fin();
          cb(url);
          touche();
          dire('Vidéo envoyée.', 'ok');
        })
        .catch(function (e) {
          barre.fin();
          dire(e.message, 'err');
        });
    });
  }

  /* Le PDF de la grille de prix. Cloudinary l'accepte à l'envoi, mais
     refuse de le livrer tant que l'option n'est pas activée dans la
     console : on le vérifie tout de suite et on le dit. */
  function envoyerPdf(parent, cb) {
    choisirFichier('application/pdf', function (f) {
      if (f.size > 20 * 1024 * 1024) {
        dire('PDF trop lourd : 20 Mo au maximum.', 'err');
        return;
      }
      var barre = barreEnvoi(parent, 'Envoi du PDF…');
      envoyerCloudinaryDoc(f, 'image', f.name, function (p) { barre.maj(p); })
        .then(function (d) {
          barre.texte('Vérification du lien…');
          return fetch(d.secure_url, { method: 'HEAD', cache: 'no-store' })
            .then(function (r) { return { url: d.secure_url, pages: d.pages || 1, livrable: !!r.ok }; })
            .catch(function () { return { url: d.secure_url, pages: d.pages || 1, livrable: false }; });
        })
        .then(function (res) {
          barre.fin();
          cb(res);
          touche();
          dire(res.livrable ? 'PDF envoyé.' : 'PDF envoyé, mais Cloudinary ne le laisse pas encore ouvrir (voir la note).', res.livrable ? 'ok' : 'err');
        })
        .catch(function (e) { barre.fin(); dire(e.message, 'err'); });
    });
  }

  function noteImage(parent, avecBouton) {
    parent.appendChild(el('p', 'note note--petit', avecBouton
      ? 'Colle un chemin du dépôt (ex. 3ittermaghribi/icone.png) ou une adresse https, ou appuie sur « Envoyer une image ».'
      : 'Colle un chemin du dépôt (ex. 3ittermaghribi/icone.png) ou une adresse https.'));
  }

  /* ---------- champ image : aperçu + chemin + bouton ---------- */
  function zoneImage(parent, libelle, valeur, cb, opts) {
    opts = opts || {};
    var d = el('div', 'champ');
    d.appendChild(el('label', null, libelle));
    var grille = el('div', 'img-champ');
    var vue = el('div', 'img-champ__vue');
    var droite = el('div', 'img-champ__droite');
    var inp = document.createElement('input');
    inp.type = 'text';
    inp.value = txt(valeur);
    inp.placeholder = opts.placeholder || 'chemin ou adresse de l’image';

    function apercu(v) {
      vue.innerHTML = '';
      if (!v) { vue.textContent = 'aucune'; return; }
      var im = document.createElement('img');
      im.src = v; im.alt = '';
      im.onerror = function () { vue.innerHTML = ''; vue.textContent = 'introuvable'; };
      vue.appendChild(im);
    }
    apercu(valeur);

    inp.addEventListener('input', function () { cb(inp.value); apercu(inp.value); touche(); });
    droite.appendChild(inp);
    if (cdnPossible()) {
      var b = el('button', 'btn-mini', 'Envoyer une image');
      b.type = 'button';
      b.addEventListener('click', function () {
        envoyerImage(d, function (url) { inp.value = url; cb(url); apercu(url); });
      });
      droite.appendChild(b);
    }
    grille.appendChild(vue);
    grille.appendChild(droite);
    d.appendChild(grille);
    noteImage(d, cdnPossible());
    if (opts.aide) { d.appendChild(el('p', 'note note--petit', opts.aide)); }
    parent.appendChild(d);
    return inp;
  }

  /* ---------- champ fichier (vidéo, PDF) ---------- */
  function zoneFichier(parent, libelle, valeur, cb, accept, opts) {
    opts = opts || {};
    var d = el('div', 'champ');
    d.appendChild(el('label', null, libelle));
    var inp = document.createElement('input');
    inp.type = 'text';
    inp.value = txt(valeur);
    inp.placeholder = opts.placeholder || 'chemin ou adresse du fichier';
    inp.addEventListener('input', function () { cb(inp.value); touche(); });
    d.appendChild(inp);
    if (opts.genre === 'video' && cdnPossible()) {
      var b = el('button', 'btn-mini', opts.bouton || 'Envoyer une vidéo');
      b.type = 'button';
      b.style.marginTop = '8px';
      b.addEventListener('click', function () {
        envoyerVideo(d, function (url) { inp.value = url; cb(url); });
      });
      d.appendChild(b);
    }
    if (opts.genre !== 'video') { noteImage(d, false); }
    parent.appendChild(d);
    return inp;
  }

  /* ---------- liste d'éléments (blocs, écrans) ---------- */
  function outils(parent, i, total, surPlace) {
    var d = el('div', 'item__outils');
    function bouton(signe, titre, actif, action) {
      var b = el('button', null, signe);
      b.type = 'button';
      b.title = titre;
      b.disabled = !actif;
      b.addEventListener('click', action);
      d.appendChild(b);
    }
    bouton('↑', 'Monter', i > 0, function () { surPlace(-1); });
    bouton('↓', 'Descendre', i < total - 1, function () { surPlace(1); });
    bouton('✕', 'Supprimer', true, function () { surPlace('suppr'); });
    parent.appendChild(d);
  }

  function redessinerCourant() {
    if (etat.vue === 'projet' && etat.index >= 0) { dessinerProjet(); }
    else if (etat.vue === 'textes') { dessinerTextes(); }
    else if (etat.vue === 'tarifs') { dessinerTarifs(); }
    else { dessinerProjets(); }
  }

  /* ============================================================
     Vue : mes dossiers
     ============================================================ */
  function dessinerProjets() {
    var zone = $('liste-projets');
    zone.innerHTML = '';
    var projs = liste(etat.contenu.projets);
    $('aide-projets').textContent = projs.length
      ? projs.length + (projs.length > 1 ? ' dossiers sur le site.' : ' dossier sur le site.')
      : 'Le site est vide pour l’instant. Ajoute ton premier dossier : il apparaîtra sur la page d’accueil.';

    if (!projs.length) {
      var v = el('div', 'vide-carte', 'Aucun dossier. Clique sur « Ajouter un dossier » pour commencer.');
      zone.appendChild(v);
      return;
    }

    projs.forEach(function (p, i) {
      var c = el('div', 'carte');
      var g = el('div', 'proj');

      var vig = el('div', 'proj__vignette');
      if (p.visuel) {
        var im = document.createElement('img');
        im.src = p.visuel; im.alt = '';
        vig.appendChild(im);
      } else { vig.textContent = '—'; }
      g.appendChild(vig);

      var corps = el('div', 'proj__corps');
      corps.appendChild(el('div', 'proj__nom', txt(p.nom) || 'Dossier sans nom'));
      corps.appendChild(el('div', 'proj__type', p.type === 'site' ? 'Site' : 'Application'));
      corps.appendChild(el('div', 'proj__role', txt(p.tuileRole) || txt(p.role) || ''));
      g.appendChild(corps);

      var act = el('div', 'proj__actions');

      var mod = el('button', 'btn-mini', 'Modifier');
      mod.type = 'button';
      mod.addEventListener('click', function () { ouvrirProjet(i); });
      act.appendChild(mod);

      var ordre = el('div', 'ordre');
      var haut = el('button', null, '↑');
      haut.type = 'button'; haut.title = 'Monter'; haut.disabled = i === 0;
      haut.addEventListener('click', function () { deplacer(i, -1); });
      var bas = el('button', null, '↓');
      bas.type = 'button'; bas.title = 'Descendre'; bas.disabled = i === projs.length - 1;
      bas.addEventListener('click', function () { deplacer(i, 1); });
      ordre.appendChild(haut); ordre.appendChild(bas);
      act.appendChild(ordre);

      var dup = el('button', 'btn-mini', 'Dupliquer');
      dup.type = 'button';
      dup.addEventListener('click', function () { dupliquer(i); });
      act.appendChild(dup);

      var sup = el('button', 'btn-mini btn-danger', 'Supprimer');
      sup.type = 'button';
      sup.addEventListener('click', function () {
        if (!confirm('Supprimer « ' + (txt(p.nom) || 'ce dossier') + ' » ?\n\nLe dossier disparaît du site. Il ne revient que si tu recharges une sauvegarde.')) { return; }
        etat.contenu.projets.splice(i, 1);
        touche(); dessinerProjets();
      });
      act.appendChild(sup);

      g.appendChild(act);
      c.appendChild(g);
      zone.appendChild(c);
    });
  }

  function deplacer(i, d) {
    var p = etat.contenu.projets;
    var j = i + d;
    if (j < 0 || j >= p.length) { return; }
    var t = p[i]; p[i] = p[j]; p[j] = t;
    touche(); dessinerProjets();
  }

  function dupliquer(i) {
    var c = clone(etat.contenu.projets[i]);
    c.id = (txt(c.id) || 'dossier') + '-' + Math.random().toString(36).slice(2, 6);
    c.nom = (txt(c.nom) || 'Dossier') + ' (copie)';
    etat.contenu.projets.splice(i + 1, 0, c);
    touche(); dessinerProjets();
  }

  function nouveauProjet() {
    var n = liste(etat.contenu.projets).length + 1;
    var p = {
      id: 'dossier-' + Date.now().toString(36),
      type: 'application',
      nom: 'Nouveau dossier',
      role: '',
      tuileRole: '',
      icone: '',
      visuel: '',
      visuelAlt: '',
      probleme: '',
      intro: '',
      blocs: [],
      ecrans: [],
      video: { fichier: '', affiche: '', titre: '', note: '', verticale: '' },
      pdf: { fichier: '', titre: '', note: '', bouton: '' },
      lien: { url: '', texte: '' },
      apk: { url: '', texte: '' },
      logo: { fichier: '', titre: '', texte: '' }
    };
    etat.contenu.projets.push(p);
    touche();
    ouvrirProjet(etat.contenu.projets.length - 1);
  }

  /* ============================================================
     Vue : un dossier
     ============================================================ */
  function ouvrirProjet(i) {
    etat.index = i;
    dessinerProjet('Identité');
    vue('projet');
  }

  function dessinerProjet(rouvrir) {
    var p = etat.contenu.projets[etat.index];
    if (!p) { vue('projets'); return; }
    $('titre-projet').textContent = txt(p.nom) || 'Dossier';

    var f = $('form-projet');
    f.innerHTML = '';
    var sec;

    function ouverte(titre) { return rouvrir && rouvrir === titre; }

    /* --- identité --- */
    sec = bloc(f, 'Identité', ouverte('Identité') || !rouvrir);
    champ(sec, 'Type de dossier', p.type || 'application', function (v) { p.type = v; }, {
      type: 'select',
      options: [{ valeur: 'application', texte: 'Application' }, { valeur: 'site', texte: 'Site' }],
      aide: 'L’accueil montre les icônes des deux. La page Projets range les applications d’un côté, les sites de l’autre.'
    });
    champ(sec, 'Nom du dossier', p.nom, function (v) {
      p.nom = v;
      $('titre-projet').textContent = v || 'Dossier';
    });
    champ(sec, 'Sous-titre (rôle)', p.role, function (v) { p.role = v; },
      { aide: 'Ce qui s’affiche sous le nom, sur la page du dossier.' });
    champ(sec, 'Sous-titre de la tuile', p.tuileRole, function (v) { p.tuileRole = v; },
      { aide: 'Version courte pour la liste de l’accueil. Vide : le sous-titre complet est utilisé.' });
    zoneImage(sec, 'Icône', p.icone, function (v) { p.icone = v; });
    zoneImage(sec, 'Visuel de couverture', p.visuel, function (v) { p.visuel = v; },
      { aide: 'C’est l’image de la liste et de la scène 3D de l’accueil.' });
    champ(sec, 'Description du visuel (lecteurs d’écran)', p.visuelAlt, function (v) { p.visuelAlt = v; },
      { type: 'textarea', rows: 2 });

    /* --- problématique --- */
    sec = bloc(f, 'La problématique', ouverte('La problématique'));
    champ(sec, 'La question de départ', p.probleme, function (v) { p.probleme = v; },
      { type: 'textarea', rows: 3, placeholder: 'Comment permettre à…' });
    champ(sec, 'Introduction', p.intro, function (v) { p.intro = v; },
      { type: 'textarea', rows: 6 });

    /* --- blocs de texte --- */
    sec = bloc(f, 'Blocs de texte', ouverte('Blocs de texte'));
    var blocs = liste(p.blocs);
    if (!blocs.length) { sec.appendChild(el('p', 'note', 'Aucun bloc. Tu peux en ajouter autant que tu veux : un titre et un paragraphe chacun.')); }
    blocs.forEach(function (b, i) {
      var it = el('div', 'item');
      var t = el('div', 'item__tete');
      t.appendChild(el('span', 'item__num', 'Bloc ' + (i + 1)));
      outils(t, i, blocs.length, function (d) {
        if (d === 'suppr') { blocs.splice(i, 1); }
        else { var j = i + d; if (j < 0 || j >= blocs.length) { return; } var x = blocs[i]; blocs[i] = blocs[j]; blocs[j] = x; }
        touche(); dessinerProjet('Blocs de texte');
      });
      it.appendChild(t);
      champ(it, 'Titre du bloc', b.titre, function (v) { b.titre = v; });
      champ(it, 'Paragraphe', b.texte, function (v) { b.texte = v; }, { type: 'textarea', rows: 5 });
      sec.appendChild(it);
    });
    var ajB = el('button', 'btn-mini ajout', '+ Ajouter un bloc de texte');
    ajB.type = 'button';
    ajB.addEventListener('click', function () {
      blocs.push({ titre: '', texte: '' });
      p.blocs = blocs; touche(); dessinerProjet('Blocs de texte');
    });
    sec.appendChild(ajB);

    /* --- écrans --- */
    sec = bloc(f, 'Les écrans', ouverte('Les écrans'));
    var ecrans = liste(p.ecrans);
    if (!ecrans.length) { sec.appendChild(el('p', 'note', 'Aucun écran. Ajoute les images de l’application, une par une.')); }
    ecrans.forEach(function (e, i) {
      var it = el('div', 'item');
      var t = el('div', 'item__tete');
      t.appendChild(el('span', 'item__num', 'Écran ' + (i + 1)));
      outils(t, i, ecrans.length, function (d) {
        if (d === 'suppr') { ecrans.splice(i, 1); }
        else { var j = i + d; if (j < 0 || j >= ecrans.length) { return; } var x = ecrans[i]; ecrans[i] = ecrans[j]; ecrans[j] = x; }
        touche(); dessinerProjet('Les écrans');
      });
      it.appendChild(t);
      zoneImage(it, 'Image de l’écran', e.fichier, function (v) { e.fichier = v; });
      champ(it, 'Légende', e.legende, function (v) { e.legende = v; },
        { type: 'textarea', rows: 2, aide: 'S’affiche sous l’écran, et sert de description pour les lecteurs d’écran.' });
      sec.appendChild(it);
    });
    var ajE = el('button', 'btn-mini ajout', '+ Ajouter un écran');
    ajE.type = 'button';
    ajE.addEventListener('click', function () {
      ecrans.push({ fichier: '', legende: '' });
      p.ecrans = ecrans; touche(); dessinerProjet('Les écrans');
    });
    sec.appendChild(ajE);

    /* --- vidéo --- */
    p.video = p.video || {};
    sec = bloc(f, 'La vidéo', ouverte('La vidéo'));
    zoneFichier(sec, 'Fichier de la vidéo (MP4)', p.video.fichier, function (v) { p.video.fichier = v; },
      'video/*', { bouton: 'Envoyer une vidéo', genre: 'video' });
    zoneImage(sec, 'Image d’attente (facultative)', p.video.affiche, function (v) { p.video.affiche = v; });
    champ(sec, 'Titre du bloc', p.video.titre, function (v) { p.video.titre = v; }, { placeholder: 'La vidéo' });
    champ(sec, 'Note sous le titre', p.video.note, function (v) { p.video.note = v; }, { type: 'textarea', rows: 2 });
    zoneFichier(sec, 'Version verticale 9:16 (facultative)', p.video.verticale, function (v) { p.video.verticale = v; },
      'video/*', { bouton: 'Envoyer la version verticale', genre: 'video' });

    /* --- PDF --- */
    p.pdf = p.pdf || {};
    sec = bloc(f, 'Le dossier PDF', ouverte('Le dossier PDF'));
    zoneFichier(sec, 'Fichier PDF', p.pdf.fichier, function (v) { p.pdf.fichier = v; },
      'application/pdf', { bouton: 'Envoyer le PDF' });
    champ(sec, 'Titre du bloc', p.pdf.titre, function (v) { p.pdf.titre = v; }, { placeholder: 'Le dossier de conception' });
    champ(sec, 'Note sous le titre', p.pdf.note, function (v) { p.pdf.note = v; }, { type: 'textarea', rows: 4 });
    champ(sec, 'Texte du bouton', p.pdf.bouton, function (v) { p.pdf.bouton = v; }, { placeholder: 'Ouvrir le dossier (PDF)' });

    /* --- lien --- */
    p.lien = p.lien || {};
    p.attente = p.attente || {};
    sec = bloc(f, 'Le lien vers l’application', ouverte('Le lien vers l’application'));
    champ(sec, 'Adresse du lien', p.lien.url, function (v) { p.lien.url = v; },
      { inputmode: 'url', placeholder: 'https://…' });
    champ(sec, 'Texte du bouton', p.lien.texte, function (v) { p.lien.texte = v; }, { placeholder: 'Essayer l’application' });
    champ(sec, 'À la place du bouton (si pas encore en ligne)', p.attente.texte, function (v) { p.attente.texte = v; },
      { placeholder: 'Bientôt en ligne' });
    champ(sec, 'Note sous ce texte', p.attente.note, function (v) { p.attente.note = v; }, { type: 'textarea', rows: 2 });

    /* --- APK --- */
    p.apk = p.apk || {};
    sec = bloc(f, 'Le fichier APK (Android)', ouverte('Le fichier APK (Android)'));
    sec.appendChild(el('p', 'note',
      'L’APK ne peut pas être envoyé d’ici : héberge-le ailleurs (ton dépôt GitHub, comme pour tes autres applications) et colle l’adresse du fichier .apk.'));
    champ(sec, 'Lien de l’APK', p.apk.url, function (v) { p.apk.url = v; },
      { inputmode: 'url', placeholder: 'https://…/mon-application.apk' });
    champ(sec, 'Texte du bouton', p.apk.texte, function (v) { p.apk.texte = v; },
      { placeholder: 'Télécharger l’APK (Android)' });

    /* --- logo --- */
    p.logo = p.logo || {};
    sec = bloc(f, 'Le logo', ouverte('Le logo'));
    zoneImage(sec, 'Image du logo', p.logo.fichier, function (v) { p.logo.fichier = v; });
    champ(sec, 'Titre du bloc', p.logo.titre, function (v) { p.logo.titre = v; }, { placeholder: 'Le logo' });
    champ(sec, 'Texte à côté du logo', p.logo.texte, function (v) { p.logo.texte = v; }, { type: 'textarea', rows: 3 });

    /* --- identifiant --- */
    sec = bloc(f, 'Identifiant du dossier (avancé)', ouverte('Identifiant du dossier (avancé)'));
    champ(sec, 'Identifiant dans l’adresse', p.id, function (v) {
      p.id = String(v).replace(/[^a-zA-Z0-9_-]/g, '-').toLowerCase();
    }, { aide: 'Sert à l’adresse de la page : projet.html?p=' + txt(p.id) + '. Évite de le changer après avoir partagé le lien.' });
  }

  /* ============================================================
     Vue : les textes du site
     ============================================================ */
  function dessinerTextes() {
    var f = $('form-textes');
    f.innerHTML = '';
    var S = etat.contenu.site = etat.contenu.site || {};
    var sec;

    sec = bloc(f, 'Le nom et l’accueil', true);
    champ(sec, 'Nom du site (en haut de page)', S.nom, function (v) { S.nom = v; });
    champ(sec, 'Nom affiché en grand', S.titre, function (v) { S.titre = v; });
    champ(sec, 'Rôle, sous le nom', S.role, function (v) { S.role = v; });
    champ(sec, 'Ligne sous le nom, sur l’accueil', S.accueilIntro, function (v) { S.accueilIntro = v; },
      { placeholder: 'Touche une icône pour ouvrir un dossier.' });

    sec = bloc(f, 'La page d’entrée');
    champ(sec, 'Mot de bienvenue', S.introMot, function (v) { S.introMot = v; }, { placeholder: 'Bienvenue' });
    champ(sec, 'Sous-titre', S.introSousTitre, function (v) { S.introSousTitre = v; }, { type: 'textarea', rows: 3 });
    champ(sec, 'Durée du chargement (secondes)', S.introDuree, function (v) {
      var n = parseInt(v, 10);
      S.introDuree = isFinite(n) ? Math.min(10, Math.max(1, n)) : 4;
    }, { type: 'number', min: 1, max: 10, inputmode: 'numeric',
         aide: 'Entre 1 et 10 secondes. 4 secondes est un bon réglage : au-delà, un visiteur pressé part.' });

    sec = bloc(f, 'La section des projets');
    champ(sec, 'Titre de la section', S.projetsTitre, function (v) { S.projetsTitre = v; });
    champ(sec, 'Texte sous le titre', S.projetsIntro, function (v) { S.projetsIntro = v; }, { type: 'textarea', rows: 3 });
    var chk = champ(sec, 'Afficher la ligne des chiffres sous les icônes', S.montrerChiffres !== false,
      function (v) { S.montrerChiffres = !!v; }, { type: 'checkbox' });
    chk.parentNode.querySelector('label').style.textTransform = 'none';

    sec = bloc(f, 'À propos');
    champ(sec, 'Titre', S.aproposTitre, function (v) { S.aproposTitre = v; });
    champ(sec, 'Sous-titre', S.aproposSousTitre, function (v) { S.aproposSousTitre = v; },
      { placeholder: 'Du bac à aujourd’hui : les études, les applications, la méthode.' });
    var paras = liste(S.apropos);
    paras.forEach(function (t, i) {
      var it = el('div', 'item');
      var tete = el('div', 'item__tete');
      tete.appendChild(el('span', 'item__num', 'Paragraphe ' + (i + 1)));
      outils(tete, i, paras.length, function (d) {
        if (d === 'suppr') { paras.splice(i, 1); }
        else { var j = i + d; if (j < 0 || j >= paras.length) { return; } var x = paras[i]; paras[i] = paras[j]; paras[j] = x; }
        S.apropos = paras; touche(); dessinerTextes();
      });
      it.appendChild(tete);
      var ta = document.createElement('textarea');
      ta.value = txt(t);
      ta.rows = 4;
      ta.addEventListener('input', function () { paras[i] = ta.value; S.apropos = paras; touche(); });
      it.appendChild(ta);
      sec.appendChild(it);
    });
    var ajP = el('button', 'btn-mini ajout', '+ Ajouter un paragraphe');
    ajP.type = 'button';
    ajP.addEventListener('click', function () {
      paras.push(''); S.apropos = paras; touche(); dessinerTextes();
    });
    sec.appendChild(ajP);

    sec = bloc(f, 'Contact');
    champ(sec, 'Titre', S.contactTitre, function (v) { S.contactTitre = v; });
    champ(sec, 'Texte sous le titre', S.contactIntro, function (v) { S.contactIntro = v; }, { type: 'textarea', rows: 3 });
    champ(sec, 'Lien WhatsApp', S.whatsapp, function (v) { S.whatsapp = v; },
      { inputmode: 'url', placeholder: 'https://wa.me/212642695329' });
    champ(sec, 'Numéro affiché', S.whatsappTexte, function (v) { S.whatsappTexte = v; });
    champ(sec, 'E-mail', S.email, function (v) { S.email = v; }, { type: 'email', inputmode: 'email' });
    champ(sec, 'Ville', S.ville, function (v) { S.ville = v; });
    champ(sec, 'Pied de page', S.pied, function (v) { S.pied = v; });

    sec = bloc(f, 'L’image de l’accueil');
    zoneImage(sec, 'Écran affiché dans la scène 3D', S.heroVisuel, function (v) { S.heroVisuel = v; },
      { aide: 'Vide : le site prend l’écran du premier dossier. Aucun dossier : le monogramme reste seul.' });
  }


  /* ============================================================
     Vue : les tarifs
     ============================================================ */
  function dessinerTarifs() {
    var f = $('form-tarifs');
    if (!f) { return; }
    f.innerHTML = '';
    var S = etat.contenu.site = etat.contenu.site || {};
    var T = S.tarifs = S.tarifs || {};
    var sec;

    /* --- les textes --- */
    sec = bloc(f, 'Les textes', true);
    champ(sec, 'Titre de la page', T.titre, function (v) { T.titre = v; });
    champ(sec, 'Introduction', T.intro, function (v) { T.intro = v; }, { type: 'textarea', rows: 3 });
    champ(sec, 'Titre « À l’unité »', T.uniteTitre, function (v) { T.uniteTitre = v; });
    champ(sec, 'Titre « Deux formules »', T.packsTitre, function (v) { T.packsTitre = v; });
    champ(sec, 'Texte sous ce titre', T.packsIntro, function (v) { T.packsIntro = v; }, { type: 'textarea', rows: 2 });
    champ(sec, 'Note sous les formules', T.packsNote, function (v) { T.packsNote = v; }, { type: 'textarea', rows: 3 });
    champ(sec, 'Titre « Le marché »', T.marcheTitre, function (v) { T.marcheTitre = v; });
    champ(sec, 'Texte sous ce titre', T.marcheIntro, function (v) { T.marcheIntro = v; }, { type: 'textarea', rows: 2 });
    champ(sec, 'Note sous le tableau', T.marcheNote, function (v) { T.marcheNote = v; }, { type: 'textarea', rows: 4 });
    champ(sec, 'Titre « Pourquoi je suis moins cher »', T.pourquoiTitre, function (v) { T.pourquoiTitre = v; });
    champ(sec, 'Le texte de cette partie', T.pourquoi, function (v) { T.pourquoi = v; }, { type: 'textarea', rows: 7 });
    champ(sec, 'Titre du bas de page', T.ctaTitre, function (v) { T.ctaTitre = v; });
    champ(sec, 'Texte du bas de page', T.ctaTexte, function (v) { T.ctaTexte = v; }, { type: 'textarea', rows: 3 });
    champ(sec, 'Texte du bouton', T.ctaBouton, function (v) { T.ctaBouton = v; }, { placeholder: 'Demander un devis' });

    /* --- les prestations --- */
    sec = bloc(f, 'À l’unité : les prestations', false);
    var prest = liste(T.prestations);
    if (!prest.length) { sec.appendChild(el('p', 'note', 'Aucune prestation. Ajoute la première.')); }
    prest.forEach(function (pr, i) {
      var it = el('div', 'item');
      var t = el('div', 'item__tete');
      t.appendChild(el('span', 'item__num', 'Prestation ' + (i + 1)));
      outils(t, i, prest.length, function (d) {
        if (d === 'suppr') { prest.splice(i, 1); }
        else { var j = i + d; if (j < 0 || j >= prest.length) { return; } var x = prest[i]; prest[i] = prest[j]; prest[j] = x; }
        T.prestations = prest; touche(); dessinerTarifs();
      });
      it.appendChild(t);
      champ(it, 'Nom', pr.nom, function (v) { pr.nom = v; });
      champ(it, 'Ce que ça comprend', pr.texte, function (v) { pr.texte = v; }, { type: 'textarea', rows: 3 });
      champ(it, 'Prix', pr.prix, function (v) { pr.prix = v; }, { placeholder: '1 200 DH' });
      sec.appendChild(it);
    });
    var ajP = el('button', 'btn-mini ajout', '+ Ajouter une prestation');
    ajP.type = 'button';
    ajP.addEventListener('click', function () {
      prest.push({ nom: '', texte: '', prix: '' });
      T.prestations = prest; touche(); dessinerTarifs();
    });
    sec.appendChild(ajP);

    /* --- les formules --- */
    sec = bloc(f, 'Les formules (packs)', false);
    var packs = liste(T.packs);
    if (!packs.length) { sec.appendChild(el('p', 'note', 'Aucune formule. Ajoute la première.')); }
    packs.forEach(function (pk, i) {
      var it = el('div', 'item');
      var t = el('div', 'item__tete');
      t.appendChild(el('span', 'item__num', 'Formule ' + (i + 1)));
      outils(t, i, packs.length, function (d) {
        if (d === 'suppr') { packs.splice(i, 1); }
        else { var j = i + d; if (j < 0 || j >= packs.length) { return; } var x = packs[i]; packs[i] = packs[j]; packs[j] = x; }
        T.packs = packs; touche(); dessinerTarifs();
      });
      it.appendChild(t);
      champ(it, 'Nom de la formule', pk.nom, function (v) { pk.nom = v; });
      champ(it, 'Pour qui', pk.pour, function (v) { pk.pour = v; }, { type: 'textarea', rows: 2 });
      champ(it, 'Ce qu’elle contient (une ligne par élément)',
        liste(pk.contient).join('\n'),
        function (v) { pk.contient = String(v).split('\n').map(function (x) { return x.trim(); }).filter(Boolean); },
        { type: 'textarea', rows: 6 });
      champ(it, 'Prix', pk.prix, function (v) { pk.prix = v; }, { placeholder: '7 900 DH' });
      champ(it, 'Délai', pk.delai, function (v) { pk.delai = v; }, { placeholder: '3 semaines' });
      champ(it, 'Petite note en or (facultative)', pk.note, function (v) { pk.note = v; });
      var ph = champ(it, 'Mettre cette formule en avant', !!pk.phare, function (v) { pk.phare = !!v; }, { type: 'checkbox' });
      ph.parentNode.querySelector('label').style.textTransform = 'none';
      sec.appendChild(it);
    });
    var ajK = el('button', 'btn-mini ajout', '+ Ajouter une formule');
    ajK.type = 'button';
    ajK.addEventListener('click', function () {
      packs.push({ nom: '', pour: '', contient: [], prix: '', delai: '', note: '', phare: false });
      T.packs = packs; touche(); dessinerTarifs();
    });
    sec.appendChild(ajK);

    /* --- le tableau du marché --- */
    sec = bloc(f, 'Le marché : le tableau', false);
    var entetes = liste(T.marcheEntetes);
    if (entetes.length < 4) { entetes = ['Prestation', 'Agence au Maroc', 'Freelance installé', 'Moi']; T.marcheEntetes = entetes; }
    for (var e = 0; e < 4; e++) {
      (function (k) {
        champ(sec, 'Titre de la colonne ' + (k + 1), entetes[k], function (v) { entetes[k] = v; T.marcheEntetes = entetes; });
      })(e);
    }
    var lignes = liste(T.marche);
    lignes.forEach(function (lg, i) {
      var it = el('div', 'item');
      var t = el('div', 'item__tete');
      t.appendChild(el('span', 'item__num', 'Ligne ' + (i + 1)));
      outils(t, i, lignes.length, function (d) {
        if (d === 'suppr') { lignes.splice(i, 1); }
        else { var j = i + d; if (j < 0 || j >= lignes.length) { return; } var x = lignes[i]; lignes[i] = lignes[j]; lignes[j] = x; }
        T.marche = lignes; touche(); dessinerTarifs();
      });
      it.appendChild(t);
      champ(it, 'Prestation', lg.poste, function (v) { lg.poste = v; });
      champ(it, 'Prix d’une agence au Maroc', lg.agence, function (v) { lg.agence = v; });
      champ(it, 'Prix d’un freelance installé', lg.freelance, function (v) { lg.freelance = v; });
      champ(it, 'Mon prix', lg.moi, function (v) { lg.moi = v; });
      sec.appendChild(it);
    });
    var ajL = el('button', 'btn-mini ajout', '+ Ajouter une ligne');
    ajL.type = 'button';
    ajL.addEventListener('click', function () {
      lignes.push({ poste: '', agence: '', freelance: '', moi: '' });
      T.marche = lignes; touche(); dessinerTarifs();
    });
    sec.appendChild(ajL);

    /* --- la grille envoyée depuis le téléphone --- */
    sec = bloc(f, 'La grille de prix (PDF ou images)', false);
    sec.appendChild(el('p', 'note',
      'Envoie ici ta grille : un PDF, ou les images que tu as déjà. Elles s’affichent en haut de la page Tarifs.'));
    var fichiers = liste(T.grilleFichiers);
    if (!fichiers.length) { sec.appendChild(el('p', 'note note--petit', 'Aucun fichier pour l’instant.')); }

    fichiers.forEach(function (fi, i) {
      var it = el('div', 'item');
      var t = el('div', 'item__tete');
      t.appendChild(el('span', 'item__num', (fi.type === 'pdf' ? 'PDF ' : 'Image ') + (i + 1)));
      outils(t, i, fichiers.length, function (d) {
        if (d === 'suppr') { fichiers.splice(i, 1); }
        else { var j = i + d; if (j < 0 || j >= fichiers.length) { return; } var x = fichiers[i]; fichiers[i] = fichiers[j]; fichiers[j] = x; }
        T.grilleFichiers = fichiers; touche(); dessinerTarifs();
      });
      it.appendChild(t);

      if (fi.url) {
        var vue = el('div', 'img-champ__vue');
        var im = document.createElement('img');
        im.alt = '';
        im.src = fi.type === 'pdf'
          ? String(fi.url).replace('/upload/', '/upload/f_jpg,w_400,pg_1/')
          : fi.url;
        im.onerror = function () { vue.textContent = 'aperçu indisponible'; };
        vue.appendChild(im);
        it.appendChild(vue);
        it.appendChild(el('p', 'note note--petit', fi.type === 'pdf'
          ? ('PDF, ' + (fi.pages || 1) + ' page(s).')
          : 'Image.'));
      }

      var barre = el('div', 'item__boutons');
      var bPdf = el('button', 'btn-mini', fi.url ? 'Remplacer par un PDF' : 'Envoyer un PDF');
      bPdf.type = 'button';
      bPdf.addEventListener('click', function () {
        envoyerPdf(it, function (r) {
          fi.url = r.url; fi.type = 'pdf'; fi.pages = r.pages; fi.livrable = r.livrable;
          T.grilleFichiers = fichiers; dessinerTarifs();
        });
      });
      barre.appendChild(bPdf);

      var bImg = el('button', 'btn-mini', fi.url ? 'Remplacer par une image' : 'Envoyer une image');
      bImg.type = 'button';
      bImg.addEventListener('click', function () {
        envoyerImage(it, function (url) {
          fi.url = url; fi.type = 'image'; fi.pages = 1;
          T.grilleFichiers = fichiers; dessinerTarifs();
        });
      });
      barre.appendChild(bImg);
      it.appendChild(barre);

      champ(it, 'Légende (facultative)', fi.legende, function (v) { fi.legende = v; },
        { placeholder: 'Grille des prix, décembre 2026' });

      if (fi.type === 'pdf') {
        var cb = champ(it, 'Afficher le bouton « Ouvrir le PDF »', !!fi.livrable,
          function (v) { fi.livrable = !!v; },
          { type: 'checkbox',
            aide: 'Cloudinary refuse d’ouvrir les PDF tant que l’option n’est pas activée dans sa console. Le site affiche déjà les pages en images ; ce bouton s’ajoute quand la livraison des PDF est autorisée.' });
        cb.parentNode.querySelector('label').style.textTransform = 'none';
      }
      sec.appendChild(it);
    });

    var ajF = el('button', 'btn-mini ajout', '+ Ajouter un fichier');
    ajF.type = 'button';
    ajF.addEventListener('click', function () {
      fichiers.push({ url: '', type: 'image', pages: 1, legende: '', livrable: false });
      T.grilleFichiers = fichiers; touche(); dessinerTarifs();
    });
    sec.appendChild(ajF);
  }

  /* ============================================================
     Vue : les demandes (Firebase)
     ============================================================ */
  function dessinerDemandes() {
    var zone = $('liste-demandes');
    zone.innerHTML = '';
    if (!fb) {
      zone.appendChild(el('p', 'note', 'Les demandes arrivent ici quand Firebase est branché.'));
      return;
    }
    zone.appendChild(el('p', 'note', 'Chargement…'));
    fetch(baseFs() + 'demandes?pageSize=200&orderBy=creeLe%20desc&key=' + encodeURIComponent(cfg.apiKey),
      { headers: entetes() })
      .then(function (r) {
        if (r.status === 401 || r.status === 403) { throw new Error('Session expirée : reconnecte-toi.'); }
        if (!r.ok) { throw new Error('Lecture impossible (' + r.status + '). Les règles Firestore sont-elles publiées ?'); }
        return r.json();
      })
      .then(function (d) {
        zone.innerHTML = '';
        var docs = d.documents || [];
        if (!docs.length) { zone.appendChild(el('p', 'note', 'Aucune demande pour l’instant.')); return; }
        docs.forEach(function (doc) {
          var f = doc.fields || {};
          function v(k) { return f[k] && (f[k].stringValue != null ? f[k].stringValue : ''); }
          var c = el('div', 'dem' + (v('statut') === 'traite' ? ' dem--traite' : ''));
          var t = el('div', 'dem__tete');
          t.appendChild(el('b', null, v('nom') || '(sans nom)'));
          t.appendChild(el('span', 'dem__date', (v('creeLe') || '').slice(0, 10)));
          c.appendChild(t);
          c.appendChild(el('p', 'dem__texte', v('projet')));
          var p2 = el('div', 'dem__pied');
          var tel = document.createElement('a');
          tel.href = 'tel:' + String(v('telephone')).replace(/[^0-9+]/g, '');
          tel.textContent = v('telephone');
          p2.appendChild(tel);
          if (v('budget')) { p2.appendChild(el('span', null, '· budget : ' + v('budget'))); }
          if (v('statut') !== 'traite') {
            var b = el('button', 'btn-mini', 'Marquer traité');
            b.type = 'button';
            b.addEventListener('click', function () {
              var id = doc.name.split('/').pop();
              fetch(baseFs() + 'demandes/' + id + '?key=' + encodeURIComponent(cfg.apiKey) +
                '&updateMask.fieldPaths=statut', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + etat.idToken },
                body: JSON.stringify({ fields: { statut: { stringValue: 'traite' } } })
              }).then(function (r) {
                if (!r.ok) { throw new Error('Refusé (' + r.status + ').'); }
                c.className = 'dem dem--traite';
                b.remove();
              }).catch(function (e) { dire(e.message, 'err'); });
            });
            p2.appendChild(b);
          }
          c.appendChild(p2);
          zone.appendChild(c);
        });
      })
      .catch(function (e) {
        zone.innerHTML = '';
        zone.appendChild(el('p', 'note', e.message));
      });
  }

  /* ============================================================
     Vue : réglages
     ============================================================ */
  function dessinerReglages() {
    var z = $('zone-reglages');
    z.innerHTML = '';
    var c = el('div', 'carte');

    c.appendChild(el('h3', null, fb ? 'Mode Firebase' : 'Mode local'));
    c.appendChild(el('p', 'aide', fb
      ? 'Le contenu est dans Firestore. Ce que tu enregistres est en ligne tout de suite. Les images restent des chemins ou des adresses : elles vivent dans le dépôt.'
      : 'Le contenu est gardé dans ce navigateur. Pour le mettre en ligne, télécharge contenu.js et dépose-le sur GitHub, à la place de l’ancien.'));

    var l1 = el('div', 'ligne-btns');
    var voir = el('a', 'btn-mini', 'Voir le site');
    voir.href = 'index.html'; voir.target = '_blank'; voir.rel = 'noopener';
    l1.appendChild(voir);

    var dl = el('button', 'btn-mini', fb ? 'Télécharger une sauvegarde' : 'Télécharger contenu.js');
    dl.type = 'button';
    dl.addEventListener('click', exporterContenu);
    l1.appendChild(dl);

    var up = el('button', 'btn-mini', 'Charger un contenu.js');
    up.type = 'button';
    up.addEventListener('click', function () { $('fichier-contenu').click(); });
    l1.appendChild(up);

    var mod = el('button', 'btn-mini', 'Importer mes trois projets actuels');
    mod.type = 'button';
    mod.addEventListener('click', importerModeles);
    l1.appendChild(mod);

    if (fb) {
      var re = el('button', 'btn-mini', 'Recharger depuis Firebase');
      re.type = 'button';
      re.addEventListener('click', function () {
        if (etat.modifie && !confirm('Tu as des modifications pas enregistrées. Les perdre ?')) { return; }
        dire('Lecture…');
        lireFirebase().then(function (c) {
          etat.contenu = c || contenuDeBase();
          etat.modifie = false;
          dessinerProjets(); dessinerTextes();
          dire('Contenu rechargé.', 'ok');
        });
      });
      l1.appendChild(re);
    }
    c.appendChild(l1);

    var sep = el('div', 'sep');
    c.appendChild(sep);

    c.appendChild(el('h3', null, 'Sécurité'));
    if (fb) {
      c.appendChild(el('p', 'aide', 'Connecté comme ' + txt(etat.email) + '. Le compte se gère dans Firebase : Authentication > Users.'));
    } else {
      c.appendChild(el('p', 'aide', 'Ce mot de passe protège l’accès à cette page sur ce téléphone. Ce n’est pas un compte en ligne.'));
      var l2 = el('div', 'ligne-btns');
      var ch = el('button', 'btn-mini', 'Changer le mot de passe');
      ch.type = 'button';
      ch.addEventListener('click', changerMdpLocal);
      l2.appendChild(ch);
      var raz = el('button', 'btn-mini btn-danger', 'J’ai oublié le mot de passe');
      raz.type = 'button';
      raz.addEventListener('click', function () {
        if (!confirm('Effacer le mot de passe de cette administration ?\n\nLe contenu est gardé : tu pourras en choisir un nouveau tout de suite après.')) { return; }
        try { localStorage.removeItem(CLE_MDP); } catch (e) {}
        location.reload();
      });
      l2.appendChild(raz);
      c.appendChild(l2);
    }
    z.appendChild(c);

    var d = el('div', 'carte');
    d.appendChild(el('h3', null, 'Tout effacer'));
    d.appendChild(el('p', 'aide', 'Retire tous les dossiers du site. Les textes restent. Cette action ne se défait pas : télécharge une sauvegarde avant.'));
    var eff = el('button', 'btn-mini btn-danger', 'Retirer tous les dossiers');
    eff.type = 'button';
    eff.addEventListener('click', function () {
      if (!confirm('Retirer les ' + liste(etat.contenu.projets).length + ' dossiers du site ?')) { return; }
      etat.contenu.projets = [];
      touche(); dessinerProjets();
      dire('Dossiers retirés. Enregistre pour publier.', 'ok');
    });
    d.appendChild(eff);
    z.appendChild(d);
  }

  /* ============================================================
     Publier, exporter, importer
     ============================================================ */
  function publier() {
    if (!etat.contenu) { return; }
    var b = $('publier');
    b.disabled = true;
    if (!fb) {
      exporterContenu();
      b.disabled = false;
      return;
    }
    dire('Enregistrement sur le site…');
    ecrireFirebase(etat.contenu).then(function () {
      etat.modifie = false;
      garderBrouillon();
      dire('Enregistré. Le site affiche ces changements tout de suite.', 'ok');
    }).catch(function (e) {
      dire(e.message, 'err');
    }).then(function () { b.disabled = false; });
  }

  function texteFichierContenu(c) {
    var copie = clone(c);
    delete copie.mode;
    return '/* ============================================================\n' +
      '   CONTENU DU SITE — fichier généré par l’administration\n' +
      '   ' + new Date().toLocaleString('fr-FR') + '\n' +
      '   Dépose ce fichier à la racine du site, à la place de contenu.js.\n' +
      '   ============================================================ */\n\n' +
      'window.CONTENU = ' + JSON.stringify(copie, null, 2) + ';\n';
  }

  function exporterContenu() {
    var t = texteFichierContenu(etat.contenu);
    var b = new Blob([t], { type: 'text/javascript;charset=utf-8' });
    var u = URL.createObjectURL(b);
    var a = document.createElement('a');
    a.href = u; a.download = 'contenu.js';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
    dire('contenu.js téléchargé. Dépose-le sur GitHub, à la racine du site.', 'ok');
  }

  function lireFichierContenu(texte) {
    var c = null;
    try { c = JSON.parse(texte); } catch (e) {}
    if (!c) {
      try {
        var w = {};
        new Function('window', texte)(w);
        c = w.CONTENU;
      } catch (e2) {}
    }
    if (!c) {
      var m = texte.match(/window\.CONTENU\s*=\s*([\s\S]*?);\s*$/);
      if (m) { try { c = JSON.parse(m[1]); } catch (e3) {} }
    }
    return (c && c.site) ? c : null;
  }

  function importerModeles() {
    var modeles = (window.CONTENU_MODELES && window.CONTENU_MODELES.projets) || [];
    if (!modeles.length) { dire('Les trois projets ne sont pas disponibles.', 'err'); return; }
    var actuels = liste(etat.contenu.projets);
    var ajoutes = 0;
    modeles.forEach(function (m) {
      var existe = actuels.some(function (p) { return p.id === m.id; });
      if (!existe) { actuels.push(clone(m)); ajoutes++; }
    });
    etat.contenu.projets = actuels;
    touche(); dessinerProjets();
    dire(ajoutes
      ? ajoutes + ' dossier(s) importé(s). Enregistre pour les publier.'
      : 'Les trois projets sont déjà là.', 'ok');
  }

  function changerMdpLocal() {
    var a = prompt('Nouveau mot de passe (6 caractères minimum)');
    if (!a) { return; }
    if (a.length < 6) { dire('Trop court : 6 caractères minimum.', 'err'); return; }
    empreinte(a).then(function (h) {
      try { localStorage.setItem(CLE_MDP, h); } catch (e) {}
      dire('Mot de passe changé.', 'ok');
    });
  }

  /* ============================================================
     Navigation
     ============================================================ */
  function vue(nom) {
    etat.vue = nom;
    ['projets', 'projet', 'textes', 'tarifs', 'demandes', 'reglages'].forEach(function (v) {
      var n = $('vue-' + v);
      if (n) { n.hidden = v !== nom; }
    });
    var ongletActif = (nom === 'projet') ? 'projets' : nom;
    var boutons = document.querySelectorAll('#onglets button');
    for (var i = 0; i < boutons.length; i++) {
      boutons[i].setAttribute('aria-selected', boutons[i].getAttribute('data-vue') === ongletActif ? 'true' : 'false');
    }
    if (nom === 'textes' && !$('form-textes').childNodes.length) { dessinerTextes(); }
    if (nom === 'tarifs' && !$('form-tarifs').childNodes.length) { dessinerTarifs(); }
    if (nom === 'demandes') { dessinerDemandes(); }
    if (nom === 'reglages') { dessinerReglages(); }
    window.scrollTo(0, 0);
  }

  /* ============================================================
     Connexion
     ============================================================ */
  function montrerConnexion() {
    $('ecran-app').hidden = true;
    $('ecran-connexion').hidden = false;
    $('form-connexion').reset();
    var mdp = $('mdp');
    try { mdp.focus({ preventScroll: true }); } catch (e) {}
  }

  function entrer() {
    $('ecran-connexion').hidden = true;
    $('ecran-app').hidden = false;
    $('mode').innerHTML = fb
      ? 'Mode <b>Firebase</b> · ' + (txt(etat.email) || 'connecté')
      : 'Mode <b>local</b> · le contenu est gardé dans ce navigateur';
    $('publier').textContent = fb ? 'Enregistrer' : 'Télécharger contenu.js';
    $('onglet-demandes').hidden = !fb;
    $('onglets').style.gridTemplateColumns = fb ? 'repeat(4,1fr)' : 'repeat(3,1fr)';

    dire(fb ? 'Lecture du contenu en ligne…' : 'Lecture du contenu…');

    var fini = function (c) {
      etat.contenu = c || contenuDeBase();
      if (!etat.contenu.site) { etat.contenu.site = {}; }
      if (!liste(etat.contenu.projets)) { etat.contenu.projets = []; }
      dessinerProjets();
      dessinerTextes();
      vue('projets');
      dire(fb ? 'Tout est enregistré.' : 'Contenu chargé.', 'ok');
    };

    if (fb) {
      lireFirebase().then(function (c) {
        if (c) { fini(c); return; }
        /* Premier branchement : on repart du brouillon s'il existe. */
        var b = lireBrouillon();
        fini(b || contenuDeBase());
      });
    } else {
      fini(lireBrouillon() || contenuDeBase());
    }
  }

  /* ============================================================
     Départ
     ============================================================ */
  function preparerConnexion() {
    var form = $('form-connexion');
    var creation = false;

    if (fb) {
      $('champ-email').hidden = false;
      $('connexion-intro').textContent = 'Connecte-toi avec le compte administrateur créé dans Firebase.';
      $('bouton-connexion').textContent = 'Se connecter';
      $('connexion-note').textContent = 'Adresse et mot de passe : ceux du compte créé dans Authentication > Users.';
    } else if (!mdpExiste()) {
      creation = true;
      $('connexion-intro').textContent = 'Première fois : choisis un mot de passe pour cette administration.';
      $('champ-mdp2').hidden = false;
      $('bouton-connexion').textContent = 'Créer le mot de passe';
      $('connexion-note').textContent = 'Il reste sur ce téléphone. Firebase n’est pas encore branché : le contenu est gardé dans ce navigateur et publié avec contenu.js.';
    } else {
      $('connexion-intro').textContent = 'Entre ton mot de passe.';
      $('bouton-connexion').textContent = 'Entrer';
      $('connexion-note').textContent = 'Mot de passe oublié : « J’ai oublié le mot de passe » dans les réglages, une fois entré n’est pas possible — recharge la page et efface le stockage du site.';
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var mdp = $('mdp').value;

      if (fb) {
        var email = $('email').value.trim();
        if (email.indexOf('@') < 0) { msg('msg-connexion', 'Vérifie l’adresse e-mail.', true); return; }
        if (!mdp) { msg('msg-connexion', 'Mets ton mot de passe.', true); return; }
        msg('msg-connexion', 'Connexion…');
        $('bouton-connexion').disabled = true;
        connecterFirebase(email, mdp)
          .then(function () { msg('msg-connexion', ''); entrer(); })
          .catch(function (err) { msg('msg-connexion', err.message, true); })
          .then(function () { $('bouton-connexion').disabled = false; });
        return;
      }

      if (creation) {
        var m2 = $('mdp2').value;
        if (mdp.length < 6) { msg('msg-connexion', 'Six caractères minimum.', true); return; }
        if (mdp !== m2) { msg('msg-connexion', 'Les deux mots de passe ne sont pas identiques.', true); return; }
        empreinte(mdp).then(function (h) {
          try { localStorage.setItem(CLE_MDP, h); } catch (err) {}
          ouvrirSessionLocale();
          msg('msg-connexion', '');
          entrer();
        });
        return;
      }

      empreinte(mdp).then(function (h) {
        var garde = '';
        try { garde = localStorage.getItem(CLE_MDP) || ''; } catch (err) {}
        if (h === garde) { ouvrirSessionLocale(); msg('msg-connexion', ''); entrer(); }
        else { msg('msg-connexion', 'Mot de passe incorrect.', true); }
      });
    });
  }

  function brancher() {
    $('ajouter-projet').addEventListener('click', nouveauProjet);
    $('retour-projets').addEventListener('click', function () { dessinerProjets(); vue('projets'); });
    $('publier').addEventListener('click', publier);
    $('sortir').addEventListener('click', function () {
      try { sessionStorage.removeItem(CLE_SESSION); sessionStorage.removeItem('yo_admin_local'); } catch (e) {}
      etat.idToken = null; etat.contenu = null; etat.modifie = false;
      montrerConnexion();
    });
    var boutons = document.querySelectorAll('#onglets button');
    for (var i = 0; i < boutons.length; i++) {
      boutons[i].addEventListener('click', function () { vue(this.getAttribute('data-vue')); });
    }
    $('fichier-contenu').addEventListener('change', function () {
      var f = this.files && this.files[0];
      this.value = '';
      if (!f) { return; }
      var l = new FileReader();
      l.onload = function () {
        var c = lireFichierContenu(String(l.result || ''));
        if (!c) { dire('Ce fichier n’est pas un contenu.js lisible.', 'err'); return; }
        etat.contenu = c;
        touche();
        dessinerProjets(); dessinerTextes();
        dire('Contenu chargé : ' + liste(c.projets).length + ' dossier(s). Enregistre pour publier.', 'ok');
      };
      l.readAsText(f);
    });
    window.addEventListener('beforeunload', function (e) {
      if (etat.modifie) { e.preventDefault(); e.returnValue = ''; }
    });
  }

  /* ---------- init ---------- */
  brancher();
  preparerConnexion();
  if (fb ? reprendreSession() : (mdpExiste() && sessionLocaleValide())) {
    entrer();
  } else {
    montrerConnexion();
  }
  if (!fb) {
    $('connexion-note').textContent = mdpExiste()
      ? 'Le contenu est gardé dans ce navigateur. Pour le publier : Réglages > Télécharger contenu.js.'
      : 'Firebase n’est pas encore branché : le contenu sera gardé dans ce navigateur.';
  }
})();
