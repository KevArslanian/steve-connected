if('serviceWorker' in navigator)navigator.serviceWorker.register('/offline-worker.js').catch(()=>{})
document.getElementById('retry')?.addEventListener('click',()=>{
  if(location.pathname==='/offline')location.replace('/')
  else location.reload()
})
