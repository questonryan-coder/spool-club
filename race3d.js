/* v9813 3D RACE VIEW — Three.js/WebGL race scene inside the standard
   drag layout. Driven by the game's own race state via the one-line
   window.__spoolRace3dHook feed in index.html (same physics, HUD, tree,
   buttons — only the scene rendering swaps). Active only when BOTH cars
   have GLB models (art/3d/) and WebGL works; otherwise the 2D canvas
   view runs untouched. Owner GO Dec 17, 2026 15:24 MST: staged tremble,
   exhaust puffs (this view only), tree, launch squat, true wheel spin +
   blur discs, gold launch sparks, tire smoke, wet-asphalt track,
   tracking camera with push-in, nitrous flare. */
(function(){
"use strict";
var MODELS=(window.__spoolModels)||{roadster2:1,zr1:1,hazardcrx:1,zr1xv4e:1,rx7:1,r33:1};
var failed=false, inited=false, mod=null, S=null, lastHook=0, active=false;
var carCache={}, spinWheels={you:[],riv:[]}, parts={you:null,riv:null}, sparks={you:null,riv:null};

function softTexture(THREE){
  var c=document.createElement("canvas"); c.width=c.height=64;
  var x=c.getContext("2d");
  var g=x.createRadialGradient(32,32,2,32,32,30);
  g.addColorStop(0,"rgba(255,255,255,.85)"); g.addColorStop(0.55,"rgba(255,255,255,.32)"); g.addColorStop(1,"rgba(255,255,255,0)");
  x.fillStyle=g; x.fillRect(0,0,64,64);
  return new THREE.CanvasTexture(c);
}
function trackTexture(THREE){
  var c=document.createElement("canvas"); c.width=1024; c.height=256;
  var x=c.getContext("2d");
  x.fillStyle="#10131b"; x.fillRect(0,0,1024,256);
  for(var i=0;i<2600;i++){ x.fillStyle="rgba(255,255,255,"+(Math.random()*0.05)+")";
    x.fillRect(Math.random()*1024, Math.random()*256, 1.6, 1.6); }
  for(var j=0;j<900;j++){ x.fillStyle="rgba(0,0,0,"+(Math.random()*0.16)+")";
    x.fillRect(Math.random()*1024, Math.random()*256, 2.2, 1.4); }
  /* lane bands: far lane rows 28..108, near lane rows 148..228 */
  x.fillStyle="rgba(190,205,235,0.05)"; x.fillRect(0,28,1024,80); x.fillRect(0,148,1024,80);
  x.fillStyle="rgba(0,0,0,0.20)"; x.fillRect(0,52,1024,34); x.fillRect(0,172,1024,34); /* rubber grooves */
  x.fillStyle="rgba(245,184,65,0.92)"; x.fillRect(0,124,1024,5);   /* gold center line */
  x.fillStyle="rgba(235,240,248,0.75)"; x.fillRect(0,14,1024,4); x.fillRect(0,238,1024,4);
  x.fillStyle="rgba(235,240,248,0.55)";
  for(var d=0;d<1024;d+=128){ x.fillRect(d,108,64,3); x.fillRect(d+64,145,64,3); } /* lane dashes */
  var t=new THREE.CanvasTexture(c);
  t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(14,1);
  t.anisotropy=4; t.colorSpace=THREE.SRGBColorSpace;
  return t;
}
function makeParticles(THREE, n, color, size, additive){
  var geo=new THREE.BufferGeometry();
  var pos=new Float32Array(n*3), dat=[];
  for(var i=0;i<n;i++){ pos[i*3+1]=-50; dat.push({life:0,max:1,vx:0,vy:0,vz:0,grow:1}); }
  geo.setAttribute("position", new THREE.BufferAttribute(pos,3));
  var mat=new THREE.PointsMaterial({color:color, size:size, map:softTexture(THREE),
    transparent:true, opacity:additive?0.95:0.34, depthWrite:false,
    blending:additive?THREE.AdditiveBlending:THREE.NormalBlending, sizeAttenuation:true});
  var pts=new THREE.Points(geo,mat); pts.frustumCulled=false;
  return {pts:pts, pos:pos, dat:dat, next:0, geo:geo};
}
function spawn(P, x,y,z, vx,vy,vz, life, grow){
  var d=P.dat[P.next]; P.next=(P.next+1)%P.dat.length;
  d.life=life; d.max=life; d.vx=vx; d.vy=vy; d.vz=vz; d.grow=grow||1;
  var i=P.dat.indexOf(d);
  P.pos[i*3]=x; P.pos[i*3+1]=y; P.pos[i*3+2]=z;
}
function stepParticles(P, dt, grav){
  for(var i=0;i<P.dat.length;i++){ var d=P.dat[i];
    if(d.life<=0) continue;
    d.life-=dt;
    if(d.life<=0){ P.pos[i*3+1]=-50; continue; }
    d.vy+=grav*dt;
    P.pos[i*3]+=d.vx*dt; P.pos[i*3+1]+=d.vy*dt; P.pos[i*3+2]+=d.vz*dt;
  }
  P.geo.attributes.position.needsUpdate=true;
}

function hook(st){
  lastHook=performance.now();
  if(failed || !st || !st.you || !st.riv) return;
  if(!MODELS[st.you.id] || !MODELS[st.riv.id]){ deactivate(); return; }
  if(!inited){ init(st); return; }
  if(S){
    if(S.curYou!==st.you.id){ S.curYou=st.you.id; loadCar("you", st.you.id); }
    if(S.curRiv!==st.riv.id){ S.curRiv=st.riv.id; loadCar("riv", st.riv.id); }
  }
  activate();
  S.feed=st;
}
window.__spoolRace3dHook=hook;

var initFails=0;
function init(st){
  inited=true;
  import("./vendor/three/three.module.min.js").then(function(THREE){
    return import("./vendor/three/addons/GLTFLoader.js").then(function(GL){
      mod={THREE:THREE, GLTFLoader:GL.GLTFLoader};
      build(st);
    });
  }).catch(function(e){
    /* transient module-fetch failures retry; only repeated failure
       disables the 3D view for the session (2D keeps working either way) */
    initFails++; inited=false;
    if(window.console) console.warn("race3d init retry", initFails, e && e.message);
    if(initFails>=3){ failed=true; }
  });
}
function build(st){
  var THREE=mod.THREE;
  var cv2d=document.getElementById("drag-canvas");
  var host=cv2d && cv2d.parentElement;
  if(!host){ failed=true; return; }
  var renderer;
  try{ renderer=new THREE.WebGLRenderer({antialias:true, alpha:false, powerPreference:"high-performance"}); }
  catch(e){ failed=true; return; }
  var softwareGL=false;
  try{ var glx=renderer.getContext(); var dbg=glx.getExtension("WEBGL_debug_renderer_info");
    var rstr=dbg?String(glx.getParameter(dbg.UNMASKED_RENDERER_WEBGL)):"";
    softwareGL=/swiftshader|llvmpipe|software/i.test(rstr); }catch(e){}
  renderer.setPixelRatio(Math.min(1.75, window.devicePixelRatio||1));
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.12;
  var el=renderer.domElement;
  el.id="race3d-canvas";
  el.style.cssText="position:absolute;inset:0;width:100%;height:100%;display:none;pointer-events:none;z-index:2";
  host.appendChild(el);
  var scene=new THREE.Scene();
  scene.background=new THREE.Color(0x05070c);
  scene.fog=new THREE.Fog(0x05070c, 34, 130);
  var cam=new THREE.PerspectiveCamera(52, 1.6, 0.1, 300);
  scene.add(new THREE.HemisphereLight(0x46587e, 0x0c0e14, 1.75));
  var key=new THREE.DirectionalLight(0xf5b841, 2.8); key.position.set(-6,-4,7); scene.add(key);
  var fill=new THREE.DirectionalLight(0x00f0ff, 1.15); fill.position.set(6,-3,3); scene.add(fill);
  var rim=new THREE.DirectionalLight(0xff1e8a, 1.5); rim.position.set(-3,6,4); scene.add(rim);
  var back=new THREE.DirectionalLight(0xbfd0ff, 1.1); back.position.set(2,-6,-5); scene.add(back);
  /* track — glossy wet asphalt; semi-transparent so the mirrored car
     reflections beneath read through it (real reflected geometry) */
  var tex=trackTexture(THREE);
  var ground=new THREE.Mesh(new THREE.PlaneGeometry(560, 34),
    new THREE.MeshStandardMaterial({map:tex, roughness:0.26, metalness:0.6, color:0xb9c2d4,
      transparent:true, opacity:0.88, depthWrite:false}));
  ground.rotation.x=-Math.PI/2; ground.position.set(0,0,0); ground.renderOrder=2; scene.add(ground);
  /* sky backdrop plane (far behind the stadium) */
  var bc=document.createElement("canvas"); bc.width=64; bc.height=256;
  var bx=bc.getContext("2d"); var bg=bx.createLinearGradient(0,0,0,256);
  bg.addColorStop(0,"#0a1430"); bg.addColorStop(0.55,"#0a0f22"); bg.addColorStop(1,"#05070c");
  bx.fillStyle=bg; bx.fillRect(0,0,64,256);
  var btex=new THREE.CanvasTexture(bc); btex.colorSpace=THREE.SRGBColorSpace;
  var wall=new THREE.Mesh(new THREE.PlaneGeometry(560, 30), new THREE.MeshBasicMaterial({map:btex, fog:false}));
  wall.position.set(0, 10, -26); scene.add(wall);
  /* STADIUM: tiered stands + instanced crowd billboards + light poles +
     string lights — real 3D environment, one draw call for the crowd */
  var standMat=new THREE.MeshStandardMaterial({color:0x182540, roughness:0.9, metalness:0.1});
  var tierZ=[];
  for(var ti=0;ti<4;ti++){
    var tier=new THREE.Mesh(new THREE.BoxGeometry(190, 1.15, 2.3), standMat);
    tier.position.set(0, 1.05+ti*1.18, -11.2-ti*2.0);
    scene.add(tier); tierZ.push({y:1.62+ti*1.18, z:-11.2-ti*2.0});
  }
  var cc=document.createElement("canvas"); cc.width=cc.height=64;
  var cx2d=cc.getContext("2d");
  cx2d.fillStyle="#ffffff";
  cx2d.beginPath(); cx2d.arc(32,20,10,0,7); cx2d.fill();
  cx2d.beginPath(); cx2d.ellipse(32,48,17,15,0,Math.PI,0); cx2d.fill();
  var ctex=new THREE.CanvasTexture(cc);
  var crowd=new THREE.InstancedMesh(new THREE.PlaneGeometry(0.58,0.78),
    new THREE.MeshBasicMaterial({map:ctex, transparent:true, alphaTest:0.3}), 720);
  var dummy=new THREE.Object3D(), ccol=new THREE.Color();
  var shirtPal=[0xd8d3c8,0x7a4a8f,0x2a6db0,0xb03a5a,0x3f9e6b,0xd8a03c,0x8892a8,0xe8ecf1,0x5a7fd6,0xc45a2a];
  for(var ci3=0;ci3<720;ci3++){
    var tr=tierZ[ci3%4];
    dummy.position.set(-92+Math.random()*184, tr.y+0.28, tr.z+(Math.random()-0.5)*1.5);
    dummy.rotation.set(0,0,0);
    var sc3=0.85+Math.random()*0.4; dummy.scale.set(sc3,sc3,sc3);
    dummy.updateMatrix();
    crowd.setMatrixAt(ci3, dummy.matrix);
    crowd.setColorAt(ci3, ccol.setHex(shirtPal[ci3%shirtPal.length]).multiplyScalar(0.55+Math.random()*0.45));
  }
  crowd.instanceMatrix.needsUpdate=true;
  scene.add(crowd);
  /* guard wall + lit top rail between the track and the stands */
  var wall2=new THREE.Mesh(new THREE.BoxGeometry(220, 0.85, 0.25),
    new THREE.MeshStandardMaterial({color:0x1c2946, roughness:0.8, metalness:0.2}));
  wall2.position.set(0, 0.42, -5.6); scene.add(wall2);
  var rail=new THREE.Mesh(new THREE.BoxGeometry(220, 0.07, 0.28),
    new THREE.MeshStandardMaterial({color:0x0b2b33, emissive:0x00f0ff, emissiveIntensity:0.9, roughness:0.4}));
  rail.position.set(0, 0.9, -5.6); scene.add(rail);
  var camFill=new THREE.DirectionalLight(0x93a7cc, 0.55); camFill.position.set(6,4,16); scene.add(camFill);
  var poleMat=new THREE.MeshStandardMaterial({color:0x1a2338, roughness:0.55, metalness:0.6});
  var lampMat=new THREE.MeshBasicMaterial({color:0xffe9b0, fog:false});
  [-64,-22,22,64].forEach(function(lx){
    var pole=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.13,9.5,8), poleMat);
    pole.position.set(lx, 4.75, -11.2); scene.add(pole);
    var lamp=new THREE.Mesh(new THREE.SphereGeometry(0.34,10,8), lampMat);
    lamp.position.set(lx, 9.6, -11.2); scene.add(lamp);
  });
  /* string lights between the poles (palette bulbs, additive points) */
  var bulbPos=[], bulbCol=[];
  var bulbPal=[[1,0.12,0.54],[0,0.94,1],[1,0.72,0.25],[0.4,1,0.7]];
  for(var seg=0;seg<3;seg++){
    var x0=-64+seg*42, x1=x0+42;
    for(var bi=0;bi<=26;bi++){
      var u=bi/26, sag=Math.sin(u*Math.PI)*1.5;
      bulbPos.push(x0+(x1-x0)*u, 9.3-sag, -11.0);
      var bc2=bulbPal[(bi+seg)%4]; bulbCol.push(bc2[0],bc2[1],bc2[2]);
    }
  }
  var bgeo=new THREE.BufferGeometry();
  bgeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(bulbPos),3));
  bgeo.setAttribute("color", new THREE.BufferAttribute(new Float32Array(bulbCol),3));
  var bulbs=new THREE.Points(bgeo, new THREE.PointsMaterial({size:0.22, vertexColors:true,
    map:softTexture(THREE), transparent:true, depthWrite:false, blending:THREE.AdditiveBlending}));
  scene.add(bulbs);
  var neonCols=[0xff1e8a,0x00f0ff,0xf5b841,0xff1e8a,0x00f0ff];
  for(var ni=0;ni<5;ni++){
    var nb=new THREE.Mesh(new THREE.PlaneGeometry(9,2.2),
      new THREE.MeshBasicMaterial({color:neonCols[ni], fog:false, transparent:true, opacity:0.5}));
    nb.position.set(-90+ni*44, 8.6+((ni*37)%3), -24.5); scene.add(nb);
  }
  /* cones: world-fixed props streamed past the anchored player */
  var coneGeo=new THREE.ConeGeometry(0.16, 0.42, 10);
  var coneMat=new THREE.MeshStandardMaterial({color:0xff7a1e, roughness:0.6});
  var cones=[];
  for(var ci=0;ci<12;ci++){
    var cone=new THREE.Mesh(coneGeo, coneMat);
    cone.position.y=0.21; scene.add(cone); cones.push(cone);
  }
  /* start + finish markers */
  var startLine=new THREE.Mesh(new THREE.PlaneGeometry(0.5, 8.8),
    new THREE.MeshBasicMaterial({color:0x8fa2c0, transparent:true, opacity:0.8}));
  startLine.rotation.x=-Math.PI/2; startLine.position.y=0.012; scene.add(startLine);
  var gantry=new THREE.Group();
  var postM=new THREE.MeshStandardMaterial({color:0x2b3852, roughness:0.6, metalness:0.4});
  [-5.9,5.9].forEach(function(z){ var post=new THREE.Mesh(new THREE.BoxGeometry(0.35,7.4,0.35), postM);
    post.position.set(0,3.7,z); gantry.add(post); });
  var beam=new THREE.Mesh(new THREE.BoxGeometry(0.4,0.9,12.4), postM); beam.position.set(0,7.2,0); gantry.add(beam);
  var sign=new THREE.Mesh(new THREE.PlaneGeometry(9.6,1.5),
    new THREE.MeshBasicMaterial({color:0xff1e8a, transparent:true, opacity:0.85, fog:false}));
  sign.position.set(0,7.2,0); sign.rotation.y=Math.PI; gantry.add(sign);
  var sign2=sign.clone(); sign2.rotation.y=0; sign2.position.z=0.06; gantry.add(sign2);
  /* finish-area dressing parented to the gantry: its own stand tier,
     crowd and light poles, so the trap end of the strip is dressed
     when the gear-keyed camera pans there */
  var fStand=new THREE.Mesh(new THREE.BoxGeometry(120, 1.15, 2.3), standMat);
  fStand.position.set(-30, 1.05, -11.2); gantry.add(fStand);
  var fStand2=new THREE.Mesh(new THREE.BoxGeometry(120, 1.15, 2.3), standMat);
  fStand2.position.set(-30, 2.23, -13.2); gantry.add(fStand2);
  var fCrowd=new THREE.InstancedMesh(new THREE.PlaneGeometry(0.58,0.78),
    new THREE.MeshBasicMaterial({map:ctex, transparent:true, alphaTest:0.3}), 120);
  var fdum=new THREE.Object3D(), fcol=new THREE.Color();
  for(var fi=0; fi<120; fi++){
    var ftier=fi%2;
    fdum.position.set(-88+Math.random()*116, 1.9+ftier*1.18, -11.2-ftier*2.0+(Math.random()-0.5)*1.5);
    var fsc=0.85+Math.random()*0.4; fdum.scale.set(fsc,fsc,fsc); fdum.rotation.set(0,0,0);
    fdum.updateMatrix(); fCrowd.setMatrixAt(fi, fdum.matrix);
    fCrowd.setColorAt(fi, fcol.setHex(shirtPal[fi%shirtPal.length]).multiplyScalar(0.55+Math.random()*0.45));
  }
  fCrowd.instanceMatrix.needsUpdate=true; gantry.add(fCrowd);
  [-26, 18].forEach(function(lx){
    var fpole=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.11,7.6,8), poleMat);
    fpole.position.set(lx, 3.8, -6.4); gantry.add(fpole);
    var flamp=new THREE.Mesh(new THREE.SphereGeometry(0.30,10,8),
      new THREE.MeshStandardMaterial({color:0x111111, emissive:0xfff2cf, emissiveIntensity:2.4}));
    flamp.position.set(lx, 7.7, -6.4); gantry.add(flamp);
  });
  scene.add(gantry);
  S={renderer:renderer, scene:scene, cam:cam, el:el, host:host, cv2d:cv2d,
     loader:new mod.GLTFLoader(), groups:{}, refl:{}, flames:{}, curYou:st.you.id, curRiv:st.riv.id,
     tex:tex, startLine:startLine, gantry:gantry, cones:cones, feed:st, lastT:performance.now(),
     fpsFrames:0, fpsTime:0, fps:0, crowd:crowd, bulbs:bulbs, qLevel:0, qTimer:0, qGood:0, softwareGL:softwareGL};
  parts.you=makeParticles(THREE, 70, 0xaebdd4, 0.55, false); scene.add(parts.you.pts);
  parts.riv=makeParticles(THREE, 70, 0xaebdd4, 0.55, false); scene.add(parts.riv.pts);
  sparks.you=makeParticles(THREE, 60, 0xf5b841, 0.13, true); scene.add(sparks.you.pts);
  sparks.riv=makeParticles(THREE, 60, 0xf5b841, 0.13, true); scene.add(sparks.riv.pts);
  loadCar("you", st.you.id); loadCar("riv", st.riv.id);
  activate();
  requestAnimationFrame(loop);
  setInterval(watchdog, 500);
}
function loadCar(slot, id){
  var THREE=mod.THREE;
  if(S.groups[slot]){ S.scene.remove(S.groups[slot]); S.groups[slot]=null; spinWheels[slot]=[]; }
  S.loader.load("art/3d/"+id+".glb?v=9813", function(gltf){
    if((slot==="you"?S.curYou:S.curRiv)!==id) return; /* superseded */
    var g=gltf.scene;
    var box=new THREE.Box3().setFromObject(g);
    var size=box.getSize(new THREE.Vector3()), ctr=box.getCenter(new THREE.Vector3());
    var s=4.6/Math.max(size.x, size.y);
    g.scale.setScalar(s);
    g.position.set(-ctr.x*s, -box.min.y*s, -ctr.z*s);
    var grp=new THREE.Group(); grp.add(g);
    var rig=new THREE.Group(); rig.add(grp); S.scene.add(rig);
    /* spin groups around each wheel center (attach preserves world pose) */
    var wheels=[];
    var found=[];
    g.traverse(function(o){ if(o.isMesh && /tire|rim/.test(o.name)) found.push(o); });
    found.forEach(function(o){
      var b=new THREE.Box3().setFromObject(o);
      var c=b.getCenter(new THREE.Vector3());
      var r=(b.max.y-b.min.y)/2;
      var hz=(b.max.z-b.min.z)/2;
      var sg=new THREE.Group(); sg.position.copy(c);
      grp.add(sg); sg.attach(o);
      var rec={g:sg, r:r, z:c.z};
      wheels.push(rec);
      /* blur disc just outside the tire's outer face */
      var disc=new THREE.Mesh(new THREE.CircleGeometry(r*1.03, 20),
        new THREE.MeshBasicMaterial({color:0x070708, transparent:true, opacity:0, depthWrite:false}));
      disc.position.set(c.x, c.y, c.z + (c.z>=0? hz+0.015 : -(hz+0.015)));
      if(c.z<0) disc.rotation.y=Math.PI;
      grp.add(disc);
      rec.disc=disc;
    });
    spinWheels[slot]=wheels;
    S.groups[slot]=rig;
    /* REAL wet reflection: a mirrored clone of the actual model under
       the glossy ground (shows through the semi-transparent asphalt) */
    var refl=grp.clone(true);
    refl.scale.y=-1; refl.renderOrder=1;
    refl.traverse(function(o){
      if(o.isMesh){
        if(o.geometry && o.geometry.type==="CircleGeometry"){ o.visible=false; return; }
        if(o.material && o.material.blending===THREE.AdditiveBlending){ o.visible=false; return; }
        o.material=o.material.clone();
        o.material.transparent=true; o.material.opacity=0.30; o.material.depthWrite=false;
        o.renderOrder=1;
      }
    });
    rig.add(refl); S.refl[slot]=refl;
    /* nitrous flame cone at the rear */
    var flame=new THREE.Mesh(new THREE.ConeGeometry(0.14, 1.15, 10, 1, true),
      new THREE.MeshBasicMaterial({color:0x66c8ff, transparent:true, opacity:0.0,
        blending:THREE.AdditiveBlending, depthWrite:false, side:THREE.DoubleSide}));
    flame.rotation.z=Math.PI/2; flame.position.set(-2.85, 0.42, 0);
    grp.add(flame); S.flames[slot]=flame;
  }, undefined, function(){ /* model failed: leave slot empty, watchdog keeps 2D if both missing */ });
}
function activate(){
  if(!S || active) return;
  active=true; window.__srRace3dActive=true;
  S.el.style.display="block";
  /* the 2D canvas is NOT hidden: game CSS forces it visible with
     !important during race-live. The opaque 3D canvas (z-index 2, above
     the 2D canvas' z-index 1) simply covers it. */
}
function deactivate(){
  if(!S || !active) return;
  active=false; window.__srRace3dActive=false;
  S.el.style.display="none";
}
function watchdog(){
  if(active && performance.now()-lastHook>700) deactivate();
}
var LANE={you:2.05, riv:-2.05};
function applyQuality(L){
  S.qLevel=L;
  for(var k in slots){ if(slots[k].refl) slots[k].refl.visible = L<1; }
  if(S.crowd) S.crowd.count = L>=2 ? 360 : 720;
  if(S.bulbs) S.bulbs.visible = L<3;
  if(L>=3){ S.renderer.setPixelRatio(1.2); S.el.width=0; }
  else { S.renderer.setPixelRatio(Math.min(1.75, window.devicePixelRatio||1)); S.el.width=0; }
}
function loop(){
  requestAnimationFrame(loop);
  if(!S || !active || !S.feed) return;
  var st=S.feed, THREE=mod.THREE;
  /* the game rebuilds the scene DOM on race start, which can detach the
     3D canvas (and replace #drag-canvas): re-attach next to the live 2D
     canvas whenever that happens */
  var cvNow=document.getElementById("drag-canvas");
  if(cvNow) S.cv2d=cvNow;
  if(!S.el.isConnected && S.cv2d && S.cv2d.parentElement){
    S.cv2d.parentElement.appendChild(S.el);
  }
  var now=performance.now(), dt=Math.min(0.05,(now-S.lastT)/1000); S.lastT=now;
  S.fpsFrames++; S.fpsTime+=dt;
  if(S.fpsTime>=0.5){ S.fps=Math.round(S.fpsFrames/S.fpsTime); S.fpsFrames=0; S.fpsTime=0; }
  var rr=S.el.getBoundingClientRect();
  var pr=Math.min(1.75, window.devicePixelRatio||1);
  if(rr.width>10 && (S.el.width!==Math.round(rr.width*pr) || S.el.height!==Math.round(rr.height*pr))){
    S.renderer.setSize(rr.width, rr.height, false);
    S.cam.aspect=rr.width/rr.height; S.cam.updateProjectionMatrix();
  }
  var P=st.P||{}, R=st.R||{};
  var youMph=(P.launched? (P.v||0)*2.23694 : 0), rivMph=(R.launched? (R.v||0)*2.23694 : 0);
  var gapM=Math.max(-13, Math.min(13, ((R.x||0)-(P.x||0))*0.3048));
  var pxM=(P.x||0)*0.3048;
  S.tex.offset.x=(pxM % 40)/40; /* 560m plane / 14 repeats = 40m per tile; offset growth streams the ground backward */
  S.startLine.position.x=-pxM;
  S.startLine.visible=Math.abs(-pxM)<55;
  var finX=((st.dist||1320)-(P.x||0))*0.3048;
  S.gantry.position.x=finX; S.gantry.visible=Math.abs(finX)<240;
  for(var ci2=0;ci2<S.cones.length;ci2++){
    var perSide=S.cones.length/2, span=15*perSide, k=Math.floor(ci2/2);
    var cx2=((k*15 - pxM) % span + span) % span - span/2;
    S.cones[ci2].position.x=cx2;
    S.cones[ci2].position.z=(ci2%2===0)? 4.6 : -4.6;
  }
  var slots=[["you",P,youMph,0],["riv",R,rivMph,gapM]];
  for(var si=0;si<2;si++){
    var slot=slots[si][0], rc=slots[si][1], mph=slots[si][2], gx=slots[si][3];
    var grp=S.groups[slot]; if(!grp) continue;
    grp.position.x=gx; grp.position.z=LANE[slot];
    var age=rc.launched? st.simT-(rc.react||0) : 9;
    var launched=!!rc.launched;
    /* idle tremble (staging life, this view only) + launch squat pitch */
    var tremble=0, pitch=0;
    if(!launched && !st.reduced){
      tremble=Math.sin(st.tsec*72+(slot==="riv"?2.1:0))*0.006*(st.phase==="burnout"?1.7:1);
    } else if(launched){
      var base=age<0.9? (3.2-(3.2-0.6)*(age/0.9)) : 0.6;
      if(rc.boostTill>st.simT) base=1.3;
      pitch=base*Math.PI/180;
      if(!st.reduced) tremble=Math.sin(st.simT*47+(slot==="riv"?2.0:0))*Math.min(0.006, mph*0.00006);
    }
    grp.position.y=tremble;
    grp.rotation.z=pitch;
    /* wheels: true spin + blur discs */
    var ws=spinWheels[slot];
    for(var wi=0;wi<ws.length;wi++){
      ws[wi].g.rotation.z-=((rc.v||0)/Math.max(0.1,ws[wi].r))*dt;
      if(ws[wi].disc) ws[wi].disc.material.opacity=Math.min(0.6, mph/240);
    }
    /* particles: exhaust puffs / burnout / launch smoke + sparks */
    var PP=parts[slot], SP=sparks[slot];
    var rearX=gx-2.25, laneZ=LANE[slot];
    if(!st.reduced){
      if(!launched && st.phase!=="done" && Math.random()<0.30){
        spawn(PP, rearX, 0.30, laneZ+(Math.random()-0.5)*0.3,
          -0.5-Math.random()*0.4, 0.35+Math.random()*0.3, (Math.random()-0.5)*0.2, 0.9, 1);
      }
      if(st.phase==="burnout" && Math.random()<0.9){
        spawn(PP, rearX+0.5, 0.12, laneZ+(Math.random()-0.5)*1.4,
          -1.2-Math.random(), 0.5+Math.random()*0.5, (Math.random()-0.5)*0.8, 1.1, 1);
      }
      var slip=(launched&&age<1.1)? Math.max(0,1-age/1.1) : 0;
      if(slip>0.05){
        if(Math.random()<0.95) spawn(PP, rearX+0.4, 0.14, laneZ+(Math.random()-0.5)*1.5,
          -1.6-Math.random()*1.4, 0.4+Math.random()*0.5, (Math.random()-0.5)*0.7, 1.0, 1);
        for(var sk=0;sk<3;sk++)
          spawn(SP, rearX+0.55, 0.06, laneZ+(Math.random()<0.5?-0.75:0.75),
            -1.5-Math.random()*2.4, 1.2+Math.random()*1.8, (Math.random()-0.5)*1.4, 0.38, 1);
      }
    }
    stepParticles(PP, dt, 0.25);
    stepParticles(SP, dt, -7.5);
    /* nitrous flame */
    var fl=S.flames[slot];
    if(fl){
      var nitro=(slot==="you")? (rc.boostTill>st.simT) : (launched&&age>2.2&&age<3.1);
      fl.material.opacity=nitro? 0.55+Math.random()*0.3 : Math.max(0, fl.material.opacity-dt*3);
      fl.scale.set(1, nitro? 0.8+Math.random()*0.5 : 1, 1);
    }
  }
  /* GEAR-KEYED CAMERA SEQUENCE (owner Dec 17, 2026 15:56 MST — the
     camera law; supersedes the plain tracking pan):
       staging/green/launch + 1st gear -> SIDE (home view)
       shift into 2nd                  -> REAR (behind the pair, down-track)
       3rd-4th                         -> RIVAL SIDE (rival-weighted framing)
       final gears                     -> FINISH (trap end, cars arriving)
       after the trap                  -> back to SIDE for results
     Moves are smooth pans (~a gear's duration), never cuts. FOV is a
     constant 52 — car scale stays true, no wide-angle size distortion. */
  var mph=st.mph||youMph;
  var gear=(P.launched===true)? (P.curGear||0)+1 : 0;
  var totalGears=P.gearsCount||5;
  var finishStart=(totalGears>=6)? totalGears-1 : totalGears;
  var view="side";
  if(st.phase==="racing" && P.launched){
    if(totalGears<=1){ view=(finX<(pxM+finX)*0.28)? "finish":"side"; }
    else if(gear>=finishStart && gear>=4){ view="finish"; }
    else if(gear===2){ view="rear"; }
    else if(gear>=3){ view="rival"; }
  }
  if(S.camCX===undefined){ S.camCX=0; S.fitHW=4.2; }
  var leadLean=Math.sign(gapM)*Math.min(2.0, Math.abs(gapM)*0.16);
  var targetCX=(st.phase==="done")? gapM*0.30 : gapM/2+leadLean;
  if(view==="rival") targetCX=gapM*0.62;
  var targetHW=Math.max(4.4, Math.max(Math.abs(targetCX), Math.abs(gapM-targetCX))+2.75);
  S.camCX+=(targetCX-S.camCX)*Math.min(1, dt*2.4);
  S.fitHW+=(targetHW-S.fitHW)*Math.min(1, dt*1.9);
  if(Math.abs(S.cam.fov-52)>0.15){ S.cam.fov=52; S.cam.updateProjectionMatrix(); }
  var tanH=Math.tan(52*Math.PI/360)*Math.max(0.3, S.cam.aspect||1.6);
  var push=(st.reduced||view!=="side")?0:Math.min(1.25, mph/200);
  var shake=(!st.reduced&&view==="side"&&mph>30)? Math.sin(st.tsec*47)*0.012*Math.min(1,mph/140) : 0;
  var fitZ=Math.max(9.4-push, Math.min(26, S.fitHW/Math.max(0.15,tanH)+2.05-push));
  var tp, tl; /* target position / look */
  if(view==="rear"){
    tp=[S.camCX-13.5, 4.2, 0.2]; tl=[S.camCX+10, 0.3, 0];
  } else if(view==="finish"){
    var fx=finX;
    tp=[fx+4.5, 1.7, 5.2]; tl=[fx-14, 0.5, 0];
  } else { /* side + rival share the side framing, rival re-centers */
    tp=[S.camCX+2.1, 2.15+(fitZ-9.4)*0.04-push*0.08+shake, fitZ];
    tl=[S.camCX+0.25, 0.45, view==="rival"? -0.6 : 0];
  }
  if(!S.camPos){ S.camPos=new THREE.Vector3(tp[0],tp[1],tp[2]); S.camLook=new THREE.Vector3(tl[0],tl[1],tl[2]); }
  var panK=Math.min(1, dt*(st.reduced?0.9:2.0));
  var lookK=Math.min(1, dt*(st.reduced?1.1:2.2));
  S.camPos.x+=(tp[0]-S.camPos.x)*panK; S.camPos.y+=(tp[1]-S.camPos.y)*panK; S.camPos.z+=(tp[2]-S.camPos.z)*panK;
  S.camLook.x+=(tl[0]-S.camLook.x)*lookK; S.camLook.y+=(tl[1]-S.camLook.y)*lookK; S.camLook.z+=(tl[2]-S.camLook.z)*lookK;
  S.cam.position.copy(S.camPos);
  S.cam.lookAt(S.camLook);
  S.viewNow=view;
  /* ADAPTIVE QUALITY (owner Dec 17, 2026 16:04 MST — quality
     preservation order): when fps sags on hardware GL, shed
     ENVIRONMENT first — reflections, then crowd density, then render
     resolution + string lights. Car geometry/materials are never
     touched. Disabled on software renderers (not the target profile). */
  if(!S.softwareGL && S.fps>0){
    S.qTimer+=dt;
    if(S.qTimer>4){
      if(S.fps<45 && S.qLevel<3){ applyQuality(S.qLevel+1); S.qTimer=0; S.qGood=0; }
      else if(S.fps>57){ S.qGood+=4; if(S.qGood>=12 && S.qLevel>0){ applyQuality(S.qLevel-1); S.qGood=0; S.qTimer=0; } }
      else { S.qGood=0; S.qTimer=0; }
    }
  }
  S.renderer.render(S.scene, S.cam);
}
window.__spoolRace3d={active:function(){return active;},
  info:function(){ if(!S) return null; var r=S.renderer.info;
    return {fps:S.fps, calls:r.render.calls, tris:r.render.triangles, active:active, view:S.viewNow||null, q:S.qLevel, softwareGL:S.softwareGL}; }};
})();
