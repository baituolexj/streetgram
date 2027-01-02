/* Pixel art and floor plans for the block: seven lots in three rows, with streets between them. Nothing here touches the DOM until it is given a canvas context. */
(function(exports){
let c;
const on=context=>{c=context};
const rect=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)};
function wood(x,y,w,h){rect(x+3,y+5,w,h,'#593e33');rect(x,y,w,h,'#704732');rect(x,y,w,h-4,'#b87b4a');rect(x+2,y+1,w-4,2,'#d39a5d');for(let i=x+8;i<x+w-2;i+=8)rect(i,y+3,1,h-8,'#9d603c')}
function cup(x,y){rect(x-1,y+5,8,2,'#61432d');rect(x,y,5,5,'#f3dfae');rect(x+1,y,3,2,'#5b3928');rect(x+5,y+1,2,2,'#e7ce9b')}
// Small shapes share one palette across the room, guest list and character picker.
const outfits={
 yap:['#569a88','#234e50','#363340'],ramlee:['#b56a55','#743f3c','#312836'],
 razak:['#f4dfad','#ad855c','#78706b'],chan:['#8594bf','#464c7b','#484457'],
 sambanthan:['#db9450','#8f4e30','#4b3940'],wu:['#75b5c7','#356181','#373245'],
 adnan:['#8ea65a','#475738','#443243'],munshi:['#c387a1','#683e55','#75625b'],
 lim:['#ce5e49','#793732','#625862'],
 sybil:['#f1ede2','#9db3ac','#4a2c33'],loke:['#46658a','#22344f','#2b2730']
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
 if(id==='sybil')for(const dx of [-7,5])rect(x+dx,face,2,8,hair);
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
function mamak(day){
 rect(0,0,288,240,'#3e302c');
 skyline(4,day);skyline(208,day);
 for(let x=0;x<288;x+=8){
  rect(x,0,8,7,x%16?'#c44330':'#ffcc80');
  rect(x+1,7,6,2,x%16?'#8e3227':'#d08a4c');
 }
 rect(40,10,208,27,'#331f28');rect(42,11,204,24,'#fbb757');rect(44,13,200,20,'#ab3924');
 for(let x=47;x<243;x+=9){rect(x,14,2,1,'#fff69a');rect(x,31,2,1,'#fff69a')}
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
 wood(19,51,94,26);
 for(let i=0;i<3;i++){
  const x=26+18*i;
  rect(x,54,16,14,'#5c4b41');rect(x,54,15,11,'#f0cf97');
  rect(x+1,55,13,9,['#a5371f','#eba52f','#4f793b'][i]);
  for(let j=0;j<6;j++)rect(x+2+j*5%11,56+j*3%7,2,2,'#ffe48991');
 }
 rect(85,49,17,18,'#654336');rect(86,50,15,14,'#95a6a2');rect(88,50,3,14,'#c9dbbc');rect(84,48,19,2,'#ede8bd');rect(91,46,6,2,'#553328');
 wood(195,51,73,25);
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
}
// The six mini worlds are narrower lots, 10 tiles across, with the same 48px frontage.
const W=160;
function sky(day){
 rect(0,0,W,48,day?'#a9d3c8':'#22355a');
 if(day){rect(118,8,16,5,'#e8f1df');rect(112,12,28,4,'#d5e8da');rect(10,16,20,4,'#d5e8da')}
 else{rect(136,7,8,8,'#fff0bf');rect(134,9,3,5,'#22355a');for(let i=0;i<14;i++)rect(i*47%W,3+i*11%26,1,1,'#ffe9b0')}
}
function speckle(base,marks){
 rect(0,48,W,192,base);
 for(let i=0;i<150;i++)rect(i*67%W,50+i*41%186,2+i%3,1,marks[i%marks.length]);
}
// Staggered planks or paving stones. Every other row shifts by half a piece.
function courses(top,w,h,line,shades){
 for(let y=top,row=0;y<240;y+=h,row++)for(let x=row%2?-w/2:0,i=row*2;x<W;x+=w,i++){
  rect(x,y,w,h,line);rect(x,y,w-1,h-1,shades[i%3]);rect(x+3,y+1,w-8,1,'#ffffff12');
 }
}
function posts(color,shade){for(const x of [0,W-6]){rect(x,44,6,196,color);rect(x+(x?0:4),44,2,196,shade)}}
function step(trim){
 for(const x of [0,96]){rect(x,230,64,12,'#30232a');rect(x,230,64,3,'#c17a45');rect(x,236,64,4,trim)}
 rect(64,237,32,10,'#6d493c');rect(66,238,28,7,'#c07e4b');for(let i=0;i<4;i++)rect(68+i*7,240,4,2,'#efb467');
}
function board(back,frame){rect(8,8,144,27,'#2a1d24');rect(10,9,140,24,frame);rect(12,11,136,20,back)}
function lamp(x,y,r){rect(x,y-13,1,11,'#553032');rect(x-8,y-2,17,3,'#692f2d');rect(x-5,y-4,11,3,'#b94928');rect(x-5,y+1,11,2,'#ffeb90');glow(x,y+4,r,'#ffc65c88')}
const dusk=()=>rect(0,48,W,192,'#1a18425e');
const shadow=(x,y,w,h=3)=>rect(x,y,w,h,'#2b1f2a55');
function crate(x,y){shadow(x+2,y+3,16,14);rect(x,y,16,14,'#7d4f30');rect(x+1,y+1,14,9,'#c08a52');for(const i of [4,9])rect(x+i,y+1,1,9,'#94613a');rect(x+1,y+11,14,1,'#a16b40')}
function books(x,y,n){for(let i=0;i<n;i++){const h=8+i*5%4;rect(x+i*4,y+12-h,3,h,['#a03c32','#d99a3d','#3f7a63','#3d5f86','#e6d3a2','#7a4668'][i*5%6]);rect(x+i*4,y+14-h,3,1,'#fff0c266')}}

function bicycle(x,y,frame){
 shadow(x,y+23,42,1);
 for(const dx of [0,26]){for(const dy of [8,20])rect(x+dx+3,y+dy,8,2,'#2c2733');for(const i of [1,11])rect(x+dx+i,y+10,2,10,'#2c2733');rect(x+dx+6,y+14,2,2,'#a9a4b1')}
 rect(x+7,y+6,20,2,frame);for(let i=0;i<9;i++){rect(x+8+i,y+7+i,2,1,frame);rect(x+26-i,y+7+i,2,1,frame)}
 rect(x+5,y+1,8,2,'#3b2a28');rect(x+9,y+3,1,4,frame);rect(x+26,y,2,14,'#8f8a98');rect(x+22,y-1,6,2,'#3b2a28');
}

function studio(day){
 for(let x=0;x<W;x+=8){rect(x,0,8,84,x%16?'#8e2f36':'#a83c3d');rect(x+6,0,2,84,'#6d2430')}
 rect(0,40,W,3,'#e2a94c');for(let x=0;x<W;x+=8)rect(x+2,43,4,3,'#c98b39');
 courses(84,40,12,'#4a2f35',day?['#a3714d','#99684a','#ad7a52']:['#7a4a42','#73463f','#815046']);
 shadow(18,98,124);rect(16,66,128,32,'#c58b55');rect(16,66,128,2,'#efc07c');for(let x=28;x<144;x+=12)rect(x,68,1,22,'#a16f44');
 rect(16,90,128,8,'#74462f');for(let x=22;x<140;x+=10)rect(x,92,4,3,'#ffdf8c');
 board('#5d2140','#f0b64f');
 // Camera on its tripod, facing the stage.
 shadow(23,160,22);for(const [x,h] of [[26,16],[33,18],[41,16]])rect(x,144,2,h,'#2c2733');
 rect(24,132,20,13,'#33303d');rect(25,133,18,3,'#54505f');rect(31,127,7,5,'#23202b');
 for(const x of [26,36]){rect(x,122,8,8,'#3f3b4a');rect(x+3,125,2,2,'#8a8597')}
 // Tape recorder on a cabinet, with its reels.
 wood(104,142,40,20);for(const x of [108,126]){rect(x+2,143,10,12,'#d8d2c0');rect(x,145,14,8,'#d8d2c0');rect(x+5,147,4,4,'#4a4152')}
 // Director's chair.
 shadow(119,204,20);rect(121,190,2,14,'#d5a867');rect(135,190,2,14,'#d5a867');rect(120,196,18,3,'#305c66');rect(121,184,16,7,'#3d7480');
 posts('#4b2a38','#6b3d47');step('#5d2140');if(!day)dusk();
 for(const x of [30,130]){rect(x-5,48,10,7,'#24202b');rect(x-3,55,6,2,'#fff4c4');glow(x,72,34,'#ffe39a66')}
}
function kebun(day){
 sky(day);
 for(let i=0;i<W;i+=4){const h=10+Math.round(Math.sin(i*.05)*5+Math.sin(i*.13)*2);rect(i,48-h,4,h,day?'#6fa384':'#1f4148')}
 for(const x of [4,20,132,148]){rect(x+4,34,3,16,'#5d4433');rect(x-2,24,15,12,day?'#3f7d55':'#1f4c44');rect(x,21,11,4,day?'#5b9a5f':'#2b5d4b')}
 speckle(day?'#86b564':'#3d6a4c',day?['#9cc673','#6f9f55','#b7d583','#79a95b']:['#4b7b56','#325a45','#5a8a5f','#38634a']);
 for(const y of [98,144]){
  rect(34,y,46,18,'#5b3d2c');rect(34,y,46,2,'#7d573b');rect(36,y+8,42,1,'#4a3126');
  for(let i=0;i<5;i++)for(const dy of [2,10]){rect(37+i*9,y+dy,6,4,'#3e7d45');rect(38+i*9,y+dy-2,4,3,'#7fbb58');if(dy===10&&y===144)rect(39+i*9,y+dy+1,2,2,'#e0533c')}
 }
 // Padang markings, camp tent and flagpole.
 for(let x=8;x<152;x+=2)rect(x,186,2,1,'#f2f1d3aa');
 rect(8,186,1,42,'#f2f1d3aa');rect(151,186,1,42,'#f2f1d3aa');
 shadow(98,86,48);for(let i=0;i<20;i++)rect(121-i,62+i,i*2+2,1,i%5?'#7e8e4e':'#94a45c');rect(101,82,42,4,'#5d6b3b');for(let i=0;i<13;i++)rect(121-(i>>1),73+i,(i>>1)*2+2,1,'#2f3426');
 rect(95,54,2,40,'#ece0bd');rect(93,93,6,2,'#6b5a43');
 rect(112,170,36,2,'#fdf7e2');for(const x of [112,146])rect(x,170,2,20,'#fdf7e2');for(let x=116;x<146;x+=4)rect(x,172,1,15,'#ffffff55');for(let y=175;y<187;y+=4)rect(114,y,32,1,'#ffffff55');
 rect(82,210,5,5,'#fbf6e6');rect(84,212,2,2,'#39313c');shadow(82,215,6,1);
 board('#2f6a45','#f1cf6a');
 for(const x of [0,96]){for(let i=2;i<62;i+=10)rect(x+i,228,4,13,'#a87446');rect(x,231,64,2,'#d39a5d');rect(x,236,64,2,'#d39a5d')}
 rect(64,232,32,9,'#c9a877');rect(66,236,28,2,'#b08e62');
 if(!day)dusk();
}
function tapak(day){
 sky(day);
 for(let i=0;i<W;i+=4){const h=8+Math.round(Math.abs(Math.sin(i*.04))*12);rect(i,48-h,4,h,day?'#c9a27a':'#4a3f52')}
 speckle(day?'#c98f5e':'#7d5146',day?['#dba673','#b47a4c','#e8bd8a','#a96f47']:['#8e5f4f','#6c443e','#a06d56','#633d39']);
 // Timber headframe over the shaft.
 rect(21,84,30,14,'#5a4236');rect(23,86,26,12,'#241d26');
 for(const x of [22,47])rect(x,52,3,44,'#8a5a37');for(let i=0;i<22;i++){rect(25+i,56+i,2,1,'#6f4529');rect(46-i,56+i,2,1,'#6f4529')}
 rect(18,50,36,4,'#b07845');rect(18,50,36,1,'#dca568');rect(32,45,8,8,'#4c4650');rect(34,47,4,4,'#8d8794');rect(35,54,1,34,'#e1c999');
 // Forge, chimney and anvil.
 shadow(108,92,42,5);rect(110,58,36,36,'#7a4038');for(let y=60;y<92;y+=5)for(let x=110+(y%2?0:4);x<142;x+=9)rect(x,y,Math.min(8,146-x),4,'#96523f');
 rect(136,36,9,26,'#5f3431');rect(136,36,9,2,'#96523f');rect(116,70,20,22,'#2a1a1f');rect(118,80,16,10,'#e0662b');rect(121,83,10,7,'#ffc45a');
 shadow(82,113,18);rect(86,108,10,7,'#5a3b2b');rect(82,101,18,5,'#5c6470');rect(84,100,18,2,'#a2aab4');rect(87,106,8,3,'#474e59');
 // Bricks, ore and a barrow.
 shadow(114,162,39);for(let j=0;j<4;j++)for(let i=0;i<5;i++){rect(116+i*7,142+j*5,6,4,(i+j)%2?'#b5533a':'#c9674a');rect(116+i*7,145+j*5,6,1,'#8a3b2e')}
 shadow(14,168,44,2);for(let i=0;i<9;i++)rect(16+i*2,166-i*2,40-i*4,2,['#5e5462','#786d7a','#4d4552'][i%3]);for(let i=0;i<9;i++)rect(24+i*13%24,154+i*5%11,2,2,'#cfe0df');
 rect(72,170,22,8,'#486b79');rect(74,168,18,3,'#8a5a37');rect(92,171,10,2,'#6f4529');rect(72,178,6,6,'#2c2733');rect(74,180,2,2,'#9a94a5');rect(90,178,2,6,'#6f4529');
 board('#8a4a22','#f3c25c');
 for(const x of [0,100]){for(let i=0;i<60;i+=10)rect(x+i,231,10,6,i%20?'#f0c04c':'#33272c');rect(x+4,237,3,6,'#6f4529');rect(x+52,237,3,6,'#6f4529')}
 if(!day){dusk();lamp(72,146,58)}
 glow(126,86,day?22:44,'#ff8a3a77');
}
function pustaka(day){
 rect(0,0,W,48,'#2f5a55');for(let x=0;x<W;x+=16)rect(x,0,1,48,'#264b48');rect(0,42,W,6,'#8b5a38');rect(0,42,W,1,'#dca568');
 courses(48,32,8,'#5c3b30',day?['#cf9a66','#c48f5d','#d6a570']:['#8d5b48','#845444','#96634c']);
 shadow(10,90,84,5);rect(8,46,84,46,'#5d3a29');for(const y of [50,64,78]){rect(10,y,80,12,'#3c2720');books(12,y,19);rect(10,y+12,80,2,'#a86f45')}
 rect(98,54,52,30,'#a56c43');rect(100,56,48,26,'#2c5247');for(const [y,w] of [[61,20],[66,30],[71,14]])rect(104,y,w,1,'#dfe9d8');rect(108,82,12,2,'#efe6d0');
 // One long meeting table, a reading desk and a globe.
 wood(44,124,72,26);for(const [x,y] of [[50,127],[70,131],[92,127]]){rect(x,y,11,8,'#fff6df');rect(x+2,y+2,7,1,'#a49a88');rect(x+2,y+4,5,1,'#a49a88')}cup(84,130);cup(106,133);
 for(const x of [36,124])stool(x,140);
 wood(98,186,46,22);rect(104,189,14,9,'#a03c32');rect(105,189,12,8,'#fff6df');rect(111,189,1,8,'#c9bda4');books(124,184,4);
 shadow(18,196,16);rect(25,186,2,11,'#8b5a38');rect(19,172,14,14,'#4a87a0');rect(21,174,6,5,'#87b56b');rect(27,180,4,4,'#87b56b');for(const x of [17,34])rect(x,178,1,8,'#d9a441');
 board('#1f4a63','#f1cf8a');posts('#6b4531','#8f6043');step('#21554d');
 if(!day)dusk();
 lamp(80,118,day?26:58);
}
function pekan(day){
 // Two shophouses: an open counter on the left, closed shutters on the right.
 for(const [x,wall,trim] of [[0,'#e6b45f','#a8552f'],[80,'#7fb2a5','#2f6a67']]){
  rect(x,4,80,88,wall);rect(x,0,80,6,trim);rect(x,42,80,6,trim);rect(x,42,80,1,'#fff0c2');
  for(let i=0;i<80;i+=8){rect(x+i,48,8,8,i%16?'#c44330':'#ffe2a6');rect(x+i+1,56,6,2,i%16?'#8e3227':'#d9a55f')}
  rect(x,86,80,6,'#5b4640');
 }
 courses(92,24,12,day?'#7c7466':'#3b3a4c',day?['#b0a68f','#a79d87','#b9af98']:['#5b566a','#544f64','#625d70']);
 rect(8,58,64,32,'#4a2f2b');for(const y of [62,72]){for(let i=0;i<7;i++){rect(11+i*8,y,6,7,['#a03c32','#efd9a0','#3f7a63','#d98a34'][(i+y)%4]);rect(12+i*8,y-1,4,2,'#f5ead0')}rect(10,y+7,60,1,'#a86f45')}
 wood(12,82,56,16);rect(20,80,12,7,'#c9d2cc');rect(22,76,8,4,'#7f8d8b');cup(50,82);
 for(let x=90;x<150;x+=20){rect(x,60,16,27,'#235250');for(let y=62;y<85;y+=3)rect(x+1,y,14,1,'#4d8a83')}
 crate(112,96);crate(130,96);crate(121,86);
 shadow(13,152,31,2);for(const [x,y] of [[21,126],[14,136],[28,136]]){rect(x,y+3,14,13,'#b99b66');rect(x+1,y+2,12,12,'#e4cf9e');rect(x+4,y,6,3,'#c7ab74');rect(x+4,y+7,6,3,'#b8483a')}
 bicycle(92,144,'#b8483a');
 board('#a5372a','#ffcf74');
 if(!day){dusk();glow(40,74,40,'#ffb74f77')}
 rect(54,146,2,44,'#30313d');rect(50,189,10,3,'#30313d');rect(49,140,12,8,'#30313d');rect(51,141,8,6,'#ffe9a0');glow(55,146,day?14:52,'#ffc65c88');
 step('#21554d');for(const x of [12,146])palm(x,232);
}
function klinik(day){
 rect(0,0,W,88,day?'#d8e8dc':'#8ba6a4');rect(0,74,W,14,day?'#a9cfc0':'#6f9691');rect(0,74,W,1,'#fdfaf0');
 for(let j=0;j<10;j++)for(let i=0;i<10;i++){rect(i*16,86+j*16,16,16,day?'#b3c7bd':'#5f7279');rect(i*16,86+j*16,15,15,(i+j)%2?(day?'#cfe2d8':'#76898f'):(day?'#eef0e2':'#8d9aa0'))}
 rect(0,86,W,3,'#5f8f84');
 // Medicine cabinet, eye chart and window.
 rect(12,48,44,42,'#8fa9a4');rect(13,49,42,39,'#f6f3e6');for(const y of [53,66]){rect(15,y,38,11,'#c4dcd6');for(let i=0;i<6;i++){rect(17+i*6,y+4,4,7,['#8b4a2f','#4f8a6d','#d9a441','#5b7fa6'][(i+y)%4]);rect(18+i*6,y+2,2,2,'#f6f3e6')}}for(const x of [15,35])rect(x,79,18,8,'#dfe3d6');for(const x of [30,36])rect(x,82,2,2,'#6d8a84');
 rect(70,48,20,28,'#fffdf2');rect(70,48,20,1,'#9db3ac');for(const [y,w,k] of [[52,6,6],[59,10,4],[65,12,3],[70,14,2]])for(let i=0;i+k<=w+1;i+=k+1)rect(80-w/2+i,y,k,k>3?4:2,'#39313c');
 rect(106,48,42,24,'#fdfaf0');rect(108,50,38,20,day?'#9fd0d8':'#2c4160');rect(126,50,2,20,'#fdfaf0');rect(108,59,38,1,'#fdfaf0');
 // Examination bed.
 shadow(16,164,38);for(const x of [16,50])rect(x,126,2,40,'#7f938f');rect(16,128,36,14,'#ffffff');rect(22,130,24,7,'#cfe2d8');rect(16,142,36,18,'#7fb2a5');rect(16,142,36,2,'#a9cfc0');rect(16,160,36,4,'#d8dccf');
 // Lab bench with a microscope and flasks.
 shadow(104,151,46);rect(102,126,46,26,'#5f8f84');rect(102,126,46,18,'#eceadb');rect(102,126,46,1,'#ffffff');for(let i=0;i<3;i++)rect(105+i*15,146,11,5,'#7fb2a5');
 rect(108,124,3,12,'#39313c');rect(110,122,7,3,'#39313c');rect(114,125,4,6,'#565063');rect(106,136,12,3,'#39313c');
 for(const [x,k] of [[124,'#d98a34'],[134,'#4f8a6d']]){rect(x+2,124,3,5,'#d6ebe8');rect(x,129,7,8,'#d6ebe8');rect(x+1,132,5,4,k)}
 board('#2f7a68','#f6f3e6');for(const x of [14,137]){rect(x+3,16,3,9,'#fdfaf0');rect(x,19,9,3,'#fdfaf0')}
 posts('#8fb5a9','#c9ddd2');step('#2f7a68');
 if(!day)dusk();
 lamp(80,112,day?22:62);
 for(const x of [20,142])palm(x,226);
}

// Five-foot way paving, in the same half-offset courses all over the block so that the strips join up.
function paving(x,y,w,h,day){
 const [line,...shades]=day?['#97886d','#bfae90','#b6a586','#c7b799']:['#37313f','#575060','#514a5a','#5d5565'];
 rect(x,y,w,h,line);
 for(let top=y;top<y+h;top+=8)for(let i=0,left=x-(top/8%2)*8;left<x+w;left+=16,i++){
  const from=Math.max(x,left),to=Math.min(x+w,left+15);
  rect(from,top,to-from,7,shades[(left*7+top*3>>3)%3]);
  if((left*5+top*11>>3)%9===0)rect(from+2,top+3,Math.min(5,to-from-2),1,line);
 }
}
// The black and white kerb seen along KL roads.
function kerb(x,y,w,h,day){
 const across=w>h,size=across?w:h;
 for(let i=0;i<size;i+=8){const k=i%16?(day?'#3d3843':'#1f1b28'):(day?'#f2ead6':'#a59dac'),n=Math.min(8,size-i);across?rect(x+i,y,n,h,k):rect(x,y+i,w,n,k)}
}
function tree(x,y,day){
 rect(x-22,y-1,46,7,'#1f182844');rect(x-9,y-3,19,8,'#7d6a58');rect(x-9,y-3,19,2,'#b09a80');
 rect(x-3,y-20,7,20,'#6b4a35');rect(x-3,y-20,2,20,'#8a6244');
 const leaf=day?['#3c7a4b','#559a55','#7cba62']:['#1f4a40','#2c6149','#3f7a52'];
 for(const [dx,dy,w,h] of [[-24,-38,48,20],[-18,-46,36,32],[-10,-51,22,40]])rect(x+dx,y+dy,w,h,leaf[0]);
 for(const [dx,dy,w,h] of [[-21,-38,20,9],[-12,-47,22,12],[4,-36,17,9]])rect(x+dx,y+dy,w,h,leaf[1]);
 for(let i=0;i<16;i++)rect(x-20+i*17%38,y-46+i*11%28,3,2,leaf[2]);
}
function streetlight(x,y,day){
 rect(x-4,y-1,10,4,'#1f182855');rect(x-3,y-3,7,4,'#2b2a38');rect(x-1,y-48,3,46,'#3d3f50');rect(x-1,y-48,1,46,'#6f7285');
 rect(x-6,y-50,13,3,'#2b2a38');rect(x-5,y-47,11,5,day?'#efe6cf':'#ffeb9a');
 if(!day){glow(x,y-42,30,'#ffd27a77');glow(x,y-2,46,'#ffbe5c66')}
}
function motorbike(x,y,body){
 shadow(x-1,y+15,36,2);
 for(const dx of [0,24]){rect(x+dx+2,y+6,6,10,'#231f2b');rect(x+dx,y+8,10,6,'#231f2b');rect(x+dx+4,y+10,2,2,'#b9b4c2')}
 rect(x+8,y+8,17,4,'#4a4654');rect(x+5,y+3,14,6,body);rect(x+5,y+3,14,1,'#ffffff55');rect(x+4,y,13,3,'#2c2733');
 rect(x+22,y-1,5,10,body);rect(x+25,y+6,7,2,body);rect(x+21,y-5,2,6,'#8f8a98');rect(x+18,y-5,6,2,'#2c2733');rect(x+27,y,2,3,'#ffe9a0');
}
function streets(day){
 for(const [x,y,w,h] of open)paving(x*16,y*16,w*16,h*16,day);
 const shade='#1f182844';
 for(const row of [0,17,34]){
  const y=row*16;
  for(const {x,y:top,cols} of Object.values(lots))if(top===row)rect(x*16,y+240,cols*16,4,shade);
  if(row!==17)for(const x of [160,352])for(const dx of [0,29])rect(x+dx,y,3,240,shade);
 }
 for(const {x,y,cols} of Object.values(lots))if(y)kerb(x*16,y*16-3,cols*16,3,day);
 kerb(0,813,544,3,day);
 for(const x of [160,352])for(const y of [96,640]){rect(x+9,y,14,9,'#2f2b38');for(let i=0;i<4;i++)rect(x+11+i*3,y+2,1,5,'#77717f')}
 for(const x of [125,416])rect(x,272,3,240,shade);

 // Motorbike bay on the left of the mamak.
 rect(12,348,84,106,day?'#77737a':'#34303f');
 for(let i=0;i<70;i++)rect(14+i*37%79,350+i*23%102,2,1,day?['#87838a','#6a666e'][i%2]:['#403b4c','#2b2735'][i%2]);
 for(const y of [354,386,418,450])rect(16,y,64,1,day?'#f4eedd':'#b5adbd');
 kerb(12,345,84,3,day);kerb(12,454,84,3,day);kerb(96,345,3,112,day);
 motorbike(30,365,'#b8483a');motorbike(26,397,'#3f7fa0');motorbike(32,429,'#4f8a5d');
 tree(40,322,day);streetlight(110,326,day);

 // Tables under a tree on the right.
 tree(500,322,day);streetlight(434,326,day);
 for(const [x,y,cloth] of [[486,376,'#c8463a'],[450,440,'#3f7f8c']]){
  shadow(x-20,y+12,42,4);for(const dx of [-24,24])stool(x+dx,y+6);
  rect(x-15,y+9,3,8,'#4a4654');rect(x+13,y+9,3,8,'#4a4654');rect(x-17,y-6,35,16,'#8f8578');rect(x-17,y-6,35,14,'#f3ead2');
  for(let i=0;i<35;i+=6)rect(x-17+i,y-6,3,14,cloth);rect(x-17,y-6,35,1,'#ffffff88');cup(x-9,y-2);plate(x+7,y-1);
 }
 rect(516,412,16,26,'#8a2a22');rect(517,413,14,22,'#cf4636');rect(517,411,14,3,'#e8705a');rect(519,418,10,2,'#2b1a1f');rect(519,423,10,6,'#fff1c2');shadow(514,438,20,2);
 bicycle(486,468,'#3f7fa0');
}

// Small moving touches over the still background. `n` counts up about eight times a second and stays 0 for reduced motion.
const reel=[[2,2],[8,2],[8,8],[2,8]];
const touches={
 studio(n){
  if(n%12<6)rect(41,138,2,2,'#ff5a3c');
  const [x,y]=reel[(n>>1)%4];for(const left of [108,126])rect(left+x,142+y,3,2,'#6d6676');
 },
 kebun(n){
  for(let i=0;i<14;i++)rect(97+i,55+Math.round(Math.sin(i*.6-n*.5)),1,8,i<7?'#d8432f':'#f3c64e');
  for(const [color,x,y] of [['#fff2b0',58,122],['#ffb0a0',30,176]]){
   const a=n*.09+x,bx=Math.round(x+Math.sin(a)*22),by=Math.round(y+Math.cos(a*1.7)*7),wing=n%4<2?2:1;
   rect(bx,by,1,2,'#39313c');rect(bx-wing,by-1,wing,2,color);rect(bx+1,by-1,wing,2,color);
  }
 },
 tapak(n){
  for(let i=0;i<4;i++)rect(120+i*3,83-(n*2+i*5)%7,2,3,i%2?'#ffd876':'#ff8b3c');
 },
 mamak(n){
  for(let i=0;i<34;i++){const x=i*31%288;if(x<39||x>248)rect(x,10+(i*3+n*3)%21,1,3,'#d6ffff6b')}
  for(let i=0;i<7;i++)rect(93+Math.round(Math.sin(n*.6+i)),44-i,2,1,'#fff4d577');
  rect(143,51,2,11,'#493c2b');rect(140,61,7,3,'#8b683e');
  if(n%2===0){rect(130,62,26,2,'#a88554');rect(143,57,2,13,'#b49360')}else for(let i=-7;i<=7;i++){rect(144+i,63+i,2,1,'#b49360');rect(143-i,63+i,2,1,'#9a794d')}
 },
 pustaka(n){for(let i=0;i<6;i++)rect(Math.round(60+i*8+Math.sin(n*.03+i)*5),Math.round(124+(i*13+n*.2)%20),1,1,'#fff3c0')},
 pekan(n){
  const cat='#2f2a35',up=n%16<8?2:0;
  rect(70,212,12,6,cat);rect(80,207,7,7,cat);for(const x of [80,85])rect(x,205,2,2,cat);for(const x of [82,85])rect(x,209,1,1,'#ffe185');for(const x of [71,79])rect(x,218,2,2,cat);rect(68,210-up,2,4+up,cat);
 },
 klinik(n){for(let i=0;i<3;i++){const h=(n+i*6)%18;rect(126+(i+(h>>2))%3,122-h,2,2,'#5f8f8466')}},
};

// Floor plans in 16px tiles, in one grid for the whole block. In a lot's own tiles, `solid` boxes are [x,y,w,h], `spots` are where people stand,
// and `door` is the first and last tile of its opening onto the street, which is always 14 rows down.
const COLS=34, ROWS=51, Depth=15;
const lot=(x,y,cols,door,paint,touch,solid,spots)=>({
 x,y,cols,paint,touch,
 door:[x+door[0],y+Depth-1],
 spots:spots.map(([a,b])=>[x+a,y+b]),
 floor:(a,b)=>(b===Depth-1?a>=door[0]&&a<=door[1]:a>=1&&a<=cols-2&&b>=5)&&!within(solid,a,b),
});
const within=(boxes,x,y)=>boxes.some(([a,b,w,h])=>x>=a&&x<a+w&&y>=b&&y<b+h);
const mini=(x,y,...rest)=>lot(x,y,10,[4,5],...rest);
const lots={
 studio:mini(0,0,studio,touches.studio,[[1,8,2,2],[6,9,3,1],[7,12,2,1]],[[4,5],[7,5],[1,5],[4,8],[1,12],[4,12],[7,11],[8,8]]),
 kebun:mini(12,0,kebun,touches.kebun,[[2,6,3,1],[2,9,3,1],[7,11,2,1]],[[3,8],[1,6],[6,7],[3,11],[8,9],[1,13],[5,13],[8,13]]),
 tapak:mini(24,0,tapak,touches.tapak,[[1,5,2,1],[7,5,2,1],[5,6,1,1],[7,9,2,1],[1,9,3,2],[4,10,2,1]],[[7,6],[1,7],[4,6],[4,9],[1,12],[4,12],[7,13],[8,10]]),
 mamak:lot(8,17,18,[7,10],mamak,touches.mamak,[[3,7,3,2],[12,7,3,2],[12,11,3,2]],[[6,8],[2,8],[11,8],[15,8],[11,12],[15,12],[6,11],[8,6],[8,11]]),
 pustaka:mini(0,34,pustaka,touches.pustaka,[[3,8,4,1],[6,11,3,2],[1,11,1,1]],[[2,6],[5,6],[8,6],[1,9],[4,10],[7,8],[5,13],[2,12],[8,10],[8,13],[1,7]]),
 pekan:mini(12,34,pekan,touches.pekan,[[1,5,3,1],[7,6,2,1],[1,8,2,2],[6,9,2,2],[3,9,1,3]],[[2,7],[5,6],[7,8],[4,9],[1,10],[8,12],[5,12],[2,13]]),
 klinik:mini(24,34,klinik,touches.klinik,[[1,8,2,2],[6,8,3,1]],[[2,6],[5,6],[8,6],[4,9],[7,9],[2,12],[5,12],[8,12]]),
};
const counters=[[5,5],[9,5],[14,5]].map(([x,y])=>[lots.mamak.x+x,lots.mamak.y+y]);
// Paved ground outside the lots, and what stands on it.
const open=[[0,15,34,2],[0,32,34,2],[0,49,34,2],[10,0,2,15],[22,0,2,15],[10,34,2,15],[22,34,2,15],[0,17,8,15],[26,17,8,15]];
const furniture=[[1,17,3,4],[6,18,1,3],[1,23,4,1],[1,25,4,1],[1,27,4,1],[29,17,4,4],[27,18,1,3],[28,23,5,1],[26,27,4,1],[32,26,2,2],[30,29,3,2]];
const lotAt=(x,y)=>Object.keys(lots).find(id=>{const l=lots[id];return x>=l.x&&x<l.x+l.cols&&y>=l.y&&y<l.y+Depth});
const outside=(x,y)=>x<0||x>=COLS||y<0||y>=ROWS;
function walkable(x,y){
 const id=lotAt(x,y);
 return id?lots[id].floor(x-lots[id].x,y-lots[id].y):within(open,x,y)&&!within(furniture,x,y);
}
const floor=[],exits=[];
for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++)if(walkable(x,y)){
 floor.push([x,y]);
 if(y===0)exits.push([x,-1]);
 if(x===0)exits.push([-1,y]);
 if(x===COLS-1)exits.push([COLS,y]);
}
const ways=new Set([...floor,...exits].map(String));
const around=(x,y)=>[[x+1,y],[x-1,y],[x,y+1],[x,y-1]].filter(p=>ways.has(String(p)));
// The tiles to step on from `start` to the nearest of `goals`, turning as seldom as a shortest path allows.
function route(start,goals){
 const left=new Map(goals.map(g=>[String(g),0]));
 for(const queue=goals.slice();queue.length&&!left.has(String(start));){
  const p=queue.shift();
  for(const n of around(...p))if(!left.has(String(n))){left.set(String(n),left.get(String(p))+1);queue.push(n)}
 }
 const path=[];
 for(let at=start,ahead=null,steps=left.get(String(start));steps>0;steps--){
  const next=around(...at).filter(n=>left.get(String(n))===steps-1);
  const pick=next.find(([x,y])=>ahead&&x-at[0]===ahead[0]&&y-at[1]===ahead[1])||next[0];
  ahead=[pick[0]-at[0],pick[1]-at[1]];at=pick;path.push(at);
 }
 return path;
}
const nearestFloor=(x,y)=>floor.reduce((best,p)=>Math.hypot(p[0]-x,p[1]-y)<Math.hypot(best[0]-x,best[1]-y)?p:best);

const inLot=(l,draw)=>{c.save();c.translate(l.x*16,l.y*16);draw();c.restore()};
function backdrop(night){
 streets(!night);
 for(const l of Object.values(lots))inLot(l,()=>{c.beginPath();c.rect(0,0,l.cols*16,(Depth+1)*16);c.clip();l.paint(!night)});
}
const wet=floor.filter(([x,y])=>!lotAt(x,y));
function animate(n,night){
 for(let i=0;i<48;i++){
  const age=(n+i)%4,[tx,ty]=wet[(i*97+((n+i)>>2)*61)%wet.length],x=tx*16+i*7%15,y=ty*16+i*5%12;
  if(age<3)rect(x,y-9+age*4,1,4,night?'#b9d3ea77':'#ffffff8c');else rect(x-1,y+3,3,1,night?'#cfdcec66':'#ffffff77');
 }
 for(const l of Object.values(lots))inLot(l,()=>l.touch(n));
}
Object.assign(exports,{on,rect,drawGuest,COLS,ROWS,Depth,lots,counters,exits,lotAt,outside,walkable,route,nearestFloor,backdrop,animate});
})(typeof module==='undefined'?(globalThis.MamakArt={}):module.exports);
