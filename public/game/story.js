'use strict'
const memories=[
  ['The last ferry','I was fourteen. I ran to the pier with a cake for my little sister, Nell. The ferry had left an hour early. I sat there until the buttercream soaked through the box. When I finally got home, Nell had saved me a chair.'],
  ['The kitchen wall','Nell drew a timetable on the kitchen wall. “Now Mum can see it before she walks down the hill.” I asked what we’d do when the times changed. She handed me a damp cloth. That night I borrowed Mae’s computer and made my first web page.'],
  ['Our first bug','The link I sent Nell started with C:/. She laughed when it only worked on my own computer. We stayed up until we got the site online. She folded the paper timetable into a moth and tucked it behind the screen. “Your first bug,” she said.'],
  ['The missing line','My disk fell out of Hush. In the log I saw the morning the ferry was cancelled and my page still said “On time”. Nell called three times from the pier. I was too ashamed to answer. I typed, “I wish I could forget today.” Underneath, Veyr had written, “I can help.”'],
  ['The first passenger','After the fog, I added the time of the last update and a way for Mae to cancel a crossing. One morning a boy checked the page and pulled off his wet boots. “We’ve got time for pancakes, Dad.” I wrote that down. That was the day I decided to work in IT.']
]
const guides=[
  {id:12,name:'Moth',section:'Moth',x:547,y:427},
  {id:13,name:'Keeper Mae',section:'Keeper Mae',x:864,y:666}
]
const saveKey='bugwood-the-lost-save-1'
let story=false,chapter=0,sceneIndex=-1,sceneStart=0,currentMode='',checkpoint
try{checkpoint=JSON.parse(localStorage.getItem(saveKey))}catch{}
let signal='',clues=[]
const needSignal=()=>story&&chapter===3&&!signal
const inScene=()=>sceneIndex>=0
const residents=()=>story?guides:locals
const visibleGems=()=>!story?gems:chapter===1?gems:[]
const mission=()=>[
  'Talk to Moth by the lanterns.',
  'Collect three gold fragments. '+Math.min(3,collected())+' / 3 found.',
  'Take the fragments to Keeper Mae.',
  !signal?'Check the lighthouse signal room.':island?'Silence Hush in the west clearing.':'Take the ferry to Bugwood Isle.',
  island?'Defeat Veyr in the stone circle.':'Return to Bugwood and face Veyr.'
][chapter]||'Return to Harbour Town.'
function rememberProgress(){
  checkpoint={chapter,found:gems.filter(g=>g.done).map(g=>g.id),opened:chests.filter(c=>c.open).map(c=>c.id),island,signal,clues,returning:story&&chapter===5}
  try{localStorage.setItem(saveKey,JSON.stringify(checkpoint))}catch{}
}
function updateChoices(){
  $('#story span').textContent=checkpoint?.chapter===5&&!checkpoint.returning?'Replay story':checkpoint?'Continue story':'Story mission'
  $('#play span').textContent=currentMode==='portfolio'?'Resume portfolio':'Game portfolio'
}
const scenes=[
  ['Harbour Town · 11:47 PM','Steve','My sister Nell sent me a disk from the lighthouse. “Found your first ferry timetable. Read the last line.” I put it in the drive. The fog bell rang once, then stopped.','Read the last line'],
  ['The window breaks','Veyr','“You asked me to take one bad morning away, Steve. I had to take everything you learned from it, too.” Five scraps of light tear loose. Something small flutters out of the wreckage.','Wake up'],
  ['Harbour Town · Dawn','Steve','There’s a folded paper moth on my sleeve. Inside one wing, someone wrote “Save me a chair.” I know that handwriting. Why can’t I place the name?','Follow the moth']
]
function homecoming(route=signal){
  const reply=route==='legacy'?'Nell waves from the bakery window. There’s an empty chair beside her.':route==='bakery'?'“Everyone’s warm. I saved you a chair,” Nell says over the radio.':'“Your crew got everyone inside,” Nell says. “I saved you a chair.”'
  return ['All five memories restored','Steve',reply+' I turn the disk over. Under the label is a list of all the people who tested my page. Her name is first.','Sail home']
}
function cutscene(i){
  stop();sceneIndex=i;sceneStart=clock
  playing=false;msg.hidden=true
  if(modal.open)modal.close()
  document.body.classList.add('cinema')
  $('#hud').hidden=true;$('#title').hidden=true;$('#story-scene').hidden=false
  const [time,who,line,label]=i===3?homecoming():scenes[i]
  $('#scene-time').textContent=time
  $('#scene-who').textContent=who
  $('#scene-line').textContent=line
  $('#scene-next').textContent=label
  $('#scene-skip').hidden=i>=2
  $('#scene-next').focus({preventScroll:true})
  sceneSound(i)
}
function sceneSound(i){
  if(i===1){tone(66,2,.092,'triangle');tone(98,2,.057,'sine',.2)}
  else chime(...(i===3?[392,494,587,784]:[294,440]))
}
function nextScene(skip=false){
  if(!inScene())return
  if(!skip&&sceneIndex<2){cutscene(sceneIndex+1);return}
  const ending=sceneIndex===3
  sceneIndex=-1
  document.body.classList.remove('cinema')
  $('#story-scene').hidden=true
  if(ending){
    playing=true;$('#hud').hidden=false
    sail()
    return
  }
  play()
  rememberProgress()
}
function unlockPortfolio(){
  story=false;won=true;currentMode='portfolio'
  for(const g of gems)g.done=false
  hero.level=6;hero.xp=0
  rememberProgress()
}
$('#scene-skip').onclick=()=>nextScene(true)
$('#scene-next').onclick=()=>nextScene()
function selectMode(mode){
  if(!ready||playing||inScene())return
  if(currentMode===mode){play();return}
  currentMode=mode;story=mode==='story'
  const saved=story&&(checkpoint?.chapter<5||checkpoint?.returning)?checkpoint:null
  chapter=saved?.chapter||0
  signal=saved?.signal||(saved&&(chapter>=4||saved.island)?'legacy':'')
  clues=saved?.clues||[]
  won=false;sailed=false;elapsed=0;entry=false;near=null
  document.body.classList.remove('battle')
  for(const n of locals)n.done=false
  for(const g of gems)g.done=saved?.found.includes(g.id)||false
  for(const c of chests)c.open=saved?.opened?.includes(c.id)||saved?.chest===c.id
  Object.assign(hero,initialHero(),{level:chapter+1})
  for(const c of chests)if(c.open&&c.id<2){hero.bag.push(c.id+1);hero.weapon=c.id+1}
  if(signal==='bakery')hero.coffee+=2
  if(story&&chapter===1)hero.xp=Math.floor(collected()*100/3)
  hero.hp=maxHP();hero.mp=maxMP()
  resetIsland()
  if(story&&!saved){cutscene(0);return}
  play()
  if(saved?.island&&chapter>=3)arrive(true)
  if(saved?.returning)memoryPage(4,true)
}
function recover(){
  if(!story||chapter>=5)return
  chapter++
  gain(hero.level*50-hero.xp)
  rememberProgress()
  hero.inv=2
  updateHud()
  memoryPage(chapter-1,true)
}
function memoryPage(index,fresh=false){
  const [title,line]=memories[index]
  const caption=(fresh?'Level '+hero.level+' · ':'')+'Memory '+(index+1)+' of 5'
  const next=chapter===5?'Watch the ending':chapter===4?'Hear Veyr':chapter===3?'Enter signal room':'Continue'
  const art='<div class="recollection memory-'+index+'" aria-hidden="true"></div>'
  show(fresh?'memory':'replay',title,caption,null,art+'<p>'+line+'</p>'+(fresh&&chapter<5?'<p class="next-step">'+mission()+'</p>':''),
    fresh?btn('close',next,'gold'):btn('log','Back to journal','gold'))
  $('.close').hidden=fresh&&chapter===5
}
function speakGuide(n){
  const first=n===guides[0]
  const unlock=first?chapter===0:chapter===2
  if(needSignal()&&!first){signalRoom();return}
  const text=first?(unlock?'Don’t pull my wings apart. Nell folded them very carefully. I saw Veyr feed your disk to Hush, the thing in the fog bell. This scrap fell out. It smells like icing.':'The pieces with gold edges are yours. Three of them should be enough for Mae to read the date.'):
    unlock?'Your sister never let me throw that old keyboard out. She said it took both of you to get that page online. Hear the radio? That’s Nell calling from the bakery.':
    chapter<2?'Find three scraps with gold edges. Moth knows where they fell.':'Hush stole our fog bell and swallowed your disk. When he rings, stay inside the quiet circle. Veyr waits beyond him.'
  show('guide',n.name,'Harbour Town',n.id,'<p>'+text+'</p>',unlock?btn('recover','Touch the fragment','gold'):btn('close','Back')+btn('log','Open journal','gold'))
  if(unlock)chime(440,587)
}
function journal(){
  show('journal','Memory journal',zone(),12,
    '<div class="progress"><span>Level '+hero.level+'</span><span>'+chapter+' / 5 memories</span></div><canvas id="map" width="900" height="600" aria-label="Your location in orange"></canvas>'+
    '<p class="next-step">'+mission()+'</p>'+
    (signal?'<small>'+signalNote()+'</small>':'')+
    (island?'<small>Hold attack near your target. '+(chapter===3?'Stand close to Hush when the red ring appears.':'Step outside Veyr’s red circle before it fills.')+'</small>':'')+
    memories.slice(0,chapter).map(([name],i)=>btn('memory'+i,'Memory '+(i+1)+' · '+name,'quest')).join(''),
    btn('close','Resume')+btn('follow',needSignal()?'Enter signal room':island?(chapter===3?'Approach Hush':'Approach Veyr'):'Go to objective','gold'))
  map($('#map'))
}
function follow(){
  closePage()
  if(chapter===0||chapter===2){navigate(guides[chapter/2],true);return}
  if(chapter===1){
    const target=gems.filter(g=>!g.done).sort((a,b)=>dist(a,hero)-dist(b,hero))[0]
    navigate(target);return
  }
  if(needSignal()){signalRoom();return}
  if(!island){if(near===ferry())sail();else navigate(ferry(),true);return}
  navigate(chapter===3?{x:555,y:474}:{x:992,y:730})
}
function signalNote(){
  if(signal==='legacy')return 'Mae lit the beacon to guide you back to the pier.'
  return signal==='bakery'?'Nell opened the bakery and packed two extra coffees for you.':'The crew muffled the bell. Hush starts with less health.'
}
function signalRoom(){
  show('signal','Signal room','Mae’s lighthouse',null,
    '<div id="desk"><img src="/assets/signal.webp" alt="A weather log, a terminal and a radio on the keeper’s desk.">'+
    ['Logbook','Terminal','Radio'].map((name,i)=>btn('inspect'+i,name,'panel')).join('')+
    '</div><div id="transcript" aria-live="polite"></div>','')
  inspectDesk(1)
}
function inspectDesk(index){
  if(index!==1&&!clues.includes(index)){
    clues.push(index);rememberProgress()
  }
  const ready=clues.length===2
  const fromNext=$('#choices').contains(document.activeElement)
  const lines=[
    ['Mae’s log · 05:42','Dense fog. All crossings cancelled. The line to the public timetable went down at 05:40. Use the local override.'],
    ['Ferry timetable · 06:00','The terminal still says “On time”. '+(ready?'Override the board and make one call. Nell can offer shelter and supplies. The crew can weaken Hush.':'Check the logbook and listen to the radio before you change the board.')],
    ['Nell · 05:53','“Steve? Twelve people are outside my bakery. Your page says the ferry’s coming. I can’t see the pier. I can’t even hear the bell. Are you there?”']
  ]
  const [title,line]=lines[index]
  const desk=$('#desk')
  for(const [i,b] of desk.querySelectorAll('button').entries()){
    b.setAttribute('aria-pressed',i===index)
    b.classList.toggle('read',clues.includes(i))
  }
  $('#transcript').innerHTML='<h3>'+title+'</h3><p>'+line+'</p>'
  $('#choices').innerHTML=ready&&index===1?btn('send-bakery','Call Nell')+btn('send-crew','Radio the crew','gold'):
    btn('inspect'+(!clues.includes(0)?0:!clues.includes(2)?2:1),!clues.includes(0)?'Check logbook':!clues.includes(2)?'Listen to Nell':'Update terminal','gold')
  if(fromNext)$('#choices button').focus({preventScroll:true})
  if(index===2)chime(494,392)
  else tone(392,.12)
}
function sendSignal(to){
  if(!needSignal()||clues.length!==2)return
  signal=to
  if(to==='bakery')hero.coffee+=2
  summonBoss();rememberProgress();updateHud()
  const reply=to==='bakery'?'“I’ll put the kettle on. Steve? You picked up this time.” The radio goes quiet. I try to remember the last time she called.':
    '“We’ve marked the path back to Nell’s place. One of us got a scarf around the clapper. Hush can barely ring.”'
  show('dispatch',to==='bakery'?'Nell answers':'The crew answers','06:02 · Crossing cancelled',null,
    '<p>'+reply+'</p><p>'+signalNote()+'</p><p>By dusk the fog lifts. Mae clears the ferry to Bugwood. Hush waits on the west shore. Stay close when the bell rings.</p>',
    btn('close','Back to town')+btn('follow','Go to ferry','gold'))
  chime(392,494,659)
}
function offer(){
  const line=signal==='legacy'?'“I could still take that morning away. She’d never have to know.”':signal==='bakery'?'“She said you picked up this time. Wouldn’t you rather forget the time you didn’t?”':'“The crew got them home. Why keep the memory of the morning you left your sister out there?”'
  show('offer','Veyr','The stone circle',15,'<p>'+line+'</p><p>I can hear Nell laughing over the phone, trying to open a file on a computer that wasn’t hers. I finally know what else I’d lose.</p>',
    btn('close','Stay here')+btn('follow','Face Veyr','gold'))
}
