
const narrow = matchMedia('(max-width: 480px)');
const dateFormat = new Intl.DateTimeFormat('en-US', {month:'short',day:'numeric',timeZone:'UTC'});

// Generate one repeatable example, independent of any personal GitHub account.
function drawCalendar() {
  const calendar = document.querySelector('.calendar');
  if (!calendar) return;
  const dayInfo = document.querySelector('#day-info');
  calendar.replaceChildren();
  const split = narrow.matches;
  let total = 0;
  for (let group = 0; group <= Number(split); group++) for (const [row, label] of [[3,'Mon'],[5,'Wed'],[7,'Fri']]) {
    const tag = document.createElement('span');
    tag.style.gridArea = (row + 8 * group) + ' / 1';
    tag.textContent = label;
    calendar.append(tag);
  }
  for (let i = 0; i < 365; i++) {
    const date = new Date(Date.UTC(2026,0,i+1));
    const secondHalf = split && i >= 181;
    const row = secondHalf ? 9 : 1;
    const col = Math.floor((secondHalf ? i - 181 + 3 : i + 4) / 7) + 2;
    if (date.getUTCDate() === 1) {
      const tag = document.createElement('span');
      tag.style.gridArea = row + ' / ' + col;
      tag.textContent = dateFormat.format(date).slice(0,3);
      calendar.append(tag);
    }
    const cell = document.createElement('i');
    cell.style.setProperty('--start', date.getUTCMonth());
    const weekday = date.getUTCDay();
    const n = Math.sin(1741 * i + 5) * 12345;
    const value = Math.floor(Math.pow(n - Math.floor(n), 2.5) * (weekday % 6 ? 13 : 4));
    total += value;
    cell.dataset.level = value === 0 ? 0 : value < 4 ? 1 : value < 8 ? 2 : value < 12 ? 3 : 4;
    cell.dataset.caption = dateFormat.format(date) + ' · ' + value + (value === 1 ? ' contribution' : ' contributions');
    cell.style.gridArea = (weekday + row + 1) + ' / ' + col;
    calendar.append(cell);
  }
  const summary = total.toLocaleString('en-US') + ' contributions · Jan – Dec';
  dayInfo.textContent = summary;
  calendar.setAttribute('aria-label', 'Sample activity, ' + summary + ' 2026');
  calendar.onpointerover = event => dayInfo.textContent = event.target.dataset.caption || summary;
  calendar.onpointerleave = () => dayInfo.textContent = summary;
}
narrow.addEventListener('change', drawCalendar);
