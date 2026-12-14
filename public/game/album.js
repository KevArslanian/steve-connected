'use strict'
const films=[
  {name:'The attic',art:'attic',scene:0},
  {name:'Veyr arrives',art:'eclipse',scene:1},
  {name:'Harbour at dawn',art:'title',scene:2},
  {name:'Sail to Bugwood Isle',art:'bay'},
  {name:'Ending · A seat for Steve',art:'memory-4',scene:3},
  {name:'Return to Harbour Town',art:'homeward'}
]
let albumTab='album',selected=0,projection=null
const playIcon='<svg aria-hidden="true"><use href="#playIcon"/></svg>'
function settings(focus){
  const toggle=(id,label,on)=>'<button class="setting" data-do="'+id+'" aria-pressed="'+on+'"><svg aria-hidden="true"><use href="#'+(id==='audio'?(on?'sound':'mute'):'snow')+'"/></svg>'+label+'<span>'+(on?'On':'Off')+'</span></button>'
  show('settings','Settings','Steve Quest',null,
    '<button class="open-album" data-do="album"><span class="still-image attic"></span><span>Replay cutscenes<small>Open scene album</small></span>'+playIcon+'</button>'+
    toggle('audio','Sound',audioOn)+toggle('motion','Ambient motion',!reduced),
    (playing?btn('menu','Game menu'):'')+btn('close',playing?'Resume':'Done','gold'))
  if(focus)content.querySelector('[data-do="'+focus+'"]').focus({preventScroll:true})
}
function album(tab){
  const returning=['screening','print'].includes(modal.dataset.page)
  projection=null
  albumTab=tab
  const photos=tab==='prints'
  const tabs=['album','prints'].map((id,i)=>'<button data-do="'+id+'" aria-pressed="'+(id===tab)+'">'+(i?'Memories':'Cutscenes')+'</button>').join('')
  const list=photos?memories.map(([name],i)=>({name,art:'memory-'+i})):films
  const pictures=list.map(({name,art},i)=>'<button class="frame" data-do="view-'+i+'">'+
    '<span class="still-image '+art+'"><span class="number">0'+(i+1)+'</span>'+(photos?'':playIcon)+'</span>'+
    '<span class="film-label">'+name+'</span></button>').join('')
  show('album','Scene album','Steve Quest',null,
    '<div class="album-tabs">'+tabs+'</div><div class="film-strip">'+pictures+'</div>',
    '<span class="album-note">Includes the ending. Your progress stays the same.</span>'+btn('settings','Settings'))
  if(returning){
    const tile=content.querySelectorAll('.frame')[selected]
    tile.focus({preventScroll:true})
    tile.scrollIntoView({block:'nearest'})
  }else content.querySelector('[aria-pressed=true]').focus({preventScroll:true})
}
function turnPage(step){
  const count=albumTab==='prints'?memories.length:films.length
  viewScene((selected+count+step)%count)
}
function viewScene(index){
  const photos=albumTab==='prints'
  const count=photos?memories.length:films.length
  selected=index
  const nav=btn('view-'+((index+count-1)%count),'Previous')+
    (photos?'':btn('view-'+index,'Replay'))+btn('view-'+((index+1)%count),'Next','gold')
  if(photos){
    const [title,line]=memories[index]
    show('print',title,'Memory '+(index+1)+' / '+count,null,
      '<div class="recollection memory-'+index+'"></div><p>'+line+'</p>',btn('prints','Album')+nav)
    return
  }
  const film=films[index]
  // Reuse the original artwork and sound without calling story or travel actions.
  projection={film,start:clock}
  let caption=''
  if(film.scene!=null){
    const [time,who,line]=film.scene===3?homecoming(checkpoint?.signal||'legacy'):scenes[film.scene]
    caption='<div class="scene-line"><small>'+time+'</small><h3>'+who+'</h3><p>'+line+'</p></div>'
    sceneSound(film.scene)
  }else if(film.art==='homeward')chime(784,659,494,392)
  else chime(293,440,587,880)
  show('screening',film.name,'Scene '+(index+1)+' / '+count,null,caption,btn('album','Album')+nav)
}
function drawProjection(){
  const {film,start}=projection
  if(film.scene!=null)titleScene(film.scene,start)
  else crossingScene(film.art==='homeward',reduced?.5:Math.min(1,(clock-start)*1000/sailingDuration))
}
