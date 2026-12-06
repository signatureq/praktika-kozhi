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

const portrait = hero.querySelector('.cover-model');
const desktopMotion = matchMedia('(min-width:881px) and (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');

function centerPortrait() {
  portrait.style.removeProperty('--mouse-x');
  portrait.style.removeProperty('--mouse-y');
}

hero.addEventListener('pointermove', event => {
  if (!desktopMotion.matches || event.pointerType !== 'mouse') return;
  const bounds = hero.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - 0.5;
  const y = (event.clientY - bounds.top) / bounds.height - 0.5;
  portrait.style.setProperty('--mouse-x', (x * 6).toFixed(2) + 'px');
  portrait.style.setProperty('--mouse-y', (y * 3).toFixed(2) + 'px');
});
hero.addEventListener('pointerleave', centerPortrait);
hero.addEventListener('pointercancel', centerPortrait);
window.addEventListener('blur', centerPortrait);
desktopMotion.addEventListener('change', centerPortrait);

const photoObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.intersectionRatio < 0.22) continue;
    entry.target.classList.remove('photo-pending');
    photoObserver.unobserve(entry.target);
  }
}, {threshold:0.22});

for (const photo of document.querySelectorAll('[data-photo-reveal]')) {
  if (photo.getBoundingClientRect().top < window.innerHeight * 0.5) continue;
  photo.classList.add('photo-pending');
  photoObserver.observe(photo);
}


menuButton.addEventListener('click', () => setMenu(menu.hidden));
menu.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
matchMedia('(min-width: 881px)').addEventListener('change', () => setMenu(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !menu.hidden) {
    setMenu(false);
    menuButton.focus();
  }
});

const accessDialog = document.getElementById('access-dialog');
document.getElementById('show-access').addEventListener('click', () => accessDialog.showModal());

const photos = [
  {file:'studio-seated', title:'В студии', alt:'Елена Климова в белом костюме сидит на высоком стуле.'},
  {file:'materials', title:'В кабинете', alt:'Елена за столом показывает набор косметических средств.'},
  {file:'studio-close', title:'Студийный портрет', alt:'Елена в тёмном костюме держит в руке упаковки средств.'},
  {file:'studio-white', title:'В белом', alt:'Портрет Елены в белом костюме в полный рост.'},
  {file:'studio-black', title:'В тёмном', alt:'Студийный портрет Елены в тёмном костюме в полный рост.'},
  {file:'cabinet-smile', title:'В белом халате', alt:'Улыбающаяся Елена в белом халате и чёрной перчатке.'},
  {file:'cabinet-profile', title:'В рабочем халате', alt:'Крупный портрет Елены в кабинете с рукой у лица.'},
  {file:'cabinet-portrait', title:'Портрет в кабинете', alt:'Елена в белом рабочем халате смотрит в камеру.'}
];
const photoDialog = document.getElementById('photo-dialog');
const photoImage = document.getElementById('photo-image');
let currentPhoto = 0;

function showPhoto(index) {
  currentPhoto = (index + photos.length) % photos.length;
  const photo = photos[currentPhoto];
  photoImage.src = 'assets/elena/' + photo.file + '.webp?v=19';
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
