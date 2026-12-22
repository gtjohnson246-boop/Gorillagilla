import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const mount = document.querySelector('#game');
const statusEl = document.querySelector('#status');
const loading = document.querySelector('#loading');
const pausedLayer = document.querySelector('#paused');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9ac6a0);
scene.fog = new THREE.Fog(0x9ac6a0, 22, 85);

const camera = new THREE.PerspectiveCamera(67, innerWidth / innerHeight, 0.1, 140);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
mount.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xe7f6dc, 0x43533a, 2.0));
const sun = new THREE.DirectionalLight(0xfff2d5, 2.2);
sun.position.set(-12, 24, 10);
sun.castShadow = true;
sun.shadow.mapSize.set(1024,1024);
sun.shadow.camera.left = -35; sun.shadow.camera.right = 35;
sun.shadow.camera.top = 35; sun.shadow.camera.bottom = -35;
scene.add(sun);

const mat = (color, roughness=1) => new THREE.MeshStandardMaterial({color, roughness});
const grassMat = mat(0x537c3d), dirtMat = mat(0x80613d), rockMat = mat(0x77816a);
const trunkMat = mat(0x65452b), leafMat = mat(0x2f7043), leafLight = mat(0x4d914b);
const platformMat = mat(0x8a7650), gorillaMat = mat(0x555a62), bellyMat = mat(0x8b9294);
const handMat = mat(0x737b82), eyeMat = new THREE.MeshStandardMaterial({color:0xffffff,roughness:.3});
const pupilMat = mat(0x172019), mouthMat = mat(0x202322);

const ground = new THREE.Mesh(new THREE.PlaneGeometry(180,180), grassMat);
ground.rotation.x = -Math.PI/2; ground.receiveShadow = true; scene.add(ground);
const obstacles = [];
function box(x,y,z,sx,sy,sz,material,climb=true){
  const m = new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),material);
  m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true; scene.add(m);
  if(climb) obstacles.push(m);
  return m;
}
function tree(x,z,scale=1){
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.28*scale,.42*scale,3.5*scale,7),trunkMat);
  trunk.position.set(x,1.75*scale,z); trunk.castShadow=true; scene.add(trunk);
  for(let i=0;i<5;i++){
    const crown = new THREE.Mesh(new THREE.IcosahedronGeometry((1.25+Math.random()*.35)*scale,1),i%2?leafMat:leafLight);
    crown.position.set(x+(Math.random()-.5)*1.3*scale,3.7*scale+Math.random()*1.2*scale,z+(Math.random()-.5)*1.3*scale);
    crown.castShadow=true; scene.add(crown);
  }
}
for(let i=0;i<34;i++){
  const a=Math.random()*Math.PI*2, r=18+Math.random()*38;
  tree(Math.cos(a)*r,Math.sin(a)*r,.7+Math.random()*.8);
}
// Arena rocks and climbable platforms.
box(0,1.0,-10,8,2,1.5,rockMat);
box(-7,1.6,-4,2.5,3.2,2.5,platformMat);
box(7,2.2,-7,3,4.4,2.5,platformMat);
box(-10,2.6,7,3.5,5.2,3,rockMat);
box(10,1.4,6,4,2.8,3,rockMat);
box(0,4.4,-17,5,1,3,platformMat);
box(-4,3.5,1,2,7,2,rockMat);
box(5,3.2,2,2,6.4,2,rockMat);
for(let i=0;i<16;i++){
  const x=(Math.random()-.5)*34,z=(Math.random()-.5)*34;
  if(Math.abs(x)<4&&Math.abs(z)<5) continue;
  const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.35+Math.random()*.55,0),dirtMat);
  rock.position.set(x,.25,z); rock.scale.y=.6; rock.castShadow=true; scene.add(rock);
}

// Player avatar: simple original low-poly gorilla silhouette.
const player = new THREE.Group(); scene.add(player);
const torso = new THREE.Mesh(new THREE.CapsuleGeometry(.48,.78,4,8),gorillaMat);
torso.position.y=1.15; torso.castShadow=true; player.add(torso);
const belly = new THREE.Mesh(new THREE.SphereGeometry(.38,10,8),bellyMat);
belly.scale.set(1,.9,.45); belly.position.set(0,1.12,.36); player.add(belly);
const head = new THREE.Mesh(new THREE.SphereGeometry(.48,12,10),gorillaMat);
head.position.set(0,2.05,.06); head.castShadow=true; player.add(head);
const muzzle = new THREE.Mesh(new THREE.SphereGeometry(.25,10,8),bellyMat);
muzzle.scale.set(1,.65,.75); muzzle.position.set(0,1.91,.47); player.add(muzzle);
for(const s of [-1,1]){
  const ear=new THREE.Mesh(new THREE.SphereGeometry(.16,8,6),gorillaMat);
  ear.position.set(s*.43,2.08,0); player.add(ear);
  const eye=new THREE.Mesh(new THREE.SphereGeometry(.075,8,8),eyeMat);
  eye.position.set(s*.18,2.13,.46); player.add(eye);
  const pupil=new THREE.Mesh(new THREE.SphereGeometry(.035,8,8),pupilMat);
  pupil.position.set(s*.18,2.13,.525); player.add(pupil);
}
const arms=[];
for(const s of [-1,1]){
  const pivot=new THREE.Group(); pivot.position.set(s*.48,1.62,0); player.add(pivot);
  const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.2,.75,4,7),gorillaMat);
  arm.rotation.z=s*.7; arm.position.set(s*.25,-.35,.15); pivot.add(arm);
  const hand=new THREE.Mesh(new THREE.SphereGeometry(.23,10,8),handMat);
  hand.position.set(s*.48,-.72,.28); pivot.add(hand);
  arms.push({pivot,hand,side:s});
}
const feet=[];
for(const s of [-1,1]){
 const foot=new THREE.Mesh(new THREE.SphereGeometry(.24,8,6),gorillaMat);
 foot.scale.set(1.25,.55,1.6); foot.position.set(s*.28,.2,.1); player.add(foot); feet.push(foot);
}
player.position.set(0,0,4);

const velocity = new THREE.Vector3();
const clock = new THREE.Clock();
const raycaster = new THREE.Raycaster();
const down = new THREE.Vector3(0,-1,0);
let grounded=false, paused=false, jumpQueued=false, score=0;
const activeTouches = new Map();
const drag = {left:new THREE.Vector2(),right:new THREE.Vector2(),leftDown:false,rightDown:false};
let lookTouch=null, lookLast=new THREE.Vector2(), yaw=0, pitch=-.12;

function pointerStart(e){
  renderer.domElement.setPointerCapture?.(e.pointerId);
  activeTouches.set(e.pointerId,{x:e.clientX,y:e.clientY,prevX:e.clientX,prevY:e.clientY});
}
function pointerMove(e){
  const t=activeTouches.get(e.pointerId); if(!t)return;
  const dx=e.clientX-t.prevX, dy=e.clientY-t.prevY;
  t.prevX=e.clientX;t.prevY=e.clientY;
  if(e.clientY < innerHeight*.42 && e.clientX>innerWidth*.24 && e.clientX<innerWidth*.76){
    yaw -= dx*.004; pitch=THREE.MathUtils.clamp(pitch-dy*.003,-.65,.35); return;
  }
  const side=e.clientX<innerWidth*.5?'left':'right';
  drag[side].x += dx; drag[side].y += dy; drag[side+'Down']=true;
}
function pointerEnd(e){activeTouches.delete(e.pointerId);}
renderer.domElement.addEventListener('pointerdown',pointerStart);
renderer.domElement.addEventListener('pointermove',pointerMove);
renderer.domElement.addEventListener('pointerup',pointerEnd);
renderer.domElement.addEventListener('pointercancel',pointerEnd);
document.querySelector('#jump').addEventListener('pointerdown',e=>{e.preventDefault();jumpQueued=true;});
document.querySelector('#pause').onclick=()=>setPaused(true);
document.querySelector('#resume').onclick=()=>setPaused(false);
document.querySelector('#restart').onclick=()=>location.reload();
function setPaused(v){paused=v;pausedLayer.classList.toggle('hidden',!v);statusEl.textContent=v?'PAUSED':'READY';}

function handNearSurface(hand){
  const worldPos=new THREE.Vector3(); hand.getWorldPosition(worldPos);
  const dir=new THREE.Vector3(0,0,-1).applyQuaternion(player.quaternion);
  raycaster.set(worldPos,dir); raycaster.far=1.05;
  return raycaster.intersectObjects(obstacles,false).length>0;
}
function update(dt){
  const forward=new THREE.Vector3(Math.sin(yaw),0,-Math.cos(yaw));
  const right=new THREE.Vector3(Math.cos(yaw),0,Math.sin(yaw));
  const leftNear=handNearSurface(arms[0].hand), rightNear=handNearSurface(arms[1].hand);
  let impulse=new THREE.Vector3();
  for(let i=0;i<2;i++){
    const side=arms[i].side, key=side<0?'left':'right';
    const near=i===0?leftNear:rightNear;
    const d=drag[key];
    arms[i].pivot.rotation.x=THREE.MathUtils.lerp(arms[i].pivot.rotation.x,near?-.75+d.y*.004:-.15,Math.min(1,dt*9));
    arms[i].pivot.rotation.z=THREE.MathUtils.lerp(arms[i].pivot.rotation.z,side*(.35+d.x*.003),Math.min(1,dt*8));
    if(near && (Math.abs(d.x)+Math.abs(d.y)>0)){
      impulse.addScaledVector(right,-d.x*.018);
      impulse.addScaledVector(forward,d.y*.018);
      impulse.y += -d.y*.006;
    }
    d.x*=.12; d.y*=.12; drag[key+'Down']=false;
  }
  velocity.addScaledVector(impulse,1);
  // Gentle forward keyboard controls for desktop testing.
  let keyboard=new THREE.Vector3();
  if(keys.has('KeyW')) keyboard.add(forward);
  if(keys.has('KeyS')) keyboard.addScaledVector(forward,-1);
  if(keys.has('KeyA')) keyboard.addScaledVector(right,-1);
  if(keys.has('KeyD')) keyboard.add(right);
  if(keyboard.lengthSq()) velocity.addScaledVector(keyboard.normalize(),18*dt);
  const floorY=0;
  grounded=player.position.y<=floorY+.001;
  if(grounded){player.position.y=floorY; if(velocity.y<0)velocity.y=0; velocity.x*=.91;velocity.z*=.91;}
  else {velocity.y-=18*dt;velocity.x*=.995;velocity.z*=.995;}
  if(jumpQueued && grounded){velocity.y=7.3;velocity.addScaledVector(forward,1.2);}
  jumpQueued=false;
  const hSpeed=Math.hypot(velocity.x,velocity.z);
  if(hSpeed>9){velocity.x*=9/hSpeed;velocity.z*=9/hSpeed;}
  player.position.addScaledVector(velocity,dt);
  // Keep the prototype within its jungle play area.
  player.position.x=THREE.MathUtils.clamp(player.position.x,-24,24);
  player.position.z=THREE.MathUtils.clamp(player.position.z,-27,24);
  if(player.position.y < -8){player.position.set(0,0,4);velocity.set(0,0,0);}
  if(hSpeed>.35) player.rotation.y=Math.atan2(velocity.x,velocity.z);
  const bob=grounded?Math.sin(performance.now()*.009)*.025:0;
  torso.position.y=1.15+bob;
  camera.position.set(player.position.x,player.position.y+3.1,player.position.z+6.2);
  const lookAt=new THREE.Vector3(player.position.x,player.position.y+1.35,player.position.z-1.6);
  camera.position.x += Math.sin(yaw)*.5;
  camera.position.z += Math.cos(yaw)*.5;
  camera.lookAt(lookAt);
  camera.rotation.x += pitch*.35;
  statusEl.textContent=grounded?'ON THE GROUND':(leftNear||rightNear?'CLIMBING':'AIRBORNE');
}
const keys=new Set();
addEventListener('keydown',e=>{keys.add(e.code);if(e.code==='Space')jumpQueued=true;});
addEventListener('keyup',e=>keys.delete(e.code));
function animate(){
  requestAnimationFrame(animate);
  const dt=Math.min(clock.getDelta(),.04);
  if(!paused) update(dt);
  renderer.render(scene,camera);
}
addEventListener('resize',()=>{
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
});
setTimeout(()=>loading.style.display='none',700);
animate();
