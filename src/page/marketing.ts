export const MARKETING = `// ---------- Marketing : offres en cours, calendrier, idées com et marketing ----------
var MKT=null,MKTB=false,MKTMSG="",OFP=false,OFD=null;
var MKM="",MKF="tous",MKS="nouvelle",MKFMT="post",MKP=null;
var MKTY=[["post","Post / Réel","#2e6b45","#e3f0e7","Photo, carrousel, réel"],["stories","Stories","#b4235a","#fce8f0","Éphémère, coulisses"],["video","Vidéo longue","#1d4f91","#eaf1fb","YouTube, tuto complet"],["offre","Offre / Promo","#c2410c","#fff1e8","En boutique ou en ligne"]];
var MKCAN=["Instagram","TikTok","Facebook","Google","Site","Vitrine"];
var MKTST={nouvelle:"Nouvelles",retenue:"Retenues",faite:"Faites"};
var MKMOIS=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
function mkTy(k){return MKTY.filter(function(t){return t[0]===k})[0]||[k,k==="event"?"Évènement":"Idée","#6b6b66","#f0f0ec",""]}
function mktResp(){return ROLE==="admin"||ROLE==="responsable"}
function mkAuj(){var d=new Date(Date.now()-new Date().getTimezoneOffset()*60000);return d.toISOString().slice(0,10)}
function mktCharge(){if(!MKM)MKM=mkAuj().slice(0,7);if(MKT===null&&!MKTB){MKTB=true;api("/marketing?mois="+MKM).then(function(d){MKT=d;MKTB=false;if(TAB==="mkt")render()}).catch(function(e){MKT={idees:[],planning:[],avantages:[],offres:[],err:e.message};MKTB=false;if(TAB==="mkt")render()})}}
function mktJour(s){if(!s)return"";var p=s.split("-");return p[2]+"/"+p[1]}
function mktPeriode(p){return p.dateFin&&p.dateFin!==p.date?"du "+mktJour(p.date)+" au "+mktJour(p.dateFin):mktJour(p.date)}
function mkFin(f){if(!f)return["Permanente","ok"];var n=Math.round((Date.parse(f)-Date.parse(mkAuj()))/86400000);return n<=0?["Dernier jour","mid"]:n===1?["Finit demain","mid"]:n<=7?["Finit dans "+n+" jours","mid"]:["Jusqu'au "+mktJour(f),"ok"]}
function mkOffres(d){
  var L=(d.avantages||[]).map(function(x){return{t:x.titre,av:x.avantage,r:x.regles.join(" · "),fin:x.fin}})
    .concat((d.offres||[]).map(function(x){var m=/(-\\s?\\d+[.,]?\\d*\\s?(%|€))/.exec(x.titre+" "+(x.note||""));return{t:x.titre,av:m?m[1].replace(/\\s/g,""):"Offre",r:(x.note?x.note.split(String.fromCharCode(10))[0]+" · ":"")+mktPeriode(x),fin:x.dateFin||x.date}}));
  if(!L.length)return"<div class='card muted mkvide'>Aucune offre en cours."+(mktResp()?" Ajoute une « Offre / Promo » au calendrier : elle apparaîtra ici pendant ses dates.":"")+"</div>";
  return"<div class='mkoffs'>"+L.map(function(o){var f=mkFin(o.fin);return"<article class='card mkoff'><span class='mkav'>"+esc(o.av)+"</span><div><div class='mkoh'><b>"+esc(o.t)+"</b><span class='mkfin "+f[1]+"'>"+esc(f[0])+"</span></div><div class='muted'>"+esc(o.r)+"</div></div></article>"}).join("")+"</div>"}
function mkCal(){
  var y=+MKM.slice(0,4),m=+MKM.slice(5,7),n=new Date(y,m,0).getDate(),dw=(new Date(y,m-1,1).getDay()+6)%7,auj=mkAuj();
  var P=(MKT.planning||[]).filter(function(p){return MKF==="tous"||p.type===MKF});
  var h="<div class='mkcal'>"+["Lun","Mar","Mer","Jeu","Ven","Sam","Dim"].map(function(x){return"<div class='mkdw'>"+x+"</div>"}).join("");
  var tot=Math.ceil((dw+n)/7)*7;
  for(var k=0;k<tot;k++){var d=k-dw+1,inM=d>=1&&d<=n;
    if(!inM){h+="<div class='mkc out'></div>";continue}
    var iso=MKM+"-"+("0"+d).slice(-2);
    h+="<div class='mkc'"+(mktResp()?" data-act='mkNouv' data-d='"+iso+"'":"")+"><span class='mkn"+(iso===auj?" auj":"")+"'>"+d+"</span>";
    P.forEach(function(p){var f=p.dateFin||p.date;if(iso<p.date||iso>f)return;var t=mkTy(p.type),deb=iso===p.date||k%7===0||d===1;
      h+="<button type='button' class='mkev' style='background:"+t[2]+"' data-act='mkOuvre' data-id='"+p.id+"' title='"+esc(t[1]+" : "+p.titre+(p.canal?" · "+p.canal:""))+"'>"+(deb?esc(p.titre):"&nbsp;")+"</button>"});
    h+="</div>"}
  return h+"</div>"}
function vMarketing(){
  mktCharge();
  if(!MKT){app.innerHTML="<div class='mkv'><div class='card'>Chargement…</div></div>";return}
  var y=+MKM.slice(0,4),m=+MKM.slice(5,7);
  var h="<div class='mkv'><div class='mktop'><h2>Marketing</h2>"+(mktResp()?"<button class='mknew' data-act='mkNouv'>+ Ajouter au calendrier</button>":"")+"</div>"
    +(MKTMSG?"<div class='pmsg'>"+esc(MKTMSG)+"</div>":"")+(MKT.err?"<div class='pmsg'>"+esc(MKT.err)+"</div>":"");
  h+="<section><div class='mksh'><b>Offres en cours</b><span class='muted'>ce que voit l'équipe avec « Offre du moment »</span></div>"+mkOffres(MKT)+"</section>";
  h+="<div class='mkfil'><span class='muted'>Afficher</span>"+[["tous","Tous","#1c1c1a"]].concat(MKTY.map(function(t){return[t[0],t[1],t[2]]})).map(function(t){var on=MKF===t[0];return"<button class='mkchip"+(on?" on":"")+"' style='"+(on?"background:"+t[2]+"!important;border-color:"+t[2]+"!important":"")+"' data-act='mkFil' data-f='"+t[0]+"'>"+(t[0]!=="tous"?"<i style='background:"+(on?"#fff":t[2])+"'></i>":"")+t[1]+"</button>"}).join("")+"<span class='muted'>filtre le calendrier et les idées</span></div>";
  h+="<div class='mkgrid'><section class='card'><div class='mkch'><b>Calendrier</b><button class='sec' data-act='mkMois' data-d='-1' aria-label='Mois précédent'>←</button><span>"+MKMOIS[m-1].charAt(0).toUpperCase()+MKMOIS[m-1].slice(1)+" "+y+"</span><button class='sec' data-act='mkMois' data-d='1' aria-label='Mois suivant'>→</button>"+(MKM!==mkAuj().slice(0,7)?"<button class='link' data-act='mkMois' data-d='0'>Aujourd'hui</button>":"")+"</div>"+mkCal()+"</section>";
  // Idées
  var I=(MKT.idees||[]).filter(function(i){return MKF==="tous"||i.type===MKF});
  h+="<aside class='card mkid'><div><b>Idées com et marketing</b><div class='muted'>Post, stories, vidéo, offre… toute l'équipe peut en proposer</div></div>"
    +"<div class='mkin'><textarea id='mk-x' rows='2' placeholder='Ton idée : un réel, une story, une offre en boutique…'></textarea><div class='mkinb'><div class='mkfmts'>"+MKTY.map(function(t){var on=MKFMT===t[0];return"<button type='button' class='mkchip sm"+(on?" on":"")+"' style='"+(on?"background:"+t[2]+"!important;border-color:"+t[2]+"!important":"")+"' data-act='mkFmt' data-f='"+t[0]+"'>"+t[1]+"</button>"}).join("")+"</div><button data-act='mkIdee'>Proposer</button></div></div>"
    +"<div class='mkst'>"+Object.keys(MKTST).map(function(k){var nb=I.filter(function(i){return i.statut===k}).length;return"<button class='"+(MKS===k?"on":"")+"' data-act='mkSt' data-s='"+k+"'>"+MKTST[k]+" <i>"+nb+"</i></button>"}).join("")+"</div>";
  var V=I.filter(function(i){return i.statut===MKS});
  if(!V.length)h+="<div class='muted'>Rien ici pour l'instant.</div>";
  h+=V.map(function(i){var t=mkTy(i.type),a="";
    if(mktResp()){if(i.statut==="nouvelle")a+="<button class='sec' data-act='mkStatut' data-id='"+i.id+"' data-s='retenue'>Retenir</button><button class='sec mkko' data-act='mkStatut' data-id='"+i.id+"' data-s='refusee'>Écarter</button>";
      if(i.statut==="retenue")a+="<button data-act='mkPlanif' data-id='"+i.id+"'>Planifier</button><button class='sec' data-act='mkStatut' data-id='"+i.id+"' data-s='faite'>Faite</button>"}
    if(i.auteur===MKT.moi&&!mktResp()&&i.statut==="nouvelle")a+="<button class='link' data-act='mkIdeeDel' data-id='"+i.id+"'>Supprimer</button>";
    return"<article class='mkidc'><div class='mkidh'><span class='mktag' style='background:"+t[3]+";color:"+t[2]+"'>"+esc(t[1])+"</span><span class='muted'>"+esc(i.auteur)+(i.magasin?" · "+esc(i.magasin):"")+"</span></div><div class='mkidt'>"+esc(i.texte)+"</div>"+(a?"<div class='mkida'>"+a+"</div>":"")+"</article>"}).join("");
  h+="</aside></div></div>";
  app.innerHTML=h+mkPanneau()}
function mkPanneau(){
  if(!MKP)return"";var e=MKP;
  return"<div class='mkpo' data-act='mkFerme'></div><section class='mkpan' role='dialog' aria-label='"+(e.id?"Modifier":"Ajouter au calendrier")+"'><div class='mkph'><h3>"+(e.id?"Modifier":"Ajouter au calendrier")+"</h3><button class='link' data-act='mkFerme' aria-label='Fermer'>✕</button></div>"
   +"<div class='mkkinds'>"+MKTY.map(function(t){return"<button type='button' class='mkkind"+(e.type===t[0]?" on":"")+"' data-act='mkKind' data-k='"+t[0]+"'><i style='background:"+t[2]+"'></i><b>"+t[1]+"</b><span>"+t[4]+"</span></button>"}).join("")+"</div>"
   +"<label class='prlab'>Titre<input id='mp-ti' value='"+esc(e.titre)+"' placeholder='Ex : Offre Noël -20 % sur les pièces'></label>"
   +"<div class='mk2'><label class='prlab'>Du<input id='mp-d' type='date' value='"+esc(e.date)+"'></label><label class='prlab'>Au (facultatif)<input id='mp-f' type='date' value='"+esc(e.dateFin||"")+"'></label></div>"
   +"<div class='prlab'>Canal<div class='prchips'>"+MKCAN.map(function(c){return"<button type='button' class='prchip"+(e.canaux.indexOf(c)>=0?" on":"")+"' data-act='mkCan' data-c='"+c+"'>"+c+"</button>"}).join("")+"</div></div>"
   +"<label class='prlab'>Description<textarea id='mp-n' rows='5' placeholder='"+(e.type==="offre"?"L avantage et les règles (ex : -20 % sur les pièces, hors main-d œuvre)":"Le script, les idées de plans, le texte…")+"'>"+esc(e.note)+"</textarea></label>"
   +"<div class='mkpf'>"+(e.id?"<button class='sec mkko' data-act='mkPlDel' data-id='"+e.id+"'>Supprimer</button>":"")+"<button class='sec' data-act='mkFerme'>Annuler</button><button data-act='mkPlSave'>Enregistrer</button></div></section>"}
function mkLire(){if(!MKP)return;var g=function(id){var x=document.getElementById(id);return x?x.value:null};var t=g("mp-ti");if(t!==null)MKP.titre=t;var d=g("mp-d");if(d!==null)MKP.date=d;var f=g("mp-f");if(f!==null)MKP.dateFin=f;var n=g("mp-n");if(n!==null)MKP.note=n}
function mkRecharge(){MKT=null;render()}
ACTS.mkFil=function(b){MKF=b.dataset.f;render()};
ACTS.mkSt=function(b){MKS=b.dataset.s;render()};
ACTS.mkFmt=function(b){var x=document.getElementById("mk-x"),t=x?x.value:"";MKFMT=b.dataset.f;render();var y=document.getElementById("mk-x");if(y){y.value=t;y.focus()}};
ACTS.mkMois=function(b){var d=+b.dataset.d;if(!d)MKM=mkAuj().slice(0,7);else{var y=+MKM.slice(0,4),m=+MKM.slice(5,7)+d;if(m<1){m=12;y--}if(m>12){m=1;y++}MKM=y+"-"+("0"+m).slice(-2)}mkRecharge()};
ACTS.mkNouv=function(b){MKP={id:0,type:MKF!=="tous"?MKF:"post",titre:"",date:(b&&b.dataset&&b.dataset.d)||mkAuj(),dateFin:"",canaux:[],note:"",idee:0};render()};
ACTS.mkOuvre=function(b){var p=(MKT.planning||[]).filter(function(x){return x.id===+b.dataset.id})[0];if(!p)return;
  if(!mktResp()){alert(mkTy(p.type)[1]+" · "+mktPeriode(p)+(p.canal?" · "+p.canal:"")+String.fromCharCode(10)+p.titre+(p.note?String.fromCharCode(10,10)+p.note:""));return}
  MKP={id:p.id,type:p.type,titre:p.titre,date:p.date,dateFin:p.dateFin||"",canaux:String(p.canal||"").split(",").map(function(c){return c.trim()}).filter(Boolean),note:p.note||"",idee:0};render()};
ACTS.mkPlanif=function(b){var i=(MKT.idees||[]).filter(function(x){return x.id===+b.dataset.id})[0];if(!i)return;MKP={id:0,type:mkTy(i.type)[4]?i.type:"post",titre:i.texte.slice(0,160),date:mkAuj(),dateFin:"",canaux:[],note:"",idee:i.id};render()};
ACTS.mkFerme=function(){MKP=null;render()};
ACTS.mkKind=function(b){mkLire();MKP.type=b.dataset.k;render()};
ACTS.mkCan=function(b){mkLire();var c=b.dataset.c,a=MKP.canaux,i=a.indexOf(c);if(i>=0)a.splice(i,1);else a.push(c);render()};
ACTS.mkPlSave=async function(){mkLire();var e=MKP;try{await api("/marketing/planning",{id:e.id,type:e.type,titre:e.titre,date:e.date,dateFin:e.dateFin,canal:e.canaux.join(", "),note:e.note});
  if(e.idee)await api("/marketing/idee/statut",{id:e.idee,statut:"faite"}).catch(function(){});
  MKTMSG=e.id?"Modifié.":"Ajouté au calendrier.";MKP=null;if(e.date)MKM=e.date.slice(0,7);mkRecharge()}catch(x){alert(x.message)}};
ACTS.mkPlDel=function(b){if(!confirm("Supprimer « "+(MKP&&MKP.titre||"")+" » du calendrier ?"))return;api("/marketing/planning/supprimer",{id:+b.dataset.id}).then(function(){MKP=null;MKTMSG="Supprimé du calendrier.";mkRecharge()}).catch(function(e){alert(e.message)})};
ACTS.mkIdee=function(){var x=document.getElementById("mk-x");var t=x?x.value.trim():"";if(!t){if(x)x.focus();return}api("/marketing/idee",{texte:t,type:MKFMT}).then(function(){MKTMSG="Idée envoyée, merci !";MKS="nouvelle";mkRecharge()}).catch(function(e){alert(e.message)})};
ACTS.mkStatut=function(b){api("/marketing/idee/statut",{id:+b.dataset.id,statut:b.dataset.s}).then(mkRecharge).catch(function(e){alert(e.message)})};
ACTS.mkIdeeDel=function(b){if(!confirm("Supprimer cette idée ?"))return;api("/marketing/idee/supprimer",{id:+b.dataset.id}).then(mkRecharge).catch(function(e){alert(e.message)})};
// Pop-up « Offre du moment » (bouton de l'accueil et de la caisse)
function offreHtml(d){
  var a=d.avantages||[],o=d.offres||[];
  if(!a.length&&!o.length)return"<div class='muted'>Aucune offre en cours.</div>";
  return a.map(function(x){return"<div class='ofb'><b>"+esc(x.titre)+"</b> <span class='tag ok'>"+esc(x.avantage)+"</span><ul>"+x.regles.map(function(r){return"<li>"+esc(r)+"</li>"}).join("")+"</ul></div>"}).join("")
   +o.map(function(x){return"<div class='ofb'><b>"+esc(x.titre)+"</b> <span class='muted'>"+esc(mktPeriode(x))+"</span>"+(x.note?"<div style='white-space:pre-wrap'>"+esc(x.note)+"</div>":"")+"</div>"}).join("")}
function offrePopRender(){
  var o=document.getElementById("opop");
  if(!OFP){if(o)o.remove();return}
  if(!o){o=document.createElement("div");o.id="opop";o.className="cpop";document.body.appendChild(o)}
  o.innerHTML="<div class='cpbox' style='max-width:620px'><button class='cpx' data-act='offreFerme' title='Fermer'>✕</button><h3>🏷️ Offre du moment</h3>"+(OFD?offreHtml(OFD):"<div class='muted'>Chargement…</div>")+"</div>"}
`;
