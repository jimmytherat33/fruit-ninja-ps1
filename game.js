import * as THREE from './three.module.js';
import { PALETTES } from './textures.js';
import { GLTFLoader } from './GLTFLoader.js?v=2';
import { drawText, textWidth, panel, starBurst } from './pixelui.js';

const rnd=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[(Math.random()*a.length)|0];

// ---------- canvases ----------
const sceneCanvas=document.getElementById('scene');
const bgCanvas=document.getElementById('bg');
const fxCanvas=document.getElementById('fx');
const uiCanvas=document.getElementById('ui');
const bgCtx=bgCanvas.getContext('2d');
const ctx=fxCanvas.getContext('2d');
const uctx=uiCanvas.getContext('2d');
let W=innerWidth, H=innerHeight;

const renderer=new THREE.WebGLRenderer({canvas:sceneCanvas,antialias:false,alpha:true,powerPreference:'high-performance'});
renderer.setPixelRatio(1);
renderer.setClearColor(0x000000,0);
renderer.localClippingEnabled=true;
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(55,1,0.1,100);
camera.position.set(0,0,16); camera.lookAt(0,0,0);
scene.add(new THREE.AmbientLight(0xfff0d0,1.2));
const sunLight=new THREE.DirectionalLight(0xffe1a8,1.5); sunLight.position.set(-6,8,10); scene.add(sunLight);
const fillLight=new THREE.DirectionalLight(0xffb36b,.55); fillLight.position.set(7,-4,5); scene.add(fillLight);

// ---------- procedural 8-bit parallax sky ----------
const BG_W=320, BG_H=180;
const clouds=[{x:20,y:30,s:2},{x:150,y:18,s:1},{x:260,y:44,s:3},{x:80,y:62,s:1},{x:210,y:70,s:2},{x:340,y:28,s:2}];
const birds=[]; for(let i=0;i<7;i++) birds.push({x:Math.random()*BG_W,y:18+Math.random()*48,speed:rnd(7,16),phase:Math.random()*6.28,size:Math.random()<.5?1:2});
const stars=[]; for(let i=0;i<24;i++) stars.push({x:Math.random()*BG_W,y:Math.random()*60,phase:Math.random()*6.28});
const npcs=[];
for(let i=0;i<4;i++) npcs.push({x:Math.random()*BG_W,speed:rnd(7,14)*.5,dir:Math.random()<.5?1:-1,
  phase:Math.random()*6.28,body:pick(['#d8443f','#6a9c3c','#f6a63c','#8b5fbf']),
  hat:pick(['#fff3d6','#2b1a12','#f6a63c']),h:pick([8,9,10])});
function pxRect(c,x,y,w,h,col){ c.fillStyle=col; c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h)); }
function drawSky(t){
  const c=bgCtx;
  const cycle=(t%60)/60, rise=Math.sin(cycle*Math.PI);
  const sunY=Math.round(96-rise*52), sunX=Math.round(60+cycle*200), glow=rise;
  const bands=glow>.3?['#ffd08a','#ffb870','#f59a63','#e9785e','#d4656a','#a85a7c','#6b4a7a']
                       :['#b87a72','#a46a74','#8e5c78','#7a5076','#66466e','#523c64','#3e3058'];
  for(let y=0;y<120;y++){
    const i=Math.min(bands.length-1,Math.floor(y/18));
    pxRect(c,0,y,BG_W,1,bands[i]);
    if((y%2===0)&&i>0) pxRect(c,0,y,BG_W,1,bands[Math.max(0,i-1)]);
  }
  if(glow<.55) for(const s of stars) if(Math.sin(t*3+s.phase)>.4) pxRect(c,s.x,s.y,1,1,'#fff3d6');
  const sr=20+Math.round(glow*8);
  for(let y=-sr;y<=sr;y+=2){ const w=Math.floor(Math.sqrt(Math.max(0,sr*sr-y*y))); pxRect(c,sunX-w,sunY+y,w*2,2,glow>.5?'#fff0c8':'#ffd08a'); }
  if(glow>.6){ const r=sr+Math.round(Math.sin(t*4)*2)+4; for(let y=-r;y<=r;y+=4){ const w=Math.floor(Math.sqrt(Math.max(0,r*r-y*y))); pxRect(c,sunX-w,sunY+y,w*2,1,'#ffcf8a'); } }
  for(const cl of clouds){
    const x=((cl.x-t*6*cl.s)%(BG_W+90)+BG_W+90)%(BG_W+90)-30;
    pxRect(c,x,cl.y,cl.s*18,cl.s*5,'#ffd9b0');
    pxRect(c,x+cl.s*4,cl.y-cl.s*4,cl.s*10,cl.s*5,'#ffd9b0');
    pxRect(c,x+cl.s*8,cl.y-cl.s*7,cl.s*6,cl.s*4,'#ffd9b0');
    pxRect(c,x,cl.y+cl.s*5,cl.s*18,cl.s*2,'#f6b26b');
  }
  for(const b of birds){
    b.x-=b.speed/60; if(b.x<-12){ b.x=BG_W+8; b.y=14+Math.random()*48; }
    const flap=Math.sin(t*9+b.phase)>.0, x=Math.round(b.x), y=Math.round(b.y+Math.sin(t*1.5+b.phase)*3);
    pxRect(c,x,y,b.size,1,'#3e2a2e'); pxRect(c,x-2,y-1,2,1,'#3e2a2e'); pxRect(c,x+b.size,y-1,2,1,'#3e2a2e');
    if(flap){ pxRect(c,x-3,y-2,2,1,'#3e2a2e'); pxRect(c,x+b.size+1,y-2,2,1,'#3e2a2e'); }
  }
  for(let x=0;x<BG_W;x+=4){ const wx=(x+(t*12)%BG_W)%BG_W, h=28+Math.floor(Math.sin(wx*.045)*10+Math.sin(wx*.02)*8); pxRect(c,x,120-h,4,h,'#5a4268'); }
  for(let x=0;x<BG_W;x+=4){ const wx=(x+(t*26)%BG_W)%BG_W, h=16+Math.floor(Math.sin(wx*.06)*6+Math.sin(wx*.03)*5); pxRect(c,x,136-h,4,h,'#8a5a3c'); }
  pxRect(c,0,136,BG_W,BG_H-136,'#6a9c3c'); pxRect(c,0,136,BG_W,3,'#a2c96a');
  const gs=(t*44)%16;
  for(let x=-16;x<BG_W+16;x+=16){ pxRect(c,x-gs,142,2,5,'#4d7a2b'); pxRect(c,x-gs+6,150,2,4,'#4d7a2b'); }
  // cute little NPCs strolling along the ground (Mario Land style)
  for(const n of npcs){
    n.x+=n.dir*n.speed/60;
    if(n.x>BG_W+10) n.x=-10; if(n.x<-10) n.x=BG_W+10;
    const x=Math.round(n.x), y=134-n.h, facing=n.dir, step=Math.sin(t*9+n.phase);
    const leg=step>0?1:0;
    // hat with brim
    pxRect(c,x-2,y-2,6,2,n.hat);
    pxRect(c,x-2,y,6,1,n.hat);
    pxRect(c,x-1,y-3,4,1,n.hat);
    // head
    pxRect(c,x-1,y+1,4,3,'#ffcda0');
    pxRect(c,x+(facing>0?2:-1),y+2,1,1,'#2b1a12');
    // body
    pxRect(c,x-1,y+4,4,4,n.body);
    // arm swinging
    pxRect(c,x+(facing>0?3:-2),y+4+leg,1,2,'#ffcda0');
    // legs
    pxRect(c,x-1,y+8+leg,2,2,'#3e2a2e');
    pxRect(c,x+1,y+8+(1-leg),2,2,'#3e2a2e');
    // tiny shadow
    pxRect(c,x-2,134,6,1,'rgba(27,16,16,.35)');
  }
}

// ---------- 3D models ----------
function pixelateTexture(src,n=32){
  const c=document.createElement('canvas'); c.width=c.height=n;
  const x=c.getContext('2d'); x.imageSmoothingEnabled=false;
  x.drawImage(src.image,0,0,n,n);
  const t=new THREE.CanvasTexture(c);
  t.magFilter=THREE.NearestFilter; t.minFilter=THREE.NearestFilter;
  t.generateMipmaps=false; t.colorSpace=THREE.SRGBColorSpace;
  return t;
}
const gltfLoader=new GLTFLoader(), modelTemplates={}, modelReady={};
for(const k of ['strawberry','orange','watermelon','grape','banana','pineapple','bomb']){
  modelReady[k]=false;
  gltfLoader.load('./models/'+k+'.glb',gltf=>{
    const root=gltf.scene, box=new THREE.Box3().setFromObject(root), size=box.getSize(new THREE.Vector3());
    root.scale.setScalar(4.6/(Math.max(size.x,size.y,size.z)||1));
    // center on the geometric center of all vertices (visual mass), not just the bounding box
    const v=new THREE.Vector3(); let sx=0,sy=0,sz=0,n=0;
    root.updateMatrixWorld(true);
    root.traverse(o=>{ if(o.isMesh&&o.geometry&&o.geometry.attributes.position){
      const a=o.geometry.attributes.position;
      for(let i=0;i<a.count;i++){ v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld); sx+=v.x;sy+=v.y;sz+=v.z;n++; }
    } });
    if(n>0) root.position.sub(new THREE.Vector3(sx/n,sy/n,sz/n));
    else { box.setFromObject(root); root.position.sub(box.getCenter(new THREE.Vector3())); }
    root.traverse(o=>{ if(o.isMesh){ (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{
      if(m.map){ m.map=pixelateTexture(m.map,32); }
      m.flatShading=true; m.needsUpdate=true; }); } });
    modelTemplates[k]=root; modelReady[k]=true;
  },undefined,()=>{ modelReady[k]=true; });
}
function makeFruit(kind,half=0){
  const t=modelTemplates[kind];
  const obj=t?t.clone(true):new THREE.Mesh(new THREE.IcosahedronGeometry(1,0),new THREE.MeshLambertMaterial({color:0xcccccc}));
  obj.traverse(o=>{ if(o.isMesh) o.material=Array.isArray(o.material)?o.material.map(m=>m.clone()):o.material.clone(); });
  if(half){ const clip=new THREE.Plane(new THREE.Vector3(half<0?-1:1,0,0),0);
    obj.traverse(o=>{ if(o.isMesh) (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{m.clippingPlanes=[clip];m.side=THREE.DoubleSide;}); });
    obj.userData.clipPlane=clip; }
  return obj;
}

// ---------- state ----------
const KINDS=['strawberry','orange','watermelon','grape','banana','pineapple'];
let state='menu', mode='classic', score=0, best=+(localStorage.getItem('fnBest')||0), showOptions=false;
let lives=3, timeLeft=60, elapsed=0;
let fruits=[], halves=[], particles=[], splats=[], rings=[], bolts=[], floaters=[];
let last=performance.now(), spawnTimer=0, comboCount=0, comboTimer=0;
let blade=[], down=false, shake=0, hitStop=0;
let introT=0, announceT=0, announceMsg='', dangerT=0, comboFlash=0;
const pointer=new THREE.Vector2(-10,-10), prevPointer=new THREE.Vector2(-10,-10);

// ---------- audio ----------
const settings={sfx:localStorage.getItem('fnSfx')!=='0',music:localStorage.getItem('fnMusic')!=='0',
  sfxVol:+(localStorage.getItem('fnSfxVol')??.7),musicVol:+(localStorage.getItem('fnMusicVol')??.3)};
const sounds={};
for(const [name,file] of Object.entries({slice:'slice',splat:'splat',bomb:'explosion',zap:'zap',score:'score',swoosh:'swoosh'})){
  const a=new Audio('./audio/'+file+'.mp3'); a.preload='auto'; sounds[name]=a;
}
const activeAudio=new Set(), soundLast={};
const COOLDOWN={slice:.16,splat:.22,score:.5,bomb:.8,zap:.8,swoosh:.28};
const BASE_VOL={slice:.6,splat:.3,bomb:.6,zap:.35,score:.12,swoosh:.32};
function play(name,rate=1,vol,force=false){
  if(!settings.sfx) return;
  const a=sounds[name]; if(!a) return;
  const t=performance.now()/1000;
  if(!force&&soundLast[name]&&t-soundLast[name]<(COOLDOWN[name]||.2)) return;
  soundLast[name]=t;
  try{ const n=a.cloneNode(); activeAudio.add(n); n.onended=()=>activeAudio.delete(n);
    n.playbackRate=rate; n.volume=(vol??BASE_VOL[name])*settings.sfxVol;
    const p=n.play(); if(p&&p.catch)p.catch(()=>activeAudio.delete(n)); }catch(e){}
}
function stopAllAudio(){ for(const a of activeAudio){try{a.pause();a.currentTime=0;}catch(e){}} activeAudio.clear(); for(const k in soundLast) delete soundLast[k]; }
const sndSlice=()=>{ play('slice',rnd(.95,1.08)); play('splat',rnd(.9,1.1)); };
const sndBomb=()=>{ play('bomb',1); play('zap',rnd(1.05,1.2)); };
const sndCombo=()=>play('score',1);
function announce(msg){ announceMsg=msg; announceT=1.2; }

// ---------- chiptune background music (WebAudio, no files) ----------
let actx=null, musicGain=null, musicTimer=null, musicStep=0;
const MELODY=[0,4,7,12,7,4,0,4, 5,9,12,17,12,9,5,9,
              2,5,9,14,9,5,2,5, 0,4,7,12,11,7,4,2];
const BASS=[-12,-12,-12,-12,-10,-10,-10,-10,-8,-8,-8,-8,-12,-12,-12,-12];
function midi(n){ return 220*Math.pow(2,n/12); }
function note(freq,dur,type,gain,t0){
  if(!actx) return;
  const o=actx.createOscillator(), g=actx.createGain();
  o.type=type; o.frequency.setValueAtTime(freq,t0);
  g.gain.setValueAtTime(0,t0);
  g.gain.linearRampToValueAtTime(gain,t0+.01);
  g.gain.exponentialRampToValueAtTime(.001,t0+dur);
  o.connect(g); g.connect(musicGain); o.start(t0); o.stop(t0+dur+.02);
}
function musicTick(){
  if(!actx||!settings.music) return;
  const t0=actx.currentTime+.05, step=musicStep%32, beat=.16;
  note(midi(MELODY[step]+12),beat*.85,'square',.16,t0);
  if(step%2===0) note(midi(BASS[(step/2)|0]),beat*1.6,'triangle',.28,t0);
  if(step%4===0) note(midi(MELODY[step]+24),beat*.3,'square',.05,t0);
  musicStep++;
}
function startMusic(){
  if(!settings.music||musicTimer) return;
  try{
    if(!actx) actx=new (window.AudioContext||window.webkitAudioContext)();
    if(actx.state==='suspended') actx.resume();
    musicGain=actx.createGain(); musicGain.gain.value=settings.musicVol; musicGain.connect(actx.destination);
    musicTimer=setInterval(musicTick,160); musicTick();
  }catch(e){}
}
function stopMusic(){ if(musicTimer){clearInterval(musicTimer);musicTimer=null;} if(musicGain){try{musicGain.disconnect();}catch(e){} musicGain=null;} }
function setMusicVolume(){ if(musicGain) musicGain.gain.value=settings.musicVol; }
function saveSettings(){
  localStorage.setItem('fnSfx',settings.sfx?'1':'0');
  localStorage.setItem('fnMusic',settings.music?'1':'0');
  localStorage.setItem('fnSfxVol',settings.sfxVol);
  localStorage.setItem('fnMusicVol',settings.musicVol);
}

function toScreen(v){ const p=v.clone().project(camera); return {x:(p.x*.5+.5)*W,y:(-p.y*.5+.5)*H}; }

// ---------- spawning ----------
function spawn(){
  if(!Object.keys(modelTemplates).length) return;
  const diff=Math.min(1,elapsed/45);
  const isBomb=mode==='classic'&&Math.random()<(.06+diff*.24);
  const kind=isBomb?'bomb':pick(KINDS), mesh=makeFruit(kind);
  mesh.position.set(rnd(-8.5,8.5),-9.2,rnd(-1.5,1.5));
  const spin=new THREE.Vector3(rnd(-.14,.14),rnd(-.18,.18),rnd(-.1,.1));
  const vel=new THREE.Vector3(-mesh.position.x*.16+rnd(-.8,.8),rnd(22+diff*5,25+diff*6),0);
  if(isBomb){ const glow=new THREE.PointLight(0xff5a2a,1.5,8); mesh.add(glow); mesh.userData.glow=glow; }
  scene.add(mesh);
  fruits.push({kind,mesh,vel,spin,bomb:isBomb,radius:kind==='banana'?1:1.15,dead:false,sliced:false,spinPhase:rnd(0,6.28)});
}

// ---------- slicing ----------
function segmentHit(a,b,p,r){
  const vx=b.x-a.x,vy=b.y-a.y,wx=p.x-a.x,wy=p.y-a.y,len=vx*vx+vy*vy;
  const t=len?Math.max(0,Math.min(1,(wx*vx+wy*vy)/len)):0;
  const dx=a.x+vx*t-p.x,dy=a.y+vy*t-p.y;
  return dx*dx+dy*dy<r*r;
}
function sliceFruit(f,px,py){
  f.sliced=true; scene.remove(f.mesh);
  const p=f.mesh.position;
  const base=f.bomb?'#4a3f3f':PALETTES[f.kind].base, light=f.bomb?'#ffd86b':PALETTES[f.kind].light;
  if(f.bomb){
    sndBomb(); lives--; flash(); shake=2.2; hitStop=.12; dangerT=.8; announce('BOOM!');
    burst(px,py,['#ffd86b','#f6a63c','#ff6b35','#3a3232','#fff3d6'],150,18);
    for(let i=0;i<12;i++) lightning(px,py);
    rings.push({x:px,y:py,r:8,max:300,life:.8,color:'#ffd86b'});
    rings.push({x:px,y:py,r:2,max:180,life:.5,color:'#ff6b35'});
    rings.push({x:px,y:py,r:4,max:110,life:.35,color:'#fff3d6'});
    floatText(px,py-30,'BOOM!','#ff6b35');
    if(lives<=0) endGame();
  }else{
    comboCount++; comboTimer=1;
    const pts=10*Math.min(comboCount,5); score+=pts; sndSlice(); if(comboCount>=2) sndCombo(comboCount);
    burst(px,py,[base,light,PALETTES[f.kind].shade||base,'#fff3d6'],56,11);
    for(let i=0;i<4;i++) lightning(px,py,base,.4);
    for(let i=0;i<10;i++) spark(px+rnd(-14,14),py+rnd(-14,14));
    splats.push({x:px,y:py,r:rnd(18,34),color:base,life:1.2});
    rings.push({x:px,y:py,r:4,max:90,life:.4,color:light});
    floatText(px,py-20,'+'+pts,'#fff3d6');
    if(comboCount>=2){ comboFlash=1.2; }
    for(const side of [-1,1]){
      const h=makeFruit(f.kind,side); h.position.copy(p); scene.add(h);
      halves.push({mesh:h,vel:new THREE.Vector3(side*rnd(2.2,4.2),rnd(3,6),0),spin:side*rnd(-.25,-.05),life:1.6});
    }
  }
  f.dead=true;
}
function burst(x,y,colors,n,speed){
  for(let i=0;i<n;i++){ const a=rnd(0,6.28),s=rnd(1,speed);
    particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-1,life:rnd(.5,1.2),color:pick(colors),size:rnd(2,6)|0,gravity:rnd(14,24)}); }
}
function lightning(x,y,color='#ffd86b',life=.5){
  const pts=[]; let cx=x,cy=y; const a=rnd(0,6.28),len=rnd(60,150),steps=4+((Math.random()*4)|0);
  for(let i=0;i<steps;i++){ pts.push({x:cx,y:cy}); cx+=Math.cos(a)*len/steps+rnd(-16,16); cy+=Math.sin(a)*len/steps+rnd(-16,16); }
  pts.push({x:cx,y:cy}); bolts.push({pts,color,life,max:life});
}
function floatText(x,y,text,color){ floaters.push({x,y,text,color,life:1,vy:-32}); }
function spark(x,y){ particles.push({x:x+rnd(-6,6),y:y+rnd(-6,6),vx:rnd(-1.5,1.5),vy:rnd(-1.5,1.5),life:rnd(.2,.45),color:Math.random()<.5?'#fff3d6':'#ffd07a',size:rnd(1,3)|0,gravity:6}); }
function flash(){ const f=document.getElementById('flash'); f.classList.remove('hit'); void f.offsetWidth; f.classList.add('hit'); }

// ---------- game flow ----------
function startGame(which){
  stopAllAudio(); startMusic(); mode=which; score=0; lives=3; timeLeft=60; elapsed=0; comboCount=0; comboTimer=0; spawnTimer=.5;
  [...fruits,...halves].forEach(f=>scene.remove(f.mesh)); fruits=[]; halves=[];
  particles=[]; splats=[]; rings=[]; bolts=[]; floaters=[]; blade=[];
  state='intro'; introT=0; announce('READY?'); play('bomb',.8,.25);
}
function endGame(){
  stopAllAudio(); stopMusic(); state='result';
  if(score>best){ best=score; localStorage.setItem('fnBest',best); }
}
function backToMenu(){ stopAllAudio(); stopMusic(); state='menu'; }

// ---------- input ----------
function track(e){
  const t=e.touches?e.touches[0]:e; if(!t) return;
  prevPointer.copy(pointer); pointer.set(t.clientX,t.clientY);
  if(down){
    blade.push({x:pointer.x,y:pointer.y,life:.22}); if(blade.length>12) blade.shift();
    const dx=pointer.x-prevPointer.x,dy=pointer.y-prevPointer.y;
    if(dx*dx+dy*dy>60){ play('swoosh',rnd(.92,1.12),.32); if(Math.random()<.7) spark(pointer.x,pointer.y); }
  }
}
function uiClick(x,y){
  const ux=x/W*UI_W, uy=y/H*UI_H;
  if(showOptions){
    if(uy>48&&uy<66){ settings.sfx=!settings.sfx; saveSettings(); return true; }
    if(uy>70&&uy<88){ settings.music=!settings.music; saveSettings();
      if(settings.music){ if(state==='playing'||state==='intro') startMusic(); } else stopMusic(); return true; }
    if(uy>94&&uy<110){ settings.sfxVol=settings.sfxVol>.5?0:1; saveSettings(); return true; }
    if(uy>114&&uy<130){ settings.musicVol=settings.musicVol>.15?0:.4; saveSettings(); setMusicVolume(); return true; }
    if(uy>140&&uy<158){ showOptions=false; return true; }
    return true;
  }
  if(state==='menu'){
    if(uy>95&&uy<110){ startGame('classic'); return true; }
    if(uy>114&&uy<129){ startGame('zen'); return true; }
    if(uy>142&&uy<156){ showOptions=true; return true; }
  } else if(state==='result'){
    if(uy>106&&uy<122){ startGame(mode); return true; }
    if(uy>126&&uy<142){ backToMenu(); return true; }
  } else if(state==='playing'){
    if(ux>288&&uy<20){ showOptions=true; return true; }
  }
  return false;
}
document.getElementById('clickCatcher').addEventListener('pointerdown',e=>{
  if(uiClick(e.clientX,e.clientY)) return;
  down=true; blade=[]; track(e);
});
window.addEventListener('pointermove',e=>{ if(down) track(e); });
window.addEventListener('pointerup',()=>{ down=false; });
window.addEventListener('pointercancel',()=>{ down=false; });

// ---------- resize ----------
const PSX_W=480,PSX_H=270,UI_W=320,UI_H=180;
function resize(){
  W=innerWidth;H=innerHeight;
  renderer.setSize(PSX_W,PSX_H,false);
  camera.aspect=W/H;camera.updateProjectionMatrix();
  fxCanvas.width=PSX_W;fxCanvas.height=PSX_H;
  bgCanvas.width=BG_W;bgCanvas.height=BG_H;
  uiCanvas.width=UI_W;uiCanvas.height=UI_H;
  ctx.imageSmoothingEnabled=false;bgCtx.imageSmoothingEnabled=false;uctx.imageSmoothingEnabled=false;
}
addEventListener('resize',resize);resize();

// ---------- pixel UI drawing ----------
function uiText(s,x,y,px,color,shadow){ drawText(uctx,s,x,y,px,color,shadow); }
function drawUI(dt){
  const c=uctx; c.clearRect(0,0,UI_W,UI_H);
  if(state==='menu'){
    pxRect(c,40,22,240,136,'rgba(27,16,16,.85)');
    panel(c,40,22,240,136,'#2b1a12','#ffd86b',2);
    uiText('FRUIT NINJA',62,36,3,'#d8443f','#1b1010');
    uiText('PS1 EDITION',104,64,1,'#ffd86b');
    uiText('A SLICE OF SUMMER',78,80,1,'#fff3d6');
    panel(c,70,95,180,15,'#f6a63c','#1b1010',2);
    uiText('CLASSIC 60S',92,99,1,'#2b1a12');
    panel(c,70,114,180,15,'#ffe0a3','#1b1010',2);
    uiText('ZEN RELAX',100,118,1,'#2b1a12');
    uiText('DRAG TO SLICE',86,134,1,'#ffd86b');
    panel(c,112,145,96,12,'#3a2118','#fff3d6',1);
    uiText('OPTIONS',126,147,1,'#fff3d6');
  } else if(state==='intro'){
    const p=Math.min(1,introT/.6);
    pxRect(c,0,0,UI_W,UI_H,'rgba(27,16,16,.88)');
    uiText('ROUND 1',108,30,3,'#fff3d6','#d8443f');
    panel(c,24,62,110,48,'#3a2118','#fff3d6',2);
    panel(c,186,62,110,48,'#3a2118','#fff3d6',2);
    uiText('YOU',58,72,2,'#f6a63c');
    uiText('THE BLADE',38,94,1,'#fff3d6');
    uiText('FRUIT',212,72,2,'#d8443f');
    uiText('THE BUNCH',198,94,1,'#fff3d6');
    uiText('VS',148,74,3,'#ff6b35','#1b1010');
    if(introT>1.4){
      const s=1+Math.sin(introT*14)*.12;
      uiText('FIGHT!',120,126,Math.round(4*s),'#fff3d6','#d8443f');
    }
  } else if(state==='playing'||state==='result'){
    panel(c,4,4,80,22,'#2b1a12','#fff3d6',1);
    uiText('SCORE',8,7,1,'#ffd86b'); uiText(String(score),8,16,1,'#fff3d6');
    panel(c,88,4,80,22,'#2b1a12','#fff3d6',1);
    uiText('BEST',92,7,1,'#ffd86b'); uiText(String(best),92,16,1,'#fff3d6');
    panel(c,236,4,80,22,'#2b1a12','#fff3d6',1);
    uiText(mode==='zen'?'ZEN':'TIME',240,7,1,'#ffd86b');
    uiText(mode==='zen'?'--':String(Math.ceil(timeLeft)),240,16,1,'#fff3d6');
    for(let i=0;i<3;i++) starBurst(c,250+i*14,36,5,i<lives?'#d8443f':'#5a3c3c');
    uiText('O',305,7,1,'#ffd86b');
    if(comboFlash>0){ uiText(comboCount+' COMBO!',96,52,2,'#ffd86b','#1b1010'); }
    if(announceT>0){ uiText(announceMsg,Math.round(160-textWidth(announceMsg,2)/2),68,2,'#fff3d6','#d8443f'); }
    if(dangerT>0&&Math.sin(performance.now()/40)>0){ uiText('DANGER!',104,90,3,'#ff6b35','#1b1010'); }
    if(state==='result'){
      pxRect(c,0,0,UI_W,UI_H,'rgba(27,16,16,.82)');
      panel(c,60,28,200,124,'#2b1a12','#ffd86b',2);
      uiText('TIME UP!',84,40,3,'#d8443f','#1b1010');
      uiText(String(score),132,70,4,'#fff3d6');
      uiText('POINTS',132,98,1,'#ffd86b');
      panel(c,78,106,164,16,'#f6a63c','#1b1010',2); uiText('PLAY AGAIN',94,110,1,'#2b1a12');
      panel(c,78,126,164,16,'#ffe0a3','#1b1010',2); uiText('MENU',138,130,1,'#2b1a12');
    }
  }
  if(showOptions){
    pxRect(c,0,0,UI_W,UI_H,'rgba(27,16,16,.9)');
    panel(c,50,20,220,142,'#2b1a12','#ffd86b',2);
    uiText('OPTIONS',132,30,2,'#ffd86b');
    uiText('SOUND FX',62,50,1,'#fff3d6');
    panel(c,196,47,58,15,settings.sfx?'#6a9c3c':'#5a3c3c','#1b1010',1);
    uiText(settings.sfx?'ON':'OFF',212,51,1,'#fff3d6');
    uiText('MUSIC',62,72,1,'#fff3d6');
    panel(c,196,69,58,15,settings.music?'#6a9c3c':'#5a3c3c','#1b1010',1);
    uiText(settings.music?'ON':'OFF',212,73,1,'#fff3d6');
    uiText('FX VOL',62,96,1,'#fff3d6');
    panel(c,196,93,58,15,'#3a2118','#1b1010',1);
    uiText(settings.sfxVol>.5?'HIGH':'LOW',207,97,1,'#fff3d6');
    uiText('MUS VOL',62,116,1,'#fff3d6');
    panel(c,196,113,58,15,'#3a2118','#1b1010',1);
    uiText(settings.musicVol>.15?'HIGH':'OFF',207,117,1,'#fff3d6');
    panel(c,100,140,120,16,'#f6a63c','#1b1010',2);
    uiText('BACK',138,144,1,'#2b1a12');
  }
}

// ---------- loop ----------
function loop(now){
  requestAnimationFrame(loop);
  let dt=Math.min((now-last)/1000,.05); last=now;
  if(hitStop>0){ hitStop-=dt; dt*=.15; }
  const t=now/1000;
  drawSky(t);

  if(state==='intro'){
    introT+=dt;
    if(introT>2.5){ state='playing'; announce('FIGHT!'); }
  }
  if(state==='playing'){
    elapsed+=dt;
    if(mode==='classic'){ timeLeft=Math.max(0,60-elapsed); if(timeLeft<=0) endGame(); }
    spawnTimer-=dt;
    if(spawnTimer<=0){ spawn(); if(Math.random()<Math.min(.5,elapsed/70)) spawn(); spawnTimer=Math.max(.22,rnd(.8,1.3)-elapsed*.012); }
    if(comboTimer>0){ comboTimer-=dt; if(comboTimer<=0) comboCount=0; }
    for(const f of fruits){
      if(f.dead) continue;
      f.vel.y-=17*dt; f.mesh.position.addScaledVector(f.vel,dt);
      f.mesh.rotation.x+=f.spin.x; f.mesh.rotation.y+=f.spin.y; f.mesh.rotation.z+=f.spin.z;
      f.mesh.position.x+=Math.sin(t*23+f.spinPhase)*.01;
      if(f.mesh.userData.glow) f.mesh.userData.glow.intensity=1.2+Math.sin(now/90)*.7;
      if(f.bomb&&Math.random()<.55){ const s=toScreen(f.mesh.position);
        particles.push({x:s.x+rnd(-14,14),y:s.y+rnd(-14,14),vx:rnd(-.6,.6),vy:rnd(-2.5,-.5),life:rnd(.2,.5),color:pick(['#ff6b35','#ffd86b','#f6a63c','#fff3d6']),size:rnd(1,4)|0,gravity:-4}); }
      if(f.mesh.position.y<-11){ scene.remove(f.mesh); f.dead=true; f.sliced=true;
        if(!f.bomb){ comboCount=0; comboTimer=0; if(mode==='classic'){ lives--; if(lives<=0) endGame(); } } }
    }
    if(down&&blade.length>=2){
      for(const f of fruits){
        if(f.dead||f.sliced) continue;
        const s=toScreen(f.mesh.position);
        const sr=(f.radius/(camera.position.z-f.mesh.position.z))*(H/(2*Math.tan(camera.fov*Math.PI/360)))*1.35;
        for(let i=1;i<blade.length;i++) if(segmentHit(blade[i-1],blade[i],s,sr)){ sliceFruit(f,blade[i].x,blade[i].y); break; }
      }
    }
    fruits=fruits.filter(f=>!f.dead);
    for(const h of halves){
      h.vel.y-=22*dt; h.mesh.position.addScaledVector(h.vel,dt); h.mesh.rotation.z+=h.spin;
      if(h.mesh.userData.clipPlane){ const n=h.mesh.userData.clipPlane.normal; h.mesh.userData.clipPlane.constant=-(n.x*h.mesh.position.x+n.y*h.mesh.position.y+n.z*h.mesh.position.z); }
      h.life-=dt; const op=Math.min(1,h.life*1.4);
      h.mesh.traverse(o=>{ if(o.isMesh)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{m.transparent=true;m.opacity=op;}); });
    }
    halves=halves.filter(h=>{ if(h.life<=0){scene.remove(h.mesh);return false;} return true; });
  }

  particles=particles.filter(p=>p.life>0); splats=splats.filter(s=>s.life>0);
  rings=rings.filter(r=>r.life>0); bolts=bolts.filter(b=>b.life>0); floaters=floaters.filter(f=>f.life>0);
  for(const p of particles){ p.life-=dt; p.vy+=(p.gravity||18)*dt; p.x+=p.vx; p.y+=p.vy; }
  for(const s of splats) s.life-=dt;
  for(const r of rings){ r.life-=dt; r.r+=(r.max-r.r)*Math.min(1,dt*8); }
  for(const b of bolts) b.life-=dt;
  for(const f of floaters){ f.life-=dt; f.y+=f.vy*dt; }
  for(const b of blade) b.life-=dt; blade=blade.filter(b=>b.life>0);
  if(announceT>0) announceT-=dt;
  if(dangerT>0) dangerT-=dt;
  if(comboFlash>0) comboFlash-=dt;

  if(shake>0){ shake=Math.max(0,shake-dt*1.6); camera.position.x=rnd(-shake,shake)*.5; camera.position.y=rnd(-shake,shake)*.5; }
  else { camera.position.x=0;camera.position.y=0; }
  camera.lookAt(0,0,0);
  renderer.render(scene,camera);
  drawFx(); drawUI(dt);
}
function drawFx(){
  ctx.setTransform(PSX_W/W,0,0,PSX_H/H,0,0);
  ctx.clearRect(0,0,W,H);
  for(const s of splats){ ctx.globalAlpha=Math.min(.5,s.life*.45);ctx.fillStyle=s.color;ctx.fillRect(Math.floor(s.x-s.r),Math.floor(s.y-s.r/2),Math.floor(s.r*2),Math.floor(s.r)); }
  ctx.globalAlpha=1;
  for(const p of particles){ ctx.globalAlpha=Math.max(0,Math.min(1,p.life*1.6));ctx.fillStyle=p.color;ctx.fillRect(Math.floor(p.x),Math.floor(p.y),p.size,p.size); }
  ctx.globalAlpha=1;
  for(const r of rings){ ctx.globalAlpha=Math.max(0,r.life*1.4);ctx.strokeStyle=r.color;ctx.lineWidth=Math.max(1,4*r.life);ctx.beginPath();ctx.arc(r.x,r.y,r.r,0,6.28);ctx.stroke(); }
  ctx.globalAlpha=1;
  for(const b of bolts){ ctx.globalAlpha=Math.max(0,b.life/b.max);ctx.strokeStyle=b.color;ctx.lineWidth=2;ctx.beginPath();b.pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.stroke(); }
  ctx.globalAlpha=1;
  for(const f of floaters){ ctx.globalAlpha=Math.max(0,Math.min(1,f.life*1.6));ctx.font='16px monospace';ctx.textAlign='center';ctx.fillStyle='#1b1010';ctx.fillText(f.text,f.x+2,f.y+2);ctx.fillStyle=f.color;ctx.fillText(f.text,f.x,f.y); }
  ctx.globalAlpha=1;ctx.textAlign='start';
  if(blade.length>1){ for(let i=1;i<blade.length;i++){ const a=blade[i-1],b=blade[i];ctx.strokeStyle=i%2?'#fff3d6':'#ffd07a';ctx.lineWidth=Math.max(1,Math.floor(12*i/blade.length));ctx.beginPath();ctx.moveTo(Math.floor(a.x),Math.floor(a.y));ctx.lineTo(Math.floor(b.x),Math.floor(b.y));ctx.stroke(); } }
}

function checkLoaded(){
  if(Object.values(modelReady).every(Boolean)){ document.getElementById('loading').classList.add('hidden'); }
  else setTimeout(checkLoaded,200);
}
checkLoaded();
requestAnimationFrame(loop);
