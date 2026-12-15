export const CREATION = `// ---------- Création directe : prise en charge / rendez-vous / devis (dans l'Atelier) ----------
var CREF={};
function creRestore(){Object.keys(CREF).forEach(function(k){var e=document.getElementById(k);if(!e)return;if(e.type==="checkbox")e.checked=CREF[k];else if(e.tagName==="SELECT"){for(var i=0;i<e.options.length;i++){if(e.options[i].value===CREF[k]&&!e.options[i].disabled){e.value=CREF[k];break}}}else e.value=CREF[k]});var n=document.getElementById("ct-new"),sl=document.getElementById("ct-sel");if(n&&sl)n.style.display=sl.value==="new"?"":"none"}
function creSave(e){var t=e.target;if(!t||!t.id||!/^(cr|ct|cn)-/.test(t.id)||ATSUB!=="creer")return;CREF[t.id]=t.type==="checkbox"?t.checked:t.value}
document.addEventListener("input",creSave);document.addEventListener("change",creSave);
var LISTES=null;
var CRPH=[];
document.addEventListener("change",function(e){var t=e.target;if(!t||t.id!=="cr-ph"||!t.files)return;for(var i=0;i<t.files.length;i++)CRPH.push(t.files[i]);t.value="";var vals={};["cr-e","cr-r","cr-n"].forEach(function(k){var el=document.getElementById(k);if(el)vals[k]=el.value});render();for(var k in vals){var el2=document.getElementById(k);if(el2)el2.value=vals[k]}});
function listesCharge(){if(LISTES===null){LISTES=undefined;api("/parametres/listes").then(function(d){LISTES=d;render()}).catch(function(){LISTES={pannes:[],etats:[]};render()})}}
var CRE={mode:"prise",q:"",res:null,cli:null,msg:"",busy:false};
function creTitre(){return CRE.mode==="devis"?"Nouveau devis":(CRE.mode==="rdv"?"Nouveau rendez-vous":"Nouvelle prise en charge")}
function vCreer(){
  listesCharge();var LP=(LISTES&&LISTES.pannes)||[],LE=(LISTES&&LISTES.etats)||[];
  var m=CRE.mode,h=subHtml()+"<div style='margin-top:12px'><div class='step' style='font-size:20px'>"+creTitre()+"</div>"+(m==="devis"?"<div class='cre-hint'>Un numéro PC est attribué, les lignes se saisissent ensuite.</div>":"")+"</div>";
  if(CRE.msg)h+="<div class='pmsg'>"+esc(CRE.msg)+"</div>";
  h+="<div class='cre'>";
  // 1. Client
  h+="<div class='cre-sec'><div class='cre-h'><span class='cre-n'>1</span>Client</div>";
  if(CRE.cli){
    h+="<div class='tk' style='border-left-color:var(--vert);margin:0'><b>"+esc(CRE.cli.name)+"</b><br><span class='muted'>"+esc((CRE.cli.phone||CRE.cli.telephone||""))+" "+esc(CRE.cli.email||"")+"</span><br><button class='link' data-act='creAutreCli'>Changer de client</button></div>"}
  else{
    h+="<div class='dl'><input id='cre-q' class='lb' placeholder='Chercher un client (nom, téléphone, email)' value='"+esc(CRE.q)+"'><button data-act='creChercher'>Chercher</button></div>";
    if(CRE.res)h+=(CRE.res.length?CRE.res.map(function(c,i){return"<button class='sec hrow' data-act='creChoisir' data-i='"+i+"'><b>"+esc(c.name)+"</b> <span class='muted'>"+esc((c.phone||c.telephone||""))+" "+esc(c.email||"")+"</span></button>"}).join(""):"<div class='muted' style='margin-bottom:8px'>Aucun client trouvé : crée-le ci-dessous (numéro déjà rempli).</div>");
    h+="<div class='cre-hint' style='margin:8px 0'>Ou nouveau client :</div><div class='cre-2'><input id='cn-pn' placeholder='Prénom'><input id='cn-nm' placeholder='Nom'><input id='cn-tel' placeholder='Téléphone' value='"+esc(creTel())+"'><input id='cn-em' placeholder='Email'></div>"}
  h+="</div>";
  // 2. Trottinette
  h+="<div class='cre-sec'><div class='cre-h'><span class='cre-n'>2</span>Trottinette</div>"+(m==="devis"?"<div class='cre-chips'><label><input id='cr-sv' type='checkbox'> Pas de trottinette (achat de pièces ou d accessoires)</label></div>":"");
  var ts=(CRE.cli&&CRE.cli.trottinettes)||[];
  if(ts.length)h+="<select id='ct-sel'>"+ts.map(function(t){return"<option value='"+t.id+"'>"+esc(t.marque+" "+t.modele)+(t.serie?" · "+esc(t.serie):"")+"</option>"}).join("")+"<option value='new'>Autre trottinette…</option></select>";
  h+="<div id='ct-new'"+(ts.length?" style='display:none'":"")+"><div class='cre-2'><input id='ct-m' placeholder='Marque' list='dl-marques' autocomplete='off'>"+marqDL()+"<input id='ct-mo' placeholder='Modèle'></div><input id='ct-s' placeholder='N° de série (vide = inconnu)' style='margin-top:10px'></div>";
  h+="</div>";
  // 3-4. Bloc gauche : code, rangement, repday, affaires — bloc droit : panne (toute la hauteur)
  h+="<div class='pec2 cre-full'>";
  h+="<div class='cre-sec'><div class='cre-h'><span class='cre-n'>3</span>Mot de passe, rangement, affaires</div>"+(m==="prise"?stDepart("cr-st"):"")+boiteSelect("cr-b")+affairesBox("cr")+"<div class='cre-2' style='margin-top:10px'><input id='cr-k' placeholder='🔑 Code / mot de passe (facultatif)'><input id='cr-d' type='date' value='"+today()+"'></div><label style='display:flex;gap:10px;align-items:center;margin-top:10px;font-weight:800;font-size:16px;color:#c0392b;border:2px solid #c0392b;border-radius:8px;padding:10px 12px;background:#fde8e8'><input id='cr-rep' type='checkbox' style='width:22px;height:22px;margin:0'> ⚡ Repday (réparation dans la journée)</label><div class='muted' style='margin-top:8px'>📅 Prévue pour</div>"+echSelect("cr-ech","")+"</div>";
  h+="<div class='cre-sec pan'><div class='cre-h'><span class='cre-n'>4</span>"+(m==="devis"?"Objet du devis":"Panne décrite par le client")+"</div>"
    +(m==="devis"?"":"<div class='cre-chips cre-pn'>"+LP.map(function(t){return"<button type='button' class='cre-pb' data-act='crePanne' data-t='"+esc(t)+"'>+ "+esc(t)+"</button>"}).join("")+"</div>")
    +"<textarea id='cr-p' rows='3' placeholder='"+(m==="devis"?"Ex : devis changement de batterie":"Panne décrite par le client")+"'></textarea>"
    +"<div class='cre-2'><select id='cr-e'><option value=''>État à l arrivée…</option>"+LE.map(function(t){return"<option>"+t+"</option>"}).join("")+"</select><textarea id='cr-r' rows='1' placeholder='Remarques' style='min-height:46px'></textarea></div><div style='margin-top:8px'><label class='sec' style='cursor:pointer;padding:8px 12px;border:1px solid #1c5a34;border-radius:8px;display:inline-block'>📷 Photo de l état<input type='file' accept='image/*' multiple style='display:none' id='cr-ph'></label> <span class='muted'>"+(CRPH.length?CRPH.length+" photo(s) prête(s)":"")+"</span></div><textarea id='cr-n' rows='2' placeholder='🔒 Commentaire privé (interne : jamais sur le ticket ni pour le client)' style='margin-top:10px;background:#fff8e1'></textarea></div>";
  h+="</div>";
  // 5. Options
  h+="<div class='cre-sec'><div class='cre-h'><span class='cre-n'>5</span>Options</div><div class='cre-chips'>"
    +"<label><input id='cr-abs' type='checkbox'"+(m!=="prise"?" checked":"")+"> Pas encore en magasin (rendez-vous)</label>"
    +"<label><input id='cr-gar' type='checkbox'> Sous garantie</label>"
    +(m==="prise"?"<label><input id='cr-pec' type='checkbox' checked> Imprimer le ticket</label>":"")+"</div>"
    +(m==="prise"?"<div style='display:flex;align-items:center;gap:10px'><span class='muted'>Nombre de tickets</span>"+pecNbSelect("cr")+"</div>":"")+"</div>";
  h+="</div>";
  if(m==="prise")h+=creDevisHtml()+creAcompteHtml();
  if(m==="prise")h+="<div class='cre-bar'><button data-act='crePay'"+(CRE.busy?" disabled":"")+" style='min-width:320px;min-height:56px;font-size:18px'>💶 Encaisser l acompte et créer la prise en charge</button><button class='sec' data-act='creOk'"+(CRE.busy?" disabled":"")+">Créer sans acompte (pas de ticket)</button><button class='sec' data-act='creRap'"+(CRE.busy?" disabled":"")+">⚡ Créer et compléter sur la fiche</button><button class='sec' data-act='creAnnule'>Annuler</button></div>";
  else h+="<div class='cre-bar'><button data-act='creOk'"+(CRE.busy?" disabled":"")+" style='min-width:260px'>"+(m==="devis"?"Créer le devis":(m==="rdv"?"Créer le rendez-vous":"Créer la prise en charge"))+"</button><button class='sec' data-act='creRap'"+(CRE.busy?" disabled":"")+">⚡ Créer et compléter sur la fiche</button><button class='sec' data-act='creAnnule'>Annuler</button></div>";
  app.innerHTML=h;creRestore()}
function creTot(){var t=0,nb=0;(CRE.lns||[]).forEach(function(l){t+=l.quantite*pxCents(l.prix);if(l.presta)nb+=1});var r=0;if(PRESTA&&PRESTA.multi&&PRESTA.multi.remiseCents&&nb>=PRESTA.multi.seuil)r=PRESTA.multi.remiseCents;return{brut:t,remise:r,net:Math.max(0,t-r)}}
function creDevisHtml(){
  prestaLoad();CRE.lns=CRE.lns||[];
  var P=(PRESTA?PRESTA.prestations:[]).filter(function(x){return x.actif}).sort(function(a,b){return(b.usage||0)-(a.usage||0)});
  var h="<div class='cre-sec'><div class='cre-h'><span class='cre-n'>6</span>Prestations et pièces</div>";
  if(P.length)h+="<div class='presta'>"+P.slice(0,8).map(function(x){var F=PRFAM[prFam(x.nom)];return"<button class='sec' style='border-left:5px solid "+F[1]+";background:"+F[2]+"' data-act='crePresta' data-id='"+x.id+"'><b>"+esc(x.nom)+"</b><br><span class='muted'>"+eur(x.prixCents)+"</span></button>"}).join("")+"</div>"
    +"<select id='cr-pr'><option value=''>Toutes les prestations…</option>"+P.map(function(x){return"<option value='"+x.id+"'>"+esc(x.nom)+" · "+eur(x.prixCents)+"</option>"}).join("")+"</select>";
  h+="<div class='muted' style='margin-top:8px'>🔎 Pièce du catalogue turnshop.fr : cherche-la ou scanne son code-barres.</div>"+prodBox("cre");
  h+="<div class='dl' style='margin-top:8px'><select id='cr-lt' class='t'><option value='main_oeuvre'>Main-d'œuvre</option><option value='piece'>Pièce</option></select><input id='cr-ll' class='lb' placeholder='Autre ligne : libellé'><input id='cr-lq' class='q' inputmode='decimal' value='1' title='Main-d œuvre : tu peux mettre des heures (1,5 ; 1,25…)'><input id='cr-lp' class='p' placeholder='Prix € (taux horaire)'><button class='sec' data-act='creLigne'>Ajouter</button></div>";
  if(CRE.lns.length){var T=creTot();h+="<table style='margin-top:8px'><tr><th>Libellé</th><th class='n'>Qté</th><th class='n'>Prix</th><th></th></tr>"+CRE.lns.map(function(l,i){return"<tr><td>"+esc(l.libelle)+"</td><td class='n'>"+l.quantite+"</td><td class='n'>"+eur(pxCents(l.prix)*l.quantite)+"</td><td><button class='link' data-act='creLnDel' data-i='"+i+"'>✕</button></td></tr>"}).join("")+"</table>"
    +(T.remise?"<div class='muted'>Remise plusieurs prestations : -"+eur(T.remise)+"</div>":"")+"<div class='tot'>Total estimé : "+eur(T.net)+"</div>"}
  else h+="<div class='muted' style='margin-top:6px'>Aucune ligne : tu peux aussi les ajouter après sur la fiche.</div>";
  return h+"</div>"}
function creAcompteHtml(){
  var T=creTot(),MN={carte:"💳 Carte",especes:"💶 Espèces",virement:"🏦 Virement"},reste=Math.max(0,T.net-acsSum());
  var h="<div class='cre-sec'><div class='cre-h'><span class='cre-n'>7</span>Acompte</div>";
  if(ACS.length)h+="<div class='card' style='margin:6px 0'>"+ACS.map(function(x,i){return"<div class='hrow'><span>"+MN[x.moyen]+" · <b>"+eur(x.cents)+"</b></span><button class='link' data-act='creAcRetire' data-i='"+i+"'>✕ retirer</button></div>"}).join("")+"<div class='muted'>Reste à saisir : choisis le moyen suivant.</div></div>";
  h+=moyBtns(ACM,"creMoy")+"<div class='dl'><input id='cr-am' style='flex:0 0 180px;width:180px' placeholder='Montant €'>"
    +"<button class='sec' data-act='creAcPlus' title='Une partie en carte, une autre en espèces…'>➕ Ajouter et payer le reste avec un autre moyen</button>"
    +(reste>0?"<button class='sec' data-act='creAcSolde' data-v='"+String(reste/100).replace(".",",")+"'>Solde : "+eur(reste)+"</button>"+(reste>=200&&!ACS.length?"<button class='sec' data-act='creAcSolde' data-v='"+String(Math.round(reste/2)/100).replace(".",",")+"'>50 % : "+eur(Math.round(reste/2))+"</button>":""):"")+"</div></div>";
  return h}
ACTS.crePresta=function(b){var x=(PRESTA?PRESTA.prestations:[]).filter(function(p){return p.id===+b.dataset.id})[0];if(!x)return;(CRE.lns=CRE.lns||[]).push({type:"main_oeuvre",libelle:x.nom,quantite:1,prix:String(x.prixCents/100).replace(".",","),presta:true});render()};
document.addEventListener("change",function(e){if(!e.target||e.target.id!=="cr-pr"||!e.target.value)return;var x=(PRESTA?PRESTA.prestations:[]).filter(function(p){return p.id===+e.target.value})[0];delete CREF["cr-pr"];if(x){(CRE.lns=CRE.lns||[]).push({type:"main_oeuvre",libelle:x.nom,quantite:1,prix:String(x.prixCents/100).replace(".",","),presta:true});render()}});
ACTS.creLigne=function(){var l=v("cr-ll");if(!l){alert("Indique le libellé de la ligne.");return}var mh=moHeures(v("cr-lt")==="piece"?"piece":"main_oeuvre",l,v("cr-lq"),v("cr-lp")||"0");(CRE.lns=CRE.lns||[]).push({type:v("cr-lt")==="piece"?"piece":"main_oeuvre",libelle:mh.libelle,quantite:mh.quantite,prix:mh.prix||"0"});["cr-ll","cr-lq","cr-lp","cr-lt"].forEach(function(k){delete CREF[k]});render()};
ACTS.creLnDel=function(b){CRE.lns.splice(+b.dataset.i,1);render()};
ACTS.creMoy=function(b){ACM=b.dataset.m;render()};
ACTS.creAcSolde=function(b){CREF["cr-am"]=b.dataset.v;render()};
ACTS.creAcPlus=function(){var m=pxCents(v("cr-am"));if(m<=0){alert("Indique d'abord le montant payé avec ce moyen.");return}ACS.push({moyen:ACM,cents:m,montant:v("cr-am")});delete CREF["cr-am"];ACM=ACM==="carte"?"especes":"carte";render()};
ACTS.creAcRetire=function(b){ACS.splice(+b.dataset.i,1);render()};
ACTS.creer=function(b){CREF={};ACS=[];CRE={mode:b.dataset.k,q:"",res:null,cli:null,msg:"",busy:false,lns:[]};FICHE=null;TAB="enc";ATSUB="creer";render();setTimeout(function(){var e=document.getElementById("cre-q");if(e)e.focus()},50)};
ACTS.crePanne=function(b){var e=document.getElementById("cr-p");if(!e)return;var t=b.dataset.t,x=e.value.trim();if((", "+x+", ").toLowerCase().indexOf(", "+t.toLowerCase()+", ")>=0||x.toLowerCase()===t.toLowerCase())return;e.value=x?x+", "+t:t;CREF["cr-p"]=e.value;e.focus()};
ACTS.creAnnule=function(){ATSUB="liste";render()};
ACTS.creAutreCli=function(){CRE.cli=null;CRE.res=null;render()};
function creTel(){var q=String(CRE.q||"").trim();return(CRE.res&&!CRE.res.length&&/^[0-9+ .-]{6,}$/.test(q))?q:""}
function creFocusNew(){setTimeout(function(){var e=document.getElementById("cn-pn");if(e)e.focus()},50)}
ACTS.creChercher=function(){CRE.q=v("cre-q");if(!CRE.q)return;api("/search?q="+encodeURIComponent(CRE.q)).then(function(r){CRE.res=r;render();if(!r.length)creFocusNew()}).catch(function(e){CRE.msg=e.message;render()})};
ACTS.creChoisir=function(b){var c0=CRE.res[+b.dataset.i];CRE.cli=c0;CRE.res=null;render();api("/customer?id="+c0.id).then(function(c){if(CRE.cli&&CRE.cli.id===c0.id){CRE.cli.trottinettes=c.trottinettes||[];render()}}).catch(function(){})};
document.addEventListener("keydown",function(e){if(e.key==="Enter"&&e.target&&e.target.id==="cre-q"){e.preventDefault();ACTS.creChercher()}});
document.addEventListener("change",function(e){if(e.target&&e.target.id==="ct-sel"){var n=document.getElementById("ct-new");if(n)n.style.display=e.target.value==="new"?"":"none"}});
async function creRun(payer,rapide){
  if(CRE.busy)return;
  var m=CRE.mode,pn=v("cr-p");
  if(!pn&&rapide)pn="À préciser";
  if(!pn){alert(m==="devis"?"Indique l objet du devis.":"La panne est obligatoire.");return}
  var nbp=pecNb("cr"),abs=document.getElementById("cr-abs"),gar=document.getElementById("cr-gar"),pec=document.getElementById("cr-pec"),sel=document.getElementById("ct-sel");
  if(!CRE.cli&&!v("cn-nm")){alert("Choisis un client ou renseigne au moins le nom du nouveau client.");return}
  var sv0=document.getElementById("cr-sv"),needT=!(sv0&&sv0.checked)&&!(sel&&sel.value!=="new")&&!(CRE.tid&&CRE.cli&&CRE.tcid===CRE.cli.id);
  if(needT&&(!v("ct-m")||!v("ct-mo"))){alert("Indique la marque et le modèle de la trottinette.");return}
  var pays=[],codeP=null;
  if(payer){pays=ACS.map(function(x){return{moyen:x.moyen,montant:x.montant}});if(pxCents(v("cr-am"))>0)pays.push({moyen:ACM,montant:v("cr-am")});if(!pays.length){alert("Indique le montant de l acompte.");return}codeP=await demandeCode("Qui encaisse ?");if(codeP===null)return}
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
    for(var li=0;li<lns.length;li++)await api("/devis/ligne",{repairId:d.id,type:lns[li].type,libelle:lns[li].libelle,quantite:lns[li].quantite,prix:lns[li].prix,variantId:lns[li].variantId||"",sku:lns[li].sku||"",barcode:lns[li].barcode||"",marque:lns[li].marque||""});
    if(payer){try{await api("/reparations/acompte",{mdpCaissier:codeP,repairId:d.id,paiements:pays});ACS=[];bigOk("Acompte encaissé","")}catch(e2){alert("La prise en charge est créée, mais l acompte n a pas été encaissé : "+e2.message+" (tu peux l encaisser sur la fiche).");payer=false}}
    if(CRE.dm){try{await api("/demandes-site/statut",{id:CRE.dm,statut:"devis"});DMS=null}catch(e3){}}
    CRE.busy=false;CRE.tid=0;CREF={};ATSUB="liste";
    await ouvrirFiche(d.id);
    if(m==="prise"&&pec&&pec.checked&&!(abs&&abs.checked)){if(payer)await imprimerPEC(d.id,nbp);else PECPEND={id:d.id,nb:nbp}}
  }catch(e){CRE.busy=false;CRE.msg=e.message;render();alert(e.message)}}
ACTS.creOk=function(){return creRun(false)};ACTS.creRap=function(){return creRun(false,true)};ACTS.crePay=function(){return creRun(true)};
var MARQ_BASE=["Xiaomi","Ninebot","Segway","Dualtron","Minimotors","Kaabo","Inokim","Zero","Vsett","Kuickwheel","Joyor","Cecotec","Navee","Hiboy","Apollo","Emove","Urbanglide","Wattiz","Teverun","Speedway","Aprilia","Pure","Decathlon","Oxelo","Nami","Yadea","Mercane","Ewheel","Eskuta","Bird","Lime","Dott","Autre"];
var MARQ=null,MARQBUSY=false;
function marqLoad(){if(MARQ===null&&!MARQBUSY){MARQBUSY=true;api("/marques").then(function(d){MARQ=(d.marques||[]).map(function(m){return m.marque});MARQBUSY=false;var e=document.getElementById("dl-marques");if(e)e.innerHTML=marqOpts()}).catch(function(){MARQ=[];MARQBUSY=false})}}
function marqOpts(){var seen={},out=[];(MARQ||[]).concat(MARQ_BASE).forEach(function(m){var k=String(m||"").trim().toLowerCase();if(k&&!seen[k]){seen[k]=1;out.push(String(m).trim())}});return out.map(function(m){return"<option value='"+esc(m)+"'>"}).join("")}
function marqDL(){marqLoad();return"<datalist id='dl-marques'>"+marqOpts()+"</datalist>"}
`;
