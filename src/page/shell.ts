export const SHELL = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" type="image/png" href="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAA6klEQVR42u3b7Q2DMBRD0WzCRl2tI1P1R6WqKhRKlPjZ1xID+IjP5NGW+21NPhoAAAAAAAAA6BzPxAK8EgnwHgDSAGaVlwD4TBTAt8QAbAWABIC92AP8ijXAkQDgCnA0lgCq5YcAnAkAbgBnYwXwT2wAZiQaQOoMqFS+O0C18l0BKpbvBlDppmcBIPUYrFz+MkD18pcAKl/30muCo1+TSwBErQqP/kBqyeUBUAaI3Rixnw9gYwSAsGVx1V1hKYCYQUm18gDM3h2OmhVWLD8NIHJaHADB8sMnRGJ/mFAtzy8zAAAAAAAAhAM8ANWNFk70g2ndAAAAAElFTkSuQmCC"><link rel="apple-touch-icon" href="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAA6klEQVR42u3b7Q2DMBRD0WzCRl2tI1P1R6WqKhRKlPjZ1xID+IjP5NGW+21NPhoAAAAAAAAA6BzPxAK8EgnwHgDSAGaVlwD4TBTAt8QAbAWABIC92AP8ijXAkQDgCnA0lgCq5YcAnAkAbgBnYwXwT2wAZiQaQOoMqFS+O0C18l0BKpbvBlDppmcBIPUYrFz+MkD18pcAKl/30muCo1+TSwBErQqP/kBqyeUBUAaI3Rixnw9gYwSAsGVx1V1hKYCYQUm18gDM3h2OmhVWLD8NIHJaHADB8sMnRGJ/mFAtzy8zAAAAAAAAhAM8ANWNFk70g2ndAAAAAElFTkSuQmCC"><title>FS by TURN Shop</title>
<style>
*{box-sizing:border-box}
body{font-family:system-ui,sans-serif;margin:0;background:#f5f5f5;color:#111;font-size:17px}
header{background:#111;color:#fff;padding:12px 16px;font-weight:700;font-size:19px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px}
header button{width:auto;min-height:0;margin:0;padding:6px 12px;font-size:14px;background:#fff;color:#111}
header #who{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:15px;font-weight:400}
nav{position:sticky;top:0;z-index:10;display:flex;flex-wrap:wrap;gap:6px;background:#fff;border-bottom:1px solid #ddd;padding:8px}
nav button{flex:1 1 120px;margin:0;background:#fff;color:#111;border:1px solid #111;border-radius:10px;font-size:16px;font-weight:600;padding:14px 8px;cursor:pointer}
nav button.on{background:#111;color:#fff}
main{padding:12px;max-width:1400px;margin:0 auto}
input,select,textarea,button{font-size:17px;padding:12px;width:100%;margin:4px 0;border-radius:8px;border:1px solid #ccc}
button{background:#111;color:#fff;border:0;cursor:pointer;min-height:48px}
button.sec{background:#fff;color:#111;border:1px solid #111}
button.danger{background:#fff;color:#b00020;border:1px solid #b00020}
button.link{background:none;color:#111;border:0;text-decoration:underline;min-height:0;width:auto;padding:6px 0}
.card{background:#fff;border:1px solid #ddd;border-radius:10px;padding:12px;margin:10px 0}
.muted{color:#666;font-size:14px}.big{font-size:24px;font-weight:700}
.tag{display:inline-block;background:#eee;border-radius:6px;padding:2px 8px;font-size:13px}
.tag.warn{background:#fff3cd;color:#7a5b00}
.tag.ok{background:#e2f5e3;color:#1d6b24}
.hist{font-size:14px;border-top:1px solid #eee;margin-top:8px;padding-top:8px}
.step{font-weight:700;margin:2px 0 6px}
.grid{display:block}
.cons{border-left:6px solid #111}
.cons .lab{font-weight:700;margin-top:8px}
.cons-h{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px}
.cons-h b{font-size:18px}
.cons-e{min-height:30px!important;padding:3px 12px!important;font-size:13px!important}
.cons-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px}
.ct{border-radius:8px;padding:10px 12px;background:#f3f4f6;border-left:5px solid #888}
.ct-l{font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.03em;color:#444;margin-bottom:4px}
.ct-t{font-size:18px;font-weight:600;line-height:1.3;white-space:pre-wrap;color:#111}
.ct textarea{width:100%;margin:0}
.ct-upsell{background:#e8f5ec;border-color:#1f8f4e}
.ct-offre{background:#fff4e0;border-color:#e69100}
.ct-fidelite{background:#e8f0fb;border-color:#2f6fd0}
.ct-autre{background:#fdeaea;border-color:#d33}
.cons-b{margin-top:10px;display:flex;gap:8px}
.chiffres{display:flex;flex-wrap:wrap;gap:8px}
.chiffre{flex:1 1 150px;min-width:0;background:#f5f5f5;border-radius:10px;padding:10px;text-align:center}
.chiffre b{display:block;font-size:clamp(16px,1.7vw,26px);white-space:nowrap;overflow:hidden}
.chiffre span{font-size:13px;color:#555}
.avis{background:#f0f7ff;border:1px solid #b6d4f5;border-radius:10px;padding:10px;margin-top:10px}
.avis .row{display:flex;gap:8px;flex-wrap:wrap}
.avis .row button{flex:1 1 180px}
.search{display:flex;gap:8px;max-width:560px;margin:0 auto}
.search input{flex:1 1 auto;margin:0}
.search button{flex:0 0 auto;width:auto;margin:0;padding:12px 18px}
.profil{display:flex;gap:14px;align-items:center}
.avatar{flex:0 0 64px;height:64px;border-radius:50%;background:#111;color:#fff;display:flex;align-items:center;justify-content:center;font-size:26px;font-weight:700}
.scoot{border-left:6px solid #111}
.scoot .head{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center}
.rep{border-top:1px solid #eee;margin-top:10px;padding-top:10px}
.rep .st{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.actions{display:flex;gap:8px;margin-top:6px}
.actions button{flex:1 1 0;margin:0}
.newbtn{max-width:560px;margin:8px auto}
.mags{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.mags button{font-size:22px;min-height:90px}
.pgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px;margin:8px 0}
.pgrid button{min-height:70px;background:#fff;color:#111;border:1px solid #111}
.login{max-width:560px;margin:20px auto}
.rech{position:relative;flex:1 1 200px;max-width:420px;min-width:0}
.rech input{width:100%;margin:0;padding:8px 12px;font-size:15px;background:#fff;color:#111;border:0;border-radius:8px}
.rpanel{position:absolute;top:calc(100% + 6px);left:0;width:min(420px,calc(100vw - 32px));max-height:70vh;overflow-y:auto;background:#fff;color:#111;border:1px solid #ccc;border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.25);z-index:20;padding:6px;font-size:15px;font-weight:400;text-align:left}
.rp-sec{font-size:12px;font-weight:700;text-transform:uppercase;color:#555;padding:6px 8px 2px}
.rp-item{display:block;width:100%;margin:0;padding:8px;min-height:0;background:#fff;color:#111;border:0;border-bottom:1px solid #eee;border-radius:0;text-align:left;font-size:15px;font-weight:400;cursor:pointer}
.rp-static{padding:8px;border-bottom:1px solid #eee}
.rp-muted{color:#666;font-size:13px;padding:2px 8px}
.rpanel{width:min(760px,calc(100vw - 32px))!important;padding:2px!important}
.rp-sec{padding:4px 8px 1px!important;font-size:11px!important}
.rp-line{display:flex!important;align-items:center;gap:8px;padding:3px 8px!important;min-height:30px;font-size:13px!important;border-bottom:1px solid #eee;background:#fff;color:#111}
.rp-line .rp-t{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rp-line .rp-m{color:#666}
.rp-line .tag{flex:0 0 auto;font-size:11px}
.rp-item.rp-line:hover{background:#f1f8f3}
.rp-btns{flex:0 0 auto;display:flex;gap:4px}
.rp-btns button{min-height:24px!important;padding:2px 8px!important;font-size:12px!important;margin:0!important}
.sub{display:flex;gap:8px;margin:0 0 10px;flex-wrap:wrap}
.sub button{flex:1 1 90px;margin:0;min-height:48px}
.vues{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 10px}
.vues button{flex:1 1 120px;margin:0;background:#fff;color:#111;border:1px solid var(--vert);font-size:15px;min-height:46px}
.vues button.on{background:var(--vert);color:#fff;border-color:var(--vert)}
.vues button b{margin-left:6px;background:#eee;color:#111;border-radius:10px;padding:0 8px}
.vues button.on b{background:#fff}
.tk{display:block;width:100%;text-align:left;background:#fff;color:#111;border:1px solid #ddd;border-left:6px solid #111;border-radius:10px;padding:10px 12px;margin:8px 0;min-height:0;cursor:pointer;font-size:16px;font-weight:400}
.tk .l1{display:flex;justify-content:space-between;gap:8px;align-items:center;font-weight:700}
.tk.abs{border-left-color:#d9a400}
.tk.pret{border-left-color:#1d6b24}
.tk.cmd{border-left-color:#2f6fd0}
.fiche{border-left:6px solid #111}
.fiche .head{display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap}
.fiche .head button{width:auto;margin:0}
.stbtns{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}
.stbtns button{flex:1 1 110px;margin:0;min-height:42px;font-size:14px;background:#fff;color:#111;border:1px solid #111}
.stbtns button.on{background:#111;color:#fff}
.devis table{width:100%;border-collapse:collapse;font-size:15px}
.devis td,.devis th{padding:6px 4px;border-bottom:1px solid #eee;text-align:left}
.devis td.n,.devis th.n{text-align:right;white-space:nowrap}
.devis .tot{font-weight:700;font-size:18px;text-align:right;margin-top:8px}
.dl{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
.dl input,.dl select{margin:4px 0}
.dl .q{flex:0 0 70px;width:70px}.dl .p{flex:0 0 100px;width:100px}.dl .t{flex:0 0 150px;width:150px}
.cpop{position:fixed;inset:0;background:rgba(20,30,25,.6);z-index:800;display:flex;align-items:center;justify-content:center;padding:2vh 2vw}.cpbox{position:relative;background:#fff;width:min(960px,100%);max-height:96vh;overflow:auto;padding:18px;border-top:4px solid var(--vert)}.cpx{position:sticky;top:0;float:right;width:52px!important;height:52px;padding:0!important;margin:0 0 0 8px!important;font-size:24px;background:#fff;color:#b00;border:2px solid #b00;border-radius:0;z-index:2}
.modebar{display:flex;gap:8px;position:sticky;bottom:-18px;background:#fff;padding:10px 0 4px;margin-top:10px;border-top:2px solid #d9dfda}.modebar button{flex:1;min-height:56px;margin:0;border:2px solid #cfd8d2;background:#f6f8f6;color:#26332b;font-weight:800;font-size:17px;border-radius:0}.modebar button.on{background:var(--vert);border-color:var(--vert);color:#fff}
.pcrrow{border-top:1px solid #e3e3e3;padding:10px 0}
.seg{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0}.seg button{flex:1 1 150px;width:auto;min-height:52px;margin:0;background:#f6f8f6;color:#26332b;border:2px solid #cfd8d2;border-radius:0;font-weight:700;font-size:16px}.seg button.on{background:var(--vert);border-color:var(--vert);color:#fff}
.paytiles{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:8px 0}.paytiles div{background:#f6f8f6;border:1px solid #d9dfda;padding:12px 14px}.paytiles span{display:block;font-size:13px;color:#5b6a61;font-weight:600}.paytiles b{font-size:24px}.paytiles .due{background:#fdf3e1;border-color:#d68910}.paytiles .okk{background:#e9f5ee;border-color:#1e8449}
.payh{width:100%;border-collapse:collapse;margin:6px 0}.payh th,.payh td{padding:7px 8px;border-bottom:1px solid #e3e8e4;text-align:left;font-size:14px}.payh .n{text-align:right}
.sel{-webkit-appearance:none;appearance:none;flex:0 0 auto;width:auto!important;min-width:200px;min-height:48px;margin:4px 0!important;padding:0 40px 0 14px!important;font-size:16px!important;font-weight:600;color:#26332b!important;letter-spacing:0!important;background:#fff url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='14' height='9'><path d='M1 1l6 6 6-6' fill='none' stroke='%231e8449' stroke-width='2'/></svg>") no-repeat right 14px center!important;border:1px solid var(--vert)!important;border-radius:0!important;cursor:pointer}.dl .lb{flex:1 1 180px}
.dl button{width:auto;flex:0 0 auto;margin:4px 0}
.panier td input{width:70px;padding:6px;margin:0}
.pay{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:4px 0}
.pay span{flex:0 0 90px}
.pay input{flex:1 1 100px;margin:0}
.fidbox{background:#f1fbf2;border:1px solid #b8e0bb;border-radius:10px;padding:10px;margin:8px 0}
.pctl{margin:0 0 8px}
.prow{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
.prow>*{width:auto;margin:0;flex:0 0 auto}
.prow input[type=date]{flex:1 1 170px}
.prow button{min-height:44px}
.pmsg{font-size:14px;color:#666;min-height:20px;margin:4px 0}
.pwrap{max-height:72vh;overflow:auto;background:#fff;border:1px solid #ddd;border-radius:12px}
.pgin{display:flex;width:100%;min-width:max-content}
.ptc{flex:0 0 52px;border-right:1px solid #ddd;background:#fafafa}
.pcol{flex:1 1 110px;min-width:110px;border-right:1px solid #eee}
.pth{position:sticky;top:0;z-index:3;background:#111;color:#fff;height:34px;line-height:34px;text-align:center;font-weight:700;font-size:14px;padding:0 4px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.ptc .pth{background:#fafafa;color:#555;font-weight:400;font-size:12px}
.pbody{position:relative;height:968px;background:repeating-linear-gradient(to bottom,#bbb 0,#bbb 1px,transparent 1px,transparent 88px),repeating-linear-gradient(to bottom,#eee 0,#eee 1px,transparent 1px,transparent 22px)}
.ptc .pbody{background:none}
.plab{position:absolute;left:4px;font-size:12px;color:#555}
.pcard{position:absolute;left:3px;right:3px;background:#e8f0fe;border:1px solid #7aa3e0;border-left:5px solid #2f6fd0;border-radius:6px;padding:2px 4px;font-size:12px;line-height:1.25;overflow:hidden;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none;z-index:1;color:#111}
.pcard b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pcard .muted{font-size:11px}
.pcard.tc0{background:#e8f0fe;border-color:#7aa3e0;border-left-color:#2f6fd0}
.pcard.tc1{background:#e6f6ea;border-color:#86c696;border-left-color:#1d8a3a}
.pcard.tc2{background:#fff1e0;border-color:#e8b278;border-left-color:#e07b00}
.pcard.tc3{background:#f1e8fb;border-color:#bd9be0;border-left-color:#7b3fc4}
.pcard.tc4{background:#e0f5f5;border-color:#7cc7c8;border-left-color:#0f8b8d}
.pcard.tc5{background:#fde8f1;border-color:#e59ab9;border-left-color:#c2185b}
.pcard.sel{box-shadow:0 0 0 3px #111}
.pth.today{background:#2f6fd0}
.pnow{position:absolute;left:0;right:0;height:0;border-top:2px solid #d00;z-index:2;pointer-events:none}
.tchip{display:inline-block;background:#fff;border:1px solid #ddd;border-radius:6px;padding:2px 8px;font-size:13px}
.pcols{display:flex;flex-direction:column;gap:12px}
.pside{order:2}.pmain{order:1;min-width:0}
.pside.card{margin:0}
@media(min-width:800px){.pcols{flex-direction:row;align-items:flex-start}.pside{order:0;flex:0 0 250px;position:sticky;top:92px;max-height:calc(100vh - 108px);overflow-y:auto;overscroll-behavior:contain;align-self:flex-start}.pmain{order:1;flex:1 1 auto}}
.pcard.ovl{border:2px solid #d00;background:#fdecec}
.pcard.abs{border-style:dashed;background:#fff8e1;border-color:#d9a400;border-left-color:#d9a400}
.pcard.drag{z-index:50;box-shadow:0 6px 16px rgba(0,0,0,.3);opacity:.92}
.ucard{position:relative;left:auto;right:auto;display:block;margin:6px 0;padding:8px;font-size:15px;line-height:1.35;background:#fff;border:1px solid #bbb}
.ppanel{border-left:6px solid #111}
.ppanel .head{display:flex;justify-content:space-between;align-items:center;gap:8px}
.ppanel .head button{width:auto;margin:0}
.ppanel .step{margin-top:8px}
.psres{max-height:260px;overflow:auto}
.rp-var{border-top:1px solid #eee;padding:4px 0}.rp-btns{display:flex;gap:6px;margin-top:2px}.rp-btns button{padding:4px 8px;font-size:13px}
.caisse h3{margin:4px 0}
.hrow{display:block;width:100%;text-align:left;margin:4px 0}
.recu{background:#fff;border:1px dashed #888;padding:10px;font-family:monospace;font-size:13px;max-width:320px;margin:8px auto}
.recu .rc{text-align:center}.recu .rm{color:#555;font-size:12px}
.recu .rl{display:flex;justify-content:space-between;gap:8px}.recu .rt{font-weight:700;font-size:15px;border-top:1px solid #000;margin-top:4px;padding-top:4px}
.recu hr{border:0;border-top:1px dashed #999;margin:6px 0}
.avbox{background:#fff8e6;border:1px solid #f0d58a}
.avl{display:block;margin:6px 0}.avl input{width:auto;margin:0 6px 0 0}
.avrow{display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap;border-top:1px solid #eee;padding:8px 0}
.avform b{display:block;margin-bottom:4px}
.avform{border-top:2px solid #ddd;margin-top:10px;padding-top:8px}
/* ---- Design : carré, sobre, boutons à leur taille ---- */
:root{--vert:#1f8f4e;--vert2:#17713d}
header{background:var(--vert)!important}
button{background:var(--vert)}
button.sec,header button,nav button{background:#fff}
button.sec{color:var(--vert2);border:1px solid var(--vert)}
button.link{background:none;color:var(--vert2)}
button.danger{background:#fff;color:#b00020;border:1px solid #b00020}
nav{border-bottom:1px solid var(--vert)}
nav button{color:#111;border:0;border-bottom:4px solid transparent}
nav button.on{background:#fff;color:var(--vert2);border-bottom-color:var(--vert)}
a.btn{background:var(--vert)}
input:focus,select:focus,textarea:focus{outline:2px solid var(--vert)}
.card .step{color:var(--vert2)}
.tk{border-left-color:var(--vert)}
.chk{border-color:var(--vert);color:var(--vert2)}
.tache.top{border-left-color:var(--vert)}
.pth.today{background:var(--vert)}
body{background:#ececec;font-size:16px;letter-spacing:.005em}
header{padding:10px 18px;border-bottom:3px solid #fff}
header #who button{background:transparent;color:#fff;border:1px solid #fff}
header .gear{font-size:20px;line-height:1;padding:6px 10px;background:transparent;color:#fff;border:1px solid #fff}
header .gear.on{background:#fff;color:var(--vert2);border-color:#fff}
nav{padding:0 12px;gap:0;background:#fff;border-bottom:1px solid #111}
nav button{flex:0 0 auto;border:0;border-bottom:4px solid transparent;padding:14px 26px;font-size:15px;text-transform:uppercase;letter-spacing:.06em}

input,select,textarea{border:1px solid #bbb;background:#fff;padding:11px}
input:focus,select:focus,textarea:focus{outline:2px solid #111;outline-offset:0}
button{width:auto;min-width:0;min-height:42px;padding:10px 20px;font-size:15px;font-weight:600;letter-spacing:.03em}
button:hover{outline:1px solid #111;outline-offset:2px}
button.sec:hover{outline:1px solid #111;outline-offset:2px}
button.link{padding:4px 0}
.card{border:1px solid #cfcfcf;padding:16px;box-shadow:none}
.card .step{text-transform:uppercase;letter-spacing:.06em;font-size:13px}
.actions,.sub,.vues,.stbtns,.prow,.avis .row{gap:8px;flex-wrap:wrap}
.actions button,.sub button,.vues button,.stbtns button,.avis .row button{flex:0 0 auto}
.pecnb,.prow select{width:auto;min-height:42px;margin:0;padding:10px 12px;font-size:15px;font-weight:600;letter-spacing:.03em;background:#fff;color:var(--vert2);border:1px solid var(--vert);cursor:pointer}.pecnb:hover,.pecnb:focus,.prow select:hover,.prow select:focus{outline:1px solid #111;outline-offset:2px}
.cre{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;align-items:start;margin-top:12px}.cre-sec{background:#fff;border:1px solid #d9dfda;border-top:3px solid var(--vert);padding:18px 20px}.cre-full{grid-column:1/-1}.cre-h{display:flex;align-items:center;gap:10px;font-weight:800;font-size:16px;letter-spacing:.02em;margin:0 0 12px;color:var(--vert2)}.cre-n{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;background:var(--vert);color:#fff;font-size:14px}.cre-sec input,.cre-sec textarea,.cre-sec select{margin:0 0 10px}.cre-2{display:grid;grid-template-columns:1fr 1fr;gap:10px}.cre-2 input{margin:0}.cre-chips{display:flex;flex-wrap:wrap;gap:8px;margin:4px 0 8px}
.cre-pb{border:1px solid #cfd8d2;background:#f6f8f6;color:#26332b;padding:8px 13px;font-weight:600;cursor:pointer;font-size:13px}.cre-pb:hover{background:var(--vert);border-color:var(--vert);color:#fff}.cre-chips label,.cre-sec .actions label{display:inline-flex!important;align-items:center;gap:8px;border:1px solid #cfd8d2;background:#f6f8f6;padding:9px 14px;cursor:pointer;font-weight:600;color:#26332b}.cre-chips label:has(input:checked),.cre-sec .actions label:has(input:checked){background:var(--vert);border-color:var(--vert);color:#fff}.cre-chips input,.cre-sec .actions label input{width:auto!important;margin:0!important;accent-color:#fff}.cre-hint{font-size:13px;color:#667;margin:4px 0 0}.cre-bar{position:sticky;bottom:0;background:#fff;border-top:1px solid #d9dfda;padding:12px 16px;margin:16px -4px 0;display:flex;gap:10px;align-items:center;flex-wrap:wrap;z-index:5}.cre-bar button{margin:0}@media(max-width:900px){.cre{grid-template-columns:1fr}.cre-2{grid-template-columns:1fr}}
.search{max-width:none;margin:0 0 10px}
.search button,.newbtn button{width:auto}
.newbtn{max-width:none;margin:8px 0}
.tag{border-radius:0}
.chiffre{background:#fff;border:1px solid #cfcfcf}
.tk{border:1px solid #cfcfcf;border-left:6px solid #111}
.mags button{width:100%}
.login button{width:auto;min-width:200px}
.hrow{width:100%;text-align:left}
a.btn{display:inline-block;background:#111;color:#fff;text-decoration:none;padding:10px 20px;font-weight:600;font-size:15px}
.spacer{flex:1 1 auto}
.pay input{max-width:220px}
.avatar{border-radius:0}
@page{size:80mm auto;margin:0}
@media print{body>*:not(#impzone){display:none!important}#impzone{position:static;width:80mm;box-sizing:border-box;padding:0 3mm;margin:0;font-size:12px}#impzone .printme{max-width:none;border:0;margin:0;padding:0}}
.qr svg{width:38mm;height:38mm;display:block;margin:6px auto}
.qrow{display:flex;gap:2mm;justify-content:center}.qrow .qc{flex:1;text-align:center;font-size:11px;line-height:1.25}.qrow .qr svg{width:29mm;height:29mm}
@media(min-width:1000px){.dtop{display:block}.dtop .cons{margin:10px 0}}
@media(min-width:1000px){.dash{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;align-items:start}.dright{position:sticky;top:8px;max-height:calc(100vh - 16px);overflow-y:auto}}
@media(min-width:800px){.grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:start}.grid .card{margin:10px 0}}
.presta{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin:6px 0}.presta button{text-align:left}
.prpop{position:fixed;inset:0;background:rgba(20,30,25,.6);z-index:900;display:flex;align-items:center;justify-content:center;padding:2vh 2vw}
.prbox{background:#fff;width:96vw;height:96vh;max-width:none;display:flex;flex-direction:column;padding:18px;border-top:4px solid var(--vert)}
.prbox input{margin:8px 0;font-size:18px;padding:14px}
.prlist{overflow:auto;-webkit-overflow-scrolling:touch;flex:1;display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:12px;align-content:start;margin:4px 0 12px;padding-right:4px}
.prfam{grid-column:1/-1;font-weight:800;text-transform:uppercase;letter-spacing:.6px;font-size:15px;border-bottom:3px solid;padding:10px 0 4px;margin-top:8px}
.prrow{display:flex!important;flex-direction:column;justify-content:space-between;align-items:flex-start;text-align:left;min-height:150px;padding:14px;cursor:pointer;font-size:17px;font-weight:700;line-height:1.25;color:#26332b;touch-action:manipulation}
.prrow,.presta button{position:relative}.prcode{position:absolute;right:8px;bottom:6px;font-size:12px;font-weight:800;opacity:.65;background:rgba(0,0,0,.08);border-radius:4px;padding:1px 6px}.prrow.on .prcode{background:rgba(255,255,255,.25);opacity:1}
.prrow .muted{font-size:15px;font-weight:700;color:#3d4a42}
.prrow.on .muted{color:#fff}
.prbox .actions button{min-height:56px;font-size:18px;padding:0 26px}
.kan{display:grid;grid-template-columns:repeat(5,minmax(210px,1fr));gap:10px;align-items:start;overflow-x:auto}.kcol{background:#fff;border:1px solid #cfcfcf;padding:8px;min-width:0}.kcol .tk{margin:6px 0}.khead{font-weight:700;text-transform:uppercase;letter-spacing:.05em;font-size:13px;color:var(--vert2);border-bottom:2px solid var(--vert);padding-bottom:6px}.khead b{float:right}
.pfrow{display:flex;gap:6px;margin-bottom:6px}.pf{min-height:34px!important;padding:2px 10px!important;font-size:15px!important;background:#fff!important;color:#111!important;border:1px solid var(--vert)!important}.pf.on{background:var(--vert)!important;color:#fff!important}.pf b{font-size:13px}
.pside.late{border-left:6px solid #d00}.pcard.late{background:#fdecec;border-color:#d00;border-left-color:#d00}.stbtns button.dis{opacity:.45;cursor:not-allowed}
.tache{display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-bottom:1px solid #e3e3e3}.tache.top{border-left:4px solid #111;padding-left:8px;background:#fafafa}.tache.fait .tx{text-decoration:line-through;color:#888}.tache .tx{flex:1}.tache .tbtn{white-space:nowrap}.chk{min-height:26px;width:26px;min-width:26px;padding:0;background:#fff;color:#111;border:2px solid #111;font-size:15px}.rec-ok{border-left:4px solid #1a7f37;padding:8px 12px;background:#f0faf2}.rec-ko{border-left:4px solid #b42318;padding:8px 12px;background:#fdf1f0}
.ttabs{display:flex;gap:0}.ttabs button{min-height:36px}
nav{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}nav::-webkit-scrollbar{display:none}nav button{padding:14px 18px;white-space:nowrap}
@media(max-width:1100px){nav button{padding:12px 11px;font-size:13px;letter-spacing:.03em}}
/* ---- Blocs bien distincts ---- */
body{background:#d9ded9}
.card{border:2px solid #9fb0a5;border-left:8px solid var(--vert);box-shadow:0 3px 8px rgba(0,0,0,.14);margin:18px 0;padding:14px 16px}
.card .card{background:#f1f5f2;border:1px solid #b9c5bd;border-left:5px solid #8fb7a0;box-shadow:none;margin:12px 0}
.card .card .card{background:#fff}
.card>.step:first-child,.card>h3:first-child{background:#e3efe7;margin:-14px -16px 12px;padding:9px 16px;border-bottom:2px solid #b9d3c2;font-size:17px}

.devis2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:16px;align-items:start}
.devis2 .dv-d{margin:0;position:sticky;top:130px;max-height:calc(100vh - 150px);overflow:auto}
@media(max-width:980px){.devis2{grid-template-columns:1fr}.devis2 .dv-d{position:static;max-height:none}}

.dv-d{font-size:13px}
.dv-d table{width:100%;table-layout:auto}
.dv-d th{font-size:11px;text-transform:uppercase;color:#555;padding:2px 4px}
.dv-d td{padding:5px 4px;vertical-align:top;border-top:1px solid #d3dbd5;line-height:1.25}
.dv-d td:first-child{width:46%;font-weight:600}
.dv-d .dvact{margin-top:4px;display:flex;flex-wrap:wrap;gap:4px;font-weight:400}
.dv-d .dvact button{min-height:0;padding:2px 7px;font-size:12px;letter-spacing:0;font-weight:600}
.dv-d td button.sec[data-act='lgQte']{min-height:0;padding:1px 7px;font-size:14px}
.dv-d input.lgq{width:38px!important;padding:3px;font-size:13px;min-height:0}
.dv-d input.lgp{width:62px!important;padding:3px;font-size:13px;min-height:0}
.dv-d input.lgr{width:92px!important;font-size:11px!important;padding:2px 3px!important;min-height:0;margin-top:3px}
.dv-d .tag{font-size:11px;padding:0 5px}
.dv-d .step{font-size:13px;margin:8px 0 2px}
.dv-d .tot{font-size:17px}
.fiche2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;align-items:start}
.fiche2 .card:first-child{margin-top:10px}
@media(max-width:900px){.fiche2{grid-template-columns:1fr}}
.fiche2 textarea{width:100%;box-sizing:border-box}
.ofb{border-top:1px solid #d3dbd5;padding:6px 0}.ofb ul{margin:4px 0 0 18px;padding:0}
.ofi{background:var(--vert);color:#fff;border:0;border-radius:50%;width:22px;height:22px;min-height:0;padding:0;font-size:13px;margin-left:6px;cursor:pointer}
.pec2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;align-items:stretch}.pec2>.cre-sec{display:flex;flex-direction:column;gap:10px}.pec2 .pan textarea:first-of-type,.pec2 .pan #cr-p{flex:1;min-height:200px}@media(max-width:760px){.pec2{grid-template-columns:1fr}}
.fiche3{align-items:stretch}.fiche3>.card.pan{display:flex;flex-direction:column}.fiche3 .pan #fp{flex:2;min-height:160px}.fiche3 .pan #fc{flex:1;min-height:100px}.fusion>.card{border:0;box-shadow:none;background:transparent;padding:0;margin:0 0 12px}.fusion>.card+.card{border-top:1px solid #d3dbd5;padding-top:12px}
.stro [data-act='stDelta'],.stro [data-act='stEdit'],.stro [data-act='stDel'],.stro [data-act='stFus'],.stro [data-act='stCodeAdd'],.stro [data-act='stCodeRet'],.stro [data-act='stCodesShopify'],.stro [data-act='stCodesFourn'],.stro [data-act='viderTests']{display:none!important}
.tk.rd{border-left-color:#c0392b}.tk.af{border-left-color:#1e8449}.tk.gar{border-left-color:#7d3c98}.tag.rd{background:#fde8e8;color:#c0392b;font-weight:700}.tag.gar{background:#f1e4f7;color:#7d3c98;font-weight:700}.khead.k-rd{color:#c0392b;border-bottom-color:#c0392b}.khead.k-af{color:#1e8449;border-bottom-color:#1e8449}.khead.k-gar{color:#7d3c98;border-bottom-color:#7d3c98}.vues button.v-repday{border-color:#c0392b;color:#c0392b}.vues button.v-repday.on{background:#c0392b;color:#fff}.vues button.v-afaire{border-color:#1e8449;color:#1e8449}.vues button.v-afaire.on{background:#1e8449;color:#fff}.vues button.v-garantie{border-color:#7d3c98;color:#7d3c98}.vues button.v-garantie.on{background:#7d3c98;color:#fff}
.tk.acmd{border-left-color:#e67e22}.khead.k-acmd{color:#e67e22;border-bottom-color:#e67e22}.vues button.v-acommander{border-color:#e67e22;color:#e67e22}.vues button.v-acommander.on{background:#e67e22;color:#fff}
.khead.k-dg{color:#2471a3;border-bottom-color:#2471a3}.tk.dg{border-left-color:#2471a3}.vues button.v-diag{border-color:#2471a3;color:#2471a3}.vues button.v-diag.on{background:#2471a3;color:#fff}
.tk.ex{box-shadow:0 0 0 2px #c0392b;background:#fff5f4}
.qlive{max-height:230px;overflow:auto;margin:0 0 8px}.qline{display:block;width:100%;text-align:left;min-height:0;padding:5px 10px;margin:0 0 2px;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.dshbtns{flex-wrap:nowrap!important}.dshbtns button{flex:1 1 0!important;white-space:nowrap;padding:12px 6px;font-size:15px;min-width:0;overflow:hidden;text-overflow:ellipsis}.qrow{display:flex;gap:4px;margin:0 0 2px}.qrow .qline{flex:1 1 auto;margin:0;min-width:0}.qprof{flex:0 0 auto;width:auto;min-height:0;margin:0;padding:5px 10px;font-size:14px}.lgfull{position:fixed;inset:0;z-index:900;display:flex;align-items:center;justify-content:center;padding:16px;overflow:auto;background:radial-gradient(circle at 20% 15%,#2f7d4f 0,#1c5a34 38%,#0f3320 100%)}
.lgbox{width:100%;max-width:440px;background:#fff;border-radius:24px;padding:30px 26px 22px;box-shadow:0 24px 70px rgba(0,0,0,.45);text-align:center}
.lgtitle{font-size:40px;font-weight:800;letter-spacing:-1px;color:#14452a;line-height:1}
.lgtitle span{font-size:20px;font-weight:600;letter-spacing:0;color:#555}
.lgsub{color:#7a857e;font-size:13px;letter-spacing:2px;text-transform:uppercase;margin:8px 0 22px}
.lgbox .step{font-size:18px;font-weight:700;margin:0 0 14px;color:#14452a}
.lgbox .mags{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.lgbox .mags button{min-height:110px;font-size:24px;font-weight:700;border-radius:18px;border:none;background:linear-gradient(160deg,#1c5a34,#2f7d4f);color:#fff;box-shadow:0 6px 16px rgba(28,90,52,.35)}
.lgbox .pgrid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin:0 0 12px}
.lgbox .pgrid button{min-height:78px;border-radius:16px;border:1px solid #d3dbd5;background:#f4f8f5;color:#14452a;font-weight:700}
.lgbox input{text-align:center;border-radius:14px;padding:14px;margin:6px 0}
.lgbox button{width:100%;border-radius:14px;margin:6px 0}
.lgbox button.link{background:none;border:none;color:#7a857e;font-size:14px;text-decoration:underline;min-height:0;width:auto;padding:6px}
.lgmsg{min-height:20px;margin-top:10px;color:#b00020;font-size:14px}

/* ---- Refonte design (déc. 2026) : arrondi, doux, vert profond, cartes en relief ---- */
:root{--vert:#1c5a34;--vert2:#14452a;--vert3:#2f7d4f;--fond:#eef2ee;--ombre:0 2px 10px rgba(20,69,42,.08),0 1px 2px rgba(20,69,42,.06)}
body{background:var(--fond);font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,system-ui,sans-serif;color:#17231b}
header{background:linear-gradient(120deg,#14452a,#1f6b3f 60%,#2f7d4f)!important;border-bottom:0!important;box-shadow:0 2px 14px rgba(20,69,42,.35)}
header #who button,header .gear{border-radius:999px;border:1px solid rgba(255,255,255,.7)!important;background:rgba(255,255,255,.1)!important;color:#fff!important}
header .gear.on{background:#fff!important;color:var(--vert2)!important}
nav{background:#fff!important;border-bottom:0!important;box-shadow:0 2px 8px rgba(20,69,42,.08);padding:8px 12px!important;gap:6px!important}
nav button{border:0!important;border-radius:999px;padding:10px 18px!important;font-size:13px!important;font-weight:700;letter-spacing:.05em;color:#3d4a42;background:transparent!important}
nav button:hover{background:#eef5f0!important}
nav button.on{background:linear-gradient(135deg,var(--vert),var(--vert3))!important;color:#fff!important;box-shadow:0 4px 10px rgba(28,90,52,.3)}
.card{border:0!important;border-radius:16px!important;box-shadow:var(--ombre);padding:16px!important}
.card .step,.step{color:var(--vert2)}
button{border-radius:12px;background:linear-gradient(135deg,var(--vert),var(--vert3));border:0;box-shadow:0 2px 6px rgba(28,90,52,.25);transition:transform .08s,box-shadow .15s}
button:active{transform:scale(.98)}
button.sec{background:#f1f7f3;color:var(--vert2);border:1px solid #cfe0d4;box-shadow:none}
button.danger{background:#fff;color:#b00020;border:1px solid #e9b3bb;box-shadow:none}
button.link{background:none;box-shadow:none;color:var(--vert)}
.vues button{border-radius:999px;background:#fff;border:1px solid #cfe0d4;box-shadow:none;color:var(--vert2)}
.vues button.on{background:linear-gradient(135deg,var(--vert),var(--vert3));color:#fff;border-color:transparent}
input,select,textarea{border-radius:12px;border:1px solid #cfd9d2;background:#fff}
input:focus,select:focus,textarea:focus{outline:0!important;border-color:var(--vert3);box-shadow:0 0 0 3px rgba(47,125,79,.2)}
.cpbox,.cpop .cpbox{border-radius:20px!important}
.modebar button{border-radius:14px}
.tk,.tache{border-radius:12px}
.lgbox{border-radius:24px!important}
.lgbox .mags button{border-radius:18px!important}
.lgbox .pgrid button,.lgbox input,.lgbox button{border-radius:14px!important}
.lgbox .pgrid button{border-radius:16px!important}
</style></head><body><header><span data-act='logoHome' style='cursor:pointer' title='Retour au Dashboard'>FS <small style='font-weight:400;font-size:14px;opacity:.9'>by TURN Shop</small></span><div id="rech" class="rech" style="display:none"><input id="rq" type="search" placeholder="Chercher : n° PC, client, modèle, produit..." autocomplete="off"><div id="rpanel" class="rpanel" style="display:none"></div></div><span id="who"></span></header><nav id="nav"></nav><main id="app">Chargement…</main>
<script>
`;
