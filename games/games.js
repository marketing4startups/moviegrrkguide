const qs=(s)=>document.querySelector(s);
const rows=[...document.querySelectorAll('.game-row')];
const search=qs('#game-search'),genre=qs('#game-genre'),empty=qs('#games-empty');
function filter(){const q=search.value.trim().toLowerCase(),g=genre.value,decade=document.querySelector('.decade-chips button.active')?.dataset.decade||'';let n=0;rows.forEach(r=>{const ok=(!q||`${r.dataset.title} ${r.dataset.developer} ${r.dataset.platform} ${r.dataset.genres}`.includes(q))&&(!g||r.dataset.genres.split(' ').includes(g))&&(!decade||r.dataset.decade===decade);r.hidden=!ok;if(ok)n++});empty.hidden=n>0;const p=new URLSearchParams();if(q)p.set('q',q);if(decade)p.set('decade',decade);if(g)p.set('genre',g);history.replaceState(null,'',p.size?'?'+p:'')}
search.addEventListener('input',filter);genre.addEventListener('change',filter);
document.querySelectorAll('.decade-chips button').forEach(b=>b.addEventListener('click',()=>{b.classList.toggle('active');document.querySelectorAll('.decade-chips button').forEach(x=>{if(x!==b)x.classList.remove('active')});filter()}));
qs('#game-reset').addEventListener('click',()=>{search.value='';genre.value='';document.querySelectorAll('.decade-chips button').forEach(b=>b.classList.remove('active'));filter()});
qs('#game-random').addEventListener('click',()=>{const visible=rows.filter(r=>!r.hidden);if(visible.length)location.hash=visible[Math.floor(Math.random()*visible.length)].id});
const p=new URLSearchParams(location.search);search.value=p.get('q')||'';genre.value=p.get('genre')||'';const d=p.get('decade');if(d)document.querySelector(`.decade-chips button[data-decade="${d}"]`)?.classList.add('active');
filter();document.querySelector('.menu-button')?.addEventListener('click',()=>document.querySelector('.site-header').classList.toggle('menu-open'));
