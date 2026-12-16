import * as THREE from "three";

const $ = id => document.getElementById(id);
const names = ["जीवन लाल","रामू","मोनू","रोशनी","पायल"];
let selectedCharacter = 0, started = false, paused = false, inCar = false;
let money = Number(localStorage.getItem("jlg-money") || 2500);
let missionDone = localStorage.getItem("jlg-mission") === "1";
let player, car, camera, scene, renderer, clock, sun, wheels = [];
let move = {x:0,z:0}, running = false, jumpRequested = false;
let yaw = 0, pitch = 0.18, velocityY = 0, playerSpeed = 0, carSpeed = 0;
let dayTime = 8, lastToast = 0, pointerLocked = false;
const keys = {};
const raycaster = new THREE.Raycaster();
const world = new THREE.Group();

function toast(message){
  const el=$("toast"); el.textContent=message; el.style.opacity=1;
  clearTimeout(lastToast); lastToast=setTimeout(()=>el.style.opacity=0,2200);
}
function setMoney(v){ money=v; $("money").textContent=String(money); localStorage.setItem("jlg-money",money); }
function show(id){$(id).classList.remove("hidden")}
function hide(id){$(id).classList.add("hidden")}
function makeMat(color, roughness=0.85){return new THREE.MeshStandardMaterial({color,roughness});}

function makeBuilding(x,z,w,d,h,color){
  const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),makeMat(color));
  b.position.set(x,h/2,z); b.castShadow=true; b.receiveShadow=true; world.add(b);
  const roof=new THREE.Mesh(new THREE.BoxGeometry(w*.8,.35,d*.8),makeMat(0x303846));
  roof.position.set(x,h+.16,z); world.add(roof);
  for(let yy=2; yy<h-1; yy+=2.3){
    for(let xx=-w/2+1; xx<w/2-0.5; xx+=2){
      const win=new THREE.Mesh(new THREE.BoxGeometry(.75,.9,.08),new THREE.MeshStandardMaterial({color:0x8fc4d8,emissive:0x173342,roughness:.3}));
      win.position.set(x+xx,yy,z-d/2-.05); world.add(win);
    }
  }
}
function makeRoad(x,z,w,d){
  const road=new THREE.Mesh(new THREE.BoxGeometry(w,.08,d),makeMat(0x252b34));
  road.position.set(x,.04,z); road.receiveShadow=true; world.add(road);
}
function makeTree(x,z){
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.18,.25,1.8,7),makeMat(0x76502d));trunk.position.set(x,.9,z);world.add(trunk);
  const crown=new THREE.Mesh(new THREE.SphereGeometry(1.15,8,7),makeMat(0x286342));crown.position.set(x,2.3,z);crown.castShadow=true;world.add(crown);
}
function buildCity(){
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(420,420),makeMat(0x52694c));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;world.add(ground);
  for(let i=-180;i<=180;i+=60){makeRoad(i,0,13,400);makeRoad(0,i,400,13);}
  // side streets
  for(let i=-150;i<=150;i+=30){if(i!==0){makeRoad(i,30,7,35);makeRoad(30,i,35,7);}}
  const colors=[0x9b7861,0x77889a,0xb2a18a,0x667b82,0x8c737d,0x9b9b82];
  for(let x=-165;x<=165;x+=30){
    for(let z=-165;z<=165;z+=30){
      if(Math.abs(x)<18||Math.abs(z)<18) continue;
      const h=8+Math.random()*24,w=10+Math.random()*8,d=10+Math.random()*8;
      makeBuilding(x+(Math.random()-.5)*7,z+(Math.random()-.5)*7,w,d,h,colors[Math.floor(Math.random()*colors.length)]);
    }
  }
  for(let i=0;i<55;i++){makeTree(-190+Math.random()*380,-190+Math.random()*380);}
  // landmark: mansion
  const mansion=new THREE.Mesh(new THREE.BoxGeometry(25,9,20),makeMat(0xc6b89d));mansion.position.set(75,4.5,75);mansion.castShadow=true;world.add(mansion);
  const roof=new THREE.Mesh(new THREE.ConeGeometry(18,5,4),makeMat(0x3a414d));roof.position.set(75,11,75);roof.rotation.y=Math.PI/4;world.add(roof);
  const sign=new THREE.Mesh(new THREE.BoxGeometry(12,2,.5),new THREE.MeshStandardMaterial({color:0xd6a84f,emissive:0x50340c}));sign.position.set(75,8,64.7);world.add(sign);
  // underground entrance marker
  const portal=new THREE.Mesh(new THREE.TorusGeometry(4,.35,8,24),new THREE.MeshStandardMaterial({color:0x8b63e6,emissive:0x3a176e}));portal.position.set(-75,1,-75);world.add(portal);
  // mission marker
  const marker=new THREE.Mesh(new THREE.CylinderGeometry(2.2,2.2,.18,24),new THREE.MeshStandardMaterial({color:0xffc54c,emissive:0x70410a}));marker.position.set(0,.2,48);marker.name="missionMarker";world.add(marker);
  scene.add(world);
}
function makePerson(){
  const group=new THREE.Group();
  const bodyColor=[0x151a25,0x2d536b,0x59636d,0x7a3554,0x355c48][selectedCharacter];
  const body=new THREE.Mesh(new THREE.CapsuleGeometry(.48,.95,4,8),makeMat(bodyColor));body.position.y=1.35;body.castShadow=true;group.add(body);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.38,12,10),makeMat(0xb77e58));head.position.y=2.25;head.castShadow=true;group.add(head);
  const hair=new THREE.Mesh(new THREE.SphereGeometry(.39,10,7,0,Math.PI*2,0,Math.PI/2),makeMat(0x171313));hair.position.y=2.45;group.add(hair);
  const legMat=makeMat(0x202733);
  for(const x of [-.22,.22]){const leg=new THREE.Mesh(new THREE.BoxGeometry(.22,.75,.25),legMat);leg.position.set(x,.48,0);group.add(leg);}
  return group;
}
function makeCar(){
  const group=new THREE.Group();
  const black=makeMat(0x10141a,.35), glass=new THREE.MeshStandardMaterial({color:0x24394b,metalness:.4,roughness:.2});
  const chassis=new THREE.Mesh(new THREE.BoxGeometry(2.8,.75,5),black);chassis.position.y=.9;chassis.castShadow=true;group.add(chassis);
  const cabin=new THREE.Mesh(new THREE.BoxGeometry(2.35,1.05,2.7),glass);cabin.position.set(0,1.72,-.25);cabin.castShadow=true;group.add(cabin);
  const hood=new THREE.Mesh(new THREE.BoxGeometry(2.65,.28,1.3),black);hood.position.set(0,1.2,1.7);group.add(hood);
  const bumper=new THREE.Mesh(new THREE.BoxGeometry(2.9,.25,.25),makeMat(0x555b61));bumper.position.set(0,.55,2.55);group.add(bumper);
  wheels=[];
  for(const x of [-1.42,1.42])for(const z of [-1.65,1.65]){
    const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,.28,16),makeMat(0x101010));wheel.rotation.z=Math.PI/2;wheel.position.set(x,.52,z);wheel.castShadow=true;group.add(wheel);wheels.push(wheel);
  }
  // headlights
  for(const x of [-.9,.9]){const lamp=new THREE.Mesh(new THREE.BoxGeometry(.45,.2,.08),new THREE.MeshBasicMaterial({color:0xfff0b8}));lamp.position.set(x,1.02,2.53);group.add(lamp);}
  group.position.set(5,0,12);group.userData.isVehicle=true;scene.add(group);return group;
}
function init(){
  scene=new THREE.Scene();scene.background=new THREE.Color(0x9bc4df);scene.fog=new THREE.Fog(0x9bc4df,90,330);
  camera=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.1,600);
  renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:"high-performance"});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;
  $("game-root").prepend(renderer.domElement);
  scene.add(new THREE.HemisphereLight(0xddeeff,0x45513c,2));
  sun=new THREE.DirectionalLight(0xffe0b1,2.1);sun.position.set(-80,120,60);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
  buildCity();player=makePerson();scene.add(player);car=makeCar();
  clock=new THREE.Clock();
  window.addEventListener("resize",onResize);
  setupControls();animate();
}
function onResize(){if(!camera)return;camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);}
function setupControls(){
  window.addEventListener("keydown",e=>{keys[e.code]=true;if(e.code==="Space"){jumpRequested=true;e.preventDefault();}if(e.code==="KeyE")toggleVehicle();if(e.code==="Escape"&&started)togglePause();});
  window.addEventListener("keyup",e=>keys[e.code]=false);
  renderer.domElement.addEventListener("click",()=>{if(started&&!paused&&innerWidth>700&&renderer.domElement.requestPointerLock)renderer.domElement.requestPointerLock();});
  document.addEventListener("mousemove",e=>{if(document.pointerLockElement===renderer.domElement){yaw-=e.movementX*.0025;pitch=THREE.MathUtils.clamp(pitch+e.movementY*.0015,-.15,.65);}});
  let dragging=false,lastX=0,lastY=0;
  renderer.domElement.addEventListener("pointerdown",e=>{if(e.pointerType==="touch"){dragging=true;lastX=e.clientX;lastY=e.clientY;}});
  renderer.domElement.addEventListener("pointermove",e=>{if(dragging&&e.pointerType==="touch"){yaw-=(e.clientX-lastX)*.006;pitch=THREE.MathUtils.clamp(pitch+(e.clientY-lastY)*.003,-.15,.65);lastX=e.clientX;lastY=e.clientY;}});
  renderer.domElement.addEventListener("pointerup",()=>dragging=false);
  const joy=$("joystick"),knob=$("stick-knob");let joyActive=false;
  joy.addEventListener("pointerdown",e=>{joyActive=true;joy.setPointerCapture(e.pointerId);joyMove(e);});
  joy.addEventListener("pointermove",e=>{if(joyActive)joyMove(e);});
  const stopJoy=()=>{joyActive=false;move.x=0;move.z=0;knob.style.transform="translate(0,0)";};
  joy.addEventListener("pointerup",stopJoy);joy.addEventListener("pointercancel",stopJoy);
  function joyMove(e){const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const len=Math.hypot(dx,dy),max=38;if(len>max){dx=dx/len*max;dy=dy/len*max;}move.x=dx/max;move.z=dy/max;knob.style.transform=`translate(${dx}px,${dy}px)`;}
  $("jump-touch").addEventListener("pointerdown",()=>jumpRequested=true);
  $("run-touch").addEventListener("pointerdown",()=>running=true);$("run-touch").addEventListener("pointerup",()=>running=false);$("run-touch").addEventListener("pointercancel",()=>running=false);
  $("enter-touch").addEventListener("click",toggleVehicle);
  $("play-btn").onclick=startGame;
  $("character-btn").onclick=()=>{renderCharacterChoices();show("character-menu");};
  $("character-done").onclick=()=>{hide("character-menu");toast(names[selectedCharacter]+" चुना गया");};
  $("help-btn").onclick=()=>show("help-menu");$("help-close").onclick=()=>hide("help-menu");
  $("pause-btn").onclick=togglePause;$("resume-btn").onclick=togglePause;
  $("save-btn").onclick=()=>{saveGame();toast("गेम सेव हो गया");};
  $("back-menu-btn").onclick=()=>{togglePause();started=false;hide("hud");show("main-menu");};
}
function renderCharacterChoices(){
  const list=$("character-list");list.innerHTML="";
  names.forEach((n,i)=>{const d=document.createElement("div");d.className="character-card"+(i===selectedCharacter?" selected":"");d.innerHTML=`<b>${n}</b><small>${i===0?"मुख्य हीरो":"खेलने योग्य कैरेक्टर"}</small>`;d.onclick=()=>{selectedCharacter=i;list.querySelectorAll(".character-card").forEach(x=>x.classList.remove("selected"));d.classList.add("selected");$("character-name").textContent=n;};list.appendChild(d);});
}
function startGame(){
  hide("main-menu");hide("character-menu");hide("help-menu");show("hud");
  if(innerWidth<900)show("touch-controls");
  started=true;paused=false;
  const saved=localStorage.getItem("jlg-position");if(saved){try{const p=JSON.parse(saved);player.position.set(p.x,p.y,p.z);}catch{}}
  $("character-name").textContent=names[selectedCharacter];
  $("mission-title").textContent=missionDone?"शहर का अन्वेषण":"शहर में आपका स्वागत है";
  $("mission-text").textContent=missionDone?"नई जगहें खोजें और गाड़ियाँ चलाएँ।":"सामने पीले मार्कर तक पहुँचें।";
  toast("GARASIYA CITY में आपका स्वागत है!");
}
function togglePause(){if(!started)return;paused=!paused;if(paused)show("pause-menu");else hide("pause-menu");}
function toggleVehicle(){
  if(!started||paused)return;
  if(!inCar&&player.position.distanceTo(car.position)<6){inCar=true;player.visible=false;$("vehicle-info").classList.remove("hidden");toast("आप ब्लैक स्कॉर्पियो में बैठ गए");}
  else if(inCar){inCar=false;player.visible=true;player.position.copy(car.position).add(new THREE.Vector3(3,0,0));$("vehicle-info").classList.add("hidden");toast("आप गाड़ी से बाहर आ गए");}
  else toast("गाड़ी के पास जाएँ");
}
function saveGame(){
  localStorage.setItem("jlg-money",money);
  localStorage.setItem("jlg-position",JSON.stringify({x:player.position.x,y:player.position.y,z:player.position.z}));
  localStorage.setItem("jlg-mission",missionDone?"1":"0");
}
function updateWorld(dt){
  if(!started||paused)return;
  dayTime=(dayTime+dt*.035)%24;
  const daylight=Math.max(.12,Math.sin((dayTime-6)/12*Math.PI));
  sun.intensity=.25+daylight*2.1;
  scene.background.setHSL(.57,.35,.13+daylight*.48);
  scene.fog.color.copy(scene.background);
  $("clock").textContent=String(Math.floor(dayTime)).padStart(2,"0")+":"+String(Math.floor((dayTime%1)*60)).padStart(2,"0");
  $("weather").textContent=daylight<.25?"🌙 रात":"☀ साफ मौसम";
  const forward=new THREE.Vector3(Math.sin(yaw),0,Math.cos(yaw));
  const right=new THREE.Vector3(forward.z,0,-forward.x);
  let ix=(keys.KeyD?1:0)-(keys.KeyA?1:0)+move.x;
  let iz=(keys.KeyS?1:0)-(keys.KeyW?1:0)+move.z;
  const input=new THREE.Vector3(ix,0,iz);if(input.length()>1)input.normalize();
  if(inCar){
    const throttle=(keys.KeyW?1:0)-(keys.KeyS?1:0)-move.z;
    const steer=(keys.KeyD?1:0)-(keys.KeyA?1:0)+move.x;
    carSpeed=THREE.MathUtils.damp(carSpeed,throttle*24,1.8,dt);
    car.rotation.y-=steer*dt*(.8+Math.abs(carSpeed)*.025);
    const dir=new THREE.Vector3(Math.sin(car.rotation.y),0,Math.cos(car.rotation.y));
    car.position.addScaledVector(dir,carSpeed*dt);
    car.position.x=THREE.MathUtils.clamp(car.position.x,-195,195);car.position.z=THREE.MathUtils.clamp(car.position.z,-195,195);
    wheels.forEach(w=>w.rotation.x+=carSpeed*dt*1.5);
    playerSpeed=Math.abs(carSpeed);$("speed").textContent=Math.round(playerSpeed*3);
  }else{
    const speed=(running||keys.ShiftLeft?10:5.5);
    const dir=right.multiplyScalar(input.x).add(forward.multiplyScalar(-input.z));
    if(dir.lengthSq()>0){dir.normalize();player.position.addScaledVector(dir,speed*dt);player.rotation.y=Math.atan2(dir.x,dir.z);}
    if(jumpRequested&&player.position.y<=.001)velocityY=7;
    velocityY-=18*dt;player.position.y=Math.max(0,player.position.y+velocityY*dt);if(player.position.y===0)velocityY=0;
    player.position.x=THREE.MathUtils.clamp(player.position.x,-198,198);player.position.z=THREE.MathUtils.clamp(player.position.z,-198,198);
    playerSpeed=dir.lengthSq()>0?speed:0;
  }
  jumpRequested=false;
  const target=inCar?car.position:player.position;
  const camDist=inCar?12:9;
  const desired=new THREE.Vector3(target.x-Math.sin(yaw)*camDist, target.y+4+pitch*5, target.z-Math.cos(yaw)*camDist);
  camera.position.lerp(desired,1-Math.exp(-5*dt));camera.lookAt(target.x,target.y+1.5,target.z);
  if(!missionDone&&player.position.distanceTo(new THREE.Vector3(0,0,48))<5){missionDone=true;setMoney(money+1000);$("mission-title").textContent="पहला मिशन पूरा!";$("mission-text").textContent="₹1000 इनाम मिला। अब शहर घूमिए।";toast("मिशन पूरा! ₹1000 इनाम मिला");saveGame();}
  const mapX=50+target.x/4, mapY=50+target.z/4;$("map-dot").style.left=mapX+"%";$("map-dot").style.top=mapY+"%";
}
function animate(){
  requestAnimationFrame(animate);const dt=Math.min(clock?clock.getDelta():.016,.04);
  updateWorld(dt);if(renderer&&scene&&camera)renderer.render(scene,camera);
}
function boot(){
  $("loading-bar").style.width="35%";
  try{init();$("loading-bar").style.width="100%";$("loading-text").textContent="तैयार!";setMoney(money);setTimeout(()=>$("loading-screen").classList.add("hidden"),450);}
  catch(err){console.error(err);$("loading-text").textContent="3D शुरू नहीं हो पाया। इंटरनेट/WebGL जाँचें।";}
}
boot();
window.addEventListener("beforeunload",saveGame);
