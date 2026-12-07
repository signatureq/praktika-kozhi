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
