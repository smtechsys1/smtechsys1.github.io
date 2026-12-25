import {execFileSync} from 'node:child_process'
import {readFileSync, readdirSync, existsSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
function snapshot(cloud){
 const env={...process.env,CF_PAGES:cloud?'1':'0'}
 execFileSync(process.execPath,['build.mjs'],{env})
 const files=readdirSync('dist',{recursive:true,withFileTypes:true}).filter(f=>f.isFile()).map(f=>f.parentPath+'/'+f.name)
 assert.equal(existsSync('dist/_headers'),cloud)
 const result=new Map()
 for(const name of files){
  if(name.endsWith('/_headers'))continue
  const b=readFileSync(name)
  result.set(name,b)
  if(!name.endsWith('.html'))continue
  for(const m of b.toString().matchAll(/(?:src|href)="([^"]+)"/g)){
   const u=new URL(m[1],'https://example.org/')
   if(u.hostname!=='example.org')continue
   const dest='dist'+decodeURIComponent(u.pathname)+(u.pathname.endsWith('/')?'index.html':'')
   assert.ok(existsSync(dest),name+' -> '+dest)
  }
 }
 return result
}
const c=snapshot(true),a=snapshot(false)
assert.deepEqual([...a.keys()].sort(),[...c.keys()].sort())
for(const [file,bytes] of a)assert.ok(bytes.equals(c.get(file)),file)
console.log('Same site on both targets:',a.size,'files. Internal links OK.')
