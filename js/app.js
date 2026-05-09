/* ===== NAVBAR SCROLL ===== */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
});

/* ===== HAMBURGER ===== */
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');
hamburger.addEventListener('click', () => {
  navLinks.classList.toggle('mobile-open');
});

/* ===== SEARCH TOGGLE ===== */
const searchToggle = document.getElementById('searchToggle');
const searchBar = document.getElementById('searchBar');
const searchInput = document.getElementById('searchInput');
searchToggle.addEventListener('click', () => {
  searchBar.classList.toggle('open');
  if (searchBar.classList.contains('open')) searchInput.focus();
});
searchInput.addEventListener('input', filterCards);

/* ===== HERO ROTATION ===== */
let heroIndex = 0;
const heroImg = document.getElementById('heroImg');
const heroTitle = document.getElementById('heroTitle');
const heroDesc = document.getElementById('heroDesc');
const heroContent = document.getElementById('heroContent');

function rotateHero() {
  heroContent.style.opacity = '0';
  heroContent.style.transform = 'translateY(20px)';
  setTimeout(() => {
    const h = HERO_MOVIES[heroIndex];
    heroImg.src = h.img;
    heroTitle.textContent = h.title;
    heroDesc.textContent = h.desc;
    heroContent.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
    heroContent.style.opacity = '1';
    heroContent.style.transform = 'translateY(0)';
    heroIndex = (heroIndex + 1) % HERO_MOVIES.length;
  }, 500);
}
setInterval(rotateHero, 8000);

/* ===== PLAY BUTTON ===== */
document.getElementById('playBtn').addEventListener('click', () => openVideo(HERO_MOVIES[heroIndex === 0 ? HERO_MOVIES.length - 1 : heroIndex - 1].title));
document.getElementById('moreInfoBtn').addEventListener('click', () => {
  const movie = MOVIES.trending[0];
  openModal(movie);
});

/* ===== BUILD CARD ===== */
function buildCard(movie, index, isTop10) {
  const card = document.createElement('div');
  card.className = 'movie-card';
  card.dataset.id = movie.id;
  card.dataset.category = movie.category;
  card.dataset.region = movie.region;
  card.dataset.title = movie.title.toLowerCase();

  const progressBar = movie.progress ? `<div class="card-progress"><div class="card-progress-bar" style="width:${movie.progress}%"></div></div>` : '';
  const top10Num = isTop10 ? `<div class="top10-num">${index + 1}</div>` : '';

  card.innerHTML = `
    ${top10Num}
    <div class="card-thumb">
      <img src="${movie.img}" alt="${movie.title}" loading="lazy" />
      <div class="card-overlay"></div>
      ${progressBar}
    </div>
    <div class="card-info">
      <div class="card-actions">
        <button class="card-btn play" title="Play"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg></button>
        <button class="card-btn secondary" title="Add to List"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 5v14M5 12h14"/></svg></button>
        <button class="card-btn secondary" title="Like"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3H14z"/></svg></button>
        <button class="card-btn secondary" style="margin-left:auto" title="More Info"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 10l5 5 5-5z"/></svg></button>
      </div>
      <div class="card-match">${movie.match}% Match</div>
      <div class="card-meta">
        <span class="card-age">${movie.rating}</span>
        <span class="card-dur">${movie.duration}</span>
      </div>
      <div class="card-tags">
        ${movie.genres.map(g => `<span class="card-tag">${g}</span>`).join('')}
      </div>
    </div>`;

  card.addEventListener('click', () => openModal(movie));
  card.querySelector('.card-btn.play').addEventListener('click', (e) => { e.stopPropagation(); openVideo(movie.title); });

  return card;
}

/* ===== POPULATE CAROUSELS ===== */
function populateCarousel(id, data, isTop10 = false) {
  const el = document.getElementById(id);
  if (!el) return;
  el.innerHTML = '';
  data.forEach((m, i) => el.appendChild(buildCard(m, i, isTop10)));
}

populateCarousel('trendingCarousel', MOVIES.trending);
populateCarousel('top10Carousel', MOVIES.top10, true);
populateCarousel('continueCarousel', MOVIES.continue);
populateCarousel('newCarousel', MOVIES.new);
populateCarousel('indianSeriesCarousel', MOVIES.indianSeries);
populateCarousel('southIndianCarousel', MOVIES.southIndian);
populateCarousel('bollywoodCarousel', MOVIES.bollywood);
populateCarousel('awardCarousel', MOVIES.award);

/* ===== CAROUSEL SCROLL BUTTONS ===== */
document.querySelectorAll('.carousel-wrapper').forEach(wrapper => {
  const carousel = wrapper.querySelector('.carousel');
  wrapper.querySelector('.prev').addEventListener('click', () => {
    carousel.scrollBy({ left: -600, behavior: 'smooth' });
  });
  wrapper.querySelector('.next').addEventListener('click', () => {
    carousel.scrollBy({ left: 600, behavior: 'smooth' });
  });
});

/* ===== CATEGORY FILTER ===== */
let activeCategory = 'all';
let activeRegion = 'global';

document.querySelectorAll('#categoryChips .chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.querySelectorAll('#categoryChips .chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    activeCategory = chip.dataset.filter;
    applyFilters();
  });
});

document.querySelectorAll('#regionChips .chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.querySelectorAll('#regionChips .chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    activeRegion = chip.dataset.region;
    applyFilters();
  });
});

function applyFilters() {
  document.querySelectorAll('.movie-card').forEach(card => {
    const cat = card.dataset.category;
    const reg = card.dataset.region;
    const catMatch = activeCategory === 'all' || cat === activeCategory;
    const regMatch = activeRegion === 'global' || reg === activeRegion;
    card.style.display = (catMatch && regMatch) ? '' : 'none';
  });
  document.querySelectorAll('.movie-section').forEach(section => {
    const visible = [...section.querySelectorAll('.movie-card')].some(c => c.style.display !== 'none');
    section.style.display = visible ? '' : 'none';
  });
}

function filterCards() {
  const q = searchInput.value.toLowerCase().trim();
  if (!q) { applyFilters(); return; }
  document.querySelectorAll('.movie-card').forEach(card => {
    card.style.display = card.dataset.title.includes(q) ? '' : 'none';
  });
}

/* ===== MODAL ===== */
const modalOverlay = document.getElementById('modalOverlay');
const modalClose = document.getElementById('modalClose');

function openModal(movie) {
  document.getElementById('modalImg').src = movie.img;
  document.getElementById('modalTitle').textContent = movie.title;
  document.getElementById('modalMatch').textContent = `${movie.match}% Match`;
  document.getElementById('modalYear').textContent = movie.year;
  document.getElementById('modalRating').textContent = movie.rating;
  document.getElementById('modalDuration').textContent = movie.duration;
  document.getElementById('modalDesc').textContent = movie.desc;
  document.getElementById('modalCast').textContent = movie.cast;
  document.getElementById('modalGenres').textContent = movie.genres.join(', ');
  document.getElementById('modalTags').textContent = movie.tags.join(', ');
  modalOverlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

modalClose.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', (e) => { if (e.target === modalOverlay) closeModal(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeModal(); closeVideo(); } });

function closeModal() {
  modalOverlay.classList.remove('open');
  document.body.style.overflow = '';
}

/* Modal play button */
document.querySelector('.modal-hero-content .btn-play').addEventListener('click', () => {
  closeModal();
  openVideo(document.getElementById('modalTitle').textContent);
});

/* My List toggle */
const modalMyList = document.getElementById('modalMyList');
let inList = false;
modalMyList.addEventListener('click', () => {
  inList = !inList;
  modalMyList.innerHTML = inList
    ? `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>`
    : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>`;
});

/* ===== VIDEO OVERLAY ===== */
const videoOverlay = document.getElementById('videoOverlay');
const videoClose = document.getElementById('videoClose');
const videoTitleDisplay = document.getElementById('videoTitle');

function openVideo(title) {
  videoTitleDisplay.textContent = title;
  videoOverlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

videoClose.addEventListener('click', closeVideo);
videoOverlay.addEventListener('click', (e) => { if (e.target === videoOverlay) closeVideo(); });

function closeVideo() {
  videoOverlay.classList.remove('open');
  document.body.style.overflow = '';
}

/* ===== NAV LINK ACTIVE ===== */
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', function(e) {
    e.preventDefault();
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
    this.classList.add('active');
  });
});
