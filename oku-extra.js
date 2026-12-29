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
.bkup{margin-top:22px}.bkup .row{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}
.bk label.btn{display:inline-flex;align-items:center;min-height:44px;padding:0 16px;border-radius:10px;border:1px solid var(--line);background:var(--card);cursor:pointer}`;
st.textContent+=`
.lite #idx,.lite #wl,.lite #picks,.lite nav.tabs a[href="#today"],.lite section[data-view="today"]{display:none!important}`;
document.head.appendChild(st);

/* ---- 手動チェック ---- */
const mc=document.createElement('details');mc.className='mc';mc.id='mc';
mc.innerHTML=`<summary><span>Claudeで更新 <small>株価・買い時・ブリーフ・指数</small></span><small id="mcLast"></small></summary>
<div class="in">
<ol><li>更新したいものの「コピー」を押す</li><li>Claudeアプリを開いて、新しいチャットに貼り付けて送る</li><li>返事が来たら、返事を全部コピーして下の欄に貼り、「反映する」を押す</li></ol>
<div class="row"><button class="pri" id="mcCopy" type="button">保有株・買い時監視</button><button class="pri" data-gen="brief" type="button">ブリーフ</button><button class="pri" data-gen="picks" type="button">割安株リスト</button><button class="pri" data-gen="live" type="button">指数</button></div>
<div class="row"><a class="btn" href="https://claude.ai/new" target="_blank" rel="noopener">Claudeを開く</a></div>
<textarea id="mcIn" placeholder="ここにClaudeの返事を貼り付け"></textarea>
<div class="row"><button class="pri" id="mcApply" type="button">反映する</button></div>
<p class="mute" style="font-size:13px;margin:0">ブリーフは調べる量が多いので、返事まで数分かかります。保有株のチェックで送るのは銘柄コード・取得単価・ライン・監視メモだけです（株数や現金は送りません）。</p>
</div>`;
const al=$('#alerts');if(al){al.after(mc);mc.hidden=true}/* 手動更新の欄は表示しない */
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
const jst=()=>{const n=new Date();return{d:`${n.getFullYear()}-${two(n.getMonth()+1)}-${two(n.getDate())}`,t:`${two(n.getHours())}:${two(n.getMinutes())}`,md:`${n.getMonth()+1}月${n.getDate()}日`,wd:'日月火水木金土'[n.getDay()]}};
const TAIL=(type,shape)=>`

最初に日本語で短くまとめを書き、最後にアプリに貼り付ける用のJSONを1つだけ \`\`\`json のコードブロックで出してください。形：
{"okuType":"${type}","data":${shape}}
数字は取得したページで確認し、記憶や推測で書かないでください。確認できない項目は空文字にしてください。change は下落なら "-" で始めます。銘柄は紹介であって売買の推奨ではない書き方にしてください。`;
function genPrompt(type){const j=jst();
 if(type==='live')return `日本株アプリ「億ヒト」の指数の帯を更新します。いま（${j.d} ${j.t}）時点の次の値と前日比をウェブで調べてください：日経平均、TOPIX、東証グロース市場250指数、ドル円、ビットコイン（ドル建て）、メタプラネット（3350。見つからなければ https://kabutan.jp/stock/?code=3350 ）。取引時間外なら直近の終値で構いません。`+TAIL('live',`{"date":"${j.d}","at":"値の時点 HH:MM","items":[{"label":"日経平均","value":"57,800.12","change":"+0.41%"},{"label":"TOPIX","value":"","change":""},{"label":"グロース250","value":"","change":""},{"label":"ドル円","value":"161.20円","change":"-0.17円"},{"label":"ビットコイン","value":"48,100ドル","change":"+0.4%"},{"label":"メタプラネット","code":"3350","value":"128円","change":"+1.59%"}]}`);
 if(type==='picks')return `日本株アプリ「億ヒト」の「高配当・好業績の割安株」リストを作ります（${j.d}）。次の条件をすべて満たす東証上場株を10銘柄、ウェブで探して確認してください。
- 予想配当利回り3%以上／今期会社予想が増益、または直近で上方修正・過去最高益見通し（減益・赤字は除く）／PBRおおむね1倍以下、またはPERが同業より明らかに低い（目安12倍以下）／時価総額300億円以上で普段から売買がある／同じ業種は最大3銘柄
- 株価・利回り・PER・PBRは株探（https://kabutan.jp/stock/?code=証券コード）などで確認。株主優待があれば内容・必要株数・継続条件・権利月を50字前後で。
- 「買い場サイン」signal:true は、直近1か月以内に上方修正・増配・自社株買い等の材料があり、かつ株価が25日線±3%以内まで押しているか材料と無関係な連れ安のときだけ。多くても3件、迷ったら付けない。`+TAIL('picks',`{"date":"${j.d}","items":[{"code":"6473","name":"","price":"1,978円（12/15終値）","yield":"3.5%","per":"11.2倍","pbr":"0.78倍","growth":"業績好調の根拠を1文","signal":false,"signalReason":"","note":"注意点を短く","yutai":""}]}`);
 return `日本株アプリ「億ヒト」の今日（${j.d}、${j.wd}曜日）のブリーフを作ってください。投資家は割安投資50%（PBR1倍割れ＋還元強化・業績伸長）、テーマ投資30%（国策・大きな需要。損切り−10%）、スイング20%（25日線上向きの押し目・高値ブレイク・好決算後の追随。利確+10〜15%、損切り−5〜7%）で運用しています。
ウェブで調べてください：前日の日経平均・TOPIX・グロース指数の終値と前日比、ドル円、前夜の米国市場（S&P500・NASDAQ・SOX）、ビットコインとメタプラネット（3350）の価格・最新ニュース、今日・今週の主要イベント、話題のテーマ、割安株の条件に合う最近の材料、スイング向けの動き、10バガー候補10銘柄（時価総額おおむね1,000億円未満、売上が年15〜20%以上伸びているか利益急拡大、成長が長く続く理由がある。赤字の研究開発段階は除く。同じ業種は最大3。注目度の高い順）。
radio は車で聞く読み上げ原稿です。「割安投資のコーナー」「メタプラネットのコーナー」「10バガー候補のコーナー（上位3銘柄だけ）」の3つで、約3〜4分（1,000〜1,400字）、10〜16段落、1段落150字以内。①「おはようございます。${j.md}、${j.wd}曜日。億ヒト モーニングニュースです。」で始め、⑤「紹介した銘柄は売買の推奨ではありません。以上、億ヒト モーニングニュースでした。今日もルールを守って、いってらっしゃい。」で終える。耳で聞く書き方（数字は丸める、記号・URL・括弧・証券コードは使わない、英字社名はカタカナ、PBRは「ピービーアール」、PERは「ピーイーアール」）。`+TAIL('brief',`{"date":"${j.d}","headline":"今日の相場を一文で（40字以内）","market":[{"label":"日経平均","value":"","change":""}],"watch":[{"label":"ビットコイン（ドル建て）","value":"","change":"","note":""},{"label":"メタプラネット 3350","value":"","change":"","note":""}],"points":["要点3〜5個"],"value":[{"code":"","name":"","note":""}],"theme":[{"code":"","name":"","note":""}],"swing":[{"code":"","name":"","note":""}],"tenbagger":[{"code":"","name":"","yomi":"カタカナ社名","price":"","mcap":"","per":"","growth":"","reason":"","risk":""}],"events":[{"when":"12/22 8:50","what":""}],"radio":["段落1","段落2"],"sources":[{"title":"","url":"https://"}]}`)}
async function copyText(p,msg){try{await navigator.clipboard.writeText(p);toast(msg||'コピーしました。Claudeアプリに貼り付けて送ってください')}catch(e){$('#mcIn').value=p;$('#mcIn').select();toast('自動でコピーできませんでした。欄の文字を長押ししてコピーしてください')}}
mc.addEventListener('click',e=>{const b=e.target.closest('button[data-gen]');if(b)copyText(genPrompt(b.dataset.gen),`${b.textContent}の依頼文をコピーしました。Claudeアプリに貼り付けて送ってください`)});
$('#mcCopy').addEventListener('click',async()=>{const p=buildPrompt();
 try{await navigator.clipboard.writeText(p);toast('コピーしました。Claudeアプリに貼り付けて送ってください')}
 catch(e){$('#mcIn').value=p;$('#mcIn').select();toast('自動でコピーできませんでした。欄の文字を長押ししてコピーしてください')}});
function pickJSON(t){t=String(t||'');const m=t.match(/```(?:json)?\s*([\s\S]*?)```/g);const cands=[];if(m)m.forEach(b=>cands.push(b.replace(/```(?:json)?/,'').replace(/```$/,'')));
 let i=t.indexOf('{"oku');if(i>=0)cands.push(t.slice(i));
 for(let c of cands){c=c.trim();for(let e=c.length;e>0;e=c.lastIndexOf('}',e-1)){try{const o=JSON.parse(c.slice(0,e+1));if(o&&(o.oku||o.okuType))return o}catch(err){}if(e<=0)break}}
 return null}
$('#mcApply').addEventListener('click',()=>{const r=pickJSON($('#mcIn').value);if(!r){toast('読み取れませんでした。返事の最後のJSONまで全部貼ってください');return}
 if(r.okuType){const d=r.data||{},t=r.okuType,dd=String(d.date||jst().d).slice(0,10);let ok=false,lab='';
  if(t==='brief'&&(d.headline||Array.isArray(d.points))){delete d.holdings;d.date=dd;ok=O.putManual('briefs',dd,d);lab='ブリーフ'}
  else if(t==='picks'&&Array.isArray(d.items)){d.date=dd;ok=O.putManual('picks','today',d);lab='割安株リスト'}
  else if(t==='live'&&Array.isArray(d.items)){d.date=dd;ok=O.putManual('live','now',d);lab='指数'}
  if(!lab){toast('読み取れませんでした。返事の最後のJSONまで全部貼ってください');return}
  if(ok){$('#mcIn').value='';mc.open=false;toast(lab+'を更新しました');if(t==='brief')setTimeout(()=>{const b=document.querySelector(`#bDays button[data-d="${dd}"]`);if(b)b.click()},80)}return}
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
/* showLast */

/* ---- バックアップ ---- */
const rules=document.querySelector('section[data-view="memo"]');
const bk=document.createElement('div');bk.className='card bkup';
bk.innerHTML=`<h3>データのバックアップ</h3><p class="mute" style="margin:0;font-size:14px">保有銘柄・売買記録・現金・カレンダーの積立は、このiPhoneの中にだけ保存されています。ときどきバックアップを作って「ファイル」アプリやiCloud Driveに保存してください。機種変更のときもこのファイルで戻せます。</p>
<p class="mute" style="font-size:13px;margin:8px 0 0">最後のバックアップ：<b id="bkLast"></b></p>
<div class="row"><button class="pri" id="bkMake" type="button">バックアップを作る</button><label class="btn">バックアップから戻す<input type="file" id="bkIn" accept=".json,application/json" hidden></label></div>`;
if(rules)rules.appendChild(bk);
const lastTxt=()=>{$('#bkLast').textContent=O.S().settings?.backup?.at||'まだありません'};lastTxt();
$('#bkMake').addEventListener('click',async()=>{const s=O.S(),n=new Date(),stamp=`${n.getFullYear()}-${two(n.getMonth()+1)}-${two(n.getDate())}`;
 const data={app:'okuhito',version:1,created:n.toISOString(),holdings:s.holdings,watch:s.watch,settings:s.settings,days:s.days};
 const name=`okuhito-backup-${stamp}.json`,blob=new Blob([JSON.stringify(data)],{type:'application/json'});
 try{const file=new File([blob],name,{type:'application/json'});
  if(navigator.canShare&&navigator.canShare({files:[file]}))await navigator.share({files:[file],title:'億ヒトのバックアップ'});
  else{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove()}
  s.settings=s.settings||{};s.settings.backup={at:`${n.getMonth()+1}月${n.getDate()}日 ${n.getHours()}:${two(n.getMinutes())}`};O.save();lastTxt();toast('「"ファイル"に保存」を選ぶと残せます')}
 catch(e){toast(e&&e.name==='AbortError'?'バックアップをやめました':'バックアップを作れませんでした')}});
$('#bkIn').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;let d;
 try{d=JSON.parse(await f.text())}catch(err){toast('このファイルは読み込めません');return}
 if(d&&d.app==='okuhito-holdings'&&Array.isArray(d.items)){impH(d);return}
 if(!d||d.app!=='okuhito'){toast('億ヒトのバックアップではないようです');return}
 impB(d)});
/* 保有株の取り込み（ファイル・貼り付けの両方から使う） */
function impH(d){
  const items=d.items.filter(x=>x&&x.code&&Number(x.shares)>0);
  const box=document.createElement('div');box.className='ov on';box.setAttribute('role','dialog');
  box.innerHTML=`<div class="dlg"><h3>保有銘柄を取り込む</h3><p>${items.length}件の保有銘柄（${esc(d.note||'')}）を取り込みます。同じ銘柄・同じ口座の記録は新しい内容に置き換え、それ以外の記録やカレンダーはそのまま残します。</p><div class="acts"><button type="button" data-x>やめる</button><button class="pri" type="button" data-ok>取り込む</button></div></div>`;
  document.body.appendChild(box);
  box.addEventListener('click',ev=>{if(ev.target.closest('[data-x]')||ev.target===box)box.remove();
   if(ev.target.closest('[data-ok]')){box.remove();const S=O.S();S.holdings=S.holdings||{};let add=0,up=0;
    for(const x of items){const acc=x.account==='margin'?'margin':'cash';
     const same=Object.entries(S.holdings).find(([,h])=>h&&h.status!=='closed'&&String(h.code)===String(x.code)&&(h.account==='margin'?'margin':'cash')===acc&&String(h.lot||'')===String(x.lot||''));
     if(same){S.holdings[same[0]]=Object.assign({},same[1],x,{id:same[0],status:'open'});up++}
     else{const id='h'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);S.holdings[id]=Object.assign({status:'open',strategy:'theme',created:x.opened||''},x,{id});add++}}
    if(O.save()){O.notify();toast(`取り込みました（新規${add}件・更新${up}件）`);location.hash='#holdings'}}});
}
window.okuImportHoldings=impH;
function impB(d){
 const n=Object.values(d.holdings||{}).length,w=Object.values(d.days||{}).length;
 const box=document.createElement('div');box.className='ov on';box.setAttribute('role','dialog');
 box.innerHTML=`<div class="dlg"><h3>バックアップから戻す</h3><p>このバックアップ（銘柄${n}件・カレンダー${w}日分）の内容に置き換えます。今このiPhoneに入っている記録は消えます。</p><div class="acts"><button type="button" data-x>やめる</button><button type="button" class="pri" data-ok>置き換える</button></div></div>`;
 document.body.appendChild(box);
 box.addEventListener('click',ev=>{if(ev.target.closest('[data-x]')||ev.target===box)box.remove();
  if(ev.target.closest('[data-ok]')){box.remove();if(O.replaceAll(d)){lastTxt();showLast();toast('バックアップから戻しました')}}})}

/* ---- ルールの3戦略：当てはまる株を10個探す（Claudeに聞く） ---- */
{const P={
 value:{n:'割安投資',c:'PBR1倍割れ、またはPERが同業より明らかに低い。そのうえでROE改善・増配・自社株買いなど株主還元の強化があり、業績も伸びている東証上場株。保有の目安は1〜3年。上方修正・還元強化の直後や、地合い悪化での連れ安は買い場の候補。'},
 theme:{n:'テーマ投資',c:'国策や大きな需要の流れ（防衛、半導体、AI向け電力・データセンター、宇宙など、いま話題のテーマ）に乗る東証上場株。テーマの本命1社と、出遅れの二番手を含める。話題になり始めた初動か、最初の急騰後の押し目にあるもの。保有の目安は3〜12か月、損切りは買値から−10%。'},
 swing:{n:'スイング',c:'25日移動平均線が上向きで押し目にある、出来高を伴って高値をブレイクした、好決算の直後で上昇が続いている、のどれかに当てはまる東証上場株。保有の目安は数日〜数週間、利確+10〜15%、損切り−5〜7%で、利益が損失の2倍以上見込める形のもの。'}};
 const n=new Date(),d=`${n.getFullYear()}/${n.getMonth()+1}/${n.getDate()}`;
 const prompt=k=>`日本株で「${P[k].n}」の条件に当てはまる銘柄を、いま（${d}）の情報で10銘柄ピックアップしてください。
条件：${P[k].c}
- ウェブで最新の情報を調べ、株価・PER・PBR・配当利回りなどの数字は株探（https://kabutan.jp/stock/?code=証券コード）などのページで確認してください。記憶や推測で書かず、確認できない数字は「—」にしてください。
- 同じ業種は最大3銘柄までにしてください。
- 表にまとめてください：銘柄名・証券コード・株価・PER/PBR（または利回り）・当てはまる理由（1文）・注意点（1文）・目安（買い場や損切りの目安）。
- 注目度の高い順に並べ、最後に全体のまとめを2〜3行で。
- 紹介であって売買の推奨ではない書き方にしてください。`;
 const cs=document.createElement('style');cs.textContent=`.pickbtn{display:flex;align-items:center;justify-content:center;gap:6px;margin-top:12px;min-height:44px;border-radius:10px;background:var(--ink);color:var(--bg);font-weight:700;text-decoration:none}`;document.head.appendChild(cs);
 const cards=[...document.querySelectorAll('section[data-view="rules"] .card')];const keys=['value','theme','swing'];
 cards.slice(0,3).forEach((card,i)=>{const k=keys[i];if(!card.querySelector('h3')||!card.querySelector('h3').textContent.includes(P[k].n))return;
  const a=document.createElement('a');a.className='pickbtn';a.target='_blank';a.rel='noopener';a.textContent='当てはまる株を10個探す';
  a.addEventListener('click',async()=>{const p=prompt(k);a.href='https://claude.ai/new?q='+encodeURIComponent(p);try{await navigator.clipboard.writeText(p)}catch(e){}toast('Claudeを開きます。依頼文が入っていなければ、貼り付けて送ってください')});
  a.href='https://claude.ai/new?q='+encodeURIComponent(prompt(k));card.appendChild(a)});}
})();
