export const PROCESS = `// ---------- Process : procédures, bible du réparateur, documents, messages types, mots de passe ----------
var PRC={pages:null,tab:"proc",sel:0,q:"",marque:"",ed:null,msg:"",chk:{},copie:0};
var PRTABS=[["proc","Procédures"],["tuto","Bible du réparateur"],["doc","Documents"],["sms","Messages types"],["cof","Mots de passe"]];
var PRMARQ=["Xiaomi","Ninebot","Dualtron","Vsett","Kaabo"];
var PRTY={h:["T","Titre de section","Nouveau titre"],chk:["✓","Case à cocher","Nouvelle case à cocher"],num:["1.","Étape numérotée","Nouvelle étape"],li:["•","Puce","Nouveau point"],txt:["¶","Texte","Nouveau texte"],rq:["!","Remarque importante","Nouvelle remarque"]};
var PRVAR=["[prénom]","[trottinette]","[boutique]","[n° devis]","[heure]"];
function prcCharge(){api("/process").then(function(d){PRC.pages=d;if(TAB==="process")render()}).catch(function(e){PRC.pages=[];PRC.msg=e.message;if(TAB==="process")render()})}
function prcPeut(){return ROLE==="admin"||ROLE==="responsable"||!ROLE}
function prcNomTab(k){var t=PRTABS.filter(function(x){return x[0]===k})[0];return t?t[1]:""}
function prcDe(k){return(PRC.pages||[]).filter(function(p){return(p.type||"proc")===k})}
function prcCats(k){var c=[];prcDe(k).forEach(function(p){if(p.categorie&&c.indexOf(p.categorie)<0)c.push(p.categorie)});return c}
// Texte enregistré -> lignes typées (même format qu'avant : « # », « - [ ] », « 1. », « - », « ! »)
function prcBlocs(t){var nl=String.fromCharCode(10),out=[];
  String(t||"").split(nl).forEach(function(l){var m;
    if((m=/^# (.*)$/.exec(l)))out.push({k:"h",t:m[1]});
    else if((m=/^- \\[[ xX]?\\] (.*)$/.exec(l)))out.push({k:"chk",t:m[1]});
    else if((m=/^\\d+[.)] (.*)$/.exec(l)))out.push({k:"num",t:m[1]});
    else if((m=/^[-•] (.*)$/.exec(l)))out.push({k:"li",t:m[1]});
    else if((m=/^! (.*)$/.exec(l)))out.push({k:"rq",t:m[1]});
    else if(l.trim())out.push({k:"txt",t:l})});
  return out}
function prcTexteDe(bl){var n=0,nl=String.fromCharCode(10);return bl.filter(function(b){return String(b.t||"").trim()}).map(function(b){if(b.k==="num")n++;else if(b.k==="h")n=0;var t=String(b.t).trim();return b.k==="h"?"# "+t:b.k==="chk"?"- [ ] "+t:b.k==="num"?n+". "+t:b.k==="li"?"- "+t:b.k==="rq"?"! "+t:t}).join(nl)}
function prcRendu(bl,id){var n=0,h="";
  bl.forEach(function(b,j){var t=esc(b.t||"");if(id==null&&!String(b.t||"").trim())return;
    if(b.k==="num")n++;else if(b.k==="h")n=0;
    if(b.k==="h")h+="<h3 class='prh'>"+t+"</h3>";
    else if(b.k==="chk"){var ok=id!=null&&PRC.chk[id]&&PRC.chk[id][j];h+="<button type='button' class='prchk"+(ok?" on":"")+"'"+(id!=null?" data-act='prcCoche' data-id='"+id+"' data-j='"+j+"'":"")+"><span class='prbox'>"+(ok?"✓":"")+"</span><span>"+t+"</span></button>"}
    else if(b.k==="num")h+="<div class='prnum'><span>"+n+"</span><div>"+t+"</div></div>";
    else if(b.k==="li")h+="<div class='prli'><span></span><div>"+t+"</div></div>";
    else if(b.k==="rq")h+="<div class='prrq'>"+t+"</div>";
    else h+="<div class='prtx'>"+t+"</div>"});
  return h}
function prcUrl(u){u=String(u||"").trim();return/^https?:\\/\\//i.test(u)?u:""}
function prcTabsHtml(){
  var h="<div class='prtop'><h2>Process</h2><div class='prtabs'>"+PRTABS.map(function(t){var n=t[0]==="cof"?"":prcDe(t[0]).length;return"<button class='"+(PRC.tab===t[0]?"on":"")+"' data-act='prcTab' data-t='"+t[0]+"'>"+t[1]+(n!==""?" <i>"+n+"</i>":"")+"</button>"}).join("")+"</div>";
  if(PRC.tab!=="cof"&&prcPeut())h+="<button class='prnew' data-act='prcNew'>+ Ajouter</button>";
  return h+"</div>"+(PRC.msg?"<div class='pmsg'>"+esc(PRC.msg)+"</div>":"")}
function prcLecture(p,retour){
  var m=p.meta||{},bl=prcBlocs(p.contenu),nc=0,nd=0;
  bl.forEach(function(b,j){if(b.k==="chk"){nc++;if(PRC.chk[p.id]&&PRC.chk[p.id][j])nd++}});
  var h="<article class='card prread'>"+(retour?"<button class='link prback' data-act='prcBack'>‹ "+esc(prcNomTab(p.type||"proc"))+"</button>":"")
    +"<div class='prhead'><div><span class='prcat'>"+esc(p.categorie||"")+"</span><h1>"+esc(p.titre)+"</h1>"
    +"<div class='muted'>Mis à jour le "+esc(dateLongue(p.majLe))+(p.majPar&&p.majPar!=="Départ"?" par "+esc(p.majPar):"")+"</div></div>"
    +"<div class='practs'><button class='sec' data-act='prcPrint'>Imprimer</button>"+(prcPeut()?"<button class='sec' data-act='prcEdit' data-id='"+p.id+"'>Modifier</button>":"")+"</div></div>";
  if(p.type==="tuto"){var tg=[];if(m.modeles)tg.push(esc(m.modeles));if(m.duree)tg.push("⏱ "+esc(m.duree));if(m.niveau)tg.push(esc(m.niveau));
    h+="<div class='prmeta'>"+tg.map(function(x){return"<span>"+x+"</span>"}).join("")+(m.outils?"<div class='muted'>Outils : "+esc(m.outils)+"</div>":"")+(prcUrl(m.video)?"<a class='prvid' href='"+esc(prcUrl(m.video))+"' target='_blank' rel='noopener'>▶ Voir la vidéo</a>":"")+"</div>"}
  if(nc)h+="<div class='prprog'><div><b style='width:"+Math.round(nd/nc*100)+"%'></b></div><span>"+nd+" / "+nc+"</span><button class='link' data-act='prcDecoche' data-id='"+p.id+"'>Tout décocher</button></div>";
  h+="<div class='prbody'>"+(prcRendu(bl,p.id)||"<div class='muted'>Rien d'écrit pour l'instant.</div>")+"</div>";
  h+="<div class='prpjs'><span class='muted'>Pièces jointes</span>"+((p.pjs||[]).length?p.pjs.map(function(f){return"<button class='prpj' data-act='prcPjVoir' data-id='"+f.id+"'>📎 "+esc(f.nom)+"</button>"}).join(""):"<span class='muted'>Aucune</span>")+"</div>";
  return h+"</article>"}
function vProcess(){
  if(!PRC.pages){prcCharge();app.innerHTML="<div class='prv'><div class='card'>Chargement…</div></div>";return}
  if(PRC.ed){prcEditeur();return}
  var h="<div class='prv'>"+prcTabsHtml(),T=PRC.tab;
  if(T==="cof"){app.innerHTML=h+"<div class='prcof'>"+coffreHtml()+"</div></div>";return}
  var L=prcDe(T),q=PRC.q.toLowerCase();
  if(q)L=L.filter(function(p){return(p.titre+" "+p.categorie+" "+p.contenu+" "+JSON.stringify(p.meta||{})).toLowerCase().indexOf(q)>=0});
  var srch="<label class='prq'><input id='prc-q' placeholder='Chercher dans "+(T==="proc"?"les procédures":T==="tuto"?"la bible":T==="doc"?"les documents":"les messages")+"' value='"+esc(PRC.q)+"' autocomplete='off'></label>";
  if(T==="proc"){
    var sel=L.filter(function(p){return p.id===PRC.sel})[0]||L[0];
    h+="<div class='prgrid'><aside class='card prside'>"+srch;
    prcCats("proc").forEach(function(c){var it=L.filter(function(p){return p.categorie===c});if(!it.length)return;
      h+="<div class='prgc'>"+esc(c)+"</div>"+it.map(function(p){var bl=prcBlocs(p.contenu),nc=bl.filter(function(b){return b.k==="chk"}).length,ns=bl.filter(function(b){return b.k==="num"}).length;return"<button class='prrow"+(sel&&sel.id===p.id?" on":"")+"' data-act='prcOpen' data-id='"+p.id+"'><span>"+esc(p.titre)+"</span><i>"+(nc?nc+" cases":ns?ns+" étapes":"")+"</i></button>"}).join("")});
    if(!L.length)h+="<div class='muted' style='padding:10px'>Aucune procédure trouvée.</div>";
    h+="</aside>"+(sel?prcLecture(sel,false):"<div class='card muted'>Choisis une procédure à gauche.</div>")+"</div>"}
  else if(T==="tuto"){
    var sel2=L.filter(function(p){return p.id===PRC.sel})[0];
    if(sel2){app.innerHTML=h+prcLecture(sel2,true)+"</div>";return}
    var mq=PRMARQ.slice();prcCats("tuto").forEach(function(c){if(mq.indexOf(c)<0)mq.push(c)});
    h+="<div class='prbar'>"+srch+["","Toutes marques"].slice(1).concat(mq).map(function(c,i){var k=i?c:"";return"<button class='prchip"+(PRC.marque===k?" on":"")+"' data-act='prcMarque' data-m='"+esc(k)+"'>"+esc(c)+"</button>"}).join("")+"</div>";
    var V=L.filter(function(p){return!PRC.marque||p.categorie===PRC.marque});
    if(!V.length)h+="<div class='card muted'>Aucun tuto pour l'instant."+(prcPeut()?" Clique sur « + Ajouter » pour écrire le premier.":"")+"</div>";
    h+="<div class='prtutos'>"+V.map(function(p){var m=p.meta||{},bl=prcBlocs(p.contenu),ns=bl.filter(function(b){return b.k==="num"||b.k==="chk"}).length,nv=m.niveau==="Expert"?"ko":m.niveau==="Moyen"?"mid":"ok";
      return"<button class='card prtuto' data-act='prcOpen' data-id='"+p.id+"'><div class='prtimg'>🔧"+(prcUrl(m.video)?"<em>▶ Vidéo</em>":"")+"</div><div class='prtin'><div class='muted'>"+esc(m.modeles||p.categorie||"")+"</div><b>"+esc(p.titre)+"</b><div class='prtags'>"+(m.duree?"<span>⏱ "+esc(m.duree)+"</span>":"")+(m.niveau?"<span class='"+nv+"'>"+esc(m.niveau)+"</span>":"")+(ns?"<span>"+ns+" étapes</span>":"")+"</div>"+(m.outils?"<div class='muted'>Outils : "+esc(m.outils)+"</div>":"")+"</div></button>"}).join("")+"</div>"}
  else if(T==="doc"){
    h+="<div class='prbar'>"+srch+"</div><div class='card prdocs'>";
    if(!L.length)h+="<div class='muted' style='padding:14px 18px'>Aucun document pour l'instant."+(prcPeut()?" Clique sur « + Ajouter » pour en mettre un.":"")+"</div>";
    h+=L.map(function(p){var f=(p.pjs||[])[0],ext=f?String(f.nom).split(".").pop().toUpperCase().slice(0,4):"—";
      return"<div class='prdoc'><span class='prext "+(ext==="PDF"?"pdf":/^DOC/.test(ext)?"doc":/^XLS/.test(ext)?"xls":"")+"'>"+esc(ext)+"</span><div><b>"+esc(p.titre)+"</b><div class='muted'>"+esc((p.meta||{}).description||p.categorie||"")+"</div></div>"
        +(f?"<button class='sec' data-act='prcPjVoir' data-id='"+f.id+"'>Télécharger</button>":"<span class='muted'>Pas de fichier</span>")+(prcPeut()?"<button class='link' data-act='prcEdit' data-id='"+p.id+"'>Modifier</button>":"")+"</div>"}).join("")+"</div>"}
  else{
    h+="<div class='prbar'>"+srch+"</div>";
    if(!L.length)h+="<div class='card muted'>Aucun message type pour l'instant.</div>";
    h+="<div class='prsms'>"+L.map(function(p){var t=String(p.contenu||"");return"<article class='card'><div class='prsh'><b>"+esc(p.titre)+"</b>"+(p.categorie?"<span>"+esc(p.categorie)+"</span>":"")+"</div><div class='prbul'>"+esc(t)+"</div><div class='prsf'><span class='muted'>"+t.length+" caractères · "+Math.max(1,Math.ceil(t.length/160))+" SMS</span>"+(prcPeut()?"<button class='link' data-act='prcEdit' data-id='"+p.id+"'>Modifier</button>":"")+"<button class='sec' data-act='prcCopie' data-id='"+p.id+"'>"+(PRC.copie===p.id?"✓ Copié":"Copier")+"</button></div></article>"}).join("")+"</div>";
    if(L.length)h+="<div class='muted'>Les mots entre crochets ([prénom], [trottinette]…) sont à remplacer avant d'envoyer.</div>"}
  app.innerHTML=h+"</div>"}
// ----- Ajouter / modifier -----
function prcEditeur(){
  var e=PRC.ed,k=e.type,nom=prcNomTab(k);
  var h="<div class='prv'><div class='prtop'><button class='link prback' data-act='prcCancel'>‹ "+esc(nom)+"</button><h2>"+(e.id?"Modifier dans « ":"Ajouter dans « ")+esc(nom)+" »</h2><div class='practs' style='margin-left:auto'>"+(e.id?"<button class='sec prdel' data-act='prcDel' data-id='"+e.id+"'>Supprimer</button>":"")+"<button class='sec' data-act='prcCancel'>Annuler</button><button data-act='prcSave'>Enregistrer</button></div></div>"
    +(PRC.msg?"<div class='pmsg'>"+esc(PRC.msg)+"</div>":"")+"<div class='prgrid prgride'><div class='prcol'>";
  h+="<section class='card'><div class='step'>Onglet</div><div class='prkinds'>"+[["proc","📘","Comment on fait en boutique"],["tuto","🔧","Pas à pas pour réparer un modèle"],["doc","📄","Modèle à imprimer ou à télécharger"],["sms","💬","SMS prêt à copier"]].map(function(x){return"<button type='button' class='prkind"+(k===x[0]?" on":"")+"' data-act='prcKind' data-k='"+x[0]+"'><span>"+x[1]+"</span><b>"+prcNomTab(x[0])+"</b><i>"+x[2]+"</i></button>"}).join("")+"</div></section>";
  h+="<section class='card'><label class='prlab'>Titre<input id='pe-t' class='prtitre' value='"+esc(e.titre)+"' placeholder='"+(k==="sms"?"Ex : Appel manqué":k==="tuto"?"Ex : Changer la chambre à air arrière":k==="doc"?"Ex : Certificat de cession":"Ex : Ouverture du magasin")+"'></label>";
  if(k==="proc"||k==="tuto"){var cs=k==="tuto"?PRMARQ.concat(["Toutes marques"]):[];prcCats(k).forEach(function(c){if(cs.indexOf(c)<0)cs.push(c)});if(e.categorie&&cs.indexOf(e.categorie)<0)cs.push(e.categorie);
    h+="<div class='prlab'>"+(k==="tuto"?"Marque":"Catégorie")+"<div class='prchips'>"+cs.map(function(c){return"<button type='button' class='prchip"+(e.categorie===c?" on":"")+"' data-act='prcCat' data-c='"+esc(c)+"'>"+esc(c)+"</button>"}).join("")+"<button type='button' class='prchip add' data-act='prcCatNew'>+ "+(k==="tuto"?"Nouvelle marque":"Nouvelle catégorie")+"</button></div></div>"}
  if(k==="tuto"){var m=e.meta;
    h+="<div class='prmf'><label class='prlab'>Modèles concernés<input id='pe-mo' value='"+esc(m.modeles||"")+"' placeholder='Ex : Xiaomi M365, M365 Pro'></label><label class='prlab'>Durée<input id='pe-du' value='"+esc(m.duree||"")+"' placeholder='Ex : 30 min'></label>"
      +"<div class='prlab'>Niveau<div class='dvmag'>"+["Facile","Moyen","Expert"].map(function(n){return"<button type='button' class='"+(m.niveau===n?"on":"")+"' data-act='prcNiv' data-n='"+n+"'>"+n+"</button>"}).join("")+"</div></div>"
      +"<label class='prlab pr2'>Outils<input id='pe-ou' value='"+esc(m.outils||"")+"' placeholder='Ex : démonte-pneu, clés de 8 et 10'></label><label class='prlab'>Lien vidéo (YouTube)<input id='pe-vi' value='"+esc(m.video||"")+"' placeholder='https://youtu.be/…'></label></div>"}
  if(k==="doc")h+="<label class='prlab'>Description<input id='pe-de' value='"+esc(e.meta.description||"")+"' placeholder='Ex : quand on rachète une trottinette à un particulier'></label>";
  h+="</section>";
  if(k==="proc"||k==="tuto"){
    var nu=0; // même numérotation que l'aperçu : elle repart à 1 après un titre de section
    h+="<section class='card'><div class='prsth'><div class='step'>Contenu</div><span class='muted'>"+e.blocs.length+" lignes</span></div><div class='prbl'>"+e.blocs.map(function(b,i){var ty=PRTY[b.k];if(b.k==="num")nu++;else if(b.k==="h")nu=0;return"<div class='prbli k-"+b.k+"'><span class='prico'>"+(b.k==="num"?nu+".":ty[0])+"</span><input class='pe-b' data-i='"+i+"' value='"+esc(b.t)+"' aria-label='"+ty[1]+"'><button type='button' class='prmv' data-act='prcMv' data-i='"+i+"' data-d='-1' aria-label='Monter'>↑</button><button type='button' class='prmv' data-act='prcMv' data-i='"+i+"' data-d='1' aria-label='Descendre'>↓</button><button type='button' class='prmv' data-act='prcBDel' data-i='"+i+"' aria-label='Supprimer la ligne'>✕</button></div>"}).join("")+"</div>"
      +"<div class='pradds'><span class='muted'>Ajouter</span>"+["h","chk","num","li","txt","rq"].map(function(t){return"<button type='button' class='sec' data-act='prcBAdd' data-k='"+t+"'><span class='prico k-"+t+"'>"+PRTY[t][0]+"</span>"+PRTY[t][1]+"</button>"}).join("")+"</div></section>"}
  if(k==="sms")h+="<section class='card'><div class='step'>Texte du message</div><textarea id='pe-x' rows='5'>"+esc(e.texte)+"</textarea><div class='pradds'><span class='muted'>Insérer</span>"+PRVAR.map(function(x){return"<button type='button' class='sec' data-act='prcVar' data-v='"+esc(x)+"'>"+esc(x)+"</button>"}).join("")+"<span class='muted' id='pe-n' style='margin-left:auto'></span></div></section>";
  if(k!=="sms")h+="<section class='card'><div class='step'>"+(k==="doc"?"Fichier du document":k==="tuto"?"Photos et pièces jointes":"Pièces jointes")+"</div>"+(e.pjs||[]).map(function(p){return"<div class='prpjl'><button class='link' data-act='prcPjVoir' data-id='"+p.id+"'>📎 "+esc(p.nom)+"</button><button class='link prdel' data-act='prcPjDel' data-id='"+p.id+"'>Retirer</button></div>"}).join("")
    +"<label class='prdrop'><input id='pr-f' type='file' multiple accept='application/pdf,image/*"+(k==="doc"?",.doc,.docx,.xls,.xlsx":"")+"'><span>Choisir des fichiers</span><i>"+(k==="doc"?"PDF, Word, Excel ou photo":"PDF ou photos")+", 4 Mo maximum chacun. Ajoutés quand tu cliques sur Enregistrer.</i></label></section>";
  h+="</div><aside class='card prprev'><div class='prsth'><span class='prpt'>Aperçu</span><span class='muted'>ce que verra l'équipe</span></div><div id='pe-prev'></div></aside></div></div>";
  app.innerHTML=h;prcApercu()}
function prcLire(){var e=PRC.ed;if(!e)return;var g=function(id){var x=document.getElementById(id);return x?x.value:null},t=g("pe-t");if(t!==null)e.titre=t;
  [["pe-mo","modeles"],["pe-du","duree"],["pe-ou","outils"],["pe-vi","video"],["pe-de","description"]].forEach(function(x){var y=g(x[0]);if(y!==null)e.meta[x[1]]=y});
  var s=g("pe-x");if(s!==null)e.texte=s;
  Array.prototype.forEach.call(document.querySelectorAll(".pe-b"),function(i){var b=e.blocs[+i.dataset.i];if(b)b.t=i.value})}
function prcApercu(){var e=PRC.ed,el=document.getElementById("pe-prev");if(!e||!el)return;
  var h="<span class='prcat'>"+esc(e.type==="tuto"?(e.categorie||"Marque"):e.type==="proc"?(e.categorie||"Catégorie"):prcNomTab(e.type))+"</span><h3 class='prpvt'>"+esc(e.titre||"Titre")+"</h3>";
  if(e.type==="sms"){h+="<div class='prbul'>"+esc(e.texte||"")+"</div>";var n=document.getElementById("pe-n");if(n)n.textContent=(e.texte||"").length+" caractères · "+Math.max(1,Math.ceil((e.texte||"").length/160))+" SMS"}
  else if(e.type==="doc")h+="<div class='muted'>"+esc(e.meta.description||"")+"</div>";
  else h+="<div class='prbody sm'>"+prcRendu(e.blocs,null)+"</div>";
  el.innerHTML=h}
document.addEventListener("input",function(e){var t=e.target;if(!t)return;
  if(t.id==="prc-q"){PRC.q=t.value;var p=t.selectionStart;vProcess();var n=document.getElementById("prc-q");if(n){n.focus();try{n.setSelectionRange(p,p)}catch(x){}}return}
  if(PRC.ed&&(t.id&&t.id.indexOf("pe-")===0||t.classList.contains("pe-b"))){prcLire();prcApercu()}});
document.addEventListener("change",function(e){var t=e.target;if(t&&t.id==="pr-f"){var s=t.parentNode.querySelector("span");if(s)s.textContent=t.files.length?t.files.length+" fichier(s) choisi(s) : "+Array.prototype.map.call(t.files,function(f){return f.name}).join(", "):"Choisir des fichiers"}});
function prcNouveau(k){return{id:0,type:k,titre:"",categorie:k==="tuto"?(PRC.marque||""):"",blocs:k==="proc"||k==="tuto"?[{k:k==="tuto"?"num":"chk",t:""}]:[],texte:"",meta:{},pjs:[]}}
ACTS.prcTab=function(b){PRC.tab=b.dataset.t;PRC.sel=0;PRC.q="";PRC.msg="";render()};
ACTS.prcOpen=function(b){PRC.sel=+b.dataset.id;PRC.msg="";render();window.scrollTo(0,0)};
ACTS.prcBack=function(){PRC.sel=0;render()};
ACTS.prcMarque=function(b){PRC.marque=b.dataset.m;render()};
ACTS.prcCoche=function(b){var id=b.dataset.id,j=b.dataset.j;PRC.chk[id]=PRC.chk[id]||{};PRC.chk[id][j]=!PRC.chk[id][j];render()};
ACTS.prcDecoche=function(b){PRC.chk[b.dataset.id]={};render()};
ACTS.prcPrint=function(){window.print()};
ACTS.prcCopie=function(b){var p=(PRC.pages||[]).filter(function(x){return x.id===+b.dataset.id})[0];if(!p)return;var ok=function(){PRC.copie=p.id;render();toastOk("Message copié.")};if(navigator.clipboard)navigator.clipboard.writeText(p.contenu||"").then(ok).catch(function(){alert("Copie impossible : sélectionne le texte à la main.")});else alert("Copie impossible : sélectionne le texte à la main.")};
ACTS.prcNew=function(){PRC.ed=prcNouveau(PRC.tab==="cof"?"proc":PRC.tab);PRC.msg="";render();window.scrollTo(0,0)};
ACTS.prcEdit=function(b){var p=PRC.pages.filter(function(x){return x.id===+b.dataset.id})[0];if(!p)return;var k=p.type||"proc";
  PRC.ed={id:p.id,type:k,titre:p.titre,categorie:p.categorie||"",blocs:k==="proc"||k==="tuto"?prcBlocs(p.contenu):[],texte:k==="sms"?p.contenu:"",contenuBrut:p.contenu,meta:JSON.parse(JSON.stringify(p.meta||{})),pjs:p.pjs||[]};PRC.msg="";render();window.scrollTo(0,0)};
ACTS.prcCancel=function(){PRC.ed=null;PRC.msg="";render()};
ACTS.prcKind=function(b){prcLire();var e=PRC.ed,k=b.dataset.k;if(k===e.type)return;
  if((k==="proc"||k==="tuto")&&!e.blocs.length)e.blocs=prcBlocs(e.texte||e.contenuBrut||"");if(k==="sms"&&!e.texte&&e.blocs.length)e.texte=prcTexteDe(e.blocs);
  if(!e.blocs.length&&(k==="proc"||k==="tuto"))e.blocs=[{k:"chk",t:""}];
  if(e.type==="tuto"||k==="tuto")e.categorie="";e.type=k;render()};
ACTS.prcCat=function(b){prcLire();PRC.ed.categorie=b.dataset.c;render()};
ACTS.prcCatNew=function(){prcLire();var c=prompt(PRC.ed.type==="tuto"?"Nom de la marque :":"Nom de la catégorie :");if(c&&c.trim()){PRC.ed.categorie=c.trim().slice(0,60);render()}};
ACTS.prcNiv=function(b){prcLire();PRC.ed.meta.niveau=PRC.ed.meta.niveau===b.dataset.n?"":b.dataset.n;render()};
ACTS.prcBAdd=function(b){prcLire();PRC.ed.blocs.push({k:b.dataset.k,t:""});render();var l=document.querySelectorAll(".pe-b");if(l.length)l[l.length-1].focus()};
ACTS.prcBDel=function(b){prcLire();PRC.ed.blocs.splice(+b.dataset.i,1);render()};
ACTS.prcMv=function(b){prcLire();var a=PRC.ed.blocs,i=+b.dataset.i,j=i+(+b.dataset.d);if(j<0||j>=a.length)return;var x=a[i];a[i]=a[j];a[j]=x;render()};
ACTS.prcVar=function(b){var x=document.getElementById("pe-x");if(!x)return;var s=x.selectionStart||x.value.length,v0=b.dataset.v;x.value=x.value.slice(0,s)+v0+x.value.slice(x.selectionEnd||s);x.focus();try{x.setSelectionRange(s+v0.length,s+v0.length)}catch(er){}prcLire();prcApercu()};
function prcUp(f,pid){return new Promise(function(ok,ko){if(f.size>4*1024*1024){ko(new Error("« "+f.name+" » trop lourd (4 Mo maximum)."));return}var r=new FileReader();r.onload=function(){var s=String(r.result);api("/process/pj",{pageId:pid,nom:f.name,mime:f.type||"",data:s.slice(s.indexOf(",")+1)}).then(ok).catch(ko)};r.onerror=function(){ko(new Error("Lecture du fichier impossible."))};r.readAsDataURL(f)})}
ACTS.prcSave=async function(){prcLire();var e=PRC.ed;
  var contenu=e.type==="sms"?String(e.texte||""):e.type==="doc"?(e.contenuBrut||""):prcTexteDe(e.blocs);
  try{var d=await api("/process/enregistrer",{id:e.id,type:e.type,titre:e.titre,categorie:e.categorie,contenu:contenu,meta:e.meta});
    var fi=document.getElementById("pr-f"),fs=fi&&fi.files?Array.prototype.slice.call(fi.files):[];var err="";for(var i=0;i<fs.length;i++){try{await prcUp(fs[i],d.id)}catch(e2){err=e2.message}}
    PRC.tab=e.type;PRC.ed=null;PRC.sel=d.id;PRC.pages=null;PRC.msg=err;render()}catch(x){PRC.msg=x.message;render()}};
ACTS.prcPjVoir=function(b){api("/process/pj/lire",{id:+b.dataset.id}).then(function(d){var bin=atob(d.data),u=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);var url=URL.createObjectURL(new Blob([u],{type:d.mime}));if(/pdf|image/.test(d.mime))window.open(url,"_blank");else{var a=document.createElement("a");a.href=url;a.download=d.nom||"document";document.body.appendChild(a);a.click();a.remove()}}).catch(function(e){alert(e.message)})};
ACTS.prcPjDel=function(b){if(!confirm("Retirer cette pièce jointe ?"))return;prcLire();api("/process/pj/supprimer",{id:+b.dataset.id}).then(function(){var id=+b.dataset.id,f=function(p){return p.id!==id};PRC.ed.pjs=(PRC.ed.pjs||[]).filter(f);(PRC.pages||[]).forEach(function(p){p.pjs=(p.pjs||[]).filter(f)});render()}).catch(function(e){PRC.msg=e.message;render()})};
ACTS.prcDel=function(b){if(!confirm("Supprimer définitivement « "+(PRC.ed&&PRC.ed.titre||"")+" » ?"))return;api("/process/supprimer",{id:+b.dataset.id}).then(function(){PRC.ed=null;PRC.sel=0;PRC.pages=null;render()}).catch(function(e){PRC.msg=e.message;render()})};
var CFR={cree:null,mdp:"",entrees:null,msg:"",ed:null,vu:{},t:0,b:false};
function coffreCharge(){if(CFR.cree===null&&!CFR.b){CFR.b=true;api("/coffre/etat").then(function(d){CFR.cree=!!d.cree;CFR.b=false;if(TAB==="process")render()}).catch(function(){CFR.cree=false;CFR.b=false})}}
function coffreVerrou(){clearTimeout(CFR.t);CFR.mdp="";CFR.entrees=null;CFR.ed=null;CFR.vu={};if(TAB==="process")render()}
function coffreArme(){clearTimeout(CFR.t);CFR.t=setTimeout(coffreVerrou,120000)}
function coffreHtml(){
  coffreCharge();
  var h="<div class='card' style='border-left-color:#8a6d00'><div class='step'>Mots de passe</div>"+(CFR.msg?"<div class='tag warn'>"+esc(CFR.msg)+"</div>":"");
  if(CFR.cree===null)return h+"<div class='muted'>Chargement…</div></div>";
  if(!CFR.cree){
    return h+(ROLE==="admin"?"<div class='muted'>Aucun coffre pour l instant. Choisis un mot de passe (6 caractères minimum) : il ne sera jamais enregistré et sert à chiffrer les comptes. <b>S il est perdu, les comptes sont perdus.</b></div><div class='dl'><input id='cf-n' type='password' autocomplete='new-password' placeholder='Mot de passe du coffre'><button data-act='cfCreer'>Créer le coffre</button></div>":"<div class='muted'>Le coffre n a pas encore été créé par un administrateur.</div>")+"</div>"}
  if(!CFR.entrees)return h+"<div class='muted'>Protégé par le mot de passe du coffre.</div><div class='dl'><input id='cf-m' type='password' autocomplete='off' placeholder='Mot de passe du coffre'><button data-act='cfOuvrir'>Ouvrir</button></div></div>";
  var e=CFR.ed,adm=ROLE==="admin";
  h+="<div class='muted'>Ouvert : se referme tout seul au bout de 2 minutes.</div><table class='devis' style='width:100%'><tr><th>Service</th><th>Identifiant</th><th>Mot de passe</th><th>Note</th><th></th></tr>"
   +CFR.entrees.map(function(x){var vu=CFR.vu[x.id];return"<tr><td><b>"+esc(x.service)+"</b></td><td>"+esc(x.identifiant)+"</td><td style='font-family:monospace'>"+(vu?esc(x.secret):"••••••••")+" <button class='sec' style='min-height:0;padding:1px 6px;font-size:12px' data-act='cfVoir' data-id='"+x.id+"'>"+(vu?"Cacher":"Voir")+"</button> <button class='sec' style='min-height:0;padding:1px 6px;font-size:12px' data-act='cfCopie' data-id='"+x.id+"'>Copier</button></td><td class='muted'>"+esc(x.note)+"</td><td>"+(adm?"<button class='sec' style='min-height:0;padding:1px 6px;font-size:12px' data-act='cfEdit' data-id='"+x.id+"'>Modifier</button> <button class='link' data-act='cfDel' data-id='"+x.id+"'>Suppr.</button>":"")+"</td></tr>"}).join("")+"</table>"
   +(CFR.entrees.length?"":"<div class='muted'>Aucun compte pour l instant.</div>");
  if(adm){e=e||{id:0,service:"",identifiant:"",secret:"",note:""};
    h+="<div class='step' style='margin-top:10px'>"+(e.id?"Modifier":"Ajouter un compte")+"</div><div class='dl'><input id='cf-s' placeholder='Service (Shopify, Brevo, TPE…)' value='"+esc(e.service)+"'><input id='cf-i' placeholder='Identifiant / e-mail' value='"+esc(e.identifiant)+"'></div><div class='dl'><input id='cf-p' placeholder='Mot de passe' value='"+esc(e.secret)+"' autocomplete='off'><input id='cf-o' placeholder='Note (facultatif)' value='"+esc(e.note)+"'></div><div class='actions'><button data-act='cfSave' data-id='"+e.id+"'>Enregistrer</button>"+(e.id?"<button class='sec' data-act='cfNew'>Annuler</button>":"")+"</div>"
     +"<div class='dl' style='margin-top:8px'><input id='cf-nv' type='password' autocomplete='new-password' placeholder='Nouveau mot de passe du coffre'><button class='sec' data-act='cfChange'>Changer le mot de passe du coffre</button></div>"}
  return h+"<div class='actions'><button class='sec' data-act='cfVerrou'>🔒 Verrouiller</button></div></div>"}
ACTS.cfCreer=function(){api("/coffre/creer",{mdp:v("cf-n")}).then(function(){CFR.cree=true;CFR.msg="Coffre créé. Ouvre-le avec ton mot de passe.";render()}).catch(function(e){CFR.msg=e.message;render()})};
ACTS.cfOuvrir=function(){var m=v("cf-m");api("/coffre/ouvrir",{mdp:m}).then(function(d){CFR.mdp=m;CFR.entrees=d.entrees;CFR.msg="";coffreArme();render()}).catch(function(e){CFR.msg=e.message;render()})};
ACTS.cfVerrou=function(){CFR.msg="";coffreVerrou()};
ACTS.cfVoir=function(b){CFR.vu[b.dataset.id]=!CFR.vu[b.dataset.id];coffreArme();render()};
ACTS.cfCopie=function(b){var x=(CFR.entrees||[]).filter(function(y){return y.id===+b.dataset.id})[0];if(x&&navigator.clipboard)navigator.clipboard.writeText(x.secret).then(function(){toastOk("Mot de passe copié.")});coffreArme()};
ACTS.cfEdit=function(b){CFR.ed=(CFR.entrees||[]).filter(function(y){return y.id===+b.dataset.id})[0]||null;coffreArme();render()};
ACTS.cfNew=function(){CFR.ed=null;render()};
ACTS.cfSave=function(b){api("/coffre/entree",{mdp:CFR.mdp,id:+b.dataset.id||0,service:v("cf-s"),identifiant:v("cf-i"),secret:v("cf-p"),note:v("cf-o")}).then(function(d){CFR.entrees=d.entrees;CFR.ed=null;CFR.msg="";coffreArme();render()}).catch(function(e){CFR.msg=e.message;render()})};
ACTS.cfDel=function(b){if(!confirm("Supprimer ce compte du coffre ?"))return;api("/coffre/supprimer",{mdp:CFR.mdp,id:+b.dataset.id}).then(function(d){CFR.entrees=d.entrees;coffreArme();render()}).catch(function(e){CFR.msg=e.message;render()})};
ACTS.cfChange=function(){api("/coffre/changer-mdp",{mdp:CFR.mdp,nouveau:v("cf-nv")}).then(function(){CFR.msg="Mot de passe du coffre changé : rouvre-le avec le nouveau.";coffreVerrou()}).catch(function(e){CFR.msg=e.message;render()})};
`;
