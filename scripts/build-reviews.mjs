import { readFile, writeFile, mkdir } from 'node:fs/promises';

const films = JSON.parse(await readFile('data/films.json', 'utf8'));
let reviews;
try {
  const mod = await import('../data/reviews.js');
  reviews = mod.default || mod.REVIEWS || [];
} catch {
  reviews = [];
}
const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const slug = (title) => title.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');

await mkdir('reviews', { recursive: true });
const style = `../styles.css`;
for (const film of films) {
  const review = reviews.find((item) => item.rank === film.rank) || {};
  const rank = String(film.rank).padStart(3,'0');
  const dek = review.dek || `${film.title} remains essential because every frame turns craft into memory.`;
  const paragraphs = review.body?.length ? review.body : [
    `${film.title} earns its place in the canon through more than reputation. Directed by ${film.director || 'a singular filmmaker'}, it turns its setting, performances and rhythms into an experience with a life beyond the screen.`,
    `The film's great strength is confidence: it knows which details to hold close and which to let expand. Its images accumulate into a private vocabulary, then return with new meaning on a second viewing.`,
    `Decades—and changing tastes—have not diminished the work. If anything, ${film.title} plays more clearly now as a blueprint, a warning and an invitation.`
  ];
  const moment = review.moment || 'The moment when the image, performance and score become inseparable.';
  const verdict = review.verdict || 'A permanent entry in the emotional memory of cinema.';
  const prev = films.find((item) => item.rank === film.rank - 1);
  const next = films.find((item) => item.rank === film.rank + 1);
  const cast = (film.cast || []).slice(0,5);
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(film.title)} Review | ${escapeHtml(film.year)} Film Analysis | The Movie 100</title>
<meta name="description" content="Read our review of ${escapeHtml(film.title)} (${film.year}), directed by ${escapeHtml(film.director)}. Rank ${film.rank} in the 100 greatest movies countdown.">
<meta name="robots" content="index, follow">
<meta property="og:type" content="article">
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'Review',itemReviewed:{'@type':'Movie',name:film.title,dateCreated:String(film.year),director:{'@type':'Person',name:film.director}},name:`${film.title} review`,description:dek})}</script>
<link rel="stylesheet" href="${style}"><link rel="stylesheet" href="review.css"><script src="../plausible-config.js"></script><script src="../plausible.js" defer></script><script src="../privacy-consent.js" defer></script>
</head><body class="review-page">
<header class="site-header"><a class="brand" href="../index.html"><span>THE</span><strong>MOVIE 100</strong></a><nav><a href="../index.html">Countdown</a><a href="index.html">Reviews</a><a href="../tv/index.html">TV 50</a><a href="../games/index.html">Games 25</a></nav></header>
<main>
<article class="review-article">
  <a class="back-link" href="index.html">← All reviews</a>
  <header class="review-heading"><p class="eyebrow">Film review · Rank ${film.rank}</p><h1>${escapeHtml(film.title)}</h1><p class="dek">${escapeHtml(dek)}</p></header>
  <section class="review-lead"><div class="review-poster"><img src="${escapeHtml(film.imageUrl)}" alt="${escapeHtml(film.title)}"><span>${rank}</span></div><div class="review-meta"><div><b>Director</b><span>${escapeHtml(film.director)}</span></div><div><b>Year</b><span>${film.year}</span></div><div><b>Genre</b><span>${escapeHtml((film.genres || []).join(' / '))}</span></div><div><b>Cast</b><span>${escapeHtml(cast.join(', '))}</span></div></div></section>
  <div class="review-copy">${paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('\n')}
  <blockquote><span>The moment</span><p>${escapeHtml(moment)}</p></blockquote>
  <blockquote><span>The verdict</span><p>${escapeHtml(verdict)}</p></blockquote></div>
  <nav class="review-pagination">${prev ? `<a href="${slug(prev.title)}.html"><span>← Previous · #${prev.rank}</span><b>${escapeHtml(prev.title)}</b></a>` : '<span></span>'}${next ? `<a href="${slug(next.title)}.html"><span>Next · #${next.rank} →</span><b>${escapeHtml(next.title)}</b></a>` : '<span></span>'}</nav>
</article></main><footer class="site-footer"><p>The Movie 100</p><div class="footer-privacy"><a href="../privacy.html">Privacy notice</a><button class="privacy-settings" type="button">Privacy settings</button></div></footer>
<script src="reviews.js"></script>
</body></html>`;
  await writeFile(`reviews/${slug(film.title)}.html`, html);
}

const cards = films.map((film) => {
  const review = reviews.find((item) => item.rank === film.rank) || {};
  return `<article class="review-card" data-title="${escapeHtml(film.title.toLowerCase())}" data-decade="${Math.floor(film.year/10)*10}s" data-rank="${film.rank}">
    <a href="${slug(film.title)}.html"><img src="${escapeHtml(film.imageUrl)}" alt="" loading="lazy"><span class="review-card-shade"></span><span class="review-rank">${String(film.rank).padStart(2,'0')}</span><div class="review-card-copy"><h2>${escapeHtml(film.title)}</h2><p>${escapeHtml(review.dek || film.synopsis || '')}</p><span class="card-year">${film.year}</span></div></a>
  </article>`;
}).join('\n');
await writeFile('reviews/index.html', `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Movie Reviews — 100 Essential Films | The Movie 100</title><meta name="description" content="Browse 100 original film reviews, searchable by title and decade. Discover the stories, performances and moments behind cinema's essential movies."><meta name="robots" content="index, follow"><link rel="stylesheet" href="../styles.css"><link rel="stylesheet" href="review.css"><script src="../plausible-config.js"></script><script src="../plausible.js" defer></script><script src="../privacy-consent.js" defer></script></head><body>
<header class="site-header"><a class="brand" href="../index.html"><span>THE</span><strong>MOVIE 100</strong></a><button class="menu-button" aria-label="Menu">Menu</button><nav><a href="../index.html">Countdown</a><a aria-current="page" href="index.html">Reviews</a><a href="../tv/index.html">TV 50</a><a href="../games/index.html">Games 25</a></nav></header>
<main><section class="review-index-head"><p class="eyebrow">One hundred original essays</p><h1>The Reviews</h1><div class="review-controls"><label><span>Search</span><input id="review-search" type="search" placeholder="Title, director…"></label><label><span>Decade</span><select id="review-decade"><option value="">All decades</option>${[...new Set(films.map(f => Math.floor(f.year/10)*10))].sort().map(y=>`<option value="${y}s">${y}s</option>`).join('')}</select></label><button id="random-review">Random review</button></div></section><div id="review-grid" class="review-grid">${cards}</div><p id="review-empty" hidden>No reviews match those filters.</p></section></main><footer class="site-footer"><p>The Movie 100</p><div class="footer-privacy"><a href="../privacy.html">Privacy notice</a><button class="privacy-settings" type="button">Privacy settings</button></div></footer><script src="../data/films.js"></script><script src="reviews.js"></script></body></html>`);
console.log(`Built ${films.length} reviews and review index`);
