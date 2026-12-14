'use strict'
const narrowShelf=matchMedia('(max-width:760px), (min-width:871px) and (max-width:980px)')
narrowShelf.addEventListener('change',()=>{if($('#cert-list'))selectCertificate()})
const expired=x=>x.expiry&&x.expiry<day(0)
function certificates(){
  const list=state.draft.certificates
  const entries=list.map(x=>{
    const status=state.live.certificates.some(v=>same(v,x))?'Published':'Draft'
    const proof=x.proof||x.url?'Evidence':'Missing'
    const issuer=x.issuer.split(/\s+/).slice(0,2).map(word=>word[0]).join('').toUpperCase()
    return `<button type="button" class="cert-line" data-action="certificate:${x.id}" data-filter="${e([x.title,x.issuer,x.date,x.credential].join(' '))}" data-state="${status} ${proof} ${expired(x)?'Expired':''}" aria-controls="cert-view">
      <span class="issuer" aria-hidden="true">${e(issuer)}</span><span class="cert-label"><b>${e(x.title)}</b>
      <small>${e(x.issuer)} · ${e(x.date)}</small></span>${badge('certificates',x)}
      <span class="evidence">${expired(x)?'Expired · ':''}${[x.url?'Issuer link':'',x.proof?(x.pdf?'PDF':'Image'):''].filter(Boolean).join(' + ')||'No evidence attached'}</span>
    </button>`
  }).join('')
  return `<div class="library"><div class="pair heading"><div><h1>Certificates</h1><p class="muted">Select a certificate to review its details and evidence.</p></div>
    <a class="btn primary" href="#certificates/new">+ Add certificate</a></div>
    <div class="library-tools"><input type="search" id="find" aria-label="Search certificates" placeholder="Search by name, issuer, date or ID">
    <select id="filter" aria-label="Filter certificates"><option value="">All certificates</option><option>Published</option><option>Draft</option>
    <option value="Missing">Missing evidence</option><option value="Evidence">Has evidence</option><option>Expired</option></select>
    <output id="matches">${list.length} certificate${list.length===1?'':'s'}</output></div>
    <div class="cert-shelf"><div id="cert-list">${entries}</div><section class="panel cert-preview" id="cert-view" aria-label="Selected certificate" aria-live="polite" hidden></section></div>
    <p id="no-match" class="panel" ${list.length?'hidden':''}>${list.length?'No matches. Try another issuer or clear the filter.':'Add a certificate to preview it here. It will stay in your draft until you publish.'}</p></div>`
}
function certificateCard(x){
  const verify=/^https:\/\//i.test(x.url)&&URL.canParse(x.url)
  return `<div class="certificate-card">
    <div class="pair"><span>${e(x.issuer||'Issuing organization')}</span>${icon(2)}</div>
    <h2>${e(x.title||'Certificate name')}</h2>
    <div class="pair"><b>${e(state.draft.profile.name)}</b><span>${e(x.date||'Issue date')}</span></div>
    </div>
    ${x.detail?`<p>${e(x.detail)}</p>`:''}
    ${x.credential?`<p><small>Credential ID</small><br><b class="mono">${e(x.credential)}</b></p>`:''}
    ${x.expiry?`<p>${expired(x)?'Expired':'Valid until'} ${fmt(x.expiry,{day:'numeric',month:'short',year:'numeric'})}</p>`:''}
    ${x.proof?`<a class="link proof" href="${e(x.proof)}" target="_blank" rel="noreferrer">${x.pdf?'Open PDF file':'<img alt="View full certificate" src="'+e(x.proof)+'">'}</a>`:''}
    ${verify?`<a class="link" target="_blank" rel="noreferrer" href="${e(x.url)}">Verify certificate</a>`:''}`
}
function selectCertificate(id){
  const view=$('#cert-view'),list=$('#cert-list')
  const rows=[...list.querySelectorAll('.cert-line')]
  const chosen=rows.find(r=>!r.hidden&&(id?r.dataset.action==='certificate:'+id:r.getAttribute('aria-pressed')==='true'))||rows.find(r=>!r.hidden)
  for(const r of rows)r.setAttribute('aria-pressed',r===chosen)
  view.hidden=!chosen
  if(!chosen)return
  const x=state.draft.certificates.find(c=>'certificate:'+c.id===chosen.dataset.action)
  if(narrowShelf.matches)chosen.after(view)
  else list.after(view)
  view.innerHTML=`<div class="pair"><strong>Certificate details</strong>${badge('certificates',x)}</div>${certificateCard(x)}
    <div class="pair controls"><a class="btn dark" href="#certificates/${x.id}">Edit certificate</a>${removeBtn('certificates',x)}</div>`
  if(id&&narrowShelf.matches)chosen.scrollIntoView({block:'start'})
}
function proofField(){
  return `<div class="full proof-field">
    <label>Certificate file (optional)<span class="proof-drop"><input type="file" id="proof-input" name="proof" accept="image/jpeg,image/png,image/webp,application/pdf">
    <span id="proof-name"></span><small>PDF, PNG, JPG or WebP · Up to 5 MB</small></span></label>
    <input type="hidden" name="clear-proof"><button type="button" data-action="remove-proof" class="link">Remove file</button>
    <small>Publishing makes the entire file visible to visitors. Check it for private information.</small></div>`
}
function setProof(remove){
  const input=$('#proof-input'),file=input.files[0]
  if(input.dataset.blob)URL.revokeObjectURL(input.dataset.blob)
  delete input.dataset.blob
  if(remove||!file||file.size>5242880||!['image/jpeg','image/png','image/webp','application/pdf'].includes(file.type)){
    if(!remove&&file)notice('Choose a PDF, JPG, PNG or WebP file up to 5 MB.',true)
    input.value=''
  }else input.dataset.blob=URL.createObjectURL(file)
  $('[name=clear-proof]').value=remove?'yes':''
  refreshPreview()
}
function previewCertificate(data){
  const original=state.draft.certificates.find(x=>x.id===path()[1]),input=$('#proof-input')
  const file=input.files[0]
  data.proof=input.dataset.blob||(data['clear-proof']?'':original?.proof)
  data.pdf=file?file.type==='application/pdf':original?.pdf
  $('#proof-name').textContent=file?file.name:data.proof?'Replace '+(data.pdf?'PDF':'image'):'Choose or drop a file here'
  $('[data-action=remove-proof]').hidden=!data.proof
  $('#cert-preview').innerHTML=certificateCard(data)
}
