'use strict';
const one = selector => document.querySelector(selector);
const all = selector => document.querySelectorAll(selector);

const desk = one('dialog');
const home = one('.desktop-home');
const openFolder = one('.app');
const display = one('.display');
const close = one('.exit');
const stage = one('.stage');

function showDesktop() {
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
  const current = document.getElementById(name);
  for (const article of all('article')) article.hidden = article !== current;
  display.replaceChildren(one('.cover.' + name).cloneNode(true));
  one('#window-title').textContent = current.querySelector('h2').textContent;
  if (!desk.open) desk.showModal();
  openFolder.scrollTop = 0;
  const action = current.querySelector('.button') || close;
  action.focus({preventScroll:true});
  refreshClock();
}
for (const el of all('[data-app]')) el.onclick = () => showProject(el.dataset.app);
for (const el of all('.power, .open-desk, .home')) el.onclick = showDesktop;
close.onclick = () => desk.close();
desk.onclick = e => { if (e.target === desk) desk.close(); };
desk.onclose = () => {
  if (desk.open) return;
  display.replaceChildren();
  clearTimeout(ticker);
};

// L’heure locale du bureau ne change qu’une fois par minute.
const two = n => String(n).padStart(2,'0');
let ticker;
function refreshClock() {
  clearTimeout(ticker);
  if (document.hidden || !desk.open) return;
  const now = new Date();
  one('.bar time').textContent = two(now.getHours()) + ':' + two(now.getMinutes());
  ticker = setTimeout(refreshClock, 60000 - now.getTime() % 60000);
}
document.addEventListener('visibilitychange', refreshClock);
const visible = new IntersectionObserver(([entry]) => {
  stage.classList.toggle('in-view', entry.isIntersecting);
});
visible.observe(stage);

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
