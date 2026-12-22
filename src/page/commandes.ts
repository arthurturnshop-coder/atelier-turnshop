export const COMMANDES = `// ---------- Commandes fournisseurs ----------
var CMD=null,CMDMSG="",RE=null,REPS=[],FOPEN={};
ACTS.fToggle=function(b){var id=+b.dataset.id;FOPEN[id]=!FOPEN[id];render()};
function nlc(){return String.fromCharCode(10)}
function texteCommande(f){
  var nl=nlc();
  return"Bonjour,"+nl+nl+"Merci de préparer la commande suivante pour TURN SOCIETY :"+nl+f.panier.map(function(l){return"- "+l.quantite+" x "+l.libelle+(l.sku?" (réf. "+l.sku+")":"")}).join(nl)+nl+nl+"Cordialement,"+nl+"TURN SOCIETY"}
function csvCommande(f){var nl=nlc();return"libelle;reference;quantite"+nl+f.panier.map(function(l){return'"'+l.libelle.replace(/"/g,"")+'";'+(l.sku||"")+";"+l.quantite}).join(nl)}
function trouveF(id){return(CMD&&CMD.fournisseurs||[]).filter(function(f){return f.id===id})[0]}
function refsCmd(l){
  var h="";
  if(l.sku)h+="<div class='muted'>SKU "+esc(l.sku)+" <button class='link' data-act='copier' data-t='"+esc(l.sku)+"' data-l='Copier le SKU'>Copier le SKU</button></div>";
  if(l.barcode)h+="<div class='muted'>Code-barres "+esc(l.barcode)+" <button class='link' data-act='copier' data-t='"+esc(l.barcode)+"' data-l='Copier'>Copier</button></div>";
  if(!l.sku&&!l.barcode)h+="<div class='muted'>Pas de SKU ni de code-barres <button class='link' data-act='copier' data-t='"+esc(l.libelle)+"' data-l='Copier le nom'>Copier le nom</button></div>";
  if(l.id&&!l.reparationId&&!l.variantId&&l.statut!=="recue"){
    h+="<div class='muted'><button class='sec' data-act='cmdEan' data-id='"+l.id+"' data-c='"+esc(l.barcode||"")+"'>🔗 EAN13</button> <button class='sec' data-act='cmdPrix' data-id='"+l.id+"' data-p='"+(l.prixVenteCents!=null?(l.prixVenteCents/100).toFixed(2).replace(".",","):"")+"'>💶 Prix vente"+(l.prixVenteCents!=null?" : "+eur(l.prixVenteCents):"")+"</button></div>"}
  return h}
function joursCmd(l){return l.commandeLe?Math.floor((Date.now()-new Date(l.commandeLe).getTime())/86400000):0}
function suiviHtml(l){
  var j=joursCmd(l),tard=j>=7;
  return"<div class='muted' style='margin-top:4px'><span class='tag"+(tard?" warn":"")+"'>Commandé il y a "+j+" j"+(tard?" · toujours pas arrivé ?":"")+"</span></div>"
    +"<div class='dl' style='margin-top:4px'><input id='sv-"+l.id+"' value='"+esc(l.suivi||"")+"' placeholder='N° de suivi'><button class='sec' data-act='cmdSuivi' data-id='"+l.id+"'>OK</button>"+(l.suivi?"<a class='link' target='_blank' rel='noopener' href='https://t.17track.net/fr#nums="+encodeURIComponent(l.suivi)+"'>Suivre le colis</a>":"")+"</div>"}
function rattHtml(l){
  if(l.statut==="recue")return"";
  var h="<div class='dl' style='margin-top:4px'>";
  if(l.reparationId)h+="<button class='link' data-act='cmdDetach' data-id='"+l.id+"'>Détacher de la fiche "+l.reparationId+"</button>";
  else h+="<select id='rt-"+l.id+"'><option value=''>Rattacher à une prise en charge…</option>"+(REPS||[]).map(function(r){return"<option value='"+r.id+"'>#"+r.id+" "+esc(r.client)+"</option>"}).join("")+"</select><button class='sec' data-act='cmdRatt' data-id='"+l.id+"'>Rattacher</button>";
  return h+"</div>"}
function refsInline(l){
  var h="";
  if(l.sku)h+="<span class='muted'>SKU "+esc(l.sku)+" <button class='link' data-act='copier' data-t='"+esc(l.sku)+"' data-l='Copier'>Copier</button></span>";
  if(l.barcode)h+="<span class='muted'>CB "+esc(l.barcode)+" <button class='link' data-act='copier' data-t='"+esc(l.barcode)+"' data-l='Copier'>Copier</button></span>";
  if(!l.sku&&!l.barcode)h+="<span class='muted'>Sans réf. <button class='link' data-act='copier' data-t='"+esc(l.libelle)+"' data-l='Copier le nom'>Copier le nom</button></span>";
  return h}
function lienBtn(l){if(l.statut==="recue"||l.statut==="remise")return"";
  var st="style='padding:1px 7px;font-size:11px;margin-left:6px;line-height:1.4'";
  return l.lien?"<a href='"+esc(l.lien)+"' target='_blank' rel='noopener'><button type='button' "+st+">🔗 Commander ↗</button></a><button class='sec' "+st+" data-act='cmdLien' data-id='"+l.id+"' data-u='"+esc(l.lien)+"' data-n='"+esc(l.libelle)+"' title='Modifier ou retirer le lien'>✏️</button>":"<button class='sec' "+st+" data-act='cmdLien' data-id='"+l.id+"' data-u='' data-n='"+esc(l.libelle)+"' title='Ajouter le lien pour commander'>🔗 Lien</button>"}
ACTS.cmdLien=function(b){var u=prompt("Lien pour commander « "+b.dataset.n+" » (colle l adresse de la page produit). Vide = retirer le lien :",b.dataset.u||"");if(u===null)return;
  api("/achats/ligne/lien",{id:+b.dataset.id,lien:u.trim()}).then(function(){CMD=null;CCL=null;render()}).catch(function(e){alert(e.message)})};
function modBtns(l){if(l.statut==="recue"||l.statut==="remise")return"";
  var st="style='padding:1px 7px;font-size:11px;margin-left:6px;line-height:1.4'",a=" data-id='"+l.id+"' data-n='"+esc(l.libelle)+"' data-s='"+esc(l.sku||"")+"' data-c='"+(l.statut==="commandee"?"1":"")+"'";
  return(l.statut==="panier"?"<button "+st+" data-act='cmdFait' data-id='"+l.id+"' data-n='"+esc(l.libelle)+"' title='Je l ai déjà commandée'>✅ Commandé</button>":"")+"<button class='sec' "+st+" data-act='cmdModif'"+a+" title='Changer le nom ou la référence de la pièce'>✏️ Modifier</button><button class='sec' "+st+" data-act='cmdAnnule'"+a+" title='Annuler cette pièce'>🚫 Annuler</button>"}
ACTS.cmdModif=function(b){var n=prompt("Nom de la pièce :",b.dataset.n);if(n===null)return;var r=prompt("Référence (SKU) de la pièce — vide = aucune :",b.dataset.s||"");if(r===null)return;
  api("/achats/ligne/modifier",{id:+b.dataset.id,libelle:n.trim(),sku:r.trim()}).then(function(){CMD=null;CCL=null;render()}).catch(function(e){alert(e.message)})};
ACTS.cmdFait=function(b){if(!confirm("Marquer « "+b.dataset.n+" » comme commandée ?"))return;
  api("/achats/ligne/commandee",{id:+b.dataset.id}).then(function(){CMD=null;CCL=null;render()}).catch(function(e){alert(e.message)})};
ACTS.cmdAnnule=function(b){if(!confirm("Annuler la pièce « "+b.dataset.n+" » ?"+(b.dataset.c?" Elle est déjà commandée : pense à l annuler aussi chez le fournisseur.":"")))return;
  api("/achats/ligne/annuler",{id:+b.dataset.id}).then(function(){CMD=null;CCL=null;render()}).catch(function(e){alert(e.message)})};
// Ancienne ligne sans boutique : visible à Amiens et à Rouen tant qu'on n'a pas choisi.
function magBtns(l){if(l.magasin||l.statut==="recue")return"";
  return"<span class='tag warn'>Boutique ?</span>"+["Amiens","Rouen"].map(function(m){return"<button class='sec' style='padding:1px 7px;font-size:11px;line-height:1.4' data-act='cmdMag' data-id='"+l.id+"' data-m='"+m+"' title='Cette pièce est à commander pour "+m+"'>"+m+"</button>"}).join("")}
ACTS.cmdMag=function(b){cmdRun(api("/achats/ligne/magasin",{id:+b.dataset.id,magasin:b.dataset.m}))};
function ligneCmd(l,mode){
  var fx="display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center";
  var h="<tr><td><div style='"+fx+"'>"+((mode==="commandee"||mode==="commandee-g")?"<button data-act='cmdRecevoir' data-id='"+l.id+"' title='Ce produit est arrivé (les autres restent en attente)'>✓ Reçu</button>":(mode==="panier"?"<button class='sec' data-act='cmdRecevoir' data-id='"+l.id+"' title='Déjà en main (ex : donné par l autre boutique) : reçu sans commander'>✓ Déjà reçu</button>":""))+(l.commandeId&&mode!=="panier"?"<span class='tag'>"+cmdNum(l.commandeId)+"</span>":"")+"<b>"+esc(l.libelle)+"</b>"+magBtns(l)+refsInline(l)+lienBtn(l)+modBtns(l)+(l.client?"<span class='muted'>Pour "+esc(l.client)+(l.reparationId?" (fiche "+l.reparationId+")":"")+"</span>":"");
  if(mode==="commandee"){var j=joursCmd(l),tard=j>=7;h+="<span class='tag"+(tard?" warn":"")+"'>"+j+" j"+(tard?" · toujours pas arrivé ?":"")+"</span><input id='sv-"+l.id+"' value='"+esc(l.suivi||"")+"' placeholder='N° de suivi' style='max-width:150px'><button class='sec' data-act='cmdSuivi' data-id='"+l.id+"'>OK</button>"+(l.suivi?"<a class='link' target='_blank' rel='noopener' href='https://t.17track.net/fr#nums="+encodeURIComponent(l.suivi)+"'>Suivre</a>":"")}
  else if(mode==="commandee-g")h+="<span class='muted'>il y a "+joursCmd(l)+" j</span>";
  if(mode!=="recue"){if(l.reparationId)h+="<button class='link' data-act='cmdDetach' data-id='"+l.id+"'>Détacher fiche "+l.reparationId+"</button>";
    else h+="<select id='rt-"+l.id+"' style='max-width:210px'><option value=''>Rattacher à une prise en charge…</option>"+(REPS||[]).map(function(r){return"<option value='"+r.id+"'>#"+r.id+" "+esc(r.client)+"</option>"}).join("")+"</select><button class='sec' data-act='cmdRatt' data-id='"+l.id+"'>Rattacher</button>"}
  if(mode==="panier"&&CMD&&CMD.fournisseurs&&CMD.fournisseurs.length>1)h+="<select id='mv-"+l.id+"' style='max-width:170px'><option value=''>Changer de panier…</option>"+CMD.fournisseurs.map(function(f){return"<option value='"+f.id+"'>"+esc(f.nom)+"</option>"}).join("")+"</select><button class='sec' data-act='cmdPanier' data-id='"+l.id+"'>⇄ Changer de panier</button>";
  h+="</div></td>";
  if(mode==="panier")h+="<td class='n'><input type='number' min='1' value='"+l.quantite+"' data-act='cmdQte' data-id='"+l.id+"'></td><td class='n'><button class='link' data-act='cmdDel' data-id='"+l.id+"'>Retirer</button></td>";
  else if(mode==="commandee"||mode==="commandee-g")h+="<td class='n'>"+l.quantite+"</td><td class='n'></td>";
  else h+="<td class='n'>"+l.quantite+"</td><td class='n'><span class='tag ok'>Reçu</span></td>";
  return h+"</tr>"}
var CCL=null,CCARCH=false;
var CCST={panier:["🛒 À commander (panier fournisseur)","warn"],commandee:["Commandée","warn"],recue:["Arrivée : à remettre","ok"],remise:["Remise au client",""]};
function cclHtml(){
  var enc=(CCL||[]).filter(function(l){return l.statut!=="remise"}),arch=(CCL||[]).filter(function(l){return l.statut==="remise"});
  var h="<div class='card'><div class='step'>Commandes clients"+(CCL&&enc.length?" ("+enc.length+")":"")+"</div>";
  if(!CCL)return h+"<div class='muted'>Chargement…</div></div>";
  if(!enc.length)h+="<div class='muted'>Aucune commande client en cours. Depuis la caisse : « 📦 Commander pour le client ».</div>";
  var cclRow=function(l){var st=CCST[l.statut]||[l.statut,""];if(l.statut==="recue"&&!l.pourClient)st=["Arrivée : pour la réparation","ok"];
    return"<div class='hrow' style='padding:6px 0;border-bottom:1px solid #eee'><b>"+esc(l.libelle)+"</b> × "+l.quantite+" "+lienBtn(l)+""+modBtns(l)+" <span class='tag "+st[1]+"'>"+st[0]+"</span><div class='muted'>"+esc(l.client)+" · "+esc(l.numero)+(l.fournisseur?" · "+esc(l.fournisseur):"")+(l.commandeeLe&&l.statut==="commandee"?" · commandée le "+esc(dateLongue(l.commandeeLe)):"")+(l.recueLe&&l.statut==="recue"?" · arrivée le "+esc(dateLongue(l.recueLe)):"")+(l.boite?" · 📦 case "+esc(l.boite):"")+(l.remiseLe?" · remise le "+esc(dateLongue(l.remiseLe)):"")+"</div>"+"</div>"};
  [["panier","🛒 À commander (panier fournisseur)"],["commandee","📦 Commandées, en attente"],["recue","✅ Arrivées"]].forEach(function(g){
    var L=enc.filter(function(l){return l.statut===g[0]});if(!L.length)return;
    h+="<details style='margin:6px 0'"+(ACCO["ccl-"+g[0]]?" open":"")+" data-acc='ccl-"+g[0]+"'><summary style='cursor:pointer;font-weight:700;padding:6px 0'>"+g[1]+" ("+L.length+")</summary>"+L.map(cclRow).join("")+"</details>"});
  var autres=enc.filter(function(l){return !CCST[l.statut]||(l.statut!=="panier"&&l.statut!=="commandee"&&l.statut!=="recue")});
  if(autres.length)h+=autres.map(cclRow).join("");
  if(CCARCH)h+=arch.map(cclRow).join("");
  if(arch.length)h+="<div style='margin-top:8px'><button class='link' data-act='cclArch'>"+(CCARCH?"Masquer":"📁 Voir")+" les commandes remises au client ("+arch.length+", 30 derniers jours)</button></div>";
  return h+"</div>"}
ACTS.cclArch=function(){CCARCH=!CCARCH;render()};
var CMDF=null;
function francoHtml(f){
  var d=CMDF&&CMDF.filter(function(x){return x.id===f.id})[0];
  var h="";
  if(f.panier.length){
    if(!d)h+="<div class='muted'>Calcul du total…</div>";
    else{var reste=f.francoCents!=null?f.francoCents-d.totalCents:null;
      h+="<div style='margin-top:6px;padding:8px 12px;border-radius:8px;background:"+(reste==null?"#f2f2f2":reste<=0?"#e1f3e8":"#fdf0d5")+"'><b>Total estimé : "+eur(d.totalCents)+"</b> (au moins cher)"+(d.sansPrix?" <span class='muted'>· "+d.sansPrix+" ligne(s) sans prix</span>":"")+(reste==null?" <span class='muted'>· règle le franco dans Réglages → Fournisseurs pour voir s'il est atteint</span>":reste<=0?" · <b style='color:#145c35'>✅ franco atteint</b>":" · <b>il manque "+eur(reste)+" pour le franco ("+eur(f.francoCents)+")</b>")+"</div>"}}
  return h}
ACTS.cmdFranco=function(b){api("/achats/franco",{id:+b.dataset.id,franco:v("fr-"+b.dataset.id)}).then(function(d){CMD=null;CMDF=null;CMDMSG=d.message;render()}).catch(function(e){alert(e.message)})};
function feuilleCss(){return"@page{size:A4;margin:12mm}@media print{body>*:not(#impzone){display:none!important}#impzone{position:absolute;left:0;top:0;width:100%}.fcmd{page-break-after:always;break-after:page}.fcmd:last-child{page-break-after:auto;break-after:auto}}"}
function feuilleLigne(l){
  var px=function(c,cout){return c==null?"":eur(c)+(cout?" <span style='font-size:8pt'>(achat)</span>":"")};
  var bc=function(code,h){return code?"<div style='display:inline-block;text-align:center'>"+code128Svg(code,h)+"<div style='font-size:8pt'>"+esc(code)+"</div></div>":"<span style='font-size:9pt;color:#777'>pas de code-barres</span>"};
  if(l.maitre&&l.options.length){
    var r="<tr style='background:#e8f5ee'><td><b>"+esc(l.libelle)+"</b><div style='font-size:9pt'>Produit maître : prendre le moins cher en premier"+(l.client?" · client "+esc(l.client):"")+"</div></td><td style='text-align:center;font-size:16pt'><b>"+l.quantite+"</b></td><td></td><td></td></tr>";
    l.options.forEach(function(o,i){r+="<tr><td style='padding-left:14px'>"+(i+1)+". "+esc(o.libelle||o.sku||"")+(i===0?" <b style='color:#145c35'>← le moins cher</b>":"")+"</td><td></td><td style='text-align:right'>"+px(o.prixCents,o.cout)+"</td><td>"+bc(o.barcode||o.sku,9)+"</td></tr>"});
    return r}
  return"<tr><td><b>"+esc(l.libelle)+"</b>"+(l.sku?"<div style='font-size:9pt'>Réf. "+esc(l.sku)+"</div>":"")+(l.client?"<div style='font-size:9pt'>Client : "+esc(l.client)+"</div>":"")+"</td><td style='text-align:center;font-size:16pt'><b>"+l.quantite+"</b></td><td style='text-align:right'>"+px(l.prixCents,l.cout)+"</td><td>"+bc(l.barcode||l.sku,9)+"</td></tr>"}
function feuilleHtml(F){
  var d=new Date().toLocaleDateString("fr-FR");
  return F.map(function(f){return"<div class='fcmd' style='font-family:Arial,Helvetica,sans-serif;color:#000'><div style='display:flex;justify-content:space-between;align-items:flex-end;border-bottom:3px solid #1e8449;padding-bottom:4px'><div style='font-size:20pt;font-weight:900;color:#1e8449'>Commande "+esc(f.nom)+"</div><div style='font-size:10pt'>TURN SOCIETY · "+esc(MAG||"")+" · "+d+"</div></div>"
    +"<table style='width:100%;border-collapse:collapse;margin-top:8px;font-size:11pt'><tr style='text-align:left;border-bottom:2px solid #000'><th>Produit</th><th style='text-align:center'>Qté</th><th style='text-align:right'>Prix</th><th>Code-barres</th></tr>"
    +f.lignes.map(function(l){return feuilleLigne(l).replace(/<tr/g,"<tr style='border-bottom:1px solid #bbb'").replace(/<tr style='border-bottom:1px solid #bbb' style='/g,"<tr style='border-bottom:1px solid #bbb;")})
    .join("")+"</table><div style='margin-top:10px;font-size:13pt;text-align:right'><b>Total estimé : "+eur(f.totalCents)+"</b>"+(f.francoCents!=null?(f.francoCents-f.totalCents<=0?" · franco atteint ✅":" · franco "+eur(f.francoCents)+" : il manque "+eur(f.francoCents-f.totalCents)):"")+"</div></div>"}).join("")}
ACTS.cmdFeuille=function(b){
  var id=b.dataset.id||"";
  api("/achats/feuille"+(id?"?fournisseurId="+id:"")).then(function(d){
    if(!d.fournisseurs.length){alert("Aucune ligne dans le panier à imprimer.");return}
    impImprimer(feuilleHtml(d.fournisseurs),"",feuilleCss())}).catch(function(e){alert(e.message)})};
var ACCO={};
document.addEventListener('toggle',function(e){var t=e.target;if(t&&t.dataset&&t.dataset.acc)ACCO[t.dataset.acc]=t.open},true);
var TINTS=[["#eef6ff","#4a90d9"],["#effaf0","#4caf50"],["#fff6e6","#f5a623"],["#f6f0ff","#9b6fd6"],["#fff0f0","#e57373"]];
function cmdAjoutRapide(ctx,msg){var y=window.scrollY;return api("/achats").then(function(d){CMD=d;CMDF=null;CMDMSG=msg||"";render();window.scrollTo(0,y);var i=document.querySelector("input[data-ps='"+ctx+"']");if(i)i.focus()})}
var CAC=null;
function acHtml(){
  var h="<div class='card' style='background:#fff8e1;border-left:5px solid #f5a623'><div class='step'>⚡ Ajout rapide : pièce à commander</div><div class='sub'>Note la pièce ici, sans choisir de fournisseur. Celui qui commande la rangera dans le bon panier.</div>"
    +"<div class='dl' style='margin-top:6px'><input id='ac-l' class='lb' placeholder='Pièce à commander (nom, référence, modèle…)'><input id='ac-q' class='q' type='number' min='1' value='1'><button data-act='acAjoute'>Ajouter</button></div>";
  if(!CAC)return h+"<div class='muted'>Chargement…</div></div>";
  if(CAC.length){h+="<div class='step' style='margin-top:10px'>À classer ("+CAC.length+")</div>";
    CAC.forEach(function(l){h+="<div class='hrow' style='padding:6px 0;border-bottom:1px solid #eee;display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center'><b>"+esc(l.libelle)+"</b> × "+l.quantite+" <span class='muted'>"+esc(l.par||"")+(l.magasin?" · "+esc(l.magasin):"")+"</span>"
      +"<select id='acf-"+l.id+"' style='max-width:170px'><option value=''>Choisir le panier…</option>"+((CMD&&CMD.fournisseurs)||[]).map(function(f){return"<option value='"+f.id+"'>"+esc(f.nom)+"</option>"}).join("")+"</select><button class='sec' data-act='acRange' data-id='"+l.id+"'>→ Ranger dans ce panier</button><button class='link' data-act='acDel' data-id='"+l.id+"'>Retirer</button></div>"})}
  return h+"</div>"}
ACTS.acAjoute=function(){var t=v("ac-l");if(!t||!t.trim()){alert("Écris ce qu'il faut commander.");return}api("/achats/a-classer",{libelle:t,quantite:v("ac-q")}).then(function(d){CMDMSG=d.message;CAC=null;render()}).catch(function(e){alert(e.message)})};
ACTS.acRange=function(b){var f=v("acf-"+b.dataset.id);if(!f){alert("Choisis d'abord le panier.");return}api("/achats/a-classer/ranger",{id:+b.dataset.id,fournisseurId:+f}).then(function(d){CMDMSG=d.message;CAC=null;CMD=null;CMDF=null;render()}).catch(function(e){alert(e.message)})};
ACTS.acDel=function(b){api("/achats/a-classer/supprimer",{id:+b.dataset.id}).then(function(){CAC=null;render()}).catch(function(e){alert(e.message)})};
var MINQ="",MINR=null,MINSEL={};
function minHtml(){
  var h="<div class='card' style='background:#eef6ff;border-left:5px solid #4a90d9'><div class='step'>📉 Stock minimum par pièce</div><div class='sub'>Cherche une pièce (nom, code ou code-barres) et fixe son minimum : dès que le stock passe dessous, elle apparaît dans « À recommander ». Pas besoin d'ajouter une pièce puis de la fusionner.</div>"
    +"<div class='dl' style='margin-top:6px'><input id='mn-q' class='lb' placeholder='Pièce (nom, code, code-barres)' value='"+esc(MINQ)+"'><button class='sec' data-act='mnCherche'>Chercher</button></div>";
  if(MINR===undefined)return h+"<div class='muted'>Recherche…</div></div>";
  if(MINR){
    MINR.forEach(function(p){h+="<div class='dl' style='margin-top:6px;align-items:center'><input type='checkbox' data-act='mnSel' data-id='"+p.id+"'"+(MINSEL[p.id]?" checked":"")+" style='width:auto' title='Cocher pour fusionner'><div class='lb'><b>"+esc(p.nom)+"</b><div class='muted'>"+esc(p.code)+" · "+p.qte+" en stock · minimum actuel "+(p.min||0)+"</div></div><input id='mn-"+p.id+"' class='q' type='number' min='0' value='"+(p.min||0)+"' title='Stock minimum'><button data-act='mnSave' data-id='"+p.id+"'>Enregistrer</button></div>"});
    var sel=MINR.filter(function(p){return MINSEL[p.id]});
    if(MINR.length>1)h+="<div class='muted' style='margin-top:6px'>Pièces presque identiques avec des codes-barres différents ? Coche-les puis fusionne : le stock est additionné, les codes pointent vers la même fiche (la fiche du haut est gardée, le plus grand minimum aussi).</div>";
    if(sel.length>1)h+="<div class='actions'><button data-act='mnFusion'>🔗 Fusionner les "+sel.length+" cochées (stock total : "+sel.reduce(function(t,p){return t+p.qte},0)+")</button></div>";
    if(!MINR.length)h+="<div class='muted' style='margin-top:6px'>Aucune pièce trouvée.</div>";
    if(MINQ.trim())h+="<div class='dl' style='margin-top:8px;align-items:center'><div class='lb'><b>Pas dans la liste ?</b> Créer « "+esc(MINQ.trim())+" » (stock 0)</div><input id='mn-new' class='q' type='number' min='1' value='1' title='Minimum'><button class='sec' data-act='mnNew'>Créer avec ce minimum</button></div>"}
  return h+"</div>"}
ACTS.mnCherche=function(){MINQ=v("mn-q");if(!MINQ.trim()){MINR=null;render();return}MINR=undefined;render();api("/stock?q="+encodeURIComponent(MINQ.trim())).then(function(d){MINR=d.produits.slice(0,8);render()}).catch(function(e){MINR=null;alert(e.message);render()})};
ACTS.mnSave=function(b){api("/stock/maj",{id:+b.dataset.id,min:v("mn-"+b.dataset.id)||0}).then(function(){CMDMSG="Minimum enregistré.";RE=null;CMD=null;ACTS.mnCherche()}).catch(function(e){alert(e.message)})};
document.addEventListener("change",function(e){var t=e.target;if(t&&t.dataset&&t.dataset.act==="mnSel"){MINSEL[t.dataset.id]=t.checked;render()}});
ACTS.mnFusion=async function(){
  var sel=(MINR||[]).filter(function(p){return MINSEL[p.id]});if(sel.length<2)return;
  var k=sel[0];if(!confirm("Fusionner "+(sel.length-1)+" fiche(s) dans « "+k.nom+" » ? Leur stock est ajouté à celle-ci et leurs codes-barres pointent vers elle."))return;
  try{for(var i=1;i<sel.length;i++)await api("/stock/fusionner",{id:k.id,autre:sel[i].code});MINSEL={};RE=null;CMD=null;CMDMSG="Fiches fusionnées.";ACTS.mnCherche()}catch(e){alert(e.message);MINSEL={};ACTS.mnCherche()}};
ACTS.mnNew=function(){api("/stock/minimum-nouvelle",{nom:MINQ,code:/^[0-9A-Za-z._\\/-]{4,}$/.test(MINQ.trim())?MINQ.trim():"",min:v("mn-new")}).then(function(d){CMDMSG=d.message;RE=null;CMD=null;MINR=null;MINQ="";render()}).catch(function(e){alert(e.message)})};
function vCmd(){
  if(!CMD){app.innerHTML="<div class='card'>Chargement…</div>";api("/achats").then(function(d){return api("/stock/reappro?magasin="+encodeURIComponent(MAG||"")).then(function(r){RE=r;return d}).catch(function(){RE=null;return d})}).then(function(d){return api("/achats/reparations-ouvertes").then(function(r){REPS=r;return d}).catch(function(){REPS=[];return d})}).then(function(d){CMD=d;render()}).catch(function(e){app.innerHTML="<div class='card'>"+esc(e.message)+"</div>"});return}
  if(CMDF===null){CMDF=undefined;api("/achats/feuille").then(function(d){CMDF=d.fournisseurs;render()}).catch(function(){CMDF=[];render()})}
  if(CAC===null){CAC=undefined;api("/achats/a-classer").then(function(d){CAC=d.lignes;render()}).catch(function(){CAC=[];render()})}
  if(CCL===null){CCL=undefined;api("/commandes-clients").then(function(d){CCL=d.commandes;render()}).catch(function(){CCL=[];render()})}
  var h="<div class='step'>"+(CMD.magasin?"Commandes de la boutique de "+esc(CMD.magasin):"Commandes des deux boutiques")+"</div><div class='pmsg'>"+esc(CMDMSG)+"</div>";
  var rh="<div class='actions' style='justify-content:flex-end;margin:0 0 6px'><button class='sec' data-act='cmdAide' style='font-size:13px;padding:5px 10px' title='Comment envoyer un panier à un fournisseur'>🛒 Remplir le panier fournisseur ⓘ</button></div>"+minHtml();
  if(RE&&RE.produits.length){
    rh+="<div class='card'><div class='step'>À recommander : stock minimum atteint ("+RE.produits.length+")</div><div class='muted'>Suggestion pour "+esc(RE.magasin)+". Choisis le fournisseur et ajoute au panier.</div>";
    RE.produits.forEach(function(p){
      rh+="<div class='dl' style='margin-top:6px;align-items:center'><div class='lb'><b>"+esc(p.nom)+"</b><div class='muted'>"+p.qte+" en stock / minimum "+p.min+(p.enCommande?" · "+p.enCommande+" déjà en commande":"")+(p.emplacement?" · "+esc(p.emplacement):"")+"</div></div>"
        +"<input id='rq-"+p.id+"' class='q' type='number' min='1' value='"+p.aCommander+"' title='Quantité à commander'>"
        +"<select id='rf-"+p.id+"'>"+CMD.fournisseurs.map(function(f){return"<option value='"+f.id+"'>"+esc(f.nom)+"</option>"}).join("")+"</select>"
        +"<button data-act='cmdReappro' data-id='"+p.id+"'>Ajouter au panier</button></div>"});
    rh+="</div>"}
  h+="<div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(440px,1fr));gap:12px;align-items:start'><div>"+acHtml()+cclHtml()+"</div><div>"+rh+"</div></div><div class='actions'><button class='sec' data-act='cmdFeuille' data-id=''>🖨 Imprimer toutes les commandes (A4)</button></div>";
  if(!CMD.fournisseurs.length)h+="<div class='card'>Ajoute ton premier fournisseur dans Réglages → Fournisseurs (eWheel, ...). Chaque fournisseur a son panier.</div>";
  CMD.fournisseurs.forEach(function(f,fi){
    var tc=TINTS[fi%TINTS.length];
    var b="<div class='head muted' style='display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center'><span>✉ "+(f.email?esc(f.email):"<b>pas d'email</b>")+"</span><span>Franco : "+(f.francoCents!=null?eur(f.francoCents):"—")+"</span><span>Suivi : "+(f.mode==="unitaire"?"par produit":"par commande")+"</span><button class='link' data-act='fRegl' style='width:auto;margin:0'>Modifier dans Réglages → Fournisseurs</button></div>";
    b+=francoHtml(f);
    if(REC&&REC.fid===f.id)b+=recepHtml(f);
    b+="<div class='step' style='margin-top:10px'>Panier ("+f.panier.length+")</div>";
    if(f.panier.length)b+="<table class='devis' style='width:100%'><tr><th>Produit</th><th class='n'>Qté</th><th></th></tr>"+f.panier.map(function(l){return ligneCmd(l,"panier")}).join("")+"</table>";
    else b+="<div class='muted'>Panier vide.</div>";
    b+="<div style='margin-top:8px'>"+prodBox("cmd"+f.id)+"</div><div class='dl' style='margin-top:6px'><input id='cl-"+f.id+"' class='lb' placeholder='Ou saisie libre : produit / référence'><input id='cq-"+f.id+"' class='q' type='number' min='1' value='1'><button class='sec' data-act='cmdLigne' data-id='"+f.id+"'>Ajouter</button></div>";
    if(f.panier.length)b+="<div class='dl'><input id='cmd-num-"+f.id+"' placeholder='N° de commande fournisseur (facultatif)' class='lb'></div><div class='actions'><button data-act='cmdPasser' data-id='"+f.id+"'>Marquer comme commandé</button><button class='sec' data-act='cmdCopy' data-id='"+f.id+"'>Copier la commande</button><button class='sec' data-act='cmdEwCopy' data-id='"+f.id+"'>🛒 Remplir le panier eWheel</button><button class='sec' data-act='cmdFeuille' data-id='"+f.id+"'>🖨 Imprimer la feuille A4</button><button class='sec' data-act='cmdCsv' data-id='"+f.id+"'>Télécharger (CSV)</button>"
      +(f.email?"<a class='btn' href='mailto:"+esc(f.email)+"?subject="+encodeURIComponent("Commande TURN SOCIETY")+"&body="+encodeURIComponent(texteCommande(f))+"'>Envoyer par email</a>":"")+"</div><div class='muted'>L'envoi direct par l'API du fournisseur s'ajoute fournisseur par fournisseur.</div>";
    if(f.commandees.length){b+="<div class='step' style='margin-top:12px'>Commandé, en attente de réception ("+f.commandees.length+")</div>";
      if(f.mode==="unitaire")b+="<table class='devis' style='width:100%'><tr><th>Produit</th><th class='n'>Qté</th><th></th></tr>"+f.commandees.map(function(l){return ligneCmd(l,"commandee")}).join("")+"</table>";
      else{var gr={},ord=[];f.commandees.forEach(function(l){var k=l.commandeId||0;if(!gr[k]){gr[k]=[];ord.push(k)}gr[k].push(l)});
        ord.forEach(function(k){var ls=gr[k];b+="<div class='card' style='margin:6px 0'><div><span class='tag'>"+(k?cmdNum(k):"Commande")+"</span> <span class='muted'>"+ls.length+" produit"+(ls.length>1?"s":"")+"</span></div>"+(k?"<div class='dl' style='margin-top:4px'><input id='cn-"+k+"' value='"+esc(ls[0].numero||"")+"' placeholder='N° de commande fournisseur'><button class='sec' data-act='cmdNumero' data-cid='"+k+"'>OK</button></div>":"")+suiviHtml(ls[0])+"<table class='devis' style='width:100%'><tr><th>Produit</th><th class='n'>Qté</th><th></th></tr>"+ls.map(function(l){return ligneCmd(l,"commandee-g")}).join("")+"</table></div>"})}
      b+="<div class='actions'><button data-act='recOpen' data-id='"+f.id+"'>Réceptionner (scan)</button><button class='sec' data-act='cmdRecevoirTout' data-id='"+f.id+"'>Tout réceptionner</button></div>"}
    b+="<details style='margin-top:12px'"+((ACCO[f.id]||(HISTC&&HISTC.fid===f.id))?" open":"")+" data-acc='"+f.id+"'><summary style='cursor:pointer;font-weight:600'>Anciennes commandes</summary>";
    if(f.recues.length)b+="<div class='step' style='margin-top:8px'>Reçu cette semaine</div><table class='devis' style='width:100%'>"+f.recues.map(function(l){return ligneCmd(l,"recue")}).join("")+"</table>"+ecHtml(f);
    b+="<div class='actions' style='margin-top:6px'><button class='sec' data-act='histoOpen' data-id='"+f.id+"'>"+(HISTC&&HISTC.fid===f.id?"Masquer l'historique":"Historique des commandes")+"</button></div>"+(HISTC&&HISTC.fid===f.id?histoCmdHtml():"")+"</details>";
    var ouv=!!FOPEN[f.id]||(REC&&REC.fid===f.id)||(ECMD&&ECMD.fid===f.id);
    h+="<div class='card' style='background:"+tc[0]+";border-left:5px solid "+tc[1]+"'><button class='sec' style='width:100%;text-align:left;margin:0;font-size:18px' data-act='fToggle' data-id='"+f.id+"'>"+(ouv?"▾ ":"▸ ")+"<b>"+esc(f.nom)+"</b> <span class='muted'>· panier "+f.panier.length+" · commandé "+f.commandees.length+"</span></button>"+(ouv?"<div style='margin-top:8px'>"+b+"</div>":"")+"</div>"});
  app.innerHTML=h}
function cmdRun(p,msg){return p.then(function(d){HISTC=null;CCL=null;CMDF=null;CMDMSG=(d&&d.message)||msg||"";if(CMDMSG)toastOk(CMDMSG);CMD=null;render()}).catch(function(e){CMDMSG=e.message;toastKo(e.message);render()})}
ACTS.cmdAide=function(){var o=document.createElement("div");o.style.cssText="position:fixed;inset:0;background:rgba(20,30,25,.55);z-index:9600;display:flex;align-items:center;justify-content:center;padding:16px";
  o.innerHTML="<div class='card' style='max-width:620px;max-height:90vh;overflow:auto;padding:24px 28px'><div style='font-size:22px;font-weight:800;margin-bottom:8px'>🛒 Envoyer un panier à un fournisseur</div>"
  +"<div class='step'>1. Créer le fournisseur</div><div class='muted'>Dans Paramètres, section Fournisseurs, « Nouveau fournisseur » : son nom + son email de commande. Chaque fournisseur a son propre panier.</div>"
  +"<div class='step' style='margin-top:10px'>2. Remplir son panier</div><div class='muted'>Ouvre la carte du fournisseur, cherche la pièce (ou saisie libre) et ajoute-la avec la quantité. Les pièces de « À recommander » et de « À classer » se rangent aussi dans un panier.</div>"
  +"<div class='step' style='margin-top:10px'>3. Choisir comment l'envoyer</div><div class='muted'><b>Par email</b> : bouton « Envoyer par email » (il faut l'email du fournisseur enregistré). Ton mail s'ouvre avec la commande déjà écrite, tu cliques sur envoyer.<br><b>Copier la commande</b> : tu colles le texte dans le site du fournisseur, WhatsApp ou un message.<br><b>🛒 Remplir le panier eWheel</b> : un onglet eWheel s'ouvre avec les produits déjà dans le panier. Connecte-toi d'abord à eWheel, vérifie, puis valide toi-même.<br><b>🖨 Imprimer (A4)</b> : toutes les commandes sur une feuille.</div>"
  +"<div class='step' style='margin-top:10px'>4. Marquer comme commandé</div><div class='muted'>Une fois envoyé, clique « Marquer comme commandé » (tu peux noter le n° de commande du fournisseur). Les pièces passent en « Commandé, en attente de réception ». À l'arrivée : « Réceptionner (scan) ».</div>"
  +"<div class='step' style='margin-top:10px'>Remplissage automatique pour un autre fournisseur</div><div class='muted'>Aujourd'hui seul eWheel sait remplir son panier tout seul. Pour un autre fournisseur dont le site est sous Shopify, c'est faisable : il faut que les références (SKU) du panier soient celles de son site. Donne-moi son site et je l'ajoute. Sinon, utilise l'email ou la copie.</div>"
  +"<div class='actions' style='justify-content:flex-end;margin-top:16px'><button id='ca-ok'>Fermer</button></div></div>";
  document.body.appendChild(o);o.onclick=function(e){if(e.target===o)o.remove()};document.getElementById("ca-ok").onclick=function(){o.remove()}};
ACTS.cmdReappro=function(b){var id=+b.dataset.id,f=document.getElementById("rf-"+id);if(!f||!f.value){CMDMSG="Ajoute d'abord un fournisseur.";render();return}cmdRun(api("/stock/reappro/ajouter",{id:id,fournisseurId:+f.value,quantite:v("rq-"+id)}))};
ACTS.fRegl=function(){TAB="param";PSEC="fourn";FOURNP=null;render();window.scrollTo(0,0)};
ACTS.fSaveP=function(b){var id=+b.dataset.id;Promise.all([api("/achats/fournisseur/modifier",{id:id,email:v("fe-"+id),mode:v("fm-"+id)}),api("/achats/franco",{id:id,franco:v("fr-"+id)})]).then(function(){toastOk("Fournisseur enregistré.");FOURNP=null;CMD=null;CMDF=null;render()}).catch(function(e){alert(e.message)})};
ACTS.fAdd=function(){FOURNP=null;cmdRun(api("/achats/fournisseur",{nom:v("fn"),email:v("fe")}))};
ACTS.fMail=function(b){cmdRun(api("/achats/fournisseur/modifier",{id:+b.dataset.id,email:v("fe-"+b.dataset.id)}))};
ACTS.cmdLigne=function(b){var id=+b.dataset.id;cmdRun(api("/achats/ligne",{fournisseurId:id,libelle:v("cl-"+id),quantite:v("cq-"+id)}))};
ACTS.cmdPanier=function(b){var f=v("mv-"+b.dataset.id);if(!f){alert("Choisis d'abord le panier de destination.");return}cmdRun(api("/achats/ligne/panier",{id:+b.dataset.id,fournisseurId:+f}))};
ACTS.cmdDel=function(b){cmdRun(api("/achats/ligne/supprimer",{id:+b.dataset.id}))};
ACTS.cmdPasser=function(b){if(!confirm("Marquer ce panier comme commandé ? (pense à l'avoir envoyé au fournisseur)"))return;var ni=document.getElementById("cmd-num-"+b.dataset.id);cmdRun(api("/achats/commander",{fournisseurId:+b.dataset.id,numero:ni?ni.value:""}))};
ACTS.cmdNumero=function(b){var i=document.getElementById("cn-"+b.dataset.cid);api("/achats/commande/numero",{commandeId:+b.dataset.cid,numero:i?i.value:""}).then(function(){btnFlash(b,"✓");CMD=null;render()}).catch(function(e){alert(e.message)})};
ACTS.fMode=function(b){var f=trouveF(+b.dataset.id);cmdRun(api("/achats/fournisseur/modifier",{id:+b.dataset.id,mode:f&&f.mode==="unitaire"?"groupe":"unitaire"}))};
ACTS.cmdRatt=function(b){var s=document.getElementById("rt-"+b.dataset.id);if(!s||!s.value){alert("Choisis une prise en charge.");return}cmdRun(api("/achats/ligne/rattacher",{id:+b.dataset.id,repairId:+s.value}))};
ACTS.cmdDetach=function(b){cmdRun(api("/achats/ligne/rattacher",{id:+b.dataset.id,repairId:null}))};
ACTS.cmdSuivi=function(b){var i=document.getElementById("sv-"+b.dataset.id);api("/achats/ligne/suivi",{id:+b.dataset.id,suivi:i?i.value:""}).then(function(){btnFlash(b,"✓");CMD=null;render()}).catch(function(e){alert(e.message)})};
function demandeCases(lignes){var bo={};for(var i=0;i<lignes.length;i++){var l=lignes[i];if(!l.reparationId||l.pourClient)continue;var c=prompt("Dans quelle case est rangée la pièce « "+l.libelle+" » ? (ex : C3)","");if(c===null)return null;c=c.trim();if(!c){alert("La case de rangement est obligatoire.");return null}bo[l.id]=c}return bo}
function recPop(l,fin){
  var o=document.createElement("div");o.style.cssText="position:fixed;inset:0;background:rgba(20,30,25,.55);z-index:9600;display:flex;align-items:center;justify-content:center;padding:16px";
  var atelier=!!l.reparationId;
  function draw(B){
    var h="<div class='card' style='max-width:560px;max-height:90vh;overflow:auto;padding:16px 20px'><b>Où ranger « "+esc(l.libelle)+" » ?</b>";
    if(atelier){
      h+="<div class='muted' style='margin:6px 0'>Choisis un casier libre (🔓 = libérer un casier occupé).</div><div style='display:flex;flex-wrap:wrap;gap:6px'>"+(B||[]).map(function(x){
        var pris=x.repairId&&x.repairId!==l.reparationId;
        return pris?"<span style='display:inline-flex;gap:2px'><button class='sec' disabled style='opacity:.55;padding:4px 8px'>"+esc(x.nom)+"<br><span style='font-size:10px'>"+esc((x.client||"").slice(0,14))+"</span></button><button class='sec' data-k='lib' data-b='"+esc(x.nom)+"' data-c='"+esc(x.client||"")+"' style='padding:4px 6px' title='Libérer ce casier'>🔓</button></span>":"<button data-k='case' data-b='"+esc(x.nom)+"' style='padding:4px 10px'>"+esc(x.nom)+"</button>"}).join("")+"</div>"}
    else h+="<div class='muted' style='margin:6px 0'>Pièce pour le stock : emplacement (facultatif).</div><input id='rp-emp' placeholder='Emplacement (ex : étagère B2)'><div class='actions'><button data-k='stock'>📦 Ranger en stock</button></div>";
    h+="<div class='actions' style='margin-top:10px'><button class='sec' data-k='non'>Annuler</button></div></div>";
    o.innerHTML=h}
  draw([]);document.body.appendChild(o);
  var charge=function(){api("/boites").then(function(d){draw(d.boites)}).catch(function(){})};
  if(atelier)charge();
  o.onclick=function(e){var t=e.target;while(t&&t!==o&&!(t.dataset&&t.dataset.k))t=t.parentNode;if(!t||t===o)return;var k=t.dataset.k;
    if(k==="non"){o.remove();return}
    if(k==="lib"){if(!confirm("Libérer le casier "+t.dataset.b+(t.dataset.c?" (pièces de "+t.dataset.c+")":"")+" ?"))return;api("/boites/liberer",{nom:t.dataset.b}).then(charge).catch(function(er){alert(er.message)});return}
    if(k==="case"){var bo={};bo[l.id]=t.dataset.b;o.remove();fin({boites:bo});return}
    if(k==="stock"){var em={};em[l.id]=(document.getElementById("rp-emp")||{}).value||"";o.remove();fin({emplacements:em})}}}
function prevenirApres(f){if(!f||!f.reparationId)return Promise.resolve();
  if(!confirm("Prévenir "+(f.client||"le client")+" que sa pièce est arrivée ?\\n\\nOK = envoyer le message maintenant (email / SMS)."))return Promise.resolve();
  return api("/reparations/prevenir-piece",{repairId:f.reparationId}).then(function(d){if(d.envoye)toastOk(d.message);else alert(d.message)}).catch(function(e){alert(e.message)})}
ACTS.cmdRecevoir=function(b){var id=+b.dataset.id,f=(CMD&&CMD.fournisseurs||[]).reduce(function(a,x){return a.concat(x.panier,x.commandees)},[]).filter(function(l){return l.id===id})[0];
  var go=function(extra){var body={id:id};for(var k in extra)body[k]=extra[k];return cmdRun(api("/achats/recevoir",body)).then(function(){return prevenirApres(f)})};
  if(f&&(!f.reparationId||!f.pourClient)){recPop(f,go);return}
  if(f&&f.reparationId&&f.pourClient){cmdRun(api("/achats/recevoir",{id:id})).then(function(){return prevenirApres(f)}).then(function(){if(!confirm("Pièce reçue. Encaisser le client maintenant (le devis devient la facture) ?"))return;ouvrirFiche(f.reparationId).then(function(){return ACTS.facturer({dataset:{id:String(f.reparationId),m:"paiement"}})}).catch(function(e){alert(e.message)})});return}
  var bo=f?demandeCases([f]):{};if(bo===null)return;go({boites:bo})};
ACTS.cmdRecevoirTout=function(b){var f=trouveF(+b.dataset.id);if(!f)return;var bo=demandeCases(f.commandees);if(bo===null)return;var lg=f.commandees.slice();cmdRun(api("/achats/recevoir",{ids:lg.map(function(l){return l.id}),boites:bo})).then(function(){var vus={},ch=Promise.resolve();lg.forEach(function(l){if(l.reparationId&&!vus[l.reparationId]){vus[l.reparationId]=1;ch=ch.then(function(){return prevenirApres(l)})}})})};
ACTS.cmdCopy=function(b){var f=trouveF(+b.dataset.id);if(!f)return;var t=texteCommande(f);
  if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){CMDMSG="Commande copiée.";render()},function(){alert(t)});else alert(t)};

function EWB(){
  var run=function(txt){
    if(!txt||!txt.trim()){alert("FS : aucune commande reçue. Retourne dans FS, clique sur Copier pour le panier fournisseur, puis re-clique sur ce favori.");return}
    alert("FS : "+txt.trim().split("\\n").length+" ligne(s) lues, ajout au panier en cours... (clique OK et patiente)");
    var L=txt.split("\\n"),ok=[],ko=[],i=0;
    var next=function(){
      if(i>=L.length){alert("Panier rempli : "+ok.length+" ligne(s) ajoutée(s)."+(ko.length?"\\nNON ajoutées (à faire à la main) :\\n"+ko.join("\\n"):"")+"\\nVérifie le panier puis valide toi-même.");location.href="/cart";return}
      var ln=L[i++].trim();if(!ln){next();return}
      var p=ln.split("\t");if(p.length<2)p=ln.split(";");
      var sku=(p[0]||"").trim(),q=parseInt(p[1],10)||1;
      fetch("/search/suggest.json?q="+encodeURIComponent(sku)+"&resources[type]=product&resources[limit]=5").then(function(r){return r.json()}).then(function(j){
        var ps=(j.resources&&j.resources.results&&j.resources.results.products)||[];
        var find=function(k){
          if(k>=ps.length){ko.push(sku+" x"+q+" (introuvable)");next();return}
          fetch("/products/"+ps[k].handle+".js").then(function(r){return r.json()}).then(function(pr){
            var v=null;for(var a=0;a<pr.variants.length;a++){var vs=(pr.variants[a].sku||"").toLowerCase(),ws=sku.toLowerCase();if(vs===ws||vs===ws+"-iu")v=pr.variants[a]}
            if(!v){find(k+1);return}
            if(!v.available){ko.push(sku+" x"+q+" (rupture)");next();return}
            fetch("/cart/add.js",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({items:[{id:v.id,quantity:q}]})}).then(function(r){if(r.ok){ok.push(sku)}else{ko.push(sku+" x"+q+" (refusé)")}next()}).catch(function(){ko.push(sku+" (erreur)");next()});
          }).catch(function(){find(k+1)});
        };
        find(0);
      }).catch(function(){ko.push(sku+" (erreur)");next()});
    };
    next();
  };
  if(location.hash.indexOf("#fs=")===0){var hx=decodeURIComponent(location.hash.slice(4));history.replaceState(null,"",location.pathname);run(hx)}else if(navigator.clipboard&&navigator.clipboard.readText){navigator.clipboard.readText().then(run,function(){run(prompt("Colle la commande copiée depuis FS :"))})}else{run(prompt("Colle la commande copiée depuis FS :"))}
}
function ewLien(){return "javascript:("+encodeURIComponent(EWB.toString())+")()"}
ACTS.cmdEwCopy=function(b){var f=trouveF(+b.dataset.id);if(!f)return;
  var w=window.open("","_blank");if(w)w.document.write("Préparation du panier eWheel...");
  api("/achats/lien-panier",{fournisseurId:f.id}).then(function(d){
    if(!d.url){if(w)w.close();alert("Rien à ajouter."+(d.ko.length?"\\n"+d.ko.join("\\n"):""));return}
    if(w)w.location.href=d.url;else location.href=d.url;
    CMDMSG="Panier eWheel ouvert ("+d.ajoutes+" produit(s)). Vérifie-le puis valide."+(d.ko.length?" NON ajoutés : "+d.ko.join(", "):"");render()}).catch(function(e){if(w)w.close();alert(e.message)})};
ACTS.cmdCsv=function(b){var f=trouveF(+b.dataset.id);if(!f)return;
  var blob=new Blob([csvCommande(f)],{type:"text/csv"}),a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="commande-"+f.nom.replace(/[^a-z0-9]+/gi,"-")+".csv";document.body.appendChild(a);a.click();a.remove()};
document.addEventListener("change",function(e){var t=e.target;if(!t||!t.dataset||t.dataset.act!=="cmdQte")return;api("/achats/ligne/maj",{id:+t.dataset.id,quantite:t.value}).then(function(){CMD=null;CMDMSG="";}).catch(function(err){CMDMSG=err.message})});
ACTS.remCli=async function(b){try{await api("/devis-lignes/remise-client",{id:+b.dataset.id,valeur:b.dataset.v==='1'});if(typeof recharger==='function'&&FICHE)await recharger(FICHE.id);else render()}catch(e){alert(e.message)}};
function choixFournisseur(){return new Promise(async function(res){
  var fs=[];try{fs=(await api("/achats/fournisseurs")).fournisseurs}catch(e){}
  var o=document.createElement("div");o.style.cssText="position:fixed;inset:0;background:rgba(20,30,25,.55);z-index:9600;display:flex;align-items:center;justify-content:center";
  o.innerHTML="<div class='card' style='padding:26px 34px;text-align:center;min-width:340px;max-width:92vw'><div style='font-size:22px;font-weight:800;margin-bottom:12px'>🛒 Ajouter au panier de quel fournisseur ?</div><div class='actions' style='justify-content:center;flex-wrap:wrap'>"+fs.map(function(f){return"<button data-f='"+f.id+"' style='font-size:20px;padding:14px 26px'>"+esc(f.nom)+"</button>"}).join("")+"<button class='sec' data-f='*' style='font-size:20px;padding:14px 26px'>Autre fournisseur</button></div><div style='margin-top:12px'><button class='link' data-f=''>Annuler</button></div></div>";
  document.body.appendChild(o);
  o.addEventListener("click",function(e){var t=e.target;if(!t||t.dataset.f===undefined)return;var x=t.dataset.f;o.remove();
    if(!x){res(null);return}
    if(x==="*"){var n=prompt("Nom du fournisseur ?","");if(!n||!n.trim()){res(null);return}res({nom:n.trim()});return}
    res({id:+x})})})}
ACTS.aCommander=async function(b){var id=+b.dataset.id;var ch=await choixFournisseur();if(!ch)return;
  try{var r=await api("/achats/depuis-devis",ch.id?{devisLigneId:id,fournisseurId:ch.id}:{devisLigneId:id,fournisseurNom:ch.nom});DEVHINT=r.message||"";CMD=null;await recharger(FICHE.id)}catch(err){alert(err.message)}};
// ---------- Historique des commandes fournisseur ----------
var HISTC=null;
function dateHeure(d){try{var x=new Date(d);return x.toLocaleDateString("fr-FR")+" à "+x.toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"})}catch(e){return d||""}}
ACTS.histoOpen=async function(b){var id=+b.dataset.id;if(HISTC&&HISTC.fid===id){HISTC=null;render();return}
  try{var g=await api("/achats/historique?fournisseurId="+id);HISTC={fid:id,groupes:g};render()}catch(e){alert(e.message)}};
function cmdNum(id){return"CMD-"+("0000"+id).slice(-4)}
var HISTOPEN=0;
ACTS.histoCmd=function(b){var id=+b.dataset.id;HISTOPEN=HISTOPEN===id?0:id;render()};
function histoCmdHtml(){
  var g=HISTC.groupes;
  if(!g.length)return"<div class='card'><div class='muted'>Aucune commande passée avec ce fournisseur pour l'instant.</div></div>";
  return"<div class='card'><div class='step'>Historique des commandes</div><div class='muted'>Clique sur une commande pour voir ce qui a été commandé.</div>"+g.map(function(c){
    var tout=c.lignes.every(function(l){return l.statut==="recue"}),nb=c.lignes.reduce(function(s,l){return s+l.quantite},0),ouvert=HISTOPEN===c.id;
    var h="<button class='sec hrow' data-act='histoCmd' data-id='"+c.id+"'><b>"+cmdNum(c.id)+"</b> · "+esc(dateHeure(c.date))+" · "+nb+" article"+(nb>1?"s":"")+" <span class='tag "+(tout?"ok":"warn")+"'>"+(tout?"Reçue en entier":"En attente")+"</span></button>";
    if(ouvert)h+="<div class='card' style='margin:0 0 8px'><b>Commande "+cmdNum(c.id)+"</b> du "+esc(dateHeure(c.date))
      +"<table class='devis' style='width:100%'><tr><th>Produit</th><th class='n'>Qté</th><th></th></tr>"+c.lignes.map(function(l){return"<tr><td>"+esc(l.libelle)+refsCmd(l)+(l.client?"<div class='muted'>Pour "+esc(l.client)+(l.reparationId?" ("+pcn(l.reparationId)+")":"")+"</div>":"")+"</td><td class='n'>"+esc(l.quantite)+"</td><td class='n'>"+(l.statut==="recue"?"<span class='tag ok'>Reçue le "+esc(day(l.recueLe))+"</span>":"<span class='tag warn'>Commandée</span>")+"</td></tr>"}).join("")+"</table></div>";
    return h}).join("")+"</div>"}
// ---------- Réception par scan ----------
var REC=null;
function recNorm(c){return String(c||"").trim().toLowerCase()}
ACTS.recOpen=function(b){REC={fid:+b.dataset.id,scans:{},bad:[],extra:[],msg:"Scanne les produits reçus."};render();setTimeout(function(){var i=document.getElementById("rc");if(i)i.focus()},50)};
ACTS.recClose=function(){REC=null;render()};
ACTS.cmdEan=function(b){var c=prompt("Code EAN13 à rattacher (celui d'un produit déjà en stock = fusion). Vide = retirer :",b.dataset.c||"");if(c===null)return;api("/achats/ligne/ean",{id:+b.dataset.id,code:c}).then(function(d){CMDMSG=d.message;CMD=null;render()}).catch(function(e){alert(e.message)})};
ACTS.cmdPrix=function(b){var p=prompt("Prix de vente TTC en € (appliqué à la fiche stock à la réception). Vide = ne rien changer :",b.dataset.p||"");if(p===null)return;api("/achats/ligne/prix",{id:+b.dataset.id,prix:p}).then(function(d){CMDMSG=d.message;CMD=null;render()}).catch(function(e){alert(e.message)})};
function recRender(){var i=document.getElementById('rc'),val=i?i.value:'';render();var j=document.getElementById('rc');if(j){j.value=val;j.focus()}}
ACTS.recPlus=function(b){if(!REC)return;var id=b.dataset.id;REC.scans[id]=(REC.scans[id]||0)+1;recRender()};
ACTS.recMoins=function(b){if(!REC)return;var id=b.dataset.id;REC.scans[id]=Math.max(0,(REC.scans[id]||0)-1);recRender()};
async function recepScan(code){
  var f=REC&&trouveF(REC.fid);if(!f)return;
  var c=recNorm(code),ligne=f.commandees.filter(function(l){return(l.barcode&&recNorm(l.barcode)===c)||(l.sku&&recNorm(l.sku)===c)})[0];
  if(!ligne){
    try{var r=await api("/code?q="+encodeURIComponent(code));
      if(r.produit)ligne=f.commandees.filter(function(l){return l.variantId&&l.variantId===r.produit.variantId})[0]}catch(e){}}
  if(ligne){bipOk();REC.scans[ligne.id]=(REC.scans[ligne.id]||0)+1;REC.msg="✓ "+ligne.libelle}
  else{
    var pr=null;try{var r2=await api("/code?q="+encodeURIComponent(code));pr=r2.produit||null}catch(e2){}
    REC.extra=REC.extra||[];
    var ex=REC.extra.filter(function(x){return x.code===c})[0];
    if(ex)ex.quantite+=1;else REC.extra.push({code:c,libelle:pr?pr.libelle:code,sku:pr?(pr.sku||""):"",barcode:pr?(pr.barcode||""):code,variantId:pr?(pr.variantId||""):"",quantite:1});
    bipOk();REC.msg="➕ Pas commandé dans l'app : "+(pr?pr.libelle:code)+" (ajouté comme reçu)"}
  render();setTimeout(function(){var i=document.getElementById("rc");if(i)i.focus()},50)}
var ECMD={fid:0,sel:null,msg:""};
function ecHtml(f){
  var h="<div class='card' style='margin-top:10px;background:#fafafa'><div class='step'>Étiquettes des produits reçus</div><div class='actions'>"
    +"<button data-act='ecUn' data-id='"+f.id+"'>Tout en 1 exemplaire</button>"
    +"<button data-act='ecQte' data-id='"+f.id+"'>Tout selon les quantités</button>"
    +"<button class='sec' data-act='ecChoix' data-id='"+f.id+"'>Choisir les étiquettes</button></div>";
  if(ECMD.fid===f.id&&ECMD.sel){
    h+="<table class='devis' style='width:100%;margin-top:8px'><tr><th></th><th>Produit</th><th class='n'>Étiquettes</th></tr>"+f.recues.map(function(l){
      var on=ECMD.sel[l.id]!==undefined;
      return"<tr><td><input type='checkbox' data-act='ecChk' data-id='"+l.id+"'"+(on?" checked":"")+"></td><td>"+esc(l.libelle)+"</td><td class='n'><input type='number' min='1' max='200' style='width:70px' data-act='ecNb' data-id='"+l.id+"' value='"+(on?ECMD.sel[l.id]:l.quantite)+"'></td></tr>"}).join("")+"</table>"
      +"<div class='actions'><button data-act='ecSel' data-id='"+f.id+"'>Créer les étiquettes cochées</button></div>"}
  if(ECMD.msg&&ECMD.fid===f.id)h+="<div class='muted'>"+esc(ECMD.msg)+"</div>";
  return h+"</div>"}
async function ecCreer(f,mode){
  var L=f.recues.filter(function(l){return mode!=="sel"||ECMD.sel[l.id]!==undefined});
  if(!L.length){ECMD.msg="Coche au moins un produit.";render();return}
  ECMD.fid=f.id;ECMD.msg="Préparation des étiquettes...";render();
  for(var i=0;i<L.length;i++){
    var l=L[i],code=l.barcode||l.sku||"",prix="0",titre=l.libelle;
    var nb=mode==="un"?1:mode==="qte"?l.quantite:ECMD.sel[l.id];
    try{
      if(code){var r=await api("/code?q="+encodeURIComponent(code));
        if(r.produit&&r.produit.prix!==undefined)prix=String(r.produit.prix);
        else{var lc=await api("/stock/scan",{magasin:MAG||"",code:code,local:true});if(lc.produit)prix=(lc.produit.prixCents/100).toFixed(2)}}
    }catch(e){}
    ETQ.push({titre:titre,prix:prix,barcode:l.barcode||"",sku:l.sku||"",qte:Math.max(1,Math.min(200,nb||1))})}
  ECMD.msg="";ECMD.sel=null;TAB="etq";render()}
ACTS.ecUn=function(b){var f=trouveF(+b.dataset.id);if(f)ecCreer(f,"un")};
ACTS.ecQte=function(b){var f=trouveF(+b.dataset.id);if(f)ecCreer(f,"qte")};
ACTS.ecChoix=function(b){var id=+b.dataset.id,f=trouveF(id);if(!f)return;ECMD.fid=id;ECMD.sel={};f.recues.forEach(function(l){ECMD.sel[l.id]=l.quantite});render()};
ACTS.ecSel=function(b){var f=trouveF(+b.dataset.id);if(f)ecCreer(f,"sel")};
document.addEventListener("change",function(e){var t=e.target;if(!t||!t.dataset||!ECMD.sel)return;
  if(t.dataset.act==="ecChk"){var id=+t.dataset.id;if(t.checked){var n=document.querySelector("input[data-act=ecNb][data-id='"+id+"']");ECMD.sel[id]=Math.max(1,Number(n&&n.value)||1)}else delete ECMD.sel[id]}
  if(t.dataset.act==="ecNb"&&ECMD.sel[+t.dataset.id]!==undefined)ECMD.sel[+t.dataset.id]=Math.max(1,Math.min(200,Number(t.value)||1))});

function recepHtml(f){
  var ok=0,manque=[],trop=[];
  var rows=f.commandees.map(function(l){
    var n=REC.scans[l.id]||0,st;
    if(n===l.quantite){ok++;st="<span class='tag ok'>OK</span>"}
    else if(n>l.quantite){trop.push(l.libelle+" ("+n+" scannés pour "+l.quantite+")");st="<span class='tag warn'>En trop</span>"}
    else{manque.push(l.libelle+" ("+n+"/"+l.quantite+")");st="<span class='tag warn'>Manque "+(l.quantite-n)+"</span>"}
    return"<tr><td>"+esc(l.libelle)+refsCmd(l)+"</td><td class='n'>"+n+" / "+l.quantite+"</td><td class='n'>"+st+" <button class='sec' data-act='recMoins' data-id='"+l.id+"'>-</button> <button class='sec' data-act='recPlus' data-id='"+l.id+"'>+</button></td></tr>"}).join("");
  var tout=!manque.length&&!trop.length&&!REC.bad.length;
  var ext=REC.extra||[];
  var h="<div class='card' style='border:2px solid #111'><div class='step'>Réception de la commande "+esc(f.nom)+"</div>"
    +"<div class='dl'><input id='rc' class='lb' placeholder='Scanne un produit (ou tape le code puis Entrée)' autocomplete='off'><button data-act='recClose' class='sec'>Fermer</button></div>"
    +"<div class='muted'>"+esc(REC.msg)+"</div>"
    +"<table class='devis' style='width:100%'><tr><th>Produit</th><th class='n'>Scanné</th><th></th></tr>"+rows+"</table>";
  if(ext.length)h+="<div class='card' style='margin:8px 0;background:#eef6ff'><div class='step'>➕ Reçu sans avoir été commandé</div><table class='devis' style='width:100%'>"+ext.map(function(x,i){var inc=x.libelle===x.code||x.libelle===x.barcode;return"<tr><td>"+(inc?"<span class='tag warn'>Produit inconnu : tape son nom</span><br>":"")+"<input class='lb' data-xn='"+i+"' value='"+esc(inc?"":x.libelle)+"' placeholder='Nom du produit' style='width:100%'><div class='muted'>"+esc(x.barcode||x.code||"")+" · prix de vente TTC <input class='p' data-xp='"+i+"' value='"+esc(x.prix||"")+"' placeholder='0,00' style='width:80px'> €</div></td><td class='n'>"+x.quantite+"</td><td class='n'><button class='sec' data-act='recXMoins' data-i='"+i+"'>-</button> <button class='sec' data-act='recXPlus' data-i='"+i+"'>+</button></td></tr>"}).join("")+"</table><div class='muted'>Enregistré directement comme reçu à la validation (et ajouté au stock).</div></div>";
  if(tout)h+="<div class='rec-ok'><b>✅ Tout est bon : la commande est complète.</b></div>";
  else{
    h+="<div class='rec-ko'><b>⚠ Écarts :</b>";
    if(manque.length)h+="<div>Manquant : "+esc(manque.join(" ; "))+"</div>";
    if(trop.length)h+="<div>En trop : "+esc(trop.join(" ; "))+"</div>";
    if(REC.bad.length)h+="<div>Hors commande : "+esc(REC.bad.join(", "))+"</div>";
    h+="</div>"}
  h+="<div class='actions'><button data-act='recValide'"+(ok||ext.length?"":" disabled")+">Valider la réception ("+ok+" ligne"+(ok>1?"s":"")+" complète"+(ok>1?"s":"")+(ext.length?" + "+ext.length+" hors commande":"")+")</button></div>"
    +"<div class='muted'>Seules les lignes complètes sont réceptionnées. Le reste reste « commandé ».</div></div>";
  return h}
ACTS.recValide=function(){
  var f=REC&&trouveF(REC.fid);if(!f)return;
  var ids=f.commandees.filter(function(l){return(REC.scans[l.id]||0)===l.quantite}).map(function(l){return l.id});
  var ex=(REC.extra||[]).slice();
  var sans=ex.filter(function(x){return !String(x.libelle||'').trim()||x.libelle===x.code||x.libelle===x.barcode});if(sans.length){alert('Donne un nom aux produits inconnus (ligne bleue) avant de valider : '+sans.map(function(x){return x.barcode||x.code}).join(', '));return}
  if(!ids.length&&!ex.length)return;
  var bo=demandeCases(f.commandees.filter(function(l){return ids.indexOf(l.id)>=0}));if(bo===null)return;
  var fid=f.id;REC=null;
  cmdRun((async function(){var r1=null;if(ids.length)r1=await api("/achats/recevoir",{ids:ids,boites:bo});if(ex.length)return await api("/achats/recevoir-hors",{fournisseurId:fid,lignes:ex});return r1})())};
document.addEventListener("input",function(e){var t=e.target;if(!t||!t.dataset||!REC||!REC.extra)return;if(t.dataset.xn!==undefined&&REC.extra[+t.dataset.xn]){REC.extra[+t.dataset.xn].libelle=t.value;REC.extra[+t.dataset.xn].nomSaisi=true}if(t.dataset.xp!==undefined&&REC.extra[+t.dataset.xp])REC.extra[+t.dataset.xp].prix=t.value});
ACTS.recXPlus=function(b){if(REC&&REC.extra[+b.dataset.i]){REC.extra[+b.dataset.i].quantite+=1;recRender()}};
ACTS.recXMoins=function(b){if(!REC||!REC.extra[+b.dataset.i])return;var x=REC.extra[+b.dataset.i];x.quantite-=1;if(x.quantite<=0)REC.extra.splice(+b.dataset.i,1);recRender()};
document.addEventListener("keydown",function(e){var t=e.target;if(t&&t.id==="rc"&&e.key==="Enter"){var c=t.value.trim();t.value="";if(c)recepScan(c)}});
ACTS.clientPrevenu=function(b){api("/reparations/client-prevenu",{repairId:+b.dataset.id}).then(function(){return recharger(+b.dataset.id)}).catch(function(e){alert(e.message)})};
ACTS.cclLien=function(b){var l=(CCL||[]).filter(function(x){return x.id===+b.dataset.id})[0];if(!l)return;
  var u=prompt("Lien pour commander « "+l.libelle+" » (colle l adresse de la page produit). Vide = retirer le lien :",l.lien||"");if(u===null)return;
  api("/achats/ligne/lien",{id:l.id,lien:u.trim()}).then(function(){CCL=null;render()}).catch(function(e){alert(e.message)})};
`;
