export const DEPOT = `// ---------- Dépôt-vente de trottinettes ----------
var DEP={list:null,msg:"",nouv:false,res:null,cli:null,ts:[],ch:0,open:0};
var DEPST={revision:["Révision en cours","warn"],en_vente:["En vente","ok"],vendu:["Vendu : à reverser","warn"],reverse:["Reversé","ok"],retire:["Retiré",""]};
function depEur(c){return eur(c)}
function depCharge(){api("/depots").then(function(d){DEP.list=d.depots;render()}).catch(function(e){DEP.list=[];DEP.msg=e.message;render()})}
function depFiltre(d){var f=DEP.f||"vente";if(f==="toutes")return true;if(f==="vente")return d.statut==="revision"||d.statut==="en_vente";if(f==="vendues")return d.statut==="vendu"||d.statut==="reverse";return d.statut==="retire"}
function vDepot(){
  if(DEP.list===null){app.innerHTML=subHtml()+"<div class='card'>Chargement…</div>";depCharge();return}
  if(!DEP.mag)DEP.mag=(MAG==="Rouen"||MAG==="Amiens")?MAG:"tous";
  var L=DEP.list.filter(function(d){return DEP.mag==="tous"||!d.magasin||d.magasin===DEP.mag}),n={vente:0,vendues:0,retirees:0,toutes:L.length};
  L.forEach(function(d){if(d.statut==="revision"||d.statut==="en_vente")n.vente++;else if(d.statut==="vendu"||d.statut==="reverse")n.vendues++;else if(d.statut==="retire")n.retirees++});
  var F=DEP.f||"vente";
  function pill(k,l){return"<button class='dpp"+(F===k?" on":"")+"' data-act='depFiltre' data-f='"+k+"'>"+l+" <span>"+n[k==="retirees"?"retirees":k]+"</span></button>"}
  var h=subHtml()+(DEP.msg?"<div class='pmsg'>"+esc(DEP.msg)+"</div>":"");
  h+="<div class='dpv'><div class='dpbar'><div class='dppills'>"+pill("vente","En vente")+pill("vendues","Vendues")+pill("retirees","Retirées")+pill("toutes","Toutes")+"<div class='dvmag'>"+[["Rouen","Rouen"],["Amiens","Amiens"],["tous","Les deux"]].map(function(m){return"<button class='"+(DEP.mag===m[0]?"on":"")+"' data-act='depMag' data-m='"+m[0]+"'>"+m[1]+"</button>"}).join("")+"</div></div><button class='dpnew' data-act='depNouv'>+ Nouveau dépôt</button></div>"
    +"<div class='dprules'><span class='dpi'>i</span><span><b>Règles :</b> commission boutique de 50 € + 10 % du prix de vente. Révision complète et pièces critiques obligatoires : une prise en charge est créée au dépôt, son coût est déduit du reversement.</span></div>";
  if(DEP.nouv)h+=depForm();
  var vis=L.filter(depFiltre);
  if(!vis.length&&!DEP.nouv)h+="<div class='dpvide'>Aucun dépôt dans cette vue.</div>";
  h+="<div class='dpgrid'>"+vis.map(depCarte).join("")+"</div></div>";
  app.innerHTML=h}
ACTS.depFiltre=function(b){DEP.f=b.dataset.f;render()};
function depCarte(d){
  var st=DEPST[d.statut]||[d.statut,""],op=DEP.open===d.id,vendu=d.statut==="vendu",rev=d.statut==="reverse";
  var h="<div class='dpc'><div class='dpph'>Photo de la trottinette</div>";
  h+="<div class='dpt'><div><div class='dpn'><span class='muted'>DEP-"+d.id+"</span> <span class='tag "+st[1]+"'>"+st[0]+"</span></div><div class='dpm'>"+esc(d.marque+" "+d.modele)+"</div><div class='muted' style='font-size:12px'>Déposant : "+esc(d.client)+(d.magasin?" · "+esc(d.magasin):"")+(d.telephone?" · "+esc(d.telephone):"")+(d.annee?" · "+esc(d.annee):"")+(d.km?" · "+esc(d.km)+" km":"")+(d.emplacement?" · 📍 "+esc(d.emplacement):"")+"</div></div>"
    +"<div class='dppx'><b>"+depEur(vendu&&d.prixVenduCents?d.prixVenduCents:d.prixCents)+"</b><span>"+(vendu?"prix de vente":"prix affiché")+"</span></div></div>";
  h+="<div class='dpcalc'><div><span>Commission boutique ("+depEur(d.fixeCents)+" + "+d.pct+" %)</span><span>−"+depEur(d.commissionCents)+"</span></div><div><span>Remise en état"+(d.repairId?" <a href='#' class='dplk' data-act='depPC' data-id='"+d.repairId+"'>"+esc(d.numero)+"</a>":"")+"</span><span>−"+depEur(d.fraisCents)+"</span></div><div class='dptot'><span>"+(rev?"Reversé au déposant":vendu?"À reverser au déposant":"Reversé au déposant (estimation)")+"</span><span>"+depEur(rev?d.reverseCents:d.reverserCents)+"</span></div></div>";
  if(rev)h+="<div class='muted' style='font-size:12px'>Reversé le "+esc(dateLongue(d.reverseLe))+" par "+esc(d.reversePar)+"</div>";
  h+="<div class='dpact'>";
  if(d.statut==="revision")h+="<button data-act='depStatut' data-id='"+d.id+"' data-s='en_vente'>Révision faite : mettre en vente</button>";
  if(d.statut==="en_vente")h+="<button data-act='depVendre' data-id='"+d.id+"'>Vendre en caisse</button>";
  if(d.repairId)h+="<button class='sec' data-act='depPC' data-id='"+d.repairId+"'>Révision "+esc(d.numero)+"</button>";
  if(d.shopifyUrl)h+="<a class='dpa' target='_blank' href='"+esc(d.shopifyUrl)+"'>Fiche Shopify</a>";
  else if(!vendu&&!rev)h+="<button class='sec' data-act='depShopify' data-id='"+d.id+"'>Créer la fiche Shopify</button>";
  if(vendu)h+="<span class='muted' style='font-size:12px'>Reverser par :</span><button class='sec' data-act='depReverse' data-id='"+d.id+"' data-m='virement'>Virement</button><button class='sec' data-act='depReverse' data-id='"+d.id+"' data-m='especes'>Espèces</button><button class='sec' data-act='depReverse' data-id='"+d.id+"' data-m='cheque'>Chèque</button>";
  var pl="";
  if(d.statut==="revision")pl+="<button class='sec' data-act='depVendre' data-id='"+d.id+"'>Vendre en caisse</button>";
  if(d.statut==="en_vente")pl+="<button class='sec' data-act='depStatut' data-id='"+d.id+"' data-s='retire'>Retirer de la vente</button>";
  if(d.repairId&&(d.statut==="revision"||d.statut==="en_vente"))pl+="<button class='sec' data-act='depNonVendu' data-id='"+d.id+"' title='Facturer la prestation + la préparation au déposant'>Pas vendue : facturer prestation + préparation</button>";
  if(!rev)pl+="<button class='sec' data-act='depOpen' data-id='"+d.id+"'>Modifier</button>";
  if(pl)h+="<details class='dpmore'><summary>Plus ▾</summary><div class='dpmenu'>"+pl+"</div></details>";
  h+="</div>";
  if(op)h+="<div class='dl' style='margin-top:8px'><input id='dp-p' placeholder='Prix €' value='"+String(d.prixCents/100).replace(".",",")+"'><input id='dp-f' placeholder='Commission fixe €' value='"+String(d.fixeCents/100).replace(".",",")+"'><input id='dp-c' placeholder='Commission %' value='"+d.pct+"'><input id='dp-r' placeholder='Remise en état € (vide = auto)' value='"+(d.fraisAuto?"":String(d.fraisCents/100).replace(".",","))+"'></div><div class='dl'><input id='dp-e' class='lb' placeholder='Emplacement en boutique' value='"+esc(d.emplacement)+"'></div><div class='actions'><button data-act='depSave' data-id='"+d.id+"'>Enregistrer</button><button class='sec' data-act='depOpen' data-id='"+d.id+"'>Fermer</button></div>";
  return h+"</div>"}
var DEPQ=null;
function depQuest(){
  if(!DEPQ){api("/depots/questionnaire").then(function(d){DEPQ=d;render()}).catch(function(){DEPQ={champs:[],accessoires:[]}});return""}
  var P={couleur:"Noir, gris…",vitesse:"25 km/h (débridable ?)",autonomie:"40 km",poids:"15 kg",batterie:"36 V 10 Ah, état correct",moteur:"350 W",freins:"Disque hydraulique",pneus:"10 pouces tubeless, usure moyenne",suspensions:"Avant et arrière",eclairage:"Phare, stop, clignotants",ecran:"Fonctionne",garantie:"Aucune"};
  return"<div class='step' style='margin-top:10px'>Questionnaire (remplit la fiche Shopify automatiquement)</div><div class='dl' style='flex-wrap:wrap'>"+DEPQ.champs.map(function(c){return"<input id='dq-"+c.k+"' placeholder='"+esc(c.l+" : "+(P[c.k]||""))+"' style='flex:1 1 240px'>"}).join("")+"</div>"
    +"<div class='muted' style='margin-top:6px'>Fourni avec la trottinette :</div><div class='seg' style='flex-wrap:wrap'>"+DEPQ.accessoires.map(function(a,i){return"<label style='display:inline-flex;gap:6px;align-items:center;padding:8px 12px;border:1px solid #bbb;border-radius:8px;margin:3px'><input type='checkbox' class='dq-acc' value='"+esc(a)+"'> "+esc(a)+"</label>"}).join("")+"</div>"}
function depOptions(){var o={};if(DEPQ)DEPQ.champs.forEach(function(c){var e=document.getElementById("dq-"+c.k);if(e&&e.value.trim())o[c.k]=e.value.trim()});o.accessoires=Array.prototype.slice.call(document.querySelectorAll(".dq-acc")).filter(function(e){return e.checked}).map(function(e){return e.value});return o}
function depForm(){
  var h="<div class='card'><div class='step'>Nouveau dépôt</div>";
  if(!DEP.cli){
    h+="<div class='dl'><input id='dn-q' class='lb' placeholder='Chercher le déposant (nom, téléphone, email)'><button data-act='depCherche'>Chercher</button></div>";
    if(DEP.res)h+=(DEP.res.length?DEP.res.map(function(c,i){return"<button class='sec hrow' data-act='depChoisi' data-i='"+i+"'><b>"+esc(c.name)+"</b> <span class='muted'>"+esc(c.phone||"")+" "+esc(c.email||"")+"</span></button>"}).join(""):"<div class='muted'>Aucun client trouvé : crée-le d'abord (onglet Client).</div>");
  }else{
    h+="<div><b>"+esc(DEP.cli.name)+"</b> <button class='link' data-act='depChange'>Changer</button></div>";
    if(DEP.ts.length)h+="<div class='muted' style='margin-top:6px'>Sa trottinette :</div><div class='seg'>"+DEP.ts.map(function(t){return"<button class='"+(DEP.ch===t.id?"on":"")+"' data-act='depTrott' data-id='"+t.id+"'>"+esc(t.marque+" "+t.modele)+"</button>"}).join("")+"<button class='"+(DEP.ch===0?"on":"")+"' data-act='depTrott' data-id='0'>Autre trottinette</button></div>";
    if(!DEP.ts.length||DEP.ch===0)h+="<div class='dl'><input id='dn-ma' placeholder='Marque' list='dl-marques' autocomplete='off'>"+marqDL()+"<input id='dn-mo' placeholder='Modèle'></div>";
    h+=depQuest();
    h+="<div class='dl'><input id='dn-an' placeholder='Année'><input id='dn-km' placeholder='Kilométrage'><input id='dn-px' placeholder='Prix de vente souhaité €'></div><div class='dl'><input id='dn-et' class='lb' placeholder='État (rayures, pièces usées…)'></div><div class='dl'><input id='dn-em' class='lb' placeholder='Emplacement en boutique (facultatif)'></div><div class='dl'><input id='dn-no' class='lb' placeholder='Note'></div>"
      +"<div class='muted'>Une prise en charge « révision + pièces critiques » est créée automatiquement.</div><div class='actions'><button data-act='depCree'>Enregistrer le dépôt</button><button class='sec' data-act='depNouv'>Annuler</button></div>"}
  return h+"</div>"}
ACTS.depNouv=function(){DEP.nouv=!DEP.nouv;DEP.res=null;DEP.cli=null;DEP.ts=[];DEP.ch=0;render()};
ACTS.depCherche=function(){var q=v("dn-q");if(!q)return;api("/search?q="+encodeURIComponent(q)).then(function(r){DEP.res=r;render()}).catch(function(e){alert(e.message)})};
ACTS.depChoisi=function(b){var c=DEP.res[+b.dataset.i];DEP.cli=c;DEP.ts=c.trottinettes||[];DEP.ch=DEP.ts.length?DEP.ts[0].id:0;render()};
ACTS.depChange=function(){DEP.cli=null;DEP.res=null;render()};
ACTS.depTrott=function(b){DEP.ch=+b.dataset.id;render()};
ACTS.depCree=async function(){
  try{var d=await api("/depots",{clientId:DEP.cli.id,trottinetteId:DEP.ts.length&&DEP.ch?DEP.ch:0,marque:v("dn-ma"),modele:v("dn-mo"),annee:v("dn-an"),km:v("dn-km"),prix:v("dn-px"),etat:v("dn-et"),emplacement:v("dn-em"),note:v("dn-no"),options:depOptions()});
    DEP.nouv=false;DEP.cli=null;DEP.res=null;DEP.msg=d.message;DEP.list=null;render()}catch(e){alert(e.message)}};
ACTS.depOpen=function(b){var id=+b.dataset.id;DEP.open=DEP.open===id?0:id;render()};
ACTS.depSave=async function(b){try{await api("/depots/maj",{id:+b.dataset.id,prix:v("dp-p"),fixe:v("dp-f"),pct:v("dp-c"),frais:v("dp-r"),emplacement:v("dp-e")});DEP.open=0;DEP.list=null;render()}catch(e){alert(e.message)}};
ACTS.depMag=function(b){DEP.mag=b.dataset.m;render()};
ACTS.depStatut=async function(b){try{await api("/depots/maj",{id:+b.dataset.id,statut:b.dataset.s});DEP.list=null;render()}catch(e){alert(e.message)}};
ACTS.depPC=function(b){ouvrirFiche(+b.dataset.id)};
ACTS.depShopify=async function(b){b.disabled=true;try{var d=await api("/depots/shopify",{id:+b.dataset.id});DEP.msg=d.message;DEP.list=null;render()}catch(e){b.disabled=false;alert(e.message)}};
ACTS.depReverse=async function(b){var d=DEP.list.filter(function(x){return x.id===+b.dataset.id})[0];if(!confirm("Reverser "+depEur(d.reverserCents)+" à "+d.client+" ("+b.dataset.m+") ?"))return;try{var r=await api("/depots/reverser",{id:d.id,moyen:b.dataset.m});DEP.msg=r.message;DEP.list=null;render()}catch(e){alert(e.message)}};
ACTS.depVendre=function(b){var d=DEP.list.filter(function(x){return x.id===+b.dataset.id})[0];if(!d)return;
  if(PAN.length&&!confirm("Le panier de la caisse n'est pas vide : il sera remplacé."))return;
  cReset();PAN.push({libelle:"Trottinette dépôt-vente DV#"+d.id+" : "+d.marque+" "+d.modele,quantite:1,prix:String(d.prixCents/100).replace(".",",")});
  CUR=null;FICHE=null;CPOP=false;TAB="accueil";render()};
ACTS.depNonVendu=async function(b){var d=DEP.list.filter(function(x){return x.id===+b.dataset.id})[0];if(!d)return;
  if(!confirm("Dépôt non vendu : on ajoute "+depEur(d.fixeCents)+" de préparation à la prise en charge "+d.numero+" pour la facturer avec la prestation. Continuer ?"))return;
  try{var r=await api("/depots/non-vendu",{id:d.id});DEP.list=null;ouvrirFiche(r.repairId)}catch(e){alert(e.message)}};
ACTS.depDepuisPC=async function(b){var px=prompt("Prix de vente souhaité (€) ?","");if(px===null||!px.trim())return;
  try{var r=await api("/depots/depuis-reparation",{repairId:+b.dataset.id,prix:px});DEP.msg=r.message;DEP.list=null;FICHE=null;TAB="enc";ATSUB="depot";render()}catch(e){alert(e.message)}};
`;
