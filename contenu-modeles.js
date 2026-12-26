/* ============================================================
   LES TROIS PROJETS DÉJÀ EN LIGNE
   ------------------------------------------------------------
   Ce fichier n'est pas lu par le site : il sert seulement au
   bouton « Importer mes trois projets actuels » de
   l'administration. Rien ne se perd : les trois projets sont
   gardés ici, en entier, et reviennent en un clic.

   Les chemins sont ceux du dépôt (les dossiers 3ittermaghribi,
   nexa-bank et wardmaghribi à la racine du site).
   ============================================================ */

window.CONTENU_MODELES = {

  projets: [

    /* ---------------------------------------------- 3itterMaghribi */
    {
      id: "3ittermaghribi",
      type: "application",
      nom: "3itterMaghribi",
      role: "Parfumerie marocaine · application Android, version 1.9.18",
      tuileRole: "Parfumerie · Android",
      icone: "3ittermaghribi/icone.png",
      visuel: "3ittermaghribi/ecrans-hd/01.webp",
      visuelAlt: "Écran de recherche de 3itterMaghribi : filtres par famille olfactive et parfums avec leurs prix.",

      probleme: "Comment permettre à un acheteur de commander un parfum auprès d’un vendeur qu’il ne connaît pas, sans renoncer à sentir, à négocier et à payer à la livraison ?",
      intro: "Le parfum se vend encore, au Maroc, dans une boutique de quartier, par un vendeur qui connaît ses clients. Les enseignes internationales ont leur site ; les petits vendeurs travaillent sur Instagram et WhatsApp, une story, une photo, un prix en message privé. L’acheteur, lui, ne sait ni où se trouve la boutique, ni si le flacon est disponible, ni quand il sera livré. 3itterMaghribi donne au vendeur une vitrine crédible et à l’acheteur du même quartier la possibilité de réserver un parfum en trois gestes. L’application ne vend pas : elle met en relation, prend la réservation et suit la commande jusqu’à la remise.",

      blocs: [],

      apk: { url: "", texte: "" },

      lien: {
        url: "https://yassineoulhaj22-stack.github.io/3itter-page/app.html",
        texte: "Essayer l’application"
      },

      pdf: {
        fichier: "3ittermaghribi/dossier.pdf",
        titre: "Le dossier de conception",
        note: "55 pages, décembre 2026. La recherche qualitative et quantitative, les personas, la carte d’empathie, les user stories, le scénario d’usage, le benchmark, la synthèse chiffrée, la priorisation MoSCoW, le user flow, l’arborescence, les wireframes basse et haute fidélité, la charte, le design system et l’accessibilité WCAG.",
        bouton: "Dossier UX/UI, 55 pages (PDF)"
      },

      video: {
        fichier: "3ittermaghribi/video-16x9.mp4",
        affiche: "3ittermaghribi/video-16x9-affiche.jpg",
        note: "Présentation de l’application, format horizontal, avec sa version verticale pour le téléphone.",
        verticale: "3ittermaghribi/video-9x16.mp4"
      },

      ecrans: [
        { fichier: "3ittermaghribi/ecrans-hd/01.webp", legende: "Recherche : champ de recherche, filtres par famille olfactive et parfums avec leurs prix en dirhams." },
        { fichier: "3ittermaghribi/ecrans-hd/02.webp", legende: "Connexion : e-mail, mot de passe, case « Rester connecté » et bouton « Se connecter »." },
        { fichier: "3ittermaghribi/ecrans-hd/03.webp", legende: "Mot de passe oublié : champ e-mail et bouton « Envoyer le lien »." }
      ],

      logo: {
        fichier: "3ittermaghribi/logo.png",
        titre: "Le logo",
        texte: "Le signe de la marque, sur fond clair. Le même fichier sert d’icône à l’application sur le téléphone."
      }
    },

    /* --------------------------------------------------- Nexa Bank */
    {
      id: "nexa-bank",
      type: "application",
      nom: "Nexa Bank",
      role: "Banque en ligne · application Android et version web",
      tuileRole: "Banque en ligne · Android et web",
      icone: "nexa-bank/icone.png",
      visuel: "nexa-bank/ecrans-hd/01.webp",
      visuelAlt: "Écran d’accueil de Nexa Bank : solde, carte bancaire et dernières opérations.",

      probleme: "Comment donner à un client l’accès complet à son compte, solde, carte, virements, RIB et reçus, depuis son téléphone, sans jamais laisser une donnée sensible à l’écran ?",
      intro: "Une application bancaire complète : ouverture par un code à quatre chiffres ou l’empreinte, solde et carte au même endroit, virements, paiement de factures, recharge téléphonique, plafonds et gel de carte, reçus téléchargeables et RIB marocain à 24 chiffres. Les sommes sensibles se masquent d’un geste. La version web reprend l’application telle quelle, en arabe et en anglais.",

      blocs: [],

      apk: { url: "", texte: "" },

      lien: {
        url: "https://yassineoulhaj22-stack.github.io/nexa-banking/",
        texte: "Essayer l’application"
      },

      pdf: {
        fichier: "nexa-bank/charte-graphique.pdf",
        titre: "La charte graphique",
        note: "14 pages, décembre 2026. La maison et ses deux noms, la marque, la construction du symbole, la zone de protection, les déclinaisons, les usages interdits, la palette, la typographie, l’icône et l’en-tête, les composants, la carte et ses états, puis les écrans de l’application. Ce projet n’a pas encore de dossier UX/UI.",
        bouton: "Charte graphique, 14 pages (PDF)"
      },

      video: {
        fichier: "nexa-bank/video-16x9.mp4",
        affiche: "nexa-bank/video-16x9-affiche.jpg",
        note: "Présentation de l’application, format horizontal."
      },

      ecrans: [
        { fichier: "nexa-bank/ecrans-hd/01.webp", legende: "Accueil : solde, carte bancaire, quatre actions rapides et dernières opérations." },
        { fichier: "nexa-bank/ecrans-hd/02.webp", legende: "Mes cartes : la carte en grand, gel, plafonds, détails et recharge, puis la dépense du mois." },
        { fichier: "nexa-bank/ecrans-hd/03.webp", legende: "Analyses : dépenses des six derniers mois, moyenne mensuelle et répartition par catégorie." }
      ],

      logo: {
        fichier: "nexa-bank/icone.png",
        titre: "L’icône",
        texte: "Le symbole N, blanc sur le vert de la marque. Il sert d’icône sur le téléphone, d’en-tête dans l’application et de marque sur les reçus."
      }
    },

    /* ---------------------------------------------- WardMaghribi */
    {
      id: "wardmaghribi",
      type: "application",
      nom: "WardMaghribi",
      role: "Fleuristes marocains · application Android, version 4.2.0",
      tuileRole: "Fleuriste · Android",
      icone: "wardmaghribi/icone.png",
      visuel: "wardmaghribi/ecrans-hd/02.webp",
      visuelAlt: "Page d’une boutique WardMaghribi : bouquets, prix et commande.",

      probleme: "Comment permettre à un fleuriste de quartier de vendre en ligne sans catalogue, sans site et sans compétence technique, tout en donnant à l’acheteur un prix clair et une livraison dont il connaît l’heure ?",
      intro: "WardMaghribi relie les fleuristes marocains et leurs clients : le fleuriste tient sa boutique et reçoit ses commandes, le client commande un bouquet ou réserve un retrait, et un code à six caractères suffit pour retrouver une boutique. L’acheteur choisit un bouquet et sa taille, la livraison à 25 DH ou le retrait gratuit, et paie à la réception.",

      blocs: [],

      attente: {
        texte: "Bientôt en ligne",
        note: "L’application n’est pas encore publiée : le lien pour l’essayer sera ajouté ici dès sa mise en ligne."
      },

      apk: { url: "", texte: "" },

      pdf: {
        fichier: "wardmaghribi/dossier.pdf",
        titre: "Le dossier de conception",
        note: "45 pages, décembre 2026. La recherche, les personas, la carte d’empathie, les user stories, le scénario d’usage, le benchmark, le user flow, l’arborescence, les wireframes basse et haute fidélité, la charte, le design system et l’accessibilité.",
        bouton: "Dossier UX/UI, 45 pages (PDF)"
      },

      ecrans: [
        { fichier: "wardmaghribi/ecrans-hd/01.webp", legende: "Accueil acheteur : les deux portes Boutique et Chez lui, les filtres, la recherche et les bouquets du moment." },
        { fichier: "wardmaghribi/ecrans-hd/02.webp", legende: "Page d’une boutique : nom, adresse, note et ses bouquets avec leurs prix en dirhams." },
        { fichier: "wardmaghribi/ecrans-hd/03.webp", legende: "Tableau de bord du vendeur : recette et commandes du jour, code boutique et derniers bouquets." }
      ],

      logo: {
        fichier: "wardmaghribi/icone.png",
        titre: "L’icône",
        texte: "Le signe de la marque, sur fond clair. Le même fichier sert d’icône à l’application sur le téléphone."
      }
    }

  ]
};
