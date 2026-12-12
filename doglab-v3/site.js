const filters = document.querySelectorAll('[data-cat]');
function selectCategory(category) {
  for (const button of filters) button.setAttribute('aria-pressed', String(button.dataset.cat === category));
  for (const row of document.querySelectorAll('[data-group]')) row.hidden = row.dataset.group !== category;
}
for (const button of filters) button.addEventListener('click', () => selectCategory(button.dataset.cat));
selectCategory('Груминг');
const more = document.querySelector('#more');
const photos = document.querySelectorAll('.more');
for (const photo of photos) photo.hidden = true;
more.addEventListener('click', () => {
  const expanded = more.getAttribute('aria-expanded') === 'true';
  for (const photo of photos) photo.hidden = expanded;
  more.setAttribute('aria-expanded', String(!expanded));
  more.textContent = expanded ? 'Все фотографии (10)' : 'Свернуть галерею';
});
const hero = document.querySelector('.hero');
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  function movePortal() {
    hero.style.setProperty('--shift', Math.min(window.scrollY * 0.1, 45) + 'px');
  }
  window.addEventListener('scroll', movePortal, {passive: true});
}
