// Haber ve hikâye sayfalarını, ana sayfayı ve site haritasını kurar.  Kullanım: node kur.js
const fs=require('fs'),Sablon=require('./sablon.js');
process.chdir(__dirname);
const KOK='https://ysfqlsvn-alt.github.io/futvora/';
const oku=f=>JSON.parse(fs.readFileSync(f,'utf8')), kabuk=fs.readFileSync('kabuk.html','utf8');
const H=oku('data/haberler.json'),K=oku('data/hikayeler.json');
const TK=['Galatasaray','Fenerbahçe','Beşiktaş','Trabzonspor','Başakşehir','Samsunspor','Göztepe','Milli takım'];
// Hatalı kayıtla sayfa kurma.
const hata=[],gor=new Set();
for(const [a,tur] of [[H,'haber'],[K,'hikaye']])for(const n of a){
  const d=m=>hata.push(`${tur} ${n.id}: ${m}`);
  if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(n.id||''))d('id yalnızca küçük harf, rakam ve tire içermeli');
  if(gor.has(tur+n.id))d('id iki kez kullanılmış');gor.add(tur+n.id);
  if(!/T.*(Z|[+-]\d\d:\d\d)$/.test(n.tarih||'')||isNaN(new Date(n.tarih)))d('tarih hatalı');
  if(!n.baslik||!n.spot||!Array.isArray(n.metin)||!n.metin.length)d('baslik, spot veya metin eksik');
  if(n.gorsel&&!['stadyum','top','kupa'].includes(n.gorsel))d('gorsel tanınmıyor');
  if(!(n.kaynaklar||[]).length||n.kaynaklar.some(k=>!k.ad||!/^https:\/\//.test(k.url)))d('kaynak eksik veya https değil');
  if((n.takimlar||[]).some(t=>!TK.includes(t)))d('takım adı tanınmıyor');
}
if(hata.length){console.error('KURULMADI:\n'+hata.join('\n'));process.exit(1)}
H.sort((a,b)=>new Date(b.tarih)-new Date(a.tarih));
const D={H,K,yok:false,kac:20,sabit:true},S=Sablon(D),E=S.E;
const bas=o=>`${o.taban?`<base href="${o.taban}">\n`:''}<title>${E(o.baslik)}</title>
<meta name="description" content="${E(o.ozet)}">${o.url===null?'\n<meta name="robots" content="noindex">':`
<link rel="canonical" href="${o.url}">
<meta property="og:site_name" content="FUTVORA">
<meta property="og:locale" content="tr_TR">
<meta property="og:type" content="${o.ld?'article':'website'}">
<meta property="og:title" content="${E(o.og||o.baslik)}">
<meta property="og:description" content="${E(o.ozet)}">
<meta property="og:url" content="${o.url}">
<meta property="og:image" content="${KOK}img/og-${o.gorsel||'genel'}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">`}${o.ld?`\n<script type="application/ld+json">${JSON.stringify(o.ld).replace(/</g,'\\u003c')}</script>`:''}`;
const yaz=(f,o,ic)=>{const v={BAS:bas(o),SAYFA:o.sayfa,ICERIK:ic};fs.writeFileSync(f,kabuk.replace(/<!--(BAS|SAYFA|ICERIK)-->/g,(_,k)=>v[k]))};
const harita=[[KOK,H[0]?.tarih||K[0].tarih]];
for(const [a,tur,tip] of [[H,'haber','NewsArticle'],[K,'hikaye','Article']]){
  fs.rmSync(tur,{recursive:true,force:true});
  for(const n of a){
    const url=`${KOK}${tur}/${n.id}/`;fs.mkdirSync(`${tur}/${n.id}`,{recursive:true});harita.push([url,n.tarih]);
    const ld={'@context':'https://schema.org','@type':tip,headline:n.baslik,description:n.spot,datePublished:n.tarih,dateModified:n.guncelleme||n.tarih,inLanguage:'tr',mainEntityOfPage:url,image:[`${KOK}img/og-${n.gorsel||'genel'}.jpg`],author:{'@type':'Organization',name:'FUTVORA',url:KOK},publisher:{'@type':'Organization',name:'FUTVORA',logo:{'@type':'ImageObject',url:KOK+'img/ikon-512.png'}}};
    yaz(`${tur}/${n.id}/index.html`,{taban:'../../',baslik:n.baslik+' | FUTVORA',og:n.baslik,ozet:n.spot,url,gorsel:n.gorsel,ld,sayfa:`${tur}-${n.id}`},S[tur](n));
  }
}
yaz('index.html',{baslik:'FUTVORA | Futbol haberleri ve hikâyeleri',ozet:'Günün futbol haberleri ve oyunun ötesindeki hikâyeler. Süper Lig, Avrupa ligleri, Avrupa kupaları ve milli takım.',url:KOK,sayfa:'ana'},S.ana());
yaz('404.html',{taban:'/futvora/',baslik:'Sayfa bulunamadı | FUTVORA',ozet:'Aradığın sayfa burada değil.',url:null,sayfa:'yok'},'<section class="bol"><h1 class="dev" style="font-size:clamp(64px,10vw,140px)">Ofsayt</h1><p style="margin:18px 0 28px;font-size:18px">Aradığın sayfa burada değil. Taşınmış ya da kaldırılmış olabilir.</p><a class="dug" href="#bugun">Ana sayfaya dön</a></section>');
fs.writeFileSync('data/son.json',JSON.stringify(H.slice(0,300).map(({id,tarih,baslik,spot,kategori,takimlar,gorsel,kapakBaslik})=>({id,tarih,baslik,spot,kategori,takimlar,gorsel,kapakBaslik}))));
fs.writeFileSync('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${harita.map(([u,t])=>`<url><loc>${u}</loc><lastmod>${new Date(t).toISOString()}</lastmod></url>`).join('\n')}\n</urlset>\n`);
console.log(`Kuruldu: ${H.length} haber, ${K.length} hikâye.`);
