const menu = document.querySelector('.navigation');
const toggle = document.querySelector('.menu-toggle');
const mobile = window.matchMedia('(max-width: 700px)');

function setMenu(open) {
  menu.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
}

function syncNavigation() {
  setMenu(false);
  toggle.hidden = !mobile.matches;
}

document.documentElement.classList.add('has-menu');
syncNavigation();
mobile.addEventListener('change', syncNavigation);
toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') === 'false'));
document.addEventListener('click', event => {
  if (!event.target.closest('.menu-toggle')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});

const caseSwitcher = document.querySelector('.case-switcher');
const caseTabs = Array.from(caseSwitcher.querySelectorAll('[role="tab"]'));
const casePanels = caseTabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));

function showCase(activeTab) {
  caseTabs.forEach((tab, index) => {
    const active = tab === activeTab;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    casePanels[index].inert = !active;
  });
}

caseTabs.forEach((tab, index) => {
  const panel = casePanels[index];
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', tab.id);
  panel.tabIndex = 0;
  tab.addEventListener('click', () => showCase(tab));
  tab.addEventListener('keydown', event => {
    const last = caseTabs.length - 1;
    const positions = {
      ArrowLeft: index === 0 ? last : index - 1,
      ArrowRight: index === last ? 0 : index + 1,
      Home: 0,
      End: last
    };
    if (!Object.hasOwn(positions, event.key)) return;
    event.preventDefault();
    const next = caseTabs[positions[event.key]];
    showCase(next);
    next.focus();
  });
});
showCase(caseTabs[0]);
caseSwitcher.hidden = false;
