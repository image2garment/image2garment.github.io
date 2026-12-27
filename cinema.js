// Keep the same video elements, timeline and playback rate when expanding a row.
let expanded=null, returnTarget=null;
function focusRow(row){
  $$('.focusRow').forEach(item=>item.classList.remove('focusRow'));
  row.classList.add('focusRow');
  const wide=row.querySelector('.wide');
  wide.innerHTML=ico('collapse')+'<b>Exit fullscreen</b>';
  wide.setAttribute('aria-label','Exit fullscreen');
  wide.focus({preventScroll:true});
  rows.forEach(r=>r.update());
}
function restoreScreen(){
  if(!expanded)return;
  const root=expanded;
  expanded=null;
  root.classList.remove('wideMode');
  document.documentElement.classList.remove('watching');
  root.querySelectorAll('.focusRow').forEach(r=>r.classList.remove('focusRow'));
  root.querySelectorAll('.wide').forEach(b=>{
    b.innerHTML=ico('expand')+'<b>Fullscreen</b>';
    b.setAttribute('aria-label','Fullscreen comparison')
  });
  $('#reelWide').innerHTML=ico('expand');
  $('#reelWide').setAttribute('aria-label','Expand comparison');
  const target=returnTarget?.isConnected?returnTarget:root.querySelector('.wide');
  target?.focus({preventScroll:true});
  rows.forEach(r=>r.update());
  syncHero()
}
async function toggleScreen(root,row){
  if(expanded){
    if(document.fullscreenElement)await document.exitFullscreen();
    else restoreScreen();
    return
  }
  expanded=root;
  returnTarget=document.activeElement;
  if(root.requestFullscreen){
    try{await root.requestFullscreen()}catch{} // Use a viewport-sized player on mobile Safari.
  }
  if(expanded!==root)return;
  document.documentElement.classList.add('watching');
  root.classList.add('wideMode');
  if(row)focusRow(row);
  else{
    $('#reelWide').innerHTML=ico('collapse');
    $('#reelWide').setAttribute('aria-label','Exit fullscreen');
    $('#reelWide').focus({preventScroll:true});
  }
  syncHero()
}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)restoreScreen()});
document.addEventListener('keydown',e=>{
  if(!expanded||$('dialog[open]'))return;
  if(e.key==='Escape'&&!document.fullscreenElement){restoreScreen();return}
  if(e.key==='Tab'){
    const controls=[...expanded.querySelectorAll('button,input,select,a')].filter(b=>b.getClientRects().length);
    const n=controls.indexOf(document.activeElement);
    if((e.shiftKey&&n<=0)||(!e.shiftKey&&n===controls.length-1)){
      e.preventDefault();controls[e.shiftKey?controls.length-1:0].focus()
    }
  }
  if(e.target.matches('input,select'))return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    const step=e.key==='ArrowLeft'?-1:1;
    if(expanded.id==='reel')looks[(current+step+looks.length)%looks.length].click();
    else if(!showAll)navigate(step)
  }
});
// The reference and the simulation have identical durations for each example.
const reel=$('#reel'), looks=$$('#looks button'), pair=$$('.duet video');
const [reference]=pair;
let current=0, running=true, inFrame=false, frameRequest=0, generation=0;
// Safari can deny play() for local files. Animate the existing silent
// frames on one clock so the source and simulation stay paired.
let frameMode=false, epoch=null, position=0, lastFrame=-1;
function stopHero(){
  epoch=null;
  cancelAnimationFrame(frameRequest);
  frameRequest=0;
  pair.forEach(v=>{v.autoplay=false;v.pause()})
}
function tick(now){
  if(frameMode){
    if(pair.every(v=>v.readyState>=1&&Number.isFinite(v.duration))){
      if(epoch===null)epoch=now-position*1000;
      position=((now-epoch)/1000)%reference.duration;
      const frame=Math.floor(position*25);
      if(frame!==lastFrame&&!pair.some(v=>v.seeking)){
        lastFrame=frame;
        for(const v of pair)v.currentTime=frame/25;
      }
    }
  }else syncClips(pair);
  if(reference.duration)reel.style.setProperty('--progress',100*reference.currentTime/reference.duration+'%');
  frameRequest=requestAnimationFrame(tick)
}
function syncHero(){
  const play=running&&!document.hidden&&(inFrame||expanded===reel)&&(!expanded||expanded===reel);
  $('#reelPlay').setAttribute('aria-label',running?'Pause comparison':'Play comparison');
  $('#reelPlay').innerHTML=ico(running?'pause':'play');
  if(!play){stopHero();return}
  if(frameRequest)return;
  if(frameMode){frameRequest=requestAnimationFrame(tick);return}
  const ticket=generation;
  for(const v of pair){
    v.autoplay=true;
    v.play().catch(e=>{
      if(ticket!==generation||!running||e.name!=='NotAllowedError')return;
      if(frameMode)return;
      frameMode=true;
      position=reference.currentTime||0;
      stopHero();
      syncHero();
    });
  }
  frameRequest=requestAnimationFrame(tick)
}
function selectLook(index){
  generation++;stopHero();current=index;frameMode=false;position=0;lastFrame=-1;
  const button=looks[index], id=button.dataset.id;
  looks.forEach(b=>b.setAttribute('aria-pressed',b===button));
  reel.dataset.look=id;
  reference.poster=button.querySelector('img').src;
  $('#stillFrame').src=reference.poster;
  $('#stillFrame').alt=button.getAttribute('aria-label')+' input frame';
  reel.style.setProperty('--progress','0%');
  pair.forEach((v,k)=>{
    v.defaultMuted=true;v.muted=true;v.playsInline=true;
    v.src='videos/wild/'+id+'_'+(k?'ours':'source')+'.mp4';
    v.setAttribute('aria-label',button.getAttribute('aria-label')+(k?' simulation':' source video'));
    v.load()
  });
  if(inFrame||expanded===reel)syncHero();
}
pair.forEach(v=>{
  v.addEventListener('loadeddata',()=>{if(!running&&!frameMode&&v.currentTime===0)v.currentTime=v.duration*.57;syncHero()});
  v.addEventListener('canplay',syncHero)
});
reference.onended=()=>{stopHero();pair.forEach(v=>v.currentTime=0);syncHero()};
looks.forEach((b,i)=>b.onclick=()=>{if(current!==i)selectLook(i)});
$('#reelPlay').onclick=()=>{
  running=!running;syncHero()
};
$('#reelWide').onclick=()=>toggleScreen(reel);
document.addEventListener('visibilitychange',syncHero);
new IntersectionObserver(([e])=>{inFrame=e.isIntersecting;syncHero()}).observe(reel);
selectLook(0);

function referenceView(still){
  reel.classList.toggle('still',still);
  $('#stillFrame').hidden=!still;
  reference.setAttribute('aria-hidden',still);
  $('#movieMode').setAttribute('aria-pressed',!still);
  $('#photoMode').setAttribute('aria-pressed',still);
}
$('#movieMode').onclick=()=>referenceView(false);
$('#photoMode').onclick=()=>referenceView(true);
