import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
test('페이지 생성 및 CMS 등록, 수정, 공개 전환, 삭제',t=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'sm-pages-'))
 t.after(()=>fs.rmSync(root,{recursive:true,force:true}))
 for(const entry of ['content','uploads','src','build.mjs'])fs.cpSync(entry,path.join(root,entry),{recursive:true})
 const build=()=>execFileSync(process.execPath,['build.mjs'],{cwd:root})
 const read=f=>fs.readFileSync(path.join(root,'dist',f),'utf8')
 const p=path.join(root,'content/products/test.json')
 const save=(show,title)=>fs.writeFileSync(p,JSON.stringify({title,show,desc:'검증용',cat:'기타',img:'/uploads/images/dummy.png'}))
 fs.writeFileSync(path.join(root,'uploads/images/dummy.png'),'test')
 save(false,'숨김검증용')
 build()
 for(const f of ['','products/','support/','about/','projects/','services/','admin/'])assert.ok(read(f+'index.html').includes('수만테크'))
 assert.ok(!read('app.js').includes('숨김검증용'))
 assert.ok(!read('app.js').includes('indexedDB'))
 assert.ok(!fs.existsSync(path.join(root,'dist/uploads/images/dummy.png')))
 assert.ok(read('admin/index.html').includes('https://app.pagescms.org/'))
 save(true,'공개검증용')
 build()
 assert.match(read('products/index.html'),/공개검증용/)
 save(true,'수정검증용 <test>')
 build()
 assert.match(read('products/index.html'),/수정검증용 &lt;test&gt;/)
 fs.unlinkSync(p)
 build()
 assert.ok(!read('app.js').includes('수정검증용'))
 assert.ok(!fs.existsSync(path.join(root,'dist/uploads/images/dummy.png')))
})
