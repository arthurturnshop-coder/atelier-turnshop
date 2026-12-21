export const CAISSE = `// ---------- Caisse (colonne de droite du Dashboard) ----------
var CMODE="paiement";
function modeBar(){return"<div class='modebar'><button class='"+(CMODE==="acompte"?"on":"")+"' data-act='cMode' data-m='acompte'>1 · Acompte</button><button class='"+(CMODE==="paiement"?"on":"")+"' data-act='cMode' data-m='paiement'>2 · Paiement (facture)</button></div>"}
var CUPSNO={};
function cUpsMatch(){
  upsLoad();if(!UPS||!PAN.length)return[];
  var noms=PAN.map(function(l){return(l.libelle||"").toLowerCase()});
  return UPS.filter(function(u){
    if(!u.actif||CUPSNO[u.id]||noms.indexOf((u.nom||"").toLowerCase())>=0)return false;
    if(u.sourceType==="prestation"){var sn=(u.sourceNom||"").toLowerCase();return !!sn&&PAN.some(function(l){return(l.libelle||"").toLowerCase()===sn})}
    var k=(u.motcle||"").toLowerCase();
    return !!k&&PAN.some(function(l){return((l.libelle||"")+" "+(l.sku||"")).toLowerCase().indexOf(k)>=0})})}
function cUpsHtml(){
  var m=cUpsMatch();if(!m.length)return"";
  return"<div class='card' style='background:#e8f5ec;border:1px solid #1f8f4e;margin:10px 0'><div class='step'>💡 À proposer au client</div>"+m.map(function(u){return"<div class='avrow'><div><b>"+esc(u.nom)+"</b> · "+eur(u.prixCents)+(u.message?"<div class='muted'>"+esc(u.message)+"</div>":"")+"</div><div class='actions'><button data-act='cUpsAdd' data-id='"+u.id+"'>+ Ajouter</button><button class='sec' data-act='cUpsNon' data-id='"+u.id+"'>Non merci</button></div></div>"}).join("")+"</div>"}
var PAN=[],CCLI=null,CFID=null,CUSE=false,CPAY={carte:"",especes:"",virement:"",bon_achat:""},CREP=null,CMSG="",CAFF=[],CRAFF=[];
function affIco(a){return a==="Casque"?"🪖":a==="Clés"?"🔑":a==="Chargeur"?"🔌":"🎒"}
function affItems(a,autre){return(a||[]).map(function(x){return x==="Autre"&&autre?affIco(x)+" "+autre:affIco(x)+" "+x})}
function affBanner(a){var au=(typeof FICHE!=="undefined"&&FICHE)?(FICHE.affairesAutre||""):"";return a&&a.length?"<div class='card avbox' style='border:3px solid #b00;background:#fff0f0'><div style='font-size:13px;font-weight:800;color:#b00'>À RENDRE AU CLIENT</div><div style='font-size:24px;font-weight:800;margin-top:4px'>"+affItems(a,au).map(esc).join(" &nbsp; ")+"</div></div>":""}
var CVEH=false;
var CAV=null,CAVBUSY=false,CAVON=[],CREC=null,CHIST=null,CHOPEN=0;
var PRESTA=null,PRESBUSY=false,DEVHINT="",CACO=0,DEVOPT=0;
var CAUSE=0,CACL=null;
function acoLoad(){if(CCLI&&!CREP&&(!CACL||CACL.id!==CCLI.id)&&!(CACL&&CACL.busy===CCLI.id)){var cid=CCLI.id;CACL={id:cid,list:[],busy:cid};api("/caisse/client?id="+cid).then(function(d){CACL={id:cid,list:d.acomptes||[]};CAUSE=0;render()}).catch(function(){CACL={id:cid,list:[]}})}}
function acoSel(){if(CREP||!CCLI||!CACL||CACL.id!==CCLI.id||!CAUSE)return 0;var x=(CACL.list||[]).filter(function(a){return a.repairId===CAUSE})[0];return x?x.resteCents:0}
function acoDeduit(reste){var m=CREP?CACO:acoSel();return m>0?Math.max(0,Math.min(m,reste)):0}
var CLIV={adresse:"",cp:"",ville:""},CDROP=false;
function livIdx(){for(var i=0;i<PAN.length;i++)if(/^Livraison à domicile/i.test(PAN[i].libelle))return i;return -1}
function livHtml(){
  if(livIdx()<0&&!CDROP)return"<div style='margin-top:8px'><button class='sec' data-act='cLivOn'>🚚 Livraison à domicile : 4,95 €</button> <button class='sec' data-act='cDropOn'>📦 Envoi direct chez le client (drop) : 30 €</button></div>";
  return"<div class='card avbox' style='margin-top:8px'><b>"+(CDROP?"📦 Envoi direct chez le client (drop) : 30 €, adresse de livraison":"🚚 Livraison à domicile (4,95 €)")+"</b><div class='dl'><input id='cliv-a' class='lb' placeholder='Adresse' value='"+esc(CLIV.adresse)+"'></div><div class='dl'><input id='cliv-c' placeholder='Code postal' value='"+esc(CLIV.cp)+"' style='max-width:140px'><input id='cliv-v' class='lb' placeholder='Ville' value='"+esc(CLIV.ville)+"'></div><button class='link' data-act='cLivOff'>Retirer la livraison</button></div>"}
function livBody(){return(livIdx()<0&&!CDROP)?null:{adresse:CLIV.adresse,cp:CLIV.cp,ville:CLIV.ville}}
document.addEventListener("input",function(e){var i=e.target&&e.target.id;if(i==="cliv-a")CLIV.adresse=e.target.value;else if(i==="cliv-c")CLIV.cp=e.target.value;else if(i==="cliv-v")CLIV.ville=e.target.value});
function prestaLoad(){if(PRESTA===null&&!PRESBUSY){PRESBUSY=true;api("/prestations").then(function(d){PRESTA=d;PRESBUSY=false;render()}).catch(function(){PRESTA={prestations:[],multi:{seuil:2,remiseCents:0}};PRESBUSY=false;render()})}}
function multiRem(brut){
  if(!PRESTA||brut<=0||avChoisis(brut).length)return 0;
  var m=PRESTA.multi||{seuil:2,remiseCents:0},mo=PAN.filter(function(l){return l.type==="main_oeuvre"});
  var nb=mo.reduce(function(s,l){return s+l.quantite},0),best=nb>=m.seuil?(m.remiseCents||0):0;
  PRESTA.prestations.forEach(function(p){
    if(!p.actif||!(p.qteSeuil>0)||!(p.qteRemiseCents>0))return;
    var q=mo.filter(function(l){return l.libelle.trim().toLowerCase()===p.nom.trim().toLowerCase()}).reduce(function(s,l){return s+l.quantite},0);
    if(q>=p.qteSeuil&&p.qteRemiseCents>best)best=p.qteRemiseCents});
  return Math.min(best,brut)}
var MOY={carte:"Carte",especes:"Espèces",virement:"Virement",bon_achat:"Bon d'achat",en_ligne:"En ligne"};
function pxCents(s){return Math.round(Number(String(s).replace(",","."))*100)||0}
function panierTotal(){return PAN.reduce(function(s,l){return s+l.quantite*pxCents(l.prix)},0)}
function basePieces(){return PAN.filter(function(l){return l.type==="piece"&&!l.trott&&!/^Livraison à domicile/i.test(l.libelle)}).reduce(function(s,l){return s+l.quantite*pxCents(l.prix)},0)}
function avApplicable(a,brut){
  if(brut<=0)return false;
  if(a.clientRequis&&!CCLI)return false;
  if(a.portee==="pieces"&&basePieces()<=0)return false;
  if(a.declencheur==="cumul")return !!(CCLI&&CFID)&&(CFID.recus||[]).indexOf(a.id)<0&&(CFID.depenseCents||0)+brut>=a.seuilCents;
  return brut>=a.seuilCents}
function avRemise(a,brut){if(a.effet==="euros")return Math.round(a.valeur*100);if(a.effet==="pourcent")return Math.round((a.portee==="pieces"?basePieces():brut)*a.valeur/100);return 0}
function avChoisis(brut){return(CAV||[]).filter(function(a){return avApplicable(a,brut)&&CAVON.indexOf(a.id)>=0})}
function lnRemC(l){var v=Number(String(l.remV||"").replace(",","."))||0;if(!(v>0)||l.trott)return 0;var b=l.quantite*pxCents(l.prix);return Math.min(b,l.remT==="pct"?Math.round(b*Math.min(100,v)/100):Math.round(v*100))}
function netPrix(l){var r=lnRemC(l);if(!r)return l.prix;return((l.quantite*pxCents(l.prix)-r)/Math.max(1,l.quantite)/100).toFixed(2).replace(".",",")}
function lnRemTotal(){return PAN.reduce(function(s,l){return s+lnRemC(l)},0)}
function avRemTotal(brut){var reste=brut-lnRemTotal(),s=lnRemTotal();avChoisis(brut).forEach(function(a){var c=Math.min(avRemise(a,brut),reste);reste-=c;s+=c});return s+multiRem(brut)}
function avLabel(a){return a.effet==="euros"?"-"+a.valeur+" €":a.effet==="pourcent"?"-"+a.valeur+" %":"cadeau offert"}
function avCondition(a){
  var pre=(a.portee==="pieces"?"pièces et accessoires uniquement · ":"")+(a.clientRequis?"client identifié (carte) · ":"");
  return pre+avCondition0(a)}
function avCondition0(a){
  if(a.declencheur==="cumul")return"dès "+(a.seuilCents/100)+" € dépensés au total (une seule fois par client)";
  if(a.declencheur==="achat")return"dès "+(a.seuilCents/100)+" € d'achat";
  return"du "+day(a.dateDebut)+" au "+day(a.dateFin)+(a.seuilCents>0?" dès "+(a.seuilCents/100)+" € d'achat":"")}
function remiseCents(){var brut=panierTotal();return CUSE&&CFID?Math.min(Math.round(CFID.disponibleEuros*100),brut-avRemTotal(brut)):0}
var CNET=0;
function renduTxt(){var t=0;["pc","pe","pv","pb"].forEach(function(i){var e=document.getElementById(i);t+=pxCents(e?e.value:"")||0});var x=t-CNET;return CNET>0&&x>0&&CPAY&&(document.getElementById("pe")?pxCents(document.getElementById("pe").value)>=x:true)?"💶 À rendre au client : "+eur(x):""}
document.addEventListener("input",function(e){if(e.target&&/^p[cevb]$/.test(e.target.id)){var r=document.getElementById("pay-rendu");if(r)r.textContent=renduTxt()}});
var PAYFORCE=null;
function lirePay(){if(PAYFORCE){CPAY=PAYFORCE;PAYFORCE=null;return}CPAY={carte:v("pc"),especes:v("pe"),virement:v("pv"),bon_achat:v("pb")}}
function dateLongue(d){try{return new Date(d).toLocaleString("fr-FR",{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit",timeZone:"Europe/Paris"})}catch(e){return d||""}}
function serieHtml(l,i){
  if(l.trott){var q=Math.max(1,l.quantite|0),h="<div style='margin-top:6px'><b>🛴 N° de série (facultatif)</b>";
    for(var k=0;k<q;k++)h+="<input data-act='cSerie' data-i='"+i+"' data-k='"+k+"' value='"+esc((l.series||[])[k]||"")+"' placeholder='N° de série"+(q>1?" "+(k+1):"")+"' style='display:block;margin-top:4px;width:100%;max-width:260px'>";
    return h+"</div>"}
  return""}
function serieOk(l){if(!l.trott)return true;var q=Math.max(1,l.quantite|0);for(var k=0;k<q;k++){var x=String((l.series||[])[k]||"").trim();if(x&&x.length<3)return false}return true}
function savHisto(r){
  var ev=[];
  (r.sav||[]).forEach(function(d){
    var m=d.motif?" ("+esc(d.motif)+")":"";
    if(d.type==="remboursement")ev.push([d.le,"↩ Remboursement "+eur(d.montantCents)+" en "+esc(({carte:"carte",especes:"espèces",virement:"virement",bon:"bon d'achat"})[d.issue]||d.issue)+m,d.par]);
    else if(d.type==="echange")ev.push([d.le,"🔁 Échange : "+esc(d.libelle)+" → bon d'achat "+eur(d.montantCents)+m,d.par]);
    else{ev.push([d.le,"🛠 Garantie ouverte : "+esc(d.libelle)+m,d.par]);
      if(d.demandeLe)ev.push([d.demandeLe,"🛠 Garantie : demande faite au fournisseur ("+esc(d.libelle)+")",""]);
      if(d.statut==="termine")ev.push([d.closeLe,"🛠 Garantie terminée ("+esc(d.libelle)+") : "+(d.issue==="piece_recue"?"pièce reçue":d.issue==="rembourse_fournisseur"?"remboursée par le fournisseur":d.issue==="refus"?"refusée":"clôturée"),d.closePar])}});
  if(!ev.length)return"<div class='card' style='margin:0'><b>Historique</b><div class='muted'>Aucun mouvement sur cette vente.</div></div>";
  ev.sort(function(a,b){return new Date(a[0])-new Date(b[0])});
  return"<div class='card' style='margin:0'><b>Historique</b>"+ev.map(function(e){return"<div style='font-size:14px;margin-top:8px;border-top:1px solid #e3e3e3;padding-top:6px'><span class='muted'>"+esc(dateLongue(e[0]))+(e[2]?" · "+esc(e[2]):"")+"</span><br>"+e[1]+"</div>"}).join("")+"</div>"}
function recuHtml(r){
  var ttc=r.totalCents,ht=Math.round(ttc/1.2),tva=ttc-ht,t=r.ticket||{};
  var es=entSplit(t.entete),ent=es.haut,ri=RDVI||{};
  var h="<div class='recu' data-recu='"+r.id+"'><div class='rc'>"+ent+(r.magasin?"<br>Boutique "+esc(r.magasin):"")+"</div>"+devisCoord(ri)+"<hr>"
    +"<div class='rc'><b>"+(r.type==="acompte"?"FACTURE D'ACOMPTE":"FACTURE")+"</b></div>"
    +"<div class='rc' style='font-size:18px'><b>"+(r.numero?esc(r.numero):"Ticket n° "+r.id)+"</b></div>"
    +"<div class='rl'><span>Date</span><span>"+esc(dateLongue(r.date))+"</span></div>"
    +"<div class='rm'>Vendeur : "+esc(r.vendeur||"")+"</div><hr>"
    +(r.client?"<div class='rm'>Client</div><div><b>"+esc(r.client)+"</b></div>"+(r.contact&&r.contact.tel?"<div>"+esc(r.contact.tel)+"</div>":"")+"<hr>":"");
  r.lignes.forEach(function(l){h+="<div class='rl'><span>"+l.quantite+" × "+esc(l.libelle)+"</span><span>"+eur(l.quantite*l.prixCents)+"</span></div>"+((l.series||[]).length?"<div style='font-size:12px'>N° de série : "+l.series.map(esc).join(", ")+"</div>":"")});
  h+="<hr><div class='rl'><span>Sous-total</span><span>"+eur(r.brutCents)+"</span></div>";
  r.avantages.forEach(function(a){h+="<div class='rl'><span>"+(a.effet==="cadeau"?"Cadeau : ":"Offre : ")+esc(a.libelle)+"</span><span>"+(a.remiseCents?"-"+eur(a.remiseCents):"offert")+"</span></div>"});
  if(r.fideliteCents)h+="<div class='rl'><span>Fidélité</span><span>-"+eur(r.fideliteCents)+"</span></div>";
  if(r.type==="acompte"){var tp=r.acompteTotalCents||0,rs=r.acompteResteCents||0,hta=Math.round(r.totalCents/1.2);
    h+="<div class='rl rt'><span>ACOMPTE TTC</span><span>"+eur(r.totalCents)+"</span></div><div class='rl rm'><span>dont HT</span><span>"+eur(hta)+"</span></div><div class='rl rm'><span>dont TVA 20 %</span><span>"+eur(r.totalCents-hta)+"</span></div><hr>"
      +(tp?"<div class='rl'><span>Total de la prestation TTC</span><span>"+eur(tp)+"</span></div><div class='rl'><span>Déjà versé (cet acompte inclus)</span><span>"+eur(tp-rs)+"</span></div><div class='rl rt'><span>Solde restant à payer</span><span>"+eur(rs)+"</span></div><hr>":"");
    r.paiements.forEach(function(p){h+="<div class='rl'><span>Payé en "+esc((MOY[p.moyen]||p.moyen).toLowerCase())+"</span><span>"+eur(p.cents)+"</span></div>"});
    return h+entBas(es,"Merci de votre confiance !")+"</div>"}
  var acd=r.acompteDeduitCents||0;ttc=r.totalCents+acd;ht=Math.round(ttc/1.2);tva=ttc-ht;
  h+="<div class='rl rt'><span>TOTAL TTC</span><span>"+eur(ttc)+"</span></div>"
    +"<div class='rl rm'><span>Total HT</span><span>"+eur(ht)+"</span></div><div class='rl rm'><span>TVA 20 %</span><span>"+eur(tva)+"</span></div><hr>";
  var jr=function(x){return x?new Date(x).toLocaleDateString("fr-FR"):""};
  h+="<div class='rl rm'><b>DÉTAIL DU PAIEMENT</b><span></span></div>";
  if(acd){var ap=r.acomptesPaiements||[];
    if(ap.length)ap.forEach(function(p){h+="<div class='rl'><span>Acompte "+esc(p.ref||"")+" "+jr(p.le)+" · "+esc((MOY[p.moyen]||p.moyen).toLowerCase())+"</span><span>"+eur(p.cents)+"</span></div>"});
    else h+="<div class='rl'><span>Acompte déjà versé</span><span>"+eur(acd)+"</span></div>";
    h+="<div class='rl'><span>Total des acomptes</span><span>-"+eur(acd)+"</span></div><div class='rl'><span>Reste payé aujourd'hui</span><span>"+eur(r.totalCents)+"</span></div>"}
  r.paiements.forEach(function(p){h+="<div class='rl'><span>Payé en "+esc((MOY[p.moyen]||p.moyen).toLowerCase())+"</span><span>"+eur(p.cents)+"</span></div>"});
  if(r.paiements.length>1)h+="<div class='rl rm'><span>"+r.paiements.length+" moyens de paiement</span><span>"+eur(r.paiements.reduce(function(s,p){return s+p.cents},0))+"</span></div>";
  if(ri.siteQrSvg||ri.avisQrAmiens||ri.avisQrRouen)h+=factureQr(ri);
  else if(t.qrSvg)h+="<hr><div class='rc'><b>Laissez-nous un avis</b><br>et recevez une récompense !</div><div class='qr'>"+t.qrSvg+"</div>";
  return h+entBas(es,"Merci de votre visite !")+"</div>"}
function avisBtns(r){
  var c=r.contact,u=r.ticket&&r.ticket.avisUrl;
  if(!u||!c||(!c.tel&&!c.email))return"";
  var nl=String.fromCharCode(10),msg="Bonjour"+(c.prenom?" "+c.prenom:"")+", merci pour votre visite chez TURN Shop ! Votre avis nous aide beaucoup, et une récompense vous attend : "+u;
  return"<div class='card avbox'><b>Demander un avis au client</b><div class='actions'>"
    +(c.tel?"<a class='btn' href='sms:"+esc(c.tel.replace(/ /g,""))+"?&body="+encodeURIComponent(msg)+"'>Envoyer par SMS</a>":"")
    +(c.email?"<button data-act='cAvisMail' data-id='"+r.id+"'>Envoyer l avis par email</button>":"")
    +"</div></div>"}
function shopHtml(r){
  var s=r.shopify;if(!s||!s.eligible)return"";
  if(s.nom)return"<div class='muted'>Commande Shopify "+esc(s.nom)+" créée (visible sur le compte du client).</div>";
  return"<div class='muted'>"+(s.erreur?"Pas partie vers Shopify : "+esc(s.erreur):"Pas envoyée à Shopify.")+"</div><div class='actions'><button class='sec' data-act='cShopRetry' data-id='"+r.id+"'>Envoyer vers Shopify</button></div>"}
var VJ=null,VJOPEN=0,SAVF=null;
function recuBloc(r){
  var bt="style='margin:0;width:100%;white-space:nowrap'";
  return"<div style='display:flex;gap:16px;justify-content:center;align-items:flex-start;flex-wrap:wrap'><div style='flex:0 1 340px;min-width:240px'>"+savHisto(r)+"</div>"+recuHtml(r)
    +"<div style='display:flex;flex-direction:column;gap:8px;min-width:210px;flex:0 1 380px'><button class='sec' "+bt+" data-act='cPrint' data-id='"+r.id+"'>Imprimer le reçu</button><button class='sec' "+bt+" data-act='cEmail' data-id='"+r.id+"'>✉ Envoyer par email</button>"
    +(estResp()?"<button class='sec' "+bt+" data-act='svOpen' data-m='remb' data-id='"+r.id+"'>↩ Rembourser</button>":"")
    +"<button class='sec' "+bt+" data-act='svOpen' data-m='ech' data-id='"+r.id+"'>🔁 Échanger / bon d achat</button><button class='sec' "+bt+" data-act='svOpen' data-m='gar' data-id='"+r.id+"'>🛠 Garantie pièce</button><button class='sec' "+bt+" data-act='svOpen' data-m='cmd' data-id='"+r.id+"'>📦 Commander un article</button>"+savForm(r)+"</div></div>"}
function savTags(r){
  var a=r.sav||[];if(!a.length)return"";
  var remb=0,ech=0,gar=[];a.forEach(function(d){if(d.type==="remboursement")remb+=d.montantCents;else if(d.type==="echange")ech+=d.montantCents;else gar.push(d)});
  var t=[];
  if(remb)t.push(remb>=r.totalCents?"↩ Remboursé":"↩ Partiellement remboursé ("+eur(remb)+")");
  if(ech)t.push("🔁 Échangé / bon d'achat ("+eur(ech)+")");
  gar.forEach(function(d){t.push("🛠 Garantie : "+esc(d.libelle)+" · "+(d.statut==="a_traiter"?"à traiter":d.statut==="demande_faite"?"demande faite au fournisseur":d.issue==="piece_recue"?"pièce reçue":d.issue==="rembourse_fournisseur"?"remboursée par le fournisseur":d.issue==="refus"?"refusée":"terminée"))});
  return t.map(function(x){return"<span class='tag' style='margin-left:6px'>"+x+"</span>"}).join("")}
function savForm(r){
  var f=SAVF;if(!f||f.vid!==r.id)return"";
  var opts=r.lignes.map(function(l,i){return"<option value='"+i+"'>"+esc(l.quantite+" x "+l.libelle)+" : "+eur(l.prixCents*l.quantite)+"</option>"}).join("");
  var h="<div class='card avbox'>";
  if(f.mode==="remb")h+="<b>Rembourser cette vente</b><div class='dl'><label class='muted'>Montant (€)</label><input id='sv-m' value='"+(r.totalCents/100).toFixed(2).split(".").join(",")+"'></div><div class='dl'><label class='muted'>Remboursé en</label><select id='sv-moy'><option value='carte'>Carte</option><option value='especes'>Espèces</option><option value='virement'>Virement</option><option value='bon'>Bon d achat (cagnotte)</option></select></div><div class='dl'><input id='sv-mot' placeholder='Motif du remboursement (obligatoire)'></div>";
  else if(f.mode==="ech")h+="<b>Échanger un article</b><div class='muted'>Un bon d achat du montant de l article est créé sur la cagnotte du client : il choisit son nouvel article et l utilise à l encaissement.</div><div class='dl'><label class='muted'>Article rendu</label><select id='sv-l'>"+opts+"</select></div><div class='dl'><input id='sv-mot' placeholder='Motif (facultatif)'></div><label style='display:block;margin-top:8px;font-weight:700'><input type='checkbox' id='sv-ec' checked> 📦 Commander aussi la pièce de remplacement</label><div class='dl'><input id='sv-ecl' placeholder='Pièce à commander (vide = le même article)'></div><div class='muted'>Une commande client est créée dans Commandes, liée à ce ticket. Le client ne repaie rien : il utilise son bon d achat.</div>";
  else if(f.mode==="cmd"){
    if(!r.clientId)return"<div class='card avbox'><b>Commander un article</b><div class='muted'>Ce ticket n a pas de client : ouvre la caisse avec le client puis réessaie.</div><div class='actions'><button class='sec' data-act='svNo'>Fermer</button></div></div>";
    h+="<b>Commander un article de ce ticket</b><div class='muted'>Coche ce qui est à commander. Le client ne repaie rien : une commande client est créée (liée au ticket) et le client sera prévenu à l arrivée.</div>"+r.lignes.map(function(l,i){return"<label style='display:block;margin-top:4px'><input type='checkbox' class='sv-cmd' data-l='"+esc(l.libelle)+"' data-q='"+l.quantite+"' data-p='"+l.prixCents+"'> "+esc(l.quantite+" x "+l.libelle)+" : "+eur(l.prixCents*l.quantite)+"</label>"}).join("")}
  else h+="<b>Garantie d une pièce</b><div class='muted'>Le dossier apparaît dans Garanties en cours sur le dashboard, avec relance toutes les semaines jusqu à ce que la pièce soit reçue ou remboursée.</div><div class='dl'><label class='muted'>Article défectueux</label><select id='sv-l'>"+opts+"</select></div><div class='dl'><input id='sv-mot' placeholder='Problème constaté'></div><div class='dl'><input id='sv-f' placeholder='Fournisseur (facultatif)'></div>";
  return h+"<div class='actions'><button data-act='svOk' data-id='"+r.id+"'>Valider</button><button class='sec' data-act='svNo'>Annuler</button></div></div>"}
function vjSync(){
  var o=document.getElementById("vj");
  if(!VJ){if(o)o.remove();if(PACHOPEN&&CUR)render();return}
  if(!o){o=document.createElement("div");o.id="vj";o.style.cssText="position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,.45);z-index:99999;overflow:auto;padding:20px";o.onclick=function(e){if(e.target===o){VJ=null;VJOPEN=0;vjSync()}};document.body.appendChild(o)}
  o.innerHTML=vjHtml()}
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&VJ){VJ=null;VJOPEN=0;vjSync()}});
function vjHtml(){
  if(!VJ)return"";
  var tot=0;VJ.forEach(function(r){tot+=r.totalCents});
  var h="<div class='card' style='max-width:720px;margin:0 auto;background:#fff'><div class='step'>Ventes du jour · "+VJ.length+" vente(s) · "+eur(tot)+"</div>";
  if(!VJ.length)h+="<div class='muted'>Aucune vente aujourd hui.</div>";
  VJ.forEach(function(r){
    var res=r.lignes.slice(0,3).map(function(l){return esc(l.libelle)}).join(", ")+(r.lignes.length>3?"…":"");
    h+="<div style='display:flex;gap:8px;align-items:stretch;margin-top:6px'><button class='sec hrow' style='flex:1;margin:0' data-act='cVjRecu' data-id='"+r.id+"'><b>"+esc(dateLongue(r.date))+"</b> · "+eur(r.totalCents)+" · "+esc(r.client||"sans client")+(r.numero?" · "+esc(r.numero):"")+savTags(r)+"<br><span class='muted'>"+res+"</span></button>"+(r.clientId?"<button class='sec' style='margin:0;font-size:22px;padding:0 16px' title='Ouvrir le profil de "+esc(r.client||"ce client")+"' data-act='cVjClient' data-cid='"+r.clientId+"'>👤</button>":"")+"</div>";
    if(VJOPEN===r.id)h+=recuBloc(r)});
  return h+"<div class='actions'><button data-act='cVjFerme'>Fermer</button></div></div>"}
function histoHtml(){
  if(!CHIST)return"";
  var h="<div class='card'><div class='step'>"+(CCLI?"Achats de "+esc(CCLI.name):"Ventes du jour")+"</div>";
  if(!CHIST.length)h+="<div class='muted'>Aucun achat en caisse pour le moment.</div>";
  CHIST.forEach(function(r){
    var res=r.lignes.slice(0,2).map(function(l){return esc(l.libelle)}).join(", ")+(r.lignes.length>2?"…":"");
    h+="<button class='sec hrow' data-act='cRecu' data-id='"+r.id+"'><b>"+esc(dateLongue(r.date))+"</b> · "+eur(r.totalCents)+(CCLI?"":" · "+esc(r.client||"sans client"))+savTags(r)+"<br><span class='muted'>"+res+"</span></button>";
    if(CHOPEN===r.id)h+=recuHtml(r)+shopHtml(r)+"<div class='actions'><button class='sec' data-act='cPrint' data-id='"+r.id+"'>Imprimer le reçu</button><button class='sec' data-act='cEmail' data-id='"+r.id+"'>✉ Envoyer par email</button></div>"});
  return h+"</div>"}
function caisseHtml(){
  if(CAV===null&&!CAVBUSY){CAVBUSY=true;api("/caisse/avantages").then(function(d){CAV=d;CAVBUSY=false;render()}).catch(function(){CAV=[];CAVBUSY=false})}
  prestaLoad();
  if(!CLO.d&&!CLOBUSY){CLOBUSY=true;api("/caisse/session").then(function(d){CLO.d=d;CLOBUSY=false;render()}).catch(function(){CLOBUSY=false})}
  if(!CLO.d)return"<div class='caisse'><h3>Caisse</h3><div class='muted'>Chargement...</div></div>";
  if(caisseBloquee()){
    var hb="<div class='caisse'><h3>Caisse"+(CPOP?"":" <button class='sec' data-act='cVjOuvre' title='Ventes du jour' style='float:right;width:48px;height:48px;padding:0;font-size:24px'>📋</button>"+((PAN.length||CCLI||CREP)?" <button class='sec' data-act='cNouv' title='Nouvelle vente (vide panier et client)' style='float:right;margin-right:8px;width:48px;height:48px;padding:0;font-size:24px'>↻</button>":""))+"</h3>";
    if(CREC)hb+="<div class='card'><b>Vente enregistrée</b>"+recuHtml(CREC)+"<div class='actions'><button data-act='cPrint' data-id='"+CREC.id+"'>Imprimer le reçu</button><button class='sec' data-act='cFermeRecu'>Fermer</button></div></div>";
    hb+="<div class='card' style='text-align:center'><div style='font-size:28px;font-weight:700;color:#b00'>🔒 CAISSE FERMÉE</div><div class='muted'>"+(CLO.d.ouverte?"Ferme la caisse de la veille pour continuer.":"Ouvre la caisse pour accéder aux ventes.")+"</div><div class='actions' style='justify-content:center;margin-top:10px'><button data-act='cloOuvre'>"+(CLO.d.ouverte?"Fermer la caisse de la veille":"Ouvrir la caisse")+"</button></div></div>";
    return hb+(CPOP?"":histoHtml())+cloHtml()+"</div>"}
  PAN.forEach(function(l){if(l.prix0===undefined&&l.variantId)l.prix0=l.prix});
  var brut=panierTotal(),av=avRemTotal(brut),rem=remiseCents(),aco=acoDeduit(brut-av-rem),net=brut-av-rem-aco;
  var h="<div class='caisse'><h3>Caisse"+(CPOP?"":" <button class='sec' data-act='cVjOuvre' title='Ventes du jour' style='float:right;width:48px;height:48px;padding:0;font-size:24px'>📋</button>"+((PAN.length||CCLI||CREP)?" <button class='sec' data-act='cNouv' title='Nouvelle vente (vide panier et client)' style='float:right;margin-right:8px;width:48px;height:48px;padding:0;font-size:24px'>↻</button>":""))+"</h3>";
  if(CREC)h+="<div class='card'><b>Vente enregistrée</b>"+affBanner(CRAFF)+recuHtml(CREC)+shopHtml(CREC)+avisBtns(CREC)+"<div class='actions'><button data-act='cPrint' data-id='"+CREC.id+"'>Imprimer le reçu</button><button class='sec' data-act='cEmail' data-id='"+CREC.id+"'>✉ Envoyer par email</button><button class='sec' data-act='cFermeRecu'>Fermer</button></div></div>";
  if(CREP)h+=affBanner(CAFF)+"<div class='card avbox'><b>Facturation de la réparation n°"+CREP+"</b><div class='muted'>Les lignes du devis sont dans le panier. À l'encaissement, la commande est créée dans Shopify.</div><button class='link' data-act='cpFerme'>↩ Retour à la prise en charge</button></div>";
  h+="<!--L-->";
  if(CPOP)h+="<div class='card'><div class='step'>Client</div>"+("<div class='search'><input id='q' placeholder='Nom, scan carte, e-mail ou téléphone' autofocus><button data-act='search'>Chercher</button></div><div id='qlive' class='qlive'></div>"+(NEWCLI?newCliForm():"<div class='newbtn'><button class='sec' data-act='showNew'>+ Nouveau client</button></div>"));
  else h+="<div class='card ccli'><div class='crow'><input id='q' placeholder='Client : nom, scan carte, e-mail ou téléphone' autocomplete='off'><button class='sec' data-act='search'>Chercher</button>"+(NEWCLI?"":"<button class='sec' data-act='showNew'>+ Nouveau client</button>")+"</div><div id='qlive' class='qlive'></div>"+(NEWCLI?newCliForm():"");
  if(CCLI)h+="<div style='margin-top:8px'><b>"+esc(CCLI.name)+"</b> <span class='muted'>"+esc(CCLI.phone||"")+"</span> <button class='link' data-act='cClient0'>Retirer</button></div>"+avisBandeau(CCLI.id)+"<div class='actions' style='margin-top:4px'><button class='sec' data-act='cProfil'>Voir le profil</button><button class='sec' data-act='cProfilMod'>Modifier</button></div>"+(CCLI.anniversaire?"<div class='card avbox' style='margin-top:6px'><b>🎂 C'est son anniversaire !</b><div class='muted'>"+CCLI.anniversaire.annees+" an"+(CCLI.anniversaire.annees>1?"s":"")+" que le compte existe : proposer la révision à "+eur(CCLI.anniversaire.prixCents)+".</div></div>":"");
  else h+="<div class='muted' style='margin-top:6px'>Vente sans client"+(CPOP?".":" · <span class='orng'>pense à demander l'email</span>")+"</div>";
  if(CCLI&&!CREP){acoLoad();if(CACL&&CACL.id===CCLI.id&&(CACL.list||[]).length)h+="<div class='card avbox'><b>💶 Acompte déjà versé par ce client</b>"+CACL.list.map(function(a){var on=CAUSE===a.repairId;return"<div class='hrow'><span>"+pcn(a.repairId)+" · <b>"+eur(a.resteCents)+"</b></span><button class='"+(on?"":"sec")+"' data-act='cAcoUse' data-id='"+a.repairId+"'>"+(on?"✓ Déduit de cette vente":"Déduire de cette vente")+"</button></div>"}).join("")+"<div class='muted'>Si c'est pour cet achat (ex : chargeur), déduis-le pour ne pas faire payer deux fois.</div></div>"}
  if(CCLI&&CFID){
    var gagne=Math.floor(net/100/CFID.regle.eurosPourPalier);
    h+="<div class='fidbox'><b>Fidélité</b><div>Déjà dépensé en caisse : "+(CFID.depenseEuros).toFixed(2).replace(".",",")+" € · prochain palier dans "+CFID.prochainPalierIn.toFixed(2).replace(".",",")+" €</div>"
      +"<div>Cet achat rapporte "+gagne+" palier(s) ("+CFID.regle.remiseEuros+" € offerts tous les "+CFID.regle.eurosPourPalier+" €).</div>";
    if(CFID.disponibleEuros>0)h+="<div><b>"+CFID.disponibleEuros.toFixed(2).replace(".",",")+" € de bon d'achat disponible.</b> On l'utilise ?</div><div class='actions'><button class='"+(CUSE?"":"sec")+"' data-act='cUse' data-v='1'>Oui, utiliser</button><button class='"+(CUSE?"sec":"")+"' data-act='cUse' data-v='0'>Non</button></div>";
    else h+="<div class='muted'>Aucun bon d'achat disponible pour l'instant.</div>";
    h+="</div>"}
  h+="</div>";
  if(CREP&&CPOP&&CMODE==="acompte"&&FICHE)return h+acompteHtml(FICHE)+modeBar()+"</div>";
  if(!CPOP&&!CDEV)return caisseAcc(h,brut,net,rem,aco);
  var hh0=h;h="";
  h+="<div class='card'><div class='step'>Ticket en cours"+(PAN.length?" · "+PAN.length+" article"+(PAN.length>1?"s":""):"")+"</div>";
  if(!PAN.length)h+="<div class='muted'>Panier vide. Ajoute un article ci-dessous.</div>";
  else h+="<table class='panier' style='width:100%;border-collapse:collapse'><tr><th style='text-align:left'>Article</th><th>Qté</th><th>Prix €</th><th></th></tr>"+PAN.map(function(l,i){return"<tr><td>"+esc(l.libelle)+" <span class='tag warn pmtag' style='"+((l.prix0!==undefined&&l.prix0!==l.prix)?"":"display:none")+"'>Prix manuel</span>"+((l.barcode||l.sku)?"<div class='muted' style='font-size:12px'>"+(l.barcode?"EAN "+esc(l.barcode):"")+(l.barcode&&l.sku?" · ":"")+(l.sku?"sku "+esc(l.sku):"")+"</div>":"")+(l.emplacement?"<div style='font-size:13px'><b>📍 "+esc(l.emplacement)+"</b></div>":"")+(l.trott?"":"<input data-remln='"+i+"' value='"+esc(l.rem||"")+"' placeholder='% ou € de remise' style='display:block;margin-top:4px;width:150px;font-size:13px'>")+serieHtml(l,i)+(CREP?"":"<label class='muted' style='font-size:13px;display:block'><input type='checkbox' style='width:auto;margin:0 6px 0 0' data-cmdln='"+i+"'"+(l.cmd?" checked":"")+"> 🛒 À commander (pas en stock)</label>")+"</td><td><input type='number' min='1' value='"+l.quantite+"' data-act='cQte' data-i='"+i+"'></td><td><input value='"+esc(l.prix)+"' data-act='cPrix' data-i='"+i+"'></td><td><button class='link' data-act='cDel' data-i='"+i+"'>Retirer</button></td></tr>"}).join("")+"</table>";
  h+=cUpsHtml();
  var nonT=PAN.map(function(l,i){return{l:l,i:i}}).filter(function(x){return !x.l.trott});
  if(PAN.length&&nonT.length){
    if(CVEH)h+="<div class='dl' style='margin-top:6px'><select id='cveh-l'>"+nonT.map(function(x){return"<option value='"+x.i+"'>"+esc(x.l.libelle)+"</option>"}).join("")+"</select><button data-act='cVehOk'>Enregistrer le véhicule</button><button class='link' data-act='cVehNon'>Annuler</button></div>";
    else h+="<div style='margin-top:4px'><button class='link' data-act='cVehOpen' style='font-size:12px;opacity:.7'>🛴 Enregistrer un véhicule</button></div>"}
  h+="</div>";var hTick=h;h="";
  h+="<div class='card'><div class='step'>Ajouter un article</div>";
  h+="<div style='margin-top:8px'>"+prodBox("caisse")+"</div>";
  h+="<div class='dl' style='margin-top:8px'><input id='cl' class='lb' placeholder='Article (libellé)'><input id='cq2' class='q' type='number' min='1' value='1'><input id='cp' class='p' placeholder='Prix €'><button data-act='cAdd'>Ajouter</button></div></div>";
  var hAdd=h;h=hh0;
  if(CPOP)h+=hTick+hAdd;else h+=hAdd+"<!--R-->"+hTick;
  if(CDEV){prestaLoad();var lp=(PRESTA?PRESTA.prestations:[]).filter(function(x){return x.actif});
    h+="<div class='card'><div class='step'>Prestations</div>"+(lp.length?"<div class='presta'>"+lp.slice().sort(function(a,b){return (b.usage||0)-(a.usage||0)}).slice(0,8).map(function(x){var F=PRFAM[prFam(x.nom)];return"<button class='sec' style='border-left:5px solid "+F[1]+";background:"+F[2]+"' data-act='cdPresta' data-id='"+x.id+"'><b>"+esc(x.nom)+"</b><br><span class='muted'>"+eur(x.prixCents)+"</span></button>"}).join("")+"</div>"+(lp.length>8?"<button class='sec' data-act='prPop' style='margin:4px 0'>Voir toutes les prestations ("+lp.length+")</button>":""):"<div class='muted'>Aucune prestation. Un admin peut en créer dans ⚙ Paramètres.</div>")+(PRPOP?prPopHtml(lp):"")+"</div>"}
  if(CDEV)return h+"<div class='card'><div class='big'>Total TTC : "+eur(brut)+"</div><button data-act='cEnDevis' style='width:100%;margin-top:6px;padding:14px;font-size:17px'>📝 Enregistrer le devis</button><div class='muted'>"+esc(CMSG)+"</div></div></div>";
  var dispo=(CAV||[]).filter(function(a){return avApplicable(a,brut)});
  if(dispo.length){
    h+="<div class='card avbox'><div class='step'>Offres et cadeaux disponibles</div>";
    dispo.forEach(function(a){var on=CAVON.indexOf(a.id)>=0;
      h+="<label class='avl'><input type='checkbox' data-act='cAv' data-id='"+a.id+"'"+(on?" checked":"")+"> <b>"+esc(a.libelle)+"</b> <span class='tag'>"+esc(avLabel(a))+"</span><div class='muted'>"+esc(avCondition(a))+"</div></label>"});
    h+="</div>"}
  h+="<div class='card'><div class='step'>Paiement</div><div>Sous-total : "+eur(brut)+"</div>";
  avChoisis(brut).forEach(function(a){h+="<div>"+(a.effet==="cadeau"?"Cadeau à remettre : ":"Offre : ")+esc(a.libelle)+(a.effet==="cadeau"?"":" : -"+eur(Math.min(avRemise(a,brut),brut)))+"</div>"});
  PAN.forEach(function(l){if(lnRemC(l))h+="<div>Remise "+esc(l.libelle)+" : -"+eur(lnRemC(l))+"</div>"});
  if(multiRem(brut))h+="<div>Remise plusieurs prestations : -"+eur(multiRem(brut))+"</div>";
  if(rem)h+="<div>Remise fidélité : -"+eur(rem)+"</div>";
  if(aco)h+="<div>Acompte déjà versé : -"+eur(aco)+"</div>";
  CNET=net;h+="<div class='big'>À payer : "+eur(net)+"</div><div id='pay-rendu' class='big' style='color:#b00'>"+renduTxt()+"</div>"
    +"<div class='pay'><span>Carte</span><input id='pc' placeholder='0,00' value='"+esc(CPAY.carte)+"'></div><div class='pay'><span>Espèces</span><input id='pe' placeholder='0,00' value='"+esc(CPAY.especes)+"'></div><div class='pay'><span>Virement</span><input id='pv' placeholder='0,00' value='"+esc(CPAY.virement)+"'></div>"+((CCLI&&CFID&&CFID.disponibleEuros>0)?"<div class='pay'><span>Cagnotte</span><button class='"+(CUSE?"":"sec")+"' data-act='cUse' data-v='"+(CUSE?0:1)+"'>"+(CUSE?"✓ "+eur(remiseCents())+" utilisés (annuler)":"Utiliser les "+CFID.disponibleEuros.toFixed(2).replace(".",",")+" € de la cagnotte")+"</button></div>":"")
    +"<div class='actions'><button class='sec' data-act='cTout' data-m='carte'>Tout en carte</button><button class='sec' data-act='cTout' data-m='especes'>Tout en espèces</button><button class='sec' data-act='cTout' data-m='virement'>Tout en virement</button></div>"
    +(CCMD?"<button data-act='cCmdClient' style='width:100%;margin-top:6px;padding:14px;font-size:17px'>📦 Encaisser et créer la commande</button><div class='muted'>"+esc(CMSG)+"</div><div class='muted' style='font-size:13px;margin-top:8px'>Coche « à commander » sur les articles pas en stock (ex : le casque), saisis ce que le client paie, puis « Encaisser et créer la commande » : la commande est créée, les pièces cochées partent dans « À commander » et les autres articles (ex : les gants) sont notés retirés.</div></div>":"<button data-act='cEncaisser' style='width:100%;margin-top:6px;padding:14px;font-size:17px'>Encaisser</button><div class='muted'>"+esc(CMSG)+"</div>"
    +"<div class='muted' style='margin-top:10px'>Le client ne se décide pas maintenant ?</div><div class='actions'><button class='sec' data-act='cEnDevis'>Mettre en devis</button><button class='sec' data-act='cEnPec'>Faire réparer en boutique</button><button class='sec' data-act='cCmdClient'>📦 Commander pour le client</button></div><div class='muted' style='font-size:13px'>Commande + vente : coche « à commander » sur les articles pas en stock (ex : le casque), encaisse le total, puis « Commander pour le client » : les autres articles (ex : les gants) sont notés retirés.</div></div>");
  var bas=(CPOP?(CCMD?"":modeBar()):histoHtml()+cloHtml());
  var iL=h.indexOf("<!--L-->"),iR=h.indexOf("<!--R-->");
  if(!CPOP&&iL>=0&&iR>iL)h=h.slice(0,iL)+"<div class='cgrid'><div class='cL'>"+h.slice(iL+8,iR)+"</div><div class='cR'>"+h.slice(iR+8)+"</div></div>";
  h+=bas+"</div>";
  return h}
var CESP=null,CTOP=null,CTOPBUSY=false,CTOPED=false,CTOPPERSO=false;
function topLoad(){if(CTOP===null&&!CTOPBUSY){CTOPBUSY=true;api("/caisse/top-produits").then(function(d){CTOP=d.produits;CTOPPERSO=!!d.perso;CTOPBUSY=false;render()}).catch(function(){CTOP=[];CTOPBUSY=false})}}
function ligneCents(l){return l.quantite*pxCents(l.prix)}
function caisseAcc(hLeft,brut,net,rem,aco){
  topLoad();
  var h=hLeft;
  // Colonne gauche : barre de scan, accès rapide, article libre, devis / prise en charge
  h+="<div class='scanbar'>"+prodBox("caisse")+"</div>";
  h+="<div class='favs'><div class='favh'><span>"+(CTOPPERSO?"Produits rapides":"Les plus vendus en caisse")+"</span><button class='link' data-act='cTopEd'>"+(CTOPED?"Terminé":"Changer les références")+"</button></div>";
  if(CTOPED){
    h+=(CTOP||[]).map(function(f,i){return"<div class='favedit'><span style='flex:1'>"+esc(f.libelle)+" · "+eur(f.prixCents)+"</span><button class='link rouge' data-act='cTopDel' data-i='"+i+"'>Retirer</button></div>"}).join("")
      +((CTOP||[]).length<6?"<div class='muted' style='margin:6px 0 2px'>Ajouter une référence (reste "+(6-(CTOP||[]).length)+") :</div>"+prodBox("fav"):"<div class='muted'>6 références max : retire-en une pour en ajouter.</div>")
      +"<div class='actions'><button class='sec' data-act='cTopReset'>Revenir aux plus vendus</button></div>"}
  else h+="<div class='favgrid'>"+(CTOP||[]).map(function(f,i){return"<button class='favb' data-act='cTop' data-i='"+i+"'><span>"+esc(f.libelle)+"</span><b>"+eur(f.prixCents)+(f.emplacement?" · "+esc(f.emplacement):"")+"</b></button>"}).join("")+"</div>";
  h+="</div>";
  h+="<div class='libre'><div class='favh'><span>Article libre</span></div><div class='dl'><input id='cl' class='lb' placeholder='Article (libellé)'><input id='cq2' class='q' type='number' min='1' value='1'><input id='cp' class='p' placeholder='Prix €'><button class='sec' data-act='cAdd'>Ajouter</button></div></div>";
  h+="<div class='cdecide'><span class='muted'>Le client ne se décide pas maintenant ?</span><button class='sec' data-act='cEnDevis'>Créer un devis</button><button class='sec' data-act='cEnPec'>Créer une prise en charge</button></div>";
  var iL=h.indexOf("<!--L-->");
  // Colonne droite : ticket en cours
  var r="<div class='tk'><div class='tkh'><b>Ticket en cours</b>"+(PAN.length?"<span class='muted'>"+PAN.length+" article"+(PAN.length>1?"s":"")+"</span>":"")+"</div>";
  if(!PAN.length)r+="<div class='muted'>Panier vide. Scanne ou choisis un article.</div>";
  r+=PAN.map(function(l,i){
    return caLn({name:esc(l.libelle)+" <span class='tag warn pmtag' style='"+((l.prix0!==undefined&&l.prix0!==l.prix)?"":"display:none")+"'>Prix manuel</span>",q:caQ("cQteD",i,"<b>"+l.quantite+"</b>"),tot:eur(ligneCents(l)),
      sub:"<input class='cxpu tkp' value='"+esc(l.prix)+"' data-act='cPrix' data-i='"+i+"'> € / unité"+((l.barcode||l.sku)?" · "+(l.barcode?"EAN "+esc(l.barcode):"sku "+esc(l.sku)):"")+(l.variantId?" · <button type='button' class='link' data-act='cCase' data-i='"+i+"'>📍 "+(l.emplacement?esc(l.emplacement):"Case")+"</button>":(l.emplacement?" · 📍 "+esc(l.emplacement):"")),
      rem:l.trott?"":caRem({remT:l.remT,rem:l.remV},"data-remt","data-remv",i,lnRemC(l)?" (-"+eur(lnRemC(l))+")":""),
      extra:serieHtml(l,i)+caXtra((CREP||l.trott)?"":"cCmdT",i,l.cmd,"cDel")})}).join("");
  if(typeof CONS!=="undefined"&&CONS&&CONS.upsell)r+="<div class='upsrap'>Upsell du jour : "+esc(CONS.upsell)+"</div>";
  r+=cUpsHtml();
  var nonT=PAN.map(function(l,i){return{l:l,i:i}}).filter(function(x){return !x.l.trott});
  if(PAN.length&&nonT.length){
    if(CVEH)r+="<div class='dl' style='margin-top:6px'><select id='cveh-l'>"+nonT.map(function(x){return"<option value='"+x.i+"'>"+esc(x.l.libelle)+"</option>"}).join("")+"</select><button data-act='cVehOk'>Enregistrer le véhicule</button><button class='link' data-act='cVehNon'>Annuler</button></div>";
    else r+="<div><button class='link' data-act='cVehOpen' style='font-size:12px;opacity:.7'>Enregistrer un véhicule</button></div>"}
  var dispo=(CAV||[]).filter(function(a){return avApplicable(a,brut)});
  if(dispo.length){
    r+="<div class='avbox2'><div class='step'>Offres et cadeaux disponibles</div>";
    dispo.forEach(function(a){var on=CAVON.indexOf(a.id)>=0;
      r+="<label class='avl'><input type='checkbox' data-act='cAv' data-id='"+a.id+"'"+(on?" checked":"")+"> <b>"+esc(a.libelle)+"</b> <span class='tag'>"+esc(avLabel(a))+"</span><div class='muted'>"+esc(avCondition(a))+"</div></label>"});
    r+="</div>"}
  r+="<div class='tkt'><div class='tkrow'><span>Sous-total</span><span>"+eur(brut)+"</span></div>";
  avChoisis(brut).forEach(function(a){r+="<div class='tkrow'><span>"+(a.effet==="cadeau"?"Cadeau à remettre : ":"Offre : ")+esc(a.libelle)+"</span><span>"+(a.effet==="cadeau"?"":"-"+eur(Math.min(avRemise(a,brut),brut)))+"</span></div>"});
  PAN.forEach(function(l){if(lnRemC(l))r+="<div class='tkrow'><span>Remise : "+esc(l.libelle)+(l.remT==="pct"?" ("+esc(l.remV)+" %)":"")+"</span><span>-"+eur(lnRemC(l))+"</span></div>"});
  if(multiRem(brut))r+="<div class='tkrow'><span>Remise plusieurs prestations</span><span>-"+eur(multiRem(brut))+"</span></div>";
  if(rem)r+="<div class='tkrow'><span>Remise fidélité</span><span>-"+eur(rem)+"</span></div>";
  if(aco)r+="<div class='tkrow'><span>Acompte déjà versé</span><span>-"+eur(aco)+"</span></div>";
  CNET=net;
  r+="<div class='cxtot'><span>Total</span><b>"+eur(net)+"</b></div></div>";
  if(CCLI&&CFID&&CFID.disponibleEuros>0)r+="<div class='actions'><button class='"+(CUSE?"":"sec")+"' data-act='cUse' data-v='"+(CUSE?0:1)+"'>"+(CUSE?"✓ "+eur(remiseCents())+" utilisés (annuler)":"Utiliser les "+CFID.disponibleEuros.toFixed(2).replace(".",",")+" € de la cagnotte")+"</button></div>";
  if(CCMD){
    r+="<button data-act='cCmdClient' style='width:100%;margin-top:8px'>Encaisser et créer la commande</button><div class='muted'>"+esc(CMSG)+"</div>"
    +"<div class='pay'><span>Carte</span><input id='pc' placeholder='0,00' value='"+esc(CPAY.carte)+"'></div><div class='pay'><span>Espèces</span><input id='pe' placeholder='0,00' value='"+esc(CPAY.especes)+"'></div><div class='pay'><span>Virement</span><input id='pv' placeholder='0,00' value='"+esc(CPAY.virement)+"'></div>"}
  else{
    if(CESP&&net>0){
      var recu=CESP.recu||0,rendu=recu-net;
      r+="<div class='espbox'><div class='muted'>Montant reçu du client</div><div class='espb'><button class='"+(recu===net?"":"sec")+"' data-act='cEspRecu' data-v='"+net+"'>Compte juste</button>"+[2000,5000,10000].filter(function(x){return x>=net}).map(function(x){return"<button class='"+(recu===x?"":"sec")+"' data-act='cEspRecu' data-v='"+x+"'>"+(x/100)+" €</button>"}).join("")+"<input id='esp-in' class='espin' inputmode='decimal' autocomplete='off' placeholder='Autre montant €' value='"+(recu!==net&&[2000,5000,10000].indexOf(recu)<0?String(recu/100).replace(".",","):"")+"'></div>"
      +"<div class='rendu' id='esp-rendu'>"+(recu>net?"Rendu monnaie : <b>"+eur(rendu)+"</b>":"")+"</div>"
      +"<div class='actions'><button id='esp-go' data-act='cPayGo' data-m='especes'"+(recu<net?" disabled":"")+">Valider l'encaissement</button><button class='sec' data-act='cEspNon'>Annuler</button></div></div>"}
    else r+="<div class='caplab'>Le client paie</div><div class='paytiles'><button class='pt' data-act='cPayGo' data-m='carte'><b>Carte</b><span>Encaisser</span></button><button class='pt' data-act='cPayEsp'><b>Espèces</b><span>Rendu monnaie</span></button><button class='pt ptv' data-act='cPayGo' data-m='virement'><b>Virement</b><span>Encaisser</span></button></div>";
    r+="<details class='mixte'><summary>Paiement mixte (carte + espèces + virement)</summary><div class='pay'><span>Carte</span><input id='pc' placeholder='0,00' value='"+esc(CPAY.carte)+"'></div><div class='pay'><span>Espèces</span><input id='pe' placeholder='0,00' value='"+esc(CPAY.especes)+"'></div><div class='pay'><span>Virement</span><input id='pv' placeholder='0,00' value='"+esc(CPAY.virement)+"'></div><button data-act='cEncaisser'>Encaisser</button></details>";
    r+="<div class='muted'>"+esc(CMSG)+"</div>"}
  r+="</div>";
  // Vente terminée : montant, ticket, e-mail, nouvelle vente
  if(CREC)r="<div class='tk done'><div class='tkh'><b>Vente enregistrée</b></div>"+affBanner(CRAFF)+recuHtml(CREC)+shopHtml(CREC)+avisBtns(CREC)+"<div class='actions'><button class='sec' data-act='cPrint' data-id='"+CREC.id+"'>Imprimer le ticket</button><button class='sec' data-act='cEmail' data-id='"+CREC.id+"'>Envoyer par e-mail</button></div><button data-act='cFermeRecu' class='bignv'>Nouvelle vente</button></div>";
  var bas=histoHtml()+cloHtml();
  if(CLO.open&&CLO.d&&CLO.d.ouverte&&!CREC){r=cloHtml();bas=histoHtml()}
  return "<div class='caisse'>"+(CREP?affBanner(CAFF)+"<div class='card avbox'><b>Facturation de la réparation n°"+CREP+"</b><div class='muted'>Les lignes du devis sont dans le panier. À l'encaissement, la commande est créée dans Shopify.</div><button class='link' data-act='cpFerme'>↩ Retour à la prise en charge</button></div>":"")+"<div class='cgrid'><div class='cL'>"+h.slice(iL+8)+"</div><div class='cR'>"+r+"</div></div>"+bas+"</div>"}
async function ajouterProduit(p,ctx){
  if(ctx==="fav"){if(!p.variantId||(CTOP||[]).length>=6)return;lirePay();(CTOP=CTOP||[]).push({variantId:p.variantId,libelle:p.libelle,prixCents:Math.round((Number(String(p.prix).replace(",","."))||0)*100),sku:p.sku||"",barcode:p.barcode||"",emplacement:p.emplacement||""});CTOPPERSO=true;try{await api("/caisse/produits-rapides",{produits:CTOP})}catch(e){alert(e.message)}render();return}
  if(ctx==="cre"){var ln0={type:"piece",libelle:p.libelle,quantite:1,prix:String(p.prix).replace(".",","),variantId:p.variantId,sku:p.sku,barcode:p.barcode||"",marque:p.marque||"",emplacement:p.emplacement||""};(CRE.lns=CRE.lns||[]).push(ln0);render();emplFill(ln0,function(){render()});setTimeout(function(){var e=document.querySelector("[data-ps='cre']");if(e)e.focus()},60);return}
  if(ctx==="cmc"){cmcAdd(p);return}
  if(ctx==="etq"){ETQ.push({titre:p.libelle,prix:String(p.prix),barcode:p.barcode||"",sku:p.sku||"",qte:1});render();return}
  if(ctx.indexOf("mait")===0){await maitLier(ctx,p);return}
  if(ctx==="dvs"){await dvAjoutProduit(p);return}
  if(ctx==="sep"){if(!FICHE)return;try{var rs=await api("/devis/ligne",{repairId:FICHE.id,type:"piece",libelle:p.libelle,quantite:1,prix:String(p.prix).replace(".",","),variantId:p.variantId,sku:p.sku,barcode:p.barcode,marque:p.marque});
    var nl=rs.devis.lignes.filter(function(l){return l.type==="piece"}).sort(function(a,b){return b.id-a.id})[0];
    if(nl){await api("/devis-lignes/remise-client",{id:nl.id,valeur:true});DEVHINT="Ajouté au devis (pour le client). Clique sur « À commander » sur la ligne si besoin."}
    await recharger(FICHE.id)}catch(e){alert(e.message)}return}
  if(ctx==="devis"){if(!FICHE)return;DEVHINT="";var rd=await api("/devis/ligne",{repairId:FICHE.id,type:"piece",libelle:p.libelle,quantite:1,prix:String(p.prix).replace(".",","),variantId:p.variantId,sku:p.sku,barcode:p.barcode,marque:p.marque});if(rd.maitre)DEVHINT="Produit maître mis sur le devis : "+rd.maitre.nom+" (produit choisi : "+rd.maitre.origine+")";await recharger(FICHE.id);return}
  if(ctx.indexOf("cmd")===0){var d=await api("/achats/ligne",{fournisseurId:+ctx.slice(3),libelle:p.libelle,sku:p.sku,barcode:p.barcode,variantId:p.variantId,quantite:1});await cmdAjoutRapide(ctx,d.message);return}
  lirePay();CUR=null;FICHE=null;TAB="accueil";CREC=null;
  var ex=PAN.filter(function(l){return p.variantId?l.variantId===p.variantId:(!l.variantId&&p.barcode&&l.barcode===p.barcode)})[0];
  if(ex)ex.quantite++;else PAN.push({libelle:p.libelle,quantite:1,prix:String(p.prix).replace(".",","),type:"piece",variantId:p.variantId,sku:p.sku,barcode:p.barcode||"",emplacement:p.emplacement||""});
  CMSG="Ajouté : "+p.libelle+(p.stock==null?"":" (stock "+p.stock+")")+(p.emplacement?" · 📍 CASE "+p.emplacement:" · pas de case, clique sur 📍 Case");render()}
function caseChoix(libelle,actuel){return new Promise(function(res){
  var ov=document.createElement("div");ov.className="cspov";
  ov.innerHTML="<div class='cspop'><h3>Case de rangement</h3><div class='cspn'></div><input class='csin' placeholder='Ex : A1, B12' autocomplete='off' maxlength='20'><div class='csch'><span class='muted'>Chargement des cases…</span></div><div class='csbt'><button class='link rouge csclr'>Effacer la case</button><span style='flex:1'></span><button class='sec cscan'>Annuler</button><button class='csok'>Enregistrer</button></div></div>";
  document.body.appendChild(ov);
  ov.querySelector(".cspn").textContent=libelle;
  var inp=ov.querySelector(".csin"),ch=ov.querySelector(".csch"),lieux=[];
  inp.value=actuel||"";
  function fin(v){document.removeEventListener("keydown",kd,true);ov.remove();res(v)}
  function kd(e){if(e.key==="Escape"){e.stopPropagation();fin(null)}}
  document.addEventListener("keydown",kd,true);
  function dessine(){var q=inp.value.replace(/ +/g,"").toUpperCase();var cur=q.split("/").pop();
    var l=lieux.filter(function(x){return !cur||x.indexOf(cur)===0}).slice(0,80);
    ch.innerHTML=l.length?l.map(function(x){return "<button type='button' class='cschip"+(q.split("/").indexOf(x)>=0?" on":"")+"' data-v='"+x+"'>"+x+"</button>"}).join(""):"<span class='muted'>"+(lieux.length?"Aucune case existante ne correspond : la case saisie sera créée.":"Aucune case enregistrée pour l'instant : saisis-en une.")+"</span>"}
  ch.addEventListener("click",function(e){var b=e.target.closest(".cschip");if(!b)return;e.stopPropagation();inp.value=b.dataset.v;dessine();inp.focus()});
  inp.addEventListener("input",dessine);
  inp.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();fin(inp.value.trim())}});
  ov.querySelector(".csok").addEventListener("click",function(e){e.stopPropagation();fin(inp.value.trim())});
  ov.querySelector(".cscan").addEventListener("click",function(e){e.stopPropagation();fin(null)});
  ov.querySelector(".csclr").addEventListener("click",function(e){e.stopPropagation();fin("")});
  if(!actuel)ov.querySelector(".csclr").style.display="none";
  ov.addEventListener("mousedown",function(e){if(e.target===ov)fin(null)});
  setTimeout(function(){inp.focus();inp.select()},30);
  api("/emplacements").then(function(d){lieux=(d&&d.lieux)||[];dessine()}).catch(function(){dessine()});
})}
async function cCaseFn(b){var l=PAN[+b.dataset.i];if(!l||!l.variantId)return;
  var c=await caseChoix(l.libelle,l.emplacement||"");if(c===null)return;
  try{var d=await api("/emplacement",{variantId:l.variantId,barcode:l.barcode||"",sku:l.sku||"",emplacement:c});PAN.forEach(function(x){if(x.variantId===l.variantId)x.emplacement=d.emplacement});lirePay();render()}catch(e){alert(e.message)}};
async function scanCode(q,ctx,silent){
  var el=document.activeElement,id=el&&el.id,ps=el&&el.dataset&&el.dataset.ps;
  var ok=await scanCode0(q,ctx,silent);
  if(ok===true)bipOk();else if(ok===false){bipKo();if(silent)toastKo("Code inconnu : "+(q||"").trim()+" (pas trouvé dans Shopify)")}
  if(ok!==undefined)refocus(id,ps,ok)}
function refocus(id,ps,ok){setTimeout(function(){var e=id?document.getElementById(id):(ps?document.querySelector("[data-ps='"+ps+"']"):null);if(!e)return;if(ps||id==="cq")e.value="";e.focus()},60)}
async function scanCode0(q,ctx,silent){
  q=(q||"").trim();if(!q)return;
  var mpc=q.match(/^pc[^0-9a-z]*0*([0-9]+)$/i);if(mpc){ouvrirFiche(Number(mpc[1]));return true}
  try{var so=await scanOccasion(q,ctx);if(so!==undefined)return so}catch(eo){if(!silent)alert(eo.message);return false}
  try{
    var r=await api("/code?q="+encodeURIComponent(q));
    if(r.produit){await ajouterProduit(r.produit,ctx);return true}
    if(ctx==="etq"){var lc=await api("/stock/scan",{magasin:MAG||"",code:q,local:true});if(lc.produit){ETQ.push({empl:lc.produit.emplacement||"",titre:lc.produit.nom,prix:(lc.produit.prixCents/100).toFixed(2),barcode:lc.produit.code,sku:"",qte:Math.max(1,lc.produit.qte)});render();return true}}
    if(ctx!=="caisse"){if(!silent)alert("Code inconnu : "+q);return false}
    var cid=r.clientId;
    if(!cid){var s=await api("/caisse/scan?q="+encodeURIComponent(q));cid=s.clientId}
    if(!cid&&!silent&&(/^[0-9 .+]{6,}$/.test(q)||q.indexOf("@")>0)){CUR=null;FICHE=null;TAB="accueil";NEWPRE=q;NEWCLI=true;CNEWFLOW=true;CMSG="Aucun client avec « "+q+" » : crée-le ci-dessous, il sera mis sur la vente.";lirePay();render();setTimeout(function(){var e=document.getElementById("pn");if(e)e.focus()},60);return false}
    if(!cid){if(silent)return false;CMSG=(r.erreurProduit?"Catalogue indisponible. ":"")+"Code inconnu : "+q+" (ni produit, ni client).";lirePay();render();return false}
    var d=await api("/caisse/client?id="+cid);
    CUR=null;FICHE=null;TAB="accueil";CCLI=d.client;CFID=d.fidelite;CUSE=false;CMSG="";CAVON=[];CHOPEN=0;lirePay();await chargeHisto()
  return true
  }catch(e){if(!silent)alert(e.message);return false}}
var CNEWFLOW=false;
var SCBUF="",SCLAST=0;
document.addEventListener("keydown",function(e){
  var t=e.target,tag=t&&t.tagName?t.tagName:"";
  if(tag==="INPUT"||tag==="TEXTAREA"||tag==="SELECT")return;
  var sctx=document.getElementById("cq")?"caisse":(FICHE&&TAB==="enc"?"devis":"");if(REC&&TAB==="cmd")sctx="recep";
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(!sctx)sctx="pc";
  var now=Date.now();
  if(now-SCLAST>80)SCBUF="";
  SCLAST=now;
  if(e.key==="Enter"){if(SCBUF.length>=4){var code=SCBUF;SCBUF="";if(sctx==="pc"){if(/^pc[^0-9a-z]*0*[0-9]+$/i.test(code))ouvrirFiche(Number(code.replace(/[^0-9]/g,"")))}else if(sctx==="recep")recepScan(code);else scanCode(code,sctx)}return}
  if(e.key.length===1)SCBUF+=e.key});
function caisseBind(){var q=document.getElementById("cq");if(q)q.addEventListener("keydown",function(e){if(e.key==="Enter")ACTS.cScan()})}
function chargeHisto(){
  var url="/caisse/historique"+(CCLI?"?clientId="+CCLI.id:"");
  return rdvInfos().then(function(){return api(url)}).then(function(d){CHIST=d.ventes;render()}).catch(function(e){CMSG=e.message;render()})}
document.addEventListener("change",function(e){var t=e.target;if(!t||!t.dataset||t.dataset.act!=="cAv")return;var id=+t.dataset.id,i=CAVON.indexOf(id);if(!t.checked&&i>=0)CAVON.splice(i,1);if(t.checked&&i<0)CAVON.push(id);lirePay();render()});
document.addEventListener("change",function(e){var t=e.target;if(!t||!t.dataset||t.dataset.cmdln===undefined)return;var l=PAN[+t.dataset.cmdln];if(l)l.cmd=!!t.checked});
`;
