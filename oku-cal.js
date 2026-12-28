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
.csheet .pos{color:#ff4b4b}.csheet .neg{color:#25c346}`;
document.head.appendChild(st);

const sec=document.createElement('section');sec.dataset.view='cal';sec.className='band';
sec.innerHTML=`<div class="ckt"><h2>カレンダー</h2></div><div class="calnav"><button type="button" id="cPrev" aria-label="前の月">◀</button><b id="cYm"></b><button type="button" id="cNext" aria-label="次の月">▶</button></div>
<div class="cal" id="cGrid"></div><div class="calsum" id="cSum"></div>`;
const main=document.querySelector('main');if(main)main.prepend(sec);
const top=document.querySelector('header.top');if(top)sec.appendChild(top);
dispatchEvent(new HashChangeEvent('hashchange'));

const today=new Date();today.setHours(0,0,0,0);const TK=key(today);
let view=new Date(today.getFullYear(),today.getMonth(),1);
const closedBy=()=>{const m={};for(const h of Object.values(O.S().holdings||{})){if(!h||h.status!=='closed'||!h.closed)continue;const pl=(Number(h.exitPrice)-Number(h.cost))*Number(h.shares||0);if(!Number.isFinite(pl))continue;(m[h.closed]=m[h.closed]||[]).push({h,pl})}return m};
const dayRec=k=>(O.S().days||{})[k]||{};
function render(){
 const y=view.getFullYear(),mo=view.getMonth(),C=closedBy(),D=O.S().days||{};
 $('#cYm').textContent=`${y}年${mo+1}月`;
 let h=WK.map((w,i)=>`<div class="wd ${i==0?'u':i==6?'s':''}">${w}</div>`).join('');
 const first=new Date(y,mo,1).getDay(),last=new Date(y,mo+1,0).getDate();
 for(let i=0;i<first;i++)h+='<div></div>';
 let mp=0,mt=0,mn=0,win=0;
 for(let i=1;i<=last;i++){const d=new Date(y,mo,i),k=key(d),w=d.getDay(),r=D[k]||{},c=C[k]||[];
  const pl=c.reduce((a,x)=>a+x.pl,0),ts=Number(r.tsumi)||0;mp+=pl;mt+=ts;if(c.length){mn++;if(pl>0)win++}
  const cls=['d',HOL[k]?'hol':w==0?'sun':w==6?'sat':'',k==TK?'today':''].join(' ');
  h+=`<button type="button" class="${cls}" data-k="${k}"><span class="n">${i}</span>${c.length?`<span class="p ${pl>=0?'pos':'neg'}">${man(pl)}</span>`:''}${ts?`<span class="t">積${man(ts).replace('+','')}</span>`:''}${r.memo?`<span class="m">${esc(r.memo)}</span>`:''}</button>`}
 $('#cGrid').innerHTML=h;
 let yp=0,yt=0,at=0;const Y=String(y);
 for(const [k,arr] of Object.entries(C))if(k.startsWith(Y))yp+=arr.reduce((a,x)=>a+x.pl,0);
 for(const [k,r] of Object.entries(D)){const v=Number(r.tsumi)||0;at+=v;if(k.startsWith(Y))yt+=v}
 $('#cSum').innerHTML=`<div><span>${mo+1}月の確定利益</span><b class="num ${mp>=0?'pos':'neg'}">${sgn(mp)}</b><small>決済した日 ${mn}日${mn?`・プラス ${win}日`:''}</small></div>
 <div><span>${mo+1}月の積立</span><b class="num">${yen(mt)}</b><small>積立の累計 ${yen(at)}</small></div>
 <div><span>${y}年の確定利益</span><b class="num ${yp>=0?'pos':'neg'}">${sgn(yp)}</b></div>
 <div><span>${y}年の積立</span><b class="num">${yen(yt)}</b></div>`;
}
function openDay(k){
 const d=new Date(k+'T00:00'),c=closedBy()[k]||[],r=dayRec(k),pl=c.reduce((a,x)=>a+x.pl,0);
 const box=document.createElement('div');box.className='ov on';box.setAttribute('role','dialog');
 box.innerHTML=`<form class="dlg csheet"><h3>${d.getMonth()+1}月${d.getDate()}日（${WK[d.getDay()]}）</h3>
 <div class="mute" style="font-size:13px;font-weight:700">確定した利益</div>
 ${c.length?c.map(x=>`<div class="tr"><span><b>${esc(x.h.name)}</b> <span class="mute">${esc(x.h.code)}</span></span><b class="num ${x.pl>=0?'pos':'neg'}">${sgn(x.pl)}</b></div>`).join('')+`<div class="tr"><span>合計</span><b class="num ${pl>=0?'pos':'neg'}">${sgn(pl)}</b></div>`:'<p class="mute" style="margin:6px 0 10px;font-size:14px">この日に決済した取引はありません。決済は「保有」タブの「決済」から記録できます。</p>'}
 <div class="fg" style="margin-top:12px"><label class="w">積立（円）<input id="cT" type="text" inputmode="numeric" value="${r.tsumi?Number(r.tsumi).toLocaleString('ja-JP'):''}" placeholder="0"></label></div>
 <div class="chips2">${[10000,30000,50000,100000].map(v=>`<button type="button" data-v="${v}">${v/10000}万円</button>`).join('')}</div>
 <div class="fg" style="margin-top:12px"><label class="w">メモ<input id="cM" value="${esc(r.memo||'')}" maxlength="40" placeholder="例：NISA積立、つみたて投資枠"></label></div>
 <div class="acts"><button type="button" data-x>やめる</button><button class="pri" type="submit">保存</button></div></form>`;
 document.body.appendChild(box);
 const ti=box.querySelector('#cT');
 ti.addEventListener('input',()=>{const v=ti.value.replace(/[０-９]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248)).replace(/[^0-9]/g,'').slice(0,10);ti.value=v?(+v).toLocaleString('ja-JP'):''});
 box.addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b){ti.value=(+b.dataset.v).toLocaleString('ja-JP')}if(e.target.closest('[data-x]')||e.target===box)box.remove()});
 box.querySelector('form').addEventListener('submit',e=>{e.preventDefault();const s=O.S();s.days=s.days||{};
  const t=+ti.value.replace(/,/g,'')||0,m=box.querySelector('#cM').value.trim();
  if(t||m)s.days[k]={tsumi:t,memo:m};else delete s.days[k];
  if(O.save()){O.notify();box.remove()}});
}
$('#cGrid').addEventListener('click',e=>{const b=e.target.closest('.d');if(b)openDay(b.dataset.k)});
const mv=n=>{view.setMonth(view.getMonth()+n);render()};
$('#cPrev').addEventListener('click',()=>mv(-1));$('#cNext').addEventListener('click',()=>mv(1));
{let sx=null,sy=0,sw=false;const g=$('#cGrid');
 g.addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY;sw=false});
 g.addEventListener('pointerup',e=>{if(sx==null)return;const dx=e.clientX-sx,dy=e.clientY-sy;sx=null;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5){sw=true;mv(dx<0?1:-1)}});
 g.addEventListener('click',e=>{if(sw){sw=false;e.stopImmediatePropagation()}},true)}
O.on(render);render();
})();
