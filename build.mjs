import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import {fileURLToPath} from 'node:url'
process.chdir(path.dirname(fileURLToPath(import.meta.url)))

const out='dist'
const read=f=>fs.readFileSync(f,'utf8')
function write(f,body){
 const dest=path.join(out,f)
 fs.mkdirSync(path.dirname(dest),{recursive:true})
 fs.writeFileSync(dest,body)
}
const groups='products banners company services projects history certificates news downloads partners'.split(' ')
const files=new Map()
function media(value,pdf=false){
 if(!value)return ''
 if(typeof value!=='string'||!value.startsWith(pdf?'/uploads/docs/':'/uploads/images/')||value.split('/').includes('..')||/[\\?#"<>]/.test(value)||!(pdf?/\.pdf$/i:/\.(jpg|jpeg|webp|png)$/i).test(value))throw Error('첨부파일 경로 확인: '+value)
 const source=value.slice(1)
 if(!fs.realpathSync(source).startsWith(path.resolve('uploads')+path.sep))throw Error(source)
 if(fs.statSync(source).size>25*1024*1024)throw Error('25 MiB를 초과한 파일을 줄여주세요: '+source)
 files.set(source,fs.readFileSync(source))
 return '/'+source.split('/').map(encodeURIComponent).join('/')
}
const data=groups.map(group=>{
 const dir='content/'+group
 return fs.readdirSync(dir).filter(n=>n.endsWith('.json')).sort().flatMap(name=>{
  const file=dir+'/'+name,x=JSON.parse(read(file))
  if(group!=='company'&&x.show!==true)return []
  for(const k of ['title','desc',...(group==='company'?['email','phone','addr']:group==='products'?['cat']:[])])
   if(typeof x[k]!=='string'||!x[k].trim())throw Error(file+' 필수 입력: '+k)
  if(group==='downloads'&&!x.pdf)throw Error(file+' PDF 누락')
  return [{title:x.title,desc:x.desc,show:true,img:media(x.img),pdf:media(x.pdf,true),order:Number(x.order??100),top:x.top===true,cat:x.cat||'',spec:x.spec||'',...(group==='company'?{phone:x.phone,email:x.email,addr:x.addr}:{})}]
 }).sort((a,b)=>a.order-b.order)
})
if(data[2].length!==1)throw Error('회사정보 확인 필요')
if(!data[1].length)data[1].push({title:data[2][0].title,desc:data[2][0].desc,show:true})
if(data[1].some(x=>!x.img))media('/uploads/images/hero.png')
const script='const data='+JSON.stringify(data)+';\n'+read('src/site.js')
const template=read('src/template.html').split('<div id="app">')[0]
const routes={'':'전자제어 시스템 개발 및 양산',about:'회사소개',products:'제품소개',projects:'기술 및 실적',services:'사업분야',support:'고객지원',admin:'홈페이지 관리'}
function shell(page){return template.replace(/<title>.*?<\/title>/,'<title>'+routes[page]+' | 수만테크</title>')+'<body data-page="'+page+'">'}
const renders={}
for(const page of Object.keys(routes)){
 if(page==='admin')continue
 const nodes={},app={}
 vm.runInNewContext(script,{document:{body:{dataset:{page}},querySelector:s=>nodes[s]??={style:{}}},location:{search:''},URLSearchParams,app},{timeout:3000})
 let html=app.innerHTML
 if(page==='products')html=html.replace('<div id="catalog"></div>',()=>'<div id="catalog">'+nodes['#catalog'].innerHTML+'</div>')
 if(!page)html=html.replace('<div class="hero"></div>',()=>'<div class="hero" style="background-image:'+nodes['.hero'].style.backgroundImage.replaceAll('"','&quot;')+'">'+nodes['.hero'].innerHTML+'</div>')
 renders[page]=shell(page)+'<div id="app">'+html+'</div><dialog id="modal"></dialog><script src="/app.js"></script></body></html>'
}
if(fs.existsSync(out)&&!fs.lstatSync(out).isDirectory())throw Error('Invalid dist')
fs.rmSync(out,{recursive:true,force:true})
for(const [p,h] of Object.entries(renders))write(p?p+'/index.html':'index.html',h)
for(const [p,b] of files)write(p,b)
write('app.js',script)
write('logo.webp',fs.readFileSync('src/logo.webp'))
write('admin/index.html',shell('admin')+read('src/admin.html').replace('<!--practice-->','')+'</body></html>')
write('.nojekyll','')
if(process.env.CF_PAGES==='1')write('_headers','/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  Cache-Control: no-cache\n/admin/*\n  X-Robots-Tag: noindex\n')
console.log('Built',Object.keys(routes).length,'pages,',data[0].length,'products')
