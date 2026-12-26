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
