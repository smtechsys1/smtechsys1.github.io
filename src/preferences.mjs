import fs from 'node:fs'
import {createHash} from 'node:crypto'
const read=k=>JSON.parse(fs.readFileSync('settings/'+k+'.json','utf8'))
const str=v=>String(v??'').trim()
function required(v,label){
 if(!str(v))throw Error(label+' 입력 필요')
 return str(v)
}
function link(v){
 if(!str(v))return ''
 const u=new URL(str(v))
 if(u.protocol!=='https:'||u.username||u.password)throw Error('https 주소 확인: '+v)
 return u.href
}
function date(v){
 if(!v)return ''
 if(!/^\d{4}-\d\d-\d\d$/.test(v)||new Date(v).toISOString().slice(0,10)!==v)throw Error('팝업 날짜 확인: '+v)
 return v
}
const sort=(a,b)=>Number(a.order??100)-Number(b.order??100)
export function preferences(data,media){
 const g=read('general'),b=read('branding'),n=read('notice')
 const general={name:required(g.name,'사이트 이름'),headline:required(g.headline,'홈 제목'),auto:g.auto===true,seconds:Math.max(3,Math.min(60,Number(g.seconds)||6)),contact:g.contact!==false,button:str(g.button)||'문의하기',business:g.business!==false,
 color:new Map([['네이비','#203768'],['청록','#00736f'],['버건디','#96284b']]).get(g.color)||'#155fe5'}
 const branding={img:media(b.img),title:str(b.title),address:b.address!==false,phone:b.phone!==false,email:b.email!==false,note:str(b.note),blog:link(b.blog),pdf:media(b.pdf,true),copyright:str(b.copyright)}
 const routes={'':general.headline,about:'회사소개',services:'사업분야',products:'제품소개',projects:'기술 및 실적',support:'고객지원'}
 const targets=new Map(Object.entries(routes).map(([k,l])=>[k?l:'홈',k]))
 const menu=[]
 for(const m of read('navigation')||[]){
  if(!m.show)continue
  const id=targets.get(m.target)
  if(id===undefined&&m.target!=='외부 링크')throw Error('메뉴 대상 확인: '+m.label)
  menu.push({id,label:required(m.label,'메뉴 이름'),url:id===undefined?required(link(m.url),'외부 주소'):id?'/'+id+'/':'/',order:m.order})
 }
 const pages=[]
 for(const p of read('custom')||[]){
  if(!p.show)continue
  const slug=str(p.slug),id='p/'+slug
  if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)||slug.length>80||routes[id])throw Error('새 페이지 주소 중복 또는 형식 확인: '+slug)
  routes[id]=required(p.title,'페이지 제목')
  pages.push({id,title:routes[id],desc:str(p.desc),body:required(p.body,'본문'),img:media(p.img),pdf:media(p.pdf,true)})
  if(p.inMenu!==false)menu.push({id,label:str(p.label)||routes[id],url:'/'+id+'/',order:p.order})
 }
 const labels=new Map()
 for(const c of (read('categories')||[]).sort(sort)){
  const id=required(c.id,'분류 고유 이름'),label=required(c.label,'분류명')
  if(labels.has(id)||[...labels.values()].includes(label))throw Error('분류 중복: '+id)
  labels.set(id,label)
 }
 for(const p of data[0])p.cat=labels.get(p.cat)||'기타'
 const cats=[...new Set([...labels.values(),'기타'])].filter(c=>data[0].some(p=>p.cat===c))
 let notice=null
 if(n.show){
  notice={title:required(n.title,'팝업 제목'),body:str(n.body),img:media(n.img),url:link(n.url),button:str(n.button)||'자세히 보기',start:date(n.start),end:date(n.end)}
  if(notice.start&&notice.end&&notice.start>notice.end)throw Error('팝업 시작일과 종료일 확인')
  notice.key='sm-notice-'+createHash('sha256').update(JSON.stringify(notice)).digest('hex').slice(0,16)
 }
 return {general,branding,menu:menu.sort(sort),pages,routes,cats,notice}
}
