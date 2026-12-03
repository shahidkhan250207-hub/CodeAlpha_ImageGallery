// Sample photos come from picsum.photos (needs internet).
// w/h are just the crop ratio so the masonry grid has mixed heights.
// To use your own images: change `src` and `full` in the map() below.
const photos = [
  // landscapes
  { id: 1018, cat: 'Landscapes', title: 'Mountain ridge at dusk',  w: 600, h: 800 },
  { id: 1015, cat: 'Landscapes', title: 'River through the valley', w: 800, h: 560 },
  { id: 1036, cat: 'Landscapes', title: 'Snowy peaks',              w: 600, h: 720 },
  { id: 1039, cat: 'Landscapes', title: 'Waterfall in the woods',   w: 640, h: 820 },
  { id: 1016, cat: 'Landscapes', title: 'Canyon view',              w: 800, h: 520 },
  { id: 1019, cat: 'Landscapes', title: 'Hills after rain',         w: 800, h: 600 },
  { id: 10,   cat: 'Landscapes', title: 'Forest light',             w: 600, h: 760 },
  { id: 15,   cat: 'Landscapes', title: 'Falls and rock',           w: 800, h: 540 },
  // animals
  { id: 237,  cat: 'Animals', title: 'Black lab puppy',   w: 600, h: 760 },
  { id: 1074, cat: 'Animals', title: 'Lioness resting',   w: 800, h: 540 },
  { id: 1025, cat: 'Animals', title: 'Pug under a blanket', w: 640, h: 640 },
  { id: 1020, cat: 'Animals', title: 'Brown bear',        w: 600, h: 800 },
  { id: 1003, cat: 'Animals', title: 'Deer in the grass', w: 800, h: 560 },
  { id: 1024, cat: 'Animals', title: 'Bird of prey',      w: 600, h: 720 },
  // workspace
  { id: 0,    cat: 'Workspace', title: 'Laptop on a desk',   w: 800, h: 540 },
  { id: 1,    cat: 'Workspace', title: 'Coffee and code',    w: 600, h: 760 },
  { id: 20,   cat: 'Workspace', title: 'Notebook and glasses', w: 640, h: 640 },
  { id: 180,  cat: 'Workspace', title: 'Clean setup',        w: 800, h: 520 },
  // portraits
  { id: 1005, cat: 'Portraits', title: 'Smart casual',  w: 600, h: 780 },
  { id: 1011, cat: 'Portraits', title: 'On the water',  w: 800, h: 560 },
  { id: 1027, cat: 'Portraits', title: 'Quiet portrait', w: 600, h: 760 },
].map(p => ({
  ...p,
  src:   `https://picsum.photos/id/${p.id}/${p.w}/${p.h}`,
  thumb: `https://picsum.photos/id/${p.id}/120/90`,
  full:  `https://picsum.photos/id/${p.id}/1600/1100`,
}));

const $ = id => document.getElementById(id);
const masonry = $('masonry'), lightbox = $('lightbox'), lbImg = $('lbImg');

let category = 'All';
let query = '';
let visible = photos;
let index = 0;
let timer = null;
let lastFocus = null;
const liked = new Set();

// ---------- filters ----------
const cats = ['All', ...new Set(photos.map(p => p.cat))];
$('statPhotos').textContent = photos.length;
$('statCats').textContent = cats.length - 1;

function renderChips() {
  $('filters').innerHTML = cats.map(c => {
    const n = c === 'All' ? photos.length : photos.filter(p => p.cat === c).length;
    return `<button class="chip ${c === category ? 'active' : ''}" data-cat="${c}">${c}<small>${n}</small></button>`;
  }).join('');
}

$('filters').addEventListener('click', e => {
  const chip = e.target.closest('.chip');
  if (!chip) return;
  category = chip.dataset.cat;
  renderChips();
  applyFilters();
});

$('search').addEventListener('input', e => {
  query = e.target.value.trim().toLowerCase();
  applyFilters();
});

function applyFilters() {
  visible = photos.filter(p =>
    (category === 'All' || p.cat === category) &&
    (!query || p.title.toLowerCase().includes(query) || p.cat.toLowerCase().includes(query)));
  renderGrid();
}

// ---------- grid ----------
function renderGrid() {
  masonry.innerHTML = '';
  $('none').hidden = visible.length > 0;

  visible.forEach((p, i) => {
    const card = document.createElement('article');
    card.className = 'card';
    card.style.aspectRatio = `${p.w} / ${p.h}`;
    card.style.animationDelay = `${Math.min(i, 12) * 45}ms`;
    card.innerHTML = `
      <button class="open" aria-label="Open ${p.title}">
        <img src="${p.src}" alt="${p.title}" loading="lazy">
        <span class="shade"><b>${p.title}</b><span>${p.cat}</span></span>
      </button>
      <button class="like ${liked.has(p.id) ? 'on' : ''}" aria-label="Favourite" aria-pressed="${liked.has(p.id)}">${liked.has(p.id) ? '♥' : '♡'}</button>`;

    const img = card.querySelector('img');
    const done = () => card.classList.add('loaded');
    img.complete ? done() : (img.onload = img.onerror = done);

    card.querySelector('.open').addEventListener('click', () => openLightbox(i));
    card.querySelector('.like').addEventListener('click', e => toggleLike(p.id, e.currentTarget));
    masonry.appendChild(card);
  });
}

function toggleLike(id, btn) {
  liked.has(id) ? liked.delete(id) : liked.add(id);
  const on = liked.has(id);
  btn.classList.toggle('on', on);
  btn.textContent = on ? '♥' : '♡';
  btn.setAttribute('aria-pressed', on);
  $('statLikes').textContent = liked.size;
}

// ---------- lightbox ----------
function show(i) {
  index = (i + visible.length) % visible.length;
  const p = visible[index];

  lbImg.classList.add('loading');
  lbImg.onload = () => lbImg.classList.remove('loading');
  lbImg.onerror = () => { lbImg.src = p.src; };
  lbImg.src = p.full;
  lbImg.alt = p.title;

  $('lbBg').style.backgroundImage = `url(${p.src})`;
  $('lbTitle').textContent = p.title;
  $('lbCat').textContent = p.cat;
  $('lbCount').textContent = `${index + 1} / ${visible.length}`;
  $('lbOpen').href = p.full;

  document.querySelectorAll('.thumbs button').forEach((b, n) => b.classList.toggle('on', n === index));
  document.querySelector('.thumbs button.on')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });

  // warm up the next image so arrows feel instant
  new Image().src = visible[(index + 1) % visible.length].full;
}

function openLightbox(i) {
  lastFocus = document.activeElement;
  $('thumbs').innerHTML = visible.map((p, n) =>
    `<button data-i="${n}" aria-label="Show ${p.title}"><img src="${p.thumb}" alt=""></button>`).join('');
  lightbox.hidden = false;
  document.body.style.overflow = 'hidden';
  show(i);
  $('lbClose').focus();
}

function closeLightbox() {
  stopSlideshow();
  lightbox.hidden = true;
  document.body.style.overflow = '';
  lbImg.removeAttribute('src');
  lastFocus?.focus();
}

function startSlideshow() {
  timer = setInterval(() => show(index + 1), 3000);
  $('lbPlay').textContent = '❚❚';
  $('lbPlay').classList.add('playing');
}
function stopSlideshow() {
  clearInterval(timer);
  timer = null;
  $('lbPlay').textContent = '▶';
  $('lbPlay').classList.remove('playing');
}

$('lbClose').onclick = closeLightbox;
$('lbPrev').onclick = () => { show(index - 1); if (timer) { stopSlideshow(); startSlideshow(); } };
$('lbNext').onclick = () => { show(index + 1); if (timer) { stopSlideshow(); startSlideshow(); } };
$('lbPlay').onclick = () => (timer ? stopSlideshow() : startSlideshow());
$('thumbs').onclick = e => {
  const b = e.target.closest('button');
  if (b) show(Number(b.dataset.i));
};
lightbox.addEventListener('click', e => { if (e.target === lightbox || e.target.id === 'lbBg') closeLightbox(); });

document.addEventListener('keydown', e => {
  if (lightbox.hidden) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') show(index - 1);
  if (e.key === 'ArrowRight') show(index + 1);
  if (e.key === ' ' && document.activeElement.tagName !== 'BUTTON') { e.preventDefault(); timer ? stopSlideshow() : startSlideshow(); }
});

let startX = 0;
lightbox.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
lightbox.addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - startX;
  if (Math.abs(dx) > 50) show(dx < 0 ? index + 1 : index - 1);
});

renderChips();
applyFilters();
