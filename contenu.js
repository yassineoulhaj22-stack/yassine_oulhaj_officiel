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
    accroche: "Je dessine et je construis des applications mobiles : l’interface, les écrans, puis l’application qui s’installe sur le téléphone. Chaque projet a sa page : la problématique, le dossier de conception, la vidéo et les écrans.",

    aproposTitre: "Je dessine l’écran, puis je construis l’application.",
    apropos: [
      "Je suis Yassine Oulhaj, designer UX/UI, basé à Berrechid. Je travaille sur des applications mobiles Android, de la recherche utilisateur jusqu’au fichier qui s’installe sur le téléphone : les entretiens, les personas, les parcours, les wireframes, la charte, le design system, puis le code.",
      "Chaque projet de ce site suit la même méthode : sa problématique, son dossier de conception, ses écrans et son application. Vous pouvez ouvrir le dossier, lire le raisonnement et essayer l’application."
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
