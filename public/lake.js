function animateLake(scene){
  const canvas=document.createElement('canvas')
  canvas.width=560;canvas.height=116
  scene.append(canvas)
  const c=canvas.getContext('2d')
  const pixel=(x,y,w,h,color)=>{
    c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)
  }
  const ink='#12296d',sail='#fffdf1'
  let time=0,timer
  function draw(){
    c.clearRect(0,0,560,116)
    for(let i=0;i<63;i++){
      const v=Math.sin(time*2.4+i*73)
      const y=101+i%12,x=282+(i*233%153-76)*(1+(y-101)/24)
      if(v>.1)pixel(x+v*3,y,Math.ceil(v*6),1,i%3?'#ffffff':'#528bee')
    }
    for(let i=0;i<8;i++){
      const t=(i/8+time/5)%1
      c.globalAlpha=.7*(1-t)
      pixel(375+t*16+2*Math.sin(t*10),74-t*19,2+Math.floor(6*t),2+Math.floor(t*3),'#fff')
    }
    c.globalAlpha=1
    const x=273+64*Math.sin(time*.104),y=104+Math.sin(time*2)*.6
    c.save()
    c.translate(Math.round(x),Math.round(y))
    if(Math.cos(time*.104)<0)c.scale(-1,1)
    pixel(-12,1,21,1,'#648cdd')
    pixel(-17+Math.sin(time*4)*3,1,6,1,'#fff')
    pixel(-9,-2,19,1,ink);pixel(-8,-1,16,2,ink);pixel(-6,0,12,1,'#2347bb')
    pixel(-1,-20,1,19,ink);pixel(-6,-20,5,2,'#9bea33');pixel(-6,-18,3,1,ink)
    for(let i=0;i<13;i++){
      const n=Math.floor(i*.63)+1
      pixel(-n-1,i-17,n,1,'#3156ba');pixel(-n,i-17,n-1,1,'#a5c4fd')
      pixel(0,i-16,n,1,ink);pixel(0,i-16,n-1,1,sail)
    }
    c.restore()
    for(let i=0;i<4;i++){
      const x=(time*9+185+i*11)%600-18,y=26+Math.sin(time*.5+i)*4+Math.abs(2-i)*4
      const d=Math.round(Math.sin(time*6+i)*1.3)
      pixel(x,y,2,1,ink);pixel(x-2,y+d,2,1,'#3455b4');pixel(x+2,y+d,2,1,'#3455b4')
    }
    time+=.08
  }
  draw()
  const observer=new IntersectionObserver(([entry])=>{
    clearInterval(timer)
    if(entry.isIntersecting&&!still)timer=setInterval(draw,80)
  })
  observer.observe(scene)
  return ()=>{observer.disconnect();clearInterval(timer);canvas.remove()}
}
