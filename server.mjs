import { pages, errorPage } from './errors.mjs'
import { createServer } from 'node:http'
import { DatabaseSync } from 'node:sqlite'
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import { readFileSync, mkdirSync, statSync } from 'node:fs'
import { dirname, join, extname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawn } from 'node:child_process'

const root = dirname(fileURLToPath(import.meta.url))
const storage = resolve(process.env.STEVE_DATA || join(root,'data'))
const port = Number(process.env.PORT || 4378)
const host = '127.0.0.1:'+port
const origin = 'http://'+host
process.umask(0o077)
mkdirSync(storage,{recursive:true})
const db = new DatabaseSync(join(storage,'portfolio.sqlite'))
db.exec('CREATE TABLE IF NOT EXISTS store (key TEXT PRIMARY KEY, value TEXT NOT NULL); CREATE TABLE IF NOT EXISTS files (id TEXT PRIMARY KEY, mime TEXT, body BLOB)')
const read = key => JSON.parse(db.prepare('SELECT value FROM store WHERE key=?').get(key)?.value || 'null')
const save = (key,value) => db.prepare('INSERT OR REPLACE INTO store VALUES (?,?)').run(key,JSON.stringify(value))
const token = (size=24)=>randomBytes(size).toString('base64url')
const now = ()=>new Date().toISOString()
const day = offset=>new Date(Date.now()+offset*86400000+25200000).toISOString().slice(0,10)
const allowed = (value,choices)=>choices.includes(value)
function requireValue(condition,message='Invalid input.',status=400){
  if(!condition)throw Object.assign(new Error(message),{status})
}
function field(value,max=160,optional=false){
  requireValue(typeof value==='string' && value.trim().length<=max && (optional||value.trim()),'Check the required fields and text lengths.')
  return value.trim()
}
function validDate(s){
  return typeof s==='string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s)) && new Date(s).toISOString().startsWith(s)
}
const emailPattern=/^[^\s@<>?&#]+@[^\s@<>?&#]+\.[^\s@<>?&#]+$/
const sections=['projects','certificates','experience','skills','profile']
const feedbackKinds=['message','reaction','request','mood','preference']
const categories=['Feature','Fix','Design','Milestone','Note']
const json=file=>JSON.parse(readFileSync(join(root,file),'utf8'))
const publicFiles=new Set(['/assets/deploykit.png','/assets/pulse.png','/assets/slot.png','/assets/Steve-CV.pdf'])
function examples(){
  const ideas=[
    ['Runa Studio','Online shop rebuild','Building',62,41,['Homepage design','Product pages','Cart','Checkout','Payments','Launch'],['Send the logo as an SVG','Approve the checkout flow'],['Added address suggestions','Fixed the cart after a refresh','Matched the checkout colours','Added the order summary','Built the product pages']],
    ['Cedar House','Booking portal','Review',84,12,['Research','Calendar','Checkout','Review','Launch'],['Check the booking confirmation email'],['Shared the calendar preview','Fixed the booking timezone','Updated the confirmation email']],
    ['Hilltop Coffee','Store locator','Launch',100,-3,['Planning','Map','Store details','Launch'],[],['Published the store locator','Tested the directions link','Updated the map markers']]
  ]
  return ideas.map(([client,title,phase,progress,end,milestones,tasks,notes],i)=>{
    const history=notes.map((title,j)=>({id:token(8),title,detail:'',kind:categories[[0,1,2,0,3][j]],time:new Date(Date.now()-(j*3+.03)*86400000).toISOString(),progress:Math.max(0,progress-j*9)}))
    return {id:token(10),secret:token(),enabled:true,sample:true,related:i===1?'p2':'',client,title,phase,progress,started:day(-30-7*i),target:day(end),expiry:'',preview:'',before:'',after:'',
      recap:['The cart is ready. I’m adding address suggestions to checkout. Please review the flow before I connect payments.','The booking calendar is ready for review. I need your feedback on the confirmation email.','The store locator is live. Visitors can find the nearest shop and get directions.'][i],
      milestones:milestones.map((name,j)=>({name,progress:Math.round(Math.max(0,Math.min(100,progress*milestones.length-j*100)))})),
      tasks:tasks.map(name=>({id:token(8),name,done:false})),history,feedback:[],updated:now()}
  })
}
if(!read('state')){
  const portfolio=json('portfolio.json')
  save('state',{version:1,published:1,draft:portfolio,live:portfolio,clients:examples(),publishes:0,activity:[{time:now(),text:'Loaded the sample portfolio and three client projects.'}]})
}
function mark(state,text){
  state.version++
  state.activity.unshift({time:now(),text})
  state.activity=state.activity.slice(0,120)
  save('state',state)
}
function url(value){
  const s=field(value||'',700,true)
  if(!s)return ''
  requireValue(URL.canParse(s)&&new URL(s).protocol==='https:','Use a full HTTPS address.')
  return s
}
function media(value,doc=false){
  if(!doc&&!value)return ''
  const kind=doc?'application/pdf':'image/'
  const mime=publicFiles.has(value)?(value.endsWith('.pdf')?'application/pdf':'image/png'):db.prepare('SELECT mime FROM files WHERE id=?').get(field(value,128))?.mime
  requireValue(mime?.startsWith(kind),'Select a valid file.')
  return value
}
function upload(input){
  const types={'image/png':'89504e470d0a1a0a','image/jpeg':'ffd8ff','image/webp':'52494646','application/pdf':'255044462d'}
  const data=field(input.content,7350000)
  const bytes=Buffer.from(data,'base64'), mime=input.type
  requireValue(Object.hasOwn(types,mime)&&bytes.length<=5242880&&bytes.toString('hex',0,8).startsWith(types[mime]),'Use a PDF, PNG, JPEG or WebP file up to 5 MB.')
  if(mime==='image/webp')requireValue(bytes.toString('ascii',8,12)==='WEBP')
  const id='/media/'+token()
  db.prepare('INSERT INTO files VALUES (?,?,?)').run(id,mime,bytes)
  return {id}
}
function skillGroup(state,b){
  const {skillGroups,skills}=state.draft
  const old=b.previous, index=skillGroups.indexOf(old)
  requireValue(!old||index>=0,'Group not found.',404)
  if(b.remove){
    requireValue(index>=0&&!skills.some(s=>s.group===old),'Move the skills to another group first.')
    skillGroups.splice(index,1)
    return 'Removed group '+old
  }
  const name=field(b.name,38)
  requireValue(!skillGroups.some((g,i)=>i!==index&&g.toLowerCase()===name.toLowerCase()),'This group already exists.')
  if(index===-1)skillGroups.push(name)
  else{
    skillGroups[index]=name
    for(const skill of skills)if(skill.group===old)skill.group=name
  }
  return (old?'Renamed skill group to ':'Added skill group ')+name
}
function edit(state,b){
  const section=b.section, item=b.item
  requireValue(sections.includes(section)&&item)
  if(section==='profile'){
    const result={}
    for(const [key,max] of Object.entries({name:42,role:80,location:90,bio:500,years:12,email:140,open:60,now:65,timezone:30,story:320})){
      result[key]=field(item[key],max)
    }
    requireValue(emailPattern.test(result.email),'Check the email address.')
    result.cv=media(item.cv,true)
    state.draft.profile=result
    return 'Saved profile changes'
  }
  const list=state.draft[section]
  const index=list.findIndex(i=>i.id===item.id)
  requireValue(index>=0||!item.id,'This entry does not exist.',404)
  if(b.remove){
    requireValue(index>=0)
    return 'Removed '+list.splice(index,1)[0].title+' from the draft'
  }
  const out={id:item.id||token(9),title:field(item.title,100)}
  if(section==='projects')Object.assign(out,{summary:field(item.summary,480),image:media(item.image),tags:field(item.tags,220,true),problem:field(item.problem,950,true),detail:field(item.detail,2400,true),url:url(item.url)})
  if(section==='certificates'){
    Object.assign(out,{issuer:field(item.issuer,80),date:field(item.date,40),detail:field(item.detail,850,true),url:url(item.url)})
    if(item.credential)out.credential=field(item.credential,100)
    if(item.expiry){
      requireValue(validDate(item.expiry),'Choose a valid expiry date.')
      out.expiry=item.expiry
    }
    if(item.proof){
      const file=db.prepare('SELECT mime FROM files WHERE id=?').get(field(item.proof,128))
      requireValue(file,'Upload a certificate file.')
      out.proof=item.proof
      out.pdf=file.mime==='application/pdf'
    }
  }
  if(section==='experience')Object.assign(out,{image:media(item.image),company:field(item.company,100),date:field(item.date,45),location:field(item.location,90),detail:field(item.detail,1500),tags:field(item.tags,220,true)})
  if(section==='skills'){
    requireValue(state.draft.skillGroups.includes(item.group)&&[1,2,3,4,5].includes(+item.level))
    Object.assign(out,{group:item.group,level:+item.level})
  }
  if(index<0)list.unshift(out)
  else list[index]=out
  return (index<0?'Added ':'Updated ')+out.title+' in '+section
}
function updateClient(state,item){
  requireValue(item)
  let c=state.clients.find(i=>i.id===item.id)
  if(!c){
    requireValue(!item.id,'Project not found.',404)
    c={id:token(10),secret:token(),enabled:true,history:[],tasks:[],feedback:[]}
    state.clients.unshift(c)
  }
  const progress=+item.progress
  requireValue(Number.isInteger(progress)&&progress>=0&&progress<=100,'Progress must be between 0 and 100.')
  requireValue(validDate(item.started)&&validDate(item.target)&&item.started<=item.target&&(!item.expiry||validDate(item.expiry)),'Check the project dates.')
  requireValue(allowed(item.phase,['Planning','Design','Building','Review','Launch']))
  requireValue(item.phase==='Launch'?progress===100:progress<100,'Set the phase to Launch at 100% progress.')
  requireValue(Array.isArray(item.milestones)&&item.milestones.length<=32&&Array.isArray(item.tasks)&&item.tasks.length<=32)
  const milestones=item.milestones.map(m=>{
    requireValue(Number.isInteger(+m.progress)&&+m.progress>=0&&+m.progress<=100)
    return {name:field(m.name,110),progress:+m.progress}
  })
  const tasks=item.tasks.map(t=>{
    const prior=c.tasks.find(q=>q.id===t.id)
    return {id:prior?.id||token(8),name:field(t.name,150),done:Boolean(t.done)}
  })
  const note=field(item.note||'',180,true)
  if(note||c.progress!==progress||c.phase!==item.phase){
    requireValue(categories.includes(item.kind))
    c.history.unshift({id:token(8),time:now(),progress,title:note||item.phase+' · '+progress+'%',detail:field(item.detail||'',1000,true),kind:note?item.kind:'Milestone'})
  }
  const related=item.related||''
  requireValue(!related||state.live.projects.some(x=>x.id===related)||state.draft.projects.some(x=>x.id===related),'Select an existing portfolio project.')
  Object.assign(c,{related,image:media(item.image),client:field(item.client,80),title:field(item.title,110),progress,phase:item.phase,preview:url(item.preview),
    started:item.started,target:item.target,expiry:item.expiry||'',recap:field(item.recap,900),milestones,tasks,before:media(item.before),after:media(item.after),updated:now()})
  return 'Updated tracker for '+c.client
}
function react(c,b){
  requireValue(feedbackKinds.includes(b.kind),'Choose a feedback type.')
  const value=field(b.value,900), ref=b.ref||''
  let subject=''
  if(b.kind==='request'){
    const task=c.tasks.find(t=>t.id===ref)
    requireValue(task&&['done','open'].includes(value),'Request no longer available.',409)
    task.done=value==='done';subject=task.name
  }else if(ref){
    const update=c.history.find(u=>u.id===ref)
    requireValue(update,'Update not found.',404);subject=update.title
  }
  if(b.kind==='mood')requireValue(allowed(value,['Happy','Unsure','Concerned']))
  if(b.kind==='preference')requireValue(allowed(value,['Every update','Daily digest','Friday recap','Only when needed']))
  if(b.kind==='reaction')requireValue(ref&&allowed(value,['Helpful','Love it','Clear']))
  c.feedback.unshift({kind:b.kind,value,ref,subject,time:now()})
  c.feedback=c.feedback.slice(0,200)
  c.updated=now()
  return c.client+' · '+b.kind+' · '+value.slice(0,85)
}
const sessions=new Map(),attempts=[],types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.woff2':'font/woff2','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.pdf':'application/pdf','.txt':'text/plain'}
const sessionId=req=>req.headers.cookie?.match(/(?:^|;\s*)steve_sid=([\w-]+)/)?.[1]
function authenticate(b,res,setup){
  const owner=read('owner')
  requireValue(setup===!owner,'Account status changed. Refresh the page.',409)
  const email=field(b.email,160).toLowerCase()
  requireValue(emailPattern.test(email)&&typeof b.password==='string'&&b.password.length>=12&&b.password.length<=160,'Use a valid email and a password with 12 to 160 characters.')
  while(attempts[0]<Date.now()-60000)attempts.shift()
  requireValue(attempts.length<8,'Too many attempts. Wait one minute and try again.',429)
  const salt=owner?.salt||token(),hash=scryptSync(b.password,salt,64,{N:32768,maxmem:64*1024*1024})
  if(setup)save('owner',{email,salt,hash:hash.toString('hex')})
  else if(!timingSafeEqual(hash,Buffer.from(owner.hash,'hex'))||email!==owner.email){
    attempts.push(Date.now())
    requireValue(false,'Email or password did not match.',401)
  }
  const sid=token(32)
  for(const [id,end] of sessions)if(end<Date.now())sessions.delete(id)
  sessions.set(sid,Date.now()+8*3600000)
  res.setHeader('Set-Cookie','steve_sid='+sid+'; Path=/; SameSite=Strict; HttpOnly; Max-Age=28800')
}
async function body(req){
  requireValue(req.headers.origin===origin&&req.headers['content-type']?.startsWith('application/json'),'Use the local application.',403)
  const chunks=[];let size=0
  for await(const part of req){
    size+=part.length;requireValue(size<=7500000,'The file is too large.',413);chunks.push(part)
  }
  let data
  try{data=JSON.parse(Buffer.concat(chunks).toString())}catch{}
  requireValue(data&&typeof data==='object')
  return data
}
const app=createServer(async(req,res)=>{
  const respond=(data,type='application/json',status=200)=>{
    res.writeHead(status,{'Content-Type':type})
    res.end(type==='application/json'?JSON.stringify(data):data)
  }
  res.setHeader('Cache-Control','no-store')
  res.setHeader('Referrer-Policy','no-referrer')
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Content-Security-Policy',"default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'")
  const apiRequest=req.url.startsWith('/api/')
  try{
    requireValue(req.headers.host===host,'Open the app at '+origin,403)
    const path=new URL(req.url,origin).pathname
    const post=req.method==='POST'
    const methods=path==='/api/track'?['GET','POST']:
      /^\/api\/(setup|login|logout|upload|edit|group|delete-client|publish|client|link)$/.test(path)?['POST']:['GET']
    if(!methods.includes(req.method==='HEAD'?'GET':req.method)){
      res.setHeader('Allow',methods.includes('GET')?methods.join(', ')+', HEAD':'POST')
      requireValue(false,'Method not allowed.',405)
    }
    if(['/maujadikaya','/game','/track'].includes(path)){res.writeHead(302,{location:path+'/'});return res.end()}
    requireValue(!/^\/admin(?:\/|$)/i.test(path)&&!path.includes('//'),'Not found.',404)
    const page=path.match(/^\/(errors\/)?(\d{3}|offline)(?:\.html|\/)?$/)
    if(path==='/errors'||path==='/errors/')return respond(errorPage('404',true),types['.html'])
    if(page&&Object.hasOwn(pages,page[2])){
      const [,preview,code]=page
      if(!preview&&code==='405')res.setHeader('Allow','POST')
      return respond(errorPage(code,!!preview),types['.html'],preview||code==='offline'?200:Number(code))
    }
    const b=post?await body(req):{}
    const sid=sessionId(req),signed=sessions.get(sid)>Date.now()
    if(!post&&path==='/api/account')return respond({setup:!read('owner'),signed})
    if(post&&['/api/setup','/api/login'].includes(path)){
      authenticate(b,res,path==='/api/setup');return respond({ok:true})
    }
    if(post&&path==='/api/logout'){
      sessions.delete(sid);res.setHeader('Set-Cookie','steve_sid=; Path=/; SameSite=Strict; HttpOnly; Max-Age=0');return respond({ok:true})
    }
    if(path==='/content.js'||path.startsWith('/api/')||path.startsWith('/media/')){
      // Mutations below are synchronous. No request can interleave between reading and saving a revision.
      const state=read('state')
      for(const data of [state.live,state.draft])data.skillGroups??=[...new Set(['frontend','backend','tools',...data.skills.map(s=>s.group)])]
      if(!post&&path==='/content.js')return respond('window.portfolio='+JSON.stringify(state.live)+';window.release='+state.published+';','text/javascript')
      if(!post&&path==='/api/release')return respond({published:state.published})
      const key=req.headers.authorization?.match(/^Bearer ([\w-]{32})$/)?.[1]
      const client=key&&state.clients.find(c=>c.secret===key&&c.enabled&&(!c.expiry||day(0)<=c.expiry))
      if(!post&&path.startsWith('/media/')){
        const published=[...state.live.projects,...state.live.experience].some(p=>p.image===path)||state.live.profile.cv===path||state.live.certificates.some(c=>c.proof===path)
        requireValue(signed||published||client&&[client.image,client.before,client.after].includes(path),'Not found.',404)
        const f=db.prepare('SELECT * FROM files WHERE id=?').get(path)
        requireValue(f,'Not found.',404)
        if(f.mime==='application/pdf')res.setHeader('Content-Disposition',state.live.profile.cv===path||state.draft.profile.cv===path?'attachment; filename="Portfolio-CV.pdf"':'attachment; filename="Certificate.pdf"')
        return respond(f.body,f.mime)
      }
      if(path==='/api/track'){
        requireValue(client,'This link is invalid, expired or revoked. Ask the project owner for a new link.',404)
        if(post)mark(state,react(client,b))
        const {secret,enabled,related,...record}=client
        const published=state.live.projects.find(x=>x.id===related)
        if(published)record.project={id:published.id,title:published.title}
        const {name,email}=state.live.profile
        return respond({record,owner:{name,email}})
      }
      requireValue(signed,'Please sign in again.',401)
      if(!post&&path==='/api/state')return respond(state)
      if(!post&&path==='/api/version')return respond({version:state.version})
      requireValue(post,'Not found.',404)
      if(path==='/api/upload')return respond(upload(b))
      requireValue(b.version===state.version,'Another change was saved. Refresh the workspace before saving again.',409)
      let message
      if(path==='/api/edit')message=edit(state,b)
      else if(path==='/api/group')message=skillGroup(state,b)
      else if(path==='/api/delete-client'){
        const index=state.clients.findIndex(c=>c.id===b.id)
        requireValue(index>=0,'Tracker not found.',404)
        message='Deleted tracker for '+state.clients.splice(index,1)[0].client
      }else if(path==='/api/publish'){
        requireValue(JSON.stringify(state.draft)!==JSON.stringify(state.live),'No changes to publish.',409)
        state.live=state.draft;state.published++;state.publishes++;message='Published the formal and game portfolios'
      }else if(path==='/api/client')message=updateClient(state,b.item)
      else if(path==='/api/link'){
        const c=state.clients.find(q=>q.id===b.id)
        requireValue(c&&['renew','revoke'].includes(b.action))
        c.enabled=b.action==='renew';c.secret=token();if(c.enabled&&c.expiry<day(0))c.expiry=''
        message=(c.enabled?'Renewed':'Revoked')+' the link for '+c.client
      }else requireValue(false,'Not found.',404)
      for(const c of state.clients){
        if(c.related&&![...state.draft.projects,...state.live.projects].some(p=>p.id===c.related))c.related=''
      }
      mark(state,message)
      return respond(state)
    }
    if(!post&&path==='/'&&req.url==='/?preview'){
      requireValue(signed,'Sign in to preview.',401)
      res.setHeader('Content-Security-Policy',res.getHeader('Content-Security-Policy').replace("frame-ancestors 'none'","frame-ancestors 'self'"))
      const html=readFileSync(join(root,'public/index.html'),'utf8').replace(/<script [^>]*><\/script>/g,'')
      return respond(html,types['.html'])
    }
    const resource=path.replace(/^\/maujadikaya\//,'/admin/')
    const name=resource.endsWith('/')?resource+'index.html':resource
    const file=join(root,'public',name)
    requireValue(!post&&/^\/[a-zA-Z0-9_./-]+$/.test(name)&&!name.includes('..')&&types[extname(file)]&&statSync(file,{throwIfNoEntry:false})?.isFile(),'Not found.',404)
    respond(readFileSync(file),types[extname(file)])
  }catch(error){
    if(!error.status)console.error(error.message)
    if(!apiRequest&&!req.headers.accept?.includes('application/json')){
      const code=error.status||500
      return respond(errorPage(String(code)),types['.html'],code)
    }
    respond({error:error.status?error.message:'The change could not be saved. Try again.'},'application/json',error.status||500)
  }
})
app.listen(port,'127.0.0.1',()=>{
  console.log('Steve portfolio '+origin+'   Admin '+origin+'/maujadikaya/')
  if(process.argv.includes('--open'))spawn('open',[origin+'/maujadikaya/'])
})
