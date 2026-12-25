'use strict';
const $=s=>document.querySelector(s), el=(s,t)=>{const n=document.createElement(s);if(t!=null)n.textContent=t;return n};
const {DAY,In,OT,Travel,minuteAt,wall,format,phase,Break,label,Scenes,placeOf,plan,spots,topics,collect}=Mamak;
const {on,rect,drawGuest,lots,walkable,backdrop,animate}=MamakArt;
const stages=Scenes.map(({id},index)=>{
 const node=$('.stage[data-scene='+id+']'),canvas=node.querySelector('canvas'),back=el('canvas');
 back.width=canvas.width;back.height=canvas.height;
 return {id,index,node,canvas,back,name:node.getAttribute('aria-label'),w:lots[id].w,ctx:canvas.getContext('2d'),layer:node.querySelector('.hits'),tab:$('#places [data-scene='+id+']'),seen:true};
});
const stageOf=new Map(stages.map(s=>[s.id,s])),mamak=stageOf.get('mamak'),street=$('#street');
function route(stage,start,to){const q=[[start,[]]],seen=new Set([start.join(',')]);for(let i=0;i<q.length;i++){const [[x,y],p]=q[i];if(x===to[0]&&y===to[1])return p;for(const [a,b] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]){const k=a+','+b;if(walkable(stage.id,a,b)&&!seen.has(k)){seen.add(k);q.push([[a,b],[...p,[a,b]]])}}}return null}
// Where people step on or off a lot: the mamak has one door, the others open onto the pavement on both sides.
const edge=(stage,side)=>stage===mamak?[8,15]:[side<0?0:9,15];
const cast=JSON.parse($('#mamak-roster').textContent),by=new Map(cast.map(x=>[x.id,x])), key='mamak-hujan-v4';
const reduce=matchMedia('(prefers-reduced-motion: reduce)'), startMinute=()=>minuteAt(Date.now());
const pixels=p=>[p[0]*16+8,p[1]*16+13],same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
let actual=null;
try { const v=JSON.parse(localStorage.getItem(key));if(Number.isSafeInteger(v?.at)&&Array.isArray(v?.log))actual=v; } catch {}
let mode='live',time=0,clockStart=0,scenarioStart=0,visited=[],present=[],visibleLog=[],convo=null;
let picked=null, held=null, heldTarget=null,detailFocus=null, night=null, current=mamak;
const agents=new Map(),sprites=new Map(), roster=$('#roster-sheet'), meeting=$('#meeting');
const bubble=el('button');bubble.type='button';bubble.className='bubble';bubble.setAttribute('aria-label','Baca perbualan semasa');bubble.append(el('span','···'));bubble.hidden=true;mamak.layer.append(bubble);
bubble.onclick=()=>{if(convo)showMeeting(convo,picked&&convo.people.includes(picked)?picked:convo.people[0]);};
let panelMark='',rosterMark='',guestMark='';
function placeLine(row){
 if(row.status===Travel)return 'Dalam perjalanan ke mamak';
 if(!row.scene||row.status===In)return row.status;
 return (Break.test(row.routine)?'Rehat sekejap di ':row.status===OT?'Masih OT di ':'Di ')+stageOf.get(row.scene).name;
}
const taskLine=row=>row.scene&&row.status!==In&&row.status!==Travel&&placeOf(row.routine)?row.status+' · '+label(row.routine):placeLine(row);
function mark() {
 const dark=phase(time)==='night';
 if(dark!==night){night=dark;for(const stage of stages){on(stage.back.getContext('2d'));backdrop(stage.id,night)}}
 document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
 $('#clock').textContent=format(time)+' MYT';
 $('#phase').textContent=mode==='live'?'Fiksyen': 'Pratonton fiksyen';
}
function createAgent(id,goal,teleport){
 const at=(teleport?goal.tile:edge(goal.stage,Math.sign(goal.stage.index-mamak.index))).slice();
 const a={stage:null,at,pos:pixels(at),step:null,goal,leaving:false};
 agents.set(id,a);
 if(!sprites.has(id)){
  const button=el('button');button.type='button';button.className='sprite';button.setAttribute('aria-label','Lihat '+by.get(id).name);
  button.append(el('span',by.get(id).name));button.onclick=()=>pick(id);sprites.set(id,button);
 }
 enterStage(id,a,goal.stage,at);return a;
}
function enterStage(id,a,stage,at){
 const button=sprites.get(id),focused=document.activeElement===button;
 a.stage=stage;a.at=at;a.pos=pixels(at);a.step=null;
 stage.layer.prepend(button);if(focused)button.focus({preventScroll:true});
}
function reconcile(initial=false){
 visited=plan(cast,time);present=visited.filter(x=>x.status===In);
 const presentIds=new Set(present.map(x=>x.id));
 if(held&&!presentIds.has(held)){held=null;heldTarget=null}
 convo=visibleLog.find(e=>time-e.t<12&&e.people.every(id=>presentIds.has(id)&&id!==held))||null;
 const pair=convo?.people||[];
 const others=present.filter(r=>!pair.includes(r.id));
 const slot=Math.floor(Mamak.civilMinute(time)/5);
 const chore=others.length>1&&Mamak.civilMinute(time)%5<3?others[slot%others.length]?.id:null;
 const order=pair.concat(others.map(x=>x.id)), seats=lots.mamak.spots, goals=new Map();
 for(const {id} of present)goals.set(id,{stage:mamak,tile:id===chore?[[5,5],[9,5],[14,5]][slot%3]:seats[order.indexOf(id)%seats.length]});
 for(const row of visited)if(row.status===Travel){
  const stage=stageOf.get(row.scene),along=Math.round(row.way*9);
  goals.set(row.id,{stage,tile:[stage.index<mamak.index?along:9-along,15]});
 }
 for(const stage of stages){
  if(stage===mamak)continue;
  const places=lots[stage.id].spots;
  for(const [id,spot] of spots(visited.filter(x=>x.scene===stage.id&&x.status!==Travel).map(x=>x.id),places.length,time))goals.set(id,{stage,tile:places[spot]});
 }
 for(const [id,goal] of goals){
  const a=agents.get(id)||createAgent(id,goal,initial);
  a.goal=goal;a.leaving=false;sprites.get(id).hidden=false;
 }
 for(const [id,a] of agents)if(!goals.has(id)){
  a.goal={stage:a.stage,tile:edge(a.stage,Math.sign(a.stage.index-mamak.index))};a.leaving=true;sprites.get(id).hidden=true;
 }
 updateLounge();updatePanel();updateRoster();
}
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
 for(const stage of stages){
  const count=visited.filter(row=>row.scene===stage.id).length;
  stage.tab.querySelector('b').textContent=count;
  stage.tab.setAttribute('aria-label',stage.name+', '+(count?count+' orang':'kosong'));
  stage.tab.setAttribute('aria-pressed',String(stage===current));
 }
 const ids=visited.filter(row=>row.scene===current.id).map(row=>row.id), home=current===mamak;
 const mark=ids.join('/');
 const group=$('#guests');
 if(mark!==guestMark){
  guestMark=mark;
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
  }
 }
 for(const b of group.children)b.setAttribute('aria-pressed',String(picked===b.dataset.id));
 $('#caption').textContent=ids.length?ids.length+' di '+(home?'mamak':current.name):home?'Kedai masih sunyi':current.name+' tengah kosong';
 $('#lounge').hidden=!!picked;
 $('#hint').textContent=visited.every(row=>!row.scene)?'Semua dah balik rumah.':home
  ?ids.length?'Pilih watak untuk lihat siapa yang dia jumpa.':'Belum ada yang singgah. Jom tengok siapa yang datang lepas kerja.'
  :ids.length?'Pilih watak untuk lihat apa yang dia tengah buat.':'Tak ada orang di sini sekarang. Cuba tengok tempat lain.';
 $('#preview').hidden=!home||ids.length>0;
 const recent=convo||visibleLog[0];
 $('.stories').hidden=!recent;
 if(recent){
  $('#conversation-label').textContent=convo?'Sedang berbual':'Perbualan lalu';
  $('#teaser').textContent='“'+topics[recent.topic][1]+'”';
  $('#speakers').textContent=recent.people.map(id=>by.get(id).name).join(' & ')+' · '+eventDate(recent);
  $('#latest').onclick=()=>showMeeting(recent,recent.people[0]);
 }
}
$('#preview').onclick=()=>{$('[data-mode=night]').click();street.scrollIntoView({block:'center'})};
// The end lots can't reach the middle of the row, so compare against the furthest it can scroll.
const scrollFor=stage=>Math.max(0,Math.min(street.scrollWidth-street.clientWidth,stage.node.offsetLeft+stage.node.offsetWidth/2-street.clientWidth/2));
function show(stage){if(stage!==current){current=stage;updateLounge()}}
function goTo(stage,instant=reduce.matches){show(stage);street.scrollTo({left:scrollFor(stage),behavior:instant?'instant':'smooth'})}
let settling;
street.addEventListener('scroll',()=>{clearTimeout(settling);settling=setTimeout(()=>{
 const off=stage=>Math.abs(scrollFor(stage)-street.scrollLeft);
 show(stages.reduce((best,stage)=>off(stage)<off(best)-1?stage:best,current));
},90)},{passive:true});
new ResizeObserver(()=>goTo(current,true)).observe(street);
const watcher=new IntersectionObserver(entries=>{
 for(const e of entries){const stage=stages.find(s=>s.node===e.target);stage.seen=e.isIntersecting;if(stage.seen)drawStage(stage,performance.now())}
});
for(const stage of stages){watcher.observe(stage.node);stage.tab.onclick=()=>goTo(stage)}
function enter(next){
 mode=next;
 panelMark='';
 clockStart=Date.now();
 const real=startMinute();
 scenarioStart=next==='morning'?wall(real,8,5):wall(real,18,42);
 agents.clear();for(const b of sprites.values())b.hidden=true;held=null;heldTarget=null;picked=null;convo=null;time=next==='live'?real:scenarioStart;
 if(mode==='live'){
  const prior=actual?.at<=time?actual:null;
  visibleLog=collect(cast,prior?.log||[],prior?prior.at+1:time-2*DAY,time);
  actual={at:time,log:visibleLog};persist();
 }else visibleLog=collect(cast,[],time-2*DAY,time);
 mark();reconcile(true);draw(performance.now());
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
function positionButton(button,x,y,w){
 if(button.dataset.position===x+','+y)return;
 button.dataset.position=x+','+y;
 button.style.left=x/w*100+'%';
 button.style.top=y/272*100+'%';
}
function moveActor(id,a,ms){
 if(reduce.matches&&a.stage!==a.goal.stage)enterStage(id,a,a.goal.stage,a.goal.tile);
 const side=Math.sign(a.goal.stage.index-a.stage.index);
 const target=side?edge(a.stage,side):id===held?heldTarget:a.goal.tile;
 if(reduce.matches){a.at=target.slice();a.pos=pixels(a.at);a.step=null;}
 else{
  if(!a.step&&side&&same(target,a.at))return enterStage(id,a,a.goal.stage,edge(a.goal.stage,-side));
  if(!a.step&&!same(target,a.at)){
   const step=route(a.stage,a.at,target)?.[0];if(step)a.step={to:step,from:a.pos,start:ms};
  }
  if(a.step){const s=a.step, q=Math.min(1,(ms-s.start)/150),p=pixels(s.to);a.pos=s.from.map((v,i)=>v+(p[i]-v)*q);if(q===1){a.at=s.to;a.step=null;}}
 }
 if(a.leaving&&same(target,a.at)&&!a.step)agents.delete(id);
}
function draw(ms){
 for(const [id,a] of agents){
  moveActor(id,a,ms);
  const button=sprites.get(id),x=Math.round(a.pos[0]),y=Math.round(a.pos[1]);
  positionButton(button,x,y-8,a.stage.w);
  const side=x<58?'left':x>a.stage.w-58?'right':'';
  if(button.dataset.edge!==side)button.dataset.edge=side;
  if(button.dataset.selected!==String(id===picked))button.dataset.selected=String(id===picked);
 }
 for(const stage of stages)if(stage.seen)drawStage(stage,ms);
 const active=convo?.people.map(id=>agents.get(id));
 const hideBubble=!active?.every(a=>a?.stage===mamak);
 if(bubble.hidden!==hideBubble)bubble.hidden=hideBubble;
 if(!bubble.hidden){
  const [[x1,y1],[x2,y2]]=active.map(a=>a.pos);
  positionButton(bubble,(x1+x2)/2,Math.min(y1,y2)-36,mamak.w);
 }
}
function drawStage(stage,ms){
 const turn=reduce.matches?0:Math.floor(ms/120);
 on(stage.ctx);stage.ctx.drawImage(stage.back,0,0);animate(stage.id,turn,night);
 const inScene=[...agents].filter(([,a])=>a.stage===stage).sort((a,b)=>a[1].pos[1]-b[1].pos[1]);
 for(const [id,a] of inScene){
  const [x,y]=a.pos.map(Math.round);
  if(picked===id&&!a.leaving)rect(x-8,y+3,17,2,id===held?'#fff18e':'#b4e0ba');
  drawGuest(id,x,y,a.step?turn%2:0);
 }
 if(stage===mamak&&held&&heldTarget&&agents.has(held)&&!same(heldTarget,agents.get(held).at)){
  const [x,y]=pixels(heldTarget);rect(x-2,y-3,5,1,'#ffe185');rect(x-3,y-2,1,4,'#ffe185');rect(x+3,y-2,1,4,'#ffe185');rect(x-2,y+2,5,1,'#ffe185')
 }
}
function dismissPanel(){
 const previous=picked;
 picked=null;held=null;heldTarget=null;panelMark='';reconcile();
 const target=sprites.get(previous);
 (target&&!target.hidden?target:$('#roster-open')).focus({preventScroll:true});
}
function pick(id){
 if(!by.has(id))return;
 if(picked!==id&&held){held=null;heldTarget=null}
 picked=id;reconcile();
 const {scene}=visited.find(x=>x.id===id);if(scene)goTo(stageOf.get(scene));
 $('#person-name').focus({preventScroll:true});
 if(!isInView($('#person-panel'))){
  const delta=$('#person-panel').getBoundingClientRect().top+248-innerHeight;
  if(delta>0)window.scrollBy({top:delta,behavior:reduce.matches?'instant':'smooth'});
  else $('#person-panel').scrollIntoView({block:'center'});
 }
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
function isInView(node){const r=node.getBoundingClientRect();return r.top>=70&&r.top<innerHeight-236}
function updatePanel(){
 const section=$('#person-panel');section.hidden=!picked;
 if(!picked)return;
 const actor=by.get(picked),row=visited.find(x=>x.id===picked);
 const entries=visibleLog.filter(e=>e.people.includes(picked)).slice(0,5);
 const next=[picked,row.status,row.routine,row.scene,held,entries.map(e=>e.id)].join(':');
 if(next===panelMark)return;panelMark=next;
 $('#person-name').textContent=actor.name;
 $('#where').textContent=held===picked?'Anda mengawal watak':taskLine(row);
 $('#take').disabled=row.status!==In;$('#take').hidden=row.status!==In;$('#take').textContent=held===picked?'Lepas kawalan':'Kawal watak';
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
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{enter(b.dataset.mode);goTo(mamak)});
$('#hide-person').onclick=dismissPanel;
$('#take').onclick=()=>{
 if(!picked||!agents.has(picked)||agents.get(picked).leaving)return;
 if(agents.get(picked).stage!==mamak)enterStage(picked,agents.get(picked),mamak,edge(mamak));
 held=held===picked?null:picked;heldTarget=held?agents.get(held).step?.to||agents.get(held).at:null;reconcile();
 if(held)goTo(mamak);
 if(held&&!isInView(mamak.canvas))mamak.canvas.scrollIntoView({block:'center',behavior:reduce.matches?'instant':'smooth'});
};
for(const stage of stages)stage.canvas.onclick=e=>{
 if(!held||stage!==mamak)return goTo(stage);
 const b=stage.canvas.getBoundingClientRect(),p=[Math.floor((e.clientX-b.left)*288/b.width/16),Math.floor((e.clientY-b.top)*272/b.height/16)];
 if(walkable('mamak',...p))heldTarget=p;
};
const keys={ArrowUp:[0,-1],ArrowRight:[1,0],ArrowDown:[0,1],ArrowLeft:[-1,0]};
window.addEventListener('keydown',e=>{
 if(!held||!keys[e.key]||roster.open||meeting.open)return;
 e.preventDefault();const a=agents.get(held);if(!a)return;
 if(current!==mamak)goTo(mamak);
 const base=a.step?.to||a.at, p=base.map((v,i)=>v+keys[e.key][i]);if(walkable('mamak',...p))heldTarget=p;
});
for(const sheet of [roster,meeting]){
 sheet.addEventListener('click',e=>{
  if(e.target!==sheet)return;
  const r=sheet.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)sheet.close();
 });
}
enter('live');setInterval(()=>{if(!document.hidden){onClock();draw(performance.now())}},58);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){onClock();draw(performance.now())}});
