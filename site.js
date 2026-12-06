const menu = document.getElementById('mobile-nav');
const menuButton = document.querySelector('.menu-toggle');

function setMenu(open) {
  menu.hidden = !open;
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
}

const header = document.getElementById('site-header');
const hero = document.querySelector('.hero');
const headerObserver = new IntersectionObserver(([entry]) => {
  const belowCover = !entry.isIntersecting && entry.boundingClientRect.bottom <= 88;
  header.hidden = !belowCover;
  if (!belowCover) setMenu(false);
}, {rootMargin:'-88px 0px 0px 0px'});
headerObserver.observe(hero);

menuButton.addEventListener('click', () => setMenu(menu.hidden));
menu.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
matchMedia('(min-width: 801px)').addEventListener('change', () => setMenu(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !menu.hidden) {
    setMenu(false);
    menuButton.focus();
  }
});

const accessDialog = document.getElementById('access-dialog');
document.getElementById('show-access').addEventListener('click', () => accessDialog.showModal());

const photos = [
  {file:'cover', title:'Практика на модели', alt:'Профиль модели и рука косметолога в перчатке.'},
  {file:'hands-bw', title:'Работа руками', alt:'Косметолог проводит веерной кистью по лбу модели.'},
  {file:'atelier-bw', title:'У кушетки', alt:'Косметолог осматривает кожу модели у окна в кабинете.'},
  {file:'study-bw', title:'На рабочем столе', alt:'Веерная кисть и стеклянная чаша на металлическом лотке.'}
];
const photoDialog = document.getElementById('photo-dialog');
const photoImage = document.getElementById('photo-image');
let currentPhoto = 0;

function showPhoto(index) {
  currentPhoto = (index + photos.length) % photos.length;
  const photo = photos[currentPhoto];
  photoImage.src = 'assets/' + photo.file + '.jpg';
  photoImage.alt = photo.alt;
  document.getElementById('photo-title').textContent = photo.title;
  document.getElementById('photo-counter').textContent = (currentPhoto + 1) + ' / ' + photos.length;
}

document.querySelectorAll('[data-photo]').forEach(button => {
  button.addEventListener('click', () => {
    showPhoto(Number(button.dataset.photo));
    photoDialog.showModal();
  });
});
document.getElementById('next-photo').addEventListener('click', () => showPhoto(currentPhoto + 1));
document.getElementById('prev-photo').addEventListener('click', () => showPhoto(currentPhoto - 1));
photoDialog.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    showPhoto(currentPhoto + (event.key === 'ArrowRight' ? 1 : -1));
  }
});

for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
}
