export const DASHBOARD = `// ---------- Dashboard ----------
var CICO={upsell:"🛒",offre:"🏷️",fidelite:"💳",autre:"📌"};
function blocConsignes(){
  var T="<div class='card cons'><div class='cons-h'><b>Consignes du jour</b>";
  if(!CONS)return T+"</div><div class='muted'>Chargement…</div></div>";
  if(EDITCONS){
    return T+"</div><div class='cons-g'>"+Object.keys(CLAB).map(function(k){
      return"<div class='ct ct-"+k+"'><div class='ct-l'>"+CICO[k]+" "+esc(CLAB[k])+"</div><textarea id='c-"+k+"' rows='2'>"+esc(CONS[k]||"")+"</textarea></div>"}).join("")
      +"</div><div class='cons-b'><button data-act='saveCons'>Enregistrer</button><button class='sec' data-act='cancelCons'>Annuler</button></div></div>"}
  var ks=Object.keys(CLAB).filter(function(k){return CONS[k]});
  return T+(ROLE==="admin"?"<button class='sec cons-e' data-act='editCons'>Modifier</button>":"")+"</div>"+(ks.length?"<div class='cons-g'>"+ks.map(function(k){
      return"<div class='ct ct-"+k+"'><div class='ct-l'>"+CICO[k]+" "+esc(CLAB[k])+(k==="offre"?"<button class='ofi' data-act='offrePop' title='Détails de l offre : avantage et règles'>i</button>":"")+"</div><div class='ct-t'>"+esc(CONS[k])+"</div></div>"}).join("")+"</div>"
    :"<div class='muted'>Aucune consigne pour l'instant.</div>")+"</div>"}
var TACH=null,TACHBUSY=false,TREC=null,TRECBUSY=false,TTAB="ponct",TRECP=null,TRECPB=false,PRF={txt:"",f:"m1"};
var TSEQ=0;
function tacheLoad(){if(TACH===null&&!TACHBUSY){TACHBUSY=true;var s=++TSEQ;api("/taches").then(function(d){if(s!==TSEQ)return;TACH=d;TACHBUSY=false;render()}).catch(function(){if(s!==TSEQ)return;TACH=[];TACHBUSY=false;render()})}}
function tacheRecharge(){TSEQ++;TACH=null;TACHBUSY=false;render()}
function trecpLoad(){if(TRECP===null&&!TRECPB){TRECPB=true;api("/taches/recurrentes?prive=1").then(function(d){TRECP=d;TRECPB=false;render()}).catch(function(){TRECP=[];TRECPB=false;render()})}}
function trecLoad(){if(TREC===null&&!TRECBUSY){TRECBUSY=true;api("/taches/recurrentes").then(function(d){TREC=d;TRECBUSY=false;render()}).catch(function(){TREC=[];TRECBUSY=false;render()})}}
function jourCourt(d){return d?d.slice(8,10)+"/"+d.slice(5,7):""}
function blocTaches(){
  tacheLoad();
  var rec=TTAB==="rec",pec=TTAB==="pec",pri=TTAB==="pri",l=(TACH||[]).filter(function(t){return pri?t.prive:t.prive?false:rec?t.recurrente:pec?(!t.recurrente&&t.reparationId):(!t.recurrente&&!t.reparationId)}),nPec=(TACH||[]).filter(function(t){return !t.prive&&!t.recurrente&&t.reparationId&&!t.fait}).length,auj=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
  var h="<div class='card taches'><div class='ttabs'><button class='"+(rec||pec||pri?"sec":"")+"' data-act='tTab' data-v='ponct'>À faire</button><button class='"+(pec?"":"sec")+"' data-act='tTab' data-v='pec'>Prise en charge"+(nPec?" ("+nPec+")":"")+"</button><button class='"+(rec?"":"sec")+"' data-act='tTab' data-v='rec'>Récurrentes</button><button class='"+(pri?"":"sec")+"' data-act='tTab' data-v='pri' title='Privé (visible que par toi)' aria-label='Privé'>&#128065;</button></div>";
  if(pec)h+="<div class='muted' style='margin-top:8px'>Tout ce qui concerne l'atelier : rendez-vous à confirmer, relances de devis, garanties, pièces à rappeler.</div>";
  else if(pri){
    h+="<div class='dl' style='margin-top:8px'><input id='tt-txt' class='lb' placeholder='Nouvelle tâche privée'><input id='tt-date' type='date' class='p'><button data-act='tAddP'>Ajouter</button></div>"}
  else if(!rec){
    h+="<div class='dl' style='margin-top:8px'><input id='tt-txt' class='lb' placeholder='Nouvelle tâche (ex : commander pneus Kukirin)'><input id='tt-date' type='date' class='p'><button data-act='tAdd'>Ajouter</button></div>"
      +"<div class='muted' style='display:flex;gap:16px'><label><input type='checkbox' id='tt-prio' style='width:auto;margin:0'> Priorité</label><label><input type='checkbox' id='tt-pin' style='width:auto;margin:0'> Épingler en haut</label></div>"}
  else if(rec)h+="<div class='muted' style='margin-top:8px'>Tâches qui reviennent toutes seules. Elles se modifient uniquement dans ⚙ Paramètres.</div>";
  if(!l.length)h+="<div class='muted' style='margin-top:8px'>"+(pri?"Rien de privé à faire.":rec?"Aucune tâche récurrente à faire pour l'instant.":pec?"Rien à traiter côté atelier.":"Rien à faire. Les papiers volants peuvent partir.")+"</div>";
  l.forEach(function(t){
    var late=!t.fait&&t.echeance&&t.echeance<auj;
    h+="<div class='tache"+(t.fait?" fait":"")+((t.priorite||t.epingle)&&!t.fait?" top":"")+"'>"
      +"<button class='chk' data-act='tFait' data-id='"+t.id+"'"+(t.reparationId&&t.creePar==="Relance garantie"?" data-gar='"+t.reparationId+"'":"")+" data-v='"+(t.fait?"0":"1")+"'>"+(t.fait?"✓":"")+"</button>"
      +"<div class='tx'>"+(t.priorite&&!t.fait?"<span class='tag warn'>PRIORITÉ</span> ":"")+(t.epingle&&!t.fait?"<span class='tag'>Épinglée</span> ":"")+esc(t.texte)
      +(t.echeance?" <span class='tag"+(late?" warn":"")+"'>"+jourCourt(t.echeance)+"</span>":"")
      +"<div class='muted'>"+(t.fait&&t.faitPar?"Fait par "+esc(t.faitPar):(t.creePar?"Par "+esc(t.creePar):""))+"</div>"+(t.reparationId&&!t.fait&&(t.client||t.trott)?"<div><b>"+esc(t.client||"")+"</b>"+(t.trott?" · 🛴 "+esc(t.trott):"")+"</div>":"")
      +(t.reparationId&&!t.fait?"<div class='actions' style='margin:4px 0'>"+(t.tel?"<a class='btn' href='tel:"+esc(t.tel.replace(/ /g,""))+"'>Appeler "+esc(t.tel)+"</a><a class='btn' href='sms:"+esc(t.tel.replace(/ /g,""))+"?&body="+encodeURIComponent("Bonjour, petit rappel de votre rendez-vous chez TURN Shop pour votre "+(t.trott||"trottinette")+". À bientôt !")+"'>Envoyer un SMS</a>":"")+"<button class='sec' data-act='ouvrirFiche' data-id='"+t.reparationId+"'>Ouvrir la fiche</button>"+(/^Devis accepté/.test(t.texte||"")?"<button data-act='tPass' data-id='"+t.id+"' data-rid='"+t.reparationId+"' data-c='"+esc(t.client||"")+"' data-t='"+esc(t.trott||"")+"'>🔧 À faire / À commander</button>":"")+"</div>":"")+"</div>"
      +(rec?"":"<div class='tbtn'>"+(t.fait||pri?"":"<button class='link' data-act='tPrio' data-id='"+t.id+"' data-v='"+(t.priorite?"0":"1")+"'>"+(t.priorite?"Retirer priorité":"Priorité")+"</button> <button class='link' data-act='tPin' data-id='"+t.id+"' data-v='"+(t.epingle?"0":"1")+"'>"+(t.epingle?"Désépingler":"Épingler")+"</button> ")+"<button class='link' data-act='tSuppr' data-id='"+t.id+"'>Suppr.</button></div>")+"</div>"});
  if(rec){
    trecLoad();
    var act=(TREC||[]).filter(function(r){return r.actif});
    if(act.length){h+="<div class='step' style='margin-top:12px'>Planning des récurrences</div>";
      act.forEach(function(r){h+="<div class='muted'>"+esc(r.texte)+" · "+esc(r.libelle)+" · prochaine fois : "+jourCourt(r.prochaine)+"</div>"})}}
  if(pri){
    trecpLoad();
    h+="<div class='step' style='margin-top:12px'>Mes récurrences privées</div>";
    (TRECP||[]).forEach(function(r){h+="<div class='avrow'><div><b>"+esc(r.texte)+"</b>"+(r.actif?"":" <span class='tag'>désactivée</span>")+"<div class='muted'>"+esc(r.libelle)+" · prochaine fois : "+jourCourt(r.prochaine)+"</div></div><div class='actions'><button class='danger' data-act='rcpSuppr' data-id='"+r.id+"'>Supprimer</button></div></div>"});
    h+="<div class='dl' style='margin-top:6px'><input id='rp-txt' class='lb' placeholder='Ex : relevé de compte dans le logiciel' value='"+esc(PRF.txt)+"'><select id='rp-f'>"+rcOptions().map(function(o){return"<option value='"+o[0]+"'"+(o[0]===PRF.f?" selected":"")+">"+esc(o[1])+"</option>"}).join("")+"</select><button data-act='rcpAdd'>Ajouter</button></div>"}
  return h+"</div>"}
function garPop(rid,tid){
  var o=document.getElementById("garpop");if(o)o.remove();
  o=document.createElement("div");o.id="garpop";o.className="cpop";
  o.innerHTML="<div class='cpbox'><button class='cpx' data-act='garPopX' title='Fermer'>✕</button><b>Relance garantie fournisseur</b><div class='muted' style='margin:6px 0'>Qu'est-ce qui s'est passé ?</div><div class='actions'><button data-act='garPopGo' data-e='relance' data-id='"+rid+"'>📞 Relancé</button><button data-act='garPopGo' data-e='rembourse' data-id='"+rid+"'>💶 Remboursé</button><button class='sec' data-act='garPopGo' data-e='close' data-id='"+rid+"'>✅ Réponse reçue</button></div></div>";
  document.body.appendChild(o)}
var PCR=null,PCRB=false,PCRO=null,PCRPOP=false;
function pPopRender(){
  var o=document.getElementById("ppop");
  if(!PCRPOP){if(o)o.remove();return}
  var st=o&&o.firstChild?o.firstChild.scrollTop:0;
  if(!o){o=document.createElement("div");o.id="ppop";o.className="cpop";document.body.appendChild(o)}
  o.innerHTML="<div class='cpbox'><button class='cpx' data-act='pcrFerme' title='Fermer'>✕</button>"+pcrListe()+"</div>";
  if(st&&o.firstChild)o.firstChild.scrollTop=st}
function pcrLoad(){if(PCR===null&&!PCRB){PCRB=true;api("/pieces-a-remettre").then(function(d){PCR=d;PCRB=false;render()}).catch(function(){PCR={pieces:[],cases:[]};PCRB=false})}}
function blocPieces(){pcrLoad();return""}
function pcrListe(){
  if(!PCR)return"<div class='card'><b>📦 Pièces à remettre aux clients</b><div class='muted'>Chargement…</div></div>";
  var enc=(PCR.enCours||[]).length?"<div class='card'><b>🕒 En commande ("+PCR.enCours.length+")</b>"+PCR.enCours.map(function(l){return"<div class='muted' style='padding:3px 0'><b>"+esc(l.libelle)+"</b> · "+esc(l.client)+" · "+esc(l.numero)+" · "+(l.statut==="panier"?"dans le panier fournisseur":"commandée"+(l.commandeeLe?" le "+esc(dateLongue(l.commandeeLe)):""))+"</div>"}).join("")+"</div>":"";
  if(!PCR.pieces.length)return enc+"<div class='card'><b>📦 Pièces à remettre aux clients</b><div class='muted'>Aucune pièce arrivée en attente.</div></div>";
  var h=enc+"<div class='card pcr'><b>📦 Pièces à remettre aux clients ("+PCR.pieces.length+")</b><div class='muted'>Commandées exprès, arrivées, rangées en boutique.</div>";
  PCR.pieces.forEach(function(p){
    var reste=p.totalCents-p.versetCents,open=PCRO&&PCRO.id===p.id;
    var fin=(!p.facture&&reste>0&&p.totalCents>0&&p.repairId)?"<button data-act='pcrFin' data-id='"+p.id+"' style='background:#e67e22;white-space:nowrap;align-self:center'>💳 Finaliser la commande<br><span style='font-size:12px;font-weight:500'>reste "+eur(reste)+"</span></button>":"";
    h+="<div class='pcrrow' style='display:flex;gap:10px;justify-content:space-between'><div style='flex:1;min-width:0'><div><b>"+esc(p.quantite>1?p.quantite+" × ":"")+esc(p.libelle)+"</b> · "+esc(p.client)+(p.telephone?" <span class='muted'>"+esc(p.telephone)+"</span>":"")+"</div>"
      +"<div class='muted'>"+esc(p.numero)+" · arrivée le "+esc(dateLongue(p.recueLe))+" · "+(p.boite||p.boitePc?"<span class='tag'>📦 Case "+esc(p.boite||p.boitePc)+"</span>":"<span class='tag warn'>Pas encore rangée</span>")+" · "
      +(p.facture?"<span class='tag ok'>Facturé</span>":(p.totalCents>0&&reste<=0?"<span class='tag ok'>Payé</span>":"Versé "+eur(p.versetCents)+" / "+eur(p.totalCents)+(reste>0?" · <b>reste "+eur(reste)+"</b>":"")))+"</div>"
      +"<div class='actions'><button class='sec' data-act='pcrOpen' data-id='"+p.id+"' data-m='case'>📦 Case</button>"+(p.autres.length?"<button class='sec' data-act='pcrOpen' data-id='"+p.id+"' data-m='ratt'>🔗 Rattacher à un autre devis</button>":"")+"<button data-act='pcrRemis' data-id='"+p.id+"'>✅ Remise au client</button></div>";
    if(open&&PCRO.m==="case")h+="<div class='seg'>"+PCR.cases.map(function(c){var occ=c.rid&&c.rid!==p.repairId&&c.cid!==p.clientId,moi=(p.boite||p.boitePc)===c.nom;return"<button class='"+(moi?"on":"")+"'"+(occ?" disabled style='opacity:.4'":"")+" data-act='pcrCase' data-id='"+p.id+"' data-b='"+c.nom+"'>"+c.nom+(occ?"<br><span style='font-size:11px'>PC-"+String(c.rid).padStart(4,"0")+"</span>":"")+"</button>"}).join("")+(p.boite?"<button data-act='pcrCase' data-id='"+p.id+"' data-b=''>Retirer</button>":"")+"</div>";
    if(open&&PCRO.m==="ratt")h+="<div class='muted'>Rattacher à :</div><div class='seg'>"+p.autres.map(function(a){return"<button data-act='pcrRatt' data-id='"+p.id+"' data-r='"+a.id+"'>"+esc(a.numero)+"<br><span style='font-size:12px;font-weight:500'>"+esc((a.panne||"").slice(0,40))+"</span></button>"}).join("")+"</div>";
    h+="</div>"+fin+"</div>"});
  return h+"</div>"}
var SAV=null,SAVED=0;
function savReload(){return api("/sav/dossiers").then(function(d){SAV=d.dossiers;render()}).catch(function(){})}
function savDate(x){return x?x.slice(8,10)+"/"+x.slice(5,7):""}
function blocGaranties(tous){
  var L=(SAV||[]).filter(function(d){return tous||d.statut==="a_traiter"||d.enRetard});
  if(!L.length)return"";
  var h="<div class='card'><b>"+(tous?"Garanties en cours (":"Garanties à traiter (")+L.length+")</b>"+(tous?"":"<div class='muted'>Seulement ce qui demande une action : demande à faire, ou relance due.</div>");
  L.forEach(function(d){
    var st=d.statut==="a_traiter"?"À traiter : faire la demande au fournisseur":"Demande faite"+(d.demandeLe?" le "+savDate(String(d.demandeLe).slice(0,10)):"")+(d.fournisseur?" chez "+esc(d.fournisseur):"")+(d.rma?" · RMA "+esc(d.rma):"");
    h+="<div style='border-top:1px solid #e3e3e3;padding:8px 0'><b>"+esc(d.libelle)+"</b> · "+esc(d.client||"sans client")+" · "+esc(d.numero)+(d.motif?"<div class='muted'>"+esc(d.motif)+"</div>":"")+"<div class='muted'>Facture : "+esc(d.numero)+(d.fournisseur?" · Fournisseur : "+esc(d.fournisseur):"")+(d.rma?" · RMA : "+esc(d.rma):"")+"</div>"+"<div><button class='sec' data-act='svOuvre' data-id='"+d.id+"'>📂 Ouvrir le dossier</button></div>"
      +"<div"+(d.enRetard?" style='color:#b00;font-weight:700'":" class='muted'")+">"+st+(d.relanceLe?" · prochaine relance le "+savDate(d.relanceLe):"")+"</div>";
    if(SAVED===d.id)h+="<div class='dl'><input id='sv-f' placeholder='Fournisseur' value='"+esc(d.fournisseur||"")+"'><input id='sv-r' placeholder='N° RMA (facultatif)'></div><div class='actions'><button data-act='savDem' data-id='"+d.id+"'>Valider</button><button class='sec' data-act='savDemNo'>Annuler</button></div>";
    else if(d.statut==="a_traiter")h+="<div class='actions'><button data-act='savDemOpen' data-id='"+d.id+"'>Demande faite au fournisseur</button><button class='sec' data-act='savAct' data-a='annule' data-id='"+d.id+"'>Annuler le dossier</button></div>";
    else h+="<div class='actions'><button class='sec' data-act='savAct' data-a='relance' data-id='"+d.id+"'>Relancé</button><button data-act='savAct' data-a='piece_recue' data-id='"+d.id+"'>✓ Pièce reçue</button><button data-act='savAct' data-a='rembourse_fournisseur' data-id='"+d.id+"'>✓ Remboursé</button><button class='sec' data-act='savAct' data-a='refus' data-id='"+d.id+"'>Refusé</button></div>";
    h+="</div>"});
  return h+"</div>"}
var DMS=null;
function dmCharge(){if(DMS===null){DMS=undefined;api("/demandes-site").then(function(d){DMS=d;if(TAB==="accueil")render()}).catch(function(){DMS=[];if(TAB==="accueil")render()})}}
function blocDemandes(){
  dmCharge();
  var L=(DMS||[]).filter(function(x){return x.statut==="nouvelle"});
  if(!L.length)return"";
  return"<div class='card' style='border-left-color:#1f6feb'><b>📨 Demandes du site ("+L.length+")</b>"+L.map(function(x){return"<div style='border-top:1px solid #d3dbd5;margin-top:8px;padding-top:8px'><b>"+esc(x.nom||x.email||"Sans nom")+"</b> <span class='muted'>"+esc(x.telephone||"")+" "+esc(x.email||"")+(x.boutique?" · "+esc(x.boutique):"")+" · "+esc(dateLongue(x.cree))+"</span><div style='margin:4px 0;white-space:pre-wrap'>"+esc(x.message)+"</div><div class='actions'><button data-act='dmDevis' data-id='"+x.id+"'>📝 Faire le devis</button><button class='sec' data-act='dmClos' data-id='"+x.id+"'>Clôturer</button></div></div>"}).join("")+"</div>"}
function jourDetail(j){
  var pm=j.parMoyen||{},rm=j.rembParMoyen||{};
  var L=[["carte","💳 Carte"],["especes","💶 Espèces"],["virement","🏦 Virement"],["en_ligne","🌐 En ligne"]];
  var h="<div class='chiffre'><b>"+eur(j.encaisseNetCents||0)+"</b><span>Encaissé aujourd'hui (net)</span></div>";
  h+="<div class='card' style='flex-basis:100%;margin:6px 0'><b>Détail de l'encaissé du jour</b><table class='payh' style='margin-top:6px'>";
  L.forEach(function(m){if(pm[m[0]]||rm[m[0]])h+="<tr><td>"+m[1]+"</td><td class='n'>"+eur(pm[m[0]]||0)+"</td>"+(rm[m[0]]?"<td class='n' style='color:#b00020'>-"+eur(rm[m[0]])+" remboursé</td>":"<td></td>")+"</tr>"});
  h+="<tr><td><b>Total encaissé</b></td><td class='n'><b>"+eur(j.encaisseBrutCents||0)+"</b></td><td class='n'>"+(j.rembourseCents?"<b>-"+eur(j.rembourseCents)+"</b>":"")+"</td></tr></table>";
  h+="<div class='muted' style='margin-top:6px'>dont acomptes : "+eur(j.dontAcomptesCents||0)+" ("+(j.nbAcomptes||0)+")"+(pm.bon_achat?" · payé en bon d'achat : "+eur(pm.bon_achat)+" (pas de l'argent encaissé)":"")+"</div>";
  h+="<div class='muted'>"+(j.nbVentes||0)+" vente(s)/facture(s) · CA facturé : <b>"+eur(j.caFactureCents||0)+"</b> (acomptes déjà versés réintégrés)</div></div>";
  return h}
function blocChiffres(){
  if(!CHIF)return"<div class='card'><b>Chiffres du jour</b><div class='muted'>Chargement…</div></div>";
  var items=[["receptionsAujourdhui","Réceptions aujourd'hui"],["reparees","Trottinettes réparées aujourd'hui"],["enCours","Réparations en cours"],["pretesARendre","Prêtes à rendre"],["recuperees","Récupérées aujourd'hui"],["nouveauxClients","Nouveaux clients"],["avisProgrammes","Avis Google programmés"]];
  return"<div class='card'><b>Chiffres du jour</b><div class='chiffres' style='margin-top:8px'>"+items.map(function(i){
    return"<div class='chiffre'><b>"+esc(CHIF[i[0]]==null?0:CHIF[i[0]])+"</b><span>"+esc(i[1])+"</span></div>"}).join("")
    +(CHIF.jour?jourDetail(CHIF.jour):"<div class='chiffre'><b>"+eur(CHIF.caCaisseCents||0)+"</b><span>Encaissé en caisse aujourd'hui</span></div>")+"<div class='chiffre'><b>"+eur(CHIF.caMoisCents||0)+"</b><span>CA de "+new Date().toLocaleDateString("fr-FR",{month:"long"})+" (mois en cours)</span></div></div>"+(ROLE==="admin"?"<div class='actions' style='margin-top:8px'><button class='sec' data-act='avisRatt'>📣 Demander un avis aux clients récents qui n en ont pas reçu</button></div>":"")+"</div>"}
async function loadAccueil(){
  try{CONS=await api("/consignes")}catch(e){CONS=CONS||{}}
  try{CHIF=await api("/chiffres")}catch(e){CHIF=CHIF||null}
  try{SAV=(await api("/sav/dossiers")).dossiers}catch(e){}
  if(TAB==="accueil"&&!CUR&&!EDITCONS&&!NEWCLI)render()}
var NEWPRE="";
function newPre(){var q=NEWPRE.trim(),r={pn:"",nm:"",tel:"",em:""};if(!q)return r;if(q.indexOf("@")>0)r.em=q;else if(/^[0-9 .+]{6,}$/.test(q))r.tel=q;else{var m=q.split(" ").filter(function(x){return x});if(m.length>1){r.pn=m[0];r.nm=m.slice(1).join(" ")}else r.nm=q}return r}
function newCliForm(){var pre=newPre();
  return"<div class='card'><b>Nouveau client</b><input id='pn' placeholder='Prénom' value='"+esc(pre.pn)+"'><input id='nm' placeholder='Nom' value='"+esc(pre.nm)+"'><input id='tel' placeholder='Téléphone' value='"+esc(pre.tel)+"'><input id='em' placeholder='Email' value='"+esc(pre.em)+"'>"
    +"<button data-act='addC'>Créer le client</button><button class='sec' data-act='cancelNew'>Annuler</button><div class='muted'>La création dans Shopify est éteinte pour l'instant.</div></div>"}
function vAccueil(){
  if(CUR){vProfil();return}
  var RL={prise:"Nouvelle prise en charge",rdv:"Nouveau rendez-vous",devis:"Nouveau devis"};
  var h="<div class='dash'><div class='dleft'><div class='dtop'><div class='dtl'>"+(RACC?"<div class='card avbox'><b>"+RL[RACC]+"</b><div class='muted'>Cherche le client ci-dessous (ou crée-le), puis « Créer une prise en charge ».</div><button class='link' data-act='raccFin'>Annuler</button></div>":"")+"<div class='sub dshbtns'><button data-act='creer' data-k='prise'>🛠 Créer une prise en charge</button><button class='sec' data-act='dashDevis'>📝 Devis</button><button class='sec' data-act='dashCmd'>📦 Commande client</button><button class='sec' data-act='dashRet'>↩ Retour SAV</button></div>";
  if(SEARCHED&&!RES.length)h+="<div class='card'>Aucun client trouvé.</div>";
  if(SEARCHED&&!NEWCLI)h+="<div class='actions'><button class='sec' data-act='showNewPre' data-q='"+esc(v("q"))+"'>+ Créer un client « "+esc(v("q"))+" »</button></div>";
  RES.forEach(function(c,i){
    var enCours=0;c.trottinettes.forEach(function(t){enCours+=t.reparations.filter(function(r){return r.statut!=="récupéré"}).length});
    h+="<div class='card'><button class='sec' data-act='cliCaisse' data-i='"+i+"' title='Mettre en caisse' style='float:right;width:56px;height:56px;padding:0;font-size:26px;margin:0'>🛒</button><b>"+esc(c.name||"Sans nom")+"</b>"+(enCours?" <span class='tag'>"+enCours+" en cours</span>":"")
      +"<div class='muted'>"+esc(c.phone||"")+(c.phone&&c.email?" · ":"")+esc(c.email||"")+"</div>"
      +"<div class='actions'><button class='sec' data-act='open' data-i='"+i+"'>Voir le profil</button><button data-act='priseEnCharge' data-i='"+i+"'>Créer une prise en charge</button></div></div>"});
  h+="</div>"+blocConsignes()+"</div>"+blocTaches()+blocDemandes()+blocPieces()+blocGaranties()+blocChiffres()+blocDefi()+"</div><div class='dright'>"+(CPOP?"":caisseHtml())+"</div></div>";
  app.innerHTML=h;caisseBind();
  var q=document.getElementById("q");if(q)q.addEventListener("keydown",function(e){if(e.key==="Enter")ACTS.search()});
  if(!CONS||!CHIF)loadAccueil()}
var QLSEQ=0,QLT=null;
document.addEventListener("input",function(e){
  var t=e.target;if(!t||t.id!=="q")return;
  clearTimeout(QLT);var q=t.value.trim(),box=document.getElementById("qlive");if(!box)return;
  if(q.length<2){box.innerHTML="";return}
  var seq=++QLSEQ;
  QLT=setTimeout(function(){api("/search?q="+encodeURIComponent(q)).then(function(d){
    if(seq!==QLSEQ)return;var b2=document.getElementById("qlive");if(!b2)return;
    RES=d;SEARCHED=false;
    b2.innerHTML=d.length?d.slice(0,30).map(function(c,i){var n=0;(c.trottinettes||[]).forEach(function(tr){n+=tr.reparations.filter(function(r){return r.statut!=="récupéré"}).length});
      return"<div class='qrow'><button class='sec qline' data-act='cliCaisse' data-i='"+i+"' title='Mettre ce client dans la caisse'><b>"+esc(c.name||"Sans nom")+"</b> <span class='muted'>"+esc(c.phone||"")+(c.email?" · "+esc(c.email):"")+"</span>"+(n?" <span class='tag'>"+n+" en cours</span>":"")+"</button><button class='sec qprof' data-act='open' data-i='"+i+"' title='Ouvrir la fiche client'>Fiche</button></div>"}).join(""):"<div class='muted' style='padding:4px 8px'>Aucun client trouvé.</div>"}).catch(function(){})},250)});
`;

