import { readFile } from 'node:fs/promises';
const html=await readFile('index.html','utf8');
const dates=[...html.matchAll(/<time datetime="([^"]+)"/g)].map(m=>m[1]);
if(dates.length<5||new Set(dates.slice(0,5)).size!==1)throw new Error('Cinema cards must share one release date');
if(!html.includes('New in cinemas this week')||!html.includes('November 27—December 3, 2026'))throw new Error('Cinema week label missing');
for(const title of ['Zootopia 2','Hamnet','Eternity','Nuremberg','The Running Man'])if(!html.includes(title))throw new Error(`Missing cinema title ${title}`);
if(!html.includes('Release calendar'))throw new Error('Cinema footer link missing');
console.log('Cinema check passed');
