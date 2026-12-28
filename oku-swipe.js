/* メニュー（カレンダー・保有・記録…）を横スワイプで移動する。指についてきて、途中で戻せば元のページのまま */
(()=>{
const main=document.querySelector('main');if(!main)return;
main.style.position='relative';
const nav=document.querySelector('nav.tabs');
// 横に動かせる部品の上ではページ移動しない（カレンダーの月送り・指数の帯・入力欄など）
const SKIP='#cGrid,#idx,.idx,input,textarea,select,[contenteditable],nav.tabs,.ov,.rctl,input[type=range]';
const order=()=>[...document.querySelectorAll('nav.tabs a[href^="#"]')].filter(a=>a.offsetParent!==null).map(a=>a.getAttribute('href').slice(1));
const cur=()=>{const o=order(),h=location.hash.slice(1);return o.includes(h)?h:(o.includes('cal')?'cal':o[0])};
const secOf=v=>document.querySelector(`section[data-view="${v}"]`);
let sx=0,sy=0,st=0,mode=0,dx=0,W=1,A=null,N=null,nbV=null,busy=false;
const clear=el=>{if(!el)return;el.style.transition='';el.style.transform='';el.style.position='';el.style.top='';el.style.left='';el.style.width='';el.style.display='';el.style.zIndex='';el.style.willChange=''};
const place=()=>{const t=`translate3d(${dx}px,0,0)`;A.style.transform=t;if(N)N.style.transform=`translate3d(${dx+(dx<0?W:-W)}px,0,0)`};
const prep=dir=>{const o=order(),i=o.indexOf(cur());nbV=o[i+dir]||null;
  if(N&&N!==secOf(nbV)){clear(N);N=null}
  if(nbV&&!N){N=secOf(nbV);if(!N)return;
    const navH=nav?nav.getBoundingClientRect().height:0,mainTop=main.getBoundingClientRect().top+scrollY;
    const top=Math.max(A.offsetTop,scrollY+navH-mainTop);
    Object.assign(N.style,{display:'block',position:'absolute',top:top+'px',left:'0',width:'100%',zIndex:'1',willChange:'transform'})}};
addEventListener('touchstart',e=>{if(busy||e.touches.length!==1||document.querySelector('.ov.on'))return;
  const t=e.target;if(t.closest&&t.closest(SKIP)){mode=-1;return}
  // 横スクロールできる表などの上では、それが端まで行っていないときは任せる
  for(let el=t;el&&el!==main;el=el.parentElement){if(el.scrollWidth>el.clientWidth+2&&/(auto|scroll)/.test(getComputedStyle(el).overflowX)){mode=-1;return}}
  const p=e.touches[0];sx=p.clientX;sy=p.clientY;st=performance.now();mode=0;dx=0;W=innerWidth;A=secOf(cur());},{passive:true});
addEventListener('touchmove',e=>{if(mode<0||!A||busy)return;const p=e.touches[0],mx=p.clientX-sx,my=p.clientY-sy;
  if(mode===0){if(Math.abs(mx)<10&&Math.abs(my)<10)return;
    if(Math.abs(mx)>Math.abs(my)*1.3){mode=1;A.style.willChange='transform';A.style.transition='';}else{mode=-1;return}}
  e.preventDefault();
  const dir=mx<0?1:-1;prep(dir);
  dx=nbV?mx:mx*.25; // 端のページはゴムのように少しだけ動く
  place()},{passive:false});
const end=e=>{if(mode!==1||!A){mode=0;return}mode=0;
  const v=dx/Math.max(1,performance.now()-st); // px/ms
  const go=nbV&&N&&(Math.abs(dx)>W*.35||(Math.abs(dx)>40&&Math.abs(v)>.5&&Math.sign(v)===Math.sign(dx)));
  busy=true;const tr='transform .24s cubic-bezier(.2,.8,.2,1)';A.style.transition=tr;if(N)N.style.transition=tr;
  if(go){const to=dx<0?-W:W;A.style.transform=`translate3d(${to}px,0,0)`;N.style.transform='translate3d(0,0,0)'}
  else{A.style.transform='translate3d(0,0,0)';if(N)N.style.transform=`translate3d(${dx<0?W:-W}px,0,0)`}
  setTimeout(()=>{const a=A,n=N,target=nbV;
    if(go){location.hash='#'+target;
      const navH=nav?nav.getBoundingClientRect().height:0,mainTop=main.getBoundingClientRect().top+scrollY;
      const want=mainTop+secOf(target).offsetTop*0-navH;if(scrollY>want)scrollTo(0,Math.max(0,want))}
    clear(a);clear(n);A=N=null;nbV=null;dx=0;busy=false},250)};
addEventListener('touchend',end);addEventListener('touchcancel',end);
})();
