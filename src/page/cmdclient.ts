// Page « Nouvelle commande client » (Accueil) : client, produits (À commander / Remis maintenant), paiement.
export const cmdClientJs = `
var CMC=null;
function caXtra(act,i,cmd,del,rac){return"<div class='caxt'>"+(act?"<span class='cxseg cmcseg'><button type='button' class='"+(cmd?"on cmcrouge":"")+"' data-act='"+act+"' data-i='"+i+"' data-v='1'>À commander</button><button type='button' class='"+(cmd?"":"on")+"' data-act='"+act+"' data-i='"+i+"' data-v='0'>Remis maintenant</button></span>":"<span></span>")+(del?"<button class='link rouge' data-act='"+del+"' data-i='"+i+"'>Retirer</button>":"")+"</div>"}
function caQ(act,i,mid){return"<button type='button' data-act='"+act+"' data-i='"+i+"' data-d='-1'>−</button>"+mid+"<button type='button' data-act='"+act+"' data-i='"+i+"' data-d='1'>+</button>"}
function caLn(o){return"<div class='cxl2'><div class='cxln'><span class='cxlt'>"+o.name+"</span><span class='cxq'>"+o.q+"</span><b class='cxp'>"+o.tot+"</b></div><div class='cxsub'>"+o.sub+(o.rem||"")+"</div>"+(o.extra||"")+"</div>"}
function caRem(l,tAttr,vAttr,i,txt){return"<span class='cxrem'>Remise"+(txt||"")+" <select class='cxrt' "+tAttr+"='"+i+"'><option value='eur'"+(l.remT==="pct"?"":" selected")+">en €</option><option value='pct'"+(l.remT==="pct"?" selected":"")+">en %</option></select><input class='cxrm' "+vAttr+"='"+i+"' inputmode='decimal' value='"+esc(l.rem||l.remV||"")+"' placeholder='"+(l.remT==="pct"?"ex : 10":"ex : 5")+"'></span>"}
function caMoy(cur,act){return"<div class='cxseg cmcmoy'>"+[["carte","Carte"],["especes","Espèces"],["virement","Virement"]].map(function(x){return"<button type='button' class='"+(cur===x[0]?"on":"")+"' data-act='"+act+"' data-v='"+x[0]+"' data-m='"+x[0]+"'>"+x[1]+"</button>"}).join("")+"</div>"}

function cmcNew(){return{q:"",res:null,cli:null,nv:false,lns:[],pay:"tout",ac:"",moy:"carte",sms:true,autre:false,note:"",busy:false,msg:"",hl:"",hq:"1",hp:""}}
function cmcTot(){var t={cmd:0,nc:0,rem:0,nr:0};(CMC.lns||[]).forEach(function(l){var m=l.quantite*pxCents(l.prix);if(l.cmd){t.cmd+=m;t.nc++}else{t.rem+=m;t.nr++}});t.all=t.cmd+t.rem;return t}
function cmcLire(){if(!CMC)return;var e;if(e=document.getElementById("cmc-q"))CMC.q=e.value;if(e=document.getElementById("cmc-ac"))CMC.ac=e.value;if(e=document.getElementById("cmc-note"))CMC.note=e.value;if(e=document.getElementById("cmc-hl"))CMC.hl=e.value;if(e=document.getElementById("cmc-hq"))CMC.hq=e.value;if(e=document.getElementById("cmc-hp"))CMC.hp=e.value;
  (CMC.lns||[]).forEach(function(l,i){var p=document.getElementById("cmc-p"+i);if(p)l.prix=p.value})}
function cmcAdd(p){cmcLire();var st=(p.stock==null||p.stock==="")?null:Number(p.stock);var ex=CMC.lns.filter(function(l){return p.variantId&&l.variantId===p.variantId})[0];
  if(ex){ex.quantite++}else CMC.lns.push({libelle:p.libelle,quantite:1,prix:String(p.prix).replace(".",","),variantId:p.variantId||"",sku:p.sku||"",barcode:p.barcode||"",stock:st,cmd:st==null?true:st<=0});
  render();setTimeout(function(){var e=document.querySelector("[data-ps='cmc']");if(e)e.focus()},60)}
function vCmdCli(){
  var C=CMC,T=cmcTot(),h="<div class='cx'><div class='cxt'><button class='link cxback' data-act='cmcRetour'>‹ Accueil</button><h2>Nouvelle commande client</h2><span class='muted cxnote'>Pour un produit qu'on n'a pas en stock : on encaisse, on commande, on prévient le client</span></div>";
  if(C.msg)h+="<div class='pmsg'>"+esc(C.msg)+"</div>";
  var L="";
  C.lns.forEach(function(l,i){L+="<div class='cmcrow'><div class='cmcnm'><b>"+esc(l.libelle)+"</b><div class='cxsub'><input class='cxpu' id='cmc-p"+i+"' inputmode='decimal' value='"+esc(l.prix)+"' title='Prix à l unité : modifiable'> € / unité"+(l.barcode?" · EAN "+esc(l.barcode):(l.sku?" · sku "+esc(l.sku):""))+(l.stock==null?"":" · Stock : "+l.stock)+" · <button class='link rouge' data-act='cmcDel' data-i='"+i+"'>Retirer</button></div></div><span class='cxq'>"+caQ("cmcQ",i,"<b>"+l.quantite+"</b>")+"</span>"+caXtra("cmcSt",i,l.cmd,null)+"<b class='cxp'>"+eur(l.quantite*pxCents(l.prix))+"</b></div>"});
  h+="<div class='cxg'><div class='cxm'>";
  h+="<div class='cxs'>"+creSecH(1,"Client","obligatoire, pour le prévenir");
  if(C.cli)h+="<div class='cxcli'><div><b>"+esc(C.cli.name)+"</b><div class='muted'>"+esc(C.cli.phone||C.cli.telephone||"")+" "+esc(C.cli.email||"")+"</div></div><button class='link' data-act='cmcAutreCli'>Changer de client</button></div>";
  else{
    h+="<div class='cxseg'><button type='button' class='"+(C.nv?"":"on")+"' data-act='cmcNv' data-v='0'>Client existant</button><button type='button' class='"+(C.nv?"on":"")+"' data-act='cmcNv' data-v='1'>Nouveau client</button></div>";
    if(!C.nv){h+="<div class='cxrow'><input id='cmc-q' placeholder='Nom, scan carte fidélité, e-mail ou téléphone' value='"+esc(C.q)+"'><button class='sec' data-act='cmcChercher'>Chercher</button></div>";
      if(C.res)h+=C.res.length?C.res.map(function(c,i){return"<button class='sec hrow' data-act='cmcChoisir' data-i='"+i+"'><b>"+esc(c.name)+"</b> <span class='muted'>"+esc(c.phone||c.telephone||"")+" "+esc(c.email||"")+"</span></button>"}).join(""):"<div class='muted' style='margin-top:8px'>Aucun client trouvé : crée-le avec « Nouveau client ».</div>"}
    else h+="<div class='cx2'><input id='cmn-pn' placeholder='Prénom'><input id='cmn-nm' placeholder='Nom'><input id='cmn-tel' placeholder='Téléphone'><input id='cmn-em' placeholder='E-mail'></div>"}
  h+="</div><div class='cxs'>"+creSecH(2,"Produits")+prodBox("cmc")
    +"<div class='cxrow' style='margin-top:8px'><input id='cmc-hl' placeholder='Produit hors catalogue : libellé' value='"+esc(C.hl)+"'><input id='cmc-hq' class='cxqi' value='"+esc(C.hq)+"' inputmode='numeric' style='max-width:60px'><input id='cmc-hp' placeholder='Prix €' value='"+esc(C.hp)+"' inputmode='decimal' style='max-width:90px'><button class='sec' data-act='cmcHors'>Ajouter</button></div>";

  h+=(L?"<div class='cmcl'>"+L+"</div>":"<div class='muted' style='margin-top:8px'>Aucun produit : cherche-en un ci-dessus.</div>")+"<div class='muted' style='margin-top:8px;font-size:12px'>« Remis maintenant » : l'article est en stock, le client repart avec. Il est noté comme retiré.</div>";
  h+="</div><div class='cxs'>"+creSecH(3,"Suivi","facultatif")
    +"<label class='cxck'><input type='checkbox' id='cmc-sms'"+(C.sms?" checked":"")+"> Prévenir le client par SMS à l'arrivée</label> <label class='cxck'><input type='checkbox' id='cmc-autre'"+(C.autre?" checked":"")+"> Livrer dans l'autre magasin</label>"
    +"<textarea id='cmc-note' rows='2' placeholder='Note (ex : couleur, taille, délai annoncé au client)' style='margin-top:8px'>"+esc(C.note)+"</textarea></div></div>";
  var apay=C.pay==="tout"?T.all:(C.pay==="acompte"?Math.min(T.all,pxCents(C.ac)):0);
  h+="<div class='cxside'><div class='cxs'><div class='cxrh'>Paiement</div>"
    +"<div class='cxln'><span>À commander ("+T.nc+")</span><b>"+eur(T.cmd)+"</b></div><div class='cxln'><span>Remis maintenant ("+T.nr+")</span><b>"+eur(T.rem)+"</b></div>"
    +"<div class='cxtot'><span>Total</span><b>"+eur(T.all)+"</b></div>"
    +"<div class='caplab'>Le client paie</div><div class='cxseg'>"+[["tout","Tout"],["acompte","Un acompte"],["liv","À la livraison"]].map(function(x){return"<button type='button' class='"+(C.pay===x[0]?"on":"")+"' data-act='cmcPay' data-v='"+x[0]+"'>"+x[1]+"</button>"}).join("")+"</div>"
    +(C.pay==="acompte"?"<input id='cmc-ac' inputmode='decimal' placeholder='Montant de l acompte (€)' value='"+esc(C.ac)+"' style='margin-top:8px'>":"")
    +"<div class='cxln'><span>À encaisser maintenant</span><b class='cmcvert'>"+eur(apay)+"</b></div>"
    +(C.pay==="liv"?"":"<div class='cxseg cmcmoy'>"+[["carte","Carte"],["especes","Espèces"],["virement","Virement"]].map(function(x){return"<button type='button' class='"+(C.moy===x[0]?"on":"")+"' data-act='cmcMoy' data-v='"+x[0]+"'>"+x[1]+"</button>"}).join("")+"</div>")
    +"<button class='cxgo' data-act='cmcGo'"+(C.busy?" disabled":"")+">"+(C.pay==="liv"?"Passer la commande":"Encaisser et passer la commande")+"</button><div class='cxlinks'><button class='link' data-act='cmcRetour'>Annuler</button></div>"
    +"<div class='muted' style='margin-top:10px;font-size:12px'>Les articles « À commander » partent dans Commandes, rangés par fournisseur.</div></div></div></div></div>";
  app.innerHTML=h}
ACTS.dashCmd=function(){cReset();CREC=null;CPOP=false;CCMD=false;CDEV=false;CUR=null;TAB="accueil";CMC=cmcNew();render();setTimeout(function(){var e=document.getElementById("cmc-q");if(e)e.focus()},80)};
ACTS.dashDevis=function(){CMC=null;CUR=null;CPOP=false;CDEV=false;TAB="enc";ACTS.subEnc({dataset:{sub:"devis"}})};
ACTS.cmcRetour=function(){CMC=null;render()};
ACTS.cmcNv=function(b){cmcLire();CMC.nv=b.dataset.v==="1";render();if(CMC.nv)setTimeout(function(){var e=document.getElementById("cmn-pn");if(e)e.focus()},50)};
ACTS.cmcAutreCli=function(){cmcLire();CMC.cli=null;CMC.res=null;render()};
ACTS.cmcChercher=function(){cmcLire();if(!CMC.q)return;api("/search?q="+encodeURIComponent(CMC.q)).then(function(r){CMC.res=r;if(!r.length)CMC.nv=true;render()}).catch(function(e){CMC.msg=e.message;render()})};
ACTS.cmcChoisir=function(b){cmcLire();CMC.cli=CMC.res[+b.dataset.i];CMC.res=null;render()};
ACTS.cmcQ=function(b){cmcLire();var l=CMC.lns[+b.dataset.i];if(!l)return;l.quantite=Math.max(1,l.quantite+(+b.dataset.d));render()};
ACTS.cmcSt=function(b){cmcLire();var l=CMC.lns[+b.dataset.i];if(!l)return;l.cmd=b.dataset.v==="1";render()};
ACTS.cmcDel=function(b){cmcLire();CMC.lns.splice(+b.dataset.i,1);render()};
ACTS.cmcPay=function(b){cmcLire();CMC.pay=b.dataset.v;render()};
ACTS.cmcMoy=function(b){cmcLire();CMC.moy=b.dataset.v;render()};
ACTS.cmcHors=function(){cmcLire();var l=(CMC.hl||"").trim();if(!l){alert("Écris le libellé du produit.");return}var q=Math.max(1,parseInt(CMC.hq,10)||1);var p=CMC.hp||"0";CMC.lns.push({libelle:l,quantite:q,prix:p,variantId:"",sku:"",barcode:"",stock:null,cmd:true});CMC.hl="";CMC.hq="1";CMC.hp="";render()};
document.addEventListener("change",function(e){var t=e.target;if(!t||!CMC)return;if(t.id==="cmc-sms")CMC.sms=t.checked;if(t.id==="cmc-autre")CMC.autre=t.checked});
ACTS.cmcGo=async function(){
  if(!CMC||CMC.busy)return;cmcLire();var C=CMC,T=cmcTot();
  if(!C.lns.length){alert("Ajoute au moins un produit.");return}
  if(!T.nc){alert("Aucun article « À commander » : pour une vente de produits en stock, utilise la caisse.");return}
  var apay=C.pay==="tout"?T.all:(C.pay==="acompte"?Math.min(T.all,pxCents(C.ac)):0);
  if(C.pay==="acompte"&&apay<=0){alert("Saisis le montant de l'acompte.");return}
  C.busy=true;render();
  try{
    var cli=C.cli;
    if(!cli){
      if(!C.nv){throw new Error("Choisis d'abord le client (recherche ou scan de carte).")}
      var pn=v("cmn-pn"),nm=v("cmn-nm"),tel=v("cmn-tel"),em=v("cmn-em");
      if(!(pn||nm)||!(tel||em))throw new Error("Pour le nouveau client : un nom et un téléphone ou un e-mail.");
      var dg=String(tel).replace(/\\D/g,"");
      var dc=await api("/clients",{prenom:pn,nom:nm,telephone:(dg.length===10?dg:tel),email:em});
      cli={id:dc.id,name:(pn+" "+nm).trim(),phone:tel,email:em};C.cli=cli}
    cReset();CCLI=cli;
    PAN=C.lns.map(function(l){return{libelle:l.libelle,quantite:l.quantite,prix:l.prix,type:"piece",variantId:l.variantId,sku:l.sku,barcode:l.barcode,cmd:l.cmd}});
    CPAY={carte:"",especes:"",virement:"",bon_achat:""};
    if(apay>0)CPAY[C.moy]=String(apay/100).replace(".",",");
    window.CCZERO=apay<=0;
    window.CCNOTE=[C.note.trim(),C.sms?"Prévenir le client par SMS à l'arrivée":"Ne pas prévenir par SMS",C.autre?"À livrer dans l'autre magasin":""].filter(Boolean).join(" · ");
    var keep=C;
    await cCmdClient0();
    if(CMC===keep&&PAN.length){keep.busy=false;render()}else CMC=null
  }catch(e){C.busy=false;alert(e.message);render()}finally{window.CCZERO=false;window.CCNOTE=""}};
`;
