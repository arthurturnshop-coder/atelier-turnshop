export const PAYBOX = `// ---------- Encadré d'encaissement commun (accueil, nouvelle prise en charge, nouveau devis, fiche) ----------
// Rien n'est pré-rempli. Carte ou espèces en grand ; virement et Alma dans « payer une partie avec un autre moyen ».
var PX={ctx:"",mode:"",u:"eur",s:"",m:"carte",recu:"",split:false,parts:[]};
var PXMOY=[["carte","💳 Carte"],["especes","💶 Espèces"],["virement","🏦 Virement"],["alma","Alma (plusieurs fois)"]];
var PXO=null;
function pxReset(ctx,mode){PX={ctx:ctx,mode:mode||"",u:"eur",s:"",m:"carte",recu:"",split:false,parts:[]}}
// Acompte (montant libre) ou Encaisser (facture finale : montant = total ou reste à payer) ; « liv » : rien maintenant.
function pxLibre(){var o=PXO||{};return o.modes?PX.mode==="ac":!!o.libre}
function pxFixe(){var o=PXO||{};return o.modes?(PX.mode==="enc"?o.encTotal||0:0):o.total||0}
function pxEur(c){return eur(c||0)}
function pxCt(s){return pxCents(String(s||""))}
// Montant à encaisser, en centimes.
function pxMontant(){var o=PXO;if(!o)return 0;
  if(PX.split)return PX.parts.reduce(function(a,p){return a+pxCt(p.v)},0);
  if(PX.mode==="liv")return 0;
  if(!pxLibre())return pxFixe();
  var n=Number(String(PX.s||"").replace(",","."))||0;
  return PX.u==="pct"?Math.round((o.base||0)*n/100):Math.round(n*100)}
function pxCalc(){var o=PXO,c=pxMontant();if(!o)return"";
  if(PX.split){var cible=pxLibre()?null:pxFixe();return cible!=null&&c!==cible?"Répartition : "+pxEur(c)+" sur "+pxEur(cible)+(c<cible?" · il manque "+pxEur(cible-c):" · trop de "+pxEur(c-cible)):"Total réparti : "+pxEur(c)}
  if(!pxLibre())return"";
  if(!String(PX.s||"").trim())return"Rien n'est pré-rempli : tape le montant.";
  if(PX.u==="pct")return String(PX.s).replace(".",",")+" % de "+pxEur(o.base)+" = "+pxEur(c);
  if(o.base!=null&&c>o.base)return"Attention : plus que "+(o.resteLib||"le total")+" ("+pxEur(o.base)+")";
  return o.resteLib&&o.base!=null?"Reste ensuite : "+pxEur(o.base-c):""}
function pxRendu(){var c=pxMontant(),r=pxCt(PX.recu);if(!String(PX.recu||"").trim())return"Facultatif : tape ce que le client donne pour voir la monnaie à rendre.";return r>c?"Monnaie à rendre : "+pxEur(r-c):r<c?"Il manque "+pxEur(c-r):"Compte juste"}
function pxGoLib(){var o=PXO,c=pxMontant();return o?o.go(c,PX.mode):""}
// Paiements à envoyer au serveur : [{moyen, montant:"12,50"}] ; rendu = monnaie à rendre (espèces).
function payLire(){var L=[];
  if(PX.split)PX.parts.forEach(function(p){var c=pxCt(p.v);if(c>0)L.push({moyen:p.m,montant:(c/100).toFixed(2).replace(".",","),cents:c})});
  else{var c=pxMontant();if(c>0)L.push({moyen:PX.m,montant:(c/100).toFixed(2).replace(".",","),cents:c})}
  var tot=L.reduce(function(a,p){return a+p.cents},0),rendu=(!PX.split&&PX.m==="especes"&&pxCt(PX.recu)>tot)?pxCt(PX.recu)-tot:0;
  return{pays:L,cents:tot,rendu:rendu}}
// o : {ctx, titre, montants:[[libellé, centimes]], libre, base, total, resteLib, go:function(cents), goAct, goData, sec:html, tickets:html, note}
function payBox(o){if(PX.ctx!==o.ctx)pxReset(o.ctx,o.defMode||(o.modes?o.modes[0][0]:""));PXO=o;
  var h="<div class='pxb'><div class='pxh'><b>"+(o.titre||"Encaisser")+"</b></div>";
  if(o.modes)h+="<div class='pxmodes'>"+o.modes.map(function(x){return"<button type='button' class='"+(PX.mode===x[0]?"on":"")+"' data-act='pxMode' data-v='"+x[0]+"'><b>"+x[1]+"</b><span>"+x[2]+"</span></button>"}).join("")+"</div>";
  if(o.montants&&o.montants.length)h+="<div class='pxm' style='grid-template-columns:repeat("+o.montants.length+",minmax(0,1fr))'>"+o.montants.map(function(m,i){var last=o.montants.length>1&&i===o.montants.length-1;return"<div class='"+(last?"due":"")+"'><span>"+m[0]+"</span><b>"+pxEur(m[1])+"</b></div>"}).join("")+"</div>";
  if(o.modes&&PX.mode==="enc")h+="<div class='pxfix'><span><b>À encaisser</b><br><span class='muted'>"+(o.encLab||"le total")+"</span></span><b>"+pxEur(o.encTotal||0)+"</b></div>";
  if(PX.mode==="liv"){h+="<div class='muted'>Rien à encaisser maintenant : le client paiera à la livraison.</div>"}
  else{
  if(pxLibre()&&!PX.split)h+="<div class='pxl'>"+(o.mlab||"Montant")+"</div><div class='pxrow'><input id='px-s' inputmode='decimal' autocomplete='off' placeholder='"+(PX.u==="pct"?"ex : 30":"ex : 50,00")+"' value='"+esc(PX.s)+"'><span class='cxseg pxu'><button type='button' class='"+(PX.u==="eur"?"on":"")+"' data-act='pxU' data-u='eur'>€</button><button type='button' class='"+(PX.u==="pct"?"on":"")+"' data-act='pxU' data-u='pct'>%</button></span></div><div class='muted pxc' id='px-calc'>"+esc(pxCalc())+"</div>";
  if(!PX.split){
    h+="<div class='pxl'>Le client paie par</div><div class='pxt'>"+[["carte","💳","Carte"],["especes","💶","Espèces"]].map(function(x){return"<button type='button' class='"+(PX.m===x[0]?"on":"")+"' data-act='pxM' data-m='"+x[0]+"'><span>"+x[1]+"</span><b>"+x[2]+"</b></button>"}).join("")+"</div>";
    if(PX.m==="especes")h+="<div class='pxesp'><input id='px-recu' inputmode='decimal' autocomplete='off' placeholder='Montant donné par le client (facultatif)' value='"+esc(PX.recu)+"'><b id='px-rendu'>"+esc(pxRendu())+"</b></div>";
    h+="<button type='button' class='link pxsplit' data-act='pxSplit'>+ Payer une partie avec un autre moyen</button>"}
  else{
    h+="<div class='pxl'>Répartir le paiement</div>"+PX.parts.map(function(p,i){return"<div class='pxpart'><select id='px-pm"+i+"' data-i='"+i+"'>"+PXMOY.map(function(x){return"<option value='"+x[0]+"'"+(p.m===x[0]?" selected":"")+">"+x[1]+"</option>"}).join("")+"</select><input id='px-pv"+i+"' data-i='"+i+"' inputmode='decimal' autocomplete='off' placeholder='Montant €' value='"+esc(p.v)+"'><button type='button' class='link' data-act='pxDel' data-i='"+i+"' aria-label='Retirer'>✕</button></div>"}).join("")
      +"<div class='pxrow2'><button type='button' class='link' data-act='pxAdd'>+ Ajouter un moyen</button><button type='button' class='link' data-act='pxUnsplit'>Un seul moyen</button></div><div class='muted pxc' id='px-calc'>"+esc(pxCalc())+"</div><div class='muted' style='font-size:11px'>Alma = paiement en plusieurs fois (le client paie Alma, Alma nous verse la somme).</div>"}
  }
  if(o.tickets)h+=o.tickets;
  h+="<button class='cxgo' id='px-go' data-act='"+o.goAct+"'"+(o.goData||"")+(o.busy?" disabled":"")+">"+esc(pxGoLib())+"</button>";
  if(o.sec)h+=o.sec;
  if(o.note)h+="<div class='muted' style='font-size:12px'>"+o.note+"</div>";
  return h+"</div>"}
function pxMaj(){var a=document.getElementById("px-calc");if(a)a.textContent=pxCalc();var r=document.getElementById("px-rendu");if(r)r.textContent=pxRendu();var g=document.getElementById("px-go");if(g)g.textContent=pxGoLib()}
ACTS.pxMode=function(b){PX.mode=b.dataset.v;PX.split=false;PX.parts=[];render()};
ACTS.pxU=function(b){PX.u=b.dataset.u;render();var x=document.getElementById("px-s");if(x)x.focus()};
ACTS.pxM=function(b){PX.m=b.dataset.m;render()};
ACTS.pxSplit=function(){var c=pxMontant();var base=c||(!pxLibre()?pxFixe():0)||0;PX.split=true;PX.parts=[{m:PX.m,v:""},{m:PX.m==="carte"?"especes":"carte",v:""}];if(base>0)PX.parts[0].v=(base/100).toFixed(2).replace(".",",");render()};
ACTS.pxUnsplit=function(){PX.split=false;PX.parts=[];render()};
ACTS.pxAdd=function(){PX.parts.push({m:"virement",v:""});render()};
ACTS.pxDel=function(b){PX.parts.splice(+b.dataset.i,1);if(!PX.parts.length)PX.split=false;render()};
document.addEventListener("input",function(e){var t=e.target;if(!t||!t.id)return;
  if(t.id==="px-s"){PX.s=t.value;pxMaj()}else if(t.id==="px-recu"){PX.recu=t.value;pxMaj()}
  else if(t.id.indexOf("px-pv")===0){var p=PX.parts[+t.dataset.i];if(p){p.v=t.value;pxMaj()}}});
document.addEventListener("change",function(e){var t=e.target;if(t&&t.id&&t.id.indexOf("px-pm")===0){var p=PX.parts[+t.dataset.i];if(p)p.m=t.value}});
// Vérifie avant d'encaisser ; renvoie null si on doit s'arrêter.
function payPret(o2){var r=payLire(),o=PXO||{};r.mode=PX.mode;
  if(PX.mode==="liv")return r;
  var fx=pxFixe();
  if(!pxLibre()&&fx<=0)return r; // déjà soldé : rien à encaisser
  if(!r.pays.length){alert(pxLibre()?"Indique le montant de l'acompte.":"Indique comment le client paie.");return null}
  if(!pxLibre()&&r.cents!==fx){alert("La répartition fait "+pxEur(r.cents)+" pour "+pxEur(fx)+" à encaisser.");return null}
  if(PX.split&&PX.parts.some(function(p){return String(p.v||"").trim()&&pxCt(p.v)<=0})){alert("Un des montants n'est pas valide.");return null}
  return r}
// Fiche : Acompte → facture d'acompte ; Encaisser → facture finale (acomptes déduits).
ACTS.pxFicheGo=function(b){return PX.mode==="ac"?ACTS.acompte(b):ACTS.acSolder(b)};
// ---------- Planifier depuis la fiche : un calendrier, on touche le jour prévu pour la réparation ----------
var PLC=null;
function plcHtml(){var f=FICHE;if(!f||!PLC)return"";
  var y=PLC.y,m=PLC.m,d1=new Date(y,m,1),dec=(d1.getDay()+6)%7,nb=new Date(y,m+1,0).getDate(),auj=echIso(new Date()),cur=f.echeance||"";
  var MOIS=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
  var h="<div class='card plc'><div class='plch'><b>Planifier la réparation</b><button class='link' data-act='plcX'>Fermer</button></div>"
    +"<div class='plcm'><button class='sec' data-act='plcNav' data-v='-1'>‹</button><b>"+MOIS[m]+" "+y+"</b><button class='sec' data-act='plcNav' data-v='1'>›</button></div>"
    +"<div class='plcg'>"+["lun","mar","mer","jeu","ven","sam","dim"].map(function(x){return"<span class='plcj'>"+x+"</span>"}).join("");
  for(var i=0;i<dec;i++)h+="<span></span>";
  for(var j=1;j<=nb;j++){var iso=y+"-"+("0"+(m+1)).slice(-2)+"-"+("0"+j).slice(-2);
    h+="<button type='button' class='plcd"+(iso===cur?" on":"")+(iso===auj?" auj":"")+"' data-act='plcSet' data-v='"+iso+"'"+(iso<auj?" disabled":"")+">"+j+"</button>"}
  h+="</div><div class='muted' style='margin-top:8px'>"+(cur?"Prévue le <b>"+esc(echFr(cur))+"</b>":"Pas encore de date.")+"</div>"
    +"<div class='cxlinks'>"+(cur?"<button class='link' data-act='plcSet' data-v=''>Retirer la date</button>":"")+"<button class='link' data-act='plcPlanning' data-id='"+f.id+"'>Placer à une heure précise dans le Planning</button></div></div>";
  return h}
function plcOuvrir(){var o=document.getElementById("plcpop");if(!PLC){if(o)o.remove();return}
  if(!o){o=document.createElement("div");o.id="plcpop";o.className="plcfond";o.addEventListener("click",function(e){if(e.target===o){PLC=null;plcOuvrir()}});document.body.appendChild(o)}
  o.innerHTML=plcHtml()}
ACTS.plcOpen=function(){var f=FICHE;if(!f)return;var b=f.echeance?f.echeance.split("-"):null,t=new Date();PLC={y:b?+b[0]:t.getFullYear(),m:b?+b[1]-1:t.getMonth()};plcOuvrir()};
ACTS.plcNav=function(b){PLC.m+=+b.dataset.v;if(PLC.m<0){PLC.m=11;PLC.y--}if(PLC.m>11){PLC.m=0;PLC.y++}plcOuvrir()};
ACTS.plcX=function(){PLC=null;plcOuvrir()};
ACTS.plcPlanning=function(b){PLC=null;plcOuvrir();ACTS.fichePlanif(b)};
ACTS.plcSet=function(b){var f=FICHE;if(!f)return;var v=b.dataset.v;
  api("/reparations/echeance",{id:f.id,date:v}).then(function(){PLC=null;plcOuvrir();toastOk(v?"Réparation prévue le "+echFr(v):"Date retirée");return recharger(f.id)}).catch(function(e){alert(e.message)})};
`;
