// Sayfa şablonları. Hem tarayıcı (site.js) hem kurucu (kur.js) kullanır.
const Sablon=D=>{
const IMG={stadyum:['stadium','Gece ışıkları altında dolu bir stadyum çizimi'],top:['ballgrass','Çimlerin üzerinde futbol topu çizimi'],kupa:['trophy','Altın renkli kupa çizimi']};
const E=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const gor=(k,lazy)=>{const g=IMG[k];return g?`<img src="img/${g[0]}.webp" alt="${g[1]}"${lazy?' loading="lazy"':''}>`:''};
const TZ='Europe/Istanbul', gunK=d=>new Date(d).toLocaleDateString('sv-SE',{timeZone:TZ});
const saat=d=>new Date(d).toLocaleTimeString('tr-TR',{timeZone:TZ,hour:'2-digit',minute:'2-digit'}).replace(':','.');
const tarih=d=>new Date(d).toLocaleDateString('tr-TR',{timeZone:TZ,day:'numeric',month:'long',year:'numeric'});
const gunAd=d=>{const g=gunK(d);return D.sabit?tarih(d): g===gunK(Date.now())?'Bugün':g===gunK(Date.now()-864e5)?'Dün':tarih(d)};
const liste=(a,bas)=>{let s='',o=bas;for(const n of a){const g=gunAd(n.tarih);if(g!==o)s+=`<h3 class="gun">${g}</h3>`;o=g;s+=`<a class="hb" href="haber/${E(n.id)}/"><time datetime="${E(n.tarih)}">${saat(n.tarih)}</time><span><b>${E(n.baslik)}</b><i>${E(n.kategori)}</i></span></a>`}return s};
const kartlar=a=>`<div class="kart">${a.map(h=>`<a href="hikaye/${E(h.id)}/">${gor(h.gorsel,1)}<b>${E(h.baslik)}</b><span>${E(h.spot)}</span></a>`).join('')}</div>`;
const bos=m=>`<p class="bos">${m}</p>`;

const ana=()=>{const {H,K,yok,kac}=D;
  const k=H.find(n=>n.kapakBaslik&&Date.now()-new Date(n.tarih)<1728e5)||K[0]; if(!k)return bos('İçerik şu an açılamadı. Biraz sonra yeniden dene.');
  const hk=k===K[0]||!H.includes(k), diger=K.filter(h=>h!==k);
  return `<section class="kapak"><h1>${E(k.kapakBaslik||k.baslik).replace(/\|/g,'<br>')}</h1><img src="img/ball.webp" alt=""><div class="kalt"><p>${E(k.spot)}</p><a class="dug" href="${hk?'hikaye':'haber'}/${E(k.id)}/">${hk?'Hikâyeyi oku':'Haberi oku'}</a></div></section>
<section class="bol iki"><div><h2 class="dev">Bugün</h2><p style="margin-top:14px;color:#3A3F49">Günün futbol gündemi, saat saat.</p></div><div>${H.length?liste(H.slice(0,kac),D.sabit?'':'Bugün'):bos(yok?'Haberler şu an açılamadı. Biraz sonra yeniden dene.':'İlk haberler yolda. Beklerken aşağıdaki hikâyelere göz at.')}${H.length>kac?'<button class="dug" id="daha" style="margin-top:24px">Daha eski haberler</button>':''}</div></section>
${diger[0]?`<section class="koyu hk">${gor(diger[0].gorsel,1)}<div><h2>${E(diger[0].baslik)}</h2><p>${E(diger[0].spot)}</p><a class="dug" href="hikaye/${E(diger[0].id)}/">Hikâyeyi oku</a></div></section>`:''}
${diger[1]?`<section class="bol">${kartlar(diger.slice(1,3))}</section>`:''}`};

const kaynak=n=>{const a=(n.kaynaklar||[]).filter(x=>/^https:\/\//.test(x.url));return a.length?`<div class="ky"><b>Kaynaklar</b><br>${a.map(x=>`<a href="${E(x.url)}">${E(x.ad)}</a>`).join('')}</div>`:''};
const govde=m=>(m||[]).map(p=>p.startsWith('## ')?`<h2>${E(p.slice(3))}</h2>`:`<p>${E(p)}</p>`).join('');
const haber=n=>`<article class="yz"><div class="bas"><h1>${E(n.baslik)}</h1><p class="sp">${E(n.spot)}</p><p class="ta">${E(n.kategori)}, ${tarih(n.tarih)}, ${saat(n.tarih)}</p></div><div class="bol"><div class="gv">${gor(n.gorsel)}${govde(n.metin)}${kaynak(n)}<button class="dug pay" data-paylas hidden>Paylaş</button></div></div></article>
<div id="diger"></div>`;
const diger=id=>{const a=D.H.filter(x=>x.id!==id).slice(0,5);return a.length?`<section class="bol" style="padding-top:0"><h2 class="dev" style="padding-bottom:10px;border-bottom:3px solid">Diğer haberler</h2>${liste(a)}</section>`:''};
const ok=v=>v?'<svg viewBox="0 0 28 28" role="img" aria-label="Gol"><circle cx="14" cy="14" r="12" fill="#C9A55C"/><path d="M8.500 14.500l4 4 7-8" stroke="#0B0D10" stroke-width="3" fill="none"/></svg>':'<svg viewBox="0 0 28 28" role="img" aria-label="Kaçtı"><circle cx="14" cy="14" r="11" fill="none" stroke="#B4B9C2" stroke-width="2"/><path d="M9.500 9.500l9 9M18.500 9.500l-9 9" stroke="#B4B9C2" stroke-width="2.500"/></svg>';
const hikaye=h=>{const K=D.K,s=K[(K.indexOf(h)+1)%K.length];return `<article class="yz"><div class="koyu hk">${gor(h.gorsel)}<div><h1>${E(h.baslik)}</h1><p style="font:600 clamp(23px,2.2vw,31px)/1.25 var(--b);color:var(--w)">${E(h.spot)}</p></div></div>
<div class="bol"><div class="gv">${govde(h.metin)}</div></div>
${h.sira?`<div class="koyu bol iki" style="align-items:flex-start"><div style="max-width:none;flex:1 1 min(380px,100%)"><p class="buyuk">${E(h.skor)}</p></div><div style="border:0;flex:1 1 min(420px,100%)"><h2 style="margin-bottom:14px;font:700 34px/1.1 var(--b)">${E(h.siraBaslik)}</h2><ol class="sr">${h.sira.map(x=>`<li>${ok(x[2])}<span><b>${E(x[0])}</b><small>${E(x[1])}</small></span><b>${E(x[3])}</b></li>`).join('')}</ol></div></div>`:''}
<div class="bol"><div class="gv">${govde(h.son)}${kaynak(h)}<button class="dug pay" data-paylas hidden>Paylaş</button></div></div></article>
${s&&s!==h?`<section class="koyu bol"><p style="font-weight:600">Sıradaki hikâye</p><a href="hikaye/${E(s.id)}/" class="dev" style="display:block;margin-top:8px;font-size:clamp(52px,7vw,100px)">${E(s.baslik)}</a></section>`:''}`};
return {E,liste,kartlar,bos,ana,haber,hikaye,diger};
};
if(typeof module!=='undefined')module.exports=Sablon;
