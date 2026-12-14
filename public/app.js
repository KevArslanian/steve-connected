const root = document.documentElement;
const menu = document.querySelector('#menu');
const menuButton = document.querySelector('#menu-button');
const links = [...menu.querySelectorAll('a[href^="#"]')];
const sections = links.map(link => document.querySelector(link.hash));

function showMenu(open) {
  menu.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
}
menuButton.addEventListener('click', event => {
  const open = !menu.classList.contains('open');
  showMenu(open);
  if (open && event.detail === 0) links[0].focus();
});
document.addEventListener('click', event => {
  if (!menuButton.contains(event.target)) showMenu(false);
  const link = event.target.closest('a[href^="#"]');
  if (link) {
    // Avoid flying past several screens on a long jump.
    const distance = document.querySelector(link.hash).getBoundingClientRect().top;
    root.classList.toggle('nearby', Math.abs(distance) <= innerHeight);
  }
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    showMenu(false);
    menuButton.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('.header')) showMenu(false);
});

const motionButton = document.querySelector('.motion');
const preference = matchMedia('(prefers-reduced-motion: reduce)');
let paused = false;
try {
  paused = localStorage.getItem('steve-motion') === 'off';
} catch {}
let still = preference.matches || paused;
let scenes;

function setMotion(off) {
  scenes?.revert();
  scenes = undefined;
  still = off;
  activeRole = -1;
  root.classList.toggle('still', off);
  Bit.auto(!off && window === window.top);
  motionButton.title = off ? 'Turn on motion' : 'Turn off motion';
  motionButton.setAttribute('aria-label', motionButton.title);
  motionButton.querySelector('use').setAttribute('href', off ? '#play' : '#pause');
  if (!off && window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    scenes = gsap.context(scrollScenes);
  }
  schedulePaint();
}
motionButton.addEventListener('click', () => {
  paused = !still;
  setMotion(paused);
  try {
    localStorage.setItem('steve-motion', still ? 'off' : 'on');
  } catch {}
});
preference.addEventListener('change', event => setMotion(event.matches || paused));

const bar = document.querySelector('.header');
const progress = bar.querySelector('.read-line');
const walker = bar.querySelector('.walker');
const timeline = document.querySelector('.timeline');
const roles = [...timeline.children];
const steps = document.querySelector('.steps');
const night = document.querySelector('.night');
const day = document.querySelector('.day');
const clamp = n => Math.min(1, Math.max(0, n));
let pending = false;
let activeRole = -1;
let activeLink = -2;
let previousX = 0;

function scrollScenes() {
  const scrub = (trigger, start = 'top 96%', end = 'top 56%') => ({trigger, start, end, scrub:true});
  const landscape = settings => gsap.timeline({defaults:{ease:'none'}, scrollTrigger:settings});
  landscape(scrub(slot, 'clamp(top 35%)', 'bottom top'))
    .to(night.children[0], {yPercent:-6}, 0)
    .to(night.children[1], {yPercent:9}, 0)
    .to(night.children[3], {yPercent:-19}, 0);

  document.querySelectorAll('.timeline article').forEach(article => {
    gsap.from(article, {y:26, ease:'power1.out', scrollTrigger:scrub(article.parentElement)});
  });
  document.querySelectorAll('.skills-list section').forEach((group, i) => {
    gsap.from(group, {y:18 + i * 10, ease:'power1.out', scrollTrigger:scrub(group)});
  });
  gsap.fromTo(calendar, {'--month':0}, {'--month':13, ease:'none', scrollTrigger:scrub(calendar)});
  document.querySelectorAll('.preview img').forEach(image => {
    gsap.from(image, {yPercent:22, scale:.94, transformOrigin:'bottom center', ease:'power1.out',
      scrollTrigger:scrub(image.parentElement, 'top 98%', 'top 48%')});
  });
  landscape(scrub(day, 'top bottom', 'max'))
    .from(day.children[0], {yPercent:18}, 0)
    .from(day.children[1], {yPercent:10}, 0);
  return animateLake(day);
}

function schedulePaint() {
  if (!pending) requestAnimationFrame(paint);
  pending = true;
}

function paint() {
  pending = false;
  const height = window.innerHeight;
  const maxScroll = root.scrollHeight - height;
  const readingLine = Math.max(bar.offsetHeight + 35, height * .34);
  const current = scrollY >= maxScroll - 2 ? links.length - 1 :
    sections.findLastIndex(section => section.getBoundingClientRect().top <= readingLine);
  const track = timeline.getBoundingClientRect();
  const index = Math.max(0, roles.findLastIndex(role => role.getBoundingClientRect().top < readingLine));
  const fraction = clamp(scrollY / Math.max(1, maxScroll));
  const x = Math.round((bar.clientWidth - walker.offsetWidth) * fraction);
  bar.classList.toggle('scrolled', scrollY > 2);
  if (current !== activeLink) {
    links.forEach((link, i) => {
      if (i === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    activeLink = current;
  }
  if (index !== activeRole) {
    roles.forEach((role, i) => {
      role.classList.toggle('active', i === index);
      steps.children[roles.length - i - 1].classList.toggle('active', i === (still ? 0 : index));
    });
    steps.style.setProperty('--step', Math.max(0,roles.length - (still ? 0 : index) - 1));
    activeRole = index;
  }
  if (still) {
    timeline.style.removeProperty('--track');
    return;
  }
  timeline.style.setProperty('--track', roles.length ? clamp((readingLine - track.top) / track.height) : 0);
  progress.style.transform = 'scaleX(' + fraction + ')';
  // Use distance instead of time so Steve stops the instant the reader stops.
  const frame = [0,1,0,2][Math.floor(x / 7) % 4];
  walker.style.backgroundPositionX = (-7 - frame * 27) + 'px';
  if (x !== previousX) walker.style.scale = x < previousX ? '-1 1' : '1';
  walker.style.translate = x + 'px';
  previousX = x;
}

window.addEventListener('scroll', schedulePaint, {passive:true});
window.addEventListener('resize', schedulePaint);
new ResizeObserver(() => {
  schedulePaint();
  if (!still) window.ScrollTrigger?.refresh(true);
}).observe(document.body);

const terminal = document.querySelector('.terminal');
const slot = document.querySelector('.console-slot');
const terminalDialog = document.querySelector('#terminal-dialog');
const expand = document.querySelector('#expand-button');
const input = document.querySelector('#input');
const log = document.querySelector('.history');

function sizeTerminal(large) {
  expand.title = large ? 'Close expanded terminal' : 'Expand terminal';
  expand.setAttribute('aria-label', expand.title);
  expand.querySelector('use').setAttribute('href', large ? '#close' : '#expand');
  slot.style.minHeight = large ? slot.offsetHeight + 'px' : '';
  (large ? terminalDialog : slot).append(terminal);
  if (large) {
    terminalDialog.showModal();
    input.focus();
  } else {
    expand.focus({preventScroll:true});
  }
  log.scrollTop = log.scrollHeight;
  schedulePaint();
}
expand.addEventListener('click', () => {
  if (terminalDialog.open) terminalDialog.close();
  else sizeTerminal(true);
});
terminalDialog.addEventListener('close', () => sizeTerminal(false));

const answers = new Map([
  ['help', 'Try whoami, stack, now, experience, skills, work, certs, contact, cv or clear.'],
  ['whoami', portfolio.profile.name+' · '+portfolio.profile.role+' in '+portfolio.profile.location],
  ['stack', portfolio.skills.map(s=>s.title).join(' · ')],
  ['stack --top', portfolio.skills.slice(0,3).map(s=>s.title).join(' · ')],
  ['now', portfolio.profile.now],
  ['cat about.txt', document.querySelector('.bio').textContent]
]);
document.querySelector('#prompt').addEventListener('submit', event => {
  event.preventDefault();
  const value = input.value.trim();
  const command = value.toLowerCase();
  input.value = '';
  input.focus({preventScroll:true});
  if (!command) return;
  if (command === 'clear') {
    log.replaceChildren();
    return;
  }
  const line = document.createElement('p');
  line.textContent = value;
  const response = document.createElement('div');
  const target = links.find(link => link.textContent === command);
  if (target) {
    response.textContent = 'Opening ' + command + '…';
    if (terminalDialog.open) terminalDialog.close();
    target.click();
  } else if (command === 'cv') {
    response.textContent = 'Downloading CV.';
    document.querySelector('.actions a').click();
  } else {
    response.textContent = answers.get(command) || "Unknown command. Type 'help' to see the list.";
  }
  log.append(line, response);
  log.scrollTop = log.scrollHeight;
});
log.addEventListener('click', event => {
  if (event.target.closest('a')) terminalDialog.close();
});

const projectDialog = document.querySelector('#project-dialog');
const content = projectDialog.querySelector('.case');
document.querySelectorAll('.projects article').forEach(project => {
  project.querySelector('button').addEventListener('click', () => {
    const title = document.createElement('h2');
    title.id = 'project-title';
    title.textContent = project.querySelector('h3').textContent;
    const image = project.querySelector('img')?.cloneNode() || document.createElement('span');
    image.removeAttribute('style');
    content.replaceChildren(title, image, project.querySelector('template').content.cloneNode(true));
    const gameLink=document.createElement('a');
    const i=[...document.querySelectorAll('.projects article')].indexOf(project);
    gameLink.className='inline';gameLink.href='/game/?project='+portfolio.projects[i].id;
    gameLink.textContent='View in game portfolio';
    content.append(gameLink);
    projectDialog.showModal();
    projectDialog.scrollTop = 0;
  });
});
projectDialog.querySelector('button').addEventListener('click', () => projectDialog.close());
for (const dialog of [projectDialog, terminalDialog]) {
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
}

const email = document.querySelector('.email a');
const message = document.querySelector('#copy-status');
let clearMessage;
document.querySelector('#copy-button').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(email.textContent);
    message.textContent = 'Copied';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(email);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    message.textContent = 'Select Copy to save the address.';
  }
  clearTimeout(clearMessage);
  clearMessage = setTimeout(() => message.textContent = '', 3500);
});

document.querySelectorAll('meter').forEach(meter => {
  meter.setAttribute('aria-label', meter.parentElement.firstChild.textContent.trim());
  meter.setAttribute('aria-valuetext', meter.value + ' out of 5');
});

const calendar = document.querySelector('.calendar');
drawCalendar();
setMotion(still);
if(window.requestedProject>=0)document.querySelectorAll(".projects article button")[window.requestedProject].click();
