import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const canvas=document.querySelector('#world');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
const scene=new THREE.Scene();scene.background=new THREE.Color('#a9c5b9');scene.fog=new THREE.FogExp2('#a9c5b9',.009);
const camera=new THREE.PerspectiveCamera(54,innerWidth/innerHeight,.1,220);
const hemi=new THREE.HemisphereLight('#d5e9d8','#344e3d',2);scene.add(hemi);
const sun=new THREE.DirectionalLight('#fff0cb',3);sun.position.set(-25,38,12);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-55;sun.shadow.camera.right=55;sun.shadow.camera.top=55;sun.shadow.camera.bottom=-55;scene.add(sun);
const fill=new THREE.DirectionalLight('#a5d6e5',.7);fill.position.set(25,15,-30);scene.add(fill);

const mat=(color,roughness=.85)=>new THREE.MeshStandardMaterial({color,roughness});
const world={player:null,creatures:[],resources:[],buildings:[],started:false,paused:true,clock:0,day:1,time:8.4,nearby:null,selectedCreature:null,buildMode:false};
const player={pos:new THREE.Vector3(0,0,7),jumpY:0,jumpV:0,hp:100,hunger:94,thirst:88,stamina:100,berries:3,wood:0,stone:0,crystal:0,companions:[],collected:0,anim:0};
const keys={};let cameraYaw=0,cameraPitch=.16,attackCooldown=0,toastTimer=0,joystickVector={x:0,y:0};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist2=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function addMesh(geo,material,parent=scene){const m=new THREE.Mesh(geo,material);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}

function height(x,z){
  const r=Math.hypot(x,z);
  return -.45+Math.max(0,1-r/49)*1.8+
    3.8*Math.exp(-((x+1)**2/175+(z+21)**2/180))+
    2.2*Math.exp(-((x-23)**2/110+(z+7)**2/110))+
    1.2*Math.exp(-((x+26)**2/150+(z-14)**2/180))+
    .28*Math.sin(x*.17+z*.13)*Math.cos(z*.16-x*.09);
}

function terrain(){
  const geo=new THREE.PlaneGeometry(112,112,112,112);geo.rotateX(-Math.PI/2);
  const p=geo.attributes.position,cs=[],c=new THREE.Color();
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z),h=height(x,z);p.setY(i,h);
    c.set(r>47?'#b5a77f':h>2.8?'#898f7a':h<.15?'#b9a77a':x>15&&z<3?'#9d9a72':'#617b53');c.multiplyScalar(.94+Math.sin(x*2.7+z*1.9)*.035);cs.push(c.r,c.g,c.b);
  }
  geo.setAttribute('color',new THREE.Float32BufferAttribute(cs,3));geo.computeVertexNormals();
  addMesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}));
  const sea=addMesh(new THREE.CircleGeometry(100,96),new THREE.MeshStandardMaterial({color:'#4c9d9a',roughness:.27,transparent:true,opacity:.84}));sea.rotation.x=-Math.PI/2;sea.position.y=-1.05;sea.castShadow=false;
  for(let i=0;i<13;i++){const a=i/13*Math.PI*2,r=72;const peak=addMesh(new THREE.ConeGeometry(10+i%3*2,22+i%4*3,6),mat(i%2?'#738b82':'#819991'));peak.position.set(Math.cos(a)*r,5,Math.sin(a)*r);peak.castShadow=false;}
  const lake=addMesh(new THREE.CircleGeometry(5.2,40),new THREE.MeshStandardMaterial({color:'#71b4b1',roughness:.2}));lake.rotation.x=-Math.PI/2;lake.position.set(12,height(12,-5)+.06,-5);lake.castShadow=false;
  const volcano=addMesh(new THREE.ConeGeometry(9,17,7),mat('#665e53'));volcano.position.set(24,height(24,-7)+5,-7);
  const crater=addMesh(new THREE.CylinderGeometry(2.6,3.8,.55,10),mat('#443e39'));crater.position.set(24,height(24,-7)+13.2,-7);
}

function tree(x,z,s){const g=new THREE.Group(),tr=addMesh(new THREE.CylinderGeometry(.18*s,.34*s,2.4*s,7),mat('#70533d'),g);tr.position.y=1.1*s;
  for(let i=0;i<3;i++){const crown=addMesh(new THREE.IcosahedronGeometry((1.05-i*.13)*s,1),i===1?mat('#537858'):mat('#38654c'),g);crown.position.set((i-1)*.28*s,(2.25+i*.42)*s,0);crown.scale.set(1,1.1,.92);}
  g.position.set(x,height(x,z),z);g.rotation.y=Math.random()*6.2;scene.add(g);
}
function rock(x,z,s){const m=addMesh(new THREE.DodecahedronGeometry(s,0),Math.random()>.5?mat('#777f75'):mat('#92968a'));m.position.set(x,height(x,z)+s*.62,z);m.scale.set(1,.8,.9);m.rotation.set(Math.random()*.3,Math.random()*3,Math.random()*.25);}
function landmarks(){
  const arch=new THREE.Group(),stone=mat('#969581');
  for(const x of [-1.6,1.6]){const p=addMesh(new THREE.BoxGeometry(.8,4.7,.8),stone,arch);p.position.set(x,2.2,0);}const top=addMesh(new THREE.BoxGeometry(4.5,.75,.9),stone,arch);top.position.y=4.5;arch.position.set(-12,height(-12,-19),-19);arch.rotation.y=.45;scene.add(arch);
  const cave=addMesh(new THREE.CircleGeometry(2.2,24),mat('#17231f'));cave.position.set(-7,height(-7,-27)+2.5,-27);cave.rotation.y=.3;
}
function makeIsland(){terrain();let seed=9321;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  for(let i=0;i<140;i++){const a=rand()*Math.PI*2,r=9+rand()*35,x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.hypot(x,z)>7&&dist2({x,z},{x:12,z:-5})>7)tree(x,z,.72+rand()*.65);}
  for(let i=0;i<40;i++){const a=rand()*Math.PI*2,r=5+rand()*39,x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.hypot(x,z)>6)rock(x,z,.45+rand()*.65);}landmarks();
}

function createPlayer(){
  const g=new THREE.Group(),skin=mat('#c99570'),cloth=mat('#425f50'),pants=mat('#34423a'),hair=mat('#45382e');
  const torso=addMesh(new THREE.CapsuleGeometry(.39,.68,4,8),cloth,g);torso.position.y=1.18;
  const head=addMesh(new THREE.SphereGeometry(.29,12,10),skin,g);head.position.y=2.02;
  const h=addMesh(new THREE.SphereGeometry(.3,10,7),hair,g);h.position.set(0,2.18,-.04);h.scale.set(1,.65,1);
  const pack=addMesh(new THREE.BoxGeometry(.46,.52,.26),mat('#a27d4d'),g);pack.position.set(0,1.3,-.38);
  const limbs=[];for(const s of [-1,1]){const arm=addMesh(new THREE.CapsuleGeometry(.12,.48,3,6),cloth,g);arm.position.set(s*.48,1.25,0);limbs.push(arm);const leg=addMesh(new THREE.CapsuleGeometry(.15,.55,3,6),pants,g);leg.position.set(s*.2,.45,0);limbs.push(leg);}
  g.position.copy(player.pos);scene.add(g);world.player=g;player.limbs=limbs;
}

const species=[
 {name:'Mossback',color:'#9db779',accent:'#e0d39a',icon:'❋',desc:'Patient, sturdy, and fond of sun-warmed berries. A loyal friend for gathering.'},
 {name:'Emberkit',color:'#d78359',accent:'#f6c871',icon:'✦',desc:'A bright-eyed wanderer with a warm little flame. Quick to follow curious souls.'},
 {name:'Tidewhisk',color:'#69b8b2',accent:'#c9f0dc',icon:'❈',desc:'A playful water-sprite who knows every hidden stream on the island.'}
];
function critterMesh(type,x,z){const s=species[type],g=new THREE.Group(),bodymat=mat(s.color),accent=mat(s.accent),dark=mat('#27352e');
  const body=addMesh(new THREE.SphereGeometry(.72,16,12),bodymat,g);body.scale.set(1.15,.82,1);body.position.y=.88;
  const head=addMesh(new THREE.SphereGeometry(.48,14,12),bodymat,g);head.position.set(0,1.38,.43);
  for(const side of [-1,1]){const eye=addMesh(new THREE.SphereGeometry(.075,8,7),dark,g);eye.position.set(side*.2,1.48,.82);const ear=addMesh(new THREE.ConeGeometry(.19,.52,6),accent,g);ear.position.set(side*.32,1.88,.42);ear.rotation.z=-side*.22;const foot=addMesh(new THREE.SphereGeometry(.2,8,7),accent,g);foot.scale.y=.6;foot.position.set(side*.38,.24,.14);}
  if(type===0)for(let i=0;i<3;i++){const horn=addMesh(new THREE.ConeGeometry(.15,.42,5),accent,g);horn.position.set((i-1)*.35,1.4,-.48);horn.rotation.x=-.5;}
  if(type===1){const flame=addMesh(new THREE.ConeGeometry(.25,.68,7),new THREE.MeshStandardMaterial({color:'#fff4c9',emissive:s.color,emissiveIntensity:.3}),g);flame.position.set(0,1.95,-.5);flame.rotation.x=-.35;}
  if(type===2){const tail=addMesh(new THREE.ConeGeometry(.25,.85,7),accent,g);tail.position.set(0,.92,-.9);tail.rotation.x=-1.2;}
  g.position.set(x,height(x,z),z);scene.add(g);return g;
}
function spawnCreatures(){[[-8,4,0],[7,-9,1],[14,2,2]].forEach(([x,z,type])=>world.creatures.push({type,mesh:critterMesh(type,x,z),x,z,bonded:false,phase:Math.random()*6,health:100}));}
function spawnResource(kind,x,z){const g=new THREE.Group(),color={wood:'#d19a61',stone:'#aab0a0',berry:'#e78264',crystal:'#91d5cf'}[kind],m=addMesh(kind==='crystal'?new THREE.OctahedronGeometry(.55):new THREE.DodecahedronGeometry(.43),mat(color),g);m.position.y=.5;
  if(kind==='wood'){const log=addMesh(new THREE.CylinderGeometry(.13,.16,1.3,7),mat('#ad7950'),g);log.rotation.z=Math.PI/2;log.position.y=.15;}
  if(kind==='berry')for(let i=0;i<3;i++){const b=addMesh(new THREE.SphereGeometry(.16,8,8),mat('#d97665'),g);b.position.set((i-1)*.24,.55+(i%2)*.12,0);}
  g.position.set(x,height(x,z),z);scene.add(g);world.resources.push({kind,x,z,mesh:g,taken:false});
}
function spawnResources(){[['wood',-3,13],['wood',4,17],['wood',-15,4],['wood',17,9],['wood',-24,-3],['wood',25,-18],['wood',5,-31],['stone',-9,11],['stone',9,13],['stone',-18,-11],['stone',21,-12],['stone',29,10],['berry',2,-1],['berry',-12,9],['berry',18,0],['berry',-4,-17],['crystal',-8,-27],['crystal',30,-10]].forEach(a=>spawnResource(...a));}

makeIsland();
const campLight=addMesh(new THREE.CylinderGeometry(.45,.6,.35,9),mat('#655346'));campLight.position.set(4,height(4,15)+.16,15);
const ring=addMesh(new THREE.TorusGeometry(2.2,.09,5,28),mat('#d0b77e'));ring.rotation.x=Math.PI/2;ring.position.set(0,height(0,12)+.08,12);
spawnCreatures();spawnResources();createPlayer();

// ---------- Interface and gameplay ----------
const $=id=>document.getElementById(id);
function toast(message){$('toast').textContent=message;$('toast').classList.add('show');toastTimer=2.5;}
function hidePanels(){document.querySelectorAll('.modal-panel').forEach(p=>p.classList.add('hidden'));}
function openPanel(id){if(world.started)world.paused=true;hidePanels();$(id).classList.remove('hidden');}
function closePanels(){hidePanels();if(world.started)world.paused=false;}

function updateInventory(){
  $('inventory-grid').innerHTML=[['◉','AMBERBERRY',player.berries],['⌁','DRIFTWOOD',player.wood],['◆','STONE',player.stone],['✧','MOONSHARD',player.crystal]].map(a=>`<div class="inventory-item"><span>${a[0]}</span><b>${a[1]}</b><em>${a[2]}</em></div>`).join('');
  $('berry-count').textContent=player.berries;$('wood-count').textContent=player.wood;$('creature-collection').textContent=`CREATURES · ${player.companions.length} / 3`;
}
function updateUi(){
  const set=(id,fillId,v)=>{$(id).textContent=Math.round(v);$(fillId).style.width=clamp(v,0,100)+'%';};
  set('health-value','health-fill',player.hp);set('hunger-value','hunger-fill',player.hunger);set('thirst-value','thirst-fill',player.thirst);set('stamina-value','stamina-fill',player.stamina);
  const hours=Math.floor(world.time)%24,mins=Math.floor((world.time%1)*60);
  $('day-label').textContent='DAY '+String(world.day).padStart(2,'0');$('time-label').textContent=String(hours).padStart(2,'0')+':'+String(mins).padStart(2,'0');
  const quest=Math.min(player.collected,3);$('quest-count').textContent=`${quest} / 3`;$('quest-progress').style.width=(quest/3*100)+'%';
  if(quest>=3)$('quest-text').textContent='Welcome to Whispering Isle';
  updateInventory();
}

function saveGame(){
  const data={player:{...player,limbs:undefined,pos:{x:player.pos.x,y:player.pos.y,z:player.pos.z},companions:player.companions.map(c=>c.type)},world:{day:world.day,time:world.time,buildings:world.buildings.map(b=>({type:b.type,x:b.x,z:b.z}))},resources:world.resources.map(r=>({kind:r.kind,x:r.x,z:r.z,taken:r.taken}))};
  localStorage.setItem('monster-island-save',JSON.stringify(data));toast('Journey saved');
}
function applySave(data){
  Object.assign(player,data.player,{limbs:player.limbs});player.pos=new THREE.Vector3(data.player.pos.x,0,data.player.pos.z);world.player.position.copy(player.pos);player.jumpY=0;
  player.companions=[];for(const type of data.player.companions||[])player.companions.push(world.creatures.find(c=>c.type===type)||{type,bonded:true});
  world.day=data.world.day;world.time=data.world.time;
  data.resources?.forEach(s=>{const r=world.resources.find(v=>v.kind===s.kind&&dist2(v,s)<.1);if(r&&s.taken){r.taken=true;r.mesh.visible=false;}});
  for(const b of data.world.buildings||[])buildStructure(b.type,b.x,b.z,false);
}
function loadGame(){const raw=localStorage.getItem('monster-island-save');if(!raw){toast('No saved journey found');return false;}try{applySave(JSON.parse(raw));toast('Journey restored');return true;}catch(e){toast('Save could not be loaded');return false;}}

function interact(){
  if(world.nearby?.resource){const r=world.nearby.resource;if(r.taken)return;r.taken=true;r.mesh.visible=false;
    player[r.kind==='wood'? 'wood':r.kind==='stone'? 'stone':r.kind==='berry'? 'berries':'crystal']++;
    if(r.kind==='wood')player.collected++;
    toast(r.kind==='wood'?'Driftwood gathered':r.kind==='berry'?'Amberberry gathered':r.kind==='stone'?'Stone gathered':'Moonshard found');updateUi();saveGame();return;
  }
  if(world.nearby?.creature){world.selectedCreature=world.nearby.creature;const s=species[world.selectedCreature.type];$('creature-title').textContent=s.name;$('creature-description').textContent=s.desc;$('creature-emblem').textContent=s.icon;$('bond-btn').innerHTML=world.selectedCreature.bonded?'CREATURE BONDED <b>✓</b>':'OFFER AN AMBERRY <b>✦</b>';openPanel('creature-panel');
  }
}
function bondCreature(){const c=world.selectedCreature;if(!c)return;if(c.bonded){closePanels();return;}if(player.berries<1){toast('You need an Amberberry');return;}player.berries--;c.bonded=true;player.companions.push(c);$('creature-collection').textContent=`CREATURES · ${player.companions.length} / 3`;$('companion-name').textContent=species[c.type].name;toast(species[c.type].name+' joined you');closePanels();updateUi();saveGame();}

function buildStructure(type,x,z,consume=true){if(consume){const need=type==='shelter'?{wood:3,stone:2}:{wood:2,stone:1};if(player.wood<need.wood||player.stone<need.stone){toast('Not enough resources');return false;}player.wood-=need.wood;player.stone-=need.stone;}
  const g=new THREE.Group();if(type==='shelter'){const wall=mat('#a27d4d');const base=addMesh(new THREE.BoxGeometry(3.8,2.4,.16),wall,g);base.position.set(0,1.2,-1.8);for(const sx of [-1.8,1.8]){const post=addMesh(new THREE.BoxGeometry(.18,2.8,.18),wall,g);post.position.set(sx,1.4,0);}const roof=addMesh(new THREE.ConeGeometry(3.1,1.5,4),mat('#70533d'),g);roof.position.y=3.05;roof.rotation.y=Math.PI/4;}else{const base=addMesh(new THREE.CylinderGeometry(1.15,1.35,.18,12),mat('#817a69'),g);base.position.y=.1;const fire=addMesh(new THREE.ConeGeometry(.55,1.2,7),new THREE.MeshStandardMaterial({color:'#ffd28a',emissive:'#e66f43',emissiveIntensity:1.4}),g);fire.position.y=.75;}
  g.position.set(x,height(x,z),z);scene.add(g);world.buildings.push({type,x,z,mesh:g});world.buildMode=false;$('build-hint').classList.remove('show');toast(type==='shelter'?'Shelter built':'Campfire lit');updateUi();saveGame();return true;
}

function attack(){if(attackCooldown>0||world.paused)return;attackCooldown=.55;player.stamina=Math.max(0,player.stamina-7);let hit=false;
  for(const c of world.creatures){const d=dist2(player.pos,c.mesh.position);if(d<2.4){c.health-=18;hit=true;if(c.health<=0){scene.remove(c.mesh);c.health=100;c.mesh.position.set((Math.random()-.5)*20,height(0,0),-10-Math.random()*15);}}}
  if(hit){toast('Strike landed');}else{toast('The island listens');}
}
function jump(){if(world.paused||player.jumpY>0||player.stamina<8)return;player.jumpV=6.8;player.jumpY=.01;player.stamina-=8;}

function startJourney(load=false){world.started=true;world.paused=false;$('main-menu').classList.add('hidden');closePanels();if(load)loadGame();toast(load?'Welcome back':'Welcome to Whispering Isle');updateUi();}

// Controls
$('play-btn').addEventListener('click',()=>startJourney(false));$('load-btn').addEventListener('click',()=>{if(loadGame())startJourney(false);});
$('menu-settings').addEventListener('click',()=>openPanel('settings-panel'));$('settings-btn').addEventListener('click',()=>openPanel('settings-panel'));
$('inventory-btn').addEventListener('click',()=>openPanel('inventory-panel'));$('map-btn').addEventListener('click',()=>openPanel('map-panel'));
$('close-settings')?.addEventListener?.('click',()=>closePanels());document.querySelectorAll('.close-btn').forEach(b=>b.addEventListener('click',closePanels));document.querySelectorAll('.close-settings').forEach(b=>b.addEventListener('click',closePanels));
$('return-menu-btn').addEventListener('click',()=>{$('main-menu').classList.remove('hidden');world.started=false;world.paused=true;});$('resume-btn').addEventListener('click',closePanels);$('save-btn').addEventListener('click',saveGame);
$('bond-btn').addEventListener('click',bondCreature);document.querySelectorAll('.close-creature').forEach(b=>b.addEventListener('click',closePanels));
document.querySelectorAll('[data-item]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-item]').forEach(s=>s.classList.remove('active'));b.classList.add('active');if(b.dataset.item==='berries')$('eat-btn').click();if(b.dataset.item==='flask')$('drink-btn').click();if(b.dataset.item==='build')$('build-hint').classList.add('show');}));
$('eat-btn').addEventListener('click',()=>{if(player.berries>0){player.berries--;player.hunger=Math.min(100,player.hunger+18);player.hp=Math.min(100,player.hp+4);toast('Amberberry restored you');updateUi();saveGame();}else toast('No Amberberries');});
$('drink-btn').addEventListener('click',()=>{player.thirst=Math.min(100,player.thirst+28);toast('Water restored your vigor');updateUi();saveGame();});
$('mobile-interact').addEventListener('pointerdown',e=>{e.preventDefault();interact();});$('mobile-attack').addEventListener('pointerdown',e=>{e.preventDefault();attack();});$('mobile-jump').addEventListener('pointerdown',e=>{e.preventDefault();jump();});

window.addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='Escape'){if(world.started)openPanel('pause-panel');}if(e.code==='KeyE')interact();if(e.code==='KeyF')attack();if(e.code==='Space'){e.preventDefault();jump();}if(e.code.startsWith('Digit')&&!e.repeat){const n=Number(e.code.slice(-1));if(n===1){document.querySelector('[data-item="berries"]')?.click();}if(n===2){$('drink-btn').click();}if(n===3){$('build-hint').classList.add('show');}}});window.addEventListener('keyup',e=>keys[e.code]=false);

document.querySelectorAll('[data-build]').forEach(b=>b.addEventListener('click',()=>{world.buildMode=true;toast('Tap the island to place '+b.dataset.build);$('build-hint').classList.remove('show');world.pendingBuild=b.dataset.build;}));$('cancel-build').addEventListener('click',()=>{$('build-hint').classList.remove('show');world.buildMode=false;});
canvas.addEventListener('pointerdown',e=>{if(world.buildMode){const rect=canvas.getBoundingClientRect(),ndc=new THREE.Vector2((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);const ray=new THREE.Raycaster();ray.setFromCamera(ndc,camera);const point=ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),0),new THREE.Vector3());if(point){buildStructure(world.pendingBuild,clamp(point.x,-38,38),clamp(point.z,-38,38));world.buildMode=false;}return;}if(e.pointerType==='mouse'&&e.button===0){canvas.setPointerCapture(e.pointerId);world.dragging=true;world.lastX=e.clientX;world.lastY=e.clientY;}});
canvas.addEventListener('pointermove',e=>{if(world.dragging){cameraYaw-= (e.clientX-world.lastX)*.004*(Number($('sensitivity').value||5)/5);cameraPitch=clamp(cameraPitch+(e.clientY-world.lastY)*.002,-.05,.55);world.lastX=e.clientX;world.lastY=e.clientY;}});canvas.addEventListener('pointerup',()=>world.dragging=false);

const joystick=$('joystick'),stick=$('stick');function joystickMove(e){const r=joystick.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const d=Math.hypot(dx,dy),m=r.width*.38;if(d>m){dx*=m/d;dy*=m/d;}stick.style.transform=`translate(${dx}px,${dy}px)`;joystickVector={x:dx/m,y:-dy/m};}joystick.addEventListener('pointerdown',e=>{joystick.setPointerCapture(e.pointerId);joystickMove(e);});joystick.addEventListener('pointermove',e=>{if(joystick.hasPointerCapture(e.pointerId))joystickMove(e);});joystick.addEventListener('pointerup',()=>{stick.style.transform='';joystickVector={x:0,y:0};});

function updateMovement(dt){
  if(world.paused)return;
  let mx=joystickVector.x+(keys.KeyD?1:0)-(keys.KeyA?1:0),mz=joystickVector.y+(keys.KeyW?1:0)-(keys.KeyS?1:0);
  const ml=Math.hypot(mx,mz);if(ml>.1){mx/=Math.max(1,ml);mz/=Math.max(1,ml);const speed=(keys.ShiftLeft?6.2:4.2)*(player.stamina>0?1:.55);
    const forward=new THREE.Vector3(-Math.sin(cameraYaw),0,-Math.cos(cameraYaw));const right=new THREE.Vector3(Math.cos(cameraYaw),0,-Math.sin(cameraYaw));
    const move=forward.multiplyScalar(mz).add(right.multiplyScalar(mx)).normalize();const nx=clamp(player.pos.x+move.x*speed*dt,-48,48),nz=clamp(player.pos.z+move.z*speed*dt,-48,48);player.pos.x=nx;player.pos.z=nz;world.player.rotation.y=Math.atan2(move.x,move.z);
    player.anim+=dt*speed*2;if(keys.ShiftLeft&&player.stamina>0)player.stamina=Math.max(0,player.stamina-dt*8);else player.stamina=Math.min(100,player.stamina+dt*5);
  }else player.stamina=Math.min(100,player.stamina+dt*9);
  if(player.jumpV||player.jumpY>0){player.jumpV-=17*dt;player.jumpY+=player.jumpV*dt;if(player.jumpY<0){player.jumpY=0;player.jumpV=0;}}
  const ground=height(player.pos.x,player.pos.z);player.pos.y=ground+player.jumpY;world.player.position.copy(player.pos);
  if(player.limbs){player.limbs.forEach((l,i)=>{l.rotation.x=Math.sin(player.anim+(i%2)*Math.PI)*.22;});}
}

function updateCreatures(dt){for(const c of world.creatures){const m=c.mesh,mx=c.mesh.position.x,mz=c.mesh.position.z;c.phase+=dt;
  if(c.bonded){const dx=player.pos.x-mx,dz=player.pos.z-mz,d=Math.hypot(dx,dz);if(d>2.2){const speed=c.type===1?2.2:1.7;m.position.x+=dx/d*speed*dt;m.position.z+=dz/d*speed*dt;m.position.y=height(m.position.x,m.position.z);m.rotation.y=Math.atan2(dx,dz);}m.position.y=height(m.position.x,m.position.z)+Math.sin(c.phase*3)*.04;
  }else{m.position.x=c.x+Math.sin(c.phase*.35+world.clock*.1)*.8;m.position.z=c.z+Math.cos(c.phase*.28+world.clock*.1)*.7;m.position.y=height(m.position.x,m.position.z);}
}}

function updateNearby(){world.nearby=null;let best=3.2;for(const r of world.resources){if(!r.taken){const d=dist2(player.pos,r);if(d<best){world.nearby={resource:r};best=d;}}}if(!world.nearby)for(const c of world.creatures){const d=dist2(player.pos,c.mesh.position);if(d<2.5){world.nearby={creature:c};break;}}const prompt=$('interaction-prompt');if(world.nearby?.resource){const r=world.nearby.resource;prompt.textContent=`E  Gather ${r.kind==='berry'?'Amberberries':r.kind==='wood'?'driftwood':r.kind==='stone'?'stone':'Moonshard'}`;prompt.classList.add('show');}else if(world.nearby?.creature){const c=world.nearby.creature;prompt.textContent=`E  Meet ${species[c.type].name}`;prompt.classList.add('show');}else prompt.classList.remove('show');}

function updateMapPlayer(){const marker=document.querySelector('.map-player');if(!marker)return;const x=50+clamp(player.pos.x,-48,48)/96*80,z=50+clamp(player.pos.z,-48,48)/96*80;marker.style.left=clamp(x,8,92)+'%';marker.style.top=clamp(z,8,92)+'%';}

let lastFrame=performance.now();
function animate(now=performance.now()){requestAnimationFrame(animate);const dt=Math.min(.033,Math.max(.001,(now-lastFrame)/1000));lastFrame=now;world.clock+=dt;if(!world.paused){world.time+=dt*.035;if(world.time>=24){world.time-=24;world.day++;}player.hunger=Math.max(0,player.hunger-dt*.055);player.thirst=Math.max(0,player.thirst-dt*.08);if(player.hunger<=0||player.thirst<=0)player.hp=Math.max(0,player.hp-dt*.3);if(player.hp<=0){player.hp=100;player.pos.set(0,height(0,7),7);toast('The island brought you back');}
  updateMovement(dt);updateCreatures(dt);updateNearby();updateMapPlayer();attackCooldown=Math.max(0,attackCooldown-dt);}
  const target=world.player.position.clone();const dist=7.2;camera.position.set(target.x-Math.sin(cameraYaw)*dist*Math.cos(cameraPitch),target.y+4.2+cameraPitch*4,target.z-Math.cos(cameraYaw)*dist*Math.cos(cameraPitch));camera.lookAt(target.x,target.y+1.25,target.z);
  if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)$('toast').classList.remove('show');}
  renderer.render(scene,camera);}

window.addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();});
$('quality').addEventListener('change',()=>{const quality=$('quality').value,performanceMode=quality==='Performance';renderer.setPixelRatio(performanceMode?1:Math.min(devicePixelRatio,quality==='High'?2:1.5));renderer.shadowMap.enabled=!performanceMode;sun.castShadow=!performanceMode;toast(performanceMode?'Performance mode enabled':'Graphics updated');});
$('sound-toggle').addEventListener('change',()=>toast($('sound-toggle').checked?'Island ambience on':'Island ambience off'));
setInterval(()=>{if(world.started&&!world.paused)saveGame();},30000);
setInterval(updateUi,500);
updateUi();animate();
