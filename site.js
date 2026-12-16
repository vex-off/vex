'use strict';
const one = selector => document.querySelector(selector);
const all = selector => document.querySelectorAll(selector);

const theme = one('.theme');
theme.onclick = () => {
  const dark = document.documentElement.classList.toggle('dark');
  theme.setAttribute('aria-pressed', dark);
  theme.title = dark ? 'Mode clair' : 'Mode sombre';
  theme.querySelector('use').setAttribute('href', dark ? '#sun' : '#moon');
  one('meta[name=theme-color]').content = dark ? '#12151c' : '#f8f8f5';
};

const desk = one('dialog');
const desktop = one('.desktop');
const home = one('.desktop-home');
const openFolder = one('.app');
const display = one('.display');
const close = one('.exit');
const stage = one('.stage');
const clockView = one('#clock-view');

function showDesktop() {
  resetDisplay();
  openFolder.hidden = true;
  home.hidden = false;
  display.replaceChildren();
  one('#window-title').textContent = 'vex';
  if (!desk.open) desk.showModal();
  home.querySelector('button').focus({preventScroll:true});
  refreshClock();
}
function showProject(name) {
  home.hidden = true;
  openFolder.hidden = false;
  desktop.classList.remove('enlarged');
  const current = document.getElementById(name);
  for (const article of all('article')) article.hidden = article !== current;
  display.replaceChildren(one('.cover.' + name).cloneNode(true));
  one('#window-title').textContent = current.querySelector('h2').textContent;
  clockView.textContent = 'Agrandir l’horloge';
  if (!desk.open) desk.showModal();
  openFolder.scrollTop = 0;
  current.querySelector('.button').focus({preventScroll:true});
  refreshClock();
}
for (const el of all('[data-app]')) el.onclick = () => showProject(el.dataset.app);
for (const el of all('.power, .open-desk, .home')) el.onclick = showDesktop;
close.onclick = () => desk.close();
desk.onclick = e => { if (e.target === desk) desk.close(); };
clockView.onclick = () => {
  desktop.classList.add('enlarged');
  display.tabIndex = 0;
  display.setAttribute('role','button');
  display.setAttribute('aria-label','Réduire l’horloge');
  display.focus();
};
function resetDisplay() {
  desktop.classList.remove('enlarged');
  for (const attr of ['role','aria-label','tabindex']) display.removeAttribute(attr);
}
function reduceClock() {
  if (!desktop.classList.contains('enlarged')) return;
  resetDisplay();
  clockView.focus({preventScroll:true});
}
display.onclick = reduceClock;
display.onkeydown = e => {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); reduceClock(); }
};
desk.oncancel = e => {
  if (desktop.classList.contains('enlarged')) { e.preventDefault(); reduceClock(); }
};
desk.onclose = () => {
  resetDisplay();
  display.replaceChildren();
  refreshClock();
};

// Les cadrans suivent l’heure locale, y compris au retour d’un onglet en veille.
function drawDial() {
  const svg = one('.rings');
  const ring = (radius,count) => {
    let ticks = '';
    for (let i=0; i<count; i++) {
      const major = i % (count === 24 ? 6 : 5) === 0;
      ticks += '<path transform="rotate(' + i*360/count + ')" opacity="' + (major ? '.96' : '.49') + '" d="M0 -' + radius + 'v' + (major ? 7 : 3) + '"/>';
    }
    return '<circle r="' + radius + '" opacity=".34"/>' + ticks +
      '<g class="indicator"><circle cx="0" cy="-' + radius + '" r="3.5" stroke="none" fill="#ff8956"/></g>';
  };
  svg.innerHTML = ring(132,24) + ring(111,60) + ring(90,60);
}
drawDial();
const two = n => String(n).padStart(2,'0');
let ticker;
let clockVisible = true;
function refreshClock() {
  clearTimeout(ticker);
  if (document.hidden || (!desk.open && !clockVisible)) return;
  const now = new Date();
  const h = now.getHours(), m = now.getMinutes(), s = now.getSeconds();
  const stamp = two(h) + ':' + two(m);
  one('.bar time').textContent = stamp;
  const angles = [(h+m/60)*15,(m+s/60)*6,s*6];
  for (const dial of all('.dial')) {
    if (dial.querySelector('time').textContent !== stamp)
      dial.querySelector('time').innerHTML = two(h) + '<span>:</span>' + two(m);
    dial.querySelectorAll('.indicator').forEach((el,i) => el.setAttribute('transform','rotate(' + angles[i] + ')'));
  }
  ticker = setTimeout(refreshClock, 1010 - now.getMilliseconds());
}
refreshClock();
document.addEventListener('visibilitychange', refreshClock);
const visible = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.target === stage) stage.classList.toggle('in-view', entry.isIntersecting);
    else { clockVisible = entry.isIntersecting; refreshClock(); }
  }
});
visible.observe(stage);
visible.observe(one('.dial'));

let copied;
one('.copy').onclick = async () => {
  const status = one('.email [role=status]');
  const link = one('.email a');
  try {
    await navigator.clipboard.writeText(link.textContent);
    status.textContent = 'Adresse copiée';
  } catch {
    const selection = getSelection();
    selection.selectAllChildren(link);
    status.textContent = 'Adresse sélectionnée';
  }
  clearTimeout(copied);
  copied = setTimeout(() => status.textContent = '', 2600);
};
