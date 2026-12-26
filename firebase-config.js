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

   Firebase Storage n'est PAS utilisé (il demande le plan payant).
   Les images et les vidéos passent par Cloudinary, juste en dessous :
   l'administration les envoie depuis le téléphone et reçoit une
   adresse https. Les PDF et les APK, eux, restent des liens.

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

  /* Cloudinary : envoi des images et des vidéos depuis l'administration.
     cloudName = le compte, uploadPreset = le preset non signé.
     Ces deux valeurs ne sont pas secrètes : elles ne permettent que
     d'envoyer des fichiers dans ton compte, pas de les effacer. */
  cloudinary: {
    cloudName: "irlinyhk",
    uploadPreset: "h4meqmgs"
  },

  /* true = les boutons « Envoyer une image » et « Envoyer une vidéo »
     apparaissent. false = on ne propose que le chemin ou l'adresse. */
  televersementImages: true
};
