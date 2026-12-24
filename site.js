// Code commun à toutes les pages ParaKrouna.

// ---------- Menu mobile ----------
const menuBtn = document.getElementById('menu-btn');
const mobileMenu = document.getElementById('mobile-menu');

function setMenu(open) {
  mobileMenu.classList.toggle('hidden', !open);
  menuBtn.textContent = open ? '✕' : '☰';
}
menuBtn.addEventListener('click', () => setMenu(mobileMenu.classList.contains('hidden')));
document.querySelectorAll('.menu-link').forEach(link =>
  link.addEventListener('click', () => setMenu(false)));

// ---------- Fenêtre de contact ----------
const contactModal = document.getElementById('contactModal');

function openContactModal() {
  contactModal.classList.remove('hidden');
  contactModal.classList.add('flex');
}
function closeContactModal() {
  contactModal.classList.add('hidden');
  contactModal.classList.remove('flex');
}
contactModal.addEventListener('click', e => {
  if (e.target === contactModal) closeContactModal();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeContactModal();
});

// ---------- Galerie produit ----------
const mainImage = document.getElementById('mainImage');
const thumbnails = Array.from(document.querySelectorAll('.thumbnail'));

function changeImage(element) {
  mainImage.src = element.src;
  thumbnails.forEach(img => img.classList.remove('border-primary'));
  element.classList.add('border-primary');
}
if (mainImage && thumbnails.length) {
  let startX = 0;
  mainImage.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
  mainImage.addEventListener('touchend', e => {
    const move = e.changedTouches[0].clientX - startX;
    if (Math.abs(move) < 50) return;
    const current = Math.max(0, thumbnails.findIndex(t => t.src === mainImage.src));
    const next = (current + (move < 0 ? 1 : -1) + thumbnails.length) % thumbnails.length;
    changeImage(thumbnails[next]);
  });
}

// ---------- Photos réelles ----------
// Déposez les photos dans photos/<produit>/ sous les noms 1.jpg, 2.jpg, 3.jpg...
// Elles s'affichent toutes seules. La section reste cachée s'il n'y en a aucune.
const EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'JPG', 'JPEG', 'PNG'];
const MAX_PHOTOS = 30;

function tryImage(src) {
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => resolve(src);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}
async function findPhoto(folder, number) {
  for (const ext of EXTENSIONS) {
    const src = await tryImage(`photos/${folder}/${number}.${ext}`);
    if (src) return src;
  }
  return null;
}
async function showRealPhotos(section) {
  const grid = section.querySelector('[data-grid]');
  for (let n = 1; n <= MAX_PHOTOS; n++) {
    const src = await findPhoto(section.dataset.photos, n);
    if (!src) break;
    const link = document.createElement('a');
    link.href = src;
    link.target = '_blank';
    const img = document.createElement('img');
    img.src = src;
    img.alt = `${section.dataset.nom} - photo réelle ${n}`;
    img.className = 'w-full aspect-square object-cover rounded-xl border border-gray-200 hover:opacity-90 transition';
    link.appendChild(img);
    grid.appendChild(link);
    section.classList.remove('hidden');
  }
}
document.querySelectorAll('[data-photos]').forEach(showRealPhotos);

// Produit sans photo officielle : la photo n°1 du dossier remplace « Photo à venir ».
document.querySelectorAll('img[data-photo-produit]').forEach(async img => {
  const src = await findPhoto(img.dataset.photoProduit, 1);
  if (src) img.src = src;
});

// ---------- Avis clients (voir avis.js) ----------
const avisSection = document.getElementById('avis');
if (avisSection && typeof AVIS !== 'undefined' && AVIS.length) {
  const grid = avisSection.querySelector('[data-grid]');
  AVIS.forEach(avis => {
    const card = document.createElement('div');
    card.className = 'rounded-xl border border-gray-200 bg-white p-6';
    const text = document.createElement('p');
    text.className = 'text-gray-700 mb-4';
    text.textContent = `« ${avis.texte} »`;
    const name = document.createElement('p');
    name.className = 'text-sm font-bold';
    name.textContent = [avis.nom, avis.ville].filter(Boolean).join(', ');
    card.append(text, name);
    grid.appendChild(card);
  });
  avisSection.classList.remove('hidden');
}
