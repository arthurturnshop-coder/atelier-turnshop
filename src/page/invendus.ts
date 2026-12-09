export const INVENDUS = `// ---------- Invendus : déstockage à -20 % ----------
var IVD={d:null,mois:6,msg:"",sel:{},occupe:false};
function ivdCharge(){api("/stock/invendus?magasin="+encodeURIComponent(stVoit())+"&mois="+IVD.mois).then(function(d){IVD.d=d;render()}).catch(function(e){IVD.d={invendus:[],enDestock:[],valeurAchatBloqueeCents:0};IVD.msg=e.message;render()})}
function ivdDate(s){try{return new Date(s).toLocaleDateString("fr-FR")}catch(e){return""}}
function vInvendus(){
  if(IVD.d===null){ivdCharge();return"<div class='card'>Chargement…</div>"}
  var d=IVD.d,ro=stRO(),nb=Object.keys(IVD.sel).filter(function(k){return IVD.sel[k]}).length;
  var h=(IVD.msg?"<div class='pmsg'>"+esc(IVD.msg)+"</div>":"");
  h+="<div class='card' style='background:#fdecea'><div class='step'>📉 Invendus du stock "+esc(d.magasin||"")+"</div><div class='muted'>Produits en stock sans vente ni entrée depuis au moins <select id='ivm'>"+[3,6,9,12].map(function(n){return"<option value='"+n+"'"+(n===IVD.mois?" selected":"")+">"+n+" mois</option>"}).join("")+"</select>. Passer en déstockage baisse le prix de 20 % (en stock et sur Shopify, avec l'ancien prix barré). Les ventes sont retenues depuis que la caisse enregistre les codes-barres : la liste se remplit au fil des mois.</div>"
    +"<div><b>"+d.invendus.length+"</b> produit"+(d.invendus.length>1?"s":"")+" invendu"+(d.invendus.length>1?"s":"")+" · achat HT immobilisé : <b>"+eur(d.valeurAchatBloqueeCents||0)+"</b></div>"
    +(ro?"":"<div class='actions'><button data-act='ivdTout'>Tout cocher</button><button data-act='ivdGo'"+(nb?"":" disabled")+">📉 Passer en déstockage −20 % ("+nb+")</button></div>")+"</div>";
  if(d.invendus.length)h+="<div class='card'><table class='devis' style='width:100%'><tr><th></th><th>Produit</th><th>Empl.</th><th class='n'>Qté</th><th class='n'>Achat HT</th><th class='n'>Prix</th><th class='n'>Prix −20 %</th><th>Dernier mouvement</th></tr>"
    +d.invendus.map(function(p){return"<tr><td>"+(ro?"":"<input type='checkbox' class='ivdck' data-id='"+p.id+"'"+(IVD.sel[p.id]?" checked":"")+">")+"</td><td>"+esc(p.nom)+"<div class='muted'>"+esc(p.code)+"</div></td><td>"+esc(p.emplacement||"-")+"</td><td class='n'>"+p.qte+"</td><td class='n'>"+(p.achatHtCents==null?"-":eur(p.achatHtCents))+"</td><td class='n'>"+eur(p.prixCents)+"</td><td class='n'><b>"+eur(p.prixDestockCents)+"</b></td><td>"+esc(ivdDate(p.depuis))+"</td></tr>"}).join("")+"</table></div>";
  else h+="<div class='card'>Aucun invendu pour l'instant. 🎉</div>";
  if(d.enDestock.length)h+="<div class='card' style='background:#fff0dc'><div class='step'>En déstockage ("+d.enDestock.length+")</div><table class='devis' style='width:100%'><tr><th>Produit</th><th class='n'>Qté</th><th class='n'>Ancien prix</th><th class='n'>Prix actuel</th><th>Depuis</th><th></th></tr>"
    +d.enDestock.map(function(p){return"<tr><td>"+esc(p.nom)+" <span class='tag warn'>DÉSTOCK −20 %</span></td><td class='n'>"+p.qte+"</td><td class='n'>"+(p.prixAvantCents==null?"-":eur(p.prixAvantCents))+"</td><td class='n'><b>"+eur(p.prixCents)+"</b></td><td>"+esc(ivdDate(p.destockLe))+"</td><td class='n'>"+(ro?"":"<button class='link' data-act='ivdAnnule' data-id='"+p.id+"'>Annuler</button>")+"</td></tr>"}).join("")+"</table></div>";
  return h}
document.addEventListener("change",function(e){var t=e.target;if(!t||TAB!=="stock")return;
  if(t.id==="ivm"){IVD.mois=+t.value;IVD.d=null;IVD.sel={};render()}
  else if(t.classList&&t.classList.contains("ivdck")){IVD.sel[t.dataset.id]=t.checked;render()}});
ACTS.ivdTout=function(){var all=(IVD.d&&IVD.d.invendus)||[],tous=all.every(function(p){return IVD.sel[p.id]});IVD.sel={};if(!tous)all.forEach(function(p){IVD.sel[p.id]=true});render()};
ACTS.ivdGo=async function(b){
  var ids=Object.keys(IVD.sel).filter(function(k){return IVD.sel[k]}).map(Number);if(!ids.length)return;
  if(!confirm("Passer "+ids.length+" produit"+(ids.length>1?"s":"")+" en déstockage à −20 % ?\\n\\nLe prix sera aussi baissé sur Shopify : donc sur le site et dans l'autre boutique."))return;
  b.disabled=true;try{var d=await api("/stock/destocker",{ids:ids,magasin:MAG||""});IVD.msg=d.message;IVD.sel={};IVD.d=null;STK=null;render()}catch(e){b.disabled=false;alert(e.message)}};
ACTS.ivdAnnule=async function(b){if(!confirm("Annuler le déstockage et remettre l'ancien prix ?"))return;try{var d=await api("/stock/destock-annuler",{id:+b.dataset.id,magasin:MAG||""});IVD.msg=d.message;IVD.d=null;STK=null;render()}catch(e){alert(e.message)}};
`;
