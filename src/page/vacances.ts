export const VACANCES = `// ---------- Mode vacances ----------
var VAC=null,VACT=0,VACD=null,VACBUSY=false;
// Temps de vacances écoulé depuis une date : les compteurs « depuis N jours » ne le comptent pas.
function vacGel(ms){if(!VAC)return 0;var n=Date.now();return VAC.periodes.reduce(function(s,p){return s+Math.max(0,Math.min(p.f,n)-Math.max(p.d,ms))},0)}
function vacDepuis(iso){var t=new Date(iso).getTime();return Date.now()-t-vacGel(t)}
function vacBandeau(){var b=document.getElementById("vacbandeau");if(!VAC||!VAC.actif||!VAC.periode){if(b)b.remove();return}
  if(!b){b=document.createElement("div");b.id="vacbandeau";b.style.cssText="background:#1d4f91;color:#fff;text-align:center;padding:6px 10px;font-weight:600;font-size:13px";var h=document.querySelector("header");h.parentNode.insertBefore(b,h.nextSibling)}
  b.textContent="🏖 Mode vacances · retour "+VAC.periode.repriseTxt+" · délais gelés"}
function vacCharge(){if(!TOK&&!PW)return;VACT=Date.now();api("/vacances").then(function(d){var av=VAC;VAC=d;vacBandeau();if(!av&&d.periodes.length)render()}).catch(function(){})}
setInterval(function(){if((TOK||PW)&&Date.now()-VACT>(VAC?5*60000:3000))vacCharge()},2000);
function vacDetail(){if(VACBUSY)return;VACBUSY=true;api("/vacances?detail=1").then(function(d){VACD=d;VAC=d;VACBUSY=false;vacBandeau();render();if(d.envoi.encours)setTimeout(function(){VACD=null;if(PSEC==="vacances")render()},3000)}).catch(function(e){VACD={erreur:e.message};VACBUSY=false;render()})}
function vacParam(){if(PSEC!=="vacances"){VACD=null;return""}
  if(!VACD){vacDetail();return"<div class='card'>Chargement…</div>"}
  if(VACD.erreur)return"<div class='card'>"+esc(VACD.erreur)+"</div>";
  var p=VACD.periode,c=VACD.compte,e=VACD.envoi;
  var h="<div class='card'><div class='step'>1. Geler les délais</div><label class='prlab'><span>Début des vacances</span><input id='vac-debut' type='date' value='"+(p?p.debut:aujourdhui())+"'></label><label class='prlab'><span>Retour</span><input id='vac-reprise' type='date' value='"+(p?p.reprise:"2027-01-04")+"'></label><label class='prlab'><span>Message aux clients</span><textarea id='vac-msg' rows='4'>"+esc(p?p.message:VACD.defaut)+"</textarea></label><div class='muted'>[prénom] et [reprise] sont remplacés automatiquement.</div><div class='svfa'><button data-act='vacActiver'>"+(p?"Enregistrer":"Activer le mode vacances")+"</button>"+(p?"<button class='sec' data-act='vacFin'>Terminer maintenant</button>":"")+"</div></div>";
  if(!p)return h;
  h+="<div class='card'><div class='step'>2. Prévenir les clients</div><label class='prlab'><span>Qui</span><select id='vac-cible'><option value='encours'>Dossier ou commande en cours ("+c.encours.email+" emails, "+c.encours.sms+" SMS)</option><option value='tous'>Tous les clients ("+c.tous.email+" emails, "+c.tous.sms+" SMS)</option></select></label><label class='prlab'><span>Comment</span><select id='vac-canal'><option value='email'>Email</option><option value='sms'>SMS (payant)</option><option value='both'>SMS + email</option></select></label>"
    +"<div class='muted'>Déjà envoyés : "+VACD.dejaEnvoyes+(e.encours?" · envoi en cours "+e.fait+"/"+e.total:"")+(e.erreurs?" · "+e.erreurs+" échec(s), relance l'envoi pour réessayer":"")+"</div><div class='svfa'><button data-act='vacEnvoyer'"+(e.encours?" disabled":"")+">Envoyer le message</button></div></div>";
  return h}
function vacVal(i){return document.getElementById(i).value}
ACTS.vacActiver=function(){api("/vacances/activer",{debut:vacVal("vac-debut"),reprise:vacVal("vac-reprise"),message:vacVal("vac-msg")}).then(function(d){toastOk(d.message);VACD=null;render()}).catch(function(e){alert(e.message)})};
ACTS.vacFin=function(){if(!confirm("Terminer le mode vacances ? Les délais repartent."))return;api("/vacances/terminer",{}).then(function(d){toastOk(d.message);VACD=null;render()}).catch(function(e){alert(e.message)})};
ACTS.vacEnvoyer=function(){var ci=vacVal("vac-cible"),ca=vacVal("vac-canal"),n=VACD.compte[ci],t=ca==="email"?n.email+" email(s)":ca==="sms"?n.sms+" SMS":n.email+" email(s) et "+n.sms+" SMS";
  if(vacVal("vac-msg")!==VACD.periode.message||vacVal("vac-reprise")!==VACD.periode.reprise){alert("Enregistre d'abord tes modifications.");return}
  if(!confirm("Envoyer "+t+" maintenant ?\\n\\n"+VACD.periode.message.split("[reprise]").join(VACD.periode.repriseTxt)))return;
  api("/vacances/envoyer",{cible:ci,canal:ca}).then(function(d){toastOk(d.message);VACD=null;render()}).catch(function(e){alert(e.message)})};
`;
