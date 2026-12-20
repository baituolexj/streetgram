'use strict';
const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d');
const back=document.createElement('canvas');back.width=288;back.height=272;
const bg=back.getContext('2d');let c=bg;
const rect=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)};
const solid=new Set();
function block(x,y,w,h){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)solid.add(j*18+i)}
function wood(x,y,w,h){rect(x+3,y+5,w,h,'#593e33');rect(x,y,w,h,'#704732');rect(x,y,w,h-4,'#b87b4a');rect(x+2,y+1,w-4,2,'#d39a5d');for(let i=x+8;i<x+w-2;i+=8)rect(i,y+3,1,h-8,'#9d603c')}
function cup(x,y){rect(x-1,y+5,8,2,'#61432d');rect(x,y,5,5,'#f3dfae');rect(x+1,y,3,2,'#5b3928');rect(x+5,y+1,2,2,'#e7ce9b')}
// Small shapes share one palette across the room, guest list and character picker.
const outfits={
 yap:['#569a88','#234e50','#363340'],ramlee:['#b56a55','#743f3c','#312836'],
 razak:['#f4dfad','#ad855c','#78706b'],chan:['#8594bf','#464c7b','#484457'],
 sambanthan:['#db9450','#8f4e30','#4b3940'],wu:['#75b5c7','#356181','#373245'],
 adnan:['#8ea65a','#475738','#443243'],munshi:['#c387a1','#683e55','#75625b'],
 lim:['#ce5e49','#793732','#625862']
};
function drawGuest(id,x,y,step){
 const [shirt,shade,hair]=outfits[id]||['#efc54c','#964d29','#403342'];
 const skin='#efae72', ink='#312334',light='#ffda99';
 const face=y-18;
 rect(x-8,y,16,3,'#32223369');
 rect(x-5,y-4+step,4,5,ink);rect(x+1,y-4-step,4,5,ink);
 rect(x-6,y-10,12,7,shade);rect(x-5,y-11,10,7,shirt);
 rect(x-1,y-10,2,3,shade);rect(x-3,y-11,2,2,'#f8edc9');rect(x+1,y-11,2,2,'#f8edc9');
 for(const dx of [-7,5]){rect(x+dx,y-9,2,4,shade);rect(x+dx,y-7,2,3,skin)}
 rect(x-6,face+2,12,6,'#b46b51');rect(x-5,face,10,9,skin);rect(x-4,face,8,7,light);
 rect(x-6,face-2,12,5,hair);rect(x-5,face-3,9,2,hair);rect(x-5,face+3,1,2,hair);
 rect(x-3,face+4,1,2,ink);rect(x+2,face+4,1,2,ink);rect(x-1,face+7,2,1,'#9f573b');
 if(id==='ramlee'||id==='adnan'){
  rect(x-6,face-5,12,5,id==='adnan'?shade:ink);rect(x-5,face-5,10,1,id==='adnan'?shirt:'#544152');
  if(id==='adnan')rect(x-5,face-3,2,2,'#f6cc6a');
 }
 if(['wu','lim','razak'].includes(id)){
  rect(x-5,face+3,10,1,ink);
  for(const dx of [-5,1]){rect(x+dx,face+4,4,3,ink);rect(x+dx+1,face+4,2,2,'#b1d2cb')}
 }
 if(id==='yap'||id==='chan')rect(x-3,face+6,6,2,hair);
 if(id==='sambanthan'||id==='munshi'){rect(x-6,face-2,12,3,'#fff0cf');rect(x-4,face-4,8,2,'#e0b988')}
 if(id==='chan')rect(x-6,face-1,12,2,shirt);
}
function glow(x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,color);g.addColorStop(1,'#ff961000');
 rect(x-r,y-r,r*2,r*2,g);
}
function palm(x,y){
 rect(x-7,y,15,4,'#392d3477');
 rect(x-5,y-8,11,10,'#773634');rect(x-4,y-6,7,7,'#bd5436');rect(x-6,y-8,13,3,'#ed9854');
 for(let i=0;i<7;i++){
  const d=i%2?1:-1, h=6+i*2;
  for(let j=0;j<h;j++){
   const dx=d*Math.floor(j*(.35+(i%3)*.2));
   rect(x+dx-1,y-8-j,3,3,i%3===0?'#265242':'#387153');
   if(j>h/2)rect(x+dx,y-8-j,2,2,i%2?'#80a34e':'#b4b84f');
  }
 }
}
function skyline(x,day){
 rect(x,6,76,36,day?'#99c9c3':'#2c4160');
 for(let i=0;i<15;i++){
  const h=6+i*7%19,b=x+5*i;
  rect(b,42-h,5,h,day?'#668d8c':'#192a41');
  for(let j=0;j<h-3;j+=4)rect(b+1,43-h+j,2,1,(i+j)%3?'#62909b':'#efb66d');
 }
 if(x<100){
  for(const b of [x+21,x+36]){
   rect(b+3,7,1,13,'#e7dcc0');
   for(let j=0;j<11;j++){
    const w=Math.min(4,1+(j>>1));
    rect(b+3-w,13+j*2,w*2+1,2,day?'#4e7479':'#54718c');
    rect(b+3-w,13+j*2,w*2,1,'#b8d7d3');
   }
  }
  rect(x+26,24,11,2,'#dac89e');
 }
 for(let i=0;i<76;i+=19)rect(x+i,6,2,36,'#3e3332');
 rect(x,32,76,2,'#6d4532');rect(x,41,76,3,'#ad673d');
}
function plate(x,y){
 rect(x-6,y+1,13,6,'#7d4b39');rect(x-7,y+1,14,4,'#e1cc9e');rect(x-6,y,12,5,'#fff1c2');
 rect(x-4,y+1,6,3,'#d49338');rect(x-2,y+2,3,1,'#fff2ad');rect(x+3,y+1,2,3,'#b84027');
}
function stool(x,y){
 rect(x-5,y,2,8,'#632931');rect(x+4,y,2,8,'#632931');
 rect(x-6,y-4,13,8,'#8a3224');rect(x-6,y-5,13,6,'#d75132');rect(x-4,y-5,9,1,'#f19358');
}
function room(mode){
 c=bg;
 const day=mode!=='night';
 rect(0,0,288,272,day?'#618e88':'#243948');
 // Rain-slicked pavement and the painted curb.
 for(let i=0;i<220;i++){
  const x=i*179%288,y=240+i*19%32;
  rect(x,y,2+(i%13),1,[day?'#89b2a0':'#35596a','#73938f66','#10263833','#ffcc751f'][i%4]);
 }
 for(let x=0;x<288;x+=32)rect(x,267,18,1,'#e2ae5e');
 rect(0,0,288,240,'#3e302c');
 skyline(4,day);skyline(208,day);
 for(let x=0;x<288;x+=8){
  rect(x,0,8,7,x%16?'#c44330':'#ffcc80');
  rect(x+1,7,6,2,x%16?'#8e3227':'#d08a4c');
 }
 rect(84,10,120,27,'#331f28');rect(86,11,116,24,'#fbb757');rect(88,13,112,20,'#ab3924');
 for(let x=90;x<201;x+=9){rect(x,14,2,1,'#fff69a');rect(x,31,2,1,'#fff69a')}
 rect(0,44,288,6,'#825039');rect(0,45,288,1,'#f9be73');
 for(let j=3;j<15;j++)for(let i=1;i<17;i++){
  const x=i*16,y=j*16;
  rect(x,y,16,16,day?'#b27b57':'#704037');
  rect(x,y,15,15,(day?['#e0ae76','#dca470','#dfa772']:['#985449','#965447','#8e5044'])[(i+j*7)%3]);
  rect(x+1,y,13,1,'#ffd59728');
  for(const dx of [0,13])for(const dy of [0,13])rect(x+dx,y+dy,2,2,'#f9b96f73');
  if(i===7||i===10||j===14){
   for(let k=0;k<5;k++){rect(x+7-k,y+3+k,k*2+1,1,'#753f39');rect(x+7-k,y+11-k,k*2+1,1,'#753f39')}
   rect(x+6,y+6,3,3,'#ecbd76');
  }
 }
 for(const x of [0,272]){
  rect(x,48,16,192,'#285449');
  for(let y=48;y<239;y+=8){rect(x,y,16,1,'#1e3e3c');rect(x+2,y+1,12,1,'#436f58')}
 }
 for(const [x,y] of [[72,119],[216,119],[216,187]]){
  rect(x-27,y-7,57,28,'#3c1b2e55');
  for(const dx of [-32,32])stool(x+dx,y+8);
  wood(x-24,y-11,48,22);
  rect(x-22,y-8,44,15,'#efb565');rect(x-22,y-8,44,1,'#ffdf91');
  cup(x-17,y-5);cup(x+11,y-4);plate(x,y-1);
  rect(x+2,y-9,3,5,'#973627');rect(x+2,y-10,3,1,'#ffdaa2');
 }
 block(3,7,3,2);block(12,7,3,2);block(12,11,3,2);
 wood(19,51,94,26);block(1,3,6,2);
 for(let i=0;i<3;i++){
  const x=26+18*i;
  rect(x,54,16,14,'#5c4b41');rect(x,54,15,11,'#f0cf97');
  rect(x+1,55,13,9,['#a5371f','#eba52f','#4f793b'][i]);
  for(let j=0;j<6;j++)rect(x+2+j*5%11,56+j*3%7,2,2,'#ffe48991');
 }
 rect(85,49,17,18,'#654336');rect(86,50,15,14,'#95a6a2');rect(88,50,3,14,'#c9dbbc');rect(84,48,19,2,'#ede8bd');rect(91,46,6,2,'#553328');
 wood(195,51,73,25);block(12,3,5,2);
 for(let i=0;i<5;i++){
  const x=199+i*10;
  rect(x,50,8,13,'#603834');rect(x+1,50,6,11,['#9f3728','#d98324','#558557','#ffcf76','#983e30'][i]);
  rect(x,48,8,2,'#ffe3b9');rect(x+1,52,1,6,'#ffd786');
 }
 for(let j=0;j<3;j++)cup(214+j*11,65);
 for(const x of [0,176]){
  rect(x,230,112,12,'#30232a');rect(x,230,112,3,'#c17a45');rect(x,236,112,4,'#21554d');
  for(let i=4;i<112;i+=8)rect(x+i,235,2,6,'#507562');
 }
 rect(112,237,64,10,'#6d493c');rect(115,238,58,7,'#c07e4b');
 for(let i=0;i<7;i++)rect(121+i*7,240,4,2,'#efb467');
 for(const [x,y] of [[12,107],[275,107],[13,186],[273,184],[22,232],[263,232],[99,234],[188,234]])palm(x,y);
 if(!day){
  rect(0,45,288,194,'#17163349');
  for(const x of [52,144,236])glow(x,106,72,'#ffbc49a3');
  glow(146,227,59,'#ffa6336b');
 }else{
  for(let j=0;j<100;j++)rect(16+j,80+j,41,1,'#fffab933');
 }
 for(const x of [53,235]){
  rect(x,70,1,11,'#553032');rect(x-8,81,17,3,'#692f2d');rect(x-5,79,11,3,'#b94928');
  rect(x-5,84,11,2,'#ffeb90');glow(x,87,20,'#ffdd6988');
 }
 for(let x=6;x<288;x+=12){
  const y=36+Math.round(Math.sin(x*.05)*3);
  rect(x,y,1,5,'#45252e');rect(x-1,y+3,3,3,'#ffeaa3');glow(x,y+5,8,'#ffb93485');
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
let actual=null;
try { const v=JSON.parse(localStorage.getItem(key));if(Number.isSafeInteger(v?.at)&&Array.isArray(v?.log))actual=v; } catch {}
let mode='live',time=0,clockStart=0,scenarioStart=0,visited=[],present=[],visibleLog=[],convo=null;
let picked=null, held=null, heldTarget=null,detailFocus=null, afterHours=null;
const agents=new Map(),sprites=new Map(), layer=$('#hits'), roster=$('#roster-sheet'), meeting=$('#meeting');
const bubble=el('button');bubble.type='button';bubble.className='bubble';bubble.setAttribute('aria-label','Baca perbualan semasa');bubble.append(el('span','···'));bubble.hidden=true;layer.append(bubble);
bubble.onclick=()=>{if(convo)showMeeting(convo,picked&&convo.people.includes(picked)?picked:convo.people[0]);};
let panelMark='',rosterMark='',guestMark='';
function activityLine(row){return row.status===In?'Di mamak':row.status}
function mark() {
 const p=phase(time);
 if(p!==afterHours){afterHours=p;room(p);}
 document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
 $('#clock').textContent=format(time)+' MYT';
 $('#phase').textContent=mode==='live'?'Fiksyen': 'Pratonton fiksyen';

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
 updateLounge();updatePanel();updateRoster();
}
function portrait(id){
 const icon=el('canvas');
 icon.width=icon.height=18;
 icon.className='face';
 icon.setAttribute('aria-hidden','true');
 c=icon.getContext('2d');
 rect(0,0,20,20,'#efdfc3');
 drawGuest(id,9,24,0);
 c=ctx;
 return icon;
}
function updateLounge(){
 const ids=present.map(row=>row.id);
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
 $('#caption').textContent=ids.length?ids.length+' di mamak':'Kedai masih sunyi';
 $('#lounge').hidden=!!picked;
 $('#hint').textContent=ids.length?'Pilih watak untuk lihat siapa yang dia jumpa.':'Belum ada yang singgah. Jom tengok siapa yang datang lepas kerja.';
 $('#preview').hidden=ids.length>0;
 const recent=convo||visibleLog[0];
 $('.stories').hidden=!recent;
 if(recent){
  $('#conversation-label').textContent=convo?'Sedang berbual':'Perbualan lalu';
  $('#teaser').textContent='“'+topics[recent.topic][1]+'”';
  $('#speakers').textContent=recent.people.map(id=>by.get(id).name).join(' & ')+' · '+eventDate(recent);
  $('#latest').onclick=()=>showMeeting(recent,recent.people[0]);
 }
}
$('#preview').onclick=()=>{$('[data-mode=night]').click();$('.scene-shell').scrollIntoView({block:'center'})};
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
function positionButton(button,x,y){
 const left=(x/288*100)+'%',top=(y/272*100)+'%';
 if(button.dataset.position===x+','+y)return;
 button.dataset.position=x+','+y;
 button.style.left=left;
 button.style.top=top;
}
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
 const night=afterHours==='night',turn=reduce.matches?0:Math.floor(ms/120);
 // Pavement reflections and fan blades sit in the scene, not over the controls.
 c=ctx;
 for(let i=0;i<34;i++){
  const x=(i*31-turn%3+288)%288, y=247+(i*5+turn*3)%22;
  rect(x,y,1,3,night?'#96c8d485':'#dcffee80');
  if(i%4===0)rect(x-1,y+2,4,1,'#ffd789');
  if(x<75||x>215)rect(x,10+(i*3+turn*3)%21,1,3,'#d6ffff6b');
 }
 for(let i=0;i<7;i++)rect(93+Math.round(Math.sin(turn*.6+i)),44-i,2,1,'#fff4d577');
 rect(143,51,2,11,'#493c2b');rect(140,61,7,3,'#8b683e');const fan=reduce.matches?0:turn%4;
 if(fan%2===0){rect(130,62,26,2,'#a88554');rect(143,57,2,13,'#b49360')}else for(let i=-7;i<=7;i++){rect(144+i,63+i,2,1,'#b49360');rect(143-i,63+i,2,1,'#9a794d')}
 const inScene=[...agents].sort((a,b)=>a[1].pos[1]-b[1].pos[1]);
 for(const [id,a] of inScene){
  const x=Math.round(a.pos[0]),y=Math.round(a.pos[1]);
  if(picked===id&&!a.leaving)rect(x-8,y+3,17,2,id===held?'#fff18e':'#b4e0ba');
  drawGuest(id,x,y,a.step?turn%2:0);
  const button=sprites.get(id);
  positionButton(button,x,y-8);
  const edge=x<58?'left':x>230?'right':'';
  if(button.dataset.edge!==edge)button.dataset.edge=edge;
  if(button.dataset.selected!==String(id===picked))button.dataset.selected=String(id===picked);
 }
 if(held&&heldTarget&&agents.has(held)&&!same(heldTarget,agents.get(held).at)){
  const [x,y]=pixels(heldTarget);rect(x-2,y-3,5,1,'#ffe185');rect(x-3,y-2,1,4,'#ffe185');rect(x+3,y-2,1,4,'#ffe185');rect(x-2,y+2,5,1,'#ffe185')
 }
 const active=convo?.people.map(id=>agents.get(id));
 const hideBubble=!active?.every(Boolean);
 if(bubble.hidden!==hideBubble)bubble.hidden=hideBubble;
 if(!bubble.hidden){
  const [[x1,y1],[x2,y2]]=active.map(a=>a.pos);
  positionButton(bubble,(x1+x2)/2,Math.min(y1,y2)-36);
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
 const next=rows.map(x=>x.id+':'+x.status).join('/');
 if(next===rosterMark)return;
 rosterMark=next;
 const list=$('#roster');
 const focused=list.contains(document.activeElement)?document.activeElement.dataset.id:null;
 list.replaceChildren();
 for(const row of rows){
  const b=el('button');b.type='button';b.dataset.here=String(row.status===In);b.dataset.travel=String(row.status===Travel);
  const name=el('span',by.get(row.id).name), status=el('small',activityLine(row));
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
 const next=[picked,row.status,row.routine,held,entries.map(e=>e.id)].join(':');
 if(next===panelMark)return;panelMark=next;
 $('#person-name').textContent=actor.name;
 $('#where').textContent=held===picked?'Anda mengawal watak':activityLine(row)+(row.status===In||row.status===Travel||row.status==='Di rumah'?'':' · '+row.routine.replace(/^[^\p{L}]+/u,''));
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
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>enter(b.dataset.mode));
$('#hide-person').onclick=dismissPanel;
$('#take').onclick=()=>{
 if(!picked||!agents.has(picked)||agents.get(picked).leaving)return;
 held=held===picked?null:picked;heldTarget=held?agents.get(held).step?.to||agents.get(held).at:null;reconcile();
 if(held&&!isInView(canvas))canvas.scrollIntoView({block:'center',behavior:reduce.matches?'instant':'smooth'});
};
canvas.onclick=e=>{if(!held)return;const b=canvas.getBoundingClientRect(),p=[Math.floor((e.clientX-b.left)*288/b.width/16),Math.floor((e.clientY-b.top)*272/b.height/16)];if(valid(...p))heldTarget=p};
const keys={ArrowUp:[0,-1],ArrowRight:[1,0],ArrowDown:[0,1],ArrowLeft:[-1,0]};
window.addEventListener('keydown',e=>{
 if(!held||!keys[e.key]||roster.open||meeting.open)return;
 e.preventDefault();const a=agents.get(held);if(!a)return;
 const base=a.step?.to||a.at, p=base.map((v,i)=>v+keys[e.key][i]);if(valid(...p))heldTarget=p;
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
