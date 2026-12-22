export const REGLES = `// ---------- Réglages → Règles automatiques ----------
var RGL={d:null,busy:false,fam:"tous",open:"",q:"",msg:""};
var RGFAM=[["tous","Toutes","⚙️",""],["msg","Messages aux clients","✉️","SMS ou email envoyés tout seuls"],["tache","Tâches To do Mag","✅","créées toutes seules pour l'équipe"],["statut","Changements de statut","🔄","prises en charge et tickets SAV"],["nuit","En fond","🌙","la nuit ou en continu"]];
var RGCAN={sms:"SMS",email:"Email",both:"SMS + email",off:"Coupé"};
function rgLoad(){if(RGL.d===null&&!RGL.busy){RGL.busy=true;api("/regles").then(function(d){RGL.d=d;RGL.busy=false;render()}).catch(function(e){RGL.d={regles:[],historique:[]};RGL.msg=e.message;RGL.busy=false;render()})}}
function rgPeut(){return ROLE==="admin"||ROLE==="responsable"}
function rgLe(x){return x?new Date(x).toLocaleDateString("fr-FR")+" à "+new Date(x).toTimeString().slice(0,5):""}
function rgChips(r){var c=[];if(r.fam==="msg"||r.id==="cmd"||r.id==="garde")c.push(["Message au client","#1d4f91","#eaf1fb"]);if(r.fam==="tache"||r.id==="cmd"||r.id==="garde")c.push(["Tâche To do Mag","#8a5a00","#fff1db"]);if(r.fam==="statut")c.push(["Statut","#6d4ab8","#f0ebfa"]);if(r.fam==="nuit")c.push(["En fond","#55554f","#f0f0ec"]);
  if(r.canal&&r.canal!=="off")c.push([RGCAN[r.canal],"#1f4d31","#e3f0e7"]);
  var mod=(r.delais||[]).concat(r.textes||[]).some(function(x){return x.modifie});if(mod)c.push(["Modifiée","#c2410c","#fff1e8"]);
  return c.map(function(x){return"<span class='rgchip' style='color:"+x[1]+";background:"+x[2]+"'>"+x[0]+"</span>"}).join("")}
function rgDetail(r){var p=rgPeut(),h="<div class='rgdet'>";
  if(r.canal!==null&&r.canal!==undefined)h+="<div class='rgln'><span class='muted'>Envoi</span>"+(p?"<select id='rg-canal-"+r.brevo+"' data-act='rgCanal' data-q='"+r.brevo+"'>"+[["off","Coupé"],["email","Email"],["sms","SMS"],["both","SMS + email"]].map(function(o){return"<option value='"+o[0]+"'"+(r.canal===o[0]?" selected":"")+">"+o[1]+"</option>"}).join("")+"</select>":"<b>"+RGCAN[r.canal]+"</b>")+"<span class='muted'>Connexion et test d'envoi : <button class='link' data-act='parSec' data-s='brevo'>Connexion Brevo →</button></span></div>";
  if(r.section)h+="<div class='rgln'><span class='muted'>Réglage</span>"+(r.section[0]?"<button class='link' data-act='rgSec' data-s='"+r.section[0]+"'>Se règle dans « "+esc(r.section[1])+" » →</button>":"<b>"+esc(r.section[1])+"</b>")+"</div>";
  if((r.delais||[]).length){h+="<div class='rgdl'>"+r.delais.map(function(d){return"<label class='rgd'><span>"+esc(d.l)+"</span><span class='rgdi'><input id='rg-"+d.cle+"' value='"+esc(String(d.v).replace(".",","))+"' inputmode='decimal'"+(p?"":" disabled")+"><i>"+esc(d.u)+"</i>"+(p?"<button class='sec' data-act='rgSave' data-k='"+d.cle+"'>OK</button>":"")+"</span><em>"+(d.modifie?"Origine : "+esc(String(d.def).replace(".",","))+(p?" · <button class='link' data-act='rgDef' data-k='"+d.cle+"'>remettre</button>":""):"Valeur d'origine")+(d.dernier?" · modifié le "+rgLe(d.dernier.le)+(d.dernier.par?" par "+esc(d.dernier.par):""):"")+"</em></label>"}).join("")+"</div>"}
  (r.textes||[]).forEach(function(t){h+="<label class='prlab rgt'><span>Texte du message · "+esc(t.l)+(t.modifie?" <b class='rgchip' style='color:#c2410c;background:#fff1e8'>modifié</b>":"")+"</span><textarea id='rg-"+t.cle+"' rows='4'"+(p?"":" disabled")+">"+esc(t.v)+"</textarea></label>"
    +"<div class='muted'>Variables : "+t.vars.map(function(v){return"["+esc(v)+"]"}).join(" ")+" — remplacées pour chaque client."+(t.dernier?" · Modifié le "+rgLe(t.dernier.le)+(t.dernier.par?" par "+esc(t.dernier.par):""):"")+"</div>"
    +(p?"<div class='svfa'><button data-act='rgSave' data-k='"+t.cle+"'>Enregistrer le texte</button>"+(t.modifie?"<button class='sec' data-act='rgDef' data-k='"+t.cle+"'>Remettre le texte d'origine</button>":"")+"</div>":"")});
  if(r.info)h+="<div class='muted'>"+esc(r.info)+"</div>";
  if(!p&&((r.delais||[]).length||(r.textes||[]).length))h+="<div class='muted'>Seuls les responsables peuvent modifier les délais et les textes.</div>";
  return h+"</div>"}
function vRegles(){rgLoad();
  if(!RGL.d)return"<div class='card'>Chargement…</div>";
  var R=RGL.d.regles,q=RGL.q.toLowerCase(),L=R.filter(function(r){return !q||(r.nom+" "+r.quand+" "+r.fait+" "+(r.delais||[]).map(function(d){return d.v+" "+d.u}).join(" ")).toLowerCase().indexOf(q)>=0});
  var h="<div class='card rghead'><div class='rgh1'><div><h1>Règles automatiques</h1><div class='muted'>Tout ce que FS fait tout seul : messages aux clients, tâches dans la To do Mag, relances, changements de statut. Chaque règle dit <b>quand</b> elle se déclenche et <b>ce que FS fait</b>. L'interrupteur, l'envoi (SMS ou email), les délais et les textes se changent ici, en cliquant sur la règle. Les changements de statut et les tâches de fond font partie du fonctionnement de FS : ils n'ont pas d'interrupteur.</div></div>"
    +"<input id='rg-q' placeholder='Chercher une règle (ex : devis, garantie, 7 jours)…' value='"+esc(RGL.q)+"' autocomplete='off'></div>"
    +(RGL.msg?"<div class='pmsg'>"+esc(RGL.msg)+"</div>":"")
    +"<div class='rgfams'>"+RGFAM.map(function(f){var n=f[0]==="tous"?R.length:R.filter(function(r){return r.fam===f[0]}).length;return"<button class='card rgf"+(RGL.fam===f[0]?" on":"")+"' data-act='rgFam' data-f='"+f[0]+"'><span>"+f[2]+" "+f[1]+"</span><b>"+n+"</b></button>"}).join("")+"</div></div>";
  RGFAM.slice(1).forEach(function(f){if(RGL.fam!=="tous"&&RGL.fam!==f[0])return;var G=L.filter(function(r){return r.fam===f[0]});if(!G.length)return;
    h+="<section class='card rgg'><div class='rggh'><b>"+f[2]+" "+f[1]+"</b><span class='muted'>"+f[3]+"</span></div>"
      +G.map(function(r){var o=RGL.open===r.id;var sw=r.inter||(r.canal!==null&&r.canal!==undefined),on=r.canal!==null&&r.canal!==undefined?r.canal!=="off":r.on;return"<div class='rgr"+(o?" on":"")+(sw&&!on?" off":"")+"'><div class='rgrow' data-act='rgOpen' data-id='"+r.id+"'><span class='rgsw'>"+(sw?"<button class='rgswb"+(on?" on":"")+"' data-act='rgSw' data-id='"+r.id+"' role='switch' aria-checked='"+on+"' aria-label='Activer ou couper'"+(rgPeut()?"":" disabled")+"><i></i></button>":"")+"</span><span class='rgn'><b>"+esc(r.nom)+"</b><i>Quand : "+esc(r.quand)+"</i></span><span class='rgfait'>→ "+esc(r.fait)+"</span><span class='rgchips'>"+rgChips(r)+"</span><span class='rgchev'>"+(o?"▾":"▸")+"</span></div>"+(o?rgDetail(r):"")+"</div>"}).join("")+"</section>"});
  if(!L.length)h+="<div class='card muted'>Aucune règle trouvée.</div>";
  var H=RGL.d.historique||[];
  if(H.length)h+="<details class='card' data-acc='rg-hist'"+(ACCO["rg-hist"]?" open":"")+"><summary><b>Historique des changements</b></summary>"+H.map(function(x){return"<div class='svhist'><span>"+rgLe(x.le)+"</span><span><b>"+esc(x.nom)+"</b> : "+esc(String(x.avant||"").slice(0,80))+" → "+esc(String(x.apres||"").slice(0,80))+"</span><i>"+esc(x.par||"")+"</i></div>"}).join("")+"</details>";
  return h}
var PARQ="",PAPR=null;
function parMenu(POLES,SEC){var q=PARQ.toLowerCase();return"<aside class='card rgnav'><input id='par-q' placeholder='Chercher un réglage…' value='"+esc(PARQ)+"' autocomplete='off'><button class='rgnt"+(PSEC?"":" on")+"' data-act='parBack'>Réglages · accueil</button>"+POLES.map(function(P){var L=P[1].map(function(k){return SEC.filter(function(y){return y[0]===k})[0]}).filter(function(x){return x&&(!q||(x[1]+" "+x[2]).toLowerCase().indexOf(q)>=0)});if(!L.length)return"";return"<div class='rgnp'>"+P[0]+"</div>"+L.map(function(x){return"<button class='rgnl"+(PSEC===x[0]?" on":"")+"' data-act='parSec' data-s='"+x[0]+"'>"+x[1]+"</button>"}).join("")}).join("")+"</aside>"}
function parAccueil(POLES,SEC){if(PAPR===null){PAPR=undefined;api("/reglages/apercu").then(function(d){PAPR=d.etats||{};render()}).catch(function(){PAPR={};render()})}
  var E=PAPR||{},al=Object.keys(E).filter(function(k){return E[k]&&E[k][1]==="warn"});
  var h="<div class='card rghead'><div class='rgh1'><div><h1>Réglages</h1><div class='muted'>Choisis un réglage dans le menu. Ici, l'essentiel d'un coup d'œil : ce qui marche, ce qui demande ton attention.</div></div></div></div>";
  if(al.length)h+="<div class='card pacal'>🟠 <b>À regarder :</b> "+al.map(function(k){var x=SEC.filter(function(y){return y[0]===k})[0];return"<button class='link' data-act='parSec' data-s='"+k+"'>"+esc(x?x[1]:k)+" ("+esc(E[k][0])+")</button>"}).join(" · ")+"</div>";
  h+="<div class='pagrid'>"+POLES.map(function(P){return"<section class='card pacard'><div class='pah'>"+P[0]+"</div>"+P[1].map(function(k){var x=SEC.filter(function(y){return y[0]===k})[0];if(!x)return"";var e=E[k];return"<button class='parow' data-act='parSec' data-s='"+k+"'><span><b>"+x[1]+"</b><i>"+x[2]+"</i></span>"+(e&&e[0]?"<em class='"+(e[1]||"")+"'>"+esc(e[0])+"</em>":"")+"<span class='rgchev'>›</span></button>"}).join("")+"</section>"}).join("")+"</div>";
  return h}
function parPage(POLES,SEC,S){var main;
  if(!PSEC)main=parAccueil(POLES,SEC);
  else if(PSEC==="regles")main=vRegles();
  else{var x=SEC.filter(function(y){return y[0]===PSEC})[0];main="<div class='card rghead'><div class='rgh1'><div><h1>"+(x?x[1]:"")+"</h1><div class='muted'>"+(x?x[2]:"")+"</div></div></div></div><div class='parsec'>"+(S[PSEC]||"<div class='card'>Chargement…</div>")+"</div>"}
  return"<div class='rgwrap'>"+parMenu(POLES,SEC)+"<div class='rgmain'>"+main+"</div></div>"}
document.addEventListener("input",function(e){var t=e.target;if(t&&t.id==="par-q"){PARQ=t.value;var p=t.selectionStart;render();var n=document.getElementById("par-q");if(n){n.focus();try{n.setSelectionRange(p,p)}catch(x){}}}});
ACTS.rgSw=function(b){var id=b.dataset.id,r=RGL.d.regles.filter(function(x){return x.id===id})[0];if(!r)return;
  var msg=r.canal!==null&&r.canal!==undefined,on=msg?r.canal!=="off":r.on;
  if(on&&!confirm("Couper « "+r.nom+" » ? FS ne le fera plus tout seul tant que tu ne le rallumes pas."))return;
  var body=msg?{cle:"canal_"+r.brevo,valeur:on?"off":"email"}:{cle:"on_"+id,valeur:on?"0":"1"};
  api("/regles",body).then(function(d){toastOk(msg&&!on?"Activé par email : tu peux choisir SMS dans le détail.":d.message);RGL.d=null;PAPR=null;if(msg&&!on)RGL.open=id;render()}).catch(function(e){alert(e.message)})};
ACTS.rgCanal=function(b){if(b.tagName!=="SELECT")return};
document.addEventListener("change",function(e){var t=e.target;if(t&&t.id&&t.id.indexOf("rg-canal-")===0){api("/regles",{cle:"canal_"+t.dataset.q,valeur:t.value}).then(function(d){toastOk(d.message);RGL.d=null;PAPR=null;render()}).catch(function(x){alert(x.message)})}});
ACTS.rgTop=function(){window.scrollTo(0,0)};
ACTS.rgFam=function(b){RGL.fam=b.dataset.f;render()};
ACTS.rgOpen=function(b){RGL.open=RGL.open===b.dataset.id?"":b.dataset.id;render()};
ACTS.rgSec=function(b){PSEC=b.dataset.s;render();window.scrollTo(0,0)};
ACTS.rgSave=function(b){var k=b.dataset.k,e=document.getElementById("rg-"+k);if(!e)return;api("/regles",{cle:k,valeur:e.value}).then(function(d){toastOk(d.message);RGL.d=null;render()}).catch(function(x){alert(x.message)})};
ACTS.rgDef=function(b){if(!confirm("Remettre la valeur d'origine ?"))return;api("/regles",{cle:b.dataset.k,defaut:true}).then(function(d){toastOk(d.message);RGL.d=null;render()}).catch(function(x){alert(x.message)})};
document.addEventListener("input",function(e){var t=e.target;if(t&&t.id==="rg-q"){RGL.q=t.value;var p=t.selectionStart;render();var n=document.getElementById("rg-q");if(n){n.focus();try{n.setSelectionRange(p,p)}catch(x){}}}});
`;
