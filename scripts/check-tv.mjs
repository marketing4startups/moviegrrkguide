import { access, readFile } from 'node:fs/promises';
const html=await readFile('tv/index.html','utf8');
if((html.match(/class="tv-row"/g)||[]).length!==50) throw new Error('TV list must contain 50 shows');
if((html.match(/class="[^"]*\btv-top-card\b[^"]*"/g)||[]).length!==10) throw new Error('TV top-ten must contain 10 cards');
for(let i=1;i<=50;i++){
  const rank=String(i).padStart(2,'0');
  const id=`show-${rank}`;
  if(!html.includes(`id="${id}"`))throw new Error(`Missing TV anchor ${id}`);
  if(!html.includes(`assets/tv/${rank}.svg`))throw new Error(`Missing TV artwork reference ${rank}`);
  await access(`assets/tv/${rank}.svg`);
}
if(!html.includes('application/ld+json')||!html.includes('tv.js')||!html.includes('TV 50')||!html.includes('privacy-consent.js')||!html.includes('privacy-settings'))throw new Error('TV page missing required metadata, privacy controls or assets');
console.log('TV check passed');
