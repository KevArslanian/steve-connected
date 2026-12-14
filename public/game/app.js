"use strict";
const modal=$('dialog'),content=$('#content'), msg=$('#message'), use=$('#use');
const pad=matchMedia('(pointer:coarse), (max-width:760px), (max-height:530px)');
const btn=(task,label,style='paper')=>'<button data-do="'+task+'" class="'+style+'">'+label+'</button>';
const cv='<a class="gold" href="'+window.portfolio.profile.cv+'" download="Steve-CV.pdf"><svg><use href="#down"/></svg>Download CV</a>';
const zone=()=>island?'Bugwood Isle':'Harbour Town';
let current, pageNo, announcement, timer, ac, audioOn=false, beat=0, entry, ready=false;
function tone(freq,length=.2,volume=.035,type='sine',delay=0){
  if(!audioOn||document.hidden)return;
  const t=ac.currentTime+delay, source=ac.createOscillator(), gain=ac.createGain();
  source.type=type;source.frequency.value=freq;source.connect(gain);gain.connect(ac.destination);
  gain.gain.setValueAtTime(.00001,t);
  gain.gain.exponentialRampToValueAtTime(volume,t+Math.min(.045,length/3));
  gain.gain.exponentialRampToValueAtTime(.00001,t+length);
  source.start(t);source.stop(t+length+.02);
}
function chime(...notes){notes.forEach((n,i)=>tone(n,.41,.048,'sine',i*.093))}
function music(){
  if(!audioOn||document.hidden)return;
  const melody=island?[0,7,12,15,14,7,10,3,0,7,10,14,12,10,7,3]:[0,7,12,14,16,12,7,4,0,4,9,12,14,12,9,7];
  const bass=island?[110,87.31,98,82.41]:[146.83,110,123.47,98], root=bass[Math.floor(beat/8)%4];
  if(beat%4===0){tone(root,3.85,.036);tone(root*1.5,3,.018)}
  const f=root*2**(1+melody[beat%16]/12);
  if(beat%8!==7){tone(f,1.54,.028);tone(f*2,1.28,.009,'sine',.16)}
  beat++;
}
function toggleAudio(){
  ac??=new AudioContext();
  audioOn=!audioOn;
  if(audioOn){ac.resume();music();timer=setInterval(music,525)}
  else{clearInterval(timer);ac.suspend()}
  $('#audio').setAttribute('aria-pressed',audioOn);
  $('#audio').title='Turn sound '+(audioOn?'off':'on');
  $('#audio use').setAttribute('href',audioOn?'#sound':'#mute');
}
function setMotion(off){
  reduced=off;
  document.body.classList.toggle('still',off);
  if(off&&crossing)land();
  $('#motion').setAttribute('aria-pressed',!reduced);
  $('#motion').title='Turn ambient motion '+(reduced?'on':'off');
}
function toast(s){
  clearTimeout(announcement);msg.textContent=s;msg.hidden=false;
  announcement=setTimeout(()=>msg.hidden=true,2350);
}
function show(page,heading,sub,id,copy,choices){
  stop();msg.hidden=true;
  modal.dataset.page=page;
  $('#heading').textContent=heading;
  $('#byline').textContent=sub;
  $('#portrait').hidden=id==null||!ready;
  if(!$('#portrait').hidden)portrait($('#portrait'),id);
  content.innerHTML=copy;
  $('#choices').innerHTML=choices;
  $('.close').hidden=page==='lost';
  if(!modal.open)modal.showModal();
  content.scrollTop=0;
  (page==='talk'?$('#choices button:last-child'):content).focus({preventScroll:true,focusVisible:false});
}
function closePage(){
  if(!modal.open)return;
  const page=modal.dataset.page;
  if(page==='screening'||page==='print'){album(albumTab);return}
  if(page==='album'){settings();return}
  if(page==='lost'){respawn();return}
  if(page==='memory'&&needSignal()){signalRoom();return}
  if(page==='memory'&&chapter===4){offer();return}
  if(page==='memory'&&chapter===5){cutscene(3);return}
  modal.close();stop();
  document.activeElement.blur();
  if(page==='detail'&&entry){
    entry=false;
    if(visited()===6){finish('town');return}
    toast('Quest complete · +35 XP');
  }
}
function talk(n,index){
  current=n;pageNo=index;
  const last=index===n.lines.length-1;
  show('talk',n.name,'Harbour Town',n.id,'<p>'+n.lines[index]+'</p>',
    (last?'':btn('open','Skip dialogue'))+btn(last?'open':'next',last?n.section:'Continue','gold'));
  chime(n.id===0?740:440,554);
}
function openSection(){
  const n=current;
  entry=!n.done;
  if(entry){n.done=true;gain(35);chime(523,784)}
  show('detail',n.section,n.name,n.id,$('#'+n.page).innerHTML,btn('close','Back to town','gold'));
  if(n.page==='work'&&content.querySelector('details'))content.querySelector('details').open=true;
}
function reader(){
  const order=[0,1,3,2,4,5].map(i=>locals[i]);
  show('reader',window.portfolio.profile.name,window.portfolio.profile.role+' in '+window.portfolio.profile.location,-1,
    '<a class="paper" href="/">Formal portfolio</a> <a class="paper" href="/track/">Client tracker</a><nav>'+
    order.map(n=>btn('read'+n.id,n.section,'')).join('')+'</nav>'+
    order.map(n=>'<section class="section" id="read'+n.id+'"><h2>'+n.section+'</h2>'+$('#'+n.page).innerHTML+'</section>').join(''),
    btn('close',playing?'Back to game':'Back')+cv);
  content.querySelector('.actions').remove()
  content.querySelectorAll('.project').forEach((details,i)=>{
    const link=document.createElement('a')
    link.href='/?project='+portfolio.projects[i].id
    link.textContent='View in formal portfolio'
    details.append(link)
  });
}
function menu(){
  show('menu','Game paused',zone(),-1,'<div class="menu">'+btn('log','Quest log')+btn('status','Status and controls')+(story?'':btn('reader','Read portfolio'))+
    btn('settings','<svg><use href="#gear"/></svg>Settings')+
    btn('title','Title screen')+'</div>',btn('close','Resume','gold'));
}
function status(){
  show('status','Steve · Level '+hero.level,zone(),-1,
    '<div class="progress"><span>'+hero.hp+' HP</span><span>'+hero.mp+' MP</span><span>'+hero.xp+' / '+hero.level*50+' XP</span></div>'+
    (story?'<p>Each story objective restores one memory and one level.</p>':'')+'<p>'+hero.coins+' gold · '+hero.coffee+' coffees · '+hero.kills+' bugs cleared</p>'+
    '<h3>Equipment</h3><p>'+hero.bag.map(i=>weapons[i]+(i===hero.weapon?' (equipped)':'')).join(', ')+
    '</p><h3>Controls</h3><p>Tap a destination or drag the stick to move. On a keyboard, use WASD or the arrow keys. Hold Shift to run. Press E to talk, open a chest or board the ferry.</p>'+
    '<p>Hold J to attack the nearest bug. Use Q to swap equipment and H to drink coffee. Press M for status and Esc to pause.</p>'+
    '<h3>Skills</h3><div class="record">'+skills.map(([name,desc,mp],i)=>'<p><strong>'+(i+1)+'. '+name+' · '+(i>=hero.level?'Level '+(i+1):mp+' MP')+'</strong>'+desc+'</p>').join('')+'</div>',
    btn('menu','Menu')+btn('close','Resume','gold'));
}
function openLog(){
  if(story){journal();return}
  const row=(key,id,name,label,done)=>btn(key,'<canvas width="86" height="86" data-face="'+id+'"></canvas><span>'+name+'</span><span>'+label+'</span>','quest'+(done?' done':''));
  const town=locals.map(n=>row('go'+n.id,n.id,n.name,n.done?'Met':n.section,n.done)).join('');
  const loot=chests.map(n=>row('find'+n.id,n.open?7:6,n.name,n.open?'Found':'Locate',n.open)).join('');
  show('log','Quest log',zone(),null,'<div class="progress"><span>'+quests()+' of 9 quests</span><span>Lost commits '+collected()+' / 5</span></div>'+
    '<canvas id="map" width="900" height="600" aria-label="Map of '+zone()+'. Steve is marked in orange."></canvas>'+
    (island?'<p>Pick a chest to walk to it. Hold attack to fend off bugs along the way.</p>'+loot+
      row('hunt',11,'Merge Conflict',won?'Defeated':'Locate',won):
      '<p>Choose a local to walk over and talk.</p>'+town)+
    row('ferry',2,'Ferry to '+ferry().name,'Go',false)+
    '<h3>Bugwood Isle</h3><p>'+(sailed?'Arrived on the island.':'Take the ferry.')+' Lost equipment found '+(hero.bag.length-1)+' / 2. '+(won?'Merge Conflict defeated.':'Defeat Merge Conflict in the stone circle.')+'</p>',
    btn('reader','Read portfolio')+btn('close','Resume','gold'));
  map($('#map'));
  content.querySelectorAll('[data-face]').forEach(el=>portrait(el,+el.dataset.face));
}
function finish(page){
  stop();hero.inv=2;updateHud();
  if(page==='lost'){
    show(page,'Back to the harbour','Journey interrupted',story?12:0,
      story?'<p>Moth guides you home. Your memories and equipment are safe. You lose 10% of your gold.</p>':'<p>Rest up with Bit. You keep your level, equipment and completed quests. The bugs return and you lose 10% of your gold.</p>',
      btn('respawn','Return home','gold'));
  }else if(page==='town'){
    show(page,'All six locals met','Harbour Town',0,
      '<p>You’ve explored the portfolio. Captain Lin has a ferry waiting at the pier if you’d like to visit Bugwood.</p>',
      btn('close','Keep exploring')+cv);
  }else{
    show(page,'Merge Conflict resolved','Bugwood Isle',7,
      '<p>The harbour lights are back. You cleared '+hero.kills+' bugs and earned '+hero.coins+' gold. Steve left a copy of his CV in the chest.</p>',btn('home','Sail home')+cv);
  }
}
function respawn(){
  modal.close();hero.hp=maxHP();hero.mp=maxMP();hero.coins=Math.floor(hero.coins*.9);
  resetIsland();arrive(false,true);toast('Rested at home');
}
function arrive(wild,home=false){
  island=wild;
  if(wild)sailed=true;
  shots=[];effects=[];slam=null;stop();
  Object.assign(hero,wild?{x:768,y:276,dir:0}:home?{x:width<580?222+width/camera.z/2:width>1100?708:610,y:501,dir:0}:{x:756,y:754,dir:2});
  hero.inv=wild?1.5:0;hero.swing=0;near=nearest();
  document.body.classList.toggle('battle',wild);
  $('#bar').hidden=wild===false;$('#keys').hidden=wild;
  $('#location').textContent=zone();
  $('#trip span').textContent=wild?'Return ferry':'Ferry to Bugwood';
  focusCamera(0,true);updateHud();
  if(story)rememberProgress();
}
const sailingDuration=4600;
let departed,arrival;
function land(){
  if(!crossing)return;
  clearTimeout(arrival);
  const ending=story&&chapter===5;
  if(ending)unlockPortfolio();
  arrive(!island);
  $('#crossing').hidden=true;crossing=false;document.body.classList.remove('sailing');
  if(ending)toast('Portfolio unlocked · Six locals are back');
  if(island&&story&&chapter===3)toast('Hush · Stay inside the quiet circle');
  else if(island)toast(pad.matches?'Hold the sword to attack':'Hold J to attack · 1 to 4 for skills');
  if(!reduced)screenCanvas.animate([{opacity:.15},{opacity:1}],240);
}
function sail(){
  if(crossing)return;
  if(story&&chapter<3){journal();return}
  if(needSignal()){signalRoom();return}
  crossing=true;stop();near=null;msg.hidden=true;departed=performance.now();
  if(island)chime(784,659,494,392);else chime(293,440,587,880);
  if(reduced){land();return}
  document.body.classList.add('sailing');
  $('#crossing small').textContent=island?'Returning to':'Sailing to';
  $('#crossing span').textContent=ferry().name;
  $('#crossing').hidden=false;
  $('#crossing p').animate([{opacity:0},{opacity:1,offset:.14},{opacity:1,offset:.91},{opacity:0}],sailingDuration);
  $('#skip').focus({preventScroll:true,focusVisible:false});
  arrival=setTimeout(land,sailingDuration);
}
$('#skip').onclick=land;
const hotkeys=['j','1','2','3','4','q','h'];
function bar(){
  hotkeys.forEach((key,i)=>{
    const name=['Attack',...skills.map(s=>s[0]),'Swap equipment','Drink coffee'][i];
    const b=document.createElement('button');
    b.innerHTML='<b>'+key.toUpperCase()+'</b><canvas width="16" height="16"></canvas><i></i><small></small>';
    b.title=name+' ('+key.toUpperCase()+')';b.setAttribute('aria-label',name);
    b.onpointerdown=e=>{
      if(key==='j'){attackHeld=true;b.setPointerCapture(e.pointerId);action('j')}
    };
    b.onlostpointercapture=()=>attackHeld=false;
    b.onclick=e=>{if(key!=='j'||!e.detail)action(key)};
    icon(b.querySelector('canvas').getContext('2d'),[2,'whirl','fire','heal','storm','swap',5][i]);
    $('#bar').append(b);
  });
}
let shownWeapon=-1;
function updateHud(){
  $('#level').textContent='Lv '+hero.level;
  $('#hp').style.width=hero.hp/maxHP()*100+'%';$('#health').textContent=hero.hp+' / '+maxHP();
  $('#mp').style.width=hero.mp/maxMP()*100+'%';$('#mana').textContent=hero.mp+' / '+maxMP();
  $('#xp').style.width=hero.xp/(hero.level*50)*100+'%';$('#total').textContent=story?chapter+'/5':quests()+'/9';
  const objective=$('#objective');
  objective.hidden=!story;
  if(story&&objective.textContent!==mission())objective.textContent=mission();
  if(!msg.hidden)msg.classList.toggle('lower',(hero.y-camera.y)*camera.z<Math.max(height*.39,196+85*camera.z));
  if(!pad.matches)map($('#atlas canvas'));
  $('#stats').setAttribute('aria-label','Steve Lv '+hero.level+' '+hero.hp+' / '+maxHP()+' '+hero.mp+' / '+maxMP()+'. Status and equipment');
  $('#atlas').setAttribute('aria-label',zone()+' quest map');
  const chief=island&&boss();
  $('#boss').hidden=!chief||dist(hero,chief)>350;
  if(chief){
    if(!$('#boss').hidden)objective.hidden=true;
    $('#boss i').style.width=chief.hp/chief.max*100+'%';
    $('#boss span').textContent=chief.name+(chief.anger?' · Enraged':'');
  }
  const text=near===ferry()?'Board ferry':near?(island?'Open chest':'Talk to '+near.name.split(' ').at(near.id===0?0:-1)):'';
  use.hidden=!text;
  if(use.dataset.prompt!==text||use.dataset.touch!==String(pad.matches)){
    use.dataset.prompt=text;use.dataset.touch=pad.matches;
    use.innerHTML=(pad.matches?'':'<kbd>E</kbd>')+text;
  }
  $('#trip').hidden=!!near||island&&pad.matches||story&&chapter<3;
  if(!island)return;
  [...$('#bar').children].forEach((b,i)=>{
    const locked=i<5&&i>hero.level;
    b.classList.toggle('locked',locked);
    const duration=i===0?[.34,.49,.55][hero.weapon]:skills[i-1]?.[3];
    if(duration)b.querySelector('i').style.height=100*hero.cool[i]/duration+'%';
    b.querySelector('small').textContent=locked?'Lv '+i:i===6?'×'+hero.coffee:i===5?hero.bag.length+'/3':i>0?skills[i-1][2]:'';
    b.setAttribute('aria-label',b.textContent+' '+b.title);
  });
  if(shownWeapon!==hero.weapon){
    shownWeapon=hero.weapon;icon($('#bar canvas').getContext('2d'),2+hero.weapon);
  }
}
function play(){
  if(!ready||playing)return;
  playing=true;document.body.classList.remove('intro');
  $('#title').hidden=true;$('#hud').hidden=false;
  if(!elapsed)arrive(false,true);
  updateHud();chime(392,493,587,784);
}
function command(name,button){
  if(crossing)return;
  if(name==='close')closePage();
  else if(name==='follow')follow();
  else if(name.startsWith('inspect')&&modal.dataset.page==='signal')inspectDesk(Number(name.slice(7)));
  else if(name.startsWith('send-')&&modal.dataset.page==='signal')sendSignal(name.slice(5));
  else if(name==='recover'&&modal.dataset.page==='guide')recover();
  else if(name.startsWith('memory'))memoryPage(Number(name.slice(6)));
  else if(name==='reader')reader();
  else if(name==='menu')menu();
  else if(name==='status')status();
  else if(name==='next')talk(current,pageNo+1);
  else if(name==='open')openSection();
  else if(name==='log')openLog();
  else if(name==='respawn')respawn();
  else if(name==='home'){closePage();sail()}
  else if(name==='settings')settings();
  else if(name==='album'||name==='prints')album(name);
  else if(name.startsWith('view-'))viewScene(Number(name.slice(5)));
  else if(name==='motion'){setMotion(!reduced);settings(name)}
  else if(name==='audio'){toggleAudio();settings(name)}
  else if(name==='title'){
    closePage();playing=false;document.body.classList.add('intro');
    $('#title').hidden=false;$('#hud').hidden=true;msg.hidden=true;updateChoices();
  }else if(name==='copy'){
    navigator.clipboard?.writeText(window.portfolio.profile.email).then(()=>button.textContent='Copied').catch(()=>button.textContent=window.portfolio.profile.email);
  }else if(name.startsWith('read'))$('#'+name).scrollIntoView({block:'start'});
  else{
    closePage();
    if(name==='ferry'){
      if(near===ferry())sail();else navigate(ferry(),true);
    }else if(name==='hunt')navigate({x:967,y:729});
    else if(name.startsWith('go'))navigate(locals[+name.slice(2)],true);
    else if(name.startsWith('find')){
      const c=chests[+name.slice(4)];navigate(c,!c.open);
    }
  }
}
document.addEventListener('click',e=>{
  const button=e.target.closest('[data-do]');
  if(button)command(button.dataset.do,button);
});
modal.oncancel=e=>{e.preventDefault();if(modal.dataset.page!=='lost')closePage()};
modal.onclick=e=>{
  if(e.target!==modal||modal.dataset.page==='lost')return;
  const r=modal.getBoundingClientRect();
  if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)closePage();
};
$('#play').onclick=()=>selectMode('portfolio');
$('#story').onclick=()=>selectMode('story');
$('#motion').onclick=()=>setMotion(!reduced);
$('#audio').onclick=toggleAudio;
use.onclick=()=>interactWith(nearest());
const movement=['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d'];
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
  if(inScene()){
    if(['e','E','Escape'].includes(e.key)){e.preventDefault();nextScene(e.key==='Escape')}
    return;
  }
  if(crossing){if(['Escape','Enter',' ','e','E'].includes(e.key)){e.preventDefault();land()}return}
  const k=e.key.toLowerCase(),interact=k==='e'||k===' ';
  if(modal.open){
    if(k==='escape'&&['album','screening','print'].includes(modal.dataset.page)){
      e.preventDefault();closePage();return
    }
    if(['screening','print'].includes(modal.dataset.page)&&['arrowright','arrowleft'].includes(k)){
      e.preventDefault();turnPage(k==='arrowright'?1:-1);return
    }
    if(k==='m'&&modal.dataset.page==='status'){closePage();return}
    if(k==='e'||(k===' '||k==='enter')&&e.target===content){
      const page=modal.dataset.page;
      e.preventDefault();
      if(page==='signal')$('#choices button:only-child')?.click();
      else if(page==='guide'&&$('#choices [data-do=recover]'))recover();
      else if(page==='talk')command(pageNo===current.lines.length-1?'open':'next');
      else if(page==='lost')respawn();else closePage();
    }
    return;
  }
  if(!playing){
    if(k==='e'||(k==='enter'||k===' ')&&e.target===document.body){e.preventDefault();selectMode('story')}
    return;
  }
  if(k===' '&&e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible'))return;
  if(movement.includes(k)||k==='shift'){
    e.preventDefault();route=[];destination=null;down.add(k);
  }else if(interact){e.preventDefault();interactWith(nearest())}
  else if(k==='m')status();
  else if(k==='escape'){e.preventDefault();menu()}
  else if(hotkeys.includes(k)){e.preventDefault();if(k==='j')down.add(k);action(k)}
});
window.addEventListener('keyup',e=>down.delete(e.key.toLowerCase()));
window.addEventListener('blur',stop);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
    stop();if(audioOn)ac.suspend();
    if(playing&&island&&!modal.open&&!crossing)menu();
  }else if(audioOn)ac.resume();
});
const joystick=$('#stick');
function steer(e){
  if(!joystick.hasPointerCapture(e.pointerId))return;
  const r=joystick.getBoundingClientRect(), dx=e.clientX-r.x-r.width/2,dy=e.clientY-r.y-r.height/2;
  const radius=r.width*.28,l=Math.max(radius,Math.hypot(dx,dy));
  stick.x=dx/l;stick.y=dy/l;
  $('#stick i').style.transform='translate('+stick.x*radius+'px,'+stick.y*radius+'px)';
}
joystick.onpointerdown=e=>{route=[];destination=null;joystick.setPointerCapture(e.pointerId);steer(e)};
joystick.onpointermove=steer;
joystick.onlostpointercapture=()=>{stick.x=stick.y=0;$('#stick i').style.transform='none'};
function targetAt(e){
  const x=e.clientX/camera.z+camera.x,y=e.clientY/camera.z+camera.y;
  const label=labels.find(p=>Math.abs(x-p.x)<p.w/2+6&&y>p.y-p.h-5&&y<p.y+10);
  if(label)return label.who;
  if(!island&&x>878&&x<1177&&y>784&&y<927||island&&x>818&&x<937&&y<119)return ferry();
  return [ferry(),...(island?chests:residents())].find(n=>Math.abs(x-n.x)<46&&y>n.y-79&&y<n.y+18);
}
screenCanvas.onpointermove=e=>{
  if(playing&&e.pointerType==='mouse')screenCanvas.style.cursor=targetAt(e)?'pointer':'crosshair';
};
screenCanvas.onclick=e=>{
  if(!playing||crossing||modal.open)return;
  const n=targetAt(e);
  if(n){if(!n.open)navigate(n,true);return}
  const point={x:e.clientX/camera.z+camera.x,y:e.clientY/camera.z+camera.y};
  if(!island){
    const gem=visibleGems().find(g=>!g.done&&Math.hypot(g.x-point.x,g.y-point.y-18)<34);
    if(gem){navigate(gem);return}
  }
  navigate(point);
};
let last=0,hudTime=0;
function frame(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;
  if(!reduced&&(!modal.open||projection))clock+=dt;
  if(playing&&!modal.open&&!crossing){
    tick(dt);focusCamera(dt,false);
    if(now-hudTime>=70){updateHud();hudTime=now}
  }
  renderScene();requestAnimationFrame(frame);
}
motionPref.addEventListener('change',e=>setMotion(e.matches));
setMotion(motionPref.matches);
window.addEventListener('resize',resize);
resize();
Promise.all(Object.entries(files).map(async ([key,src])=>{
  const image=new Image();image.src=src;await image.decode();art[key]=image;
})).then(async()=>{
  await document.fonts.ready;
  portrait($('.face'),-1);resetIsland();bar();
  ready=true;$('#settings').disabled=false;
  if(!modal.open&&window.requestedProject>=0){
    reader()
    const details=content.querySelectorAll('.project')[window.requestedProject]
    details.open=true;details.scrollIntoView({block:'start'})
  }
  if(!modal.open&&new URLSearchParams(location.search).get('section')==='experience'){
    reader();$('#read2').scrollIntoView({block:'start'});
  }
  updateChoices();$('#play').disabled=false;$('#story').disabled=false;
  requestAnimationFrame(frame);
}).catch(()=>{
  $('#story').hidden=true;$('#play span').textContent='Reload game';
  $('#play').disabled=false;$('#play').onclick=()=>location.reload();
  toast('The artwork could not load. You can still read the portfolio.');
});
