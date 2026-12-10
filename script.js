const toggle=document.querySelector('.menu-toggle');
const nav=document.querySelector('.nav');
toggle.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Fechar menu':'Abrir menu');nav.classList.toggle('open',open)});
nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Abrir menu')}));
const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target)}}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
document.querySelector('#year').textContent=new Date().getFullYear();

const atlasSearch=document.querySelector('#atlas-search');
if(atlasSearch){
  const places=[...document.querySelectorAll('[data-place-card]')];
  const status=document.querySelector('#atlas-status');
  const normalize=value=>value.normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLocaleLowerCase('pt-BR').trim();
  atlasSearch.addEventListener('input',()=>{
    const query=normalize(atlasSearch.value);
    let visible=0;
    places.forEach(place=>{
      const matches=normalize(place.dataset.search+' '+place.textContent).includes(query);
      place.hidden=!matches;
      if(matches) visible++;
    });
    status.textContent=visible===1?'1 lugar no índice.':`${visible} lugares no índice.`;
  });
}
