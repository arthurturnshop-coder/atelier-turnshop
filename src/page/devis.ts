export const DEVIS = `// ---------- Devis simples (sans prise en charge) ----------
var DV={list:null,ed:null,res:null,msg:"",hint:"",fin:false};
function dvNum(id){return"DV-"+("0000"+id).slice(-4)}
function dvVide(){return{id:0,clientId:0,nom:"",telephone:"",email:"",trottinette:"",objet:"",reparationId:null,lignes:[{libelle:"",quantite:1,prixCents:0}]}}
function dvUnit(x){var t=String(x.rem||"").trim().replace(",","."),b=x.prixCents||0;if(!t)return b;if(x.remT==="pct"||/%$/.test(t))return Math.max(0,Math.round(b*(1-Math.min(100,parseFloat(t)||0)/100)));return Math.max(0,b-Math.round((parseFloat(t)||0)*100))}
function dvTotal(l){return l.reduce(function(t,x){return t+(x.quantite||1)*dvUnit(x)},0)}
function dvTelF(t){var x=String(t||"").replace(/[^0-9+]/g,"");if(/^0[0-9]{9}$/.test(x))return x.replace(/(..)(?=.)/g,"$1 ");return t||""}
function dvNomF(n){return String(n||"").trim().replace(/(^|[\\s-])([a-zà-ÿ])/g,function(m,a,b){return a+b.toUpperCase()})}
function dvCliRow(nom,tel,mail){var n=dvNomF(nom)||"Sans nom",ini=n.split(/\\s+/).map(function(w){return w.charAt(0)}).join("").slice(0,2).toUpperCase();
  return"<span class='dvav'>"+esc(ini)+"</span><span class='dvci'><b>"+esc(n)+"</b><span>"+[tel?"📞 "+esc(dvTelF(tel)):"",mail?"✉ "+esc(mail):""].filter(Boolean).join("<i>·</i>")+"</span></span>"}
function vDevis(){
  if(DV.ed){vDevisEd();return}
  if(DV.list===null){app.innerHTML=subHtml()+"<div class='card'>Chargement…</div>";api("/devis-simples").then(function(d){DV.list=d.devis;render()}).catch(function(e){DV.list=[];DV.msg=e.message;render()});return}
  var h=subHtml()+(DV.msg?"<div class='pmsg'>"+esc(DV.msg)+"</div>":"");
  if(!DV.mag)DV.mag=(MAG==="Rouen"||MAG==="Amiens")?MAG:"tous";
  var dvVis=function(d){return DV.mag==="tous"||!d.magasin||d.magasin===DV.mag};
  h+="<div class='dvl'><div class='dvbar'><div class='dvsr'><span class='dvsi'>⌕</span><input id='dv-q' placeholder='N° de devis, client, trottinette…' autocomplete='off'></div><div class='dvmag'>"+[["Rouen","Rouen"],["Amiens","Amiens"],["tous","Les deux"]].map(function(m){return"<button class='"+(DV.mag===m[0]?"on":"")+"' data-act='dvMag' data-m='"+m[0]+"'>"+m[1]+"</button>"}).join("")+"</div></div>";
  if(!DV.list.some(dvVis))h+="<div class='muted' style='padding:14px'>Aucun devis pour l'instant.</div>";
  else{h+="<div class='dvtw'><table class='dvt'><thead><tr><th>N°</th><th>Date</th><th>Client</th><th>Trottinette</th><th>Suite</th><th class='n'>Montant TTC</th><th class='n'>Actions</th></tr></thead><tbody>";
    DV.list.forEach(function(d,i){
      if(!dvVis(d))return;
      var suite=d.commandeClient?"<span class='dvp bl'>Commande client</span>":d.reparationId?"<span class='dvp ve'>Rattaché à "+pcn(d.reparationId)+"</span>":"<span class='dvp or'>À transformer</span>";
      var act=d.commandeClient?"<a href='#' class='dvk' data-act='dvOuvre' data-i='"+i+"'>Voir la commande</a>":d.reparationId?"<a href='#' class='dvk' data-act='dvLPC' data-i='"+i+"'>Ouvrir "+pcn(d.reparationId)+"</a>":"<button class='sec' data-act='dvLFact' data-i='"+i+"'>Facturer</button><button class='sec' data-act='dvLRatt' data-i='"+i+"'>Créer une prise en charge</button>";
      h+="<tr data-q='"+esc((dvNum(d.id)+" "+(d.nom||"")+" "+(d.trottinette||"")).toLowerCase())+"'><td><a href='#' class='dvn' data-act='dvOuvre' data-i='"+i+"'>"+dvNum(d.id)+"</a></td><td>"+esc(day(d.date).slice(0,5))+"</td><td>"+esc(d.nom||"Sans nom")+(DV.mag==="tous"&&d.magasin?" <span class='dvmt'>"+esc(d.magasin)+"</span>":"")+"</td><td>"+(d.trottinette?esc(d.trottinette):"—")+"</td><td>"+suite+"</td><td class='n'>"+eur(d.totalCents)+"</td><td class='n dva'>"+act+"</td></tr>"});
    h+="</tbody></table></div>"}
  app.innerHTML=h+"</div>"}
ACTS.dvMag=function(b){DV.mag=b.dataset.m;render()};
ACTS.dvLPC=function(b){var d=DV.list[+b.dataset.i];if(d&&d.reparationId)ouvrirFiche(d.reparationId)};
function dvLigne(b){var d=DV.list[+b.dataset.i];if(!d)return false;DV.cm=null;DV.fam=null;DV.hint="";DV.ed=JSON.parse(JSON.stringify(d));if(!DV.ed.lignes.length)DV.ed.lignes=dvVide().lignes;DV.res=null;DV.msg="";return true}
ACTS.dvLFact=function(b){if(dvLigne(b))ACTS.dvFact()};
ACTS.dvLRatt=function(b){if(dvLigne(b))ACTS.dvRatt()};
document.addEventListener("input",function(e){var t=e.target;if(!t||t.id!=="dv-q")return;var q=t.value.trim().toLowerCase();Array.prototype.forEach.call(document.querySelectorAll(".dvt tbody tr"),function(r){r.style.display=(!q||(r.getAttribute("data-q")||"").indexOf(q)>=0)?"":"none"})});
function vDevisEd(){
  if(DV.nolire)DV.nolire=false;else dvLire();
  var d=DV.ed,rat=!!d.reparationId;
  var cm=DV.cm||(d.clientId?"ex":(d.nom||d.telephone||d.email?"nv":"ex"));
  var h="<div class='cx'><div class='cxt'><button class='link cxback' data-act='dvRetour'>‹ Devis</button><h2>"+(d.id?"Devis "+dvNum(d.id):"Nouveau devis")+(d.commandeClient?" · commande client":rat?" · rattaché à "+pcn(d.reparationId):"")+"</h2><span class='muted cxnote'>Rien n'est obligatoire : un devis peut être sans nom</span></div>";
  if(DV.msg)h+="<div class='pmsg'"+(DV.fin?" style='background:#e1f3e8;border-left:5px solid #1e8449;font-weight:700'":"")+">"+(DV.fin?"✅ Devis fait. ":"")+esc(DV.msg)+"</div>";
  h+="<div class='cxg'><div class='cxm'>";
  // Client + trottinette + objet
  h+="<div class='cxs'><div class='cxh' style='justify-content:space-between'><b>Client</b><div class='cxseg' style='margin:0'>"+[["ex","Client existant"],["nv","Nouveau"],["sn","Sans nom"]].map(function(x){return"<button type='button' class='"+(cm===x[0]?"on":"")+"' data-act='dvCm' data-v='"+x[0]+"'>"+x[1]+"</button>"}).join("")+"</div></div>";
  if(cm==="ex"){
    if(d.clientId)h+="<div class='dvcc on'>"+dvCliRow(d.nom,d.telephone,d.email)+"<button class='link' data-act='dvCm' data-v='ex' data-reset='1'>Changer</button></div>";
    else{h+="<div class='cxrow'><input id='dq' placeholder='Retrouver un client : nom, téléphone ou e-mail'><button class='sec' data-act='dvChercher'>Chercher</button></div>";
      if(DV.res)h+=DV.res.length?"<div class='dvcl'>"+DV.res.map(function(c,i){return"<button type='button' class='dvcc' data-act='dvChoisir' data-i='"+i+"'>"+dvCliRow(c.name,c.phone||c.telephone,c.email)+"<span class='dvcgo'>Choisir ›</span></button>"}).join("")+"</div>":"<div class='muted' style='margin-top:8px'>Aucun client trouvé : crée-le avec « Nouveau ».</div>"}}
  if(cm==="nv")h+="<div class='cx3'><input id='dn' placeholder='Nom du client' value='"+esc(d.nom)+"'><input id='dt' placeholder='Téléphone' value='"+esc(d.telephone)+"'><input id='de' placeholder='E-mail' value='"+esc(d.email)+"'></div><div class='muted' style='margin-top:6px;font-size:12px'>Nom + téléphone ou e-mail : sa fiche client sera créée ou retrouvée.</div>";
  else h+="<input type='hidden' id='dn' value='"+esc(d.nom)+"'><input type='hidden' id='dt' value='"+esc(d.telephone)+"'><input type='hidden' id='de' value='"+esc(d.email)+"'>";
  h+="<div class='cx2' style='margin-top:12px'><div><div class='muted cxl'>Trottinette</div><input id='dtr' placeholder='Ex : Xiaomi M365' value='"+esc(d.trottinette)+"'></div><div><div class='muted cxl'>Objet du devis</div><input id='dob' placeholder='Ex : changement pneu arrière' value='"+esc(d.objet)+"'></div></div></div>";
  // Prestations et pièces
  prestaLoad();
  var P=(PRESTA?PRESTA.prestations:[]).filter(function(x){return x.actif}).sort(function(a,b){return(b.usage||0)-(a.usage||0)});
  var fam=DV.fam==null?"freq":DV.fam;
  h+="<div class='cxs'><div class='cxh' style='justify-content:space-between'><b>Prestations et pièces</b><span class='muted' style='font-size:12px'>Touche une tuile pour l'ajouter</span></div>"+prodBox("dvs")+(DV.hint?"<div class='pmsg'>"+esc(DV.hint)+"</div>":"");
  if(P.length){
    h+="<div class='cxch' style='margin-top:10px'>"+creChip("dvFam","freq","Fréquentes "+Math.min(8,P.length),fam==="freq")+PRFAM.map(function(F,i){var n=P.filter(function(x){return prFam(x.nom)===i}).length;return n?creChip("dvFam",String(i),F[0]+" "+n,fam===String(i)):""}).join("")+"</div>";
    var L=fam==="freq"?P.slice(0,8):P.filter(function(x){return String(prFam(x.nom))===fam});
    h+="<div class='cxtiles'>"+L.map(function(x){var n=0;d.lignes.forEach(function(l){if(l.libelle===x.nom)n+=l.quantite||1});return"<button type='button' class='cxtile"+(n?" on":"")+"' data-act='dvAddPresta' data-id='"+x.id+"'><span>"+esc(x.nom)+"</span><b>"+eur(x.prixCents)+"</b>"+(n?"<i>"+n+"</i>":"")+"</button>"}).join("")+"</div>"}
  else h+="<div class='muted' style='margin-top:8px'>Aucune prestation. Un admin peut en créer dans ⚙ Paramètres.</div>";
  h+="<details class='cxd'><summary>Ajouter une ligne libre (pièce ou main-d'œuvre)</summary><div class='actions' style='margin-top:8px'><button class='sec' data-act='dvAddL'>+ Ligne vide</button></div></details></div>";
  h+="</div>";
  // Récapitulatif
  h+="<div class='cxside'><div class='cxs'><div class='cxrh'>Récapitulatif</div><div class='cxch' style='margin-bottom:8px'><span class='cxb'>Devis</span><span class='cxb'>Prix TTC</span></div>";
  d.lignes.forEach(function(l,i){h+=caLn({name:"<input id='dl"+i+"' class='cxdn' placeholder='Pièce ou main-d œuvre' value='"+esc(l.libelle)+"'>",q:caQ("dvQ",i,"<input id='dq"+i+"' class='cxqi' value='"+(l.quantite||1)+"' inputmode='numeric'>"),tot:eur((l.quantite||1)*dvUnit(l)),
    sub:"<input id='dp"+i+"' class='cxpu' inputmode='decimal' placeholder='Prix' value='"+(l.prixCents?(l.prixCents/100).toFixed(2).replace(".",","):"")+"' title='Prix à l unité : modifiable'> € / unité"+(l.barcode?" · EAN "+esc(l.barcode):(l.sku?" · sku "+esc(l.sku):""))+(l.variantId?" · <button type='button' class='link' data-act='lnCase' data-k='dv' data-i='"+i+"' title='Case de rangement : cliquer pour la définir ou la changer'>📍 "+(l.emplacement?esc(l.emplacement):"Case")+"</button>":""),
    rem:"<span class='cxrem'>Remise"+(dvUnit(l)!==(l.prixCents||0)?" (-"+eur(((l.prixCents||0)-dvUnit(l))*(l.quantite||1))+")":"")+" <select class='cxrt' id='drt"+i+"'><option value='eur'"+(l.remT==="pct"?"":" selected")+">en €</option><option value='pct'"+(l.remT==="pct"?" selected":"")+">en %</option></select><input class='cxrm' id='dr"+i+"' inputmode='decimal' value='"+esc(String(l.rem||"").replace("%",""))+"' placeholder='"+(l.remT==="pct"?"ex : 10":"ex : 5")+"'></span>",
    extra:"<input id='ds"+i+"' class='cxsi' placeholder='N° de série (facultatif, séparés par une virgule)' value='"+esc(l.series||"")+"'><input type='checkbox' id='dc"+i+"'"+(l.cmd?" checked":"")+" style='display:none'>"+caXtra("dvCmdT",i,l.cmd,"dvDelL")})});
  h+="<div class='cxtot'><span>Total</span><b>"+eur(dvTotal(d.lignes))+"</b></div>";
  if((d.commandeClient||rat||DV.fin)&&d.id)h+="<button class='cxgo' data-act='dvTermine'>✅ Terminer : fermer le devis</button>";
  var neuf=!rat&&!d.commandeClient&&!DV.fin&&!d.id;
  var dvT=dvTotal(d.lignes);
  if(neuf)h+=payBox({ctx:"dv",titre:"Encaisser",avis:true,modes:[["ac","Acompte","facture d'acompte"],["enc","Encaisser","tout, facture tout de suite"]],defMode:"ac",base:dvT,mlab:"Montant de l'acompte",encTotal:dvT,encLab:"tout le devis : la facture est faite tout de suite",go:function(c,md){return md==="enc"?"Encaisser "+eur(dvT)+", créer et facturer":(c?"Encaisser l'acompte de "+eur(c)+" et créer":"Encaisser l'acompte et créer")},goAct:"dvPay",
      tickets:"<div class='cxrow pxtk' style='align-items:center'><label class='cxk'><input id='cr-pec' type='checkbox' checked> Imprimer les tickets</label>"+pecNbSelect("cr")+"</div>",
      sec:"<button class='cxsec' data-act='dvSave'>Enregistrer le devis (sans acompte)</button><button class='cxsec' data-act='dvSaveMail'>Enregistrer et envoyer au client</button><div class='cxlinks'><button class='link' data-act='dvRatt'>Créer la prise en charge avec ce devis</button><button class='link' data-act='dvRetour'>Annuler</button></div>"});
  else if(!rat)h+="<button class='"+((d.commandeClient||rat||DV.fin)&&d.id?"cxsec":"cxgo")+"' data-act='dvSave'>Enregistrer le devis</button><button class='cxsec' data-act='dvSaveMail'>Enregistrer et envoyer au client</button>";
  if(rat)h+="<button class='cxsec' data-act='dvSerieSave'>Enregistrer les n° de série</button>";
  var ex="";
  if(d.id)ex+="<button class='sec' data-act='dvPrint'>Imprimer</button>";
  if(d.id&&!rat)ex+="<button class='sec' data-act='dvFact'>Facturer (passer en caisse)</button><button class='sec' data-act='dvRatt'>Créer une prise en charge</button>";
  if(d.commandeClient)ex+="<button class='sec' data-act='dvFactCC'>💶 Facturer (encaisser le solde)</button><button class='sec' data-act='dvConvPC'>Créer une prise en charge</button>";
  else if(rat)ex+="<button class='sec' data-act='dvVoirPC'>Ouvrir "+pcn(d.reparationId)+"</button>";
  if(d.id&&!rat)ex+="<button class='danger' data-act='dvSuppr'>Supprimer</button>";
  if(ex)h+="<div class='cxch' style='margin-top:10px'>"+ex+"</div>";
  h+=(neuf?"":"<div class='cxlinks'><button class='link' data-act='dvRetour'>Annuler</button></div>")+"</div></div></div></div>";
  app.innerHTML=h;creRestore()}
ACTS.dvCm=function(b){dvLire();var d=DV.ed,v0=b.dataset.v;if(b.dataset.reset||v0==="sn"){d.clientId=0;d.nom=v0==="sn"?"":d.nom;if(v0==="sn"){d.telephone="";d.email=""}if(b.dataset.reset){d.nom="";d.telephone="";d.email=""}}DV.cm=v0;DV.res=null;dvR()};
ACTS.dvFam=function(b){dvLire();DV.fam=b.dataset.v;render()};
ACTS.dvQ=function(b){dvLire();var l=DV.ed.lignes[+b.dataset.i];if(!l)return;l.quantite=Math.max(1,(l.quantite||1)+ +b.dataset.d);dvR()};
ACTS.dvSaveMail=async function(b){await ACTS.dvSave(b);if(DV.ed&&DV.ed.id)ACTS.dvMail()};
function dvR(){DV.nolire=true;render()}
function dvLire(){
  var d=DV.ed;if(!d||!document.getElementById("dn"))return;
  d.nom=v("dn");d.telephone=v("dt");d.email=v("de");d.trottinette=v("dtr");d.objet=v("dob");
  d.lignes=d.lignes.map(function(l,i){var p=Number(String(v("dp"+i)).replace(",","."))||0;return{libelle:v("dl"+i),quantite:Math.max(1,Number(v("dq"+i))||1),prixCents:Math.round(p*100),series:v("ds"+i),cmd:document.getElementById("dc"+i)?document.getElementById("dc"+i).checked:!!l.cmd,variantId:l.variantId||"",sku:l.sku||"",barcode:l.barcode||"",emplacement:l.emplacement||"",rem:(document.getElementById("dr"+i)?document.getElementById("dr"+i).value:(l.rem||"")),remT:(document.getElementById("drt"+i)?document.getElementById("drt"+i).value:(l.remT||"eur"))}})}
function dvPayload(){var d=DV.ed;return{id:d.id,clientId:d.clientId,nom:d.nom,telephone:d.telephone,email:d.email,trottinette:d.trottinette,objet:d.objet,lignes:d.lignes.map(function(l){return{libelle:l.libelle,quantite:l.quantite,prix:(dvUnit(l)/100).toFixed(2),series:l.series||"",variantId:l.variantId||"",sku:l.sku||"",barcode:l.barcode||""}})}}
ACTS.dvNouveau=function(){ACS=[];DV.cm=null;DV.fam=null;DV.hint="";DV.ed=dvVide();DV.res=null;DV.msg="";FICHE=null;TAB="enc";ATSUB="devis";render()};
ACTS.dvOuvre=function(b){DV.cm=null;DV.fam=null;DV.hint="";var d=DV.list[+b.dataset.i];DV.ed=JSON.parse(JSON.stringify(d));if(!DV.ed.lignes.length)DV.ed.lignes=dvVide().lignes;DV.res=null;DV.msg="";render()};
ACTS.dvRetour=function(){DV.cm=null;DV.ed=null;DV.list=null;DV.msg="";DV.fin=false;render()};
ACTS.dvTermine=function(){var n=DV.ed&&DV.ed.id?dvNum(DV.ed.id):"";DV.ed=null;DV.list=null;DV.fin=false;DV.msg="✅ Devis "+n+" terminé et enregistré."+(DV.msg&&/Acompte|soldé/.test(DV.msg)?" "+DV.msg:"");render()};
ACTS.cLivOn=async function(){if(livIdx()<0)PAN.push({libelle:"Livraison à domicile",quantite:1,prix:"4,95",type:"article",variantId:"",sku:""});
  if(CCLI&&!CLIV.adresse){try{var a=await api("/client-adresse?id="+CCLI.id);CLIV={adresse:a.adresse,cp:a.cp,ville:a.ville}}catch(e){}}render()};
ACTS.cLivOff=function(){var i=livIdx();if(i>=0)PAN.splice(i,1);CDROP=false;render()};
ACTS.cDropOn=async function(){CDROP=true;if(livIdx()<0)PAN.push({libelle:"Livraison à domicile (envoi direct)",quantite:1,prix:"30,00",type:"article",variantId:"",sku:""});if(CCLI&&!CLIV.adresse){try{var a=await api("/client-adresse?id="+CCLI.id);CLIV={adresse:a.adresse,cp:a.cp,ville:a.ville}}catch(e){}}render()};
function dvPrestaBox(){
  prestaLoad();
  var l=(PRESTA?PRESTA.prestations:[]).filter(function(x){return x.actif});
  var h="<div class='step' style='margin-top:10px'>Prestations</div>";
  if(!l.length)return h+"<div class='muted'>Aucune prestation. Un admin peut en créer dans ⚙ Paramètres.</div>";
  h+="<div class='presta'>"+l.slice().sort(function(a,b){return (b.usage||0)-(a.usage||0)}).slice(0,8).map(function(x){var F=PRFAM[prFam(x.nom)];return"<button class='sec' style='border-left:5px solid "+F[1]+";background:"+F[2]+"' data-act='dvAddPresta' data-id='"+x.id+"'><b>"+esc(x.nom)+"</b><br><span class='muted'>"+eur(x.prixCents)+"</span></button>"}).join("")+"</div>"+(l.length>8?"<button class='sec' data-act='prPop' style='margin:4px 0'>Voir toutes les prestations ("+l.length+")</button>":"");
  if(PRPOP)h+=prPopHtml(l);
  return h}
function dvPrestaAdd(x){dvLire();var ls=DV.ed.lignes,ex0=ls.filter(function(l){return l.libelle===x.nom&&l.prixCents===x.prixCents})[0];if(ex0){ex0.quantite=(ex0.quantite||1)+1;return}var vide=ls.length&&!ls[ls.length-1].libelle&&!ls[ls.length-1].prixCents;var nl={libelle:x.nom,quantite:1,prixCents:x.prixCents};if(vide)ls[ls.length-1]=nl;else ls.push(nl)}
ACTS.dvAddPresta=function(b){var x=(PRESTA?PRESTA.prestations:[]).filter(function(p){return p.id===+b.dataset.id})[0];if(!x||!DV.ed)return;dvPrestaAdd(x);DV.hint=x.avecPiece?"Ajoute maintenant : "+(x.pieceAide||"la pièce")+" (cherche-la ci-dessous).":"";dvR()};
var _prAj=ACTS.prAjoute;
ACTS.cdPresta=function(b){var x=(PRESTA?PRESTA.prestations:[]).filter(function(p){return p.id===+b.dataset.id})[0];if(!x)return;lirePay();PAN.push({libelle:x.nom,quantite:1,prix:String(x.prixCents/100).replace(".",","),type:"article",variantId:"",sku:""});render()};
ACTS.prAjoute=function(b){
  if(CDEV){if(!PRPOP)return;var L0=PRESTA?PRESTA.prestations:[];Object.keys(PRPOP.sel).forEach(function(id){var x=L0.filter(function(p){return p.id===+id})[0];if(x)PAN.push({libelle:x.nom,quantite:1,prix:String(x.prixCents/100).replace(".",","),type:"article",variantId:"",sku:""})});PRPOP=null;render();return}
  if(DV.ed&&!FICHE&&TAB==="enc"&&ATSUB==="devis"){if(!PRPOP)return;var L=PRESTA?PRESTA.prestations:[];Object.keys(PRPOP.sel).forEach(function(id){var x=L.filter(function(p){return p.id===+id})[0];if(x)dvPrestaAdd(x)});PRPOP=null;render();return}
  return _prAj(b)};
async function dvAjoutProduit(p){
  dvLire();var r=await api("/maitres/resoudre",{libelle:p.libelle,prix:String(p.prix).replace(".",","),variantId:p.variantId,sku:p.sku,barcode:p.barcode});
  var ls=DV.ed.lignes,vide=ls.length&&!ls[ls.length-1].libelle&&!ls[ls.length-1].prixCents;
  var nl={libelle:r.libelle,quantite:1,prixCents:r.prixCents,variantId:p.variantId||"",sku:p.sku||"",barcode:p.barcode||"",emplacement:p.emplacement||""};if(vide)ls[ls.length-1]=nl;else ls.push(nl);
  emplFill(nl,function(){dvR()});
  DV.hint=r.maitre?"Produit maître mis sur le devis : "+r.maitre.nom+" (produit choisi : "+r.maitre.origine+")":"";dvR()}
ACTS.dvAddL=function(){dvLire();DV.ed.lignes.push({libelle:"",quantite:1,prixCents:0});dvR()};
ACTS.dvDelL=function(b){dvLire();DV.ed.lignes.splice(+b.dataset.i,1);if(!DV.ed.lignes.length)DV.ed.lignes=dvVide().lignes;dvR()};
ACTS.dvChercher=function(){var q=v("dq");if(!q)return;dvLire();api("/search?q="+encodeURIComponent(q)).then(function(r){DV.res=r;render()}).catch(function(e){alert(e.message)})};
ACTS.dvChoisir=function(b){var c=DV.res[+b.dataset.i];dvLire();DV.ed.clientId=c.id;DV.ed.nom=c.name;DV.ed.telephone=(c.phone||c.telephone||"");DV.ed.email=c.email||"";DV.res=null;dvR()};
ACTS.dvCmdT=function(b){dvLire();var l=DV.ed.lignes[+b.dataset.i];if(l)l.cmd=b.dataset.v==="1";dvR()};
ACTS.dvSave=async function(b){dvLire();if(b)btnFlash(b,"Enregistrement…");try{var r=await api("/devis-simples",dvPayload());DV.ed.id=r.id;DV.msg=r.message;DV.list=null;render();var nb=document.querySelector("[data-act=dvSave]");if(nb)btnFlash(nb,"✓ Devis enregistré")}catch(e){render();alert(e.message)}};
ACTS.dvSuppr=async function(){if(!confirm("Supprimer ce devis ?"))return;try{await api("/devis-simples/supprimer",{id:DV.ed.id});DV.ed=null;DV.list=null;DV.msg="Devis supprimé.";render()}catch(e){alert(e.message)}};
ACTS.dvPay=async function(){
  dvLire();
  var pr=payPret();if(!pr)return;var pays=pr.pays.map(function(x){return{moyen:x.moyen,montant:x.montant}}),renduP=pr.rendu,solder=pr.mode==="enc";
  var pe=document.getElementById("cr-pec"),nbp=pecNb("cr");
  var code=await demandeCode("Qui encaisse ?");if(code===null)return;
  try{var s=await api("/devis-simples",dvPayload());DV.ed.id=s.id;var cm=DV.ed.lignes.filter(function(l){return l.cmd&&l.libelle});var r=await api("/devis-simples/rattacher",{id:s.id});DV.ed=null;DV.list=null;
    if(cm.length){try{var f=await api("/reparation?id="+r.reparationId);var used={},ids=[];cm.forEach(function(l){var m=((f.devis&&f.devis.lignes)||[]).filter(function(x){return x.type==="piece"&&x.libelle===l.libelle&&!used[x.id]})[0];if(m){used[m.id]=1;ids.push(m.id)}});
      if(ids.length)DEVHINT=await cmdAuto(ids)}catch(e2){alert("Prise en charge créée, mais pièces non ajoutées à « À commander » : "+e2.message)}}
    var ok=false;if(solder){await ouvrirFiche(r.reparationId);try{await soldeCree(pays,code,renduP);ok=true}catch(e4){alert("La prise en charge est créée, mais la facture n'a pas été faite : "+e4.message+" (tu peux encaisser sur la fiche).")}if(ok&&pe&&pe.checked)await imprimerPEC(r.reparationId,nbp);return}
    try{await api("/reparations/acompte",{mdpCaissier:code,repairId:r.reparationId,paiements:pays});ACS=[];pxReset("");ok=true;if(renduP>0)bigOk("Acompte encaissé","💶 Monnaie à rendre au client : "+eur(renduP))}catch(e3){alert("La prise en charge est créée, mais l acompte n a pas été encaissé : "+e3.message+" (tu peux l encaisser sur la fiche).")}
    await ouvrirFiche(r.reparationId);
    if(ok&&pe&&pe.checked)await imprimerPEC(r.reparationId,nbp)}catch(e){alert(e.message)}};
// Le client revient avec son devis : on ouvre la nouvelle prise en charge habituelle (trottinette, casier, affaires, état…), déjà remplie avec le client et les lignes du devis.
ACTS.dvRatt=async function(){
  dvLire();
  try{var s=await api("/devis-simples",dvPayload());var ed=DV.ed;ed.id=s.id;
    var lns=(ed.lignes||[]).filter(function(l){return l.libelle}).map(function(l){return{type:l.type==="main_oeuvre"?"main_oeuvre":"piece",libelle:l.libelle,quantite:l.quantite||1,prix:String((l.prixCents||0)/100).replace(".",","),variantId:l.variantId||"",sku:l.sku||"",barcode:l.barcode||"",cmd:!!l.cmd}});
    var cli=null;if(ed.clientId){try{var c=await api("/customer?id="+ed.clientId);cli={id:c.id,name:c.name||ed.nom,phone:c.phone||ed.telephone||"",email:c.email||ed.email||"",trottinettes:c.trottinettes||[]}}catch(e0){cli={id:ed.clientId,name:ed.nom,phone:ed.telephone||"",email:ed.email||"",trottinettes:[]}}}
    var num="DV-"+String(s.id).padStart(4,"0"),nom=ed.nom||"",tel=ed.telephone||"",mail=ed.email||"";
    DV.ed=null;DV.list=null;
    ACTS.creer({dataset:{k:"prise"}});
    CRE.lns=lns;CRE.devisId=s.id;CRE.devisNum=num;CREF["cr-p"]="Devis "+num+(ed.objet?" : "+ed.objet:"");
    if(cli)CRE.cli=cli;else if(nom||tel){CRE.q=nom||tel;var pp=nom.trim().split(/\s+/);CREF["cn-pn"]=pp.length>1?pp[0]:"";CREF["cn-nm"]=pp.length>1?pp.slice(1).join(" "):pp[0]||"";CREF["cn-tel"]=tel;CREF["cn-em"]=mail}
    render()}catch(e){alert(e.message)}};
ACTS.dvFact=async function(){
  dvLire();
  if(PAN.length&&!confirm("Le panier de la caisse n'est pas vide : le remplacer par ce devis ?"))return;
  try{var s=await api("/devis-simples",dvPayload());DV.ed.id=s.id;var d=null;
    if(DV.ed.clientId)d=await api("/caisse/client?id="+DV.ed.clientId);
    PAN=DV.ed.lignes.map(function(l){var sr=String(l.series||"").split(",").map(function(x){return x.trim()}).filter(Boolean);return{libelle:l.libelle,quantite:l.quantite,prix:String(l.prixCents/100).replace(".",","),type:"article",variantId:l.variantId||"",sku:l.sku||"",barcode:l.barcode||"",trott:sr.length>0,series:sr}});
    CCLI=d?d.client:null;CFID=d?d.fidelite:null;CUSE=false;CAVON=[];CREC=null;CHOPEN=0;CREP=null;CACO=0;CPAY={carte:"",especes:"",virement:"",bon_achat:""};CMSG="";
    DV.ed=null;DV.list=null;FICHE=null;CUR=null;TAB="accueil";if(d)await chargeHisto();else render()}catch(e){alert(e.message)}};
async function cartVersDevis(){
  if(!PAN.length){alert("Le panier est vide.");return null}
  var nom=CCLI?CCLI.name:(prompt("Nom du client ? (laisse vide pour un devis sans nom)")||"").trim();
  var tel=CCLI?(CCLI.phone||""):"";
  if(!CCLI&&nom){tel=(prompt("Téléphone du client (sa fiche client sera créée) ?")||"").trim();if(!tel)return null}
  var r=await api("/devis-simples",{clientId:CCLI?CCLI.id:0,nom:nom,telephone:tel,email:CCLI?(CCLI.email||""):"",lignes:PAN.map(function(l){return{libelle:l.libelle,quantite:l.quantite,prix:netPrix(l),variantId:l.variantId||"",sku:l.sku||"",barcode:l.barcode||"",series:(l.series||[]).filter(Boolean).join(",")}})});
  return r}
function cartVide(){CDROP=false;PAN=[];CPAY={carte:"",especes:"",virement:"",bon_achat:""};CMSG="";CCLI=null;CFID=null;CUSE=false;CAVON=[];CREP=null;CACO=0}
ACTS.cEnDevis=async function(){
  try{var r=await cartVersDevis();if(!r)return;cartVide();CPOP=false;CDEV=false;DV.list=null;DV.ed=null;DV.res=null;DV.hint="";DV.msg="Devis "+dvNum(r.id)+" enregistré.";FICHE=null;CUR=null;TAB="enc";ATSUB="devis";
    try{var ls=await api("/devis-simples");DV.list=ls.devis;var d=ls.devis.filter(function(x){return x.id===r.id})[0];if(d){DV.ed=JSON.parse(JSON.stringify(d));if(!DV.ed.lignes.length)DV.ed.lignes=dvVide().lignes}}catch(e2){}
    render()}catch(e){alert(e.message)}};
var CMDFID=0,CMDNOM="";
async function cmdAuto(ids){
  var ok=0,msg="";
  for(var k=0;k<ids.length;k++){
    var r=await api("/achats/depuis-devis",CMDNOM?{devisLigneId:ids[k],fournisseurNom:CMDNOM}:{devisLigneId:ids[k],fournisseurId:CMDFID||undefined});
    if(r.choix){
      var ch=await choixFournisseur();if(!ch)return"annulé";
      CMDFID=ch.id||0;CMDNOM=ch.nom||"";
      r=await api("/achats/depuis-devis",ch.id?{devisLigneId:ids[k],fournisseurId:ch.id}:{devisLigneId:ids[k],fournisseurNom:ch.nom});
      if(r.choix){CMDFID=0;CMDNOM="";return"fournisseur inconnu"}
}
    ok++;msg=r.message||msg}
  CMDFID=0;CMDNOM="";return ok?ok+" pièce(s) ajoutée(s) au panier fournisseur.":"Aucune pièce à commander dans le panier (les lignes doivent être des pièces)."}
function cmdLignesPieces(d){return((d.devis&&d.devis.lignes)||d.lignes||[]).filter(function(l){return l.type==="piece"&&!l.commande&&!/^Livraison à domicile/i.test(l.libelle)}).map(function(l){return l.id})}
ACTS.cCmdClient=async function(){
  if(window.CCBUSY)return;window.CCBUSY=true;try{await cCmdClient0()}finally{window.CCBUSY=false}};
async function cCmdClient0(){
  if(!PAN.length){alert("Le panier est vide.");return}
  if(!CCLI){alert("Choisis d'abord le client (recherche ou scan de carte).");return}
  lirePay();
  var tot=panierTotal(),dom=livIdx()>=0||CDROP;
  var pay={carte:pxCents(CPAY.carte),especes:pxCents(CPAY.especes),virement:pxCents(CPAY.virement),alma:pxCents(CPAY.alma),bon_achat:pxCents(CPAY.bon_achat)};
  var bonFid=remiseCents();if(bonFid>0)pay.bon_achat+=bonFid;
  var sum=pay.carte+pay.especes+pay.virement+pay.alma+pay.bon_achat;
  if(sum<=0&&!window.CCZERO){alert("Saisis d'abord ce que le client paie (carte, espèces, virement ou bon d'achat), puis clique sur « Commander pour le client ».");return}
  if(sum>tot){var ex=sum-tot;if(pay.especes>=ex)pay.especes-=ex;else{alert("Le client paie "+eur(sum)+" pour "+eur(tot)+" de commande.");return}sum=tot}
  var adr={adresse:CLIV.adresse||"",cp:CLIV.cp||"",ville:CLIV.ville||""};
  if(dom){
    if(!adr.adresse.trim()){try{var a=await api("/client-adresse?id="+CCLI.id);adr={adresse:a.adresse||"",cp:a.cp||"",ville:a.ville||""}}catch(e){}}
    if(!adr.adresse.trim())adr.adresse=(prompt("Adresse de livraison ?")||"").trim();
    if(!adr.cp.trim())adr.cp=(prompt("Code postal ?")||"").trim();
    if(!adr.ville.trim())adr.ville=(prompt("Ville ?")||"").trim();
    if(!adr.adresse||!adr.cp||!adr.ville){alert("Il faut l'adresse, le code postal et la ville pour livrer à domicile.");return}
  }
  var mdpP=sum>0?await demandeCode("Qui encaisse l acompte ?"):"";if(mdpP===null)return;
  var pl=[["carte",pay.carte],["especes",pay.especes],["virement",pay.virement],["alma",pay.alma],["bon_achat",pay.bon_achat]].filter(function(x){return x[1]>0}).map(function(x){return{moyen:x[0],montant:String(x[1]/100).replace(".",",")}});
  try{
    var r=await cartVersDevis();if(!r)return;var p=await api("/devis-simples/rattacher",{id:r.id});await api("/devis-simples/commande-client",{repairId:p.reparationId});await api("/devis-lignes/remise-client",{repairId:p.reparationId,valeur:true});
    if(window.CCNOTE){try{await api("/reparations/maj",{repairId:p.reparationId,note:window.CCNOTE})}catch(en){}}
    if(dom)await api("/reparations/livraison",{repairId:p.reparationId,adresse:adr.adresse,cp:adr.cp,ville:adr.ville});
    var f=await api("/reparation?id="+p.reparationId);
    // Articles non cochés « à commander » (déjà en main, ex : les gants) : marqués retirés ; seuls les cochés (ex : le casque) sont commandés.
    var skip={};if(PAN.some(function(l){return l.cmd})){var used={};PAN.forEach(function(l){if(l.cmd)return;var mm=((f.devis&&f.devis.lignes)||[]).filter(function(x){return x.type==="piece"&&x.libelle===l.libelle&&!used[x.id]})[0];if(mm){used[mm.id]=1;skip[mm.id]=1}});
      for(var sid in skip)await api("/devis/ligne/retire",{id:+sid,v:true})}
    var m=await cmdAuto(cmdLignesPieces(f).filter(function(id){return !skip[id]}));
    var ac=sum>0?await api("/reparations/acompte",{mdpCaissier:mdpP,repairId:p.reparationId,paiements:pl}):null;try{if(ac&&ac.vente){await rdvInfos();var tmp=document.createElement("div");tmp.innerHTML=recuHtml(ac.vente);var rr=tmp.querySelector("[data-recu]")||tmp;rr.className="printme";impImprimer(rr.outerHTML,"","",true)}}catch(ep){}
    var du=tot-sum;
    CPOP=false;CCMD=false;cartVide();CMD=null;CCL=null;FICHE=null;CUR=null;TAB="enc";ATSUB="devis";DV.list=null;DV.ed=null;DV.res=null;DV.hint="";
    DV.msg="Commande client créée ("+(dom?"livraison à domicile":"retrait en boutique")+") : "+m+" Acompte de "+eur(sum)+" encaissé"+(du>0?", reste à payer "+eur(du):", soldé")+".";
    try{var ls=await api("/devis-simples");DV.list=ls.devis;var d=ls.devis.filter(function(x){return x.id===r.id})[0];if(d){DV.ed=JSON.parse(JSON.stringify(d));if(!DV.ed.lignes.length)DV.ed.lignes=dvVide().lignes}}catch(e2){}
    DV.fin=true;render()}catch(e){alert(e.message)}}
ACTS.cSepOk=function(){};
ACTS.cEnPec=async function(){
  if(!PAN.length){alert("Le panier est vide.");return}
  if(!confirm("Créer une prise en charge (réparation en boutique) avec ce panier ?"))return;
  try{var r=await cartVersDevis();if(!r)return;var p=await api("/devis-simples/rattacher",{id:r.id});cartVide();DV.list=null;await ouvrirFiche(p.reparationId)}catch(e){alert(e.message)}};
ACTS.dvSerieSave=async function(b){dvLire();btnFlash(b,"Enregistrement…");try{var r=await api("/devis-simples/series",{id:DV.ed.id,series:DV.ed.lignes.map(function(l){return l.series||""})});DV.msg=r.message;DV.list=null;render()}catch(e){render();alert(e.message)}};
ACTS.dvFactCC=async function(){try{FICHE=await api("/reparation?id="+DV.ed.reparationId);await ACTS.facturer({dataset:{}})}catch(e){alert(e.message)}};
ACTS.dvConvPC=async function(){try{await api("/devis-simples/commande-client",{repairId:DV.ed.reparationId,valeur:false});var id=DV.ed.reparationId;DV.list=null;DV.ed=null;await ouvrirFiche(id)}catch(e){alert(e.message)}};
ACTS.dvVoirPC=function(){ouvrirFiche(DV.ed.reparationId)};
ACTS.dvMail=async function(b){dvLire();if(!DV.ed.email){alert("Renseigne l e-mail du client dans le champ Email.");return}btnFlash(b,"Envoi…");try{var r=await api("/devis-simples",dvPayload());DV.ed.id=r.id;var m=await api("/devis-simples/envoyer",{id:r.id,email:DV.ed.email});DV.msg=m.message;render();toastOk(m.message)}catch(e){render();alert(e.message)}};
ACTS.dvPrint=async function(b){
  btnFlash(b);dvLire();var rv=await rdvInfos();var d=DV.ed,nl=String.fromCharCode(10),t=dvTotal(d.lignes),ht=Math.round(t/1.2),tva=t-ht;
  var es=entSplit(TICKENT),ent=es.haut;
  var h="<div class='rc'>"+ent+(MAG?"<br>Boutique "+esc(MAG):"")+"</div>"+devisCoord(rv)+"<hr><div class='rc'><b>DEVIS</b></div><div class='rc' style='font-size:18px'><b>"+dvNum(d.id)+"</b></div>"
    +"<div class='rl'><span>Date</span><span>"+new Date().toLocaleDateString("fr-FR")+"</span></div><hr>"
    +"<div class='rm'>Client</div><div><b>"+esc(d.nom||"Sans nom")+"</b></div>"+(d.telephone?"<div>"+esc(d.telephone)+"</div>":"")+(d.trottinette?"<div class='rm' style='margin-top:4px'>Trottinette</div><div><b>"+esc(d.trottinette)+"</b></div>":"")+(d.objet?"<div class='rm' style='margin-top:4px'>Objet : "+esc(d.objet)+"</div>":"")+"<hr>";
  d.lignes.forEach(function(l){h+="<div class='rl'><span>"+l.quantite+" × "+esc(l.libelle)+"</span><span>"+eur(l.quantite*l.prixCents)+"</span></div>"});
  h+="<hr><div class='rl rt'><span>TOTAL TTC</span><span>"+eur(t)+"</span></div><div class='rl rm'><span>Total HT</span><span>"+eur(ht)+"</span></div><div class='rl rm'><span>TVA 20 %</span><span>"+eur(tva)+"</span></div>"
    +"<hr><div class='rc rm'>Devis valable 30 jours. Document non contractuel tant qu'il n'est pas validé par le client.</div>"+devisQr(rv)+""+entBas(es,"Merci de votre confiance !");
  impImprimer(h,"recu",pecCss())};
var TICKENT="";
async function venteDeTicket(vid){
  try{return await api("/caisse/vente-info?id="+vid)}catch(e0){}
  var vt=null;[VJ,CHIST&&CHIST.ventes].forEach(function(a){if(!vt&&a)vt=a.filter(function(x){return x.id===vid})[0]});
  return vt}
async function ticketCommanderLignes(vid,lignes,vt){
  if(window.TCBUSY){toastKo("Commande déjà en cours de création…");return false}
  window.TCBUSY=true;try{return await ticketCommanderLignes0(vid,lignes,vt)}finally{window.TCBUSY=false}}
async function ticketCommanderLignes0(vid,lignes,vt){
  vt=vt||await venteDeTicket(vid);
  var cid=vt&&vt.clientId;
  if(!cid){toastKo("Ticket sans client : impossible de lier la commande.");return false}
  if(vt&&vt.reparationId){try{var ex=await api("/reparation?id="+vt.reparationId),dj=(ex.devis&&ex.devis.lignes||[]).filter(function(l){return lignes.some(function(x){return x.libelle===l.libelle})&&l.commande});
    if(dj.length&&!confirm("« "+dj[0].libelle+" » est déjà commandé pour ce ticket. Commander quand même une deuxième fois ?"))return false}catch(e0){}}
  try{
    var cl=(await api("/caisse/client?id="+cid)).client;
    var r=await api("/devis-simples",{clientId:cid,nom:cl.name,telephone:cl.phone||"",email:cl.email||"",lignes:lignes.map(function(x){return{type:"piece",libelle:x.libelle,quantite:x.quantite,prix:x.prix,variantId:"",sku:"",barcode:"",series:""}})});
    var p=await api("/devis-simples/rattacher",{id:r.id});
    await api("/devis-simples/commande-client",{repairId:p.reparationId});await api("/devis-lignes/remise-client",{repairId:p.reparationId,valeur:true});
    await api("/caisse/ticket-lie",{venteId:vid,repairId:p.reparationId});
    var f=await api("/reparation?id="+p.reparationId);
    var m=await cmdAuto(cmdLignesPieces(f));
    SAVF=null;CCL=null;CMD=null;HISTC=null;CMDF=null;PCR=null;vjSync();toastOk("Commande client créée, liée au ticket (rien à repayer). "+m);return true}
  catch(e){toastKo(e.message);return false}}
async function ticketCommander(vid){
  var cb=[].slice.call(document.querySelectorAll(".sv-cmd")).filter(function(x){return x.checked});
  if(!cb.length){toastKo("Coche au moins un article à commander.");return}
  await ticketCommanderLignes(vid,cb.map(function(x){return{libelle:x.dataset.l,quantite:+x.dataset.q,prix:(+x.dataset.p)/100}}))}

// ---------- Tâche « Devis accepté » : pop-up À faire / À commander ----------
var DACC=null;
function daccClose(){var o=document.getElementById("dacc");if(o)o.remove();DACC=null}
function daccN(){return DACC.pieces.filter(function(l){return l.on}).length}
function daccRender(){
  var o=document.getElementById("dacc");if(!o){o=document.createElement("div");o.id="dacc";o.className="cpop dacc-ov";o.style.zIndex="850";document.body.appendChild(o)}
  var D=DACC,n=daccN(),bz=D.busy?" disabled":"";
  o.innerHTML="<div class='dacc'><button class='dacc-x' data-act='daccFerme' title='Fermer'>✕</button>"
    +"<div class='dacc-h'><span class='pb pb-ok'>"+pcn(D.rid)+"</span><div><div class='dacc-t'>"+esc(D.client)+"</div>"+(D.trott?"<div class='dacc-s'>🛴 "+esc(D.trott)+"</div>":"")+"</div></div>"
    +"<div class='dacc-q0'>Devis accepté : tout est en stock, ou faut-il commander des pièces ?</div>"
    +(D.msg?"<div class='pmsg'>"+esc(D.msg)+"</div>":"")
    +(D.pieces.length?"<div class='dacc-lb'>Pièces du devis</div><div class='dacc-pl'>"+D.pieces.map(function(l,i){return"<label class='dacc-p'><input type='checkbox' data-dacc='"+i+"'"+(l.on?" checked":"")+"><span class='dacc-l'>"+esc(l.libelle)+"</span><span class='dacc-n'>× "+l.quantite+"</span></label>"}).join("")+"</div>":"<div class='muted' style='margin:10px 0'>Aucune pièce sur ce devis (ou déjà commandées).</div>")
    +"<div class='dacc-f'><button class='dacc-b2' data-act='daccFaire'"+bz+">✅ Tout est en stock : À faire</button>"+(D.pieces.length?"<button id='dacc-cmd' data-act='daccCmd'"+bz+(n?"":" disabled")+">🛒 Commander les pièces cochées ("+n+")</button>":"")+"</div>"
    +"</div>"}
document.addEventListener("change",function(e){var t=e.target;if(!t||!t.dataset||t.dataset.dacc===undefined||!DACC)return;DACC.pieces[+t.dataset.dacc].on=t.checked;var c=document.getElementById("dacc-cmd");if(c){var k=daccN();c.textContent="🛒 Commander les pièces cochées ("+k+")";c.disabled=!k||DACC.busy}});
ACTS.tPass=async function(b){
  try{var f=await api("/reparation?id="+b.dataset.rid);
    var pieces=((f.devis&&f.devis.lignes)||[]).filter(function(l){return l.type==="piece"&&!l.commande&&!l.retire&&!/^Livraison à domicile/i.test(l.libelle)}).map(function(l){return{id:l.id,libelle:l.libelle,quantite:l.quantite,on:true}});
    DACC={tid:+b.dataset.id,rid:+b.dataset.rid,client:b.dataset.c||"",trott:b.dataset.t||"",pieces:pieces,msg:"",busy:false};daccRender()}catch(e){alert(e.message)}};
ACTS.daccFerme=function(){daccClose()};
async function daccFin(){await api("/taches/maj",{id:DACC.tid,fait:true});try{await api("/reparations/classer-devis",{repairId:DACC.rid})}catch(e){}daccClose();tacheRecharge()}
ACTS.daccFaire=async function(){if(!DACC||DACC.busy)return;DACC.busy=true;try{await api("/reparations/maj",{repairId:DACC.rid,statut:"à faire"});await daccFin()}catch(e){DACC.busy=false;alert(e.message)}};
ACTS.daccCmd=async function(){if(!DACC||DACC.busy)return;var ids=DACC.pieces.filter(function(l){return l.on}).map(function(l){return l.id});if(!ids.length){alert("Coche au moins une pièce à commander.");return}
  DACC.busy=true;try{var m=await cmdAuto(ids);if(m==="annulé"||m==="fournisseur inconnu"){DACC.busy=false;DACC.msg=m;daccRender();return}await daccFin();alert(m)}catch(e){DACC.busy=false;alert(e.message)}};

// ---- Caisse de l'accueil : favoris, quantités +/-, encaissement en un clic ----
ACTS.cQteD=function(b){var l=PAN[+b.dataset.i];if(!l)return;lirePay();l.quantite=Math.max(1,l.quantite+(+b.dataset.d));render()};
ACTS.cPayEsp=function(){if(!PAN.length||CNET<=0)return;lirePay();CESP={recu:CNET};render()};
ACTS.cEspRecu=function(b){CESP={recu:+b.dataset.v};render()};
ACTS.cEspNon=function(){CESP=null;render()};
document.addEventListener("input",function(e){var t=e.target;if(!t||t.id!=="esp-in"||!CESP)return;
  var c=String(t.value).trim()?pxCents(t.value):CNET;CESP.recu=c;
  var r=document.getElementById("esp-rendu");if(r)r.innerHTML=c>CNET?"Rendu monnaie : <b>"+eur(c-CNET)+"</b>":"";
  var g=document.getElementById("esp-go");if(g)g.disabled=c<CNET;
  document.querySelectorAll(".espb button").forEach(function(x){x.classList.toggle("sec",+x.dataset.v!==c)})});
document.addEventListener("keydown",function(e){if(e.key==="Enter"&&e.target&&e.target.id==="esp-in"){var g=document.getElementById("esp-go");if(g&&!g.disabled)g.click()}});
ACTS.cPxGo=async function(b){if(!PAN.length||CNET<=0)return;
  if(PX.mode==="ac"&&!CCLI){alert("Pour un acompte, choisis d'abord le client : l'acompte crée une commande client à son nom.");return}
  var pr=payPret();if(!pr)return;lirePay();var p={carte:"",especes:"",virement:"",alma:"",bon_achat:CPAY.bon_achat||""};
  pr.pays.forEach(function(x){p[x.moyen]=((pxCents(p[x.moyen])+x.cents)/100).toFixed(2).replace(".",",")});PAYFORCE=p;CESP=null;var rd=pr.rendu;
  if(pr.mode==="ac"){await ACTS.cCmdClient();if(!PAN.length){pxReset("");if(rd>0)alert("💶 Monnaie à rendre au client : "+eur(rd))}return}
  await ACTS.cEncaisser(b);if(rd>0&&CREC){pxReset("");bigOk("Encaissé","💶 Monnaie à rendre au client : "+eur(rd))}else if(CREC)pxReset("")};
ACTS.cPayGo=function(b){if(!PAN.length||CNET<=0)return;lirePay();var m=b.dataset.m,p={carte:"",especes:"",virement:"",bon_achat:""};p[m]=(CNET/100).toFixed(2).replace(".",",");PAYFORCE=p;CESP=null;return ACTS.cEncaisser(b)};

ACTS.pecRdv=async function(b){try{var d=await api("/reparations/rdv",{repairId:+b.dataset.rid,action:b.dataset.a});await api("/taches/maj",{id:+b.dataset.id,fait:true});if(d&&d.message)alert(d.message);tacheRecharge()}catch(e){alert(e.message)}};
ACTS.pecFaire=async function(b){try{await api("/reparations/maj",{repairId:+b.dataset.rid,statut:"à faire"});await api("/taches/maj",{id:+b.dataset.id,fait:true});tacheRecharge()}catch(e){alert(e.message)}};
ACTS.pecGoCmd=function(){TAB="cmd";render()};
ACTS.cTop=function(b){var f=(CTOP||[])[+b.dataset.i];if(!f)return;lirePay();return ajouterProduit({libelle:f.libelle,prix:f.prixCents/100,variantId:f.variantId,sku:f.sku,barcode:f.barcode,emplacement:f.emplacement},"caisse")};
ACTS.cTopEd=function(){CTOPED=!CTOPED;lirePay();render()};
ACTS.cTopDel=async function(b){CTOP.splice(+b.dataset.i,1);CTOPPERSO=true;lirePay();try{await api("/caisse/produits-rapides",{produits:CTOP})}catch(e){alert(e.message)}render()};
ACTS.cTopReset=async function(){try{await api("/caisse/produits-rapides",{produits:null});CTOP=null;CTOPPERSO=false;CTOPED=false;lirePay();render()}catch(e){alert(e.message)}};
function emplFill(l,cb){if(l.emplacement||!l.variantId)return;api("/emplacement?variantId="+encodeURIComponent(l.variantId)+"&barcode="+encodeURIComponent(l.barcode||"")+"&sku="+encodeURIComponent(l.sku||"")).then(function(d){if(d&&d.emplacement){l.emplacement=d.emplacement;cb()}}).catch(function(){})}
ACTS.lnCase=async function(b){var dv=b.dataset.k==="dv";if(dv)dvLire();var l=(dv?DV.ed.lignes:CRE.lns)[+b.dataset.i];if(!l||!l.variantId)return;
  var c=await caseChoix(l.libelle,l.emplacement||"");if(c===null)return;
  try{var d=await api("/emplacement",{variantId:l.variantId,barcode:l.barcode||"",sku:l.sku||"",emplacement:c});l.emplacement=d.emplacement;if(dv)dvR();else render()}catch(e){alert(e.message)}};
`;