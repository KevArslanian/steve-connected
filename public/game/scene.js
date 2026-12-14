"use strict";
const screenCanvas=$('#world'), ctx=screenCanvas.getContext('2d',{alpha:false});
const art={}, camera={x:0,y:0,z:1};
let width,height,dpr,labels=[];
const files={keepers:'/assets/keepers.webp',attic:'/assets/attic.webp',eclipse:'/assets/eclipse.webp',guides:'/assets/guides.webp',bay:'/assets/bay.webp',homeward:'/assets/homeward.webp',vessel:'/assets/vessel.webp',title:'/assets/title.webp',town:'/assets/harbour.webp',island:'/assets/isle.webp',people:'/assets/cast.webp',hiker:'/assets/hiker.webp',items:'/assets/items.png'};
const sprites=[
  [93,63,256,280],[420,0,247,351],[767,8,264,344],[1130,11,258,341],
  [66,366,266,347],[420,368,240,346],[760,439,280,235],[1117,390,280,284],
  [38,802,307,241],[351,784,387,224],[753,730,293,335],[1070,719,374,342],[31,25,369,355],[460,1,252,399],[0,0,887,887],[887,0,887,887]
];
const townLights=[[253,231],[347,229],[733,234],[877,234],[1219,246],[1308,245],[147,647],[252,647],[393,653],[522,650],[1266,642],[1352,642],[975,821]];
const isleLights=[[266,640],[150,831],[900,510],[1321,510],[896,831],[1318,831]];
const flakes=Array.from({length:320},()=>({x:Math.random(),y:Math.random(),z:Math.random()*.83+.17}));
function focusCamera(dt,snap){
  const z=camera.z, w=width/z,h=height/z;
  const tx=clamp(hero.x-w*.5,0,1536-w);
  const ty=clamp(hero.y-h*(height<530?.57:.54),0,1024-h);
  const f=snap||reduced?1:1-Math.exp(-dt*9);
  camera.x+=(tx-camera.x)*f;camera.y+=(ty-camera.y)*f;
}
function resize(){
  width=screenCanvas.clientWidth;height=screenCanvas.clientHeight;dpr=Math.min(devicePixelRatio,1.65);
  screenCanvas.width=Math.round(width*dpr);screenCanvas.height=Math.round(height*dpr);
  camera.z=Math.max(width/1536,height/1024,Math.min(1.5,width/1260,height/790),Math.min(.83,height/550));
  focusCamera(0,true);
}
function sprite(c,id,x,y,h){
  const [sx,sy,w,sh]=sprites[id],d=h*w/sh;
  c.drawImage(id>=14?art.keepers:id>=12?art.guides:art.people,sx,sy,w,sh,Math.round(x-d/2),Math.round(y-h),Math.round(d),Math.round(h));
}
function portrait(canvas,id){
  const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  c.clearRect(0,0,w,h);
  if(id===-1)c.drawImage(art.hiker,104,12,240,240,0,0,w,h);
  else sprite(c,id,w/2,h,Math.min(h,w*sprites[id][3]/sprites[id][2]));
}
function icon(c,id){
  c.clearRect(0,0,16,16);c.imageSmoothingEnabled=false;
  if(Number.isInteger(id))c.drawImage(art.items,id*16,0,16,16,0,0,16,16);
  else{
    const shapes={
      whirl:['#61dbff','M1 6h2v-2h2v-1h7v2h2v2h1v5h-2v1h-3v-2h2v-4h-2v-1H6v1H4v3h2v1h3v2H4v-1H2v-2H1z'],
      fire:['#ff712b','M7 1h2v2h2v2h1v3h1V5h1v7h-2v2H4v-2H2V6h1v2h1V6h2V4h1z'],
      heal:['#6fe9a4','M6 2h4v4h4v4h-4v4H6v-4H2V6h4z'],
      storm:['#ffe35f','M7 1h6L9 6h4L5 15l2-6H3z'],
      swap:['#a9d9ff','M2 4h8V1l5 4-5 4V6H2z M14 10H6V7l-5 4 5 4v-3h8z']};
    const [color,d]=shapes[id];c.fillStyle=color;c.fill(new Path2D(d));
    if(id==='fire'){c.fillStyle='#ffe55f';c.fill(new Path2D('M8 7l3 5v2H6v-3z'))}
  }
}
function rect(x,y,w,h,color){
  ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
}
function ellipse(x,y,w,h,color){
  ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();
}
function light(x,y,r,color,strength){
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,color+'00');
  ctx.globalAlpha=strength;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.globalAlpha=1;
}
function star(x,y,s,color){
  rect(x-s*2,y-s*.5,s*4,s,color);rect(x-s*.5,y-s*2,s,s*4,color);
}
function snow(){
  if(reduced)return;
  const n=Math.min(300,Math.round(width*height/7250)+24);
  for(let i=0;i<n;i++){
    const p=flakes[i],s=1+Math.floor(p.z*3);
    const x=((p.x*width+clock*16*p.z+Math.sin(p.y*78+clock*.6)*14+width*2)%(width+8))-4;
    const y=(p.y*height+clock*(10+p.z*29))%(height+8)-4;
    ctx.globalAlpha=.26+p.z*.6;
    rect(x,y,s,s,'#fffefa');
  }
  ctx.globalAlpha=1;
}
function titleScene(sceneIndex,sceneStart){
  const danger=sceneIndex===1, outside=sceneIndex>=2;
  const image=danger?art.eclipse:outside?art.title:art.attic;
  const portraitView=width/height<=1.2,opening=sceneIndex<0;
  const size=portraitView?(opening?.66:.82):1;
  const scale=Math.max(width/1672,height*size/941);
  const w=1672*scale,h=941*scale;
  const focus=danger?.55:outside?.74:.703;
  const x=clamp(width*(portraitView?.5:opening?.70:focus)-w*focus,width-w,0);
  const y=portraitView?(opening?(height-h)*.47:0):Math.min(0,(height-h)*.48);
  rect(0,0,width,height,'#0b1030');
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
  ctx.drawImage(image,0,0,1672,941);
  if(!reduced){
    if(danger){
      const t=clock-sceneStart;
      light(999,196,130,'#fd225c',.12+.06*Math.sin(3*t));
      for(let i=0;i<60;i++){
        const p=flakes[i],a=(t*.33+p.x)%1;
        const xx=1003-185*a+Math.sin(a*7+i)*p.y*135,yy=530-231*a+p.z*60;
        ctx.globalAlpha=Math.sin(Math.PI*a)*.92;
        star(xx,yy,1+p.z*2,'#ffe794');
      }
      ctx.globalAlpha=1;
    }else if(!outside){
      // Keep snowfall beyond the window frame and leave the interior still.
      ctx.save();
      ctx.beginPath();ctx.rect(968,156,310,145);ctx.rect(1325,95,317,187);
      ctx.rect(970,333,300,50);ctx.rect(1324,320,318,173);ctx.clip();
      for(let i=0;i<124;i++){
        const p=flakes[i],s=1+Math.floor(3*p.z);
        rect(960+(p.x*693+clock*8)%693,80+(p.y*410+clock*(13+p.z*35))%410,s,s,'#d1ecffca');
      }
      light(1615,344,34,'#ffe88a',.42+.4*Math.sin(clock*1.2));
      ctx.restore();
      for(let i=0;i<13;i++){
        const a=(i/13+clock*.21)%1;
        ctx.globalAlpha=(1-a)*.42;
        rect(810+a*14+Math.sin(clock*2.1+9*a)*8,709-a*74,4+9*a,6,'#fff4e7');
      }
      ctx.globalAlpha=1;
      light(731,600,155,'#ff9937',.115+.035*Math.sin(clock*3));
      light(937,556,123,'#58fbc1',.07+.04*Math.sin(3*clock));
      if(clock%1.38<.9)rect(920,564,9,10,'#72efb2');
      for(let i=0;i<19;i++){
        const p=flakes[i];
        rect(1337+300*p.x+Math.sin(clock+i)*5,499+73*p.y,5+Math.sin(i+clock)*4,2,'#ffcb7766');
      }
    }
  }
  ctx.restore();
  if(outside)snow();
  if(portraitView){
    const shade=ctx.createLinearGradient(0,0,0,height);
    if(opening){shade.addColorStop(.17,'#0b1030');shade.addColorStop(.37,'#0b103000')}
    shade.addColorStop(.62,'#0b103000');shade.addColorStop(.81,'#0b1030');
    ctx.fillStyle=shade;ctx.fillRect(0,0,width,height);
  }
}
function ambience(){
  if(reduced)return;
  for(const [x,y] of island?isleLights:townLights){
    light(x,y,island?48:39,island?'#f36fff':'#ffad2d',.28+.1*Math.sin(3*clock+x));
    if(island)for(let j=0;j<4;j++){
      const k=(.49*clock+j*.27+x)%1;
      rect(x+Math.sin(7*k+x)*7,y-k*47,3,4,'#ffcaff');
    }
  }
  if(!island){
    light(803,248,68,'#ffad28',.26+.11*Math.sin(clock*4));
    for(let i=0;i<18;i++){
      const t=(i*.29+clock*.64)%1;
      rect(792+i%7*4+Math.sin(t*6+i)*6,266-58*t,3,4,'#ffe885');
    }
    for(const [x,y] of [[94,458],[1425,462],[208,18],[696,13],[903,13]]){
      for(let i=0;i<9;i++){
        const k=(clock*.186+i/9)%1,u=x+Math.sin(k*7)*6+38*k*k,v=y-k*89;
        ctx.globalAlpha=.4*(1-k);rect(u-8*k,v,9+20*k,8+11*k,'#d2e4ff');
      }
    }
    ctx.globalAlpha=1;
    for(let i=0;i<95;i++){
      const p=flakes[i],x=p.x*1350+110,y=835+p.y*159;
      if(x>650&&x<855||x>881&&x<1170&&y<932)continue;
      const phase=Math.sin(i+clock*1.7);
      if(phase>.1)rect(x+phase*8,y,phase*14,2,i%3?'#92ecff99':'#ffe49aa6');
    }
  }else{
    light(163,148,112,'#46e8ff',.28+.17*Math.sin(clock));
    for(let i=0;i<45;i++){
      const p=flakes[i];
      const k=(clock*.18+p.z)%1;
      ctx.globalAlpha=.7*Math.sin(k*Math.PI);
      star(p.x*1490,220+p.y*790-68*k,1.6,i%2?'#73faff':'#fffde1');
    }
    ctx.globalAlpha=1;
  }
}
function mark(x,y,text,highlight=false,who=null){
  const font=clamp(22/camera.z,17,26);
  ctx.font=font+'px Jersey';ctx.textAlign='center';ctx.textBaseline='middle';
  const w=Math.ceil(ctx.measureText(text).width)+19,h=font+6;
  if(who){
    const a=camera.x,b=a+width/camera.z;
    if(x<a+10||x>b-10)return;
    x=clamp(x,a+w/2+5,b-w/2-5);
  }
  const c=highlight?'#ffcb55':'#132641';
  rect(x-w/2-2,y-h-2,w+4,h+4,'#0e1930');
  rect(x-w/2,y-h,w,h,c);rect(x-5,y+2,10,4,'#0e1930');rect(x-3,y+6,6,3,'#0e1930');
  ctx.fillStyle=highlight?'#101c39':'#fff9ea';ctx.fillText(text,Math.round(x),Math.round(y-h/2+.8));
  if(who)labels.push({x,y,w,h,who});
}
function actor(){
  const {x,y,walk,dir}=hero;
  const frame=[0,1,0,2][Math.floor(walk/23)%4],sy=[6,418,825,418][dir],lift=frame===0?0:2;
  ellipse(x,y-2,23,7,'#2f498a55');
  if(near||!elapsed||elapsed<3){
    ctx.strokeStyle='#ffb332';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(x,y-3,29,10,0,0,2*Math.PI);ctx.stroke();
  }
  ctx.save();ctx.translate(Math.round(x),Math.round(y-lift));
  if(hero.inv>0&&hero.inv<=.65&&hero.hp<maxHP())ctx.globalAlpha=.77;
  if(dir===3)ctx.scale(-1,1);
  ctx.drawImage(art.hiker,100+405*frame,sy,246,402,-26,-85,52,85);
  ctx.restore();
  if(island||hero.swing>0){
    const side=dir===3?-1:1;
    ctx.save();ctx.imageSmoothingEnabled=false;
    ctx.translate(x+side*16,y-28);
    if(hero.swing>0)ctx.rotate(hero.angle+.78+(hero.swing/.23-.5)*1.75);
    else{ctx.scale(side,1);ctx.rotate(.27)}
    ctx.drawImage(art.items,32+hero.weapon*16,0,16,16,-5,-40,45,45);
    ctx.restore();
  }
}
function renderMob(m){
  const {x,y,type,seed}=m, big=type===3;
  const floatY=(type===1||type===2?9:2)+(reduced?0:Math.sin(clock*(type===1?6:3)+seed)*(type===1?6:3));
  const h=m.hush?135:[49,47,80,163][type],top=y-h-floatY;
  ellipse(x,y,m.radius,7+big*6,'#2714516e');
  if(m.wind>0)ellipse(x,y-4,m.radius+19,17,'#e42c5977');
  if(m.hit>0&& !reduced)ctx.globalAlpha=.67;
  sprite(ctx,big&&story?(m.hush?14:15):type+8,x,y-floatY,h);ctx.globalAlpha=1;
  if(!big&&(m.hp<m.max||dist(hero,m)<m.range)){
    rect(x-25,top-12,50,8,'#14213c');rect(x-23,top-10,46*m.hp/m.max,4,'#ff5757');
  }
  if(m.wind>0)mark(x,top-17,'!',true);
  if(big&&dist(hero,m)>340)mark(x,top-13,m.name);
}
function renderFx(e){
  const {x,y,color,value,angle}=e,t=1-e.left/e.life;
  ctx.globalAlpha=Math.min(1,e.left*6);
  if(e.type==='text'){
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='31px Jersey';ctx.lineWidth=5;
    ctx.strokeStyle='#111936';ctx.fillStyle=color;
    ctx.strokeText(value,x,y-38*t);ctx.fillText(value,x,y-38*t);
  }else if(e.type==='ring'||e.type==='slash'){
    const slash=e.type==='slash';
    ctx.beginPath();ctx.arc(x,y,value*(slash?.96:.4+t*.6),slash?angle-1.44+t*.52:0,slash?angle+.8+t*.62:Math.PI*2);
    ctx.strokeStyle=color;ctx.lineWidth=3+8*(1-t);ctx.stroke();
  }else if(e.type==='burst'){
    for(let i=0;i<15;i++){
      const a=i*2.4,r=value*(.44+i%4*.14)*(1-(1-t)**2),s=3+(1-t)*5;
      rect(x+Math.cos(a)*r,y+Math.sin(a)*r+13*t*t,s,s,i%3?color:'#fff9d7');
    }
  }else if(e.type==='lightning'){
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineWidth=6;ctx.strokeStyle=color;
    for(let i=1;i<13;i++)ctx.lineTo(x+(i%2?1:-1)*i*3,y-i*33);
    ctx.stroke();
  }
  ctx.globalAlpha=1;
}
function renderScene(){
  ctx.setTransform(dpr,0,0,dpr,0,0);
  if(projection){drawProjection();return}
  if(!playing){titleScene(sceneIndex,sceneStart);return}
  if(crossing){crossingScene();return}
  labels=[];
  ctx.save();
  const z=camera.z;
  ctx.scale(z,z);ctx.translate(-camera.x,-camera.y);
  ctx.drawImage(island?art.island:art.town,0,0);
  ambience();
  for(const e of effects)if(e.type==='print'&&!reduced){
    ctx.globalAlpha=e.left/e.life*.45;rect(e.x-3,e.y-3,6,9,e.color);ctx.globalAlpha=1;
  }
  if(route.length){
    for(let i=0;i<route.length;i+=2)rect(route[i].x-2,route[i].y-2,5,5,'#1c497990');
    ellipse(route[0].x,route[0].y,11,5,'#ffb52a');
  }
  if(slam){
    const {x,y,r,inner,left}=slam;
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);
    if(inner){ctx.moveTo(x+inner,y);ctx.arc(x,y,inner,0,Math.PI*2)}
    ctx.fillStyle='#ec154744';ctx.fill('evenodd');
    ctx.strokeStyle='#b91b45';ctx.lineWidth=4;ctx.stroke();
    const wave=inner+(r-inner)*(1-left/1.36);
    ctx.beginPath();ctx.arc(x,y,wave,0,Math.PI*2);ctx.strokeStyle='#ff465d';ctx.stroke();
  }
  if(!island)for(const g of visibleGems())if(!g.done){
    const y=g.y-19+(reduced?0:Math.sin(clock*2+g.id)*4);
    ellipse(g.x,g.y,12,4,'#23538c44');
    light(g.x,y,31,'#ffc832',.72);
    for(let j=-4;j<=4;j++){
      const w=(5-Math.abs(j))*3;
      rect(g.x-w,y+4*j,2*w,4,'#773f21');
      if(w>3){rect(g.x-w+3,y+4*j,2*w-6,4,'#ef8621');rect(g.x-w+3,y+4*j,w-2,4,'#ffe15c')}
    }
    rect(g.x-5,y-5,5,7,'#fff8c1');
    if(!reduced&&Math.sin(clock*3+g.id)>0)star(g.x+10,y-11,2.5,'white');
  }
  const actors=island?[...chests,...mobs.filter(m=>m.hp>0)]:[...residents(),hero];
  for(const n of actors.sort((a,b)=>a.y-b.y)){
    if(n===hero){actor();continue}
    if(n.type!=null){renderMob(n);continue}
    const h=island?44:(n.id===0?60:70);
    ellipse(n.x,n.y-2,24,7,'#29428655');
    sprite(ctx,island?6+Number(!!n.open):n.id,n.x,n.y+(n.id===12&&!island&&!reduced?Math.sin(clock*3)*4:0),h);
  }
  if(island)actor();
  if(!island)for(const n of residents()){
    const y=n.y-(n.id?83:74);
    if(Math.abs(hero.x-n.x)<73&&hero.y>y-32&&hero.y<y+78)continue;
    mark(n.x,y,n.section,n===near,n);
    if(n.done)star(n.x+29,n.y-50,3,'#ffb223');
  }
  const f=ferry();
  if(!island&&(!story||chapter>=3)&&near!==f&&width>750&&(f.y-camera.y)*z<height-104)mark(f.x,f.y-36,'Ferry',false,f);
  for(const s of shots){
    const color={arrow:'#fffdf0',bolt:'#34dcff',curse:'#b437ed',fire:'#ff7623'}[s.kind];
    light(s.x,s.y-23,28,color,.76);
    for(let i=0;i<5;i++)rect(s.x-5-Math.cos(s.angle)*5*i,s.y-28-Math.sin(s.angle)*5*i,12-i*2,12-i*2,i===0?'white':color);
  }
  for(const e of effects)if(e.type!=='print')renderFx(e);
  ctx.restore();
  snow();
}
function map(canvas){
  const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  c.drawImage(island?art.island:art.town,0,0,w,h);
  function dot(obj,color,size=5){
    const x=Math.round(obj.x*w/1536),y=Math.round(obj.y*h/1024),r=Math.round(size*w/324);
    c.fillStyle='#101c39';c.fillRect(x-r-2,y-r-2,r*2+4,r*2+4);
    c.fillStyle=color;c.fillRect(x-r,y-r,2*r,2*r);
  }
  if(island){
    mobs.filter(m=>m.hp>0).forEach(m=>dot(m,m.type===3?'#ff314e':'#b85cff',m.type===3?8:3));
    chests.filter(n=>!n.open).forEach(n=>dot(n,'#ffc332'));
  }else{
    residents().forEach(n=>dot(n,n.done?'#73dbb8':'#fff8f0'));
    if(story)visibleGems().forEach(n=>{if(!n.done)dot(n,'#ffc332')});
  }
  dot(ferry(),'#58d8ff',5);dot(hero,'#ff7224',7);
}
function harbourLight(t){
  const angle=t*1.27-1.1, sweep=Math.cos(angle), front=Math.max(0,Math.sin(angle));
  ctx.save();
  ctx.translate(538,192);
  ctx.scale(sweep,1);
  const beam=ctx.createLinearGradient(0,0,730,0);
  beam.addColorStop(0,'#ffdc85ab');beam.addColorStop(1,'#ffdc8500');
  ctx.fillStyle=beam;
  ctx.beginPath();ctx.moveTo(0,-9);ctx.lineTo(730,-100);ctx.lineTo(730,112);ctx.lineTo(0,9);ctx.fill();
  ctx.restore();
  light(538,192,94,'#ffbe46',.36+.55*front**8);
  light(538,192,39,'#fffac1',.48+.5*front**8);
  for(let i=0;i<4;i++){
    const x=540+t*78-i*56,y=110+Math.sin(t*1.7+i)*8+[0,-23,9,29][i];
    const lift=Math.round(2*Math.sin(t*6+i*1.3));
    for(let j=-3;j<=3;j++)rect(x+j*4,y-Math.round(lift*Math.abs(j)/3)*4,5,4,'#392e54');
  }
}
function bugwoodLight(t){
  const pulse=.5+.5*Math.cos(t*3.4);
  for(const x of [1040,1372])light(x,370,65,'#c53bff',.2+.35*pulse);
  light(1233,302,89,'#c454ff',.1+.4*pulse);
  star(1233,303,2+1.5*pulse,'#ffcfff');
  for(let i=0;i<24;i++){
    const a=flakes[i];
    ctx.globalAlpha=.25+.65*Math.sin(t*2+i)**2;
    star(260+a.x*1140,10+a.y*155,1+2*a.z,'#c5faff');
  }
  ctx.globalAlpha=1;
}
function sea(t,progress,dir){
  const returning=dir<0;
  const w=Math.max(width*1.09,height*1672/941),h=Math.min(w*941/1672,height*1.32);
  // Keep the lighthouse or castle inside the crop throughout a portrait crossing.
  const focus=returning?538:1233,wide=clamp((width/height-.55)/.8,0,1);
  const target=width*(returning?.57-.29*wide:.58+.21*wide),travel=.065*width;
  const start=clamp(target-w*focus/1672,width-w+(returning?0:travel),returning?-travel:0);
  const x=start-dir*progress*travel,y=(height-h)*.27;
  ctx.drawImage(returning?art.homeward:art.bay,x,y,w,h);
  ctx.save();ctx.translate(x,y);ctx.scale(w/1672,h/941);
  if(returning)harbourLight(t);else bugwoodLight(t);
  ctx.restore();

  // Short highlights stay on the water projected below each source of light.
  const horizon=y+h*(returning?.47:.465),seaHeight=height-horizon;
  for(let i=0;i<165;i++){
    const a=flakes[i],d=a.y*a.y;
    const glint=i<58;
    const sx=glint?x+w*(focus/1672+(a.x-.5)*(.035+.11*d)):
      ((a.x*width-dir*t*(6+d*68)+width*3)%(width+70))-35;
    const sy=horizon+seaHeight*d*(glint?.56:1)+Math.sin(2*t+i)*1.6;
    ctx.globalAlpha=(glint?.55:.33)*Math.sin(t*2.5+i*2.18)**2*(1-d*.65);
    rect(sx,sy,(3+a.z*19)*(1+d),1.5+d*2,glint?(returning?'#ffae55':'#e8a1ff'):(returning?'#81b9ec':'#76ede9'));
  }
  ctx.globalAlpha=1;
}
function pennant(t){
  for(let i=0;i<33;i++){
    const d=i/33, wave=Math.sin(10*d-t*8)*(6+12*d);
    const x=295-6*i,y=Math.round((35+30*d+wave)/4)*4,h=4*Math.round(10*(1-d));
    rect(x,y-4,9,5,'#210f28');
    rect(x,y+h,9,5,'#210f28');
    rect(x-1,y,10,h,Math.cos(10*d-t*8)>.2?'#ff3925':'#c61c23');
    if(h>8)rect(x,y,9,4,'#ff6742');
  }
}
function ferryScene(t){
  const pitch=Math.cos(t*3.8)*.017,heave=Math.sin(t*3.8)*5+Math.sin(t*1.4)*3;
  ellipse(0,2,327,19,'#0313307d');
  // Broken bands reflect the hull and the two lanterns below the waterline.
  for(let i=0;i<27;i++){
    const dx=Math.sin(t*4-i)*(.7*i+4),alpha=.39*(1-i/27);
    ctx.globalAlpha=alpha;
    ctx.drawImage(art.vessel,0,511-i*9,720,8,-360+dx,i*7,720,6);
    ctx.globalAlpha=alpha*1.65;
    for(const lamp of [-326,321])rect(lamp+dx-i*.6,i*7,11+9*Math.sin(i+t*3),4,'#ffb135');
  }
  ctx.globalAlpha=1;
  ctx.save();ctx.translate(0,heave);ctx.rotate(pitch);ctx.translate(-360,-510);
  // The top left of the source sprite holds the old, stationary flag.
  ctx.drawImage(art.vessel,294,0,426,120,294,0,426,120);
  ctx.drawImage(art.vessel,0,120,720,410,0,120,720,410);
  pennant(t);
  for(const [x,y] of [[33,390],[118,390],[261,355],[681,396]]){
    light(x,y,61,'#ffab24',.27+.09*Math.sin(t*5+x));
  }
  for(let i=0;i<16;i++){
    const age=(t*.56+i/16)%1,s=10+24*age;
    ctx.globalAlpha=(1-age)*.32;
    rect(105-108*age+9*Math.sin(10*age+t*3),296-71*age-s,s,s*.8,'#d7e0f3');
  }
  ctx.restore();
  // Foam fans out from the bow, with a longer and softer trail astern.
  for(let i=0;i<138;i++){
    const a=flakes[i],u=(a.x+t*.44)%1;
    const x=215-u*1230,y=6+Math.sin(5*t+i)*5+(a.y-.34)*(8+111*u);
    ctx.globalAlpha=(1-u)**1.5;
    rect(x,y,10+a.z*45,3+4*a.y,i%3?'#acf1ff':'#4c96e4');
  }
  for(let i=0;i<35;i++){
    const a=flakes[i],u=(a.x+t*1.7)%1;
    ctx.globalAlpha=1-u;
    rect(199+a.z*35+u*62,1-4*u*(1-u)*(7+33*a.y),6,5,'#ebffff');
  }
  ctx.globalAlpha=1;
}
function crossingScene(returning=island,p=clamp((performance.now()-departed)/sailingDuration,0,1)){
  const t=p*sailingDuration/1000;
  const progress=p-.045*Math.sin(2*Math.PI*p),dir=returning?-1:1;
  sea(t,progress,dir);
  const size=Math.min(height*.49,width*.69);
  const distance=Math.min(width*.46,width-size*.96);
  ctx.save();
  ctx.translate(width*.5+dir*(progress-.5)*distance,height*.729);
  ctx.scale(dir*size/720,size/720);
  ferryScene(t);
  ctx.restore();
  if(!returning)snow();
  const fade=1-Math.min(1,p*15,(1-p)*15);
  if(!projection&&fade>0){ctx.globalAlpha=fade;rect(0,0,width,height,'#101c39');ctx.globalAlpha=1}
}
