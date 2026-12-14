"use strict";

const $ = s => document.querySelector(s);
const clamp = (x,a,b) => Math.max(a,Math.min(x,b));
const dist = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
const locals = [
  {name:'Bit the cat', section:'About me', page:'bio', x:344,y:411,
    lines:['Mrrp. Steve left his laptop open again. I found his CV under the warmest corner of the keyboard.',
      'Let me show you the profile I found.']},
  {name:'Smith Ada', section:'Skills', page:'tools', x:800,y:398,
    lines:['Mind the sparks. I made that Syntax Sabre for Steve’s trip to Bugwood.',
      'I keep the developer tools behind the forge. Take a look.']},
  {name:'Captain Lin', section:'Experience', page:'experience', x:287,y:754,
    lines:['I keep the crew records here. I wrote down the dates and duties for each job.',
      'Take a look at his log. The ferry to Bugwood is at the end of the pier when you’re ready.']},
  {name:'Curator Remy', section:'Projects', page:'work', x:565,y:666,
    lines:['Everything at this stall came from the workshop.',
      'I saved the project notes so you can see how each one works.']},
  {name:'Astronomer Tobi', section:'Certificates', page:'certs', x:1220,y:410,
    lines:['That light across the bay is Bugwood. I saw it turn violet just before the ferry came back.',
      'You came for Steve’s certificates? They’re right here beside my charts.']},
  {name:'Courier Pip', section:'Contact', page:'reach', x:1092,y:653,
    lines:['A letter for Steve? My last trip across the bay took all morning.',
      'Email is quicker. Here’s the address from my book.']}
];
locals.forEach((n,i)=>n.id=i);
const gems = [[158,352],[509,283],[1376,421],[606,743],[754,920]].map(([x,y],id)=>({x,y,id}));
const ferries = [{x:756,y:824,name:'Bugwood Isle'},{x:768,y:143,name:'Harbour Town'}];
const chests = [[330,218,'Lambda Staff'],[1318,318,'Async Bow'],[504,832,'Three coffees']].map(([x,y,name],id)=>({x,y,name,id}));
const skills = [
  ['Refactor Whirl','Sweep nearby bugs away.',12,3],
  ['Deploy Bolt','Launch a burst of fire.',18,4],
  ['Hotfix','Restore 45% of your health.',22,8],
  ['Ship It!','Call lightning on the bugs around you.',40,15]
];
const weapons = ['Syntax Sabre','Lambda Staff','Async Bow'];
const initialHero = ()=>({x:610,y:516,dir:0,walk:0,level:1,hp:100,mp:40,xp:0,coins:0,coffee:2,kills:0,
  bag:[0],weapon:0,cool:[0,0,0,0,0],inv:0,swing:0,angle:0});
const hero=initialHero();
const maxHP = ()=>80+20*hero.level;
const maxMP = ()=>30+10*hero.level;
const visited = ()=>locals.filter(n=>n.done).length;
const collected = ()=>gems.filter(n=>n.done).length;
const quests = ()=>visited()+Number(sailed)+Number(hero.bag.length===3)+Number(won);
const motionPref = matchMedia('(prefers-reduced-motion: reduce)');
let playing=false, island=false, sailed=false, won=false, crossing=false, reduced=motionPref.matches;
let elapsed=0, clock=0, footsteps=0, mobs=[], shots=[], effects=[], slam=null;
let route=[], destination=null, near=null, attackHeld=false;
const down=new Set(), stick={x:0,y:0};
const enemyTypes=[
  ['Bug Slime',34,6,59,198,12,3],
  ['Glitch Bat',22,5,91,245,10,2],
  ['404 Wraith',46,9,58,285,22,5],
  ['Merge Conflict',900,15,60,338,400,100]
];
function spawn(type,x,y,summoned=false){
  const [name,hp,damage,speed,range,xp,gold]=enemyTypes[type];
  mobs.push({type,name,x,y,home:{x,y},hp,max:hp,speed,damage,range,xp,gold,summoned,
    radius:[23,20,25,67][type],cd:1,delay:0,hit:0,wind:0,anger:false,quake:2,seed:Math.random()*7});
}
function resetIsland(){
  mobs=[]; slam=null;
  for (const [t,x,y] of [[0,225,348],[0,425,338],[0,505,246],[0,558,485],[0,683,399],
      [1,934,349],[1,1171,314],[1,1298,418],[1,1084,460],
      [2,360,556],[2,512,648],[2,650,772],[2,730,600]]) spawn(t,x,y);
  if(!won&&(!story||chapter===4||chapter===3&&signal))summonBoss();
}
function summonBoss(){
  if(story&&chapter===3){
    spawn(3,449,474);
    const hp=signal==='crew'?192:260;
    Object.assign(boss(),{hush:true,name:'Hush',hp,max:hp,radius:54,speed:39,damage:9,range:245,quake:1.45,gold:35});
    return;
  }
  spawn(3,1110,732);
  if(story)Object.assign(boss(),{name:'Veyr',hp:470,max:470});
}
const boss=()=>mobs.find(m=>m.type===3&&m.hp>0);
const ferry=()=>ferries[Number(island)];
function ground(x,y){
  if(island){
    if(x>=743&&x<=790&&y>=60&&y<182)return true;
    if(y<178||y>925||x<106||x>1422)return false;
    if(y<258&&(x<300||x>1020)||x<212&&y<382||x<423&&y>573||x<255&&y>531||x>1330&&y<363)return false;
    return ![[900,548],[1320,548],[897,878],[1320,878]].some(([a,b])=>Math.hypot(x-a,y-b)<28);
  }
  if(y>=763)return x>=702&&x<=811&&y<=942;
  if(x<98||x>1441||y<237)return false;
  if(y<322&&!((x>477&&x<534)||(x>1036&&x<1103)))return false;
  if(x<372&&y>485&&y<727||x<245&&y>443&&y<726||x>=372&&x<525&&y>593&&y<711)return false;
  if(x>1141&&y>511&&y<727||x>1200&&y>482&&y<727||x>993&&x<1050&&y>692)return false;
  return true;
}
function walkable(x,y){
  return ground(x,y)&&!(island?chests:residents()).some(n=>Math.hypot(x-n.x,y-n.y)<31);
}
function nearest(){
  const targets=[ferry(),...(island?chests.filter(c=>!c.open):residents())];
  return targets.filter(n=>dist(n,hero)<(n===ferry()?108:100)).sort((a,b)=>dist(a,hero)-dist(b,hero))[0];
}
function stop(){
  down.clear();stick.x=stick.y=0;
  $('#stick i').style.transform='none';
  route=[];destination=null;hero.walk=0;attackHeld=false;
}
// Search on a small grid so a tap behind the market or the pier still follows solid ground.
function navigate(goal,interact=false){
  stop();
  const step=12, cols=128, cell=(x,y)=>Math.round(y/step)*cols+Math.round(x/step);
  const point=k=>({x:k%cols*step,y:Math.floor(k/cols)*step});
  const origin=cell(hero.x,hero.y), queue=[origin], via=new Map([[origin,-1]]);
  let best=origin, error=dist(hero,goal);
  for(let i=0;i<queue.length;i++){
    const cur=queue[i], pos=point(cur), d=dist(pos,goal);
    if(d<error){best=cur;error=d}
    if(error<(interact?73:10))break;
    for(const shift of [1,-1,cols,-cols,cols+1,cols-1,1-cols,-1-cols]){
      const key=cur+shift;
      if(via.has(key))continue;
      const p=point(key);
      if(!walkable(p.x,p.y)||!walkable((p.x+pos.x)/2,(p.y+pos.y)/2))continue;
      via.set(key,cur);queue.push(key);
    }
  }
  for(let k=best;k!==origin;k=via.get(k))route.push(point(k));
  if(interact&&error<96)destination=goal;
  if(!route.length&&destination)interactWith(destination);
}
function move(dt){
  const axis=(a,b)=>Number(down.has(a)||down.has('arrow'+b));
  let dx=axis('d','right')-axis('a','left')+stick.x,dy=axis('s','down')-axis('w','up')+stick.y;
  const from={x:hero.x,y:hero.y};
  let travel=dt*(down.has('shift')||route.length||Math.hypot(stick.x,stick.y)>.89?330:218);
  if(route.length){
    while(route.length&&travel>0){
      const goal=route.at(-1), d=dist(hero,goal);
      if(d<=travel){hero.x=goal.x;hero.y=goal.y;travel-=d;route.pop()}
      else {hero.x+=(goal.x-hero.x)*travel/d;hero.y+=(goal.y-hero.y)*travel/d;break}
    }
    dx=hero.x-from.x;dy=hero.y-from.y;
  } else if(Math.hypot(dx,dy)>.08){
    const unit=travel/Math.hypot(dx,dy);
    if(walkable(hero.x+dx*unit,hero.y))hero.x+=dx*unit;
    if(walkable(hero.x,hero.y+dy*unit))hero.y+=dy*unit;
  }
  const moved=dist(hero,from);
  if(moved>.01){
    hero.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?0:2);
    hero.walk+=moved;footsteps+=moved;
    if(footsteps>=27){
      footsteps-=27;
      if(!reduced)effect('print',from.x+((hero.walk/27|0)%2?5:-5),from.y-2,2.7,'#5f89bd');
      tone(island?105:145,.055,.019,'triangle');
    }
  }else hero.walk=0;
  if(!island)for(const gem of visibleGems()){
    if(!gem.done&&dist(hero,gem)<32){
      gem.done=true;effect('burst',gem.x,gem.y-10,.6,'#ffd14f',48);chime(660,880,1320);
      if(story){
        hero.xp=Math.floor(collected()*100/3);
        if(collected()>=3){recover();return}
        rememberProgress();toast('Fragment '+collected()+' / 3');
        continue;
      }
      toast('Lost commit '+collected()+' / 5'+(collected()===5?' · All recovered!':''));
    }
  }
  near=nearest();
  if(!route.length&&destination)interactWith(destination);
}
function gain(amount){
  hero.xp+=amount;
  while(hero.xp>=hero.level*50){
    hero.xp-=hero.level*50;hero.level++;hero.hp=maxHP();hero.mp=maxMP();
    toast('Level '+hero.level+(hero.level<=4?' · '+skills[hero.level-1][0]+' unlocked':' · Health restored'));
    effect('ring',hero.x,hero.y,.55,'#ffcb34',101);chime(523,659,784,1047);
  }
}
function interactWith(n){
  if(!n){openLog();return}
  stop();
  if(n===ferry()){sail();return}
  if(!island){
    hero.dir=n.x<hero.x?3:1;
    if(Math.abs(n.y-hero.y)>Math.abs(n.x-hero.x))hero.dir=n.y<hero.y?2:0;
    if(story)speakGuide(n);else talk(n,0);return;
  }
  if(n.open)return;
  n.open=true;
  if(n.id===2){hero.coffee+=3;toast('Three coffees · Press H to heal')}
  else{hero.bag.push(n.id+1);hero.weapon=n.id+1;toast(n.name+' equipped · Q to swap')}
  effect('burst',n.x,n.y-22,.65,'#ffbe21',82);chime(523,659,784,1047);
  near=nearest();updateHud();
  if(story)rememberProgress();
}
function effect(type,x,y,life,color,value,angle=0){
  effects.push({type,x,y,life,left:life,color,value,angle});
}
function damage(m,base,crit=.1,push=0){
  if(m.hp<=0)return;
  const amount=Math.round(base*(Math.random()<crit?2:1));
  m.hp-=amount;m.hit=.13;
  effect('text',m.x,m.y-(m.type===3?140:70),.66,amount>base*1.4?'#ffce35':'white',amount);
  effect('burst',m.x,m.y-26,.24,'#fff8bf',33);
  tone(182,.07,.04,'triangle');
  if(m.type!==3&&push){
    const dir=Math.atan2(m.y-hero.y,m.x-hero.x);
    const x=m.x+Math.cos(dir)*push,y=m.y+Math.sin(dir)*push;
    if(walkable(x,y)){m.x=x;m.y=y}
  }
  if(m.hp>0)return;
  hero.coins+=m.gold;hero.kills++;m.delay=32;
  effect('burst',m.x,m.y-20,.6,'#ffbe41',72);
  if(!story)gain(m.xp);
  if(m.type===3){
    slam=null;shots=[];chime(392,493,587,784,988,1175);
    if(m.hush){recover();summonBoss();return}
    won=true;
    if(story)recover();else finish('victory');
  }else if(!m.summoned&&hero.kills%4===0){hero.coffee++;toast(pad.matches?'Found a coffee':'Found a coffee · H to heal')}
}
function hurt(amount){
  if(hero.inv>0||hero.hp<=0||modal.open)return;
  hero.hp=Math.max(0,hero.hp-amount);hero.inv=.65;
  effect('text',hero.x,hero.y-86,.65,'#ff8484','−'+amount);
  tone(93,.14,.06,'triangle');
  if(!hero.hp){chime(392,330,262,196);finish('lost')}
}
function action(key){
  if(!playing||crossing||modal.open)return;
  if(key==='q'){
    if(hero.bag.length<2)return toast('Find equipment in Bugwood’s treasure chests.');
    hero.weapon=hero.bag[(hero.bag.indexOf(hero.weapon)+1)%hero.bag.length];
    toast(weapons[hero.weapon]);tone(440,.12);return;
  }
  if(key==='h'){
    if(hero.hp===maxHP())return toast('Health is full.');
    if(!hero.coffee)return toast('Out of coffee.');
    hero.coffee--;hero.hp=Math.min(maxHP(),hero.hp+50+hero.level*10);
    effect('ring',hero.x,hero.y,.46,'#7ae4a5',73);chime(520,780);return;
  }
  const i=key==='j'?0:+key,skill=skills[i-1];
  if(skill&&hero.level<i)return toast(skill[0]+' unlocks at level '+i);
  if(hero.cool[i]>0)return;
  if(skill&&hero.mp<skill[2])return toast('Waiting for mana');
  const w=hero.weapon,base=([13,10,12][w]+3*(hero.level-1))*(skill&&w===1?1.35:1);
  hero.cool[i]=skill?skill[3]:[.34,.49,.55][w];
  if(skill)hero.mp-=skill[2];
  const live=island?mobs.filter(m=>m.hp>0):[];
  const target=live.filter(m=>dist(m,hero)<((w||i===2)?490:146)+m.radius).sort((a,b)=>dist(a,hero)-dist(b,hero))[0];
  const angle=target?Math.atan2(target.y-hero.y,target.x-hero.x):[Math.PI/2,0,-Math.PI/2,Math.PI][hero.dir];
  hero.swing=.23;hero.angle=angle;
  if(target)hero.dir=[1,0,3,2][(Math.round(angle/(Math.PI/2))+4)%4];
  if(i===0&&w===0||i===1){
    effect(i?'ring':'slash',hero.x,hero.y-22,.27,i?'#58dfff':'#fff6be',i?132:87,angle);
    tone(i?522:278,.115,.045,'triangle');
    for(const m of live){
      const d=dist(hero,m);
      if(d<(i?133:93)+m.radius&&(i||Math.cos(angle-Math.atan2(m.y-hero.y,m.x-hero.x))>.12))
        damage(m,base*(i?1.6:1),.1,i?42:13);
    }
  }else if(i===2||!i){
    shots.push({x:hero.x,y:hero.y,angle,speed:w===2?550:445,kind:i?'fire':w===2?'arrow':'bolt',left:1.2,base:base*(i?2.2:1)});
    chime(i?240:520,740);
  }else if(i===3){
    hero.hp=Math.min(maxHP(),hero.hp+Math.round(.45*maxHP()));
    effect('ring',hero.x,hero.y,.5,'#64eda0',77);chime(660,880);
  }else{
    for(const m of live)if(dist(m,hero)<505){
      effect('lightning',m.x,m.y-20,.32,'#fff4a1');damage(m,base*3.2,.25);
    }
    chime(880,660,440,1320);
  }
}
function enemies(dt){
  for(const m of mobs){
    if(m.hp<=0){
      if(m.type!==3&&!m.summoned&&(m.delay-=dt)<=0&&dist(m.home,hero)>230){
        Object.assign(m,m.home,{hp:m.max,wind:0,cd:1,hit:0});
      }
      continue;
    }
    const d=dist(m,hero), giant=m.type===3,range=m.radius+38;
    m.hit-=dt;m.cd-=dt;
    if(d>m.range&&(!giant||dist(hero,m.home)>331)){m.wind=0;continue}
    if(giant){
      if(!m.hush&&!m.anger&&m.hp<=m.max/2){
        m.anger=true;toast(story?'Veyr · “Even the good parts, Steve.”':m.name+' called for help!');
        spawn(0,962,710,true);spawn(0,1230,730,true);
      }
      if((m.quake-=dt)<=0){
        slam=m.hush?{x:m.x,y:m.y,left:1.36,r:240,inner:126}:{x:hero.x,y:hero.y,left:1.36,r:100,inner:0};
        m.quake=m.hush?2.9:m.anger?3.15:4.3;
        if(m.hush){tone(330,1.25,.07);tone(495,.82,.05,'sine',.14)}
        else tone(82,.45,.08,'triangle');
      }
    }
    // A close encounter must leave both silhouettes visible, even during assisted walks.
    if(d<range-4){
      const angle=Math.atan2(m.y-hero.y,m.x-hero.x),correction=Math.min(400*dt,range-4-d);
      const x=m.x+Math.cos(angle)*correction,y=m.y+Math.sin(angle)*correction;
      if(ground(x,y)&&(!giant||Math.hypot(x-m.home.x,y-m.home.y)<202)){m.x=x;m.y=y}
    }
    if(m.wind>0){
      m.wind-=dt;
      if(m.wind<=0&&d<range+14)hurt(m.damage);
    }else if(d<range){
      if(m.cd<=0){m.wind=giant?.6:.39;m.cd=giant?1.36:1.49}
    }else if(m.type===2&&d<240){
      if(m.cd<=0){
        shots.push({x:m.x,y:m.y,kind:'curse',angle:Math.atan2(hero.y-m.y,hero.x-m.x),left:2.2,speed:162,base:m.damage});m.cd=2.6;
      }
    }else{
      const dir=Math.atan2(hero.y-m.y,hero.x-m.x),speed=m.speed*dt*(m.anger?1.65:1);
      const x=m.x+speed*Math.cos(dir),y=m.y+speed*Math.sin(dir);
      if(walkable(x,y)&&(!giant||Math.hypot(x-m.home.x,y-m.home.y)<192)){
        m.x=x;m.y=y;
        for(const n of mobs)if(n!==m&&n.hp>0&&dist(n,m)<m.radius+n.radius){
          const away=Math.atan2(m.y-n.y,m.x-n.x)+.32;
          const nx=m.x+speed*Math.cos(away),ny=m.y+speed*Math.sin(away);
          if(walkable(nx,ny)){m.x=nx;m.y=ny}
        }
      }
    }
  }
  if(slam&&(slam.left-=dt)<=0){
    const d=dist(slam,hero);
    if(d>=slam.inner&&d<slam.r)hurt(slam.inner?18:29);
    effect('ring',slam.x,slam.y,.35,'#ff4555',slam.r);slam=null;
  }
}
function tick(dt){
  elapsed+=dt;
  move(dt);
  if(modal.open||crossing)return;
  hero.inv-=dt;hero.swing-=dt;
  hero.cool.forEach((v,i)=>hero.cool[i]=Math.max(0,v-dt));
  if(attackHeld||down.has('j'))action('j');
  if(modal.open)return;
  if(Math.floor(elapsed*2)!==Math.floor((elapsed-dt)*2)){
    hero.mp=Math.min(maxMP(),hero.mp+1);
    if(!island)hero.hp=Math.min(maxHP(),hero.hp+1);
  }
  if(island&&!modal.open)enemies(dt);
  for(const s of shots){
    s.x+=Math.cos(s.angle)*dt*s.speed;s.y+=Math.sin(s.angle)*dt*s.speed;
    s.left-=dt;
    if(!ground(s.x,s.y))s.left=0;
    if(s.kind==='curse'){
      if(dist(hero,s)<32){hurt(s.base);s.left=0}
      continue;
    }
    const hit=island&&mobs.find(m=>m.hp>0&&dist(m,s)<m.radius+16);
    if(hit)s.left=0;
    if(s.kind==='fire'&&s.left<=0){
      effect('burst',s.x,s.y,.38,'#ff831e',110);
      if(island)for(const m of mobs)if(dist(s,m)<104+m.radius)damage(m,s.base,.15);
    }else if(hit)damage(hit,s.base,s.kind==='arrow'?.3:.1);
  }
  shots=shots.filter(s=>s.left>0);
  effects=effects.filter(e=>(e.left-=dt)>0);
}
