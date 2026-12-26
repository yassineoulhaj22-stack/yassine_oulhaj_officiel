/* ============================================================
   CONTENU DU SITE
   ------------------------------------------------------------
   C'est ici, et seulement ici, que s'écrivent les textes du site
   et les projets. Le site démarre vide : c'est l'administration
   (admin.html) qui remplit ce fichier.

   Deux façons de le remplir :
   1. depuis admin.html : tu ajoutes tes projets, puis tu cliques
      sur « Télécharger contenu.js » et tu déposes le fichier ici,
      à la place de celui-ci.
   2. à la main : tu peux écrire directement entre les guillemets.

   Règles simples :
   - ne supprime pas les guillemets, les virgules, ni les accolades.
   - les chemins de fichiers partent du dossier du site :
     "3ittermaghribi/ecrans-hd/01.webp".
   - un projet vide (aucun projet dans la liste) n'est pas une
     erreur : le site affiche alors une page calme, sans cadre vide.
   ============================================================ */

window.CONTENU = {

  version: 1,

  site: {
    nom: "yassine_oulhaj_officiel",
    titre: "Yassine Oulhaj",
    role: "UX/UI Designer Junior · Berrechid, Maroc",
    accueilIntro: "Touche une icône pour ouvrir un dossier.",

    aproposTitre: "Je dessine l’écran, puis je construis l’application.",
    aproposSousTitre: "Du bac à aujourd’hui : les études, les applications, la méthode.",
    apropos: [
      "Je m’appelle Yassine Oulhaj. Je vis à Berrechid, à une heure de Casablanca, et je suis designer UX/UI. Mon travail, c’est de prendre une idée encore floue — un vendeur de parfums qui travaille sur WhatsApp, une banque qui veut rassurer ses clients — et d’en faire une application qu’on comprend en la regardant.",
      "Après le bac, je suis entré à CMC Rabat, en spécialité UX design. J’y suis en deuxième année. C’est là que j’ai appris à faire les choses dans l’ordre : la recherche d’abord, les entretiens, les personas, puis les parcours, les wireframes, la charte, le design system, et seulement à la fin les écrans en haute fidélité. Avant, je dessinais de jolis écrans sans toujours savoir pourquoi ils étaient comme ça.",
      "Aujourd’hui, je dessine et je construis. Les applications de ce site, je les ai pensées, dessinées, puis codées : 3itterMaghribi pour les parfums, Nexa Bank pour les comptes et les virements, WardMaghribi pour les fleurs. Ce ne sont pas des maquettes posées dans un dossier : elles s’installent, elles s’ouvrent, elles fonctionnent.",
      "Je travaille seul, avec une méthode de studio. Chaque projet commence par une question : qu’est-ce qui bloque, exactement ? Ensuite viennent la recherche, les personas, la carte d’empathie, les user stories, le scénario d’usage, un benchmark, une priorisation, un user flow, une arborescence, des wireframes, la charte, le design system et l’accessibilité. Le dossier de 55 pages de 3itterMaghribi, c’est ce chemin, écrit noir sur blanc, pas une décoration.",
      "En mars 2027, je fais un stage. C’est pour ça que ce site existe : pour qu’un recruteur, un maître de stage ou un client puisse ouvrir un dossier, lire le raisonnement, voir les écrans et essayer l’application, sans que j’aie à tout réexpliquer au téléphone."
    ],

    projetsTitre: "Les projets",
    projetsIntro: "Ouvrez un projet : il commence par sa problématique, puis vient le dossier, la vidéo, les écrans et le logo.",

    contactTitre: "Parlons de votre projet.",
    contactIntro: "Une application, un site, des écrans à dessiner : dites-moi ce que vous voulez. Laissez votre nom et votre numéro, je vous réponds directement.",
    whatsapp: "https://wa.me/212642695329",
    whatsappTexte: "+212 642 695 329",
    email: "yassineoulhaj22@gmail.com",
    ville: "Berrechid, Maroc",
    pied: "© 2026 · Berrechid, Maroc",

    /* La page Tarifs. Tout se modifie dans l’administration, onglet Tarifs. */
    tarifs: {
      titre: "Ce que je fais, et combien ça coûte.",
      intro: "Des prix affichés, pas de devis à rallonge : vous voyez ce que vous achetez et ce que ça coûte. Le code et les fichiers sources vous appartiennent, et vous pouvez tout reprendre avec quelqu’un d’autre si vous le voulez.",

      uniteTitre: "À l’unité",
      prestations: [
        {
          nom: "Identité visuelle et logo",
          texte: "Le symbole, le nom, les déclinaisons en noir, blanc et couleur, les fichiers sources et une mini-charte de 10 pages.",
          prix: "1 200 DH"
        },
        {
          nom: "Maquettes UX/UI",
          texte: "La recherche, le parcours, les wireframes, puis les écrans en haute fidélité et le prototype cliquable, avec le design system.",
          prix: "2 500 DH"
        },
        {
          nom: "Site web",
          texte: "Un site vitrine jusqu’à 5 pages : responsive, rapide, accessible, mis en ligne. Sans abonnement et sans constructeur imposé.",
          prix: "2 900 DH"
        },
        {
          nom: "Application Android",
          texte: "L’application en APK, installable sans Play Store, avec ses écrans, sa base de données et son administration quand il en faut une.",
          prix: "5 500 DH"
        },
        {
          nom: "Vidéo publicitaire",
          texte: "30 secondes en motion design, en 16:9 pour le web et en 9:16 pour le téléphone, avec la voix et les sous-titres.",
          prix: "1 500 DH"
        },
        {
          nom: "Dossier de conception",
          texte: "Le raisonnement écrit : recherche, personas, parcours, wireframes, charte, accessibilité. Le document qu’on montre à un jury ou à un client.",
          prix: "900 DH"
        }
      ],

      packsTitre: "Deux formules",
      packsIntro: "Les mêmes étapes, regroupées. Chaque pack coûte moins cher que ses prestations prises séparément.",
      packs: [
        {
          nom: "Pack étudiant / stagiaire",
          pour: "Pour un étudiant ou un jeune qui se lance : budget serré, l’essentiel pour exister en ligne et se présenter.",
          contient: [
            "Logo et identité simple, avec les fichiers sources",
            "Une page web personnelle, responsive",
            "Mise en ligne et QR code",
            "Deux allers-retours de correction"
          ],
          prix: "2 500 DH",
          delai: "10 jours",
          note: "",
          phare: false
        },
        {
          nom: "Pack standard",
          pour: "Pour un commerçant ou une petite entreprise : la formule complète, du logo à la vidéo.",
          contient: [
            "Identité visuelle complète et mini-charte",
            "Maquettes UX/UI des écrans clés",
            "Site vitrine jusqu’à 5 pages, mis en ligne",
            "Vidéo publicitaire de 30 secondes, 16:9 et 9:16",
            "Dossier de conception",
            "Application Android en option, +5 500 DH"
          ],
          prix: "7 900 DH",
          delai: "3 semaines",
          note: "Pris séparément, les mêmes prestations font 9 000 DH.",
          phare: true
        }
      ],
      packsNote: "Les prix sont en dirhams. Le nom de domaine et un éventuel hébergement payant restent à votre nom et à vos frais.",

      marcheTitre: "Le marché, à côté",
      marcheIntro: "Ce que facturent les agences et les freelances marocains, et mon prix pour la même chose.",
      marcheEntetes: ["Prestation", "Agence au Maroc", "Freelance installé", "Moi"],
      marche: [
        {
          poste: "Logo et identité visuelle",
          agence: "2 890 – 4 500 DH",
          freelance: "890 – 1 490 DH",
          moi: "1 200 DH"
        },
        {
          poste: "Maquettes UX/UI d’une application",
          agence: "6 000 – 18 000 DH",
          freelance: "dès 4 000 DH",
          moi: "2 500 DH"
        },
        {
          poste: "Site vitrine, 5 pages",
          agence: "6 000 – 25 000 DH",
          freelance: "2 000 – 5 000 DH",
          moi: "2 900 DH"
        },
        {
          poste: "Application mobile, première version",
          agence: "10 000 – 250 000 DH",
          freelance: "sur devis",
          moi: "5 500 DH"
        },
        {
          poste: "Vidéo publicitaire, 30 secondes",
          agence: "15 000 – 50 000 DH",
          freelance: "3 000 – 8 000 DH",
          moi: "1 500 DH"
        }
      ],
      marcheNote: "Fourchettes relevées en décembre 2026 sur les grilles tarifaires que publient des agences, des studios et des freelances marocains. Ce sont des repères, pas des devis : chaque projet a son périmètre, et c’est le périmètre qui fait le prix.",

      pourquoiTitre: "Pourquoi je suis moins cher",
      pourquoi: "Je suis en deuxième année à CMC Rabat, en spécialité UX design, et je construis mon portfolio. Je facture donc au prix d’un jeune designer, pas d’une agence : pas de bureau, pas de commercial, pas de chef de projet entre vous et moi. Ce que vous payez moins cher, c’est l’ancienneté, pas le travail : les mêmes étapes, le même dossier, le même code, et c’est moi qui réponds. En échange, je demande deux choses : un périmètre clair au départ, et le droit de montrer le projet dans mon portfolio une fois qu’il est en ligne.",

      ctaTitre: "Un projet, ou juste une question sur un prix ?",
      ctaTexte: "Dites-moi ce que vous voulez faire. Je réponds avec un prix et un délai, ou je dis franchement que ce n’est pas pour moi.",
      ctaBouton: "Demander un devis",

      /* La grille de prix envoyée depuis l'administration (un PDF ou des
         images). Chaque fichier : { url, type: "pdf" | "image", pages,
         legende, livrable }. */
      grilleTitre: "La grille, en images",
      grilleNote: "La même grille que dans le dossier, à consulter ou à enregistrer.",
      grilleFichiers: []
    },

    /* Page d'entrée, avant le site (une fois par visite). */
    introMot: "Bienvenue",
    introSousTitre: "Je dessine et je construis des applications mobiles. Voici mes projets, leurs dossiers et leurs écrans.",
    introDuree: 4,

    /* Écran affiché dans la scène 3D de l'accueil.
       Vide = le site prend l'écran du premier projet.
       Aucun projet et aucun écran = le monogramme seul. */
    heroVisuel: "",

    /* Les trois chiffres sous l'accueil, calculés tout seuls. */
    montrerChiffres: true
  },

  projets: []

};
