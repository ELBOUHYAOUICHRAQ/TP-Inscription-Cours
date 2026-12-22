import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js';
import {getAuth,connectAuthEmulator,createUserWithEmailAndPassword,signInWithEmailAndPassword,onAuthStateChanged,signOut} from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js';
import {getFirestore,connectFirestoreEmulator,collection,doc,onSnapshot,setDoc} from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js';
const app=initializeApp({projectId:'demo-cours',apiKey:'demo-only'});
const auth=getAuth(app), db=getFirestore(app);
connectAuthEmulator(auth,'http://127.0.0.1:9099');
connectFirestoreEmulator(db,'127.0.0.1',8085);
const $=s=>document.querySelector(s);
const form=$('form');
const error=e=>$('output').textContent=e.message;
function login(fn){
  if(form.reportValidity()) fn(auth,form.elements[0].value.trim(),form.elements[1].value).catch(error);
}
form.onsubmit=e=>{e.preventDefault();login(signInWithEmailAndPassword)};
$('#newUser').onclick=()=>login(createUserWithEmailAndPassword);
$('#logout').onclick=()=>signOut(auth);
let stops=[];
onAuthStateChanged(auth,user=>{
  stops.forEach(stop=>stop());
  form.reset();
  form.hidden=!!user;
  $('section').hidden=!user;
  $('#list').replaceChildren();
  $('#mine').replaceChildren();
  $('output').textContent='';
  if(!user)return;
  $('strong').textContent=user.email;
  const path=collection(db,'etudiants',user.uid,'inscriptions');
  let cours=[],mine=new Map();
  function render(){
    $('#mine').textContent=mine.size?'':'Aucune inscription';
    for(const [id,status] of mine){
      const p=document.createElement('p');
      p.textContent=id+' — '+status;
      $('#mine').append(p);
    }
    $('#list').replaceChildren();
    for(const c of cours){
      const p=document.createElement('p'), b=document.createElement('button');
      p.textContent=c.id+' · Places restantes '+c.data().places;
      b.textContent=mine.has(c.id)?'Demande traitée ou en cours':'S’inscrire';
      b.disabled=mine.has(c.id);
      b.onclick=()=>setDoc(doc(path,c.id),{statut:'En attente'}).catch(error);
      p.append(b);
      $('#list').append(p);
    }
  }
  stops=[
    onSnapshot(collection(db,'cours'),s=>{cours=s.docs;render()},error),
    onSnapshot(path,s=>{mine=new Map(s.docs.map(d=>[d.id,d.data().statut]));render()},error)
  ];
});
