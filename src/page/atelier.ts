export const ATELIER = `// ---------- Atelier : sous-menu Liste / Planning ----------
var PHC={};
function phImg(id){if(PHC[id])return"<img src='"+PHC[id]+"' data-act='phVoir' data-id='"+id+"' style='width:96px;height:96px;object-fit:cover;border-radius:8px;cursor:pointer;border:1px solid #d3dbd5'>";if(PHC[id]===undefined){PHC[id]="";api("/reparations/photo/lire",{id:id}).then(function(d){PHC[id]="data:"+d.mime+";base64,"+d.data;render()}).catch(function(){PHC[id]=""})}return"<span class='muted'>…</span>"}
function phCompress(f){return new Promise(function(ok,ko){var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){var k=Math.min(1,1400/Math.max(im.width,im.height)),cv=document.createElement("canvas");cv.width=Math.round(im.width*k);cv.height=Math.round(im.height*k);cv.getContext("2d").drawImage(im,0,0,cv.width,cv.height);ok(cv.toDataURL("image/jpeg",0.8).split(",")[1])};im.onerror=function(){ko(new Error("Photo illisible."))};im.src=r.result};r.onerror=function(){ko(new Error("Photo illisible."))};r.readAsDataURL(f)})}
async function phEnvoyer(id,files){for(var i=0;i<files.length;i++){var d=await phCompress(files[i]);await api("/reparations/photo",{id:id,nom:files[i].name||"photo",mime:"image/jpeg",data:d})}}
function phCard(f){return"<div class='card'><div class='step'>📷 État du véhicule</div>"+(f.etat?"<div>"+esc(f.etat)+"</div>":"")+"<div style='display:flex;flex-wrap:wrap;gap:8px;margin:8px 0'>"+(f.photos||[]).map(function(p){return"<span style='position:relative'>"+phImg(p.id)+"<button class='danger' data-act='phDel' data-id='"+p.id+"' data-rep='"+f.id+"' style='position:absolute;top:2px;right:2px;padding:0 6px'>×</button></span>"}).join("")+"</div><label class='sec' style='cursor:pointer;padding:8px 12px;border:1px solid #1c5a34;border-radius:8px;display:inline-block'>＋ Ajouter une photo<input type='file' accept='image/*' multiple style='display:none' id='ph-file-"+f.id+"'></label></div>"}
document.addEventListener("change",function(e){var t=e.target;if(!t||String(t.id).indexOf("ph-file-")!==0||!t.files||!t.files.length)return;var id=+String(t.id).slice(8),fl=Array.prototype.slice.call(t.files);t.value="";phEnvoyer(id,fl).then(function(){return recharger(id)}).catch(function(er){alert(er.message)})});
var RC={};
function recoCard(f){var d=RC[f.id];if(d===undefined){RC[f.id]=null;api("/recos?id="+f.id).then(function(x){RC[f.id]=x;render()}).catch(function(){RC[f.id]={modeles:[],recos:[]};render()});return"<div class='card muted'>Chargement des recommandations…</div>"}
if(!d)return"<div class='card muted'>Chargement des recommandations…</div>";
var h="<div class='card'><div class='step'>💡 Recommandations du technicien</div><div class='muted'>Conseils donnés au client (ils restent dans sa fiche). Clique un badge pour l ajouter.</div><div style='display:flex;flex-wrap:wrap;gap:6px;margin:8px 0'>"+d.modeles.map(function(m){return"<button class='sec' data-act='recoAdd' data-rep='"+f.id+"' data-m='"+m.id+"'>"+esc(m.badge)+"</button>"}).join("")+"<button class='link' data-act='recoModele'>＋ Nouveau badge</button></div>";
d.recos.forEach(function(r){h+="<div style='border-left:4px solid #e69a00;background:#fff8ec;padding:8px 10px;margin:6px 0'><b>"+esc(r.badge)+"</b> <span class='muted'>"+esc(day(r.creeLe))+(r.par?" · "+esc(r.par):"")+"</span><div style='white-space:pre-wrap;margin:4px 0'>"+esc(r.message)+"</div>"+(r.envoyeLe?"<span class='muted'>✉️ Envoyé au client le "+esc(day(r.envoyeLe))+"</span>":"<button class='sec' data-act='recoSend' data-id='"+r.id+"' data-rep='"+f.id+"'>✉️ Envoyer au client par e-mail</button>")+" <button class='link' data-act='recoDel' data-id='"+r.id+"' data-rep='"+f.id+"'>Retirer</button></div>"});
return h+"</div>"}
function rdvDate(r){if(r.enMagasin!==false)return null;var t=null;if(r.debut)t=new Date(r.debut);else{var m=String(r.rdvSouhaite||"").match(/\\d{4}-\\d{2}-\\d{2}/);if(m)t=new Date(m[0]+"T23:59:00")}return t}
function rdvInfo(r){if(r.enMagasin!==false)return"";var t=rdvDate(r),now=Date.now();
  if(t){var txt=t.toLocaleDateString("fr-FR",{weekday:"short",day:"numeric",month:"short",timeZone:"Europe/Paris"})+(r.debut?" à "+t.toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit",timeZone:"Europe/Paris"}):"");
    var j=Math.floor((now-t.getTime())/86400000);
    if(t.getTime()<now)return"<div style='color:#c0392b;font-weight:700;font-size:13px'>⏰ RDV du "+esc(txt)+" dépassé"+(j>0?" de "+j+" j":"")+" : pas venu ? Rappelle le client ou annule.</div>";
    return"<div style='color:#1e8449;font-weight:700;font-size:13px'>📅 RDV : "+esc(txt)+"</div>"}
  var c=r.creeLe?Math.floor((now-new Date(r.creeLe).getTime())/86400000):0;
  return"<div style='color:#b45309;font-weight:700;font-size:13px'>⚠ Aucune date de RDV"+(c>0?" (créé il y a "+c+" j)":"")+" : menu « Plus » de la fiche, « Changer le rendez-vous du client ».</div>"}
function rdvTri(a,b){var x=rdvDate(a),y=rdvDate(b);return(x?x.getTime():9e15)-(y?y.getTime():9e15)}
function rancie(r){if(r.enMagasin===false||!r.majLe||["reçu","diagnostic","à faire","en réparation"].indexOf(r.statut)<0)return"";var j=Math.floor((Date.now()-new Date(r.majLe).getTime())/86400000);if(j<3)return"";return"<div style='color:#b45309;font-size:12px;font-weight:600'>💡 Rien de fait depuis "+j+" jours : "+(r.statut==="diagnostic"?"finir le diagnostic ou envoyer le devis ?":"avancer la réparation, ou prévenir le client ?")+"</div>"}
function subHtml(){
  function tb(k,l){return"<button class='"+(ATSUB===k?"":"sec")+"' data-act='subEnc' data-sub='"+k+"'>"+l+"</button>"}
  return "<div class='sub atsub'><h1 class='atti'>Atelier</h1><div class='atabs'>"+tb("liste","Liste")+tb("planning","Planning")+tb("devis","Devis")+tb("depot","Dépôt-vente")+"</div><span class='spacer'></span><button class='sec' data-act='dvNouveau'>+ Devis</button><button data-act='creer' data-k='prise'>+ Prise en charge</button></div>"}
function vEnc(){
  if(ATSUB==="planning"){
    if(!PJOUR)PJOUR=aujourdhui();
    if(MAG=="Rouen"||MAG=="Amiens"){if(PMAG!==MAG){PMAG=MAG;PSEL=null;PPEND=null;PTECH=""}}else if(!PMAG)PMAG=magDefaut();
    app.innerHTML=subHtml()+"<div id='pl'>Chargement…</div>";
    loadPlan();
    return}
  if(ATSUB==="creer"){vCreer();return}
  if(ATSUB==="devis"){vDevis();return}
  if(ATSUB==="depot"){vDepot();return}
  if(SVF){vSavFiche();return}
  if(FICHE){vFiche();return}
  app.innerHTML=subHtml()+"<div id='vues' class='vues'></div><div id='liste'>Chargement…</div>";
  loadEnc()}
var VUES=[["tout","Tout"],["rdv","Rendez-vous"],["afaire","À faire"],["diag","🔍 Diagnostic"],["repday","⚡ Repday"],["attente","En attente de validation"],["valide","✅ Devis validé"],["acommander","🛒 À commander"],["commande","En attente de pièce"],["pretes","Prêtes"],["garantie","🛡 Demandes de garantie"],["pieces","🛠 Pièces garantie"]];
function vuesHtml(cpt){
  return VUES.map(function(x){return"<button class='v-"+x[0]+(VUE===x[0]?" on":"")+"' data-act='vue' data-vue='"+x[0]+"'>"+x[1]+"<b>"+(x[0]==="pieces"?(SAV?SAV.length:0):(cpt?cpt[x[0]=="rdv"?"rdv":x[0]]:0))+"</b></button>"}).join("")}
function stLib(s){return s==="en attente de pièce"?"🛒 à commander":s==="en commande"?"en attente de pièce":s}
function stDepart(id){return"<div class='muted' style='margin-top:8px'>Statut de départ</div><select id='"+id+"'><option value='à faire'>✅ À faire</option><option value='diagnostic'>🔍 Diagnostic</option><option value='en attente de pièce'>🛒 À commander</option></select>"}
function echIso(d){return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2)}
function echFr(iso){var p=iso.split("-");var d=new Date(+p[0],+p[1]-1,+p[2]);return["dim.","lun.","mar.","mer.","jeu.","ven.","sam."][d.getDay()]+" "+p[2]+"/"+p[1]}
function echOpts(cur){
  var t=new Date(),add=function(n){var x=new Date(t.getFullYear(),t.getMonth(),t.getDate()+n);return echIso(x)};
  var dow=t.getDay(),toFri=(5-dow+7)%7,toMon=((8-dow)%7)||7;
  var L=[["","📅 Pas d'échéance"],[add(0),"⚡ Repday : aujourd'hui"],[add(1),"Demain · "+echFr(add(1))],[add(3),"Dans 3 jours · "+echFr(add(3))]];
  if(toFri>3)L.push([add(toFri),"Cette semaine · "+echFr(add(toFri))]);
  L.push([add(toMon),"Semaine prochaine · "+echFr(add(toMon))]);
  if(cur&&!L.some(function(x){return x[0]===cur}))L.push([cur,"Prévue le "+echFr(cur)]);
  return L.map(function(x){return"<option value='"+x[0]+"'"+(x[0]===cur?" selected":"")+">"+x[1]+"</option>"}).join("")}
function echSelect(id,cur){return"<select id='"+id+"' data-ech='1'>"+echOpts(cur||"")+"</select>"}
document.addEventListener("change",function(e){var t=e.target;if(!t||!t.dataset||!t.dataset.ech)return;
  if(t.id==="cr-ech"||t.id==="ech"){var cb=document.getElementById(t.id==="ech"?"rep":"cr-rep");if(cb&&t.value===echIso(new Date()))cb.checked=true;if(t.id==="cr-ech"&&typeof CREF!=="undefined"&&cb)CREF["cr-rep"]=cb.checked;return}
  if(t.id==="fich-ech"&&FICHE)api("/reparations/echeance",{id:FICHE.id,date:t.value}).then(function(){return recharger(FICHE.id)}).catch(function(er){alert(er.message)})});
var AFE=["reçu","diagnostic","à faire","en réparation"];
function colOf(r){if(r.enMagasin===false)return"rdv";if(r.statut==="en commande")return"cmd";if(r.statut==="en attente de pièce")return r.aCommander?"acmd":"cmd";if(r.statut==="prêt")return"pret";if(r.sousGarantie===true)return"gar";if(AFE.indexOf(r.statut)>=0)return r.repday===true?"rd":(r.statut==="diagnostic"?"dg":"af");return""}
async function loadEnc(){
  var el=document.getElementById("liste");if(!el)return;var d;
  try{d=await api("/reparations?vue="+encodeURIComponent(VUE==="pieces"?"tout":VUE));try{SAV=(await api("/sav/dossiers")).dossiers}catch(e2){}}catch(e){el.innerHTML="<div class='card'>"+esc(e.message)+"</div>";return}
  LST=d;
  var vu=document.getElementById("vues");if(vu)vu.innerHTML=vuesHtml(d.compteurs);
  if(VUE==="pieces"){el.innerHTML=(SAV&&SAV.length?blocGaranties(true):"<div class='card'>Aucune pièce sous garantie en cours. Pour en ouvrir une : fiche client > Achats > ouvre le ticket > « 🛠 Garantie pièce ».</div>");return}
  var l=d.reparations.slice().sort(function(a,b){return(b.express?1:0)-(a.express?1:0)||(a.enMagasin===false&&b.enMagasin===false?rdvTri(a,b):0)});
  if(!l.length){el.innerHTML="<div class='card'>Aucune réparation dans cette vue.</div>";return}
  var card=function(r){
    var cls="tk"+(r.express?" ex":"")+({rdv:" abs",acmd:" acmd",cmd:" cmd",pret:" pret",gar:" gar",rd:" rp",rp:" rp",dg:" dg",af:" af"}[colOf(r)]||"");
    return"<button class='"+cls+"' data-act='ouvrirFiche' data-id='"+r.id+"'><div class='l1'><span>"+(r.express?"<b style='color:#c0392b;font-size:20px' title='Express : à faire en priorité'>⚡</b> ":"")+"<b>"+pcn(r.id)+"</b> · "+esc(r.client)+"</span><span class='tag'>"+esc(r.aCommander?"🛒 À commander":(r.devisAccepte||VUE==="valide")?"✅ Devis validé · à classer":stLib(r.statut))+"</span></div>"+rancie(r)+rdvInfo(r)
      +"<div>"+esc(r.trottinette)+"</div><div class='muted'>"+esc(r.panne)+"</div>"
      +"<div class='muted'>"+(r.volee?"<span class='tag warn'>🚨 VOLÉE</span> ":"")+(r.express?"<span class='tag rd'>⚡ EXPRESS : priorité</span> ":"")+(r.repday?"<span class='tag rp'>⚡ Repday</span> ":"")+(r.garantieCollecte&&r.sousGarantie?"<span class='tag warn'>🚚 Fournisseur doit la récupérer</span> ":"")+(r.echeance?"<span class='tag'>📅 "+esc(echFr(r.echeance))+"</span> ":"")+(r.boite?"<span class='tag'>📦 "+esc(r.boite)+"</span> ":"")+(r.pieceAValider?"<span class='tag warn'>📦 Pièce arrivée : à valider</span> ":"")+(r.pieceArrivee?"<span class='tag warn'>Pièce arrivée : prévenir</span> ":"")+(r.source==="web"?"<span class='tag ok'>Demande en ligne</span> ":"")+(r.rdvStatut==="attente"?"<span class='tag warn'>RDV à valider</span> ":"")+(r.enMagasin===false?"<span class='tag warn'>Pas en magasin</span> ":"")+(r.sousGarantie?"<span class='tag gar'>Demande de garantie</span> ":"")+(r.abandonnee?"<span class='tag warn'>Abandonnée</span> ":(r.garde&&r.garde.fraisCents>0?"<span class='tag warn'>Gardiennage "+eur(r.garde.fraisCents)+"</span> ":(r.garde&&r.garde.jours>=4?"<span class='tag warn'>Prête depuis "+r.garde.jours+" j</span> ":"")))+"Dépôt "+esc(day(r.dateDepot))+"</div></button>"};
  if(VUE==="tout"){
    var kc=function(r){if(r.enMagasin===false)return"rdv";if(r.statut==="prêt")return"pr";if(r.statut==="en commande"||r.statut==="en attente de pièce")return"ap";if(AFE.indexOf(r.statut)<0)return"";if(r.repday===true)return"rp";return r.statut==="diagnostic"?"dg":"af"};var cols=[["Rendez-vous","rdv"],["Diagnostic","dg"],["À faire","af"],["Repday","rp"],["Attente pièce","ap"],["Prêtes","pr"]];
    el.innerHTML="<div class='kan'>"+cols.map(function(c){var x=l.filter(function(r){return kc(r)===c[1]});return"<div class='kcol'><div class='khead k-"+c[1]+"'>"+c[0]+" <b>"+x.length+"</b></div>"+(x.length?x.map(card).join(""):"<div class='muted kvide'>Aucune</div>")+"</div>"}).join("")+"</div>";return}
  el.innerHTML="<div class='grid'>"+l.map(card).join("")+"</div>"}

// ---------- Fiche d'une réparation : clic sur le ticket ----------
async function ouvrirFiche(id){ACS=[];
  try{FICHE=await api("/reparation?id="+id)}catch(e){alert(e.message);return}
  SVF=null;TAB="enc";ATSUB="liste";CUR=null;render()}
var DVENV={id:0,list:null,msg:""};
function dvEnvHtml(f){
  if(DVENV.id!==f.id){var rid=f.id;DVENV={id:rid,list:null,msg:(DVENV.id===0?DVENV.msg:"")};api("/devis/envois?repairId="+rid).then(function(l){if(DVENV.id===rid){DVENV.list=l;render()}}).catch(function(){})}
  var h=DVENV.msg?"<div class='muted'><b>"+esc(DVENV.msg)+"</b></div>":"";
  var L=DVENV.id===f.id&&DVENV.list||[];
  var libs={envoye:"Envoyé, en attente de réponse",accepte:"Accepté par le client",refuse:"Refusé par le client",expire:"Lien expiré",remplace:"Remplacé par un devis plus récent"};
  L.slice(0,3).forEach(function(e,i){
    var d=new Date(e.envoyeLe).toLocaleDateString("fr-FR");
    h+="<div class='muted'>Devis du "+d+" ("+eur(e.totalCents)+") : <b>"+(libs[e.statut]||esc(e.statut))+"</b>"+(e.commentaire?" · « "+esc(e.commentaire)+" »":"")+(e.relanceLe?" · relancé":"")
      +(i===0&&(e.statut==="envoye"||e.statut==="accepte")?" <button class='sec' data-act='dvCopier' data-url='"+esc(e.url)+"'>Copier le lien</button>":"")+"</div>"});
  return h}
// Sous chaque pièce, toujours visibles : À commander (ou l'état de la commande) et Déjà retirée.
function ligneActions(l){if(l.type!=="piece"||/^Livraison à domicile/i.test(l.libelle))return"";
  var st="min-height:0;padding:3px 10px;font-size:12px;margin:0";
  return"<div style='display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:5px 0'>"
    +(l.commande?"<span class='tag "+(l.commande==="recue"?"ok":"warn")+"'>"+({panier:"🛒 À commander",commandee:"Commandée",recue:"Reçue"}[l.commande]||"")+"</span>":"<button class='sec' data-act='aCommander' data-id='"+l.id+"' style='"+st+"'>🛒 À commander</button>")
    +"<button class='"+(l.retire?"":"sec")+"' data-act='retirePiece' data-id='"+l.id+"' data-v='"+(l.retire?0:1)+"' style='"+st+"'>✅ "+(l.retire?"Retirée ✓":"Déjà retirée")+"</button></div>"}
// Ajout au devis : en haut de la colonne de gauche, pour voir les lignes arriver à droite.
function ajoutHtml(f){
  var ajout=prestaBox(f)+"<div class='step' style='margin-top:10px'>Ajouter une ligne</div><div class='muted'>Une pièce du catalogue turnshop.fr ? Cherche-la ici :</div>"+prodBox("devis")+"<div class='step' style='margin-top:10px'>📦 Commande séparée (le client repart avec, ex : gants)</div><div class='muted'>Cherche le produit : il est commandé tout de suite et arrive dans le bloc Client, sans toucher à la réparation.</div>"+prodBox("sep")+"<div class='dl'>"
    +"<select id='lt' class='t'><option value='main_oeuvre'>Main-d'œuvre</option><option value='piece'>Pièce détachée</option></select>"
    +"<input id='ll' class='lb' placeholder='Ex : changement de pneu / pneu 10x3 CST'>"
    +"<input id='lq' class='q' inputmode='decimal' value='1' title='Main-d œuvre : tu peux mettre des heures (1,5 ; 1,25…) = quantité x taux'><input id='lp' class='p' placeholder='Prix € (taux horaire)'>"
    +"<button data-act='addLigne' data-id='"+f.id+"'>Ajouter</button></div>";
  return"<div class='card fxajout'><div class='fxh2'><b>Ajouter une pièce ou une prestation</b></div><div>"+ajout+"</div></div>"}
function devisHtml(f){
  var d=f.devis,mo=d.lignes.filter(function(l){return l.type==="main_oeuvre"}),pi=d.lignes.filter(function(l){return l.type==="piece"});
  function table(titre,lignes){
    if(!lignes.length)return"<div class='muted'>"+titre+" : aucune ligne.</div>";
    return"<div class='step'>"+titre+"</div><table><tr><th>Libellé</th><th class='n'>Qté</th><th class='n'>Prix</th><th class='n'>Total</th></tr>"
      +lignes.map(function(l){return"<tr><td>"+esc(l.libelle)+((l.barcode||l.sku)?"<div class='muted' style='font-size:12px'>"+(l.barcode?"EAN "+esc(l.barcode):"")+(l.barcode&&l.sku?" · ":"")+(l.sku?"sku "+esc(l.sku):"")+"</div>":"")+(l.prixManuel?" <span class='tag warn'>Prix manuel</span>":"")+(l.origineCents!=null?" <span class='tag ok'>Remise -"+eur(l.origineCents-l.prixCents)+" <button class='link' data-act='remAnnule' data-id='"+l.id+"' style='color:#b00020;font-weight:700;min-height:0;padding:0 4px'>✕ annuler</button></span>":"")+ligneActions(l)+"<details class='dvmore'><summary title='Actions de la ligne'>⋯</summary><div class='dvact'>"+(l.type==="main_oeuvre"&&/\\((avant|arrière)\\)$/.test(l.libelle)?"<button class='sec' data-act='avArSwap' data-id='"+l.id+"' title='Changer le côté de cette prestation'>🔄 Passer "+(/\\(avant\\)$/.test(l.libelle)?"à l'arrière":"à l'avant")+"</button>":"")+(l.retire?"":"")+(l.type==="piece"&&!/^Livraison à domicile/i.test(l.libelle)?"<button class='"+(l.remiseClient?"":"sec")+"' data-act='remCli' data-id='"+l.id+"' data-v='"+(l.remiseClient?0:1)+"' title='La pièce apparaîtra dans le bloc Client à son arrivée'>📦 "+(l.remiseClient?"Client ✓":"Client")+"</button> ":"")+(l.type==="piece"&&!/^Livraison à domicile/i.test(l.libelle)?"<button class='sec' data-act='jumOpen' data-id='"+l.id+"'>🔗 Réf.</button> ":"")+"<button class='sec' data-act='lgType' data-id='"+l.id+"' data-t='"+(l.type==="piece"?"main_oeuvre":"piece")+"'>🔄 Classer en "+(l.type==="piece"?"main-d'œuvre":"pièce")+"</button> "+"<button class='sec' data-act='lgRename' data-id='"+l.id+"' data-t='"+esc(l.libelle)+"'>✏ Titre</button> "+(l.type==="piece"&&l.commande==="recue"?"<button class='"+(l.boite?"":"sec")+"' data-act='lgCase' data-id='"+l.id+"' data-b='"+esc(l.boite||"")+"'>📦 "+(l.boite?"Casier "+esc(l.boite):"Casier")+"</button> ":"")+"<button class='link' data-act='delLigne' data-id='"+l.id+"'>Retirer</button></div></details></td><td class='n' style='white-space:nowrap'><button class='sec' data-act='lgQte' data-id='"+l.id+"' data-q='"+(l.quantite-1)+"' style='padding:2px 8px'>−</button> <input class='lgq' data-lid='"+l.id+"' value='"+l.quantite+"' inputmode='numeric' style='width:44px;text-align:center'> <button class='sec' data-act='lgQte' data-id='"+l.id+"' data-q='"+(l.quantite+1)+"' style='padding:2px 8px'>+</button></td><td class='n'><input class='lgp' data-lid='"+l.id+"' value='"+(l.prixCents/100).toFixed(2).replace(".",",")+"' inputmode='decimal' style='width:76px;text-align:right'> €<div style='margin-top:4px;white-space:nowrap'>"+(l.origineCents!=null?"<span class='muted' style='text-decoration:line-through'>"+eur(l.origineCents)+"</span> ":"")+"<input class='lgr' data-lid='"+l.id+"' placeholder='% ou € de remise' title='Remise sur cette ligne : 10% ou 5 (€). Vide = enlever.' style='width:112px;font-size:12px;padding:3px'></div></td><td class='n'>"+eur(l.quantite*l.prixCents)+"</td></tr>"+(l.type==="piece"&&JUM===l.id?"<tr><td colspan='4'><div class='muted'>Cherche ou scanne la référence réellement montée : elle sera reliée au même produit maître.</div>"+prodBox("jum"+l.id)+"</td></tr>":"")}).join("")+"</table>"}
  return"<div class='devis devis2 fxdv'><div class='dv-d'>"+table("Pièces",pi)+table("Main-d'œuvre",mo)
    +(d.remiseMultiCents?"<div class='muted'>Remise totale : -"+eur(d.remiseMultiCents)+"</div>":"")
    +"<div class='tot'>Total du devis : "+eur(d.netCents==null?d.totalCents:d.netCents)+"</div>"
    +upsFicheHtml(f)+payRecap(f)+ficheEncaisser(f)+"<div class='actions'>"+((f.acompte&&!f.acompte.facture&&(f.acompte.verseCents-(f.acompte.rembourseCents||0))>0&&estResp())?"<button class='danger' data-act='rembPop' data-m='acompte' data-id='"+f.id+"'>↩ Rembourser le client</button>":"")+(d.lignes.length?(f.acompte&&f.acompte.facture?"<button data-act='voirFacture' data-id='"+f.acompte.facture.id+"'>🧾 Voir / imprimer la facture "+esc(f.acompte.facture.numero||"")+"</button>":"")+"<button class='sec' data-act='dvEnvoyer' data-id='"+f.id+"'>📧 Envoyer le devis au client</button>":"")+"</div>"
    +dvEnvHtml(f)+"</div></div>"}
var PRFAM=[["Freins","#c0392b","#fbeceb"],["Pneus et roues","#2471a3","#eaf2fa"],["Électrique","#d68910","#fdf3e1"],["Mécanique","#7d3c98","#f4ecf7"],["Entretien et divers","#1e8449","#e9f5ee"]];
function prFam(n){n=(n||"").toLowerCase();var i=4;
  if(/frein|plaquette|disque|purge|levier/.test(n))i=0;
  else if(/pneu|chambre|valve|roulement|roue/.test(n))i=1;
  else if(/batterie|data|moteur|contr|gâchette|gachette|éclairage|eclairage|led/.test(n))i=2;
  else if(/colonne|garde-boue|boue/.test(n))i=3;
  return i}
var PRPOP=null;
document.addEventListener('input',function(e){if(e.target&&e.target.id==='pr-q')prFiltre(e.target.value)});
function prPopHtml(l){
  var n=Object.keys(PRPOP.sel).length;
  return"<div class='prpop' data-act='prFond'><div class='prbox'><div class='step'>Toutes les prestations</div><input id='pr-q' placeholder='Rechercher une prestation…' autocomplete='off'><div class='prlist'>"
    +PRFAM.map(function(F,fi){var L=l.filter(function(x){return prFam(x.nom)===fi});if(!L.length)return"";
      return"<div class='prfam' style='color:"+F[1]+";border-color:"+F[1]+"'>"+F[0]+"</div>"+L.map(function(x){var on=PRPOP.sel[x.id];return"<button class='prrow"+(on?" on":"")+"' style='border:3px solid "+F[1]+";"+(on?"background:"+F[1]+";color:#fff":"background:"+F[2])+"' data-act='prTog' data-id='"+x.id+"' data-n='"+esc((x.nom+" "+(x.raccourci||"")).toLowerCase())+"' data-r='"+esc(x.raccourci||"")+"' data-f='"+fi+"'><span>"+(on?"✓ ":"")+esc(x.nom)+"</span>"+(x.raccourci?"<b class='prcode'>"+esc(x.raccourci)+"</b>":"")+"<span class='muted'>"+eur(x.prixCents)+(x.avecPiece?" + "+esc(x.pieceAide||"pièce"):"")+"</span></button>"}).join("")}).join("")
    +"</div><div class='actions'><button data-act='prAjoute'"+(n?"":" disabled")+">Ajouter la sélection ("+n+")</button><button class='sec' data-act='prFerme'>Fermer</button></div></div></div>"}
function prestaBox(f){
  prestaLoad();
  var l=(PRESTA?PRESTA.prestations:[]).filter(function(x){return x.actif});
  var h="<div class='step' style='margin-top:10px'>Prestations</div>";
  if(!l.length)h+="<div class='muted'>Aucune prestation. Un admin peut en créer dans ⚙ Paramètres.</div>";
  else h+="<div class='presta'>"+l.slice().sort(function(a,b){return (b.usage||0)-(a.usage||0)}).slice(0,8).map(function(x){var F=PRFAM[prFam(x.nom)];return"<button class='sec' style='border-left:5px solid "+F[1]+";background:"+F[2]+"' data-act='addPresta' data-id='"+x.id+"'><b>"+esc(x.nom)+"</b>"+(x.raccourci?"<b class='prcode'>"+esc(x.raccourci)+"</b>":"")+"<br><span class='muted'>"+eur(x.prixCents)+(x.avecPiece?" + "+esc(x.pieceAide||"pièce"):"")+"</span></button>"}).join("")+"</div>"+(l.length>8?"<button class='sec' data-act='prPop' style='margin:4px 0'>Voir toutes les prestations ("+l.length+")</button>":"");
  if(PRPOP)h+=prPopHtml(l);
  if(PRESTA&&PRESTA.multi&&PRESTA.multi.remiseCents)h+="<div class='muted'>"+PRESTA.multi.seuil+" prestations ou plus : -"+eur(PRESTA.multi.remiseCents)+" (sans offre cumulée)</div>";
  var xo=DEVOPT?(PRESTA?PRESTA.prestations:[]).filter(function(p){return p.id===DEVOPT})[0]:null;
  if(xo&&(xo.options||[]).length)h+="<div class='step' style='margin-top:10px'>Options pour "+esc(xo.nom)+"</div><div class='presta'>"+xo.options.map(function(o){return"<button class='sec' data-act='addOpt' data-pid='"+xo.id+"' data-id='"+o.id+"'><b>"+esc(o.nom)+"</b><br><span class='muted'>+"+eur(o.prixCents)+"</span></button>"}).join("")+"</div>";
  if(DEVHINT)h+="<div class='card avbox'><b>"+esc(DEVHINT)+"</b></div>";
  return h}
var FXADD=false;
function fxPay(f){var P=payInfo(f);if(P.a.facture)return["Facturé"+(P.a.facture.numero?" "+P.a.facture.numero:""),"ok"];if(P.tot>0&&P.due<=0)return P.due<0?["Trop perçu : à rembourser","warn"]:["Payé en totalité","ok"];if(P.net>0)return["Acompte "+eur(P.net)+" · reste "+eur(P.due),"warn"];return P.tot>0?["Rien de payé","neutre"]:["Devis vide","neutre"]}
function fxSteps(f){
  var S=[["reçu","Reçu"],["diagnostic","Diagnostic"],["devis envoyé","Devis envoyé"],["à faire","À faire"],["en réparation","En réparation"],["prêt","Prêt"],["récupéré","Récupéré"]];
  var piece=f.statut==="en commande"||f.statut==="en attente de pièce";
  var cur=-1;S.forEach(function(s,i){if(s[0]===f.statut)cur=i});if(piece)cur=2;
  var h="<div class='fxsteps'>"+S.map(function(s,i){
    var cls=(i<cur||(piece&&i===2)?"fait":"")+(i===cur&&!piece?" cur":"");
    var lab="<i></i><span>"+s[1]+"</span>";
    if(s[0]==="reçu"||s[0]==="devis envoyé")return"<div class='fxst "+cls+"' title='"+(s[0]==="devis envoyé"?"Se met tout seul quand le devis est envoyé au client":"")+"'>"+lab+"</div>";
    return"<button class='fxst "+cls+"' data-act='setStatut' data-id='"+f.id+"' data-s='"+esc(s[0])+"'>"+lab+"</button>"}).join("")+"</div>";
  var nx=null;
  if(f.statut==="reçu")nx=["setStatut","diagnostic","Étape suivante : Diagnostic"];
  else if(f.statut==="diagnostic")nx=(f.devis.lignes||[]).length?["dvEnvoyer","","Étape suivante : envoyer le devis"]:["setStatut","à faire","Étape suivante : À faire"];
  else if(f.statut==="devis envoyé"||piece)nx=["setStatut","à faire",piece?"Pièces reçues : passer en À faire":"Devis validé : passer en À faire"];
  else if(f.statut==="à faire")nx=["setStatut","en réparation","Étape suivante : En réparation"];
  else if(f.statut==="en réparation")nx=["setStatut","prêt","Étape suivante : Prête"];
  else if(f.statut==="prêt")nx=["setStatut","récupéré","Étape suivante : Récupérée"];
  h+="<div class='fxnext'>"+(nx?"<button data-act='"+nx[0]+"' data-id='"+f.id+"'"+(nx[1]?" data-s='"+esc(nx[1])+"'":"")+">"+esc(nx[2])+"</button>":"<span class='tag ok'>Terminée</span>")
    +"<span class='muted'>Pièces :</span>"+[["en attente de pièce","À commander"],["en commande","En attente de pièce"]].map(function(p){var on=f.statut===p[0];return"<button class='fxchip"+(on?" on":"")+"' data-act='setStatut' data-id='"+f.id+"' data-s='"+esc(on?"à faire":p[0])+"' title='"+(on?"Pièces reçues : repasser en À faire":"")+"'>"+p[1]+"</button>"}).join("")+"</div>";
  return h}
// ---------- Fiche : « À faire sur la trottinette » (pour les techniciens, sans prix) ----------
var AFMOTS=["pneu","chambre","valve","disque","plaquette","frein","étrier","etrier","levier","câble","cable","batterie","chargeur","moteur","contrôleur","controleur","gâchette","gachette","accélérateur","accelerateur","écran","ecran","display","roulement","roue","jante","garde-boue","colonne","guidon","potence","feu","éclairage","eclairage","led","phare","suspension","amortisseur","béquille","bequille","klaxon","connecteur","faisceau","fourche","pédale","pedale","deck","plateau","axe","poignée","poignee"];
function afMots(t){t=(t||"").toLowerCase();return AFMOTS.filter(function(m){return t.indexOf(m)>=0}).map(function(m){return m.replace(/s$/,"")})}
function afEtat(l){
  if(l.commande==="panier")return["À commander","afko"];
  if(l.commande==="commandee")return["Commandée","afwait"];
  if(l.commande==="recue")return["Reçue"+(l.boite?" · casier "+l.boite:""),"afok"];
  if(l.retire)return["Déjà retirée","afok"];
  return["En stock","afok"]}
function afPiece(l){var e=afEtat(l);return"<div class='afp'><b>"+(l.quantite||1)+" ×</b><span class='afn'>"+esc(l.libelle)+"</span><span class='aft "+e[1]+"'>"+esc(e[0])+"</span></div>"}
function aFaireHtml(f){
  var L=(f.devis&&f.devis.lignes)||[],mo=L.filter(function(l){return l.type==="main_oeuvre"}),pi=L.filter(function(l){return l.type==="piece"&&!/^Livraison à domicile/i.test(l.libelle)});
  var pris={},h="<div class='card afaire'><div class='fxh2'><b>À faire sur la trottinette</b><span class='muted'>"+(mo.length?mo.length+(mo.length>1?" tâches":" tâche"):"")+"</span></div>";
  if(f.panne)h+="<div class='afdit'><span>Le client dit</span><div>« "+esc(f.panne)+" »</div></div>";
  if(!mo.length&&!pi.length)h+="<div class='muted'>Rien au devis pour l'instant : ajoute les prestations et les pièces juste au-dessus.</div>";
  mo.forEach(function(m){var mm=afMots(m.libelle),sous=pi.filter(function(p){if(pris[p.id])return false;var pm=afMots(p.libelle);return pm.some(function(x){return mm.indexOf(x)>=0})});
    sous.forEach(function(p){pris[p.id]=1});
    h+="<div class='aftache'><div class='aftt'>"+esc(m.libelle)+(m.quantite>1?" <span class='muted'>(× "+String(m.quantite).replace(".",",")+")</span>":"")+"</div>"+sous.map(afPiece).join("")+"</div>"});
  if(pi.length)h+="<div class='afpieces'><div class='afsec'>Pièces à utiliser</div>"+pi.map(afPiece).join("")+"</div>";
  return h+"</div>"}
function vFiche(){
  var f=FICHE,P=payInfo(f),pay=fxPay(f);
  var plus=[];
  plus.push("<button class='"+(f.sousGarantie?"on":"")+"' data-act='setGarantie' data-id='"+f.id+"' data-v='"+(f.sousGarantie?0:1)+"'>"+(f.sousGarantie?"Demande de garantie ✓ (retirer)":"🛡 Demande de garantie (crée le ticket SAV)")+"</button>");
  if(f.statut!=="récupéré")plus.push("<button data-act='depDepuisPC' data-id='"+f.id+"'>Mettre en dépôt-vente</button>");
  if(f.statut!=="récupéré"&&(f.devis.lignes||[]).some(function(l){return l.type==="piece"}))plus.push("<button data-act='archPec' data-id='"+f.id+"'>Juste une commande client : sortir de l'atelier</button>");
  if(f.enMagasin!==false&&(f.statut==="diagnostic"||f.statut==="reçu"||f.statut==="à faire"))plus.push("<button data-act='pasArrivee' data-id='"+f.id+"'>Trottinette pas laissée : sortir du diagnostic</button>");
  plus.push("<button data-act='rdvPop' data-id='"+f.id+"'>Changer le rendez-vous du client</button>");
  if(f.statut!=="récupéré")plus.push("<button data-act='pecArchive' data-id='"+f.id+"'>📦 Archiver</button>");
  if(estResp())plus.push("<button class='rouge' data-act='supprFiche' data-id='"+f.id+"'>Supprimer la prise en charge</button>");
  var h=subHtml()+"<div class='fx'>"
    +"<div class='card fxh'><div class='fxh1'><div class='fxid'><button class='link fxback' data-act='fermerFiche'>← Atelier</button>"
    +"<div class='fxt'>"+(f.express?"<span class='fxexp'>EXPRESS</span> ":"")+pcn(f.id)+" · "+esc(f.client)+"</div>"
    +"<div class='fxs'>"+(f.phone?"<a href='tel:"+esc(f.phone)+"'>"+esc(f.phone)+"</a> · ":"")+"<button class='link' data-act='pOpenCli' data-cid='"+f.customerId+"'>Profil client</button></div>"
    +"<div class='fxs'><b>"+esc(f.trottinette)+"</b> · déposée le "+esc(day(f.dateDepot))+(f.boite?" · casier "+esc(f.boite):"")+(f.sousGarantie?" · <span class='tag'>Demande de garantie</span>":"")+"</div></div>"
    +"<div class='fxtot'><span>Total du devis</span><b>"+(P.tot>0?eur(P.tot):"—")+"</b><span class='tag "+pay[1]+"'>"+esc(pay[0])+"</span></div></div>"
    +"<div class='fxbtns'><button class='sec' data-act='plcOpen' data-id='"+f.id+"'>📅 Planifier"+(f.echeance?" · "+esc(echFr(f.echeance)):"")+"</button>"
    +"<details class='fxmenu'><summary class='fxsum'>Imprimer ▾</summary><div class='fxpop'><div class='fxpecp'><button data-act='pecPrint' data-id='"+f.id+"'>Ticket de prise en charge</button>"+pecNbSelect(f.id)+"</div><button data-act='docPrint' data-mode='devis' data-id='"+f.id+"'>Ticket devis</button><button data-act='docPrint' data-mode='facture' data-id='"+f.id+"'>Ticket facture</button></div></details>"
    +"<details class='fxmenu fxr'><summary class='fxsum fxghost'>Plus ▾</summary><div class='fxpop'>"+plus.join("")+"</div></details></div>"
    +fxSteps(f)+"</div>"
    +(f.sousGarantie?"<div class='fxalert fxsav'>🛡 Demande de garantie : tout se gère sur le ticket SAV (diagnostic, vérification, grossiste, factures, messages au client). <button class='link' data-act='svuDePec' data-id='"+f.id+"'>Ouvrir le ticket SAV →</button></div>":"")
    +(P.tot>0&&P.due<=0&&!P.a.facture&&(f.statut==="reçu"||f.statut==="diagnostic")?"<div class='fxalert'>Déjà payée mais toujours en « "+esc(f.statut)+" » : pense à avancer la réparation.</div>":"")
    +(f.pieceArrivee?"<div class='card avbox'><b>Pièce arrivée : prévenir le client</b><div class='muted'>"+esc(f.phone||"")+" "+esc(f.email||"")+"</div><div class='actions'>"+(f.email?"<a class='btn' href='mailto:"+esc(f.email)+"?subject="+encodeURIComponent("Votre pièce est arrivée - TURN Shop")+"&body="+encodeURIComponent("Bonjour, la pièce pour votre "+f.trottinette+" est arrivée. Nous pouvons poursuivre la réparation. L'équipe TURN Shop")+"'>Envoyer un email</a>":"")+"<button data-act='clientPrevenu' data-id='"+f.id+"'>Client prévenu</button></div></div>":"")
    +((f.remarques||"").indexOf("Autorisations client")===0?"<div class='card avbox'><b>"+esc(f.remarques)+"</b><div class='muted'>Si tu changes une pièce non prévue : ajoute-la au devis puis envoie l extension de devis au client.</div></div>":"")
    +(f.avisRemiseDispo?"<div class='card avbox'><b>Avis Google : −5 € offerts</b><div class='muted'>Le client a laissé un avis : −5 € sur cette réparation (une seule fois).</div><div class='actions'><button data-act='avisRemise' data-id='"+f.id+"'>Appliquer −5 € au devis</button></div></div>":"")
    +(f.source==="web"?webHtml(f):"")
    +(f.enMagasin===false?"<div class='card avbox'><b>Trottinette pas encore en magasin</b><div class='actions'><button data-act='arrivee' data-id='"+f.id+"' data-fiche='1'>Trottinette arrivée</button></div></div>":"")
    +(f.aClasser?"<div class='card avbox'><b>Devis validé : à classer</b><div class='muted'>Choisis où ranger ce dossier : il sortira de la vue « Devis validé ».</div><div class='actions'><button data-act='classerDevis' data-id='"+f.id+"' data-s='à faire'>À faire</button><button data-act='classerDevis' data-id='"+f.id+"' data-s='en attente de pièce'>À commander</button><button class='sec' data-act='classerDevis' data-id='"+f.id+"'>Classer sans changer le statut</button></div></div>":"")
    +(f.statut==="devis envoyé"&&f.devisAccepte?"<div class='card avbox'><b>Devis validé par le client</b><div class='muted'>Toutes les pièces sont en stock ? Ou faut-il en commander ?</div><div class='actions'><button data-act='setStatut' data-id='"+f.id+"' data-s='à faire'>À faire</button><button class='sec' data-act='setStatut' data-id='"+f.id+"' data-s='en attente de pièce'>À commander</button></div></div>":"")
    +(/à préciser/i.test(f.trottinette||"")?"<div class='card avbox'><b>Trottinette à préciser</b><div class='muted'>Elle a été créée sans marque ni modèle (depuis un devis ou la caisse). Renseigne-la :</div><div class='cre-2'><input id='fm-m' placeholder='Marque' list='dl-marques' autocomplete='off'><input id='fm-mo' placeholder='Modèle'></div><input id='fm-s' placeholder='N° de série (facultatif)' style='margin-top:6px'>"+marqDL()+"<button data-act='trotMaj' data-t='"+f.trottinetteId+"' data-id='"+f.id+"'>Enregistrer la trottinette</button></div>":"")
    +cmdCard(f)
    +"<div class='fxgrid'><div class='fxmain'>"
    +ajoutHtml(f)
    +aFaireHtml(f)
    +"<div class='card fxinfo'><div class='fxh2'><b>Infos et tags</b></div><div class='fxinfog'>"+repdayCard(f)+boiteCard(f)+codeCard(f)+affairesCard(f)+phCard(f)+recoCard(f)+"</div></div>"
    +garCollecteHtml(f)+gardeHtml(f)
    +"<div class='card fxpan'><label><span>Panne décrite par le client</span><textarea id='fp' rows='3'>"+esc(f.panne)+"</textarea></label><label><span>Commentaire interne (jamais vu par le client)</span><textarea id='fc' rows='3' placeholder='Ce que le client a demandé, ce qu il faudrait lui proposer...'>"+esc(f.commentaireInterne||"")+"</textarea></label><div><button class='sec' data-act='saveFiche' data-id='"+f.id+"'>Enregistrer</button></div></div>"
    +"<details class='card fxmsg'><summary>Envoyer un message au client (e-mail ou SMS)</summary>"+msgCard(f)+"</details>"
    +"<div class='card fxhist'><div class='fxh2'><b>Historique</b></div>"+(f.journal||[]).slice().reverse().map(function(j){return"<div class='hist'><span class='muted'>"+esc(dayHour(j.date))+"</span> "+esc(j.texte)+"</div>"}).join("")
    +"<div class='fxnote'><input id='fn' placeholder='Ajouter une note à l historique'><button class='sec' data-act='addNote' data-id='"+f.id+"'>Ajouter</button></div></div>"
    +"</div><div class='fxcaisse'><div class='card fxdevis'><div class='fxh2'><b>Devis et caisse</b><span class='muted'>Prix TTC</span></div>"+gesteBandeau(f.customerId,"fiche")+devisHtml(f)+"</div></div></div></div>";
  app.innerHTML=h}
function cmdCard(f){
  if(!f.commandes||!f.commandes.length)return"";
  return"<div class='card'><div class='step'>Pièces commandées</div>"+f.commandes.map(function(l){
    var tard=l.statut==="commandee"&&l.jours>=7;
    return"<div style='padding:6px 0;border-top:1px solid #eee'><b>"+esc(l.libelle)+"</b> <span class='muted'>("+esc(l.fournisseur)+")</span> "+(l.statut==="recue"?"<span class='tag ok'>Reçue</span>":"<span class='tag"+(tard?" warn":"")+"'>Commandée il y a "+l.jours+" j"+(tard?" · toujours pas arrivée ?":"")+"</span>")
      +"<div class='dl' style='margin-top:4px'><input id='fsv-"+l.id+"' value='"+esc(l.suivi||"")+"' placeholder='N° de suivi'><button class='sec' data-act='cmdSuiviFiche' data-id='"+l.id+"' data-r='"+f.id+"'>OK</button>"+(l.suivi?"<a class='link' target='_blank' rel='noopener' href='https://t.17track.net/fr#nums="+encodeURIComponent(l.suivi)+"'>Suivre le colis</a>":"")+"</div></div>"}).join("")+"</div>"}
function codeCard(f){return"<div class='card'><div class='step'>🔑 Code / mot de passe de la trottinette</div><div class='dl'><input id='fk' value='"+esc(f.codeAcces||"")+"' placeholder='Facultatif : code de déverrouillage, mot de passe de l app...'><button class='sec' data-act='codeSave' data-t='"+f.trottinetteId+"' data-id='"+f.id+"'>Enregistrer</button></div><div class='muted'>Gardé sur la trottinette du client : pas besoin de le redemander la prochaine fois.</div></div>"}
var BXOC=null;
function boitesCharge(){if(BXOC===null){BXOC=undefined;api("/boites").then(function(d){BXOC=d.boites;if(TAB==="enc")render()}).catch(function(){BXOC=[]})}}
var AFFL=["Casque","Clés","Chargeur","Autre"];
function affairesBox(pre){return"<div class='muted' style='margin-top:6px'>🎒 Affaires laissées par le client</div><div class='actions' style='flex-wrap:wrap'>"+AFFL.map(function(a,i){return"<label class='muted' style='display:flex;gap:6px;align-items:center'><input type='checkbox' id='"+pre+"-af"+i+"' style='width:auto;margin:0'> "+a+"</label>"}).join("")+"</div><input id='"+pre+"-autre' placeholder='Autre : quoi ? (antivol, sac, béquille…)' style='display:none;margin-top:6px'>"}
function affairesLire(pre){return AFFL.filter(function(a,i){var e=document.getElementById(pre+"-af"+i);return e&&e.checked})}
function repdayCard(f){return(f.volee?"<div class='card' style='background:#fde8e8;border:2px solid #c0392b'><b>🚨 VÉHICULE DÉCLARÉ VOLÉ</b>"+(f.voleNote?"<div>"+esc(f.voleNote)+"</div>":"")+"<div class='muted'>Ne pas rendre la trottinette. Préviens Arthur ou la police.</div></div>":"")+"<div class='card'><div class='step'>📅 Prévue pour</div>"+echSelect("fich-ech",f.echeance)+"<div class='actions' style='flex-wrap:wrap'><button class='"+(f.repday?"rpon":"sec")+"' data-act='repday' data-id='"+f.id+"' data-v='"+(f.repday?0:1)+"'>"+(f.repday?"⚡ REPDAY ✓ (clique pour retirer)":"⚡ Repday")+"</button><button class='sec' data-act='express' data-id='"+f.id+"'>🚀 Express +10 €</button></div></div>"}
function affairesCard(f){var A=f.affaires||[];return"<div class='card'><div class='step'>🎒 Affaires laissées par le client</div><div class='actions' style='flex-wrap:wrap'>"+AFFL.map(function(a){var on=A.indexOf(a)>=0;return"<button class='"+(on?"":"sec")+"' data-act='affSet' data-id='"+f.id+"' data-a='"+a+"'>"+(on?"✓ ":"")+a+"</button>"}).join("")+"</div>"+(A.indexOf("Autre")>=0?"<div class='dl' style='margin-top:6px'><input id='aff-autre' value='"+esc(f.affairesAutre||"")+"' placeholder='Quoi ? (ex : antivol, sac, béquille…)' data-fid='"+f.id+"'></div>":"")+(A.length?"":"<div class='muted'>Rien de laissé.</div>")+"</div>"}
function boiteSelect(id){
  boitesCharge();var L=BXOC&&BXOC.length?BXOC:["C1","C2","C3","C4","C5","C6","C7","C8"].map(function(n){return{nom:n,repairId:null}});
  return"<select id='"+id+"'><option value=''>📦 Boîte de rangement (aucune)</option>"+L.map(function(b){return"<option value='"+esc(b.nom)+"'"+(b.repairId&&!(CUR&&b.clientId===CUR.id)?" disabled":"")+">"+esc(b.nom)+(b.repairId?" (prise : "+pcn(b.repairId)+")":"")+"</option>"}).join("")+"</select>"}
function boiteCard(f){
  boitesCharge();var L=BXOC&&BXOC.length?BXOC:["C1","C2","C3","C4","C5","C6","C7","C8"].map(function(n){return{nom:n,repairId:null}});
  return"<div class='card'><div class='step'>📦 Matériel rangé dans la boîte</div><div class='actions' style='flex-wrap:wrap'>"+L.map(function(b){
    var moi=f.boite===b.nom,pris=b.repairId&&b.repairId!==f.id&&b.clientId!==f.customerId;
    return"<button class='"+(moi?"":"sec")+(pris?" dis":"")+"' "+(pris?"disabled title='"+esc(b.client||"")+"' ":"")+"data-act='boiteSet' data-id='"+f.id+"' data-b='"+esc(b.nom)+"'>"+esc(b.nom)+(pris?"<br><span style='font-size:11px'>"+pcn(b.repairId)+"</span>":"")+"</button>"}).join("")
    +(f.boite?"<button class='sec' data-act='boiteSet' data-id='"+f.id+"' data-b=''>Retirer</button>":"")+"</div>"+(f.boite?"":"<div class='muted'>Pas encore rangé.</div>")+"</div>"}
function gardeHtml(f){
  var g=f.garde;if(!g)return"";
  if(g.abandonnee)return"<div class='card avbox'><b>Trottinette considérée comme abandonnée</b><div class='muted'>Prête depuis "+g.jours+" jours sans être récupérée.</div></div>";
  return"<div class='card avbox'><b>Prête depuis "+g.jours+" jour"+(g.jours>1?"s":"")+"</b><div class='muted'>"
    +(g.offertPar?"<span class='tag ok'>🎁 Gardiennage offert par "+esc(g.offertPar)+"</span> ("+eur(g.fraisOffertsCents)+" non facturés à ce jour). ":"")
    +(g.offertPar?"":g.fraisCents>0?"Gardiennage : "+eur(g.fraisCents)+" ("+g.joursFrais+" j x "+(g.prixCents/100)+" €), ajouté à la facture. ":"Gardiennage gratuit jusqu'au 5e jour, puis "+(g.prixCents/100)+" € par jour. ")
    +"Abandon dans "+g.abandonDans+" jours.</div>"
    +(g.offertPar?"<div class='actions'><button class='sec' data-act='gardeOffrir' data-id='"+f.id+"' data-a='1'>Refacturer le gardiennage</button></div>":(g.jours>0?"<div class='actions'><button class='sec' data-act='gardeOffrir' data-id='"+f.id+"'>🎁 Offrir le gardiennage</button></div>":""))+"</div>"}
function webHtml(f){
  var st=f.rdvStatut||"confirme";
  var h="<div class='card avbox'><b>Demande faite en ligne par le client</b><div class='muted'>"+esc(f.magasin||"")+" · créneau souhaité : "+esc(f.rdvSouhaite||"")+"</div>";
  if(!f.devis.lignes.length)h+="<div class='muted'>Panne non chiffrée : blocage de rendez-vous demandé au client (déduit de la facture, gardé s'il ne vient pas, remboursable avec « Rembourser l'acompte » ci-dessous).</div>";
  if((st==="attente"||st==="propose"||st==="confirme")&&!(f.acompte&&f.acompte.verseCents>0))h+="<div class='muted'><span class='tag warn'>Aucun acompte versé</span> Risque de RDV fantôme : le client n'a encore rien payé.</div>";
  if(st==="attente"){
    h+="<div class='step' style='margin-top:8px'>À valider</div><div class='dl'><button data-act='rdvAct' data-a='accepter' data-id='"+f.id+"'>Accepter le créneau</button><button class='danger' data-act='rdvAct' data-a='refuser' data-id='"+f.id+"'>Refuser</button></div>"
    +"<div class='dl'><input id='rdv-d' type='date' class='t'><select id='rdv-c' class='t'><option value='matin'>Matin</option><option value='après-midi'>Après-midi</option></select><button data-act='rdvAct' data-a='proposer' data-id='"+f.id+"'>Proposer un autre créneau</button></div>";
  }else if(st==="propose")h+="<div class='muted'><span class='tag warn'>Autre créneau proposé</span> En attente de la réponse du client.</div>";
  else if(st==="annule")h+="<div class='muted'><span class='tag warn'>Annulé par le client</span> Pense à rembourser l'acompte s'il y en a un.</div>";
  else if(st==="confirme")h+="<div class='muted'><span class='tag ok'>RDV confirmé</span> Place-le dans le Planning.</div>";
  return h+"</div>"}
function payRecap(f){var P=payInfo(f);if(!P.a.verseCents&&!P.a.facture)return"";
  return"<div class='muted' style='margin:6px 0'>💶 Versé : <b>"+eur(P.net)+"</b>"+(P.tot>0?" · "+(P.due<0?"À rembourser : <b>"+eur(-P.due)+"</b>":"Reste à payer : <b>"+eur(P.due)+"</b>"):"")+(P.a.facture?" · <span class='tag ok'>Facturé "+esc(P.a.facture.numero||"")+"</span> <button class='sec' data-act='voirFacture' data-id='"+P.a.facture.id+"' style='min-height:0;padding:2px 10px'>🧾 Voir / imprimer la facture</button>":"")+"</div>"}
var ACM="carte",ACV=null,ACR="",RBM="";
function moyBtns(cur,act){return"<div class='seg'>"+[["carte","Carte"],["especes","Espèces"],["virement","Virement"]].map(function(m){return"<button class='"+(cur===m[0]?"on":"")+"' data-act='"+act+"' data-m='"+m[0]+"'>"+m[1]+"</button>"}).join("")+"</div>"}
function payInfo(f){
  var a=f.acompte||{verseCents:0,rembourseCents:0,resteCents:0,histo:[],facture:null},d=f.devis||{lignes:[]};
  var tot=d.lignes&&d.lignes.length?(d.netCents==null?d.totalCents:d.netCents):0;
  var net=a.verseCents-(a.rembourseCents||0),due=tot-net;
  if(a.facture&&a.facture.payeCents!=null){net=a.facture.payeCents;due=Math.max(0,tot-net)}
  return{a:a,tot:tot,net:net,due:due}}
var ACS=[];
function acsSum(){return ACS.reduce(function(s,x){return s+x.cents},0)}
// Encaisser depuis la fiche : même encadré que partout, avec le choix Acompte / Encaisser (facture finale).
function ficheEncaisser(f){var P=payInfo(f),a=P.a,due=Math.max(0,P.due);
  if(a.facture||!(f.devis.lignes||[]).length||P.tot<=0)return"";
  if(PX.ctx!=="fiche"+f.id)pxReset("fiche"+f.id,"enc");
  // Version simple : moyen de paiement, puis Acompte 50 % ou Solde. Le reste (autre montant, plusieurs moyens) est derrière un lien.
  if(!PX.plus)return ficheSimple(f,due,P.net);
  return"<div class='pxfiche'>"+payBox({ctx:"fiche"+f.id,titre:"Encaisser",avis:true,modes:[["ac","Acompte","facture d'acompte"],["enc","Encaisser","facture finale"]],defMode:"enc",base:due,resteLib:"le reste à payer",mlab:"Montant de l'acompte",encTotal:due,encLab:P.net>0?"le reste à payer (acomptes déduits)":"tout le devis",
    go:function(c,m){return m==="enc"?(due>0?"Encaisser "+eur(due)+" et facturer":"Facturer (déjà soldé)"):(c?"Encaisser l'acompte de "+eur(c):"Encaisser l'acompte")},goAct:"pxFicheGo",goData:" data-id='"+f.id+"'",
    sec:"<div class='cxlinks'><button class='link' data-act='pxPlus' data-v='0'>Retour au paiement simple</button><button class='link' data-act='facturer' data-m='paiement' data-id='"+f.id+"'>Passer en caisse (offres, cagnotte)</button></div>"})+"</div>"}
function ficheSimple(f,due,net){
  var moitie=Math.round(due/2);
  var h="<div class='pxfiche'><div class='pxb'><div class='pxh'><b>Encaisser</b> <span class='muted'>"+(net>0?"Reste à payer : ":"Total : ")+eur(due)+"</span></div>";
  if(due>0){
    h+="<div class='pxt'>"+[["carte","💳","Carte"],["especes","💶","Espèces"],["virement","🏦","Virement"],["alma","🗓","Alma"]].map(function(x){return"<button type='button' class='"+(PX.m===x[0]?"on":"")+"' data-act='pxM' data-m='"+x[0]+"'><span>"+x[1]+"</span><b>"+x[2]+"</b></button>"}).join("")+"</div>";
    if(PX.m==="especes")h+="<div class='pxesp'><input id='px-recu' inputmode='decimal' autocomplete='off' placeholder='Espèces données (pour la monnaie)' value='"+esc(PX.recu)+"'></div>"}
  h+="<label class='pxavis"+(PX.avis?" on":"")+"' data-act='pxAvis'><span class='pxcb'>"+(PX.avis?"✓":"")+"</span><span><b>📩 Demander un avis Google</b> <span class='muted'>avec la facture</span></span></label>";
  var cag=due>0?Math.min(cagDispo(f.customerId),due):0;
  if(cag>0)h+="<button type='button' class='cxsec' data-act='pxCagFiche' data-id='"+f.id+"' data-c='"+cag+"'>🎁 Utiliser "+eur(cag)+" de cagnotte</button>";
  // La cagnotte seule ne retire pas le choix « 50 % ».
  if((net<=0||((f.acompte&&f.acompte.histo)||[]).every(function(x){return x.moyen==="bon_achat"}))&&due>0)h+="<button type='button' class='cxsec' data-act='pxRapide' data-k='moitie' data-id='"+f.id+"'>Acompte 50 % · "+eur(moitie)+"</button>";
  h+="<button type='button' class='cxgo' data-act='pxRapide' data-k='solde' data-id='"+f.id+"'>"+(due>0?"Solde · "+eur(due)+" et facturer":"Facturer (déjà soldé)")+"</button>";
  h+="<div class='cxlinks'>"+(due>0?"<button class='link' data-act='pxPlus' data-v='1'>Autre montant / plusieurs moyens</button>":"")+"<button class='link' data-act='facturer' data-m='paiement' data-id='"+f.id+"'>Passer en caisse (offres, cagnotte)</button></div>";
  return h+"</div></div>"}
function acompteHtml(f){
  var P=payInfo(f),a=P.a,tot=P.tot,net=P.net,due=P.due;
  var h="<div class='card'><div class='step'>💶 Paiements de la réparation</div>";
  if(PECPEND&&PECPEND.id===f.id)h+="<div class='tk' style='border-left-color:var(--orange,#e67e22);margin:0 0 8px'><b>Prise en charge pas encore validée</b><br><span class='muted'>Complète prestations et pièces, puis encaisse l acompte : le ticket s imprimera tout seul.</span></div>";
  var etat=a.facture?["Facturé","ok"]:(tot>0?(due<=0?(due<0?["Trop perçu : à rembourser","warn"]:["Soldé : prêt à facturer","ok"]):(net>0?["Acompte versé : reste "+eur(due),"warn"]:["Aucun paiement","warn"])):["Devis vide","warn"]);
  h+="<div class='paytiles'><div><span>Total du devis</span><b>"+(tot>0?eur(tot):"—")+"</b></div><div><span>Déjà versé</span><b>"+eur(net)+"</b></div><div class='"+(due>0?"due":"okk")+"'><span>"+(due<0?"À rembourser":"Reste à payer")+"</span><b>"+(tot>0?eur(Math.abs(due)):"—")+"</b></div></div>"
    +"<div style='margin:6px 0'><span class='tag "+etat[1]+"'>"+etat[0]+(a.facture&&a.facture.numero?" "+esc(a.facture.numero):"")+"</span></div>";
  if((a.histo||[]).length){h+="<table class='payh'><tr><th>Date</th><th>Mouvement</th><th>Moyen</th><th>Par</th><th class='n'>Montant</th></tr>"+a.histo.map(function(x){var re=x.kind==="remboursement";return"<tr><td>"+esc(dateLongue(x.date))+"</td><td>"+(re?"↩ Remboursement":"➕ Acompte / paiement")+"</td><td>"+esc((x.moyen||"").replace(/_/g," ").replace("especes","espèces"))+"</td><td>"+esc(x.par||"")+"</td><td class='n' style='color:"+(re?"#b00":"#1e8449")+"'><b>"+(re?"-":"+")+eur(x.cents)+"</b></td></tr>"}).join("")+"</table>"}
  else h+="<div class='muted'>Aucun paiement pour l'instant.</div>";
  if(!a.facture){
    var dueR=Math.max(0,due-acsSum());
    var def=ACV!==null?ACV:(dueR>0?String(dueR/100).replace(".",","):"");
    var MN={carte:"💳 Carte",especes:"💶 Espèces",virement:"🏦 Virement"};
    if(net>0&&estResp())h+="<div class='step' id='rb-blk' style='margin-top:14px'>Rembourser le client</div><div class='seg'>"+[["carte","💳 Carte"],["especes","💶 Espèces"],["virement","🏦 Virement"],["bon","🎟 Bon d'achat atelier"],["carte_cadeau","🎁 Carte cadeau Shopify"]].map(function(m){return"<button class='"+(RBM===m[0]?"on":"")+"' data-act='rbMoy' data-m='"+m[0]+"'>"+m[1]+"</button>"}).join("")+"</div>"
      +"<div class='dl'><input id='rb-m' style='flex:0 0 180px;width:180px' placeholder='Montant € (vide = tout)' value=''>"+(due<0?"<button class='sec' data-act='rbTrop' data-v='"+String(-due/100).replace(".",",")+"'>Trop perçu : "+eur(-due)+"</button>":"")+"<button class='danger' data-act='rbFait' data-id='"+f.id+"'>Rembourser</button></div><div class='muted'>Maximum remboursable : "+eur(a.resteCents)+"</div>"}
  else h+="<div class='muted'>Facture "+esc(a.facture.numero||"")+" de "+eur(a.facture.cents)+" · "+esc(dateLongue(a.facture.date))+". Pour la réimprimer : « Ticket facture » en haut de la fiche.</div>";
  return h+"</div>"}
document.addEventListener('input',function(e){if(!e.target)return;if(e.target.id==='ac-m')ACV=e.target.value;if(e.target.id==='ac-r')ACR=e.target.value;if(e.target.id==='ac-m'||e.target.id==='ac-r'){var m=pxCents(v('ac-m')),r=pxCents(v('ac-r')),o=document.getElementById('ac-rendu');if(o)o.textContent=r>m&&m>0?'💶 À rendre au client : '+eur(r-m):''}});
document.addEventListener("change",function(e){var t=e.target;if(t&&t.id==="aff-autre"){api("/reparations/maj",{repairId:+t.dataset.fid,affairesAutre:t.value}).then(function(){return recharger(+t.dataset.fid)}).catch(function(er){alert(er.message)});return}if(t&&t.classList&&t.classList.contains("lgr")&&FICHE){api("/devis/ligne/remise",{id:Number(t.dataset.lid),valeur:t.value}).then(function(){recharger(FICHE.id)}).catch(function(er){alert(er.message);recharger(FICHE.id)});return}if(t&&t.classList&&t.classList.contains("lgp")&&FICHE){api("/devis/ligne/prix",{id:Number(t.dataset.lid),prix:t.value}).then(function(){recharger(FICHE.id)}).catch(function(er){alert(er.message);recharger(FICHE.id)})}});
document.addEventListener("change",function(e){var t=e.target;if(t&&t.classList&&t.classList.contains("lgq")&&FICHE){api("/devis/ligne/quantite",{id:Number(t.dataset.lid),quantite:t.value}).then(function(){recharger(FICHE.id)}).catch(function(er){alert(er.message);recharger(FICHE.id)})}});
async function recharger(id){try{FICHE=await api("/reparation?id="+id);render()}catch(e){FICHE=null;render()}}

async function refresh(){if(CUR){CUR=await api("/customer?id="+CUR.id);render()}}
async function search(){var q=v("q").trim();if(!q)return;
  // Une seule barre : carte fidélité, e-mail ou téléphone = le client est mis direct dans la caisse ; sinon recherche par nom.
  if(q.indexOf(" ")<0&&(q.indexOf("@")>0||(/^[0-9.+]{6,}$/.test(q)||(/^[0-9A-Za-z-]{8,}$/.test(q)&&/[0-9]/.test(q))))){var ok=false;try{ok=await scanCode(q,"caisse",false)}catch(e){}if(ok===true||ok===false&&CNEWFLOW)return}
  try{RES=await api("/search?q="+encodeURIComponent(q));SEARCHED=true}catch(e){alert(e.message);return}render()}

function affairesAutreLire(pre){var e=document.getElementById(pre+'-autre');return e?e.value.trim():''}
function affairesAutreSave(id,pre,txt){if(txt&&id)return api('/reparations/maj',{repairId:id,affairesAutre:txt}).catch(function(){})}
document.addEventListener('change',function(e){var t=e.target;if(!t||!t.id||!/-af[0-9]+$/.test(t.id))return;var pre=t.id.replace(/-af[0-9]+$/,'');var i=AFFL.indexOf('Autre');var c=document.getElementById(pre+'-af'+i),x=document.getElementById(pre+'-autre');if(c&&x){x.style.display=c.checked?'':'none';if(c.checked)x.focus()}});

var MSGC={id:0,canal:"email",sujet:"",texte:"",msg:"",busy:false};
var MSGTPL=[["Prêt à récupérer","Votre réparation est prête","Bonjour, bonne nouvelle : votre trottinette est prête, vous pouvez passer la récupérer en boutique. À bientôt, TURN Shop"],["Pièce arrivée","Votre pièce est arrivée","Bonjour, la pièce pour votre trottinette est arrivée. Vous pouvez passer la déposer, nous la réparons dans les meilleurs délais. TURN Shop"],["Devis à valider","Votre devis de réparation","Bonjour, votre devis est prêt. Pouvez-vous nous confirmer votre accord pour que nous lancions la réparation ? Merci, TURN Shop"],["Besoin d'une info","Une question sur votre réparation","Bonjour, nous avons une question sur votre trottinette. Pouvez-vous nous rappeler ou répondre à ce message ? Merci, TURN Shop"]];
function msgCard(f){
  if(MSGC.id!==f.id)MSGC={id:f.id,canal:MSGC.canal||"email",sujet:"",texte:"",msg:"",busy:false};
  var h="<div class='card'><div class='step'>✉ Message au client</div><div class='muted'>"+(f.phone?esc(f.phone):"pas de téléphone")+" · "+(f.email?esc(f.email):"pas d'e-mail")+"</div><div class='actions'>";
  MSGTPL.forEach(function(t,i){h+="<button class='sec' data-act='mgTpl' data-i='"+i+"'>"+esc(t[0])+"</button>"});
  h+="</div><div class='dl'><select id='mg-canal'><option value='email'"+(MSGC.canal==="email"?" selected":"")+">E-mail</option><option value='sms'"+(MSGC.canal==="sms"?" selected":"")+">SMS</option></select></div>"
    +(MSGC.canal==="email"?"<input id='mg-sujet' placeholder='Objet' value='"+esc(MSGC.sujet)+"'>":"")
    +"<textarea id='mg-texte' rows='4' placeholder='Ton message au client...'>"+esc(MSGC.texte)+"</textarea>"
    +"<button data-act='mgSend' data-id='"+f.id+"'"+(MSGC.busy?" disabled":"")+">Envoyer</button><div class='muted'>"+esc(MSGC.msg)+"</div></div>";
  return h}
document.addEventListener("input",function(e){var t=e.target;if(!t||!t.id)return;if(t.id==="mg-texte")MSGC.texte=t.value;else if(t.id==="mg-sujet")MSGC.sujet=t.value});
document.addEventListener("change",function(e){var t=e.target;if(t&&t.id==="mg-canal"){MSGC.canal=t.value;render()}});
`;
