'use strict';
const $ = id => document.getElementById(id);
const canvas = $('canvas');
const prefix = 'apex.v1.';
const baseCity = {name:'Bengaluru', country:'India', lat:12.97, lon:77.59};
const builtins = [
  ['brand','Apex wordmark','type'], ['day','Weekday','type'], ['date','Date','date'],
  ['clock','Clock','clock'], ['search','Search','search'], ['weather','Weather','partly'],
  ['player','Wallpaper player','image'], ['youtube','YouTube','link','https://www.youtube.com/'],
  ['gmail','Gmail','link','https://mail.google.com/'], ['github','GitHub','link','https://github.com/'],
  ['spotify','Spotify','link','https://open.spotify.com/'], ['add','Add shortcut button','plus']
].map(([id,name,symbol,url])=>({id,name,symbol,url}));
let editing=false, drag=null, mediaUrl='', mediaMeta=null, weatherData=null, weatherStatus='Loading weather', weatherRequest=0;
let noticeTimer, activeView='widgets';
function read(key, fallback=null) {
  try { return JSON.parse(localStorage.getItem(prefix+key)) ?? fallback; } catch { return fallback; }
}
function save(key,value) { localStorage.setItem(prefix+key,JSON.stringify(value)); }
function customLinks() {
  return Object.keys(localStorage).filter(key=>key.startsWith(prefix+'shortcut.')).sort().map(key=>read(key.slice(prefix.length))).filter(Boolean);
}
function catalog() { return [...builtins.filter(w=>w.id!=='add'), ...customLinks(), builtins.at(-1)]; }
const visible = id => read('visible.'+id,true);
const city = () => read('city',baseCity);
const motion = () => read('motion',!matchMedia('(prefers-reduced-motion: reduce)').matches);
const imported = () => read('scene','default')==='import' && mediaMeta;
const sceneName = () => imported() ? mediaMeta.name : 'Rosso Corsa';
function notify(message) { $('notice').textContent=message; clearTimeout(noticeTimer); noticeTimer=setTimeout(()=>$('notice').textContent='',3000); }
function make(tag,className,text) {
  const el=document.createElement(tag); if(className) el.className=className;
  if(text!==undefined) el.textContent=text; return el;
}
function safeUrl(value) {
  let url;
  try {url=new URL(/^[a-z][a-z\d+.-]*:/i.test(value)?value:'https://'+value);} catch {return null;}
  return ['http:','https:'].includes(url.protocol) && url.hostname && !url.username && !url.password ? url.href : null;
}
function loadShortcutLogo(tile,name,href) {
  const initial=make('span','initial',Array.from(name)[0]?.toUpperCase() || '↗');
  initial.setAttribute('aria-hidden','true');
  tile.append(initial);
  if(!href)return;

  const site=new URL(href);
  const sources=[new URL('/favicon.ico',site).href,new URL('/favicon.svg',site).href];
  const host=site.hostname;
  const publicDomain=host.includes('.') && !/^[\d.]+$|\.(?:local|localhost|internal|lan|test|invalid|example|home\.arpa)\.?$/i.test(host);
  if(publicDomain){
    const lookup=new URL('https://t0.gstatic.com/faviconV2');
    lookup.search=new URLSearchParams({client:'SOCIAL',type:'FAVICON',size:'64',nfrp:'2',check_seen:'true',fallback_opts:'TYPE,SIZE,URL',url:'https://'+host+'/'});
    sources.push(lookup.href);
  }
  const image=new Image();
  image.className='site-logo';
  image.alt='';
  image.draggable=false;
  image.referrerPolicy='no-referrer';
  image.onload=()=>tile.replaceChildren(image);
  let next=0;
  function tryNext(){
    if(next<sources.length)image.src=sources[next++];
  }
  image.onerror=tryNext;
  tryNext();
}
function widgetContent(item) {
  const {id,name,url}=item;
  const box=make('div','content');
  switch(id) {
    case 'brand': box.innerHTML='<div class="brand">'+logo('apex')+'<span class="wordmark">APEX</span><span class="brand-rule"></span><span class="newtab">NEW TAB</span></div>'; break;
    case 'day': box.innerHTML='<h1 class="weekday" id="weekday"></h1>'; break;
    case 'date': box.innerHTML='<time id="dateText" class="metadata"></time>'; break;
    case 'clock': box.innerHTML='<span class="metadata"><i class="clockmark"></i><time id="clockText"></time></span>'; break;
    case 'search': {
      box.innerHTML='<form class="search" role="search">'+logo('google')+'<input aria-label="Search Google or enter a URL" placeholder="Search Google or type a URL" autocomplete="off" spellcheck="false"><kbd aria-hidden="true">/</kbd></form>';
      box.firstElementChild.onsubmit=e=>{
        e.preventDefault(); const q=box.querySelector('input').value.trim();if(!q)return;
        const looksLikeUrl=/^https?:\/\//i.test(q)||/^[\w-]+(?:\.[\w-]+)+(?::\d+)?(?:[/?#]\S*)?$/.test(q);
        location.assign(looksLikeUrl&&safeUrl(q) || 'https://www.google.com/search?q='+encodeURIComponent(q));
      }; break;
    }
    case 'weather': box.innerHTML='<button class="weather" aria-label="Weather forecast and location"><span class="weather-icon"></span><span class="weather-text"><span class="weather-top"></span><span class="weather-place">'+icon('location')+'<span></span></span></span></button>';
      box.querySelector('button').onclick=()=>{renderForecast();$('weatherDialog').showModal();};break;
    case 'player':
      box.innerHTML='<div class="player"><button class="player-art" aria-label="Choose wallpaper"><span class="equalizer"><i></i><i></i><i></i><i></i></span></button><button class="player-copy" aria-label="Choose wallpaper"><span class="eyebrow"><i class="status-dot"></i>Live wallpaper</span><strong class="player-title"></strong></button><button class="round glass" id="playToggle"></button></div>';
      box.querySelectorAll('.player-art,.player-copy').forEach(b=>b.onclick=()=>openPanel('wallpapers'));
      box.querySelector('#playToggle').onclick=toggleMotion; break;
    default: {
      const add=id==='add', el=make(add?'button':'a','shortcut');
      const href=add?null:safeUrl(url);
      if(!add) el.href=href||'#';
      el.title=add?'Add shortcut':name;
      const tile=make('span','tile'+(add?' add-tile':''));
      if(add) tile.innerHTML=icon('plus');
      else if(Object.hasOwn(logos,id)) tile.innerHTML=logo(id);
      else loadShortcutLogo(tile,name,href);
      el.append(tile,make('span','',add?'Add link':name));box.append(el);
      if(add)el.onclick=openLinkDialog;
    }
  }
  return box;
}
function renderWidgets() {
  canvas.replaceChildren();
  for(const item of catalog().filter(w=>visible(w.id))) {
    const wrapper=make('div','widget');wrapper.dataset.id=item.id;
    const content=widgetContent(item);content.inert=editing;wrapper.append(content);
    if(editing) {
      wrapper.tabIndex=0;wrapper.setAttribute('aria-label','Move '+item.name+' with arrow keys');
      const remove=make('button','remove-widget');remove.setAttribute('aria-label','Remove '+item.name);remove.innerHTML=icon('close');
      remove.onclick=()=>setVisible(item.id,false);wrapper.append(remove);
    }
    canvas.append(wrapper);
  }
  updateTime();updateWeatherWidget();updatePlayer();layout();
}
function updateTime() {
  const now=new Date();
  if($('weekday')) $('weekday').textContent=now.toLocaleDateString('en-US',{weekday:'long'}).toUpperCase();
  if($('dateText')) $('dateText').textContent=now.toLocaleDateString('en-GB',{day:'2-digit',month:'long',year:'numeric'});
  if($('clockText')) $('clockText').textContent=now.toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'});
}
const clamp=(n,min,max)=>Math.min(Math.max(min,n),Math.max(min,max));
function layout() {
  const W=innerWidth,H=innerHeight,edge=clamp(W*.026,18,48);
  const sizes=Object.fromEntries([...canvas.children].map(el=>[el.dataset.id,[el.offsetWidth,el.offsetHeight]]));
  const dayH=sizes.day?.[1] || Math.min(W*.065,114);
  const dayTop=Math.max(H<560?25:58,H*.071);
  const metaY=dayTop+dayH+Math.max(2,H*.003);
  const dateW=sizes.date?.[0]||0,clockW=sizes.clock?.[0]||0,metaGap=dateW&&clockW?16:0;
  const metaX=(W-dateW-clockW-metaGap)/2;
  const shortIds=catalog().filter(w=>(w.url||w.id==='add')&&sizes[w.id]&&!read('position.'+w.id)).map(w=>w.id);
  const step=W<620?Math.min(64,(W-28)/5):78;
  const cols=Math.max(1,Math.min(9,Math.floor((W-24)/step)));
  for(const el of canvas.children) {
    const id=el.dataset.id,[w,h]=sizes[id];let x,y;
    const pos=read('position.'+id);
    if(pos){x=pos.x*(W-w);y=pos.y*(H-h);}
    else {
      switch(id){
        case 'brand':x=edge;y=edge;break;
        case 'weather':x=W-w-edge;y=edge;break;
        case 'day':x=(W-w)/2;y=dayTop;break;
        case 'date':x=metaX;y=metaY;break;
        case 'clock':x=metaX+dateW+metaGap;y=metaY;break;
        case 'search':x=(W-w)/2;y=metaY+Math.max(25,Math.min(42,H*.048));break;
        case 'player':x=edge;y=H-h-edge;break;
        default:{
          const i=shortIds.indexOf(id),row=Math.floor(i/cols),count=Math.min(cols,shortIds.length-row*cols);
          x=W/2+(i%cols-(count-1)/2)*step-w/2;
          const rows=Math.ceil(shortIds.length/cols);
          y=H-Math.max(edge+47,H*.072)-h-(rows-1-row)*(h+12);break;
        }
      }
    }
    el.style.left=Math.round(clamp(x,8,W-w-8))+'px';el.style.top=Math.round(clamp(y,8,H-h-8))+'px';
  }
}
function setVisible(id,value){
  save('visible.'+id,value);renderWidgets();renderInventory();
  if(id==='weather' && value)loadWeather();
}
function renderInventory() {
  const list=$('inventory');list.replaceChildren();
  for(const item of catalog()){
    if(item.id==='youtube') list.append(make('h2','section-title','Shortcuts'));
    const b=make('button','setting');b.setAttribute('role','switch');b.setAttribute('aria-checked',String(visible(item.id)));
    b.innerHTML=icon(item.symbol||'link');b.append(make('span','name',item.name),make('span','switch'));
    b.onclick=()=>{setVisible(item.id,!visible(item.id));[...list.querySelectorAll('.setting')].find(el=>el.textContent===item.name)?.focus();};
    if(!item.id.startsWith('custom-')){list.append(b);continue;}
    const row=make('div','shortcut-setting'),forget=make('button','icon-btn');
    forget.title='Delete saved shortcut';forget.setAttribute('aria-label','Delete saved shortcut '+item.name);
    forget.innerHTML=icon('trash');
    forget.onclick=()=>{
      for(const key of ['shortcut.','visible.','position.'])localStorage.removeItem(prefix+key+item.id);
      renderInventory();renderWidgets();notify('Shortcut deleted');
    };
    row.append(b,forget);list.append(row);
  }
}
function view(name) {
  activeView=name;
  for(const tab of document.querySelectorAll('.tab')){
    const active=tab.dataset.view===name;tab.classList.toggle('active',active);tab.setAttribute('aria-pressed',String(active));
  }
  $('widgetsView').hidden=name!=='widgets';$('wallpapersView').hidden=name!=='wallpapers';
}
function openPanel(name='widgets'){
  editing=true;document.body.classList.add('editing');$('done').hidden=false;$('panel').hidden=false;
  $('customize').setAttribute('aria-expanded','true');view(name);renderWidgets();renderInventory();updateSceneChoices();
}
function hidePanel(){$('panel').hidden=true;$('customize').setAttribute('aria-expanded','false');}
function finishEdit(){editing=false;hidePanel();$('done').hidden=true;document.body.classList.remove('editing');renderWidgets();$('customize').focus();}
$('customize').setAttribute('aria-controls','panel');$('customize').setAttribute('aria-expanded','false');
$('customize').onclick=()=> $('panel').hidden?openPanel(activeView):hidePanel();
$('closePanel').onclick=()=>{hidePanel();$('customize').focus();};$('done').onclick=finishEdit;
document.querySelectorAll('.tab').forEach(tab=>tab.onclick=()=>view(tab.dataset.view));
$('resetPositions').onclick=()=>{for(const w of catalog()) localStorage.removeItem(prefix+'position.'+w.id);layout();notify('Widget positions reset');};
function place(el,x,y){
  const w=el.offsetWidth,h=el.offsetHeight;el.style.left=clamp(x,8,innerWidth-w-8)+'px';el.style.top=clamp(y,8,innerHeight-h-8)+'px';
}
function storePosition(el){
  save('position.'+el.dataset.id,{x:el.offsetLeft/Math.max(1,innerWidth-el.offsetWidth),y:el.offsetTop/Math.max(1,innerHeight-el.offsetHeight)});
}
canvas.onpointerdown=e=>{
  const el=e.target.closest('.widget');if(!editing||!el||e.button!==0||e.target.closest('.remove-widget'))return;
  e.preventDefault();hidePanel();el.focus();el.setPointerCapture(e.pointerId);el.classList.add('dragging');
  drag={el,dx:e.clientX-el.offsetLeft,dy:e.clientY-el.offsetTop,pid:e.pointerId};
};
canvas.onpointermove=e=>{if(drag&&drag.pid===e.pointerId)place(drag.el,e.clientX-drag.dx,e.clientY-drag.dy);};
function endDrag(e){if(!drag||e.pointerId!==drag.pid)return;const {el}=drag;drag=null;el.classList.remove('dragging');storePosition(el);layout();}
canvas.onpointerup=endDrag;canvas.onpointercancel=endDrag;
canvas.onkeydown=e=>{
  const el=e.target.closest('.widget'),delta={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
  if(!editing||!el||e.target!==el||!delta)return;
  e.preventDefault();hidePanel();const step=e.shiftKey?20:4;place(el,el.offsetLeft+delta[0]*step,el.offsetTop+delta[1]*step);storePosition(el);
};
document.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]'))return;
  if(e.key==='Escape'&&editing){finishEdit();return;}
  if(e.key==='/'&&!editing&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&e.target.tagName!=='INPUT'){const input=canvas.querySelector('.search input');if(input){e.preventDefault();input.focus();}}
});
function openLinkDialog(){$('linkForm').reset();$('linkError').textContent='';$('linkDialog').showModal();$('linkName').focus();}
$('newLink').onclick=openLinkDialog;
$('linkForm').onsubmit=e=>{
  e.preventDefault();const name=$('linkName').value.trim(),url=safeUrl($('linkUrl').value.trim());
  if(!name||!url){$('linkError').textContent='Enter a name and a valid HTTP or HTTPS website.';return;}
  const id='custom-'+Date.now().toString(36)+'-'+crypto.randomUUID().slice(0,6);
  save('shortcut.'+id,{id,name,url,symbol:'link'});$('linkDialog').close();renderWidgets();renderInventory();notify('Shortcut added');
};
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));

function conditions(code) {
  if(code===0)return ['Clear sky','sun'];
  if(code<3)return ['Partly cloudy','partly'];
  if(code===3)return ['Overcast','cloudy'];
  if(code<50)return ['Foggy','cloudy'];
  if(code<60)return ['Drizzle','rain'];
  if(code<70)return ['Rain','rain'];
  if(code<80)return ['Snow','cloudy'];
  if(code<85)return ['Showers','rain'];
  if(code<90)return ['Snow showers','cloudy'];
  return ['Thunderstorms','rain'];
}
function updateWeatherWidget(){
  const b=document.querySelector('.weather');if(!b)return;
  const current=weatherData?.current;
  const [desc,symbol]=current?conditions(current.weather_code):['','partly'];
  b.querySelector('.weather-icon').innerHTML=icon(symbol);
  const top=b.querySelector('.weather-top');top.replaceChildren();
  if(current){top.append(document.createTextNode(Math.round(current.temperature_2m)+'° '),make('small','',desc));}
  else top.textContent=weatherStatus==='Loading weather'?'Weather':city().name;
  const place=city();
  b.querySelector('.weather-place span').textContent=current||weatherStatus==='Loading weather'?place.name+', '+place.country:'Forecast offline';
  b.title=current&&weatherStatus==='Cached forecast'?'Last updated '+new Date(weatherData.saved).toLocaleString():weatherStatus;
}
function renderForecast() {
  const f=$('forecast');f.replaceChildren(make('h3','',city().name+', '+city().country));
  if(!weatherData){f.append(make('p','',weatherStatus==='Loading weather'?'Loading forecast…':'Forecast unavailable. Check your connection and try again.'));
    if(weatherStatus!=='Loading weather'){const retry=make('button','wide secondary','Retry forecast');retry.onclick=()=>loadWeather(true);f.append(retry);}return;}
  const current=weatherData.current;f.append(make('p','',Math.round(current.temperature_2m)+'°C · '+conditions(current.weather_code)[0]));
  const hours=weatherData.hourly,row=make('div','forecast-row');
  const start=hours.time.findIndex(time=>time>=current.time);
  if(start>=0) for(let i=start;i<Math.min(start+12,hours.time.length);i+=3){
    const part=make('div');part.append(make('small','',hours.time[i].slice(11,16)));part.insertAdjacentHTML('beforeend',icon(conditions(hours.weather_code[i])[1]));part.append(make('strong','',Math.round(hours.temperature_2m[i])+'°'));row.append(part);
  }
  f.append(row,make('p','', 'Updated '+new Date(weatherData.saved).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})));
}
async function loadWeather(force=false) {
  const token=++weatherRequest,c=city(),key='weather.'+c.lat+','+c.lon;
  const cached=read(key);weatherData=cached;weatherStatus=cached?'Cached forecast':'Loading weather';
  const refresh=()=>{updateWeatherWidget();if($('weatherDialog').open)renderForecast();layout();};refresh();
  if(!force&&cached&&Date.now()-cached.saved<30*60*1000)return;
  try{
    const params=new URLSearchParams({latitude:c.lat,longitude:c.lon,timezone:'auto',current:'temperature_2m,weather_code',hourly:'temperature_2m,weather_code',forecast_days:'2'});
    const response=await fetch('https://api.open-meteo.com/v1/forecast?'+params,{signal:AbortSignal.timeout(8000)});
    if(!response.ok)throw Error();const data=await response.json();
    if(token!==weatherRequest)return;
    if(!Number.isFinite(data.current?.temperature_2m)||!data.hourly?.time?.length)throw Error();
    weatherData={current:data.current,hourly:data.hourly,saved:Date.now()};save(key,weatherData);weatherStatus='Current weather';
  }catch{if(token!==weatherRequest)return;weatherStatus=cached?'Cached forecast':'Weather unavailable';}
  refresh();
}
let citySearch=0;
$('cityForm').onsubmit=async e=>{
  e.preventDefault();const term=$('cityName').value.trim();if(!term)return;
  const ticket=++citySearch,results=$('cityResults');results.textContent='Searching…';
  try{
    const res=await fetch('https://geocoding-api.open-meteo.com/v1/search?'+new URLSearchParams({name:term,count:'5',language:'en'}),{signal:AbortSignal.timeout(8000)});
    if(!res.ok)throw Error();const data=await res.json();if(ticket!==citySearch)return;results.replaceChildren();
    for(const place of data.results || []){
      const option=make('button','city-result',[place.name,place.admin1,place.country].filter(Boolean).join(', '));
      option.onclick=()=>{save('city',{name:place.name,country:place.country||place.country_code,lat:place.latitude,lon:place.longitude});results.replaceChildren();$('cityForm').reset();loadWeather();};
      results.append(option);
    }
    if(!results.childElementCount)results.textContent='No matching cities found.';
  }catch{if(ticket===citySearch)results.textContent='City search is unavailable. Please try again.';}
};

let dbPromise;
function mediaDb(){
  if(!dbPromise) dbPromise=new Promise((resolve,reject)=>{
    const req=indexedDB.open('apex-wallpapers',1);req.onupgradeneeded=()=>req.result.createObjectStore('media');
    req.onsuccess=()=>resolve(req.result);req.onerror=()=>{dbPromise=null;reject(req.error);};
  });
  return dbPromise;
}
async function mediaRecord(mode,value){
  const db=await mediaDb();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('media',mode),store=tx.objectStore('media');
    const req=mode==='readonly'?store.get('selected'):store.put(value,'selected');
    tx.oncomplete=()=>resolve(req.result);tx.onabort=tx.onerror=()=>reject(tx.error);
  });
}
function updatePlayer(){
  const player=document.querySelector('.player');if(!player)return;
  player.querySelector('.player-title').textContent=sceneName();
  const art=player.querySelector('.player-art');
  art.style.backgroundImage=imported()?(mediaMeta.type.startsWith('image/')?'url("'+mediaUrl+'")':'linear-gradient(130deg,#77414b,#281823)'):'';
  const toggle=$('playToggle');toggle.innerHTML=icon(motion()?'pause':'play');toggle.title=motion()?'Pause wallpaper':'Play wallpaper';toggle.setAttribute('aria-label',toggle.title);
}
function updateSceneChoices(){
  $('defaultScene').classList.toggle('selected',!imported());
  const slot=$('uploadChoice');slot.replaceChildren();
  if(mediaMeta){
    const button=make('button','scene-option'+(imported()?' selected':''));
    button.innerHTML=icon('image');button.append(make('strong','',mediaMeta.name));button.insertAdjacentHTML('beforeend','<span class="choice">'+icon('check')+'</span>');
    button.onclick=()=>selectScene('import');slot.append(button);
  }
  $('motionSwitch').setAttribute('role','switch');$('motionSwitch').setAttribute('aria-checked',String(motion()));
}
function applyPlayback(){
  document.body.classList.toggle('paused',!motion());document.body.classList.toggle('suspended',document.hidden);
  const video=$('film');
  if(!video.hidden&&motion()&&!document.hidden)video.play().catch(()=>{});else video.pause();
  updatePlayer();updateSceneChoices();
}
function applyScene(){
  const photo=$('photo'),film=$('film'),user=imported(),isVideo=!user||mediaMeta.type.startsWith('video/');
  document.body.classList.toggle('custom-media',Boolean(user));
  photo.style.backgroundImage=user&&!isVideo?'url("'+mediaUrl+'")':'';
  film.hidden=!isVideo;
  if(isVideo){
    const src=user?mediaUrl:'assets/rosso-corsa.mp4';
    film.poster=user?'':'assets/rosso-corsa.webp';
    if(film.getAttribute('src')!==src){film.src=src;film.load();}
  }else if(film.hasAttribute('src')){film.removeAttribute('src');film.load();}
  applyPlayback();layout();
}
function selectScene(which){save('scene',which);applyScene();}
function toggleMotion(){save('motion',!motion());applyPlayback();}
$('motionSwitch').onclick=toggleMotion;$('defaultScene').onclick=()=>selectScene('default');
function bindMedia(record){
  const oldUrl=mediaUrl;mediaMeta=record||null;mediaUrl=record?URL.createObjectURL(record.blob):'';
  applyScene();if(oldUrl)URL.revokeObjectURL(oldUrl);
}
async function restoreMedia(){try{bindMedia(await mediaRecord('readonly'));}catch{applyScene();}}
async function checkMedia(file){
  const src=URL.createObjectURL(file),image=file.type.startsWith('image/');
  const sample=image?new Image():document.createElement('video');if(!image)sample.preload='metadata';
  try{await new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(Error('Media timed out')),12000);
    sample.addEventListener(image?'load':'loadedmetadata',()=>{clearTimeout(timer);resolve();},{once:true});
    sample.onerror=()=>{clearTimeout(timer);reject(Error('Unsupported media'));};sample.src=src;
  });}finally{if(!image){sample.removeAttribute('src');sample.load();}URL.revokeObjectURL(src);}
}
$('upload').onchange=async e=>{
  const input=e.target,file=input.files?.[0];if(!file)return;input.disabled=true;
  try{
    if(!/^(image|video)\//.test(file.type))throw Error('Choose an image or video.');
    try{await checkMedia(file);}catch{throw Error('Chrome could not open that media file.');}
    const record={blob:file,type:file.type,name:file.name.replace(/\.[^.]*$/,'')||file.name};
    await mediaRecord('readwrite',record);save('scene','import');bindMedia(record);save('mediaRevision',crypto.randomUUID());notify('Wallpaper applied');
  }catch(err){notify(err.name==='QuotaExceededError'?'Not enough space to save this wallpaper.':err.message||'Wallpaper could not be saved.');}
  finally{input.disabled=false;input.value='';}
};
document.addEventListener('visibilitychange',()=>{applyPlayback();if(!document.hidden){updateTime();layout();if(visible('weather'))loadWeather();}});
window.addEventListener('storage',e=>{
  if(!e.key?.startsWith(prefix))return;
  if(e.key===prefix+'city'){loadWeather();return;}
  if(e.key.startsWith(prefix+'weather.')){if(e.key===prefix+'weather.'+city().lat+','+city().lon){weatherData=read(e.key.slice(prefix.length));updateWeatherWidget();layout();}return;}
  if(e.key===prefix+'mediaRevision'){restoreMedia();return;}
  if(e.key===prefix+'scene'||e.key===prefix+'motion'){applyScene();return;}
  if(!drag){renderWidgets();if(editing)renderInventory();}
});
window.addEventListener('resize',()=>{if(!drag)layout();});
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',applyPlayback);
renderWidgets();applyScene();restoreMedia();
if(visible('weather'))loadWeather();
document.fonts.ready.then(layout);
setInterval(()=>{if(!document.hidden){updateTime();layout();}},15000);
setInterval(()=>{if(!document.hidden&&visible('weather'))loadWeather();},30*60*1000);
