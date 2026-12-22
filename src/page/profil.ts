export const PROFIL = `var TRF=null;
// ---------- Profil client ----------
function blocAvisRep(r){
  if(r.statut!=="récupéré")return"";
  if(r.avis_statut==="programme")return"<div class='avis'><b>Avis Google</b><div>Demande programmée pour le "+esc(dayHour(r.avis_envoi_le))+".</div><div class='row'><button class='sec' data-act='avisNon' data-id='"+r.id+"'>Annuler la demande d avis</button></div></div>";
  if(r.avis_statut==="refuse")return"<div class='avis'><b>Avis Google</b><div class='muted'>Pas de demande d'avis pour cette réparation.</div></div>";
  return"<div class='avis'><b>Avis Google</b><div class='muted'>Le client est-il content ? Tu choisis.</div><div class='row'><button data-act='avisOui' data-id='"+r.id+"'>Demander un avis Google</button><button class='sec' data-act='avisNon' data-id='"+r.id+"'>Pas de demande d'avis</button></div></div>"}
function repHtml(r){
  var hist=(r.journal||[]).slice(-3).map(function(j){return"<div class='hist'>"+esc(dayHour(j.date))+" · "+esc(j.texte)+"</div>"}).join("");
  var abs=r.en_magasin===false;
  return"<div class='rep'><div class='st'><b>"+esc(day(r.date_depot))+"</b><span class='tag'>"+esc(r.statut)+"</span>"+(abs?"<span class='tag warn'>Trottinette pas en magasin</span>":"")+(r.sous_garantie?"<span class='tag ok'>Demande de garantie</span>":"")+"</div><div>"+esc(r.panne)+"</div>"+hist
    +(abs?"<button data-act='arrivee' data-id='"+r.id+"'>Trottinette arrivée</button>":"")
    +"<button class='sec' data-act='repday' data-id='"+r.id+"' data-v='"+(r.repday?0:1)+"'>"+(r.repday?"⚡ Repday ✓ (retirer)":"⚡ Ajouter Repday")+"</button><button class='sec' data-act='ouvrirFiche' data-id='"+r.id+"'>Ouvrir la fiche</button>"+factRep(r)+blocAvisRep(r)+"</div>"}
function factRep(r){
  if(!PACH||!CUR||PACH.id!==CUR.id)return"";
  var f=PACH.list.filter(function(x){return x.reparationId===r.id});
  return f.map(function(x){return"<button class='sec' data-act='pFact' data-id='"+x.id+"'>🧾 Facture "+esc(x.numero||"n° "+x.id)+" · "+eur(x.totalCents)+"</button>"}).join("")}
function payeLib(r){
  if(!PACH||!CUR||PACH.id!==CUR.id)return"";
  var f=PACH.list.filter(function(x){return x.reparationId===r.id});
  if(f.length){var tot=0;f.forEach(function(x){tot+=x.totalCents});return"<span class='tag ok'>✓ Payé "+eur(tot)+"</span>"}
  return r.statut==="récupéré"?"<span class='tag warn'>Aucune facture trouvée</span>":"<span class='tag'>Pas encore payé</span>"}
function repLigne(r){
  var j=(r.journal||[]).map(function(x){return"<div class='hist'>"+esc(dayHour(x.date))+" · "+esc(x.texte)+"</div>"}).join("");
  return"<div class='rep'><div class='st'><b>"+esc(day(r.date_depot))+"</b><span class='tag'>"+esc(r.statut)+"</span>"+payeLib(r)+(r.sous_garantie?"<span class='tag ok'>Demande de garantie</span>":"")+"</div><div>"+esc(r.panne)+"</div>"
    +"<button class='sec' data-act='repday' data-id='"+r.id+"' data-v='"+(r.repday?0:1)+"'>"+(r.repday?"⚡ Repday ✓ (retirer)":"⚡ Ajouter Repday")+"</button><button class='sec' data-act='ouvrirFiche' data-id='"+r.id+"'>Ouvrir la fiche</button>"+factRep(r)
    +(j?"<details style='margin-top:6px'><summary class='muted' style='cursor:pointer'>Journal du passage</summary>"+j+"</details>":"")+"</div>"}
function recepForm(t){
  return"<div class='rep'><div class='step'>Nouvelle prise en charge pour "+esc(t.marque+" "+t.modele)+"</div>"
    +"<div class='pec2'><div class='cre-sec'>"+stDepart("st")+boiteSelect("b")+affairesBox("a")+"<input id='k' placeholder='🔑 Code / mot de passe de la trottinette (facultatif)'><input id='d' type='date' value='"+today()+"'><label style='display:flex;gap:10px;align-items:center;margin-top:10px;font-weight:800;font-size:16px;color:#c0392b;border:2px solid #c0392b;border-radius:8px;padding:10px 12px;background:#fde8e8'><input id='rep' type='checkbox' style='width:22px;height:22px;margin:0'> ⚡ Repday (réparation dans la journée)</label><div class='muted' style='margin-top:8px'>📅 Prévue pour</div>"+echSelect("ech","")+"</div><div class='cre-sec pan'><textarea id='p' rows='6' placeholder='Panne décrite par le client'></textarea><select id='e'><option value=''>État à l arrivée…</option>"+((typeof listesCharge==="function"&&(listesCharge(),LISTES&&LISTES.etats))||[]).map(function(t){return"<option>"+t+"</option>"}).join("")+"</select><textarea id='r' rows='2' placeholder='Remarques'></textarea></div></div>"
    +"<label class='muted' style='display:flex;gap:8px;align-items:center'><input id='abs' type='checkbox' style='width:auto;margin:0'"+(RACC==="rdv"||RACC==="devis"?" checked":"")+"> La trottinette n'est pas encore en magasin (rendez-vous)</label>"
    +"<label class='muted' style='display:flex;gap:8px;align-items:center'><input id='gar' type='checkbox' style='width:auto;margin:0'> Demande de garantie</label>"
    +"<label class='muted' style='display:flex;gap:8px;align-items:center'><input id='pec' type='checkbox' checked style='width:auto;margin:0'> Imprimer le ticket de prise en charge "+pecNbSelect("rc")+"</label>"
    +"<button data-act='addR' data-t='"+t.id+"'>Créer la fiche de réparation</button><button class='sec' data-act='cancelRecep'>Annuler</button></div>"}
function fidHtml(){
  if(FID===null)return"Points fidélité : chargement…";
  if(!FID.trouve)return"Points fidélité : non disponible";
  return"Points fidélité : "+esc(FID.points)+" points (réduction disponible : "+esc(FID.euros)+" €)"}
var FUS=null;
function fusLigne(x,i){return"<button class='sec hrow' data-act='fusOk' data-i='"+i+"'><b>"+esc(x.name)+"</b> · "+esc(x.phone||"pas de tél.")+" · "+esc(x.email||"pas d'email")+"<br><span class='muted'>Créée le "+esc(day(x.creeLe))+" · "+x.trottinettes.length+" trottinette"+(x.trottinettes.length>1?"s":"")+" · "+x.trottinettes.reduce(function(n,t){return n+t.reparations.length},0)+" réparation(s)</span></button>"}
function fusionHtml(){
  var c=CUR;if(!FUS||!c||FUS.id!==c.id)return"";
  var h="<div class='card avbox'><b>Fusionner « "+esc(c.name)+" » dans quelle fiche ?</b><div class='muted'>Choisis la fiche à GARDER : tout (trottinettes, réparations, achats) sera déplacé dessus, puis cette fiche-ci sera supprimée.</div>";
  FUS.liste=(FUS.sug||[]).concat((FUS.res||[]).filter(function(r){return !(FUS.sug||[]).some(function(s){return s.id===r.id})}));
  if(FUS.sug===null)h+="<div class='muted'>Recherche des fiches ressemblantes…</div>";
  else if(FUS.sug.length)h+="<div class='step' style='margin-top:8px'>Fiches qui lui ressemblent</div>"+FUS.sug.map(function(x,i){return fusLigne(x,i)}).join("");
  else h+="<div class='muted'>Aucune fiche ressemblante trouvée automatiquement.</div>";
  h+="<div class='dl' style='margin-top:8px'><input id='fus-q' value='"+esc(FUS.q||"")+"' placeholder='Ou cherche : nom, email, téléphone'><button data-act='fusCherche'>Chercher</button><button class='link' data-act='fusNo'>Fermer</button></div>";
  if(FUS.res){var ex=FUS.res.filter(function(r){return !(FUS.sug||[]).some(function(s){return s.id===r.id})});h+=ex.length?ex.map(function(x){return fusLigne(x,FUS.liste.indexOf(x))}).join(""):"<div class='muted'>Rien d'autre trouvé.</div>"}
  return h+"</div>"}
var PTAB="enc";
var PDEV=null,PDEVLOAD=0;
function devisCliHtml(c){
  if(!PDEV||PDEV.id!==c.id)return"<div class='card muted'>Chargement des devis…</div>";
  if(!PDEV.list.length)return"<div class='card muted'>Aucun devis pour ce client. Depuis l'Atelier > Devis, ou « Mettre en devis » en caisse.</div>";
  return"<div class='card'><div class='step'>📝 Devis de "+esc(c.name||"ce client")+"</div>"+PDEV.list.map(function(d,i){return"<button class='sec hrow' data-act='pDevOuvre' data-i='"+i+"'><b>"+esc(d.numero)+"</b> · "+esc(day(d.date))+" · <b>"+eur(d.totalCents)+"</b> · "+esc(d.etat)+(d.objet?" · <span class='muted'>"+esc(d.objet)+"</span>":"")+"</button>"}).join("")+"</div>"}
var CACLI=null,CALOAD=null,PACH=null,PACHLOAD=0,PACHOPEN=0;
function achatsHtml(){
  var c=CUR;if(!c)return"";
  if(!PACH||PACH.id!==c.id)return"<div class='muted'>Chargement…</div>";
  if(!PACH.list.length)return"<div class='muted'>Aucune facture pour ce client.</div>";
  var h="<div class='cptach'>";
  PACH.list.forEach(function(r){
    var k=r.type==="acompte"?["Acompte","warn"]:r.reparationId?["Atelier","bleu"]:["Caisse",""];
    var res=r.lignes.slice(0,2).map(function(l){return esc(l.libelle)}).join(", ")+(r.lignes.length>2?"…":"");
    h+="<button class='cptarow' data-act='pAchOpen' data-id='"+r.id+"'><span class='muted cptad'>"+esc(day(r.date))+"</span><span class='tag "+k[1]+"'>"+k[0]+"</span><span class='cptat'>"+(r.reparationId?esc(pcn(r.reparationId))+" · ":"")+res+savTags(r)+"</span><span class='muted'>"+esc(r.numero||"")+"</span><b>"+eur(r.totalCents)+"</b></button>";
    if(PACHOPEN===r.id)h+=recuBloc(r)});
  h+="</div>";
  if(PACH.plus)h+="<button class='sec cptadd' data-act='pAchPlus'>Voir plus</button>";
  return h+"<div class='muted' style='margin-top:8px'>Toutes les factures du client : ventes en caisse, factures d'atelier, factures d'acompte. Les commandes sur turnshop.fr sont comptées dans « Dépensé sur Shopify ».</div>"}
var PACHLIM=30,PACHLIMID=0;
async function loadAch(){
  var c=CUR;if(!c)return;PACHLOAD=c.id;var d;if(PACHLIMID!==c.id){PACHLIM=30;PACHLIMID=c.id}
  try{d=await api("/caisse/historique?clientId="+c.id+"&limite="+PACHLIM)}catch(e){d={ventes:[]}}
  PACHLOAD=0;PACH={id:c.id,list:d.ventes||[],plus:(d.ventes||[]).length>=PACHLIM};if(CUR&&CUR.id===c.id&&TAB==="accueil")render()}
function caHtml(){
  if(CACLI===null||CACLI.id!==(CUR&&CUR.id))return"Chiffre d'affaires : chargement…";
  var d=CACLI.d,t="Chiffre d'affaires atelier : <b>"+eur(d.atelierCents)+"</b> ("+d.nb+" facture"+(d.nb>1?"s":"")+(d.derniere?", dernière le "+esc(day(d.derniere)):"")+")";
  if(d.shopifyCents!=null)t+=" · Total dépensé sur Shopify (boutique + web) : <b>"+eur(d.shopifyCents)+"</b>";
  return t}
async function loadCa(){
  var c=CUR;if(!c)return;CALOAD=c.id;var d;
  try{d=await api("/clients/ca?id="+c.id)}catch(e){d={atelierCents:0,nb:0}}
  CALOAD=null;if(!CUR||CUR.id!==c.id)return;
  CACLI={id:c.id,d:d};kpiMaj()}
function kpiMaj(){var el=document.getElementById("kpi");if(el)el.innerHTML=cptKpi()}
function cptKpi(){
  var f=FID,d=CACLI&&CUR&&CACLI.id===CUR.id?CACLI.d:null,nA=PACH&&CUR&&PACH.id===CUR.id?PACH.list.filter(function(x){return !x.reparationId&&x.type!=="acompte"}).length:null;
  function k(l,v,s,c){return"<div class='cptk'><span class='muted'>"+l+"</span><b"+(c?" style='color:"+c+"'":"")+">"+v+"</b><span class='muted cpts'>"+(s||"")+"</span></div>"}
  return k("Points fidélité",f===null?"…":f.trouve?esc(f.points)+" pts":"-","")
    +k("Cagnotte caisse",d?(Math.round((d.cagnotteEuros||0)*100)/100).toString().replace(".",",")+" €":"…","bons d'achat, fidélité","var(--vert2)")
    +k("Réduction Shopify",f===null?"…":f.trouve?esc(f.euros)+" €":"-","sur turnshop.fr")
    +k("CA atelier",d?eur(d.atelierCents):"…",d?d.nb+" facture"+(d.nb>1?"s":"")+(d.derniere?" · dernière le "+esc(day(d.derniere)):""):"")
    +k("Achats boutique",nA===null?"…":String(nA),"ventes en caisse")
    +k("Dépensé sur Shopify",d?(d.shopifyCents!=null?eur(d.shopifyCents):"-"):"…","commandes en ligne")}
function kpiHtml(){return cptKpi()}
function cptRep(t,r,enCours){
  var abs=r.en_magasin===false,j=(r.journal||[]).map(function(x){return"<div class='hist'>"+esc(dayHour(x.date))+" · "+esc(x.texte)+"</div>"}).join("");
  return"<div class='cptrep'><div class='cptrh'><div class='cptri'><b>"+esc(pcn(r.id))+(enCours?" · "+esc(t.marque+" "+t.modele):"")+"</b><div class='muted'>Déposée le "+esc(day(r.date_depot))+(r.panne?" · "+esc(r.panne):"")+"</div></div>"
    +"<span class='tag'>"+esc(r.statut)+"</span>"+payeLib(r)+(abs?"<span class='tag warn'>Pas en magasin</span>":"")+(r.sous_garantie?"<span class='tag ok'>Demande de garantie</span>":"")
    +"<button class='sec' data-act='ouvrirFiche' data-id='"+r.id+"'>Ouvrir la fiche</button></div>"
    +"<div class='cptra'>"+(abs?"<button data-act='arrivee' data-id='"+r.id+"'>Trottinette arrivée</button>":"")
    +(r.statut!=="récupéré"?"<button class='sec' data-act='repday' data-id='"+r.id+"' data-v='"+(r.repday?0:1)+"'>"+(r.repday?"⚡ Repday ✓ (retirer)":"⚡ Repday")+"</button>":"")+factRep(r)+"</div>"
    +blocAvisRep(r)+(j?"<details class='cptj'><summary class='muted'>Journal du passage</summary>"+j+"</details>":"")+"</div>"}
function cptVeh(t){
  var h="<div class='cptveh'><div class='cptvh'><b>🛴 "+esc(t.marque)+" "+esc(t.modele)+"</b><span class='muted'>N° "+esc(t.serie)+"</span><span class='muted'>🔑 "+(t.code_acces?"Code : <b>"+esc(t.code_acces)+"</b>":"Pas de code")+"</span>"
    +"<span class='cptvb'>"+(RECEP===t.id?"":"<button data-act='openRecep' data-t='"+t.id+"'>Réception</button>")
    +"<details class='fxmenu fxr'><summary class='fxsum fxghost'>⋯</summary><div class='fxpop'>"
    +"<button data-act='codeProfil' data-t='"+t.id+"' data-c='"+esc(t.code_acces||"")+"'>"+(t.code_acces?"Modifier le code":"Ajouter un code")+"</button>"
    +(typeof TRF!=="undefined"&&TRF&&TRF.t===t.id?"":"<button data-act='trfOpen' data-t='"+t.id+"'>↔ Changer de propriétaire</button>")
    +"<button class='rouge' data-act='voleProfil' data-t='"+t.id+"' data-v='"+(t.vole_le?0:1)+"'>"+(t.vole_le?"Retirer la déclaration de vol":"🚨 Déclarer volé")+"</button>"
    +"<button class='rouge' data-act='trottSupp' data-t='"+t.id+"'>🗑 Supprimer (doublon, erreur)</button></div></details></span></div>";
  if(t.vole_le)h+="<div class='card' style='background:#fde8e8;border:2px solid #c0392b'><b>🚨 VÉHICULE DÉCLARÉ VOLÉ</b>"+(t.vole_note?"<div>"+esc(t.vole_note)+"</div>":"")+"</div>";
  if(typeof TRF!=="undefined"&&TRF&&TRF.t===t.id){
    h+="<div class='card'><b>Nouveau propriétaire</b><div class='dl'><input id='trf-q' value='"+esc(TRF.q||"")+"' placeholder='Nom, téléphone ou email'><button data-act='trfCherche'>Chercher</button><button class='link' data-act='trfNon'>Annuler</button></div>";
    if(TRF.res)h+=TRF.res.length?TRF.res.map(function(x,i){return"<div><button class='sec' data-act='trfOk' data-i='"+i+"'>"+esc(x.prenom+" "+x.nom)+(x.telephone?" · "+esc(x.telephone):"")+"</button></div>"}).join(""):"<div class='muted'>Aucun client trouvé.</div>";
    h+="</div>"}
  if(RECEP===t.id)h+=recepForm(t);
  h+=t.reparations.length?t.reparations.map(function(r){return cptRep(t,r,false)}).join(""):"<div class='muted'>Aucun passage à l'atelier.</div>";
  return h+"</div>"}
function vProfil(){
  var c=CUR;if(PTAB==="rep")PTAB="enc";
  var encours=[],nbR=0;c.trottinettes.forEach(function(t){nbR+=t.reparations.length;t.reparations.forEach(function(r){if(r.statut!=="récupéré")encours.push({t:t,r:r})})});
  var h="<div class='cpt'><div class='card cpth'><button class='link fxback' data-act='back'>← Retour</button><div class='cpth1'><div class='avatar'>"+esc(initiales(c))+"</div>";
  if(EDITCLI){
    h+="<div class='cptid'><input id='ep' placeholder='Prénom' value='"+esc(c.prenom||"")+"'><input id='en' placeholder='Nom' value='"+esc(c.nom||"")+"'><input id='et' placeholder='Téléphone' value='"+esc(c.phone||"")+"'><input id='ee' placeholder='Email' value='"+esc(c.email||"")+"'>"
      +"<div class='actions'><button data-act='saveCli'>Enregistrer</button><button class='sec' data-act='cancelCli'>Annuler</button></div></div></div>";
  }else{
    h+="<div class='cptid'><h1>"+esc(c.name||"Client")+"</h1><div>"+(c.phone?"<a href='tel:"+esc(c.phone)+"'>"+esc(c.phone)+"</a>":"<span class='muted'>Pas de téléphone</span>")+" · "+(c.email?"<a href='mailto:"+esc(c.email)+"'>"+esc(c.email)+"</a>":"<span class='muted'>Pas d'email</span>")+" · <span class='muted'>client depuis le "+esc(day(c.creeLe))+"</span></div></div>"
      +"<div class='cptbtns'><button data-act='cptPec'>+ Prise en charge</button><button class='sec' data-act='cptDevis'>+ Devis</button><button class='sec' data-act='editCli'>Modifier</button>"
      +(estResp()?"<details class='fxmenu fxr'><summary class='fxsum fxghost'>Plus ▾</summary><div class='fxpop'><button data-act='cliFusion'>Fusionner dans une autre fiche</button><button class='rouge' data-act='cliSuppr'>Supprimer la fiche</button></div></details>":"")+"</div></div>";
  }
  h+="<div class='cptkpi' id='kpi'>"+cptKpi()+"</div></div>"+fusionHtml();
  var nA=PACH&&PACH.id===c.id?PACH.list.length+(PACH.plus?"+":""):"…",nD=PDEV&&PDEV.id===c.id?PDEV.list.length:"…";
  var TB=[["enc","En cours ("+encours.length+")"],["veh","Véhicules et réparations ("+nbR+")"],["ach","Factures et achats ("+nA+")"],["dev","Devis ("+nD+")"]];
  h+="<div class='cptgrid'><div class='card cptmain'><div class='cpttabs'>"+TB.map(function(x){return"<button class='"+(PTAB===x[0]?"on":"")+"' data-act='pTab' data-t='"+x[0]+"'>"+x[1]+"</button>"}).join("")+"</div>";
  if(PTAB==="enc"){h+=encours.length?encours.map(function(x){return cptRep(x.t,x.r,true)}).join(""):"<div class='muted'>Rien en cours pour ce client. « + Prise en charge » en haut, ou « Réception » sur un véhicule.</div>"}
  else if(PTAB==="veh"){
    h+=c.trottinettes.length?c.trottinettes.map(cptVeh).join(""):"<div class='muted'>Aucune trottinette associée.</div>";
    h+=ADDT?"<div class='card'><b>Ajouter une trottinette</b><input id='m' placeholder='Marque' list='dl-marques' autocomplete='off'>"+marqDL()+"<input id='mo' placeholder='Modèle'><input id='s' placeholder='Numéro de série'><div class='actions'><button data-act='addT'>Associer</button><button class='sec' data-act='cancelAddT'>Annuler</button></div></div>"
      :"<button class='sec cptadd' data-act='showAddT'>+ Ajouter une trottinette</button>"}
  else if(PTAB==="ach")h+=achatsHtml();
  else h+=devisCliHtml(c);
  h+="</div><div class='cptside'>"
    +"<div class='card cptbox'>"+sigBandeau(c.id)+"</div>"
    +"<div class='card cptbox'>"+gestesBloc(c.id)+"</div>"
    +"<div class='card cptbox'>"+(avisBandeau(c.id)||"<div class='muted'>⭐ Avis Google : chargement…</div>")+"</div>"
    +(recoBandeau(c.id)?"<div class='card cptbox'>"+recoBandeau(c.id)+"</div>":"")
    +"</div></div></div>";
  app.innerHTML=h;
  if(FID===null&&FIDLOAD!==c.id)loadFid();
  if((CACLI===null||CACLI.id!==c.id)&&CALOAD!==c.id)loadCa();
  if((!PACH||PACH.id!==c.id)&&PACHLOAD!==c.id)loadAch();
  if((!PDEV||PDEV.id!==c.id)&&PDEVLOAD!==c.id){PDEVLOAD=c.id;api("/clients/devis?id="+c.id).then(function(d){PDEV={id:c.id,list:d.devis};render()}).catch(function(){PDEV={id:c.id,list:[]};render()})}}
async function loadFid(){
  var c=CUR;if(!c)return;FIDLOAD=c.id;var d;
  try{d=await api("/fidelite?id="+c.id)}catch(e){d={trouve:false}}
  FIDLOAD=null;
  if(!CUR||CUR.id!==c.id)return;
  FID=d;kpiMaj()}
var SGC={};var SGF={};
function sigBandeau(id){if(!id)return"";var a=SGC[id];
if(a===undefined){SGC[id]=null;api("/clients/signalements?id="+id).then(function(d){SGC[id]=d;render()}).catch(function(){SGC[id]={items:[],reps:[]}});return""}
if(!a)return"";
var ouv=a.items.filter(function(x){return!x.traiteLe}).length;
var h="<div style='margin-top:8px;padding:10px 12px;background:#fdecea;border-left:4px solid #d32f2f'><b>🔔 Signalements du client</b>"+(ouv?" <span class='tag'>"+ouv+" à suivre</span>":"")
+"<div class='muted'>Quand le client nous prévient d'un problème : on note la date et ce qu'il raconte, toute l'équipe le voit.</div>";
a.items.forEach(function(x){
h+="<div style='margin:8px 0;padding:8px 10px;background:#fff;border-left:3px solid "+(x.traiteLe?"#2e7d32":"#d32f2f")+"'>"
+"<div class='muted'><b>"+esc(day(x.creeLe))+"</b>"+(x.par?" · noté par "+esc(x.par):"")+(x.numero?" · "+esc(x.numero)+(x.trott?" ("+esc(x.trott)+")":"")+(x.depot?" · réparée le "+esc(day(x.depot)):"")+"":"")+"</div>"
+"<div style='white-space:pre-wrap;margin:4px 0'>"+esc(x.texte)+"</div>"
+(x.traiteLe?"<div class='muted'>✅ Traité le "+esc(day(x.traiteLe))+(x.traitePar?" par "+esc(x.traitePar):"")+" <button class='sec' data-act='sigTraite' data-id='"+x.id+"' data-annule='1'>Rouvrir</button></div>":"<button data-act='sigTraite' data-id='"+x.id+"'>✅ Marquer comme traité</button>")
+"</div>"});
if(SGF[id]){
h+="<div style='margin-top:8px'><textarea id='sgt' rows='3' placeholder='Ce que le client nous raconte (problème, depuis quand, ce qu&#39;il constate)…' style='width:100%'></textarea>"
+"<select id='sgr'><option value=''>Réparation concernée (facultatif)</option>"+a.reps.map(function(r){return"<option value='"+r.id+"'>"+esc(r.numero)+" · "+esc(r.trott)+" · "+esc(day(r.depot))+"</option>"}).join("")+"</select>"
+"<div style='margin-top:6px'><button data-act='sigAjoute' data-id='"+id+"'>💾 Enregistrer le signalement</button> <button class='sec' data-act='sigForm' data-id='"+id+"'>Annuler</button></div></div>"}
else h+="<button data-act='sigForm' data-id='"+id+"' style='margin-top:6px'>➕ Ajouter un signalement</button>";
return h+"</div>"}

var RCC={};
function recoBandeau(id){if(!id)return"";var a=RCC[id];
if(a===undefined){RCC[id]=null;api("/clients/recos?id="+id).then(function(d){RCC[id]=d;render()}).catch(function(){RCC[id]=[]});return""}
if(!a||!a.length)return"";
return"<div style='margin-top:8px;padding:10px 12px;background:#fff8ec;border-left:4px solid #e69a00'><b>💡 Recommandations faites à ce client</b>"+a.map(function(r){return"<div style='margin:6px 0'><b>"+esc(r.badge)+"</b> <span class='muted'>"+esc(day(r.creeLe))+(r.numero?" · "+esc(r.numero):"")+(r.par?" · "+esc(r.par):"")+(r.envoyeLe?" · ✉️ envoyé le "+esc(day(r.envoyeLe)):"")+"</span><div style='white-space:pre-wrap;font-size:14px'>"+esc(r.message)+"</div></div>"}).join("")+"</div>"}
var AVC={};
function avisBandeau(id){
  if(!id)return"";var a=AVC[id];
  if(a===undefined){AVC[id]=null;api("/clients/avis?id="+id).then(function(d){AVC[id]=d;render()}).catch(function(){AVC[id]={err:1}});return""}
  if(!a||a.err)return"";
  if(a.recompenseLe)return"<div class='muted' style='margin-top:6px'>&#127873; Avis Google : −5 € accordés le "+esc(day(a.recompenseLe))+(a.recompensePar?" par "+esc(a.recompensePar):"")+".</div>";
  return"<div style='margin-top:8px;padding:10px 12px;border-radius:8px;background:#fdf0d5'><b>&#127873; Avis Google"+(a.envoyeLe?" : demande envoyée le "+esc(day(a.envoyeLe)):"")+"</b><div class='muted'>Si le client montre son avis posté sur son téléphone : −5 € sur une réparation.</div><button data-act='avisRec' data-id='"+id+"' style='margin-top:6px'>&#9989; Avis vu : offrir −5 €</button></div>"}
`;
