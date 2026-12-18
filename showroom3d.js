/* v9813 SHOWROOM TRUE-360 — real-time 3D viewer (Three.js) for cars that
   have a GLB model in art/3d/. Lazy: three.js is imported only when the
   first modeled car is shown. Cars without a model keep the turntable
   ring; if WebGL or the model fails, the turntable returns silently.
   Gameplay/attract stay 2D — this viewer exists only inside #sr-stage. */
(function(){
"use strict";
var MODELS={ roadster2:1, zr1:1, hazardcrx:1, zr1xv4e:1, rx7:1, r33:1 };
window.__spoolModels=MODELS;
var stage=null, canvas=null, label=null, mod=null, state=null, raf=0, inited=false, failed=false;
var curCar=null, drag=null, angY=0.6, vel=0.004, auto=true;

function setModeText(t){
  var m=document.getElementById("sr-mode");
  if(m) m.textContent=t;
}
var RING_TEXT="16-frame turntable ring blended from this car's own rendered angles + mirrors — in-between frames are morphs of one real angle, not new renders · cards & merch always use the hero angle";
var GLB_TEXT="TRUE 360° — real-time 3D model (original Spool model, built from this car's own art) · drag to spin · cards & merch always use the hero angle";

function setRingChildrenHidden(hidden){
  if(!stage) return;
  for(var i=0;i<stage.children.length;i++){
    var el=stage.children[i];
    if(el===canvas || el===label) continue;
    if(hidden){ if(el.dataset.sr3dWas===undefined) el.dataset.sr3dWas=el.style.display||""; el.style.display="none"; }
    else if(el.dataset.sr3dWas!==undefined){ el.style.display=el.dataset.sr3dWas; delete el.dataset.sr3dWas; }
  }
}
function hide(){
  window.__sr3dActive=false;
  setRingChildrenHidden(false);
  if(canvas) canvas.style.display="none";
  if(label) label.style.display="none";
  if(state){ state.renderer.domElement.style.display="none"; }
  setModeText(RING_TEXT);
}

function hook(car, st, lock){
  stage=st;
  if(!car || !MODELS[car.id] || lock || failed){ hide(); return; }
  curCar=car;
  if(!inited){ init(car); return; }
  show(car);
}
window.__spool3603dHook=hook;

var initFails=0;
function init(car){
  inited=true;
  import("./vendor/three/three.module.min.js").then(function(THREE){
    return import("./vendor/three/addons/GLTFLoader.js").then(function(GL){
      mod={THREE:THREE, GLTFLoader:GL.GLTFLoader};
      build(car);
    });
  }).catch(function(e){
    /* a transient module-fetch failure (e.g. service worker still
       installing on first load) must not brick the viewer for the
       whole session: allow retries, give up only after 3 strikes */
    initFails++; inited=false;
    if(window.console) console.warn("showroom3d init retry", initFails, e && e.message);
    if(initFails>=3){ failed=true; }
    hide();
  });
}

function build(car){
  var THREE=mod.THREE;
  var renderer;
  try{
    renderer=new THREE.WebGLRenderer({antialias:true, alpha:true});
  }catch(e){ failed=true; hide(); return; }
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio||1));
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.22;
  canvas=renderer.domElement;
  canvas.style.cssText="position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y;cursor:grab;z-index:3";
  stage.appendChild(canvas);
  label=document.createElement("span");
  label.style.cssText="position:absolute;bottom:10px;left:10px;background:rgba(0,0,0,.68);color:#00f0ff;font-weight:800;font-size:12px;padding:5px 10px;border-radius:999px;pointer-events:none;z-index:4";
  label.textContent="TRUE 360° · 3D MODEL";
  stage.appendChild(label);
  var scene=new THREE.Scene();
  var cam=new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  /* hero night-meet lighting: gold key, cyan fill, magenta rim */
  var key=new THREE.DirectionalLight(0xf5b841, 2.8); key.position.set(-4,-3,5); scene.add(key);
  var fill=new THREE.DirectionalLight(0x00f0ff, 0.5); fill.position.set(4,-2,2); scene.add(fill);
  var rim=new THREE.DirectionalLight(0xff1e8a, 1.1); rim.position.set(-2,4,3); scene.add(rim);
  scene.add(new THREE.AmbientLight(0x2a3c66, 1.9));
  var ground=new THREE.Mesh(
    new THREE.CircleGeometry(4.4, 40),
    new THREE.MeshStandardMaterial({color:0x0a0e18, metalness:0.3, roughness:0.42, transparent:true, opacity:0.92}));
  ground.rotation.x=-Math.PI/2; ground.position.y=-0.002; scene.add(ground);
  state={renderer:renderer, scene:scene, cam:cam, carGroup:null, loader:new mod.GLTFLoader(), loadedFor:null};
  bindDrag();
  show(car);
  loop();
}

function show(car){
  var THREE=mod.THREE;
  if(!state) return;
  window.__sr3dActive=true;
  canvas.style.display="block"; label.style.display="block";
  setRingChildrenHidden(true);
  setModeText(GLB_TEXT);
  if(state.loadedFor===car.id) return;
  state.loadedFor=car.id;
  if(state.carGroup){ state.scene.remove(state.carGroup); state.carGroup=null; }
  state.loader.load("art/3d/"+car.id+".glb?v=9813", function(gltf){
    if(state.loadedFor!==car.id) return;
    var g=gltf.scene;
    /* normalize: center on origin, rest on ground, ~4.6m long */
    var box=new THREE.Box3().setFromObject(g);
    var size=box.getSize(new THREE.Vector3()), ctr=box.getCenter(new THREE.Vector3());
    var s=4.6/Math.max(size.x, size.y, size.z);
    g.scale.setScalar(s);
    g.position.set(-ctr.x*s, -box.min.y*s, -ctr.z*s);
    state.scene.add(g); state.carGroup=g;
  }, undefined, function(err){ if(state.loadedFor===car.id){ state.loadedFor=null; } hide(); });
}

function bindDrag(){
  canvas.addEventListener("pointerdown", function(e){
    drag={x:e.clientX, y:e.clientY}; vel=0; canvas.style.cursor="grabbing";
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", function(e){
    if(!drag) return;
    angY += (e.clientX-drag.x)*0.012;
    vel = (e.clientX-drag.x)*0.0006;
    drag={x:e.clientX, y:e.clientY};
  });
  function end(){ drag=null; if(canvas) canvas.style.cursor="grab"; }
  canvas.addEventListener("pointerup", end);
  canvas.addEventListener("pointercancel", end);
}

function loop(){
  raf=requestAnimationFrame(loop);
  if(!state || !window.__sr3dActive) return;
  var w=stage.clientWidth, h=stage.clientHeight;
  if(!w||!h) return;
  if(canvas.width!==Math.round(w*Math.min(2,window.devicePixelRatio||1))){
    state.renderer.setSize(w,h,false);
    state.cam.aspect=w/h; state.cam.updateProjectionMatrix();
  }
  if(!drag && auto) angY += 0.005 + vel;
  vel*=0.94;
  if(state.carGroup){
    state.carGroup.rotation.y=angY;
    state.cam.position.set(4.3, 1.75, 4.7);
    state.cam.lookAt(0, 0.5, 0);
  }
  state.renderer.render(state.scene, state.cam);
}
window.__spool3603d={models:MODELS, hook:hook, hide:hide};
})();
