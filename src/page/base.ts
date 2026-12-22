export const BASE = `var PW=sessionStorage.getItem("atelierPw")||"",TOK=sessionStorage.getItem("atelierToken")||"",PRENOM=sessionStorage.getItem("atelierPrenom")||"",ROLE=sessionStorage.getItem("atelierRole")||"",MAG=sessionStorage.getItem("atelierMagasin")||"";
var LG={step:"mag"};
var CUR=null,RES=[],SEARCHED=false,TAB="accueil",MSG="";
var CONS=null,CHIF=null,EDITCONS=false,NEWCLI=false,ADDT=false,RECEP=null,EDITCLI=false,FID=null,FIDLOAD=null;
var ST=["reçu","diagnostic","devis envoyé","en commande","en attente de pièce","à faire","en réparation","prêt","récupéré"];
var TABS=[["accueil","Accueil"],["enc","Atelier"],["cmd","Commandes"],["rsite","SAV"],["stock","Stock"],["etq","Étiquettes"],["cli","Client"],["process","Process"],["mkt","Marketing"],["equipe","Équipe"],["compta","Compta"]];
var CLAB={upsell:"Upsell du jour",offre:"Offre du moment",fidelite:"Avantages de la carte fidélité",autre:"Autre consigne"};
var RACC="",ATSUB="liste",VUE="tout",LST=null,FICHE=null,PJOUR="",PMAG="",PLAN=null,PMSG="",PSEQ=0,DRAG=null,PSEL=null,PPEND=null;
var app=document.getElementById("app"),nav=document.getElementById("nav");
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(m){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]})}
function v(id){var e=document.getElementById(id);return e?String(e.value).trim():""}
function eur(c){return (c/100).toFixed(2).replace(".",",")+String.fromCharCode(160)+"€"}
function day(d){try{return new Date(d).toLocaleDateString("fr-FR")}catch(e){return d||""}}
function dayHour(d){try{return new Date(d).toLocaleString("fr-FR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})}catch(e){return d||""}}
function today(){return new Date().toISOString().slice(0,10)}
function initiales(c){var s=((c.prenom||"").charAt(0)+(c.nom||"").charAt(0)).toUpperCase();return s||"?"}
function estResp(){return ROLE==="admin"||ROLE==="responsable"}
function saveSession(){if(!ACT){OWNP=PRENOM;OWNR=ROLE}var m={atelierToken:TOK,atelierPrenom:OWNP,atelierRole:OWNR,atelierMagasin:MAG,atelierPw:PW};Object.keys(m).forEach(function(k){if(m[k])sessionStorage.setItem(k,m[k]);else sessionStorage.removeItem(k)})}
function clearSession(){try{localStorage.removeItem("atelierViewL")}catch(e){}ACT=null;OWNP="";OWNR="";try{sessionStorage.removeItem("atelierAct")}catch(e){}VTOUS=false;try{sessionStorage.removeItem("atelierTous")}catch(e){}try{sessionStorage.removeItem("atelierView")}catch(e){}TOK="";PW="";PRENOM="";ROLE="";MAG="";CUR=null;RES=[];SEARCHED=false;CONS=null;CHIF=null;TAB="accueil";ADDT=false;RECEP=null;EDITCLI=false;FID=null;EDITCONS=false;NEWCLI=false;ATSUB="liste";VUE="tout";LST=null;FICHE=null;PJOUR="";PMAG="";PLAN=null;PSEL=null;PPEND=null;PMSG="";saveSession()}
var VTOUS=false;try{VTOUS=sessionStorage.getItem("atelierTous")==="1"}catch(e){}
var ACT=null,ACTLOCK=5*60*1000,LOCKED=false,OWNP=sessionStorage.getItem("atelierPrenom")||"",OWNR=sessionStorage.getItem("atelierRole")||"";
function actActif(){return !!(ACT&&ACT.until>Date.now())}
function actPersist(){try{if(ACT)sessionStorage.setItem("atelierAct",JSON.stringify(ACT));else sessionStorage.removeItem("atelierAct")}catch(e){}}
function setActeur(a){try{EQ=null;EQQUI="";STVU="";STK=null}catch(e0){}ACT={code:a.code||"",prenom:a.prenom,role:a.role,until:Date.now()+ACTLOCK};try{if(typeof CH!=="undefined"&&(!CH.eq||CH.eq.moi!==a.prenom)){CH.eq=null;CH.msgs=null;CH.par={};CH.total=0}}catch(e){}PRENOM=a.prenom;ROLE=a.role;actPersist();if(typeof renderWho==="function")renderWho()}
function actTouche(){if(ACT&&!LOCKED)ACT.until=Date.now()+ACTLOCK}
function verrouille(msg){
  if(LOCKED||(!TOK&&!PW))return;LOCKED=true;ACT=null;actPersist();
  var o=document.createElement("div");o.id="lockov";o.style.cssText="position:fixed;inset:0;background:#f4f5f7;z-index:10000;display:flex;align-items:center;justify-content:center";
  o.innerHTML="<div style='background:#fff;border-radius:14px;padding:26px;width:300px;text-align:center;box-shadow:0 4px 24px rgba(0,0,0,.12)'><div style='font-size:34px'>&#128274;</div><div style='font-size:18px;font-weight:700;margin:4px 0'>Poste verrouillé</div><div class='muted' style='margin-bottom:10px'>Tape ton code à 3 chiffres</div><input type='text' name='code3' inputmode='numeric' autocomplete='one-time-code' autocapitalize='off' autocorrect='off' spellcheck='false' data-lpignore='true' data-1p-ignore='true' data-form-type='other' maxlength='3' style='font-size:30px;text-align:center;letter-spacing:8px;width:140px;-webkit-text-security:disc'><div id='lockmsg' style='color:#c0392b;min-height:20px;margin-top:8px'></div><button class='sec' data-x='1' style='margin-top:6px'>Se déconnecter</button></div>";
  document.body.appendChild(o);var inp=o.querySelector("input");inp.focus();
  if(msg)o.querySelector("#lockmsg").textContent=msg;
  async function tente(){var c=inp.value;try{
    var rq=await fetch("/api/acteur",{method:"POST",headers:{"Content-Type":"application/json","x-atelier-token":TOK||"","x-atelier-password":TOK?"":PW,"x-atelier-code":c},body:"{}"});
    var rd=await rq.json().catch(function(){return{}});
    if(rq.status===401){o.remove();LOCKED=false;clearSession();LG={step:"mag"};MSG="Session expirée : reconnecte-toi.";render();return}
    if(!rq.ok){inp.value="";o.querySelector("#lockmsg").textContent=rd.error||"Code refusé.";return}
    o.remove();LOCKED=false;setActeur({code:c,prenom:rd.prenom,role:rd.role});TAB=TAB;render()}catch(e){inp.value="";o.querySelector("#lockmsg").textContent="Erreur réseau, réessaie."}}
  inp.addEventListener("input",function(){if(/^[0-9]{3}$/.test(inp.value))tente()});
  o.querySelector("[data-x]").addEventListener("click",function(){o.remove();LOCKED=false;fetch("/auth/deconnexion",{method:"POST",headers:{"x-atelier-token":TOK}}).catch(function(){});clearSession();LG={step:"mag"};render()})}
function actLock(){verrouille()}
["click","keydown","touchstart"].forEach(function(ev){document.addEventListener(ev,actTouche,true)});
setInterval(function(){if(!TOK&&!PW)return;if(LOCKED)return;if(!ACT||ACT.until<Date.now())verrouille();else actPersist()},4000);
(function(){if(!TOK&&!PW)return;var a=null;try{a=JSON.parse(sessionStorage.getItem("atelierAct")||"null")}catch(e){}
  if(a&&a.until>Date.now()){ACT=a;PRENOM=a.prenom;ROLE=a.role}else{ACT=null;setTimeout(function(){verrouille()},0)}})();
var ROLECHK=0;
function roleSync(force){
  if(!TOK&&!PW)return;if(LOCKED)return;
  if(!force&&Date.now()-ROLECHK<30000)return;ROLECHK=Date.now();
  var b=(ACT&&ACT.code&&/^[0-9]{3}$/.test(ACT.code))?{mdpCaissier:ACT.code}:{};
  api("/acteur",b).then(function(d){if(d&&d.role&&(d.role!==ROLE||(d.prenom&&d.prenom!==PRENOM))){ROLE=d.role;if(d.prenom)PRENOM=d.prenom;if(ACT){ACT.role=d.role;if(d.prenom)ACT.prenom=d.prenom;actPersist()}if(typeof renderWho==="function")renderWho();render()}}).catch(function(){})}
setTimeout(function(){roleSync(true)},1500);
async function api(path,body){
  var h={"Content-Type":"application/json"};if(TOK)h["x-atelier-token"]=TOK;else h["x-atelier-password"]=PW;
  if(body!==undefined&&body.mdpCaissier&&/^[0-9]{3}$/.test(String(body.mdpCaissier))){h["x-atelier-code"]=String(body.mdpCaissier)}
  else if(ACT&&ACT.code&&path!=="/acteur"){h["x-atelier-code"]=ACT.code}
  if(body!==undefined&&LOCKED)throw new Error("Poste verrouillé : tape ton code.");
  actTouche();
  if(ROLE==="admin"&&(MAG==="Amiens"||MAG==="Rouen"))h["x-atelier-mag"]=MAG;
  var o={headers:h};if(body!==undefined){o.method="POST";o.body=JSON.stringify(body)}
  var r=await fetch("/api"+path,o);var d=await r.json().catch(function(){return{}});
  if(r.status===401){clearSession();LG={step:"mag"};MSG="Session expirée : reconnecte-toi.";render();throw new Error(MSG)}
  if(!r.ok)throw new Error(d.error||"Erreur, réessayer.");
  if(body!==undefined&&["/acteur","/chat","/viewsave","/caisse/series-requises","/reparations/photo/lire","/occasions/photo/lire","/caisse/encaisser","/auth"].every(function(q){return path.indexOf(q)!==0})){var am=d&&typeof d.message==="string"&&d.message?d.message:"Enregistré";setTimeout(function(){try{if(Date.now()-(window.LASTTOAST||0)<700)return;toastOk(am.length>140?am.slice(0,140)+"…":am)}catch(e){}},350)}
  return d}
var IC={lock:"<rect x='5' y='11' width='14' height='9' rx='2'/><path d='M8 11V8a4 4 0 0 1 8 0v3'/>",chat:"<path d='M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.3A8 8 0 1 1 21 12z'/>",idea:"<path d='M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z'/>",stats:"<path d='M5 20V10M12 20V4M19 20v-7'/>",check:"<rect x='4' y='4' width='16' height='16' rx='3'/><path d='M8 12l3 3 5-6'/>",gear:"<circle cx='12' cy='12' r='3'/><path d='M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1'/>",box:"<path d='M21 8l-9-5-9 5v8l9 5 9-5V8zM3 8l9 5 9-5M12 13v8'/>",scan:"<path d='M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M7 12h10'/>",search:"<circle cx='11' cy='11' r='6'/><path d='M20 20l-4-4'/>"};
function ico(n){return"<svg class='ic' viewBox='0 0 24 24' width='18' height='18' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'>"+IC[n]+"</svg>"}
function renderWho(){
  var on=!!(TOK||PW);
  var rc=document.getElementById("rech");if(rc)rc.style.display=on?"":"none";
  if(!on){var rq=document.getElementById("rq");if(rq)rq.value="";rechHide()}
  var el=document.getElementById("who");if(!el)return;
  if(on&&typeof pcrLoad==="function")pcrLoad();
  var gb=function(tab,ic,lab,extra,on2){return"<button class='gear"+(on2?" on":"")+"' data-act='tab' data-tab='"+tab+"' title='"+lab+"' style='position:relative'>"+ico(ic)+"<span class='gl'>"+lab+"</span>"+(extra||"")+"</button>"};
  el.innerHTML=on?"<span class='whoname'>"+esc(PRENOM)+" · "+esc(MAG||"Secours")+"</span>"+(ROLE==="admin"?"<button data-act='vueTous' class='vuebtn' title='Admin : passer de Amiens à Rouen (et inversement)'>Vue : "+esc(MAG==="Rouen"?"Rouen":"Amiens")+" ⇄ "+(MAG==="Rouen"?"Amiens":"Rouen")+"</button>":"")+"<button class='gear' data-act='actLock' title='Verrouiller le poste'>"+ico("lock")+"<span class='gl'>Verrouiller</span></button>"+gb("chat","chat","Chat","<span id='chatb' style='display:none;position:absolute;top:-4px;right:2px;background:#c0392b;color:#fff;border-radius:10px;font-size:10px;padding:1px 5px;font-weight:700'></span>",TAB==="chat")+gb("retours","idea","Bug / idée","",TAB==="retours")+((ROLE==="admin"||ROLE==="responsable")?gb("stats","stats","Stats","",TAB==="stats"):"")+(ROLE==="admin"?gb("check","check","Checklist","",TAB==="check")+gb("param","gear","Réglages","",TAB==="param"):"")+"<button class='sec' data-act='logout'>Déconnexion</button>":""}
var VIEWF=0,VIEWC=0;
function viewSave(){
  if(!TOK&&!PW)return;
  var xs={};try{if(typeof STSUB!=="undefined")xs.st=STSUB;if(typeof COMPSUB!=="undefined")xs.cp=COMPSUB;if(typeof ETQTAB!=="undefined")xs.eq=ETQTAB;if(typeof PTAB!=="undefined")xs.pt=PTAB;if(typeof PSEC!=="undefined")xs.ps=PSEC;if(typeof TTAB!=="undefined")xs.tt=TTAB;if(typeof SVF!=="undefined"&&SVF)xs.sv=SVF.id}catch(e){}
  var prev=null;try{prev=JSON.parse(sessionStorage.getItem("atelierView")||localStorage.getItem("atelierViewL")||"null")}catch(e){}
  var ks=(prev&&prev.ks)||{};if(MAG)ks[MAG]={p:PAN,c:CCLI,u:CUSE,r:CREP,y:CPAY,n:CAVON};
  var js=JSON.stringify({x:xs,t:TAB,a:ATSUB,v:VUE,f:(FICHE&&FICHE.id)||0,c:(CUR&&CUR.id)||0,ks:ks});
  try{sessionStorage.setItem("atelierView",js)}catch(e){}
  try{localStorage.setItem("atelierViewL",js)}catch(e){}
  try{var hs0=histState(),sg=histSig(hs0),url="#"+TAB+(TAB==="enc"?"/"+ATSUB:"");
    if(HSIG&&sg!==HSIG)history.pushState(hs0,"",url);else history.replaceState(hs0,"",url);HSIG=sg}catch(e){}}
// Bouton « retour » du navigateur : revient à l'écran d'avant (onglet, sous-onglet, fiche) au lieu de quitter l'app.
var HSIG="";
function histState(){var sv=0;try{if(typeof SVF!=="undefined"&&SVF)sv=SVF.id}catch(e){}return{t:TAB,a:ATSUB,f:(FICHE&&FICHE.id)||0,c:(CUR&&CUR.id)||0,sv:sv}}
function histSig(h){return[h.t,h.a,h.f,h.c,h.sv].join("|")}
window.addEventListener("popstate",function(e){
  var st=e.state;if(!st||!st.t||(!TOK&&!PW))return;
  HSIG=histSig(st);TAB=st.t;if(st.a)ATSUB=st.a;
  if(st.sv){SVF={id:st.sv,d:null,msg:""};FICHE=null;render();if(typeof svLoad==="function")svLoad(st.sv);return}
  try{SVF=null}catch(e2){}
  if(st.c&&(!CUR||CUR.id!==st.c)){api("/customer?id="+st.c).then(function(c){CUR=c}).catch(function(){}).then(function(){if(st.f)ouvrirFiche(st.f);else{FICHE=null;render()}});return}
  if(!st.c&&CUR&&TAB==="accueil")CUR=null;
  if(st.f)ouvrirFiche(st.f);else{FICHE=null;render()}});
function viewRestore(){
  if(!TOK&&!PW)return;
  var s=null;try{s=JSON.parse(sessionStorage.getItem("atelierView")||"null")}catch(e){}
  if(!s){try{s=JSON.parse(localStorage.getItem("atelierViewL")||"null")}catch(e){}}
  var hs=(location.hash||"").replace("#","").split("/");
  if(hs[0]){if(!s)s={};s.t=hs[0];if(hs[1])s.a=hs[1]}
  if(!s)return;
  var ok=TABS.some(function(t){return t[0]===s.t})||s.t==="stats"||s.t==="retours"||s.t==="chat"||(s.t==="check"&&ROLE==="admin")||(s.t==="param"&&ROLE==="admin");
  if(ok)TAB=s.t;
  if(["liste","planning","creer","devis"].indexOf(s.a)>=0)ATSUB=s.a;
  if(s.v)VUE=s.v;
  if(s.x){try{var x=s.x;if(x.st&&typeof STSUB!=="undefined")STSUB=x.st;if(x.cp&&typeof COMPSUB!=="undefined")COMPSUB=x.cp;if(x.eq&&typeof ETQTAB!=="undefined")ETQTAB=x.eq;if(x.pt&&typeof PTAB!=="undefined")PTAB=x.pt;if(typeof PSEC!=="undefined"&&x.ps!==undefined)PSEC=x.ps;if(x.tt&&typeof TTAB!=="undefined")TTAB=x.tt;if(x.sv)VIEWS=x.sv}catch(e){}}
  VIEWF=s.f||0;VIEWC=s.c||0;
  var K=s.ks&&MAG?s.ks[MAG]:null;
  if(K){try{if(Array.isArray(K.p))PAN=K.p;if(K.c){CCLI=K.c;CUSE=!!K.u;api("/caisse/client?id="+K.c.id).then(function(d){CFID=d.fidelite;render()}).catch(function(){})}if(K.y)CPAY=K.y;if(Array.isArray(K.n))CAVON=K.n}catch(e){}}}
var VIEWS=0;
function viewRestoreOpen(){
  if(VIEWS){var sv=VIEWS;VIEWS=0;SVF={id:sv,d:null,msg:""};FICHE=null;render();svLoad(sv);return}
  if(VIEWF){var f=VIEWF;VIEWF=0;VIEWC=0;ouvrirFiche(f);return}
  if(VIEWC){var c=VIEWC;VIEWC=0;rechOpen(c)}}
var CMDP="";
document.addEventListener("input",function(e){if(e.target&&e.target.id==="c-mdp")CMDP=e.target.value});
var CPOP=false,CCMD=false,CDEV=false;
function cPopRender(pst){
  var o=document.getElementById("cpop");
  if(!CPOP){if(o)o.remove();return}
  if(!o){o=document.createElement("div");o.id="cpop";o.className="cpop";document.body.appendChild(o)}
  o.innerHTML="<div class='cpbox'><button class='cpx' data-act='cpFerme' title='Fermer'>✕</button>"+(CDEV?"<div class='card avbox'><b>📝 Devis</b><div class='muted'>1. Cherche le client (ou laisse vide et donne juste son nom à l'enregistrement) · 2. Ajoute les pièces et prestations · 3. « Enregistrer le devis ». Le véhicule est facultatif : bouton « 🛴 Enregistrer un véhicule » sous le panier.</div></div>":"")+(CCMD?"<div class='card avbox'><b>📦 Commande client</b><div class='muted'>1. Cherche ou scanne le client · 2. Ajoute les produits · 3. Saisis ce que le client paie · 4. « 📦 Commander pour le client ».</div></div>":"")+caisseHtml()+"</div>";
  caisseBind();if(pst&&o.firstChild)o.firstChild.scrollTop=pst}
// Même écran (onglet, fiche, sous-onglet) avant et après : on garde la position de défilement au lieu de remonter en haut.
var LASTSIG="";
function viewSig(){
  var x="";try{x=[TAB,ATSUB,FICHE&&FICHE.id,CUR&&CUR.id,typeof STSUB!=="undefined"?STSUB:"",typeof COMPSUB!=="undefined"?COMPSUB:"",typeof ETQTAB!=="undefined"?ETQTAB:"",typeof PTAB!=="undefined"?PTAB:"",typeof PSEC!=="undefined"?PSEC:"",typeof TTAB!=="undefined"?TTAB:"",typeof SVF!=="undefined"&&SVF?SVF.id:"",typeof VUE!=="undefined"?VUE:""].join("|")}catch(e){}
  return x}
function render(){
  var sy0=window.scrollY||0,sig0=viewSig(),meme=sig0===LASTSIG;LASTSIG=sig0;
  try{render1()}finally{if(meme&&sy0>0&&Math.abs((window.scrollY||0)-sy0)>2){window.scrollTo(0,sy0)}}}
function render1(){
  var dr0=document.querySelector(".dright"),st0=dr0?dr0.scrollTop:0;
  // Le champ de scan garde le curseur et ce qui y est tape, meme si un rendu le recree (ex : emplacements charges apres un scan).
  var ae=document.activeElement,fps=ae&&ae.dataset&&ae.dataset.ps?ae.dataset.ps:"",fid=!fps&&ae&&ae.id==="cq"?"cq":"",fval=ae&&(fps||fid)?ae.value:"";
  var po0=document.getElementById("cpop"),pst=po0&&po0.firstChild?po0.firstChild.scrollTop:0;
  render0();
  cPopRender(pst);
  if(typeof pPopRender==="function")pPopRender();
  if(st0){var dr1=document.querySelector(".dright");if(dr1)dr1.scrollTop=st0}
  if(fps||fid){var ne=fid?document.getElementById(fid):document.querySelector("[data-ps='"+fps+"']");if(ne&&document.activeElement!==ne){if(!ne.value&&fval)ne.value=fval;ne.focus({preventScroll:true})}}}
function render0(){
  if(TAB==="compta"&&ROLE!=="admin")TAB="accueil";
  renderWho();
  if(!TOK&&!PW){vLogin();return}
  nav.innerHTML=TABS.filter(function(t){return (t[0]!=="param"||ROLE==="admin")&&(t[0]!=="compta"||ROLE==="admin")}).map(function(t){var bd=t[0]==="rsite"&&typeof svuRetard==="function"?svuRetard():0;return"<button data-act='tab' data-tab='"+t[0]+"'"+(TAB===t[0]?" class='on'":"")+">"+t[1]+(bd?" <span class='navbd'>"+bd+"</span>":"")+"</button>"}).join("")+"<button data-act='pcrPop' class='navcli' title='Pièces à remettre aux clients'>"+ico("box")+" Client"+(typeof PCR!=="undefined"&&PCR&&PCR.pieces.length?" ("+PCR.pieces.length+")":"")+"</button>";
  try{({accueil:vAccueil,enc:vEnc,cmd:vCmd,stock:vStock,etq:vEtq,param:vParam,stats:vStats,compta:vCompta,retours:vRetours,rsite:vSav,chat:vChat,process:vProcess,mkt:vMarketing,equipe:vEquipe,check:vCheck,cli:function(){CLV.ventes=CLV.ventes;vClient();clCharge()}})[TAB]()}finally{viewSave();if(typeof etqSync==='function')etqSync()}if(typeof chatBadge==="function")chatBadge()}

// Bips de scan : aigu et court = OK, grave et long = code inconnu
var AUDIOCTX=null;
function bip(f,d,n){try{var A=window.AudioContext||window.webkitAudioContext;if(!A)return;if(!AUDIOCTX)AUDIOCTX=new A();var c=AUDIOCTX;if(c.state==="suspended")c.resume();
  for(var k=0;k<n;k++){var o=c.createOscillator(),g=c.createGain();o.type="square";o.frequency.value=f;o.connect(g);g.connect(c.destination);var t=c.currentTime+k*(d+0.07);g.gain.setValueAtTime(0.15,t);g.gain.exponentialRampToValueAtTime(0.001,t+d);o.start(t);o.stop(t+d)}}catch(e){}}
function bipOk(){bip(1800,0.09,1)}
function bipKo(){bip(300,0.22,2)}
function moHeures(type,libelle,qs,ps){
  var q=Number(String(qs==null?"1":qs).split(",").join(".").trim()),pu=Number(String(ps==null?"0":ps).split(",").join(".").replace(/[^0-9.]/g,""));
  if(type==="main_oeuvre"&&q>0&&Math.round(q)!==q&&pu>0){var h=String(Math.round(q*100)/100).split(".").join(",");return{libelle:libelle+" ("+h+" h)",quantite:1,prix:String(Math.round(q*pu*100)/100).split(".").join(",")}}
  return{libelle:libelle,quantite:Math.max(1,Math.round(q)||1),prix:ps}}
function toastKo(t){try{var d=document.createElement("div");d.textContent=t;d.style.cssText="position:fixed;top:14px;left:50%;transform:translateX(-50%);background:#c0392b;color:#fff;padding:10px 18px;border-radius:8px;font-weight:600;z-index:99999;box-shadow:0 4px 14px rgba(0,0,0,.3)";document.body.appendChild(d);setTimeout(function(){d.remove()},3500)}catch(e){}}
function toastOk(t){try{window.LASTTOAST=Date.now();var old=document.querySelectorAll(".toastok");for(var oi=0;oi<old.length;oi++)old[oi].remove();var d=document.createElement("div");d.className="toastok";d.textContent="✓ "+t;d.style.cssText="position:fixed;top:14px;left:50%;transform:translate(-50%,-30px);opacity:0;transition:all .25s ease;background:#1e8449;color:#fff;padding:10px 18px;border-radius:8px;font-weight:600;z-index:99999;box-shadow:0 4px 14px rgba(0,0,0,.3)";document.body.appendChild(d);setTimeout(function(){d.style.opacity="1";d.style.transform="translate(-50%,0)"},20);setTimeout(function(){d.style.opacity="0";d.style.transform="translate(-50%,-30px)"},1800);setTimeout(function(){d.remove()},2200)}catch(e){}}
document.addEventListener("click",function(){setTimeout(viewSave,500)});
document.addEventListener("change",function(){setTimeout(viewSave,300)});
window.addEventListener("beforeunload",function(){viewSave();try{var d=document.querySelector(".dright");sessionStorage.setItem("atelierScroll",JSON.stringify([window.scrollY,d?d.scrollTop:0,TAB]))}catch(e){}});
setTimeout(function(){try{var sc=JSON.parse(sessionStorage.getItem("atelierScroll")||"null");if(sc&&sc[2]===TAB){window.scrollTo(0,sc[0]);var d=document.querySelector(".dright");if(d)d.scrollTop=sc[1]}}catch(e){}},900);
`;
