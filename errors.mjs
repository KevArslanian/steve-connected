export const pages={
  400:['Invalid request','The address or form data looks incomplete. Check the details and try again.','Did a letter go missing?','wrong'],
  401:['Sign-in required','This page needs an active session. Use your private sign-in address to continue.','I might have dozed off.'],
  403:['Access denied','You don’t have permission to open this page. Ask the person who shared it to check your access.','Paws off this one, please.'],
  404:['Page not found','This link may be out of date. Check the address or head back to Steve’s portfolio.','I even checked under the keyboard.'],
  405:['Method not allowed','This page can’t handle that action. Open the portfolio and follow a link from there.','Wrong way. Follow my paw!'],
  409:['Changes conflict','Another edit was saved first. Copy your changes before you refresh the page.','Two paws on the same key.','wrong'],
  413:['File too large','Choose a smaller file and try uploading it again.','That won’t fit in my bag.','wrong'],
  429:['Too many requests','Wait a minute before trying again.','Time for a catnap.','401'],
  500:['Server error','Something went wrong while loading this page. Try again in a moment.','Is the room spinning?'],
  503:['Temporarily unavailable','The site is taking a short break for maintenance. Please check back soon.','I’ve got my tools.'],
  offline:['Connection lost','Check your connection and make sure the site is running. Then try loading the page again.','Where does this plug go?']
}
export function errorPage(code,preview=false){
  const [title,detail,line,face=code]=pages[code]
  const bar=preview?`<nav aria-label="Preview error pages"><span>Preview</span>${['401','403','404','405','500','503','offline'].map(id=>
    `<a href="/errors/${id}" ${id===code?'aria-current="page"':''}>${id}</a>`).join('')}</nav>`:''
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="robots" content="noindex,nofollow">
  <title>${code} · ${title} | Steve</title>
  <link rel="icon" href="/assets/cursor.svg">
  <link rel="stylesheet" href="/ui.css">
  <link rel="stylesheet" href="/bit.css">
  <link rel="stylesheet" href="/errors.css">
  <script defer src="/bit-art.js"></script>
  <script defer src="/bit.js"></script>
  <script defer src="/connection.js"></script>
</head>
<body>
  ${bar}
  <main>
    <div class="scene">
      <a class="brand" href="/">STEVE<span>.DEV</span></a>
      <div class="companion"><p>${line}</p><span id="bit-home" data-face="${face}"></span></div>
      <span class="hint">Pet Bit or drag to move</span>
    </div>
    <section aria-labelledby="reason">
      <div class="message">
        <p class="code">${code==='offline'?'Offline':code}<i aria-hidden="true"></i></p>
        <h1 id="reason">${title}</h1>
        <p class="detail">${detail}</p>
        <div class="row">
          <a class="btn primary" href="/">Back to portfolio</a>
          ${!preview&&code==='offline'?'<button id="retry">Try again</button>':'<a class="btn" href="/game/">Play Steve Quest</a>'}
        </div>
      </div>
    </section>
  </main>
</body>
</html>`
}
