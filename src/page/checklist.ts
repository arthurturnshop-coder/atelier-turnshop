export const CHECKLIST = `// ---------- Checklist des modifications (admin) : les plus récentes en BAS ----------
var CKL=null,CKB=false,CKF="tout";
function ckCharge(force){if(force)CKL=null;if(CKL===null&&!CKB){CKB=true;api("/checklist").then(function(d){CKL=d.items;CKB=false;if(TAB==="check")render()}).catch(function(e){CKL={err:e.message};CKB=false;if(TAB==="check")render()})}}
function vCheck(){
  if(ROLE!=="admin"){app.innerHTML="<div class='card'>Réservé à l'administrateur.</div>";return}
  ckCharge();
  if(!CKL){app.innerHTML="<div class='card'>Chargement…</div>";return}
  if(CKL.err){app.innerHTML="<div class='card'>"+esc(CKL.err)+"</div>";return}
  var n=CKL.filter(function(x){return x.verif}).length;
  var h="<div class='caisse'><h3>✅ Checklist des modifications</h3><div class='muted'>"+n+" vérifiées sur "+CKL.length+" · les plus récentes sont en bas.</div>"
    +"<div class='actions'><button class='"+(CKF==="tout"?"":"sec")+"' data-act='ckFiltre' data-f='tout'>Tout</button><button class='"+(CKF==="reste"?"":"sec")+"' data-act='ckFiltre' data-f='reste'>À vérifier</button></div>";
  CKL.forEach(function(x){if(CKF==="reste"&&x.verif)return;
    h+="<div class='card' style='"+(x.verif?"opacity:.6;":"")+"'><label style='display:flex;gap:10px;align-items:flex-start;cursor:pointer'><input type='checkbox' style='width:22px;height:22px;margin:2px 0 0' "+(x.verif?"checked ":"")+"data-act='ckCoche' data-id='"+x.id+"'><span><b>"+esc(x.titre)+"</b> <span class='muted'>("+esc(x.date.split("-").reverse().join("/"))+")</span><br><span class='tag'>📍 "+esc(x.ou)+"</span><br><span class='muted'>"+esc(x.detail)+"</span>"+(x.verif?"<br><span class='muted'>✔ vérifié"+(x.par?" par "+esc(x.par):"")+"</span>":"")+"</span></label></div>"});
  app.innerHTML=h+"</div>"}
ACTS.ckFiltre=function(b){CKF=b.dataset.f;render()};
document.addEventListener("change",function(e){var t=e.target;if(!t||!t.dataset||t.dataset.act!=="ckCoche")return;api("/checklist/verifier",{id:t.dataset.id,v:t.checked}).then(function(){ckCharge(true);render()}).catch(function(er){alert(er.message);t.checked=!t.checked})});
`;
