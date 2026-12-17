const menu = document.querySelector('.menu');
const navigation = document.querySelector('#navigation');
const links = [...navigation.querySelectorAll('a')];
const sections = links.map(link => document.querySelector(link.hash));

function setMenu(open) {
  navigation.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}

menu.hidden = false;
document.querySelector('.bar').classList.add('menu-ready');
menu.addEventListener('click', () => {
  const opening = !navigation.classList.contains('open');
  setMenu(opening);
  if (opening) links[0].focus();
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!navigation.contains(event.target) && !menu.contains(event.target)) setMenu(false);
});

// Respect the selected link when two sections share the last viewport.
function updateCurrentSection() {
  const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  const index = sections.findLastIndex(section => section.getBoundingClientRect().top <= 125);
  let active = Math.max(0, index);
  if (atBottom && window.scrollY > 0) {
    const target = sections.findIndex(section => '#' + section.id === location.hash
      && section.getBoundingClientRect().top >= navigation.parentElement.offsetHeight - 2);
    active = target >= 0 ? target : links.length - 1;
  }
  links.forEach((link, i) => {
    if (i === active) {
      if (!link.hasAttribute('aria-current')) link.setAttribute('aria-current', 'location');
    }
    else link.removeAttribute('aria-current');
  });
}

window.addEventListener('scroll', updateCurrentSection, { passive: true });
window.addEventListener('hashchange', updateCurrentSection);
window.addEventListener('resize', () => {
  setMenu(false);
  updateCurrentSection();
});
updateCurrentSection();

// With scripting disabled, the full bibliography remains visible.
const tablist = document.querySelector('.tabs');
const tabs = [...tablist.querySelectorAll('button')];
function selectResearchTab(tab) {
  for (const item of tabs) {
    const selected = tab === item;
    item.setAttribute('aria-selected', String(selected));
    item.tabIndex = selected ? 0 : -1;
    const panel = document.getElementById(item.getAttribute('aria-controls'));
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', item.id);
    panel.hidden = !selected;
  }
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectResearchTab(tab));
  tab.addEventListener('keydown', event => {
    const positions = {
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1
    };
    if (!(event.key in positions)) return;
    event.preventDefault();
    const next = tabs[positions[event.key]];
    selectResearchTab(next);
    next.focus();
  });
});
selectResearchTab(tabs[0]);
tablist.hidden = false;
