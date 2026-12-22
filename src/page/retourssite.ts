export const RETOURSSITE = `// ---------- Retours : clients du site, SAV garantie, pièces renvoyées aux fournisseurs ----------
var RS={pop:0,edit:0,d:null,msg:"",nouv:false,filtre:"tous",type:"retour",modele:false,rep:0,repSj:"",repTx:"",edRep:null};
var RSTAT={demande:"Demande reçue",attente:"Colis attendu",recu:"Colis reçu",ok:"Testé OK",ko:"Testé : défaut",rembourse:"Remboursé",fournisseur:"Chez le fournisseur",refuse:"Refusé",clos:"Clôturé"};
var RSG=null;
function rsgLoad(){api("/garantie-reparations").then(function(d){RSG=d.reparations||[];if(TAB==="rsite")render()}).catch(function(){RSG=[]})}
function rsLoad(){rsgLoad();api("/sav/dossiers").then(function(x){SAV=x.dossiers}).catch(function(){});api("/retours-site").then(function(d){RS.d=d;if(TAB==="rsite")render()}).catch(function(e){RS.msg=e.message;RS.d=RS.d||{retours:[],modele:""};if(TAB==="rsite")render()})}
function rsFerme(r){return r.statut==="rembourse"||r.statut==="refuse"||r.statut==="clos"}
function rsBtn(id,etat,txt,cls){return"<button class='"+(cls||"")+"' data-act='rsEtat' data-id='"+id+"' data-etat='"+etat+"'>"+txt+"</button>"}
function rsDelai(r){
  if(!r.livre)return rsFerme(r)?"":"<div class='actions'><span class='muted'>Livré le :</span><input type='date' id='rs-l"+r.id+"'><button class='sec' data-act='rsLiv' data-id='"+r.id+"'>Enregistrer (délai de rétractation 14 j)</button></div>";
  var j=r.joursRestants,t=j>=0?"Rétractation : il reste "+j+" jour"+(j>1?"s":"")+" (livré le "+r.livre.split("-").reverse().join("/")+")":"Hors délai de rétractation : dépassé de "+(-j)+" jour"+(j<-1?"s":"")+" (livré le "+r.livre.split("-").reverse().join("/")+")";
  return "<div style='margin-top:4px'><span class='tag"+(j<0?" warn":"")+"'>"+esc(t)+"</span></div>"}
function rsAttend(r){return !rsFerme(r)&&r.relanceLe&&new Date(r.relanceLe).getTime()>Date.now()}
function rsRetard(r){return !rsFerme(r)&&!rsAttend(r)&&!r.relanceLe&&r.cree&&(Date.now()-new Date(r.cree).getTime())>7*86400000}
function rsCouleur(r){return rsFerme(r)?"background:#eaf2fb;border-left:5px solid #2e6da4":rsAttend(r)?"background:#fff8e6;border-left:5px solid #e0a200":rsRetard(r)?"background:#fdecea;border-left:5px solid #c0392b":"background:#eef8f1;border-left:5px solid #1e8449"}
function rsDemandeHtml(r){
  if(rsAttend(r))return"<div class='actions' style='margin-top:6px'><span class='tag'>⏳ Demande faite : revient le "+esc(dateLongue(r.relanceLe))+"</span><button class='sec' data-act='rsDemande' data-id='"+r.id+"' data-a='1'>↩ Remettre dans À traiter</button></div>";
  return"<div class='actions' style='margin-top:6px'>"+(r.relanceLe?"<span class='tag warn'>⏰ À relancer</span>":"")+"<button class='sec' data-act='rsDemande' data-id='"+r.id+"'>✅ Demande faite (met de côté 7 jours)</button></div>"}
function rsCarte(r){
  if(r.type!=="fournisseur"||rsFerme(r))return rsCarteFull(r);
  var h="<div class='card' style='"+rsCouleur(r)+"'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><b>R"+r.id+"</b> <span class='tag'>Fournisseur</span> <span class='tag'>"+esc(({demande:"À renvoyer",fournisseur:"Renvoyé, en attente"}[r.statut])||r.statut)+"</span>"+(rsRetard(r)?"<span class='tag warn'>⚠ en retard</span>":"")+"<span class='muted'>"+esc(dateLongue(r.cree))+"</span></div>"
    +"<div style='margin-top:4px'><b>"+esc(r.produit)+"</b>"+(r.commande?" · commande "+esc(r.commande):"")+"</div>"
    +"<div class='muted'>"+(r.fournisseur?esc(r.fournisseur):"Fournisseur ?")+(r.montantCents?" · "+eur(r.montantCents):"")+"</div>"
    +"<div class='actions' style='margin-top:8px'>";
  if(r.pc)h+="<button class='sec' data-act='rsVoirPc' data-id='"+r.pc+"'>🔧 Voir la prise en charge</button>";
  if(r.statut==="demande"){
    if(!r.fournisseur)h+="<input id='rs-f"+r.id+"' class='lb' placeholder='Fournisseur' style='max-width:160px'>";
    h+=rsBtn(r.id,"fournisseur","📦 Colis renvoyé")}
  else h+=rsBtn(r.id,"rembourse","💶 Garantie traitée : remboursé")+rsBtn(r.id,"clos","🔁 Garantie traitée : échange");
  h+="<button class='sec' data-act='rsPop' data-id='"+r.id+"'>📂 Voir la fiche"+((r.notes||[]).length?" ("+r.notes.length+")":"")+"</button></div>";
  return h+rsDemandeHtml(r)+"</div>"}
function rsPopHtml(){
  var r=(RS.d.retours||[]).filter(function(x){return x.id===RS.pop})[0];if(!r)return"";
  return"<div data-act='rsPopFerme' style='position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:9000'></div><div id='rs-popbox' style='position:fixed;z-index:9001;top:4vh;left:50%;transform:translateX(-50%);width:min(760px,94vw);max-height:92vh;overflow-y:auto;background:#fff;padding:10px;box-shadow:0 8px 30px rgba(0,0,0,.4)'><div class='actions'><button class='sec' data-act='rsPopFerme'>✕ Fermer</button></div>"+rsCarteFull(r)+"</div>"}
ACTS.rsPop=function(b){RS.pop=+b.dataset.id;render()};
ACTS.rsPopFerme=function(){RS.pop=0;render()};
function rsCarteFull(r){
  var h="<div class='card' style='"+rsCouleur(r)+"'><div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap'><b>R"+r.id+"</b> <span class='tag"+(r.type==="garantie"?" warn":"")+"'>"+(r.type==="garantie"?"SAV garantie":r.type==="fournisseur"?"Fournisseur":"Retour client")+"</span> <span class='tag'>"+esc(r.type==="fournisseur"?({demande:"À renvoyer",fournisseur:"Renvoyé, en attente",rembourse:"Avoir / remboursement reçu",clos:"Terminé",refuse:"Annulé"}[r.statut]||r.statut):(RSTAT[r.statut]||r.statut))+"</span>"+(rsRetard(r)?"<span class='tag warn'>⚠ en retard</span>":"")+"<span class='muted'>"+esc(dateLongue(r.cree))+(r.par?" · "+esc(r.par):"")+"</span></div>"
    +"<div style='margin-top:4px'><b>"+esc(r.produit)+"</b>"+(r.commande?" · commande "+esc(r.commande):"")+"</div>"
    +((r.nom||r.email||r.telephone)?"<div class='muted'>"+esc(r.nom)+(r.email?" · "+esc(r.email):"")+(r.telephone?" · "+esc(r.telephone):"")+"</div>":"")
    +(r.motif?"<div class='muted'>Motif : "+esc(r.motif)+"</div>":"")
    +(r.type==="fournisseur"?"":rsDelai(r))
    +(r.mail?"<div class='muted'>Mail d instructions envoyé le "+esc(dateLongue(r.mail))+"</div>":"")
    +(r.fournisseur?"<div class='muted'>Fournisseur : "+esc(r.fournisseur)+"</div>":"")
    +(r.montantCents?"<div class='muted'>Montant : "+eur(r.montantCents)+"</div>":"");
  if(!rsFerme(r))h+=rsDemandeHtml(r);
  if(!rsFerme(r)&&r.type==="fournisseur"){
    var a2="";
    if(r.statut==="demande")a2+="<input id='rs-f"+r.id+"' class='lb' placeholder='Fournisseur' value='"+esc(r.fournisseur||"")+"' style='max-width:200px'>"+rsBtn(r.id,"fournisseur","Colis renvoyé au fournisseur")+rsBtn(r.id,"refuse","Annuler","sec");
    else a2+="<input id='rs-m"+r.id+"' class='lb' placeholder='Montant de l avoir (€)' value='"+(r.montantCents?(r.montantCents/100).toFixed(2).replace(".",","):"")+"' style='max-width:200px'>"+rsBtn(r.id,"rembourse","Avoir / remboursement reçu")+rsBtn(r.id,"clos","Remplacée par le fournisseur","sec");
    h+="<div class='actions' style='margin-top:8px'>"+a2+"</div>";
  }else if(!rsFerme(r)){
    var a="";
    if(r.statut==="demande")a+=(RS.d.emailOk&&r.email?"<button data-act='rsMail' data-id='"+r.id+"'>Envoyer le mail d instructions</button>":"")+rsBtn(r.id,"attente","Mail déjà envoyé","sec")+rsBtn(r.id,"refuse","Refuser","sec");
    else if(r.statut==="attente")a+=rsBtn(r.id,"recu","Colis reçu")+(RS.d.emailOk&&r.email?"<button class='sec' data-act='rsMail' data-id='"+r.id+"'>Renvoyer le mail</button>":"")+rsBtn(r.id,"refuse","Refuser","sec");
    else if(r.statut==="recu")a+=rsBtn(r.id,"ok","Testé : tout est OK")+rsBtn(r.id,"ko","Testé : défaut constaté","sec");
    else if(r.statut==="ok")a+="<input id='rs-m"+r.id+"' class='lb' placeholder='Montant à rembourser (€)' value='"+(r.montantCents?(r.montantCents/100).toFixed(2).replace(".",","):"")+"' style='max-width:200px'>"+rsBtn(r.id,"rembourse","Remboursé dans Shopify")+rsBtn(r.id,"refuse","Refuser / renvoyer au client","sec");
    else if(r.statut==="ko")a+="<input id='rs-f"+r.id+"' class='lb' placeholder='Fournisseur (ex : eWheel)' value='"+esc(r.fournisseur||"")+"' style='max-width:200px'>"+rsBtn(r.id,"fournisseur","Envoyé au fournisseur")+"<input id='rs-m"+r.id+"' class='lb' placeholder='Remboursement client (€)' style='max-width:180px'>"+rsBtn(r.id,"rembourse","Remboursé dans Shopify","sec")+rsBtn(r.id,"refuse","Refuser","sec");
    else if(r.statut==="fournisseur")a+=rsBtn(r.id,"clos","Dossier terminé")+"<input id='rs-m"+r.id+"' class='lb' placeholder='Remboursement client (€)' style='max-width:180px'>"+rsBtn(r.id,"rembourse","Remboursé dans Shopify","sec");
    h+="<div class='actions' style='margin-top:8px'>"+a+"</div>";
  }
  h+=rsEchanges(r);
  h+="<div class='step' style='margin-top:8px'>📝 Notes</div><textarea id='rs-n"+r.id+"' rows='2' style='width:100%' placeholder='Nouvelle note (test, état du produit, échanges avec le client...)'></textarea><div class='actions'><button class='sec' data-act='rsNote' data-id='"+r.id+"'>Ajouter la note</button></div>";
  (r.notes||[]).forEach(function(n){h+="<div class='muted' style='margin-top:6px;border-left:3px solid #d3dbd5;padding-left:8px'><b>"+esc(dateLongue(n.le))+"</b>"+(n.par?" · "+esc(n.par):"")+(n.statut?" · <i>"+esc(r.type==="fournisseur"?({demande:"À renvoyer",fournisseur:"Renvoyé, en attente",rembourse:"Avoir reçu",clos:"Terminé",refuse:"Annulé"}[n.statut]||n.statut):(RSTAT[n.statut]||n.statut))+"</i>":"")+"<br>"+esc(n.texte).split(String.fromCharCode(10)).join("<br>")+"</div>"});
  var an=String(r.note||"").replace(/\\[ref:[^\\]]*\\]/g,"").trim();
  if(an)h+="<div class='muted' style='margin-top:6px;border-left:3px solid #d3dbd5;padding-left:8px'><b>Ancienne note</b><br>"+esc(an).split(String.fromCharCode(10)).join("<br>")+"</div>";
  h+="</div>";
  return h}
function rsVars(t,r){var pr=String(r.nom||"").split(" ")[0]||"";return String(t||"").split("{prenom}").join(pr).split("{commande}").join(r.commande||"—").split("{produit}").join(r.produit||"").split("{numero}").join("R"+r.id)}
function rsEdit(r){
  var fo=r.type==="fournisseur";
  return"<div class='card' style='margin-top:8px;background:#f6faf7'><div class='step'>✏️ Modifier R"+r.id+"</div>"
   +"<div class='dl'><input id='re-p' class='lb' placeholder='"+(fo?"Pièce":"Produit")+"' value='"+esc(r.produit)+"'><input id='re-c' class='lb' placeholder='"+(fo?"N° de commande fournisseur":"N° de commande")+"' value='"+esc(r.commande||"")+"'></div>"
   +"<div class='dl'><input id='re-k' class='lb' placeholder='N° de colis retour (suivi)' value='"+esc(r.colis||"")+"'><input id='re-f' class='lb' placeholder='Fournisseur' value='"+esc(r.fournisseur||"")+"'></div>"
   +"<div class='dl'><input id='re-pc' class='lb' placeholder='N° PC du client concerné (ex : 123)' value='"+(r.pc||"")+"'><input id='re-m' class='lb' placeholder='Montant (€)' value='"+(r.montantCents?(r.montantCents/100).toFixed(2).replace(".",","):"")+"'></div>"
   +(fo?"":"<div class='dl'><input id='re-n' class='lb' placeholder='Nom du client' value='"+esc(r.nom||"")+"'><input id='re-e' class='lb' placeholder='Email' value='"+esc(r.email||"")+"'><input id='re-t' class='lb' placeholder='Téléphone' value='"+esc(r.telephone||"")+"'></div>")
   +"<textarea id='re-x' rows='3' style='width:100%' placeholder='Motif'>"+esc(r.motif||"")+"</textarea>"
   +"<div class='step' style='margin-top:8px'>📎 Pièces jointes</div>"+(r.pjs||[]).map(function(p){return"<div class='dl'><button class='link' data-act='rsPjVoir' data-id='"+p.id+"'>📎 "+esc(p.nom)+"</button><button class='sec' data-act='rsPjDel' data-id='"+p.id+"' style='color:#c0392b;max-width:110px'>Retirer</button></div>"}).join("")
   +"<input id='re-f2' type='file' multiple accept='application/pdf,image/*'><div class='muted'>PDF ou photos (BL, étiquette du colis, preuve de dépôt…), 4 Mo max chacune. Ajoutées à l enregistrement.</div>"
   +"<div class='actions'><button data-act='rsEditSave' data-id='"+r.id+"'>Enregistrer</button><button class='sec' data-act='rsEditFerme'>Annuler</button></div></div>"}
function rsEchanges(r){
  var h="";
  if(r.pc)h+="<div class='actions' style='margin-top:4px'><button class='sec' data-act='rsVoirPc' data-id='"+r.pc+"'>🔧 Voir la prise en charge "+pcn(r.pc)+"</button></div>";
  if(r.colis||r.rattache)h+="<div class='muted' style='margin-top:4px'>"+(r.colis?"📦 Colis retour : <b>"+esc(r.colis)+"</b>":"")+(r.colis&&r.rattache?" · ":"")+(r.rattache?"Client concerné : <b>"+esc(r.rattache)+"</b>":"")+"</div>";
  h+="<div class='actions'><button class='sec' data-act='rsEdit' data-id='"+r.id+"'>✏️ Modifier</button></div>"+(RS.edit===r.id?rsEdit(r):"");
  if((r.pjs||[]).length)h+="<div style='margin-top:8px'>"+r.pjs.map(function(p){return"<button class='link' data-act='rsPjVoir' data-id='"+p.id+"'>📎 "+esc(p.nom)+"</button> "}).join("")+"</div>";
  (r.echanges||[]).forEach(function(e){h+="<div class='muted' style='margin-top:6px;border-left:3px solid #d3dbd5;padding-left:8px'>✉️ Envoyé le "+esc(dateLongue(e.le))+(e.par?" par "+esc(e.par):"")+" : <b>"+esc(e.sujet)+"</b><br>"+esc(e.texte).split(String.fromCharCode(10)).join("<br>")+"</div>"});
  if(r.email&&RS.d.emailOk){
    if(RS.rep===r.id){
      h+="<div class='card' style='margin-top:8px;background:#f6faf7'><div class='step'>✉️ Répondre à "+esc(r.email)+"</div><div class='dl'><select id='rs-tp'>"+(RS.d.reponses||[]).map(function(x,i){return"<option value='"+i+"'>"+esc(x.titre)+"</option>"}).join("")+"</select></div><input id='rs-sj' value='"+esc(RS.repSj)+"'><textarea id='rs-tx' rows='10' style='width:100%'>"+esc(RS.repTx)+"</textarea><div class='actions'><button data-act='rsEnvoi' data-id='"+r.id+"'>Envoyer</button><button class='sec' data-act='rsRepFerme'>Annuler</button></div></div>"}
    else h+="<div class='actions'><button class='sec' data-act='rsRep' data-id='"+r.id+"'>✉️ Répondre au client</button></div>"}
  return h}
function rsgHtml(){
  var L=RSG||[];if(!L.length)return"";
  var h="<div class='card' style='background:#eef8f1;border-left:5px solid #1e8449'><b>🛡 Garanties trottinettes ("+L.length+")</b><div class='muted'>Prises en charge sous garantie : fais la demande au fournisseur ici, le détail est sur la fiche.</div>";
  L.forEach(function(r){
    var dem=!!r.demandeLe;
    h+="<div style='border-top:1px solid #d3dbd5;padding:8px 0'><b>"+esc(r.trott||"Trottinette")+"</b> · "+esc(r.client)+" · "+pcn(r.id)+" <span class='tag'>"+esc(r.statut)+"</span>"+(r.enMagasin?"":" <span class='tag warn'>pas en magasin</span>")+(r.collecte?" <span class='tag warn'>🚚 fournisseur doit la récupérer</span>":"")
      +(r.panne?"<div class='muted'>"+esc(r.panne)+"</div>":"")
      +"<div class='muted'>"+(dem?"Demande faite le "+esc(dateLongue(r.demandeLe))+(r.rma?" · RMA "+esc(r.rma):"")+(r.relanceLe?" · prochaine relance le "+esc(r.relanceLe.slice(8,10)+"/"+r.relanceLe.slice(5,7)):""):"<b>À traiter : demande au fournisseur à faire</b>")+"</div>"
      +"<div class='actions' style='margin-top:4px'><button class='sec' data-act='rsVoirPc' data-id='"+r.id+"'>🔧 Voir la prise en charge</button>"
      +(dem?"<button data-act='rsgAct' data-id='"+r.id+"' data-e='close'>✅ Réponse reçue : clôturer</button>":"<button data-act='rsgAct' data-id='"+r.id+"' data-e='faite'>✅ Demande faite au fournisseur</button>")
      +(r.collecte?"":"<button class='sec' data-act='rsgAct' data-id='"+r.id+"' data-e='collecte'>🚚 Fournisseur doit la récupérer</button>")+"<button class='sec' data-act='rsgAct' data-id='"+r.id+"' data-e='archive'>🗄 Archiver</button></div></div>"});
  return h+"</div>"}
ACTS.rsgAct=function(b){var m="";if(b.dataset.e==="archive"){m=prompt("Motif de l archivage ?");if(!m||!m.trim())return}api("/garantie/demande",{repairId:+b.dataset.id,etat:b.dataset.e,motif:m}).then(function(){RSG=null;rsgLoad();render()}).catch(function(e){alert(e.message)})};
function vRsite(){
  if(!RS.d){rsLoad();app.innerHTML="<div class='caisse'><div class='card'>Chargement…</div></div>";return}
  var L=(RS.d.retours||[]).filter(function(r){return RS.filtre==='tous'||(RS.filtre==='fournisseur'?r.type==='fournisseur':r.type!=='fournisseur')}),ouv=L.filter(function(r){return !rsFerme(r)}),fer=L.filter(rsFerme);
  var h="<div class='caisse'><h3>Retours</h3>"
    +"<div class='actions'><button data-act='rsNouv'>"+(RS.nouv?"Fermer":"+ Nouveau retour")+"</button><button class='sec' data-act='rsModele'>"+(RS.modele?"Masquer":"Modifier le mail type")+"</button><button class='sec' data-act='rsRepEd'>"+(RS.edRep?"Fermer les réponses types":"✉️ Réponses types")+"</button></div>"
    +"<div class='actions'><button class='"+(RS.filtre==="tous"?"":"sec")+"' data-act='rsFiltre' data-f='tous'>Tous</button><button class='"+(RS.filtre==="client"?"":"sec")+"' data-act='rsFiltre' data-f='client'>Clients</button><button class='"+(RS.filtre==="fournisseur"?"":"sec")+"' data-act='rsFiltre' data-f='fournisseur'>Fournisseurs</button></div>"
    +(RS.msg?"<div class='muted'>"+esc(RS.msg)+"</div>":"");
  if(RS.edRep){h+="<div class='card'><div class='step'>Réponses types (variables : {prenom} {commande} {produit} {numero})</div>"+RS.edRep.map(function(x,i){return"<div style='border-top:1px solid #d3dbd5;padding:8px 0'><input data-rep='"+i+"' data-k='titre' placeholder='Titre (ex : Pièce, changement d avis)' value='"+esc(x.titre)+"'><input data-rep='"+i+"' data-k='sujet' placeholder='Objet du mail' value='"+esc(x.sujet||"")+"'><textarea data-rep='"+i+"' data-k='texte' rows='6' style='width:100%'>"+esc(x.texte)+"</textarea><button class='sec' data-act='rsRepDel' data-i='"+i+"' style='color:#c0392b'>Supprimer</button></div>"}).join("")+"<div class='actions'><button class='sec' data-act='rsRepAdd'>+ Ajouter une réponse type</button><button data-act='rsRepSave'>Enregistrer</button></div></div>"}
  if(RS.modele)h+="<div class='card'><div class='step'>Mail envoyé au client</div><div class='muted'>Variables : {prenom} {commande} {produit} {numero}</div><textarea id='rs-modele' rows='12' style='width:100%'>"+esc(RS.d.modele||"")+"</textarea><div class='actions'><button data-act='rsModeleSave'>Enregistrer le mail</button></div></div>";
  if(RS.nouv){var fo=RS.type==="fournisseur";h+="<div class='card'><div class='step'>Nouveau retour</div><div class='muted'>Achat en boutique avec ticket : la garantie et le retour se font depuis le ticket du client, pas ici.</div>"
    +"<div class='actions'><button data-act='rsType' data-t='retour' class='"+(RS.type==="retour"?"":"sec")+"'>Client (site)</button><button data-act='rsType' data-t='fournisseur' class='"+(fo?"":"sec")+"'>Pièce au fournisseur</button></div>"
    +(fo?"<div class='dl'><input id='rs-fou' class='lb' placeholder='Fournisseur (ex : eWheel)'><input id='rs-cmd' class='lb' placeholder='N° de commande ou BL fournisseur'></div>":"<div class='dl'><input id='rs-nom' class='lb' placeholder='Nom du client'><input id='rs-em' class='lb' placeholder='Email'></div><div class='dl'><input id='rs-tel' class='lb' placeholder='Téléphone'><input id='rs-cmd' class='lb' placeholder='N° de commande (#1234)'></div>")
    +"<div class='dl'><input id='rs-prod' class='lb' placeholder='"+(fo?"Pièce à renvoyer":"Produit concerné")+"'>"+(fo?"":"<span class='muted'>Livré le</span><input id='rs-liv' type='date'>")+(fo?"<input id='rs-mt' class='lb' placeholder='Montant attendu (€)'>":"")+"</div>"
    +"<textarea id='rs-motif' rows='3' style='width:100%' placeholder='"+(fo?"Motif (défectueuse, mauvaise référence, erreur de commande...)":"Motif indiqué par le client (formulaire du site)")+"'></textarea>"
    +"<div class='actions'><button data-act='rsCree'>Enregistrer</button></div></div>"}
  if(RS.filtre!=="fournisseur")h+=rsgHtml();
  if(RS.filtre!=="fournisseur"&&SAV&&SAV.length)h+=blocGaranties(true);
  var att=ouv.filter(rsAttend);ouv=ouv.filter(function(r){return !rsAttend(r)});
  h+="<div class='step' style='margin-top:12px'>À traiter ("+ouv.length+")</div>"+(ouv.length?ouv.map(rsCarte).join(""):"<div class='card muted'>Aucun retour à traiter.</div>");
  if(att.length)h+="<details style='margin:12px 0'"+(ACCO["rs-att"]?" open":"")+" data-acc='rs-att'><summary style='cursor:pointer;font-weight:700;padding:6px 0'>⏳ Demande faite, en attente ("+att.length+")</summary>"+att.map(rsCarte).join("")+"</details>";
  if(fer.length)h+="<div class='step' style='margin-top:12px'>Terminés ("+fer.length+")</div>"+fer.slice(0,20).map(rsCarte).join("");
  var pb0=document.getElementById("rs-popbox"),pbt=pb0?pb0.scrollTop:0;
  app.innerHTML=h+"</div>"+(RS.pop?rsPopHtml():"");
  var pb1=document.getElementById("rs-popbox");if(pb1&&pbt)pb1.scrollTop=pbt}
ACTS.rsLiv=async function(b){var id=Number(b.dataset.id),d=v('rs-l'+id);if(!d){alert('Choisis la date de livraison.');return}try{await api('/retours-site/maj',{id:id,livreLe:d});RS.d=null;render()}catch(e){alert(e.message)}};
ACTS.rsNouv=function(){RS.nouv=!RS.nouv;RS.type="retour";render()};
ACTS.rsModele=function(){RS.modele=!RS.modele;render()};
ACTS.rsType=function(b){RS.type=b.dataset.t;render()};
ACTS.rsFiltre=function(b){RS.filtre=b.dataset.f;render()};
ACTS.rsCree=async function(){try{var d=await api("/retours-site",{type:RS.type||"retour",nom:v("rs-nom"),email:v("rs-em"),telephone:v("rs-tel"),commande:v("rs-cmd"),produit:v("rs-prod"),motif:v("rs-motif"),livreLe:RS.type==="fournisseur"?"":v("rs-liv"),fournisseur:RS.type==="fournisseur"?v("rs-fou"):"",montantCents:RS.type==="fournisseur"?Math.round(parseFloat((v("rs-mt")||"0").replace(",","."))*100)||0:0});RS.msg=d.message;RS.nouv=false;RS.d=null;render()}catch(e){alert(e.message)}};
ACTS.rsModeleSave=async function(){try{var d=await api("/retours-site/modele",{texte:v("rs-modele")});RS.msg=d.message;RS.modele=false;RS.d=null;render()}catch(e){alert(e.message)}};
ACTS.rsMail=async function(b){try{var d=await api("/retours-site/mail",{id:Number(b.dataset.id)});RS.msg=d.message;RS.d=null;render()}catch(e){alert(e.message)}};
ACTS.rsNote=async function(b){try{await api("/retours-site/maj",{id:Number(b.dataset.id),note:v("rs-n"+b.dataset.id)});RS.msg="Note ajoutée.";toastOk("Note ajoutée à l historique");RS.d=null;render()}catch(e){alert(e.message)}};
ACTS.rsEtat=async function(b){var id=Number(b.dataset.id),o={id:id,statut:b.dataset.etat,note:v("rs-n"+id)};
  var m=document.getElementById("rs-m"+id);if(m&&m.value)o.montantCents=Math.round(parseFloat(m.value.replace(",","."))*100)||0;
  var f=document.getElementById("rs-f"+id);if(f)o.fournisseur=f.value;
  try{await api("/retours-site/maj",o);RS.d=null;render()}catch(e){alert(e.message)}};
ACTS.rsPjVoir=function(b){api("/retours-site/pj/lire",{id:+b.dataset.id}).then(function(d){var bin=atob(d.data),u=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);window.open(URL.createObjectURL(new Blob([u],{type:d.mime})),"_blank")}).catch(function(e){alert(e.message)})};
function rsRepRemplit(id,i){var r=(RS.d.retours||[]).filter(function(x){return x.id===id})[0],m=(RS.d.reponses||[])[i];if(!r||!m)return;RS.repSj=rsVars(m.sujet||"Votre retour TURN Shop ({numero})",r);RS.repTx=rsVars(m.texte,r)}
ACTS.rsRep=function(b){var id=+b.dataset.id;RS.rep=id;rsRepRemplit(id,0);render()};
ACTS.rsRepFerme=function(){RS.rep=0;render()};
ACTS.rsEnvoi=async function(b){try{var d=await api("/retours-site/repondre",{id:+b.dataset.id,sujet:v("rs-sj"),texte:document.getElementById("rs-tx").value});RS.rep=0;RS.msg=d.message;RS.d=null;render()}catch(e){alert(e.message)}};
document.addEventListener("change",function(e){var t=e.target;if(t&&t.id==="rs-tp"&&RS.rep){rsRepRemplit(RS.rep,+t.value);render();var n=document.getElementById("rs-tp");if(n)n.value=t.value}});
ACTS.rsRepEd=function(){RS.edRep=RS.edRep?null:JSON.parse(JSON.stringify(RS.d.reponses||[]));render()};
ACTS.rsRepAdd=function(){RS.edRep.push({id:"r"+Date.now(),titre:"",sujet:"",texte:""});render()};
ACTS.rsRepDel=function(b){if(!confirm("Supprimer cette réponse type ?"))return;RS.edRep.splice(+b.dataset.i,1);render()};
ACTS.rsRepSave=async function(){try{var d=await api("/retours-site/reponses",{reponses:RS.edRep});RS.msg=d.message;RS.edRep=null;RS.d=null;render()}catch(e){alert(e.message)}};
document.addEventListener("input",function(e){var t=e.target;if(t&&t.dataset&&t.dataset.rep!==undefined&&RS.edRep){RS.edRep[+t.dataset.rep][t.dataset.k]=t.value}});
ACTS.rsEdit=function(b){RS.edit=+b.dataset.id;render()};
ACTS.rsEditFerme=function(){RS.edit=0;render()};
function rsUp(f,id){return new Promise(function(ok,ko){if(f.size>4*1024*1024){ko(new Error("« "+f.name+" » trop lourd (4 Mo maximum)."));return}var r=new FileReader();r.onload=function(){var s=String(r.result);api("/retours-site/pj",{id:id,nom:f.name,mime:f.type,data:s.slice(s.indexOf(",")+1)}).then(ok).catch(ko)};r.onerror=function(){ko(new Error("Lecture du fichier impossible."))};r.readAsDataURL(f)})}
ACTS.rsEditSave=async function(b){var id=+b.dataset.id;try{var fo=((RS.d.retours||[]).filter(function(x){return x.id===id})[0]||{}).type==="fournisseur";
  await api("/retours-site/modifier",{id:id,produit:v("re-p"),commande:v("re-c"),colis:v("re-k"),fournisseur:v("re-f"),pc:v("re-pc"),montant:v("re-m"),nom:fo?"":v("re-n"),email:fo?"":v("re-e"),telephone:fo?"":v("re-t"),motif:document.getElementById("re-x").value});
  var fi=document.getElementById("re-f2"),fs=fi&&fi.files?Array.prototype.slice.call(fi.files):[],err="";for(var i=0;i<fs.length;i++){try{await rsUp(fs[i],id)}catch(e2){err=e2.message}}
  RS.edit=0;RS.msg=err||"Retour modifié.";RS.d=null;render()}catch(e){alert(e.message)}};
ACTS.rsPjDel=function(b){if(!confirm("Retirer cette pièce jointe ?"))return;api("/retours-site/pj/supprimer",{id:+b.dataset.id}).then(function(){RS.d=null;render()}).catch(function(e){alert(e.message)})};
ACTS.rsDemande=async function(b){try{var d=await api("/retours-site/demande-faite",{id:Number(b.dataset.id),annuler:b.dataset.a==="1"});RS.msg=d.message;RS.d=null;render()}catch(e){alert(e.message)}};
ACTS.rsVoirPc=function(b){ouvrirFiche(Number(b.dataset.id))};
ACTS.garPopX=function(){var o=document.getElementById("garpop");if(o)o.remove()};
ACTS.garPopGo=function(b){var o=document.getElementById("garpop");if(o)o.remove();api("/garantie/demande",{repairId:+b.dataset.id,etat:b.dataset.e}).then(function(){tacheRecharge();RSG=null}).catch(function(e){alert(e.message)})};
ACTS.cUpsNon=function(b){CUPSNO[+b.dataset.id]=1;render()};
ACTS.cUpsAdd=function(b){var u=(UPS||[]).filter(function(x){return x.id===+b.dataset.id})[0];if(!u)return;PAN.push({libelle:u.nom,quantite:1,prix:String(u.prixCents/100).replace(".",","),type:u.type});render()};
var FBUSY=false;
["cEncaisser","acSolder","acompte"].forEach(function(n){var o=ACTS[n];ACTS[n]=async function(b){if(FBUSY)return;FBUSY=true;try{return await o(b)}finally{FBUSY=false}}});

// ---------- SAV : une seule liste (prises en charge Garantie, dossiers SAV des ventes, retours du site) ----------
var SVU={d:null,busy:false,vue:"cours",et:"cours",ty:"tous",q:"",nouv:false,legacy:false,msg:""},SVUR=null,SVURT=0;
var SVTY={pose:["🔧 Pièce posée","#1d4f91","#eaf1fb"],achat:["🛒 Pièce achetée","#6d4ab8","#f0ebfa"],trott:["🛴 Trottinette","#2e6b45","#e3f0e7"],site:["📦 Commande site","#c2410c","#fff1e8"],fourn:["↩ Retour fournisseur","#55554f","#f0f0ec"]};
var SVET=[["recu","À traiter"],["atelier","En atelier"],["four","Chez le fournisseur"],["pret","Prêt à rendre"],["clos","Clos"]];
var SVETC={recu:["#fff1db","#8a5a00"],atelier:["#eaf1fb","#1d4f91"],four:["#f0ebfa","#6d4ab8"],pret:["#e3f0e7","#1f4d31"],clos:["#f0f0ec","#55554f"]};
function svuCharge(){if(SVU.d===null&&!SVU.busy){SVU.busy=true;api("/savu").then(function(d){SVU.d=d.dossiers;SVUR=d.retard;SVURT=Date.now();SVU.busy=false;if(TAB==="rsite")render()}).catch(function(e){SVU.d=[];SVU.msg=e.message;SVU.busy=false;if(TAB==="rsite")render()})}}
function svuRetard(){if(TOK&&(SVUR===null||Date.now()-SVURT>5*60000)){SVURT=Date.now();api("/savu/retard").then(function(d){var a=SVUR;SVUR=d.retard;if(a!==SVUR&&typeof render==="function")render()}).catch(function(){})}return SVUR}
function svuEt(k){var e=SVET.filter(function(x){return x[0]===k})[0];return e?e[1]:k}
function svuJ(s){if(!s)return"";var d=new Date(s);return("0"+d.getDate()).slice(-2)+"/"+("0"+(d.getMonth()+1)).slice(-2)+"/"+d.getFullYear()}
function vSav(){
  if(SVU.legacy){vRsite();var b=document.createElement("div");b.innerHTML="<button class='link svback' data-act='svuLegacy' data-v='0'>‹ SAV</button>";app.insertBefore(b.firstChild,app.firstChild);return}
  svuCharge();if(!RS.d)rsLoad();
  if(!SVU.d){app.innerHTML="<div class='svv'><div class='card'>Chargement…</div></div>";return}
  var D=SVU.d,arch=SVU.vue==="arch",ouv=D.filter(function(x){return x.etape!=="clos"}),fer=D.filter(function(x){return x.etape==="clos"});
  var h="<div class='svv'><div class='svtop'><h2>SAV</h2><div class='prtabs'><button class='"+(arch?"":"on")+"' data-act='svuVue' data-v='cours'>En cours <i>"+ouv.length+"</i></button><button class='"+(arch?"on":"")+"' data-act='svuVue' data-v='arch'>Archives <i>"+fer.length+"</i></button></div><button class='svnew' data-act='svuNouv'>+ Nouveau SAV</button></div>"
    +(SVU.msg?"<div class='pmsg'>"+esc(SVU.msg)+"</div>":"");
  if(!arch){h+="<div class='svcnt'>"+[["cours","En cours"]].concat(SVET.slice(0,4)).map(function(e){var L=e[0]==="cours"?ouv:ouv.filter(function(x){return x.etape===e[0]}),r=L.filter(function(x){return x.enRetard}).length;return"<button class='card svc"+(SVU.et===e[0]?" on":"")+"' data-act='svuEtape' data-e='"+e[0]+"'><span>"+e[1]+"</span><b>"+L.length+"</b>"+(r?"<i>"+r+" en retard</i>":"")+"</button>"}).join("")+"</div>"}
  h+="<div class='svfil'><span class='muted'>Type</span>"+[["tous","Tous"]].concat(Object.keys(SVTY).map(function(k){return[k,SVTY[k][0]]})).map(function(t){return"<button class='prchip"+(SVU.ty===t[0]?" on":"")+"' data-act='svuType' data-t='"+t[0]+"'>"+t[1]+"</button>"}).join("")+"<label class='prq svq'><input id='svu-q' placeholder='Client, produit, n° de dossier, RMA…' value='"+esc(SVU.q)+"' autocomplete='off'></label></div>";
  h+=svuMemo();
  var q=SVU.q.toLowerCase(),L=(arch?fer:ouv).filter(function(x){return(arch||SVU.et==="cours"||x.etape===SVU.et)&&(SVU.ty==="tous"||x.type===SVU.ty)&&(!q||(x.num+" "+x.client+" "+x.objet+" "+x.probleme+" "+x.rma+" "+x.origine).toLowerCase().indexOf(q)>=0)});
  if(arch)L.sort(function(a,b){return(b.bougeLe||"").localeCompare(a.bougeLe||"")});
  h+="<section class='card svlist'><div class='svrow svh'><span>Dossier</span><span>Client</span><span>Problème</span><span>Origine</span><span>"+(arch?"Résultat":"Étape")+"</span></div>";
  if(!L.length)h+="<div class='muted' style='padding:16px 18px'>Aucun dossier.</div>";
  h+=L.map(function(x){var t=SVTY[x.type]||["?","#55554f","#f0f0ec"],c=SVETC[x.etape];
    return"<div class='svrow"+(x.enRetard?" late":"")+"' data-act='svuOuvre' data-s='"+x.source+"' data-id='"+x.sid+"'><b>"+esc(x.num)+"</b><span><b>"+esc(x.client||"—")+"</b><i>"+esc(x.magasin||"")+"</i></span>"
      +"<span>"+(x.typeDevine?"<button class='svtag devine' data-act='svuReclasse' data-s='"+x.source+"' data-id='"+x.sid+"' title='Choisir la catégorie'>❓ À classer ▾</button>":"<span class='svtag' style='background:"+t[2]+";color:"+t[1]+"'>"+t[0]+"</span>")+"<span class='svpb'>"+esc([x.objet,x.probleme].filter(Boolean).join(" · ")||"—")+"</span></span>"
      +"<span class='muted'>"+esc(x.origine||"—")+"<i>ouvert le "+svuJ(x.creeLe)+"</i></span>"
      +"<span>"+(arch?"<b class='svis'>"+esc(x.issue||"Clos")+"</b><i>le "+svuJ(x.bougeLe)+"</i>":"<span class='svst' style='background:"+c[0]+";color:"+c[1]+"'>"+svuEt(x.etape)+"</span>"+(x.enRetard?"<i class='svlate'>sans changement depuis "+x.joursSansBouger+" j</i>":""))+"</span></div>"}).join("")+"</section>";
  if(SVU.recl)h+=svuReclHtml();
  if(SVU.nouv)h+=svuNouvHtml();
  h+="<div class='muted svfoot'>Les dossiers en cours qui n'ont pas changé depuis 7 jours sont relancés dans la to-do de l'accueil, puis tous les 7 jours. · <button class='link' data-act='svuLegacy' data-v='1'>Outils des retours du site (mail type, réponses types)</button></div>";
  app.innerHTML=h+"</div>"+(RS.pop&&RS.d?rsPopHtml():"")}
function svuReclHtml(){var r=SVU.recl,x=(SVU.d||[]).filter(function(y){return y.source===r.s&&y.sid===r.id})[0];if(!x)return"";
  return"<div class='mkpo' data-act='svuReclFerme'></div><section class='svpop'><h3>Classer le dossier "+esc(x.num)+"</h3><div class='muted'>"+esc(x.client)+" · "+esc([x.objet,x.probleme].filter(Boolean).join(" · "))+"</div><div class='svkinds'>"
   +"<button class='mkkind' data-act='svuSetType' data-t='pose'><b>"+SVTY.pose[0]+"</b><span>Une pièce que nous avons posée lors d'une réparation ne marche pas.</span></button>"
   +"<button class='mkkind' data-act='svuSetType' data-t='trott'><b>"+SVTY.trott[0]+"</b><span>La trottinette elle-même, achetée chez nous, est en panne.</span></button></div>"
   +"<div class='muted'>⚠️ Ce choix est définitif.</div><button class='sec' data-act='svuReclFerme'>Annuler</button></section>"}
function svuMemo(){return"<details class='card svmemo'"+(ACCO["sv-memo"]?" open":"")+" data-acc='sv-memo'><summary>ℹ️ Quelle catégorie choisir ?</summary><div class='svmg'>"
  +"<div><b>"+SVTY.pose[0]+"</b>Une pièce que <u>nous avons posée</u> lors d'une réparation ne marche pas (ex : batterie changée le mois dernier). Le client laisse sa trottinette.</div>"
  +"<div><b>"+SVTY.trott[0]+"</b>La <u>trottinette achetée chez nous</u> (neuve ou d'occasion) est en panne. Le client la laisse.</div>"
  +"<div><b>"+SVTY.achat[0]+"</b>Une pièce ou un accessoire <u>acheté au comptoir</u> ne marche pas (ex : chargeur). Se crée depuis le ticket de caisse du client.</div>"
  +"<div><b>"+SVTY.site[0]+"</b>Un retour ou un défaut sur une <u>commande du site internet</u>.</div>"
  +"<div><b>"+SVTY.fourn[0]+"</b>Une pièce de <u>notre stock</u> à renvoyer au fournisseur (arrivée cassée, mauvaise référence). Pas de client.</div>"
  +"</div><div class='muted'>La catégorie se choisit une fois, à la création. Elle ne se change plus ensuite.</div></details>"}
function svuNouvHtml(){
  return"<div class='mkpo' data-act='svuNouvFerme'></div><section class='mkpan'><div class='mkph'><h3>Nouveau SAV</h3><button class='link' data-act='svuNouvFerme' aria-label='Fermer'>✕</button></div><div class='muted'>Qu'est-ce qui revient ?</div><div class='svnk'>"
   +"<button class='mkkind' data-act='svuNouvGo' data-k='pec'><b>🔧 🛴 Le client laisse sa trottinette</b><span>Pièce posée chez nous ou trottinette achetée chez nous. Crée une prise en charge en cochant « Sous garantie ». Elle arrive ici, et tu choisis une fois : pièce posée ou trottinette.</span></button>"
   +"<button class='mkkind' data-act='svuNouvGo' data-k='achat'><b>🛒 Pièce achetée en boutique</b><span>Se fait depuis le ticket : fiche du client → Achats → Garantie. Le dossier arrive ici tout seul.</span></button>"
   +"<button class='mkkind' data-act='svuNouvGo' data-k='site'><b>📦 Commande du site</b><span>Retour ou défaut sur une commande en ligne.</span></button>"
   +"<button class='mkkind' data-act='svuNouvGo' data-k='fourn'><b>↩ Retour de pièce au fournisseur</b><span>Pièce de stock à renvoyer (défectueuse, mauvaise référence…).</span></button>"
   +"</div></section>"}
document.addEventListener("input",function(e){var t=e.target;if(t&&t.id==="svu-q"){SVU.q=t.value;var p=t.selectionStart;vSav();var n=document.getElementById("svu-q");if(n){n.focus();try{n.setSelectionRange(p,p)}catch(x){}}}});
ACTS.svuVue=function(b){SVU.vue=b.dataset.v;render()};
ACTS.svuEtape=function(b){SVU.et=b.dataset.e;render()};
ACTS.svuType=function(b){SVU.ty=b.dataset.t;render()};
ACTS.svuLegacy=function(b){SVU.legacy=b.dataset.v==="1";if(!SVU.legacy){RS.nouv=false;SVU.d=null}render();window.scrollTo(0,0)};
ACTS.svuOuvre=function(b){var s=b.dataset.s,id=+b.dataset.id;
  if(s==="rep"){TAB="enc";ATSUB="liste";ouvrirFiche(id);return}
  if(s==="sav"){ACTS.svOuvre({dataset:{id:id}});return}
  if(RS.d){RS.pop=id;render()}else{rsLoad();setTimeout(function(){RS.pop=id;render()},600)}};
ACTS.svuReclasse=function(b){SVU.recl={s:b.dataset.s,id:+b.dataset.id};render()};
ACTS.svuReclFerme=function(){SVU.recl=null;render()};
ACTS.svuSetType=function(b){var r=SVU.recl;if(!r)return;api("/savu/type",{source:r.s,sid:r.id,type:b.dataset.t}).then(function(){(SVU.d||[]).forEach(function(x){if(x.source===r.s&&x.sid===r.id){x.type=b.dataset.t;x.typeDevine=false}});SVU.recl=null;render()}).catch(function(e){alert(e.message)})};
ACTS.svuNouv=function(){SVU.nouv=true;render()};
ACTS.svuNouvFerme=function(){SVU.nouv=false;render()};
ACTS.svuNouvGo=function(b){var k=b.dataset.k;SVU.nouv=false;
  if(k==="pec"){ACTS.creer({dataset:{k:"prise"}});return}
  if(k==="achat"){TAB="cli";render();return}
  SVU.legacy=true;RS.nouv=true;RS.type=k==="fourn"?"fournisseur":"retour";render();window.scrollTo(0,0)};
`;
