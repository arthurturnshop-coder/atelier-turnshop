export const SHELL = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" type="image/png" href="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAA6klEQVR42u3b7Q2DMBRD0WzCRl2tI1P1R6WqKhRKlPjZ1xID+IjP5NGW+21NPhoAAAAAAAAA6BzPxAK8EgnwHgDSAGaVlwD4TBTAt8QAbAWABIC92AP8ijXAkQDgCnA0lgCq5YcAnAkAbgBnYwXwT2wAZiQaQOoMqFS+O0C18l0BKpbvBlDppmcBIPUYrFz+MkD18pcAKl/30muCo1+TSwBErQqP/kBqyeUBUAaI3Rixnw9gYwSAsGVx1V1hKYCYQUm18gDM3h2OmhVWLD8NIHJaHADB8sMnRGJ/mFAtzy8zAAAAAAAAhAM8ANWNFk70g2ndAAAAAElFTkSuQmCC"><link rel="apple-touch-icon" href="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAA6klEQVR42u3b7Q2DMBRD0WzCRl2tI1P1R6WqKhRKlPjZ1xID+IjP5NGW+21NPhoAAAAAAAAA6BzPxAK8EgnwHgDSAGaVlwD4TBTAt8QAbAWABIC92AP8ijXAkQDgCnA0lgCq5YcAnAkAbgBnYwXwT2wAZiQaQOoMqFS+O0C18l0BKpbvBlDppmcBIPUYrFz+MkD18pcAKl/30muCo1+TSwBErQqP/kBqyeUBUAaI3Rixnw9gYwSAsGVx1V1hKYCYQUm18gDM3h2OmhVWLD8NIHJaHADB8sMnRGJ/mFAtzy8zAAAAAAAAhAM8ANWNFk70g2ndAAAAAElFTkSuQmCC"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet"><title>FS by TURN Shop</title>
<style>
*{box-sizing:border-box}
body{font-family:system-ui,sans-serif;margin:0;background:#f5f5f5;color:#111;font-size:17px}
header{background:#111;color:#fff;padding:12px 16px;font-weight:700;font-size:19px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px}
header button{width:auto;min-height:0;margin:0;padding:6px 12px;font-size:14px;background:#fff;color:#111}
header #who{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:15px;font-weight:400}
nav{position:sticky;top:0;z-index:10;display:flex;flex-wrap:wrap;gap:6px;background:#fff;border-bottom:1px solid #ddd;padding:8px}
nav button{flex:1 1 120px;margin:0;background:#fff;color:#111;border:1px solid #111;border-radius:10px;font-size:15px;font-weight:600;padding:10px 8px;cursor:pointer}
nav button.on{background:#111;color:#fff}
main{padding:12px;max-width:1400px;margin:0 auto}
input,select,textarea,button{font-size:15px;padding:8px 10px;width:100%;margin:3px 0;border-radius:8px;border:1px solid #ccc}
button{background:#111;color:#fff;border:0;cursor:pointer;min-height:36px}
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
.actions button{flex:0 1 auto;width:auto;margin:0;padding:7px 14px}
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
.sub button{flex:1 1 90px;margin:0;min-height:38px}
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
.pcard.psel{box-shadow:0 0 0 3px #111}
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
nav button:hover,nav button:focus{outline:0!important}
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
.ico-row{white-space:nowrap}button.ico{width:auto!important;min-width:0!important;height:auto!important;padding:3px 6px!important;margin:0 1px!important;font-size:16px!important;line-height:1.2;background:#fff!important;color:#222!important;border:1px solid #bbb!important}button.ico:hover{background:#eef6ef!important}button.ico.icw{border-color:#e67e22!important;background:#fff3e6!important}button.ico.icr{border-color:#c0392b!important;background:#fde8e8!important}.tk.rd{border-left-color:#c0392b}.tk.rp{border-left-color:#e67e22;background:#fff3e6}.tag.rp{background:#fde5cc;color:#b45f06;font-weight:700}.khead.k-rp{color:#e67e22;border-bottom-color:#e67e22}button.rpon{background:#e67e22;border-color:#e67e22;color:#fff}.tk.af{border-left-color:#1e8449}.tk.gar{border-left-color:#7d3c98}.tag.rd{background:#fde8e8;color:#c0392b;font-weight:700}.tag.gar{background:#f1e4f7;color:#7d3c98;font-weight:700}.khead.k-rd{color:#c0392b;border-bottom-color:#c0392b}.khead.k-af{color:#1e8449;border-bottom-color:#1e8449}.khead.k-gar{color:#7d3c98;border-bottom-color:#7d3c98}.vues button.v-repday{border-color:#e67e22;color:#e67e22}.vues button.v-repday.on{background:#e67e22;color:#fff}.vues button.v-afaire{border-color:#1e8449;color:#1e8449}.vues button.v-afaire.on{background:#1e8449;color:#fff}.vues button.v-garantie{border-color:#7d3c98;color:#7d3c98}.vues button.v-garantie.on{background:#7d3c98;color:#fff}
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



/* ===== Refonte accueil et en-tête (21/12) ===== */
:root{--g:#2b6b3f;--g2:#235a34;--bd:#e3e5e2}
body{background:#f1f2f0;font-size:14px}
header{background:#fff!important;color:#111;border-bottom:1px solid var(--bd)!important;padding:8px 24px!important;gap:14px;flex-wrap:nowrap}
header>span:first-child{color:var(--g);font-size:22px;font-weight:800;white-space:nowrap}
header>span:first-child small{color:#555;font-size:12px!important;font-weight:500!important;opacity:1!important}
.rech input{background:#f1f2f1;border:0;border-radius:10px;padding:9px 12px;font-size:13px;min-height:36px;margin:0}
header #who{gap:10px;flex-wrap:nowrap;font-size:13px;color:#222;font-weight:500;margin-left:auto;white-space:nowrap}
header #who .whoname{margin-right:4px}
header #who button{background:#fff;color:#222;border:1px solid #d6d9d6;border-radius:8px;padding:7px 12px;font-size:13px;font-weight:600;min-height:0;letter-spacing:0}
header #who button.gear{background:transparent;border:0;display:flex;flex-direction:column;align-items:center;gap:2px;padding:2px 6px;color:#555;font-size:11px;font-weight:500;border-radius:8px}
header #who button.gear .gl{font-size:10.5px;color:#666}
header #who button.gear:hover{background:#f1f2f1}
header #who button.gear.on{background:#e6f1ea;color:var(--g)}
header #who button.gear.on .gl{color:var(--g)}
nav{background:#fff!important;border-bottom:1px solid var(--bd)!important;padding:0 24px!important;gap:2px!important;align-items:center}
nav button{text-transform:none!important;letter-spacing:0!important;font-size:13.5px!important;font-weight:500!important;padding:12px 14px!important;color:#444!important;border-bottom:2px solid transparent!important;border-radius:0!important;background:#fff!important}
nav button.on{color:var(--g)!important;font-weight:700!important;border-bottom-color:var(--g)!important}
nav button.navcli{margin:0 0 0 auto!important;align-self:center;border:1px solid #d6d9d6!important;border-radius:8px!important;padding:7px 14px!important;color:#222!important;font-weight:600!important;display:flex;align-items:center;gap:6px}
.acc{font-size:14px;color:#1b1f1c}
.acc-top{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;flex-wrap:wrap;margin:10px 0 14px}
.acc h1{font-size:22px;margin:0;font-weight:700}
.acc-sub{color:#777;font-size:13px;margin-top:2px}
.acc-btns{display:flex;gap:8px;flex-wrap:wrap}
.acc button{width:auto;border-radius:8px;min-height:34px;padding:7px 14px;font-size:13px;font-weight:600;letter-spacing:0;background:var(--g);color:#fff;border:1px solid var(--g);margin:0}
.acc button.sec{background:#fff;color:#222;border:1px solid #d6d9d6}
.acc button.link{background:none;border:0;color:var(--g);padding:0;min-height:0;text-decoration:none;font-weight:600}
.acc button.danger{background:#fff;color:#b42318;border:1px solid #e5b4ae}
.acc button.chk{background:#fff;color:var(--g);border:1.5px solid #9aa79e;border-radius:5px;width:20px;min-width:20px;height:20px;min-height:20px;padding:0;font-size:13px}
.acc input,.acc select,.acc textarea{border:1px solid #d8dbd8;border-radius:8px;background:#fff;padding:8px 10px;font-size:13px;min-height:34px;margin:0}
.acc input:focus,.acc select:focus,.acc textarea:focus{outline:2px solid #bcd8c6}
.acc .card{background:#fff;border:1px solid var(--bd);border-left:1px solid var(--bd);border-radius:12px;box-shadow:none;margin:12px 0;padding:16px}
.acc .card .card{background:#fafbfa;border:1px solid #eceeeb;border-radius:10px;margin:10px 0;padding:12px}
.acc .card>.step:first-child,.acc .card>h3:first-child{background:none;margin:0 0 8px;padding:0;border:0;font-size:13px;color:#555;text-transform:none;letter-spacing:0;font-weight:700}
.acc .muted{color:#7a807b;font-size:12.5px}
.acc .tag{border-radius:6px;font-size:11px;font-weight:600;padding:2px 8px;background:#eef0ee;color:#444}
.acc .tag.warn{background:#fdecea;color:#b42318}
.acc .tag.ok{background:#e1f1e5;color:var(--g)}
.pill{display:inline-block;font-size:11px;font-weight:600;padding:2px 9px;border-radius:10px;background:#eceeec;color:#555;vertical-align:middle;margin-left:6px}
.pill.ok{background:#e1f1e5;color:var(--g)}
.acc-card{background:#fff;border:1px solid var(--bd);border-radius:12px;padding:16px;margin:12px 0}
.acc-ch{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px;flex-wrap:wrap}
.acc-ct{font-size:15px;font-weight:700}
.acc-cb{display:flex;gap:8px}
.acaisse .caisse{padding:0;margin:0}
.acaisse .caisse>h3{display:none}
.acaisse .clo-tog{display:none}
.acaisse .caisse .card,.acferm .card{background:none;border:0;border-radius:0;padding:0;margin:0 0 12px}
.acaisse .caisse .card .card{background:#fafbfa;border:1px solid #eceeeb;border-radius:10px;padding:10px}
.cgrid{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(0,1fr);gap:18px;align-items:start}
.cR{background:#f7f8f6;border:1px solid #e8eae7;border-radius:12px;padding:14px}
.cR .card{margin:0 0 12px}
.cR .big{font-size:26px;font-weight:800}
.cR .pay{display:flex;align-items:center;gap:10px;margin:6px 0}.cR .pay span{width:70px;font-size:13px}.cR .pay input{flex:1}
@media(max-width:1000px){.cgrid{grid-template-columns:1fr}}
.acc-row2{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:16px;align-items:start}
.acc-row2>.card{margin:12px 0}
@media(max-width:1000px){.acc-row2{grid-template-columns:1fr}}
.acc .ttabs{display:flex;gap:20px;margin:-2px 0 12px;align-items:flex-end;flex-wrap:wrap}
.acc .ttabs button{background:none;color:#777;border:0;border-bottom:2px solid transparent;border-radius:0;padding:8px 2px;min-height:0;font-size:13.5px;font-weight:600}
.acc .ttabs button:not(.sec){color:#111;border-bottom-color:var(--g)}
.acc .ttabs .thint{margin-left:auto;font-size:12px;color:#888;padding-bottom:8px}
.acc .tache{display:flex;gap:12px;align-items:center;padding:12px 0;border-bottom:1px solid #eef0ed;border-left:0;background:none}
.acc .tache.top{border-left:0;background:none;padding-left:0}
.acc .tache .tx{flex:1;font-size:14px}
.acc .tache .tbtn{display:flex;gap:10px}
.acc .tache .tbtn .link{font-size:12px;color:#7a807b;font-weight:500}
.dacc-ov{background:rgba(20,30,25,.45)}
.dacc{position:relative;background:#fff;width:min(520px,100%);max-height:94vh;overflow:auto;border-radius:16px;padding:22px 22px 14px;box-shadow:0 12px 40px rgba(0,0,0,.18)}
.dacc-x{position:absolute;top:12px;right:12px;width:30px!important;height:30px;min-height:0!important;padding:0!important;margin:0!important;border-radius:50%!important;background:#f1f3f1!important;color:#666!important;border:0!important;font-size:14px;line-height:1}
.dacc-h{display:flex;align-items:center;gap:12px;margin-right:34px}
.dacc-h .pb{min-width:0}
.dacc-t{font-size:17px;font-weight:700}.dacc-s{font-size:13px;color:#7a807b;margin-top:1px}
.dacc-q0{font-size:13.5px;color:#555;margin:12px 0 14px}
.dacc-lb{font-size:11.5px;font-weight:700;color:#888;text-transform:uppercase;letter-spacing:.04em;margin-bottom:6px}
.dacc-pl{background:#f6f7f5;border-radius:12px;padding:4px 12px}
.dacc-p{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid #e9ece8;cursor:pointer;margin:0}
.dacc-p:last-child{border-bottom:0}
.dacc-p input{width:16px!important;height:16px;min-height:0;margin:0!important;flex:none}
.dacc-l{flex:1;font-size:14px;font-weight:600}
.dacc-n{font-size:12px;font-weight:700;background:#fff;border:1px solid #e1e4e0;border-radius:8px;padding:2px 8px;color:#555}
.dacc-f{display:flex;gap:8px;flex-wrap:wrap;margin-top:16px}
.dacc-f button{border-radius:10px!important;padding:10px 14px!important;font-size:13px!important;font-weight:600;min-height:0!important}
.dacc-f .dacc-b2{background:#fff!important;color:#222!important;border:1px solid #d6d9d6!important}
.dacc-c{text-align:center;margin-top:8px}.dacc-c .link{font-size:12.5px;color:#7a807b}
.pecrow{display:flex;gap:12px;align-items:center;padding:12px 0;border-bottom:1px solid #eef0ed;flex-wrap:wrap}
.pecmid{flex:1;min-width:200px}.pect{font-weight:600;font-size:14px}.pecs{font-size:12.5px;color:#7a807b;margin-top:2px}
.pecb{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.pb{font-size:11px;font-weight:700;border-radius:6px;padding:4px 9px;white-space:nowrap;min-width:96px;text-align:center}
.pb-rdv{background:#e6eefc;color:#2456b3}.pb-ok{background:#e1f1e5;color:var(--g)}.pb-ko{background:#fdecea;color:#b42318}.pb-ret{background:#fdf0dc;color:#a15c00}.pb-rma{background:#efe7fb;color:#6b3fb3}
.acc a.btn.sm{background:#fff;color:#222;border:1px solid #d6d9d6;border-radius:8px;padding:7px 12px;font-size:13px;font-weight:600;text-decoration:none}
.acc-bot{display:grid;grid-template-columns:minmax(0,1.9fr) minmax(0,1fr);gap:16px;align-items:start}
.acc-bot>.card{margin:12px 0}
@media(max-width:1000px){.acc-bot{grid-template-columns:1fr}}
.acc .chg{font-size:12px;color:#777;margin:10px 0 6px}
.acc .chiffres{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}
.acc .chiffres.c4{grid-template-columns:repeat(4,minmax(0,1fr))}
.acc .chiffre{background:#f6f7f5;border:0;border-radius:10px;padding:10px 12px;text-align:left}
.acc .chiffre b{font-size:20px;font-weight:700;white-space:normal}
.acc .chiffre span{display:block;font-size:12px;color:#777;margin-top:2px}
.acc .chiffre:first-child b{color:#111}
.chfoot{display:flex;justify-content:space-between;gap:12px;margin-top:12px;flex-wrap:wrap}
.chfoot .link{font-size:12.5px}
.acc .cons-g{display:block}
.acc .cons-h{display:flex;justify-content:space-between;align-items:center}
.acc .ct,.acc .ct-upsell,.acc .ct-offre,.acc .ct-fidelite,.acc .ct-autre{background:none;border:0;border-bottom:1px solid #eef0ed;border-radius:0;padding:9px 0 9px 16px;position:relative;margin:0}
.acc .ct:last-child{border-bottom:0}
.acc .ct:before{content:"";position:absolute;left:0;top:17px;width:7px;height:7px;border-radius:50%;background:#999}
.acc .ct-upsell:before{background:#2b8a4e}.acc .ct-offre:before{background:#e08a00}.acc .ct-fidelite:before{background:#2f6fd0}.acc .ct-autre:before{background:#d33}
.acc .ct-l{font-size:11.5px;text-transform:none;letter-spacing:0;font-weight:500;color:#777;margin:0}
.acc .ct-t{font-size:14px;font-weight:700}
.acferm #clo-card>.step:first-child,.acferm #clo-card>div:nth-child(2){display:none}
.acc input[type=checkbox]{min-height:0;padding:0;width:16px!important;height:16px;margin:0}
.acc label{display:inline-flex;align-items:center;gap:6px}
.acc .cons-e{background:none!important;border:0!important;color:var(--g)!important;padding:0!important;min-height:0!important}

/* ---- Accueil : coins arrondis (annule le *{border-radius:0}), fond gris, cartes blanches ---- */
body:has(.acc){background:#f4f4f2}
.acc .card,.acc .acc-card{border-radius:12px!important;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.05);border:0!important}
.acc .card .card{border-radius:10px!important;background:#fafaf8;box-shadow:none}
.acc button,.acc input,.acc select,.acc textarea,.acc summary{border-radius:8px!important}
.acc .acc-card{padding:20px}
.acc .pill,.acc .tag,.acc .pec-l{border-radius:999px!important}
.acc .chiffre{border-radius:10px!important}
.acc .acferm,.acc .acaisse{border-radius:12px!important}
.acc .cR{background:#f6f6f3;border:0;border-radius:12px!important;padding:16px}
.acc .acaisse .caisse .card{background:none;box-shadow:none;border:0!important;padding:0;margin:0 0 12px}
.acc .acaisse .caisse .card.ccli{margin:0 0 6px}
.acc .crow{display:flex;gap:8px;align-items:center}
.acc .crow input{flex:1;min-width:0}
.acc .orng{color:#c26a00}
.acc .scanbar{margin:10px 0 14px}
.acc .scanbar input{width:100%;box-sizing:border-box;border:2px solid #2e6b45;min-height:46px;font-size:14px;padding-left:42px;background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='%23555' stroke-width='1.8' stroke-linecap='round'%3E%3Cpath d='M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3M7 12h10'/%3E%3C/svg%3E") 14px center no-repeat}
.acc .favh{display:flex;justify-content:space-between;align-items:center;font-size:12px;color:#666;font-weight:600;margin:12px 0 6px}
.acc .favgrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.acc button.favb{display:flex;flex-direction:column;justify-content:space-between;align-items:flex-start;text-align:left;min-height:74px;padding:10px 12px;background:#f4f4f2;color:#222;border:0;font-weight:500;font-size:12.5px;gap:6px}
.acc button.favb b{color:#2e6b45;font-size:13px}
.acc button.favb:hover{background:#ebebe7}
.acc .favedit{display:flex;gap:8px;margin:4px 0}.acc .favedit input:first-child{flex:1}
.acc .libre .dl{display:flex;gap:8px}.acc .libre .dl .lb{flex:1}.acc .libre .dl .q{width:70px}.acc .libre .dl .p{width:100px}
.acc .cdecide{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:16px 0 4px}
.acc .tk{display:block;border:0!important;border-left:0!important;background:none!important;box-shadow:none!important;padding:0!important;margin:0!important}
.acc .tkh{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:10px;font-size:14px}
.acc .tkl{background:#fff;border-radius:10px!important;padding:10px 12px;margin-bottom:8px}
.acc .tkl1{display:flex;justify-content:space-between;gap:10px;font-size:13px;font-weight:600}
.acc .tku{font-size:11.5px;margin:2px 0 8px;display:flex;align-items:center;gap:4px;flex-wrap:wrap}
.acc input.tkp{border:1px solid #d6d9d6;border-radius:6px;background:#fff;padding:3px 6px;min-height:0;width:68px;text-align:right;font-size:12.5px;font-weight:600;color:#111;cursor:text}.acc input.tkp:hover{border-color:#9aa39c}.acc input.tkp:focus{border-color:var(--g);outline:0}
.acc .tkl2{display:flex;justify-content:space-between;align-items:center}
.acc .qty{display:flex;align-items:center;gap:10px;font-size:13px}
.acc .qty button{width:28px;min-width:28px;height:28px;min-height:28px;padding:0;font-size:15px;line-height:1}
.acc .tkr{display:flex;align-items:center;gap:14px;font-size:12px}
.acc button.link.rouge{color:#b42318}
.acc details.tkrem{margin-top:6px;font-size:12px;color:#777}.acc details.tkrem input{margin:0;width:90px;box-sizing:border-box}.acc .remrow{display:flex;gap:6px;margin-top:4px;align-items:center}.acc .remrow select{width:auto;min-height:0;padding:3px 6px;font-size:12px;margin:0}
.acc .upsrap{background:#fdf1e0;color:#8a4b00;border-radius:8px!important;padding:8px 12px;font-size:12px;margin:10px 0}
.acc .tkt{margin-top:10px;border-top:0}
.acc .tkrow{display:flex;justify-content:space-between;font-size:12.5px;color:#666;margin:4px 0}
.acc .tkpay{display:flex;justify-content:space-between;align-items:baseline;margin:10px 0 12px}
.acc .tkpay span{font-size:14px;font-weight:600}.acc .tkpay b{font-size:30px;font-weight:800}
.acc .paytiles{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.acc button.pt{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:62px;padding:8px;background:#2e6b45;color:#fff;border:1px solid #2e6b45}
.acc button.pt b{font-size:14px;color:inherit}.acc button.pt span{font-size:10.5px;font-weight:500;color:inherit!important;opacity:.9}
.acc button.pt.ptv{background:#fff;color:#222;border:1px solid #d6d9d6}
.acc details.mixte{margin-top:12px;font-size:12px;color:#555}.acc details.mixte summary{cursor:pointer}
.acc .mixte .pay{display:flex;align-items:center;gap:10px;margin:6px 0}.acc .mixte .pay span{width:70px}.acc .mixte .pay input{flex:1}
.acc .espbox{background:#fff;border-radius:10px!important;padding:12px}
.acc .espb{display:flex;gap:8px;margin:8px 0;flex-wrap:wrap}
.acc .espin{width:140px!important;min-height:0;margin:0!important;padding:8px 10px;font-size:13px;border-radius:8px}
.acc .rendu{font-size:15px;margin:6px 0}
.acc .tk.done .bignv{width:100%;min-height:54px;font-size:16px;margin-top:10px}
.acc .avbox2{background:#fff;border-radius:10px!important;padding:10px 12px;margin:8px 0}

.acc .tform{display:flex;gap:8px;align-items:center;margin:4px 0 10px}.acc .tform .lb{flex:1}
.acc .urgl{font-size:12.5px;color:#555;white-space:nowrap}
.acc .urgp{display:inline-block;background:#fdecea;color:#b42318;font-size:11px;font-weight:700;border-radius:999px!important;padding:2px 9px}
.acc .pb{border-radius:999px!important;min-width:0;padding:4px 12px}
.acc .pb-ret{background:#fdf0dc;color:#a15c00}

.clo1{max-width:none}.cR #clo-card{background:none!important;box-shadow:none;padding:0;margin:0}
.clo1 .clot{width:100%;border-collapse:collapse;margin:10px 0}
.clo1 .clot th{font-size:12px;color:#777;font-weight:600;text-align:left;padding:6px 8px;border-bottom:1px solid #e6e8e5}
.clo1 .clot td{padding:10px 8px;border-bottom:1px solid #eef0ed;font-size:14px;vertical-align:middle}
.clo1 .clot input{width:110px;margin:0}
.clo1 .clot td.cok{color:#2e6b45;font-weight:700}.clo1 .clot td.cko{color:#b42318;font-weight:700}
.clo1 .climsg{padding:10px 12px;border-radius:8px;background:#f4f4f2;color:#666;font-size:13px;margin:8px 0}
.clo1 .climsg.ok{background:#e1f1e5;color:#2e6b45;font-weight:700}.clo1 .climsg.ko{background:#fdecea;color:#b42318;font-weight:700}

/* Atelier : design arrondi de la maquette */
body:is(:has(#vues),:has(#pl),:has(.atsub)){background:#f4f4f2}
.sub.atsub{display:flex;align-items:center;gap:6px;margin:0 0 12px}
.sub.atsub button{flex:0 0 auto!important;min-height:34px;margin:0;border-radius:10px!important;border:1px solid #dcdcd6!important;background:#fff!important;color:#111!important;font-size:13px;font-weight:600;padding:4px 14px}
.sub.atsub button[data-act=subEnc]{border-color:transparent!important;background:none!important;color:#666!important}
.sub.atsub button[data-act=subEnc]:not(.sec){background:#fff!important;color:#111!important;border-color:#e2e2dc!important;box-shadow:0 1px 2px rgba(0,0,0,.08)}
.sub.atsub button[data-act=creer]:not(.sec){background:#1d6b24!important;border-color:#1d6b24!important;color:#fff!important}
body:is(:has(#vues),:has(#pl)) .vues{gap:6px;margin:0 0 12px}
body:is(:has(#vues),:has(#pl)) .vues button[class]{flex:0 0 auto;min-height:32px;margin:0;border-radius:999px!important;border:1px solid #dcdcd6!important;background:#fff!important;color:#333!important;font-size:13px;font-weight:600;padding:2px 12px}
body:is(:has(#vues),:has(#pl)) .vues button.on[class]{background:#111!important;border-color:#111!important;color:#fff!important}
body:is(:has(#vues),:has(#pl)) .vues button b{margin-left:5px;background:none!important;color:#777;border-radius:0;padding:0;font-size:13px;font-weight:600}
body:is(:has(#vues),:has(#pl)) .vues button.on b{background:rgba(255,255,255,.22);color:#fff}
body:has(#vues) .kan{grid-template-columns:repeat(6,minmax(215px,1fr));gap:12px}
body:has(#vues) .kcol{background:#ebebe7;border:0;border-radius:14px;padding:10px}
body:has(#vues) .khead{display:flex;align-items:center;gap:7px;border:0!important;text-transform:none;letter-spacing:0;font-size:13px;color:#111!important;padding:2px 4px 6px}
body:has(#vues) .khead::before{content:"";width:8px;height:8px;border-radius:50%;background:#999}
body:has(#vues) .khead.k-rdv::before{background:#2f6fd0}body:has(#vues) .khead.k-dg::before{background:#2471a3}body:has(#vues) .khead.k-af::before{background:#1d6b24}body:has(#vues) .khead.k-rp::before{background:#e67e22}body:has(#vues) .khead.k-ap::before{background:#c0392b}body:has(#vues) .khead.k-pr::before{background:#1d6b24}
body:has(#vues) .khead b{float:none;margin-left:2px;color:#777;font-weight:600}
body:has(#vues) .kcol .tk,body:has(#vues) .grid .tk{border:1px solid #e6e6e1!important;border-radius:12px!important;background:#fff;padding:10px 12px;margin:8px 0;box-shadow:0 1px 2px rgba(0,0,0,.04);font-size:13px}
body:has(#vues) .tk.ex{box-shadow:0 0 0 2px #c0392b;background:#fff5f4}
body:has(#vues) .tk .l1{font-size:13px}
body:has(#vues) .tk .tag{border-radius:999px!important;font-size:11px;padding:1px 8px}
body:has(#vues) .kvide{padding:6px 4px;font-size:12px}
body:has(#pl) #pl button,body:has(#pl) #pl .card,body:has(#pl) #pl input,body:has(#pl) #pl select{border-radius:10px!important}
body:has(#pl) #pl .card{background:#fff;border:1px solid #e6e6e1}

/* Planning : design maquette */
body:has(#pl) .pctl{display:flex;flex-wrap:wrap;gap:8px;align-items:center;background:none!important;border:0!important;box-shadow:none!important;padding:0!important;margin:0 0 12px}
body:has(#pl) .pctl .prow{display:contents}
body:has(#pl) .pctl .prow:last-child{display:none}
body:has(#pl) .pctl button,body:has(#pl) .pctl select,body:has(#pl) .pctl input{min-height:34px;height:34px;margin:0;padding:0 12px;font-size:13px;font-weight:600;border-radius:10px!important;border:1px solid #dcdcd6!important;background:#fff!important;color:#111!important;width:auto;flex:0 0 auto}
body:has(#pl) .pctl input[type=date]{flex:0 0 auto;width:140px}
body:has(#pl) .pctl button:not(.sec){background:#111!important;color:#fff!important;border-color:#111!important}
body:has(#pl) .pctl b{font-size:14px;margin:0 4px}
body:has(#pl) .pwrap{border:1px solid #e6e6e1;border-radius:14px;background:#fff;max-height:74vh}
body:has(#pl) .pth{background:#fff;color:#111;border-bottom:1px solid #e6e6e1;font-size:13px;height:auto;line-height:1.3;padding:8px 4px}
body:has(#pl) .pth.today{background:#e9f5ee;color:#1d6b24}
body:has(#pl) .ptc .pth{color:#888}
body:has(#pl) .pcol,body:has(#pl) .ptc{border-right:1px solid #eeeeea}
body:has(#pl) .pbody{background:repeating-linear-gradient(to bottom,#e2e2dc 0,#e2e2dc 1px,transparent 1px,transparent 88px),repeating-linear-gradient(to bottom,#f3f3f0 0,#f3f3f0 1px,transparent 1px,transparent 22px)}
body:has(#pl) .pcard{border-radius:8px!important;border-width:1px;border-left-width:4px;box-shadow:none}
body:has(#pl) .pside.card{background:#fff;border:1px solid #e6e6e1;border-radius:14px!important;box-shadow:none;padding:12px}
body:has(#pl) .pside .pf{min-height:30px;height:30px;padding:0 12px;border-radius:999px!important;border:1px solid #dcdcd6!important;background:#fff!important;color:#333!important;font-size:12px;font-weight:600}
body:has(#pl) .pside .pf.on{background:#1d6b24!important;border-color:#1d6b24!important;color:#fff!important}
body:has(#pl) .pside .pcard.ucard{position:static;border-radius:10px!important;border:1px solid #e6e6e1;border-left:4px solid #2f6fd0;background:#fff;padding:8px 10px;margin:8px 0;font-size:12px}
body:has(#pl) .pside .pcard.ucard.late{border-left-color:#c0392b;background:#fff}
body:has(#pl) .pside .pcard.ucard.abs{border-left-color:#d9a400}
body:has(#pl) .tchip{border-radius:999px}

/* Nouvelle prise en charge : design maquette */
body:has(.cx){background:#f4f4f2}
.cx{max-width:1180px;margin:0 auto}
.cxt{display:flex;align-items:baseline;gap:14px;margin:6px 0 14px}.cxt h2{margin:0;font-size:22px}.cxnote{margin-left:auto;font-size:12px}
.cxback{font-size:13px;color:#555!important;min-height:0;padding:0}
.cxg{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:16px;align-items:start}
@media(max-width:900px){.cxg{grid-template-columns:1fr}}
.cxm{display:flex;flex-direction:column;gap:14px}
.cxs{background:#fff;border:1px solid #e6e6e1!important;border-radius:14px!important;padding:16px 18px}
.cxh{display:flex;align-items:center;gap:10px;margin-bottom:12px;font-size:15px}
.cxn{width:22px;height:22px;border-radius:50%!important;background:#2d5a3d;color:#fff;font-size:12px;font-weight:700;display:inline-flex;align-items:center;justify-content:center}
.cx input:not([type=checkbox]):not([type=file]),.cx select,.cx textarea{border-radius:8px!important;border:1px solid #dcdcd6!important;background:#fff;font-size:13px;min-height:36px;padding:6px 10px;margin:0;width:100%}
.cx textarea{min-height:56px}
.cx2{display:grid;grid-template-columns:1fr 1fr;gap:10px}.cx3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px}
@media(max-width:700px){.cx2,.cx3{grid-template-columns:1fr}}
.cxl{font-size:12px;margin:10px 0 6px}
.cxrow{display:flex;gap:8px}.cxrow input{flex:1}
.cxseg{display:inline-flex;background:#ebebe7;border-radius:9px;padding:2px;gap:2px;margin-bottom:10px}
.cxseg button{min-height:28px;border:0!important;border-radius:7px!important;background:none!important;color:#555!important;font-size:12px;font-weight:600;padding:2px 12px}
.cxseg button.on{background:#fff!important;color:#111!important;box-shadow:0 1px 2px rgba(0,0,0,.1)}
.cxcli{display:flex;justify-content:space-between;align-items:center;gap:10px}
.cxch{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.cxc{min-height:30px;border:1px solid #dcdcd6!important;border-radius:999px!important;background:#fff!important;color:#222!important;font-size:12px;font-weight:600;padding:2px 12px;cursor:pointer;margin:0}
.cxc.on{background:#e3efe6!important;border-color:#2d5a3d!important;color:#1d4a2c!important}
.cxk{display:inline-flex;gap:6px;align-items:center;font-size:13px;margin:0}.cxk input,.cx .cxch input[type=checkbox]{width:auto;margin:0}
.cxdate{margin-top:8px;width:auto!important;min-width:150px}
.cxtiles{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-top:10px}
@media(max-width:900px){.cxtiles{grid-template-columns:repeat(2,1fr)}}
.cxtile{position:relative;display:flex;flex-direction:column;justify-content:space-between;min-height:62px;text-align:left;background:#fff!important;border:1px solid #e0e0da!important;border-radius:10px!important;padding:9px 10px;color:#222!important;font-size:12px;font-weight:500;margin:0;cursor:pointer}
.cxtile b{color:#1d4a2c;font-size:13px;margin-top:6px}
.cxtile.on{border-color:#2d5a3d!important;background:#eef6f0!important}
.cxtile i{position:absolute;top:6px;right:6px;background:#2d5a3d;color:#fff;border-radius:50%;width:18px;height:18px;font-size:11px;font-style:normal;display:flex;align-items:center;justify-content:center}
.cxd{margin-top:10px;font-size:12px}.cxd summary{cursor:pointer;color:#444}
.cx .scanbar,.cx .prodbox input{border-radius:10px!important}
.cxside{position:sticky;top:104px}
.cxside .cxs{padding:16px}
.cxrh{font-weight:700;font-size:14px;margin-bottom:8px}
.cxb{background:#e3efe6;color:#1d4a2c;border-radius:999px;padding:2px 10px;font-size:11px;font-weight:600}
.cxln{display:flex;align-items:center;gap:8px;font-size:13px;padding:4px 0}.cxlt{flex:1;min-width:0}.cxp{white-space:nowrap}
.dpv{font-size:14px;color:#1b1f1c}.dpbar{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin:6px 0 10px}.dppills{display:flex;gap:8px;flex-wrap:wrap}
.dpv .dpp{border-radius:999px!important;background:#fff!important;color:#1b1f1c!important;border:1px solid #d9dcd8!important;padding:6px 14px!important;min-height:0!important;font-size:13px!important;font-weight:600;margin:0}.dpv .dpp span{font-size:12px;opacity:.7;margin-left:4px}.dpv .dpp.on{background:#111!important;color:#fff!important;border-color:#111!important}
.dpv .dpnew{border-radius:10px!important;background:#2e7d32!important;color:#fff!important;padding:8px 14px!important;min-height:0!important;font-size:13px!important;margin:0}
.dprules{display:flex;gap:10px;align-items:center;background:#fff;border:1px solid #e3e6e2;border-radius:12px;padding:10px 14px;font-size:13px;color:#555;margin-bottom:14px}.dprules .dpi{flex:0 0 18px;height:18px;border:1px solid #888;border-radius:50%;font-size:11px;display:flex;align-items:center;justify-content:center;color:#666}
.dpgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,380px));gap:14px;align-items:start}.dpvide{padding:20px;color:#777}
.dpc{background:#fff;border:1px solid #e3e6e2;border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:10px}.dpph{height:190px;border-radius:12px;background:#ececea;color:#666;display:flex;align-items:center;justify-content:center;font-size:13px}
.dpt{display:flex;justify-content:space-between;gap:10px}.dpn{font-size:12px;display:flex;gap:6px;align-items:center}.dpm{font-size:16px;font-weight:700;margin:2px 0}.dppx{text-align:right}.dppx b{display:block;font-size:22px;font-weight:800;white-space:nowrap}.dppx span{font-size:12px;color:#777}
.dpcalc{background:#f6f7f5;border-radius:10px;padding:8px 12px;font-size:13px}.dpcalc>div{display:flex;justify-content:space-between;gap:10px;padding:2px 0;color:#444}.dpcalc .dptot{border-top:1px solid #e1e4df;margin-top:4px;padding-top:5px;font-weight:800;color:#1b1f1c}.dpcalc .dptot span:last-child{color:#2e7d32}
.dplk{color:#1b1f1c;text-decoration:underline}
.dpact{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.dpact button,.dpact .dpa{border-radius:10px!important;padding:8px 12px!important;min-height:0!important;font-size:13px!important;margin:0}.dpact .dpa{border:1px solid #d6d9d6;background:#fff;color:#1b1f1c;text-decoration:none}
.dpmore{margin-left:auto;position:relative}.dpmore summary{cursor:pointer;font-size:13px;color:#555;list-style:none;padding:6px 8px}.dpmore summary::-webkit-details-marker{display:none}.dpmenu{position:absolute;right:0;top:100%;z-index:5;background:#fff;border:1px solid #e3e6e2;border-radius:12px;padding:6px;box-shadow:0 6px 20px rgba(0,0,0,.12);display:flex;flex-direction:column;gap:4px;min-width:230px}.dpmenu button{text-align:left;width:100%}
.sub.atsub .atti{font-size:22px;font-weight:700;margin:0 10px 0 0}.sub.atsub .atabs{display:flex;gap:2px;background:#e9e9e4;border-radius:12px;padding:3px}.sub.atsub .atabs button{border-radius:9px!important;min-height:30px!important;border-color:transparent!important}.sub.atsub .spacer{flex:1}
.dvl{font-size:14px}.dvsr{position:relative;max-width:340px;margin:0 0 12px}.dvsr .dvsi{position:absolute;left:12px;top:8px;color:#888}.dvsr input{width:100%;box-sizing:border-box;border-radius:10px!important;border:1px solid #dcdcd6!important;background:#fff!important;padding:8px 12px 8px 32px!important;margin:0!important;min-height:0!important}
.dvtw{background:#fff;border:1px solid #e3e6e2;border-radius:14px;overflow:hidden}.dvt{width:100%;border-collapse:collapse}.dvt th{font-size:12px;font-weight:600;color:#777;text-align:left;padding:10px 12px;border-bottom:1px solid #eceee9}.dvt td{padding:8px 12px;border-bottom:1px solid #f1f2ef;vertical-align:middle}.dvt tr:last-child td{border-bottom:0}.dvt .n{text-align:right}.dvt td.n{white-space:nowrap}
.dvn{color:#1b1f1c;font-weight:700;text-decoration:underline}.dvk{color:#555;font-size:13px;text-decoration:none}.dva{white-space:nowrap}.dva button{border-radius:10px!important;padding:6px 12px!important;min-height:0!important;font-size:13px!important;margin:0 0 0 6px}
.dvp{display:inline-block;border-radius:999px;padding:2px 10px;font-size:12px;font-weight:600}.dvp.bl{background:#e6edfb;color:#2a4f9c}.dvp.or{background:#fdeedc;color:#a05a12}.dvp.ve{background:#e3f1e5;color:#2a6b34}
.cmcl{margin-top:6px}.cmcrow{display:flex;align-items:center;gap:12px;background:#f6f7f5;border-radius:12px;padding:8px 12px;margin-top:8px}.cmcrow .cmcnm{flex:1;min-width:0}.cmcrow .cmcnm b{font-size:14px}.cmcrow .cxsub{margin-top:2px}.cmcrow .caxt{margin:0;padding:0}.cmcrow .cxp{min-width:70px;text-align:right}
.cspov{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:10000;display:flex;align-items:center;justify-content:center;padding:16px}.cspop{background:#fff;border-radius:16px;padding:20px 22px;width:100%;max-width:460px;box-shadow:0 12px 40px rgba(0,0,0,.25)}.cspop h3{margin:0 0 4px;font-size:18px}.cspn{color:#4b5a4f;font-size:13px;margin-bottom:12px}.csin{width:100%;font-size:20px;font-weight:700;text-transform:uppercase;letter-spacing:1px;padding:10px 12px;border:2px solid #1f5d3a;border-radius:10px;box-sizing:border-box}.csch{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0;max-height:170px;overflow:auto}.cschip{border:1px solid #d5dad3;background:#f6f7f5;border-radius:999px;padding:5px 12px;font-size:13px;font-weight:600;cursor:pointer}.cschip:hover{background:#e8efe9}.cschip.on{background:#1f5d3a;border-color:#1f5d3a;color:#fff}.csbt{display:flex;gap:8px;align-items:center;margin-top:6px}.csok{background:#1f5d3a;color:#fff;border:0;border-radius:10px;padding:9px 16px;font-weight:600;cursor:pointer}.cscan{border-radius:10px;padding:9px 14px;cursor:pointer}
.fxh{position:static!important}.fxside{position:static!important}
.cxl2{padding:6px 0;border-bottom:1px solid #eef0ed}.cxl2 .cxln{padding:0}.cxsub{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:11.5px;color:#7a807b;margin-top:3px}.cxsub input{width:64px!important;min-height:0!important;margin:0!important;padding:3px 6px!important;font-size:12px!important;border:1px solid #d6d9d6!important;border-radius:6px!important;background:#fff!important;text-align:right}.cxsub .cxrem{margin-left:auto}.cxsub .cxrem input{width:62px!important}.cxsub select.cxrt{width:auto!important;min-height:0!important;margin:0 4px 0 6px!important;padding:2px 4px!important;font-size:12px!important;border:1px solid #d6d9d6!important;border-radius:6px!important;background:#fff!important}
.cxq{display:inline-flex;align-items:center;gap:6px}.cxq button{width:22px;height:22px;min-height:0;padding:0;border-radius:50%!important;border:1px solid #ccc!important;background:#fff!important;color:#111!important;font-size:13px;line-height:1;margin:0}
.cxtot{display:flex;justify-content:space-between;align-items:baseline;border-top:1px solid #e6e6e1;margin-top:8px;padding-top:10px}.cxtot b{font-size:22px}
.cxac{background:#f4f4f2;border-radius:10px;padding:10px;margin-top:10px}
.cxac .seg{display:flex;gap:4px;margin-top:6px}.cxac .seg button{flex:1;min-height:30px;border-radius:8px!important;border:1px solid #dcdcd6!important;background:#fff!important;color:#222!important;font-size:12px;font-weight:600;padding:0 4px;margin:0}.cxac .seg button.on{background:#e3efe6!important;border-color:#2d5a3d!important}
.cxgo{width:100%;margin-top:14px;min-height:42px;border-radius:10px!important;background:#2d5a3d!important;color:#fff!important;border:0!important;font-size:14px;font-weight:700}
.cxsec{width:100%;margin-top:8px;min-height:40px;border-radius:10px!important;background:#fff!important;color:#222!important;border:1px solid #dcdcd6!important;font-size:13px;font-weight:600}
.cxlinks{display:flex;justify-content:space-between;margin-top:10px}.cxlinks .link{font-size:12px;min-height:0;padding:0}
.cx .link{background:none;border:0;color:#2d5a3d;font-weight:600;cursor:pointer;min-height:0;padding:0;margin:0;text-decoration:none}
.cx .pecnb{width:auto;min-height:30px}
.pclos{position:absolute;left:0;right:0;background:repeating-linear-gradient(135deg,#f1f1ee 0,#f1f1ee 6px,#f8f8f6 6px,#f8f8f6 12px);pointer-events:none;z-index:0}

/* Devis : design maquette */
.cxdl{background:#f4f4f2;border-radius:10px;padding:10px;margin-bottom:8px}
.cxdt{display:flex;align-items:center;gap:8px}
.cx .cxdn{flex:1;border:0!important;background:transparent!important;font-weight:700;min-height:28px;padding:0}
.cxdq{display:flex;align-items:center;gap:8px;margin-top:6px}
.cx .cxqi{width:38px;text-align:center;min-height:28px;padding:2px}
.cx .cxpi{width:84px;min-height:28px;padding:2px 8px;text-align:right}
.cx .cxsi{margin-top:6px;min-height:30px;font-size:12px}
.cxdl .link{color:#999!important}
.cxdq .cxk{white-space:nowrap;font-size:12px}.cxdq .cxq button{width:24px!important;height:24px!important;min-width:24px!important;flex:0 0 24px}

body:has(.cx) .cmcseg{display:inline-flex;margin:0 8px;white-space:nowrap}
body:has(.cx) .cmcseg button{padding:6px 12px;font-size:12px}
body:has(.cx) .cmcseg button.cmcrouge{color:#b91c1c}
body:has(.cx) .cmcvert{color:#3d6b47;font-size:17px}
body:has(.cx) .cxck{display:inline-flex;gap:6px;align-items:center;margin-right:16px;font-size:13px}
body:has(.cx) .cxck input{width:auto;margin:0}

.acc .tkl3 .tkl1{align-items:center}.acc .tkl3 .tkn{flex:1}.acc .tkl3 .qty{display:inline-flex;align-items:center;gap:6px}.acc .tkl3 .qty button{width:24px;height:24px;padding:0;border-radius:50%!important}
.acc .tkl3 .cxrem{display:inline-flex;align-items:center;gap:4px;margin-left:auto}.acc .tkl3 .cxrem select{width:auto;margin:0;padding:3px 6px;font-size:11.5px}.acc .tkl3 .cxrem input{width:70px;margin:0;padding:3px 6px;font-size:11.5px}

.acc .paytiles{gap:6px}.acc button.pt,.acc button.pt.ptv{background:#fff!important;color:#222!important;border:1px solid #dcdcd6!important;border-radius:8px!important;min-height:44px;flex-direction:column}
.acc button.pt:hover{background:#eaf2ec!important;border-color:#2d5a3d!important}.acc button.pt b{font-size:13px;font-weight:600}.acc button.pt span{font-size:10.5px;color:#7a807b!important}
.acc .tkpay{border-top:1px solid #e3e5e0;padding-top:10px}.acc .tkpay span{font-weight:500}.acc .tkpay b{font-size:26px}
.acc details.mixte{margin-top:8px;font-size:12px}
.acc .cxk{display:inline-flex;gap:6px;align-items:center;font-size:13px;margin:0}
.acc .cxk input,.acc .cx .cxch input[type=checkbox]{width:auto;margin:0}
.acc .cxrh{font-weight:700;font-size:14px;margin-bottom:8px}
.acc .cxln{display:flex;align-items:center;gap:8px;font-size:13px;padding:4px 0}
.acc .cxlt{flex:1;min-width:0}
.acc .cxp{white-space:nowrap}
.acc .cxl2{padding:6px 0;border-bottom:1px solid #eef0ed}
.acc .cxl2 .cxln{padding:0}
.acc .cxsub{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:11.5px;color:#7a807b;margin-top:3px}
.acc .cxsub input{width:64px!important;min-height:0!important;margin:0!important;padding:3px 6px!important;font-size:12px!important;border:1px solid #d6d9d6!important;border-radius:6px!important;background:#fff!important;text-align:right}
.acc .cxsub .cxrem{margin-left:auto}
.acc .cxsub .cxrem input{width:62px!important}
.acc .cxsub select.cxrt{width:auto!important;min-height:0!important;margin:0 4px 0 6px!important;padding:2px 4px!important;font-size:12px!important;border:1px solid #d6d9d6!important;border-radius:6px!important;background:#fff!important}
.acc .cxq{display:inline-flex;align-items:center;gap:6px}
.acc .cxq button{width:22px;height:22px;min-height:0;padding:0;border-radius:50%!important;border:1px solid #ccc!important;background:#fff!important;color:#111!important;font-size:13px;line-height:1;margin:0}
.acc .cxtot{display:flex;justify-content:space-between;align-items:baseline;border-top:1px solid #e6e6e1;margin-top:8px;padding-top:10px}
.acc .cxtot b{font-size:22px}
.acc .cxgo{width:100%;margin-top:14px;min-height:42px;border-radius:10px!important;background:#2d5a3d!important;color:#fff!important;border:0!important;font-size:14px;font-weight:700}
.acc .cxsec{width:100%;margin-top:8px;min-height:40px;border-radius:10px!important;background:#fff!important;color:#222!important;border:1px solid #dcdcd6!important;font-size:13px;font-weight:600}
.acc .cxlinks{display:flex;justify-content:space-between;margin-top:10px}
.acc .cxlinks .link{font-size:12px;min-height:0;padding:0}
.acc .tk{background:#fff;border:1px solid #e6e6e1;border-radius:14px!important;padding:16px}.acc .tk .tkh b{font-weight:700;font-size:14px}
.acc .tk .cxtot span{font-size:14px;font-weight:500}.acc .tk .cxsub .cxrem{margin-left:auto}.acc .tk .tkl2,.acc .tk .link.rouge{font-size:12px}

.cxl2 .cxq input.cxqi{width:34px!important;min-width:0;flex:none;text-align:center;padding:2px!important;min-height:24px;margin:0}
.cxl2 .cxlt input.cxdn{width:100%!important;min-width:0}
.cxl2 .cxsub .link,.cxl2 .cxsub button.link{font-size:11.5px!important;min-height:0!important;padding:0!important;font-weight:600;width:auto}
.cxl2 .cxsub input.cxpu{width:64px!important}

.acc .cR{background:#fff!important;border:1px solid #e6e6e1!important;border-radius:14px!important;padding:16px!important}
.acc .tk{background:none!important;border:0!important;padding:0!important;border-radius:0!important}
.acc .tkh{margin-bottom:8px}.acc .tkh b{font-size:14px}
.acc .cR .paytiles{margin-top:10px}

.cxac .seg,.acc .paytiles{display:inline-flex!important;background:#ebebe7;border-radius:9px;padding:2px;gap:2px;margin:6px 0;grid-template-columns:none}
.cxac .seg button,.acc button.pt,.acc button.pt.ptv{min-height:28px!important;border:0!important;border-radius:7px!important;background:none!important;color:#555!important;font-size:12px;font-weight:600;padding:2px 14px!important;flex:none!important;flex-direction:row!important;box-shadow:none}
.cxac .seg button.on{background:#fff!important;color:#111!important;box-shadow:0 1px 2px rgba(0,0,0,.1)}
.acc button.pt span{display:none}.acc button.pt b{font-size:12px!important;font-weight:600}
.acc button.pt:hover{background:#fff!important;color:#111!important}

.caplab{font-size:12px;color:#7a807b;font-weight:600;margin:12px 0 2px}
.caxt{display:flex;justify-content:space-between;align-items:center;margin-top:5px}.caxt .cxseg{margin:0}
.caxt .link.rouge{font-size:12px;min-height:0;padding:0}
.cxac{background:none!important;padding:0!important}
.cxac .caplab{margin-top:12px}

.acc .cR{position:sticky;top:104px;align-self:start}
.acc .cgrid{align-items:start}

/* Fiche de prise en charge : refonte (maquette) */
.fx{display:flex;flex-direction:column;gap:14px;max-width:1280px;margin:0 auto}
.fx .card{margin:0;border:0!important;border-left:0!important;border-radius:12px;box-shadow:0 1px 2px rgba(20,20,18,.06),0 0 0 1px rgba(20,20,18,.05)!important;padding:18px}
.fxh{position:sticky;top:58px;z-index:8;display:flex;flex-direction:column;gap:14px}
.fxh1{display:flex;flex-wrap:wrap;gap:12px 20px;align-items:flex-start;justify-content:space-between}
.fxid{min-width:0;flex:1 1 380px}
.fx button.link.fxback{font-size:13px;color:#6b6b66!important;text-decoration:none;padding:0;min-height:0}
.fxt{font-size:24px;font-weight:700;margin-top:2px}
.fxexp{color:#b42318;font-size:14px;font-weight:800;vertical-align:middle}
.fxs{font-size:14px;color:#33332f;margin-top:3px}.fxs a{color:var(--g,#2e6b45);font-weight:600}.fxs button.link{font-size:14px;padding:0;min-height:0;color:var(--g,#2e6b45);font-weight:600}
.fxtot{text-align:right;display:flex;flex-direction:column;align-items:flex-end;gap:4px}.fxtot span:first-child{font-size:12px;color:#6b6b66}.fxtot b{font-size:28px;line-height:1.1}
.fx .tag.neutre{background:#ededE9;color:#55554f}
.fxbtns{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.fxbtns>button{width:auto;margin:0;min-height:40px;padding:0 16px}
.fxmenu{position:relative}.fxmenu summary{list-style:none}.fxmenu summary::-webkit-details-marker{display:none}
.fxsum{display:inline-flex;align-items:center;min-height:40px;padding:0 16px;border:1px solid #dadad5;border-radius:8px;background:#fff;font-size:15px;font-weight:600;cursor:pointer;color:#1c1c1a}
.fxghost{border-color:transparent;color:#55554f}
.fxr{margin-left:auto}.fxr .fxpop{right:0;left:auto}
.fxpop{position:absolute;top:46px;left:0;z-index:20;background:#fff;border-radius:10px;box-shadow:0 8px 28px rgba(0,0,0,.16);padding:6px;display:flex;flex-direction:column;min-width:300px}
.fxpop button{width:100%;margin:0;text-align:left;justify-content:flex-start;background:none!important;color:#1c1c1a!important;border:0!important;min-height:40px;padding:0 12px;font-weight:500;letter-spacing:0;border-radius:8px}
.fxpop button:hover{background:#f1f1ee!important}.fxpop button.rouge{color:#b42318!important}.fxpop button.on{color:#1f4d31!important;font-weight:700}
.fxpecp{display:flex;align-items:center;gap:6px}.fxpecp select{width:auto;margin:0}
.fxsteps{display:flex;gap:4px;overflow-x:auto;padding-top:14px;border-top:1px solid #ebebe7}
.fxst{flex:1 1 0;min-width:92px;display:flex;flex-direction:column;gap:6px;text-align:left;background:none!important;border:0!important;padding:0!important;margin:0;min-height:0!important;color:#8a8a85!important;font-size:12px;font-weight:500;letter-spacing:0;cursor:pointer}
div.fxst{cursor:default}
.fxst i{display:block;height:6px;border-radius:99px;background:#e3e3de}
.fxst.fait i,.fxst.cur i{background:var(--g,#2e6b45)}.fxst.fait{color:#55554f!important}.fxst.cur{color:#1c1c1a!important;font-weight:700}
.fxnext{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.fxnext>button:first-child{width:auto;margin:0;min-height:40px;padding:0 16px}
.fx button.fxchip{width:auto;margin:0;min-height:30px!important;padding:0 12px!important;border-radius:99px!important;border:1px solid #dadad5!important;background:#fff!important;color:#55554f!important;font-size:12px;font-weight:600;letter-spacing:0}
.fx button.fxchip.on{border-color:#9a4b0b!important;background:#fdf0e1!important;color:#9a4b0b!important}
.fxalert{font-size:13px;color:#8a4b00;background:#fff6e5;border-radius:10px;padding:10px 14px}
.fxgrid{display:flex;flex-wrap:wrap;gap:14px;align-items:flex-start}
.fxmain{flex:999 1 620px;min-width:0;display:flex;flex-direction:column;gap:14px}
.fxside{flex:1 1 300px;min-width:0;position:sticky;top:300px}
.fxside .card .card{box-shadow:none!important;padding:0;margin:0 0 16px;border-radius:0}
.fxside .card .step{font-size:12px;color:#6b6b66;font-weight:600;margin-bottom:6px}
.fxside .actions{flex-wrap:wrap;gap:6px}.fxside .actions button{min-height:32px;padding:0 12px;font-size:13px;width:auto;margin:0}
.fxh2{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:10px}.fxh2 b{font-size:16px}
.fx .step{font-size:13px;color:#6b6b66;font-weight:600;letter-spacing:0;text-transform:none}
.fxdv .dv-d{display:flex;flex-direction:column;gap:6px}
.fxdv table{width:100%;border-collapse:separate;border-spacing:0 6px}
.fxdv table tr:first-child th{font-size:11px;color:#8a8a85;font-weight:600;padding:0 10px;border:0}
.fxdv table td{background:#f7f7f5;border:0;padding:10px}
.fxdv table td:first-child{border-radius:10px 0 0 10px}.fxdv table td:last-child{border-radius:0 10px 10px 0}
.fxdv .dvact{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}.fxdv .dvact button{min-height:26px;padding:0 8px;font-size:11px;width:auto;margin:0;letter-spacing:0}
details.fxadd{border:1px dashed #cfcfc9;border-radius:10px;padding:10px 12px;margin:6px 0}
details.fxadd>summary{cursor:pointer;font-weight:600;color:var(--g,#2e6b45);font-size:14px}
.fxdv .tot{font-size:22px;padding-top:10px;border-top:1px solid #ebebe7;margin-top:6px}
.fxpan{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px}.fxpan label span{display:block;font-size:12px;color:#6b6b66;font-weight:600;margin-bottom:6px}.fxpan textarea{margin:0}
.fxpan>div{grid-column:1/-1}.fxpan>div button{width:auto;margin:0}
details.fxmsg>summary{cursor:pointer;font-weight:600;font-size:14px;color:#55554f}details.fxmsg .card{box-shadow:none!important;padding:10px 0 0}
.fxhist .hist{display:flex;gap:10px;border-top:1px solid #f0f0ec;padding:6px 0;margin:0;font-size:13px}.fxhist .hist .muted{min-width:92px;font-size:12px}
.fxnote{display:flex;gap:8px;margin-top:8px}.fxnote input{flex:1;margin:0}.fxnote button{width:auto;margin:0}
@media (max-width:900px){.fxh{position:static}.fxside{position:static}}

.fx .devis2.fxdv{display:block}
.fx .devis2.fxdv .dv-d{position:static;max-height:none;overflow:visible;font-size:14px}
.fx .fxdv .dv-d td:first-child{width:auto}
.fx .fxdv .dv-d td{border-top:0;vertical-align:middle}
.fx .fxdv .dvact{display:flex;flex-wrap:wrap;gap:4px}
.fx .fxdv .dvact button{background:#fff!important;border:1px solid #e0e0db!important;color:#55554f!important;border-radius:6px!important}
.fx .fxdv .dv-d .step{font-size:12px;color:#6b6b66;margin:10px 0 0}
.fxside .card .step{background:none!important;border:0!important;padding:0!important;margin:0 0 6px!important;font-size:12px!important;color:#6b6b66!important;font-weight:600!important}
.fxside .card{background:#fff!important}
.fxside .card .card{background:none!important}
.fxside .actions button,.fxside .actions .sec{border:1px solid #dadad5!important;background:#fff!important;color:#1c1c1a!important;border-radius:99px!important;font-weight:500}
.fxside .actions button:not(.sec){background:#e3f0e7!important;border-color:var(--g,#2e6b45)!important;color:#1f4d31!important}
.fxside select,.fxside input{margin:0}
.fx .card .step:first-child{background:none}
.fx .fxmain>.card>.step{background:none!important;border:0!important;padding:0!important;margin:0 0 8px!important;font-size:16px!important;color:#1c1c1a!important;font-weight:700!important}

.dvbar{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.dvbar .dvsr{flex:0 1 340px}
.dvmag{display:flex;background:#eaeae6;border-radius:10px;padding:3px}
.dvmag button{width:auto;margin:0;min-height:34px;padding:0 14px;border:0!important;background:transparent!important;color:#55554f!important;font-size:13px;font-weight:600;letter-spacing:0;border-radius:8px}
.dvmag button.on{background:#fff!important;color:#1c1c1a!important;box-shadow:0 1px 2px rgba(0,0,0,.08)}
.dvmt{font-size:11px;font-weight:600;color:#55554f;background:#ededE9;border-radius:99px;padding:1px 8px;margin-left:6px}

.dvcl{margin-top:10px;border:1px solid #e4e4df;border-radius:12px;overflow:hidden;background:#fff}
.dvcc{display:flex;align-items:center;gap:12px;width:100%;margin:0;padding:12px 14px;min-height:0;background:#fff!important;border:0!important;border-bottom:1px solid #efefeb!important;border-radius:0;text-align:left;color:#1c1c1a!important;font-weight:400;letter-spacing:0;box-shadow:none}
.dvcl .dvcc:last-child{border-bottom:0!important}
.dvcl .dvcc:hover{background:#f6f8f5!important}
.dvcc.on{margin-top:4px;border:1px solid #cfe0d2!important;background:#f3f8f3!important;border-radius:12px}
.dvav{flex:0 0 38px;width:38px;height:38px;border-radius:50%!important;padding:0!important;background:#e3eee5;color:#1f5f33;font-weight:700;font-size:14px;display:flex;align-items:center;justify-content:center}
.dvci{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.dvci b{font-size:15px;font-weight:600;color:#1c1c1a}
.dvci span{font-size:13px;color:#6b6b65;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dvci i{font-style:normal;margin:0 8px;color:#bbb}
.dvcgo{font-size:13px;font-weight:600;color:#1f5f33;white-space:nowrap}
.dvcc.on .link{width:auto;margin:0;font-size:13px}

.pslist{margin-top:8px;border:1px solid #e4e4df;border-radius:12px;overflow:hidden;background:#fff}
.psrow{display:flex;align-items:center;gap:14px;width:100%;margin:0;padding:10px 14px;min-height:0;background:#fff!important;border:0!important;border-bottom:1px solid #efefeb!important;border-radius:0;text-align:left;color:#1c1c1a!important;font-weight:400;letter-spacing:0;box-shadow:none}
.pslist .psrow:last-child{border-bottom:0!important}
.pslist .psrow:hover{background:#f6f8f5!important}
.psi{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.psi b{font-size:14px;font-weight:600;color:#1c1c1a}
.psi span{font-size:12.5px;color:#6b6b65;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.psi em{font-style:normal;font-size:11.5px;color:#9a9a93}
.psr{flex:0 0 auto;display:flex;flex-direction:column;align-items:flex-end;gap:4px}
.psr b{font-size:14px;font-weight:700;color:#1c1c1a}
.psst{font-size:11.5px;font-weight:600;border-radius:99px;padding:1px 8px;background:#efefeb;color:#55554f}
.psst.ok{background:#e3eee5;color:#1f5f33}
.psst.ko{background:#fbe9e6;color:#a1382b}
.psst b{font-weight:600;font-size:11.5px;color:inherit}

.dppills .dvmag{margin-left:8px}

.pmag{display:inline-flex;align-items:center;padding:0 12px;min-height:34px;border-radius:8px;background:#eaeae6;font-size:13px;font-weight:600;color:#1c1c1a}

/* ----- Process (refonte) ----- */
.prv{max-width:1280px;margin:0 auto;padding:4px 0 40px;display:flex;flex-direction:column;gap:14px}
.prtop{display:flex;flex-wrap:wrap;align-items:center;gap:10px 16px}
.prtop h2{margin:0;font-size:24px;font-weight:700}
.prtabs{display:flex;flex-wrap:wrap;background:#eaeae6;border-radius:10px;padding:3px}
.prtabs button{width:auto;margin:0;min-height:34px;padding:0 14px;border:0!important;background:transparent!important;color:#55554f!important;font-size:13px;font-weight:600;letter-spacing:0;border-radius:8px}
.prtabs button.on{background:#fff!important;color:#1c1c1a!important;box-shadow:0 1px 2px rgba(0,0,0,.08)}
.prtabs i{font-style:normal;font-size:11px;opacity:.6;margin-left:3px}
.prnew{width:auto;margin:0 0 0 auto}
.prgrid{display:grid;grid-template-columns:320px minmax(0,1fr);gap:16px;align-items:start}
.prgride{grid-template-columns:minmax(0,1fr) 400px}
.prside{padding:12px;display:flex;flex-direction:column;gap:2px;position:sticky;top:110px}
.prq{display:flex;flex:0 1 340px}.prq input{margin:0 0 4px}
.prgc{font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#8a8a84;padding:12px 10px 4px}
.prrow{display:flex;align-items:center;gap:8px;width:100%;margin:0;min-height:0;padding:9px 10px;text-align:left;background:transparent!important;border:0!important;border-radius:8px;color:#1c1c1a!important;font-size:14px;font-weight:400;letter-spacing:0}
.prrow:hover{background:#f4f4f2!important}.prrow.on{background:#e3f0e7!important;color:#1f4d31!important;font-weight:600}
.prrow span{flex:1}.prrow i{font-style:normal;font-size:12px;color:#9a9a93}
.prread{padding:26px 30px;display:flex;flex-direction:column;gap:16px}
.prback{width:auto;align-self:flex-start;margin:0;font-weight:600}
.prhead{display:flex;flex-wrap:wrap;gap:12px;align-items:flex-start;justify-content:space-between}
.prhead h1{margin:8px 0 4px;font-size:26px;line-height:1.2}
.prcat{display:inline-block;font-size:12px;font-weight:600;border-radius:99px;padding:3px 10px;color:#1f4d31;background:#e3f0e7}
.practs{display:flex;gap:8px;flex-wrap:wrap}.practs button{width:auto;margin:0}
.prmeta{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.prmeta>span{font-size:13px;border-radius:6px;padding:3px 9px;background:#f0f0ec;color:#55554f}
.prmeta .muted{width:100%}
.prvid{font-weight:700;color:#fff!important;background:#2e6b45;border-radius:8px;padding:6px 12px;text-decoration:none}
.prprog{display:flex;align-items:center;gap:14px;background:#f7f7f5;border-radius:10px;padding:10px 14px}
.prprog>div{flex:1;height:8px;background:#e3e3de;border-radius:99px;overflow:hidden}
.prprog b{display:block;height:100%;background:#2e6b45;border-radius:99px}
.prprog span{font-weight:600;font-variant-numeric:tabular-nums}.prprog .link{width:auto;margin:0}
.prbody{display:flex;flex-direction:column;gap:6px;max-width:780px}
.prh{margin:14px 0 2px;font-size:13px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:#2e6b45}
.prchk{display:flex;gap:12px;align-items:flex-start;width:100%;margin:0;min-height:0;padding:10px 12px;text-align:left;border:1px solid #e6e6e1!important;background:#fff!important;border-radius:10px;color:#1c1c1a!important;font-size:15px;font-weight:400;letter-spacing:0;line-height:1.45}
.prchk.on{background:#f3f8f3!important;border-color:#cfe0d2!important;color:#6b6b66!important}.prchk.on span:last-child{text-decoration:line-through}
.prbox{flex:none;width:22px;height:22px;border-radius:6px;border:2px solid #bdbdb6;display:inline-flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;color:#fff}
.prchk.on .prbox{background:#2e6b45;border-color:#2e6b45}
.prnum{display:flex;gap:12px;align-items:flex-start;padding:5px 0;font-size:15px;line-height:1.5}
.prnum>span{flex:none;width:26px;height:26px;border-radius:99px;background:#2e6b45;color:#fff;font-size:13px;font-weight:700;display:inline-flex;align-items:center;justify-content:center}
.prnum>div{padding-top:2px}
.prli{display:flex;gap:12px;align-items:flex-start;padding:3px 0;font-size:15px;line-height:1.5}
.prli>span{flex:none;width:6px;height:6px;border-radius:99px;background:#9a9a93;margin:9px 10px 0}
.prtx{font-size:15px;line-height:1.5;padding:3px 0}
.prrq{margin-top:6px;background:#fff6e5;color:#7a4b00;border-radius:10px;padding:11px 14px;font-size:14px;line-height:1.5}
.prbody.sm .prchk,.prbody.sm .prnum,.prbody.sm .prli,.prbody.sm .prtx{font-size:13px}.prbody.sm .prchk{padding:7px 9px}
.prpjs{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding-top:12px;border-top:1px solid #efefeb}
.prpj{width:auto;margin:0;min-height:32px;font-size:13px;background:#fff!important;color:#1c1c1a!important;border:1px solid #dadad5!important}
.prbar{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.prchip{width:auto;margin:0;min-height:34px;padding:0 14px;border-radius:99px;font-size:13px;font-weight:500;letter-spacing:0;background:#fff!important;color:#1c1c1a!important;border:1px solid #dadad5!important}
.prchip.on{background:#2e6b45!important;color:#fff!important;border-color:#2e6b45!important}
.prchip.add{border-style:dashed!important;color:#2e6b45!important;font-weight:600}
.prtutos{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:14px}
.prtuto{display:flex;flex-direction:column;width:100%;margin:0;padding:0;overflow:hidden;text-align:left;min-height:0;border:0!important;background:#fff!important;color:#1c1c1a!important;font-weight:400;letter-spacing:0}
.prtimg{aspect-ratio:16/8;background:#ededE9;display:flex;align-items:center;justify-content:center;font-size:34px;position:relative}
.prtimg em{position:absolute;right:10px;bottom:10px;font-style:normal;font-size:11px;font-weight:600;border-radius:6px;padding:2px 7px;background:rgba(0,0,0,.6);color:#fff}
.prtin{padding:12px 14px 14px;display:flex;flex-direction:column;gap:5px}.prtin b{font-size:16px;line-height:1.3}
.prtags{display:flex;flex-wrap:wrap;gap:6px}.prtags span{font-size:12px;border-radius:6px;padding:2px 8px;background:#f0f0ec;color:#55554f}
.prtags .ok{background:#e3f0e7;color:#1f4d31;font-weight:600}.prtags .mid{background:#fff1db;color:#8a5a00;font-weight:600}.prtags .ko{background:#fbe9e6;color:#a1382b;font-weight:600}
.prdocs{padding:4px 0}
.prdoc{display:flex;align-items:center;gap:14px;padding:12px 18px;border-bottom:1px solid #efefeb}.prdoc:last-child{border-bottom:0}
.prdoc>div{flex:1;min-width:0}.prdoc b{font-size:15px}.prdoc button{width:auto;margin:0}
.prext{flex:none;width:40px;height:48px;border-radius:6px;background:#f0f0ec;color:#55554f;display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:700}
.prext.pdf{background:#fbe9e6;color:#a1382b}.prext.doc{background:#eaf1fb;color:#1d4f91}.prext.xls{background:#e3f0e7;color:#1f4d31}
.prsms{display:grid;grid-template-columns:repeat(auto-fill,minmax(360px,1fr));gap:14px}
.prsms .card{display:flex;flex-direction:column;gap:10px;margin:0}
.prsh{display:flex;align-items:center;gap:8px}.prsh span{margin-left:auto;font-size:11px;font-weight:600;border-radius:99px;padding:2px 9px;background:#f0f0ec;color:#55554f}
.prbul{background:#e9f2ff;border-radius:14px 14px 14px 4px;padding:12px 14px;font-size:14px;line-height:1.5;white-space:pre-wrap}
.prsf{display:flex;align-items:center;gap:10px}.prsf .muted{flex:1}.prsf button{width:auto;margin:0}
.prcof{max-width:900px}
.prcol{display:flex;flex-direction:column;gap:14px}.prcol .card{margin:0}
.prkinds{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
.prkind{display:flex;flex-direction:column;align-items:flex-start;gap:3px;width:100%;margin:0;min-height:0;padding:12px;text-align:left;border:2px solid #e6e6e1!important;background:#fff!important;color:#1c1c1a!important;border-radius:10px;font-weight:400;letter-spacing:0}
.prkind.on{border-color:#2e6b45!important;background:#f3f8f3!important}
.prkind span{font-size:20px}.prkind b{font-size:14px}.prkind i{font-style:normal;font-size:12px;color:#6b6b66;line-height:1.35}
.prlab{display:flex;flex-direction:column;gap:6px;font-size:12px;font-weight:600;color:#6b6b66;margin-top:10px}
.prlab input{margin:0;font-weight:400;color:#1c1c1a}
.prtitre{font-size:18px!important;font-weight:600!important;min-height:48px}
.prchips{display:flex;flex-wrap:wrap;gap:8px}
.prmf{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0 10px}.prmf .pr2{grid-column:span 2}
.prsth{display:flex;align-items:center;justify-content:space-between;gap:10px}
.prbl{display:flex;flex-direction:column;gap:8px;margin-top:8px}
.prbli{display:flex;align-items:center;gap:8px}
.prbli.k-h input{font-weight:700}.prbli:not(.k-h){padding-left:18px}.prbli.k-rq input{background:#fffbf2}
.prbli input{flex:1;margin:0}
.prico{flex:none;width:30px;height:30px;border-radius:8px;background:#f0f0ec;color:#55554f;display:inline-flex;align-items:center;justify-content:center;font-size:13px;font-weight:700}
.k-h .prico,.prico.k-h,.k-num .prico,.prico.k-num{background:#e3f0e7;color:#1f4d31}.k-chk .prico,.prico.k-chk{background:#eaf1fb;color:#1d4f91}.k-rq .prico,.prico.k-rq{background:#fff6e5;color:#8a5a00}
.pradds .prico{width:22px;height:22px;font-size:12px;border-radius:6px}
.prmv{width:auto;margin:0;min-height:32px;padding:0 8px;background:transparent!important;border:0!important;color:#9a9a93!important;font-size:14px}
.pradds{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:12px;padding-top:12px;border-top:1px solid #efefeb}
.pradds button{width:auto;margin:0;min-height:34px;font-size:13px;display:inline-flex;align-items:center;gap:6px}
.prcol textarea{margin:8px 0 0;line-height:1.5}
.prpjl{display:flex;justify-content:space-between;align-items:center;padding:4px 0}.prpjl button{width:auto;margin:0}
.prdel{color:#b42318!important}
.prdrop{display:flex;flex-direction:column;align-items:center;gap:4px;border:2px dashed #dadad5;border-radius:10px;padding:16px;margin-top:8px;cursor:pointer;text-align:center}
.prdrop input{width:auto;margin:0}.prdrop span{font-weight:600;color:#2e6b45}.prdrop i{font-style:normal;font-size:12px;color:#6b6b66}
.prprev{position:sticky;top:110px;display:flex;flex-direction:column;gap:10px;margin:0}
.prpt{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#6b6b66}
.prpvt{margin:6px 0 4px;font-size:19px}
.prv .card{margin:0;border:0!important;border-left:0!important;border-radius:12px;box-shadow:0 1px 2px rgba(20,20,18,.06),0 0 0 1px rgba(20,20,18,.05)!important;padding:18px}
.prv .card>.step,.prv .card>.prsth>.step{background:none!important;border:0!important;padding:0!important;margin:0 0 8px!important;font-size:15px!important;color:#1c1c1a!important;font-weight:700!important;text-transform:none!important;letter-spacing:0!important}
.prv .prread{padding:26px 30px}.prv .prdocs{padding:4px 0}.prv .prtuto{padding:0}
.prside .prq{flex:none}
.prrow,.prchk,.prkind,.prtuto,.prnew,.prchip{display:flex!important}
.prrow{flex-direction:row!important;justify-content:flex-start!important;text-align:left!important}
.prv button:hover{outline:0}
.prdrop{position:relative}.prdrop input{position:absolute;inset:0;opacity:0;cursor:pointer;width:100%;height:100%}
.prchip{align-items:center!important;padding:0 14px!important;min-height:34px!important}
.prcol textarea{font-family:inherit;font-size:15px}
.prtabs button{padding:0 14px!important}
@media (max-width:900px){.prgrid,.prgride{grid-template-columns:1fr}.prside,.prprev{position:static}.prkinds{grid-template-columns:repeat(2,minmax(0,1fr))}.prmf{grid-template-columns:1fr}.prmf .pr2{grid-column:auto}}
@media print{.prside,.prtop,.practs,.prprog .link,.prback{display:none!important}.prgrid{display:block}}

/* ----- Marketing (refonte) ----- */
.mkv{max-width:1280px;margin:0 auto;padding:4px 0 40px;display:flex;flex-direction:column;gap:14px}
.mkv .card{margin:0;border:0!important;border-left:0!important;border-radius:12px;box-shadow:0 1px 2px rgba(20,20,18,.06),0 0 0 1px rgba(20,20,18,.05)!important;padding:16px}
.mktop{display:flex;align-items:center;gap:12px}.mktop h2{margin:0;font-size:24px;font-weight:700}.mknew{width:auto;margin:0 0 0 auto}
.mksh{display:flex;align-items:baseline;gap:10px;margin-bottom:8px}.mksh b{font-size:15px}
.mkoffs{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:12px}
.mkv .mkoff{display:flex;gap:14px;align-items:center;border-left:4px solid #c2410c!important;padding:14px 16px}
.mkoff>div{flex:1;min-width:0}.mkoh{display:flex;align-items:center;gap:8px}.mkoh b{font-size:15px}
.mkav{flex:none;font-size:20px;font-weight:800;color:#c2410c;background:#fff1e8;border-radius:10px;padding:8px 12px}
.mkfin{margin-left:auto;font-size:11px;font-weight:600;border-radius:99px;padding:2px 8px;white-space:nowrap}.mkfin.ok{background:#e3f0e7;color:#1f4d31}.mkfin.mid{background:#fff1db;color:#8a5a00}
.mkfil{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.mkchip{display:inline-flex!important;align-items:center;gap:6px;width:auto;margin:0;min-height:34px!important;padding:0 12px!important;border-radius:99px;font-size:13px;font-weight:600;letter-spacing:0;background:#fff!important;color:#1c1c1a!important;border:1px solid #dadad5!important}
.mkchip.on{color:#fff!important;background:#1c1c1a!important;border-color:#1c1c1a!important}
.mkchip i{width:10px;height:10px;border-radius:3px}.mkchip.sm{min-height:28px!important;font-size:12px;padding:0 10px!important}
.mkv button:hover{outline:0}
.mkgrid{display:grid;grid-template-columns:minmax(0,1fr) 380px;gap:16px;align-items:start}
.mkch{display:flex;align-items:center;gap:10px;margin-bottom:12px}.mkch b{font-size:15px;margin-right:6px}.mkch span{font-weight:700}
.mkch button{width:auto;margin:0;min-height:32px!important;padding:0 10px!important}
.mkcal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:1px;background:#e6e6e1;border:1px solid #e6e6e1;border-radius:10px;overflow:hidden}
.mkdw{background:#f7f7f5;font-size:11px;font-weight:700;color:#8a8a84;text-transform:uppercase;letter-spacing:.05em;padding:6px 8px}
.mkc{background:#fff;min-height:88px;padding:5px;display:flex;flex-direction:column;gap:3px;min-width:0}.mkc[data-act]{cursor:pointer}.mkc[data-act]:hover{background:#fafaf8}
.mkc.out{background:#fafaf8}
.mkn{font-size:12px;font-weight:500;align-self:flex-start;border-radius:99px;padding:1px 6px}.mkn.auj{background:#2e6b45;color:#fff;font-weight:700}
.mkev{display:block!important;width:100%;margin:0;min-height:0!important;padding:2px 6px!important;border:0!important;border-radius:5px;color:#fff!important;font-size:11px;font-weight:600;letter-spacing:0;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mkid{display:flex;flex-direction:column;gap:12px}.mkid>div>b{font-size:15px}
.mkin{display:flex;flex-direction:column;gap:8px;background:#f7f7f5;border-radius:10px;padding:10px}.mkin textarea{margin:0;font-family:inherit}
.mkinb{display:flex;gap:8px;align-items:center}.mkfmts{display:flex;flex-wrap:wrap;gap:5px;flex:1}.mkinb>button{width:auto;margin:0;min-height:34px!important;padding:0 14px!important}
.mkst{display:flex;background:#eaeae6;border-radius:8px;padding:3px}
.mkst button{flex:1;width:auto;margin:0;min-height:30px!important;padding:0 6px!important;border:0!important;background:transparent!important;color:#55554f!important;font-size:12px;font-weight:600;letter-spacing:0;border-radius:6px}
.mkst button.on{background:#fff!important;color:#1c1c1a!important;box-shadow:0 1px 2px rgba(0,0,0,.08)}.mkst i{font-style:normal;opacity:.6}
.mkidc{border:1px solid #e6e6e1;border-radius:10px;padding:10px 12px;display:flex;flex-direction:column;gap:7px}
.mkidh{display:flex;align-items:center;gap:6px}.mkidh .muted{margin-left:auto;font-size:12px}
.mktag{font-size:11px;font-weight:700;border-radius:99px;padding:2px 8px}
.mkidt{font-size:14px;line-height:1.45;white-space:pre-wrap}
.mkida{display:flex;gap:6px;flex-wrap:wrap}.mkida button{width:auto;margin:0;min-height:30px!important;padding:0 10px!important;font-size:12px}
.mkko{color:#b42318!important;border-color:#f1c2bc!important}
.mkvide{color:#6b6b66}
.mkpo{position:fixed;inset:0;background:rgba(20,20,18,.35);z-index:60}
.mkpan{position:fixed;top:0;right:0;bottom:0;width:480px;max-width:100%;background:#fff;box-shadow:-8px 0 30px rgba(0,0,0,.15);padding:22px;box-sizing:border-box;display:flex;flex-direction:column;gap:12px;overflow:auto;z-index:61}
.mkph{display:flex;align-items:center}.mkph h3{margin:0;font-size:20px}.mkph .link{margin-left:auto;font-size:18px;text-decoration:none}
.mkkinds{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.mkkind{display:flex!important;flex-direction:column;align-items:flex-start;gap:3px;width:100%;margin:0;min-height:0!important;padding:10px!important;text-align:left;border:2px solid #e6e6e1!important;background:#fff!important;color:#1c1c1a!important;border-radius:10px;font-weight:400;letter-spacing:0}
.mkkind.on{border-color:#2e6b45!important;background:#f3f8f3!important}.mkkind i{width:12px;height:12px;border-radius:3px}.mkkind b{font-size:14px}.mkkind span{font-size:11px;color:#6b6b66}
.mkpan .prlab{margin-top:0}.mkpan textarea{margin:0;font-family:inherit;font-weight:400;color:#1c1c1a;font-size:15px}
.mk2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.mkpf{display:flex;gap:8px;margin-top:auto;padding-top:8px}.mkpf button{width:auto;margin:0}.mkpf button:last-child{margin-left:auto}
@media (max-width:900px){.mkgrid{grid-template-columns:1fr}}

/* ===== Design des maquettes appliqué à toute l'appli (police, couleurs, boutons, champs, cartes) ===== */
:root{--vert:#2e6b45;--vert2:#1f4d31}
body{font-family:Inter,system-ui,-apple-system,sans-serif;color:#1c1c1a;background:#f4f4f2}
input,select,textarea,button{font-family:inherit}
button{letter-spacing:0;font-weight:600;border-radius:8px}
button:not(.link){background:#2e6b45}
button:hover{outline:0!important}
button:not(.link):not(.sec):hover{filter:brightness(.93)}
button.sec{background:#fff!important;color:#1c1c1a;border:1px solid #dadad5!important}
button.sec:hover{background:#f0f0ec!important}
button.danger{background:#fff!important;color:#b42318!important;border:1px solid #f1c2bc!important}
button.link{color:#2e6b45;text-decoration:none;font-weight:600}
button.link:hover{text-decoration:underline}
input,select,textarea{border:1px solid #dadad5;border-radius:8px;color:#1c1c1a}
input:focus,select:focus,textarea:focus{outline:2px solid #2e6b45!important;outline-offset:-1px}
.muted{color:#6b6b66}
.card{background:#fff;border:0!important;border-left:0!important;border-radius:12px;box-shadow:0 1px 2px rgba(20,20,18,.06),0 0 0 1px rgba(20,20,18,.05)!important;padding:16px}
.card .card{background:#f7f7f5;box-shadow:none!important;border-radius:10px}
.card>.step:first-child,.card>h3:first-child{background:none!important;margin:0 0 10px!important;padding:0!important;border:0!important;font-size:15px!important;color:#1c1c1a!important;font-weight:700;text-transform:none!important;letter-spacing:0!important}
.card .step{color:#1c1c1a;text-transform:none;letter-spacing:0}
.tag{border-radius:99px}

/* ----- SAV (liste unique) ----- */
.svv{max-width:1280px;margin:0 auto;padding:4px 0 40px;display:flex;flex-direction:column;gap:14px}
.svv .card{margin:0}
.svtop{display:flex;flex-wrap:wrap;align-items:center;gap:10px 16px}.svtop h2{margin:0;font-size:24px;font-weight:700}.svnew{width:auto;margin:0 0 0 auto}
.svback{width:auto;margin:0 0 8px;font-weight:600}
.svcnt{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px}
.svc{display:flex!important;flex-direction:column;align-items:flex-start;gap:2px;width:100%;margin:0;min-height:0!important;padding:12px 16px!important;text-align:left;background:#fff!important;color:#1c1c1a!important;border:2px solid transparent!important;font-weight:400;letter-spacing:0}
.svc.on{border-color:#2e6b45!important}.svc span{font-size:13px;font-weight:600;color:#55554f}.svc b{font-size:28px}.svc i{font-style:normal;font-size:12px;font-weight:600;color:#b42318}
.svfil{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.svq{margin-left:auto}.svq input{margin:0}
.svlist{padding:0!important;overflow:hidden}
.svrow{display:grid;grid-template-columns:90px 1.1fr 2fr 1.2fr 170px;gap:12px;padding:12px 18px;align-items:center;border-top:1px solid #efefeb;font-size:14px;cursor:pointer;background:#fff}
.svrow:hover{background:#f9f9f7}.svrow.late{background:#fffbf5}.svrow.svh{background:#f7f7f5;border-top:0;cursor:default;font-size:11px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:#8a8a84;padding:10px 18px}
.svrow>span{display:flex;flex-direction:column;gap:3px;min-width:0}.svrow i{font-style:normal;font-size:12px;color:#8a8a84}
.svtag{align-self:flex-start;width:auto!important;margin:0;min-height:0!important;padding:2px 8px!important;border:0!important;border-radius:99px;font-size:11px!important;font-weight:700;letter-spacing:0}
.svtag.devine{outline:1px dashed currentColor!important}
.svpb{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.svst{align-self:flex-start;font-size:12px;font-weight:700;border-radius:99px;padding:3px 10px}.svrow i.svlate{color:#b42318;font-weight:600}
.svis{font-size:13px}
.svfoot{font-size:12px}.svfoot .link{width:auto;margin:0;font-size:12px}
.svpop{position:fixed;left:50%;top:18%;transform:translateX(-50%);width:440px;max-width:94vw;background:#fff;border-radius:14px;box-shadow:0 10px 40px rgba(0,0,0,.2);padding:20px;z-index:61;display:flex;flex-direction:column;gap:10px}
.svpop h3{margin:0}.svkinds{display:grid;grid-template-columns:1fr 1fr;gap:8px}.svpop>.sec{width:auto;align-self:flex-end;margin:0}
.svnk{display:flex;flex-direction:column;gap:8px}.svnk .mkkind span{font-size:12px;line-height:1.4}
.navbd{display:inline-block;margin-left:4px;font-size:11px;font-weight:700;background:#c2410c;color:#fff;border-radius:99px;padding:1px 6px;line-height:1.3}
@media (max-width:900px){.svcnt{grid-template-columns:repeat(2,1fr)}.svrow{grid-template-columns:1fr 1fr}}

/* ----- Fiche ticket SAV ----- */
.svf .card{margin:0}
.svfh{display:flex;flex-direction:column;gap:12px;padding:18px 22px!important}
.svfh1{display:flex;flex-wrap:wrap;gap:10px 16px;align-items:flex-start}.svft{flex:1;min-width:280px}
.svfn{display:flex;flex-wrap:wrap;align-items:center;gap:8px}.svfn h1{margin:0;font-size:23px}
.svfh .practs button,.svfa button{width:auto;margin:0}
.svcls{display:flex;flex-wrap:wrap;gap:8px;align-items:center;background:#fdecea;color:#7a1d14;border-radius:10px;padding:10px 12px;font-size:14px}.svcls button{width:auto;margin:0;min-height:34px!important}
.svbar{display:flex;gap:6px}
.svbt{flex:1;display:flex!important;flex-direction:column;gap:6px;align-items:stretch;width:auto;margin:0;min-height:0!important;padding:0!important;background:transparent!important;border:0!important;color:#8a8a84!important;font-size:12px;font-weight:500;letter-spacing:0;text-align:left}
.svbt span{height:8px;border-radius:99px;background:#e3e3de}.svbt.on span{background:#2e6b45}.svbt.cur{color:#1c1c1a!important;font-weight:700}.svbt:disabled{cursor:default}
.svsync{font-size:13px;color:#55554f;background:#f7f7f5;border-radius:8px;padding:8px 12px}.svsync .link{width:auto;margin:0;font-size:13px}
.svfg{display:grid;grid-template-columns:minmax(0,1fr) 360px;gap:16px;align-items:start}
.svcol{display:flex;flex-direction:column;gap:16px}.svcol .card{display:flex;flex-direction:column;gap:8px}
.svcol textarea{margin:0;font-family:inherit;font-size:14px;font-weight:400;color:#1c1c1a}
.svfa{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.svln{display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:14px;padding:4px 0}.svln>span{color:#6b6b66}.svln .link{width:auto;margin:0}
.svfacs{display:flex;flex-direction:column;gap:6px}.svfac span{font-size:12px;color:#6b6b66}
.svf3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0 10px}.svf3 select{margin:0}
.svwarn{font-size:13px;color:#8a5a00;background:#fff6e5;border-radius:8px;padding:8px 12px}
.svup{position:relative;display:inline-flex;align-items:center;min-height:40px;padding:0 14px;border:1px solid #dadad5;border-radius:8px;font-size:14px;font-weight:600;cursor:pointer;background:#fff}
.svup input{position:absolute;inset:0;opacity:0;cursor:pointer}
.svdocs{display:flex;flex-wrap:wrap;gap:6px}
.svhist{display:grid;grid-template-columns:110px 1fr auto;gap:10px;font-size:13px;padding:6px 0;border-bottom:1px solid #efefeb}.svhist>span:first-child{color:#8a8a84}.svhist i{font-style:normal;color:#8a8a84}
.svgb{height:8px;background:#e3e3de;border-radius:99px;overflow:hidden}.svgb b{display:block;height:100%}
.svmsg{padding:9px 12px!important}.svbul{background:#e9f2ff!important;border:0!important;border-radius:14px 14px 14px 4px!important;line-height:1.5}
.btnlike{display:inline-flex;align-items:center;min-height:40px;padding:0 14px;border-radius:8px;background:#2e6b45;color:#fff!important;font-weight:600;text-decoration:none;font-size:14px}
.fxsav{background:#eaf1fb!important;color:#1d4f91!important}.fxsav .link{width:auto;margin:0}
@media (max-width:900px){.svfg{grid-template-columns:1fr}.svf3{grid-template-columns:1fr}}
.svlv{display:flex;gap:12px;align-items:center;color:#1c1c1a!important}

.svstep{display:flex;align-items:center;gap:8px;font-size:14px;font-weight:700;margin-top:6px}.svstep b{width:22px;height:22px;border-radius:99px;background:#2e6b45;color:#fff;font-size:12px;display:inline-flex;align-items:center;justify-content:center}
.mkpan .svq1,.mkpan textarea,.mkpan>input{margin:0;width:100%;box-sizing:border-box}
.svnc{width:auto!important;margin:0!important;align-self:flex-start;font-size:13px}
.svext{display:flex;flex-direction:column;gap:8px;background:#f7f7f5;border-radius:10px;padding:12px}.svext input{margin:0}.svext>button{width:auto;align-self:flex-end;margin:0}
.mkpan .mkkind,.svfac,.svfacs .mkkind,.mkpan .dvcc,.svkinds .mkkind{height:auto!important;min-height:0!important;white-space:normal}
.mkpan .dvcc{padding:10px 12px!important}
.svnow{border:2px solid #2e6b45;background:#f3f8f3;border-radius:12px;padding:14px 16px;display:flex;flex-direction:column;gap:8px}.svnow.late{border-color:#d97706;background:#fff8ec}
.svnowh{display:flex;align-items:center;gap:8px}.svnowh span{font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#2e6b45}.svnowh i{margin-left:auto;font-style:normal;font-size:12px;color:#6b6b66}
.svnow>b{font-size:17px}.svnow textarea,.svnow input{margin:0}.svnow .svfa{flex-wrap:wrap}
.svchk{display:flex;align-items:center;gap:12px;padding:9px 12px;border-radius:10px;background:#f7f7f5;margin-top:6px}.svchk.ok{background:#f3f8f3}.svchk.todo{background:#fff6e5}.svchk.ko{background:#fdecea}
.svchk>span:first-child{font-size:16px}.svchk>span:nth-child(2){flex:1;display:flex;flex-direction:column;min-width:0}.svchk b{font-size:14px}.svchk i{font-style:normal;font-size:12px;color:#6b6b66}.svchk .link{width:auto;margin:0;font-size:12px}
.svchk button,.svchk .svup{width:auto;margin:0;min-height:32px!important;font-size:13px}
.rgfams{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;margin-top:12px}.rgf{display:flex!important;flex-direction:column;align-items:flex-start;gap:2px;width:100%;margin:0;min-height:0!important;padding:10px 14px!important;cursor:pointer}.rgf{text-align:left;background:#fff!important;color:#1c1c1a!important;border:2px solid #e6e6e1!important;border-radius:12px!important}.rgf.on{border-color:#2e6b45!important}.rgf span{font-size:13px;font-weight:600;color:#55554f}.rgf b{font-size:24px;color:#1c1c1a}
.rgg{padding:0!important;overflow:hidden}.rggh{padding:14px 20px;display:flex;gap:10px;align-items:baseline;box-shadow:inset 0 -1px 0 #efefeb}.rggh b{font-size:16px}
.rgr{box-shadow:inset 0 -1px 0 #efefeb}.rgr.off .rgrow{opacity:.6}.rgr.on{background:#fafaf8}
.rgrow{display:grid;grid-template-columns:44px minmax(0,1.1fr) minmax(0,1.6fr) 170px 18px;gap:14px;align-items:center;padding:12px 20px;cursor:pointer}
.rgn{display:flex;flex-direction:column;gap:2px;min-width:0}.rgn b{font-size:14px}.rgn i{font-style:normal;font-size:12px;color:#6b6b66}.rgfait{font-size:13px;line-height:1.45}
.rgchips{display:flex;flex-wrap:wrap;gap:4px;justify-content:flex-end}.rgchip{font-size:11px;font-weight:700;border-radius:99px;padding:2px 8px;white-space:nowrap}.rgchev{color:#8a8a84}
.rgdet{padding:4px 20px 18px;display:flex;flex-direction:column;gap:10px}.rgln{display:flex;align-items:center;gap:10px;font-size:13px}.rgln .link{width:auto;margin:0;font-size:13px}
.rgdl{display:flex;flex-wrap:wrap;gap:14px}.rgd{display:flex;flex-direction:column;gap:4px;font-size:12px;font-weight:600;color:#55554f}.rgdi{display:flex;align-items:center;gap:6px}.rgdi input{width:80px;margin:0}.rgdi i{font-style:normal;font-weight:400}.rgdi button{width:auto;margin:0;min-height:34px!important}.rgd em{font-style:normal;font-weight:400;font-size:11px;color:#8a8a84}.rgd em .link{width:auto;margin:0;font-size:11px}
.rgt textarea{font-size:13px;line-height:1.5}
@media (max-width:900px){.rgfams{grid-template-columns:repeat(2,1fr)}.rgrow{grid-template-columns:1fr}.rgchips{justify-content:flex-start}}
.rgwrap{display:grid;grid-template-columns:220px minmax(0,1fr);gap:20px;align-items:start;max-width:1280px;margin:0 auto}.rgmain{display:flex;flex-direction:column;gap:16px;min-width:0}.rgmain>.card{margin:0}
.rgnav{position:sticky;top:12px;padding:10px!important;display:flex;flex-direction:column;gap:2px;margin:0}.rgnt{display:block;width:100%;margin:0;min-height:0!important;text-align:left;padding:8px 10px!important;font-size:13px;font-weight:700;border-radius:8px;background:transparent!important;border:0!important;color:#1c1c1a!important}.rgnt.on{background:#f3f8f3!important}.rgnav input{margin:0 0 6px;font-size:13px;min-height:36px}.rgnp{padding:10px 10px 2px;font-size:12px;font-weight:700;color:#1c1c1a}
.rgnl{display:block;width:100%;margin:0;min-height:0!important;text-align:left;font-size:13px;font-weight:500;padding:6px 10px!important;border-radius:8px;background:transparent!important;border:0!important;color:#55554f!important}.rgnl:hover{background:#f3f3f0!important}.rgnl.on{background:#f3f8f3!important;color:#1c1c1a!important;font-weight:700}.rgback{margin-top:10px!important;font-size:12px;text-align:left;width:auto}
.rghead{padding:18px 22px!important}.rgh1{display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap}.rgh1>div{flex:1;min-width:300px}.rgh1 h1{margin:0 0 4px;font-size:24px;font-weight:700}.rgh1 .muted{font-size:14px;line-height:1.5}.rgh1 input{width:280px;margin:0}
@media (max-width:900px){.rgwrap{grid-template-columns:1fr}.rgnav{position:static}.rgh1 input{width:100%}}
.rgsw{display:flex;align-items:center}.rgswb{position:relative;width:38px!important;height:22px;min-height:0!important;padding:0!important;margin:0!important;border-radius:99px!important;border:0!important;background:#c9c9c3!important;cursor:pointer}.rgswb i{position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:99px;background:#fff;transition:left .15s}.rgswb.on{background:#2e6b45!important}.rgswb.on i{left:19px}.rgswb:disabled{opacity:.5;cursor:default}
.pagrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.pacard{padding:0!important;overflow:hidden;margin:0}.pah{padding:12px 18px;font-weight:700;font-size:15px;box-shadow:inset 0 -1px 0 #efefeb}
.parow{display:flex!important;align-items:center;gap:12px;width:100%;margin:0;min-height:0!important;padding:10px 18px!important;text-align:left;background:#fff!important;border:0!important;border-radius:0!important;box-shadow:inset 0 -1px 0 #f4f4f1;color:#1c1c1a!important;cursor:pointer}.parow:hover{background:#fafaf8!important}.parow>span:first-child{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}.parow b{font-size:14px}.parow i{font-style:normal;font-size:12px;color:#6b6b66;font-weight:400}
.parow em{font-style:normal;font-size:12px;font-weight:700;border-radius:99px;padding:2px 9px;white-space:nowrap;background:#f0f0ec;color:#55554f}.parow em.ok{background:#e3f0e7;color:#1f4d31}.parow em.warn{background:#fff1db;color:#8a5a00}
.pacal{background:#fff6e5!important;border-color:#f5d9a8!important;font-size:14px}.pacal .link{width:auto;margin:0}
.parsec{display:flex;flex-direction:column;gap:16px}.parsec>.card{margin:0}
.frow{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr) 140px 220px auto;gap:10px;align-items:end;padding:10px 0;box-shadow:inset 0 -1px 0 #efefeb}.frow label{display:flex;flex-direction:column;gap:4px;font-size:12px}.frow input,.frow select{margin:0}.frow button{width:auto;margin:0}.frow b{align-self:center}
@media (max-width:900px){.pagrid{grid-template-columns:1fr}.frow{grid-template-columns:1fr}}
.cx4 .cxst{font-size:12px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:#6b6b66;margin:4px 0 2px}.cx4 .cxsep{height:1px;background:#efefeb;margin:16px 0 12px}
.cxaf{display:inline-flex!important;align-items:center;gap:0;margin:0}.cxaf input{display:none}.cxaf:has(input:checked){border-color:#2e6b45!important;background:#f3f8f3!important;color:#1f4d31!important}.cxaf:has(input:checked) span:before{content:"✓ "}
.cxautre{display:none;margin-top:8px}.cx4:has(#cr-af3:checked) .cxautre{display:block}
.cxopt{display:flex!important;gap:10px;align-items:flex-start;border:2px solid #e6e6e1;border-radius:12px;padding:12px 14px;cursor:pointer;margin:0;background:#fff}.cxopt input{width:18px!important;height:18px;margin:2px 0 0!important;flex:none;accent-color:#2e6b45}.cxopt span{display:flex;flex-direction:column;gap:2px}.cxopt b{font-size:14px}.cxopt i{font-style:normal;font-size:12px;color:#6b6b66}.cxopt:has(input:checked){border-color:#2e6b45;background:#f3f8f3}
.cx4 .cxdate{margin-top:0}
.pxb{display:flex;flex-direction:column;gap:10px;margin-top:10px}.pxh b{font-size:15px}
.pxm{display:grid;gap:6px}.pxm>div{border-radius:10px;padding:8px 10px;background:#f7f7f5;display:flex;flex-direction:column;gap:2px}.pxm span{font-size:11px;color:#6b6b66;font-weight:600}.pxm b{font-size:17px}.pxm .due{background:#fff1db}.pxm .due b{color:#8a5a00}
.pxl{font-size:12px;font-weight:700;color:#55554f;margin-top:2px}.pxrow{display:flex;gap:6px;align-items:center}.pxrow input{flex:1;margin:0;min-height:40px}.pxu{flex:none}.pxc{font-size:12px;min-height:16px}
.pxt{display:grid;grid-template-columns:1fr 1fr;gap:6px}.pxt button{display:flex!important;flex-direction:column;align-items:center;gap:2px;margin:0;min-height:0!important;padding:10px 4px!important;border-radius:10px!important;border:2px solid #e6e6e1!important;background:#fff!important;color:#1c1c1a!important}.pxt button.on{border-color:#2e6b45!important;background:#f3f8f3!important}.pxt span{font-size:18px}.pxt b{font-size:13px}
.pxesp{border-radius:10px;background:#f7f7f5;padding:10px;display:flex;flex-direction:column;gap:6px}.pxesp input{margin:0}.pxesp b{font-size:14px;color:#b42318}
.pxsplit{width:auto!important;margin:0!important;text-align:left;font-size:13px}.pxpart{display:grid;grid-template-columns:1fr 100px 24px;gap:6px;align-items:center}.pxpart select,.pxpart input{margin:0}.pxpart .link{width:auto;margin:0}.pxrow2{display:flex;justify-content:space-between}.pxrow2 .link{width:auto;margin:0;font-size:13px}
.pxb .cxgo{margin-top:2px}.pxtk{margin:2px 0}.pxfiche .pxb{max-width:520px}.pxfiche .cxgo{width:100%;min-height:52px}
.clomv{margin:10px 0}.clomvr{display:grid;grid-template-columns:90px 90px 1fr 24px;gap:6px;align-items:center;font-size:13px;padding:4px 0}.clomvr .link{width:auto;margin:0}
.clolaisse{display:flex;justify-content:space-between;align-items:center;border-radius:12px;background:#f3f8f3;border:2px solid #2e6b45;padding:10px 14px;margin:8px 0}.clolaisse>b{font-size:20px}
.pxmodes{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:6px}.pxmodes button{display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:9px 12px;border:1.5px solid var(--line,#ddd);background:var(--card,#fff);color:inherit;border-radius:10px;text-align:left;min-height:52px}.pxmodes button span{font-size:11.5px;opacity:.7;font-weight:400}.pxmodes button.on{border-color:var(--accent,#2563eb);background:color-mix(in srgb,var(--accent,#2563eb) 9%,transparent);box-shadow:0 0 0 1px var(--accent,#2563eb) inset}
.pxfix{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 12px;border-radius:10px;background:color-mix(in srgb,currentColor 5%,transparent)}.pxfix>b{font-size:18px}
.plcfond{position:fixed;inset:0;background:rgba(20,30,25,.45);z-index:9600;display:flex;align-items:center;justify-content:center;padding:16px}.plc{max-width:360px;width:100%;padding:16px 18px}.plch,.plcm{display:flex;justify-content:space-between;align-items:center;gap:8px}.plcm{margin:10px 0 6px}.plcm b{text-transform:capitalize}
.plcg{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}.plcj{font-size:11px;text-align:center;opacity:.6}.plc button.plcd{aspect-ratio:1;min-height:0;border:1px solid #dfe5e1;background:#fff;color:#1f2a24;border-radius:8px;padding:0;font-weight:600;box-shadow:none}.plc button.plcd:hover{background:#eef4f0}.plc button.plcd.auj{border:2px solid #2f6b4f}.plc button.plcd.on{background:#2f6b4f;color:#fff;border-color:#2f6b4f}.plc button.plcd:disabled{background:transparent;border-color:transparent;color:#aab4ae}
/* Fiche : travail + infos à gauche, devis et caisse à droite */
.fx .fxgrid{display:grid;grid-template-columns:minmax(0,1fr) 440px;gap:14px;align-items:start}
.fx .fxcaisse{position:sticky;top:12px;min-width:0}
.fx .fxcaisse .fxdevis{padding:16px}
@media (max-width:1100px){.fx .fxgrid{grid-template-columns:minmax(0,1fr)}.fx .fxcaisse{position:static}}
.afaire{display:flex;flex-direction:column;gap:10px}.afaire .fxh2 b{font-size:18px}
.afdit{background:#fff6e5;border-radius:10px;padding:10px 12px;font-size:15px;font-weight:500}.afdit span{font-size:11px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#8a4b00}
.aftache{border:1px solid #e3e3de;border-radius:12px;padding:12px 14px;display:flex;flex-direction:column;gap:6px}.aftt{font-size:16px;font-weight:700}
.afp{display:flex;align-items:center;gap:8px;font-size:13.5px}.afp .afn{flex:1;min-width:0}
.aft{font-size:12px;font-weight:700;border-radius:6px;padding:2px 8px;white-space:nowrap}.aft.afok{background:#e3f0e7;color:#1f4d31}.aft.afko{background:#fde8e8;color:#b42318}.aft.afwait{background:#fdf0e1;color:#9a4b0b}
.afpieces{display:flex;flex-direction:column;gap:6px;padding-top:10px;border-top:1px solid #ebebe7}.afpieces .afp{background:#f7f7f5;border-radius:8px;padding:7px 10px}
.afsec{font-size:11px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#6b6b66}
.fxinfog{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 24px}@media (max-width:760px){.fxinfog{grid-template-columns:minmax(0,1fr)}}
.fxinfo .card{box-shadow:none!important;padding:0!important;margin:0 0 14px!important;border-radius:0!important;background:none!important;border:0!important}
.fxinfo .card .step{background:none!important;border:0!important;padding:0!important;margin:0 0 6px!important;font-size:12px!important;color:#6b6b66!important;font-weight:600!important}
.fxinfo .actions{flex-wrap:wrap;gap:6px}.fxinfo .actions button,.fxinfo .actions .sec{min-height:32px;padding:0 12px;font-size:13px;width:auto;margin:0;border:1px solid #dadad5!important;background:#fff!important;color:#1c1c1a!important;border-radius:99px!important;font-weight:500}
.fxinfo .actions button:not(.sec){background:#e3f0e7!important;border-color:var(--g,#2e6b45)!important;color:#1f4d31!important}
.fxinfo select,.fxinfo input{margin:0}
.fxcaisse .fxdv table td{padding:8px}.fxcaisse .fxdv table td:first-child{font-size:13.5px}
.fxcaisse .lgp{width:64px!important}.fxcaisse .lgq{width:34px!important}
.dvmore{margin-top:4px}.dvmore>summary{list-style:none;cursor:pointer;display:inline-block;font-weight:700;color:#6b6b66;padding:0 8px;border-radius:6px;line-height:22px}.dvmore>summary::-webkit-details-marker{display:none}.dvmore>summary:hover{background:#ebebe7}
/* Gestes commerciaux + case avis Google */
.gstban{display:flex;gap:12px;align-items:center;background:#fff6e5;border:1.5px solid #f0c47a;border-radius:12px;padding:10px 12px;margin:8px 0}.gstban .gsti{font-size:24px}.gstban .gstt{flex:1;min-width:0}.gstban button{width:auto;margin:0;min-height:36px;padding:0 14px}
.gstbloc{margin-top:10px;padding:12px 14px;border:1px solid #e3e3de;border-radius:12px;background:#fff}.gsth{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:6px}.gsth button{width:auto;margin:0;min-height:34px;padding:0 12px;background:#fff6e5;color:#1c1c1a;border:2px solid #c2410c}
.gstrow{display:flex;gap:10px;align-items:flex-start;padding:7px 0;border-top:1px solid #f0f0ec;font-size:13px}.gstrow .gstl{flex:1;min-width:0}.gstrow .tag{white-space:nowrap}
.gstform{max-width:460px;width:100%;padding:16px 18px;display:flex;flex-direction:column;gap:6px;max-height:90vh;overflow:auto}.gstform input,.gstform select{margin:0;width:100%}.gstsec{font-size:11px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#6b6b66;margin-top:8px}
.gstseg{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.gstseg button{display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:8px 10px;border:1.5px solid #dadad5;background:#fff;color:#1c1c1a;border-radius:10px;text-align:left;margin:0;width:auto;min-height:52px}.gstseg button span{font-size:11px;opacity:.7;font-weight:400}.gstseg button.on{border-color:#2e6b45;background:#e3f0e7}
.gstform .cxgo{margin-top:12px}
.pxavis{display:flex;gap:10px;align-items:center;cursor:pointer;border-radius:10px;padding:10px 12px;background:#fff6e5;border:2px solid #f0c47a;font-size:14px}.pxavis.on{background:#e3f0e7;border-color:#2e6b45}
.pxavis .pxcb{flex:0 0 22px;height:22px;border-radius:6px;border:2px solid #b9b9b3;background:#fff;color:#fff;font-weight:700;display:flex;align-items:center;justify-content:center}.pxavis.on .pxcb{border-color:#2e6b45;background:#2e6b45}
/* Compte client */
.cpt{display:flex;flex-direction:column;gap:14px}
.cpth{display:flex;flex-direction:column;gap:12px}.cpth1{display:flex;gap:16px;align-items:center;flex-wrap:wrap}.cpth .avatar{width:56px;height:56px;border-radius:14px;font-size:20px;flex:0 0 auto}
.cptid{flex:1;min-width:260px}.cptid h1{margin:0;font-size:24px}.cptid>div{font-size:14px;margin-top:2px}.cptid input{margin:0 0 6px}
.cptbtns{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.cptbtns>button{width:auto;margin:0;min-height:40px;padding:0 14px}
.cptkpi{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px}@media (max-width:1000px){.cptkpi{grid-template-columns:repeat(3,minmax(0,1fr))}}
.cptk{display:flex;flex-direction:column;gap:2px;padding:10px 14px;border-radius:10px;background:#f7f7f5;min-width:0}.cptk>.muted{font-size:12px}.cptk b{font-size:18px}.cptk .cpts{font-size:11px}
.cptgrid{display:grid;grid-template-columns:minmax(0,1fr) 400px;gap:14px;align-items:start}@media (max-width:1100px){.cptgrid{grid-template-columns:minmax(0,1fr)}}
.cptmain{display:flex;flex-direction:column;gap:10px}
.cpttabs{display:flex;gap:18px;border-bottom:1px solid #ebebe7;overflow-x:auto}.cpttabs button{background:none!important;border:0!important;border-bottom:2px solid transparent!important;border-radius:0!important;color:#6b6b66!important;padding:10px 2px!important;font-weight:600;width:auto;margin:0;white-space:nowrap;box-shadow:none!important}.cpttabs button.on{color:#1c1c1a!important;border-bottom-color:#2e6b45!important}
.cptrep{border:1px solid #e3e3de;border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:6px}
.cptrh{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.cptri{flex:1;min-width:220px}.cptrh>button{width:auto;margin:0;min-height:34px;padding:0 12px}
.cptra{display:flex;gap:6px;flex-wrap:wrap}.cptra:empty{display:none}.cptra button{width:auto;margin:0;min-height:30px;padding:0 10px;font-size:13px}.cptj summary{cursor:pointer;font-size:12px}
.cptveh{border:1px solid #e3e3de;border-radius:12px;padding:12px 14px;display:flex;flex-direction:column;gap:8px}.cptvh{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.cptvh b{font-size:16px}
.cptvb{margin-left:auto;display:flex;gap:6px;align-items:center}.cptvb>button{width:auto;margin:0;min-height:34px;padding:0 14px}.cptveh .cptrep{border:0;border-top:1px solid #f0f0ec;border-radius:0;padding:8px 0 0}
.cptadd{align-self:flex-start;width:auto;border-style:dashed!important}
.cptach{display:flex;flex-direction:column}.cptarow{display:flex!important;gap:10px;align-items:center;width:100%;text-align:left;background:none!important;border:0!important;border-bottom:1px solid #f0f0ec!important;border-radius:0!important;padding:9px 2px!important;margin:0;color:#1c1c1a!important;font-weight:400;box-shadow:none!important}.cptarow:hover{background:#f7f7f5!important}.cptad{min-width:76px}.cptat{flex:1;min-width:0}.tag.bleu{background:#e8f0fb;color:#1d4ed8}
.cptside{display:flex;flex-direction:column;gap:14px}.cpt .card{margin:0!important}.cptbox{padding:0!important;overflow:hidden}.cptbox>div{margin:0!important;border-radius:0!important}.cptbox>.muted{padding:12px 14px}.cptbox .gstbloc{border:0;padding:12px 14px}
.cptid a{color:#2e6b45}.cpth .fxback{align-self:flex-start;width:auto;margin:0;padding:0;min-height:0}
</style></head><body><header><span data-act='logoHome' style='cursor:pointer' title='Retour au Dashboard'>FS <small style='font-weight:400;font-size:14px;opacity:.9'>by TURN Shop</small></span><div id="rech" class="rech" style="display:none"><input id="rq" type="search" placeholder="Chercher : n° PC, client, modèle, produit..." autocomplete="off"><div id="rpanel" class="rpanel" style="display:none"></div></div><span id="who"></span></header><nav id="nav"></nav><main id="app">Chargement…</main>
<script>
`;
