const qs=(s)=>document.querySelector(s);
const rows=[...document.querySelectorAll('.tv-row')];
const search=qs('#tv-search'), genre=qs('#tv-genre'), empty=qs('#tv-empty');
function filter(){const q=search.value.toLowerCase().trim(), g=genre.value, decade=document.querySelector('.decade-chips button.active')?.dataset.decade||'';let n=0;rows.forEach(r=>{const ok=(!q||`${r.dataset.title} ${r.dataset.creator} ${r.dataset.network} ${r.dataset.genres}`.includes(q))&&(!g||r.dataset.genres.split(' ').includes(g))&&(!decade||r.dataset.decade===decade);r.hidden=!ok;if(ok)n++});empty.hidden=n>0;const params=new URLSearchParams();if(q)params.set('q',q);if(decade)params.set('decade',decade);if(g)params.set('genre',g);history.replaceState(null,'',params.size?'?'+params:'')}
search.addEventListener('input',filter);genre.addEventListener('change',filter);
document.querySelectorAll('.decade-chips button').forEach(b=>b.addEventListener('click',()=>{b.classList.toggle('active');document.querySelectorAll('.decade-chips button').forEach(x=>{if(x!==b)x.classList.remove('active')});filter()}));
qs('#tv-reset').addEventListener('click',()=>{search.value='';genre.value='';document.querySelectorAll('.decade-chips button').forEach(b=>b.classList.remove('active'));filter()});
qs('#tv-random').addEventListener('click',()=>{const visible=rows.filter(r=>!r.hidden);if(visible.length)location.hash=visible[Math.floor(Math.random()*visible.length)].id});
const params=new URLSearchParams(location.search);search.value=params.get('q')||'';genre.value=params.get('genre')||'';const d=params.get('decade');if(d)document.querySelector(`.decade-chips button[data-decade="${d}"]`)?.classList.add('active');
filter();document.querySelector('.menu-button')?.addEventListener('click',()=>document.querySelector('.site-header').classList.toggle('menu-open'));
