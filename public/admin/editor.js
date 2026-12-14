'use strict'
function fileField(key,v){
  if(key==='cv')return `<div class="upload"><label>CV · PDF <small>Up to 5 MB</small><input name="cv" type="file" accept="application/pdf"></label><a href="${e(v)}" class="link" download>Download current CV</a></div>`
  return `<div class="upload picture"><strong>${labels[key]}</strong>
    <label class="drop"><input name="${key}" type="file" accept="image/png,image/jpeg,image/webp" aria-label="${labels[key]}">
    <img alt="" ${v?'src="'+e(v)+'"':'hidden'}><span>${v?'Replace image':'Choose or drop an image'}</span></label>
    <div class="pair"><small>PNG, JPG or WebP · Up to 5 MB</small><button type="button" class="link" data-action="clear-image" ${v?'':'hidden'}>Remove image</button></div>
    <input type="hidden" name="clear-${key}"></div>`
}
function pictureChanged(input,clear){
  const file=input.files[0],wrap=input.closest('.picture'),img=wrap.querySelector('img')
  if(!clear&&(!file||file.size>5242880||!['image/png','image/jpeg','image/webp'].includes(file.type))){
    notice('Choose a PNG, JPG or WebP image up to 5 MB.',true);input.value=''
    if(!img.src.startsWith('blob:'))return
    clear=true
  }
  if(img.src.startsWith('blob:'))URL.revokeObjectURL(img.src)
  if(clear){input.value='';img.removeAttribute('src')}
  else img.src=URL.createObjectURL(file)
  img.hidden=clear;wrap.querySelector('button').hidden=clear
  wrap.querySelector('span').textContent=clear?'Choose or drop an image':'Replace image'
  wrap.querySelector('[type=hidden]').value=clear?'yes':''
}
function editor(k,id){
  const profile=k==='profile',x=profile?state.draft.profile:state.draft[k].find(x=>x.id===id)||{}
  const skill=k==='skills',title=profile?nav.profile:(x.id?'Edit ':'Add ')+nouns[k]
  const back=profile?'overview':k
  const input=(key,optional=false,label)=>field(key,x[key],optional,label)
  const panel=(name,body)=>`<section class="panel"><h2>${name}</h2><div class="fields">${body}</div></section>`
  let body='',aside=''
  if(profile){
    body=panel('Introduction',input('name')+input('role')+input('bio')+input('location')+input('years'))+
    panel('Contact & availability',input('email')+input('timezone')+input('open')+input('now'))+panel('Career',input('story')+fileField('cv',x.cv))
    aside=`<section class="panel profile-view"><div class="pair"><h2>Formal preview</h2>
      <select id="device" aria-label="Preview size"><option>Desktop</option><option>Mobile</option></select></div>
      <div class="row" id="preview-nav">${['Intro','Experience','Contact'].map((name,i)=>button('preview:'+i,name)).join('')}</div>
      <div id="viewport"><iframe tabindex="-1" inert title="Draft profile" src="/?preview"></iframe></div>
      <small>Your login email stays private. The PDF uses the file you upload.</small></section>`
  }else if(skill){
    const group=x.group||state.draft.skillGroups[path()[2]]
    body=`<section class="panel skill-fields">${input('title',false,'Skill name')}
      <div class="group-input">${field('group',group)}${button('group','+ Add group')}</div>
      <fieldset><legend>Proficiency</legend>${levelNames.map((name,i)=>`<label><input type="radio" name="level" value="${i+1}" ${(x.level||3)===i+1?'checked':''}>${bars(i+1)}<span>${i+1} · ${name}</span></label>`).join('')}</fieldset>
    </section>`
    aside=`<section class="panel skill-preview"><h2>Portfolio preview</h2><div id="preview-line"></div><small>Choose the level that best describes what you can do independently.</small></section>`
  }else if(k==='projects'){
    body=panel('Project overview',input('title')+input('url',true)+input('summary')+input('tags',true))+
      panel('Case study',input('problem',true,'What needed fixing?')+input('detail',true,'What did you build?'))
  }else if(k==='experience'){
    body=panel('Position',input('company')+input('title',false,'Job title')+input('date',false,'Dates')+input('location'))+
      panel('Your work',input('detail',false,'Responsibilities, one per line')+input('tags',true))
  }else{
    body=panel('Certificate details',input('title',false,'Certificate name')+input('issuer',false,'Issuing organization')+
      input('date',false,'Issued · month and year')+input('expiry',true,'Expires')+input('detail',true,'What did you learn?'))+
      panel('Evidence',input('credential',true,'Credential ID')+input('url',true,'Verification link')+proofField())
    aside='<section class="panel cert-preview"><h2>Certificate preview</h2><div id="cert-preview"></div></section>'
  }
  if(['projects','experience'].includes(k))aside=`<section class="panel">${fileField('image',x.image)}<div id="preview-line"></div></section>`
  return `<div class="edit studio ${k}"><a class="link" href="#${back}">Back to ${nav[back].toLowerCase()}</a><h1>${title}</h1>
    <p class="lead">Save a draft to review it before publishing to both portfolios.</p>
    <form id="edit"><div class="columns"><div class="editor-fields">${body}</div>${aside?'<aside>'+aside+'</aside>':''}</div>
      <div class="save pair"><div class="row"><button class="primary">Save draft</button><a class="btn" href="#${back}">Cancel</a></div>${x.id?button('remove','Delete '+nouns[k],'warning'):''}</div>
    </form></div>`
}
let previewSection=0
function refreshPreview(){
  const form=$('#edit')||$('#client')
  if(!form)return
  const data=Object.fromEntries(new FormData(form))
  if($('#cert-preview')){previewCertificate(data);return}
  const preview=$('#preview-line')
  if(preview){
    const title=e(data.title||'Untitled '+nouns[path()[0]])
    preview.innerHTML=path()[0]==='skills'?`<div class="mini-skill"><h3>~/skills/${e(data.group)}</h3><div class="pair"><b>${title}</b>${bars(+data.level)}</div></div>`:
      `<h3>${title}</h3><p>${e(data.company||data.client||data.summary)}${data.date?' · '+e(data.date):''}</p>${data.progress?`<div class="delivery"><progress aria-label="Completion" value="${e(data.progress)}" max="100"></progress>${e(data.progress)}%</div>`:''}`
  }
  const frame=$('#viewport iframe')
  if(!frame)return
  const doc=frame.contentDocument, el=s=>doc.querySelector(s)
  if(!el('.bio'))return
  if(!el('#bit'))el('#bit-home').innerHTML='<span id="bit">'+bitArt('hello')+'</span>'
  renderPortfolio(doc,{...state.draft,profile:{...data,cv:state.draft.profile.cv}},true)
  for(const img of doc.querySelectorAll('.day img'))img.loading='eager'
  doc.documentElement.classList.add('still')
  for(const [i,btn] of document.querySelectorAll('#preview-nav button').entries())btn.setAttribute('aria-pressed',i===previewSection)
  doc.querySelectorAll('main>section,.status-strip,footer').forEach(node=>{
    node.hidden=![['about',''],['experience'],['contact']][previewSection].includes(node.id)
  })
  el('footer').style.marginTop='0'
  const mobile=$('#device').value==='Mobile', width=mobile?390:1250
  const availableHeight=Math.max(360,window.innerHeight-320)
  const scale=Math.min(1,$('#viewport').clientWidth/width,availableHeight/(mobile?960:850))
  frame.style.width=width+'px'
  frame.style.height=(mobile?960:850)+'px'
  frame.style.transform='scale('+scale+')'
  $('#viewport').style.height=Math.ceil(scale*(mobile?960:850))+'px'
}
const previewSize=new ResizeObserver(refreshPreview)
function attachEditor(){
  previewSize.disconnect()
  if($('#proof-input')){
    const fields=$('#edit').elements
    for(const [key,limit] of Object.entries({title:100,issuer:80,date:40,credential:100,url:700,detail:850}))fields[key].maxLength=limit
    fields.date.placeholder='Oct 2026'
    fields.url.pattern='[Hh][Tt][Tt][Pp][Ss]://.+'
    fields.url.title='Use the full HTTPS address provided by the issuer.'
  }
  const frame=$('#viewport iframe')
  if(frame){
    previewSection=0
    frame.onload=refreshPreview
    previewSize.observe($('#viewport'))
  }
  refreshPreview()
}
