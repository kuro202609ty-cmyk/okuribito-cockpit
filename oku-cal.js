/* カレンダー：売って確定した利益（決済の記録から自動）と、日々の積立を記録する */
(()=>{
const $=s=>document.querySelector(s),O=window.__oku;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const two=n=>String(n).padStart(2,'0');
const key=d=>`${d.getFullYear()}-${two(d.getMonth()+1)}-${two(d.getDate())}`;
const yen=n=>(n<0?'−':'')+'¥'+Math.abs(Math.round(n)).toLocaleString('ja-JP');
const sgn=n=>(n>0?'+':n<0?'−':'±')+'¥'+Math.abs(Math.round(n)).toLocaleString('ja-JP');
const man=n=>{const a=Math.abs(n),s=n<0?'−':n>0?'+':'';return s+(a>=10000?(a/10000).toFixed(a>=100000?1:2).replace(/\.?0+$/,'')+'万':Math.round(a).toLocaleString('ja-JP'))};
const WK=['日','月','火','水','木','金','土'];
const HOL={'2026-01-01':1,'2026-01-12':1,'2026-02-11':1,'2026-02-23':1,'2026-03-20':1,'2026-04-29':1,'2026-05-03':1,'2026-05-04':1,'2026-05-05':1,'2026-05-06':1,'2026-07-20':1,'2026-08-11':1,'2026-09-21':1,'2026-09-22':1,'2026-09-23':1,'2026-10-12':1,'2026-11-03':1,'2026-11-23':1,
'2027-01-01':1,'2027-01-11':1,'2027-02-11':1,'2027-02-23':1,'2027-03-22':1,'2027-04-29':1,'2027-05-03':1,'2027-05-04':1,'2027-05-05':1,'2027-07-19':1,'2027-08-11':1,'2027-09-20':1,'2027-09-23':1,'2027-10-11':1,'2027-11-03':1,'2027-11-23':1};
const st=document.createElement('style');st.textContent=`
.cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px;margin-top:8px}
.cal .wd{text-align:center;font-size:12px;color:var(--mute);padding:2px 0}.cal .wd.u{color:#c0392b}.cal .wd.s{color:#2f7fb8}
.cal .d{position:relative;min-height:62px;border:1px solid var(--line);border-radius:8px;padding:3px;background:var(--card);color:inherit;font:inherit;text-align:left;display:flex;flex-direction:column;gap:1px;cursor:pointer;overflow:hidden;min-width:0}
.cal .d.sat{background:light-dark(#e3f4fd,#16303f)}.cal .d.sun,.cal .d.hol{background:light-dark(#fdeaea,#3a2222)}
.cal .d.sun .n,.cal .d.hol .n{color:#c0392b}
.cal .d.today{border:5px double #e0a800;padding:0}
.cal .n{font-size:13px;font-weight:700;line-height:1.1}
.cal .p{font-size:11px;font-weight:700;white-space:nowrap;letter-spacing:-.02em}
.cal .t{font-size:10px;white-space:nowrap;color:light-dark(#6a3fb5,#c4a8ff);font-weight:700}
.cal .m{font-size:10px;line-height:1.2;background:light-dark(#fff8d6,#3a3418);border-radius:3px;padding:0 2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.calnav{display:flex;align-items:center;justify-content:center;gap:4px;margin:-6px 0 -2px}
.calnav b{font-size:14px;font-weight:600;color:var(--mute);min-width:6.5em;text-align:center}
.calnav button{min-width:44px;min-height:34px;padding:0;font-size:12px;color:#e8251a;opacity:.6;background:transparent;border:0}
section[data-view="cal"] header.top{background:none;margin-top:12px}
section[data-view="cal"] header.top>.band{padding:0;max-width:none}
.cal{touch-action:pan-y}
.calsum{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:12px}
.calsum div{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px 12px}
.calsum span{display:block;font-size:12px;color:var(--mute)}.calsum b{font-size:clamp(18px,5.5vw,24px);white-space:nowrap}
.calsum small{display:block;font-size:12px;color:var(--mute)}
.csheet .tr{display:flex;justify-content:space-between;gap:8px;padding:8px 0;border-bottom:1px solid var(--line);font-size:15px}
.chips2{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.chips2 button{min-height:40px;font-size:15px}
/* 証券アプリ風（黒と紺） */
section[data-view="cal"],.csheet{--bg:#000;--card:#0a0c1c;--panel:#121530;--ink:#fff;--mute:#9aa0bd;--line:#2a2f52;--up:#ff4b4b;color-scheme:dark;color:#fff}
section[data-view="cal"]{background:#000;padding-top:0;min-height:calc(100dvh - 54px);max-width:none;font-family:-apple-system,"Hiragino Sans","Hiragino Kaku Gothic ProN",sans-serif}
section[data-view="cal"] .pos{color:#ff4b4b}section[data-view="cal"] .neg{color:#25c346}
.ckt{background:#121530;margin:0 calc(-1*max(5vw,16px));padding:12px 6px 6px;text-align:center}
.ckt h2{margin:0;font-size:21px;font-weight:500;letter-spacing:.06em;color:#fff}
section[data-view="cal"] .calnav{margin:0 calc(-1*max(5vw,16px));background:#121530;border-bottom:3px solid #1c8cff;padding:2px 0 6px}
section[data-view="cal"] .calnav b{color:#fff;font-size:16px;font-weight:500}
section[data-view="cal"] .calnav button{color:#cfd3e6;opacity:1;font-size:14px}
section[data-view="cal"] .cal{gap:0;margin:0 calc(-1*max(5vw,16px));border-bottom:1px solid #2a2f52}
section[data-view="cal"] .cal .wd{background:#1b1f3d;color:#e6e8f2;font-size:13px;padding:7px 0;border-left:1px solid #2a2f52}
section[data-view="cal"] .cal .wd:first-child{border-left:0}
section[data-view="cal"] .cal .wd.u{color:#ff7a7a}section[data-view="cal"] .cal .wd.s{color:#6cb6ff}
section[data-view="cal"] .cal>div:not(.wd){border-top:1px solid #2a2f52;background:#000}
section[data-view="cal"] .cal .d{border:0;border-top:1px solid #2a2f52;border-left:1px solid #2a2f52;border-radius:0;background:#0a0c1c;min-height:64px;padding:4px 3px;box-shadow:none}
section[data-view="cal"] .cal .d.sat{background:#0c1a33}section[data-view="cal"] .cal .d.sun,section[data-view="cal"] .cal .d.hol{background:#231018}
section[data-view="cal"] .cal .d.sun .n,section[data-view="cal"] .cal .d.hol .n{color:#ff7a7a}section[data-view="cal"] .cal .d.sat .n{color:#6cb6ff}
section[data-view="cal"] .cal .d .n{color:#fff;font-weight:500;font-size:14px}
section[data-view="cal"] .cal .d.today{border:0;border-top:1px solid #2a2f52;border-left:1px solid #2a2f52;padding:4px 3px;box-shadow:inset 0 0 0 2px #1c8cff;background:#141a3d}
section[data-view="cal"] .cal .t{color:#c4a8ff}
section[data-view="cal"] .cal .m{background:#2b2a14;color:#f3e7a6}
section[data-view="cal"] .calsum{gap:0;margin:12px calc(-1*max(5vw,16px)) 0;border-top:1px solid #2a2f52}
section[data-view="cal"] .calsum div{background:#000;border:0;border-bottom:1px solid #2a2f52;border-radius:0;padding:12px 14px}
section[data-view="cal"] .calsum div:nth-child(odd){border-right:1px solid #2a2f52}
section[data-view="cal"] .calsum span,section[data-view="cal"] .calsum small{color:#9aa0bd}
section[data-view="cal"] .calsum b{font-weight:500}
section[data-view="cal"] button:not(.d):not(.play){background-color:#1b1f3d;color:#fff;border-color:#2a2f52}
section[data-view="cal"] .calnav button{background:transparent!important}
.csheet{background:#0a0c1c!important;border:1px solid #2a2f52}
.csheet input{background:#121530;color:#fff;border-color:#2a2f52}
.csheet .chips2 button,.csheet .acts button:not(.pri){background:#1b1f3d;color:#fff;border-color:#2a2f52}
.csheet .pri{background:#1c8cff;border-color:#1c8cff;color:#fff}
.csheet .pos{color:#ff4b4b}.csheet .neg{color:#25c346}
.cseg{display:grid;grid-template-columns:1fr 1fr;gap:0;margin-top:10px;border-bottom:1px solid #2a2f52}
.cseg button{background:none!important;border:0!important;border-radius:0;box-shadow:none;color:#9aa0bd!important;font-size:15px;padding:10px 0 8px;border-bottom:3px solid transparent!important;min-height:auto}
.cseg button[aria-selected=true]{color:#fff!important;border-bottom-color:#1c8cff!important}
.cpm{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0 4px}
.cpm button{background:#1b1f3d;color:#fff;border:1px solid #2a2f52;border-radius:10px;min-height:44px;font-size:15px}
.cpm button[data-s="1"][aria-pressed=true]{background:#ff4b4b;border-color:#ff4b4b}
.cpm button[data-s="-1"][aria-pressed=true]{background:#25a83f;border-color:#25a83f}
.csheet [data-pane][hidden]{display:none}.cadd{background:#121530;border:1px solid #2a2f52;border-radius:12px;padding:2px 12px 12px;margin-top:12px}
.cbtn{width:100%;min-height:46px;margin-top:6px}
.ccan{background:#1b1f3d;color:#fff;border:1px solid #2a2f52}.csheet .ccan[hidden]{display:none}
.crow{cursor:pointer;border-radius:8px;padding-left:6px!important;padding-right:4px!important}.crow:active{background:#1b1f3d}.crow.on{background:#16224a;box-shadow:inset 0 0 0 1px #1c8cff}
.cadd.editing{border-color:#1c8cff;box-shadow:0 0 0 1px #1c8cff}
.crow .chint{color:#6cb6ff;font-size:11px;margin-left:6px}
.cno{display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:50%;background:#2a2f52;color:#fff;font-size:11px;margin-right:6px}
.cdel{background:none!important;border:0!important;box-shadow:none;color:#9aa0bd!important;font-size:20px;min-height:auto;padding:2px 4px;line-height:1}
.ctot{border-top:1px solid #2a2f52;margin-top:4px;padding-top:8px}
.csheet #cPM[hidden]{display:none}

section[data-view="cal"] .cwrap{position:relative;overflow:hidden;margin:0 calc(-1*max(5vw,16px));border-bottom:1px solid #2a2f52}
section[data-view="cal"] .cwrap .cal{margin:0;border-bottom:0;will-change:transform}
section[data-view="cal"] .cal.cwd{border-bottom:0}
/* 日付のマスは白背景で損益を見やすく */
section[data-view="cal"] .cwrap{background:#fff;border-bottom-color:#c9cdd8}
section[data-view="cal"] .cwrap .cal>div:not(.wd){background:#f2f3f7;border-top-color:#d6d9e2}
section[data-view="cal"] .cwrap .cal .d{background:#fff;border-top-color:#d6d9e2;border-left-color:#d6d9e2}
section[data-view="cal"] .cwrap .cal .d .n{color:#1a1d2e}
section[data-view="cal"] .cwrap .cal .d.sat{background:#eef5ff}section[data-view="cal"] .cwrap .cal .d.sat .n{color:#1764c4}
section[data-view="cal"] .cwrap .cal .d.sun,section[data-view="cal"] .cwrap .cal .d.hol{background:#fff1f1}
section[data-view="cal"] .cwrap .cal .d.sun .n,section[data-view="cal"] .cwrap .cal .d.hol .n{color:#d42a2a}
section[data-view="cal"] .cwrap .cal .d.today{background:#fffbe6;box-shadow:inset 0 0 0 2px #1c8cff;border-top-color:#d6d9e2;border-left-color:#d6d9e2}
section[data-view="cal"] .cwrap .cal .p{font-weight:800;font-size:12px}
section[data-view="cal"] .cwrap .pos{color:#d6141b}section[data-view="cal"] .cwrap .neg{color:#0a8f35}
section[data-view="cal"] .cwrap .cal .t{color:#6a3fc9;font-weight:700}
section[data-view="cal"] .cwrap .cal .m{background:#fff3c4;color:#5a4a00}
.cwrap .cins{display:grid;gap:1px;background:#d6d9e2;border-top:1px solid #d6d9e2;border-left:1px solid #d6d9e2;min-width:0}
.cwrap .cins.c2{grid-template-columns:1fr 1fr}.cwrap .cins.c4{grid-template-columns:repeat(4,1fr)}
.cwrap .cins>div{background:#f6f7fb;padding:4px 5px;display:flex;flex-direction:column;justify-content:center;min-width:0}
.cwrap .cins span{font-size:9.5px;color:#5b6078;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.3}
.cwrap .cins b{font-size:13px;font-weight:800;color:#1a1d2e;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums;line-height:1.35}
.cwrap .cins b small{font-size:9px;font-weight:600;margin-left:1px}
.cwrap .cins b.ts{color:#6a3fc9}
section[data-view="cal"] .calsum[hidden]{display:none}
section[data-view="cal"] .tshow{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;margin:10px 0 6px;min-height:42px;background:#121530;color:#cfd3e6;border:1px solid #2a2f52;border-radius:10px;font-size:14px;font-weight:600;box-shadow:none}
section[data-view="cal"] .tshow[aria-expanded=true]{color:#fff}
section[data-view="cal"] #fold[hidden]{display:none}
.cwrap .cghost{position:absolute;top:0;left:0;width:100%;pointer-events:none}`;
document.head.appendChild(st);

const sec=document.createElement('section');sec.dataset.view='cal';sec.className='band';
sec.innerHTML=`<div class="ckt"><h2>カレンダー</h2></div><div class="calnav"><button type="button" id="cPrev" aria-label="前の月">◀</button><b id="cYm"></b><button type="button" id="cNext" aria-label="次の月">▶</button></div>
<div class="cal cwd">${WK.map((w,i)=>`<div class="wd ${i==0?'u':i==6?'s':''}">${w}</div>`).join('')}</div><div class="cwrap" id="cWrap"><div class="cal" id="cGrid"></div></div><div class="calsum" id="cSum"></div>`;
const main=document.querySelector('main');if(main)main.prepend(sec);
const top=document.querySelector('header.top');if(top)sec.appendChild(top);
/* 総資産はふだん隠しておき、押したときだけ見せる（アプリを開くたびに隠れた状態に戻る） */
{const fd=document.getElementById('fold');if(fd){const b=document.createElement('button');b.type='button';b.className='tshow';b.setAttribute('aria-expanded','false');
 const set=v=>{fd.hidden=!v;b.setAttribute('aria-expanded',String(v));b.innerHTML=v?'総資産を閉じる <span aria-hidden="true">▲</span>':'💰 総資産を見る <span aria-hidden="true">▼</span>';if(v)fd.open=true};
 set(false);fd.before(b);b.addEventListener('click',()=>set(fd.hidden));
 addEventListener('hashchange',()=>set(false))}}
dispatchEvent(new HashChangeEvent('hashchange'));

const today=new Date();today.setHours(0,0,0,0);const TK=key(today);
let view=new Date(today.getFullYear(),today.getMonth(),1);
const closedBy=()=>{const m={};for(const h of Object.values(O.S().holdings||{})){if(!h||h.status!=='closed'||!h.closed)continue;const pl=(Number(h.exitPrice)-Number(h.cost))*Number(h.shares||0);if(!Number.isFinite(pl))continue;(m[h.closed]=m[h.closed]||[]).push({h,pl})}return m};
const dayRec=k=>(O.S().days||{})[k]||{};
function monthHTML(y,mo){const C=closedBy(),D=O.S().days||{};
 let h='';
 const first=new Date(y,mo,1).getDay(),last=new Date(y,mo+1,0).getDate();
 for(let i=0;i<first;i++)h+='<div></div>';
 let mp=0,mt=0,mn=0,win=0;
 for(let i=1;i<=last;i++){const d=new Date(y,mo,i),k=key(d),w=d.getDay(),r=D[k]||{},c=C[k]||[];
  const mpl=Number(r.pl)||0,pl=c.reduce((a,x)=>a+x.pl,0)+mpl,ts=Number(r.tsumi)||0,has=c.length||mpl;mp+=pl;mt+=ts;if(has){mn++;if(pl>0)win++}
  const cls=['d',HOL[k]?'hol':w==0?'sun':w==6?'sat':'',k==TK?'today':''].join(' ');
  h+=`<button type="button" class="${cls}" data-k="${k}"><span class="n">${i}</span>${has?`<span class="p ${pl>=0?'pos':'neg'}">${man(pl)}</span>`:''}${ts?`<span class="t">積${man(ts).replace('+','')}</span>`:''}${r.memo?`<span class="m">${esc(r.memo)}</span>`:''}</button>`}
 return {h,mp,mt,mn,win}}
function render(){
 const y=view.getFullYear(),mo=view.getMonth(),C=closedBy(),D=O.S().days||{};
 $('#cYm').textContent=`${y}年${mo+1}月`;
 const {h,mp,mt,mn,win}=monthHTML(y,mo);
 const first=new Date(y,mo,1).getDay(),last=new Date(y,mo+1,0).getDate(),tail=(7-(first+last)%7)%7;
 const slot=tail>=3?{row:Math.ceil((first+last)/7),col:(first+last)%7+1,n:tail}:first>=3?{row:1,col:1,n:first}:null;
 $('#cGrid').innerHTML=slot&&slot.row===1?h.replace('<div></div>'.repeat(first),''):h;
 let yp=0,yt=0,at=0;const Y=String(y);
 for(const [k,arr] of Object.entries(C))if(k.startsWith(Y))yp+=arr.reduce((a,x)=>a+x.pl,0);
 for(const [k,r] of Object.entries(D))if(k.startsWith(Y))yp+=Number(r.pl)||0;
 for(const [k,r] of Object.entries(D)){const v=Number(r.tsumi)||0;at+=v;if(k.startsWith(Y))yt+=v}
 $('#cSum').innerHTML=`<div><span>${mo+1}月の確定利益</span><b class="num ${mp>=0?'pos':'neg'}">${sgn(mp)}</b><small>損益のある日 ${mn}日${mn?`・プラス ${win}日`:''}</small></div>
 <div><span>${mo+1}月の積立</span><b class="num">${yen(mt)}</b><small>積立の累計 ${yen(at)}</small></div>
 <div><span>${y}年の確定利益</span><b class="num ${yp>=0?'pos':'neg'}">${sgn(yp)}</b></div>
 <div><span>${y}年の積立</span><b class="num">${yen(yt)}</b></div>`;
 /* 月末（足りなければ月初）の空いたマスに集計を小さく入れる */
 const sum=$('#cSum');
 if(slot){const k=n=>Math.abs(n)>=1e6?(n/1e4).toLocaleString('ja-JP',{maximumFractionDigits:0})+'万':Math.round(n).toLocaleString('ja-JP');
  const pm=v=>(v>0?'+':v<0?'−':'±')+k(Math.abs(v));
  const cells=[[`${mo+1}月の損益`,pm(mp),mp>=0?'pos':'neg'],[`${mo+1}月の積立`,k(mt),'ts'],[`${y}年の損益`,pm(yp),yp>=0?'pos':'neg'],[`${y}年の積立`,k(yt),'ts']];
  $('#cGrid').insertAdjacentHTML('beforeend',`<div class="cins c${slot.n>=5?4:2}" style="grid-row:${slot.row};grid-column:${slot.col} / span ${slot.n}" aria-label="今月と今年の集計">${cells.map(([l,v,c])=>`<div><span>${l}</span><b class="${c}">${v}<small>円</small></b></div>`).join('')}</div>`);
  sum.hidden=true}else sum.hidden=false;
}
const toast=m=>{const t=document.getElementById('toast');if(!t)return;t.textContent=m;t.style.display='block';clearTimeout(toast.k);toast.k=setTimeout(()=>t.style.display='none',2200)};
/* 1日の記録：損益と積立を1件ずつ足していく（合計は pl / tsumi に入れておく） */
const dayItems=r=>{if(Array.isArray(r.items))return r.items.map(x=>({...x}));const a=[];
 if(Number(r.pl))a.push({t:'p',v:Number(r.pl),n:''});if(Number(r.tsumi))a.push({t:'t',v:Number(r.tsumi),n:''});return a};
function openDay(k){
 const d=new Date(k+'T00:00'),c=closedBy()[k]||[],r=dayRec(k),cpl=c.reduce((a,x)=>a+x.pl,0);
 let items=dayItems(r),sgnv=1,ed=-1,tab=(items.length&&items.every(x=>x.t==='t'))?'t':'p';
 const box=document.createElement('div');box.className='ov on';box.setAttribute('role','dialog');
 box.innerHTML=`<div class="dlg csheet"><h3>${d.getMonth()+1}月${d.getDate()}日（${WK[d.getDay()]}）</h3>
 <div class="cseg" role="tablist"><button type="button" data-tab="p">利益・損益</button><button type="button" data-tab="t">積立</button></div>
 <div id="cList"></div>
 <div class="cadd">
  <div class="fg" style="margin-top:10px"><label class="w"><span id="cAL">金額（円）</span><input id="cV" type="text" inputmode="numeric" placeholder="0"></label></div>
  <div class="cpm" id="cPM"><button type="button" data-s="1">＋ 利益</button><button type="button" data-s="-1">− 損失</button></div>
  <div class="fg"><label class="w">ひとこと（任意）<input id="cN" maxlength="24" placeholder="例：メタプラ利確、NISA"></label></div>
  <button type="button" class="pri cbtn" data-add>＋ この内容を追加</button>
  <button type="button" class="cbtn ccan" data-cancel hidden>直すのをやめる</button>
 </div>
 <div class="fg" style="margin-top:14px"><label class="w">この日のメモ<input id="cM" value="${esc(r.memo||'')}" maxlength="40" placeholder="例：決算発表の日"></label></div>
 <div class="acts"><button type="button" data-x>閉じる</button><button class="pri" type="button" data-save>保存</button></div></div>`;
 document.body.appendChild(box);
 const vi=box.querySelector('#cV'),ni=box.querySelector('#cN');
 const num=el=>+el.value.replace(/,/g,'')||0;
 const fmt=el=>{const v=el.value.replace(/[０-９]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248)).replace(/[^0-9]/g,'').slice(0,10);el.value=v?(+v).toLocaleString('ja-JP'):''};
 const persist=()=>{const s=O.S();s.days=s.days||{};const m=box.querySelector('#cM').value.trim();
  const pl=items.filter(x=>x.t==='p').reduce((a,x)=>a+x.v,0),ts=items.filter(x=>x.t==='t').reduce((a,x)=>a+x.v,0);
  if(items.length||m){const o={tsumi:ts,memo:m,items};if(pl)o.pl=pl;s.days[k]=o}else delete s.days[k];
  if(O.save()){O.notify();return true}return false};
 const draw=()=>{box.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===tab));
  box.querySelectorAll('[data-s]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.s)===sgnv));
  box.querySelector('#cPM').hidden=tab!=='p';box.querySelector('#cAL').textContent=(ed>=0?'直す：':'')+(tab==='p'?'損益の金額（円）':'積立の金額（円）');
  box.querySelector('[data-add]').textContent=ed>=0?'✓ この内容に直す':'＋ この内容を追加';box.querySelector('[data-cancel]').hidden=ed<0;box.querySelector('.cadd').classList.toggle('editing',ed>=0);
  const mine=items.map((x,i)=>[x,i]).filter(([x])=>x.t===tab);
  let h='';
  if(tab==='p'&&c.length)h+=c.map(x=>`<div class="tr"><span><b>${esc(x.h.name)}</b> <span class="mute">決済から自動</span></span><b class="num ${x.pl>=0?'pos':'neg'}">${sgn(x.pl)}</b></div>`).join('');
  h+=mine.map(([x,i],j)=>`<div class="tr crow${i===ed?' on':''}" data-ed="${i}" role="button" tabindex="0"><span><span class="cno">${j+1}</span>${x.n?esc(x.n):'<span class="mute">（ひとことなし）</span>'}</span><span style="display:flex;align-items:center;gap:8px"><b class="num ${tab==='t'?'':x.v>=0?'pos':'neg'}">${tab==='t'?yen(x.v):sgn(x.v)}</b><button type="button" class="cdel" data-del="${i}" aria-label="この行を消す">×</button></span></div>`).join('');
  if(!h)h=`<p class="mute" style="font-size:13px;margin:10px 0 0">まだ${tab==='p'?'損益':'積立'}の記録はありません。下から追加できます。</p>`;
  const tot=tab==='p'?cpl+mine.reduce((a,[x])=>a+x.v,0):mine.reduce((a,[x])=>a+x.v,0);
  if(mine.length+(tab==='p'?c.length:0)>0)h+=`<div class="tr ctot"><span>この日の${tab==='p'?'損益':'積立'}の合計</span><b class="num ${tab==='t'?'':tot>=0?'pos':'neg'}">${tab==='t'?yen(tot):sgn(tot)}</b></div>`;
  if(mine.length)h+=`<p class="mute" style="font-size:12px;margin:6px 0 0">行を押すと金額やひとことを直せます。×で消せます。</p>`;
  box.querySelector('#cList').innerHTML=h};
 const add=()=>{const v=num(vi);if(!v){toast('金額を入れてください');vi.focus();return false}
  const it={t:tab,v:tab==='p'?sgnv*v:v,n:ni.value.trim()},was=ed>=0;if(was)items[ed]=it;else items.push(it);ed=-1;vi.value='';ni.value='';sgnv=1;if(persist()){draw();toast(was?'直しました':'追加しました')}return true};
 const cancel=()=>{ed=-1;vi.value='';ni.value='';sgnv=1;draw()};
 draw();
 vi.addEventListener('input',()=>fmt(vi));
 vi.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();add()}});
 box.addEventListener('click',e=>{const tb=e.target.closest('[data-tab]');if(tb){tab=tb.dataset.tab;ed=-1;vi.value='';ni.value='';sgnv=1;draw()}
  if(e.target.closest('[data-cancel]'))cancel();
  const er=e.target.closest('[data-ed]');if(er&&!e.target.closest('[data-del]')){const i=Number(er.dataset.ed),x=items[i];ed=i;sgnv=x.v<0?-1:1;vi.value=Math.abs(x.v).toLocaleString('ja-JP');ni.value=x.n||'';draw();vi.focus();return}
  const sb=e.target.closest('[data-s]');if(sb){sgnv=Number(sb.dataset.s);draw()}
  if(e.target.closest('[data-add]'))add();
  const db=e.target.closest('[data-del]');if(db){const i=Number(db.dataset.del);items.splice(i,1);if(ed===i){ed=-1;vi.value='';ni.value=''}else if(ed>i)ed--;if(persist())draw()}
  if(e.target.closest('[data-save]')){if(num(vi)&&!add())return;if(persist())box.remove()}
  if(e.target.closest('[data-x]')||e.target===box){if(num(vi))add();else persist();box.remove()}});
}
$('#cGrid').addEventListener('click',e=>{const b=e.target.closest('.d');if(b)openDay(b.dataset.k)});
const mv=n=>{view.setMonth(view.getMonth()+n);render()};
$('#cPrev').addEventListener('click',()=>mv(-1));$('#cNext').addEventListener('click',()=>mv(1));
{const wrap=$('#cWrap'),g=$('#cGrid');let sx=0,sy=0,st=0,mode=0,dx=0,W=1,gh=null,gd=0,busy=false,sw=false;
 const ghost=dir=>{if(gh&&gd===dir)return;if(gh)gh.remove();gd=dir;const v=new Date(view.getFullYear(),view.getMonth()+dir,1);
  gh=document.createElement('div');gh.className='cal cghost';gh.innerHTML=monthHTML(v.getFullYear(),v.getMonth()).h;wrap.appendChild(gh)};
 const place=()=>{g.style.transform=`translate3d(${dx}px,0,0)`;if(gh)gh.style.transform=`translate3d(${dx+(gd>0?W:-W)}px,0,0)`;
  const v=new Date(view.getFullYear(),view.getMonth()+(Math.abs(dx)>W/2?gd:0),1);$('#cYm').textContent=`${v.getFullYear()}年${v.getMonth()+1}月`};
 const reset=()=>{g.style.transition='';g.style.transform='';if(gh){gh.remove();gh=null}gd=0;dx=0};
 g.addEventListener('touchstart',e=>{if(busy||e.touches.length!==1)return;const p=e.touches[0];sx=p.clientX;sy=p.clientY;st=performance.now();mode=0;dx=0;W=wrap.clientWidth||innerWidth;sw=false},{passive:true});
 g.addEventListener('touchmove',e=>{if(busy||mode<0)return;const p=e.touches[0],mx=p.clientX-sx,my=p.clientY-sy;
  if(mode===0){if(Math.abs(mx)<10&&Math.abs(my)<10)return;if(Math.abs(mx)>Math.abs(my)*1.3)mode=1;else{mode=-1;return}}
  e.preventDefault();ghost(mx<0?1:-1);dx=mx;place()},{passive:false});
 const end=()=>{if(mode!==1){mode=0;return}mode=0;sw=true;setTimeout(()=>sw=false,450);
  const v=dx/Math.max(1,performance.now()-st),go=Math.abs(dx)>W*.3||(Math.abs(dx)>40&&Math.abs(v)>.5&&Math.sign(v)===Math.sign(dx));
  busy=true;const tr='transform .24s cubic-bezier(.2,.8,.2,1)';g.style.transition=tr;if(gh)gh.style.transition=tr;
  if(go){g.style.transform=`translate3d(${gd>0?-W:W}px,0,0)`;gh.style.transform='translate3d(0,0,0)'}
  else{g.style.transform='translate3d(0,0,0)';if(gh)gh.style.transform=`translate3d(${gd>0?W:-W}px,0,0)`}
  setTimeout(()=>{const n=gd;reset();if(go){view.setMonth(view.getMonth()+n)}render();busy=false},250)};
 g.addEventListener('touchend',end);g.addEventListener('touchcancel',end);
 g.addEventListener('click',e=>{if(sw){sw=false;e.stopImmediatePropagation()}},true)}
window.okuOpenDay=openDay;
O.on(render);render();
})();
