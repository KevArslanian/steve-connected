'use strict'
const app=$('#app')
const nav={overview:'Overview',projects:'Projects',certificates:'Certificates',experience:'Experience',skills:'Skills',clients:'Freelance tracker',profile:'Profile & settings'}
const sections=Object.keys(nav)
const nouns={projects:'project',certificates:'certificate',experience:'experience',skills:'skill',clients:'client project'}
const icons=['M3 10 12 3l9 7v11h-6v-7H9v7H3z','M2 6h7l2 2h11v12H2z','M8 14 7 22l5-3 5 3-1-8M12 2a7 7 0 1 0 .01 0','M2 7h20v14H2zM9 7V3h6v4M2 12h20M12 12v3','M8 6l-6 6 6 6m8-12 6 6-6 6M14 3l-4 18','M5 4v11q0 5 5 5h4M5 12h9q5 0 5-5V4M3 2h4v4H3zM17 2h4v4h-4zM14 18h4v4h-4z','M12 2a4 4 0 1 0 .01 0M4 21v-3a8 6 0 1 1 16 0v3z']
const icon=i=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[i]+'"/></svg>'
const path=()=>location.hash.slice(1).split('/')
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const access=c=>!c.enabled?'Revoked':c.expiry&&c.expiry<day(0)?'Expired':'Active'
const urlFor=c=>location.origin+'/track/#'+c.secret
const clientLink=c=>access(c)==='Active'?`<a class="btn" href="${urlFor(c)}" target="_blank" rel="noreferrer">View tracker</a>${button('copy:'+c.id,'Copy link')}`:''
let state,setup=false,stale=false
function go(hash){
  if(location.hash==='#'+hash)render()
  else location.hash=hash
}
function login(){
  state=null
  app.innerHTML=`<main class="auth">
   <aside>${brand}<div><p class="bubble">${setup?'Welcome, Steve. Set up your workspace.':'Welcome back! Ready to publish?'}</p><span id="bit-home"></span></div><a class="errors-link" href="/errors/" target="_blank" rel="noreferrer">Preview error pages</a></aside>
   <div class="signin"><form id="login" class="panel">
    <div><div class="kicker">$ sudo ${setup?'setup':'login'}_</div><h1>${setup?'Create owner account':'Welcome back'}</h1>
    <p>${setup?'Choose the sign-in details for this local workspace. Your login email stays private.':'Sign in to manage both portfolios and client projects.'}</p></div>
    <label>Email<input type="email" name="email" maxlength="160" required autocomplete="username" placeholder="you@example.com"></label>
    <label>Password<span class="password"><input name="password" type="password" required minlength="12" maxlength="160" autocomplete="${setup?'new':'current'}-password" placeholder="12+ characters">${button('show','Show','link')}</span></label>
    <button class="primary">${setup?'Create account':'Sign in'}</button>
    <a class="link" href="/">Return to portfolio</a>
   </form></div></main>`
  Bit.mount('hello')
  const password=$('[name=password]')
  password.onfocus=()=>Bit.react('password')
  password.oninput=()=>{if($('#bit').dataset.mood!=='password')Bit.react('password')}
  password.onblur=()=>Bit.react('hello')
}
async function load(){
  const status=await api('account')
  setup=status.setup
  if(!status.signed){login();return}
  state=await api('state');stale=false;render()
}
function changes(section){
  if(section==='skillGroups')return Number(!same(state.draft.skillGroups,state.live.skillGroups))
  if(section==='profile')return Number(!same(state.draft.profile,state.live.profile))
  const before=state.live[section],after=state.draft[section]
  return before.filter(a=>!after.some(b=>same(a,b))).length+after.filter(a=>!before.some(b=>a.id===b.id)).length
}
const pending=()=>Object.keys(state.live).reduce((count,k)=>count+changes(k),0)
function summary(){
  const {draft:d,live,clients,publishes}=state
  const goals=[
    ['Three projects',d.projects.length>=3,'projects'],['Project covers',d.projects.length&&d.projects.every(p=>p.image),'projects'],
    ['Six skills',d.skills.length>=6,'skills'],['Work history',d.experience.length>0,'experience'],
    ['Credential links',d.certificates.length&&d.certificates.every(c=>c.url),'certificates'],
    ['Contact ready',!d.profile.email.endsWith('@example.com'),'profile'],['First publish',publishes>0,'overview'],['Up to date',pending()===0,'overview']
  ]
  const score=goals.filter(g=>g[1]).length
  const fixes=[]
  for(const x of d.projects)if(!x.image)fixes.push(['Add a cover for '+x.title,'projects/'+x.id])
  for(const x of d.certificates)if(!x.url)fixes.push(['Add a verification link for '+x.title,'certificates/'+x.id])
  if(!goals[5][1])fixes.push(['Replace the sample email address','profile'])
  if(!goals[0][1])fixes.push(['Add a project','projects/new'])
  if(!goals[2][1])fixes.push(['Add another skill','skills/new'])
  if(!goals[3][1])fixes.push(['Add a work experience','experience/new'])
  if(pending())fixes.unshift(['Review pending changes','publish'])
  const cards=['projects','certificates','skills','clients'].map(k=>{
    const count=k==='clients'?clients.length:d[k].length
    const detail=k==='clients'?clients.filter(c=>access(c)==='Active').length+' active links':live[k].length+' live · '+changes(k)+' pending'
    return `<a class="stat panel" href="#${k}"><div class="cap">${k==='clients'?'Client projects':nav[k]}${icon(sections.indexOf(k))}</div><strong>${count}</strong><small>${detail}</small></a>`
  }).join('')
  const hour=new Date().getHours()
  return `<div class="pair heading"><div><div class="kicker">$ whoami</div><h1>Good ${hour<12?'morning':hour<18?'afternoon':'evening'}, ${e(d.profile.name)}</h1></div>
  <div class="row quick">${sections.slice(1,5).map(k=>'<a class="btn" href="#'+k+'/new">+ '+nouns[k]+'</a>').join('')}</div></div>
  <section class="stats"><div class="stat panel score"><div class="cap">Recruiter readiness · ${score}/8</div><strong>${Math.round(score/8*100)}%</strong><progress value="${score}" max="8" aria-label="Readiness"></progress></div>${cards}</section>
  <section class="panel heat"><div class="pair"><h2 class="cap">GitHub contributions · 2026</h2><small>Sample activity</small></div>
  <figure><div class="calendar" role="img"></div>
  <figcaption><span id="day-info"></span><span class="key">Less <i></i><i></i><i></i><i></i><i></i> More</span></figcaption></figure></section>
  <div class="overview"><div>
  <section class="panel board"><div class="pair"><h2 class="cap">Quest board</h2><small>Select a task to edit</small></div>
  ${fixes.slice(0,5).map(([title,url])=>'<a href="#'+url+'"><span>[ ]</span>'+e(title)+'</a>').join('')||'<p class="empty">No changes needed.</p>'}</section>
  <section class="panel"><h2 class="cap">Achievements · ${score}/8</h2><div class="badges">${goals.map(([title,ok,url])=>'<a href="#'+url+'"><span class="'+(ok?'on':'')+'">'+(ok?'✓':'?')+'</span>'+title+'</a>').join('')}</div></section></div>
  <section class="panel feed"><div class="pair"><h2>$ tail -f activity.log</h2><small>Workspace</small></div>
    ${state.activity.slice(0,9).map(a=>'<p><time>'+time(a.time)+'</time><span>'+e(a.text)+'</span></p>').join('')}
    <p class="prompt">steve@admin:~$</p>
  </section></div>`
}
const labels={name:'Display name',role:'Role',email:'Public contact email',location:'Location',bio:'Introduction',years:'Years building',open:'Open to',now:'Current work',timezone:'Time zone',story:'Career introduction',cv:'CV · PDF',image:'Cover image',title:'Title',summary:'Summary',detail:'Details',problem:'The problem',tags:'Technologies, separated by commas',url:'Public link',company:'Company',date:'Date or period',issuer:'Issuer',group:'Group',level:'Level out of 5',client:'Client name',started:'Start date',target:'Launch date',expiry:'Link expiry',phase:'Phase',progress:'Overall progress (%)',preview:'Preview link',before:'Before image',after:'After image',recap:'Weekly recap',note:'Update title',kind:'Category'}
function field(k,value='',optional=false,caption=labels[k]){
  const opts={group:state.draft.skillGroups,phase:['Planning','Design','Building','Review','Launch'],kind:['Feature','Fix','Design','Milestone','Note']}
  const big=['summary','detail','problem','story','bio','recap'].includes(k)
  const type=['started','target','expiry'].includes(k)?'date':k==='email'?'email':k==='progress'?'number':['url','preview'].includes(k)?'url':'text'
  const attrs=' name="'+k+'" '+(optional?'':'required')
  const item=opts[k]?`<select${attrs}>${choices(opts[k],value)}</select>`:big?`<textarea${attrs} rows="3">${e(value)}</textarea>`:`<input${attrs} type="${type}" value="${e(value)}" ${type==='number'?'min="0" max="100"':type==='url'?'placeholder="https://"':''}>`
  return `<label class="${big?'full':''}">${caption}${optional?' (optional)':''}${item}</label>`
}
function publishView(){
  return `<div class="edit"><a class="link" href="#overview">Back to overview</a><h1>Review changes</h1><p class="lead">Confirm to update both portfolios. Private client projects are never included.</p>
  <div class="panel list">${Object.keys(state.draft).map(k=>{
    if(k==='skillGroups')return changes(k)?'<p class="entry">Skill groups · '+e(state.draft.skillGroups.join(', '))+'</p>':''
    if(k==='profile')return changes(k)?'<p class="entry">Profile & settings · Edited</p>':''
    const all=new Set([...state.draft[k],...state.live[k]].map(i=>i.id))
    return [...all].map(id=>{
      const a=state.draft[k].find(i=>i.id===id),b=state.live[k].find(i=>i.id===id)
      if(same(a,b))return ''
      return `<p class="entry"><span class="identity">${nav[k]} · ${e((a||b).title)}</span><b>${a?b?'Edited':'Added':'Removed'}</b></p>`
    }).join('')
  }).join('')||'<p class="empty">Both portfolios are up to date.</p>'}</div>
  ${pending()?button('publish','Publish both portfolios','primary'):''}</div>`
}
function taskRow(x={},step=false){
  return `<div class="item" data-id="${x.id||''}">
   ${step?'':'<input type="checkbox" aria-label="Request completed" '+(x.done?'checked':'')+'>'}
   <input type="text" aria-label="${step?'Milestone':'Client request'}" placeholder="${step?'Design':'What do you need from the client?'}" required value="${e(x.name)}">
   ${step?'<input type="number" aria-label="Percent complete" min="0" max="100" required value="'+(x.progress||0)+'"> %':''}
   <button type="button" class="delete" aria-label="Remove row" data-action="delete">×</button></div>`
}
function inbox(c){
  return `<div class="panel inbox"><div class="pair"><h2>Client responses</h2><span class="muted">${c.feedback.length} total</span></div>${c.feedback.map(f=>`<div><small>${fmt(f.time)} · ${time(f.time)} · ${e(f.kind)}</small><p>${e(f.value)}</p>${f.subject?'<small>'+e(f.subject)+'</small>':''}</div>`).join('')||'<p class="empty">New messages and approvals will appear here.</p>'}</div>`
}
function clientEditor(id){
  const c=state.clients.find(x=>x.id===id)||{started:day(0),target:day(30),progress:0,phase:'Planning',tasks:[],milestones:[],feedback:[]}
  return `<div class="edit studio client-studio"><a class="link" href="#clients">Back to client projects</a><h1>${e(c.title||'New client project')}</h1>
    <p class="lead">Saving updates this tracker immediately. The project stays separate from both public portfolios.</p>
    <form id="client">
    <div class="columns"><div class="editor-fields">
     <div class="panel"><h2>Project details</h2><div class="fields">${['client','title','phase','progress','started','target','expiry','preview','recap'].map(k=>field(k,c[k],['expiry','preview'].includes(k))).join('')}</div></div>
     <div class="panel"><h2>Portfolio connection</h2><p class="muted">Give this client a shortcut to an existing project in the formal portfolio and game. Nothing from this tracker becomes public.</p>
      <label class="relation">Related project<select name="related"><option value="">No project linked</option>${[...state.draft.projects,...state.live.projects.filter(p=>!state.draft.projects.some(v=>v.id===p.id))].map(p=>'<option value="'+p.id+'" '+(p.id===c.related?'selected':'')+'>'+e(p.title)+(state.live.projects.some(v=>v.id===p.id)?'':' (after publishing)')+'</option>').join('')}</select></label>
     </div>
     <div class="panel"><h2>Milestones</h2><p class="muted">Set the completion percentage for each milestone.</p>
       <div id="milestones">${c.milestones.map(m=>taskRow(m,true)).join('')}</div>${button('step','+ Add milestone')}</div>
     <div class="panel"><h2>Needs client input</h2><p class="muted">Checked requests have been resolved. Clients can also update these.</p>
       <div id="requests">${c.tasks.map(t=>taskRow(t)).join('')}</div>${button('task','+ Add request')}</div>
     <div class="panel"><h2>Before and after</h2><p class="muted">Add two screenshots for the interactive comparison. Only the tracker can display these images.</p><div class="fields">${fileField('before',c.before)}${fileField('after',c.after)}</div></div>
     <div class="panel"><h2>Post an update</h2><div class="fields">${field('note','',true)}${field('kind','Feature')}${field('detail','',true)}</div></div>
    </div><aside>
      <section class="panel">${fileField('image',c.image)}<div id="preview-line"></div></section>
      ${c.id?`<div class="panel access">
      <div class="pair"><h2>Private link</h2><span class="status ${access(c)==='Active'?'ok':''}">${access(c)}</span></div>
      <p class="muted">Local links only open on this computer. Replacing a link disables the old one.</p>
      <div class="row">${clientLink(c)}${button('renew','Replace link')}${c.enabled?button('revoke','Revoke','warning'):''}</div></div>${inbox(c)}`:''}
    </aside></div>
    <div class="save pair"><div class="row"><button class="primary">${c.id?'Save tracker':'Create private tracker'}</button><a class="btn" href="#clients">Cancel</a></div>${c.id?button('remove','Delete tracker','warning'):''}</div>
    </form></div>`
}
function render(){
  if(!state)return
  const [section,id]=path()
  const k=section==='publish'||Object.hasOwn(nav,section)?section:'overview',d=state.draft,change=pending()
  const exp=state.publishes*40+Object.keys(state.live).slice(1).reduce((n,key)=>n+state.live[key].length*10,0)
  const body=k==='overview'?summary():k==='publish'?publishView():k==='profile'?editor(k):!id?(k==='certificates'?certificates():library(k)):k==='clients'?clientEditor(id):editor(k,id)
  if($('#proof-input')?.dataset.blob)URL.revokeObjectURL($('#proof-input').dataset.blob)
  document.querySelectorAll('.picture img[src^="blob:"]').forEach(img=>URL.revokeObjectURL(img.src))
  app.innerHTML=`<div class="layout">
    <aside class="sidebar"><div>${brand}<div class="mono">~/workspace</div></div>
    <label class="search"><span>&gt;</span><input id="cmd" aria-label="Find a section" placeholder="Run a command…" autocomplete="off"><kbd>/</kbd></label>
    <nav>${sections.map((s,i)=>`<a href="#${s}" ${k===s?'aria-current="page"':''}>${icon(i)}${nav[s]}<span>${s==='clients'?state.clients.length:Array.isArray(d[s])?d[s].length:''}</span><kbd>${i+1}</kbd></a>`).join('')}</nav>
    <div class="side-bottom"><div class="bubble">Press / to find a section, or N for a new entry.</div><div class="cat"><span id="bit-home"></span><span>Bit · <a href="/errors/" target="_blank" rel="noreferrer">Error pages</a></span></div>
    <a href="/" target="_blank" rel="noreferrer">View live site</a><a href="/game/" target="_blank" rel="noreferrer">Play the game</a></div>
    <div class="owner"><a class="small-game" href="/game/" target="_blank" rel="noreferrer">Play</a><b>${e(d.profile.name.slice(0,1))}</b><div>${e(d.profile.name)}<small>Owner</small></div>${button('logout','Sign out')}</div></aside>
    <div class="workspace"><header><div class="pair"><span class="trail">$ workspace/<b>${k}</b></span><span class="xp">Lv ${Math.floor(exp/100)+1}</span><progress max="100" value="${exp%100}" aria-label="Experience"></progress><small>${exp} xp</small></div>
    <div class="row">${change?'<a href="#publish" class="status">'+change+' unpublished</a>':'<span class="synced">Up to date</span>'}<a class="btn primary" href="#publish">Publish to site</a></div></header>
     <div id="stale" hidden>New changes are available. ${button('refresh','Reload workspace')}</div>
     <main>${body}</main><footer><b>Normal</b><span>${k}</span><span>/ commands · N new · 1–7 sections · Esc back</span><span>utf-8 · main</span></footer>
    </div></div>`
  Bit.mount('idle',true)
  if(k==='overview')drawCalendar()
  attachEditor()
  if($('#cert-list'))selectCertificate()
  const active=$('nav [aria-current]')
  if(active)active.parentElement.scrollLeft=active.offsetLeft-active.parentElement.offsetLeft-10
  window.scrollTo(0,0)
}
async function uploadFields(form,keys,item,original){
  for(const key of keys){
    const file=form.elements[key].files[0]
    item[key]=form.elements['clear-'+key]?.value?'':original?.[key]||''
    if(!file)continue
    if(file.size>5242880)throw Error('Files can be up to 5 MB.')
    const contents=await new Promise((resolve,reject)=>{
      const reader=new FileReader()
      reader.onload=()=>resolve(reader.result.split(',')[1]);reader.onerror=reject;reader.readAsDataURL(file)
    })
    item[key]=(await api('upload',{type:file.type,content:contents})).id
  }
}
function handleError(error){
  if(error.status===401&&state){login();Bit.react('401')}
  else if($('#login'))Bit.react('wrong',3000)
  if(error.status===409&&$('#stale'))$('#stale').hidden=false
  notice(error.message||'The workspace could not be reached.',true)
}
async function mutate(action,params,hash,text){
  state=await api(action,{...params,version:state.version})
  stale=false
  go(hash||'clients/'+state.clients[0].id);notice(text)
}
app.onsubmit=async ev=>{
  ev.preventDefault()
  const form=ev.target,submit=ev.submitter
  if(submit)submit.disabled=true
  try{
    const data=Object.fromEntries(new FormData(form)), [section,id]=path()
    if(form.id==='login'){
      await api(setup?'setup':'login',data)
      $('#notice').hidden=true
      await load()
      Bit.react('happy',2200)
      return
    }
    if(form.id==='client'){
      data.id=id==='new'?'':id
      const client=state.clients.find(c=>c.id===id)
      await uploadFields(form,['image','before','after'],data,client)
      data.milestones=[...form.querySelectorAll('#milestones .item')].map(row=>({name:row.querySelector('[type=text]').value,progress:row.querySelector('[type=number]').value}))
      data.tasks=[...form.querySelectorAll('#requests .item')].map(row=>({id:row.dataset.id,name:row.querySelector('[type=text]').value,done:row.querySelector('input').checked}))
      await mutate('client',{item:data},data.id?'clients/'+id:null,'Private tracker saved.')
      return
    }
    const original=section==='profile'?state.draft.profile:state.draft[section].find(i=>i.id===id)
    data.id=original?.id
    if(section==='certificates')await uploadFields(form,['proof'],data,original)
    if(['projects','experience','profile'].includes(section))await uploadFields(form,[section==='profile'?'cv':'image'],data,original)
    await mutate('edit',{section,item:data},section==='profile'?'overview':section,'Draft saved. Publish to update both portfolios.')
  }catch(error){handleError(error)}
  finally{if(submit)submit.disabled=false}
}
app.onclick=async ev=>{
  const target=ev.target.closest('[data-action]')
  if(!target)return
  const [action,ref]=target.dataset.action.split(':'),[section,id]=path()
  try{
    if(action==='certificate'){selectCertificate(ref);return}
    if(action==='remove-proof'){setProof(true);return}
    if(action==='group'){editGroup(ref);return}
    if(action==='preview'){previewSection=+ref;refreshPreview();return}
    if(action==='clear-image'){pictureChanged(target.closest('.picture').querySelector('input'),true);return}
    if(action==='show'){
      const password=$('[name=password]');password.type=password.type==='password'?'text':'password';target.textContent=password.type==='password'?'Show':'Hide'
    }else if(action==='logout'){
      await api('logout',{});setup=false;history.replaceState(null,'',location.pathname);login()
    }else if(action==='publish'){
      await mutate('publish',{},'overview','Published to both portfolios.')
    }else if(action==='refresh'){
      if(confirm('Reload saved data? Unsaved edits in this form will be lost.'))await load()
    }else if(action==='remove'){
      const key=ref||id,client=section==='clients'
      const item=(client?state.clients:state.draft[section]).find(x=>x.id===key)
      const warning=client?'Delete the private tracker for “'+item.title+'”? Its link will stop working immediately and its history, requests and messages will be removed. This cannot be undone.':'Delete “'+item.title+'” from the draft? Both public portfolios will stay unchanged until you publish.'
      if(confirm(warning)){
        if(client)await mutate('delete-client',{id:key},'clients','Tracker deleted. Its link is disabled.')
        else await mutate('edit',{section,item:{id:key},remove:true},section,'Removed from the draft.')
      }
    }else if(action==='task'||action==='step'){
      const container=$(action==='step'?'#milestones':'#requests')
      container.insertAdjacentHTML('beforeend',taskRow({},action==='step'))
      container.lastElementChild.querySelector('[type=text]').focus()
    }else if(action==='delete')target.closest('.item').remove()
    else if(action==='copy'){
      const link=urlFor(state.clients.find(c=>c.id===ref))
      try{await navigator.clipboard.writeText(link);notice('Private link copied.')}catch{prompt('Copy this private link',link)}
    }else if(['revoke','renew'].includes(action)){
      if(confirm('The current link will stop working. Save any edits before continuing. Proceed?'))await mutate('link',{action,id},'clients/'+id,action==='renew'?'New link ready.':'Link revoked.')
    }
  }catch(error){handleError(error)}
}
$('#group-box').onclick=ev=>{
  const a=ev.target.dataset.action
  if(a==='dismiss')$('#group-box').close()
  if(a==='drop-group'&&confirm('Delete this empty group from the draft?')){
    $('#group-form').dataset.remove='true'
    $('#group-form').requestSubmit()
  }
}
app.onchange=ev=>{
  if(ev.target.name==='proof')setProof(false)
  if(ev.target.matches('.picture input[type=file]'))pictureChanged(ev.target,false)
  if(ev.target.id==='device')refreshPreview()
}
app.oninput=ev=>{
  if(['find','filter'].includes(ev.target.id)){filterList();if($('#cert-list'))selectCertificate();return}
  if(ev.target.closest('#edit,#client'))refreshPreview()
  if(ev.target.id!=='cmd')return
  const q=ev.target.value.trim().toLowerCase()
  document.querySelectorAll('.sidebar nav a').forEach(a=>a.hidden=!a.textContent.toLowerCase().includes(q))
}
document.addEventListener('keydown',ev=>{
  if(!state||$('#group-box').open)return
  const [k,id]=path()
  if(ev.target.id==='cmd'&&ev.key==='Enter'){
    const match=$('.sidebar nav a:not([hidden])')
    if(match)match.click();else notice('No section matches.',true)
    return
  }
  if(ev.key==='Escape'){
    if(ev.target.id==='cmd'){ev.target.value='';ev.target.dispatchEvent(new Event('input',{bubbles:true}));ev.target.blur()}
    else if(id)go(k);else if(k!=='overview')go('overview')
    return
  }
  if(ev.target.matches('input,textarea,select'))return
  if(ev.key==='/'||(ev.metaKey||ev.ctrlKey)&&ev.key.toLowerCase()==='k'){ev.preventDefault();$('#cmd').focus()}
  else if(!ev.ctrlKey&&!ev.metaKey&&!ev.altKey){
    if(/^[1-7]$/.test(ev.key))go(sections[+ev.key-1])
    if(ev.key==='n')go((nouns[k]?k:'projects')+'/new')
  }
})
addEventListener('hashchange',()=>{if(stale)load().catch(handleError);else render()})
async function sync(){
  if(!state||document.hidden)return
  try{
    const v=await api('version')
    if(!state||v.version===state.version||stale===v.version)return
    if($('#client')||$('#edit')||$('#group-box').open||path()[0]==='publish'){
      stale=v.version;$('#stale').hidden=false
      if($('#client')){
        const fresh=await api('state'),c=fresh.clients.find(x=>x.id===path()[1])
        if(c&&$('.inbox'))$('.inbox').outerHTML=inbox(c)
      }
    }else if(!$('#cmd')?.value)await load()
  }catch(error){handleError(error)}
}
setInterval(sync,5000)
addEventListener('focus',sync)
load().catch(handleError)
