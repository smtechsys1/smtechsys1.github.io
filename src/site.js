const $=s=>document.querySelector(s),esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
const icons={edit:'M14 5l5 5M3 21l5-1L21 7l-5-5L3 15z',menu:'M3 6h18M3 12h18M3 18h18',chip:'M5 5h14v14H5zM9 9h6v6H9zM8 2v3m4-3v3m4-3v3M8 19v3m4-3v3m4-3v3M2 8h3m-3 4h3m-3 4h3M19 8h3m-3 4h3m-3 4h3',factory:'M2 21V10l7-4v5l6-4v5l6-4v13zM4 9V3h3v4M6 16h1m4 0h1m4 0h1',file:'M13 21H4V3h11l4 4v4M14 3v5h5M8 11h5m-5 4h2M14 16a4 4 0 1 0 8 0 4 4 0 1 0-8 0M16 16l1.3 1.3 2.4-2.6',close:'M5 5l14 14M19 5L5 19',prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7'}
const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[k]}"/></svg>`
const {general:g,branding:b,menu,cats,routes:pages,notice}=prefs
const names=['제품','메인화면','회사정보','사업분야','사업실적','회사연혁','특허·인증','공지사항','자료실','협력사']
const logo=`<a class="logo${b.img?' customLogo':''}" href="/" aria-label="${esc(g.name)} 홈"><img src="${esc(b.img||'/logo.webp')}" alt="${esc(g.name)}"></a>`
function popup(html){modal.innerHTML=`<div class="row between"><b class="tag">${esc(g.name)}</b><button aria-label="닫기" onclick="modal.close()">${icon('close')}</button></div>`+html;modal.showModal();modal.scrollTop=0}
const visible=t=>data[t].filter(x=>x.show)
const picture=(x,c='photo')=>x.img?`<img class="${c}" loading="lazy" src="${esc(x.img)}" alt="${esc(x.title)}">`:''
const details=x=>`<h2>${esc(x.title)}</h2>${picture(x,'detail')}<b class="tag">${esc(x.cat)}</b><p>${esc(x.desc)}</p>${x.spec?`<b>주요 사양</b><p>${esc(x.spec)}</p>`:''}${x.pdf?`<a class="btn" href="${x.pdf}" download="${esc(x.title)}.pdf">PDF 다운로드</a>`:''}`
function detail(t,i){popup(details(data[t][i])+`<div class="actions"><button class="primary" onclick="contact()">문의하기</button></div>`)}
function contact(){const x=data[2][0];popup(`<h2>개발 및 제작 문의</h2><p>제품의 용도, 예상 수량과 희망 일정을 알려주세요.</p><p>${esc(x.addr)}</p><div class="actions"><a class="btn" href="tel:${esc(x.phone)}">${esc(x.phone)}</a><a class="primary" href="mailto:${esc(x.email)}">${esc(x.email)}</a></div>`)}

let paused=false
function pauseBanner(){paused=!paused;banner(slide)}
function banner(n){const list=visible(1);slide=(n+list.length)%list.length;let x=list[slide];const h=$('.hero');h.style.backgroundImage=`linear-gradient(90deg,rgba(3,16,41,.94),rgba(4,24,55,.65) 42%,rgba(2,14,33,.06) 90%),url("${x.img||'/uploads/images/hero.png'}")`
h.innerHTML=`<div class="wrap"><div class="eyebrow">SM TECH &nbsp; / &nbsp; ELECTRONICS</div><h1>${esc(x.title)}</h1><p>${esc(x.desc)}</p><div class="actions"><button class="primary" onclick="goHome('products')">제품 살펴보기</button><button class="ghost" onclick="contact()">개발 문의하기</button></div>${list.length>1?`<div class="controls row"><button aria-label="이전 배너" onclick="banner(slide-1)">${icon('prev')}</button><button aria-label="다음 배너" onclick="banner(slide+1)">${icon('next')}</button>　0${slide+1}<div class="bar"><div style="width:${100*(slide+1)/list.length}%"></div></div>0${list.length}${g.auto?`<button onclick="pauseBanner()">${paused?'재생':'정지'}</button>`:''}</div>`:''}</div>`}
function products(index=0){cat=cats[index-1]||'';$('#catalog').innerHTML=`<div class="filters">${['',...cats].map((c,i)=>`<button class="${cat===c?'on':''}" onclick="products(${i})">${esc(c)||'전체'}</button>`).join('')}</div><div class="grid">${visible(0).filter(x=>!cat||cat===x.cat).sort((a,b)=>Number(!!b.top)-Number(!!a.top)).map(x=>`<button class="product" onclick="detail(0,${data[0].indexOf(x)})">${picture(x)}<div class="info"><span class="tag">${esc(x.cat)}</span><h3>${esc(x.title)}</h3><p>${esc(x.desc.slice(0,65))}</p></div></button>`).join('')||'공개된 제품이 없습니다.'}</div>`}
function lines(t){return visible(t).map(x=>`<button class="row line between" onclick="detail(${t},${data[t].indexOf(x)})"><span>${esc(x.title)}　<span style="font-weight:400;color:#566783">${esc(x.desc.slice(0,50))}</span></span>${icon('next')}</button>`).join('')}

let slide=0,cat=''
const page=document.body.dataset.page||'',params=new URLSearchParams(location.search)
function goHome(id='',suffix=''){location.assign((id?'/'+id+'/':'/')+suffix)}
function renderPage(){
const x=data[2][0]
const custom=prefs.pages.find(p=>p.id===page)
let html=custom?`<article class="customPage">${custom.desc?`<h2>${esc(custom.desc)}</h2>`:''}${picture(custom,'detail')}<p>${esc(custom.body)}</p>${custom.pdf?`<a class="primary" href="${esc(custom.pdf)}" download>PDF 다운로드</a>`:''}</article>`:''
switch(page){
case 'about':html=`<div class="split">${picture(x,'building')}<div><h2>${esc(x.title)}</h2><p>${esc(x.desc)}</p><br><b>본사</b><p>${esc(x.addr)}</p></div></div><h2 class="sub">회사연혁</h2>${lines(5)}${visible(9).length?'<h2 class="sub">주요 협력사</h2>'+lines(9):''}`;break
case 'products':html='<div id="catalog"></div>';break
case 'services':html=`<div class="grid services">${visible(3).map((v,i)=>`<button onclick="detail(3,${data[3].indexOf(v)})">${icon(['chip','factory','file'][i%3])}<div><h3>${esc(v.title)}</h3><p>${esc(v.desc)}</p></div></button>`).join('')}</div><h2 class="sub">제품 개발 절차</h2><div class="steps">${['요구사항 상담','회로 및 프로그램 설계','시제품 제작','동작 검증','양산 및 납품'].map(v=>'<b>'+v+'</b>').join('')}</div><div class="actions"><a class="primary" href="/products/">제품 살펴보기</a><button class="btn" onclick="contact()">개발 문의하기</button></div>`;break
case 'projects':html=`<h2>개발 및 납품 실적</h2>${lines(4)}<h2 class="sub">특허 및 인증</h2>${lines(6)}`;break
case 'support':html=`<h2>개발 및 제작 문의</h2><p>제품 용도, 예상 수량, 희망 일정을 알려주세요.</p><div class="actions"><a class="primary" href="tel:${esc(x.phone)}">${esc(x.phone)}</a><a class="btn" href="mailto:${esc(x.email)}">${esc(x.email)}</a></div>${[7,8].map(t=>'<h2 class="sub">'+names[t]+'</h2>'+(lines(t)||'<p>등록된 자료가 없습니다.</p>')).join('')}`;break
}
const compact=menu.length>6||menu.reduce((n,m)=>n+m.label.length,0)>30
app.innerHTML=`<header class="wrap${compact?' compact':menu.length===6?' six':''}">${logo}<nav>${menu.map(m=>`<a href="${esc(m.url)}" ${m.id===page?'aria-current="page"':''}>${esc(m.label)}</a>`).join('')}</nav><div class="row">${g.contact?`<a class="primary" href="/support/">${esc(g.button)}</a>`:''}${menu.length?`<button class="mobile" aria-label="메뉴" aria-expanded="false" onclick="this.setAttribute('aria-expanded',$('nav').classList.toggle('open'))">${icon('menu')}</button>`:''}</div></header>
${page?`<div class="mast"><div class="wrap"><a href="/">홈</a>　/　${esc(pages[page])}<h1>${esc(pages[page])}</h1></div></div><main class="wrap inner">${html}</main>`:`<div class="hero"></div>${g.business?`<section class="wrap"><div class="eyebrow">BUSINESS</div><div class="row between"><h2>주요 사업분야</h2><a class="btn" href="/services/">사업분야 전체보기</a></div><div class="grid services">${visible(3).slice(0,3).map((v,i)=>`<button onclick="goHome('services','?item=${data[3].indexOf(v)}')">${icon(['chip','factory','file'][i])}<div><h3>${esc(v.title)}</h3><p>${esc(v.desc)}</p></div></button>`).join('')}</div></section>`:''}`}
<footer><div class="wrap"><h3>${esc(b.title||x.title)}</h3><p>${[b.address&&esc(x.addr),[b.phone&&esc(x.phone),b.email&&esc(x.email)].filter(Boolean).join('　'),esc(b.note)].filter(Boolean).join('<br>')}</p>
${b.blog?`<a href="${esc(b.blog)}">공식 블로그 ↗</a>　`:''}${b.pdf?`<a href="${esc(b.pdf)}" download>회사소개서 PDF ↓</a>`:''}
<div><small>${esc(b.copyright||'© '+(b.title||x.title))}</small></div></div></footer>`
if(!page)banner(Number(params.get('banner'))||0)
if(page==='products')products()
const t=page==='products'?0:page==='services'?3:-1,i=Number(params.get('item'))
if(t>=0&&params.has('item')&&Number.isInteger(i)&&data[t][i]?.show)detail(t,i)
}

renderPage()

function showNotice(n){
 const today=new Date(Date.now()+9*3600000).toISOString().slice(0,10)
 if((n.start&&today<n.start)||(n.end&&today>n.end))return
 try{if(localStorage.getItem(n.key)===today)return}catch{}
 popup(`<h2>${esc(n.title)}</h2>${picture(n,'detail')}<p>${esc(n.body)}</p><div class="actions">${n.url?`<a class="primary" href="${esc(n.url)}">${esc(n.button)}</a>`:''}<button id="skipToday" class="btn">오늘 하루 보지 않기</button></div>`)
 $('#skipToday').onclick=()=>{try{localStorage.setItem(n.key,today)}catch{}modal.close()}
}
if(typeof window!=='undefined'&&!page){
 if(notice)showNotice(notice)
 if(g.auto&&visible(1).length>1&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  setInterval(()=>{if(!paused&&!document.hidden&&!modal.open&&!$('.hero').matches(':hover,:focus-within'))banner(slide+1)},1000*g.seconds)
}
