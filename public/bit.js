const Bit=(()=>{
  const cat=document.createElement('button'),call=document.createElement('button')
  const actions=document.createElement('div'),voice=document.createElement('span')
  cat.id='bit';call.id='bit-call';actions.id='bit-actions'
  cat.type=call.type='button'
  cat.title='Pet Bit · Drag to move'
  cat.setAttribute('aria-label','Pet Bit the cat. Drag or use the arrow keys to move. Home returns Bit.')
  cat.setAttribute('aria-controls',actions.id)
  call.setAttribute('aria-label','Call Bit back')
  call.title='Call Bit back'
  call.innerHTML='<svg viewBox="0 0 32 32" aria-hidden="true"><ellipse cx="5" cy="13" rx="3" ry="4"/><ellipse cx="12" cy="7" rx="3" ry="4"/><ellipse cx="21" cy="7" rx="3" ry="4"/><ellipse cx="27" cy="13" rx="3" ry="4"/><path d="M16 13C11 13 4 23 6 27S13 27 16 27 26 31 26 25 20 13 16 13"/></svg>'
  voice.className='bit-voice'
  voice.setAttribute('role','status')
  actions.setAttribute('role','group')
  actions.setAttribute('aria-label','Move Bit')
  document.body.append(actions,voice)
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  const still=()=>reduce.matches||document.documentElement.classList.contains('still')
  let automatic=false,stay=false
  let home,mood,gesture,timer,hideTimer,walk,roaming=false,nextStep,ignoreClick=false
  const clamp=(n,max)=>Math.max(4,Math.min(n,max-4))
  function hide(){
    actions.hidden=true;cat.setAttribute('aria-expanded','false')
    clearTimeout(hideTimer)
  }
  function face(name){
    cat.dataset.mood=name
    cat.innerHTML=bitArt(name)
  }
  function react(name,delay){
    clearTimeout(timer)
    face(name)
    if(delay)timer=setTimeout(()=>face(mood),delay)
    else mood=name
  }
  function stop(){
    clearTimeout(nextStep)
    roaming=false
    if(walk){
      const r=cat.getBoundingClientRect()
      walk.cancel();walk=null
      cat.classList.remove('walking')
      move(r.left,r.top)
    }
  }
  function reset(){
    stop();hide()
    cat.className=''
    cat.removeAttribute('style')
    home.replaceChildren(cat)
  }
  function wander(delay=1800){
    if(!automatic||stay||still()||walk)return
    clearTimeout(nextStep)
    nextStep=setTimeout(()=>{
      if(document.hidden||gesture||!actions.hidden||cat.matches(':focus-visible')||document.querySelector('dialog[open]')){
        wander()
        return
      }
      const r=cat.getBoundingClientRect()
      if(!cat.classList.contains('free'))move(r.x,r.y)
      roaming=true
      step()
    },delay)
  }
  function auto(enabled){
    automatic=enabled
    if(enabled)wander()
    else if(home)reset()
  }
  function mount(name='idle',roam=false){
    home=document.getElementById('bit-home')
    gesture=null
    reset()
    react(name)
    automatic=roam
    wander()
  }
  function move(x,y){
    if(!cat.classList.contains('free')){
      home.replaceChildren(call)
      cat.classList.add('free')
      document.body.append(cat)
    }
    cat.style.left=clamp(x,document.documentElement.clientWidth-cat.offsetWidth)+'px'
    cat.style.top=clamp(y,innerHeight-cat.offsetHeight)+'px'
  }
  function obstacles(selector='a,button,input,textarea,select,summary,iframe,[contenteditable]'){
    return [...document.querySelectorAll(selector)].filter(el=>el!==cat&&!actions.contains(el))
      .map(el=>el.getBoundingClientRect()).filter(r=>r.width&&r.height&&r.bottom>0&&r.top<innerHeight)
  }
  function clearSpot(x,y,boxes){
    const size=cat.offsetWidth
    return !boxes.some(r=>x<r.right+3&&x+size>r.left-3&&y<r.bottom+3&&y+size>r.top-3)
  }
  function settle(){
    if(!cat.classList.contains('free')||gesture||walk)return
    const {x,y,width}=cat.getBoundingClientRect()
    const boxes=obstacles()
    if(clearSpot(x,y,boxes))return
    for(let r=width/2;r<=width*3;r+=width/2){
      for(const [dx,dy] of [[0,-r],[0,r],[-r,0],[r,0],[-r,-r],[r,r],[-r,r],[r,-r]]){
        const left=clamp(x+dx,document.documentElement.clientWidth-width),top=clamp(y+dy,innerHeight-width)
        if(clearSpot(left,top,boxes)){move(left,top);return}
      }
    }
    reset()
    wander()
  }
  function step(){
    if(!roaming)return
    if(automatic&&(document.hidden||document.querySelector('dialog[open]'))){wander();return}
    const {x,y,width}=cat.getBoundingClientRect()
    const endX=document.documentElement.clientWidth-width-12,endY=innerHeight-width-16
    const boxes=obstacles(),text=obstacles('header,h1,h2,h3,p,li,dt,dd,label,td,th,figure,.heat,.shell,.stat,.titlebar,.bubble')
    const choices=[],gaps=[]
    for(const left of [10,endX,endX*.25,endX*.5,endX*.75]){
      for(let top=84;top<=endY;top+=Math.max(24,width/2)){
        if(Math.hypot(x-left,y-top)<=width||!clearSpot(left,top,boxes))continue
        if(clearSpot(left,top,text))gaps.push([left,top])
        else if(left===10||left===endX)choices.push([left,top])
      }
    }
    const targets=gaps.length?gaps:choices
    if(!targets.length){stop();settle();wander();return}
    const [a,b]=targets[Math.floor(Math.random()*targets.length)]
    move(a,b)
    if(still()){stop();return}
    cat.classList.add('walking')
    walk=cat.animate([{transform:'translate('+(x-a)+'px,'+(y-b)+'px)'},{transform:'none'}],
      {duration:Math.min(4800,Math.max(1100,Math.hypot(x-a,y-b)*4)),easing:'ease-in-out'})
    walk.onfinish=()=>{
      walk=null;cat.classList.remove('walking');settle()
      if(automatic)wander(4200)
      else if(roaming)nextStep=setTimeout(step,4700)
    }
  }
  function controls(){
    actions.innerHTML='<button type="button">'+(still()?'Move Bit':automatic&&!stay?'Stay here':'Let Bit roam')+'</button>'+(cat.classList.contains('free')?'<button type="button">Call back</button>':'')
    actions.hidden=false
    cat.setAttribute('aria-expanded','true')
    const r=cat.getBoundingClientRect()
    actions.style.left=clamp(r.x+(r.width-actions.offsetWidth)/2,document.documentElement.clientWidth-actions.offsetWidth)+'px'
    actions.style.top=clamp(r.bottom+60<innerHeight?r.bottom+5:r.top-actions.offsetHeight-5,innerHeight-actions.offsetHeight)+'px'
    clearTimeout(hideTimer)
    hideTimer=setTimeout(function dismiss(){
      if(actions.matches(':focus-within,:hover'))hideTimer=setTimeout(dismiss,1000)
      else hide()
    },4300)
  }
  function pet(){
    react('pet',1150)
    voice.textContent='Bit purrs.'
  }
  call.onclick=()=>{reset();pet();cat.focus({preventScroll:true});wander(5000)}
  actions.onclick=e=>{
    if(e.target.tagName!=='BUTTON')return
    if(e.target!==actions.firstChild){call.click();return}
    hide()
    if(automatic&&!still()){
      stay=!stay
      if(stay){stop();return}
    }
    const r=cat.getBoundingClientRect()
    move(r.left,r.top);roaming=true;step()
    cat.focus({preventScroll:true})
  }
  cat.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return
    ignoreClick=false
    hide();stop()
    const r=cat.getBoundingClientRect()
    gesture={id:e.pointerId,x:e.clientX,y:e.clientY,fx:(e.clientX-r.left)/r.width,fy:(e.clientY-r.top)/r.height}
    cat.setPointerCapture(e.pointerId)
  }
  let strokes=0,lastX
  cat.onpointerleave=()=>{strokes=0;lastX=undefined}
  cat.onpointermove=e=>{
    if(!gesture){
      if(e.pointerType==='mouse'&&!walk&&cat.dataset.mood!=='pet'&&mood!=='password'){
        strokes+=Math.abs(e.clientX-(lastX??e.clientX))
        lastX=e.clientX
        if(strokes>cat.offsetWidth*.7){strokes=0;pet();wander(2600)}
      }
      return
    }
    if(gesture.id!==e.pointerId)return
    const {x,y,fx,fy}=gesture
    if(!gesture.drag){
      if(Math.hypot(e.clientX-x,e.clientY-y)<7)return
      gesture.drag=true
      move(x,y);cat.classList.add('held')
      cat.setPointerCapture(e.pointerId)
    }
    move(e.clientX-fx*cat.offsetWidth,e.clientY-fy*cat.offsetHeight)
  }
  cat.onpointercancel=cat.onpointerup=e=>{
    if(gesture?.id!==e.pointerId)return
    ignoreClick=!!gesture.drag
    gesture=null;cat.classList.remove('held')
    if(ignoreClick)settle()
    wander(4800)
  }
  cat.onclick=e=>{
    if(e.detail&&ignoreClick)return
    stop();pet();controls();wander(4800)
    if(!e.detail)actions.firstChild.focus({preventScroll:true})
  }
  cat.onkeydown=e=>{
    const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
    if(!dir&&!['Home','Escape'].includes(e.key))return
    e.preventDefault();e.stopPropagation();stop();hide()
    if(dir){
      const r=cat.getBoundingClientRect()
      move(r.x+dir[0]*32,r.y+dir[1]*32)
    }else reset()
    cat.focus({preventScroll:true})
  }
  cat.onblur=()=>{if(!roaming)settle();wander()}
  actions.onkeydown=e=>{
    if(e.key==='Escape'){e.stopPropagation();hide();cat.focus({preventScroll:true})}
  }
  for(const event of ['pointerdown','focusin'])document.addEventListener(event,e=>{
    if(!actions.contains(e.target)&&!cat.contains(e.target))hide()
  })
  addEventListener('resize',()=>{
    hide()
    if(!cat.classList.contains('free'))return
    stop()
    const r=cat.getBoundingClientRect()
    move(r.x,r.y);settle();wander()
  })
  addEventListener('scroll',hide,{passive:true})
  addEventListener('scrollend',settle)
  reduce.addEventListener('change',()=>{stop();wander()})
  if(document.getElementById('bit-home'))mount(document.getElementById('bit-home').dataset.face||'hello')
  return {mount,react,auto}
})()
