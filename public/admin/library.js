'use strict'
const levelNames=['Learning','Familiar','Working','Advanced','Expert']
function bars(n){
  return '<span class="bars" aria-hidden="true">'+levelNames.map((_,i)=>'<i class="'+(i<n?'filled':'')+'"></i>').join('')+'</span>'
}
const badge=(k,x)=>{
  const label=k==='clients'?access(x):state.live[k].some(y=>same(y,x))?'Published':'Draft'
  return `<span class="status ${['Published','Active'].includes(label)?'ok':''}">${label}</span>`
}
const removeBtn=(k,x)=>`<button type="button" class="trash" data-action="remove:${x.id}" aria-label="Delete ${e(x.title)}" title="Delete ${nouns[k]}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M5 6l1 15h12l1-15M9 6V3h6v3M10 10v7m4-7v7"/></svg></button>`
const cover=x=>x.image?`<img src="${e(x.image)}" alt="">`:`<span class="initial" aria-hidden="true">${e((x.company||x.client||x.title||'').slice(0,2).toUpperCase())}</span>`
function groupBlock(name,i,items){
  return `<section class="skill-block panel" data-block>
    <div class="pair"><h2>${e(name)} <small>${items.length}</small></h2><div class="row">${button('group:'+i,'Edit group','link')}<a class="btn" href="#skills/new/${i}">+ Add skill</a></div></div>
    ${items.map(s=>`<div class="skill-line" data-filter="${e(s.title+' '+name)}" data-state="${i}">
      <a href="#skills/${s.id}">${e(s.title)}</a>${badge('skills',s)}
      <div class="rating">${bars(s.level)}<span>${s.level}/5 · ${levelNames[s.level-1]}</span></div>
      <div class="row"><a class="btn" href="#skills/${s.id}">Edit</a>${removeBtn('skills',s)}</div></div>`).join('')||`<p class="empty" data-filter="${e(name)}" data-state="${i}">This group will appear in both portfolios once it has a published skill.</p>`}
  </section>`
}
function library(k){
  const client=k==='clients',skills=k==='skills',job=k==='experience'
  const items=client?state.clients:state.draft[k],groups=state.draft.skillGroups
  const filters=skills?groups:client?['Active','Expired','Revoked']:['Published','Draft']
  const lead={projects:'Manage the work shown in both portfolios.',experience:'Keep your roles, responsibilities and work samples together.',skills:'Organize your skills by group. Each level is a self-assessment.',clients:'Track delivery dates, client requests and access to each private tracker.'}
  const heading=`<div class="pair heading"><div><h1>${nav[k]}</h1><p class="muted">${lead[k]}</p></div>
    <div class="row">${skills?button('group','+ Add group'):''}<a class="primary btn" href="#${k}/new">+ Add ${nouns[k]}</a></div></div>
    <div class="library-tools">
      <input type="search" id="find" aria-label="Search ${nav[k]}" placeholder="${client?'Search by client or project':job?'Search by company, role or technology':skills?'Search skills and groups':'Search projects and technologies'}">
      <select id="filter" aria-label="Filter ${nav[k]}"><option value="">${skills?'All groups':client?'All access levels':'All statuses'}</option>
      ${filters.map((v,i)=>`<option value="${skills?i:v}">${e(v)}</option>`).join('')}</select>
      <output id="matches">${items.length} ${skills?'skills':client?'trackers':job?'roles':'projects'}</output>
    </div>`
  const entries=skills?groups.map((name,i)=>groupBlock(name,i,items.filter(x=>x.group===name))).join(''):items.map(x=>{
    const edit='#'+k+'/'+x.id
    const live=!client&&state.live[k].some(y=>y.id===x.id)
    const status=client?access(x):state.live[k].some(y=>same(y,x))?'Published':'Draft'
    const count=client&&x.tasks.filter(t=>!t.done).length
    const context=job?x.date:client?x.client:x.tags
    const title=job?x.company:x.title
    return `<article class="record panel ${k}" data-state="${status}" data-filter="${e([title,x.title,context,x.tags,x.location,x.phase].join(' '))}">
      ${x.image?`<a href="${edit}" class="cover" aria-label="Open ${e(title)}">${cover(x)}</a>`:`<div class="cover">${cover(x)}</div>`}
      <div class="record-copy">
        <div class="pair"><h2><a href="${edit}">${e(title)}</a></h2>${badge(k,x)}</div>
        ${client?`<p>${e(x.client)} · ${e(x.phase)} · ${fmt(x.target,{day:'numeric',month:'short',year:'numeric'})}</p>
          <div class="delivery"><progress aria-label="Progress" value="${x.progress}" max="100"></progress><b>${x.progress}%</b></div>
          <small>${count} open request${count===1?'':'s'} · ${x.feedback.length} responses${x.sample?' · Example':''}</small>`:
          `${job?`<p>${e(x.title)} · ${e(x.date)} · ${e(x.location)}</p>`:''}<p class="synopsis">${e(job?x.detail.split('\n')[0]:x.summary)}</p>
          <div class="tokens">${x.tags.split(',').filter(t=>t.trim()).map(t=>'<span>'+e(t.trim())+'</span>').join('')}</div>`}
        <div class="pair controls"><div class="row">${client?clientLink(x):live?`<a class="link" target="_blank" rel="noreferrer" href="/${job?'#experience':'?project='+x.id}">Formal</a><a class="link" target="_blank" rel="noreferrer" href="/game/?${job?'section=experience':'project='+x.id}">Game</a>`:''}</div>
         <div class="row"><a class="btn dark" href="${edit}">${client?'Manage':'Edit'}</a>${removeBtn(k,x)}</div></div>
      </div>
    </article>`
  }).join('')
  return `<div class="library">${heading}<div class="records">${entries}</div>
    <p class="empty" id="no-match" ${entries?'hidden':''}>${entries?'No matches. Try a different search or filter.':'No entries yet. Use the add button above to begin.'}</p></div>`
}
function filterList(){
  const query=$('#find').value.trim().toLowerCase(),filter=$('#filter').value
  let count=0
  for(const el of document.querySelectorAll('[data-filter]')){
    el.hidden=!el.dataset.filter.toLowerCase().includes(query)||Boolean(filter&&!el.dataset.state.split(' ').includes(filter))
    if(!el.hidden&&!el.matches('.empty'))count++
  }
  for(const part of document.querySelectorAll('[data-block]'))part.hidden=!part.querySelector('[data-filter]:not([hidden])')
  $('#matches').textContent=count+' '+(count===1?'result':'results')
  $('#no-match').hidden=!!$('[data-filter]:not([hidden])')
}
function editGroup(index){
  const groups=state.draft.skillGroups, name=groups[index]||''
  const used=state.draft.skills.filter(x=>x.group===name).length
  const dlg=$('#group-box')
  dlg.innerHTML=`<form id="group-form"><h2 id="group-heading">${name?'Edit group':'Add group'}</h2>
    <label>Group name<input name="name" required maxlength="38" value="${e(name)}" placeholder="e.g. Cloud & infrastructure" autofocus></label>
    <p class="muted">${used?'Renaming this group moves all '+used+' skills with it. Move the skills to another group before deleting it.':'Empty groups are only visible in admin.'}</p>
    <div class="error" hidden role="alert"></div>
    <div class="pair">${name&&!used?button('drop-group','Delete group','warning'):''}<div class="row">${button('dismiss','Cancel')}<button class="primary">Save group</button></div></div></form>`
  dlg.showModal()
  $('#group-form').onsubmit=async ev=>{
    ev.preventDefault()
    const value=ev.target.elements.name.value.trim()
    try{
      state=await api('group',{name:value,previous:name,remove:!!ev.target.dataset.remove,version:state.version})
      dlg.close()
      if($('#edit [name=group]')){
        $('#edit [name=group]').innerHTML=choices(state.draft.skillGroups,value)
        refreshPreview()
        $('.workspace header .row').innerHTML=`<a href="#publish" class="status">${pending()} unpublished</a><a href="#publish" class="btn primary">Publish to site</a>`
      }else render()
      notice('Group changes saved to draft.')
    }catch(err){$('#group-form .error').hidden=false;$('#group-form .error').textContent=err.message}
  }
}
