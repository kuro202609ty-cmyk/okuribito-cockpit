/* 億ヒト（GitHub版）: 記録はこの端末の中だけに保存する。ブリーフ・指数・割安株リストは data/ のファイルから読む。 */
(()=>{
const KEY='okuDB',CACHE='okuRemote',LOCAL=['holdings','watch','settings','days'];
let S={holdings:{},watch:{},settings:{},days:{}},R={briefs:{},live:{},picks:{}},M={briefs:{},live:{},picks:{}};
try{const v=JSON.parse(localStorage.getItem(KEY));if(v&&typeof v==='object')S=Object.assign(S,v)}catch(e){}
try{const v=JSON.parse(localStorage.getItem(CACHE));if(v&&typeof v==='object')R=Object.assign(R,v)}catch(e){}
try{const v=JSON.parse(localStorage.getItem('okuManual'));if(v&&typeof v==='object')M=Object.assign(M,v)}catch(e){}
const clone=o=>o==null?o:JSON.parse(JSON.stringify(o));
const subs=new Set();
function failWarn(){if(document.getElementById('okuFail'))return;const b=document.createElement('div');b.id='okuFail';b.setAttribute('role','alert');
 b.style.cssText='position:fixed;left:10px;right:10px;top:10px;z-index:99;background:#fff;color:#0c0f12;border:2px solid #e8251a;border-radius:12px;padding:12px 40px 12px 14px;font-size:14px;box-shadow:0 6px 20px rgb(0 0 0/.2)';
 b.innerHTML='<b style="color:#e8251a;display:block">保存できませんでした</b>iPhoneの空き容量が足りないかもしれません。ルールタブの「バックアップを作る」で記録を残してください。<button style="position:absolute;right:4px;top:4px;min-height:36px;border:0;background:none;font-size:20px" aria-label="閉じる">×</button>';
 b.querySelector('button').onclick=()=>b.remove();document.body.appendChild(b)}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));return true}catch(e){failWarn();return false}}
function saveRemote(){try{localStorage.setItem(CACHE,JSON.stringify(R))}catch(e){}}
const newer=(a,b)=>{if(!a)return b;if(!b)return a;const ka=String(a.date||'')+' '+String(a.at||''),kb=String(b.date||'')+' '+String(b.at||'');return kb>ka?b:a};
function view(col){if(LOCAL.includes(col))return S[col]||{};const r=R[col]||{},m=M[col]||{},o=Object.assign({},r);for(const k in m)o[k]=col==='briefs'?m[k]:newer(r[k],m[k]);return o}
const store=col=>({[col]:view(col)});
function notify(){for(const f of subs)try{f()}catch(e){}}
function docSnap(col,id){const v=(store(col)[col]||{})[id];return{id,exists:v!=null,data:()=>clone(v),metadata:{fromCache:false}}}
function colSnap(col,ord,lim){let a=Object.entries(store(col)[col]||{}).map(([id,v])=>({id,v}));
 if(ord){const[f,dir]=ord;a.sort((x,y)=>String(x.v?.[f]??x.id).localeCompare(String(y.v?.[f]??y.id))*(dir==='desc'?-1:1))}
 if(lim)a=a.slice(0,lim);return{docs:a.map(({id,v})=>({id,data:()=>clone(v)})),size:a.length,empty:!a.length,metadata:{fromCache:false}}}
function merge(a,b){const o=Object.assign({},a||{});for(const k in b){const v=b[k];if(v&&typeof v==='object'&&v.__delete__===true)delete o[k];else o[k]=v}return o}
function doc(path){const[col,id]=String(path).split('/');
 const put=v=>{if(!LOCAL.includes(col))return Promise.reject(new Error('read-only'));S[col]=S[col]||{};if(v==null)delete S[col][id];else S[col][id]=v;const ok=save();notify();return ok?Promise.resolve():Promise.reject(new Error('quota'))};
 return{id,
  set:(d,o)=>put(o&&o.merge?merge(S[col]?.[id],d):merge({},d)),
  update:d=>put(merge(S[col]?.[id],d)),
  delete:()=>put(null),
  get:()=>Promise.resolve(docSnap(col,id)),
  onSnapshot:(cb)=>{const f=()=>cb(docSnap(col,id));subs.add(f);setTimeout(f,0);return()=>subs.delete(f)}}}
function collection(col){const q=(ord,lim)=>({orderBy:(f,dir)=>q([f,dir],lim),limit:n=>q(ord,n),
  get:()=>Promise.resolve(colSnap(col,ord,lim)),
  onSnapshot:(cb)=>{const f=()=>cb(colSnap(col,ord,lim));subs.add(f);setTimeout(f,0);return()=>subs.delete(f)}});return Object.assign(q(),{doc:id=>doc(col+'/'+id)})}
const DB={doc,collection};
/* 公開データ（ブリーフ・指数・割安株リスト）を読む */
async function getJSON(u){const r=await fetch(u+(u.includes('?')?'&':'?')+'t='+Date.now(),{cache:'no-store'});if(!r.ok)throw new Error(r.status);return r.json()}
let loading=false;
async function loadRemote(){if(loading)return;loading=true;let changed=false;
 try{const idx=await getJSON('data/briefs/index.json');const dates=(Array.isArray(idx)?idx:idx.dates||[]).slice().sort().reverse().slice(0,14);
  const nb={};await Promise.all(dates.map(async d=>{try{nb[d]=(R.briefs[d]&&R.briefs[d].__v===idx.v?.[d])?R.briefs[d]:Object.assign(await getJSON('data/briefs/'+d+'.json'),{__v:idx.v?.[d]})}catch(e){if(R.briefs[d])nb[d]=R.briefs[d]}}));
  if(Object.keys(nb).length){R.briefs=nb;changed=true}}catch(e){}
 try{const v=await getJSON('data/live.json');if(v){R.live={now:v};changed=true}}catch(e){}
 try{const v=await getJSON('data/picks.json');if(v){R.picks={today:v};changed=true}}catch(e){}
 loading=false;if(changed){saveRemote();notify()}}
/* 毎日自動で更新できない項目（ブリーフ・割安株リスト・指数・買い時監視）はこの版では表示しない */
if(!location.hash||location.hash==='#today')history.replaceState(null,'',location.pathname+location.search+'#cal');
document.documentElement.classList.add('lite');

/* 新しい版の確認：開いたときと戻ってきたときに調べ、変わっていたら読み込み直してお知らせする */
const BUILD='2026-12-28-11';
async function checkVersion(){try{const r=await fetch('version.txt?t='+Date.now(),{cache:'no-store'});if(!r.ok)return;const [v,note]=(await r.text()).split('\n');
 if(v&&v.trim()===BUILD){try{sessionStorage.removeItem('okuReload')}catch(e){}return}
 if(v&&v.trim()&&v.trim()!==BUILD){const n=Number(sessionStorage.getItem('okuReload')||0);if(n>2)return;sessionStorage.setItem('okuReload',String(n+1));localStorage.setItem('okuNews',(note||'').trim()||'新しい版になりました');location.reload()}}catch(e){}}
checkVersion();document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkVersion()});
addEventListener('load',()=>{let m=null;try{m=localStorage.getItem('okuNews');localStorage.removeItem('okuNews')}catch(e){}
 if(!m)return;const b=document.createElement('div');b.setAttribute('role','status');b.style.cssText='position:fixed;left:12px;right:12px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:98;background:#0c0f12;color:#fff;border-radius:14px;padding:14px 44px 14px 16px;font-size:15px;box-shadow:0 8px 24px rgb(0 0 0/.3)';
 b.innerHTML='<b style="display:block;color:#ffb400;margin-bottom:2px">億ヒトが新しくなりました</b>';b.appendChild(document.createTextNode(m));const x=document.createElement('button');x.textContent='×';x.setAttribute('aria-label','閉じる');x.style.cssText='position:absolute;right:6px;top:6px;min-height:36px;min-width:36px;border:0;background:none;color:#fff;font-size:20px';x.onclick=()=>b.remove();b.appendChild(x);document.body.appendChild(b);setTimeout(()=>b.remove(),9000)});
window.claude={use:async n=>{if(n==='db')return DB;throw Object.assign(new Error('unavailable'),{code:'not_granted'})}};
window.__oku={S:()=>S,save,notify,loadRemote,
 putManual:(col,id,d)=>{M[col]=M[col]||{};M[col][id]=d;if(col==='briefs'){const ks=Object.keys(M.briefs).sort();ks.slice(0,Math.max(0,ks.length-30)).forEach(k=>delete M.briefs[k])}try{localStorage.setItem('okuManual',JSON.stringify(M))}catch(e){failWarn();return false}notify();return true},
 on:f=>subs.add(f),
 replaceAll:d=>{S={holdings:d.holdings||{},watch:d.watch||{},settings:d.settings||{},days:d.days||{}};const ok=save();notify();return ok}};
})();
