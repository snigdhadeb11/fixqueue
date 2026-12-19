import test from 'node:test'
import assert from 'node:assert/strict'
import {createApp} from './server.js'
test('repair lifecycle and validation',async t=>{
 const server=createApp(':memory:').listen(0,'127.0.0.1')
 await new Promise(done=>server.once('listening',done))
 t.after(()=>server.close())
 const url='http://127.0.0.1:'+server.address().port+'/api/repairs'
 const call=(method,data,path='')=>fetch(url+path,{method,headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
 assert.equal((await call('POST',{})).status,400)
 const data={title:'Broken latch',place:'Room 4',priority:'Urgent',status:'Open'}
 const r=await call('POST',data)
 assert.equal(r.status,201)
 const path='/'+(await r.json()).id
 assert.equal((await call('PUT',{...data,status:'Done'},path)).status,200)
 assert.equal((await (await fetch(url)).json())[0].status,'Done')
 assert.equal((await call('DELETE',{},path)).status,204)
 assert.deepEqual(await (await fetch(url)).json(),[])
 assert.equal((await call('DELETE',{},path)).status,404)
})
