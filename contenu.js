/* ============================================================
   CONTENU DU SITE
   ------------------------------------------------------------
   C'est ici, et seulement ici, que s'écrivent les textes du site.
   Tu peux changer un mot, une phrase, un lien, un chemin de fichier.
   Tu ne peux pas casser la mise en page : les pages sont ailleurs.

   Règles simples :
   - entre les guillemets, tu écris ce que tu veux ; ne supprime pas
     les guillemets, les virgules, ni les accolades.
   - pour retirer un bloc d'un projet (la vidéo, le logo, le PDF),
     supprime la ligne qui commence par le nom du bloc, jusqu'à sa
     virgule finale. La page ne l'affichera plus.
   - les chemins de fichiers partent du dossier du site :
     "projets/wardmaghribi/dossier.pdf".
   ============================================================ */

window.CONTENU = {

  site: {
    nom: "yassine_oulhaj_officiel_designer_ux/ui",
    titre: "Yassine Oulhaj",
    role: "UX/UI Designer Junior · Berrechid, Maroc",
    accroche: "Je dessine et je construis des applications mobiles : l’interface, les écrans, puis l’application qui s’installe sur le téléphone. Les trois projets ci-dessous sont des applications réelles, chacune avec sa page : la problématique, le dossier de conception, la vidéo et les écrans.",

    aproposTitre: "Je dessine l’écran, puis je construis l’application.",
    apropos: [
      "Je suis Yassine Oulhaj, designer UX/UI, basé à Berrechid. Je travaille sur des applications mobiles Android, de la recherche utilisateur jusqu’au fichier qui s’installe sur le téléphone : les entretiens, les personas, les parcours, les wireframes, la charte, le design system, puis le code.",
      "Les trois projets de ce site suivent la même méthode. Chacun a sa problématique, son dossier de conception, ses écrans et son application : vous pouvez ouvrir le dossier, lire le raisonnement et essayer l’application."
    ],

    contactTitre: "Parlons de votre projet.",
    contactIntro: "Une application, un site, des écrans à dessiner : dites-moi ce que vous voulez. Laissez votre nom et votre numéro, je vous réponds directement.",
    whatsapp: "https://wa.me/212642695329",
    whatsappTexte: "+212 642 695 329",
    email: "yassineoulhaj22@gmail.com",
    ville: "Berrechid, Maroc",
    pied: "© 2026 · Berrechid, Maroc"
  },

  projets: [

    /* ---------------------------------------------- 3itterMaghribi */
    {
      id: "3ittermaghribi",
      nom: "3itterMaghribi",
      role: "Parfumerie marocaine · application Android, version 1.9.18",
      icone: "projets/3ittermaghribi/icone.png",
      visuel: "projets/3ittermaghribi/ecrans-hd/01.webp",
      visuelAlt: "Écran de recherche de 3itterMaghribi : filtres par famille olfactive et parfums avec leurs prix.",
      tuileRole: "Parfumerie · Android",

      probleme: "Comment permettre à un acheteur de commander un parfum auprès d’un vendeur qu’il ne connaît pas, sans renoncer à sentir, à négocier et à payer à la livraison ?",
      intro: "Le parfum se vend encore, au Maroc, dans une boutique de quartier, par un vendeur qui connaît ses clients. Les enseignes internationales ont leur site ; les petits vendeurs travaillent sur Instagram et WhatsApp, une story, une photo, un prix en message privé. L’acheteur, lui, ne sait ni où se trouve la boutique, ni si le flacon est disponible, ni quand il sera livré. 3itterMaghribi donne au vendeur une vitrine crédible et à l’acheteur du même quartier la possibilité de réserver un parfum en trois gestes. L’application ne vend pas : elle met en relation, prend la réservation et suit la commande jusqu’à la remise.",

      lien: {
        url: "https://yassineoulhaj22-stack.github.io/3itter-page/app.html",
        texte: "Essayer l’application"
      },

      pdf: {
        fichier: "projets/3ittermaghribi/dossier.pdf",
        titre: "Le dossier de conception",
        note: "55 pages, décembre 2026. La recherche qualitative et quantitative, les personas, la carte d’empathie, les user stories, le scénario d’usage, le benchmark, la synthèse chiffrée, la priorisation MoSCoW, le user flow, l’arborescence, les wireframes basse et haute fidélité, la charte, le design system et l’accessibilité WCAG.",
        bouton: "Dossier UX/UI, 55 pages (PDF)"
      },

      video: {
        fichier: "projets/3ittermaghribi/video-16x9.mp4",
        affiche: "projets/3ittermaghribi/video-16x9-affiche.jpg",
        note: "Présentation de l’application, format horizontal, avec sa version verticale pour le téléphone.",
        verticale: "projets/3ittermaghribi/video-9x16.mp4"
      },

      ecrans: [
        { fichier: "projets/3ittermaghribi/ecrans-hd/01.webp", alt: "Recherche : champ de recherche, filtres par famille olfactive et parfums avec leurs prix en dirhams." },
        { fichier: "projets/3ittermaghribi/ecrans-hd/02.webp", alt: "Connexion : e-mail, mot de passe, case « Rester connecté » et bouton « Se connecter »." },
        { fichier: "projets/3ittermaghribi/ecrans-hd/03.webp", alt: "Mot de passe oublié : champ e-mail et bouton « Envoyer le lien »." }
      ],

      logo: {
        fichier: "projets/3ittermaghribi/logo.png",
        titre: "Le logo",
        texte: "Le signe de la marque, sur fond clair. Le même fichier sert d’icône à l’application sur le téléphone."
      }
    },

    /* --------------------------------------------------- Nexa Bank */
    {
      id: "nexa-bank",
      nom: "Nexa Bank",
      role: "Banque en ligne · application Android et version web",
      icone: "projets/nexa-bank/icone.png",
      visuel: "projets/nexa-bank/ecrans-hd/01.webp",
      visuelAlt: "Écran d’accueil de Nexa Bank : solde, carte bancaire et dernières opérations.",
      tuileRole: "Banque en ligne · Android et web",

      probleme: "Comment donner à un client l’accès complet à son compte, solde, carte, virements, RIB et reçus, depuis son téléphone, sans jamais laisser une donnée sensible à l’écran ?",
      intro: "Une application bancaire complète : ouverture par un code à quatre chiffres ou l’empreinte, solde et carte au même endroit, virements, paiement de factures, recharge téléphonique, plafonds et gel de carte, reçus téléchargeables et RIB marocain à 24 chiffres. Les sommes sensibles se masquent d’un geste. La version web reprend l’application telle quelle, en arabe et en anglais.",

      lien: {
        url: "https://yassineoulhaj22-stack.github.io/nexa-banking/",
        texte: "Essayer l’application"
      },

      pdf: {
        fichier: "projets/nexa-bank/charte-graphique.pdf",
        titre: "La charte graphique",
        note: "14 pages, décembre 2026. La maison et ses deux noms, la marque, la construction du symbole, la zone de protection, les déclinaisons, les usages interdits, la palette, la typographie, l’icône et l’en-tête, les composants, la carte et ses états, puis les écrans de l’application. Ce projet n’a pas encore de dossier UX/UI.",
        bouton: "Charte graphique, 14 pages (PDF)"
      },

      video: {
        fichier: "projets/nexa-bank/video-16x9.mp4",
        affiche: "projets/nexa-bank/video-16x9-affiche.jpg",
        note: "Présentation de l’application, format horizontal."
      },

      ecrans: [
        { fichier: "projets/nexa-bank/ecrans-hd/01.webp", alt: "Accueil : solde, carte bancaire, quatre actions rapides et dernières opérations." },
        { fichier: "projets/nexa-bank/ecrans-hd/02.webp", alt: "Mes cartes : la carte en grand, gel, plafonds, détails et recharge, puis la dépense du mois." },
        { fichier: "projets/nexa-bank/ecrans-hd/03.webp", alt: "Analyses : dépenses des six derniers mois, moyenne mensuelle et répartition par catégorie." }
      ],

      logo: {
        fichier: "projets/nexa-bank/icone.png",
        titre: "L’icône",
        texte: "Le symbole N, blanc sur le vert de la marque. Il sert d’icône sur le téléphone, d’en-tête dans l’application et de marque sur les reçus."
      }
    },

    /* ---------------------------------------------- WardMaghribi */
    {
      id: "wardmaghribi",
      nom: "WardMaghribi",
      role: "Fleuristes marocains · application Android, version 4.2.0",
      icone: "projets/wardmaghribi/icone.png",
      visuel: "projets/wardmaghribi/ecrans-hd/02.webp",
      visuelAlt: "Page d’une boutique WardMaghribi : bouquets, prix et commande.",
      tuileRole: "Fleuriste · Android",

      probleme: "Comment permettre à un fleuriste de quartier de vendre en ligne sans catalogue, sans site et sans compétence technique, tout en donnant à l’acheteur un prix clair et une livraison dont il connaît l’heure ?",
      intro: "WardMaghribi relie les fleuristes marocains et leurs clients : le fleuriste tient sa boutique et reçoit ses commandes, le client commande un bouquet ou réserve un retrait, et un code à six caractères suffit pour retrouver une boutique. L’acheteur choisit un bouquet et sa taille, la livraison à 25 DH ou le retrait gratuit, et paie à la réception.",

      attente: {
        texte: "Bientôt en ligne",
        note: "L’application n’est pas encore publiée : le lien pour l’essayer sera ajouté ici dès sa mise en ligne."
      },

      pdf: {
        fichier: "projets/wardmaghribi/dossier.pdf",
        titre: "Le dossier de conception",
        note: "45 pages, décembre 2026. La recherche, les personas, la carte d’empathie, les user stories, le scénario d’usage, le benchmark, le user flow, l’arborescence, les wireframes basse et haute fidélité, la charte, le design system et l’accessibilité.",
        bouton: "Dossier UX/UI, 45 pages (PDF)"
      },

      ecrans: [
        { fichier: "projets/wardmaghribi/ecrans-hd/01.webp", alt: "Accueil acheteur : les deux portes Boutique et Chez lui, les filtres, la recherche et les bouquets du moment." },
        { fichier: "projets/wardmaghribi/ecrans-hd/02.webp", alt: "Page d’une boutique : nom, adresse, note et ses bouquets avec leurs prix en dirhams." },
        { fichier: "projets/wardmaghribi/ecrans-hd/03.webp", alt: "Tableau de bord du vendeur : recette et commandes du jour, code boutique et derniers bouquets." }
      ],

      logo: {
        fichier: "projets/wardmaghribi/icone.png",
        titre: "L’icône",
        texte: "Le signe de la marque, sur fond clair. Le même fichier sert d’icône à l’application sur le téléphone."
      }
    }

  ]
};
