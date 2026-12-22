export const PAYBOX = `// ---------- Encadré d'encaissement commun (accueil, nouvelle prise en charge, nouveau devis, fiche) ----------
// Rien n'est pré-rempli. Carte ou espèces en grand ; virement et Alma dans « payer une partie avec un autre moyen ».
var PX={ctx:"",u:"eur",s:"",m:"carte",recu:"",split:false,parts:[]};
var PXMOY=[["carte","💳 Carte"],["especes","💶 Espèces"],["virement","🏦 Virement"],["alma","Alma (plusieurs fois)"]];
var PXO=null;
function pxReset(ctx){PX={ctx:ctx,u:"eur",s:"",m:"carte",recu:"",split:false,parts:[]}}
function pxEur(c){return eur(c||0)}
function pxCt(s){return pxCents(String(s||""))}
// Montant à encaisser, en centimes.
function pxMontant(){var o=PXO;if(!o)return 0;
  if(PX.split)return PX.parts.reduce(function(a,p){return a+pxCt(p.v)},0);
  if(!o.libre)return o.total||0;
  var n=Number(String(PX.s||"").replace(",","."))||0;
  return PX.u==="pct"?Math.round((o.base||0)*n/100):Math.round(n*100)}
function pxCalc(){var o=PXO,c=pxMontant();if(!o)return"";
  if(PX.split){var cible=o.libre?null:o.total;return cible!=null&&c!==cible?"Répartition : "+pxEur(c)+" sur "+pxEur(cible)+(c<cible?" · il manque "+pxEur(cible-c):" · trop de "+pxEur(c-cible)):"Total réparti : "+pxEur(c)}
  if(!o.libre)return"";
  if(!String(PX.s||"").trim())return"Rien n'est pré-rempli : tape le montant.";
  if(PX.u==="pct")return String(PX.s).replace(".",",")+" % de "+pxEur(o.base)+" = "+pxEur(c);
  if(o.base!=null&&c>o.base)return"Attention : plus que "+(o.resteLib||"le total")+" ("+pxEur(o.base)+")";
  return o.resteLib&&o.base!=null?"Reste ensuite : "+pxEur(o.base-c):""}
function pxRendu(){var c=pxMontant(),r=pxCt(PX.recu);if(!String(PX.recu||"").trim())return"Facultatif : tape ce que le client donne pour voir la monnaie à rendre.";return r>c?"Monnaie à rendre : "+pxEur(r-c):r<c?"Il manque "+pxEur(c-r):"Compte juste"}
function pxGoLib(){var o=PXO,c=pxMontant();return o?o.go(c):""}
// Paiements à envoyer au serveur : [{moyen, montant:"12,50"}] ; rendu = monnaie à rendre (espèces).
function payLire(){var L=[];
  if(PX.split)PX.parts.forEach(function(p){var c=pxCt(p.v);if(c>0)L.push({moyen:p.m,montant:(c/100).toFixed(2).replace(".",","),cents:c})});
  else{var c=pxMontant();if(c>0)L.push({moyen:PX.m,montant:(c/100).toFixed(2).replace(".",","),cents:c})}
  var tot=L.reduce(function(a,p){return a+p.cents},0),rendu=(!PX.split&&PX.m==="especes"&&pxCt(PX.recu)>tot)?pxCt(PX.recu)-tot:0;
  return{pays:L,cents:tot,rendu:rendu}}
// o : {ctx, titre, montants:[[libellé, centimes]], libre, base, total, resteLib, go:function(cents), goAct, goData, sec:html, tickets:html, note}
function payBox(o){if(PX.ctx!==o.ctx)pxReset(o.ctx);PXO=o;
  var h="<div class='pxb'><div class='pxh'><b>"+(o.titre||"Encaisser")+"</b></div>";
  if(o.montants&&o.montants.length)h+="<div class='pxm' style='grid-template-columns:repeat("+o.montants.length+",minmax(0,1fr))'>"+o.montants.map(function(m,i){var last=o.montants.length>1&&i===o.montants.length-1;return"<div class='"+(last?"due":"")+"'><span>"+m[0]+"</span><b>"+pxEur(m[1])+"</b></div>"}).join("")+"</div>";
  if(o.libre&&!PX.split)h+="<div class='pxl'>"+(o.mlab||"Montant")+"</div><div class='pxrow'><input id='px-s' inputmode='decimal' autocomplete='off' placeholder='"+(PX.u==="pct"?"ex : 30":"ex : 50,00")+"' value='"+esc(PX.s)+"'><span class='cxseg pxu'><button type='button' class='"+(PX.u==="eur"?"on":"")+"' data-act='pxU' data-u='eur'>€</button><button type='button' class='"+(PX.u==="pct"?"on":"")+"' data-act='pxU' data-u='pct'>%</button></span></div><div class='muted pxc' id='px-calc'>"+esc(pxCalc())+"</div>";
  if(!PX.split){
    h+="<div class='pxl'>Le client paie par</div><div class='pxt'>"+[["carte","💳","Carte"],["especes","💶","Espèces"]].map(function(x){return"<button type='button' class='"+(PX.m===x[0]?"on":"")+"' data-act='pxM' data-m='"+x[0]+"'><span>"+x[1]+"</span><b>"+x[2]+"</b></button>"}).join("")+"</div>";
    if(PX.m==="especes")h+="<div class='pxesp'><input id='px-recu' inputmode='decimal' autocomplete='off' placeholder='Montant donné par le client (facultatif)' value='"+esc(PX.recu)+"'><b id='px-rendu'>"+esc(pxRendu())+"</b></div>";
    h+="<button type='button' class='link pxsplit' data-act='pxSplit'>+ Payer une partie avec un autre moyen</button>"}
  else{
    h+="<div class='pxl'>Répartir le paiement</div>"+PX.parts.map(function(p,i){return"<div class='pxpart'><select id='px-pm"+i+"' data-i='"+i+"'>"+PXMOY.map(function(x){return"<option value='"+x[0]+"'"+(p.m===x[0]?" selected":"")+">"+x[1]+"</option>"}).join("")+"</select><input id='px-pv"+i+"' data-i='"+i+"' inputmode='decimal' autocomplete='off' placeholder='Montant €' value='"+esc(p.v)+"'><button type='button' class='link' data-act='pxDel' data-i='"+i+"' aria-label='Retirer'>✕</button></div>"}).join("")
      +"<div class='pxrow2'><button type='button' class='link' data-act='pxAdd'>+ Ajouter un moyen</button><button type='button' class='link' data-act='pxUnsplit'>Un seul moyen</button></div><div class='muted pxc' id='px-calc'>"+esc(pxCalc())+"</div><div class='muted' style='font-size:11px'>Alma = paiement en plusieurs fois (le client paie Alma, Alma nous verse la somme).</div>"}
  if(o.tickets)h+=o.tickets;
  h+="<button class='cxgo' id='px-go' data-act='"+o.goAct+"'"+(o.goData||"")+(o.busy?" disabled":"")+">"+esc(pxGoLib())+"</button>";
  if(o.sec)h+=o.sec;
  if(o.note)h+="<div class='muted' style='font-size:12px'>"+o.note+"</div>";
  return h+"</div>"}
function pxMaj(){var a=document.getElementById("px-calc");if(a)a.textContent=pxCalc();var r=document.getElementById("px-rendu");if(r)r.textContent=pxRendu();var g=document.getElementById("px-go");if(g)g.textContent=pxGoLib()}
ACTS.pxU=function(b){PX.u=b.dataset.u;render();var x=document.getElementById("px-s");if(x)x.focus()};
ACTS.pxM=function(b){PX.m=b.dataset.m;render()};
ACTS.pxSplit=function(){var c=pxMontant(),o=PXO;var base=c||(o&&!o.libre?o.total:0)||0;PX.split=true;PX.parts=[{m:PX.m,v:""},{m:PX.m==="carte"?"especes":"carte",v:""}];if(base>0)PX.parts[0].v=(base/100).toFixed(2).replace(".",",");render()};
ACTS.pxUnsplit=function(){PX.split=false;PX.parts=[];render()};
ACTS.pxAdd=function(){PX.parts.push({m:"virement",v:""});render()};
ACTS.pxDel=function(b){PX.parts.splice(+b.dataset.i,1);if(!PX.parts.length)PX.split=false;render()};
document.addEventListener("input",function(e){var t=e.target;if(!t||!t.id)return;
  if(t.id==="px-s"){PX.s=t.value;pxMaj()}else if(t.id==="px-recu"){PX.recu=t.value;pxMaj()}
  else if(t.id.indexOf("px-pv")===0){var p=PX.parts[+t.dataset.i];if(p){p.v=t.value;pxMaj()}}});
document.addEventListener("change",function(e){var t=e.target;if(t&&t.id&&t.id.indexOf("px-pm")===0){var p=PX.parts[+t.dataset.i];if(p)p.m=t.value}});
// Vérifie avant d'encaisser ; renvoie null si on doit s'arrêter.
function payPret(o2){var r=payLire(),o=PXO||{};
  if(!r.pays.length){alert(o.libre?"Indique le montant.":"Indique comment le client paie.");return null}
  if(!o.libre&&r.cents!==o.total){alert("La répartition fait "+pxEur(r.cents)+" pour un total de "+pxEur(o.total)+".");return null}
  if(PX.split&&PX.parts.some(function(p){return String(p.v||"").trim()&&pxCt(p.v)<=0})){alert("Un des montants n'est pas valide.");return null}
  return r}
`;
