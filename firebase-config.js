/* ============================================================
   Configuration Firebase — administration et contenu du site
   ------------------------------------------------------------
   Ces valeurs sont celles du projet Firebase « portolio-d8910 »
   (l'orthographe du projet est bien « portolio »).
   Ne change rien ici : ce fichier est déjà rempli.

   Ce qui l'utilise :
   - admin.html : connexion, contenu du site, demandes ;
   - le site public : lecture du contenu enregistré ;
   - le compteur de visites.

   Firebase Storage n'est PAS utilisé (il demande le plan payant) :
   les images sont des chemins dans le dépôt ou des adresses https,
   écrites à la main dans l'administration.

   La clé API n'est pas un secret : elle dit seulement « ce projet ».
   Ce qui protège la base, ce sont les règles Firestore.
   ============================================================ */
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyCZ-Ohje95zUIXvPKvUHZtDOU6vRSE3yLo",
  authDomain: "portolio-d8910.firebaseapp.com",
  projectId: "portolio-d8910",
  storageBucket: "",
  messagingSenderId: "937434645988",
  appId: "1:937434645988:web:85d1893d58eee57f6033f1",

  /* Le téléversement d'images demande Storage (plan Blaze).
     false = on ne propose que le chemin ou l'adresse de l'image. */
  televersementImages: false
};
