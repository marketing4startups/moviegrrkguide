import { readFile, readdir, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
const films=JSON.parse(await readFile('data/films.json','utf8'));
const files=await readdir('reviews');
const pages=files.filter(f=>f.endsWith('.html')&&f!=='index.html');
if(pages.length!==100) throw new Error(`Expected 100 review pages, found ${pages.length}`);
if(new Set(films.map(f=>f.rank)).size!==100) throw new Error('Film ranks must be unique');
const index=await readFile('reviews/index.html','utf8');
if((index.match(/class="review-card"/g)||[]).length!==100) throw new Error('Review index must contain 100 cards');
if((index.match(/<img src=/g)||[]).length!==100) throw new Error('Review index must include artwork for every film');
if(!index.includes('privacy-consent.js')||!index.includes('privacy-settings'))throw new Error('Review index must include privacy controls');
for(let i=0;i<films.length;i++){
  const file=films[i].slug+'.html';
  if(!existsSync(`reviews/${file}`)) throw new Error(`Missing review: ${file}`);
  const html=await readFile(`reviews/${file}`,'utf8');
  if(!html.includes(`Rank ${films[i].rank}`)||!html.includes('privacy-consent.js')) throw new Error(`Bad review metadata: ${file}`);
}
console.log('Reviews check passed: 100 films, 100 pages, unique ranks');
