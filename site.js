{

const T=[['Galatasaray','#F2B21B','#B3202C'],['Fenerbahçe','#F4D31F','#1D3A7A'],['Beşiktaş','#F5F5F5','#15171B'],['Trabzonspor','#7A1F3D','#4FA3D9'],['Başakşehir','#F07A22','#1E2B4F'],['Samsunspor','#D3202F','#F5F5F5'],['Göztepe','#F4C51F','#C4222E'],['Milli takım','#F5F5F5','#D3202F']];
const $=i=>document.getElementById(i), S=$('sayfa'), sayfa=document.body.dataset.sayfa;
const D={H:[],K:[],yok:false,kac:20}, {E,liste,kartlar,bos,ana,diger}=Sablon(D);
let takim='';try{takim=localStorage.getItem('futvora-takim')||''}catch{}
const takimim=()=>{const a=D.H.filter(n=>(n.takimlar||[]).includes(takim));return `<section class="kapak" style="min-height:0;display:block"><h1 style="font-size:clamp(76px,14vw,200px)">Takımını seç</h1><p style="margin-top:20px;font:600 clamp(23px,2.2vw,31px)/1.2 var(--b)">Seçtiğin takımın haberleri burada toplanır.</p><div class="tl" role="group" aria-label="Takımlar">${T.map(t=>`<button data-t="${t[0]}" aria-pressed="${t[0]===takim}"><i style="background:linear-gradient(105deg,${t[1]} 50%,${t[2]} 50.3%)"></i><b>${t[0]}</b></button>`).join('')}</div></section>
<section class="bol iki"><div style="flex-basis:400px"><h2 class="dev" style="font-size:clamp(56px,5.200vw,76px)">${takim?E(takim):'Haberler'}</h2></div><div>${!takim?bos('Önce yukarıdan bir takım seç.'):a.length?liste(a.slice(0,D.kac)):bos('Bu takım için henüz haber yok.')}</div></section>`};

const cip=()=>{const t=T.find(x=>x[0]===takim);$('tka').textContent=t?t[0]:'Takımını seç';$('tkn').style.background=t?`linear-gradient(90deg,${t[1]} 50%,${t[2]} 50%)`:'#C9A55C'};
const menu=y=>{for(const a of document.querySelectorAll('nav a'))a.getAttribute('href')==='#'+y?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')};
const ciz=koru=>{
  const h=decodeURIComponent(location.hash.slice(1)), eski=h.match(/^(haber|hikaye)-([a-z0-9-]+)$/);
  if(eski)return location.replace(`${eski[1]}/${eski[2]}/`);
  S.innerHTML=h==='hikayeler'?`<section class="bol"><h1 class="dev" style="font-size:clamp(72px,12vw,170px);margin-bottom:36px">Hikâyeler</h1>${kartlar(D.K)}</section>`:h==='takimim'?takimim():ana();
  menu(h==='hikayeler'||h==='takimim'?h:'bugun');cip();if(!koru)scrollTo(0,0);
};
S.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='daha'){D.kac+=20;ciz(1)}
  if(b.dataset.t){takim=takim===b.dataset.t?'':b.dataset.t;try{localStorage.setItem('futvora-takim',takim)}catch{}ciz(1);S.querySelector(`[data-t="${b.dataset.t}"]`)?.focus({preventScroll:true})}
  if('paylas' in b.dataset){const u=location.href.split('#')[0];(navigator.share?navigator.share({title:document.title,url:u}):navigator.clipboard.writeText(u).then(()=>{b.textContent='Bağlantı kopyalandı'})).catch(()=>{})}
});
const al=f=>fetch(f,{cache:'no-cache'}).then(r=>{if(!r.ok)throw r.status;return r.json()});
cip();
if(sayfa==='ana'){
  addEventListener('hashchange',()=>{D.kac=20;ciz()});
  Promise.allSettled([al('data/son.json'),al('data/hikayeler.json')]).then(([a,b])=>{
    // Veri gelmezse hazır sayfa olduğu gibi kalır.
    if(b.status!=='fulfilled'){menu('bugun');return}
    D.yok=a.status!=='fulfilled';D.H=a.value||[];D.K=b.value;ciz(!location.hash);
  });
}else if(sayfa!=='yok'){
  menu(sayfa.startsWith('hikaye')?'hikayeler':'bugun');
  for(const b of document.querySelectorAll('[data-paylas]'))b.hidden=!(navigator.share||navigator.clipboard);
  if($('diger'))al('data/son.json').then(a=>{D.H=a;$('diger').innerHTML=diger(sayfa.slice(6))}).catch(()=>{});
}
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
}
