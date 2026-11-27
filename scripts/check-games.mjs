import { readFile } from 'node:fs/promises';
const html=await readFile('games/index.html','utf8');
if((html.match(/class="game-row"/g)||[]).length!==25) throw new Error('Games list must contain 25 games');
if((html.match(/<tr>/g)||[]).length<11) throw new Error('Games high-score table must contain top ten');
for(let i=1;i<=25;i++){const id=`game-${String(i).padStart(2,'0')}`;if(!html.includes(`id="${id}"`))throw new Error(`Missing game anchor ${id}`)}
if(!html.includes('application/ld+json')||!html.includes('games.js')||!html.includes('privacy-consent.js')||!html.includes('privacy-settings'))throw new Error('Games page missing required metadata, privacy controls or assets');
console.log('Games check passed');
