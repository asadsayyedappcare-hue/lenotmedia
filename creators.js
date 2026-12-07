const creatorSection=document.querySelector('.creator-spotlight');
const creatorMotion=document.querySelector('.creator-motion');
creatorMotion?.addEventListener('click',()=>{
  const paused=creatorSection.classList.toggle('is-paused');
  creatorMotion.setAttribute('aria-pressed',String(paused));
  creatorMotion.textContent=paused?'Resume animation':'Pause animation';
});
