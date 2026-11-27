const films = window.FILMS || [];
const grid = document.querySelector('#film-grid');
const topGrid = document.querySelector('#top-ten-grid');
const search = document.querySelector('#film-search');
const decade = document.querySelector('#film-decade');
const genre = document.querySelector('#film-genre');
const empty = document.querySelector('#film-empty');
const dialog = document.querySelector('#film-dialog');
const watchlist = new Set(JSON.parse(localStorage.getItem('empire-watchlist') || '[]'));
let watchlistOnly = false;

const slug = (title) => title.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const decadeLabel = (year) => `${Math.floor(year / 10) * 10}s`;

const urlQuery = new URLSearchParams(location.search).get('q');
if (urlQuery) search.value = urlQuery;

const itemList = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: 'The 100 Greatest Movies',
  numberOfItems: films.length,
  itemListElement: films.map((film) => ({
    '@type': 'ListItem',
    position: film.rank,
    name: film.title,
    url: `reviews/${slug(film.title)}.html`
  }))
};
const itemListScript = document.createElement('script');
itemListScript.type = 'application/ld+json';
itemListScript.textContent = JSON.stringify(itemList);
document.head.appendChild(itemListScript);

if (films[0]) document.querySelector('.hero')?.style.setProperty('--hero-image', `url("${films[0].imageUrl}")`);

for (const value of [...new Set(films.map(f => decadeLabel(f.year)))].sort()) decade.add(new Option(value, value));
for (const value of [...new Set(films.flatMap(f => f.genres))].sort()) genre.add(new Option(value, value));

function saveWatchlist() {
  localStorage.setItem('empire-watchlist', JSON.stringify([...watchlist]));
  document.querySelector('#watchlist-count').textContent = watchlist.size;
}
saveWatchlist();

topGrid.innerHTML = films.slice(0,10).map((film,i) => `
  <article class="top-card ${i === 0 ? 'top-card-feature' : ''}">
    <a href="reviews/${slug(film.title)}.html">
      <img src="${film.imageUrl}" alt="" loading="${i < 3 ? 'eager' : 'lazy'}">
      <div class="top-card-shade"></div>
      <span class="top-rank">${String(film.rank).padStart(2,'0')}</span>
      <div><p>${decadeLabel(film.year)} · ${film.director}</p><h3>${film.title}</h3></div>
    </a>
  </article>`).join('');

function render() {
  const q = search.value.trim().toLowerCase();
  const filtered = films.filter(f =>
    (!watchlistOnly || watchlist.has(String(f.rank))) &&
    (!q || `${f.title} ${f.director} ${f.cast.join(' ')}`.toLowerCase().includes(q)) &&
    (!decade.value || decadeLabel(f.year) === decade.value) &&
    (!genre.value || f.genres.includes(genre.value)));
  grid.innerHTML = filtered.map(f => `
    <article class="film-card" id="film-${String(f.rank).padStart(3,'0')}">
      <button class="film-open" data-rank="${f.rank}" aria-label="Open ${f.title}">
        <img src="${f.imageUrl}" alt="" loading="lazy">
        <span class="film-card-shade"></span>
        <span class="film-rank">${String(f.rank).padStart(3,'0')}</span>
        <div><p>${f.year} · ${f.director}</p><h3>${f.title}</h3></div>
      </button>
      <button class="save-film ${watchlist.has(String(f.rank)) ? 'saved' : ''}" data-save="${f.rank}" aria-label="Save ${f.title}">${watchlist.has(String(f.rank)) ? 'Saved' : '+ Watchlist'}</button>
    </article>`).join('');
  empty.hidden = filtered.length > 0;
}
render();
[search, decade, genre].forEach(el => el.addEventListener('input', render));
document.querySelector('#film-reset').addEventListener('click', () => {search.value=''; decade.value=''; genre.value=''; render();});
document.querySelector('#watchlist-toggle').addEventListener('click', (event) => {
  watchlistOnly = !watchlistOnly;
  event.currentTarget.classList.toggle('active', watchlistOnly);
  event.currentTarget.setAttribute('aria-pressed', String(watchlistOnly));
  render();
});

grid.addEventListener('click', (event) => {
  const save = event.target.closest('[data-save]');
  if (save) {
    const key = save.dataset.save;
    watchlist.has(key) ? watchlist.delete(key) : watchlist.add(key);
    saveWatchlist(); render(); return;
  }
  const open = event.target.closest('[data-rank]');
  if (open) {
    const film = films.find(f => f.rank === Number(open.dataset.rank));
    document.querySelector('#dialog-body').innerHTML = `<div class="dialog-image"><img src="${film.imageUrl}" alt="${film.title}"></div><div class="dialog-copy"><p class="eyebrow">Rank ${film.rank} · ${film.year}</p><h2>${film.title}</h2><p><b>Director:</b> ${film.director}</p><p>${film.synopsis}</p><a class="dialog-review" href="reviews/${slug(film.title)}.html">Read the review →</a></div>`;
    dialog.showModal();
  }
});
document.querySelector('#dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => {if (event.target === dialog) dialog.close();});

function counts(items, get) {
  const map = new Map();
  items.forEach(item => get(item).forEach(value => map.set(value, (map.get(value) || 0) + 1)));
  return [...map].sort((a,b) => b[1] - a[1]);
}
const decadeCounts = counts(films, f => [decadeLabel(f.year)]);
const max = Math.max(...decadeCounts.map(([,n]) => n));
document.querySelector('#decade-chart').innerHTML = decadeCounts.map(([name,n]) => `<div><span>${name}</span><i style="width:${n/max*100}%"></i><b>${n}</b></div>`).join('');
document.querySelector('#director-list').innerHTML = counts(films, f => [f.director]).slice(0,8).map(([name,n]) => `<li><span>${name}</span><b>${n}</b></li>`).join('');
document.querySelector('#genre-chart').innerHTML = counts(films, f => f.genres).map(([name,n]) => `<span>${name} <b>${n}</b></span>`).join('');

document.querySelector('.menu-button')?.addEventListener('click', () => document.querySelector('.site-header').classList.toggle('menu-open'));
