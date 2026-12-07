(() => {
  const section=document.querySelector('.lenot-process');
  if(!section)return;
  const steps=[...section.querySelectorAll('[data-process-step]')];
  const panels=[...section.querySelectorAll('[data-scene-panel]')];
  const selectors=[...section.querySelectorAll('[data-scene-select]')];
  let current=-1,scheduled=false,manualUntil=0;
  function show(index){
    if(current===index)return;
    current=index;
    section.querySelector('.process-visual').dataset.scene=index;
    section.style.setProperty('--process-progress',`${index/3*100}%`);
    steps.forEach((step,i)=>{step.classList.toggle('is-active',i===index);step.classList.toggle('is-past',i<index);step.querySelector('button').setAttribute('aria-pressed',String(i===index))});
    panels.forEach((panel,i)=>{panel.hidden=i!==index;panel.classList.toggle('is-active',i===index)});
    selectors.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
  }
  function update(){
    scheduled=false;
    if(Date.now()<manualUntil)return;
    const target=innerHeight*.46;
    let active=0;
    steps.forEach((step,i)=>{if(step.getBoundingClientRect().top<target)active=i});
    show(active);
  }
  function request(){if(!scheduled){scheduled=true;requestAnimationFrame(update)}}
  steps.forEach((step,i)=>step.querySelector('button').addEventListener('click',()=>{manualUntil=Date.now()+1200;show(i)}));
  selectors.forEach((button,i)=>button.addEventListener('click',()=>{manualUntil=Date.now()+1200;show(i)}));
  addEventListener('scroll',request,{passive:true});addEventListener('resize',request);
  show(0);request();
})();
