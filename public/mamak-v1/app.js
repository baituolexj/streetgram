'use strict';
const $=s=>document.querySelector(s), el=(s,t)=>{const n=document.createElement(s);if(t!=null)n.textContent=t;return n};
const {DAY,In,Home,OT,Travel,minuteAt,wall,format,phase,Break,label,Scenes,placeOf,plan,spots,topics,collect}=Mamak;
const {on,rect,drawGuest,Depth,lots,counters,exits,lotAt,outside,walkable,route,nearestFloor,backdrop,animate}=MamakArt;
const scene=$('#scene'),canvas=$('#scene canvas'),ctx=canvas.getContext('2d'),still=el('canvas');
still.width=canvas.width;still.height=canvas.height;
const signs=new Map(Scenes.map(({id})=>{
 const button=$('#signs [data-scene='+id+']'),{x,y,cols}=lots[id];
 place(button,x*16+cols*8,y*16+22);button.dataset.wide=cols>10;
 button.onclick=()=>held?walkTo(held,[doorstep(id)]):choose(id);
 return [id,button];
}));
const nameOf=id=>signs.get(id).dataset.name, doorstep=id=>[lots[id].door[0],lots[id].door[1]-1];
const cast=JSON.parse($('#mamak-roster').textContent),by=new Map(cast.map(x=>[x.id,x])), key='mamak-hujan-v4';
const reduce=matchMedia('(prefers-reduced-motion: reduce)'), startMinute=()=>minuteAt(Date.now());
const pixels=p=>[p[0]*16+8,p[1]*16+13],same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
const centre=a=>[a.pos[0],a.pos[1]-9];
let actual=null;
try { const v=JSON.parse(localStorage.getItem(key));if(Number.isSafeInteger(v?.at)&&Array.isArray(v?.log))actual=v; } catch {}
let mode='live',time=0,clockStart=0,scenarioStart=0,visited=[],present=[],visibleLog=[],convo=null;
let picked=null, held=null, chosen=null, hovered=null, detailFocus=null, night=null;
const agents=new Map(),sprites=new Map(), roster=$('#roster-sheet'), meeting=$('#meeting');
const bubble=el('button');bubble.type='button';bubble.className='bubble';bubble.setAttribute('aria-label','Baca perbualan semasa');bubble.append(el('span','···'));bubble.hidden=true;$('#people').append(bubble);
bubble.onclick=()=>{if(convo)showMeeting(convo,picked&&convo.people.includes(picked)?picked:convo.people[0]);};
let panelMark='',rosterMark='',guestMark='';
const isOut=row=>row.status!==Home;
// The lot someone is in right now, or nothing while they are out on the street.
const lotOf=row=>row.id===held?lotAt(...agents.get(held).at):row.status===Travel||!isOut(row)?undefined:row.scene;
function placeLine(row){
 if(row.id===held)return 'Anda mengawal watak · di '+(lotOf(row)?nameOf(lotOf(row)):'jalan');
 if(row.status===Travel)return 'Dalam perjalanan ke mamak';
 if(row.status===Home||row.status===In)return row.status;
 return (row.visiting?'Singgah di ':Break.test(row.routine)?'Rehat sekejap di ':row.status===OT?'Masih OT di ':'Di ')+nameOf(row.scene);
}
const taskLine=row=>row.id!==held&&isOut(row)&&!row.visiting&&row.status!==In&&row.status!==Travel&&placeOf(row.routine)?row.status+' · '+label(row.routine):placeLine(row);
function mark() {
 const dark=phase(time)==='night';
 if(dark!==night){night=dark;on(still.getContext('2d'));backdrop(night)}
 document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
 $('#clock').textContent=format(time)+' MYT';
 $('#phase').textContent=mode==='live'?'Fiksyen': 'Pratonton fiksyen';
}
function createAgent(id,at){
 const a={at,pos:pixels(at),path:[],step:0,pace:0,leaving:false};
 agents.set(id,a);
 if(!sprites.has(id)){
  const button=el('button');button.type='button';button.className='sprite';button.setAttribute('aria-label','Lihat '+by.get(id).name);
  button.append(el('span',by.get(id).name));button.onclick=()=>pick(id);sprites.set(id,button);$('#people').append(button);
 }
 return a;
}
// Sends someone on foot to the nearest of `goals`. A long way is walked faster, so nobody is on the road for ages, least of all in a preview where a minute takes a second.
function walkTo(id,goals,stroll=false){
 const a=agents.get(id);
 if(goals.some(goal=>same(goal,a.path.at(-1)||a.at)))return;
 const [next]=a.path;
 a.path=next?[next,...route(next,goals)]:route(a.at,goals);
 a.pace=stroll&&a.path.length<8?300:Math.min(160,Math.max(80,(mode==='live'?9000:4500)/a.path.length));
 wake();
}
function reconcile(initial=false){
 visited=plan(cast,time);present=visited.filter(x=>x.status===In);
 const presentIds=new Set(present.map(x=>x.id));
 if(held&&visited.some(x=>x.id===held&&!isOut(x)))held=null;
 convo=visibleLog.find(e=>time-e.t<12&&e.people.every(id=>presentIds.has(id)&&id!==held))||null;
 const pair=convo?.people||[];
 const others=present.filter(r=>!pair.includes(r.id));
 const slot=Math.floor(Mamak.civilMinute(time)/5);
 const chore=others.length>1&&Mamak.civilMinute(time)%5<3?others[slot%others.length]?.id:null;
 const order=pair.concat(others.map(x=>x.id)), seats=lots.mamak.spots, goals=new Map();
 for(const {id} of present)goals.set(id,id===chore?counters[slot%3]:seats[order.indexOf(id)%seats.length]);
 for(const row of visited)if(row.status===Travel){
  const way=route(lots[row.scene].door,[lots.mamak.door]);
  goals.set(row.id,way[Math.floor(row.way*way.length)]);
 }
 for(const {id} of Scenes){
  if(id==='mamak')continue;
  const places=lots[id].spots;
  for(const [guest,spot] of spots(visited.filter(x=>x.scene===id&&x.status!==Travel).map(x=>x.id),places.length,time))goals.set(guest,places[spot]);
 }
 for(const [id,goal] of goals){
  const a=agents.get(id)||createAgent(id,initial?goal:route(goal,exits).at(-1));
  a.leaving=false;sprites.get(id).hidden=false;
  if(id!==held)walkTo(id,[goal],visited.find(x=>x.id===id).status===Travel);
 }
 for(const [id,a] of agents)if(!goals.has(id)){a.leaving=true;sprites.get(id).hidden=true;walkTo(id,exits)}
 refresh();
}
function refresh(){updateLounge();updatePanel();updateRoster();wake()}
function portrait(id){
 const icon=el('canvas');
 icon.width=icon.height=18;
 icon.className='face';
 icon.setAttribute('aria-hidden','true');
 on(icon.getContext('2d'));
 rect(0,0,20,20,'#efdfc3');
 drawGuest(id,9,24,0);
 return icon;
}
function updateLounge(){
 for(const [id,sign] of signs){
  const count=visited.filter(row=>lotOf(row)===id).length;
  sign.querySelector('b').textContent=count;
  sign.setAttribute('aria-label',nameOf(id)+', '+(count?count+' orang':'kosong'));
  sign.setAttribute('aria-pressed',String(id===chosen));
 }
 const ids=visited.filter(row=>chosen?lotOf(row)===chosen:isOut(row)).map(row=>row.id), empty=!visited.some(row=>row.status===In);
 const mark=ids.join('/');
 const group=$('#guests');
 if(mark!==guestMark){
  guestMark=mark;
  const focused=group.contains(document.activeElement)?document.activeElement.dataset.id:null;
  group.replaceChildren();
  for(const id of ids){
   const b=el('button');
   b.className='guest';
   b.dataset.id=id;
   b.title=by.get(id).name;
   b.setAttribute('aria-label',b.title);
   b.append(portrait(id));
   b.onclick=()=>pick(id);
   group.append(b);
   if(id===focused)b.focus({preventScroll:true});
  }
  if(focused&&!ids.includes(focused))$('#roster-open').focus({preventScroll:true});
 }
 for(const b of group.children)b.setAttribute('aria-pressed',String(picked===b.dataset.id));
 $('.side').dataset.open=picked?'person':chosen?'place':'';
 $('#everyone').hidden=!chosen;
 $('#caption').textContent=chosen
  ?ids.length?ids.length+' di '+(chosen==='mamak'?'mamak':nameOf(chosen)):chosen==='mamak'?'Kedai masih sunyi':nameOf(chosen)+' tengah kosong'
  :ids.length?ids.length+' tokoh di luar':'Kedai masih sunyi';
 $('#hint').textContent=!visited.some(isOut)?'Semua dah balik rumah.'
  :!chosen?'Ketik watak untuk kenal dia, atau papan tanda untuk tengok siapa di situ.'
  :chosen==='mamak'?ids.length?'Pilih watak untuk lihat siapa yang dia jumpa.':'Belum ada yang singgah. Jom tengok siapa yang datang lepas kerja.'
  :ids.length?'Pilih watak untuk lihat apa yang dia tengah buat.':'Tak ada orang di sini sekarang. Cuba tengok tempat lain.';
 $('#preview').hidden=!empty||!!chosen&&chosen!=='mamak';
 const recent=convo||visibleLog[0];
 $('.stories').hidden=!recent;
 if(recent){
  $('#conversation-label').textContent=convo?'Sedang berbual':'Perbualan lalu';
  $('#teaser').textContent='“'+topics[recent.topic][1]+'”';
  $('#speakers').textContent=recent.people.map(id=>by.get(id).name).join(' & ')+' · '+eventDate(recent);
  $('#latest').onclick=()=>showMeeting(recent,recent.people[0]);
 }
}
$('#preview').onclick=()=>$('[data-mode=night]').click();
const glide=()=>reduce.matches?'instant':'smooth';
function choose(id){
 chosen=id===chosen?null:id||null;picked=held=null;reconcile();
 if(chosen)signs.get(chosen).scrollIntoView({block:'nearest',behavior:glide()});
}
$('#everyone').onclick=()=>{choose(null);$('#roster-open').focus({preventScroll:true})};
function enter(next){
 mode=next;
 panelMark='';
 clockStart=Date.now();
 const real=startMinute();
 scenarioStart=next==='morning'?wall(real,8,5):wall(real,18,42);
 agents.clear();for(const b of sprites.values())b.hidden=true;held=picked=chosen=hovered=convo=null;time=next==='live'?real:scenarioStart;
 if(mode==='live'){
  const prior=actual?.at<=time?actual:null;
  visibleLog=collect(cast,prior?.log||[],prior?prior.at+1:time-2*DAY,time);
  actual={at:time,log:visibleLog};persist();
 }else visibleLog=collect(cast,[],time-2*DAY,time);
 mark();reconcile(true);
}
function persist(){try{localStorage.setItem(key,JSON.stringify(actual));}catch{}}
function onClock(){
 const goal=mode==='live'?startMinute():Math.min(scenarioStart+87,scenarioStart+Math.floor((Date.now()-clockStart)/1050));
 if(goal===time)return;
 visibleLog=goal>time?collect(cast,visibleLog,time+1,goal,held):collect(cast,[],goal-2*DAY,goal);
 time=goal;
 if(mode==='live'){actual={at:time,log:visibleLog};persist()}
 mark();reconcile();
}
function place(node,x,y){
 const at=x+','+y;
 if(node.dataset.position===at)return;
 node.dataset.position=at;
 node.style.left=x/canvas.width*100+'%';
 node.style.top=y/canvas.height*100+'%';
}
function walk(id,a,elapsed){
 for(a.step+=reduce.matches?Infinity:elapsed/a.pace;a.path.length&&a.step>=1;a.step--)a.at=a.path.shift();
 if(!a.path.length)a.step=0;
 const from=pixels(a.at),to=a.path.length?pixels(a.path[0]):from;
 a.pos=from.map((v,i)=>Math.round(v+(to[i]-v)*a.step));
 if(a.leaving&&!a.path.length)agents.delete(id);
}
// Walking needs a smooth 30 frames a second. The rain, steam and lamps only change every 120ms, and nothing is drawn while the scene is out of sight.
let timer=0,last=0,drawn=-1,stale=true,inView=true,heldLot;
function wake(){stale=true;clearTimeout(timer);timer=setTimeout(run)}
function run(){
 if(document.hidden||!inView)return;
 const now=performance.now(),turn=reduce.matches?0:Math.floor(now/120),walkers=[...agents].filter(([,a])=>a.path.length);
 if(walkers.length||stale||turn!==drawn){
  for(const [id,a] of walkers)walk(id,a,Math.min(100,now-last));
  draw(turn);drawn=turn;stale=false;
 }
 last=now;
 timer=setTimeout(run,walkers.length?33:120);
 if(held&&heldLot!==lotAt(...agents.get(held).at)){heldLot=lotAt(...agents.get(held).at);refresh()}
}
new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;wake()}).observe(canvas);
function draw(turn){
 on(ctx);ctx.drawImage(still,0,0);animate(turn,night);
 if(chosen){
  const {x,y,cols}=lots[chosen],w=cols*16,h=Depth*16;
  for(const [a,b,c,d] of [[0,0,w,3],[0,h-3,w,3],[0,0,3,h],[w-3,0,3,h]])rect(x*16+a,y*16+b,c,d,'#ffe185');
 }
 for(const [id,a] of [...agents].sort((a,b)=>a[1].pos[1]-b[1].pos[1])){
  const [x,y]=a.pos;
  if(picked===id&&!a.leaving)rect(x-8,y+3,17,2,id===held?'#fff18e':'#b4e0ba');
  drawGuest(id,x,y,a.path.length?turn%2:0);
  if(id===held&&a.path.length){
   const [tx,ty]=pixels(a.path.at(-1));rect(tx-2,ty-3,5,1,'#ffe185');rect(tx-3,ty-2,1,4,'#ffe185');rect(tx+3,ty-2,1,4,'#ffe185');rect(tx-2,ty+2,5,1,'#ffe185');
  }
  // Moving a button costs a page layout, so only one that shows a name keeps up with every frame.
  const button=sprites.get(id),named=id===picked||id===hovered;
  if(turn===drawn&&!stale&&!named&&button!==document.activeElement)continue;
  place(button,...centre(a));
  button.dataset.edge=x<90?'left':x>canvas.width-90?'right':'';
  button.dataset.low=y>canvas.height-50;
  button.dataset.named=named;
 }
 const pair=convo?.people.map(id=>agents.get(id));
 bubble.hidden=!pair?.every(a=>a&&lotAt(...a.at)==='mamak');
 if(!bubble.hidden){
  const [[x1,y1],[x2,y2]]=pair.map(a=>a.pos);
  place(bubble,Math.round((x1+x2)/2),Math.min(y1,y2)-36);
 }
}
function dismissPanel(){
 const previous=picked;
 picked=held=null;reconcile();
 const target=sprites.get(previous);
 (target&&!target.hidden?target:$('#roster-open')).focus({preventScroll:true});
}
function pick(id){
 if(!by.has(id))return;
 if(picked!==id)held=null;
 picked=id;reconcile();
 if(agents.has(id))sprites.get(id).scrollIntoView({block:'nearest',behavior:glide()});
 $('#person-name').focus({preventScroll:true});
}
function updateRoster(){
 if(!roster.open)return;
 const order=[In,Travel,'Masih OT','Sedang bekerja','Di rumah'];
 const rows=visited.slice().sort((a,b)=>order.indexOf(a.status)-order.indexOf(b.status)||by.get(a.id).name.localeCompare(by.get(b.id).name));
 const next=rows.map(x=>x.id+':'+placeLine(x)).join('/');
 if(next===rosterMark)return;
 rosterMark=next;
 const list=$('#roster');
 const focused=list.contains(document.activeElement)?document.activeElement.dataset.id:null;
 list.replaceChildren();
 for(const row of rows){
  const b=el('button');b.type='button';b.dataset.here=String(row.status===In);b.dataset.travel=String(row.status===Travel);
  const name=el('span',by.get(row.id).name), status=el('small',placeLine(row));
  b.dataset.id=row.id;
  b.append(portrait(row.id),name,status);b.onclick=()=>{roster.close();pick(row.id)};
  list.append(b);
  if(row.id===focused)b.focus({preventScroll:true});
 }
}
function updatePanel(){
 const section=$('#person-panel');section.hidden=!picked;
 if(!picked)return;
 const actor=by.get(picked),row=visited.find(x=>x.id===picked);
 const entries=visibleLog.filter(e=>e.people.includes(picked)).slice(0,5);
 const next=[picked,taskLine(row),entries.map(e=>e.id)].join(':');
 if(next===panelMark)return;panelMark=next;
 $('#person-name').textContent=actor.name;
 $('#where').textContent=taskLine(row);
 if(!isOut(row)&&document.activeElement===$('#take'))$('#person-name').focus({preventScroll:true});
 $('#take').hidden=!isOut(row);$('#take').textContent=held===picked?'Lepas kawalan':'Kawal watak';
 $('#manual').hidden=held!==picked;
 $('#take').setAttribute('aria-pressed',String(held===picked));
 const profile=$('#profile');profile.href='/tokoh/'+encodeURIComponent(actor.uuid);profile.target='_blank';profile.rel='noopener noreferrer';
 const list=$('#events');list.replaceChildren();
 for(const event of entries){
  const other=event.people.find(id=>id!==picked), b=el('button');b.type='button';b.append(el('time',eventDate(event)),el('span',topics[event.topic][0]+' · '+by.get(other).name));b.onclick=()=>showMeeting(event,picked);list.append(b);
 }
 if(!entries.length)list.append(el('p','Belum sempat berbual. Buka profil untuk lihat kisah lain.'));
}
function eventDate(e){const age=Mamak.civilDay(time)-Mamak.civilDay(e.t);return age===0?format(e.t):age===1?'Semalam':new Intl.DateTimeFormat('ms-MY',{day:'numeric',month:'short',timeZone:'Asia/Kuala_Lumpur'}).format(new Date(e.t*60000));}
function showMeeting(e,who){
 detailFocus={e,who};
 const topic=topics[e.topic];
 $('#stamp').textContent=eventDate(e)+' · '+(e.phase==='night'?'LEPAS KERJA':e.phase==='morning'?'PAGI':'TENGAH HARI')+' · BABAK REKAAN';
 $('#topic').textContent=topic[0];
 const transcript=$('#transcript');transcript.replaceChildren();
 e.people.forEach((id,index)=>{const p=el('p');p.append(el('b',by.get(id).name),el('span',topic[index+1]));transcript.append(p)});
 $('#tanya').hidden=true;$('#ask').hidden=false;$('#ask').textContent='Tanya Tokoh · '+by.get(who).name;
 meeting.showModal();
}
$('#ask').onclick=()=>{const {e,who}=detailFocus,t=topics[e.topic];$('#tanya').hidden=false;$('#ask').hidden=true;$('#prompt').textContent=by.get(who).name+' · '+t[0];$('#question').textContent=t[3];$('#answer').textContent='';$('#question').focus()};
$('#question').onclick=()=>{$('#answer').textContent=by.get(detailFocus.who).name+': '+topics[detailFocus.e.topic][4]};
$('#roster-open').onclick=()=>{rosterMark='';roster.showModal();updateRoster()};
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>document.getElementById(b.dataset.close).close());
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{enter(b.dataset.mode);scene.scrollIntoView({block:'nearest',behavior:glide()})});
$('#hide-person').onclick=dismissPanel;
$('#take').onclick=()=>{
 held=held===picked?null:picked;
 if(held){agents.get(held).path.splice(1);heldLot=lotAt(...agents.get(held).at)}
 reconcile();
 sprites.get(picked).scrollIntoView({block:'nearest',behavior:glide()});
};
const scale=()=>canvas.width/canvas.clientWidth;
function pointAt(e){const box=canvas.getBoundingClientRect();return [(e.clientX-box.left)*scale(),(e.clientY-box.top)*scale()]}
// People are only about 12px wide on a phone, so a tap goes to the nearest one within a fingertip.
// Tapping again picks the other of two who stand on the same spot, and the speech bubble never covers a body.
function targetAt([x,y]){
 const near=[...agents].filter(([,a])=>!a.leaving).map(([id,a])=>({id,away:Math.hypot(centre(a)[0]-x,centre(a)[1]-y)}))
  .filter(p=>p.away<22*scale()).sort((a,b)=>a.away-b.away);
 if(!bubble.hidden&&!(near[0]?.away<10)){
  const [bx,by]=bubble.dataset.position.split(',');
  if(Math.abs(bx-x)<20*scale()&&Math.abs(by-y)<16*scale())return {talk:true};
 }
 return {id:near[1]&&near[0].id===picked&&near[1].away-near[0].away<8?near[1].id:near[0]?.id};
}
canvas.onclick=e=>{
 const at=pointAt(e),tile=at.map(v=>Math.floor(v/16));
 if(held)return walkTo(held,[nearestFloor(...tile)]);
 const {talk,id}=targetAt(at);
 if(talk)bubble.click();else if(id)pick(id);else choose(lotAt(...tile));
};
canvas.onpointermove=canvas.onpointerleave=e=>{
 if(e.pointerType!=='mouse')return;
 const {talk,id}=e.type==='pointerleave'||held?{}:targetAt(pointAt(e));
 canvas.style.cursor=talk||id||held?'pointer':'';
 if(hovered!==id){hovered=id;wake()}
};
const keys={ArrowUp:[0,-1],ArrowRight:[1,0],ArrowDown:[0,1],ArrowLeft:[-1,0]};
window.addEventListener('keydown',e=>{
 if(!held||!keys[e.key]||roster.open||meeting.open)return;
 e.preventDefault();
 const a=agents.get(held),base=a.path[0]||a.at,next=base.map((v,i)=>v+keys[e.key][i]);
 if(walkable(...next)&&!outside(...next))walkTo(held,[next]);
 sprites.get(held).scrollIntoView({block:'nearest',behavior:glide()});
});
for(const sheet of [roster,meeting]){
 sheet.addEventListener('click',e=>{
  if(e.target!==sheet)return;
  const r=sheet.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)sheet.close();
 });
}
enter('live');
setInterval(()=>{if(!document.hidden)onClock()},250);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){onClock();wake()}});
