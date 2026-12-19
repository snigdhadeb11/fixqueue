import React,{useState,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
const empty={title:'',place:'',owner:'',priority:'Normal',status:'Open'}
const states=['Open','In progress','Done']
function App(){
 const [rows,set]=useState([]),[draft,edit]=useState(empty),[query,search]=useState(''),[filter,choose]=useState('All'),[error,warn]=useState(''),[busy,lock]=useState(false)
 async function sync(method='GET',item={}){
  lock(true);warn('')
  try{
   const url='/api/repairs'
   if(method!=='GET'){
    const r=await fetch(url+(item.id?'/'+item.id:''),{method,headers:{'Content-Type':'application/json'},body:JSON.stringify(item)})
    if(!r.ok)throw Error('Change failed. Check the fields and refresh.')
    if(method!=='DELETE'||draft.id===item.id)edit(empty)
    choose('All');search('')
   }
   const r=await fetch(url)
   if(!r.ok)throw Error()
   set(await r.json())
  }catch(e){warn(e.message||'Unable to load requests. Refresh to retry.')}
  finally{lock(false)}
 }
 useEffect(()=>{sync()},[])
 const visible=rows.filter(r=>(filter==='All'||filter===r.status)&&[r.title,r.place,r.owner].join(' ').toLowerCase().includes(query.toLowerCase()))
 return <><header>✳ FixQueue</header><main><h1>Maintenance desk</h1>
 <nav>{['All',...states].map(s=><button key={s} aria-pressed={filter===s} onClick={()=>choose(s)}>{s} <b>{rows.filter(r=>s==='All'||r.status===s).length}</b></button>)}</nav>
 {error&&<p role="alert">{error}</p>}
 <section><form onSubmit={e=>{e.preventDefault();sync(draft.id?'PUT':'POST',draft)}}>
 <h2>{draft.id?'Edit #'+draft.id:'New repair'}</h2>
 {Object.entries({title:'Issue',place:'Location',owner:'Assigned to (optional)',priority:'Priority',status:'Status'}).map(([key,label])=>{
 const opts={priority:['Normal','Urgent'],status:states}[key]
 const props={value:draft[key],onChange:e=>edit({...draft,[key]:e.target.value})}
 return <label key={key}>{label}{opts?<select {...props}>{opts.map(o=><option key={o}>{o}</option>)}</select>:<input {...props} required={key!=='owner'} maxLength={100}/>}</label>})}
 <button className="primary" disabled={busy}>{draft.id?'Save changes':'+ Add repair'}</button>
 {draft.id&&<button type="button" onClick={()=>edit(empty)}>Cancel</button>}</form>
 <div><input type="search" aria-label="Search repairs" placeholder="Search issue, location or assignee" value={query} onChange={e=>search(e.target.value)}/>
 {visible.map(r=><article key={r.id}><small>#{r.id} · {r.created.slice(0,10)} · {r.status}</small>
 {r.priority==='Urgent'&&r.status!=='Done'&&<strong>Urgent</strong>}
 <h2>{r.title}</h2><p>{r.place} · {r.owner||'Unassigned'}</p>
 <button onClick={()=>{edit(r);window.scrollTo(0,0)}}>Edit</button>
 <button disabled={busy} onClick={()=>{if(confirm('Delete '+r.title+'?'))sync('DELETE',r)}}>Delete</button></article>)}
 {!visible.length&&<article>{busy?'Loading…':rows.length?'No matching repairs.':'Add your first repair to start the queue.'}</article>}</div></section></main></>
}
createRoot(document.getElementById('root')).render(<App/>)
