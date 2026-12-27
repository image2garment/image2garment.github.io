// Tables 3 and 4, in manuscript order. Strings preserve reported precision.
const scores = [
 [
  [
   [
    "AIpparel*",
    26,
    "0.122",
    "89.06",
    "17.5"
   ],
   [
    "ChatGarment",
    40,
    "0.051",
    "131.10",
    "18.4"
   ],
   [
    "ChatGarment*",
    40,
    "0.117",
    "127.44",
    "18.5"
   ],
   [
    "Image2Garment",
    40,
    "0.039",
    "55.11",
    "20.9"
   ]
  ],
  [
   [
    "AIpparel*",
    26,
    "0.122",
    "104.76",
    "18.3"
   ],
   [
    "ChatGarment",
    40,
    "0.051",
    "130.29",
    "19.4"
   ],
   [
    "ChatGarment*",
    40,
    "0.117",
    "130.17",
    "19.2"
   ],
   [
    "Image2Garment",
    40,
    "0.039",
    "52.29",
    "23.0"
   ]
  ],
  [
   [
    "AIpparel*",
    26,
    "0.122",
    "76.63",
    "21.2"
   ],
   [
    "ChatGarment",
    40,
    "0.051",
    "148.53",
    "22.3"
   ],
   [
    "ChatGarment*",
    40,
    "0.117",
    "162.48",
    "21.8"
   ],
   [
    "Image2Garment",
    40,
    "0.039",
    "30.91",
    "26.4"
   ]
  ],
  [
   [
    "AIpparel*",
    26,
    "0.122",
    "90.15",
    "19.0"
   ],
   [
    "ChatGarment",
    40,
    "0.051",
    "136.64",
    "20.0"
   ],
   [
    "ChatGarment*",
    40,
    "0.117",
    "140.03",
    "19.8"
   ],
   [
    "Image2Garment",
    40,
    "0.039",
    "46.10",
    "23.4"
   ]
  ]
 ],
 [
  [
   [
    "Fixed material",
    40,
    "0.117",
    "42.27",
    "26.5"
   ],
   [
    "ChatGarment",
    40,
    "0.051",
    "34.36",
    "27.4"
   ],
   [
    "Image2Garment",
    40,
    "0.039",
    "31.83",
    "28.4"
   ]
  ],
  [
   [
    "Fixed material",
    40,
    "0.117",
    "32.23",
    "34.1"
   ],
   [
    "ChatGarment",
    40,
    "0.051",
    "24.93",
    "35.5"
   ],
   [
    "Image2Garment",
    40,
    "0.039",
    "23.02",
    "37.2"
   ]
  ],
  [
   [
    "Fixed material",
    40,
    "0.117",
    "15.19",
    "34.1"
   ],
   [
    "ChatGarment",
    40,
    "0.051",
    "12.87",
    "35.7"
   ],
   [
    "Image2Garment",
    40,
    "0.039",
    "11.71",
    "36.7"
   ]
  ],
  [
   [
    "Fixed material",
    40,
    "0.117",
    "29.90",
    "31.6"
   ],
   [
    "ChatGarment",
    40,
    "0.051",
    "24.05",
    "32.9"
   ],
   [
    "Image2Garment",
    40,
    "0.039",
    "22.19",
    "34.1"
   ]
  ]
 ]
];
'use strict';
const $=q=>document.querySelector(q);
const $$=q=>Array.from(document.querySelectorAll(q));
const ico=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
// Each comparison has a common clip length. Compare times across the loop
// boundary too, so clips a frame apart don't seek an entire cycle backwards.
function syncClips(clips){
  const lead=clips[0];
  if(!lead || lead.paused || lead.seeking || !lead.duration)return;
  const time=lead.currentTime;
  for(let i=1;i<clips.length;i++){
    const clip=clips[i];
    if(clip.error || clip.seeking || clip.readyState<2)continue;
    const delta=Math.abs(clip.currentTime-time);
    if(Math.min(delta,Math.abs(lead.duration-delta))>.04)clip.currentTime=time;
  }
}
const groups={
  comparisons:{
    ids:['jj_row040','joy_row069','joy_row056','hit_row006','hit_row134'],dir:'baselines',
    columns:[['input','Input image'],['aipparel','AIpparel*'],['chatgarment','ChatGarment*'],['ours','Image2Garment'],['gt','Ground truth']],
    text:'Compare reconstructions from the same image. Drag the timeline to inspect a fold or pause on a frame.',
    foot:'<a href="#ref1">AIpparel*</a> and <a href="#ref2">ChatGarment*</a> use the most common I2G-Mechanics material. Image2Garment predicts geometry and physics.'
  },
  ablation:{
    ids:['jj_row040','jj_row020','joy_row069','joy_row033','hit_row006','hit_row069'],dir:'ablation',
    columns:[['input','Input image'],['mc','Fixed material'],['estimated','Our parameters'],['gt','Ground truth']],
    text:'We hold the sewing pattern fixed to isolate how fabric parameters affect the folds and hemline.',
    foot:'The fixed material is the most common material in I2G-Mechanics. Our parameters come from the input image. Ground truth uses the measured parameters of the assigned fabric.'
  },
  inthewild:{
    ids:['jumping','lalaland','turkishspin'],dir:'wild',
    columns:[['source','Source video'],['aipparel','AIpparel*'],['chatgarment','ChatGarment*'],['ours','Image2Garment']],
    text:'Each method sees one frame. We animate its garment with the motion recovered from the source video.',
    foot:'<a href="#ref1">AIpparel*</a> and <a href="#ref2">ChatGarment*</a> use the most common material. Image2Garment estimates both the sewing pattern and the material. AIpparel produced no garment for the third example. These are qualitative comparisons.'
  }
};
const labels={jj_row040:'Jumping Jack · Charcoal dress',jj_row020:'Jumping Jack · Asymmetric skirt',joy_row069:'Joyful Jump · Brown skirt',joy_row056:'Joyful Jump · White skirt',joy_row033:'Joyful Jump · Orange ensemble',hit_row006:'Hit Reaction · Burgundy dress',hit_row134:'Hit Reaction · Dark jacket',hit_row069:'Hit Reaction · Brown skirt',jumping:'Jump · Blue skirt',lalaland:'Dance · Yellow dress',turkishspin:'Spin · White robe'};
let mode='comparisons',view='grid',gridRunning=true,active=0,showAll=true,speed=1,rows=[];
const imageFor=id=>'figures/input_'+(mode==='inthewild'?'wild_':'')+id+'.png';
const navigate=(delta)=>{active=(active+delta+groups[mode].ids.length)%groups[mode].ids.length;render()};
function createRow(id,index,g){
  const el=document.createElement('div');
  el.className='row';
  const columns=g.columns.map(([key,label])=>{
    const src='videos/'+g.dir+'/'+id+'_'+key+'.mp4';
    let content;
    if(id==='turkishspin'&&key==='aipparel')content='<span class="blank">No reconstruction</span>';
    else {
      const media=key==='input'?'<img src="'+imageFor(id)+'" alt="'+labels[id]+'">':'<video muted loop playsinline preload="none" data-file="'+src+'" aria-label="'+label+'"></video>';
      content='<button aria-label="Enlarge '+label+' for '+labels[id]+'">'+media+'<span class="magnify">'+ico('expand')+'</span></button>';
    }
    return '<figure class="tile '+key+'">'+content+'<figcaption>'+label+'</figcaption></figure>';
  }).join('');
  const name=labels[id].split(' · ');
  el.innerHTML='<div class="sceneTitle">'+name[0]+'<span>'+name[1]+'</span><button class="wide" aria-label="Fullscreen comparison">'+ico('expand')+'<b>Fullscreen</b></button></div><div class="cells '+(g.columns.length===5?'five':'')+'" style="--cols:'+g.columns.length+'">'+columns+'</div>'+
    '<div class="transport"><button class="go" aria-label="Play">'+ico('play')+'</button><input type="range" min="0" max="1000" value="0" aria-label="Seek '+labels[id]+'"><output>0.0 s</output>'+
    '<select aria-label="Playback speed">'+[0.25,0.5,1,1.5].map(x=>'<option value="'+x+'" '+(x===speed?'selected':'')+'>'+x+'×</option>').join('')+'</select>'+
    (showAll?'':'<button class="previous" aria-label="Previous example">'+ico('arrow')+'</button><span class="count">'+(index+1)+' / '+g.ids.length+'</span><button class="next" aria-label="Next example">'+ico('arrow')+'</button>')+'</div>';
  $('#viewer').append(el);
  el.querySelector('.wide').setAttribute('aria-label','Fullscreen comparison for '+labels[id]);
  el.querySelector('.wide').onclick=()=>toggleScreen($('#showcase'),el);
  const videos=[...el.querySelectorAll('video')],master=videos[0],go=el.querySelector('.go'),slider=el.querySelector('input'),clock=el.querySelector('output');
  let live=false,loaded=false,wantsPlay=showAll?gridRunning:true,playing=false,dragging=false,disposed=false;
  const others=()=>videos.filter(v=>!v.error);
  let frame=0,attempt=0;
  function follow(){
    if(!playing||disposed)return;
    syncClips(videos);
    frame=requestAnimationFrame(follow);
  }
  function setState(run){
    if(playing===run)return;
    playing=run;
    const ticket=++attempt;
    if(run)frame=requestAnimationFrame(follow);
    else cancelAnimationFrame(frame);
    go.innerHTML=ico(run?'pause':'play');
    go.setAttribute('aria-label',run?'Pause':'Play');
    for(const v of others()){
      v.autoplay=run;
      if(!run){v.pause();continue}
      v.playbackRate=speed;
      v.play().catch(e=>{
        if(e.name!=='NotAllowedError'||disposed||ticket!==attempt)return;
        wantsPlay=false;setState(false);
        if(showAll){gridRunning=false;gridLabel()}
      });
    }
  }
  function seek(t){others().forEach(v=>{if(v.readyState>=1)v.currentTime=Math.max(0,Math.min(t,v.duration-.001))});clock.textContent=t.toFixed(1)+' s'}
  function update(){
    if(disposed)return;
    // Start together, including when a browser needs a direct play gesture.
    if((!live&&!el.classList.contains('focusRow'))||el.closest('.wideMode')&&!el.classList.contains('focusRow')||document.hidden||!wantsPlay||dragging||$('dialog[open]'))return setState(false);
    if(loaded)setState(true)
  }
  master.addEventListener('timeupdate',()=>{
    if(!master.duration||dragging||disposed)return;
    slider.value=1000*master.currentTime/master.duration;
    clock.textContent=master.currentTime.toFixed(1)+' s';
  });
  master.onended=()=>{if(playing){setState(false);seek(0);update()}};
  videos.forEach(v=>{
    v.addEventListener('loadedmetadata',update);v.addEventListener('canplay',update);v.addEventListener('seeked',update);v.addEventListener('loadeddata',()=>{v.classList.add('decoded');update()});
    v.addEventListener('error',()=>{if(!disposed){v.parentNode.innerHTML='<span class="blank">Video unavailable</span>';update()}});
  });
  const obs=new IntersectionObserver(entries=>{
    live=entries[0].isIntersecting;
    if(live&&!loaded){loaded=true;videos.forEach(v=>{v.defaultMuted=true;v.muted=true;v.playsInline=true;v.preload='auto';v.src=v.dataset.file})}
    update()
  },{threshold:0});
  obs.observe(el);
  go.onclick=()=>{wantsPlay=!(wantsPlay&&playing);update()};
  slider.onpointerdown=()=>{dragging=true;update()};
  slider.oninput=()=>{if(master.duration)seek(master.duration*slider.value/1000)};
  slider.onchange=slider.onpointerup=slider.onpointercancel=()=>{dragging=false;update()};
  el.querySelector('select').onchange=e=>changeRate(e.target.value);
  if(!showAll){el.querySelector('.previous').onclick=()=>navigate(-1);el.querySelector('.next').onclick=()=>navigate(1)}
  el.querySelectorAll('.tile button').forEach(b=>b.onclick=()=>{const media=b.querySelector('video,img');if(media)openZoom(media.src,media)});
  return {update,setPlaying(run){wantsPlay=run;update()},setSpeed(){el.querySelector('select').value=speed;videos.forEach(v=>v.playbackRate=speed)},destroy(){disposed=true;cancelAnimationFrame(frame);obs.disconnect();videos.forEach(v=>{v.pause();v.removeAttribute('src');v.load()})}};
}
const sequences=['Jumping Jack','Joyful Jump','Hit Reaction'];
const paperFigures={
  comparisons:[['6','Garment simulations',6],...sequences.map((name,i)=>['S'+(1+i),name,14+i])],
  ablation:[['7','Effect of predicted physical parameters',7],...sequences.map((name,i)=>['S'+(4+i),name,17+i])],
  inthewild:[['S7','Jump · Blue skirt',20],['S8','Dance · Yellow dress',21],['S9','Spin · White robe',22]]
};
const descriptions={
  comparisons:'Compare the input image with the reconstructed garments and ground truth at the same point in each motion.',
  ablation:'The sewing pattern stays fixed. Compare the folds and hemlines under different fabric parameters.',
  inthewild:'The top row shows the source video. Each method reconstructs the garment from a single frame.'
};
const paperIndex={comparisons:0,ablation:0,inthewild:0};
const figurePicker=$('#paperView select');
const figureLocations=new Map();
const figureMenus=['Main paper','Supplement · Methods','Supplement · Physics ablation','Supplement · In the wild'].map(label=>{
  const menu=document.createElement('optgroup');
  menu.label=label;
  figurePicker.append(menu);
  return menu;
});
Object.entries(paperFigures).forEach(([category,figures],categoryIndex)=>{
  figures.forEach(([number,title],index)=>{
    figureLocations.set(number,{category,index});
    const menu=figureMenus[number.startsWith('S')?categoryIndex+1:0];
    menu.append(new Option('Fig. '+number+' · '+title,number));
  });
});
function selectFigure(number){
  const location=figureLocations.get(number);
  if(!location)return;
  paperIndex[location.category]=location.index;
  if(mode!==location.category){mode=location.category;active=0}
  view='paper';
  render();
}
function drawFigure(){
  const [number,title,page]=paperFigures[mode][paperIndex[mode]];
  figurePicker.value=number;
  const paper=$('#paperView img');
  paper.src='figures/paper/'+number+(number.startsWith('S')?'.webp':'.png');
  paper.alt=title+'. '+descriptions[mode];
  $('#paperView button').setAttribute('aria-label','Enlarge Figure '+number);
  $('#paperView a').href='Image2Garment.pdf#page='+page;
  $('#paperView figcaption').textContent='Figure '+number+' · '+(number.startsWith('S')?'Supplement':'Main paper')+' · Page '+page;
}
figurePicker.onchange=()=>selectFigure(figurePicker.value);
$('#paperView button').onclick=()=>{const image=$('#paperView img');openZoom(image.src,image)};
function gridLabel(){
  $('#gridPlay').innerHTML=ico(gridRunning?'pause':'play')+(gridRunning?'Pause all':'Play all');
}
$('#gridPlay').onclick=()=>{
  gridRunning=!gridRunning;
  rows.forEach(row=>row.setPlaying(gridRunning));
  gridLabel();
};
$('#gridTools select').onchange=e=>changeRate(e.target.value);
function changeRate(value){
  speed=Number(value);
  $('#gridTools select').value=speed;
  rows.forEach(row=>row.setSpeed());
}
function render(){
  const g=groups[mode],isPaper=view==='paper';
  showAll=view==='grid';
  rows.forEach(row=>row.destroy());rows=[];$('#viewer').replaceChildren();
  $('#showcase').dataset.view=view;
  $('#description').textContent=isPaper?descriptions[mode]:showAll?
    'Select a garment to enlarge it, or expand a row to control playback.':g.text;
  $('#explain').innerHTML=g.foot;
  $$('#groups button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.group===mode));
  $$('#comparisonViews button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===view));
  $('#gridTools').hidden=!showAll;
  $('#exampleNav').hidden=view!=='video';
  $('#paperView').hidden=!isPaper;
  if(isPaper){drawFigure();return}
  if(showAll){
    gridLabel();
    const headings=document.createElement('div');
    headings.className='gridTitles';
    headings.style.setProperty('--cols',g.columns.length);
    const gridNames={input:'Input frame',mc:'Most common material',estimated:'Our parameters',source:'Source video'};
    for(const [key,title] of g.columns){
      const label=document.createElement('span');
      label.textContent=gridNames[key]||title;
      if(key==='ours')label.innerHTML='<span class="longLabel">Image2Garment</span><span class="shortLabel">Ours</span>';
      if(key==='chatgarment')label.innerHTML='Chat<wbr>Garment*';
      if(key==='ours'||key==='estimated')label.className='highlight';
      headings.append(label)
    }
    $('#viewer').append(headings);
  }else{
    $('#choices').innerHTML=g.ids.map((id,i)=>'<button class="'+(mode==='inthewild'?'wild':'')+'" aria-pressed="'+(active===i)+'" title="'+labels[id]+'" aria-label="'+labels[id]+'"><img src="'+imageFor(id)+'" alt=""><span>'+labels[id].split(' · ')[1]+'</span></button>').join('');
    $$('#choices button').forEach((button,i)=>button.onclick=()=>{active=i;render();$('#choices').children[i].focus({preventScroll:true})});
  }
  g.ids.forEach((id,i)=>{if(showAll||active===i)rows.push(createRow(id,i,g))});
  if($('#showcase').classList.contains('wideMode'))focusRow($('#viewer .row'));
}
function group(id){if(mode!==id){mode=id;active=0;render()}}
$$('#groups button').forEach(b=>b.onclick=()=>group(b.dataset.group));
$$('#comparisonViews button').forEach(b=>b.onclick=()=>{
  if(view===b.dataset.view)return;
  view=b.dataset.view;
  render()
});
function fromLink(){
  const id=location.hash.slice(1);
  if(id.startsWith('figure-')&&figureLocations.has(id.slice(7)))selectFigure(id.slice(7));
  else if(Object.hasOwn(groups,id))group(id);
  else return;
  $('#comparisons').scrollIntoView();
}
render();
fromLink();
window.addEventListener('hashchange',fromLink);
document.addEventListener('visibilitychange',()=>rows.forEach(r=>r.update()));
const zoom=$('#zoom'),scene=$('#scene');
let scale=1,x=0,y=0,origin=null;
const redraw=()=>{
  if(!scene.firstChild)return;
  x=Math.max(-scene.clientWidth*(scale-1)/2,Math.min(scene.clientWidth*(scale-1)/2,x));
  y=Math.max(-scene.clientHeight*(scale-1)/2,Math.min(scene.clientHeight*(scale-1)/2,y));
  scene.firstChild.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')';
};
function magnify(m){scale=Math.max(1,Math.min(5,scale*m));redraw()}
function openZoom(src,original){
  let media;
  if(original?.tagName==='VIDEO'){
    media=document.createElement('video');media.muted=true;media.loop=true;media.playsInline=true;media.controls=true;
    const t=original.currentTime,autoplay=!original.paused;media.src=src;
    media.onloadedmetadata=()=>{media.currentTime=t;media.playbackRate=speed};
    if(autoplay)media.play().catch(()=>{});
  }else{media=new Image();media.src=src;media.alt=original?.alt||'Enlarged research figure'}
  scene.replaceChildren(media);scale=1;x=y=0;
  zoom.showModal();rows.forEach(r=>r.update());redraw()
}
$$('[data-zoom]').forEach(b=>b.onclick=()=>openZoom(b.dataset.zoom,b.querySelector('img')));
$('#more').onclick=()=>magnify(1.3);$('#less').onclick=()=>magnify(1/1.3);
scene.onwheel=e=>{e.preventDefault();magnify(e.deltaY<0?1.12:1/1.12)};
scene.onpointerdown=e=>{if(scale===1)return;origin=[e.clientX-x,e.clientY-y];scene.setPointerCapture(e.pointerId)};
scene.onpointermove=e=>{if(origin){x=e.clientX-origin[0];y=e.clientY-origin[1];redraw()}};
scene.onpointerup=scene.onpointercancel=()=>origin=null;
$$('dialog').forEach(d=>{
  d.querySelector('.close').onclick=()=>d.close();
  d.onclick=e=>{if(e.target===d)d.close()};
  d.onclose=()=>{scene.querySelector('video')?.pause();scene.replaceChildren();rows.forEach(r=>r.update())}
});
// Figure 2 uses the four matched final frames from the paper.
const fabrics=[
  ['felt','Wool fleece','100% wool · Knit','The fleece skirt falls in broad folds around the knees.'],
  ['lace','Cork–cotton lace','70% cork, 30% cotton · Knit','The lace skirt folds outward on the right.'],
  ['polyester','Polyester twill','100% polyester · Woven','The twill skirt swings out to the right.'],
  ['random','Random parameters','No measured fabric','The skirt flares upward on both sides.']
];
const samplePath=i=>'static/images/fabrics/'+fabrics[i][0]+'-tshirt.png';
const demo=$('#fabricDemo'), wipe=$('#wipe'), reveal=$('#wipe input');
const selectors=$$('.picks select'), sampleButtons=$$('.fabricViews .sample');
let chosen=[0,2];
function setReveal(){
  demo.style.setProperty('--reveal',reveal.value+'%');
  reveal.setAttribute('aria-valuetext',reveal.value+'% '+fabrics[chosen[0]][1]+', '+(100-reveal.value)+'% '+fabrics[chosen[1]][1]);
}
reveal.oninput=setReveal;
function describePair(){
  chosen.forEach((i,side)=>{
    const control=selectors[side], button=sampleButtons[side], image=button.querySelector('img');
    control.value=i;
    control.closest('label').nextElementSibling.textContent=fabrics[i][2];
    image.src=samplePath(i);
    image.alt=fabrics[i][1]+'. '+fabrics[i][3];
    button.setAttribute('aria-label','Enlarge '+fabrics[i][1]);
  });
  setReveal();
}
selectors.forEach((control,side)=>{
  fabrics.forEach((f,i)=>control.add(new Option(f[1],String(i))));
  control.onchange=()=>{
    const i=Number(control.value);
    if(i===chosen[1-side])chosen[1-side]=chosen[side];
    chosen[side]=i;
    describePair();
  };
  sampleButtons[side].onclick=()=>openZoom(samplePath(chosen[side]),sampleButtons[side].querySelector('img'));
});
describePair();
fabrics.forEach((f,i)=>{
  const cell=document.createElement('figure');
  cell.innerHTML='<button class="sample" aria-label="Enlarge '+f[1]+'"><img width="491" height="717" loading="lazy" src="'+samplePath(i)+'" alt="'+f[3]+'"><span class="magnify">'+ico('expand')+'</span></button><figcaption>'+f[1]+'<span>'+f[2]+'</span></figcaption>';
  cell.querySelector('button').onclick=()=>openZoom(samplePath(i),cell.querySelector('img'));
  $('#fabricGrid').append(cell);
});
const instructions={
  pair:'Choose a fabric on either side or select an image to enlarge it.',
  overlay:'Drag the divider or use the arrow keys to compare the two silhouettes.',
  all:'Select any image to see the folds in detail.'
};
$$('#fabricModes button').forEach(b=>b.onclick=()=>{
  const view=b.dataset.view;
  demo.dataset.view=view;
  $$('#fabricModes button').forEach(c=>c.setAttribute('aria-pressed',b===c));
  $('#fabricPair').hidden=view==='all';
  $('#fabricGrid').hidden=view!=='all';
  wipe.hidden=view!=='overlay';
  for(const btn of sampleButtons)btn.inert=view==='overlay';
  $('#fabricHint').textContent=instructions[view];
});

let setting=0;
function table(){
  const geometry=setting===2;
  $$('#metrics button').forEach((b,i)=>b.setAttribute('aria-pressed',i===setting));
  $('#seq').closest('label').hidden=geometry;
  $('#simulationScores').hidden=geometry;
  $('#geometryScores').hidden=!geometry;
  if(geometry){
    $('#resultSummary').innerHTML='With identical predicted physics, fine-tuning GarmentParticles lowers mean mesh CD from <strong>140.46 to 44.81</strong> on the 29 pairs both models could sew.';
    return;
  }
  const sequence=Number($('#seq').value);
  const data=scores[setting][sequence];
  const motion=sequence===3?'all three motions':$('#seq').selectedOptions[0].textContent;
  const ours=data.find(row=>row[0]==='Image2Garment');
  const chat=data.find(row=>row[0]==='ChatGarment');
  const intro=sequence===3?'Across all three motions':'For '+motion;
  const context=setting?'We hold the ground-truth sewing patterns fixed for all '+ours[1]+' I2G-Dynamics pairs.':'Image2Garment and ChatGarment both predict geometry and physics for all '+ours[1]+' I2G-Dynamics pairs.';
  $('#resultSummary').innerHTML=context+' '+intro+', the mean mesh Chamfer distance (CD) is <strong>'+ours[3]+'</strong> for Image2Garment and <strong>'+chat[3]+'</strong> for ChatGarment.';
  $('#tableTitle').textContent='I2G-Dynamics, '+(setting?'fixed geometry':'end-to-end')+', '+motion;
  $('#scoreRows').innerHTML=data.map(([name,n,e,d,i])=>'<tr><th scope="row">'+name+'</th><td>'+n+'</td><td>'+e+'</td><td>'+d+'</td><td>'+i+'%</td></tr>').join('');
  $('#scoreNote').textContent=setting?'All 40 pairs use ground-truth sewing patterns. The fixed material is the most common one in I2G-Mechanics.':'* Uses the most common I2G-Mechanics material. AIpparel* produced drapeable patterns for 26 of 40 pairs and is evaluated on those 26. All other rows cover 40.';
}
const geometryHash='#geometry-ablation';
function showGeometry(){
  setting=2;
  table();
  $('#results').scrollIntoView();
}
$$('#metrics button').forEach((b,i)=>b.onclick=()=>{
  setting=i;
  table();
  if(location.hash===geometryHash && i!==2)history.replaceState(null,'','#results');
});
$('#seq').onchange=table;
if(location.hash===geometryHash)showGeometry();else table();
window.addEventListener('hashchange',()=>{if(location.hash===geometryHash)showGeometry()});
$$('a[href="#geometry-ablation"]').forEach(a=>a.onclick=()=>{if(location.hash===geometryHash)showGeometry()});
$('#copyBib').onclick=async()=>{
  const label=$('#copyBib span');
  try{await navigator.clipboard.writeText($('#bib').textContent);label.textContent='Copied'}
  catch{const range=document.createRange();range.selectNodeContents($('#bib'));const sel=getSelection();sel.removeAllRanges();sel.addRange(range);label.textContent=document.execCommand('copy')?'Copied':'Select and copy'}
  setTimeout(()=>label.textContent='Copy BibTeX',2000)
};
const mobile=$('.mobile');
function menu(open){$('#nav').classList.toggle('open',open);mobile.setAttribute('aria-expanded',open);mobile.setAttribute('aria-label',(open?'Close':'Open')+' navigation')}
mobile.onclick=()=>menu(!$('#nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!mobile.contains(e.target))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
let sections=$$('#nav a').map(a=>$(a.hash));
function locate(){$('header').classList.toggle('floating',scrollY<36);const i=sections.findLastIndex(s=>s.getBoundingClientRect().top<=140);$$('#nav a').forEach((a,k)=>a.classList.toggle('on',i===k&&$('#citation').getBoundingClientRect().top>140))}
window.addEventListener('scroll',locate,{passive:true});locate();
