/* 監視メモ：買うかどうか迷っている銘柄を記録する（データは watch に保存・この端末の中だけ） */
(()=>{
const O=window.__oku;if(!O)return;
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const n2=v=>Number(v||0).toLocaleString('ja-JP',{maximumFractionDigits:2});
const toast=m=>{const t=document.getElementById('toast');if(!t)return;t.textContent=m;t.style.display='block';clearTimeout(toast.k);toast.k=setTimeout(()=>t.style.display='none',2200)};
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const qurl=(name,code)=>/^\d[0-9A-Z]{3}$/.test(String(code||'').trim())?'https://finance.yahoo.co.jp/quote/'+String(code).trim()+'.T':'https://finance.yahoo.co.jp/search/?query='+encodeURIComponent(name||code||'');
const ST={think:{n:'検討中',c:'#1c8cff'},buy:{n:'買いたい',c:'#ff4b4b'},pass:{n:'見送り',c:'#6b7194'}};
let tab='think',openId=null;
const list=()=>Object.entries(O.S().watch||{}).map(([id,x])=>({...x,id})).filter(x=>x&&x.mstatus);
/* 株価と買いたい価格の差：マイナスなら買いたい価格まであと何%下がるか */
const gap=x=>{const p=Number(x.price),b=Number(x.buyAt);if(!(p>0&&b>0))return null;return (b/p-1)*100};
const isHit=x=>{const p=Number(x.price),b=Number(x.buyAt);return p>0&&b>0&&p<=b};

function render(){
 const L=list(),cnt=k=>L.filter(x=>x.mstatus===k).length;
 $('#mTabs').innerHTML=Object.entries(ST).map(([k,s])=>`<button role="tab" data-mt="${k}" aria-selected="${tab===k}">${s.n}<small class="mcnt">${cnt(k)}</small></button>`).join('');
 const rows=L.filter(x=>x.mstatus===tab).sort((a,b)=>(isHit(b)-isHit(a))||((gap(b)??-999)-(gap(a)??-999))||String(b.added||'').localeCompare(String(a.added||'')));
 const hits=L.filter(x=>x.mstatus!=='pass'&&isHit(x));
 let h=`<div class="bks"><div class="l"><span>登録している銘柄</span><b>${L.length}銘柄</b><span>買いたい価格に届いた</span><b class="${hits.length?'up':''}">${hits.length}銘柄</b></div><div class="r"><button class="bksort" data-madd="1">＋ 追加</button><small>明細数 ${rows.length}</small></div></div>`;
 if(hits.length&&tab!=='pass')h+=`<div class="mhit">🔔 ${hits.map(x=>esc(x.name||x.code)).join('、')} が買いたい価格に届いています</div>`;
 h+=`<div class="bkh mh"><div>銘柄<br>登録日</div><div>今の株価<br>買いたい価格</div><div>あと<br>判定</div></div>`;
 h+=rows.length?rows.map(x=>{const g=gap(x),hit=isHit(x),d=String(x.added||'').slice(5).replace('-','/');
  const third=hit?`<span class="mbadge">買い時</span><small class="up">届いています</small>`:g===null?`<span style="color:#9aa0bd">—</span><small style="color:#9aa0bd">${Number(x.buyAt)>0?'株価を入力':'価格未設定'}</small>`:`<span class="dn">${g.toFixed(1)}%</span><small style="color:#cfd3e6">下がったら</small>`;
  return `<details class="bkd mrow"${openId===x.id?' open':''} data-mid="${esc(x.id)}"><summary class="bkr mr"><div><div class="nm">${esc(x.name||'（名前なし）')}</div><div class="sub">${esc(x.code||'')} <span class="mst" style="background:${ST[x.mstatus].c}">${ST[x.mstatus].n}</span>${d?` <span style="color:#9aa0bd">${esc(d)}</span>`:''}</div></div><div class="v">${Number(x.price)>0?n2(x.price)+'円':'<span style="color:#9aa0bd">—</span>'}<small style="color:#fff">${Number(x.buyAt)>0?n2(x.buyAt)+'円':'<span style="color:#9aa0bd">—</span>'}</small></div><div class="v">${third}</div></summary>
  <div class="bkx">
   ${x.reason?`<div class="mbox"><b>買いたい理由</b><p>${esc(x.reason)}</p></div>`:''}
   ${x.worry?`<div class="mbox w"><b>気になる点</b><p>${esc(x.worry)}</p></div>`:''}
   ${x.trigger?`<div class="mbox t"><b>買う条件</b><p>${esc(x.trigger)}</p></div>`:''}
   ${!x.reason&&!x.worry&&!x.trigger?'<p style="color:#9aa0bd;font-size:13px;margin:4px 0">メモはまだありません。「編集」で書けます。</p>':''}
   <div class="hk"><span>株価の時点</span><b>${esc(x.priceAt||'—')}</b><span>登録日</span><b>${esc(x.added||'—')}</b></div>
   <div class="mst2">${Object.entries(ST).map(([k,s])=>`<button type="button" data-mset="${k}" data-id="${esc(x.id)}" aria-pressed="${x.mstatus===k}">${s.n}</button>`).join('')}</div>
   <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button class="rowbtn" data-medit="${esc(x.id)}">編集</button><button class="rowbtn" data-mdel="${esc(x.id)}">消す</button><a class="go" style="align-self:center" href="${esc(qurl(x.name,x.code))}" target="_blank" rel="noopener">株価を見る↗</a></div>
  </div></details>`}).join('')
  :`<div class="bkn">${tab==='think'?'まだ検討中の銘柄はありません。右上の「＋」から、気になる銘柄を登録しましょう。':tab==='buy'?'「買いたい」にした銘柄がここに並びます。':'見送った銘柄がここに並びます。あとで見直すときに使えます。'}</div>`;
 h+=`<div class="bkfoot">行を押すとメモが開きます。今の株価が「買いたい価格」以下になると「買い時」が付いて一番上に出ます。株価は「編集」から入れます。</div>`;
 $('#mWrap').innerHTML=h;
}

function form(id){
 const x=id?(O.S().watch||{})[id]||{}:{mstatus:tab==='pass'?'think':tab};
 const box=document.createElement('div');box.className='ov on';box.setAttribute('role','dialog');
 box.innerHTML=`<form class="dlg msheet"><h3>${id?'監視メモを直す':'監視銘柄を追加'}</h3>
  <div class="fg"><label>証券コード<input id="wmC" value="${esc(x.code||'')}" maxlength="5" inputmode="text" autocapitalize="characters" placeholder="例：7203"></label><label>銘柄名<input id="wmN" value="${esc(x.name||'')}" maxlength="30" placeholder="例：トヨタ自動車"></label></div>
  <div class="fg"><label>今の株価（円）<input id="wmP" value="${Number(x.price)>0?x.price:''}" inputmode="decimal" placeholder="例：2800"></label><label>買いたい価格（円）<input id="wmB" value="${Number(x.buyAt)>0?x.buyAt:''}" inputmode="decimal" placeholder="例：2500"></label></div>
  <div class="fg"><label class="w">買いたい理由<textarea id="wmR" rows="2" maxlength="300" placeholder="例：増配が続いていて、PBRが1倍割れ">${esc(x.reason||'')}</textarea></label></div>
  <div class="fg"><label class="w">気になる点<textarea id="wmW" rows="2" maxlength="300" placeholder="例：決算が2月。業績予想の下方修正が心配">${esc(x.worry||'')}</textarea></label></div>
  <div class="fg"><label class="w">買う条件<input id="wmT" value="${esc(x.trigger||'')}" maxlength="80" placeholder="例：決算を見てから／25日線まで下がったら"></label></div>
  <div class="mst2" id="wmS">${Object.entries(ST).map(([k,s])=>`<button type="button" data-fs="${k}" aria-pressed="${(x.mstatus||'think')===k}">${s.n}</button>`).join('')}</div>
  <div class="acts"><button type="button" data-x>やめる</button><button class="pri" type="submit">保存</button></div></form>`;
 document.body.appendChild(box);
 let st=x.mstatus||'think';
 box.addEventListener('click',e=>{const b=e.target.closest('[data-fs]');if(b){st=b.dataset.fs;box.querySelectorAll('[data-fs]').forEach(z=>z.setAttribute('aria-pressed',z.dataset.fs===st))}
  if(e.target.closest('[data-x]')||e.target===box)box.remove()});
 const num=s=>{const v=parseFloat(String(s).replace(/[０-９．]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248)).replace(/[,円\s]/g,''));return Number.isFinite(v)&&v>0?v:0};
 box.querySelector('form').addEventListener('submit',e=>{e.preventDefault();
  const code=box.querySelector('#wmC').value.trim().toUpperCase(),name=box.querySelector('#wmN').value.trim();
  if(!code&&!name){toast('証券コードか銘柄名を入れてください');return}
  const p=num(box.querySelector('#wmP').value),s=O.S();s.watch=s.watch||{};
  const nid=id||('m'+Date.now().toString(36));const old=s.watch[nid]||{};
  s.watch[nid]={...old,code,name,query:name||code,price:p,priceAt:p&&p!==Number(old.price)?today():(old.priceAt||(p?today():'')),buyAt:num(box.querySelector('#wmB').value),
   reason:box.querySelector('#wmR').value.trim(),worry:box.querySelector('#wmW').value.trim(),trigger:box.querySelector('#wmT').value.trim(),mstatus:st,added:old.added||today()};
  if(O.save()){O.notify();box.remove();tab=st;openId=nid;render();toast(id?'直しました':'登録しました')}});
 setTimeout(()=>box.querySelector(id?'#wmP':'#wmC').focus(),50);
}

document.addEventListener('click',e=>{const sec=e.target.closest('section[data-view="memo"]');if(!sec)return;
 const b=e.target.closest('[data-mt],[data-madd],#mAdd,[data-medit],[data-mdel],[data-mset]');if(!b)return;
 if(b.dataset.mt){tab=b.dataset.mt;openId=null;render();return}
 if(b.dataset.madd||b.id==='mAdd'){form(null);return}
 if(b.dataset.medit){form(b.dataset.medit);return}
 if(b.dataset.mdel){const s=O.S(),x=(s.watch||{})[b.dataset.mdel];if(!x)return;if(!confirm(`${x.name||x.code} を監視メモから消しますか？`))return;delete s.watch[b.dataset.mdel];if(O.save()){O.notify();render();toast('消しました')}return}
 if(b.dataset.mset){const s=O.S(),x=(s.watch||{})[b.dataset.id];if(!x)return;x.mstatus=b.dataset.mset;if(O.save()){O.notify();tab=x.mstatus;openId=b.dataset.id;render();toast(ST[x.mstatus].n+'に移しました')}}
});
document.addEventListener('toggle',e=>{const d=e.target;if(d.classList&&d.classList.contains('mrow'))openId=d.open?d.dataset.mid:(openId===d.dataset.mid?null:openId)},true);

const css=document.createElement('style');css.textContent=`
section[data-view="memo"]{--card:#0a0c1c;--line:#2a2f52;--ink:#fff;--mute:#9aa0bd;color:#fff}
section[data-view="memo"] .card{background:#0a0c1c;border-color:#2a2f52;color:#fff}
section[data-view="memo"] .card .mute{color:#9aa0bd}
section[data-view="memo"] .card .pri{background:#1c8cff!important;color:#fff!important;border-color:#1c8cff!important}
section[data-view="memo"] .card .btn{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 16px;border-radius:10px;background:#1b1f3d!important;color:#fff!important;border:1px solid #2a2f52;font-weight:700;cursor:pointer}
.mcnt{display:inline-block;margin-left:5px;font-size:11px;background:#2a2f52;color:#cfd3e6;border-radius:9px;padding:0 6px;vertical-align:1px}
.mh,.mr{grid-template-columns:minmax(0,1.25fr) minmax(0,.95fr) minmax(0,.8fr)!important}
.mst{display:inline-block;font-size:10px;color:#fff;border-radius:4px;padding:1px 5px}
.mbadge{display:inline-block;background:#ff4b4b;color:#fff;font-weight:700;font-size:13px;border-radius:6px;padding:2px 8px}
.mhit{background:#3a1518;color:#ffd5d5;font-size:14px;padding:10px 14px;border-bottom:1px solid #2a2f52;line-height:1.5}
.mbox{background:#121530;border-left:3px solid #1c8cff;border-radius:6px;padding:7px 10px;margin:6px 0}
.mbox.w{border-left-color:#f5a623}.mbox.t{border-left-color:#25c346}
.mbox b{font-size:12px;color:#9aa0bd;font-weight:600}.mbox p{margin:2px 0 0;white-space:pre-wrap;font-size:14px}
.mst2{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:10px}
.mst2 button{background:#1b1f3d;color:#cfd3e6;border:1px solid #2a2f52;border-radius:8px;min-height:40px;font-size:14px;box-shadow:none}
.mst2 button[aria-pressed=true]{background:#1c8cff;border-color:#1c8cff;color:#fff;font-weight:700}
.mst2 button[data-mset="buy"][aria-pressed=true],.mst2 button[data-fs="buy"][aria-pressed=true]{background:#ff4b4b;border-color:#ff4b4b}
.mst2 button[data-mset="pass"][aria-pressed=true],.mst2 button[data-fs="pass"][aria-pressed=true]{background:#6b7194;border-color:#6b7194}
.msheet{background:#0a0c1c!important;color:#fff;border:1px solid #2a2f52}
.msheet input,.msheet textarea{background:#121530!important;color:#fff!important;border-color:#2a2f52!important}
.msheet label{color:#cfd3e6}
.msheet .acts button:not(.pri){background:#1b1f3d;color:#fff;border-color:#2a2f52}
.msheet .pri{background:#1c8cff;border-color:#1c8cff;color:#fff}`;
document.head.appendChild(css);
O.on(render);render();
})();
