export const EQUIPE = `// ---------- Équipe : congés, arrêts maladie, heures ----------
var EQ=null,EQB=false,EQMSG="",EQQUI="",EQMOIS="";
function eqCharge(){if(EQ===null&&!EQB){EQB=true;api("/equipe?mois="+encodeURIComponent(EQMOIS)+"&qui="+encodeURIComponent(EQQUI)).then(function(d){EQ=d;EQMOIS=d.mois;EQQUI=d.qui;EQB=false;if(TAB==="equipe")render()}).catch(function(e){EQ={err:e.message,demandes:[],heures:[],totaux:[],membres:[],moi:"",resp:false,mois:"",qui:"",totalMinutes:0};EQB=false;if(TAB==="equipe")render()})}}
var EQTYPE={conge:"🏖 Congé",maladie:"🤒 Arrêt maladie",autre:"📝 Autre absence"};
var EQST={demande:"⏳ En attente",accepte:"✅ Accepté",refuse:"✖ Refusé",declare:"Déclaré"};
function eqUp(f,absId){return new Promise(function(ok,ko){if(!f){ok();return}if(f.size>4*1024*1024){ko(new Error("Fichier trop lourd (4 Mo maximum)."));return}var r=new FileReader();r.onload=function(){var s=String(r.result);api("/equipe/pj",{absenceId:absId,nom:f.name,mime:f.type||"application/pdf",data:s.slice(s.indexOf(",")+1)}).then(ok).catch(ko)};r.onerror=function(){ko(new Error("Lecture du fichier impossible."))};r.readAsDataURL(f)})}
function eqJ(s){if(!s)return"";var p=s.split("-");return p[2]+"/"+p[1]+"/"+p[0]}
function eqH(m){return Math.floor(m/60)+" h "+("0"+(m%60)).slice(-2)}
function eqPer(a){return a.debut===a.fin?"le "+eqJ(a.debut):"du "+eqJ(a.debut)+" au "+eqJ(a.fin)}
function vEquipe(){
  if(!(ACT&&ACT.code)){app.innerHTML="<div class='caisse'><h3>👥 Équipe</h3><div class='card'><div class='step'>🔒 Ton code personnel est nécessaire</div><div class='muted'>Les congés, arrêts et heures sont personnels.</div><button data-act='eqCode'>Taper mon code</button></div></div>";return}
  eqCharge();
  if(!EQ){app.innerHTML="<div class='caisse'><h3>👥 Équipe</h3><div class='muted'>Chargement…</div></div>";return}
  if(EQ.err){app.innerHTML="<div class='caisse'><h3>👥 Équipe</h3><div class='card'>"+esc(EQ.err)+"</div></div>";return}
  var today=new Date().toISOString().slice(0,10);
  var h="<div class='caisse'><h3>👥 Équipe</h3>"+(EQMSG?"<div class='tag ok'>"+esc(EQMSG)+"</div>":"");
  if(EQ.resp){
    var att=EQ.demandes.filter(function(a){return a.statut==="demande"});
    h+="<div class='card'><div class='step'>Demandes à traiter ("+att.length+")</div>"
      +(att.length?att.map(function(a){return"<div class='hrow' style='border-top:1px solid #d3dbd5;padding:6px 0'><div><b>"+esc(a.prenom)+"</b> · "+EQTYPE[a.type]+" "+eqPer(a)+(a.motif?"<div class='muted'>"+esc(a.motif)+"</div>":"")+"</div><div class='actions'><button data-act='eqDec' data-id='"+a.id+"' data-d='accepte'>Accepter</button><button class='sec' data-act='eqDec' data-id='"+a.id+"' data-d='refuse'>Refuser</button></div></div>"}).join(""):"<div class='muted'>Aucune demande en attente.</div>")+"</div>";
    h+="<div class='card'><div class='step'>Profil : qui ?</div><div class='actions' style='flex-wrap:wrap'>"+EQ.membres.map(function(m){return"<button class='"+(m===EQ.qui?"":"sec")+"' data-act='eqQui' data-q='"+esc(m)+"'>"+esc(m)+"</button>"}).join("")+"</div></div>";
  }
  h+="<div class='fiche2'><div>";
  h+="<div class='card'><div class='step'>Demander un congé / déclarer une absence</div>"
    +"<select id='eq-t'><option value='conge'>🏖 Congé</option><option value='maladie'>🤒 Arrêt maladie</option><option value='autre'>📝 Autre absence</option></select>"
    +"<div class='dl'><label>Du <input id='eq-d' type='date' value='"+today+"'></label> <label>Au <input id='eq-f' type='date' value='"+today+"'></label></div>"
    +"<input id='eq-m' placeholder='Précision (facultatif)'><div class='muted' style='margin-top:6px'>📎 Justificatif (arrêt de travail…) : PDF ou photo, 4 Mo max</div><input id='eq-pj' type='file' accept='application/pdf,image/*'><button data-act='eqDem'>Envoyer</button></div>";
  var mes=EQ.demandes.filter(function(a){return EQ.resp?a.prenom===EQ.qui:a.prenom===EQ.moi});
  h+="<div class='card'><div class='step'>Congés et absences"+(EQ.resp?" de "+esc(EQ.qui):"")+"</div>"
    +(mes.length?mes.map(function(a){return"<div class='hrow' style='border-top:1px solid #d3dbd5;padding:6px 0'><div>"+EQTYPE[a.type]+" "+eqPer(a)+" <span class='tag'>"+EQST[a.statut]+"</span>"+(a.motif?"<div class='muted'>"+esc(a.motif)+"</div>":"")+((a.pjs||[]).map(function(p){return"<div><button class='link' data-act='eqPjVoir' data-id='"+p.id+"'>📎 "+esc(p.nom)+"</button></div>"}).join(""))+(a.prenom===EQ.moi?"<label class='muted' style='display:block;margin-top:4px'>➕ Joindre un justificatif <input class='eq-pjr' type='file' accept='application/pdf,image/*' data-abs='"+a.id+"'></label>":"")+"</div>"+((a.prenom===EQ.moi&&(a.statut==="demande"||a.statut==="declare"))?"<button class='sec' style='min-height:0;padding:2px 8px;font-size:12px' data-act='eqDemDel' data-id='"+a.id+"'>Annuler</button>":"")+"</div>"}).join(""):"<div class='muted'>Rien pour l instant.</div>")+"</div>";
  h+="</div><div>";
  var monProfil=EQ.qui===EQ.moi;
  if(!EQ.sansHeures)h+="<div class='card'><div class='step'>⏱ Heures effectuées · "+esc(EQ.qui)+"</div>"
    +"<div class='actions'><input id='eq-mois' type='month' value='"+esc(EQ.mois)+"'></div>"
    +(monProfil?"<div class='dl'><label>Jour <input id='eq-hj' type='date' value='"+today+"'></label> <label>De <input id='eq-hd' type='time' value='09:00'></label> <label>À <input id='eq-hf' type='time' value='18:00'></label> <label>Pause (min) <input id='eq-hp' type='number' min='0' value='60' style='width:80px'></label></div><button data-act='eqHeures'>Ajouter mes heures</button>":"")
    +"<div class='step' style='margin-top:8px'>Total du mois : "+eqH(EQ.totalMinutes)+"</div>"
    +(EQ.heures.length?EQ.heures.map(function(x){return"<div class='hrow' style='border-top:1px solid #d3dbd5;padding:4px 0'><div>"+eqJ(x.jour)+" · "+esc(x.debut)+" → "+esc(x.fin)+(x.pause_min?" (pause "+x.pause_min+" min)":"")+" · <b>"+eqH(x.minutes)+"</b></div>"+((monProfil||EQ.resp)?"<button class='sec' style='min-height:0;padding:2px 8px;font-size:12px' data-act='eqHDel' data-id='"+x.id+"'>✕</button>":"")+"</div>"}).join(""):"<div class='muted'>Aucune heure ce mois-ci.</div>")+"</div>";
  if(EQ.resp&&EQ.totaux.length)h+="<div class='card'><div class='step'>Heures de toute l équipe · "+esc(EQ.mois)+"</div>"+EQ.totaux.map(function(t){return"<div class='hrow'><span>"+esc(t.prenom)+"</span><b>"+eqH(t.minutes)+"</b></div>"}).join("")+"</div>";
  return void(app.innerHTML=h+"</div></div></div>")}
`;
