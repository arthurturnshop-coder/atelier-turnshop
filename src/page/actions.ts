export const ACTIONS = `function prNorm(t){return String(t||'').toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()}
function prFiltre(q){var mots=prNorm(q).split(' ').filter(Boolean),code=prNorm(q).replace(/ /g,''),ex=false;document.querySelectorAll('.prrow').forEach(function(r){if(code&&String(r.dataset.r||'').toLowerCase()===code)ex=true});document.querySelectorAll('.prrow').forEach(function(r){var n=prNorm(r.dataset.n),ok=ex?String(r.dataset.r||'').toLowerCase()===code:mots.every(function(m){return n.indexOf(m)>=0});if(ok)r.style.removeProperty('display');else r.style.setProperty('display','none','important')});document.querySelectorAll('.prfam').forEach(function(h){var e=h.nextElementSibling,v=false;while(e&&e.classList.contains('prrow')){if(e.style.display!=='none')v=true;e=e.nextElementSibling}h.style.display=v?'':'none'})}
document.addEventListener('keydown',function(e){if(e.key!=='Enter'||!e.target||e.target.id!=='pr-q')return;var vis=[].filter.call(document.querySelectorAll('.prrow'),function(r){return r.style.display!=='none'});if(vis.length===1){e.preventDefault();vis[0].click();var q=document.getElementById('pr-q');if(q){q.value='';q.focus();prFiltre('')}}});
function bigOk(t,sub){var o=document.createElement("div");o.style.cssText="position:fixed;inset:0;background:rgba(20,30,25,.55);z-index:9500;display:flex;align-items:center;justify-content:center";
  o.innerHTML="<div style='background:#1e8449;color:#fff;padding:40px 60px;text-align:center;box-shadow:0 10px 40px rgba(0,0,0,.4)'><div style='font-size:72px'>✅</div><div style='font-size:38px;font-weight:800'>"+esc(t)+"</div>"+(sub?"<div style='font-size:26px;margin-top:12px;font-weight:700'>"+esc(sub)+"</div>":"")+"</div>";
  document.body.appendChild(o);var ms=sub?3500:1600;function f(){if(o.parentNode)o.remove()}o.addEventListener("click",f);setTimeout(f,ms)}
function askPiece(noms){return new Promise(function(res){var o=document.createElement("div");o.style.cssText="position:fixed;inset:0;background:rgba(20,30,25,.6);z-index:9700;display:flex;align-items:center;justify-content:center";
  o.innerHTML="<div class='card' style='padding:26px 34px;text-align:center;max-width:520px'><div style='font-size:46px'>📦</div><div style='font-size:22px;font-weight:800;margin:8px 0'>Une commande est en cours pour cette réparation</div><div class='muted' style='margin-bottom:6px'>"+noms.map(esc).join("<br>")+"</div><div style='font-size:18px;margin:10px 0'>La pièce a-t-elle bien été reçue ?</div><div class='actions' style='justify-content:center'><button id='ap-oui' style='font-size:18px;padding:12px 22px'>✅ Oui, pièce reçue</button><button class='sec' id='ap-non' style='font-size:18px;padding:12px 22px'>⏳ Non : maintenir la commande</button></div><div style='margin-top:10px'><button class='link' id='ap-x'>Annuler l'encaissement</button></div></div>";
  document.body.appendChild(o);function f(v){o.remove();res(v)}document.getElementById("ap-oui").onclick=function(){f("recue")};document.getElementById("ap-non").onclick=function(){f("maintenir")};document.getElementById("ap-x").onclick=function(){f(null)}})}
function recupAff(id){var l=(typeof CRAFF!=="undefined"&&CRAFF&&CRAFF.length)?CRAFF:((FICHE&&FICHE.id===id)?(FICHE.affaires||[]):[]);var au=(FICHE&&FICHE.id===id)?(FICHE.affairesAutre||""):"";return l.length?"<div style='margin:14px 0 0;padding:12px 14px;border:3px solid #b00;background:#fff0f0'><div style='font-size:13px;font-weight:800;color:#b00'>OBJETS À RENDRE AU CLIENT</div><div style='font-size:24px;font-weight:800;margin-top:4px'>"+affItems(l,au).map(esc).join(" &nbsp; ")+"</div></div>":"<div class='muted' style='margin-top:10px'>Aucune affaire laissée par le client.</div>"}
function recupPop(id){var o=document.createElement("div");o.style.cssText="position:fixed;inset:0;background:rgba(20,30,25,.55);z-index:9600;display:flex;align-items:center;justify-content:center";
  o.innerHTML="<div class='card' style='padding:30px 40px;text-align:center;max-width:480px'><div style='font-size:56px'>🛴</div><div style='font-size:26px;font-weight:800;margin:10px 0'>Trottinette récupérée par le client ?</div><div class='muted'>"+pcn(id)+"</div>"+recupAff(id)+"<div class='actions' style='justify-content:center;margin-top:18px'><button id='rp-oui' style='font-size:20px;padding:14px 28px'>✅ Oui, récupérée</button><button class='sec' id='rp-non' style='font-size:20px;padding:14px 28px'>Non, pas encore</button></div></div>";
  document.body.appendChild(o);document.getElementById("rp-non").onclick=function(){o.remove()};
  document.getElementById("rp-oui").onclick=async function(){try{await api("/reparations/maj",{repairId:id,statut:"récupéré"});o.remove();bigOk("Trottinette récupérée","");if(FICHE)recharger(FICHE.id)}catch(e){alert(e.message)}}}
function cReset(){CESP=null;CDROP=false;CAUSE=0;CACL=null;CLIV={adresse:"",cp:"",ville:""};CREP=null;CAFF=[];CRAFF=[];CACO=0;PAN=[];CPAY={carte:"",especes:"",virement:"",bon_achat:""};CCLI=null;CFID=null;CUSE=false;CAVON=[];CMSG=""}
// Facture finale d'une prise en charge : lignes du devis (+ gardiennage), acomptes déduits, paiement du reste.
async function soldeFacturer(f,pay,mdpC,rendu){
      var lignes=f.devis.lignes.map(function(l){var og=(l.origineCents!=null&&l.origineCents>l.prixCents);return{libelle:l.libelle,quantite:l.quantite,prix:String((og?l.origineCents:l.prixCents)/100).replace(".",","),remT:"eur",remV:og?String((l.origineCents-l.prixCents)*l.quantite/100).replace(".",","):"",type:l.type,variantId:l.variantId||"",sku:l.sku||""}});
      if(f.garde&&f.garde.fraisCents>0)lignes.push({libelle:"Gardiennage ("+f.garde.joursFrais+" jours x "+(f.garde.prixCents/100)+" EUR)",quantite:f.garde.joursFrais,prix:String(f.garde.prixCents/100).replace(".",","),type:"article",variantId:"",sku:""});
      var c=await api("/caisse/client?id="+f.customerId);
      var d=await api("/caisse/encaisser",{drop:CDROP,livraison:livBody(),lignes:lignes,paiements:pay,clientId:f.customerId,utiliserFidelite:false,avantageIds:[],repairId:f.id,mdpCaissier:mdpC,avis:pxAvisPris()});
  ACV=null;ACR="";pxReset("");await recharger(f.id);alert("✅ Facture créée"+(d.vente&&d.vente.numeroFacture?" : "+d.vente.numeroFacture:"")+"."+(rendu>0?"\\n💶 Monnaie à rendre au client : "+eur(rendu):""));return d}
// Juste après la création : tout encaisser et facturer (le reste réel à payer peut différer de quelques centimes : un seul moyen s'ajuste).
async function soldeCree(pays,code,rendu){var f=FICHE;if(!f)throw new Error("Fiche introuvable.");var due=Math.max(0,payInfo(f).due),tot=pays.reduce(function(a,x){return a+pxCents(x.montant)},0);
  if(tot!==due){if(pays.length===1)pays=[{moyen:pays[0].moyen,montant:(due/100).toFixed(2).replace(".",",")}];else throw new Error("le montant à payer est de "+eur(due))}
  return soldeFacturer(f,pays,code,rendu)}
var ACTS={
  chDet:function(){CHDET=!CHDET;render()},
  offrePop:function(){OFP=true;OFD=null;offrePopRender();api("/marketing/offres").then(function(d){OFD=d;offrePopRender()}).catch(function(){OFD={avantages:[],offres:[]};offrePopRender()})},
  offreFerme:function(){OFP=false;offrePopRender()},
  mkType:function(b){window.MKTT=b.dataset.t;var a=document.getElementById("mk-t1"),c=document.getElementById("mk-t2");a.className=b.dataset.t==="idee"?"on":"sec";c.className=b.dataset.t==="big"?"on":"sec"},
  eqCode:function(){verrouille("Tape ton code pour ouvrir l Équipe.")},
  eqQui:function(b){EQQUI=b.dataset.q;EQ=null;render()},
  eqDec:function(b){api("/equipe/decision",{id:+b.dataset.id,decision:b.dataset.d}).then(function(){EQ=null;render()}).catch(function(e){alert(e.message)})},
  eqDem:function(){var fi=document.getElementById("eq-pj"),f=fi&&fi.files&&fi.files[0];api("/equipe/demande",{type:v("eq-t"),debut:v("eq-d"),fin:v("eq-f"),motif:v("eq-m")}).then(function(d){return eqUp(f,d.id).then(function(){EQMSG=d.message;EQ=null;render()}).catch(function(e){EQMSG=d.message;EQ=null;render();alert("Demande enregistrée mais pièce jointe refusée : "+e.message)})}).catch(function(e){alert(e.message)})},
  avisRemise:function(b){var id=+b.dataset.id;if(!confirm("Appliquer −5 € (récompense avis Google) sur le devis de cette réparation ?"))return;api("/reparations/avis-remise",{repairId:id}).then(function(){return recharger(id)}).catch(function(e){alert(e.message)})},
  recoAdd:function(b){var rep=+b.dataset.rep;var pr=prompt("Précision du technicien (facultatif), ex : il y a 2 semaines il restait 2 mm de plaquette","");if(pr===null)return;api("/recos/ajouter",{repairId:rep,modeleId:+b.dataset.m,precision:pr}).then(function(){RC[rep]=undefined;render()}).catch(function(e){alert(e.message)})},
  recoDel:function(b){if(!confirm("Retirer cette recommandation ?"))return;var rep=+b.dataset.rep;api("/recos/supprimer",{id:+b.dataset.id}).then(function(){RC[rep]=undefined;render()}).catch(function(e){alert(e.message)})},
  recoSend:function(b){if(!confirm("Envoyer ce conseil au client par e-mail ?"))return;var rep=+b.dataset.rep;api("/recos/envoyer",{id:+b.dataset.id}).then(function(){RC[rep]=undefined;render()}).catch(function(e){alert(e.message)})},
  recoModele:function(){var bd=prompt("Nom du badge (ex : 🛑 Disque à prévoir)");if(!bd)return;var ms=prompt("Message au client (ex : nous avons constaté que ...)");if(!ms)return;var of=prompt("Offre ou code promo (facultatif), ex : 5 % de remise sur la main-d œuvre","")||"";api("/recos/modele",{badge:bd,message:ms,offre:of}).then(function(){Object.keys(RC).forEach(function(k){RC[k]=undefined});render()}).catch(function(e){alert(e.message)})},
  phVoir:function(b){var u=PHC[+b.dataset.id];if(!u)return;var w=window.open("","_blank");if(w){w.document.write("<img src='"+u+"' style='max-width:100%'>");w.document.close()}},
  phDel:function(b){if(!confirm("Retirer cette photo ?"))return;var rid=+b.dataset.rep;api("/reparations/photo/supprimer",{id:+b.dataset.id}).then(function(){return recharger(rid)}).catch(function(e){alert(e.message)})},
  eqPjVoir:function(b){api("/equipe/pj/lire",{id:+b.dataset.id}).then(function(d){var bin=atob(d.data),u=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);var url=URL.createObjectURL(new Blob([u],{type:d.mime}));window.open(url,"_blank")}).catch(function(e){alert(e.message)})},
  eqDemDel:function(b){if(!confirm("Annuler cette demande ?"))return;api("/equipe/demande/supprimer",{id:+b.dataset.id}).then(function(){EQ=null;render()}).catch(function(e){alert(e.message)})},
  eqHeures:function(){api("/equipe/heures",{jour:v("eq-hj"),debut:v("eq-hd"),fin:v("eq-hf"),pause:v("eq-hp")}).then(function(d){EQMSG=d.message;EQ=null;render()}).catch(function(e){alert(e.message)})},
  eqHDel:function(b){api("/equipe/heures/supprimer",{id:+b.dataset.id}).then(function(){EQ=null;render()}).catch(function(e){alert(e.message)})},
  mkIdee:function(){api("/marketing/idee",{type:window.MKTT||"idee",texte:v("mk-x")}).then(function(d){MKTMSG=d.message;window.MKTT="idee";MKT=null;render()}).catch(function(e){alert(e.message)})},
  mkStatut:function(b){api("/marketing/idee/statut",{id:+b.dataset.id,statut:b.dataset.s}).then(function(){MKT=null;render()}).catch(function(e){alert(e.message)})},
  mkIdeeDel:function(b){api("/marketing/idee/supprimer",{id:+b.dataset.id}).then(function(){MKT=null;render()}).catch(function(e){alert(e.message)})},
  mkPlSave:function(b){api("/marketing/planning",{id:+b.dataset.id||0,type:v("mp-ty"),titre:v("mp-ti"),date:v("mp-d"),dateFin:v("mp-f"),canal:v("mp-c"),note:v("mp-n")}).then(function(d){MKTMSG=d.message;MKTE=null;MKT=null;render()}).catch(function(e){alert(e.message)})},
  mkPlEdit:function(b){MKTE=(MKT.planning||[]).filter(function(p){return p.id===+b.dataset.id})[0]||null;render()},
  mkPlNew:function(){MKTE=null;render()},
  mkPlDel:function(b){api("/marketing/planning/supprimer",{id:+b.dataset.id}).then(function(){MKT=null;render()}).catch(function(e){alert(e.message)})},
  remAnnule:function(b,e){if(e&&e.preventDefault)e.preventDefault();api("/devis/ligne/remise",{id:+b.dataset.id,valeur:""}).then(function(){recharger(FICHE.id)}).catch(function(er){alert(er.message)})},
  voleProfil:function(b){var on=b.dataset.v==="1",n="";if(on){n=prompt("Précision (facultatif) : date du vol, plainte déposée…");if(n===null)return}else if(!confirm("Retirer la déclaration de vol ?"))return;api("/trottinettes/vole",{trottinetteId:+b.dataset.t,v:on,note:n}).then(function(){return refresh()}).catch(function(e){alert(e.message)})},
  vole:function(b){var on=b.dataset.v==="1",n="";if(on){n=prompt("Précision (facultatif) : date du vol, plainte déposée…");if(n===null)return}else if(!confirm("Retirer la déclaration de vol ?"))return;api("/reparations/vole",{id:+b.dataset.id,v:on,note:n}).then(function(){recharger(FICHE.id)}).catch(function(e){alert(e.message)})},
  repday:function(b){api("/reparations/repday",{id:+b.dataset.id,v:b.dataset.v==="1"}).then(function(){if(FICHE&&FICHE.id===+b.dataset.id)recharger(FICHE.id);else refresh()}).catch(function(e){alert(e.message)})},
  express:function(b){api("/reparations/express",{id:+b.dataset.id}).then(function(){recharger(FICHE.id)}).catch(function(e){alert(e.message)})},
  retirePiece:function(b){api("/devis/ligne/retire",{id:+b.dataset.id,v:b.dataset.v==="1"}).then(function(){recharger(FICHE.id)}).catch(function(e){alert(e.message)})},
  remDevis:function(b){api("/devis/remise",{repairId:+b.dataset.id,valeur:v("rd-v")}).then(function(){recharger(FICHE.id)}).catch(function(e){alert(e.message)})},
  chooseMag:function(b){loadProfils(b.dataset.mag)},
  choosePrenom:choosePrenom,
  loginBack:function(){LG={step:"mag"};MSG="";render()},
  loginBackProf:function(){loadProfils(LG.magasin)},
  secoursOpen:function(){LG={step:"secours",magasin:LG.magasin};MSG="";render()},
  connect:connect,secoursConnect:secoursConnect,secoursMail:secoursMail,secoursCode:secoursCode,logout:logout,
  tab:function(b){PCR=null;SVF=null;var PREV_TAB=TAB;TAB=b.dataset.tab;if(TAB==="cmd")CMD=null;if(TAB==="check")CKL=null;if(TAB==="stock"){STK=null;STSUB="liste"}if(TAB==="param")PSEC="";if(TAB==="cli"){CLV.ventes=null;CLV.z=null;CLV.open=0}if(TAB==="stats"){STA.d=null}if(TAB==="retours"){RTR.d=null;RTR.msg="";RTR.ctx=PREV_TAB}if(TAB==="rsite"){SVU.d=null;SVU.legacy=false;SVU.nouv=null;SVU.fiche=0;SVU.fd=null;RS.pop=0}FICHE=null;if(TAB==="accueil"){CUR=null;CONS=null;CHIF=null;EDITCONS=false;NEWCLI=false;RES=[];SEARCHED=false}render()},
  search:search,
  open:function(b){CUR=RES[+b.dataset.i];RES=[];SEARCHED=false;ADDT=false;RECEP=null;EDITCLI=false;FID=null;FICHE=null;TAB="accueil";render()},
  cliCaisse:async function(b){var c=RES[+b.dataset.i];if(!c)return;try{var d=await api("/caisse/client?id="+c.id);CCLI=d.client;CFID=d.fidelite;CUSE=false;CMSG="";CAVON=[];CHOPEN=0;RES=[];SEARCHED=false;lirePay();await chargeHisto()}catch(e){alert(e.message)}},
  priseEnCharge:function(b){var c=RES[+b.dataset.i];CUR=c;RES=[];SEARCHED=false;TAB="accueil";ADDT=false;RECEP=null;EDITCLI=false;FID=null;FICHE=null;if(!c.trottinettes.length)ADDT=true;render()},
  back:function(){CUR=null;ADDT=false;RECEP=null;EDITCLI=false;FID=null;CONS=null;CHIF=null;render()},
  showNew:function(){CNEWFLOW=false;NEWPRE="";NEWCLI=true;render()},showNewPre:function(b){NEWPRE=b.dataset.q||"";NEWCLI=true;CUR=null;TAB="accueil";render()},cancelNew:function(){NEWCLI=false;CNEWFLOW=false;render()},
  editCons:function(){EDITCONS=true;render()},cancelCons:function(){EDITCONS=false;render()},
  saveCons:async function(){var body={};Object.keys(CLAB).forEach(function(k){body[k]=v("c-"+k)});try{var d=await api("/consignes",body);CONS=null;EDITCONS=false;alert(d.message);render()}catch(e){alert(e.message)}},
  addC:async function(){try{var d=await api("/clients",{prenom:v("pn"),nom:v("nm"),telephone:v("tel"),email:v("em")});if(true){CNEWFLOW=false;NEWCLI=false;CUR=null;FICHE=null;TAB="accueil";var dc=await api("/caisse/client?id="+d.id);CCLI=dc.client;CFID=dc.fidelite;CUSE=false;CMSG="";lirePay();await chargeHisto();render();return}alert(d.message);NEWCLI=false;CUR=await api("/customer?id="+d.id);EDITCLI=false;FID=null;ADDT=true;TAB="accueil";render()}catch(e){alert(e.message)}},
  cliSuppr:async function(){if(!CUR||!confirm("Supprimer la fiche de "+CUR.name+" ? (possible seulement si elle n'a ni réparation ni vente)"))return;
    try{var d=await api("/clients/supprimer",{id:CUR.id});alert(d.message);CUR=null;RES=[];SEARCHED=false;TAB="accueil";render()}catch(e){alert(e.message)}},
  cliFusion:async function(){if(!CUR)return;FUS={id:CUR.id,sug:null,res:null,q:"",liste:[]};render();try{FUS.sug=await api("/clients/doublons?id="+CUR.id)}catch(e){FUS.sug=[]}render()},
  fusNo:function(){FUS=null;render()},
  fusCherche:async function(){var q=v("fus-q");if(!q||!FUS)return;FUS.q=q;try{FUS.res=(await api("/search?limit=15&q="+encodeURIComponent(q))).filter(function(x){return x.id!==CUR.id})}catch(e){alert(e.message);return}render()},
  fusOk:async function(b){var k=FUS&&FUS.liste[+b.dataset.i];if(!k)return;if(!confirm("Tout déplacer de "+CUR.name+" vers "+k.name+" ("+(k.phone||k.email||"fiche "+k.id)+") puis supprimer "+CUR.name+" ?"))return;try{var d=await api("/clients/fusionner",{id:CUR.id,versId:k.id});alert(d.message);FUS=null;CUR=await api("/customer?id="+d.id);RES=[];PACH=null;render()}catch(e){alert(e.message)}},
  editCli:function(){EDITCLI=true;render()},cancelCli:function(){EDITCLI=false;render()},
  saveCli:async function(){try{var d=await api("/clients/modifier",{id:CUR.id,prenom:v("ep"),nom:v("en"),telephone:v("et"),email:v("ee")});alert(d.message);EDITCLI=false;await refresh()}catch(e){alert(e.message)}},
  showAddT:function(){ADDT=true;render()},cancelAddT:function(){ADDT=false;render()},
  addT:async function(b){if(window.ADDTBUSY)return;var mq=v("m").trim(),mo=v("mo").trim();if(!mq||!mo){toastKo("Indique la marque et le modèle.");return}
    var dej=(CUR.trottinettes||[]).filter(function(t){return String(t.marque).toLowerCase()===mq.toLowerCase()&&String(t.modele).toLowerCase()===mo.toLowerCase()});
    if(dej.length&&!confirm("Ce client a déjà un "+mq+" "+mo+". En ajouter un second ?"))return;
    window.ADDTBUSY=true;if(b)btnFlash(b);
    try{var d=await api("/trottinettes",{customerId:CUR.id,marque:mq,modele:mo,serie:v("s")});ADDT=false;CUR=await api("/customer?id="+CUR.id);render();toastOk(d.message+" ("+mq+" "+mo+")");setTimeout(function(){var L=document.querySelectorAll("[data-act='openRecep']");if(L.length)L[L.length-1].scrollIntoView({block:"center"})},80)}catch(e){alert(e.message)}finally{window.ADDTBUSY=false}},
  openRecep:function(b){RECEP=Number(b.dataset.t);render()},cancelRecep:function(){RECEP=null;render()},
  affSet:function(b){var f=FICHE&&FICHE.id===+b.dataset.id?FICHE:null;var cur=(f&&f.affaires)||[];var a=b.dataset.a;var nv=cur.indexOf(a)>=0?cur.filter(function(x){return x!==a}):cur.concat([a]);api("/reparations/maj",{repairId:+b.dataset.id,affaires:nv}).then(function(){return recharger(+b.dataset.id)}).catch(function(e){alert(e.message)})},
  boiteSet:function(b){api("/reparations/maj",{repairId:+b.dataset.id,boite:b.dataset.b}).then(function(){BXOC=null;return recharger(+b.dataset.id)}).catch(function(e){alert(e.message)})},
  codeSave:function(b){api("/trottinettes/code",{trottinetteId:+b.dataset.t,code:v("fk")}).then(function(d){btnFlash(b,"✓ Enregistré");return recharger(+b.dataset.id)}).catch(function(e){alert(e.message)})},
  codeProfil:function(b){var c=prompt("Code / mot de passe de la trottinette (vide pour effacer) :",b.dataset.c||"");if(c===null)return;api("/trottinettes/code",{trottinetteId:+b.dataset.t,code:c}).then(function(){return refresh()}).catch(function(e){alert(e.message)})},
  validerPiece:function(b){api("/reparations/valider-piece",{repairId:+b.dataset.id}).then(function(d){alert(d.message);return recharger(+b.dataset.id)}).catch(function(e){alert(e.message)})},
  cmdSuiviFiche:function(b){var i=document.getElementById("fsv-"+b.dataset.id);api("/achats/ligne/suivi",{id:+b.dataset.id,suivi:i?i.value:""}).then(function(){return recharger(+b.dataset.r)}).catch(function(e){alert(e.message)})},
  addR:async function(b){var nbp=pecNb("rc"),abs=document.getElementById("abs"),gar=document.getElementById("gar"),pec=document.getElementById("pec");try{var d=await api("/reparations",{customerId:CUR.id,trottinetteId:Number(b.dataset.t),panne:v("p"),etat:v("e"),remarques:v("r"),boite:v("b"),affaires:affairesLire("a"),codeAcces:v("k"),dateDepot:v("d"),enMagasin:!(abs&&abs.checked),sousGarantie:!!(gar&&gar.checked),repday:!!(document.getElementById("rep")&&document.getElementById("rep").checked),echeance:v("ech"),statut:v("st")});if(d.id&&affairesLire("a").indexOf("Autre")>=0)await affairesAutreSave(d.id,"a",affairesAutreLire("a"));RECEP=null;var k=RACC;RACC="";if(d.id){await ouvrirFiche(d.id)}else await refresh();if(pec&&pec.checked&&!(abs&&abs.checked)&&d.id)PECPEND={id:d.id,nb:nbp}}catch(e){alert(e.message)}},
  trotMaj:async function(b){try{await api("/trottinettes/modifier",{id:+b.dataset.t,marque:v("fm-m"),modele:v("fm-mo"),serie:v("fm-s")});await recharger(+b.dataset.id)}catch(e){alert(e.message)}},
  pasArrivee:async function(b){if(!confirm("Le client n a pas laissé la trottinette ? Le dossier sort du diagnostic et passe en « pas encore en magasin »."))return;try{var d=await api("/reparations/pas-arrivee",{repairId:Number(b.dataset.id)});await recharger(Number(b.dataset.id));alert(d.message)}catch(e){alert(e.message)}},
  arrivee:async function(b){try{var d=await api("/reparations/arrivee",{repairId:Number(b.dataset.id)});if(b.dataset.fiche)await recharger(Number(b.dataset.id));else if(TAB==="enc")loadEnc();else await refresh();alert(d.message+((typeof FICHE!=="undefined"&&FICHE&&/à préciser/i.test(FICHE.trottinette||""))?"\\nPense à préciser la marque et le modèle de la trottinette sur la fiche.":""))}catch(e){alert(e.message)}},
  avisOui:async function(b){try{var d=await api("/reparations/avis",{repairId:Number(b.dataset.id),choix:"programme"});alert(d.message);await refresh()}catch(e){alert(e.message)}},
  avisRatt:async function(){try{var n=await api("/avis/rattrapage?jours=30");if(!n.nombre){alert("Aucun client récupéré ces 30 derniers jours sans demande d avis.");return}if(!confirm(n.nombre+" client(s) récupéré(s) ces 30 derniers jours n ont jamais reçu de demande d avis. Leur envoyer la demande maintenant (un seul message par client) ?"))return;var d=await api("/avis/rattrapage",{jours:30});alert(d.message);if(typeof loadAccueil==="function")loadAccueil()}catch(e){alert(e.message)}},
  dmClos:async function(b){try{await api("/demandes-site/statut",{id:+b.dataset.id,statut:"clos"});DMS=null;render()}catch(e){alert(e.message)}},
  dmDevis:async function(b){try{var x=(DMS||[]).filter(function(y){return y.id===+b.dataset.id})[0];if(!x)return;
    CREF={};ACS=[];CRE={mode:"devis",q:"",res:null,cli:null,msg:"",busy:false,lns:[],dm:x.id};FICHE=null;TAB="enc";ATSUB="creer";
    var found=null,qs=[x.email,x.telephone].filter(function(z){return z});
    for(var i=0;i<qs.length&&!found;i++){var r=await api("/search?q="+encodeURIComponent(qs[i]));if(r&&r.length)found=r[0]}
    if(found){CRE.cli=found;try{var c0=await api("/customer?id="+found.id);CRE.cli.trottinettes=c0.trottinettes||[]}catch(e2){}}
    else{var pts=String(x.nom||"").trim().split(" ");CREF["cn-pn"]=pts.length>1?pts[0]:"";CREF["cn-nm"]=pts.length>1?pts.slice(1).join(" "):(pts[0]||"");CREF["cn-tel"]=x.telephone||"";CREF["cn-em"]=x.email||""}
    CREF["cr-p"]=String(x.message||"").slice(0,300);CREF["cr-r"]="Demande du site";
    render()}catch(e){alert(e.message)}},
  avisNon:async function(b){try{var d=await api("/reparations/avis",{repairId:Number(b.dataset.id),choix:"refuse"});alert(d.message);await refresh()}catch(e){alert(e.message)}},
  vue:function(b){SVF=null;VUE=b.dataset.vue;viewSave();loadEnc()},
  ouvrirFiche:function(b){ouvrirFiche(Number(b.dataset.id))},
  fermerFiche:function(){FICHE=null;render()},
  classerDevis:async function(b){var id=Number(b.dataset.id);try{if(b.dataset.s&&FICHE&&FICHE.statut!==b.dataset.s)await api("/reparations/maj",{repairId:id,statut:b.dataset.s});await api("/reparations/classer-devis",{repairId:id});await recharger(id)}catch(e){alert(e.message)}},
  setStatut:async function(b){try{var dd=await api("/reparations/maj",{repairId:Number(b.dataset.id),statut:b.dataset.s});if(dd&&dd.cases&&dd.cases.length&&confirm("Les pièces de cette réparation sont rangées en "+dd.cases.join(", ")+". On peut libérer le casier ?"))await api("/reparations/maj",{repairId:Number(b.dataset.id),libererCases:true});await recharger(Number(b.dataset.id))}catch(e){alert(e.message)}},
  setGarantie:async function(b){try{await api("/reparations/maj",{repairId:Number(b.dataset.id),sousGarantie:b.dataset.v?b.dataset.v==="1":b.checked});await recharger(Number(b.dataset.id))}catch(e){alert(e.message)}},
  saveFiche:async function(b){try{await api("/reparations/maj",{repairId:Number(b.dataset.id),panne:v("fp"),commentaireInterne:v("fc")});await recharger(Number(b.dataset.id));toastOk("Description et commentaire enregistrés");var nb=document.querySelector("[data-act='saveFiche']");if(nb)btnFlash(nb,"✓ Enregistré")}catch(e){alert(e.message)}},
  addNote:async function(b){var n=v("fn");if(!n)return;try{await api("/reparations/maj",{repairId:Number(b.dataset.id),note:n});await recharger(Number(b.dataset.id))}catch(e){alert(e.message)}},
  addLigne:async function(b){try{var mh=moHeures(v("lt"),v("ll"),v("lq"),v("lp"));await api("/devis/ligne",{repairId:Number(b.dataset.id),type:v("lt"),libelle:mh.libelle,quantite:mh.quantite,prix:mh.prix});await recharger(Number(b.dataset.id))}catch(e){alert(e.message)}},
  lgQte:async function(b){if(+b.dataset.q<1)return;try{await api("/devis/ligne/quantite",{id:Number(b.dataset.id),quantite:b.dataset.q});await recharger(FICHE.id)}catch(e){alert(e.message)}},
  lgType:async function(b){try{await api("/devis/ligne/type",{id:+b.dataset.id,type:b.dataset.t});await recharger(FICHE.id)}catch(e){alert(e.message)}},
  upsSave:async function(){try{var d=await api("/upsells",{prestationId:v("ups-pid"),motcle:v("ups-kw"),nom:v("ups-nom"),prix:v("ups-prix"),type:v("ups-type"),message:v("ups-msg")});UPSMSG=d.message;UPS=null;render()}catch(e){alert(e.message)}},
  upsEtat:async function(b){try{await api("/upsells/etat",{id:+b.dataset.id,actif:b.dataset.v==="1"});UPS=null;render()}catch(e){alert(e.message)}},
  upsSuppr:async function(b){if(!confirm("Supprimer cet upsell ?"))return;try{await api("/upsells/supprimer",{id:+b.dataset.id});UPS=null;render()}catch(e){alert(e.message)}},
  upsNon:function(b){if(FICHE){UPSNO[FICHE.id+"-"+b.dataset.id]=1;render()}},
  upsAdd:async function(b){var u=(UPS||[]).filter(function(x){return x.id===+b.dataset.id})[0];if(!u||!FICHE)return;try{await api("/devis/ligne",{repairId:FICHE.id,type:u.type,libelle:u.nom,quantite:1,prix:String(u.prixCents/100).replace(".",",")});await recharger(FICHE.id)}catch(e){alert(e.message)}},
  mgTpl:function(b){var t=MSGTPL[+b.dataset.i];if(!t)return;MSGC.sujet=t[1];MSGC.texte=t[2];render()},
  mgSend:async function(b){if(MSGC.busy)return;if(!MSGC.texte.trim()){alert("Écris ton message.");return}if(!confirm("Envoyer ce "+(MSGC.canal==="sms"?"SMS":"e-mail")+" au client ?"))return;MSGC.busy=true;MSGC.msg="";render();try{var d=await api("/reparations/message",{id:+b.dataset.id,canal:MSGC.canal,sujet:MSGC.sujet,texte:MSGC.texte});MSGC.texte="";MSGC.sujet="";MSGC.busy=false;MSGC.msg=d.message;await recharger(+b.dataset.id);toastOk(d.message)}catch(e){MSGC.busy=false;MSGC.msg=e.message;render();alert(e.message)}},
  lgRename:async function(b){var t=prompt("Nouveau titre de la ligne :",b.dataset.t||"");if(t===null||!t.trim()||t.trim()===b.dataset.t)return;try{await api("/devis/ligne/libelle",{id:+b.dataset.id,libelle:t});await recharger(FICHE.id)}catch(e){alert(e.message)}},
  lgCase:async function(b){boitesCharge();var L=(BXOC&&BXOC.length?BXOC:[]),libres=L.filter(function(x){return!x.repairId}).map(function(x){return x.nom});var cur=b.dataset.b||"";var n=prompt("Ranger la pièce dans quel casier ?"+(libres.length?" Libres : "+libres.join(", "):"")+(cur?" (actuel : "+cur+" ; vide = sortir du casier)":""),cur);if(n===null)return;try{var d=await api("/devis/ligne/case",{id:+b.dataset.id,boite:n.trim()});BXOC=null;CASI=null;await recharger(FICHE.id);toastOk(d.message)}catch(e){alert(e.message)}},
  delLigne:async function(b){try{await api("/devis/ligne/supprimer",{id:Number(b.dataset.id)});await recharger(FICHE.id)}catch(e){alert(e.message)}},
  rdvAct:async function(b){var a=b.dataset.a,body={repairId:+b.dataset.id,action:a};
    if(a==="proposer"){var dt=v("rdv-d");if(!dt){alert("Choisis une date.");return}body.date=dt;body.creneau=v("rdv-c")}
    if(a==="refuser"&&!confirm("Refuser cette demande ? Elle sera retirée de la liste."))return;
    try{var d=await api("/reparations/rdv",body);alert(d.message);if(d.supprime){FICHE=null;render()}else await recharger(+b.dataset.id)}catch(e){alert(e.message)}},
  supprFiche:async function(b){if(!confirm("Supprimer cette fiche de réparation ?"))return;try{var d=await api("/reparations/supprimer",{repairId:Number(b.dataset.id)});alert(d.message);FICHE=null;render()}catch(e){alert(e.message)}},
  facturer:async function(b){
    if(PAN.length&&!confirm("Le panier de la caisse n'est pas vide : le remplacer par ce devis ?"))return;
    try{var f=FICHE;var d=await api("/caisse/client?id="+f.customerId);
      PAN=f.devis.lignes.map(function(l){var sr=String(l.series||"").split(",").map(function(x){return x.trim()}).filter(Boolean);var og=(l.origineCents!=null&&l.origineCents>l.prixCents&&!sr.length);return{libelle:l.libelle,quantite:l.quantite,prix:String((og?l.origineCents:l.prixCents)/100).replace(".",","),remT:"eur",remV:og?String((l.origineCents-l.prixCents)*l.quantite/100).replace(".",","):"",type:l.type,variantId:l.variantId||"",sku:l.sku||"",barcode:l.barcode||"",trott:sr.length>0,series:sr}});
      if(f.garde&&f.garde.fraisCents>0)PAN.push({libelle:"Gardiennage ("+f.garde.joursFrais+" jours x "+(f.garde.prixCents/100)+" EUR)",quantite:f.garde.joursFrais,prix:String(f.garde.prixCents/100).replace(".",","),type:"article",variantId:"",sku:""});
      CACO=f.acompte?f.acompte.resteCents:0;
      CCLI=d.client;CFID=d.fidelite;CUSE=false;CAVON=[];CREC=null;CHOPEN=0;CREP=f.id;CAFF=f.affaires||[];CRAFF=[];CPAY={carte:"",especes:"",virement:"",bon_achat:""};CMSG="";
      CMODE=b.dataset.m||"paiement";CPOP=true;await chargeHisto()}catch(e){alert(e.message)}},
  voirFacture:async function(b){try{await rdvInfos();var v=await api("/caisse/vente-info?id="+(+b.dataset.id));var tmp=document.createElement("div");tmp.innerHTML=recuHtml(v);var rr=tmp.querySelector("[data-recu]")||tmp;rr.className="printme";impImprimer(rr.outerHTML,"","",true)}catch(e){alert(e.message)}},
  rembPop:async function(b){await ACTS.facturer(b);setTimeout(function(){var e=document.getElementById("rb-blk");if(e)e.scrollIntoView({block:"center"})},150)},
  cpFerme:function(){var id=FICHE?FICHE.id:0;CPOP=false;CCMD=false;CDEV=false;if(!CREC)cReset();CREC=null;if(id)recharger(id);else render()},
  pcrPop:function(){PCRPOP=true;PCR=null;PCRO=null;render()},
  pcrFerme:function(){PCRPOP=false;PCRO=null;PCR=null;render()},
  pcrOpen:function(b){var id=+b.dataset.id;PCRO=(PCRO&&PCRO.id===id&&PCRO.m===b.dataset.m)?null:{id:id,m:b.dataset.m};render()},
  pcrCase:async function(b){try{await api("/pieces/boite",{id:+b.dataset.id,boite:b.dataset.b});PCR=null;PCRO=null;render()}catch(e){alert(e.message)}},
  pcrRatt:async function(b){if(!confirm("Rattacher cette pièce à "+b.textContent.split(" ")[0]+" ? Elle passera dans son devis."))return;try{var d=await api("/pieces/rattacher",{id:+b.dataset.id,repairId:+b.dataset.r});PCR=null;PCRO=null;alert(d.message);render()}catch(e){alert(e.message)}},
  gardeOffrir:async function(b){var ann=!!b.dataset.a;if(!confirm(ann?"Refacturer le gardiennage à la cliente ?":"Offrir le gardiennage à la cliente ? Il ne sera plus ajouté à la facture."))return;try{var mdp=await demandeCode(ann?"Qui refacture ?":"Qui offre le gardiennage ?");if(mdp===null)return;var d=await api("/reparations/garde-offrir",{id:+b.dataset.id,annuler:ann,mdpCaissier:mdp});toastOk(d.message);await recharger(+b.dataset.id)}catch(e){alert(e.message)}},
  pcrFin:function(b){return ACTS.pcrRemis(b)},
  pcrRemis:async function(b){var p=(PCR?PCR.pieces:[]).filter(function(x){return x.id===+b.dataset.id})[0];if(p&&!p.facture&&p.totalCents>0&&p.totalCents-p.versetCents>0&&p.repairId){try{FICHE=await api("/reparation?id="+p.repairId);PCR=null;PCRO=null;await ACTS.facturer({dataset:{m:"paiement"}})}catch(e){alert(e.message)}return}try{await api("/pieces/remettre",{id:+b.dataset.id});PCR=null;PCRO=null;render()}catch(e){alert(e.message)}},
  cNouv:function(){cReset();CHIST=null;CHOPEN=0;CVEH=false;lirePay();render()},
  cMode:function(b){CMODE=b.dataset.m;render()},
  acMoy:function(b){ACM=b.dataset.m;render()},
  acSolde:function(b){ACV=b.dataset.v;render()},
  rbMoy:function(b){RBM=b.dataset.m;render()},
  rbTrop:function(b){var e=document.getElementById("rb-m");if(e)e.value=b.dataset.v},
  acPlus:function(){var m=pxCents(v("ac-m"));if(m<=0){alert("Indique d'abord le montant payé avec ce moyen.");return}ACS.push({moyen:ACM,cents:m,montant:v("ac-m")});ACV="";ACM=ACM==="carte"?"especes":"carte";render()},
  acRetire:function(b){ACS.splice(+b.dataset.i,1);ACV=null;render()},
  acompte:async function(b){var pr=payPret();if(!pr)return;
    if(FICHE&&!FICHE.acompte.facture){var dueR=payInfo(FICHE).due;if(dueR>0&&pr.cents>dueR&&!confirm("Tu encaisses "+eur(pr.cents)+" alors qu'il reste "+eur(dueR)+" à payer. Continuer ?"))return}
    try{var mdpA=await demandeCode("Qui encaisse ?");if(mdpA===null)return;var pays=pr.pays.map(function(x){return{moyen:x.moyen,montant:x.montant}});var d=await api("/reparations/acompte",{mdpCaissier:mdpA,repairId:+b.dataset.id,paiements:pays});ACS=[];
      var rendu=pr.rendu;ACV=null;ACR="";CPOP=false;pxReset("");cReset();bigOk("Acompte encaissé",rendu>0?"💶 Monnaie à rendre au client : "+eur(rendu):"");await recharger(+b.dataset.id);CREC=null;if(PECPEND&&PECPEND.id===+b.dataset.id){var pp=PECPEND;PECPEND=null;await imprimerPEC(pp.id,pp.nb)}}catch(e){alert(e.message)}},
  acSolder:async function(b){var f=FICHE;if(!f)return;var P=payInfo(f),due=Math.max(0,P.due);
    var pr=payPret();if(!pr)return;var payS=due>0?pr.pays.map(function(x){return{moyen:x.moyen,montant:x.montant}}):[];
    if(due>0&&pr.cents!==due){alert("Il faut encaisser "+eur(due)+" pour facturer.");return}
    try{var mdpC=await demandeCode("Qui encaisse ?");if(mdpC===null)return;await soldeFacturer(f,payS,mdpC,due>0?pr.rendu:0)}catch(e){alert(e.message)}},
  rbFait:async function(b){if(!RBM){alert("Choisis comment rembourser.");return}
    var P=payInfo(FICHE),mt=v("rb-m"),cents=mt?pxCents(mt):P.a.resteCents;
    if(!confirm("Rembourser "+eur(cents)+" au client ?"))return;
    var mtf=(prompt("Motif du remboursement ?","")||"").trim();if(!mtf){alert("Le motif est obligatoire.");return}
    var cdA=await demandeCode("Qui fait ce remboursement ?");if(cdA===null)return;
    try{var d=await api("/reparations/rembourser",{repairId:+b.dataset.id,moyen:RBM,montant:mt,motif:mtf,mdpCaissier:cdA});RBM="";alert(d.message);await recharger(+b.dataset.id)}catch(e){alert(e.message)}},
  cAnnuleRep:function(){CPOP=false;CREP=null;CAFF=[];CACO=0;PAN=[];lirePay();render()},
  cShopRetry:async function(b){try{var d=await api("/caisse/shopify",{venteId:+b.dataset.id});if(!d.ok)alert(d.erreur);await chargeHisto();if(CREC&&CREC.id===+b.dataset.id){var h=await api("/caisse/historique"+(CCLI?"?clientId="+CCLI.id:""));var m=h.ventes.filter(function(x){return x.id===CREC.id})[0];if(m){CREC=m;render()}}}catch(e){alert(e.message)}},
  tickSave:async function(){try{var d=await api("/reglages/ticket",{entete:v("tk-ent"),avisAmiens:v("tk-am"),avisRouen:v("tk-ro"),rdvUrl:v("tk-rdv"),siteUrl:v("tk-site"),coordAmiens:v("tk-ca"),coordRouen:v("tk-cr")});TICKMSG=d.message;TICK=null;render()}catch(e){TICKMSG=e.message;render()}},
  shopCmd:async function(b){try{await api("/reglages/commandes",{actif:b.dataset.v==="1"});SHOPCMD=null;render()}catch(e){alert(e.message)}},
  dashDevis:function(){cReset();CREC=null;CMODE="paiement";CCMD=false;CDEV=true;CPOP=true;render();setTimeout(function(){var e=document.querySelector('#cpop #q');if(e)e.focus()},80)},
  dashCmd:function(){cReset();CREC=null;CMODE="paiement";CDEV=false;CCMD=true;CPOP=true;render();setTimeout(function(){var e=document.querySelector('#cpop #q');if(e)e.focus()},80)},
  archPec:async function(b){var id=+b.dataset.id;if(!confirm('Il n y a pas de réparation (ou la trottinette est repartie) ? Cette fiche sort de l atelier, et les pièces restent suivies dans Commandes > commandes clients, puis dans « Pièces à remettre » à leur arrivée. L acompte versé est conservé.'))return;try{await api('/devis-lignes/remise-client',{repairId:id,valeur:true});await api('/devis-simples/commande-client',{repairId:id});await api('/reparations/maj',{repairId:id,statut:'récupéré'});CMD=null;bigOk('Archivée : commande client suivie','');await recharger(id)}catch(e){alert(e.message)}},
  avArSwap:async function(b){var li=((FICHE&&FICHE.devis&&FICHE.devis.lignes)||[]).filter(function(l){return l.id===+b.dataset.id})[0];if(!li)return;
    var av=/\\(avant\\)$/.test(li.libelle),nm=li.libelle.replace(/\\((avant|arrière)\\)$/,av?"(arrière)":"(avant)"),pr=(PRESTA?PRESTA.prestations:[]).filter(function(p){return p.nom===nm})[0];
    try{await api("/devis/ligne/supprimer",{id:li.id});await api("/devis/ligne",{repairId:FICHE.id,type:"main_oeuvre",libelle:nm,quantite:li.quantite,prix:String((pr?pr.prixCents:li.prixCents)/100).replace(".",",")});await recharger(FICHE.id)}catch(e){alert(e.message)}},
  dashRet:function(){SVF=null;CUR=null;FICHE=null;RACC="";TAB="rsite";render()},
  raccFin:function(){RACC="";render()},
  racc:function(b){RACC=b.dataset.k;CUR=null;RES=[];SEARCHED=false;NEWCLI=false;FICHE=null;TAB="accueil";render()},
  cScan:function(){return scanCode(v("cq"),"caisse")},
  cProfil:function(){if(!CCLI)return;api("/customer?id="+CCLI.id).then(function(c){CUR=c;TAB="accueil";FICHE=null;ADDT=false;RECEP=null;EDITCLI=false;FID=null;render()}).catch(function(e){alert(e.message)})},
  cProfilMod:function(){if(!CCLI)return;api("/customer?id="+CCLI.id).then(function(c){CUR=c;TAB="accueil";FICHE=null;ADDT=false;RECEP=null;EDITCLI=true;FID=null;render()}).catch(function(e){alert(e.message)})},
  cClient0:function(){CAUSE=0;CACL=null;CREP=null;CAFF=[];CACO=0;CCLI=null;CFID=null;CUSE=false;CHIST=null;CHOPEN=0;CAVON=[];lirePay();render()},
  cAcoUse:function(b){var id=+b.dataset.id;CAUSE=CAUSE===id?0:id;lirePay();render()},
  cUse:function(b){CUSE=b.dataset.v==="1";lirePay();var sy=window.scrollY;render();window.scrollTo(0,sy)},
  cAdd:function(){var l=v("cl");if(!l){alert("Donne un libellé.");return}PAN.push({libelle:l,quantite:Math.max(1,Number(v("cq2"))||1),prix:v("cp")||"0"});lirePay();render()},
  trottSupp:async function(b){if(!confirm("Supprimer ce véhicule ? (possible seulement s'il n'a jamais eu de passage à l'atelier)"))return;try{var d=await api("/trottinettes/supprimer",{id:+b.dataset.t});toastOk(d.message);if(CUR){CUR=await api("/customer?id="+CUR.id)}render()}catch(e){alert(e.message)}},
  trfOpen:function(b){TRF={t:+b.dataset.t,q:"",res:null};render()},
  trfNon:function(){TRF=null;render()},
  trfCherche:async function(){var q=v("trf-q");TRF.q=q;try{TRF.res=await api("/search?q="+encodeURIComponent(q))}catch(e){TRF.res=[]}render()},
  trfOk:async function(b){var c=TRF&&TRF.res&&TRF.res[+b.dataset.i];if(!c)return;if(!confirm("Transférer cette trottinette à "+c.prenom+" "+c.nom+" ? Son historique reste sur l ancienne fiche."))return;
    try{var d=await api("/trottinettes/transferer",{trottinetteId:TRF.t,versClientId:c.id});TRF=null;alert(d.message);await refresh()}catch(e){alert(e.message)}},
  cVehOpen:function(){lirePay();CVEH=true;render()},
  cVehNon:function(){lirePay();CVEH=false;render()},
  cVehOk:function(){lirePay();var e=document.getElementById("cveh-l"),l=e?PAN[+e.value]:null;if(l){l.trott=true;l.series=l.series||[]}CVEH=false;render()},
  cDel:function(b){PAN.splice(+b.dataset.i,1);lirePay();render()},
  cTout:function(b){var brut=panierTotal(),net=brut-avRemTotal(brut)-remiseCents();net-=acoDeduit(net);CPAY={carte:"",especes:"",virement:"",bon_achat:""};CPAY[b.dataset.m]=(net/100).toFixed(2).replace(".",",");var sy=window.scrollY;render();window.scrollTo(0,sy)},
  cJour:function(){lirePay();chargeHisto()},
  cVjOuvre:function(){VJ=[];VJOPEN=0;vjSync();rdvInfos().then(function(){return api("/caisse/historique?jour=1")}).then(function(d){VJ=d.ventes;vjSync()}).catch(function(e){VJ=null;toastKo(e.message);vjSync()})},
  profCaisse:async function(){if(!CUR)return;try{var d=await api("/caisse/client?id="+CUR.id);cReset();CUR=null;FICHE=null;TAB="accueil";CCLI=d.client;CFID=d.fidelite;CUSE=false;CMSG="";CAVON=[];CHOPEN=0;lirePay();await chargeHisto()}catch(e){toastKo(e.message)}},
  cVjClient:async function(b){var cid=+b.dataset.cid;VJ=null;VJOPEN=0;vjSync();try{var d=await api("/caisse/client?id="+cid);CUR=null;FICHE=null;TAB="accueil";CCLI=d.client;CFID=d.fidelite;CUSE=false;CMSG="";CAVON=[];CHOPEN=0;await chargeHisto()}catch(e){toastKo(e.message)}},
  cAvisMail:async function(b){btnFlash(b);try{var d=await api("/caisse/avis",{venteId:+b.dataset.id});toastOk(d.message)}catch(e){toastKo(e.message)}},
  svOpen:function(b){SAVF={mode:b.dataset.m,vid:+b.dataset.id};vjSync()},
  svNo:function(){SAVF=null;vjSync()},
  svOk:async function(b){var id=+b.dataset.id,f=SAVF;if(!f)return;btnFlash(b);var l=document.getElementById("sv-l"),mot=v("sv-mot");
    try{var d;
      if(f.mode==="cmd"){await ticketCommander(id);return}
      if(f.mode==="remb"){if(!mot.trim()){toastKo("Indique le motif du remboursement.");return}var cdR=await demandeCode("Qui fait ce remboursement ?");if(cdR===null)return;d=await api("/sav/rembourser",{venteId:id,montant:v("sv-m"),moyen:document.getElementById("sv-moy").value,motif:mot,mdpCaissier:cdR})}
      else if(f.mode==="ech"){var ec=document.getElementById("sv-ec"),ecl=v("sv-ecl"),vt0=null,lg0=null;
        if(ec&&ec.checked){vt0=await venteDeTicket(id);lg0=vt0&&vt0.lignes?vt0.lignes[+l.value]:null;if(!vt0||!vt0.clientId){toastKo("Ticket sans client : impossible de commander la pièce. Décoche la commande ou rattache un client.");return}}
        d=await api("/sav/echange",{venteId:id,ligne:+l.value,motif:mot});
        if(vt0){await ticketCommanderLignes(id,[{libelle:ecl||(lg0?lg0.libelle:"Pièce échangée"),quantite:lg0?lg0.quantite:1,prix:lg0?lg0.prixCents/100:0}],vt0)}}
      else{d=await api("/sav/garantie",{venteId:id,ligne:+l.value,motif:mot,fournisseur:v("sv-f")});if(d.id){SAVF=null;PACH=null;CACLI=null;VJ=null;vjSync();ACTS.svOuvre({dataset:{id:d.id}});toastOk(d.message);return}}
      SAVF=null;toastOk(d.message);PACH=null;CACLI=null;if(VJ){try{VJ=(await api("/caisse/historique?jour=1")).ventes}catch(e2){}}vjSync();savReload()}catch(e){toastKo(e.message)}},
  savTicket:async function(b){try{var c=await api("/customer?id="+b.dataset.cid);CUR=c;TAB="accueil";FICHE=null;ADDT=false;RECEP=null;EDITCLI=false;FID=null;PTAB="ach";PACHOPEN=+b.dataset.vid;PACH=null;render();window.scrollTo(0,0)}catch(e){alert(e.message)}},
  savDemOpen:function(b){SAVED=+b.dataset.id;render()},
  savDemNo:function(){SAVED=0;render()},
  savDem:async function(b){try{await api("/sav/maj",{id:+b.dataset.id,action:"demande",fournisseur:v("sv-f"),rma:v("sv-r")});SAVED=0;await savReload()}catch(e){toastKo(e.message)}},
  savAct:async function(b){var a=b.dataset.a,q={piece_recue:"Confirmer : la pièce de remplacement est bien arrivée et contrôlée ?",rembourse_fournisseur:"Confirmer : le fournisseur a bien remboursé ?",refus:"Confirmer : garantie refusée, dossier clos ?",annule:"Annuler ce dossier ?"};
    if(q[a]&&!confirm(q[a]))return;try{await api("/sav/maj",{id:+b.dataset.id,action:a});await savReload()}catch(e){toastKo(e.message)}},
  cVjFerme:function(){VJ=null;VJOPEN=0;vjSync()},
  cVjRecu:function(b){var id=+b.dataset.id;VJOPEN=VJOPEN===id?0:id;vjSync()},
  pFact:function(b){PTAB="ach";PACHOPEN=+b.dataset.id;render()},
  pDevOuvre:async function(b){var d=PDEV.list[+b.dataset.i];if(!d)return;if(d.type==="pec"||d.reparationId){ouvrirFiche(d.reparationId);return}try{TAB="enc";ATSUB="devis";var ls=await api("/devis-simples");DV.list=ls.devis;var x=ls.devis.filter(function(y){return y.id===d.id})[0];DV.ed=x?JSON.parse(JSON.stringify(x)):null;if(DV.ed&&!DV.ed.lignes.length)DV.ed.lignes=dvVide().lignes;DV.res=null;DV.msg="";FICHE=null;CUR=null;render()}catch(e){alert(e.message)}},
  pTab:function(b){PTAB=b.dataset.t;render()},
  pAchOpen:function(b){var id=+b.dataset.id;PACHOPEN=PACHOPEN===id?0:id;render()},
  cRecu:function(b){var id=+b.dataset.id;CHOPEN=CHOPEN===id?0:id;lirePay();render()},
  cFermeRecu:function(){CREC=null;if(CPOP){CPOP=false;if(FICHE){recharger(FICHE.id);return}}lirePay();render()},
  cPrint:function(b){btnFlash(b);var r=document.querySelector("[data-recu='"+b.dataset.id+"']");if(!r)return;var c=r.cloneNode(true);c.className="printme";impImprimer(c.outerHTML,"","",true)},
  cCase:function(b){return cCaseFn(b)},
  cCmdT:function(b){lirePay();var l=PAN[+b.dataset.i];if(l){l.cmd=b.dataset.v==="1"}render()},
  cEncaisser:async function(){await rdvInfos();lirePay();var pay=["carte","especes","virement","alma","bon_achat"].map(function(m){return{moyen:m,montant:CPAY[m]}}).filter(function(p){return p.montant});
    var brut=panierTotal(),ids=avChoisis(brut).map(function(a){return a.id});
    if(!CREP){try{var need=await api("/caisse/series-requises",{lignes:PAN});need.indices.forEach(function(i){PAN[i].trott=true;PAN[i].series=PAN[i].series||[]})}catch(e){}}
    if(!CREP&&PAN.some(function(l){return l.trott})){
      if(!PAN.every(serieOk)){CMSG="Trottinette : saisis le numéro de série (un par trottinette) avant d encaisser.";render();return}
      if(!CCLI&&PAN.some(function(l){return(l.series||[]).some(Boolean)})){CMSG="Trottinette : choisis le client (sa garantie est liée à son compte).";render();return}}
    var pcmd="";if(CREP&&FICHE&&FICHE.id===CREP){var enc=((FICHE.devis&&FICHE.devis.lignes)||[]).filter(function(l){return l.type==="piece"&&(l.commande==="panier"||l.commande==="commandee")});if(enc.length){pcmd=await askPiece(enc.map(function(l){return l.libelle+(l.commande==="panier"?" (à commander)":" (commandée)")}));if(pcmd===null)return}}
    var mdpC=await demandeCode("Qui encaisse ?");if(mdpC===null)return;
    try{var rp=CREP;var d=await api("/caisse/encaisser",{livraison:livBody(),lignes:PAN,paiements:pay,clientId:CCLI?CCLI.id:null,utiliserFidelite:CUSE,avantageIds:ids,repairId:CREP,acompteRepairId:(CREP?0:CAUSE),mdpCaissier:mdpC,avis:pxAvisPris(),gesteIds:PAN.filter(function(l){return l.gesteId}).map(function(l){return l.gesteId})});if(CCLI)delete GST[CCLI.id];CMDP="";CDROP=false;CAUSE=0;CACL=null;CRAFF=CREP?CAFF:[];CAFF=[];CREP=null;CACO=0;PAN=[];CPAY={carte:"",especes:"",virement:"",bon_achat:""};CUSE=false;CAVON=[];CREC=d.vente;CMSG="";CHOPEN=0;CCLI=null;CFID=null;if(pcmd==='recue'&&rp){try{await api("/achats/recevoir-reparation",{repairId:rp})}catch(e3){}}await chargeHisto();if(CPOP){CREC=null;CPOP=false;bigOk("Paiement validé",d.renduCents?"💶 Monnaie à rendre au client : "+eur(d.renduCents):"");if(FICHE)recharger(FICHE.id)}else if(d.renduCents)alert("💶 Monnaie à rendre au client : "+eur(d.renduCents));if(rp)recupPop(rp)}catch(e){CMSG=e.message;render()}},
  shopTest:async function(){SHOPRES="<div class='muted'>Test en cours…</div>";render();try{var d=await api("/shopify/diagnostic");SHOPRES=d.etapes.map(function(e){return"<div>"+(e.ok?"✅ ":"❌ ")+"<b>"+esc(e.nom)+"</b><div class='muted'>"+esc(e.detail)+"</div></div>"}).join("")}catch(e){SHOPRES=esc(e.message)}render()},
  prPop:function(){PRPOP={sel:{}};render()},
  prFerme:function(){PRPOP=null;render()},
  prFond:function(b,e){},
  prTog:function(b){if(!PRPOP)return;var i=b.dataset.id;if(PRPOP.sel[i])delete PRPOP.sel[i];else PRPOP.sel[i]=1;var q=document.getElementById("pr-q"),qv=q?q.value:"",sc=document.querySelector(".prlist"),st=sc?sc.scrollTop:0;render();q=document.getElementById("pr-q");if(q){q.value=qv;prFiltre(qv)}sc=document.querySelector(".prlist");if(sc)sc.scrollTop=st},
  prAjoute:async function(){if(!PRPOP||!FICHE)return;var ids=Object.keys(PRPOP.sel),L=PRESTA?PRESTA.prestations:[],last=null;
    try{for(var k=0;k<ids.length;k++){var x=L.filter(function(p){return p.id===+ids[k]})[0];if(!x)continue;await api("/devis/ligne",{repairId:FICHE.id,type:"main_oeuvre",libelle:x.nom,quantite:1,prix:String(x.prixCents/100).replace(".",",")});last=x}
      PRPOP=null;DEVOPT=last&&ids.length===1&&(last.options||[]).length?last.id:0;DEVHINT=last&&ids.length===1&&last.avecPiece?"Choisis maintenant : "+(last.pieceAide||"la pièce")+" (cherche-la dans le catalogue ci-dessous).":"";
      await recharger(FICHE.id)}catch(e){alert(e.message)}},
  addPresta:async function(b){var x=(PRESTA?PRESTA.prestations:[]).filter(function(p){return p.id===+b.dataset.id})[0];if(!x||!FICHE)return;
    try{await api("/devis/ligne",{repairId:FICHE.id,type:"main_oeuvre",libelle:x.nom,quantite:1,prix:String(x.prixCents/100).replace(".",",")});
      DEVOPT=(x.options||[]).length?x.id:0;
      DEVHINT=x.avecPiece?"Choisis maintenant : "+(x.pieceAide||"la pièce")+" (cherche-la dans le catalogue ci-dessous).":"";
      await recharger(FICHE.id);
      if(x.avecPiece){setTimeout(function(){var i=document.querySelector("input[data-ps=devis]");if(i){i.focus();i.scrollIntoView({block:"center"})}},50)}}catch(e){alert(e.message)}},
  brvSave:async function(){try{var d=await api("/brevo",{avis:v("bv-avis"),rdv:v("bv-rdv"),piece:v("bv-piece"),pret:v("bv-pret"),garde:v("bv-garde"),anniv:v("bv-anniv"),bonexp:v("bv-bonexp")});BRVMSG=d.message;BRV=null;render()}catch(e){BRVMSG=e.message;render()}},
  actLock:function(){actLock()},
  logoHome:function(){if(!TOK&&!PW)return;ACTS.tab({dataset:{tab:"accueil"}})},
  vueTous:function(){viewSave();MAG=(MAG==="Rouen")?"Amiens":"Rouen";VTOUS=false;try{sessionStorage.setItem("atelierTous","0")}catch(e){}saveSession();location.reload()},
  brvTest:async function(){var em=v("bv-te");BRVTE=em;BRVMSG="Envoi…";render();try{var d=await api("/brevo/test",{email:em,tel:v("bv-tt")});BRVMSG=d.message}catch(e){BRVMSG=e.message}render()},
  tTab:function(b){TTAB=b.dataset.v;TACH=null;TREC=null;TRECP=null;render()},
  rcSave:async function(){try{var f=v("rc-f"),b={id:RCEDIT,texte:v("rc-txt"),priorite:!!document.getElementById("rc-p").checked};
      if(!RCEDIT&&document.getElementById("rc-pv")&&document.getElementById("rc-pv").checked)b.prive=true;
      if(f.charAt(0)==="j"){b.unite="jours";b.intervalle=+f.slice(1)}
      else if(f.charAt(0)==="s"){b.unite="semaines";b.intervalle=1;b.jourSemaine=+f.slice(1)}
      else if(f.charAt(0)==="m"){b.unite="mois";b.intervalle=1;b.jourMois=+f.slice(1)}
      else if(RCF.raw){b.unite=RCF.raw.unite;b.intervalle=RCF.raw.intervalle;b.jourSemaine=RCF.raw.jourSemaine;b.jourMois=RCF.raw.jourMois}
      var d=await api("/recurrentes",b);RCMSG=d.message;RCEDIT=0;RCF={txt:"",f:"s1",p:false,raw:null};TREC=null;TRECP=null;TACH=null;render()}catch(e){RCMSG=e.message;render()}},
  rcEdit:function(b){var x=(TREC||[]).filter(function(r){return r.id===+b.dataset.id})[0];if(!x)return;RCEDIT=x.id;RCF={txt:x.texte,f:rcValeur(x),p:x.priorite,raw:x};RCMSG="";render()},
  rcEtat:async function(b){try{await api("/recurrentes/etat",{id:+b.dataset.id,actif:b.dataset.v==="1"});TREC=null;TACH=null;render()}catch(e){alert(e.message)}},
  rcSuppr:async function(b){if(!confirm("Supprimer cette tâche récurrente ?"))return;try{await api("/recurrentes/supprimer",{id:+b.dataset.id});TREC=null;TACH=null;render()}catch(e){alert(e.message)}},
  tAddP:async function(){var t=v("tt-txt");if(!t)return;try{await api("/taches",{texte:t,echeance:v("tt-date"),prive:true});tacheRecharge()}catch(e){alert(e.message)}},
  rcpAdd:async function(){var t=v("rp-txt");if(!t)return;try{var f=v("rp-f"),b={texte:t,prive:true};
      if(f.charAt(0)==="j"){b.unite="jours";b.intervalle=+f.slice(1)}
      else if(f.charAt(0)==="s"){b.unite="semaines";b.intervalle=1;b.jourSemaine=+f.slice(1)}
      else if(f.charAt(0)==="m"){b.unite="mois";b.intervalle=1;b.jourMois=+f.slice(1)}
      await api("/recurrentes",b);PRF.txt="";TRECP=null;tacheRecharge()}catch(e){alert(e.message)}},
  rcpSuppr:async function(b){if(!confirm("Supprimer cette récurrence privée ?"))return;try{await api("/recurrentes/supprimer",{id:+b.dataset.id});TRECP=null;tacheRecharge()}catch(e){alert(e.message)}},
  tAdd:async function(){var t=v("tt-txt");if(!t)return;try{await api("/taches",{texte:t,echeance:v("tt-date")});tacheRecharge()}catch(e){alert(e.message)}},
  tFait:async function(b){if(b.dataset.gar&&b.dataset.v==="1"){garPop(+b.dataset.gar,+b.dataset.id);return}try{await api("/taches/maj",{id:+b.dataset.id,fait:b.dataset.v==="1"});tacheRecharge()}catch(e){alert(e.message)}},
  tPin:async function(b){try{await api("/taches/maj",{id:+b.dataset.id,epingle:b.dataset.v==="1"});tacheRecharge()}catch(e){alert(e.message)}},
  tPrio:async function(b){try{await api("/taches/maj",{id:+b.dataset.id,priorite:b.dataset.v==="1"});tacheRecharge()}catch(e){alert(e.message)}},
  tSuppr:async function(b){try{if(TACH)TACH=TACH.filter(function(t){return t.id!==+b.dataset.id});render();await api("/taches/supprimer",{id:+b.dataset.id});tacheRecharge()}catch(e){alert(e.message)}},
  copier:function(b){var t=b.dataset.t||"";if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){b.textContent="Copié";setTimeout(function(){b.textContent=b.dataset.l||"Copier"},1200)},function(){prompt("Copie :",t)});else prompt("Copie :",t)},
  psSave:async function(){try{var d=await api("/prestations",{id:PSEDIT,nom:v("ps-nom"),prix:v("ps-prix"),avecPiece:!!document.getElementById("ps-piece").checked,pieceAide:v("ps-aide"),raccourci:v("ps-rac"),qteSeuil:v("ps-qs"),qteRemise:v("ps-qr")});PSMSG=d.message;PSEDIT=0;PSF={nom:"",prix:"",avecPiece:false,aide:"",qs:"",qr:"",rac:""};PRESTA=null;render()}catch(e){PSMSG=e.message;render()}},
  psEdit:function(b){var x=(PRESTA?PRESTA.prestations:[]).filter(function(p){return p.id===+b.dataset.id})[0];if(!x)return;PSEDIT=x.id;PSF={nom:x.nom,prix:String(x.prixCents/100).replace(".",","),avecPiece:x.avecPiece,aide:x.pieceAide,rac:x.raccourci||"",qs:x.qteSeuil?String(x.qteSeuil):"",qr:x.qteRemiseCents?String(x.qteRemiseCents/100).replace(".",","):""};PSMSG="";render()},
  psEtat:async function(b){try{await api("/prestations/etat",{id:+b.dataset.id,actif:b.dataset.v==="1"});PRESTA=null;render()}catch(e){alert(e.message)}},
  modFiltre:function(){render();var i=document.getElementById("mod-q");if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}},
  modOpen:function(b){MODOPEN=MODOPEN===+b.dataset.id?0:+b.dataset.id;render()},
  modAdd:async function(){try{var d=await api("/modeles",{marque:v("mod-ma"),modele:v("mod-mo")});MODMSG=d.message;MODS=null;render()}catch(e){alert(e.message)}},
  modSuppr:async function(b){if(!confirm("Supprimer ce modèle et ses pièces ?"))return;try{await api("/modeles/supprimer",{id:+b.dataset.id});MODS=null;render()}catch(e){alert(e.message)}},
  modPieceSuppr:async function(b){try{await api("/modeles/piece/supprimer",{id:+b.dataset.id});MODS=null;render()}catch(e){alert(e.message)}},
  modImport:async function(){try{var d=await api("/modeles/import",{csv:v("mod-csv")});MODMSG=d.message;MODS=null;render()}catch(e){alert(e.message)}},
  poAdd:async function(b){var id=b.dataset.id;try{await api("/prestations/option",{prestationId:+id,nom:v("po-n-"+id),prix:v("po-p-"+id),type:v("po-t-"+id)});PRESTA=null;render()}catch(e){alert(e.message)}},
  poSuppr:async function(b){try{await api("/prestations/option/supprimer",{id:+b.dataset.id});PRESTA=null;render()}catch(e){alert(e.message)}},
  addOpt:async function(b){var x=(PRESTA?PRESTA.prestations:[]).filter(function(p){return p.id===+b.dataset.pid})[0],o=x&&(x.options||[]).filter(function(y){return y.id===+b.dataset.id})[0];if(!o||!FICHE)return;
    if(/^Faire aussi/.test(o.nom)){
      var nm2=x.nom.replace(/\\((avant|arrière|avant ou arrière)\\)/,"(avant + arrière)"),p2=(PRESTA?PRESTA.prestations:[]).filter(function(p){return p.nom===nm2})[0];
      if(p2){var li=((FICHE.devis&&FICHE.devis.lignes)||[]).filter(function(l){return l.libelle===x.nom})[0];
        try{if(li)await api("/devis/ligne/supprimer",{id:li.id});await api("/devis/ligne",{repairId:FICHE.id,type:"main_oeuvre",libelle:p2.nom,quantite:1,prix:String(p2.prixCents/100).replace(".",",")});DEVOPT=0;await recharger(FICHE.id)}catch(e){alert(e.message)}return}}
    try{await api("/devis/ligne",{repairId:FICHE.id,type:o.type,libelle:o.nom,quantite:1,prix:String(o.prixCents/100).replace(".",",")});await recharger(FICHE.id)}catch(e){alert(e.message)}},
  psSuppr:async function(b){if(!confirm("Supprimer cette prestation ?"))return;try{await api("/prestations/supprimer",{id:+b.dataset.id});PRESTA=null;render()}catch(e){alert(e.message)}},
  multiSave:async function(){try{var d=await api("/reglages/multi",{seuil:v("mu-n"),remise:v("mu-e")});PSMSG=d.message;PRESTA=null;render()}catch(e){PSMSG=e.message;render()}},
  avSave:async function(){var dec=v("avd");try{var d=await api("/avantages",{libelle:v("avl"),declencheur:dec,seuil:v("avs"),dateDebut:v("avdd"),dateFin:v("avdf"),effet:v("ave"),valeur:v("avv"),portee:v("avp"),clientRequis:!!(document.getElementById("avc")&&document.getElementById("avc").checked)});AVL=null;AVMSG=d.message||"Avantage ajouté.";CAV=null;render()}catch(e){AVMSG=e.message;render()}},
  avEtat:async function(b){try{await api("/avantages/etat",{id:+b.dataset.id,actif:b.dataset.v==="1"});AVL=null;CAV=null;render()}catch(e){alert(e.message)}},
  avSuppr:async function(b){if(!confirm("Supprimer cet avantage ?"))return;try{await api("/avantages/supprimer",{id:+b.dataset.id});AVL=null;CAV=null;render()}catch(e){alert(e.message)}},
  avType:function(){AVDEC=v("avd");AVF={libelle:v("avl"),seuil:v("avs"),dd:v("avdd"),df:v("avdf"),effet:v("ave"),valeur:v("avv")};render()},
  saveListes:async function(){try{var d=await api("/parametres/listes",{pannes:v("ls-p"),etats:v("ls-e")});LISTES=null;alert(d.message);render()}catch(e){var m=document.getElementById("lsmsg");if(m)m.textContent=e.message}},
  saveGarP:async function(){try{var d=await api("/parametres/garantie",{jours:v("gj1")});GARP=null;alert(d.message);render()}catch(e){var m=document.getElementById("garmsg");if(m)m.textContent=e.message}},
  saveParam:async function(){try{var d=await api("/parametres",{eurosPourPalier:v("pe1"),remiseEuros:v("pr1")});PARAM=null;alert(d.message);render()}catch(e){var m=document.getElementById("parmsg");if(m)m.textContent=e.message}}
};
document.addEventListener("change",function(e){var t=e.target;if(t&&t.className==="eq-pjr"&&t.files&&t.files[0]){eqUp(t.files[0],+t.dataset.abs).then(function(){EQ=null;render()}).catch(function(e2){alert(e2.message)});return}});
document.addEventListener("change",function(e){var t=e.target;if(t&&t.id==="eq-mois"&&t.value){EQMOIS=t.value;EQ=null;render()}});
document.addEventListener("change",function(e){var t=e.target;if(t&&t.dataset&&t.dataset.act==="avType")ACTS.avType()});
document.addEventListener("change",function(e){var t=e.target;if(t&&t.dataset&&t.dataset.act==="setGarantie")ACTS.setGarantie(t)});
document.addEventListener("change",function(e){var t=e.target;if(t&&t.dataset&&(t.dataset.act==="cPrix"||t.dataset.act==="cQte")){if(t.dataset.act==="cPrix"&&PAN[+t.dataset.i])PAN[+t.dataset.i].prix=t.value;render()}});
document.addEventListener("keydown",function(e){var t=e.target;if(e.key==="Enter"&&t&&t.dataset&&(t.dataset.act==="cPrix"||t.dataset.act==="cQte"))t.blur()});
document.addEventListener("input",function(e){var t=e.target;if(!t||!t.dataset)return;if(t.dataset.act==="cQte"){PAN[+t.dataset.i].quantite=Math.max(1,Number(t.value)||1)}if(t.dataset.act==="cPrix"){PAN[+t.dataset.i].prix=t.value;var pm=t.parentNode.parentNode.querySelector(".pmtag");if(pm){var l0=PAN[+t.dataset.i];pm.style.display=(l0.prix0!==undefined&&l0.prix0!==l0.prix)?"":"none"}}if(t.dataset.act==="cSerie"){var sl=PAN[+t.dataset.i];sl.series=sl.series||[];sl.series[+t.dataset.k]=t.value}});
document.addEventListener("change",function(e){var t=e.target;if(!t||!t.dataset||(t.dataset.remt===undefined&&t.dataset.remv===undefined))return;
  var l=PAN[+(t.dataset.remt!==undefined?t.dataset.remt:t.dataset.remv)];if(!l)return;
  if(t.dataset.remt!==undefined)l.remT=t.value==="pct"?"pct":"eur";else l.remV=String(t.value||"").trim();
  lirePay();render()});
ACTS.corbRest=async function(b){try{var r=await api("/reparations/restaurer",{repairId:+b.dataset.id});toastOk(r.message);CORB=null;PSEC="";await ouvrirFiche(+b.dataset.id)}catch(e){toastKo(e.message)}};
`;
