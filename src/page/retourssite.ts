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
    +(r.type==="fournisseur"?"":r.type==="garantie"&&r.livre?"<div class='muted'>Livré le "+esc(r.livre.split("-").reverse().join("/"))+"</div>":rsDelai(r))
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

// ---------- SAV : tickets (liste + fiche) ----------
var SVU={d:null,busy:false,vue:"cours",et:"cours",ty:"tous",q:"",nouv:null,legacy:false,msg:"",fiche:0,fd:null,facs:null,mail:null,msgCli:-1,tpl:null,four:null},SVUR=null,SVURT=0;
var SVTY={pose:["🔧 Pièce posée","#1d4f91","#eaf1fb"],achat:["🛒 Pièce ou accessoire","#6d4ab8","#f0ebfa"],trott:["🛴 Trottinette","#2e6b45","#e3f0e7"],site:["📦 Commande site","#c2410c","#fff1e8"],fourn:["↩ Retour au grossiste","#55554f","#f0f0ec"]};
// Déroulé d'un ticket
var SVET=[["recu","Demande reçue"],["verif","Vérification"],["demande","Demande au grossiste"],["reponse","Réponse du grossiste"],["piece","Pièce du grossiste"],["traitement","Réparation / échange"],["clos","Clos"]];
var SVETC={recu:["#fff1db","#8a5a00"],verif:["#fff1db","#8a5a00"],demande:["#fdecea","#b42318"],reponse:["#f0ebfa","#6d4ab8"],piece:["#f0ebfa","#6d4ab8"],traitement:["#eaf1fb","#1d4f91"],clos:["#f0f0ec","#55554f"]};
// Compteurs de la liste (regroupent les étapes)
var SVGRP=[["cours","En cours",null],["averif","À diagnostiquer / vérifier",["recu","verif"]],["ademander","Demande à faire",["demande"]],["grossiste","Chez le grossiste",["reponse","piece"]],["traiter","À réparer / échanger",["traitement"]]];
// Messages types par défaut (remplacés par ceux de Process → Messages types, catégories « SAV client » et « SAV fournisseur », s'il y en a)
var SVMCLI=[["Demande de garantie prise en compte","Bonjour [prénom], nous avons bien pris en compte votre demande de garantie pour votre [pièce]. Nous vous tenons au courant de chaque étape. Turn Shop [boutique]"],
 ["Demande transmise au fabricant","Bonjour [prénom], votre demande de garantie a été transmise au fabricant. Le délai dépend de lui ; nous vous prévenons dès que nous avons sa réponse. Turn Shop [boutique]"],
 ["Garantie acceptée : c'est prêt","Bonjour [prénom], bonne nouvelle : la garantie a été acceptée et votre [pièce] est prêt(e). Vous pouvez passer chez Turn Shop [boutique]."],
 ["Garantie non applicable (après diagnostic)","Bonjour [prénom], après diagnostic de votre [pièce], la panne constatée ([motif]) n'entre pas dans les conditions de garantie du fabricant. Nous pouvons vous proposer une réparation à tarif préférentiel : n'hésitez pas à nous appeler. Turn Shop [boutique]"],
 ["Garantie refusée par le fabricant","Bonjour [prénom], après analyse, le fabricant a refusé la prise en charge sous garantie de votre [pièce] : [motif]. Nous en sommes désolés et pouvons vous proposer une réparation à tarif préférentiel : appelez-nous. Turn Shop [boutique]"]];
var SVMFOU=[["Demande de garantie pièce","Demande de garantie – [pièce] – Turn Shop","Bonjour,\\n\\nNous vous contactons pour une demande de garantie :\\n\\n– Pièce : [pièce]\\n– Achetée / posée le : [date]\\n– Problème constaté : [problème]\\n– Diagnostic : [diagnostic]\\n– Notre référence : [n° dossier]\\n\\nVous trouverez votre facture et des photos en pièces jointes.\\nMerci de nous indiquer la marche à suivre pour le retour ou le remplacement.\\n\\nBonne journée,\\nTurn Shop [boutique]"],
 ["Demande de RMA trottinette","Demande de RMA – [pièce] – Turn Shop","Bonjour,\\n\\nNous vous contactons pour une demande de RMA :\\n\\n– Trottinette : [pièce]\\n– Achetée le : [date]\\n– Problème constaté : [problème]\\n– Diagnostic : [diagnostic]\\n– Notre référence : [n° dossier]\\n\\nVous trouverez votre facture et des photos en pièces jointes.\\nMerci de nous indiquer la marche à suivre.\\n\\nBonne journée,\\nTurn Shop [boutique]"],
 ["Relance","Relance demande de garantie[RMA] – Turn Shop","Bonjour,\\n\\nSauf erreur de notre part, nous n'avons pas encore eu de retour sur notre demande du [date demande][RMA] concernant : [pièce].\\n\\nPourriez-vous nous dire où en est le dossier ?\\n\\nMerci d'avance,\\nTurn Shop [boutique]"]];
function svuCharge(){if(SVU.d===null&&!SVU.busy){SVU.busy=true;api("/savu").then(function(d){SVU.d=d.dossiers;SVU.durees=d.durees;SVUR=d.retard;SVURT=Date.now();SVU.busy=false;if(TAB==="rsite")render()}).catch(function(e){SVU.d=[];SVU.msg=e.message;SVU.busy=false;if(TAB==="rsite")render()})}}
function svuRetard(){if(TOK&&(SVUR===null||Date.now()-SVURT>5*60000)){SVURT=Date.now();api("/savu/retard").then(function(d){var a=SVUR;SVUR=d.retard;if(a!==SVUR&&typeof render==="function")render()}).catch(function(){})}return SVUR}
function svuEt(k,x){if(k==="traitement"&&x)return x.reparationId?"Réparation":"Échange ou remboursement";var e=SVET.filter(function(y){return y[0]===k})[0];return e?e[1]:k}
function svuJ(s){if(!s)return"";var d=new Date(s);return("0"+d.getDate()).slice(-2)+"/"+("0"+(d.getMonth()+1)).slice(-2)+"/"+d.getFullYear()}
function svuTag(x){if(!x.type)return"<span class='svtag devine'>❓ À classer</span>";var t=SVTY[x.type];return"<span class='svtag' style='background:"+t[2]+";color:"+t[1]+"'>"+t[0]+"</span>"}
function svuGar(g){if(!g)return["Garantie : facture à rattacher","#8a5a00","#fff1db"];if(!g.ok)return["❌ Garantie terminée le "+svuJ(g.fin),"#b42318","#fdecea"];var m=Math.floor(g.resteJours/30);return["✅ Sous garantie · encore "+(m>=1?m+" mois":g.resteJours+" jours"),"#1f4d31","#e3f0e7"]}
function svuGrp(k){var g=SVGRP.filter(function(y){return y[0]===k})[0];return g?g[2]:null}
function vSav(){
  if(SVU.legacy){vRsite();var b=document.createElement("div");b.innerHTML="<button class='link svback' data-act='svuLegacy' data-v='0'>‹ SAV</button>";app.insertBefore(b.firstChild,app.firstChild);return}
  if(SVU.fiche){vSavTicket();return}
  svuCharge();if(!RS.d)rsLoad();
  if(!SVU.d){app.innerHTML="<div class='svv'><div class='card'>Chargement…</div></div>";return}
  var D=SVU.d,arch=SVU.vue==="arch",ouv=D.filter(function(x){return x.etape!=="clos"}),fer=D.filter(function(x){return x.etape==="clos"});
  var h="<div class='svv'><div class='svtop'><h2>SAV</h2><div class='prtabs'><button class='"+(arch?"":"on")+"' data-act='svuVue' data-v='cours'>En cours <i>"+ouv.length+"</i></button><button class='"+(arch?"on":"")+"' data-act='svuVue' data-v='arch'>Archives <i>"+fer.length+"</i></button></div><button class='svnew' data-act='svuNouv'>+ Nouveau SAV</button></div>"
    +(SVU.msg?"<div class='pmsg'>"+esc(SVU.msg)+"</div>":"");
  if(!arch){h+="<div class='svcnt'>"+SVGRP.map(function(e){var L=e[2]?ouv.filter(function(x){return e[2].indexOf(x.etape)>=0}):ouv,r=L.filter(function(x){return x.enRetard}).length;return"<button class='card svc"+(SVU.et===e[0]?" on":"")+"' data-act='svuEtape' data-e='"+e[0]+"'><span>"+e[1]+"</span><b>"+L.length+"</b>"+(r?"<i>"+r+" à réactualiser</i>":"")+"</button>"}).join("")+"</div>"}
  var nc=D.filter(function(x){return !x.type&&x.etape!=="clos"}).length;
  h+="<div class='svfil'><span class='muted'>Type</span>"+[["tous","Tous"]].concat(Object.keys(SVTY).map(function(k){return[k,SVTY[k][0]]})).concat(nc?[["aclasser","❓ À classer ("+nc+")"]]:[]).map(function(t){return"<button class='prchip"+(SVU.ty===t[0]?" on":"")+"' data-act='svuType' data-t='"+t[0]+"'>"+t[1]+"</button>"}).join("")+"<label class='prq svq'><input id='svu-q' placeholder='Client, produit, n° SAV, PC, facture, commande, RMA…' value='"+esc(SVU.q)+"' autocomplete='off'></label></div>";
  h+=svuMemo();
  var G=svuGrp(SVU.et),q=SVU.q.toLowerCase(),L=(arch?fer:ouv).filter(function(x){return(arch||!G||G.indexOf(x.etape)>=0)&&(SVU.ty==="tous"||(SVU.ty==="aclasser"?!x.type:x.type===SVU.ty))&&(!q||(x.num+" "+x.client+" "+x.objet+" "+x.probleme+" "+x.rma+" "+x.pc+" "+x.facture+" "+x.commande+" "+x.fournisseur).toLowerCase().indexOf(q)>=0)});
  if(arch)L.sort(function(a,b){return(b.bougeLe||"").localeCompare(a.bougeLe||"")});
  h+="<section class='card svlist'><div class='svrow svh'><span>Ticket</span><span>Client</span><span>Problème</span><span>Rattaché à</span><span>"+(arch?"Résultat":"Étape")+"</span></div>";
  if(!L.length)h+="<div class='muted' style='padding:16px 18px'>Aucun ticket.</div>";
  h+=L.map(function(x){var c=SVETC[x.etape]||SVETC.recu,lien=[x.pc,x.facture?"Facture "+x.facture:"",x.commande?"Commande "+x.commande:""].filter(Boolean).join(" · ");
    return"<div class='svrow"+(x.enRetard?" late":"")+"' data-act='svuOuvre' data-id='"+x.id+"'><b>"+esc(x.num)+"</b><span><b>"+esc(x.client||"—")+"</b><i>"+esc(x.magasin||"")+"</i></span>"
      +"<span>"+svuTag(x)+"<span class='svpb'>"+esc([x.objet,x.probleme].filter(Boolean).join(" · ")||"—")+"</span></span>"
      +"<span class='muted'>"+(esc(lien)||"<b style='color:#8a5a00'>Facture à rattacher</b>")+"<i>ouvert le "+svuJ(x.creeLe)+"</i></span>"
      +"<span>"+(arch?"<b class='svis'>"+esc(x.issue||"Clos")+"</b><i>le "+svuJ(x.bougeLe)+"</i>":"<span class='svst' style='background:"+c[0]+";color:"+c[1]+"'>"+esc(svuEt(x.etape,x))+"</span>"+(x.enRetard?"<i class='svlate'>même étape depuis "+x.joursSansBouger+" j</i>":""))+"</span></div>"}).join("")+"</section>";
  if(SVU.nouv)h+=svuNouvHtml();
  h+="<div class='muted svfoot'>Un ticket resté 7 jours dans la même étape crée une tâche « réactualiser » dans la To do Mag. Cocher la tâche, cliquer « Réactualisé » sur le ticket ou changer d'étape relance les 7 jours. · <button class='link' data-act='svuLegacy' data-v='1'>Outils des retours du site (mail type, réponses types)</button>"+(ROLE==="admin"||ROLE==="responsable"?" · <button class='link' data-act='svuDurees'>Durées de garantie</button>":"")+"</div>";
  app.innerHTML=h+"</div>"+(RS.pop&&RS.d?rsPopHtml():"")}
function svuMemo(){return"<details class='card svmemo'"+(ACCO["sv-memo"]?" open":"")+" data-acc='sv-memo'><summary>ℹ️ Comment ça marche ?</summary><div class='svmg'>"
  +"<div><b>1. Demande reçue</b>Bouton « Demande de garantie » sur la prise en charge, ou « + Nouveau SAV » pour une vente au magasin, une vente du site ou une pièce de grossiste. Le technicien fait le diagnostic.</div>"
  +"<div><b>2. Vérification</b>Interne : si on sait que le grossiste refusera (eau, choc…), on clique « Non couvert » et on prévient le client. Sinon on prépare la demande.</div>"
  +"<div><b>3. Demande au grossiste</b>On joint la facture grossiste (PDF), on écrit au grossiste, on clique « Demande envoyée ».</div>"
  +"<div><b>4. et 5. Le grossiste</b>Il accepte (pièce attendue) ou refuse (on prévient le client, le ticket se ferme). Puis la pièce arrive.</div>"
  +"<div><b>6. Réparation ou échange</b>Prise en charge : on répare. Pièce ou commande : on échange ou on rembourse. Le ticket passe dans les archives.</div>"
  +"</div><div class='muted'>Catégories : "+SVTY.pose[0]+" (posée chez nous en réparation) · "+SVTY.trott[0]+" (vendue au magasin) · "+SVTY.achat[0]+" (vendu au magasin) · "+SVTY.site[0]+" (vendu sur le site internet) · "+SVTY.fourn[0]+" (achetée chez un grossiste, pas vendue). Elle se choisit une fois, sur le ticket.</div></details>"}
// ----- Nouveau SAV -----
var SVNQT=0;
var SVNK=[["pec","🛴 Le client laisse sa trottinette","Crée la prise en charge avec « Demande de garantie » : le ticket SAV se crée tout seul, rattaché à elle."],
 ["piece","🛒 Vendu au magasin","Trottinette, pièce détachée, accessoire… acheté en boutique, sans prise en charge."],
 ["site","📦 Vendu sur le site internet","Rétractation, erreur d'envoi, colis cassé, article qui ne fonctionne plus…"],
 ["fourn","↩ Acheté chez un grossiste, pas vendu","Pièce de notre stock avec un problème. Pas de client."]];
var SVMOT={site:["Rétractation","Erreur d'envoi","Colis ou article cassé","Ne fonctionne plus","Autre"],fourn:["Arrivée cassée","Défectueuse","Mauvaise référence reçue","Erreur de commande","Autre"]};
// Vente du site ou pièce de grossiste : le ticket est créé avec son retour (colis, tests, remboursement ou avoir).
function svuNouvRetour(n){
  var f=function(k,l,x){return"<label class='prlab'>"+l+"<input id='sw-"+k+"' value='"+esc(n[k]||"")+"' "+(x||"")+"></label>"},site=n.k==="site",
    h="<div class='svstep'><b>1</b>Le problème</div><div class='prchips'>"+SVMOT[n.k].map(function(m,i){return"<button type='button' class='prchip"+(n.mot===i?" on":"")+"' data-act='svuNouvMot' data-i='"+i+"'>"+esc(m)+"</button>"}).join("")+"</div><textarea id='sw-txt' rows='3' placeholder='"+(site?"Ce que dit le client":"Ce qui ne va pas")+"'>"+esc(n.txt||"")+"</textarea>";
  if(site)h+="<div class='svstep'><b>2</b>La commande du site</div><div class='mk2'>"+f("cmd","N° de commande","placeholder='Ex : #1842'")+f("liv","Livrée le","type='date'")+"</div>"+f("prod","Article concerné","placeholder='Ex : Chargeur 42V'")
    +"<div class='svstep'><b>3</b>Le client</div>"+f("nom","Nom")+"<div class='mk2'>"+f("em","E-mail","type='email'")+f("tel","Téléphone")+"</div>";
  else h+="<div class='svstep'><b>2</b>La pièce et le grossiste</div>"+f("prod","Pièce","placeholder='Ex : Contrôleur 48V'")+"<div class='mk2'>"+f("fou","Grossiste","list='sw-fol' placeholder='Ex : eWheel'")+"<datalist id='sw-fol'>"+(SVU.four||[]).map(function(x){return"<option value='"+esc(x.nom)+"'>"}).join("")+"</datalist>"+f("cmd","N° de commande ou BL")+"</div>"+f("mt","Montant attendu (€, facultatif)","inputmode='decimal'");
  return h+"<div class='mkpf'><button class='sec' data-act='svuNouvFerme'>Annuler</button><button data-act='svuNouvRetourOk'>Créer le ticket</button></div>"}
ACTS.svuNouvMot=function(b){svuNouvLire();SVU.nouv.mot=+b.dataset.i;render()};
var SVNRB=false;
ACTS.svuNouvRetourOk=function(){svuNouvLire();var n=SVU.nouv,site=n.k==="site",t=(n.txt||"").trim();if(SVNRB)return;
  if(n.mot===undefined){alert("Choisis le problème.");return}
  var m=SVMOT[n.k][n.mot];if(m==="Autre"&&!t){alert("Décris le problème.");return}
  if(site&&!(n.cmd||"").trim()){alert("Indique le n° de commande du site.");return}
  SVNRB=true;
  api("/retours-site",{type:!site?"fournisseur":m==="Ne fonctionne plus"?"garantie":"retour",nom:n.nom,email:n.em,telephone:n.tel,commande:n.cmd,produit:n.prod,motif:m==="Autre"?t:m+(t?" : "+t:""),livreLe:n.liv,fournisseur:n.fou,montantCents:Math.round(parseFloat(String(n.mt||"0").replace(",","."))*100)||0})
   .then(function(d){SVNRB=false;SVU.nouv=null;SVU.d=null;RS.d=null;SVU.fd=null;SVU.msgCli=-1;SVU.fiche=d.ticketId||0;render();window.scrollTo(0,0);toastOk("Ticket créé.")}).catch(function(e){SVNRB=false;alert(e.message)})};
function svuFacPicker(n,ctx){
  // ctx : "nouv" (création) ou "fiche" (rattacher plus tard)
  var act=ctx==="nouv"?"svuNouvFac":"svuFacSet",h="";
  h+=(n.facs===null?"<div class='muted'>Chargement des factures…</div>":(n.facs||[]).map(function(f){return"<button type='button' class='mkkind svfac"+(n.vente===f.id?" on":"")+"' data-act='"+act+"' data-id='"+f.id+"'><b>🧾 "+esc(f.numero)+" · "+svuJ(f.le)+" · "+eur(f.total||0)+(f.commande?" · commande "+esc(f.commande):"")+"</b><span>"+esc((f.pc?f.pc+" · ":"")+f.lignes)+"</span></button>"}).join("")+((n.facs||[]).length?"":"<div class='muted'>Aucune facture FS pour ce client.</div>"));
  h+="<button type='button' class='mkkind svfac"+(n.vente===-2?" on":"")+"' data-act='"+act+"' data-id='-2'><b>📄 Facture Shifter (ancien logiciel)</b><span>Saisis son n°, sa date et son montant, et joins le PDF.</span></button>";
  if(n.vente===-2){var x=n.ext||{};h+="<div class='svext'><label class='prlab'>N° de facture Shifter<input id='sv-xn' value='"+esc(x.numero||"")+"' placeholder='Ex : F-2025-0318'></label><label class='prlab'>Date de la facture<input id='sv-xd' type='date' value='"+esc(x.date||"")+"'></label><label class='prlab'>Montant TTC (facultatif)<input id='sv-xt' inputmode='decimal' value='"+esc(x.total||"")+"' placeholder='Ex : 289,00'></label>"
    +(ctx==="nouv"?"<label class='prlab'>PDF de la facture (facultatif)<input id='sv-xf' type='file' accept='application/pdf,image/*'></label>":"<div class='muted'>Le PDF s'ajoute avec « + Photo ou document » dans le bloc Grossiste.</div>")
    +(ctx==="fiche"?"<button data-act='svuExtSave'>Rattacher cette facture</button>":"")+"</div>"}
  if(ctx==="nouv")h+="<button type='button' class='mkkind svfac"+(n.vente===-1?" on":"")+"' data-act='svuNouvFac' data-id='-1'><b>❓ Je ne retrouve pas la facture</b><span>Le ticket est créé, tu pourras la rattacher plus tard.</span></button>";
  return h}
function svuFacRow(f){return"<span class='dvav'>🧾</span><span class='dvci'><b>Facture "+esc(f.numero)+"</b><span>"+esc([f.client?((f.client.prenom||"")+" "+(f.client.nom||"")).trim():"sans client",svuJ(f.le),eur(f.total||0),f.commande?"commande "+f.commande:""].filter(Boolean).join(" · "))+"</span></span>"}
function svuNouvHtml(){var n=SVU.nouv;
  var h="<div class='mkpo' data-act='svuNouvFerme'></div><section class='mkpan'><div class='mkph'><h3>Nouveau SAV</h3><button class='link' data-act='svuNouvFerme' aria-label='Fermer'>✕</button></div>";
  if(!n.k)return h+"<div class='muted'>Qu'est-ce qui revient ?</div><div class='svnk'>"
   +SVNK.map(function(k){return"<button class='mkkind' data-act='svuNouvK' data-k='"+k[0]+"'><b>"+k[1]+"</b><span>"+k[2]+"</span></button>"}).join("")+"</div></section>";
  h+="<div class='svk'><b>"+SVNK.filter(function(k){return k[0]===n.k})[0][1]+"</b> <button class='link' data-act='svuNouv'>Changer</button></div>";
  if(n.k==="site"||n.k==="fourn")return h+svuNouvRetour(n)+"</section>";
  h+="<div class='svstep'><b>1</b>La facture ou le client</div>";
  if(n.client)h+="<div class='dvcc on'>"+dvCliRow(n.client.nom,n.client.tel,n.client.email)+"<button class='link' data-act='svuNouvCli' data-v='0'>Changer</button></div>";
  if(n.facSeule)h+="<div class='dvcc on'>"+svuFacRow(n.facSeule)+"<button class='link' data-act='svuNouvCli' data-v='0'>Changer</button></div>";
  if(n.facSeule&&!n.client)h+="<div class='muted'>Cette facture n'a pas de client. Tu peux en rattacher un (facultatif) :</div>";
  if(!n.client){
    if(n.creer){var c=n.creer;h+="<div class='svext'><div class='mk2'><label class='prlab'>Prénom<input id='sv-cp' value='"+esc(c.prenom||"")+"'></label><label class='prlab'>Nom<input id='sv-cn' value='"+esc(c.nom||"")+"'></label></div><div class='mk2'><label class='prlab'>Téléphone<input id='sv-ct' value='"+esc(c.tel||"")+"'></label><label class='prlab'>E-mail<input id='sv-ce' value='"+esc(c.email||"")+"'></label></div><div class='mkpf'><button class='sec' data-act='svuNouvCreer' data-v='0'>Annuler</button><button data-act='svuNouvCreerOk'>Créer le client</button></div></div>"}
    else{h+="<input id='sv-cq' class='svq1' placeholder='"+(n.facSeule?"Nom, téléphone ou e-mail du client":"N° de facture FS, n° de commande, nom, téléphone ou e-mail")+"' value='"+esc(n.q||"")+"' autocomplete='off'>";
      if(n.res){var cl=n.res.clients||[],fa=n.facSeule?[]:(n.res.factures||[]);
        h+=(cl.length||fa.length?"<div class='dvcl'>"+fa.map(function(f,i){return"<button type='button' class='dvcc' data-act='svuNouvFacDirect' data-i='"+i+"'>"+svuFacRow(f)+"<span class='dvcgo'>Choisir ›</span></button>"}).join("")
          +cl.map(function(c,i){return"<button type='button' class='dvcc' data-act='svuNouvCli' data-i='"+i+"'>"+dvCliRow((c.prenom||"")+" "+(c.nom||""),c.telephone,c.email)+"<span class='dvcgo'>Choisir ›</span></button>"}).join("")+"</div>":"<div class='muted'>Aucun client ni facture trouvé.</div>")}
      h+="<button class='link svnc' data-act='svuNouvCreer' data-v='1'>+ Nouveau client (ex : client de l'époque Shifter pas encore dans FS)</button>"}}
  if(n.client||n.facSeule){
    if(!n.facSeule)h+="<div class='svstep'><b>2</b>La facture d'origine</div>"+svuFacPicker(n,"nouv");
    h+="<div class='svstep'><b>"+(n.facSeule?2:3)+"</b>Ce qui a été vendu</div><div class='svkinds'>"+["trott","achat","pose"].map(function(k){return"<button class='mkkind"+(n.type===k?" on":"")+"' data-act='svuNouvT' data-t='"+k+"'><b>"+SVTY[k][0]+"</b><span>"+{trott:"Vendue au magasin",achat:"Pièce détachée, casque, antivol…",pose:"Montée à l'atelier, rapportée seule"}[k]+"</span></button>"}).join("")+"</div>"
     +"<div class='svstep'><b>"+(n.facSeule?3:4)+"</b>L'article et le problème</div><input id='sv-no' value='"+esc(n.objet||"")+"' placeholder='Article (ex : Chargeur 42V)'><textarea id='sv-np' rows='3' placeholder='Ce que dit le client'>"+esc(n.pb||"")+"</textarea>"
     +"<div class='mkpf'><button class='sec' data-act='svuNouvFerme'>Annuler</button><button data-act='svuNouvCree'>Créer le ticket</button></div>"}
  return h+"</section>"}
function svuNouvLire(){var n=SVU.nouv;if(!n)return;var g=function(id){var x=document.getElementById(id);return x?x.value:null};var a;
  a=g("sv-cq");if(a!==null)n.q=a;a=g("sv-no");if(a!==null)n.objet=a;a=g("sv-np");if(a!==null)n.pb=a;["nom","em","tel","cmd","prod","liv","fou","mt","txt"].forEach(function(k){var y=g("sw-"+k);if(y!==null)n[k]=y});
  if(document.getElementById("sv-xn")){n.ext={numero:g("sv-xn"),date:g("sv-xd"),total:g("sv-xt")};var f=document.getElementById("sv-xf");if(f&&f.files&&f.files[0])n.extFile=f.files[0]}
  if(n.creer&&document.getElementById("sv-cn"))n.creer={prenom:g("sv-cp"),nom:g("sv-cn"),tel:g("sv-ct"),email:g("sv-ce")}}
function svuNouvChercher(){var n=SVU.nouv;if(!n)return;var q=(n.q||"").trim(),t=++SVNQT;if(q.length<2){n.res=null;svuNouvRefresh();return}
  api("/savu/cherche?q="+encodeURIComponent(q)).then(function(d){if(t!==SVNQT||!SVU.nouv)return;n.res=d;svuNouvRefresh()}).catch(function(){})}
function svuNouvRefresh(){var el=document.getElementById("sv-cq"),p=el?el.selectionStart:0;render();var e2=document.getElementById("sv-cq");if(e2){e2.focus();try{e2.setSelectionRange(p,p)}catch(x){}}}
document.addEventListener("input",function(e){var t=e.target;if(t&&t.id==="sv-cq"&&SVU.nouv){SVU.nouv.q=t.value;clearTimeout(SVU.nqt);SVU.nqt=setTimeout(svuNouvChercher,250)}});
function svuNouvChoisirClient(c){var n=SVU.nouv;n.client={id:c.id,nom:((c.prenom||"")+" "+(c.nom||"")).trim(),tel:c.telephone,email:c.email};if(n.facSeule){render();return}n.facs=null;render();
  api("/savu/factures?client="+c.id).then(function(d){n.facs=d.factures;render()}).catch(function(){n.facs=[];render()})}
ACTS.svuNouv=function(){SVU.nouv={};render()};
ACTS.svuNouvFerme=function(){SVU.nouv=null;render()};
ACTS.svuNouvK=function(b){var k=b.dataset.k;
  if(k==="pec"){SVU.nouv=null;ACTS.creer({dataset:{k:"prise"}});return}
  if(k==="piece"){SVU.nouv={k:"piece",type:"achat",vente:0};render();var x=document.getElementById("sv-cq");if(x)x.focus();return}
  SVU.nouv={k:k};render();
  if(k==="fourn"&&!SVU.four)api("/savu/fournisseurs").then(function(d){SVU.four=d.fournisseurs;svuNouvLire();render()}).catch(function(){})};
ACTS.svuNouvCli=function(b){svuNouvLire();var n=SVU.nouv;if(b.dataset.v==="0"){n.client=null;n.facs=null;n.vente=0;n.facSeule=null;n.res=null;n.q="";render();return}svuNouvChoisirClient(n.res.clients[+b.dataset.i])};
ACTS.svuNouvFacDirect=function(b){svuNouvLire();var n=SVU.nouv,f=n.res.factures[+b.dataset.i];n.vente=f.id;n.facSeule=f;if(f.commande&&!n.commande)n.commande=f.commande;n.res=null;n.q="";if(f.client)svuNouvChoisirClient(f.client);else render()};
ACTS.svuNouvCreer=function(b){svuNouvLire();var n=SVU.nouv;n.creer=b.dataset.v==="1"?{nom:n.q||""}:null;render()};
ACTS.svuNouvCreerOk=function(){svuNouvLire();var n=SVU.nouv,c=n.creer;api("/clients",{prenom:c.prenom,nom:c.nom,telephone:c.tel,email:c.email}).then(function(d){n.creer=null;svuNouvChoisirClient({id:d.id,prenom:c.prenom,nom:c.nom,telephone:c.tel,email:c.email});toastOk("Client créé.")}).catch(function(e){alert(e.message)})};
ACTS.svuNouvFac=function(b){svuNouvLire();var n=SVU.nouv;n.vente=+b.dataset.id;var f=(n.facs||[]).filter(function(y){return y.id===n.vente})[0];if(f&&f.commande&&!n.commande)n.commande=f.commande;render()};
ACTS.svuNouvT=function(b){svuNouvLire();SVU.nouv.type=b.dataset.t;render()};
ACTS.svuNouvCree=function(){svuNouvLire();var n=SVU.nouv;
  if(!n.vente){alert("Choisis la facture d'origine (FS ou Shifter), ou « Je ne retrouve pas la facture ».");return}
  var body={type:n.type,clientId:n.client&&n.client.id,venteId:n.vente>0?n.vente:null,objet:n.objet,probleme:n.pb,commande:n.commande};
  if(n.vente===-2)body.factureExt={numero:n.ext&&n.ext.numero,date:n.ext&&n.ext.date,total:n.ext&&n.ext.total};
  var fichier=n.vente===-2?n.extFile:null;
  api("/savu/ticket",body).then(function(d){
    var fin=function(){SVU.nouv=null;SVU.d=null;SVU.fiche=d.id;SVU.fd=null;SVU.msgCli=0;render();window.scrollTo(0,0)};
    if(!fichier){fin();return}
    var r=new FileReader();r.onload=function(){var s=String(r.result);api("/savu/ticket/pdf",{id:d.id,nom:fichier.name,mime:fichier.type,data:s.slice(s.indexOf(",")+1)}).then(fin).catch(function(e){alert("Ticket créé, mais le PDF n'a pas pu être ajouté : "+e.message);fin()})};r.readAsDataURL(fichier)
  }).catch(function(e){alert(e.message)})};
// ----- Fiche ticket -----
function svuCharger(){var id=SVU.fiche;api("/savu/ticket/"+id).then(function(d){if(SVU.fiche===id){SVU.fd=d;render()}}).catch(function(e){alert(e.message);SVU.fiche=0;render()})}
function svuModeles(){if(SVU.tpl)return SVU.tpl;SVU.tpl={cli:SVMCLI,fou:SVMFOU};
  api("/process").then(function(P){var cli=P.filter(function(p){return p.type==="sms"&&/sav client/i.test(p.categorie||"")}).map(function(p){return[p.titre,p.contenu]}),fou=P.filter(function(p){return p.type==="sms"&&/sav fournisseur|sav grossiste/i.test(p.categorie||"")}).map(function(p){var l=String(p.contenu||"").split("\\n"),o=/^objet\\s*:/i.test(l[0])?l.shift().replace(/^objet\\s*:\\s*/i,""):p.titre+" – Turn Shop";return[p.titre,o,l.join("\\n").replace(/^\\n+/,"")]});
    if(cli.length)SVU.tpl.cli=cli;if(fou.length)SVU.tpl.fou=fou;if(TAB==="rsite")render()}).catch(function(){});return SVU.tpl}
// Message client à ouvrir tout seul après une étape (par son titre, pour marcher aussi avec les messages de Process)
function svuMsgPour(re){var T=svuModeles().cli;for(var i=0;i<T.length;i++)if(re.test(T[i][0]))return i;return -1}
function svuVars(s,x){var pr=String(x.client||"").trim().split(" ")[0]||"";return String(s||"").split("[prénom]").join(pr).split("[pièce]").join(x.objet||"la pièce").split("[problème]").join(x.probleme||"").split("[diagnostic]").join(x.diagnostic||"").split("[n° dossier]").join(x.num).split("[boutique]").join(x.magasin||MAG||"").split("[RMA]").join(x.rma?" (RMA "+x.rma+")":"").split("[date]").join(x.factureLe?svuJ(x.factureLe):"…").split("[date demande]").join(x.demandeLe?svuJ(x.demandeLe):"…").split("[motif]").join(x.refusMotif||"[motif]")}
function svuBtn(l,a,k,extra){return"<button class='"+(k==="ko"?"sec mkko":k==="pri"?"":"sec")+"' data-act='svuAct' data-a='"+a+"'"+(extra||"")+">"+l+"</button>"}
function svuGrossChamps(x){var L=(SVU.four||[]).map(function(f){return f.nom}),cur=x.fournisseur||"";
  var fs="<option value=''>— Choisir —</option>"+(cur&&L.indexOf(cur)<0?"<option selected>"+esc(cur)+"</option>":"")+L.map(function(n){return"<option"+(n===cur?" selected":"")+">"+esc(n)+"</option>"}).join("");
  return"<div class='svf3'><label class='prlab'>Grossiste<select id='sv-fo'>"+fs+"</select></label><label class='prlab'>N° RMA (si le grossiste en donne un)<input id='sv-rm' value='"+esc(x.rma)+"'></label></div><div class='muted'>Un grossiste manque ou son email est faux ? Il se règle dans Réglages → Fournisseurs.</div>"}
function svuAFaire(x){var e=x.etape,PEC=!!x.reparationId,mot="<input id='sv-mo' placeholder='Motif (ex : infiltration d’eau, choc) – repris dans le message au client'>",re="↻ Réactualisé",A;
  if(e==="recu")A=["Faire le diagnostic","Le technicien regarde la pièce et note ce qu'il constate.","<textarea id='sv-dg' rows='3' placeholder='Ce que l’atelier a constaté'>"+esc(x.diagnostic)+"</textarea>",svuBtn("Diagnostic fait","diagnostic","pri")];
  else if(e==="verif")A=["Vérifier si la garantie peut s'appliquer","Vérification interne, pas officielle : elle évite d'envoyer au grossiste un dossier perdu d'avance (eau, choc…). Au client, on dit seulement que la panne n'entre pas dans les conditions de garantie.",mot,svuBtn("Ça peut passer : préparer la demande au grossiste","verifOk","pri")+svuBtn("Non couvert par la garantie","nonCouvert","ko")];
  else if(e==="demande")A=["Envoyer la demande au grossiste","Joins la facture grossiste (PDF) dans « Pièces du dossier », écris au grossiste, puis clique « Demande envoyée ».",svuGrossChamps(x),"<button class='sec' data-act='svuMail'>✉ Écrire au grossiste</button>"+svuBtn("Demande envoyée","demandeEnvoyee","pri")];
  else if(e==="reponse")A=["Attendre la réponse du grossiste","Demande envoyée"+(x.demandeLe?" le "+svuJ(x.demandeLe):"")+". Sans nouvelle depuis 7 jours, relance le grossiste puis clique « Réactualisé ».",svuGrossChamps(x)+mot,svuBtn("Accepté : il envoie la pièce","accepte","pri")+svuBtn("Accepté sans pièce (avoir ou remboursement)","accepteSansPiece","")+svuBtn("Refusé par le grossiste","refuse","ko")+"<button class='sec' data-act='svuMail' data-i='2'>✉ Relancer le grossiste</button>"];
  else if(e==="piece")A=["Attendre la pièce du grossiste","Coche quand le colis arrive.","",svuBtn("Pièce reçue","pieceRecue","pri")];
  else if(e==="traitement")A=PEC?["Réparer la trottinette","La prise en charge "+esc(x.pc)+" repasse « à faire » dans l'atelier. « Réparée » la passe en « prêt » (le client reçoit le message habituel « trottinette prête »).","",svuBtn("Réparée (prête à rendre)","repare","pri")]
    :["Échanger ou rembourser le client",x.solution==="Avoir"?"Le grossiste fait un avoir ou rembourse : échange ou remboursement en caisse.":"Échange avec la pièce reçue, ou remboursement en caisse.","",svuBtn("Échangé","echange","pri")+svuBtn("Remboursé","rembourse","")+(x.type==="pose"||x.type==="trott"?svuBtn("Réparé","repare",""):"")];
  if(!A)return"";
  var dep=x.joursSansBouger>0?"dans cette étape depuis "+x.joursSansBouger+" jour"+(x.joursSansBouger>1?"s":""):"étape commencée aujourd'hui";
  return"<div class='svnow"+(x.enRetard?" late":"")+"'><div class='svnowh'><span>À faire maintenant</span><i>"+dep+(x.enRetard?" · tâche « réactualiser » dans la To do Mag":"")+"</i></div><b>"+A[0]+"</b><div class='muted'>"+A[1]+"</div>"+A[2]+"<div class='svfa'>"+A[3]+(e!=="recu"?svuBtn(re,"reactu",""):"")+"</div></div>"}
function svuChecks(x){var P=SVU.fd.pdfs||[],ix=SVET.map(function(e){return e[0]}).indexOf(x.etape),apres=function(k){return ix>SVET.map(function(e){return e[0]}).indexOf(k)},nonC=x.issue==="Non couvert par la garantie",refG=x.issue==="Refusé par le grossiste";
  var gp=P.filter(function(p){return p.kind==="grossiste"});
  var L=[[x.reparationId?"Facture de réparation ou d'achat":"Facture de la commande",x.venteId||x.factureShifter?esc(x.facture)+(x.factureLe?" · "+svuJ(x.factureLe):"")+(x.factureTotal!=null?" · "+eur(x.factureTotal):""):"À rattacher",!!(x.venteId||x.factureShifter),x.clientId||!x.venteId?"<button class='sec' data-act='svuFacs'>"+(x.venteId||x.factureShifter?"Changer":"Choisir la facture")+"</button>":""]];
  if(x.type==="fourn")L=[];
  if(x.reparationId)L.push(["Prise en charge","<button class='link' data-act='svuPec' data-id='"+x.reparationId+"'>"+esc(x.pc)+"</button> ("+esc(x.pcStatut)+")",true,""]);
  else if(x.type!=="fourn")L.push(["Commande",x.commande?esc(x.commande):"Facultatif : n° de commande du site ou de la commande client",!!x.commande||null,""]);
  L.push(["Facture grossiste (PDF)",gp.length?gp.map(function(p){return esc(p.nom)}).join(", "):"À joindre avant la demande au grossiste",gp.length>0||(nonC?null:false),"<label class='sec svup'>Joindre le PDF<input type='file' id='sv-pdfg' accept='application/pdf,image/*'></label>"]);
  if(!nonC){L.push(["Demande faite au grossiste",x.demandeLe?"Le "+svuJ(x.demandeLe)+(x.fournisseur?" · "+esc(x.fournisseur):"")+(x.rma?" · RMA "+esc(x.rma):""):"Pas encore",!!x.demandeLe,""]);
    L.push(["Réponse du grossiste",refG?"Refusée : "+esc(x.refusMotif):apres("reponse")?(x.solution==="Avoir"?"Acceptée (avoir ou remboursement)":"Acceptée"):"En attente",refG?"ko":apres("reponse"),""]);
    if(x.solution!=="Avoir"&&!refG)L.push(["Pièce du grossiste reçue",apres("piece")?"Reçue":"En attente",apres("piece"),""])}
  return L.map(function(c){var ok=c[2],ico=ok==="ko"?"❌":ok===true?"✅":ok===null?"➖":"🟠",cls=ok===true?"ok":ok===null?"":ok==="ko"?"ko":"todo";return"<div class='svchk "+cls+"'><span>"+ico+"</span><span><b>"+c[0]+"</b><i>"+c[1]+"</i></span>"+(ok!==true&&c[3]?c[3]:"")+"</div>"}).join("")}
function vSavTicket(){
  if(!SVU.four){SVU.four=[];api("/savu/fournisseurs").then(function(d){SVU.four=d.fournisseurs;if(SVU.fiche)render()}).catch(function(){})}
  if(!SVU.fd||SVU.fd.ticket.id!==SVU.fiche){svuCharger();app.innerHTML="<div class='svv'><div class='card'>Chargement…</div></div>";return}
  var x=SVU.fd.ticket,T=svuModeles(),g=svuGar(x.garantie),clos=x.etape==="clos",site=!!x.retourSiteId,cur=SVET.map(function(e){return e[0]}).indexOf(x.etape);
  var h="<div class='svv svf'><section class='card svfh'><div class='svfh1'><button class='link prback' data-act='svuFerme'>‹ SAV</button><div class='svft'><div class='svfn'><h1>"+esc(x.num)+" · "+esc(x.client||"—")+"</h1>"+svuTag(x)+(x.type!=="fourn"?"<span class='svtag' style='background:"+g[2]+";color:"+g[1]+"'>"+esc(g[0])+"</span>":"")+"</div>"
    +"<div class='muted'>"+esc([x.objet,x.pc?"prise en charge "+x.pc:"",x.commande?"commande "+x.commande:"",x.magasin,"ouvert le "+svuJ(x.creeLe)+(x.creePar&&x.creePar!=="reprise"?" par "+x.creePar:"")].filter(Boolean).join(" · "))+"</div></div>"
    +"<div class='practs'>"+(clos&&!site?"<button class='sec' data-act='svuAct' data-a='rouvrir'>Rouvrir</button>":"")
    +(x.reparationId?"<button class='sec' data-act='svuPec' data-id='"+x.reparationId+"'>Prise en charge "+esc(x.pc)+"</button>":"")+(site?"<button class='sec' data-act='svuSite' data-id='"+x.retourSiteId+"'>"+(x.type==="fourn"?"Ouvrir le retour au grossiste":"Ouvrir le retour du site")+"</button>":"")+"</div></div>";
  if(!x.type)h+="<div class='svcls'><b>❓ Choisis la catégorie de ce ticket</b> (une seule fois, elle ne se change plus) :"+(x.reparationId?["pose","trott"]:["pose","achat","trott","site","fourn"]).map(function(k){return"<button class='sec' data-act='svuSetType' data-t='"+k+"'>"+SVTY[k][0]+"</button>"}).join("")+"</div>";
  h+="<div class='svbar'>"+SVET.map(function(e,i){return"<button class='svbt"+(i<=cur?" on":"")+(i===cur?" cur":"")+"'"+(site||clos||e[0]==="clos"||i===cur?" disabled":" data-act='svuAller' data-e='"+e[0]+"'")+"><span></span>"+esc(svuEt(e[0],x))+"</button>"}).join("")+"</div>";
  if(site&&x.type==="fourn")h+="<div class='svsync'>↩ Retour au grossiste"+(x.commande?" · commande "+esc(x.commande):"")+" : l'avancement (colis renvoyé, avoir ou remplacement reçu) se fait sur le retour.</div>";
  else if(site)h+="<div class='svsync'>📦 Retour du site"+(x.commande?" · commande "+esc(x.commande):"")+" : l'avancement (colis reçu, testé, remboursé) se fait sur le retour, avec ses emails au client.</div>";
  if(clos)h+="<div class='svsync'>"+(x.refusMotif?"❌ "+esc(x.issue)+" : "+esc(x.refusMotif):"✔ Clos : "+esc(x.issue))+(x.bougeLe?" · le "+svuJ(x.bougeLe):"")+"</div>";
  if(!clos&&!site)h+=svuAFaire(x);
  h+="</section><div class='svfg'><div class='svcol'>";
  // Pièces du dossier
  h+="<section class='card'><div class='step'>Pièces du dossier</div><div class='muted'>Tout ce qu'il faut pour un dossier complet. Une ligne orange = à compléter.</div>"+svuChecks(x);
  if(SVU.facs){SVU.facsSel=SVU.facsSel||{facs:SVU.facs,vente:x.venteId||(x.factureShifter?-2:0),ext:x.factureShifter?{numero:x.factureExt,date:(x.factureLe||"").slice(0,10),total:x.factureTotal!=null?String(x.factureTotal/100).replace(".",","):""}:{}};SVU.facsSel.facs=SVU.facs;h+="<div class='svfacs'>"+svuFacPicker(SVU.facsSel,"fiche")+"</div>"}
  h+="</section>";
  // Problème
  h+="<section class='card'><div class='step'>Le problème</div><label class='prlab'>Pièce / produit<input id='sv-ob' value='"+esc(x.objet)+"'></label><label class='prlab'>Ce que dit le client<textarea id='sv-pb' rows='3'>"+esc(x.probleme)+"</textarea></label>"
    +(x.etape!=="recu"||clos||site?"<label class='prlab'>Diagnostic<textarea id='sv-dg' rows='2' placeholder='Ce que l’atelier a constaté'>"+esc(x.diagnostic)+"</textarea></label>":"")
    +(!x.reparationId&&x.type!=="fourn"?"<label class='prlab'>N° de commande (site ou commande client)<input id='sv-cm' value='"+esc(x.commandeLibre||x.commande)+"' placeholder='Ex : #1842'></label>":"")
    +"<div class='svfa'><button class='sec' data-act='svuSave'>Enregistrer</button></div></section>";
  // Grossiste
  if(x.type!=="site"||!site){var autres=(SVU.fd.pdfs||[]);
  h+="<section class='card'><div class='prsth'><div class='step'>Grossiste</div>"+(x.demandeLe?"<span class='svtag' style='background:#f0ebfa;color:#6d4ab8'>Demandé le "+svuJ(x.demandeLe)+"</span>":"")+"</div>"
    +(x.etape==="demande"||x.etape==="reponse"?"":svuGrossChamps(x))
    +"<div class='svfa'><button class='sec' data-act='svuMail'>✉ Écrire au grossiste</button>"+(x.etape==="demande"||x.etape==="reponse"?"":"<button class='sec' data-act='svuSave'>Enregistrer</button>")+"<label class='sec svup'>+ Photo ou document<input type='file' id='sv-pdf' accept='application/pdf,image/*' multiple></label></div>"
    +(autres.length?"<div class='svdocs'>"+autres.map(function(p){return"<button class='prpj' data-act='"+(p.pec?"garPdf":"svuPdf")+"' data-id='"+p.id+"'>"+(p.kind==="grossiste"?"🧾 ":"📎 ")+esc(p.nom)+(p.kind==="grossiste"?" (facture grossiste)":p.kind==="client"?" (facture client)":"")+"</button>"}).join("")+"</div>":"")+"</section>"}
  // Historique
  h+="<section class='card'><div class='step'>Historique</div><div class='dvbar'><input id='sv-nt' placeholder='Ajouter une note…'><button class='sec' data-act='svuNote'>Ajouter</button></div>"
    +SVU.fd.historique.map(function(j){return"<div class='svhist'><span>"+svuJ(j.le)+" "+(j.le?new Date(j.le).toTimeString().slice(0,5):"")+"</span><span>"+esc(j.texte)+"</span><i>"+esc(j.par)+"</i></div>"}).join("")+"</section></div>";
  // Colonne droite
  h+="<aside class='svcol'><section class='card'><div class='step'>Client</div><b>"+esc(x.client||"—")+"</b>"+(x.clientTel?"<div>📞 "+esc(dvTelF?dvTelF(x.clientTel):x.clientTel)+"</div>":"")+(x.clientEmail?"<div>✉ "+esc(x.clientEmail)+"</div>":"")+(x.clientId?"<button class='link' data-act='svClient' data-cid='"+x.clientId+"'>Voir la fiche client →</button>":(x.type!=="fourn"?"<div class='muted'>Pas de client sur la facture.</div>":""))+"</section>";
  if(x.type!=="fourn"){var G=x.garantie;h+="<section class='card'><div class='step'>Garantie</div>"+(G?"<div class='svln'><span>Facture du</span><b>"+svuJ(G.debut)+"</b></div><div class='svln'><span>Durée ("+esc(SVTY[x.type]?SVTY[x.type][0]:"")+")</span><b>"+G.mois+" mois</b></div><div class='svln'><span>Fin</span><b>"+svuJ(G.fin)+"</b></div><div class='svgb'><b style='width:"+Math.max(0,Math.min(100,Math.round(G.resteJours/(G.mois*30.4)*100)))+"%;background:"+(G.ok?"#2e6b45":"#b42318")+"'></b></div><div style='font-weight:600;color:"+g[1]+"'>"+esc(g[0])+"</div>":"<div class='muted'>"+(x.type?"Rattache la facture d'origine pour savoir si c'est encore sous garantie.":"Choisis d'abord la catégorie et rattache la facture.")+"</div>")+"</section>";
  h+="<section class='card'><div class='step'>Prévenir le client</div>"+T.cli.map(function(m,i){return"<button type='button' class='mkkind svmsg"+(SVU.msgCli===i?" on":"")+"' data-act='svuMsgCli' data-i='"+i+"'><b>"+esc(m[0])+"</b></button>"}).join("");
  if(SVU.msgCli>=0&&T.cli[SVU.msgCli]){var tx=svuVars(T.cli[SVU.msgCli][1],x);h+="<textarea id='sv-mc' rows='6' class='svbul'>"+esc(tx)+"</textarea><div class='svfa'><button class='sec' data-act='svuCopie' data-src='sv-mc'>Copier</button>"+(x.clientTel?"<a class='btnlike' href='sms:"+esc(String(x.clientTel).replace(/[^0-9+]/g,""))+"?&body="+encodeURIComponent(tx)+"'>Ouvrir en SMS</a>":"")+(x.clientEmail?"<a class='btnlike sec' href='mailto:"+esc(x.clientEmail)+"?subject="+encodeURIComponent("Votre demande de garantie – Turn Shop")+"&body="+encodeURIComponent(tx)+"'>Ouvrir en email</a>":"")+"</div>"}
  h+="<div class='muted'>Le message est prêt : rien ne part tout seul. Messages modifiables dans Process → Messages types (catégorie « SAV client »).</div></section>"}
  h+="</aside></div></div>";
  if(SVU.mail)h+=svuMailHtml(x);
  app.innerHTML=h}
function svuMailHtml(x){var T=svuModeles(),m=SVU.mail,t=T.fou[m.i]||T.fou[0],f=(SVU.four||[]).filter(function(y){return y.nom===x.fournisseur})[0];
  var obj=svuVars(t[1],x),txt=svuVars(t[2],x),to=f&&f.email?f.email:"";
  return"<div class='mkpo' data-act='svuMailFerme'></div><section class='mkpan'><div class='mkph'><h3>Écrire au grossiste</h3><button class='link' data-act='svuMailFerme'>✕</button></div><div class='muted'>Message type</div>"
   +T.fou.map(function(y,i){return"<button type='button' class='mkkind"+(m.i===i?" on":"")+"' data-act='svuMailT' data-i='"+i+"'><b>"+esc(y[0])+"</b></button>"}).join("")
   +"<label class='prlab'>À<input id='sv-mto' value='"+esc(to)+"' placeholder='Email du grossiste'></label><label class='prlab'>Objet<input id='sv-mob' value='"+esc(obj)+"'></label><label class='prlab'>Message (rempli avec le ticket, modifiable)<textarea id='sv-mtx' rows='14'>"+esc(txt)+"</textarea></label>"
   +"<div class='muted'>Pense à joindre la facture et les photos depuis ta messagerie. FS n'envoie rien tout seul.</div><div class='mkpf'><button class='sec' data-act='svuCopie' data-src='sv-mtx'>Copier</button><button data-act='svuMailOuvre'>Ouvrir dans ma messagerie</button></div>"
   +"<div class='muted'>Messages modifiables dans Process → Messages types (catégorie « SAV fournisseur », 1re ligne « Objet : … »).</div></section>"}
function svuLire(){var g=function(id){var e=document.getElementById(id);return e?e.value:undefined};return{objet:g("sv-ob"),probleme:g("sv-pb"),diagnostic:g("sv-dg"),fournisseur:g("sv-fo"),rma:g("sv-rm"),commande:g("sv-cm"),motif:g("sv-mo")}}
async function svuMaj(o){var b=svuLire();Object.keys(o||{}).forEach(function(k){b[k]=o[k]});b.id=SVU.fiche;var d=await api("/savu/ticket/maj",b);
  if(d.statutPec&&d.reparationId){try{await api("/reparations/maj",{repairId:d.reparationId,statut:d.statutPec})}catch(e){alert("Ticket mis à jour, mais le statut de la prise en charge n'a pas pu changer : "+e.message)}}
  SVU.fd=null;SVU.d=null;SVUR=null;svuCharger();return d}
ACTS.svuOuvre=function(b){SVU.fiche=+b.dataset.id;SVU.fd=null;SVU.facs=null;SVU.mail=null;SVU.msgCli=-1;render();window.scrollTo(0,0);if(!SVU.four)api("/savu/fournisseurs").then(function(d){SVU.four=d.fournisseurs;if(SVU.fiche)render()}).catch(function(){SVU.four=[]})};
ACTS.svuFerme=function(){SVU.fiche=0;SVU.fd=null;SVU.facs=null;SVU.d=null;render();window.scrollTo(0,0)};
ACTS.svuSave=function(){svuMaj({}).then(function(){toastOk("Enregistré.")}).catch(function(e){alert(e.message)})};
ACTS.svuSetType=function(b){if(!confirm("Catégorie « "+SVTY[b.dataset.t][0]+" » : ce choix est définitif. On continue ?"))return;svuMaj({type:b.dataset.t}).catch(function(e){alert(e.message)})};
// Avancement du ticket
ACTS.svuAct=function(b){var a=b.dataset.a,x=SVU.fd&&SVU.fd.ticket;if(!x)return;
  if(a==="demandeEnvoyee"&&!x.pdfGrossiste&&!confirm("La facture grossiste (PDF) n'est pas encore jointe au ticket. Marquer quand même la demande comme envoyée ?"))return;
  if(a==="nonCouvert"&&!confirm("Non couvert par la garantie : le ticket se ferme et la prise en charge redevient une réparation normale. Le message pour le client s'ouvre ensuite. On continue ?"))return;
  if(a==="refuse"&&!confirm("Refusé par le grossiste : le ticket se ferme et la prise en charge redevient une réparation normale. Le message pour le client s'ouvre ensuite. On continue ?"))return;
  if(a==="rouvrir"&&!confirm("Rouvrir ce ticket ? Il repart à « Demande reçue »."))return;
  if((a==="echange"||a==="rembourse"||a==="repare")&&!confirm({echange:"Client échangé : le ticket se ferme.",rembourse:"Client remboursé : le ticket se ferme.",repare:x.reparationId?"Réparée : la prise en charge passe en « prêt » et le ticket se ferme.":"Réparé : le ticket se ferme."}[a]+" On continue ?"))return;
  var msg=a==="nonCouvert"?/non applicable|non couvert/i:a==="refuse"?/refus/i:a==="demandeEnvoyee"?/transmise|fabricant|fournisseur/i:(a==="repare"||a==="echange")?/prêt|accept/i:null;
  svuMaj({action:a}).then(function(){SVU.msgCli=msg?svuMsgPour(msg):-1;toastOk(a==="reactu"?"Réactualisé : 7 jours de plus.":"C'est noté.");window.scrollTo(0,0)}).catch(function(e){alert(e.message)})};
ACTS.svuAller=function(b){var e=b.dataset.e;if(!confirm("Revenir / passer à l'étape « "+svuEt(e,SVU.fd.ticket)+" » ?"))return;svuMaj({action:"aller",phase:e}).catch(function(x){alert(x.message)})};
ACTS.svuNote=function(){var n=document.getElementById("sv-nt");if(!n||!n.value.trim())return;api("/savu/ticket/note",{id:SVU.fiche,texte:n.value}).then(function(){SVU.fd=null;svuCharger()}).catch(function(e){alert(e.message)})};
ACTS.svuFacs=function(){var x=SVU.fd.ticket;if(SVU.facs){SVU.facs=null;SVU.facsSel=null;render();return}if(!x.clientId){SVU.facs=[];render();return}api("/savu/factures?client="+x.clientId).then(function(d){SVU.facs=d.factures;render()}).catch(function(e){alert(e.message)})};
ACTS.svuFacSet=function(b){var id=+b.dataset.id;if(id===-2){SVU.facsSel.vente=-2;render();return}svuMaj({venteId:id}).then(function(){SVU.facs=null;SVU.facsSel=null}).catch(function(e){alert(e.message)})};
ACTS.svuExtSave=function(){var g=function(i){var e=document.getElementById(i);return e?e.value:""};svuMaj({factureExt:{numero:g("sv-xn"),date:g("sv-xd"),total:g("sv-xt")}}).then(function(){SVU.facs=null;SVU.facsSel=null;toastOk("Facture Shifter rattachée.")}).catch(function(e){alert(e.message)})};
ACTS.svuPec=function(b){var id=+b.dataset.id;SVU.fiche=0;TAB="enc";ATSUB="liste";ouvrirFiche(id)};
ACTS.svuSite=function(b){var id=+b.dataset.id;SVU.fiche=0;SVU.legacy=false;if(RS.d){RS.pop=id;render()}else{rsLoad();setTimeout(function(){RS.pop=id;render()},700)}};
ACTS.svuMsgCli=function(b){SVU.msgCli=+b.dataset.i;render()};
ACTS.svuCopie=function(b){var t=document.getElementById(b.dataset.src);if(!t)return;var ok=function(){toastOk("Copié.")};if(navigator.clipboard)navigator.clipboard.writeText(t.value).then(ok).catch(function(){t.select();document.execCommand("copy");ok()});else{t.select();document.execCommand("copy");ok()}};
ACTS.svuMail=function(b){var x=SVU.fd.ticket,v=svuLire();if(v.fournisseur!==undefined)x.fournisseur=v.fournisseur;if(v.rma!==undefined)x.rma=v.rma;SVU.mail={i:b&&b.dataset&&b.dataset.i?+b.dataset.i:x.demandeLe?2:(x.type==="trott"?1:0)};render()};
ACTS.svuMailT=function(b){SVU.mail.i=+b.dataset.i;render()};
ACTS.svuMailFerme=function(){SVU.mail=null;render()};
ACTS.svuMailOuvre=function(){var g=function(id){var e=document.getElementById(id);return e?e.value:""};location.href="mailto:"+encodeURIComponent(g("sv-mto"))+"?subject="+encodeURIComponent(g("sv-mob"))+"&body="+encodeURIComponent(g("sv-mtx"));api("/savu/ticket/note",{id:SVU.fiche,texte:"Email préparé pour le grossiste : « "+g("sv-mob")+" »"}).catch(function(){})};
ACTS.svuPdf=function(b){api("/savu/ticket/pdf/lire",{id:+b.dataset.id}).then(function(d){var bin=atob(d.data),u=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);window.open(URL.createObjectURL(new Blob([u],{type:d.mime})),"_blank")}).catch(function(e){alert(e.message)})};
document.addEventListener("change",function(e){var t=e.target;if(!t||(t.id!=="sv-pdf"&&t.id!=="sv-pdfg")||!t.files||!t.files.length)return;var fs=Array.prototype.slice.call(t.files),id=SVU.fiche,kind=t.id==="sv-pdfg"?"grossiste":"";
  Promise.all(fs.map(function(f){return new Promise(function(ok,ko){if(f.size>4*1024*1024){ko(new Error("« "+f.name+" » trop lourd (4 Mo maximum)."));return}var r=new FileReader();r.onload=function(){var s=String(r.result);api("/savu/ticket/pdf",{id:id,nom:f.name,mime:f.type,data:s.slice(s.indexOf(",")+1),kind:kind}).then(ok).catch(ko)};r.readAsDataURL(f)})})).then(function(){if(kind)toastOk("Facture grossiste jointe.");SVU.fd=null;svuCharger()}).catch(function(x){alert(x.message);SVU.fd=null;svuCharger()})});
ACTS.svuDurees=function(){var d=SVU.durees||{pose:12,achat:24,trott:24,site:24},r={};var ok=true;[["pose","Pièce posée en réparation"],["achat","Pièce achetée au comptoir"],["trott","Trottinette achetée chez nous"],["site","Commande du site"]].forEach(function(k){if(!ok)return;var v=prompt("Durée de garantie en mois – "+k[1]+" :",d[k[0]]);if(v===null){ok=false;return}r[k[0]]=v});if(!ok)return;api("/savu/durees",r).then(function(x){SVU.durees=x.durees;SVU.d=null;toastOk("Durées enregistrées.");render()}).catch(function(e){alert(e.message)})};
document.addEventListener("input",function(e){var t=e.target;if(t&&t.id==="svu-q"){SVU.q=t.value;var p=t.selectionStart;vSav();var n=document.getElementById("svu-q");if(n){n.focus();try{n.setSelectionRange(p,p)}catch(x){}}}});
ACTS.svuVue=function(b){SVU.vue=b.dataset.v;render()};
ACTS.svuEtape=function(b){SVU.et=b.dataset.e;render()};
ACTS.svuType=function(b){SVU.ty=b.dataset.t;render()};
ACTS.svuLegacy=function(b){SVU.legacy=b.dataset.v==="1";if(!SVU.legacy){RS.nouv=false;SVU.d=null}render();window.scrollTo(0,0)};
// Depuis la fiche d'une prise en charge : ouvrir son ticket SAV.
ACTS.svuDePec=function(b){api("/savu/de-pec/"+b.dataset.id).then(function(d){if(!d.id){alert("Pas encore de ticket SAV pour cette prise en charge.");return}FICHE=null;TAB="rsite";SVU.legacy=false;SVU.fiche=d.id;SVU.fd=null;SVU.msgCli=-1;render();window.scrollTo(0,0)}).catch(function(e){alert(e.message)})};
`;
