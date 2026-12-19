import express from 'express'
import {DatabaseSync} from 'node:sqlite'
import {buildSync} from 'esbuild'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

export function createApp(file='repairs.sqlite'){
 const db=new DatabaseSync(file)
 db.exec(`CREATE TABLE IF NOT EXISTS repairs(
 id INTEGER PRIMARY KEY, title TEXT NOT NULL, place TEXT NOT NULL,
 priority TEXT NOT NULL, status TEXT NOT NULL, owner TEXT NOT NULL,
 created TEXT DEFAULT CURRENT_TIMESTAMP)`)
 const app=express()
 app.use(express.json({limit:'8kb'}))
 app.get('/api/repairs',(req,res)=>res.json(db.prepare("SELECT * FROM repairs ORDER BY status='Done',priority='Urgent' DESC,id DESC").all()))
 function save(req,res){
  const {title,place,priority,status,owner=''}=req.body||{}
  if(![title,place,owner].every(s=>typeof s==='string'&&s.length<=100)||!title.trim()||!place.trim()||
   !['Normal','Urgent'].includes(priority)||!['Open','In progress','Done'].includes(status))
   return res.status(400).json({error:'Check the repair details.'})
  const fields=[title.trim(),place.trim(),priority,status,owner.trim()]
  const row=req.method==='POST'?
   db.prepare('INSERT INTO repairs(title,place,priority,status,owner) VALUES(?,?,?,?,?) RETURNING *').get(...fields):
   db.prepare('UPDATE repairs SET title=?,place=?,priority=?,status=?,owner=? WHERE id=? RETURNING *').get(...fields,req.params.id)
  if(!row)return res.sendStatus(404)
  res.status(req.method==='POST'?201:200).json(row)
 }
 app.post('/api/repairs',save)
 app.put('/api/repairs/:id',save)
 app.delete('/api/repairs/:id',(req,res)=>res.sendStatus(db.prepare('DELETE FROM repairs WHERE id=?').run(req.params.id).changes?204:404))
 app.use(express.static('public'),express.static('dist'))
 return app
}
if(resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 buildSync({entryPoints:['app.jsx'],bundle:true,minify:true,outfile:'dist/app.js'})
 const port=Number(process.env.PORT||3000)
 createApp().listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port))
}
