const $=s=>document.querySelector(s)
const escapeText=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const e=escapeText
const day=n=>new Date(Date.now()+n*86400000+25200000).toISOString().slice(0,10)
const fmt=(v,opts={day:'numeric',month:'short'})=>new Date(v).toLocaleDateString('en-GB',{...opts,timeZone:'Asia/Jakarta'})
const time=t=>new Date(t).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Jakarta'})
const brand='<a class="brand" href="/">STEVE<span>.DEV</span></a>'
const bit='<span class="bit" aria-hidden="true"></span>'
const button=(action,label,style='')=>'<button type="button" data-action="'+action+'" class="'+style+'">'+label+'</button>'
function choices(list,value){
  return list.map(v=>'<option'+(String(v)===String(value)?' selected':'')+'>'+e(v)+'</option>').join('')
}
async function api(path,data,key){
  const headers={}
  if(key)headers.Authorization='Bearer '+key
  if(data)headers['Content-Type']='application/json'
  const response=await fetch('/api/'+path,{headers,method:data?'POST':'GET',body:data?JSON.stringify(data):null})
  const result=await response.json()
  if(!response.ok)throw Object.assign(new Error(result.error),{status:response.status})
  return result
}
let noticeTimer
function notice(text,error=false){
  const out=$('#notice')
  clearTimeout(noticeTimer);out.hidden=false;out.textContent=text;out.classList.toggle('error',error)
  noticeTimer=setTimeout(()=>out.hidden=true,error?8500:3300)
}
function bitImage(){
  const art=document.createElement('canvas')
  art.width=256;art.height=280
  const img=new Image()
  img.onload=()=>{
    art.getContext('2d').drawImage(img,93,63,256,280,0,0,256,280)
    document.documentElement.style.setProperty('--bit','url('+art.toDataURL()+')')
  }
  img.src='/assets/cast.webp'
}
bitImage()
