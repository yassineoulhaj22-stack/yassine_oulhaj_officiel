/* ============================================================
   Administration du site
   ------------------------------------------------------------
   Connexion avec un seul compte (celui créé dans Firebase).
   Trois vues : tableau de bord (visites + graphique),
   modifications du site (projets, demandes), profil (sécurité).
   Cette page n'est jamais liée depuis le site public.
   ============================================================ */
(function () {
  'use strict';

  var cfg = window.FIREBASE_CONFIG || {};
  var $ = function (id) { return document.getElementById(id); };
  var etat = { idToken: null, uid: null, email: null, contenu: null, docs: null, periode: 30 };

  function configure() {
    return !!(cfg.projectId && cfg.apiKey &&
      cfg.projectId.indexOf('REMPLACER') !== 0 && cfg.apiKey.indexOf('REMPLACER') !== 0);
  }
  function base() {
    return 'https://firestore.googleapis.com/v1/projects/' + encodeURIComponent(cfg.projectId) +
      '/databases/(default)/documents/';
  }
  function auth() { return { Authorization: 'Bearer ' + etat.idToken }; }
  function aujourdhui() { return cleJour(new Date()); }
  function cleJour(d) {
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function valeurs(doc) {
    var f = (doc && doc.fields) || {}, o = {};
    Object.keys(f).forEach(function (k) {
      var v = f[k];
      o[k] = v.stringValue !== undefined ? v.stringValue
        : v.integerValue !== undefined ? Number(v.integerValue)
        : v.booleanValue !== undefined ? v.booleanValue
        : v.timestampValue !== undefined ? v.timestampValue : null;
    });
    return o;
  }
  function dire(id, texte, erreur) {
    var n = $(id);
    if (!n) { return; }
    n.textContent = texte || '';
    n.className = 'msg' + (erreur ? ' msg--err' : '');
  }
  function nomPage(p) {
    if (p === 'accueil') { return 'Accueil'; }
    if (p.indexOf('projet:') === 0) {
      var id = p.slice(7), liste = (window.CONTENU && window.CONTENU.projets) || [];
      for (var i = 0; i < liste.length; i++) {
        if (liste[i].id === id) { return 'Projet : ' + liste[i].nom; }
      }
      return 'Projet : ' + id;
    }
    return p;
  }
  function deconnexion() {
    try { sessionStorage.removeItem('yo_admin'); } catch (e) {}
    etat.idToken = null; etat.uid = null; etat.email = null; etat.docs = null;
    $('ecran-app').classList.add('cache');
    $('ecran-connexion').classList.remove('cache');
    $('qui').textContent = '';
    $('sortir').classList.add('cache');
  }

  /* ---------------- connexion ---------------- */
  function messageErreur(d) {
    var c = (d && d.error && d.error.message) || '';
    if (c.indexOf('INVALID_LOGIN_CREDENTIALS') >= 0 || c.indexOf('EMAIL_NOT_FOUND') >= 0 ||
        c.indexOf('INVALID_PASSWORD') >= 0) { return 'Adresse ou mot de passe incorrect.'; }
    if (c.indexOf('TOO_MANY_ATTEMPTS') >= 0) { return 'Trop d\'essais. Réessaie dans quelques minutes.'; }
    if (c.indexOf('USER_DISABLED') >= 0) { return 'Ce compte est désactivé.'; }
    if (c.indexOf('OPERATION_NOT_ALLOWED') >= 0) { return 'La connexion e-mail / mot de passe n\'est pas activée dans Firebase (Authentication > Sign-in method).'; }
    if (c.indexOf('API key') >= 0) { return 'La clé API de firebase-config.js est refusée. Vérifie-la dans Firebase.'; }
    return 'Connexion impossible. ' + c;
  }

  function connecter(email, mdp) {
    dire('msg-connexion', 'Connexion…');
    return fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=' + encodeURIComponent(cfg.apiKey), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email, password: mdp, returnSecureToken: true })
    }).then(function (r) {
      return r.json().then(function (d) { return { ok: r.ok, d: d }; });
    }).then(function (res) {
      if (!res.ok) { throw new Error(messageErreur(res.d)); }
      etat.idToken = res.d.idToken; etat.uid = res.d.localId; etat.email = res.d.email;
      try {
        sessionStorage.setItem('yo_admin', JSON.stringify({ idToken: etat.idToken, uid: etat.uid, email: etat.email }));
      } catch (e) {}
      entrer();
    });
  }

  function entrer() {
    $('ecran-connexion').classList.add('cache');
    $('ecran-app').classList.remove('cache');
    $('qui').textContent = etat.email || '';
    $('sortir').classList.remove('cache');
    vue('bord');
  }

  /* ---------------- visites ---------------- */
  function lireVisites() {
    var docs = [], jeton = null;
    function page() {
      var url = base() + 'visites?pageSize=300&orderBy=ts%20desc&key=' + encodeURIComponent(cfg.apiKey) +
        (jeton ? '&pageToken=' + encodeURIComponent(jeton) : '');
      return fetch(url, { headers: auth() }).then(function (r) {
        if (r.status === 401 || r.status === 403) { throw new Error('session'); }
        if (!r.ok) { throw new Error('Lecture des visites impossible (' + r.status + '). Les règles Firestore sont-elles publiées ?'); }
        return r.json();
      }).then(function (d) {
        (d.documents || []).forEach(function (x) { docs.push(valeurs(x)); });
        jeton = d.nextPageToken;
        if (jeton && docs.length < 6000) { return page(); }
      });
    }
    return page().then(function () { return docs; });
  }

  function bord() {
    dire('msg-bord', 'Lecture des visites…');
    lireVisites().then(function (docs) {
      var jour = aujourdhui();
      var vusTotal = {}, vusJour = {};
      var oJour = 0, pages = {};
      docs.forEach(function (v) {
        var p = v.page || 'accueil';
        pages[p] = pages[p] || { jour: 0, total: 0 };
        pages[p].total++;
        vusTotal[v.vid] = 1;
        if (v.jour === jour) { oJour++; vusJour[v.vid] = 1; pages[p].jour++; }
      });
      $('o-jour').textContent = oJour.toLocaleString('fr-FR');
      $('v-jour').textContent = Object.keys(vusJour).length.toLocaleString('fr-FR');
      $('o-total').textContent = docs.length.toLocaleString('fr-FR');
      $('v-total').textContent = Object.keys(vusTotal).length.toLocaleString('fr-FR');

      var corps = $('pages');
      corps.innerHTML = '';
      Object.keys(pages).sort(function (a, b) { return pages[b].total - pages[a].total; }).forEach(function (p) {
        var tr = document.createElement('tr');
        [nomPage(p), pages[p].jour, pages[p].total].forEach(function (t) {
          var td = document.createElement('td'); td.textContent = String(t); tr.appendChild(td);
        });
        corps.appendChild(tr);
      });

      etat.docs = docs;
      dessinerGraphe();
      dire('msg-bord', '');
    }).catch(function (e) {
      if (e.message === 'session') { deconnexion(); dire('msg-connexion', 'Session expirée : reconnecte-toi.', true); return; }
      dire('msg-bord', e.message, true);
    });
  }

  /* ---------------- graphique ---------------- */
  function jours(n) {
    var out = [], base2 = new Date();
    base2.setHours(12, 0, 0, 0);
    for (var i = n - 1; i >= 0; i--) {
      var d = new Date(base2.getTime() - i * 86400000);
      out.push({ cle: cleJour(d), d: d });
    }
    return out;
  }
  function etiquette(d) {
    return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2);
  }

  function dessinerGraphe() {
    var zone = $('graphe');
    if (!zone) { return; }
    var docs = etat.docs || [];
    var n = etat.periode || 30;
    var liste = jours(n);
    var par = {};
    liste.forEach(function (x) { par[x.cle] = { o: 0, v: {} }; });
    docs.forEach(function (v) {
      if (par[v.jour]) { par[v.jour].o++; par[v.jour].v[v.vid] = 1; }
    });

    var ouvertures = liste.map(function (x) { return par[x.cle].o; });
    var visiteurs = liste.map(function (x) { return Object.keys(par[x.cle].v).length; });
    var total = 0, vus = {}, parPage = {};
    ouvertures.forEach(function (v) { total += v; });
    liste.forEach(function (x) {
      Object.keys(par[x.cle].v).forEach(function (k) { vus[k] = 1; });
    });
    docs.forEach(function (v) {
      if (par[v.jour]) { parPage[v.page || 'accueil'] = (parPage[v.page || 'accueil'] || 0) + 1; }
    });
    var top = '';
    Object.keys(parPage).forEach(function (p) { if (!top || parPage[p] > parPage[top]) { top = p; } });

    $('p-total').textContent = total.toLocaleString('fr-FR');
    $('p-visiteurs').textContent = Object.keys(vus).length.toLocaleString('fr-FR');
    $('p-page').textContent = top ? nomPage(top) : '—';

    zone.innerHTML = '';
    if (!total) {
      var vide = document.createElement('p');
      vide.className = 'vide';
      vide.textContent = docs.length
        ? 'Pas encore de visites sur ces ' + n + ' jours.'
        : 'Pas encore de visites.';
      zone.appendChild(vide);
      return;
    }

    var L = 640, H = 200, haut = 16, bas = 158;
    var max = 1;
    ouvertures.concat(visiteurs).forEach(function (v) { if (v > max) { max = v; } });
    var pas = (L - 16) / n;
    var y = function (v) { return bas - (v / max) * (bas - haut); };
    var NS = 'http://www.w3.org/2000/svg';

    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + L + ' ' + H);
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Ouvertures de page et visiteurs distincts, ' + n + ' derniers jours');
    svg.setAttribute('class', 'graphe__svg');

    [0, 0.5, 1].forEach(function (f) {
      var yy = haut + f * (bas - haut);
      var l = document.createElementNS(NS, 'line');
      l.setAttribute('x1', 8); l.setAttribute('x2', L - 8);
      l.setAttribute('y1', yy); l.setAttribute('y2', yy);
      l.setAttribute('stroke', '#2A261C'); l.setAttribute('stroke-width', '1');
      svg.appendChild(l);
      var t = document.createElementNS(NS, 'text');
      t.setAttribute('x', 8); t.setAttribute('y', yy - 5);
      t.setAttribute('fill', '#9A9384'); t.setAttribute('font-size', '10');
      t.textContent = String(Math.round(max * (1 - f)));
      svg.appendChild(t);
    });

    ouvertures.forEach(function (v, i) {
      var w = Math.max(2, pas * 0.55);
      var b = document.createElementNS(NS, 'rect');
      b.setAttribute('x', 8 + i * pas + (pas - w) / 2);
      b.setAttribute('y', y(v));
      b.setAttribute('width', w);
      b.setAttribute('height', Math.max(0, bas - y(v)));
      b.setAttribute('rx', Math.min(3, w / 2));
      b.setAttribute('fill', '#D9B26A');
      b.setAttribute('opacity', v ? '0.9' : '0');
      svg.appendChild(b);
    });

    var pts = visiteurs.map(function (v, i) { return (8 + i * pas + pas / 2) + ',' + y(v); });
    var pol = document.createElementNS(NS, 'polyline');
    pol.setAttribute('points', pts.join(' '));
    pol.setAttribute('fill', 'none');
    pol.setAttribute('stroke', '#F5F1E8');
    pol.setAttribute('stroke-width', '2');
    pol.setAttribute('stroke-linejoin', 'round');
    pol.setAttribute('stroke-linecap', 'round');
    svg.appendChild(pol);
    visiteurs.forEach(function (v, i) {
      var c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', 8 + i * pas + pas / 2);
      c.setAttribute('cy', y(v));
      c.setAttribute('r', n > 10 ? '1.7' : '3');
      c.setAttribute('fill', '#F5F1E8');
      svg.appendChild(c);
    });

    var montrer = n <= 7 ? liste.map(function (x, i) { return i; }) : [0, Math.floor(n / 2), n - 1];
    montrer.forEach(function (i) {
      var t = document.createElementNS(NS, 'text');
      t.setAttribute('x', 8 + i * pas + pas / 2);
      t.setAttribute('y', bas + 20);
      t.setAttribute('text-anchor', i === 0 ? 'start' : (i === n - 1 ? 'end' : 'middle'));
      t.setAttribute('fill', '#9A9384');
      t.setAttribute('font-size', '10');
      t.textContent = etiquette(liste[i].d);
      svg.appendChild(t);
    });

    zone.appendChild(svg);

    var leg = document.createElement('p');
    leg.className = 'legende';
    leg.innerHTML = '<span><i class="puce puce--barre"></i>Ouvertures de page</span>' +
      '<span><i class="puce puce--ligne"></i>Visiteurs distincts</span>';
    zone.appendChild(leg);
  }

  /* ---------------- projets ---------------- */
  function chargerContenu() {
    return fetch(base() + 'contenu/site?key=' + encodeURIComponent(cfg.apiKey)).then(function (r) {
      if (!r.ok) { return null; }
      return r.json().then(function (d) {
        var brut = d.fields && d.fields.json && d.fields.json.stringValue;
        if (!brut) { return null; }
        try { return JSON.parse(brut); } catch (e) { return null; }
      });
    }).catch(function () { return null; }).then(function (c) {
      if (c && c.site && c.projets) { return c; }
      if (window.CONTENU && window.CONTENU.projets) { return window.CONTENU; }
      return fetch('contenu.js').then(function (r) { return r.text(); }).then(function (t) {
        var w = {};
        new Function('window', t)(w);
        return w.CONTENU || { site: {}, projets: [] };
      });
    });
  }

  /* Chaque champ sait lire et écrire sa valeur dans le projet.
     "lien" et "attente" sont des objets dans contenu.js : on édite
     leurs textes, jamais l'objet lui-même. */
  var CHAMPS = [
    { cle: 'nom', titre: 'Nom du projet', type: 'input',
      lire: function (p) { return p.nom || ''; },
      ecrire: function (p, v) { p.nom = v; } },
    { cle: 'role', titre: 'Sous-titre (ex. Parfumerie · Android)', type: 'input',
      lire: function (p) { return p.role || ''; },
      ecrire: function (p, v) { p.role = v; } },
    { cle: 'probleme', titre: 'Problématique', type: 'textarea',
      lire: function (p) { return p.probleme || ''; },
      ecrire: function (p, v) { p.probleme = v; } },
    { cle: 'intro', titre: 'Introduction', type: 'textarea',
      lire: function (p) { return p.intro || ''; },
      ecrire: function (p, v) { p.intro = v; } },
    { cle: 'lien-url', titre: 'Lien pour essayer (vide = pas de bouton)', type: 'input',
      lire: function (p) { return (p.lien && p.lien.url) || ''; },
      ecrire: function (p, v) { p.lien = p.lien || {}; p.lien.url = v; } },
    { cle: 'lien-texte', titre: 'Texte du bouton', type: 'input',
      lire: function (p) { return (p.lien && p.lien.texte) || ''; },
      ecrire: function (p, v) { p.lien = p.lien || {}; p.lien.texte = v; } },
    { cle: 'attente-texte', titre: 'Texte affiché à la place du bouton', type: 'input',
      lire: function (p) { return (p.attente && p.attente.texte) || ''; },
      ecrire: function (p, v) { p.attente = p.attente || {}; p.attente.texte = v; } },
    { cle: 'attente-note', titre: 'Note sous le bouton (facultative)', type: 'textarea',
      lire: function (p) { return (p.attente && p.attente.note) || ''; },
      ecrire: function (p, v) { p.attente = p.attente || {}; p.attente.note = v; } }
  ];

  function ajuster(n) {
    if (!n || n.tagName !== 'TEXTAREA') { return; }
    n.style.height = 'auto';
    n.style.height = (n.scrollHeight + 2) + 'px';
  }

  function dessinerProjets() {
    var zone = $('liste-projets');
    zone.innerHTML = '';
    (etat.contenu.projets || []).forEach(function (p, i) {
      var d = document.createElement('div');
      d.className = 'proj';
      var tete = document.createElement('div');
      tete.className = 'proj__tete';
      var b = document.createElement('b'); b.textContent = p.nom || 'Projet ' + (i + 1);
      var sup = document.createElement('button');
      sup.type = 'button'; sup.className = 'btn-mini'; sup.textContent = 'Retirer';
      sup.addEventListener('click', function () {
        if (!confirm('Retirer « ' + (p.nom || 'ce projet') + ' » du site ?')) { return; }
        etat.contenu.projets.splice(i, 1);
        dessinerProjets();
      });
      tete.appendChild(b); tete.appendChild(sup);
      d.appendChild(tete);

      CHAMPS.forEach(function (c) {
        var lab = document.createElement('label');
        lab.textContent = c.titre;
        lab.setAttribute('for', 'p' + i + '-' + c.cle);
        var inp = document.createElement(c.type);
        inp.id = 'p' + i + '-' + c.cle;
        var v = c.lire(p);
        inp.value = typeof v === 'string' ? v : '';
        inp.addEventListener('input', function () {
          c.ecrire(p, inp.value);
          ajuster(inp);
        });
        d.appendChild(lab); d.appendChild(inp);
        ajuster(inp);
      });
      zone.appendChild(d);
    });

    var zones = zone.querySelectorAll('textarea');
    function relayout() {
      for (var k = 0; k < zones.length; k++) { ajuster(zones[k]); }
    }
    relayout();
    if (window.requestAnimationFrame) { requestAnimationFrame(relayout); }
    setTimeout(relayout, 300);
  }

  function vueProjets() {
    if (etat.contenu) { dessinerProjets(); return; }
    dire('msg-projets', 'Chargement…');
    chargerContenu().then(function (c) {
      etat.contenu = c;
      dessinerProjets();
      dire('msg-projets', '');
    }).catch(function (e) {
      dire('msg-projets', 'Chargement impossible : ' + e.message, true);
    });
  }

  function enregistrerProjets() {
    if (!etat.contenu) { return; }
    dire('msg-projets', 'Enregistrement…');
    fetch(base() + 'contenu/site?key=' + encodeURIComponent(cfg.apiKey) + '&updateMask.fieldPaths=json', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + etat.idToken },
      body: JSON.stringify({ fields: { json: { stringValue: JSON.stringify(etat.contenu) } } })
    }).then(function (r) {
      if (r.status === 401 || r.status === 403) { throw new Error('session'); }
      if (!r.ok) { throw new Error('Enregistrement refusé (' + r.status + '). Vérifie les règles Firestore et l\'identifiant REMPLACER-UID.'); }
      dire('msg-projets', 'Enregistré. Le site public affiche ces textes au prochain chargement.');
    }).catch(function (e) {
      if (e.message === 'session') { deconnexion(); return; }
      dire('msg-projets', e.message, true);
    });
  }

  /* ---------------- demandes ---------------- */
  function vueDemandes() {
    dire('msg-demandes', 'Chargement…');
    fetch(base() + 'demandes?pageSize=200&orderBy=creeLe%20desc&key=' + encodeURIComponent(cfg.apiKey), { headers: auth() })
      .then(function (r) {
        if (r.status === 401 || r.status === 403) { throw new Error('session'); }
        if (!r.ok) { throw new Error('Lecture impossible (' + r.status + ').'); }
        return r.json();
      }).then(function (d) {
        var zone = $('liste-demandes');
        zone.innerHTML = '';
        var docs = d.documents || [];
        if (!docs.length) { dire('msg-demandes', 'Aucune demande pour l\'instant.'); return; }
        docs.forEach(function (doc) {
          var v = valeurs(doc);
          var c = document.createElement('div');
          c.className = 'dem';
          var tete = document.createElement('div');
          tete.className = 'dem__tete';
          var g = document.createElement('span'); g.textContent = v.nom || '(sans nom)';
          var dr = document.createElement('span');
          dr.textContent = (v.creeLe ? String(v.creeLe).slice(0, 10) : '') + (v.statut === 'traite' ? ' · traité' : '');
          tete.appendChild(g); tete.appendChild(dr);
          var p = document.createElement('p'); p.textContent = v.projet || '';
          var ct = document.createElement('div');
          ct.className = 'dem__contact';
          var tel = document.createElement('a');
          tel.href = 'tel:' + String(v.telephone || '').replace(/[^0-9+]/g, '');
          tel.textContent = v.telephone || '';
          ct.appendChild(tel);
          if (v.budget) { ct.appendChild(document.createTextNode(' · budget : ' + v.budget)); }
          c.appendChild(tete); c.appendChild(p); c.appendChild(ct);
          if (v.statut !== 'traite') {
            var b = document.createElement('button');
            b.type = 'button'; b.className = 'btn-mini'; b.style.marginTop = '10px';
            b.textContent = 'Marquer traité';
            b.addEventListener('click', function () {
              var nom = doc.name.split('/').pop();
              fetch(base() + 'demandes/' + nom + '?key=' + encodeURIComponent(cfg.apiKey) + '&updateMask.fieldPaths=statut', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + etat.idToken },
                body: JSON.stringify({ fields: { statut: { stringValue: 'traite' } } })
              }).then(function (r) {
                if (!r.ok) { throw new Error('Refusé (' + r.status + ').'); }
                dr.textContent = (v.creeLe ? String(v.creeLe).slice(0, 10) : '') + ' · traité';
                b.remove();
              }).catch(function (e) { dire('msg-demandes', e.message, true); });
            });
            c.appendChild(b);
          }
          zone.appendChild(c);
        });
        dire('msg-demandes', '');
      }).catch(function (e) {
        if (e.message === 'session') { deconnexion(); return; }
        dire('msg-demandes', e.message, true);
      });
  }

  /* ---------------- profil ---------------- */
  function vueProfil() {
    $('profil-email').textContent = etat.email || '—';
  }

  function changerMotDePasse() {
    var a = $('mdp-new').value, b = $('mdp-conf').value;
    if (a.length < 8) { dire('msg-mdp', 'Huit caractères au minimum.', true); return; }
    if (a !== b) { dire('msg-mdp', 'Les deux mots de passe ne sont pas identiques.', true); return; }
    dire('msg-mdp', 'Changement en cours…');
    fetch('https://identitytoolkit.googleapis.com/v1/accounts:update?key=' + encodeURIComponent(cfg.apiKey), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: etat.idToken, password: a, returnSecureToken: true })
    }).then(function (r) {
      return r.json().then(function (d) { return { ok: r.ok, d: d }; });
    }).then(function (res) {
      if (!res.ok) {
        var c = (res.d && res.d.error && res.d.error.message) || '';
        if (c.indexOf('WEAK_PASSWORD') >= 0) { throw new Error('Mot de passe trop simple : ajoute des chiffres ou des majuscules.'); }
        if (c.indexOf('TOO_MANY_ATTEMPTS') >= 0) { throw new Error('Trop d\'essais. Réessaie dans quelques minutes.'); }
        if (c.indexOf('CREDENTIAL_TOO_OLD') >= 0) { throw new Error('Reconnecte-toi, puis change le mot de passe.'); }
        throw new Error('Changement refusé. ' + c);
      }
      if (res.d.idToken) { etat.idToken = res.d.idToken; }
      $('mdp-new').value = ''; $('mdp-conf').value = '';
      dire('msg-mdp', 'Mot de passe changé. Il sert dès la prochaine connexion.');
    }).catch(function (e) {
      dire('msg-mdp', e.message, true);
    });
  }

  /* ---------------- navigation ---------------- */
  function vue(nom) {
    ['bord', 'site', 'profil'].forEach(function (v) {
      var n = $('vue-' + v);
      if (n) { n.classList.toggle('cache', v !== nom); }
    });
    var onglets = document.querySelectorAll('.onglets button');
    for (var i = 0; i < onglets.length; i++) {
      onglets[i].setAttribute('aria-selected', onglets[i].getAttribute('data-vue') === nom ? 'true' : 'false');
    }
    if (nom === 'bord') { bord(); }
    if (nom === 'site') { vueProjets(); vueDemandes(); }
    if (nom === 'profil') { vueProfil(); }
  }

  /* ---------------- départ ---------------- */
  if (!configure()) {
    dire('msg-connexion', 'Firebase n\'est pas encore configuré : renseigne projectId et apiKey dans firebase-config.js.', true);
    $('connexion').addEventListener('submit', function (e) { e.preventDefault(); });
    return;
  }

  $('connexion').addEventListener('submit', function (e) {
    e.preventDefault();
    connecter($('email').value.trim(), $('mdp').value).catch(function (err) {
      dire('msg-connexion', err.message, true);
    });
  });
  $('sortir').addEventListener('click', deconnexion);
  $('sortir2').addEventListener('click', deconnexion);
  $('rafraichir').addEventListener('click', bord);
  $('rafraichir-demandes').addEventListener('click', vueDemandes);
  $('mdp-form').addEventListener('submit', function (e) { e.preventDefault(); changerMotDePasse(); });
  $('enregistrer').addEventListener('click', enregistrerProjets);
  $('ajouter').addEventListener('click', function () {
    if (!etat.contenu) { return; }
    etat.contenu.projets = etat.contenu.projets || [];
    etat.contenu.projets.push({
      id: 'projet-' + Date.now().toString(36),
      nom: 'Nouveau projet', role: '', probleme: '', intro: '',
      lien: {}, attente: { texte: 'Bientôt en ligne', note: '' },
      pdf: null, video: null, ecrans: [], logo: null
    });
    dessinerProjets();
    dire('msg-projets', 'Projet ajouté : remplis ses champs puis enregistre.');
  });

  var pastilles = document.querySelectorAll('[data-periode]');
  for (var p2 = 0; p2 < pastilles.length; p2++) {
    pastilles[p2].addEventListener('click', function () {
      etat.periode = Number(this.getAttribute('data-periode')) || 30;
      for (var q = 0; q < pastilles.length; q++) {
        pastilles[q].classList.toggle('actif', pastilles[q] === this);
      }
      dessinerGraphe();
    });
  }

  var onglets = document.querySelectorAll('.onglets button');
  for (var i = 0; i < onglets.length; i++) {
    onglets[i].addEventListener('click', function () { vue(this.getAttribute('data-vue')); });
  }

  try {
    var s = JSON.parse(sessionStorage.getItem('yo_admin') || 'null');
    if (s && s.idToken) { etat.idToken = s.idToken; etat.uid = s.uid; etat.email = s.email; entrer(); }
  } catch (e) {}
})();
