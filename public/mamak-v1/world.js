/* Streetgram's fictional Kuala Lumpur daily routine model, adapted for the private venue. */
(function(exports){
const DAY=1440, KL=480;
const In='Di mamak', Home='Di rumah', OT='Masih OT', Travel='Dalam perjalanan', Work='Sedang bekerja', Walk=12;
const FNV=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
const minuteAt=ms=>Math.floor(ms/60000);
const civilMinute=t=>((t+KL)%DAY+DAY)%DAY;
const civilDay=t=>Math.floor((t+KL)/DAY);
const wall=(t,h,m)=>civilDay(t)*DAY-KL+h*60+m;
const format=t=>[Math.floor(civilMinute(t)/60),civilMinute(t)%60].map(x=>String(x).padStart(2,'0')).join(':');
const phase=t=>civilMinute(t)>=1080||civilMinute(t)<360?'night':civilMinute(t)<660?'morning':'day';
const Break=/kopi|rehat|lepak/i;
const label=routine=>routine.replace(/^[^\p{L}]+/u,'');
// The row from left to right, and the routine labels that put someone in each lot.
const Scenes=[
 {id:'studio',labels:['Di set','Studio rakaman','Persembahan']},
 {id:'kebun',labels:['Di kebun','Turun padang','Di ladang','Ziarah rumah pekerja','Latihan pagi','Di kem','Latih rekrut','Sukan petang']},
 {id:'tapak',labels:['Di lombong','Tapak binaan','Di kongsi','Di bengkel','Ajar perantis','Lawat lombong','Lawat kilang']},
 {id:'mamak',labels:[]},
 {id:'pustaka',labels:['Mesyuarat','Mesyuarat koperasi','Mesyuarat perancangan','Mesyuarat wad','Semak buku akaun','Perpustakaan','Di perpustakaan','Membaca','Menulis','Mengajar bahasa']},
 {id:'pekan',labels:['Di kedai','Kira stok','Ziarah rumah','Jalan pagi','Jalan-jalan di bandar']},
 {id:'klinik',labels:['Di klinik','Makmal']},
];
const row=Scenes.map(s=>s.id), middle=row.indexOf('mamak');
const places=new Map(Scenes.flatMap(s=>s.labels.map(l=>[l,s.id])));
const placeOf=routine=>places.get(label(routine));
const activity=(actor,t)=>actor.routine.findLast(([h])=>h<=Math.floor(civilMinute(t)/60))||actor.routine[0];
// Breaks and sleep have no lot of their own, so step back through the routine to the last thing that does.
function workplace(actor,t){
 const now=actor.routine.indexOf(activity(actor,t)), size=actor.routine.length;
 for(let i=0;i<size;i++){
  const place=placeOf(actor.routine[(now-i+size)%size][1]);
  if(place)return place;
 }
 return 'pekan';
}
// `way` is how far across the lot a traveller has walked, from 0 on the far side to 1 on the mamak side.
function whereabouts(actor,t,status,arrival){
 if(status===Home)return {scene:null};
 if(status===In)return {scene:'mamak'};
 const scene=workplace(actor,t);
 if(status!==Travel)return {scene};
 const from=row.indexOf(scene), lots=Math.abs(middle-from);
 const walked=(1-(arrival-civilMinute(t))/Walk)*lots, passed=Math.floor(walked);
 return {scene:row[from+Math.sign(middle-from)*passed],way:walked-passed};
}
function plan(cast, t){
 const m=civilMinute(t), day=civilDay(t);
 const order=cast.slice().sort((a,b)=>FNV(a.id+'/mamak/'+day)-FNV(b.id+'/mamak/'+day)||a.id.localeCompare(b.id));
 return order.map((actor,i)=>{
  const [,routine,active]=activity(actor,t);
  let status=active?Work:Home, departure=null, arrival=null;
  if(m>=360&&m<660){
   // A quiet breakfast: first and second on today's rotation, no overflow.
   if(i<2){arrival=448+i*48;departure=519+i*58}
  }else if(m>=660&&m<1080){
   // Existing Streetgram routine determines eligibility for a midday break.
   if(i<5&&Break.test(routine)){
    const [h]=activity(actor,t);arrival=h*60+(i%3)*7;departure=h*60+41+(i%3)*3;
   }
  }else if(m>=1080&&m<1365){
   const guests=Math.max(1,Math.min(7,cast.length-2));
   const arrivalSlots=[1091,1108,1117,1128,1138,1154,1172];
   if(i<guests){
    arrival=arrivalSlots[i];departure=1201+i*11+(FNV(actor.id)%7);
    status=m>=departure?Home:OT;
   }else status=(i%2===0&&m<1244)?OT:Home;
  }else status=Home;
  if(arrival!=null&&m>=arrival&&m<departure)status=In;
  if(arrival!=null&&m>=arrival-Walk&&m<arrival)status=Travel;
  return {id:actor.id,status,routine,arrival,departure,rank:i,...whereabouts(actor,t,status,arrival)};
 });
}
// Hands each person in a lot one of its `count` spots. They drift to another every four minutes, not all at once.
function spots(ids,count,t){
 const taken=new Set();
 return new Map(ids.slice().sort().map(id=>{
  let spot=FNV(id+'/'+Math.floor((t+FNV(id)%4)/4))%count;
  while(taken.has(spot)&&taken.size<count)spot=(spot+1)%count;
  taken.add(spot);return [id,spot];
 }));
}
const topics=[
 ['Teh tarik kurang manis','Teh tarik ni kurang manis, tapi karinya pedas betul.','Baguslah. Kalau terlalu manis, hilang rasa teh.','Kenapa pilih kurang manis?','Saya nak rasa teh dahulu. Roti dengan kari sudah cukup kaya rasanya.'],
 ['Roti terakhir di meja','Tinggal satu roti. Belah dua?','Ya, ambil bahagian garing tu. Saya nak cicah bahagian lembut.','Kenapa roti itu dibelah dua?','Roti dah hampir habis. Kami kongsi apa yang masih panas.'],
 ['Kerusi untuk yang masih OT','Kerusi ni jangan angkat lagi. Ada orang belum sampai.','Baik. Satu gelas kosong pun saya tinggalkan di meja.','Kenapa tinggalkan kerusi kosong?','Ada kawan masih bekerja. Lebih senang dia terus duduk bila sampai.'],
 ['Bunyi kipas dan sudu','Dengar tak, kipas tu berbunyi setiap kali sudu kena gelas?','Kipasnya tak ikut rentak pun. Sudu je yang tak sabar.','Apa yang menarik dengan bunyi di kedai?','Bunyinya bertindih: kipas, sudu, orang bercakap. Susah nak dengar setiap satu kalau terburu-buru.'],
 ['Lampu di hujung jalan','Dari sini nampak lampu kedai satu demi satu menyala.','Cuba tunggu sehingga motosikal lalu. Bayang dia melintas sampai ke meja.','Apa yang kamu perhatikan di jalan?','Cahaya kedai dan bayang dari jalan berubah setiap kali ada orang lalu.'],
 ['Gelas pertama pagi ini','Senang dengar suara orang bila pagi masih sunyi macam ni.','Betul. Nanti bila meja dah penuh, kita kena cakap kuat sikit.','Apa beza suasana pagi?','Kedai masih lengang waktu gelas pertama dihidangkan. Bunyi luar pun lebih jelas.'],
 ['Payung dekat pintu','Ada payung tersandar dari petang. Siapa yang tertinggal?','Letak dekat pintu. Kalau tuannya datang balik, senang dia nampak.','Kenapa letak payung dekat pintu?','Supaya orang yang tertinggal payung boleh nampak bila datang semula.'],
 ['Kat mana selepas ini?','Saya jalan kaki balik lepas habis teh ni.','Kalau ikut lorong sebelah, masih ada kedai yang buka.','Kenapa nak berjalan balik?','Belum mahu terus pulang. Sempat tengok kedai-kedai di jalan sebelum hari berakhir.']
];
function encounter(cast,t,controlled=null){
 const m=civilMinute(t),p=phase(t), day=civilDay(t), span=p==='night'?12:24;
 if(m%span!==0)return null;
 const peers=plan(cast,t).filter(x=>x.status===In&&x.id!==controlled&&x.arrival<m).map(x=>x.id);
 if(peers.length<2)return null;
 const first=(Math.floor(m/span)+FNV(day))%peers.length;
 const next=(first+1+Math.floor(m/(span*2))%(peers.length-1))%peers.length;
 const topicsForPhase=p==='morning'?[5,0,1]:p==='night'?[0,1,2,3,4,6,7]:[0,1,3,6];
 return {id:'mamak/'+t,t,phase:p,people:[peers[first],peers[next]],topic:topicsForPhase[(Math.floor(m/span)+FNV(day+'/cawan'))%topicsForPhase.length]};
}
function collect(cast,existing,start,end,controlled=null){
 const known=new Set(cast.map(x=>x.id));
 const indexed=new Map(existing.filter(e=>Array.isArray(e.people)&&e.people.length===2&&e.people.every(id=>known.has(id))&&topics[e.topic]&&e.t<=end).map(e=>[e.id,e]));
 for(let t=Math.max(start,end-3*DAY);t<=end;t++){
  const e=encounter(cast,t,controlled);if(e)indexed.set(e.id,e);
 }
 return Array.from(indexed.values()).sort((a,b)=>b.t-a.t).slice(0,160);
}
Object.assign(exports,{DAY,In,Home,OT,Travel,Work,minuteAt,civilMinute,civilDay,wall,format,phase,Break,label,Scenes,placeOf,activity,plan,spots,topics,encounter,collect,FNV});
})(typeof module==='undefined'?(globalThis.Mamak={}):module.exports);
