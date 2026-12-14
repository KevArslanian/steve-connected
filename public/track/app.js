'use strict'
const app=$('#app')
const key=location.hash.slice(1)
const phases=['Planning','Design','Building','Review','Launch']
const shortDate=t=>new Date(Date.parse(t)+25200000).toISOString().slice(0,10)
const fullDate=t=>fmt(t,{year:'numeric',month:'short',day:'numeric'})
const linkBar=`<div class="links"><a href="/">Formal portfolio</a><a href="/game/">Play Steve Quest</a></div>`
let project,owner,filter='All',playing,question='',busy=false,urls=[],historyDay=0
const getFeedback=(kind,ref='')=>project.feedback.find(f=>f.kind===kind&&f.ref===ref)?.value
function gate(message=''){
  clearInterval(playing);project=null
  app.innerHTML=`<main class="gate"><div class="panel">${bit}<p class="kicker">steve.dev/track</p><h1>${message?'Link unavailable':'Client tracker'}</h1>
   <p>${e(message||'Paste the private link you received to see project updates and reply to requests.')}</p>
   <form id="join"><label>Private link<input name="key" type="text" required autocomplete="off" placeholder="Paste your tracker link"></label><button class="primary">Open project</button></form>
   ${linkBar}</div></main>`
}
function countdown(){
  if(!$('#counter'))return
  const delta=Math.ceil((Date.parse(project.target+'T00:00:00+07:00')-Date.now())/1000)
  const done=project.progress===100
  if(done||delta<=0){
    $('#counter').innerHTML=`<b>${done?'Launched':project.target===day(0)?'Launch day':'Target date passed'}</b> <span>${fullDate(project.target)}</span>`
    return
  }
  const parts=[Math.floor(delta/86400),Math.floor(delta/3600)%24,Math.floor(delta/60)%60,delta%60]
  $('#counter').innerHTML=parts.map((n,i)=>`<div><b>${String(n).padStart(2,'0')}</b>${['days','hours','min','sec'][i]}</div>`).join('')+'<span>until launch <br>'+fullDate(project.target)+'</span>'
}
function snapshot(v){
  historyDay=+v
  const cut=day(-historyDay)
  const data=project.history.filter(record=>shortDate(record.time)<=cut)
  const progress=historyDay?(data[0]?.progress??0):project.progress
  $('#day').textContent=historyDay?fmt(cut):'Today'
  $('#road').style.setProperty('--pct',progress+'%')
  $('#pct').textContent=progress+'%'
  $('#slider').value=-historyDay
  $('#latest').innerHTML=data.length?`<div class="console-header"><span></span>Latest update · ${fmt(data[0].time)} at ${time(data[0].time)}</div>
  <div class="terminal"><p>$ project log --latest</p><h2>${e(data[0].title)}</h2><p>${e(data[0].detail||data[0].kind)}<i></i></p></div>
  <div class="facts"><div>Updates<b>${data.length}</b></div><div>Progress<b>${progress}%</b></div><div>Last change<b>${fmt(data[0].time)}</b></div></div>`:'<p class="terminal">No updates recorded by this date.</p>'
  const visible=filter==='All'?data:data.filter(row=>row.kind===filter)
  $('#updates').innerHTML=visible.map(row=>{
    const reaction=getFeedback('reaction',row.id)
    return `<article><div class="stamp"><time>${fmt(row.time)} · ${time(row.time)}</time><span class="tag ${row.kind}">${row.kind}</span></div>
     <div><h3>${e(row.title)}</h3>${row.detail?'<p>'+e(row.detail)+'</p>':''}
     <div class="row">${['Helpful','Love it'].map(label=>button('reaction:'+row.id+':'+(reaction===label?'Clear':label),label,reaction===label?'chosen':'')).join('')}${button('ask:'+row.id,'Ask about this','link')}</div></div>
    </article>`
  }).join('')||'<p class="empty">No matching updates for this date.</p>'
  $('#amount').textContent=visible.length
}
function endReplay(){
  clearInterval(playing);playing=null
  if($('#replay'))$('#replay').textContent='Replay 2 weeks'
}
function compare(){
  const c=project
  if(!(c.before&&c.after)&&!(c.sample&&c.title==='Online shop rebuild'&&!c.before&&!c.after))return ''
  const content=c.before?'<img id="before" alt="Previous version"><div id="after"><img alt="Updated version"></div>':
    `<div id="before"><div class="checkout">RUNA <span>Basket (2)</span><hr>Shipping address<p>Street and number</p><p>City</p><p>Postal code</p></div></div>
     <div id="after"><div class="checkout">RUNA <span>Checkout · 1 of 3</span><hr>Delivery address<p>12 Melati</p><b>12 Melati Street, Jakarta</b><p>Use this address</p></div></div>`
  return `<section class="panel"><div class="pair"><h2 class="cap">Before and after</h2><small>Drag to compare</small></div>
   <div class="compare">${content}<span class="old">Before</span><span class="new">Now</span></div><input aria-label="Compare versions" id="divider" type="range" min="0" max="100" value="56"></section>`
}
async function images(){
  for(const url of urls)URL.revokeObjectURL(url)
  urls=[]

  const active=project
  for(const [name,selector] of [['image','#client-cover'],['before','#before'],['after','#after img']]){
    if(!active[name]||!$(selector))continue
    const res=await fetch(project[name],{headers:{Authorization:'Bearer '+key}})
    if(!res.ok)throw Error('Preview unavailable')
    const blob=await res.blob()
    if(project!==active)return
    const url=URL.createObjectURL(blob)
    urls.push(url);$(selector).src=url
  }
}
function clientActions(){
  const count=project.tasks.filter(t=>!t.done).length
  return `<section class="panel requests"><div class="pair"><h2 class="cap">Needs your input</h2><small>${count} open</small></div>
    ${project.tasks.map(t=>`<label class="row"><input data-task="${t.id}" type="checkbox" ${t.done?'checked':''}><span>${e(t.name)}</span></label>`).join('')||'<p class="empty">No requests right now.</p>'}</section>
    <section class="panel"><div class="pair"><h2 class="cap">Milestones</h2><small>${project.milestones.filter(m=>m.progress===100).length} / ${project.milestones.length} done</small></div>
    ${project.milestones.map(m=>`<div class="milestone"><div class="pair"><span>${e(m.name)}</span><b>${m.progress===100?'Done':m.progress+'%'}</b></div>
      <progress max="100" aria-label="${e(m.name)} progress" value="${m.progress}"></progress></div>`).join('')||'<p class="empty">No milestones yet.</p>'}</section>`
}
function feedback(){
  const prefs=getFeedback('preference'),mood=getFeedback('mood')
  return `<section class="panel"><h2 class="cap">How’s it going?</h2><div class="row">
   ${['Happy','Unsure','Concerned'].map(v=>button('mood:'+v,v,mood===v?'chosen':'')).join('')}</div></section>
   <section class="panel"><h2 class="cap">Update preference</h2><div class="row">${['Every update','Daily digest','Friday recap','Only when needed'].map(v=>button('preference:'+v,v,prefs===v?'chosen':'')).join('')}</div><small>Shared with ${e(owner.name)}. No automated emails are sent.</small></section>
   <section class="panel" id="message"><h2 class="cap">Message ${e(owner.name)}</h2>
    <form id="note"><label><span id="context">Message about this project</span><textarea required maxlength="900" name="message" placeholder="Write a question or leave feedback"></textarea></label>
     <div class="pair"><button class="primary">Send to admin</button>${button('cancel','Clear','link')}</div>
    </form><div id="sent">${project.feedback.filter(f=>f.kind==='message').slice(0,3).map(f=>`<p><small>${fmt(f.time)} ${time(f.time)} · ${e(f.subject||'Sent to admin')}</small><br>${e(f.value)}</p>`).join('')}</div></section>`
}
function rhythm(){
  const counts=Array.from({length:14},(_,i)=>project.history.filter(row=>shortDate(row.time)===day(i-13)).length)
  const max=Math.max(...counts,1)
  return `<section class="panel"><div class="pair"><h2 class="cap">Work rhythm</h2><small>${counts.reduce((a,b)=>a+b,0)} updates</small></div>
    <div class="bars">${counts.map((n,i)=>`<div title="${fmt(day(i-13))} · ${n} updates" style="height:${100*n/max}%"></div>`).join('')}</div><div class="pair"><small>14 days</small><small>Today</small></div></section>`
}
function show(){
  const c=project
  const status=c.progress===100?'Launched':c.tasks.some(t=>!t.done)?'Input requested':c.target<day(0)?'Past target':'In progress'
  const text=$('#note textarea')?.value||''
  app.innerHTML=`<div class="sky">
    <header><div class="wrap pair"><div class="row">${brand}<span class="path">/TRACK</span><span class="private">${c.sample?'Example · ':''}Private link</span></div>
    <div class="row"><span id="sync">Updated ${fmt(c.updated)} · ${time(c.updated)}</span><a class="btn" href="#message" data-action="message">Message ${e(owner.name)}</a></div></div></header>
    <div class="wrap hero">
     <div class="intro">
      <section>${c.sample?'<small class="sample">Example project</small>':''}<p>Hi ${e(c.client)}, here’s your project update.</p><h1>${e(c.title)}</h1>
       <div class="row phase"><strong>${status}</strong>${c.phase} · Started ${fullDate(c.started)}</div><div id="counter"></div></section>
      <aside><div class="bubble"><h2 class="cap">Bit’s weekly recap</h2><p>${e(c.recap)}</p></div>${bit}</aside>
     </div>
     <div id="road"><div class="steps">${phases.map((name,i)=>`<span class="${phases.indexOf(c.phase)>=i?'active':''}">${name}</span>`).join('')}</div>
       <div class="line"><i></i><span class="walker">${bit}<small id="pct"></small></span></div>
     </div>
     <div class="machine"><label for="slider">Time machine</label><input type="range" min="-13" max="0" value="0" step="1" id="slider"><span id="day"></span><button id="replay" data-action="replay">Replay 2 weeks</button></div>
    </div></div>
    <main class="wrap columns"><div class="col">
     ${c.image?'<img id="client-cover" alt="Project cover">':''}
     <section id="latest"></section>
     ${c.project?'<section class="panel connected"><h2 class="cap">Related project</h2><h3>'+e(c.project.title)+'</h3><div class="row"><a class="btn" href="/?project='+c.project.id+'">Formal portfolio</a><a class="btn" href="/game/?project='+c.project.id+'">Game portfolio</a></div></section>':''}
     ${c.preview?'<a class="btn primary" target="_blank" rel="noreferrer" href="'+e(c.preview)+'">Open project preview</a>':''}
     ${compare()}
     <section class="panel changes"><div class="pair"><h2 class="cap">What changed · <span id="amount"></span></h2><div class="row">${['All','Feature','Fix','Design','Milestone','Note'].map(f=>button('filter:'+f,f,filter===f?'chosen':'')).join('')}</div></div><div id="updates"></div></section>
    </div><aside class="col">${clientActions()+rhythm()+feedback()}</aside></main>
    <footer class="wrap pair">${linkBar}<span class="muted">Private client area · Times in Jakarta</span></footer>`
  countdown();snapshot(historyDay)
  if(text)$('#note textarea').value=text
  if(question)setContext(question)
  images().catch(()=>notice('A project image could not be loaded.',true))
}
function setContext(id){
  question=id
  const post=project.history.find(p=>p.id===id)
  $('#context').textContent=post?'About '+post.title:'Message about this project'
}
async function update(data){
  if(busy)return
  busy=true
  try{
    const result=await api('track',data,key)
    if(!data&&project&&project.updated===result.record.updated&&owner.name===result.owner.name&&JSON.stringify(project.project)===JSON.stringify(result.record.project)){$('#sync').textContent='Updated '+fmt(project.updated)+' · '+time(project.updated);return}
    if(!data&&$('#note textarea')?.value)return
    project=result.record;owner=result.owner
    if(data?.kind==='message'){question='';$('#note textarea').value=''}
    show()
    if(data)notice(data.kind==='message'?'Message delivered to admin.':'Response saved.')
  }catch(error){
    if(error.status===404)gate(error.message)
    else if(!project)gate('Could not reach the tracker. Check your connection and reload.')
    else{if($('#sync'))$('#sync').textContent='Connection interrupted';notice('Could not sync. Try again.',true);if(data?.kind==='request')show()}
  }finally{busy=false}
}
app.onclick=ev=>{
  const el=ev.target.closest('[data-action]')
  if(!el)return
  ev.preventDefault()
  const [action,id,value]=el.dataset.action.split(':')
  if(action==='filter'){
    filter=id;document.querySelectorAll('[data-action^="filter:"]').forEach(b=>b.classList.toggle('chosen',b===el))
    snapshot(historyDay)
  }else if(action==='replay'){
    if(playing){endReplay();return}
    snapshot(13);el.textContent='Pause replay'
    playing=setInterval(()=>{snapshot(historyDay-1);if(!historyDay)endReplay()},600)
  }else if(action==='message'||action==='ask'){
    setContext(id||'');$('#message').scrollIntoView({block:'center'});$('#note textarea').focus({preventScroll:true})
  }else if(action==='cancel'){
    setContext('');$('#note textarea').value=''
  }else if(action==='reaction')update({kind:action,ref:id,value})
  else update({kind:action,value:id})
}
app.oninput=ev=>{
  const el=ev.target
  if(el.id==='slider'){endReplay();snapshot(-el.value)}
  if(el.id==='divider')$('.compare').style.setProperty('--split',el.value+'%')
  if(el.dataset.task)update({kind:'request',ref:el.dataset.task,value:el.checked?'done':'open'})
}
app.onsubmit=ev=>{
  ev.preventDefault()
  const data=new FormData(ev.target)
  if(ev.target.id==='join'){
    const val=data.get('key').trim().split('#').at(-1)
    if(!/^[a-zA-Z0-9_-]{32}$/.test(val)){notice('Paste the complete private link.',true);return}
    location.hash=val
    location.reload()
  }else if(data.get('message').trim())update({kind:'message',ref:question,value:data.get('message').trim()})
  else notice('Please enter a message.',true)
}
if(key)update();else gate()
addEventListener('hashchange',()=>location.reload())
addEventListener('focus',()=>{if(project)update()})
setInterval(()=>{if(project&&!document.hidden&&!playing)update()},5000)
setInterval(countdown,1000)
