export const PAYBOX = `// ---------- Encadré d'encaissement commun (accueil, nouvelle prise en charge, nouveau devis, fiche) ----------
// Rien n'est pré-rempli. Carte ou espèces en grand ; virement et Alma dans « payer une partie avec un autre moyen ».
var PX={ctx:"",mode:"",avis:false,u:"eur",s:"",m:"carte",recu:"",split:false,parts:[]};
var PXMOY=[["carte","💳 Carte"],["especes","💶 Espèces"],["virement","🏦 Virement"],["alma","Alma (plusieurs fois)"]];
var PXO=null;
function pxReset(ctx,mode){PX={ctx:ctx,mode:mode||"",avis:false,u:"eur",s:"",m:"carte",recu:"",split:false,parts:[]}}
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
// Cagnotte du client (centimes disponibles), relue au bout d'une minute ; le serveur revérifie à l'encaissement.
var CAGC={};
function cagDispo(cid){if(!cid)return 0;var x=CAGC[cid];if(!x||(!x.busy&&Date.now()-x.t>60000)){x=CAGC[cid]={c:x?x.c:0,t:Date.now(),busy:true};api("/caisse/client?id="+cid).then(function(d){x.c=Math.round(((d.fidelite&&d.fidelite.disponibleEuros)||0)*100);x.t=Date.now();x.busy=false;if(x.c)render()}).catch(function(){x.busy=false})}return x.c}
ACTS.pxCag=function(){PX.cag=!PX.cag;render()};
// o : {ctx, titre, montants:[[libellé, centimes]], libre, base, total, resteLib, go:function(cents), goAct, goData, sec:html, tickets:html, note}
function payBox(o){if(PX.ctx!==o.ctx)pxReset(o.ctx,o.defMode||(o.modes?o.modes[0][0]:""));PXO=o;
  var h="<div class='pxb'><div class='pxh'><b>"+(o.titre||"Encaisser")+"</b></div>";
  if(o.modes)h+="<div class='pxmodes'>"+o.modes.map(function(x){return"<button type='button' class='"+(PX.mode===x[0]?"on":"")+"' data-act='pxMode' data-v='"+x[0]+"'><b>"+x[1]+"</b><span>"+x[2]+"</span></button>"}).join("")+"</div>";
  if(o.montants&&o.montants.length)h+="<div class='pxm' style='grid-template-columns:repeat("+o.montants.length+",minmax(0,1fr))'>"+o.montants.map(function(m,i){var last=o.montants.length>1&&i===o.montants.length-1;return"<div class='"+(last?"due":"")+"'><span>"+m[0]+"</span><b>"+pxEur(m[1])+"</b></div>"}).join("")+"</div>";
  if(o.cagDispo>0)h+="<label class='pxavis"+(PX.cag?" on":"")+"' data-act='pxCag'><span class='pxcb'>"+(PX.cag?"✓":"")+"</span><span><b>🎁 Utiliser "+pxEur(o.cagDispo)+" de cagnotte</b><br><span class='muted'>"+(PX.cag?"Déduits : le client paie le reste":"Disponible sur la carte du client")+"</span></span></label>";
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
  if(o.avis&&(!o.modes||PX.mode==="enc"))h+="<label class='pxavis"+(PX.avis?" on":"")+"' data-act='pxAvis'><span class='pxcb'>"+(PX.avis?"✓":"")+"</span><span><b>📩 Demander un avis Google</b><br><span class='muted'>"+(PX.avis?"Le message part 12 h après l'encaissement (si c'est la nuit : à 9 h)":"À cocher si le client est content")+"</span></span></label>";
  h+="<button class='cxgo' id='px-go' data-act='"+o.goAct+"'"+(o.goData||"")+(o.busy?" disabled":"")+">"+esc(pxGoLib())+"</button>";
  if(o.sec)h+=o.sec;
  if(o.note)h+="<div class='muted' style='font-size:12px'>"+o.note+"</div>";
  return h+"</div>"}
function pxMaj(){var a=document.getElementById("px-calc");if(a)a.textContent=pxCalc();var r=document.getElementById("px-rendu");if(r)r.textContent=pxRendu();var g=document.getElementById("px-go");if(g)g.textContent=pxGoLib()}
ACTS.pxAvis=function(){PX.avis=!PX.avis;render()};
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
function payPret(o2){var r=payLire(),o=PXO||{};r.mode=PX.mode;r.avis=!!(o.avis&&(!o.modes||PX.mode==="enc")&&PX.avis);window.PXAVIS={v:r.avis,t:Date.now()};
  if(PX.mode==="liv")return r;
  var fx=pxFixe();
  if(!pxLibre()&&fx<=0)return r; // déjà soldé : rien à encaisser
  if(!r.pays.length){alert(pxLibre()?"Indique le montant de l'acompte.":"Indique comment le client paie.");return null}
  if(!pxLibre()&&r.cents!==fx){alert("La répartition fait "+pxEur(r.cents)+" pour "+pxEur(fx)+" à encaisser.");return null}
  if(PX.split&&PX.parts.some(function(p){return String(p.v||"").trim()&&pxCt(p.v)<=0})){alert("Un des montants n'est pas valide.");return null}
  return r}
// Fiche : Acompte → facture d'acompte ; Encaisser → facture finale (acomptes déduits).
ACTS.pxFicheGo=function(b){return PX.mode==="ac"?ACTS.acompte(b):ACTS.acSolder(b)};
ACTS.pxPlus=function(b){PX.plus=b.dataset.v==="1";PX.split=false;PX.parts=[];PX.mode="enc";PX.s="";render()};
// Fiche, paiement simple : un clic sur « Acompte 50 % » ou « Solde » encaisse avec le moyen choisi (le code vendeur confirme).
ACTS.pxRapide=function(b){var f=FICHE;if(!f)return;var due=Math.max(0,payInfo(f).due);
  PXO={modes:[["ac"],["enc"]],avis:true,base:due,encTotal:due,go:function(){return""}};PX.split=false;PX.parts=[];PX.u="eur";
  if(b.dataset.k==="moitie"){PX.mode="ac";PX.s=(Math.round(due/2)/100).toFixed(2).replace(".",",")}else{PX.mode="enc";PX.s=""}
  return ACTS.pxFicheGo(b)};
ACTS.pxCagFiche=async function(b){var f=FICHE;if(!f)return;var c=+b.dataset.c;
  try{var code=await demandeCode("Qui encaisse ?");if(code===null)return;await api("/reparations/acompte",{mdpCaissier:code,repairId:f.id,paiements:[{moyen:"bon_achat",montant:(c/100).toFixed(2).replace(".",",")}]});delete CAGC[f.customerId];toastOk("Cagnotte déduite : "+eur(c));await recharger(f.id)}catch(e){alert(e.message)}};
// Case avis cochée au dernier « Encaisser » (valable 3 min, puis oubliée).
function pxAvisPris(){var a=window.PXAVIS;window.PXAVIS=null;return !!(a&&a.v&&Date.now()-a.t<180000)}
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
    +"<div class='cxlinks'>"+(cur?"<button class='link' data-act='plcSet' data-v=''>Retirer la date</button>":"")+"<button class='link' data-act='fichePlanif' data-id='"+f.id+"'>Placer à une heure précise dans le Planning</button></div></div>";
  return h}
function plcOuvrir(){var o=document.getElementById("plcpop");if(!PLC){if(o)o.remove();return}
  if(!o){o=document.createElement("div");o.id="plcpop";o.className="plcfond";o.addEventListener("click",function(e){if(e.target===o){PLC=null;plcOuvrir()}});document.body.appendChild(o)}
  o.innerHTML=plcHtml()}
ACTS.plcOpen=function(){var f=FICHE;if(!f)return;var b=f.echeance?f.echeance.split("-"):null,t=new Date();PLC={y:b?+b[0]:t.getFullYear(),m:b?+b[1]-1:t.getMonth()};plcOuvrir()};
ACTS.plcNav=function(b){PLC.m+=+b.dataset.v;if(PLC.m<0){PLC.m=11;PLC.y--}if(PLC.m>11){PLC.m=0;PLC.y++}plcOuvrir()};
ACTS.plcX=function(){PLC=null;plcOuvrir()};
ACTS.plcSet=function(b){var f=FICHE;if(!f)return;var v=b.dataset.v;
  api("/reparations/echeance",{id:f.id,date:v}).then(function(){PLC=null;plcOuvrir();toastOk(v?"Réparation prévue le "+echFr(v):"Date retirée");return recharger(f.id)}).catch(function(e){alert(e.message)})};
// ---------- Gestes commerciaux (compte client) + case « Demander un avis Google » ----------
var GST={},GSF=null;
function gstCharge(cid){if(!cid)return null;if(GST[cid]===undefined){GST[cid]=null;api("/gestes?clientId="+cid).then(function(d){GST[cid]=d},function(){GST[cid]={gestes:[],enAttente:[]}}).then(function(){render()})}return GST[cid]}
function gstRecharge(cid){delete GST[cid];gstCharge(cid)}
function gstDe(cid){var d=GST[cid];return d?d.enAttente:[]}
function gstQui(g){return"offert par "+(g.creePar||"?")+" le "+day(g.creeLe)+(g.jusquAu?" · jusqu'au "+echFr(g.jusquAu):"")}
// Encadré jaune quand le client revient : à l'accueil (ctx caisse) ou sur la fiche (ctx fiche).
function gesteBandeau(cid,ctx){var L=gstCharge(cid)?gstDe(cid):[];if(!L.length)return"";
  return L.map(function(g){var dejà=ctx==="caisse"&&PAN.some(function(l){return l.gesteId===g.id});
    return"<div class='gstban'><span class='gsti'>🎁</span><div class='gstt'><b>"+esc(g.titre)+"</b><div class='muted'>"+esc(g.raison)+" · "+esc(gstQui(g))+"</div></div>"
      +(dejà?"<span class='tag ok'>Ajouté ✓</span>":"<button data-act='gstUse' data-id='"+g.id+"' data-cid='"+cid+"' data-ctx='"+ctx+"'>"+(g.genre==="presta"?"Ajouter (0 €)":"Appliquer")+"</button>")+"</div>"}).join("")}
function gstEurTxt(c){return (c/100).toFixed(2).replace(".",",")}
ACTS.gstUse=async function(b){var cid=+b.dataset.cid,g=gstDe(cid).filter(function(x){return x.id===+b.dataset.id})[0];if(!g)return;
  if(b.dataset.ctx==="caisse"){
    if(g.genre==="presta"){PAN.push({libelle:g.presta+" (geste commercial)",quantite:1,prix:gstEurTxt(g.valeurCents),type:"main_oeuvre",remT:"pct",remV:"100",gesteId:g.id})}
    else{var L=PAN.filter(function(l){return !l.trott&&!l.gesteId});if(!L.length){alert("Ajoute d'abord au panier ce que le client prend : la remise s'applique dessus.");return}
      if(g.genre==="pct")L.forEach(function(l){l.remT="pct";l.remV=String(g.pct)});
      else{var m=L.slice().sort(function(a,c){return c.quantite*pxCents(c.prix)-a.quantite*pxCents(a.prix)})[0],base=m.quantite*pxCents(m.prix);m.remT="eur";m.remV=gstEurTxt(Math.min(base,g.valeurCents))}
      L[0].gesteId=g.id}
    render();return}
  var f=FICHE;if(!f)return;
  try{var L2=(f.devis.lignes||[]);
    if(g.genre==="presta"){var d=await api("/devis/ligne",{repairId:f.id,type:"main_oeuvre",libelle:g.presta+" (geste commercial)",quantite:1,prix:gstEurTxt(g.valeurCents)});
      var nl=(d.devis.lignes||[]).filter(function(l){return l.libelle===g.presta+" (geste commercial)"}).sort(function(a,c){return c.id-a.id})[0];
      if(nl&&g.valeurCents>0)await api("/devis/ligne/remise",{id:nl.id,valeur:"100%"})}
    else{var LL=L2.filter(function(l){return !/^Livraison à domicile/i.test(l.libelle)});if(!LL.length){alert("Ajoute d'abord les lignes du devis : la remise s'applique dessus.");return}
      if(g.genre==="pct"){for(var i=0;i<LL.length;i++)await api("/devis/ligne/remise",{id:LL[i].id,valeur:g.pct+"%"})}
      else{var mm=LL.slice().sort(function(a,c){return c.quantite*(c.origineCents||c.prixCents)-a.quantite*(a.origineCents||a.prixCents)})[0],pu=mm.origineCents||mm.prixCents;
        await api("/devis/ligne/remise",{id:mm.id,valeur:gstEurTxt(Math.min(pu,Math.round(g.valeurCents/Math.max(1,mm.quantite))))})}}
    await api("/gestes/utiliser",{id:g.id,reparationId:f.id});gstRecharge(cid);toastOk("Geste commercial appliqué au devis");await recharger(f.id)}catch(e){alert(e.message)}};

// Bloc du compte client : historique + bouton « Offrir un geste ».
var GSTET={attente:["En attente","warn"],utilise:["Utilisé","ok"],annule:["Annulé",""],expire:["Expiré",""]};
function gestesBloc(cid){var d=gstCharge(cid);
  var h="<div class='gstbloc'><div class='gsth'><b>🎁 Gestes commerciaux</b><button data-act='gstOffrir' data-cid='"+cid+"'>🎁 Offrir un geste</button></div>";
  if(d===null)return h+"<div class='muted'>Chargement…</div></div>";
  if(!d.gestes.length)h+="<div class='muted'>Aucun geste commercial pour ce client.</div>";
  d.gestes.forEach(function(g){var e=GSTET[g.etat]||["",""];
    h+="<div class='gstrow'><span class='tag "+e[1]+"'>"+e[0]+"</span><span class='gstl'><b>"+esc(g.titre)+"</b> · "+esc(g.raison)+"<br><span class='muted'>"+esc(gstQui(g))
      +(g.utiliseLe?" · utilisé le "+esc(day(g.utiliseLe))+(g.utilisePar?" par "+esc(g.utilisePar):"")+(g.reparationId?" ("+esc(pcn(g.reparationId))+")":""):"")
      +(g.annuleLe?" · annulé : "+esc(g.annuleRaison):"")+"</span></span>"
      +(estResp()&&g.etat==="attente"?"<button class='link' data-act='gstAnnule' data-id='"+g.id+"' data-cid='"+cid+"'>Annuler</button>":"")
      +(estResp()&&g.etat==="utilise"?"<button class='link' data-act='gstRemet' data-id='"+g.id+"' data-cid='"+cid+"'>Remettre en attente</button>":"")+"</div>"});
  return h+"</div>"}
ACTS.gstAnnule=async function(b){var r=prompt("Pourquoi annuler ce geste ?");if(!r)return;try{await api("/gestes/annuler",{id:+b.dataset.id,raison:r});gstRecharge(+b.dataset.cid)}catch(e){alert(e.message)}};
ACTS.gstRemet=async function(b){if(!confirm("Remettre ce geste en attente ? Pense à retirer la ligne offerte du devis si besoin."))return;try{await api("/gestes/annuler",{id:+b.dataset.id,remettre:true});gstRecharge(+b.dataset.cid)}catch(e){alert(e.message)}};

// Fenêtre « Offrir un geste commercial ».
function gstFormHtml(){var F=GSF,P=(PRESTA?PRESTA.prestations:[]).filter(function(x){return x.actif});
  var h="<div class='card gstform'><div class='gsth'><b>🎁 Offrir un geste commercial</b><button class='link' data-act='gstFerme'>Fermer</button></div>"
    +"<div class='muted'>"+esc(F.nom||"")+"</div><div class='gstsec'>On offre</div><div class='gstseg'>"
    +[["presta","Une prestation","ex : révision"],["eur","Un montant","en €, au prochain passage"],["pct","Une remise","en %, au prochain passage"]].map(function(x){return"<button type='button' class='"+(F.genre===x[0]?"on":"")+"' data-act='gstGenre' data-v='"+x[0]+"'><b>"+x[1]+"</b><span>"+x[2]+"</span></button>"}).join("")+"</div>";
  if(F.genre==="presta"){h+="<div class='gstsec'>Quelle prestation</div>";
    if(!PRESTA)h+="<div class='muted'>Chargement des prestations…</div>";
    else h+="<select id='gs-p'><option value=''>Choisir…</option>"+P.map(function(x){return"<option value='"+x.id+"'"+(String(F.pid)===String(x.id)?" selected":"")+">"+esc(x.nom)+" · "+eur(x.prixCents||0)+"</option>"}).join("")+"</select><div class='muted'>La main-d'œuvre de la prestation est offerte. Les pièces éventuelles restent payantes.</div>"}
  else h+="<div class='gstsec'>"+(F.genre==="eur"?"Montant offert (€)":"Remise (%)")+"</div><input id='gs-v' inputmode='decimal' placeholder='"+(F.genre==="eur"?"ex : 15":"ex : 20")+"' value='"+esc(F.v||"")+"'>";
  h+="<div class='gstsec'>Pourquoi (obligatoire)</div><input id='gs-r' placeholder='ex : réparation du 22/12 mal faite' value='"+esc(F.r||"")+"'>"
    +"<div class='gstsec'>Valable jusqu'au (facultatif)</div><input id='gs-j' type='date' value='"+esc(F.j||"")+"'>"
    +"<button class='cxgo' data-act='gstSave'"+(F.busy?" disabled":"")+">Offrir</button><div class='muted'>Enregistré au nom de "+esc(PRENOM||"")+". FS le proposera quand le client reviendra (accueil ou fiche de sa prise en charge).</div></div>";
  return h}
function gstLire(){var F=GSF;if(!F)return;var e;if(e=document.getElementById("gs-p"))F.pid=e.value;if(e=document.getElementById("gs-v"))F.v=e.value;if(e=document.getElementById("gs-r"))F.r=e.value;if(e=document.getElementById("gs-j"))F.j=e.value}
function gstOuvrir(){var o=document.getElementById("gstpop");if(!GSF){if(o)o.remove();return}
  if(!o){o=document.createElement("div");o.id="gstpop";o.className="plcfond";o.addEventListener("click",function(e){if(e.target===o){GSF=null;gstOuvrir()}});document.body.appendChild(o)}
  o.innerHTML=gstFormHtml()}
ACTS.gstOffrir=function(b){var cid=+b.dataset.cid;GSF={cid:cid,nom:(typeof CUR!=="undefined"&&CUR&&CUR.id===cid)?((CUR.prenom||"")+" "+(CUR.nom||"")).trim():"",genre:"presta",pid:"",v:"",r:"",j:""};prestaLoad();gstOuvrir();
  if(!PRESTA){var t=setInterval(function(){if(PRESTA||!GSF){clearInterval(t);if(GSF)gstOuvrir()}},300)}};
ACTS.gstFerme=function(){GSF=null;gstOuvrir()};
ACTS.gstGenre=function(b){gstLire();GSF.genre=b.dataset.v;gstOuvrir()};
ACTS.gstSave=async function(){gstLire();var F=GSF;if(!F||F.busy)return;var body={clientId:F.cid,genre:F.genre,raison:F.r,jusquAu:F.j};
  if(F.genre==="presta"){var x=(PRESTA?PRESTA.prestations:[]).filter(function(p){return String(p.id)===String(F.pid)})[0];if(!x){alert("Choisis la prestation offerte.");return}body.presta=x.nom;body.prixCents=x.prixCents||0}
  else body.valeur=F.v;
  F.busy=true;try{var d=await api("/gestes",body);GSF=null;gstOuvrir();gstRecharge(F.cid);toastOk(d.message)}catch(e){F.busy=false;gstOuvrir();alert(e.message)}};
// Compte client : créer une prise en charge ou un devis déjà au nom du client.
ACTS.cptPec=function(){var c=CUR;if(!c)return;ACTS.creer({dataset:{k:"prise"}});CRE.cli={id:c.id,name:c.name,phone:c.phone||"",email:c.email||"",trottinettes:c.trottinettes||[]};render()};
ACTS.cptDevis=function(){var c=CUR;if(!c)return;ACTS.dvNouveau();DV.ed.clientId=c.id;DV.ed.nom=c.name||"";DV.ed.telephone=c.phone||"";DV.ed.email=c.email||"";dvR()};
ACTS.pAchPlus=function(){if(!CUR)return;PACHLIM+=100;PACHLIMID=CUR.id;PACH=null;loadAch()};
// Fiche : archiver (le client ne fait pas la réparation) : sort de l'atelier, casier vidé.
ACTS.pecArchive=async function(b){var id=+b.dataset.id,f=FICHE;if(!f)return;var P=payInfo(f);
  if(!confirm("Archiver cette prise en charge ?"+(P.net>0&&!P.a.facture?" Un acompte de "+eur(P.net)+" a été versé : il n'est pas remboursé automatiquement (bouton « Rembourser » si besoin).":"")))return;
  try{await api("/reparations/maj",{repairId:id,statut:"récupéré",note:"📦 Archivée",libererCases:true,boite:""});toastOk("Prise en charge archivée");await recharger(id)}catch(e){alert(e.message)}};
`;
