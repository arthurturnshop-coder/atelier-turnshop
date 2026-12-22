export const IMPRESSION = `
// ---------- Impression : ticket de prise en charge + étiquettes produits ----------
var C128="11011001100,11001101100,11001100110,10010011000,10010001100,10001001100,10011001000,10011000100,10001100100,11001001000,11001000100,11000100100,10110011100,10011011100,10011001110,10111001100,10011101100,10011100110,11001110010,11001011100,11001001110,11011100100,11001110100,11101101110,11101001100,11100101100,11100100110,11101100100,11100110100,11100110010,11011011000,11011000110,11000110110,10100011000,10001011000,10001000110,10110001000,10001101000,10001100010,11010001000,11000101000,11000100010,10110111000,10110001110,10001101110,10111011000,10111000110,10001110110,11101110110,11010001110,11000101110,11011101000,11011100010,11011101110,11101011000,11101000110,11100010110,11101101000,11101100010,11100011010,11101111010,11001000010,11110001010,10100110000,10100001100,10010110000,10010000110,10000101100,10000100110,10110010000,10110000100,10011010000,10011000010,10000110100,10000110010,11000010010,11001010000,11110111010,11000010100,10001111010,10100111100,10010111100,10010011110,10111100100,10011110100,10011110010,11110100100,11110010100,11110010010,11011011110,11011110110,11110110110,10101111000,10100011110,10001011110,10111101000,10111100010,11110101000,11110100010,10111011110,10111101110,11101011110,11110101110,11010000100,11010010000,11010011100,1100011101011".split(",");
function c128bits(text){
  var t=String(text==null?"":text);
  try{t=t.normalize("NFD").replace(/[̀-ͯ]/g,"")}catch(e){}
  var s="";for(var i=0;i<t.length;i++){var k=t.charCodeAt(i);s+=(k>=32&&k<=126)?t.charAt(i):"-"}
  if(!s)return"";
  var codes=[],i2=0;
  if(/^[0-9]+$/.test(s)&&s.length>=4){
    codes.push(105);var n=s.length-(s.length%2);
    for(;i2<n;i2+=2)codes.push(parseInt(s.substr(i2,2),10));
    if(i2<s.length){codes.push(100);codes.push(s.charCodeAt(i2)-32)}
  }else{
    codes.push(104);for(;i2<s.length;i2++)codes.push(s.charCodeAt(i2)-32)}
  var sum=codes[0];for(var j=1;j<codes.length;j++)sum+=j*codes[j];
  codes.push(sum%103);codes.push(106);
  return codes.map(function(c){return C128[c]}).join("")}
function code128Svg(text,hMm){
  var bits=c128bits(text);if(!bits)return"";
  var q=10,p="",run=0;
  for(var i=0;i<=bits.length;i++){
    if(bits.charAt(i)==="1"){run++}else if(run){p+="M"+(q+i-run)+" 0h"+run+"v10h-"+run+"z";run=0}}
  return"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 "+(bits.length+2*q)+" 10' preserveAspectRatio='none' style='width:100%;height:"+hMm+"mm;display:block'><path d='"+p+"' fill='#000'/></svg>"}

function entSplit(txt){
  var nl=String.fromCharCode(10),haut=[],bas=[];
  (txt||"TURN SOCIETY").split(nl).forEach(function(x){if(/merci|bient[oô]t/i.test(x))bas.push(x);else if(x.trim())haut.push(x)});
  if(!haut.length)haut=["TURN SOCIETY"];
  return{haut:haut.map(function(x,i){return i===0?"<b>"+esc(x)+"</b>":esc(x)}).join("<br>"),bas:bas.map(esc).join(" ")}}
function entBas(es,defaut){return"<div class='rc rm' style='margin-top:6px'>"+(es.bas||defaut)+"</div>"}
function btnFlash(b,txt){
  if(!b||!b.tagName)return;
  var old=b.textContent;b.textContent=txt||"✓ Impression envoyée";b.disabled=true;b.style.background="#1f8f4e";b.style.color="#fff";
  setTimeout(function(){b.textContent=old;b.disabled=false;b.style.background="";b.style.color=""},2000)}
var IMPSTYLE=null;
function impStyle(css){
  if(!IMPSTYLE){IMPSTYLE=document.createElement("style");IMPSTYLE.id="impstyle";document.head.appendChild(IMPSTYLE)}
  IMPSTYLE.textContent=css}
var AGENT_URL="http://127.0.0.1:9101",AGENT_OK=null;
function agentPing(){
  if(AGENT_OK!==null)return Promise.resolve(AGENT_OK);
  var c=new AbortController();setTimeout(function(){c.abort()},700);
  return fetch(AGENT_URL+"/ping",{signal:c.signal}).then(function(r){return r.json()}).then(function(d){AGENT_OK=!!(d&&d.ok&&d.navigateur);setTimeout(function(){AGENT_OK=null},30000);return AGENT_OK}).catch(function(){AGENT_OK=false;setTimeout(function(){AGENT_OK=null},15000);return false})}
function impAgent(html,cls,css){
  var st=Array.prototype.map.call(document.querySelectorAll("style"),function(x){return x.id==="impstyle"?"":x.textContent}).join(" ");
  return fetch(AGENT_URL+"/print",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({html:html,cls:cls,css:css,styles:st})}).then(function(r){return r.json()}).then(function(d){return !!(d&&d.ok)}).catch(function(){return false})}
function impNavigateur(html,cls,css){
  var old=document.getElementById("impzone");if(old)old.remove();
  var z=document.createElement("div");z.id="impzone";z.className=cls;z.innerHTML=html;document.body.appendChild(z);
  impStyle(css);
  window.print();
  setTimeout(function(){z.remove();impStyle("")},800)}
function impImprimer(html,cls,css,silencieux,copies){
  var n=copies||1;
  function repli(){
    var h=html,i;for(i=1;i<n;i++)h+="<div style='break-after:page;page-break-after:always;height:0'></div>"+html;
    impNavigateur(h,cls,css)}
  if(!silencieux&&cls!=="recu"){repli();return}
  agentPing().then(function(ok){
    if(!ok){repli();return}
    var i,p=Promise.resolve(true);
    for(i=0;i<n;i++)p=p.then(function(prev){if(!prev)return false;return impAgent(html,cls,css)}).then(function(r){return new Promise(function(res){setTimeout(function(){res(r)},400)})});
    p.then(function(done){if(!done)repli()})})}
impStyle("");

// ----- Ticket de prise en charge (80 mm, comme le ticket de caisse) -----
function pecHtml(f){
  var nl=String.fromCharCode(10);
  var es=entSplit(f.ticketEntete),ent=es.haut;
  var g=f.gardeInfo||{};
  var h="<div class='rc'>"+ent+(MAG?"<br>Boutique "+esc(MAG):"")+"</div><hr>"
    +"<div class='rc'><b>TICKET DE PRISE EN CHARGE</b></div>"
    +"<div class='rc' style='font-size:20px'><b>"+pcn(f.id)+"</b></div>"
    +"<div class='rl'><span>Dépôt</span><span>"+esc(day(f.dateDepot))+"</span></div><hr>"
    +"<div class='rm'>Client</div><div><b>"+esc(f.client||"")+"</b></div>"+(f.phone?"<div>"+esc(f.phone)+"</div>":"")
    +"<div class='rm' style='margin-top:4px'>Trottinette</div><div><b>"+esc(f.trottinette||"")+"</b></div>"
    +"<div class='rm' style='margin-top:4px'>Panne signalée</div><div>"+esc(f.panne||"")+"</div>";
  if(f.etat)h+="<div class='rm' style='margin-top:4px'>État à l'arrivée</div><div>"+esc(f.etat)+"</div>";
  if(f.remarques)h+="<div class='rm' style='margin-top:4px'>Remarques</div><div>"+esc(f.remarques)+"</div>";
  if(f.sousGarantie)h+="<div style='margin-top:4px'><b>Demande de garantie</b></div>";
  if(f.affaires&&f.affaires.length)h+="<div style='margin-top:4px'>Affaires laissées : <b>"+esc(f.affaires.join(", "))+"</b></div>";
  if(f.boite)h+="<div style='margin-top:4px'>Matériel rangé : <b>boîte "+esc(f.boite)+"</b></div>";
  var d=f.devis||{lignes:[],netCents:0};
  if(d.lignes&&d.lignes.length){
    h+="<hr><div class='rm'>Devis</div>";
    d.lignes.forEach(function(l){h+="<div class='rl'><span>"+l.quantite+" × "+esc(l.libelle)+"</span><span>"+(l.prixCents>0?eur(l.quantite*l.prixCents):"à définir")+"</span></div>"});
    if(d.netCents>0)h+="<div class='rl rt'><span>TOTAL TTC</span><span>"+eur(d.netCents)+"</span></div>"}
  var a=f.acompte||{};
  if(a.verseCents>0)h+="<div class='rl'><span>Acompte versé</span><span>"+eur(a.verseCents)+"</span></div>";
  h+="<hr><div class='rm'>Gardiennage : gratuit "+(g.franchiseJours||5)+" jours après l'appel ou le mail indiquant que la trottinette est prête, puis "+((g.prixCents||500)/100).toString().replace(".",",")+" € par jour. Sans récupération au bout de "+(g.abandonJour||30)+" jours, la trottinette est considérée comme abandonnée.</div>"
    +"<div class='rm' style='margin-top:4px'>Nos CGV (conditions générales de vente) et CGR (conditions générales de réparation) sont disponibles sur turnshop.fr</div>"
    +"<div style='margin-top:10px;border:1px solid #000;height:16mm;padding:2px'><span class='rm'>Signature du client</span></div>"
    +"<div style='margin-top:8px'>"+code128Svg(pcn(f.id),12)+"</div><div class='rc rm'>"+pcn(f.id)+"</div>"
    +entBas(es,"Merci de votre confiance !");
  return h}
function pecCss(){return"@page{size:80mm auto;margin:0}@media print{body>*:not(#impzone){display:none!important}#impzone{position:static;width:80mm;box-sizing:border-box;font-size:12px;padding:0 3mm;margin:0}}"}
function pecNbSelect(k){return"<select class='pecnb' id='pecnb-"+k+"' title='Nombre de tickets'><option value=''>⚙ Auto</option><option value='1'>1 seul</option><option value='2'>2</option><option value='3'>3</option></select>"}
function pecNb(k){var e=document.getElementById("pecnb-"+k);return e&&e.value?+e.value:0}
var PECPEND=null;
async function imprimerPEC(id,nb){
  // Deux exemplaires d'un coup (client + atelier), trois si un casque est laissé (le 3e s'agrafe au casque).
  try{var f=await api("/reparation?id="+id);var t=pecHtml(f);var casque=(f.affaires||[]).indexOf("Casque")>=0;impImprimer(t,"recu",pecCss(),false,nb>0?nb:(casque?3:2))}catch(e){alert(e.message)}}
ACTS.pecPrint=function(b){btnFlash(b);imprimerPEC(+b.dataset.id,pecNb(b.dataset.id))};

// ----- Devis / facture en ticket 80 mm -----
var RDVI=null;
async function rdvInfos(){if(!RDVI){try{RDVI=await api("/ticket/rdv")}catch(e){RDVI={}}}return RDVI}
function devisCoord(r){
  var c=(MAG==="Rouen"?r.coordRouen:r.coordAmiens)||"";if(!c)return"";
  return"<div class='rc rm'>"+c.split(String.fromCharCode(10)).map(esc).join("<br>")+"</div>"}
function devisQr(r){
  if(!r.qrSvg)return"";
  return"<hr><div class='rc'><b>Prendre rendez-vous</b><br>en scannant ce QR code</div><div class='qr'>"+r.qrSvg+"</div>"}
function factureQr(r){
  var av=MAG==="Rouen"?r.avisQrRouen:r.avisQrAmiens,c1="",c2="";
  if(av)c1="<div class='qc'><b>Un avis ?</b><br>et une récompense !<div class='qr'>"+av+"</div></div>";
  if(r.siteQrSvg)c2="<div class='qc'><b>Notre site</b><br>et carte de fidélité<div class='qr'>"+r.siteQrSvg+"</div></div>";
  return(c1||c2)?"<hr><div class='qrow'>"+c1+c2+"</div>":""}
function docTicketHtml(f,mode,r){
  r=r||{};
  var nl=String.fromCharCode(10),fac=mode==="facture";
  var es=entSplit(f.ticketEntete),ent=es.haut;
  var d=f.devis||{lignes:[]},a=f.acompte||{},net=d.netCents==null?d.totalCents:d.netCents;
  var ttc=net,ht=Math.round(ttc/1.2),tva=ttc-ht,ver=a.verseCents||0;
  var h="<div class='rc'>"+ent+(MAG?"<br>Boutique "+esc(MAG):"")+"</div>"+devisCoord(r)+"<hr>"
    +"<div class='rc'><b>"+(fac?"FACTURE":"DEVIS")+"</b></div>"
    +"<div class='rc' style='font-size:18px'><b>"+pcn(f.id)+"</b></div>"
    +"<div class='rl'><span>Date</span><span>"+new Date().toLocaleDateString("fr-FR")+"</span></div><hr>"
    +"<div class='rm'>Client</div><div><b>"+esc(f.client||"")+"</b></div>"+(f.phone?"<div>"+esc(f.phone)+"</div>":"")
    +"<div class='rm' style='margin-top:4px'>Trottinette</div><div><b>"+esc(f.trottinette||"")+"</b></div><hr>";
  d.lignes.forEach(function(l){h+="<div class='rl'><span>"+l.quantite+" × "+esc(l.libelle)+"</span><span>"+(l.prixCents>0?eur(l.quantite*l.prixCents):"à définir")+"</span></div>"});
  if(d.remiseMultiCents)h+="<div class='rl'><span>Remise</span><span>-"+eur(d.remiseMultiCents)+"</span></div>";
  h+="<hr><div class='rl rt'><span>TOTAL TTC</span><span>"+eur(ttc)+"</span></div>"
    +"<div class='rl rm'><span>Total HT</span><span>"+eur(ht)+"</span></div><div class='rl rm'><span>TVA 20 %</span><span>"+eur(tva)+"</span></div>";
  if(ver>0)h+="<hr><div class='rl'><span>Acompte versé</span><span>-"+eur(ver)+"</span></div><div class='rl rt'><span>Reste à payer</span><span>"+eur(Math.max(0,ttc-ver))+"</span></div>";
  if(!fac)h+="<hr><div class='rc rm'>Devis valable 30 jours. Document non contractuel tant qu'il n'est pas validé par le client.</div>";
  if(!fac)h+=devisQr(r);else h+=factureQr(r);
  return h+entBas(es,"Merci de votre confiance !")}
async function imprimerDoc(id,mode){
  try{var f=await api("/reparation?id="+id);var r=await rdvInfos();impImprimer(docTicketHtml(f,mode,r),"recu",pecCss())}catch(e){alert(e.message)}}
function recuTexte(el){
  var nl=String.fromCharCode(10),out=[];
  for(var i=0;i<el.children.length;i++){var n=el.children[i];
    if(n.tagName==="HR"){out.push("------------------------------");continue}
    if(n.classList.contains("qr"))continue;
    if(n.classList.contains("rl")){var sp=n.querySelectorAll("span");out.push(sp.length>1?sp[0].textContent+" : "+sp[sp.length-1].textContent:n.textContent);continue}
    var t=(n.innerText||n.textContent||"").split(nl).join(" ").split("  ").join(" ").trim();if(t)out.push(t)}
  return out.join(nl)}
ACTS.cEmail=function(b){
  var id=+b.dataset.id,el=document.querySelector("[data-recu='"+id+"']");if(!el)return;
  var texte=recuTexte(el);
  function go(a){api("/caisse/email",{venteId:id,texte:texte,a:a||""}).then(function(d){alert(d.message)}).catch(function(e){
    if(!a&&/^Pas d/.test(e.message)){var x=prompt("Email du client :");if(x)go(x)}else alert(e.message)})}
  go("")};
ACTS.docPrint=function(b){btnFlash(b);imprimerDoc(+b.dataset.id,b.dataset.mode)};


// ----- Caisse : ouverture / fermeture (ticket Z) -----
var CLO={open:false,d:null,h:null,per:"30j",msg:"",aj:null},CLOBUSY=false;
function caisseBloquee(){var d=CLO.d;return !!d&&(!d.ouverte||!!d.ouverte.perimee)}
function cloLigne(l,v){return"<tr><td>"+l+"</td><td class='n'>"+eur(v)+"</td></tr>"}
function cloHeure(x){var t=new Date(x);return t.toLocaleDateString("fr-FR")+" "+t.toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"})}
function cloTotaux(t){
  var e=t.encaisse,r=t.rembourse||{},h="<table class='devis' style='width:100%'>"+cloLigne("Carte",e.carte)+cloLigne("Espèces encaissées",e.especes)+cloLigne("Virement",e.virement)+(e.alma?cloLigne("Alma (plusieurs fois, à part)",e.alma):"")+(e.bon_achat?cloLigne("Bon d achat",e.bon_achat):"")+cloLigne("En ligne (Shopify)",e.en_ligne);
  Object.keys(r).forEach(function(k){h+=cloLigne("Remboursé ("+esc(k)+")",-r[k])});
  (t.mouvements||[]).forEach(function(x){h+=cloLigne((x.sens==="entree"?"➕ Entrée espèces : ":"➖ Sortie espèces : ")+esc(x.motif)+(x.par?" ("+esc(x.par)+")":""),x.sens==="entree"?x.cents:-x.cents)});
  h+="</table><div class='muted'>"+t.nbVentes+" vente(s) · "+t.nbAcomptes+" acompte(s)</div><div class='muted'>Acomptes encaissés "+eur(t.acomptesCents||0)+" · Factures (règlements de ventes) "+eur(t.caCents)+" · <b>CA encaissé "+eur((t.acomptesCents||0)+t.caCents)+"</b></div>";
  if((t.trottinettes||[]).length){h+="<div class='step' style='margin-top:8px'>🛴 Trottinettes vendues (n° de série)</div>"+t.trottinettes.map(function(x){return"<div class='muted'>"+esc(x.serie)+" · "+esc(x.libelle)+(x.client?" · "+esc(x.client):"")+(x.facture?" · "+esc(x.facture):"")+"</div>"}).join("")}
  return h}
// Contrôle carte / virement avant fermeture : les coches restent sur ce poste, par session de caisse.
function ptgLire(id){try{return JSON.parse(localStorage.getItem("ptg-"+id)||"{}")}catch(e){return{}}}
function ptgDe(t,m){return(t&&t.pointage||[]).filter(function(x){return x.moyen===m})}
function ptgResume(t,m){var L=ptgDe(t,m),p=L.filter(function(x){return!x.remb}),r=L.length-p.length;return p.length+" paiement(s)"+(r?" + "+r+" remboursement(s)":"")}
function ptgResteCarte(){var d=CLO.d;if(!d||!d.ouverte)return 0;var k=ptgLire(d.ouverte.id);return(d.live.pointage||[]).filter(function(x){return x.moyen==="carte"&&!k[x.cle]}).length}
function ptgReste(){var d=CLO.d;if(!d||!d.ouverte)return 0;var k=ptgLire(d.ouverte.id);return(d.live.pointage||[]).filter(function(x){return!k[x.cle]}).length}
function ptgBloc(d){
  var k=ptgLire(d.ouverte.id),h="";
  [["carte","💳 Cartes à contrôler (une par ticket TPE)"],["virement","🏦 Virements à contrôler"]].forEach(function(g){
    var L=ptgDe(d.live,g[0]),tot=L.reduce(function(a,x){return a+(x.remb?-x.cents:x.cents)},0);
    h+="<div class='step' style='margin-top:10px'>"+g[1]+"</div><div><b>"+ptgResume(d.live,g[0])+"</b> · total "+eur(tot)+"</div>";
    L.forEach(function(x,i){h+="<div class='dl'><button class='"+(k[x.cle]?"":"sec")+"' data-act='ptg' data-k='"+x.cle+"'>"+(k[x.cle]?"✅ Vérifié":"☐ À vérifier")+"</button> <span>"+(i+1)+". <b>"+eur(x.remb?-x.cents:x.cents)+"</b> · "+esc(new Date(x.le).toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"}))+" · "+esc(x.ref)+(x.client?" · "+esc(x.client):"")+"</span></div>"})});
  return h+"<div class='muted'>Reste à vérifier : <b id='ptg-reste'>"+ptgReste()+"</b></div>"}
ACTS.ptg=function(b){var id=CLO.d.ouverte.id,k=ptgLire(id),c=b.dataset.k;if(k[c])delete k[c];else k[c]=1;try{localStorage.setItem("ptg-"+id,JSON.stringify(k))}catch(e){}
  b.className=k[c]?"":"sec";b.textContent=k[c]?"✅ Vérifié":"☐ À vérifier";var r=document.getElementById("ptg-reste");if(r)r.textContent=ptgReste()};
var CNT=[[5000,"Billet 50 €"],[2000,"Billet 20 €"],[1000,"Billet 10 €"],[500,"Billet 5 €"],[200,"Pièce 2 €"],[100,"Pièce 1 €"],[50,"Pièce 50 c"],[20,"Pièce 20 c"],[10,"Pièce 10 c"],[5,"Pièce 5 c"],[2,"Pièce 2 c"],[1,"Pièce 1 c"]];
function cntHtml(cible){
  return"<details open class='card' style='margin:8px 0'><summary style='cursor:pointer;font-weight:700'>🧮 Compter par billets et pièces</summary><div class='muted'>Tape le nombre de chaque billet ou pièce : le total se met tout seul dans le montant.</div>"
    +"<div style='display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin-top:8px'>"
    +CNT.map(function(x){return"<label class='muted' style='display:flex;flex-direction:column;gap:2px'>"+x[1]+"<input type='number' min='0' step='1' inputmode='numeric' placeholder='0' data-cnt='"+cible+"' data-c='"+x[0]+"' style='margin:0'></label>"}).join("")
    +"</div><div style='margin-top:8px'>Total compté : <b id='cnt-tot-"+cible+"'>0,00 €</b></div></details>"}
function cloEcartTxt(c){return(c>0?"+":"")+eur(c)}
function mvBloc(k,titre,ex){var L=CLO[k]||[];
  return"<div class='clomv'><div class='step'>"+titre+" <span class='muted' style='font-weight:400'>facultatif</span></div>"
    +L.map(function(x,i){return"<div class='clomvr'><b style='color:"+(x.sens==="entree"?"#1f4d31":"#b42318")+"'>"+(x.sens==="entree"?"+ Ajouté":"− Retiré")+"</b><span>"+eur(pxCents(x.montant))+"</span><span class='muted'>"+esc(x.motif)+"</span><button class='link' data-act='cloMvDel' data-k='"+k+"' data-i='"+i+"'>✕</button></div>"}).join("")
    +"<div class='dl'><select id='"+k+"-s' style='max-width:130px'><option value='sortie'>− Retirer</option><option value='entree'>+ Ajouter</option></select><input id='"+k+"-m' class='p' placeholder='Montant €' inputmode='decimal'><input id='"+k+"-o' class='lb' placeholder='Motif ("+ex+")'><button class='sec' data-act='cloMvAdd' data-k='"+k+"'>Ajouter</button></div></div>"}
function mvNet(k){return(CLO[k]||[]).reduce(function(a,x){return a+(x.sens==="entree"?1:-1)*pxCents(x.montant)},0)}
function cloLaisse(){var c=pxCents((CLO.vals||{})["clo-compte"]||"");return c+mvNet("mvF")}
function cloOuvreForm(d){
  if(!d.dernier)return"<div class='step' style='margin-top:10px'>Ouvrir la caisse (première ouverture)</div><div class='dl'><label class='muted'>Montant présent dans le tiroir (€)</label><input id='clo-fond' placeholder='Compte le tiroir'></div>"+cntHtml("clo-fond")+"<div class='actions'><button data-act='cloOuvrir'>Ouvrir la caisse</button></div>";
  var z=d.dernier,fond=d.fondConseilleCents||0,E=CLO.ecOuv;
  var h="<div class='step' style='margin-top:10px'>Ouvrir la caisse</div><div class='clolaisse'><span><b>Fond de caisse</b><br><span class='muted'>laissé à la fermeture du "+esc(cloHeure(z.fermeeLe))+(z.fermePar?" par "+esc(z.fermePar):"")+"</span></span><b>"+eur(fond)+"</b></div>"
    +mvBloc("mvO","Retirer ou ajouter des espèces à l'ouverture","ex : monnaie de la banque")
    +"<button class='link' data-act='cloEcOuv' style='width:auto;margin:6px 0;color:#8a5a00'>⚠ Le tiroir ne correspond pas ? Signaler un écart</button>";
  if(E)h+="<div class='card' style='background:#fff6e5;margin:6px 0'><div class='dl'><input id='clo-ouv-c' class='p' placeholder='Compté €' inputmode='decimal' value='"+esc(CLO.ecC||"")+"'><input id='clo-ouv-n' class='lb' placeholder='Explication (obligatoire)' value='"+esc(CLO.ecN||"")+"'></div><div class='muted'>L'écart est noté sur la session et dans l'historique.</div></div>";
  return h+"<div class='rl' style='margin:8px 0'><span>Fond d'ouverture</span><b>"+eur((E&&CLO.ecC?pxCents(CLO.ecC):fond)+mvNet("mvO"))+"</b></div><div class='actions'><button data-act='cloOuvrir'>Ouvrir la caisse</button></div>"}
function cloHist(){
  var h=CLO.h;if(!h)return"<div class='muted'>Chargement...</div>";
  var PER=[["30j","30 derniers jours"],["mois","Ce mois"],["mois-1","Mois dernier"]];
  var o="<div class='step' style='margin-top:14px'>Encaissements · "+esc(h.magasin)+" · du "+esc(h.du.split("-").reverse().join("/"))+" au "+esc(h.au.split("-").reverse().join("/"))+"</div><div class='actions'>"
    +PER.map(function(x){return"<button class='"+(CLO.per===x[0]?"":"sec")+"' data-act='cloPer' data-v='"+x[0]+"'>"+x[1]+"</button>"}).join("")+"</div>";
  var T={carte:0,especes:0,virement:0,en_ligne:0,rembourse:0};
  o+="<table class='devis' style='width:100%'><tr><th>Jour</th><th class='n'>Carte</th><th class='n'>Espèces</th><th class='n'>Virement</th><th class='n'>En ligne</th><th class='n'>Remb.</th><th class='n'>Total</th></tr>";
  h.jours.forEach(function(j){
    var tot=j.carte+j.especes+j.virement+j.en_ligne-j.rembourse;Object.keys(T).forEach(function(k){T[k]+=j[k]});
    o+="<tr><td>"+esc(j.jour.slice(8,10)+"/"+j.jour.slice(5,7))+"</td><td class='n'>"+eur(j.carte)+"</td><td class='n'>"+eur(j.especes)+"</td><td class='n'>"+eur(j.virement)+"</td><td class='n'>"+eur(j.en_ligne)+"</td><td class='n'>"+eur(j.rembourse)+"</td><td class='n'><b>"+eur(tot)+"</b></td></tr>"});
  o+="<tr><td><b>Total</b></td><td class='n'><b>"+eur(T.carte)+"</b></td><td class='n'><b>"+eur(T.especes)+"</b></td><td class='n'><b>"+eur(T.virement)+"</b></td><td class='n'><b>"+eur(T.en_ligne)+"</b></td><td class='n'><b>"+eur(T.rembourse)+"</b></td><td class='n'><b>"+eur(T.carte+T.especes+T.virement+T.en_ligne-T.rembourse)+"</b></td></tr></table>";
  if(!h.jours.length)o+="<div class='muted'>Aucun encaissement sur la période.</div>";
  o+="<div class='step' style='margin-top:14px'>Tickets Z et écarts de caisse</div>";
  var fermees=h.sessions.filter(function(x){return x.fermeeLe});
  if(!fermees.length)o+="<div class='muted'>Aucune fermeture de caisse sur la période.</div>";
  else{o+="<table class='devis' style='width:100%'><tr><th>Fermée le</th><th class='n'>Fond</th><th class='n'>Attendu</th><th class='n'>Compté</th><th class='n'>Écart</th><th></th></tr>";
    var ec=0;fermees.forEach(function(x){ec+=x.ecartCents;
      o+="<tr><td>"+esc(cloHeure(x.fermeeLe))+"<div class='muted'>"+esc(x.fermePar||"")+"</div></td><td class='n'>"+eur(x.fondCents)+"</td><td class='n'>"+eur(x.attenduCents)+"</td><td class='n'>"+eur(x.compteCents)+"</td><td class='n'><b"+(x.ecartCents?" style='color:#b00'":"")+">"+cloEcartTxt(x.ecartCents)+"</b></td><td><button class='sec' data-act='cloZ' data-id='"+x.id+"'>Ticket Z</button> <button class='link' data-act='cloAjout' data-id='"+x.id+"'>+ Vente retrouvée</button>"+((x.ajouts||[]).length?"<div class='muted'>"+x.ajouts.length+" ajout(s)</div>":"")+"</td></tr>"});
    o+="<tr><td colspan='4'><b>Cumul des écarts</b></td><td class='n'><b>"+cloEcartTxt(ec)+"</b></td><td></td></tr></table>"}
  if(CLO.aj){var A=CLO.aj;o+="<div class='card'><div class='step'>Ventes retrouvées du "+esc(A.jour)+" (hors ouverture de caisse)</div>";
    if(!A.ventes.length)o+="<div class='muted'>Aucune vente non comptée trouvée ce jour-là.</div>";
    A.ventes.forEach(function(v){o+="<div class='dl'>"+esc(v.numero)+" · "+eur(v.totalCents)+" <button data-act='cloAjoute' data-s='"+A.id+"' data-v='"+v.id+"'>Ajouter au ticket Z</button></div>"});
    o+="<div class='actions'><button class='sec' data-act='cloAjoutNo'>Fermer</button></div></div>"}
  return o}
function mvForm(){return"<div class='card' style='background:#f7f7f7'><div class='step'>Entrée / sortie d espèces</div><div class='seg' style='margin:6px 0'><button class='"+(CLO.mvs!=="sortie"?"on":"")+"' data-act='cloMvSens' data-m='entree'>➕ Entrée de cash</button><button class='"+(CLO.mvs==="sortie"?"on":"")+"' data-act='cloMvSens' data-m='sortie'>➖ Sortie de cash</button></div><div class='dl'><input id='clo-mm' class='p' placeholder='Montant €'><input id='clo-mo' class='lb' placeholder='Motif (ex : reversement dépôt-vente)'><button data-act='cloMouv'>Enregistrer</button></div></div>"}
function cloHtml(){
  var blq=caisseBloquee();
  if(!CLO.open&&!blq)return"<div class='actions clo-tog' style='margin-top:12px'><button class='sec' data-act='cloOuvre'>Caisse : ouvrir / clôturer</button></div>";
  var d=CLO.d;if(!d)return"<div class='card' id='clo-card'>Chargement...</div>";
  var h="<div class='card' id='clo-card'><div class='step'>Caisse · "+esc(d.magasin)+"</div>";
  if(d.ouverte){
    var o=d.ouverte,att=o.fondCents+d.live.especesNettes;
    if(o.perimee)h+="<div class='card' style='border:2px solid #b00'><b style='color:#b00'>La caisse du "+esc(o.jour.split("-").reverse().join("/"))+" n est pas fermée.</b><div class='muted'>Compte le tiroir et ferme-la : impossible d ouvrir la caisse du jour ou d encaisser tant que ce n est pas fait.</div></div>";
    var e0=d.live.encaisse,r0=d.live.rembourse||{},aC=e0.carte-(r0.carte||0),aV=e0.virement-(r0.virement||0);
    h+="<div class='clo1'><div class='muted'>Ouverte depuis "+esc(cloHeure(o.ouverteLe))+" par "+esc(o.ouvertPar)+" · tiroir à l ouverture "+eur(o.fondCents)+"</div>"
      +"<table class='clot'><tr><th>Moyen de paiement</th><th>Attendu</th><th>Constaté</th><th>Écart</th></tr>"
      +"<tr><td><b>Carte</b><div class='muted'>total du ticket TPE (obligatoire)</div></td><td>"+eur(aC)+"</td><td><input id='clo-c-carte' data-att='"+aC+"' placeholder='Total du ticket TPE' value='"+esc((CLO.vals||{})['clo-c-carte']||"")+"'></td><td id='clo-e-carte'>-</td></tr>"
      +"<tr><td><b>Espèces</b><div class='muted'>fond de caisse compris</div></td><td id='clo-att'>"+eur(att)+"</td><td><input id='clo-compte' data-att='"+att+"' placeholder='Compte le tiroir' value='"+esc((CLO.vals||{})['clo-compte']||"")+"'></td><td id='clo-ecart'>-</td></tr>"
      +"<tr><td><b>Virement</b><div class='muted'>virements reçus</div></td><td>"+eur(aV)+"</td><td><input id='clo-c-vir' data-att='"+aV+"' placeholder='0,00' value='"+esc((CLO.vals||{})['clo-c-vir']||"")+"'></td><td id='clo-e-vir'>-</td></tr></table>"
      +"<div id='clo-msg' class='climsg'>Saisis ce que tu constates pour chaque moyen de paiement.</div>"
      +cntHtml("clo-compte")
      +"<details open class='card' style='margin:8px 0'><summary style='cursor:pointer;font-weight:700'>Détail des encaissements du jour</summary>"+cloTotaux(d.live)+"</details>"
      +"<details open class='card' style='margin:8px 0'><summary style='cursor:pointer;font-weight:700'>Contrôler ticket par ticket</summary>"+ptgBloc(d)+"</details>"
      +mvBloc("mvF","Retirer ou ajouter des espèces à la fermeture","ex : dépôt en banque")
      +"<div class='clolaisse'><span><b>Laissé dans le tiroir pour l'ouverture</b><br><span class='muted'>compté − retiré + ajouté</span></span><b id='clo-laisse'>"+eur(cloLaisse())+"</b></div>"
      +"<div class='dl'><input id='clo-note' placeholder='Note (obligatoire s il y a un écart carte ou espèces)' value='"+esc((CLO.vals||{})['clo-note']||"")+"'></div>"
      +"<div class='actions'><button class='sec' data-act='cloFerme'>Retour à la caisse</button><button data-act='cloFermer'>Valider la clôture</button></div></div>"}
  else{
    h+="<div><span class='tag'>Caisse fermée</span></div>";
    if(d.dernier){var z=d.dernier;h+="<div class='muted' style='margin-top:6px'>Dernier ticket Z : fermée le "+esc(cloHeure(z.fermeeLe))+" par "+esc(z.fermePar||"")+" · compté "+eur(z.compteCents)+" · <b>écart "+cloEcartTxt(z.ecartCents)+"</b></div>"
      +"<div class='actions'><button class='sec' data-act='cloZ' data-id='"+z.id+"'>Imprimer le ticket Z</button></div>"}
    if((d.mouvementsFerme||[]).length)h+="<div class='muted' style='margin-top:6px'>Mouvements depuis la fermeture :"+d.mouvementsFerme.map(function(x){return" "+(x.sens==="entree"?"+":"-")+eur(x.cents)+" ("+esc(x.motif)+")"}).join(",")+". Déjà comptés dans le fond de caisse ci-dessous.</div>";
    h+=cloOuvreForm(d)}
  if(CLO.msg)h+="<div class='muted'>"+esc(CLO.msg)+"</div>";
  if(!blq&&!d.ouverte)h+="<div class='actions'><button class='sec' data-act='cloFerme'>Fermer ce panneau</button></div>";
  return h+"</div>"}
ACTS.cloAjout=function(b){var id=+b.dataset.id;api("/caisse/ventes-orphelines?session="+id).then(function(r){var z=CLO.h&&CLO.h.sessions.filter(function(x){return x.id===id})[0];CLO.aj={id:id,jour:z?z.jour.split("-").reverse().join("/"):"",ventes:r.ventes};render()}).catch(function(e){CLO.msg=e.message;render()})};
ACTS.cloAjoutNo=function(){CLO.aj=null;render()};
ACTS.cloAjoute=function(b){if(!confirm("Ajouter cette vente au ticket Z ? Les totaux et l écart seront recalculés."))return;api("/caisse/ajouter-vente",{session:+b.dataset.s,vente:+b.dataset.v}).then(function(){CLO.aj=null;CLO.msg="Vente ajoutée au ticket Z.";cloHistCharge()}).catch(function(e){CLO.msg=e.message;render()})};
var COMPH=false;
function vCompta(){
  if(!estResp()){app.innerHTML="<div class='caisse'><h3>Compta</h3><div class='muted'>Réservé aux responsables.</div></div>";return}
  if(!CLO.h&&!COMPH){COMPH=true;cloHistCharge()}
  var sub="<div class='actions'><button class='"+(COMPSUB==="synth"?"":"sec")+"' data-act='compSub' data-v='synth'>Synthèse</button><button class='"+(COMPSUB==="z"?"":"sec")+"' data-act='compSub' data-v='z'>Caisse (tickets Z)</button><button class='"+(COMPSUB==="banque"?"":"sec")+"' data-act='compSub' data-v='banque'>Banque</button></div>";
  if(COMPSUB==="synth"){app.innerHTML="<div class='caisse'><h3>Compta · synthèse</h3>"+sub+vSynthese()+"</div>";return}
  if(COMPSUB==="banque"){app.innerHTML="<div class='caisse'><h3>Compta · banque</h3>"+sub+vBanque()+"</div>";return}
  app.innerHTML="<div class='caisse'><h3>Compta · tickets Z et encaissements</h3>"+sub+(CLO.msg?"<div class='muted'>"+esc(CLO.msg)+"</div>":"")+cloHist()+"</div>"}
function cloCharge(){return api("/caisse/session").then(function(d){CLO.d=d;render();if(CLO.scroll){CLO.scroll=false;cloVa()}}).catch(function(e){CLO.msg=e.message;render()})}
function cloHistCharge(){if(!estResp())return;api("/caisse/cloture-historique?periode="+CLO.per).then(function(h){var y=window.scrollY;CLO.h=h;render();window.scrollTo(0,y)}).catch(function(e){CLO.msg=e.message;render()})}
function cloVa(){var fo=document.getElementById("clo-fond");if(fo){var tt=fo.closest?fo.closest(".dl"):null;(tt||fo).scrollIntoView({block:"center"});fo.focus({preventScroll:true});fo.select();return}var e=document.getElementById("clo-card");if(e)e.scrollIntoView({block:"start"});var i=document.querySelector("input[data-cnt='clo-compte']");if(i)i.focus({preventScroll:true})}
ACTS.cloMvSens=function(b){CLO.mvs=b.dataset.m;render()};
ACTS.cloMouv=async function(){var sens=CLO.mvs==="sortie"?"sortie":"entree";var mt=document.getElementById("clo-mm"),mo=document.getElementById("clo-mo");
  if(!mt||!mt.value){alert("Indique le montant.");return}
  try{var code=await demandeCode("Qui fait ce mouvement ?");if(code===null)return;
    var r=await api("/caisse/mouvement",{sens:sens,montant:mt.value,motif:mo?mo.value:"",mdpCaissier:code});CLO.msg=r.message;await cloCharge()}catch(e){alert(e.message)}};
ACTS.cloOuvre=function(){CLO={open:true,d:null,h:null,per:CLO.per||"30j",msg:"",aj:null,scroll:true};render();cloVa();cloCharge();cloHistCharge()};
document.addEventListener("keydown",function(e){
  var t=e.target;if(e.key!=="Enter"||!t||!t.dataset||!t.dataset.cnt)return;
  e.preventDefault();
  var L=Array.prototype.slice.call(document.querySelectorAll("input[data-cnt='"+t.dataset.cnt+"']")),i=L.indexOf(t);
  if(i>=0&&i<L.length-1){L[i+1].focus();L[i+1].select()}
  else{var n=document.getElementById("clo-note");if(n)n.focus()}});
ACTS.cloFerme=function(){CLO={open:false,d:CLO.d,h:null,per:CLO.per,msg:"",aj:null};render()};
ACTS.cloPer=function(b){CLO.per=b.dataset.v;var y=window.scrollY;render();window.scrollTo(0,y);cloHistCharge()};
ACTS.cloMvAdd=function(b){var k=b.dataset.k,g=function(x){var e=document.getElementById(k+"-"+x);return e?e.value:""};
  if(pxCents(g("m"))<=0){alert("Indique le montant.");return}if(!g("o").trim()){alert("Indique le motif.");return}
  CLO[k]=(CLO[k]||[]).concat([{sens:g("s")==="entree"?"entree":"sortie",montant:g("m"),motif:g("o").trim()}]);render()};
ACTS.cloMvDel=function(b){var k=b.dataset.k;(CLO[k]||[]).splice(+b.dataset.i,1);render()};
ACTS.cloEcOuv=function(){CLO.ecOuv=!CLO.ecOuv;render()};
document.addEventListener("input",function(e){var t=e.target;if(!t||!t.id||typeof CLO==="undefined"||!CLO)return;
  if(["clo-c-carte","clo-compte","clo-c-vir","clo-note"].indexOf(t.id)>=0){CLO.vals=CLO.vals||{};CLO.vals[t.id]=t.value;var l=document.getElementById("clo-laisse");if(l)l.textContent=eur(cloLaisse())}
  if(t.id==="clo-ouv-c")CLO.ecC=t.value;if(t.id==="clo-ouv-n")CLO.ecN=t.value});
ACTS.cloOuvrir=function(){
  var body={mouvements:(CLO.mvO||[]).slice()};
  if(!CLO.d||!CLO.d.dernier){var f=document.getElementById("clo-fond");if(!f||!f.value.trim()){CLO.msg="Saisis le montant présent dans le tiroir.";render();return}body.fond=f.value}
  if(CLO.ecOuv&&String(CLO.ecC||"").trim()){if(!String(CLO.ecN||"").trim()){alert("Explique l'écart.");return}body.compteOuverture=CLO.ecC;body.noteEcart=CLO.ecN}
  demandeCode("Qui ouvre la caisse ?").then(function(code){if(code===null)return;body.mdpCaissier=code;return api("/caisse/ouvrir",body).then(function(){CLO.msg="Caisse ouverte.";CLO.mvO=[];CLO.ecOuv=false;CLO.ecC="";CLO.ecN="";return cloCharge()})}).catch(function(e){CLO.msg=e.message;render()})};
ACTS.cloFermer=function(){
  var cp=document.getElementById("clo-compte");if(!cp||!cp.value.trim()){CLO.msg="Saisis les espèces comptées.";render();return}
  var xc0=document.getElementById("clo-c-carte");if(!xc0||!xc0.value.trim()){alert("Saisis le total du ticket TPE (0 s'il n'y a eu aucune carte).");return}
  var resteC=ptgResteCarte();if(resteC){alert("Coche chaque paiement carte en le comparant à son ticket TPE : "+resteC+" pas encore vérifié(s).");return}
  var lv=CLO.d.live,aC0=lv.encaisse.carte-((lv.rembourse||{}).carte||0),att0=CLO.d.ouverte.fondCents+lv.especesNettes,nt0=(document.getElementById("clo-note")||{}).value||"";
  if((pxCents(cp.value)!==att0||pxCents(xc0.value)!==aC0)&&!nt0.trim()){alert("Il y a un écart (carte ou espèces) : explique-le dans la note avant de fermer.");return}
  var att=CLO.d.ouverte.fondCents+CLO.d.live.especesNettes,cpt=Math.round((Number(cp.value.split(",").join("."))||0)*100);
  var reste=ptgReste();
  if(!confirm("Fermer la caisse ? Attendu "+eur(att)+", compté "+eur(cpt)+", écart "+eur(cpt-att)+". Cartes : "+ptgResume(CLO.d.live,"carte")+" · Virements : "+ptgResume(CLO.d.live,"virement")+(reste?". ⚠ "+reste+" ligne(s) pas encore vérifiée(s).":"")))return;
  var n=document.getElementById("clo-note"),xc=document.getElementById("clo-c-carte"),xv=document.getElementById("clo-c-vir"),nt=(n?n.value:"");
  if(xv&&xv.value.trim())nt+=(nt?" · ":"")+"Virement constaté "+xv.value.trim()+" €";
  api("/caisse/fermer",{compte:cp.value,tpe:xc?xc.value:"",note:nt,mouvements:(CLO.mvF||[]).slice()}).then(function(){CLO.msg="Caisse fermée. Ticket Z enregistré.";CLO.mvF=[];CLO.vals={};return cloCharge()}).then(function(){cloHistCharge();var z=CLO.d&&CLO.d.dernier;if(z)cloImprimeZ(z)}).catch(function(e){CLO.msg=e.message;render()})};
function cloImprimeZ(z){
  var t=z.totaux||{encaisse:{carte:0,especes:0,virement:0,en_ligne:0},rembourse:{},nbVentes:0,caCents:0},e=t.encaisse;
  var h="<div class='rc'><b>TICKET Z - CLÔTURE DE CAISSE</b><br>TURN SOCIETY · "+esc(z.magasin)+"<br>Ouverte "+esc(cloHeure(z.ouverteLe))+"<br>Fermée "+esc(cloHeure(z.fermeeLe))+"</div><hr>"
    +"<div class='rl'><span>Carte</span><span>"+eur(e.carte)+"</span></div><div class='rl'><span>Espèces</span><span>"+eur(e.especes)+"</span></div><div class='rl'><span>Virement</span><span>"+eur(e.virement)+"</span></div>"+(e.alma?"<div class='rl'><span>Alma</span><span>"+eur(e.alma)+"</span></div>":"")+(e.bon_achat?"<div class='rl'><span>Bon d achat</span><span>"+eur(e.bon_achat)+"</span></div>":"")+"<div class='rl'><span>En ligne</span><span>"+eur(e.en_ligne)+"</span></div>";
  if(z.tpeCents!=null)h+="<div class='rl'><span>Ticket TPE</span><span>"+eur(z.tpeCents)+(z.ecartCarteCents?" (écart "+cloEcartTxt(z.ecartCarteCents)+")":"")+"</span></div>";
  if(z.ecartOuvCents)h+="<div class='rl'><span>Écart à l'ouverture</span><span>"+cloEcartTxt(z.ecartOuvCents)+"</span></div>"+(z.noteOuv?"<div class='rl'><span>"+esc(z.noteOuv)+"</span></div>":"");
  if(t.pointage)h+="<div class='rl'><span>Nb cartes</span><span>"+ptgResume(t,"carte")+"</span></div><div class='rl'><span>Nb virements</span><span>"+ptgResume(t,"virement")+"</span></div>";
  Object.keys(t.rembourse||{}).forEach(function(k){h+="<div class='rl'><span>Remboursé "+esc(k)+"</span><span>-"+eur(t.rembourse[k])+"</span></div>"});
  h+="<hr><div class='rl'><span>Ventes</span><span>"+t.nbVentes+"</span></div><div class='rl'><span>Acomptes</span><span>"+eur(t.acomptesCents||0)+"</span></div><div class='rl'><span>Factures</span><span>"+eur(t.caCents)+"</span></div><div class='rl'><span><b>CA encaissé</b></span><span><b>"+eur((t.acomptesCents||0)+t.caCents)+"</b></span></div><hr>"
  if((t.trottinettes||[]).length){h+="<div class='rc'><b>TROTTINETTES VENDUES</b></div>"+t.trottinettes.map(function(x){return"<div style='font-size:12px'>"+esc(x.serie)+" - "+esc(x.libelle)+(x.client?" - "+esc(x.client):"")+(x.facture?" - "+esc(x.facture):"")+"</div>"}).join("")+"<hr>"}
    +"<div class='rl'><span>Tiroir à l ouverture</span><span>"+eur(z.fondCents)+"</span></div><div class='rl'><span>Espèces attendues</span><span>"+eur(z.attenduCents)+"</span></div><div class='rl'><span>Espèces comptées</span><span>"+eur(z.compteCents)+"</span></div><div class='rl rt'><span>ÉCART</span><span>"+cloEcartTxt(z.ecartCents)+"</span></div>"
    +(z.note?"<div class='rm'>"+esc(z.note)+"</div>":"")+"<div class='rc rm'>Ouverte par "+esc(z.ouvertPar||"")+" · fermée par "+esc(z.fermePar||"")+"</div>";
  var aj=z.ajouts||[];
  if(aj.length){h+="<hr><div class='rm'><b>Ajouts après clôture</b></div>";aj.forEach(function(a){h+="<div class='rm'>Cette facture a été rajoutée le "+esc(new Date(a.ajouteLe).toLocaleDateString("fr-FR"))+" : "+esc(a.numero)+" ("+eur(a.totalCents)+")</div>"})}
  impImprimer(h,"recu",pecCss())}
ACTS.cloZ=function(b){
  var id=+b.dataset.id,z=null;
  if(CLO.d&&CLO.d.dernier&&CLO.d.dernier.id===id)z=CLO.d.dernier;
  if(!z&&CLO.h)z=CLO.h.sessions.filter(function(x){return x.id===id})[0];
  if(z)cloImprimeZ(z)};
document.addEventListener("input",function(e){
  var t0=e.target;
  if(t0&&t0.dataset&&t0.dataset.cnt){
    var cib=t0.dataset.cnt,tot=0;
    document.querySelectorAll("input[data-cnt='"+cib+"']").forEach(function(i){tot+=Math.max(0,Math.round(Number(i.value)||0))*Number(i.dataset.c)});
    var te=document.getElementById("cnt-tot-"+cib);if(te)te.textContent=eur(tot);
    var ci=document.getElementById(cib);if(ci){ci.value=(tot/100).toFixed(2).split(".").join(",");ci.dispatchEvent(new Event("input",{bubbles:true}))}
    return}
  var t=e.target;if(!t||!/^clo-(compte|c-carte|c-vir)$/.test(t.id||"")||!CLO.d||!CLO.d.ouverte)return;
  cloRecalc()});
function cloRecalc(){
  var L=[["clo-c-carte","clo-e-carte","Carte"],["clo-compte","clo-ecart","Espèces"],["clo-c-vir","clo-e-vir","Virement"]],bad=[],vides=0;
  L.forEach(function(x){var i=document.getElementById(x[0]),c=document.getElementById(x[1]);if(!i||!c)return;
    if(!i.value.trim()){c.textContent="-";c.className="";vides++;return}
    var ec=Math.round((Number(i.value.split(",").join("."))||0)*100)-Number(i.dataset.att);
    c.textContent=cloEcartTxt(ec);c.className=ec===0?"cok":"cko";if(ec!==0)bad.push(x[2]+" ("+cloEcartTxt(ec)+")")});
  var m=document.getElementById("clo-msg");if(!m)return;
  if(vides){m.className="climsg";m.textContent="Saisis ce que tu constates pour chaque moyen de paiement."}
  else if(bad.length){m.className="climsg ko";m.textContent="Écart : "+bad.join(", ")}
  else{m.className="climsg ok";m.textContent="Tout correspond, tu peux clôturer"}}

// ----- Étiquettes produits : nom, prix, code-barres -----
var ETQ=[],ETQF=null,ETQSKIP=0;
var ETQFORMATS={"50x30":{l:"Rouleau 50 × 30 mm",w:50,h:30},"40x25":{l:"Rouleau 40 × 25 mm",w:40,h:25},"62x29":{l:"Ruban Brother 62 × 40 mm",w:62,h:40},"a4":{l:"Planche A4 3 × 8 (70 × 37 mm)",w:70,h:37,page:"A4",cols:3,rows:8},"papier":{l:"Emplacements papier A4 2 × 4 (96 × 66 mm)",w:96,h:66,mt:14,ml:9,page:"A4",cols:2,rows:4}};
function etqFormat(){
  if(!ETQF){try{ETQF=localStorage.getItem("etqf")||""}catch(e){ETQF=""}}
  if(!ETQFORMATS[ETQF])ETQF="62x29";return ETQF}
var ETQES="papier";
function etqBig(it,F){
  var t=esc(it.big);
  var bc=code128Svg(it.big,7);
  if(it.style==="simple"){
    var fs=Math.round(F.h*0.42*10)/10;
    return"<div class='etq' style='width:"+F.w+"mm;height:"+F.h+"mm;box-sizing:border-box;padding:1.2mm;font-family:Arial,Helvetica,sans-serif;color:#000;background:#fff'><div style='width:100%;height:100%;border:0.6mm solid #000;border-radius:2mm;display:flex;flex-direction:column;align-items:center;justify-content:center'><div style='flex:1;display:flex;align-items:center;justify-content:center;font-size:"+fs+"pt;font-weight:900;line-height:1'>"+t+"</div><div style='height:9mm;width:90%;flex:none;text-align:center'>"+bc+"</div></div></div>"}
  return"<div class='etq' style='width:"+F.w+"mm;height:"+F.h+"mm;box-sizing:border-box;padding:4mm;font-family:Arial,Helvetica,sans-serif;background:#fff;color:#145c35'><div style='width:100%;height:100%;box-sizing:border-box;border:1.2mm solid #1e8449;border-radius:4mm;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:3mm 4mm 2.5mm'>"
    +"<div style='font-size:8pt;font-weight:800;letter-spacing:.3em;text-transform:uppercase;color:#1e8449'>TURN Shop</div>"
    +"<div style='font-size:"+Math.round(F.h*0.62)+"pt;font-weight:900;line-height:1;color:#145c35'>"+t+"</div>"
    +"<div style='width:100%;text-align:center;border-top:0.4mm solid #1e8449;padding-top:1.5mm;color:#000'>"+bc+"</div></div></div>"}
function etqLabel(it,F){
  if(it.big)return etqBig(it,F);
  var code=it.barcode||it.sku||"";
  var L=F.h-(F.h>=36?5:3),A=F.w-4-9-1.5;
  var pr=String(it.prix).replace(".",",")+" €",em=it.empl||"";
  var tf=Math.round(F.h*0.4*10)/10,pf=Math.round(Math.min(F.h*0.85,(A-(em?11:0))/(0.2*pr.length))*10)/10,ef=Math.round(F.h*0.36*10)/10;
  return"<div class='etq' style='width:"+F.w+"mm;height:"+F.h+"mm;box-sizing:border-box;padding:"+(F.h>=36?3.5:1.5)+"mm 2mm 1.5mm;overflow:hidden;font-family:Arial,Helvetica,sans-serif;color:#000;background:#fff;display:flex;gap:1.5mm'>"
    +"<div style='flex:1;min-width:0;display:flex;flex-direction:column;justify-content:space-between'>"
    +"<div style='font-size:"+tf+"pt;font-weight:800;line-height:1.1;max-height:"+(tf*0.353*(F.h>=36?3.4:2.25))+"mm;overflow:hidden'>"+esc(it.titre)+"</div>"
    +"<div style='display:flex;align-items:flex-end;justify-content:space-between;gap:1mm'><div style='font-size:"+pf+"pt;font-weight:900;line-height:1;white-space:nowrap'>"+esc(pr)+"</div>"
    +(em?"<div style='font-size:"+ef+"pt;font-weight:800;line-height:1;border:0.4mm solid #000;padding:0.6mm 1mm;white-space:nowrap'>"+esc(em)+"</div>":"")+"</div></div>"
    +"<div style='width:9mm;flex:none;position:relative'>"
    +(code?"<div style='position:absolute;left:0;top:0;width:"+L+"mm;height:8mm;transform-origin:0 0;transform:translate(0,"+L+"mm) rotate(-90deg)'>"+code128Svg(code,6)+"<div style='font-size:5pt;text-align:center;line-height:1.1'>"+esc(code)+"</div></div>":"")
    +"</div></div>"}
function etqToutes(){var out=[];ETQ.forEach(function(it){for(var i=0;i<(it.qte||1);i++)out.push(it)});return out}
function etqCss(F){
  if(F.page)return"@page{size:A4;margin:0}@media print{body>*:not(#impzone){display:none!important}#impzone{position:absolute;left:0;top:0;width:210mm}.etqgrid{display:grid;grid-template-columns:repeat("+F.cols+","+F.w+"mm);grid-auto-rows:"+F.h+"mm;margin-left:"+(F.ml||0)+"mm;margin-top:"+(F.mt!==undefined?F.mt:5)+"mm}.etqempty{width:"+F.w+"mm;height:"+F.h+"mm}}";
  return"@page{size:"+F.w+"mm "+F.h+"mm;margin:0}@media print{body>*:not(#impzone){display:none!important}#impzone{position:absolute;left:0;top:0;width:"+F.w+"mm}.etq{break-after:page;page-break-after:always}.etq:last-child{break-after:auto;page-break-after:auto}}"}
function etqImprimer(items,fkey){
  var key=fkey||etqFormat(),F=ETQFORMATS[key],L=items||etqToutes();
  if(!L.length){alert("Ajoute au moins un produit.");return}
  var h="";
  if(F.page){var cells=[];for(var s=0;s<ETQSKIP;s++)cells.push("<div class='etqempty'></div>");L.forEach(function(it){cells.push(etqLabel(it,F))});
    var per=F.cols*F.rows;for(var pg=0;pg<cells.length;pg+=per){h+="<div class='etqgrid' style='"+(pg+per<cells.length?"break-after:page;page-break-after:always;":"")+"'>"+cells.slice(pg,pg+per).join("")+"</div>"}}
  else L.forEach(function(it){h+=etqLabel(it,F)});
  if(!F.page&&key==="62x29"){
    var hs=L.map(function(it){return etqLabel(it,F)}).join("<!--etq-->");
    agentPing().then(function(ok){
      if(!ok){impImprimer(h,"",etqCss(F));return}
      fetch(AGENT_URL+"/print-label",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({html:hs,w:F.w,h:F.h,n:L.length})}).then(function(r){return r.json()}).then(function(d){if(!d.ok)impImprimer(h,"",etqCss(F))}).catch(function(){impImprimer(h,"",etqCss(F))})});
    return}
  impImprimer(h,"",etqCss(F))}
function etqEmpl(){
  var todo=ETQ.filter(function(it){return it.empl===undefined&&(it.barcode||it.sku)});
  if(!todo.length)return;
  todo.forEach(function(it){it.empl=""});
  Promise.all(todo.map(function(it){return api("/stock/scan",{magasin:MAG||"",code:it.barcode||it.sku,local:true}).then(function(r){if(r.produit&&r.produit.emplacement)it.empl=r.produit.emplacement}).catch(function(){})})).then(function(){if(TAB==="etq")render()})}
function vEtq(){etqEmpl();
  var F=ETQFORMATS[etqFormat()],nb=etqToutes().length;
  if(ETQTAB==="empl")return vEmpl();
  var h=etqTabs()+"<div class='card'><div class='step'>Étiquettes produits</div><div class='muted'>Cherche un produit, ajoute-le, choisis le nombre d'étiquettes puis imprime. Chaque étiquette : nom, prix et code-barres.</div>"+prodBox("etq")+"</div>"
    +"<div class='card'><div class='step'>Tout un emplacement ou un panneau</div><div class='muted'>Tape A (panneau), A1 (étage) ou A11 (case) : tous les produits rangés là sont ajoutés, une étiquette chacun.</div><div class='dl' style='margin-top:6px'><input id='etq-lieu' class='lb' placeholder='Ex : A, A1, A11' autocomplete='off' style='text-transform:uppercase'><button data-act='etqLieu'>Ajouter ces produits</button></div></div>";
  h+="<div class='card'><div class='step'>Imprimer sur</div><div class='actions'><button class='"+(F.page?"":"sec")+"' data-act='etqMode' data-f='a4'>🖨 Imprimante A4 (feuille à découper)</button><button class='"+(F.page?"sec":"")+"' data-act='etqMode' data-f='62x29'>🏷 Brother (rouleau)</button></div><div class='muted' style='margin-top:6px'>Autres formats :</div><select id='etqf' data-act='etqFormat'>"+Object.keys(ETQFORMATS).map(function(k){return"<option value='"+k+"'"+(k===etqFormat()?" selected":"")+">"+esc(ETQFORMATS[k].l)+"</option>"}).join("")+"</select>"
    +(F.page?"<div class='muted' style='margin-top:6px'>Étiquettes déjà utilisées sur la planche (à sauter)</div><input id='etqskip' type='number' min='0' max='"+(F.cols*F.rows-1)+"' value='"+ETQSKIP+"' data-act='etqSkip'>":"")
    +"<div class='muted' style='margin-top:6px'>Dans la fenêtre d'impression : choisis ton imprimante d'étiquettes, mets les marges sur « Aucune » et l'échelle à 100 %.</div></div>";
  h+="<div class='card'><div class='step'>À imprimer ("+nb+" étiquette"+(nb>1?"s":"")+")</div>";
  if(!ETQ.length)h+="<div class='muted'>Aucun produit pour l'instant.</div>";
  ETQ.forEach(function(it,i){
    h+="<div class='hrow' style='display:flex;gap:8px;align-items:center;justify-content:space-between;margin:6px 0'><div><b>"+esc(it.big||it.titre)+"</b><div class='muted'>"+(it.big?"Emplacement / casier":"<input class='etqp' data-i='"+i+"' value='"+esc(String(it.prix).replace(".",","))+"' inputmode='decimal' style='width:74px;text-align:right;padding:3px'> € · "+(it.barcode?"code-barres "+esc(it.barcode):it.sku?"sku "+esc(it.sku):"pas de code-barres"))+"</div></div>"
      +"<div style='display:flex;gap:6px;align-items:center'><input type='number' min='1' max='200' value='"+it.qte+"' style='width:70px' data-act='etqQte' data-i='"+i+"'><button class='danger' data-act='etqSuppr' data-i='"+i+"'>×</button></div></div>"});
  if(ETQ.length)h+="<div class='actions'><button data-act='etqPrint'>Imprimer</button><button class='sec' data-act='etqVider'>Tout vider</button></div>"
    +"<div class='step' style='margin-top:10px'>Aperçu</div><div style='overflow:auto;background:#eee;padding:8px'>"+etqLabel(ETQ[0],F)+"</div>";
  app.innerHTML=h+"</div>"}
var ETQTAB="prod",EMP=[],EMPOUT="brother";
function etqTabs(){return"<div class='seg' style='margin-bottom:10px'><button class='"+(ETQTAB==="prod"?"on":"")+"' data-act='etqTab' data-t='prod'>🏷 Étiquettes produits</button><button class='"+(ETQTAB==="empl"?"on":"")+"' data-act='etqTab' data-t='empl'>📍 Emplacements et casiers</button></div>"}
ACTS.etqTab=function(b){ETQTAB=b.dataset.t;render()};
function vEmpl(){
  var nb=0;EMP.forEach(function(x){nb+=x.qte});
  var h=etqTabs()+"<div class='card'><div class='step'>Emplacements et casiers</div><div class='muted'>Génère une série (ex. A1 à A12, C1 à C20) ou une liste, puis choisis où imprimer.</div>"
    +"<div class='dl' style='flex-wrap:wrap'><input id='eg-p' placeholder='Lettre (A)' maxlength='6' style='max-width:110px'><input id='eg-a' type='number' min='0' placeholder='De' style='max-width:90px'><input id='eg-b' type='number' min='0' placeholder='À' style='max-width:90px'><input id='eg-q' type='number' min='1' max='20' value='1' title='Exemplaires' style='max-width:90px'><button data-act='etqGen'>Ajouter la série</button></div>"
    +"<div class='dl' style='flex-wrap:wrap;margin-top:6px'><input id='eg-l' placeholder='Ou une liste : A1, A2, B7, C3' style='flex:1;min-width:200px'><button class='sec' data-act='etqGenListe'>Ajouter</button></div></div>";
  h+="<div class='card'><div class='step'>Imprimer sur</div><div class='seg'><button class='"+(EMPOUT==="a4"?"on":"")+"' data-act='empOut' data-o='a4'>📄 Papier A4 : design vert, 8 par feuille</button><button class='"+(EMPOUT==="brother"?"on":"")+"' data-act='empOut' data-o='brother'>🏷 Brother : étiquette simple (rouleau)</button></div></div>";
  h+="<div class='card'><div class='step'>À imprimer ("+nb+")</div>";
  if(!EMP.length)h+="<div class='muted'>Aucun emplacement pour l'instant.</div>";
  EMP.forEach(function(it,i){h+="<div class='hrow' style='display:flex;gap:8px;align-items:center;justify-content:space-between;margin:6px 0'><b style='font-size:18px'>"+esc(it.big)+"</b><div style='display:flex;gap:6px;align-items:center'><input type='number' min='1' max='200' value='"+it.qte+"' style='width:70px' data-act='empQte' data-i='"+i+"'><button class='danger' data-act='empSuppr' data-i='"+i+"'>×</button></div></div>"});
  if(EMP.length){var F=ETQFORMATS[EMPOUT==="a4"?"papier":"62x29"];
    h+="<div class='actions'><button data-act='empPrint'>Imprimer</button><button class='sec' data-act='empVider'>Tout vider</button></div><div class='step' style='margin-top:10px'>Aperçu</div><div style='overflow:auto;background:#eee;padding:8px'>"+etqBig({big:EMP[0].big,style:EMPOUT==="a4"?"papier":"simple"},F)+"</div>"}
  app.innerHTML=h+"</div>"}
function etqAjout(codes,q){codes.forEach(function(c){c=String(c).trim().toUpperCase();if(c)EMP.push({big:c,qte:q})});render()}
ACTS.empOut=function(b){EMPOUT=b.dataset.o;render()};
ACTS.empQte=function(b){var it=EMP[+b.dataset.i];if(it)it.qte=Math.max(1,Math.min(200,Number(b.value)||1))};
ACTS.empSuppr=function(b){EMP.splice(+b.dataset.i,1);render()};
ACTS.empVider=function(){EMP=[];render()};
ACTS.empPrint=function(){if(!EMP.length)return;var a=EMPOUT==="a4",L=[];EMP.forEach(function(x){for(var i=0;i<x.qte;i++)L.push({big:x.big,style:a?"papier":"simple"})});ETQSKIP=0;etqImprimer(L,a?"papier":"62x29")};
ACTS.etqGen=function(){var p=(v("eg-p")||"").trim(),a=parseInt(v("eg-a"),10),b=parseInt(v("eg-b"),10),q=Math.max(1,parseInt(v("eg-q"),10)||1);
  if(isNaN(a))return alert("Indique le numéro de départ.");if(isNaN(b))b=a;if(b<a){var t=a;a=b;b=t}if(b-a>299)return alert("300 étiquettes maximum à la fois.");
  var L=[];for(var i=a;i<=b;i++)L.push(p+i);etqAjout(L,q)};
ACTS.etqGenListe=function(){var q=Math.max(1,parseInt(v("eg-q"),10)||1);etqAjout((v("eg-l")||"").split(/[,;\\s]+/),q)};
ACTS.etqMode=function(b){ETQF=b.dataset.f;try{localStorage.setItem("etqf",ETQF)}catch(e){}render()};
ACTS.etqFormat=function(b){ETQF=b.value;try{localStorage.setItem("etqf",ETQF)}catch(e){}render()};
ACTS.etqSkip=function(b){ETQSKIP=Math.max(0,Number(b.value)||0)};
document.addEventListener("change",function(e){var t=e.target;if(!t||!t.classList||!t.classList.contains("etqp"))return;var it=ETQ[+t.dataset.i];if(!it)return;var n=Number(String(t.value).replace(",",".").replace(/[^0-9.]/g,""));if(!(n>=0)){alert("Prix invalide.");render();return}it.prix=n.toFixed(2);api("/stock/prix-etiquette",{code:it.barcode||"",prix:it.prix}).then(function(d){toastOk(d.maj?"Prix mis à jour aussi dans le stock.":"Prix modifié sur l'étiquette.");render()}).catch(function(er){alert(er.message);render()})});
ACTS.etqQte=function(b){var it=ETQ[+b.dataset.i];if(it){it.qte=Math.max(1,Math.min(200,Number(b.value)||1))}};
ACTS.etqSuppr=function(b){ETQ.splice(+b.dataset.i,1);render()};
ACTS.etqLieu=async function(){
  var l=(v("etq-lieu")||"").toUpperCase().replace(/\\s+/g,"");if(!l){return}
  try{var d=await api("/stock?magasin="+encodeURIComponent(MAG||"")+"&q="+encodeURIComponent(l));
    var L=(d.produits||[]).filter(function(p){return String(p.emplacement||"").toUpperCase().indexOf(l)===0});
    if(!L.length){alert("Aucun produit rangé en "+l+".");return}
    var n=0;L.forEach(function(p){if(ETQ.some(function(x){return x.barcode&&x.barcode===p.code}))return;ETQ.push({empl:p.emplacement||"",titre:p.nom,prix:(p.prixCents/100).toFixed(2),barcode:p.code,sku:"",qte:1});n++});
    toastOk(n+" produit"+(n>1?"s":"")+" ajouté"+(n>1?"s":"")+" ("+l+")");render()}catch(e){alert(e.message)}};
document.addEventListener("keydown",function(e){if(e.key==="Enter"&&e.target&&e.target.id==="etq-lieu"){e.preventDefault();ACTS.etqLieu()}});
ACTS.etqVider=function(){ETQ=[];render()};
ACTS.etqPrint=function(){etqImprimer()};
document.addEventListener("change",function(e){var t=e.target;if(!t||!t.dataset||!t.dataset.act)return;if(t.tagName==="SELECT"||t.tagName==="INPUT"){var f=ACTS[t.dataset.act];if(f&&t.dataset.act.indexOf("etq")===0)f(t)}});
var ETQSAVED="[]",ETQLOADED=false,ETQMAG=null,ETQBUSY=false,ETQT=0;
function etqSync(){
  if(typeof MAG==="undefined"||typeof api!=="function")return;
  var m=MAG||"";
  if(ETQMAG!==m&&!ETQBUSY){ETQBUSY=true;ETQLOADED=false;ETQMAG=m;api("/etiquettes/panier?magasin="+encodeURIComponent(m)).then(function(d){var l=d.items||[];if(!ETQ.length&&l.length){ETQ=l;render()}ETQSAVED=JSON.stringify(ETQ.length?ETQ:l);ETQLOADED=true;ETQBUSY=false}).catch(function(){ETQBUSY=false;ETQMAG=null});return}
  if(!ETQLOADED)return;
  var j=JSON.stringify(ETQ);if(j===ETQSAVED)return;
  clearTimeout(ETQT);ETQT=setTimeout(function(){var j2=JSON.stringify(ETQ);if(j2===ETQSAVED)return;ETQSAVED=j2;api("/etiquettes/panier",{magasin:MAG||"",items:ETQ}).catch(function(){ETQSAVED=""})},600)}
`;
