'use strict';
// Forty-one people to meet around the city, each at a place that suits them. Children always stand beside a grown-up and well away from the road.
// [who, place, kid?, lines]. What they say about places comes from the place notes in the guide.
const MEET=[
 ['jeanclaude','Kigali Heights',0,['Muraho! I’m Jean-Claude. I build apps, mostly from a café table.','The dome across the square is the Convention Centre. At night the whole thing lights up.']],
 ['david','Inema Arts Center',0,['David. I design posters and things people walk past without knowing it was me.','Two brothers who paint opened this place in 2012. Up to ten artists work here, and you can watch them.']],
 ['eric','Kigali City Tower',0,['Good morning. Eric. I have a meeting on a high floor in four minutes.','Take the lift to the top while you’re here. From up there you finally understand why they say a thousand hills.']],
 ['faustin','Nyabugogo Bus Park',0,['I’m Faustin. I grow coffee up in the hills, and I come down on the first bus.','Travelling onward? Buy your ticket at the company’s office, and keep your bag in front of you.']],
 ['alphonse','Hôtel des Mille Collines',0,['Alphonse. Sit, sit. At my age every walk needs a good reason to stop.','In 1994 more than a thousand people found refuge in this hotel. It’s a working hotel today. Both things are true, and we carry both.']],
 ['keza','Imbuga City Walk',0,['Hey, I’m Keza! No cars here at all. 520 metres where the street belongs to your feet.','Look for the benches in the evening. That’s when everybody comes out.']],
 ['ineza','Kigali Convention Centre',0,['Ineza. The jacket? Navy suit, kitenge lapels. My tailor thought I was joking.','The dome echoes a hut in the old King’s Palace. Modern on the outside, and very old as an idea.']],
 ['ganza','Kivu Noir',0,['I’m Ganza, I paint. Today I mostly drink coffee and look at the trees.','If you buy fabric at the market, touch it first. Good cloth feels heavy.']],
 ['umutoni','RDB, present office',0,['Umutoni, pleased to meet you. Excuse the coat, my office is cold.','Saint-Michel, the cathedral, is right across the street. Look up at the long red roof.']],
 ['mukamana','Nyandungu Eco-Park',1,['Muraho neza! I’m Mukamana. I walk here every morning, and the little ones keep me quick.','Nearly 200 kinds of birds live in this park. Come early and bring water.']],
 ['shema','Nyandungu Eco-Park',2,['I’m Shema! I have a magnifying glass. Do you want to see an ant? It’s HUGE.']],
 ['inezakid','Nyandungu Eco-Park',2,['Hi! I’m Ineza, but the small one. There’s a big Ineza in town too.','I’m counting birds. I’m at eleven. Shema keeps scaring them.']],
 ['kevin','Kigali Universe',0,['Yo, Kevin. Skating downhill in Kigali is easy. It’s the way back up…','Up here there’s mini football, bowling and music. It’s better after dark.']],
 ['eriks','Amahoro Stadium',0,['Eric. Training starts in ten minutes, so I can only talk while I stretch.','Amahoro means peace. 45,000 seats, and on a big night you hear it from very far away.']],
 ['aline','Kimironko Market',0,['Aline! See the collar? I found the fabric in there and a tailor did it the same afternoon.','It’s the biggest and busiest market in town. Bring small notes, and ask before you take a photo of someone.']],
 ['sandra','Club Rafiki',0,['Sandra. I’m not here for basketball, I’m here for the music between the games.','Want to play? Ask at the gate. They’re friendly.']],
 ['fabrice','Kandt House Museum',0,['Hello, I’m Fabrice. We’re here for a history project and I’ve filled half my notebook.','This was the house of Richard Kandt. Inside you see how people lived before and during the colonial time.']],
 ['kezakid','Imbuga City Walk',2,['I’m Keza! My shirt has a crane on it. They dance, you know. I can show you.']],
 ['gisa','Imbuga City Walk',2,['Gisa. This jacket is the best jacket in Kigali. Everybody says so. I said so.']],
 ['manzi','Kigali Pelé Stadium',2,['Manzi! Number one player in my street. The ball stays with me, sorry.','League matches here are LOUD. You should come.']],
 ['aisha','Kigali Pelé Stadium',1,['Hi, I’m Aisha! I’m visiting, and Manzi has already beaten me twice at football.','This ground was renamed after Pelé in 2023. The neighbourhood is right around it, and I love that.']],
 ['marcus','Mount Kigali',0,['Marcus. I came up for the view, and stayed because my legs said so.','1,856 metres up here. You see the whole city from the edge of the forest.']],
 ['liam','Question Coffee',0,['Liam! I play guitar, but this week I’m only learning coffee.','They have classes here that show how it’s brewed. I burned my first cup. Second one was all right.']],
 ['kenji','BK Arena',0,['Hello, Kenji. I take photos of buildings, and this one keeps changing with the light.','10,000 seats, opened in 2019. Zaria Court next door is good for meeting before a game.']],
 ['mateo','Gikondo Wetland Park',0,['Mateo. I restore land for a living, so for me this is a holiday and also work.','There were factories and warehouses here once. Now it’s ponds and paths. Look at it!']],
 ['arthur','Parliament and Campaign Against Genocide Museum',0,['Arthur. I taught history for thirty years, and I still take notes.','The museum is in the same building as Parliament. Give it time, and go in quietly.']],
 ['chloe','Kimironko Market',0,['Chloe. I weave baskets at home. Then I came here and saw how it’s really done.','I asked the lady before I took a photo. She said yes, and then she fixed my hair.']],
 ['maya','Kigali Conference and Exhibition Village',0,['Maya. Bass, sometimes drums. Somebody told me there’s a concert tonight.','People still call it Camp Kigali. If you tell a moto driver that, he knows.']],
 ['sofia','Kigali Marriott Hotel',0,['Hi, I’m Sofia. One free afternoon between two meetings. What would you do?','I’ll walk. Everybody told me walking here is easy, apart from the hills. Nobody lied about the hills.']],
 ['helen','Kigali Golf Course',0,['Helen. I don’t play golf. I come for the lake road beside it.','There’s a walking track by the lake. Flat! In Kigali!']],
 ['jordan','CHIC Complex',0,['Jordan. Kevin said meet at CHIC. This is CHIC. No Kevin.','It’s full of tiny shops. I went in for laces and came out with a speaker.']],
 ['hana','KIGALI sign',0,['I’m Hana! Can you see the frog? He wants to be in the photo too.','Everybody takes this photo. I took it eleven times.']],
 ['leo','Zaria Court',0,['Leo. Best courts I’ve played on, and the food is five steps away.','It opened in 2025, between the arena and the Remera road.']],
 ['zoe','Kimihurura café streets',0,['Zoe. I’m writing a song and it’s going badly. Good coffee, though.','Park once and walk. The places sit really close together on this hill.']],
 ['tariq','Union Trade Centre',0,['Hello, Tariq. My dad is “just quickly” buying something. That was an hour ago.','If you wait too, the car-free street starts close by.']],
 ['nia','Kigali Heights',2,['I’m Nia! I drew the dome. Mine has more colours.']],
 ['kai','Kigali Heights',2,['Kai! Do you know dinosaurs? Nobody here knows dinosaurs. I’m teaching them.']],
 ['lily','Nyandungu Eco-Park',2,['I’m Lily. I catch butterflies, and then I say hello, and then I let them go.']],
 ['lucas','Kigali Pelé Stadium',2,['Lucas. We’re playing two against one. I’m the one.']],
 ['emma','Kandt House Museum',2,['Emma. I’m reading every sign. Every single one. Fabrice said I don’t have to.']],
 ['elias','Kandt House Museum',2,['We already saw everything! Can we get ice cream now? Hello, by the way.']]];
function initMeet(){const ok=(x,z,far)=>{if(solidTop(x,z)>-1e8||pushOut(x,z,.7)[2])return 0;const t=roadAt(x,z);if(t==1||t==2||t==5)return 0;const n=nearestRoad(x,z);if(!n.e)return 1;const l=Math.abs(n.d)-halfW(n.e);if(l<far&&!n.e.ped||l>70)return 0;if((C.lots||[]).concat(C.park||[]).some(p=>inPoly(p,x,z))||(WORLD.parked||[]).some(p=>Math.hypot(p[0]-x,p[1]-z)<4))return 0;return!DOORS.some(d=>Math.hypot(d.x-x,d.z-z)<1.7)&&!(WORLD.eat||[]).some(u=>Math.hypot(u[0]-x,u[1]-z)<1.9)},L=[];
  const kids=new Set(MEET.filter(m=>m[2]==2).map(m=>m[1])),at0={};
  for(const pass of[0,1])for(const[k,pl,kd,T]of MEET){if((kd==2)!=!!pass)continue;const s=SPOTS.find(q=>q.n==pl);if(!s)continue;let b=null;const c=kd==2&&at0[pl]?[at0[pl].x,at0[pl].z]:[s.sx!==undefined&&!kd?s.sx:s.x,s.sz!==undefined&&!kd?s.sz:s.z],far=kids.has(pl)?6:1;
      for(let r=kd==2?1.5:3;r<(kd==2?7:95)&&!b;r+=kd==2?.5:1.5)for(let i=0,h=CAST[k][0].length*1.7;i<20;i++){const a=h+i*.31416,x=c[0]+Math.sin(a)*r,z=c[1]+Math.cos(a)*r;if(ok(x,z,far)&&Math.abs(H(x+1,z)-H(x-1,z))<.9&&(!kids.has(pl)||kd==2||[0,2,4].every(q=>ok(x+Math.sin(q)*2.4,z+Math.cos(q)*2.4,far)))){b=[x,z];break}}
      if(!b){L.push(k);continue}const n=nearestRoad(b[0],b[1]),g=at0[pl],a=kd==2&&g?Math.atan2(g.x-b[0],g.z-b[1]):n.e?Math.atan2(n.x-b[0],n.z-b[1]):0,d={id:'folk',n:CAST[k][0],f:{n:CAST[k][0],k,id:'c-'+k,L:T.map(t=>[CAST[k][0],t,k])},x:b[0],z:b[1],a,place:pl,label:'Talk to '+CAST[k][0],run:meet};if(kd!=2&&!at0[pl])at0[pl]=d;DOORS.push(d)}
  if(L.length)console.log('no room for',L.join())}
const FOLKN=()=>DOORS.filter(d=>d.id=='folk'&&d.f.k!=save.who),metId=d=>d.f.id||d.f.n;
