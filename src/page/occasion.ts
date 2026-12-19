export const OCCASION = `// ---------- Pièces d'occasion (onglet Stock > Pièces d'occasion) ----------
var OCC={list:null,etats:[],msg:"",f:"tous",q:"",nouv:false,open:0,files:[],filesEdit:[],ph:{}};
function occChargement(){api("/occasions").then(function(d){OCC.list=d.pieces;OCC.etats=d.etats||[];render()}).catch(function(e){OCC.list=[];OCC.msg=e.message;render()})}
function occMien(p){return ROLE==="admin"||!MAG||p.magasin===MAG}
function occImg(id,taille){
  if(OCC.ph[id])return"<img src='"+OCC.ph[id]+"' data-act='occAgrandir' data-id='"+id+"' style='width:"+taille+"px;height:"+taille+"px;object-fit:cover;cursor:pointer;border:1px solid #d3dbd5'>";
  if(OCC.ph[id]===undefined){OCC.ph[id]="";api("/occasions/photo/lire",{id:id}).then(function(d){OCC.ph[id]="data:"+d.mime+";base64,"+d.data;render()}).catch(function(){OCC.ph[id]=""})}
  return"<span class='muted' style='display:inline-block;width:"+taille+"px'>…</span>"}
function vOcc(){
  if(OCC.list===null){occChargement();return"<div class='card'>Chargement…</div>"}
  var q=OCC.q.toLowerCase();
  var liste=OCC.list.filter(function(p){return(OCC.f==="tous"||p.magasin===OCC.f)&&(!q||(p.nom+" "+p.numero+" "+p.emplacement+" "+p.description).toLowerCase().indexOf(q)>=0)});
  var h=(OCC.msg?"<div class='pmsg'>"+esc(OCC.msg)+"</div>":"");
  h+="<div class='card' style='background:#fff4e0'><div class='head'><div class='step'>♻ Pièces d'occasion ("+liste.length+")</div><input id='occq' class='lb' placeholder='Chercher (nom, emplacement…)' value='"+esc(OCC.q)+"'></div>"
    +"<div class='muted'>Les pièces d'occasion des deux boutiques sont ici : si une pièce manque chez toi, regarde si l'autre boutique l'a. Tu ne modifies que celles de ta boutique.</div>"
    +"<div class='actions'>"+["tous","Amiens","Rouen"].map(function(m){return"<button class='"+(OCC.f===m?"":"sec")+"' data-act='occFiltre' data-m='"+m+"'>"+(m==="tous"?"Les deux boutiques":m+(m===MAG?" (mon magasin)":""))+"</button>"}).join("")+"<button data-act='occNouv'>＋ Nouvelle pièce d'occasion</button></div></div>";
  if(OCC.nouv)h+=occForm();
  if(!liste.length)h+="<div class='card'>Aucune pièce d'occasion.</div>";
  h+=liste.map(occCarte).join("");
  return h}
function occForm(){
  return"<div class='card' style='border:2px solid #e0a200'><div class='step'>Nouvelle pièce d'occasion</div>"
    +"<div class='dl'><input id='oc-n' class='lb' placeholder='Nom de la pièce (ex : Contrôleur Kukirin G3 48V)'><select id='oc-s'><option value=''>État…</option>"+OCC.etats.map(function(e){return"<option>"+esc(e)+"</option>"}).join("")+"</select></div>"
    +"<div class='dl'><textarea id='oc-d' rows='3' class='lb' style='width:100%' placeholder='Description écrite : compatibilité, ce qui a été testé, défauts éventuels…'></textarea></div>"
    +"<div class='dl'><input id='oc-p' class='p' placeholder='Prix de vente TTC'><input id='oc-a' class='p' placeholder='Achat HT (facultatif)'><input id='oc-q' class='q' type='number' min='1' value='1' title='Quantité'><input id='oc-e' class='q' placeholder='Empl. (A11)' title='Emplacement'></div>"
    +"<div class='dl'><label class='sec' style='display:inline-block;padding:10px 14px;cursor:pointer;border:1px solid #bbb'>📷 Ajouter des photos<input id='oc-f' type='file' accept='image/*' multiple style='display:none'></label><span class='muted'>"+(OCC.files.length?OCC.files.length+" photo"+(OCC.files.length>1?"s":"")+" prête"+(OCC.files.length>1?"s":""):"Aucune photo pour l'instant (8 maximum)")+"</span></div>"
    +"<div class='actions'><button data-act='occCreer'>Enregistrer</button><button data-act='occCreer' data-shop='1'>Enregistrer et créer la fiche Shopify</button><button class='sec' data-act='occNouv'>Annuler</button></div></div>"}
function occCarte(p){
  var mien=occMien(p),autre=!!MAG&&p.magasin!==MAG,op=OCC.open===p.id;
  var h="<div class='card' style='"+(autre?"background:#f3f6ff;":"background:#fff8ec;")+"border-left:6px solid #e0a200'><div style='display:flex;gap:12px;flex-wrap:wrap'>"
    +"<div style='display:flex;gap:4px;flex-wrap:wrap;max-width:210px'>"+(p.photos.length?p.photos.slice(0,2).map(function(i){return occImg(i,96)}).join(""):"<div class='muted' style='width:96px;height:96px;display:flex;align-items:center;justify-content:center;border:1px dashed #bbb'>Pas de photo</div>")+"</div>"
    +"<div style='flex:1 1 240px'><b>"+esc(p.nom)+"</b> <span class='tag warn'>OCCASION</span> <span class='tag'>"+esc(p.magasin)+"</span>"
    +"<div class='muted'>"+esc(p.numero)+(p.etat?" · "+esc(p.etat):"")+(p.emplacement?" · 📍 "+esc(p.emplacement):"")+" · quantité "+p.qte+"</div>"
    +(p.description?"<div style='margin-top:4px'>"+esc(p.description)+"</div>":"")
    +(autre?"<div class='muted' style='margin-top:4px'>👀 En stock chez "+esc(p.magasin)+" : lecture seule (appelle la boutique pour la récupérer).</div>":"")
    +"</div><div style='text-align:right'><div style='font-size:20px;font-weight:700'>"+eur(p.prixCents)+"</div>"+(p.achatHtCents!=null&&ROLE==="admin"?"<div class='muted'>achat HT "+eur(p.achatHtCents)+"</div>":"")+"</div></div>";
  h+="<div class='actions'>";
  if(mien){
    h+="<button data-act='occVendre' data-id='"+p.id+"'>🛒 Vendre en caisse</button>";
    h+="<button class='sec' data-act='occEtq' data-id='"+p.id+"' title='Étiquette à coller, code-barres à scanner'>🏷 Étiquette</button>";
    if(p.shopifyUrl)h+="<a class='sec' style='display:inline-block;padding:12px 16px' target='_blank' href='"+esc(p.shopifyUrl)+"'>🛍 Fiche Shopify</a>";
    else h+="<button class='sec' data-act='occShopify' data-id='"+p.id+"'>🛍 Pousser sur Shopify</button>";
    h+="<button class='sec' data-act='occOpen' data-id='"+p.id+"'>✏ Modifier / photos</button><button class='link' data-act='occRetirer' data-id='"+p.id+"'>Retirer</button>"}
  h+="</div>";
  if(op&&mien){
    h+="<div class='dl' style='margin-top:8px'><input id='oe-n' class='lb' value='"+esc(p.nom)+"'><select id='oe-s'><option value=''>État…</option>"+OCC.etats.map(function(e){return"<option"+(e===p.etat?" selected":"")+">"+esc(e)+"</option>"}).join("")+"</select></div>"
      +"<div class='dl'><textarea id='oe-d' rows='3' class='lb' style='width:100%'>"+esc(p.description)+"</textarea></div>"
      +"<div class='dl'><input id='oe-p' class='p' value='"+(p.prixCents/100).toFixed(2).replace(".",",")+"' placeholder='Prix TTC'><input id='oe-a' class='p' value='"+(p.achatHtCents==null?"":(p.achatHtCents/100).toFixed(2).replace(".",","))+"' placeholder='Achat HT'><input id='oe-q' class='q' type='number' min='0' value='"+p.qte+"' title='Quantité'><input id='oe-e' class='q' value='"+esc(p.emplacement)+"' placeholder='Empl.'></div>"
      +"<div style='display:flex;gap:8px;flex-wrap:wrap;margin:6px 0'>"+p.photos.map(function(i){return"<div style='text-align:center'>"+occImg(i,80)+"<div><button class='link' data-act='occPhotoDel' data-id='"+i+"'>× retirer</button></div></div>"}).join("")+"</div>"
      +"<div class='dl'><label class='sec' style='display:inline-block;padding:10px 14px;cursor:pointer;border:1px solid #bbb'>📷 Ajouter des photos<input id='oe-f' type='file' accept='image/*' multiple style='display:none'></label><span class='muted'>"+(OCC.filesEdit.length?OCC.filesEdit.length+" photo(s) prête(s), envoyée(s) à l'enregistrement":"")+"</span></div>"
      +"<div class='actions'><button data-act='occSave' data-id='"+p.id+"'>Enregistrer</button><button class='sec' data-act='occOpen' data-id='"+p.id+"'>Fermer</button></div>"}
  return h+"</div>"}
document.addEventListener("change",function(e){var t=e.target;if(!t||!t.id)return;
  if(t.id==="oc-f"){OCC.files=OCC.files.concat(Array.prototype.slice.call(t.files)).slice(0,8);t.value="";snapOcc()}
  else if(t.id==="oe-f"){OCC.filesEdit=OCC.filesEdit.concat(Array.prototype.slice.call(t.files)).slice(0,8);t.value="";snapOcc()}});
// Garde ce qui est tapé dans le formulaire quand l'écran se redessine (ajout de photo).
function snapOcc(){var ids=["oc-n","oc-s","oc-d","oc-p","oc-a","oc-q","oc-e"],m={};ids.forEach(function(i){m[i]=v(i)});render();ids.forEach(function(i){var e=document.getElementById(i);if(e&&m[i])e.value=m[i]})}
document.addEventListener("input",function(e){var t=e.target;if(t&&t.id==="occq"&&TAB==="stock"){OCC.q=t.value;clearTimeout(window.__occt);window.__occt=setTimeout(function(){render();var x=document.getElementById("occq");if(x){x.focus();x.setSelectionRange(x.value.length,x.value.length)}},250)}});
ACTS.occFiltre=function(b){OCC.f=b.dataset.m;render()};
ACTS.occNouv=function(){OCC.nouv=!OCC.nouv;OCC.files=[];render()};
ACTS.occOpen=function(b){var id=+b.dataset.id;OCC.open=OCC.open===id?0:id;OCC.filesEdit=[];render()};
ACTS.occCreer=async function(b){
  var shop=b.dataset.shop==="1";
  try{
    var photos=[];for(var i=0;i<OCC.files.length;i++)photos.push({mime:"image/jpeg",data:await phCompress(OCC.files[i])});
    var d=await api("/occasions",{nom:v("oc-n"),etat:v("oc-s"),description:v("oc-d"),prix:v("oc-p"),achat:v("oc-a"),qte:v("oc-q")||1,emplacement:v("oc-e"),photos:photos,magasin:MAG||""});
    OCC.msg=d.message;OCC.nouv=false;OCC.files=[];OCC.list=null;STK=null;
    occEtqAjoute({id:d.id,nom:v("oc-n"),prixCents:Math.round(Number(String(v("oc-p")).replace(",","."))*100)||0,emplacement:v("oc-e")});OCC.msg+=" Étiquette prête : onglet Étiquettes.";
    if(shop){try{var s=await api("/occasions/shopify",{id:d.id});OCC.msg+=" "+s.message}catch(e2){OCC.msg+=" Fiche Shopify non créée : "+e2.message}}
    render()}catch(e){alert(e.message)}};
ACTS.occSave=async function(b){
  var id=+b.dataset.id;
  try{
    await api("/occasions/maj",{id:id,nom:v("oe-n"),etat:v("oe-s"),description:v("oe-d"),prix:v("oe-p"),achat:v("oe-a"),qte:v("oe-q"),emplacement:v("oe-e")});
    for(var i=0;i<OCC.filesEdit.length;i++)await api("/occasions/photo",{id:id,mime:"image/jpeg",data:await phCompress(OCC.filesEdit[i])});
    OCC.filesEdit=[];OCC.open=0;OCC.list=null;STK=null;OCC.msg="Pièce enregistrée.";render()}catch(e){alert(e.message)}};
ACTS.occPhotoDel=async function(b){if(!confirm("Retirer cette photo ?"))return;try{await api("/occasions/photo/supprimer",{id:+b.dataset.id});OCC.list=null;render()}catch(e){alert(e.message)}};
ACTS.occRetirer=async function(b){var p=OCC.list.filter(function(x){return x.id===+b.dataset.id})[0];if(!p||!confirm("Retirer "+p.nom+" des pièces d'occasion ?"))return;try{var d=await api("/occasions/retirer",{id:p.id});OCC.msg=d.message;OCC.list=null;STK=null;render()}catch(e){alert(e.message)}};
ACTS.occShopify=async function(b){b.disabled=true;try{var d=await api("/occasions/shopify",{id:+b.dataset.id});OCC.msg=d.message;OCC.list=null;render()}catch(e){b.disabled=false;alert(e.message)}};
ACTS.occVendre=function(b){var p=OCC.list.filter(function(x){return x.id===+b.dataset.id})[0];if(!p)return;
  if(PAN.length&&!confirm("Le panier de la caisse n'est pas vide : il sera remplacé."))return;
  cReset();PAN.push({libelle:"Pièce d'occasion OC#"+p.id+" : "+p.nom,quantite:1,prix:String(p.prixCents/100).replace(".",",")});
  CUR=null;FICHE=null;CPOP=false;TAB="accueil";render()};
ACTS.occAgrandir=function(b){var s=OCC.ph[+b.dataset.id];if(!s)return;var w=window.open("","_blank");if(w){w.document.write("<body style='margin:0;background:#111'><img src='"+s+"' style='max-width:100%;max-height:100vh;display:block;margin:auto'></body>")}};
// Dans Stock (liste) : lignes des pièces d'occasion de la boutique affichée, d'une autre couleur.
function stOccRows(){
  var o=(STK&&STK.occasions)||[];
  return o.map(function(p){return"<tr style='background:#ffe9c7'><td>"+esc(p.nom)+" <span class='tag warn'>OCCASION</span><div class='muted'>"+esc(p.numero)+(p.etat?" · "+esc(p.etat):"")+"</div></td><td>"+esc(p.emplacement||"-")+"</td><td class='n'>"+(p.achatHtCents==null?"-":eur(p.achatHtCents))+"</td><td class='n'>"+eur(p.prixCents)+"</td><td class='n'><b>"+p.qte+"</b></td><td class='n'>-</td><td class='n'><button class='link' data-act='stOccVoir'>Ouvrir</button></td></tr>"}).join("")}
ACTS.stOccVoir=function(){STSUB="occ";OCC.list=null;render()};

function occNum(id){return"OC-"+String(id).padStart(4,"0")}
function occEtqAjoute(p){ETQ.push({empl:p.emplacement||"",titre:p.nom+" (occasion)",prix:(p.prixCents/100).toFixed(2),barcode:occNum(p.id),sku:"",qte:1})}
ACTS.occEtq=function(b){var p=OCC.list.filter(function(x){return x.id===+b.dataset.id})[0];if(!p)return;occEtqAjoute(p);toastOk("Étiquette "+occNum(p.id)+" ajoutée : onglet Étiquettes pour l'imprimer.")};
async function scanOccasion(q,ctx){
  var m=q.match(/^oc[^0-9a-z]*0*([0-9]+)$/i);if(!m)return undefined;
  var id=Number(m[1]),d=await api("/occasions"),p=(d.pieces||[]).filter(function(x){return x.id===id})[0];
  if(!p){alert("Pièce d'occasion "+occNum(id)+" : déjà vendue ou retirée. Si elle est encore sur le site, retire sa fiche.");return false}
  if(ctx==="caisse"){lirePay();var ex=PAN.filter(function(l){return String(l.libelle).indexOf("OC#"+p.id+" ")>=0})[0];
    if(ex)ex.quantite=Math.min(p.qte,ex.quantite+1);else PAN.push({libelle:"Pièce d'occasion OC#"+p.id+" : "+p.nom,quantite:1,prix:String(p.prixCents/100).replace(".",",")});
    CMSG="Occasion "+occNum(p.id)+" ajoutée"+(p.shopifyUrl?" (sa fiche Shopify sera retirée à l'encaissement quand il n'y en a plus)":"")+".";render();return true}
  OCC.open=0;OCC.list=null;OCC.msg=occNum(p.id)+" : "+p.nom+" · "+eur(p.prixCents)+" · "+p.qte+" en stock"+(p.emplacement?" · "+p.emplacement:"");STSUB="occ";TAB="stock";CUR=null;FICHE=null;render();return true}
`;
