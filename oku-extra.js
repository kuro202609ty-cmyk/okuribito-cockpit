/* 手動チェック（Claudeに頼む）とバックアップ */
(()=>{
const $=s=>document.querySelector(s),O=window.__oku;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const toast=m=>{const t=$('#toast');if(!t)return;t.textContent=m;t.style.display='block';clearTimeout(toast.k);toast.k=setTimeout(()=>t.style.display='none',3200)};
const st=document.createElement('style');st.textContent=`
.mc{margin-top:14px;background:var(--card);border:1px solid var(--line);border-radius:12px}
.mc>summary{list-style:none;cursor:pointer;padding:12px 14px;font-weight:700;display:flex;justify-content:space-between;gap:8px;align-items:center}
.mc>summary::-webkit-details-marker{display:none}
.mc>summary small{font-weight:500;color:var(--mute);font-size:13px}
.mc .in{padding:0 14px 14px;display:grid;gap:10px}
.mc ol{margin:0;padding-left:1.3em;font-size:14px}.mc ol li{margin:3px 0}
.mc .row{display:flex;flex-wrap:wrap;gap:8px}
.mc textarea{width:100%;min-height:96px;border:1px solid var(--line);border-radius:8px;padding:8px 10px;background:var(--bg);font-size:16px}
.mc a.btn{display:inline-flex;align-items:center;min-height:44px;padding:0 16px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:inherit;text-decoration:none}
.bk{margin-top:22px}.bk .row{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}
.bk label.btn{display:inline-flex;align-items:center;min-height:44px;padding:0 16px;border-radius:10px;border:1px solid var(--line);background:var(--card);cursor:pointer}`;
document.head.appendChild(st);

/* ---- 手動チェック ---- */
const mc=document.createElement('details');mc.className='mc';mc.id='mc';
mc.innerHTML=`<summary><span>Claudeでチェック <small>株価・買い時</small></span><small id="mcLast"></small></summary>
<div class="in">
<ol><li>「依頼文をコピー」を押す</li><li>Claudeアプリを開いて、新しいチャットに貼り付けて送る</li><li>返事が来たら、返事を全部コピーして下の欄に貼り、「反映する」を押す</li></ol>
<div class="row"><button class="pri" id="mcCopy" type="button">依頼文をコピー</button><a class="btn" href="https://claude.ai/new" target="_blank" rel="noopener">Claudeを開く</a></div>
<textarea id="mcIn" placeholder="ここにClaudeの返事を貼り付け"></textarea>
<div class="row"><button class="pri" id="mcApply" type="button">反映する</button></div>
<p class="mute" style="font-size:13px;margin:0">送るのは銘柄コード・取得単価・ライン・監視メモだけです。株数や現金は送りません。</p>
</div>`;
const al=$('#alerts');if(al)al.after(mc);
const two=n=>String(n).padStart(2,'0');
function buildPrompt(){const s=O.S(),H=Object.values(s.holdings||{}).filter(h=>h&&h.status!=='closed'),W=Object.entries(s.watch||{}).map(([id,w])=>Object.assign({id},w));
 const n=new Date(),now=`${two(n.getMonth()+1)}/${two(n.getDate())} ${two(n.getHours())}:${two(n.getMinutes())}`;
 const hl=H.length?H.map(h=>`- ${h.code} ${h.name}（取得単価 ${h.cost}円、損切り ${h.stop!=null?h.stop+'円':'なし'}、利確 ${h.target!=null?h.target+'円':'なし'}）`).join('\n'):'（なし）';
 const wl=W.length?W.map(w=>`- id:${w.id} ${w.code||''} ${w.name||w.query||''}${w.memo?`（メモ：${w.memo}）`:''}`).join('\n'):'（なし）';
 return `日本株アプリ「億ヒト」の手動チェックをお願いします。いま（${now}）の情報をウェブで調べてください。数字は株探（https://kabutan.jp/stock/?code=証券コード）などのページで確認し、記憶や推測で書かないでください。確認できない項目は空にしてください。

## A. 保有株
${hl}
各銘柄の現在値（取引時間外なら直近の終値）と、損切り・利確ラインとの距離、最近のニュース・適時開示を短く教えてください。

## B. 買い時監視
${wl}
各銘柄について、現在値・前日比・PER・PBR・配当利回り・25日/75日移動平均からのカイリ・今期の会社予想を調べ、次の3条件を判定してください。
- dip（押し目）：25日線からのカイリが−3%〜+3%、または−3%より下げていても75日線より上。下げの原因が業績悪化・不祥事ではない。
- news（好材料）：直近1か月以内に上方修正・増配・自社株買い・好決算・PBR改善策などがある。
- value（割安）：PBR1倍前後以下、またはPERが同業平均より明らかに低い、または予想配当利回り3%以上。
level：3条件すべて→3、2つ→2、0〜1つ→1。確認できない条件は満たしていない扱い。

最初に日本語で短くまとめを書き、最後にアプリに貼り付ける用のJSONを1つだけ \`\`\`json のコードブロックで出してください。形：
{"oku":1,"at":"${now}","holdings":[{"code":"3350","price":136,"note":"一言"}],"watch":[{"id":"上のid","code":"","name":"","price":"1,978円","change":"+1.2%","per":"11.2倍","pbr":"0.78倍","yield":"3.5%","fy":"2027年3月期予想","sales":"","op":"","finNote":"","level":2,"checks":{"dip":{"ok":true,"text":"20〜40字"},"news":{"ok":false,"text":""},"value":{"ok":true,"text":""}},"summary":"判定の理由を1文"}]}
price（保有株）は数値。change は下落なら "-" で始める。紹介であって売買の推奨ではない書き方にしてください。`}
$('#mcCopy').addEventListener('click',async()=>{const p=buildPrompt();
 try{await navigator.clipboard.writeText(p);toast('コピーしました。Claudeアプリに貼り付けて送ってください')}
 catch(e){$('#mcIn').value=p;$('#mcIn').select();toast('自動でコピーできませんでした。欄の文字を長押ししてコピーしてください')}});
function pickJSON(t){t=String(t||'');const m=t.match(/```(?:json)?\s*([\s\S]*?)```/g);const cands=[];if(m)m.forEach(b=>cands.push(b.replace(/```(?:json)?/,'').replace(/```$/,'')));
 const i=t.indexOf('{"oku"');if(i>=0)cands.push(t.slice(i));
 for(let c of cands){c=c.trim();for(let e=c.length;e>0;e=c.lastIndexOf('}',e-1)){try{const o=JSON.parse(c.slice(0,e+1));if(o&&o.oku)return o}catch(err){}if(e<=0)break}}
 return null}
$('#mcApply').addEventListener('click',()=>{const r=pickJSON($('#mcIn').value);if(!r){toast('読み取れませんでした。返事の最後のJSONまで全部貼ってください');return}
 const s=O.S(),at=String(r.at||'').slice(0,20);let nh=0,nw=0;const hits=[];
 for(const x of Array.isArray(r.holdings)?r.holdings:[]){const p=Number(String(x.price??'').replace(/[^\d.]/g,''));if(!(p>0))continue;
  for(const id in s.holdings){const h=s.holdings[id];if(h.status==='closed'||String(h.code)!==String(x.code))continue;
   const old=Number(h.price);h.price=p;h.priceAt=(at||'')+' 手動チェック';nh++;
   if(h.stop&&p<=h.stop&&!(old<=h.stop))hits.push(`${h.name} 損切りライン到達`);if(h.target&&p>=h.target&&!(old>=h.target))hits.push(`${h.name} 利確目標到達`)}}
 const F=['code','name','price','change','per','pbr','yield','fy','sales','op','finNote','summary'];
 for(const x of Array.isArray(r.watch)?r.watch:[]){let id=x.id&&s.watch[x.id]?x.id:Object.keys(s.watch).find(k=>x.code&&String(s.watch[k].code)===String(x.code));if(!id)continue;
  const w=s.watch[id];w.prevLevel=w.level;F.forEach(f=>{if(x[f]!=null&&x[f]!=='')w[f]=String(x[f])});
  if(Number.isFinite(Number(x.level)))w.level=Number(x.level);if(x.checks&&typeof x.checks==='object')w.checks=x.checks;w.updatedAt=(at||'')+' 手動';delete w.error;nw++;
  if(w.level===3&&w.prevLevel!==3)hits.push(`${w.name||w.code} 買い時サイン`)}
 if(!nh&&!nw){toast('当てはまる銘柄がありませんでした');return}
 s.settings=s.settings||{};s.settings.check={at:at||'',done:new Date().toISOString()};
 if(O.save()){O.notify();$('#mcIn').value='';mc.open=false;showLast();toast(`反映しました（保有${nh}・監視${nw}）`+(hits.length?'　'+hits.join('、'):''))}});
function showLast(){const c=O.S().settings?.check;$('#mcLast').textContent=c&&c.at?'前回 '+c.at:''}
showLast();

/* ---- バックアップ ---- */
const rules=document.querySelector('section[data-view="rules"]');
const bk=document.createElement('div');bk.className='card bk';
bk.innerHTML=`<h3>データのバックアップ</h3><p class="mute" style="margin:0;font-size:14px">保有銘柄・売買記録・現金・買い時監視は、このiPhoneの中にだけ保存されています。ときどきバックアップを作って「ファイル」アプリやiCloud Driveに保存してください。機種変更のときもこのファイルで戻せます。</p>
<p class="mute" style="font-size:13px;margin:8px 0 0">最後のバックアップ：<b id="bkLast"></b></p>
<div class="row"><button class="pri" id="bkMake" type="button">バックアップを作る</button><label class="btn">バックアップから戻す<input type="file" id="bkIn" accept=".json,application/json" hidden></label></div>`;
if(rules)rules.appendChild(bk);
const lastTxt=()=>{$('#bkLast').textContent=O.S().settings?.backup?.at||'まだありません'};lastTxt();
$('#bkMake').addEventListener('click',async()=>{const s=O.S(),n=new Date(),stamp=`${n.getFullYear()}-${two(n.getMonth()+1)}-${two(n.getDate())}`;
 const data={app:'okuhito',version:1,created:n.toISOString(),holdings:s.holdings,watch:s.watch,settings:s.settings};
 const name=`okuhito-backup-${stamp}.json`,blob=new Blob([JSON.stringify(data)],{type:'application/json'});
 try{const file=new File([blob],name,{type:'application/json'});
  if(navigator.canShare&&navigator.canShare({files:[file]}))await navigator.share({files:[file],title:'億ヒトのバックアップ'});
  else{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove()}
  s.settings=s.settings||{};s.settings.backup={at:`${n.getMonth()+1}月${n.getDate()}日 ${n.getHours()}:${two(n.getMinutes())}`};O.save();lastTxt();toast('「"ファイル"に保存」を選ぶと残せます')}
 catch(e){toast(e&&e.name==='AbortError'?'バックアップをやめました':'バックアップを作れませんでした')}});
$('#bkIn').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;let d;
 try{d=JSON.parse(await f.text())}catch(err){toast('このファイルは読み込めません');return}
 if(!d||d.app!=='okuhito'){toast('億ヒトのバックアップではないようです');return}
 const n=Object.values(d.holdings||{}).length,w=Object.values(d.watch||{}).length;
 const box=document.createElement('div');box.className='ov on';box.setAttribute('role','dialog');
 box.innerHTML=`<div class="dlg"><h3>バックアップから戻す</h3><p>このバックアップ（銘柄${n}件・監視${w}件）の内容に置き換えます。今このiPhoneに入っている記録は消えます。</p><div class="acts"><button type="button" data-x>やめる</button><button type="button" class="pri" data-ok>置き換える</button></div></div>`;
 document.body.appendChild(box);
 box.addEventListener('click',ev=>{if(ev.target.closest('[data-x]')||ev.target===box)box.remove();
  if(ev.target.closest('[data-ok]')){box.remove();if(O.replaceAll(d)){lastTxt();showLast();toast('バックアップから戻しました')}}})});
})();
