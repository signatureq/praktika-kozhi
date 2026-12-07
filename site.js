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

const search = document.querySelector('.topic-search');
const query = search.querySelector('input');
const clearSearch = search.querySelector('.clear-search');
const searchStatus = document.querySelector('.search-status');
const chapters = document.querySelector('.chapters');
const extraLesson = document.querySelector('.bonus-result');

function normalizeTopic(value) {
  return value.toLocaleLowerCase('ru').replaceAll('ё', 'е').trim();
}

const indexedTopics = [...chapters.children, extraLesson].map(element => ({
  element,
  text: normalizeTopic(element.textContent + ' ' + element.dataset.topics)
}));

function filterTopics() {
  const words = normalizeTopic(query.value).split(/\s+/).filter(Boolean);
  let count = 0;
  for (const {element, text} of indexedTopics) {
    const visible = words.length ? words.every(word => text.includes(word)) : element !== extraLesson;
    element.hidden = !visible;
    if (visible) count++;
  }
  clearSearch.hidden = !query.value;
  let message = '';
  if (words.length) {
    message = count ? 'Найдено тем: ' + count : 'Такой темы в программе не нашлось. Попробуйте другое слово.';
  }
  searchStatus.textContent = message;
}

search.hidden = false;
query.addEventListener('input', filterTopics);
search.addEventListener('submit', event => event.preventDefault());
clearSearch.addEventListener('click', () => {
  query.value = '';
  filterTopics();
  query.focus();
});
