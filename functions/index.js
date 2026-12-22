const {initializeApp} = require('firebase-admin/app');
const {getFirestore} = require('firebase-admin/firestore');
const {onDocumentCreated} = require('firebase-functions/v2/firestore');
initializeApp();
const db = getFirestore();

exports.inscrire = onDocumentCreated('etudiants/{uid}/inscriptions/{cours}', async event => {
  const {uid, cours} = event.params;
  const demande = event.data.ref;
  const ref = db.collection('cours').doc(cours);
  // Une seule transaction peut prendre la dernière place.
  const resultat = await db.runTransaction(async tx => {
    const inscription = await tx.get(demande);
    if (inscription.get('statut') !== 'En attente') return;
    const places = (await tx.get(ref)).get('places');
    const accepte = Number.isInteger(places) && places > 0;
    if (accepte) tx.update(ref, {places: places - 1});
    tx.update(demande, {statut: accepte ? 'Confirmée' : 'Refusée • cours complet'});
    return accepte ? 'EMAIL SIMULÉ • inscription confirmée' : 'REFUS • cours complet';
  });
  if (resultat) console.log(resultat, 'étudiant', uid, 'cours', cours);
});
