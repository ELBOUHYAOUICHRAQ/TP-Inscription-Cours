# Inscription aux cours • simulation locale Firebase
Node 22, JDK 21 et Internet. Dans ce dossier, lancer dans PowerShell

    npm.cmd install --prefix functions
    npx.cmd --yes firebase-tools emulators:start --project demo-cours

Une fois les émulateurs prêts, depuis un deuxième terminal dans le même dossier

    node seed.js

Ouvrir http://127.0.0.1:5000 et créer deux comptes fictifs successivement.
Tester Java avec les deux comptes. Consulter les logs du premier terminal.
Les données sont temporaires. Après arrêt, relancer les émulateurs et seed.js puis recréer les comptes.
Ne pas déployer tel quel. Auth et Firestore sont simulés localement.

## Architecture
Le navigateur utilise Auth (identité) et Firestore (cours et demandes).
Chaque compte Auth représente un étudiant. Le chemin etudiants/{uid}/inscriptions/{cours}
donne une seule demande par étudiant et par cours. Le document parent est implicite.
Seul le propriétaire peut lire et créer sa demande en attente.
La fonction déclenchée à la création décide du statut et décrémente les places
dans une transaction. Elle journalise la confirmation ou le refus.
