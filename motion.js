/* In-page Shorts player. The page never navigates to a watch URL. */
(() => {
  const dialog=document.querySelector('#work-dialog');
  const host=document.querySelector('#work-content');
  const status=document.querySelector('#player-status');
  const retry=document.querySelector('#retry-short');
  const cards=[...document.querySelectorAll('[data-video], [data-showcase-video]')];
  const videos=[...new Set(cards.map(card=>card.dataset.video||card.dataset.showcaseVideo))];
  let player=null,activeVideo=null,request=0,apiPromise=null,openingButton=null;
  function loadAPI(){
    if(window.YT?.Player)return Promise.resolve(window.YT);
    if(apiPromise)return apiPromise;
    apiPromise=new Promise((resolve,reject)=>{
      const previous=window.onYouTubeIframeAPIReady;
      let timeout=setTimeout(()=>{apiPromise=null;reject(new Error('Player timed out'))},15000);
      window.onYouTubeIframeAPIReady=()=>{clearTimeout(timeout);if(typeof previous==='function')previous();resolve(window.YT)};
      const script=document.createElement('script');script.src='https://www.youtube.com/iframe_api';script.async=true;
      script.onerror=()=>{clearTimeout(timeout);script.remove();apiPromise=null;reject(new Error('Player unavailable'))};document.head.append(script);
    });return apiPromise;
  }
  function clearPlayer(){if(player){try{player.destroy()}catch{}player=null}host.replaceChildren()}
  async function play(video,button){
    const current=++request;activeVideo=video;if(button)openingButton=button;
    clearPlayer();retry.hidden=true;status.textContent='Loading your Short…';host.setAttribute('aria-busy','true');
    dialog.classList.add('short-viewer');if(!dialog.open)dialog.showModal();
    const card=cards.find(c=>(c.dataset.video||c.dataset.showcaseVideo)===video);
    document.querySelector('#player-title').textContent=card?.getAttribute('aria-label')?.replace(/^Watch /,'')||'Watch the edit';
    try{
      const YT=await loadAPI();if(current!==request||!dialog.open)return;
      const mount=document.createElement('div');host.append(mount);
      player=new YT.Player(mount,{host:'https://www.youtube-nocookie.com',videoId:video,width:'100%',height:'100%',playerVars:{autoplay:1,playsinline:1,rel:0,controls:1,fs:1,origin:window.location.origin},events:{
        onReady:event=>{if(current!==request){event.target.destroy();return}host.setAttribute('aria-busy','false');const frame=event.target.getIframe();frame.title='Lenot Media '+(document.querySelector('#player-title').textContent);frame.referrerPolicy='strict-origin-when-cross-origin';frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';status.textContent='Press play if playback does not start automatically.';event.target.playVideo()},
        onStateChange:event=>{if(current!==request)return;if(event.data===1)status.textContent='Playing here on Lenot Media';else if(event.data===0)status.textContent='Watch another Short using the controls below.';else if(event.data===2)status.textContent='Paused. Press play to continue.'},
        onAutoplayBlocked:()=>{if(current===request)status.textContent='Tap play in the video to start watching here.'},
        onError:event=>{if(current!==request)return;host.setAttribute('aria-busy','false');retry.hidden=false;status.textContent=[101,150].includes(event.data)?'The video owner has disabled embedded playback for this Short. Choose another Short.':event.data===153?'The player could not verify this page. Retry playback here, or choose another Short.':'This Short could not play right now. Retry here or choose another Short.'}
      }});
    }catch{if(current!==request)return;host.setAttribute('aria-busy','false');status.textContent='The video player could not load. Check your connection and retry here.';retry.hidden=false}
  }
  cards.forEach(card=>card.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();play(card.dataset.video||card.dataset.showcaseVideo,card)}));
  document.querySelector('#previous-short').addEventListener('click',()=>play(videos[(videos.indexOf(activeVideo)-1+videos.length)%videos.length]));
  document.querySelector('#next-short').addEventListener('click',()=>play(videos[(videos.indexOf(activeVideo)+1)%videos.length]));
  retry.addEventListener('click',()=>{apiPromise=null;play(activeVideo)});
  dialog.addEventListener('close',()=>{request++;clearPlayer();status.textContent='';host.removeAttribute('aria-busy');dialog.classList.remove('short-viewer');openingButton?.focus({preventScroll:true})});
})();

/* A single reveal pass keeps scrolling smooth; reduced motion stays static. */
(() => {
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const targets=[...document.querySelectorAll('main>section, .deliverable-grid>article, .package-card, .short-card, .workflow-grid>article, .matrix-row, .growth-card, .impact-next, footer')];
  const revealAll=()=>targets.forEach(el=>el.classList.add('revealed'));
  if(reduced.matches||!('IntersectionObserver' in window))return;
  const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('revealed');observer.unobserve(entry.target)}})},{threshold:0,rootMargin:'0px 0px -24px 0px'});
  targets.forEach(el=>{if(el.matches('.hero'))return;el.classList.add('scroll-reveal');const peers=[...el.parentElement.children];el.style.setProperty('--reveal-delay',el.matches('article,.short-card,.matrix-row')?`${Math.min(peers.indexOf(el)%4,3)*65}ms`:'0ms');observer.observe(el)});
  reduced.addEventListener('change',event=>{if(event.matches){observer.disconnect();revealAll()}});
  document.addEventListener('focusin',event=>{let el=event.target;while(el&&el!==document.body){if(el.classList?.contains('scroll-reveal'))el.classList.add('revealed');el=el.parentElement}});
})();

document.querySelectorAll('[data-impact-mode]').forEach(button=>button.addEventListener('click',()=>{
  const after=button.dataset.impactMode==='after';document.querySelector('.impact-console').dataset.impact=button.dataset.impactMode;
  document.querySelectorAll('[data-impact-mode]').forEach(b=>{b.classList.toggle('selected',b===button);b.setAttribute('aria-pressed',String(b===button))});
  document.querySelector('#impact-state-title').textContent=after?'One recording. More reasons to stop.':'One upload. One way into the story.';
  document.querySelector('#impact-state-description').textContent=after?'Short clips give individual ideas their own opening, story and next step.':'The ideas are there, but viewers need to find them inside the full recording.';
}));
