const search=document.querySelector('#review-search');
const decade=document.querySelector('#review-decade');
const cards=[...document.querySelectorAll('.review-card')];
const empty=document.querySelector('#review-empty');
function filter(){
  const q=search?.value.trim().toLowerCase()||'',d=decade?.value||'';let shown=0;
  cards.forEach(card=>{const ok=(!q||card.dataset.title.includes(q))&&(!d||card.dataset.decade===d);card.hidden=!ok;if(ok)shown++});
  if(empty)empty.hidden=shown>0;
}
search?.addEventListener('input',filter);decade?.addEventListener('change',filter);
document.querySelector('#random-review')?.addEventListener('click',()=>{const visible=cards.filter(c=>!c.hidden);if(visible.length)location.href=visible[Math.floor(Math.random()*visible.length)].querySelector('a').getAttribute('href')});
document.querySelector('.menu-button')?.addEventListener('click',()=>document.querySelector('.site-header').classList.toggle('menu-open'));
