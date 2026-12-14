function renderPortfolio(document,portfolio,preview=false){
  const {profile:p,projects,experience,certificates,skills}=portfolio
  const el=s=>document.querySelector(s)
  const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
  const external=(url,label)=>url?'<a class="inline" target="_blank" rel="noreferrer" href="'+safe(url)+'">'+label+'</a>':''
  const tags=s=>'<div class="tags">'+s.split(',').filter(t=>t.trim()).map(t=>'<span>'+safe(t.trim())+'</span>').join('')+'</div>'
  const caseText=x=>(x.problem?'<h4>The problem</h4><p>'+safe(x.problem)+'</p>':'')+(x.detail?'<h4>My work</h4><p>'+safe(x.detail)+'</p>':'')+external(x.url,'Open project')
  const img=x=>x.image?'<img src="'+safe(x.image)+'" alt="'+safe(x.title)+' preview" loading="lazy">':''
  const groups=(portfolio.skillGroups||[...new Set(skills.map(x=>x.group))]).map(name=>[name,skills.filter(s=>s.group===name)]).filter(([,group])=>group.length)
  const certs=certificates.map(x=>{
    const info=[x.detail,x.credential?'Credential ID '+x.credential:'',x.expiry?'Valid until '+x.expiry:''].filter(Boolean).map(safe)
    if(x.proof)info.push(external(x.proof,x.pdf?'Download certificate (PDF)':'<img loading="lazy" alt="View '+safe(x.title)+' certificate" src="'+safe(x.proof)+'">'))
    if(x.url)info.push(external(x.url,'Verify certificate'))
    return '<details><summary><span>'+safe(x.date)+' <b>'+safe(x.issuer)+'</b></span><strong>'+safe(x.title)+'</strong></summary><p>'+info.join('<br>')+'</p></details>'
  }).join('')
  const bio='I’m <strong>'+safe(p.name)+'</strong>, a '+safe(p.role.charAt(0).toLowerCase()+p.role.slice(1))+' based in '+safe(p.location)+'. '+safe(p.bio)
  const mail='<a href="mailto:'+safe(p.email)+'">'+safe(p.email)+'</a>'
  const none='<p>No entries published yet.</p>'
  const game=!!el('#world')
  const index=projects.findIndex(p=>p.id===new URLSearchParams(location.search).get('project'))
  if(!preview)window.requestedProject=index
  if(game){
    el('#bio').innerHTML='<p>'+bio+'</p><div class="actions"><a class="gold" href="'+safe(p.cv)+'" download="Portfolio-CV.pdf">Download CV</a></div>'
    el('#experience').innerHTML=experience.map(x=>'<h3>'+safe(x.company)+'</h3>'+img(x)+'<b>'+safe(x.title)+' · '+safe(x.date)+'</b><p>'+safe(x.detail).replaceAll('\n',' ')+'</p>').join('')||none
    el('#tools').innerHTML=groups.map(([name,list])=>'<h3>'+safe(name[0].toUpperCase()+name.slice(1))+'</h3><p>'+list.map(x=>safe(x.title)).join(', ')+'</p>').join('')||none
    el('#certs').innerHTML=certs||none
    el('#work').innerHTML=projects.map(x=>'<details class="project"><summary>'+safe(x.title)+'</summary><p>'+safe(x.summary)+'</p>'+img(x)+'<small>'+safe(x.tags)+'</small>'+caseText(x)+'</details>').join('')||none
    el('#reach').innerHTML='<p>Contact '+safe(p.name)+' in '+safe(p.location)+' ('+safe(p.timezone)+').</p><div class="actions">'+mail.replace('<a ','<a class="gold" ')+'<button class="paper" data-do="copy">Copy email</button></div>'
    el('#title').insertAdjacentHTML('beforeend','<a href="/track/" class="enter-track">Client tracker</a>')
  }else{
    document.title=p.name+' | '+p.role
    document.querySelectorAll('.logo').forEach(a=>{
      a.querySelector('img').hidden=p.name!=='Steve'
      if(!a.querySelector('b'))a.insertAdjacentHTML('afterbegin','<b hidden></b>')
      const name=a.querySelector('b')
      name.hidden=p.name==='Steve';name.textContent=p.name
      a.setAttribute('aria-label',p.name+' · Back to top')
    })
    el('.bio').innerHTML=bio
    const stack=skills.slice(0,3).map(s=>s.title).join(' · ')
    const values=[p.role+' · '+p.location,stack,p.now]
    document.querySelectorAll('.history div').forEach((item,i)=>item.textContent=values[i])
    document.querySelectorAll('.numbers dd').forEach((item,i)=>item.textContent=[p.years,projects.length,certificates.length][i])
    document.querySelectorAll('.status-strip p').forEach((item,i)=>item.lastChild.textContent=' '+[p.now,stack,p.timezone,p.open][i])
    document.querySelectorAll('a[download]').forEach(a=>{a.href=p.cv;a.download='Portfolio-CV.pdf'})
    el('.career h2+p').textContent=p.story
    el('.email a').href='mailto:'+p.email
    el('.email a').firstChild.textContent=p.email
    el('.credits span').textContent='© '+new Date().getFullYear()+' '+p.name
    el('.credits span:last-child').textContent=p.email.endsWith('@example.com')?'Demo portfolio · Sample profile and projects':''
    if(preview&&el('.timeline').dataset.ready)return
    el('.steps').innerHTML=experience.map((_,i)=>'<i style="height:'+((i+1)*96/experience.length)+'px"></i>').join('')+'<img src="assets/flag.png" alt="" width="36" height="44">'
    el('.steps').style.setProperty('--count',experience.length||1)
    el('.timeline').innerHTML=experience.map(x=>'<li><div class="date">'+safe(x.date)+(/now|present/i.test(x.date)?' <span>current</span>':'')+'</div><article><p class="company">'+safe(x.company)+' <span>'+safe(x.location)+'</span></p><h3>'+safe(x.title)+'</h3>'+img(x)+'<ul>'+x.detail.split('\n').filter(Boolean).map(t=>'<li>'+safe(t)+'</li>').join('')+'</ul>'+tags(x.tags)+'</article></li>').join('')
    if(!experience.length){el('.steps').style.display='none';el('.timeline').after('No experience published yet.')}
    if(preview){
      el('.timeline').dataset.ready='true'
      el('.timeline li')?.classList.add('active')
      el('.steps i:last-of-type')?.classList.add('active')
      el('.steps').style.setProperty('--step',Math.max(0,experience.length-1))
      return
    }
    el('.skills-list').innerHTML=groups.map(([name,list])=>'<section><h3>~/skills/'+safe(name)+' <span>$ ls</span></h3><ul>'+list.map(s=>'<li>'+safe(s.title)+' <meter min="0" max="5" value="'+s.level+'">'+s.level+'/5</meter></li>').join('')+'</ul></section>').join('')||none
    el('#work .section-head p').textContent=projects.length+' project'+(projects.length===1?'':'s')
    el('.projects').innerHTML=projects.map((x,i)=>'<article class="'+(i?'':'featured')+'"><div class="preview">'+(img(x)||'<span class="letter">'+safe(x.title.slice(0,2))+'</span>')+'</div><div class="description"><span class="number">'+String(i+1).padStart(2,'0')+(i?'':' · featured')+'</span><h3>'+safe(x.title)+'</h3><p>'+safe(x.summary)+'</p>'+tags(x.tags)+'<button type="button" class="inline" aria-label="View project '+safe(x.title)+'">View project<svg aria-hidden="true"><use href="#right"/></svg></button><template>'+(caseText(x)||'<p>'+safe(x.summary)+'</p>')+'</template></div></article>').join('')||none
    el('#credentials').innerHTML=certs||none
    el('#certs .section-head p').textContent=certificates.length+' credentials'
  }
}
if(window.portfolio){
  renderPortfolio(document,window.portfolio)
  const el=s=>document.querySelector(s)
  const game=!!el('#world')
  async function check(){
    if(document.hidden||el('#refresh'))return
    try{
      const res=await fetch('/api/release')
      if(res.ok&&(await res.json()).published!==window.release){
        const update=document.createElement('button')
        update.id='refresh'
        update.textContent=game?'New portfolio · Reload game':'View updated portfolio'
        update.onclick=()=>location.reload()
        document.body.append(update)
      }
    }catch{}
  }
  addEventListener('focus',check)
  setInterval(check,10000)
}
