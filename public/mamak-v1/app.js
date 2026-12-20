'use strict';
const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d');
const back=document.createElement('canvas');back.width=288;back.height=272;
const bg=back.getContext('2d');let c=bg;
const rect=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)};
const floor=['#a76d4e','#9b6248','#a87355','#ac7552'];
const solid=new Set();
function block(x,y,w,h){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)solid.add(j*18+i)}
function wood(x,y,w,h){rect(x+3,y+5,w,h,'#593e33');rect(x,y,w,h,'#704732');rect(x,y,w,h-4,'#b87b4a');rect(x+2,y+1,w-4,2,'#d39a5d');for(let i=x+8;i<x+w-2;i+=8)rect(i,y+3,1,h-8,'#9d603c')}
function cup(x,y){rect(x-1,y+5,8,2,'#61432d');rect(x,y,5,5,'#f3dfae');rect(x+1,y,3,2,'#5b3928');rect(x+5,y+1,2,2,'#e7ce9b')}
function person(x,y,shirt,hair,skin,foot=0,seated=false){
 rect(x-7,y+1,14,3,'#654738');rect(x-3,y-4+foot,3,5,'#34312e');rect(x+1,y-4-foot,3,5,'#34312e');
 rect(x-5,y-11,10,seated?7:8,shirt);rect(x-6,y-9,2,5,skin);rect(x+4,y-9,2,5,skin);rect(x-4,y-18,8,7,skin);rect(x-5,y-19,10,4,hair);rect(x-5,y-16,2,3,hair);rect(x-2,y-14,1,1,'#29241e');rect(x+2,y-14,1,1,'#29241e');
}
function windowPane(x,y,w,dawn){rect(x-3,y-3,w+6,27,'#564037');rect(x,y,w,21,dawn?'#a5b7a4':'#426065');
 for(let n=0;n<w;n+=5){const h=(n*7)%10+5;rect(x+n,y+21-h,5,h,dawn?'#6e8c80':'#304b4b'); if(n%10===0)rect(x+n+2,y+23-h,1,2,'#c4a878')}
 rect(x+w/2,y,2,21,'#af7b55');rect(x,y+10,w,2,'#af7b55');rect(x-3,y+21,w+6,3,'#c89259')}
function room(mode){
 c=bg;
 const dawn=mode!=='night';
 const outside=dawn?'#8ca695':'#3d5c5c';
 rect(0,0,288,272,outside);
 for(let x=0;x<288;x+=16){rect(x,240,15,31,x%32?'#59796f':'#4e6e66');rect(x+2,253,7,1,'#86a195')}
 rect(0,0,288,54,dawn?'#588275':'#354d44');rect(0,10,288,2,'#8b9173');
 for(let x=0;x<288;x+=12){rect(x,0,1,12,'#495b52');rect(x,38,1,14,'#495b52')}
 rect(96,15,96,21,'#4f2f2b');rect(99,17,90,17,'#8a4537');rect(102,19,84,1,'#c48851');
 windowPane(14,15,61,dawn);windowPane(213,15,61,dawn);
 rect(81,31,126,18,'#392e25');rect(84,32,120,16,'#995335');rect(86,33,116,1,'#e8ae64');
 rect(0,49,288,193,'#644439');
 for(let j=3;j<15;j++)for(let i=1;i<17;i++){
  const x=i*16,y=j*16;rect(x,y,15,15,floor[(i*3+j*5)%4]);rect(x+2,y+2,1,1,'#c68e63');rect(x+12,y+12,1,1,'#795243');
  if((i+j)%2===0){rect(x+6,y+5,2,1,'#c99165');rect(x+5,y+6,4,2,'#bf8359');rect(x+6,y+8,2,1,'#c99165')}
 }
 rect(0,49,16,193,'#856450');rect(272,49,16,193,'#856450');
 for(let y=48;y<240;y+=12){rect(0,y,15,1,'#bd8c66');rect(273,y,15,1,'#bd8c66')}
 rect(0,49,288,3,'#e2ad74');
 wood(19,55,94,25);block(1,3,6,2);
 for(let i=0;i<4;i++)cup(28+11*i,60+(i%2)*4);
 rect(87,59,15,12,'#6c7670');rect(89,57,10,4,'#93a299');rect(89,64,11,1,'#b6c3ae');
 wood(195,55,73,20);block(12,3,5,2);
 for(let i=0;i<7;i++){rect(202+i*8,58,5,8,i%2?'#d0ae76':'#633b31');rect(202+i*8,56,5,2,'#a0523c')}
 for(const [x,y] of [[72,119],[216,119],[216,196]]){
  wood(x-24,y-11,48,22);
  for(const dx of [-33,27]){rect(x+dx,y-4,8,9,'#674733');rect(x+dx,y-5,8,2,'#d0a265')}
  cup(x-13,y-5);cup(x+11,y-4);rect(x-4,y+3,8,4,'#edca8c');
 }
 block(3,7,3,2);block(12,7,3,2);block(12,11,3,2);
 for(const [x,y] of [[25,92],[264,101],[25,208],[262,213]]){rect(x-3,y,7,7,'#ad6845');rect(x-4,y,9,2,'#d38758');rect(x-1,y-8,2,8,'#476936');rect(x-5,y-6,10,3,'#5a7e40');rect(x+1,y-11,5,4,'#78934b')}
 rect(0,237,112,5,'#c69265');rect(176,237,112,5,'#c69265');rect(112,236,64,9,'#b79572');rect(120,239,48,12,'#987a51');
 rect(115,236,3,12,'#694438');rect(170,236,3,12,'#694438');
 for(let i=0;i<6;i++)rect(124+i*7,241,3,1,'#c7a374');
 if(dawn){
  c.globalAlpha=.23;
  for(let row=0;row<56;row++)rect(16+Math.floor(row/2),82+row,48+Math.floor(row/2),1,'#f8e6ae');
  c.globalAlpha=1;
 }else{
  c.globalAlpha=.25;rect(16,50,256,189,'#2a332e');
  c.globalAlpha=.24;
  for(let i=0;i<3;i++)for(let y=0;y<24;y++){const center=52+i*92;rect(center-y,84+y,y*2,1,'#ffe381')}
  c.globalAlpha=1;
 }
 for(const [x,y] of [[55,81],[144,81],[233,81]]){
  rect(x,y-8,1,7,'#5e4536');rect(x-7,y-1,15,3,'#e1a959');rect(x-4,y-3,9,2,dawn?'#c99551':'#ffe798');
 }

 c=ctx;
}

const valid=(x,y)=>x>=1&&x<=16&&y>=5&&y<=15&&(y!==15||x>=7&&x<=10)&&!solid.has(y*18+x);
function route(start,to){const q=[[start,[]]],seen=new Set([start.join(',')]);for(let i=0;i<q.length;i++){const [[x,y],p]=q[i];if(x===to[0]&&y===to[1])return p;for(const [a,b] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]){const k=a+','+b;if(valid(a,b)&&!seen.has(k)){seen.add(k);q.push([[a,b],[...p,[a,b]]])}}}return null}
const $=s=>document.querySelector(s), el=(s,t)=>{const n=document.createElement(s);if(t!=null)n.textContent=t;return n};
const {DAY,In,Travel,minuteAt,wall,format,phase,plan,topics,collect,FNV}=Mamak;
const cast=JSON.parse($('#mamak-roster').textContent),by=new Map(cast.map(x=>[x.id,x])), key='mamak-hujan-v4';
const reduce=matchMedia('(prefers-reduced-motion: reduce)'), startMinute=()=>minuteAt(Date.now());
const pixels=p=>[p[0]*16+8,p[1]*16+13],same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
const entry=[8,15], seats=[[6,8],[2,8],[11,8],[15,8],[11,12],[15,12],[6,11],[8,6],[8,11]];
const colors=['#e9b15a','#bd7063','#819b7e','#8299aa','#d8a294','#9c8761','#bec48d','#adaac9'];
let actual=null;
try { const v=JSON.parse(localStorage.getItem(key));if(Number.isSafeInteger(v?.at)&&Array.isArray(v?.log))actual=v; } catch {}
let mode='live',time=0,clockStart=0,scenarioStart=0,visited=[],present=[],visibleLog=[],convo=null;
let picked=null, held=null, heldTarget=null,detailFocus=null, afterHours=null,lastFrame=-1;
const agents=new Map(),sprites=new Map(), layer=$('#hits'), roster=$('#roster-sheet'), meeting=$('#meeting');
const bubble=el('button');bubble.type='button';bubble.className='bubble';bubble.setAttribute('aria-label','Baca perbualan semasa');bubble.append(el('span','···'));bubble.hidden=true;layer.append(bubble);
bubble.onclick=()=>{if(convo)showMeeting(convo,picked&&convo.people.includes(picked)?picked:convo.people[0]);};
let panelMark='',rosterMark='',captionMark='';
function activityLine(row){return row.status===In?'Di mamak':row.status}
function mark() {
 const p=phase(time);
 if(p!==afterHours){afterHours=p;room(p);}
 document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
 $('#clock').textContent=format(time)+(mode==='live'?' MYT':' · DEMO');
}
function createAgent(id,target,teleport) {
 const at=(teleport?target:entry).slice(), a={at,pos:pixels(at),step:null,target,last:0,leaving:false};
 agents.set(id,a);
 if(!sprites.has(id)){
  const button=el('button');button.type='button';button.className='sprite';button.setAttribute('aria-label','Lihat '+by.get(id).name);
  button.append(el('span',by.get(id).name));button.onclick=()=>pick(id);sprites.set(id,button);layer.prepend(button);
 }
 sprites.get(id).hidden=false;return a;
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
 const order=pair.concat(others.map(x=>x.id));
 for(const row of present){
  const target=row.id===chore?[[5,5],[9,5],[14,5]][slot%3]:seats[order.indexOf(row.id)%seats.length];
  const a=agents.get(row.id)||createAgent(row.id,target,initial);
  a.leaving=false;
  if(row.id!==held)a.target=target;
 }
 for(const [id,a] of agents){
  if(!presentIds.has(id)){a.target=entry;a.leaving=true;sprites.get(id).hidden=true}
 }
 const text=present.length===1?'Seorang di mamak':present.length+' di mamak';
 const moment=afterHours==='morning'?'Sarapan, kedai masih lengang':afterHours==='night'?(Mamak.civilMinute(time)>=1275||Mamak.civilMinute(time)<360?'Malam, meja mula lengang':'Lepas kerja, meja mula terisi'):'Singgah sebentar';
 const note=convo?' · '+topics[convo.topic][0]:'';
 const caption=moment+' · '+text+note;
 if(caption!==captionMark){$('#caption').textContent=caption;captionMark=caption}
 updatePanel();updateRoster();
}
function enter(next){
 mode=next;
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
function positionButton(button,x,y){button.style.left=(x/288*100)+'%';button.style.top=(y/272*100)+'%'}
function moveActor(id,a,ms){
 const target=id===held?heldTarget:a.target;
 if(!target)return;
 if(reduce.matches){a.at=target.slice();a.pos=pixels(a.at);a.step=null;}
 else{
  if(!a.step&&!same(target,a.at)){
   const step=route(a.at,target)?.[0];if(step)a.step={to:step,from:a.pos,start:ms};
  }
  if(a.step){const s=a.step, q=Math.min(1,(ms-s.start)/150),p=pixels(s.to);a.pos=s.from.map((v,i)=>v+(p[i]-v)*q);if(q===1){a.at=s.to;a.step=null;}}
 }
 if(a.leaving&&same(entry,a.at)&&!a.step)agents.delete(id);
}
function draw(ms) {
 for(const [id,a] of agents)moveActor(id,a,ms);
 ctx.drawImage(back,0,0);
 const night=afterHours==='night',turn=Math.floor(ms/120);
 // Pavement reflections and fan blades sit in the scene, not over the controls.
 c=ctx;
 if(night)for(let i=0;i<19;i++){const v=reduce.matches?0:turn;rect((i*31+v*2)%288,247+(i*5+v*3)%24,1,3,i%5?'#7c9995':'#e7b267')}
 rect(143,51,2,11,'#493c2b');rect(140,61,7,3,'#8b683e');const fan=reduce.matches?0:turn%4;
 if(fan%2===0){rect(130,62,26,2,'#a88554');rect(143,57,2,13,'#b49360')}else for(let i=-7;i<=7;i++){rect(144+i,63+i,2,1,'#b49360');rect(143-i,63+i,2,1,'#9a794d')}
 const inScene=[...agents].sort((a,b)=>a[1].pos[1]-b[1].pos[1]);
 for(const [id,a] of inScene){
  const code=FNV(id),x=Math.round(a.pos[0]),y=Math.round(a.pos[1]);
  if(picked===id&&!a.leaving)rect(x-8,y+3,17,2,id===held?'#fff18e':'#b4e0ba');
  person(x,y,colors[code%colors.length],code%4===0?'#696762':'#292a25',code%2?'#d0a080':'#c69561',a.step?turn%2:0);
  if(id==='ramlee'){rect(x-5,y-22,10,6,'#282723');rect(x-4,y-22,8,1,'#7c6044')}else if(code%3===0)rect(x-4,y-20,8,2,'#c8b993');
  if(code%4===0){rect(x-3,y-14,7,1,'#554335');rect(x+3,y-13,1,1,'#554335')}
  const button=sprites.get(id);positionButton(button,x,y-8);button.dataset.selected=String(id===picked);
 }
 if(held&&heldTarget&&agents.has(held)&&!same(heldTarget,agents.get(held).at)){
  const [x,y]=pixels(heldTarget);rect(x-2,y-3,5,1,'#ffe185');rect(x-3,y-2,1,4,'#ffe185');rect(x+3,y-2,1,4,'#ffe185');rect(x-2,y+2,5,1,'#ffe185')
 }
 const active=convo?.people.map(id=>agents.get(id));
 bubble.hidden=!active?.every(Boolean);
 if(!bubble.hidden){
  const [[x1,y1],[x2,y2]]=active.map(a=>a.pos);
  positionButton(bubble,(x1+x2)/2,Math.min(y1,y2)-36);
 }
}
function dismissPanel(){picked=null;held=null;heldTarget=null;panelMark='';reconcile()}
function pick(id){
 if(!by.has(id))return;
 if(picked!==id&&held){held=null;heldTarget=null}
 picked=id;reconcile();
}
function updateRoster(){
 if(!roster.open)return;
 const order=[In,Travel,'Masih OT','Sedang bekerja','Di rumah'];
 const rows=visited.slice().sort((a,b)=>order.indexOf(a.status)-order.indexOf(b.status)||by.get(a.id).name.localeCompare(by.get(b.id).name));
 const next=rows.map(x=>x.id+':'+x.status).join('/');
 if(next===rosterMark)return;
 rosterMark=next;
 const list=$('#roster');list.replaceChildren();
 for(const row of rows){
  const b=el('button');b.type='button';b.dataset.here=String(row.status===In);b.dataset.travel=String(row.status===Travel);
  const name=el('span',by.get(row.id).name), status=el('small',activityLine(row));
  b.append(el('i'),name,status);b.onclick=()=>{roster.close();pick(row.id);if(!isInView($('#person-panel')))$('#person-panel').scrollIntoView({block:'nearest',behavior:'instant'});};
  list.append(b);
 }
}
function isInView(node){const r=node.getBoundingClientRect();return r.top>=0&&r.top<innerHeight-130}
function updatePanel(){
 const section=$('#person-panel');section.hidden=!picked;
 if(!picked)return;
 const actor=by.get(picked),row=visited.find(x=>x.id===picked);
 const entries=visibleLog.filter(e=>e.people.includes(picked)).slice(0,5);
 const next=[picked,row.status,row.routine,held,entries.map(e=>e.id)].join(':');
 if(next===panelMark)return;panelMark=next;
 $('#person-name').textContent=actor.name;
 $('#where').textContent=held===picked?'Anda mengawal watak':activityLine(row)+(row.status===In||row.status===Travel||row.status==='Di rumah'?'':' · '+row.routine.replace(/^[^\p{L}]+/u,''));
 $('#take').disabled=row.status!==In;$('#take').hidden=row.status!==In;$('#take').textContent=held===picked?'Lepas kawalan':'Kawal watak';
 $('#manual').hidden=held!==picked;
 const profile=$('#profile');profile.href='/tokoh/'+encodeURIComponent(actor.uuid);profile.target='_blank';profile.rel='noopener noreferrer';
 const list=$('#events');list.replaceChildren();
 for(const event of entries){
  const other=event.people.find(id=>id!==picked), b=el('button');b.type='button';b.append(el('time',eventDate(event)),el('span',topics[event.topic][0]+' · '+by.get(other).name));b.onclick=()=>showMeeting(event,picked);list.append(b);
 }
 if(!entries.length)list.append(el('p','Belum ada pertemuan di mamak.'));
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
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>enter(b.dataset.mode));
$('#hide-person').onclick=dismissPanel;
$('#take').onclick=()=>{
 if(!picked||!agents.has(picked)||agents.get(picked).leaving)return;
 held=held===picked?null:picked;heldTarget=held?agents.get(held).step?.to||agents.get(held).at:null;reconcile();
};
canvas.onclick=e=>{if(!held)return;const b=canvas.getBoundingClientRect(),p=[Math.floor((e.clientX-b.left)*288/b.width/16),Math.floor((e.clientY-b.top)*272/b.height/16)];if(valid(...p))heldTarget=p};
const keys={ArrowUp:[0,-1],ArrowRight:[1,0],ArrowDown:[0,1],ArrowLeft:[-1,0]};
window.addEventListener('keydown',e=>{
 if(!held||!keys[e.key]||roster.open||meeting.open)return;
 e.preventDefault();const a=agents.get(held);if(!a)return;
 const base=a.step?.to||a.at, p=base.map((v,i)=>v+keys[e.key][i]);if(valid(...p))heldTarget=p;
});
enter('live');setInterval(()=>{if(!document.hidden){onClock();draw(performance.now())}},58);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){onClock();draw(performance.now())}});
