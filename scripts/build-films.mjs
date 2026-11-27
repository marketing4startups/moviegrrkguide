import { readFile, writeFile, mkdir } from 'node:fs/promises';

const source = JSON.parse(await readFile('data/empire-with-images.json', 'utf8'));
const genreMap = [
  [/jaws|alien|terminator|godfather|pulp|goodfellas|dark knight|casino|heat|departed|reservoir|silence|oldboy|parasite/i, ['Crime', 'Thriller']],
  [/lord|star wars|matrix|blade runner|alien|avatar|dune|back to the future|interstellar|2001/i, ['Science Fiction', 'Adventure']],
  [/godfather|shawshank|parasite|moonlight|past lives|nomadland|the piano/i, ['Drama']],
  [/toy story|lion king|spirited|shrek|ratatouille|wall-e|et|up/i, ['Animation', 'Family']],
  [/indiana|raiders|jurassic|gladiator|braveheart|mad max/i, ['Adventure', 'Action']]
];
function genres(title) {
  for (const [pattern, values] of genreMap) if (pattern.test(title)) return values;
  return ['Drama'];
}
const films = source.map((film) => ({
  ...film,
  slug: film.title.toLowerCase()
    .normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
  genres: genres(film.title),
  runtime: film.runtime || '',
  poster: `assets/stills/${film.title.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.svg`,
  synopsis: film.synopsis || ''
}));
await mkdir('data', { recursive: true });
await writeFile('data/films.json', JSON.stringify(films, null, 2));
await writeFile('data/films.js', `window.FILMS = ${JSON.stringify(films, null, 2)};\n`);
console.log(`Built ${films.length} films`);
