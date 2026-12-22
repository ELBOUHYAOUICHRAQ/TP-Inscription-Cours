// Initialisation réservée à l’émulateur local. Ne réinitialise aucune place.
const url='http://127.0.0.1:8085/v1/projects/demo-cours/databases/(default)/documents/cours';
(async()=>{
 for(const [id,n] of [['Java',1],['Cloud',3],['Angular',2]]){
  const r=await fetch(url+'?documentId='+id,{method:'POST',
   headers:{Authorization:'Bearer owner','Content-Type':'application/json'},
   body:JSON.stringify({fields:{places:{integerValue:String(n)}}})});
  if(!r.ok && r.status!==409) throw Error(await r.text());
  console.log(id,r.ok?'créé':'déjà présent');
 }
})();
