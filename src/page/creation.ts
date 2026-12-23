export const CREATION = `// ---------- Création directe : prise en charge / rendez-vous / devis (dans l'Atelier) ----------
var CREF={};
function creRestore(){Object.keys(CREF).forEach(function(k){var e=document.getElementById(k);if(!e)return;if(e.type==="checkbox")e.checked=CREF[k];else if(e.tagName==="SELECT"){for(var i=0;i<e.options.length;i++){if(e.options[i].value===CREF[k]&&!e.options[i].disabled){e.value=CREF[k];break}}}else e.value=CREF[k]});var n=document.getElementById("ct-new"),sl=document.getElementById("ct-sel");if(n&&sl)n.style.display=sl.value==="new"?"":"none"}
function creSave(e){var t=e.target;if(!t||!t.id||!/^(cr|ct|cn)-/.test(t.id)||(ATSUB!=="creer"&&ATSUB!=="devis"))return;CREF[t.id]=t.type==="checkbox"?t.checked:t.value}
document.addEventListener("input",creSave);document.addEventListener("change",creSave);
var LISTES=null;
var CRPH=[];
document.addEventListener("change",function(e){var t=e.target;if(!t||t.id!=="cr-ph"||!t.files)return;for(var i=0;i<t.files.length;i++)CRPH.push(t.files[i]);t.value="";var vals={};["cr-e","cr-r","cr-n"].forEach(function(k){var el=document.getElementById(k);if(el)vals[k]=el.value});render();for(var k in vals){var el2=document.getElementById(k);if(el2)el2.value=vals[k]}});
function listesCharge(){if(LISTES===null){LISTES=undefined;api("/parametres/listes").then(function(d){LISTES=d;render()}).catch(function(){LISTES={pannes:[],etats:[]};render()})}}
var CRE={mode:"prise",q:"",res:null,cli:null,msg:"",busy:false,nv:false};
function creTitre(){return CRE.mode==="devis"?"Nouveau devis":(CRE.mode==="rdv"?"Nouveau rendez-vous":"Nouvelle prise en charge")}
function creEchChips(){
  var t=new Date(),add=function(n){return echIso(new Date(t.getFullYear(),t.getMonth(),t.getDate()+n))};
  var dow=t.getDay(),toFri=(5-dow+7)%7,toMon=((8-dow)%7)||7;
  var L=[["Pas d'échéance",""],["Repday (aujourd'hui)",add(0)],["Demain",add(1)],["Dans 3 jours",add(3)]];
  if(toFri>3)L.push(["Cette semaine",add(toFri)]);
  L.push(["Semaine prochaine",add(toMon)]);return L}
function creChip(act,val,lab,on,extra){return"<button type='button' class='cxc"+(on?" on":"")+"' data-act='"+act+"' data-v='"+esc(val)+"'"+(extra||"")+">"+esc(lab)+"</button>"}
function creSecH(n,t,opt){return"<div class='cxh'><span class='cxn'>"+n+"</span><b>"+t+"</b>"+(opt?"<span class='muted'>"+opt+"</span>":"")+"</div>"}
function vCreer(){
  listesCharge();var LP=(LISTES&&LISTES.pannes)||[],LE=(LISTES&&LISTES.etats)||[];
  var m=CRE.mode,h="<div class='cx'><div class='cxt'><button class='link cxback' data-act='creAnnule'>‹ Atelier</button><h2>"+creTitre()+"</h2><span class='muted cxnote'>Seuls le client et la trottinette sont obligatoires</span></div>";
  if(m==="devis")h+="<div class='muted' style='margin:-6px 0 10px'>Un numéro PC est attribué, les lignes se saisissent ensuite.</div>";
  if(CRE.msg)h+="<div class='pmsg'>"+esc(CRE.msg)+"</div>";
  h+="<div class='cxg'><div class='cxm'>";
  // 1. Client
  h+="<div class='cxs'>"+creSecH(1,"Client");
  if(CRE.cli){
    h+="<div class='cxcli'><div><b>"+esc(CRE.cli.name)+"</b><div class='muted'>"+esc((CRE.cli.phone||CRE.cli.telephone||""))+" "+esc(CRE.cli.email||"")+"</div></div><button class='link' data-act='creAutreCli'>Changer de client</button></div>"}
  else{
    h+="<div class='cxseg'><button type='button' class='"+(CRE.nv?"":"on")+"' data-act='creNv' data-v='0'>Client existant</button><button type='button' class='"+(CRE.nv?"on":"")+"' data-act='creNv' data-v='1'>Nouveau client</button></div>";
    if(!CRE.nv){
      h+="<div class='cxrow'><input id='cre-q' placeholder='Nom, téléphone ou e-mail' value='"+esc(CRE.q)+"'><button class='sec' data-act='creChercher'>Chercher</button></div>";
      if(CRE.res)h+=(CRE.res.length?CRE.res.map(function(c,i){return"<button class='sec hrow' data-act='creChoisir' data-i='"+i+"'><b>"+esc(c.name)+"</b> <span class='muted'>"+esc((c.phone||c.telephone||""))+" "+esc(c.email||"")+"</span></button>"}).join(""):"<div class='muted' style='margin-top:8px'>Aucun client trouvé : crée-le avec « Nouveau client ».</div>")}
    else h+="<div class='cx2'><input id='cn-pn' placeholder='Prénom'><input id='cn-nm' placeholder='Nom'><input id='cn-tel' placeholder='Téléphone' value='"+esc(creTel())+"'><input id='cn-em' placeholder='E-mail'></div>"}
  h+="</div>";
  // 2. Trottinette
  h+="<div class='cxs'>"+creSecH(2,"Trottinette")+(m==="devis"?"<label class='muted' style='display:flex;gap:6px;align-items:center;margin-bottom:8px'><input id='cr-sv' type='checkbox' style='width:auto;margin:0'> Pas de trottinette (achat de pièces ou d accessoires)</label>":"");
  var ts=(CRE.cli&&CRE.cli.trottinettes)||[];
  if(ts.length)h+="<select id='ct-sel' style='margin-bottom:8px'>"+ts.map(function(t){return"<option value='"+t.id+"'>"+esc(t.marque+" "+t.modele)+(t.serie?" · "+esc(t.serie):"")+"</option>"}).join("")+"<option value='new'>Autre trottinette…</option></select>";
  h+="<div id='ct-new'"+(ts.length?" style='display:none'":"")+"><div class='cx3'><input id='ct-m' placeholder='Marque' list='dl-marques' autocomplete='off'>"+marqDL()+"<input id='ct-mo' placeholder='Modèle'><input id='ct-s' placeholder='N° de série (vide = inconnu)'></div></div></div>";
  // 3. Ce qu'il faut faire
  var pv=CREF["cr-p"]||"";
  h+="<div class='cxs'>"+creSecH(3,m==="devis"?"Objet du devis":"Ce qu'il faut faire",m==="devis"?"":"facultatif");
  if(m!=="devis")h+="<div class='muted cxl'>Panne décrite par le client</div><div class='cxch'>"+LP.map(function(t){var on=(", "+pv+", ").toLowerCase().indexOf(", "+t.toLowerCase()+", ")>=0;return"<button type='button' class='cxc"+(on?" on":"")+"' data-act='crePanne' data-t='"+esc(t)+"'>"+esc(t)+"</button>"}).join("")+"</div>";
  h+="<textarea id='cr-p' rows='2' placeholder='"+(m==="devis"?"Ex : devis changement de batterie":"Précisions (facultatif)")+"'></textarea>";
  if(m==="prise")h+=creDevisHtml();
  h+="</div>";
  // 4. Arrivée et atelier
  var st=CREF["cr-st"]||"à faire",ech=CREF["cr-ech"]||"",etat=CREF["cr-e"]||"";
  h+="<div class='cxs cx4'>"+creSecH(4,"Arrivée et atelier");
  var chips=creEchChips(),echChip=chips.some(function(x){return x[1]===ech}),autreD=CREF.echAutre||(!!ech&&!echChip);
  // Planning
  h+="<div class='cxst'>Planning</div><div class='cx2'>"
    +(m==="prise"?"<div><div class='muted cxl'>Statut de départ</div><input type='hidden' id='cr-st' value='"+esc(st)+"'><div class='cxseg'>"+[["à faire","À faire"],["diagnostic","Diagnostic"],["en attente de pièce","À commander"]].map(function(x){return"<button type='button' class='"+(st===x[0]?"on":"")+"' data-act='creSt' data-v='"+esc(x[0])+"'>"+x[1]+"</button>"}).join("")+"</div></div>":"")
    +"<div><div class='muted cxl'>Date de dépôt</div><input id='cr-d' type='date' value='"+today()+"'></div></div>";
  h+="<div class='muted cxl'>Prévue pour</div><input type='hidden' id='cr-ech' data-ech='1' value='"+esc(ech)+"'><input type='checkbox' id='cr-rep' style='display:none'"+(CREF["cr-rep"]?" checked":"")+"><div class='cxch'>"+chips.map(function(x){return creChip("creEch",x[1],x[0],!autreD&&ech===x[1])}).join("")+creChip("creEchAutre","1","Autre date…",autreD)
    +(autreD?"<input type='date' id='cr-ech-d' class='cxdate' value='"+(/^\d{4}-/.test(ech)?esc(ech):"")+"'>":"")+"</div>";
  // Rangement et accès
  h+="<div class='cxsep'></div><div class='cxst'>Rangement et accès</div><div class='cx2'><div><div class='muted cxl'>Casier</div>"+boiteSelect("cr-b")+"</div><div><div class='muted cxl'>Code / mot de passe de la trottinette</div><input id='cr-k' placeholder='Facultatif'></div></div>";
  // État et affaires
  h+="<div class='cxsep'></div><div class='cxst'>État et affaires</div>";
  h+="<div class='muted cxl'>État à l'arrivée</div><input type='hidden' id='cr-e' value='"+esc(etat)+"'><div class='cxch'>"+LE.map(function(t){return creChip("creEtat",t,t,etat===t)}).join("")+"<label class='cxc cxph'>📷 Photo de l'état<input type='file' accept='image/*' multiple style='display:none' id='cr-ph'></label>"+(CRPH.length?"<span class='muted'>"+CRPH.length+" photo(s) prête(s)</span>":"")+"</div>";
  h+="<div class='muted cxl'>Affaires laissées par le client</div><div class='cxch'>"+AFFL.map(function(a,i){return"<label class='cxc cxaf'><input type='checkbox' id='cr-af"+i+"'"+(CREF["cr-af"+i]?" checked":"")+"><span>"+a+"</span></label>"}).join("")+"</div><input id='cr-autre' class='cxautre' placeholder='Autre : quoi ? (antivol, sac, béquille…)' value='"+esc(CREF["cr-autre"]||"")+"'>";
  // Options
  h+="<div class='cxsep'></div><div class='cxst'>Options</div><div class='cx2'>"
    +"<label class='cxopt'><input id='cr-abs' type='checkbox'"+(m!=="prise"?" checked":"")+"><span><b>Pas encore en magasin</b><i>C'est un rendez-vous : la trottinette arrivera plus tard.</i></span></label>"
    +"<label class='cxopt'><input id='cr-gar' type='checkbox'><span><b>🛡 Demande de garantie</b><i>Crée le ticket SAV, rattaché à cette prise en charge.</i></span></label></div>";
  // Remarques
  h+="<div class='cxsep'></div><div class='cxst'>Remarques</div><div class='cx2'><div><div class='muted cxl'>Remarques (imprimées sur le ticket)</div><textarea id='cr-r' rows='2' placeholder='Ex : rayure sur le garde-boue'></textarea></div><div><div class='muted cxl'>🔒 Commentaire interne (jamais montré au client)</div><textarea id='cr-n' rows='2' placeholder='Pour l’équipe' style='background:#fff8e1'></textarea></div></div>";
  h+="</div></div>";
  // Récapitulatif
  h+="<div class='cxside'><div class='cxs'><div class='cxrh'>Récapitulatif</div>";
  var echLab="Pas d'échéance";creEchChips().forEach(function(x){if(x[1]&&x[1]===ech)echLab=x[0]});if(/^\d{4}-/.test(ech)&&echLab==="Pas d'échéance")echLab=echFr(ech);
  h+="<div class='cxch' style='margin-bottom:8px'>"+(m==="prise"?"<span class='cxb'>"+esc(({"à faire":"À faire","diagnostic":"Diagnostic","en attente de pièce":"À commander"})[st]||st)+"</span>":"")+"<span class='cxb'>"+esc(echLab)+"</span></div>";
  if(m==="prise"){
    var T=creTot();
    if((CRE.lns||[]).length)h+=CRE.lns.map(function(l,i){return caLn({name:esc(l.libelle),q:caQ("creQ",i,"<b>"+l.quantite+"</b>"),tot:eur(creLn(l)),
      sub:"<input class='cxpu' data-cpx='"+i+"' inputmode='decimal' value='"+esc(l.prix)+"' title='Prix à l unité : modifiable'> € / unité"+(l.barcode?" · EAN "+esc(l.barcode):(l.sku?" · sku "+esc(l.sku):""))+(l.variantId?" · <button type='button' class='link' data-act='lnCase' data-k='cre' data-i='"+i+"' title='Case de rangement : cliquer pour la définir ou la changer'>📍 "+(l.emplacement?esc(l.emplacement):"Case")+"</button>":""),
      rem:caRem(l,"data-crt","data-crm",i),extra:caXtra("",i,false,"creDel")})}).join("");
    else h+="<div class='muted' style='margin-bottom:6px'>Aucune ligne : tu peux aussi les ajouter après sur la fiche.</div>";
    if(T.remise)h+="<div class='muted'>Remise plusieurs prestations : -"+eur(T.remise)+"</div>";
    h+="<div class='cxtot'><span>Total</span><b>"+eur(T.net)+"</b></div>";
    var cdis=CRE.cli?Math.min(cagDispo(CRE.cli.id),T.net):0,cag=(PX.ctx==="cre"&&PX.cag)?cdis:0,reste=T.net-cag;CRE.cag=cag;
    h+=payBox({ctx:"cre",cagDispo:cdis,titre:"Encaisser",avis:true,modes:[["ac","Acompte","facture d'acompte"],["enc","Encaisser","tout, facture tout de suite"]],defMode:"ac",base:reste,mlab:"Montant de l'acompte",encTotal:reste,encLab:"tout le devis : la facture est faite tout de suite",go:function(c,md){return md==="enc"?"Encaisser "+eur(reste)+", créer et facturer":(c?"Encaisser l'acompte de "+eur(c)+" et créer":"Encaisser l'acompte et créer")},goAct:"crePay",busy:CRE.busy,
      tickets:"<div class='cxrow pxtk' style='align-items:center'><label class='cxk'><input id='cr-pec' type='checkbox' checked> Imprimer les tickets</label>"+pecNbSelect("cr")+"</div>",
      sec:"<button class='cxsec' data-act='creOk'"+(CRE.busy?" disabled":"")+">Créer sans acompte</button><div class='cxlinks'><button class='link' data-act='creAnnule'>Annuler</button></div>"})}
  else h+="<button class='cxgo' data-act='creOk'"+(CRE.busy?" disabled":"")+">"+(m==="devis"?"Créer le devis":(m==="rdv"?"Créer le rendez-vous":"Créer la prise en charge"))+"</button><div class='cxlinks'><button class='link' data-act='creAnnule'>Annuler</button></div>";
  h+="</div></div></div></div>";
  app.innerHTML=h;creRestore()}
function creRemC(l){var s=String(l.rem||"").trim().replace(",","."),b=Math.round(l.quantite*pxCents(l.prix));if(!s)return 0;if(l.remT==="pct")return Math.min(b,Math.round(b*(parseFloat(s)||0)/100));return Math.min(b,pxCents(s))}
function creLn(l){return Math.max(0,Math.round(l.quantite*pxCents(l.prix))-creRemC(l))}
function creTot(){var t=0,nb=0;(CRE.lns||[]).forEach(function(l){t+=creLn(l);if(l.presta)nb+=1});var r=0;if(PRESTA&&PRESTA.multi&&PRESTA.multi.remiseCents&&nb>=PRESTA.multi.seuil)r=PRESTA.multi.remiseCents;return{brut:t,remise:r,net:Math.max(0,t-r)}}
function creDevisHtml(){
  prestaLoad();CRE.lns=CRE.lns||[];
  var P=(PRESTA?PRESTA.prestations:[]).filter(function(x){return x.actif}).sort(function(a,b){return(b.usage||0)-(a.usage||0)});
  var fam=CRE.fam==null?"freq":CRE.fam;
  var h="<div class='muted cxl' style='margin-top:14px'>Devis : prestations et pièces</div>"+prodBox("cre")+"<div class='cxch' style='margin-top:10px'>"
    +creChip("creFam","freq","Fréquentes "+Math.min(8,P.length),fam==="freq")+PRFAM.map(function(F,i){var n=P.filter(function(x){return prFam(x.nom)===i}).length;return n?creChip("creFam",String(i),F[0]+" "+n,fam===String(i)):""}).join("")+"</div>";
  var L=fam==="freq"?P.slice(0,8):P.filter(function(x){return String(prFam(x.nom))===fam});
  if(L.length)h+="<div class='cxtiles'>"+L.map(function(x){var n=0;CRE.lns.forEach(function(l){if(l.presta&&l.libelle===x.nom)n+=l.quantite});return"<button type='button' class='cxtile"+(n?" on":"")+"' data-act='crePresta' data-id='"+x.id+"'><span>"+esc(x.nom)+"</span><b>"+eur(x.prixCents)+"</b>"+(n?"<i>"+n+"</i>":"")+"</button>"}).join("")+"</div>";
  h+="<details class='cxd'><summary>Ajouter une ligne libre (pièce ou main-d'œuvre)</summary><div class='dl' style='margin-top:8px'><select id='cr-lt' class='t'><option value='piece'>Pièce</option><option value='main_oeuvre'>Main-d'œuvre</option></select><input id='cr-ll' class='lb' placeholder='Libellé'><input id='cr-lq' class='q' inputmode='decimal' value='1' title='Main-d œuvre : tu peux mettre des heures (1,5 ; 1,25…)'><input id='cr-lp' class='p' placeholder='Prix €'><button class='sec' data-act='creLigne'>Ajouter</button></div></details>";
  return h}
function creAcompteHtml(net0){
  var T=creTot(),MN={carte:"Carte",especes:"Espèces",virement:"Virement"},reste=Math.max(0,(net0==null?T.net:net0)-acsSum());
  var h="<div class='cxac'><div class='caplab'>Acompte</div>";
  if(ACS.length)h+=ACS.map(function(x,i){return"<div class='hrow'><span>"+MN[x.moyen]+" · <b>"+eur(x.cents)+"</b></span><button class='link' data-act='creAcRetire' data-i='"+i+"'>✕ retirer</button></div>"}).join("");
  h+=moyBtns(ACM,"creMoy")+"<input id='cr-am' placeholder='Montant de l acompte €' style='margin-top:6px'>"
    +"<button class='link' data-act='creAcPlus' title='Une partie en carte, une autre en espèces…'>+ Payer le reste avec un autre moyen</button>"
    +(reste>0?"<div class='cxch' style='margin-top:6px'><button type='button' class='cxc' data-act='creAcSolde' data-v='"+String(reste/100).replace(".",",")+"'>Solde : "+eur(reste)+"</button>"+(reste>=200&&!ACS.length?"<button type='button' class='cxc' data-act='creAcSolde' data-v='"+String(Math.round(reste/2)/100).replace(".",",")+"'>50 % : "+eur(Math.round(reste/2))+"</button>":"")+"</div>":"")+"</div>";
  return h}
ACTS.creDel=function(b){(CRE.lns||[]).splice(+b.dataset.i,1);render()};
ACTS.creNv=function(b){CRE.nv=b.dataset.v==="1";render();if(CRE.nv)creFocusNew()};
ACTS.creSt=function(b){CREF["cr-st"]=b.dataset.v;render()};
ACTS.creEtat=function(b){CREF["cr-e"]=CREF["cr-e"]===b.dataset.v?"":b.dataset.v;render()};
ACTS.creEchAutre=function(){CREF.echAutre=true;render();var d=document.getElementById("cr-ech-d");if(d)d.focus()};
ACTS.creEch=function(b){var x=b.dataset.v;CREF.echAutre=false;CREF["cr-ech"]=x;CREF["cr-rep"]=(x===echIso(new Date()));render()};
document.addEventListener("change",function(e){if(e.target&&e.target.id==="cr-ech-d"&&e.target.value){CREF["cr-ech"]=e.target.value;CREF["cr-rep"]=(e.target.value===echIso(new Date()));render()}});
ACTS.creFam=function(b){CRE.fam=b.dataset.v;render()};
ACTS.creQ=function(b){var l=CRE.lns[+b.dataset.i];if(!l)return;l.quantite=Math.round((+l.quantite+ +b.dataset.d)*100)/100;if(l.quantite<=0)CRE.lns.splice(+b.dataset.i,1);render()};
ACTS.crePresta=function(b){var x=(PRESTA?PRESTA.prestations:[]).filter(function(p){return p.id===+b.dataset.id})[0];if(!x)return;var ex=(CRE.lns||[]).filter(function(l){return l.presta&&l.libelle===x.nom})[0];if(ex){ex.quantite+=1;render();return}(CRE.lns=CRE.lns||[]).push({type:"main_oeuvre",libelle:x.nom,quantite:1,prix:String(x.prixCents/100).replace(".",","),presta:true});render()};
document.addEventListener("change",function(e){if(!e.target||e.target.id!=="cr-pr"||!e.target.value)return;var x=(PRESTA?PRESTA.prestations:[]).filter(function(p){return p.id===+e.target.value})[0];delete CREF["cr-pr"];if(x){(CRE.lns=CRE.lns||[]).push({type:"main_oeuvre",libelle:x.nom,quantite:1,prix:String(x.prixCents/100).replace(".",","),presta:true});render()}});
ACTS.creLigne=function(){var l=v("cr-ll");if(!l){alert("Indique le libellé de la ligne.");return}var mh=moHeures(v("cr-lt")==="piece"?"piece":"main_oeuvre",l,v("cr-lq"),v("cr-lp")||"0");(CRE.lns=CRE.lns||[]).push({type:v("cr-lt")==="piece"?"piece":"main_oeuvre",libelle:mh.libelle,quantite:mh.quantite,prix:mh.prix||"0"});["cr-ll","cr-lq","cr-lp","cr-lt"].forEach(function(k){delete CREF[k]});render()};
ACTS.creLnDel=function(b){CRE.lns.splice(+b.dataset.i,1);render()};
ACTS.creMoy=function(b){ACM=b.dataset.m;render()};
ACTS.creAcSolde=function(b){CREF["cr-am"]=b.dataset.v;render()};
ACTS.creAcPlus=function(){var m=pxCents(v("cr-am"));if(m<=0){alert("Indique d'abord le montant payé avec ce moyen.");return}ACS.push({moyen:ACM,cents:m,montant:v("cr-am")});delete CREF["cr-am"];ACM=ACM==="carte"?"especes":"carte";render()};
ACTS.creAcRetire=function(b){ACS.splice(+b.dataset.i,1);render()};
ACTS.creer=function(b){CREF={};ACS=[];CRE={mode:b.dataset.k,q:"",res:null,cli:null,msg:"",busy:false,lns:[]};FICHE=null;TAB="enc";ATSUB="creer";render();setTimeout(function(){var e=document.getElementById("cre-q");if(e)e.focus()},50)};
ACTS.crePanne=function(b){var e=document.getElementById("cr-p");if(!e)return;var t=b.dataset.t,x=e.value.trim();var parts=x?x.split(/,\s*/):[],k=parts.map(function(q){return q.toLowerCase()}).indexOf(t.toLowerCase());if(k>=0)parts.splice(k,1);else parts.push(t);e.value=parts.join(", ");CREF["cr-p"]=e.value;render()};
ACTS.creAnnule=function(){ATSUB="liste";render()};
ACTS.creAutreCli=function(){CRE.cli=null;CRE.res=null;render()};
function creTel(){var q=String(CRE.q||"").trim();return(CRE.res&&!CRE.res.length&&/^[0-9+ .-]{6,}$/.test(q))?q:""}
function creFocusNew(){setTimeout(function(){var e=document.getElementById("cn-pn");if(e)e.focus()},50)}
ACTS.creChercher=function(){CRE.q=v("cre-q");if(!CRE.q)return;api("/search?q="+encodeURIComponent(CRE.q)).then(function(r){CRE.res=r;if(!r.length)CRE.nv=true;render();if(!r.length)creFocusNew()}).catch(function(e){CRE.msg=e.message;render()})};
ACTS.creChoisir=function(b){var c0=CRE.res[+b.dataset.i];CRE.cli=c0;CRE.res=null;render();api("/customer?id="+c0.id).then(function(c){if(CRE.cli&&CRE.cli.id===c0.id){CRE.cli.trottinettes=c.trottinettes||[];render()}}).catch(function(){})};
document.addEventListener("keydown",function(e){if(e.key==="Enter"&&e.target&&e.target.id==="cre-q"){e.preventDefault();ACTS.creChercher()}});
document.addEventListener("change",function(e){if(e.target&&e.target.id==="ct-sel"){var n=document.getElementById("ct-new");if(n)n.style.display=e.target.value==="new"?"":"none"}});
async function creRun(payer,rapide){
  if(CRE.busy)return;
  var m=CRE.mode,pn=v("cr-p");
  if(!pn&&m!=="devis")pn="À préciser";
  if(!pn){alert("Indique l objet du devis.");return}
  var nbp=pecNb("cr"),abs=document.getElementById("cr-abs"),gar=document.getElementById("cr-gar"),pec=document.getElementById("cr-pec"),sel=document.getElementById("ct-sel");
  if(!CRE.cli&&!v("cn-nm")){alert("Choisis un client ou renseigne au moins le nom du nouveau client.");return}
  var sv0=document.getElementById("cr-sv"),needT=!(sv0&&sv0.checked)&&!(sel&&sel.value!=="new")&&!(CRE.tid&&CRE.cli&&CRE.tcid===CRE.cli.id);
  if(needT&&(!v("ct-m")||!v("ct-mo"))){alert("Indique la marque et le modèle de la trottinette.");return}
  var pays=[],codeP=null;
  var renduP=0;
  var solder=false;
  var cag=(payer&&PX.ctx==="cre"&&PX.cag&&CRE.cli)?(CRE.cag||0):0;
  if(payer){var pr=(cag&&PX.mode==="ac"&&!payLire().cents)?{mode:"ac",pays:[],rendu:0}:payPret();if(!pr)return;solder=pr.mode==="enc";if(solder&&pr.cents<=0&&!cag){alert("Ajoute d'abord les lignes du devis pour tout encaisser.");return}pays=pr.pays.map(function(x){return{moyen:x.moyen,montant:x.montant}});renduP=pr.rendu;codeP=await demandeCode("Qui encaisse ?");if(codeP===null)return}
  var lns=(CRE.lns||[]).slice();
  CRE.busy=true;
  try{
    var cid;
    if(CRE.cli)cid=CRE.cli.id;
    else{if(!v("cn-nm")){throw new Error("Choisis un client ou renseigne au moins le nom du nouveau client.")}
      var dg=String(v("cn-tel")||"").replace(/\\D/g,"");if(dg.length===9&&/^[1-9]/.test(dg))dg="0"+dg;if(dg.indexOf("0033")===0)dg="0"+dg.slice(4);else if(dg.indexOf("33")===0&&dg.length===11)dg="0"+dg.slice(2);
      var fn=dg.slice(2),bad=dg.length!==10||dg.charAt(0)!=="0"||Object.keys(fn.split("").reduce(function(o,c){o[c]=1;return o},{})).length<=2||"0123456789".indexOf(fn.slice(0,6))>=0||"9876543210".indexOf(fn.slice(0,6))>=0;
      if(m!=="devis"&&bad)throw new Error("Numéro de téléphone invalide : il faut un vrai portable à 10 chiffres (le client n a pas été créé, corrige le numéro).");
      var dc=await api("/clients",{prenom:v("cn-pn"),nom:v("cn-nm"),telephone:(dg.length===10?dg:v("cn-tel")),email:v("cn-em")});cid=dc.id;
      CRE.cli={id:dc.id,name:(v("cn-pn")+" "+v("cn-nm")).trim(),phone:v("cn-tel"),email:v("cn-em")}}
    var tid,sv=document.getElementById("cr-sv");
    if(sv&&sv.checked){var dsv=await api("/trottinettes",{customerId:cid,marque:"Sans véhicule",modele:"Achat de pièces / accessoires",serie:"NC-"+Date.now()});tid=dsv.id}
    else if(sel&&sel.value!=="new")tid=Number(sel.value);
    else if(CRE.tid&&CRE.tcid===cid)tid=CRE.tid;
    else{if(!v("ct-m")||!v("ct-mo"))throw new Error("Indique la marque et le modèle de la trottinette.");
      var dt=await api("/trottinettes",{customerId:cid,marque:v("ct-m"),modele:v("ct-mo"),serie:v("ct-s")||("NC-"+Date.now())});tid=dt.id;CRE.tid=tid;CRE.tcid=cid}
    var d=await api("/reparations",{customerId:cid,trottinetteId:tid,panne:(m==="devis"?"Devis : ":"")+pn,etat:v("cr-e"),remarques:v("cr-r"),notePrivee:v("cr-n"),boite:v("cr-b"),affaires:affairesLire("cr"),codeAcces:v("cr-k"),dateDepot:v("cr-d"),enMagasin:!(abs&&abs.checked),sousGarantie:!!(gar&&gar.checked),repday:!!(document.getElementById("cr-rep")&&document.getElementById("cr-rep").checked),echeance:v("cr-ech"),statut:v("cr-st")});
    if(CRPH.length){var ph=CRPH;CRPH=[];try{await phEnvoyer(d.id,ph)}catch(ep){alert("La prise en charge est créée, mais une photo n a pas pu être ajoutée : "+ep.message)}}
    await affairesAutreSave(d.id,"cr",affairesLire("cr").indexOf("Autre")>=0?affairesAutreLire("cr"):"");
    for(var li=0;li<lns.length;li++){var rl=await api("/devis/ligne",{repairId:d.id,type:lns[li].type,libelle:lns[li].libelle,quantite:lns[li].quantite,prix:lns[li].prix,variantId:lns[li].variantId||"",sku:lns[li].sku||"",barcode:lns[li].barcode||"",marque:lns[li].marque||""});
      var rc=creRemC(lns[li]);
      if(rc>0&&rl&&rl.devis&&rl.devis.lignes&&rl.devis.lignes.length){var nl=rl.devis.lignes.reduce(function(a,b){return b.id>a.id?b:a});
        await api("/devis/ligne/remise",{id:nl.id,valeur:lns[li].remT==="pct"?String(Number(String(lns[li].rem).replace(",","."))||0)+"%":(rc/Math.max(1,lns[li].quantite)/100).toFixed(2)})}}
    if(payer&&(!solder||cag)){var plA=solder?[]:pays.slice();if(cag)plA.push({moyen:"bon_achat",montant:(cag/100).toFixed(2).replace(".",",")});
      try{await api("/reparations/acompte",{mdpCaissier:codeP,repairId:d.id,paiements:plA});if(cag)delete CAGC[cid];ACS=[];pxReset("");bigOk("Acompte encaissé",renduP>0?"💶 Monnaie à rendre au client : "+eur(renduP):"")}catch(e2){alert("La prise en charge est créée, mais l acompte n a pas été encaissé : "+e2.message+" (tu peux l encaisser sur la fiche).");payer=false;solder=false}}
    if(CRE.dm){try{await api("/demandes-site/statut",{id:CRE.dm,statut:"devis"});DMS=null}catch(e3){}}
    if(CRE.devisId){try{await api("/devis-simples/lier",{id:CRE.devisId,reparationId:d.id});DV.list=null;var cmL=lns.filter(function(l){return l.cmd});
      if(cmL.length){var fr=await api("/reparation?id="+d.id),used={},ids=[];cmL.forEach(function(l){var mm=((fr.devis&&fr.devis.lignes)||[]).filter(function(x){return x.type==="piece"&&x.libelle===l.libelle&&!used[x.id]})[0];if(mm){used[mm.id]=1;ids.push(mm.id)}});if(ids.length)DEVHINT=await cmdAuto(ids)}}catch(e5){alert("La prise en charge est créée, mais le devis n'a pas pu y être relié : "+e5.message)}}
    CRE.busy=false;CRE.tid=0;CREF={};ATSUB="liste";
    await ouvrirFiche(d.id);
    if(solder){try{await soldeCree(pays,codeP,renduP)}catch(e4){alert("La prise en charge est créée, mais la facture n'a pas été faite : "+e4.message+" (tu peux encaisser sur la fiche).");payer=false}}
    if(m==="prise"&&pec&&pec.checked&&!(abs&&abs.checked)){if(payer)await imprimerPEC(d.id,nbp);else PECPEND={id:d.id,nb:nbp}}
  }catch(e){CRE.busy=false;CRE.msg=e.message;render();alert(e.message)}}
ACTS.creOk=function(){return creRun(false)};ACTS.creRap=function(){return creRun(false,true)};ACTS.crePay=function(){return creRun(true)};
var MARQ_BASE=["Xiaomi","Ninebot","Segway","Dualtron","Minimotors","Kaabo","Inokim","Zero","Vsett","Kuickwheel","Joyor","Cecotec","Navee","Hiboy","Apollo","Emove","Urbanglide","Wattiz","Teverun","Speedway","Aprilia","Pure","Decathlon","Oxelo","Nami","Yadea","Mercane","Ewheel","Eskuta","Bird","Lime","Dott","Autre"];
var MARQ=null,MARQBUSY=false;
function marqLoad(){if(MARQ===null&&!MARQBUSY){MARQBUSY=true;api("/marques").then(function(d){MARQ=(d.marques||[]).map(function(m){return m.marque});MARQBUSY=false;var e=document.getElementById("dl-marques");if(e)e.innerHTML=marqOpts()}).catch(function(){MARQ=[];MARQBUSY=false})}}
function marqOpts(){var seen={},out=[];(MARQ||[]).concat(MARQ_BASE).forEach(function(m){var k=String(m||"").trim().toLowerCase();if(k&&!seen[k]){seen[k]=1;out.push(String(m).trim())}});return out.map(function(m){return"<option value='"+esc(m)+"'>"}).join("")}
function marqDL(){marqLoad();return"<datalist id='dl-marques'>"+marqOpts()+"</datalist>"}
document.addEventListener("change",function(e){var t=e.target;if(!t||!t.dataset||typeof CRE==="undefined"||!CRE.lns)return;
  if(t.dataset.cpx!==undefined){var l=CRE.lns[+t.dataset.cpx];if(l){l.prix=String(t.value).trim()||"0";render()}}
  else if(t.dataset.crt!==undefined){var u=CRE.lns[+t.dataset.crt];if(u){u.remT=t.value==="pct"?"pct":"eur";render()}}
  else if(t.dataset.crm!==undefined){var m=CRE.lns[+t.dataset.crm];if(m){m.rem=String(t.value).trim();render()}}});
document.addEventListener("keydown",function(e){var t=e.target;if(e.key==="Enter"&&t&&t.dataset&&(t.dataset.cpx!==undefined||t.dataset.crm!==undefined))t.blur()});
`;
