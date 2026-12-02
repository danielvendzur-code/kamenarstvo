import * as T from 'three';
import {garden,parkSky} from './prostredie.js';
import {Reflector} from '../vendor/Reflector.js';
import {OrbitControls} from '../vendor/OrbitControls.js';
import {vytvorZulu} from './kamen.js';
import {personalizuj,odstran} from './pismo.js';
import {pomnik} from './tvary.js';

function surface(w,h){
  const canvas=document.createElement('canvas');
  canvas.width=w; canvas.height=h;
  return canvas.getContext('2d');
}

function studioReflection(){
  const ctx=surface(1024,512);
  const gradient=ctx.createLinearGradient(0,0,0,512);
  for(const [position,color] of [[0,'#eee9dc'],[.42,'#c8c3b8'],[.59,'#777773'],[1,'#585853']])
    gradient.addColorStop(position,color);
  ctx.fillStyle=gradient;ctx.fillRect(0,0,1024,512);
  // Long diffuse windows give each polished plane a different reflection.
  for(const [x,y,w,h] of [[70,80,176,204],[612,36,248,164],[922,125,54,224]]){
    ctx.filter='blur(14px)';ctx.fillStyle='#fffcf3';ctx.fillRect(x,y,w,h);
  }
  const map=new T.CanvasTexture(ctx.canvas);
  map.colorSpace=T.SRGBColorSpace;map.mapping=T.EquirectangularReflectionMapping;return map;
}

export function scena(host,model,stone,onOrbit,initialSelection={type:'jednohrob',shape:'rovny',cover:'cela'},neighbourStones=[]){
  let selection={...initialSelection};
  const mobile=matchMedia('(max-width:760px)').matches;
  const renderer=new T.WebGLRenderer({antialias:true,powerPreference:mobile?'low-power':'high-performance'});
  // Sharpness first: phones render at up to twice their CSS size, so lettering and grain stay crisp.
  // Moving frames stay light (see motion()), so the higher resolution does not cost smoothness.
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.domElement.style.visibility='hidden';
  host.append(renderer.domElement);
  const scene=new T.Scene(),panorama=studioReflection();
  renderer.toneMappingExposure=1.09;
  const generator=new T.PMREMGenerator(renderer);
  scene.environment=generator.fromEquirectangular(panorama).texture;
  generator.dispose();
  scene.background=panorama;scene.backgroundBlurriness=0.17;
  scene.fog=new T.FogExp2(0xeee8dc,.12);
  let fastMotion=false;
  function coverFace(geometry){
    // The cover's mirror renders the whole cemetery again; on the matte polish 1024 is as sharp as 2048 and four times cheaper.
    const size=mobile?640:1024;
    const face=new Reflector(geometry,{
      textureWidth:size,textureHeight:size,clipBias:0,multisample:0
    });
    const captureMaterial=face.material;
    face.material=vytvorZulu(stone,{mirror:captureMaterial.uniforms});
    captureMaterial.dispose();
    const capture=face.onBeforeRender;
    face.onBeforeRender=(renderer,scene,camera)=>{
      // The mirror is captured every frame, moving or not: a reused capture trailed behind the camera
      // and the reflected stele seemed to lag. The grass blades rest while moving (motionDetail).
      const backgroundBlur=scene.backgroundBlurriness;
      scene.backgroundBlurriness=0;
      try{capture(renderer,scene,camera);}
      finally{scene.backgroundBlurriness=backgroundBlur;}
    };
    face.receiveShadow=true;
    return face;
  }
  let monument=pomnik(model,vytvorZulu(stone),vytvorZulu(stone,{satin:true}),coverFace,selection);
  scene.add(monument);
  const ground=new T.Mesh(new T.PlaneGeometry(140,140),new T.MeshStandardMaterial({
    color:0xe5dece,roughness:.94
  }));
  ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
  // A footprint-shaped falloff anchors the rails between directional shadows.
  const ctx=surface(256,512);
  ctx.filter='blur(11px)';ctx.fillStyle='rgba(31,29,25,.54)';ctx.fillRect(24,29,208,454);
  const contact=new T.Mesh(new T.PlaneGeometry(model.sirka*1.28,model.dlzka*1.20),
    new T.MeshBasicMaterial({color:0x000000,map:new T.CanvasTexture(ctx.canvas),transparent:true,opacity:.36,depthWrite:false,fog:false,toneMapped:false}));
  contact.renderOrder=1;contact.rotation.x=-Math.PI/2;contact.position.y=0.001;scene.add(contact);
  const hemi=new T.HemisphereLight(0xffffff,0x909090,0.6);
  scene.add(hemi);
  const sun=new T.DirectionalLight(0xffffff,1.35);
  sun.position.set(-2,7,-1.4);sun.castShadow=true;
  // Phones: a 2048 map over the grave's near surroundings keeps shadow edges smooth (about 3.5 mm a texel).
  sun.shadow.mapSize.setScalar(mobile?2048:4096);
  Object.assign(sun.shadow.camera,{left:-2,right:2,top:2,bottom:-2,near:1,far:12});
  sun.shadow.normalBias=0.0012;
  sun.shadow.bias=-0.00007;
  scene.add(sun);
  const fill=new T.DirectionalLight(0xfffaf2,.55);
  fill.position.set(-2,3.6,4.8);scene.add(fill);
  const rim=new T.DirectionalLight(0xffeed7,.64);
  rim.position.set(-2.4,2.8,-1.8);scene.add(rim);
  // Expand the PCF footprint with blocker distance for this orthographic light.
  // Near the contact line keep the built-in sub-texel PCFSoft filter.
  const shadowChunk=T.ShaderChunk.shadowmap_pars_fragment.replace(
    '#elif defined( SHADOWMAP_TYPE_VSM )',
    `float blockerDepth=unpackRGBAToDepth(texture2D(shadowMap,shadowCoord.xy));
     float separation=max(0.0,shadowCoord.z-blockerDepth);
     // Look just inside the silhouette as well, so the penumbra extends outside.
     for(int i=0;i<6;i++){
       float angle=float(i)*1.04719755;
       vec2 offset=vec2(cos(angle),sin(angle))*0.0025;
       float sampleDepth=unpackRGBAToDepth(texture2D(shadowMap,shadowCoord.xy+offset));
       separation=max(separation,shadowCoord.z-sampleDepth);
     }
     float radius=min(0.008,separation*0.09);
     if(radius>texelSize.x){
       float visibility=0.0;
       for(int i=0;i<16;i++){
         float n=float(i)+0.5;
         vec2 disk=vec2(cos(n*2.399963),sin(n*2.399963))*sqrt(n/16.0);
         visibility+=texture2DCompare(shadowMap,shadowCoord.xy+disk*radius,shadowCoord.z);
       }
       shadow=mix(shadow,visibility/16.0,smoothstep(texelSize.x,2.0*texelSize.x,radius));
     }
     #elif defined( SHADOWMAP_TYPE_VSM )`
  );
  function softShadows(materials){
    if(mobile)return;
    for(const mat of materials){
      const compile=mat.onBeforeCompile.bind(mat);
      mat.onBeforeCompile=(shader,renderer)=>{
        compile(shader,renderer);
        shader.fragmentShader=shader.fragmentShader.replace('#include <shadowmap_pars_fragment>',shadowChunk);
      };
    }
  }
  const receivers=new Set([ground.material]);
  monument.traverse(mesh=>{
    if(mesh.isMesh)for(const mat of [mesh.material].flat())receivers.add(mat);
  });
  softShadows(receivers);
  const camera=new T.PerspectiveCamera(33,1,0.05,180);
  const controls=new OrbitControls(camera,host);
  controls.enablePan=false;controls.minDistance=1.65;controls.maxDistance=7;
  // Damped orbit: the camera glides after the pointer and eases to rest instead of jumping per event.
  controls.enableDamping=!matchMedia('(prefers-reduced-motion:reduce)').matches;controls.dampingFactor=.09;
  controls.rotateSpeed=.75;controls.zoomSpeed=.8;
  controls.minPolarAngle=0.14;controls.maxPolarAngle=Math.PI*.49;
  const target=new T.Vector3(0,selection.type==='urna'?.13:selection.type==='pamatna'?.99:.39,
    ['urna','pamatna'].includes(selection.type)?0:.03);
  const directions={angle:[1.65,1.13,2.22],front:[0,0.48,3],side:[3,0.8,0]};
  function distance(){
    const plaque=selection.type==='urna'||selection.type==='pamatna';
    const fit=plaque?(selection.type==='urna'?.34:.43):model.kamera??1+.30*(model.sirka-1);
    // Phones frame the grave closer so the stone and its lettering fill the small view.
    // The studio has nothing around the grave, so it frames it closer than the cemetery does.
    const studioFrame=active==='atelier'?(mobile?1.0:.84):1;
    return Math.max(4.72,4.74/camera.aspect)*fit*(mobile?.84:1)*studioFrame;
  }
  let flight=0,plan=null;
  // Any explicit camera move ends a running opening and gives the controls back.
  // Any explicit camera move ends a running opening at its final view, never part way along the path.
  function endOpening(){
    if(!plan)return;
    cancelAnimationFrame(flight);
    camera.position.copy(plan.endPos);controls.target.copy(plan.endTarget);camera.lookAt(controls.target);
    finishOpening();
  }
  function view(key,duration=640,easing='out'){
    endOpening();
    let fieldFound=false;
    monument.traverse(mesh=>{if(mesh.userData.coverField)fieldFound=true;});
    if(key==='slab'&&!fieldFound)key='detail';
    const slab=key==='slab',detail=key==='detail'||slab, outside=active&&active!=='atelier';
    const plaque=['urna','pamatna'].includes(selection.type);
    const bounds=new T.Box3();
    monument.traverse(mesh=>{if(slab?mesh.userData.coverField:mesh.userData.face)bounds.expandByObject(mesh);});
    const focus=detail?bounds.getCenter(new T.Vector3()):target.clone();
    // On phones the view controls float over the foot of the scene: aim a little nearer the foot,
    // which lifts the whole grave above them.
    if(mobile&&!detail&&!plaque&&key!=='front')focus.add(new T.Vector3(.08,-.1,.32));
    // On a phone the view controls float over the foot of the scene: lift the face clear of them.
    if(detail&&mobile)focus.y-=bounds.getSize(new T.Vector3()).y*.08;
    const size=bounds.getSize(new T.Vector3());
    const direction=slab?[0,2.5,1]:detail?(selection.type==='urna'?[0,2,.8]:[0,.025,1]):outside&&key==='angle'?[1.57,.54,2.55]:directions[key];
    const available=Math.max(1,host.clientWidth-24);
    const tangent=Math.tan(T.MathUtils.degToRad(camera.fov/2));
    const detailDistance=.5*1.26*Math.max(size.x/(available/host.clientHeight),size.y,size.z)/tangent+size.z*.4;
    const end=new T.Vector3().fromArray(direction).normalize().multiplyScalar(detail?detailDistance*(mobile?1.24:1):distance());
    const fromFocus=controls.target.clone(), from=new T.Spherical().setFromVector3(camera.position.clone().sub(fromFocus));
    const to=new T.Spherical().setFromVector3(end);
    const delta=Math.atan2(Math.sin(to.theta-from.theta),Math.cos(to.theta-from.theta));
    cancelAnimationFrame(flight);
    if(matchMedia('(prefers-reduced-motion:reduce)').matches)duration=0;
    const start=performance.now();
    function step(now){
      const t=duration?Math.min(1,(now-start)/duration):1, u=easing==='inOut'?(t<.5?4*t**3:1-(-2*t+2)**3/2):1-(1-t)**3;
      const spherical=new T.Spherical(T.MathUtils.lerp(from.radius,to.radius,u),
        T.MathUtils.lerp(from.phi,to.phi,u),from.theta+delta*u);
      controls.target.lerpVectors(fromFocus,focus,u);
      camera.position.setFromSpherical(spherical).add(controls.target);
      controls.update();invalidate();
      if(t<1)flight=requestAnimationFrame(step);
    }
    step(start);
  }
  let frame=0,settleTimer;
  const fullDpr=renderer.getPixelRatio();
  let moving=false, lastMove=0, slowFrames=0;
  let motionDpr=Math.min(.80,fullDpr);
  let orbiting=false;
  function motionDetail(low){
    fastMotion=low;
    // Nothing is swapped out while moving any more: hiding the grass blades or reusing the mirror
    // made the picture pop when the view stopped. Smoothness comes from one fixed resolution instead.
  }
  function motion(){
    // Phones and desktops keep one fixed resolution: lowering it mid-drag blurred the stone into blocks
    // and every change reallocated the GPU buffers. While the view moves, the cover's mirror reuses its last
    // capture and the grass blades rest, so each moving frame draws the scene once; full detail returns
    // as soon as the view settles.
    if(!fastMotion)motionDetail(true);
    clearTimeout(settleTimer);
    settleTimer=setTimeout(()=>{motionDetail(false);invalidate();},180);
  }
  // When the view rests on a desktop, one extra frame is drawn supersampled for crisp edges and lettering.
  const restDpr=Math.min(2,fullDpr*1.5);let sharpTimer,sharp=false;
  function rest(){
    // Disabled: the supersampled resting frame resized the canvas at every stop and start of a drag.
    return;
    clearTimeout(sharpTimer);
    if(sharp){sharp=false;renderer.setPixelRatio(fullDpr);}
    sharpTimer=setTimeout(()=>{if(moving)return;sharp=true;renderer.setPixelRatio(restDpr);draw();},350);
  }
  function draw(){
    renderer.render(scene,camera);
  }
  function invalidate(){
    rest();
    if(!frame)frame=requestAnimationFrame(()=>{
      frame=0;
      // While damping carries the camera on, keep drawing; update() reports whether it still moved.
      const gliding=controls.enableDamping&&controls.update();
      draw();
      if(gliding)invalidate();
    });
  }
  controls.addEventListener('change',()=>{motion();invalidate();});
  controls.addEventListener('start',()=>{orbiting=true;lastMove=0;slowFrames=0;cancelAnimationFrame(flight);onOrbit();});
  controls.addEventListener('end',()=>{
    orbiting=false;
    if(!mobile&&moving){moving=false;motionDetail(false);renderer.setPixelRatio(fullDpr);invalidate();}
  });
  function zoom(factor){
    endOpening();
    cancelAnimationFrame(flight);
    const offset=camera.position.clone().sub(controls.target);
    camera.position.copy(offset.setLength(T.MathUtils.clamp(offset.length()*factor,controls.minDistance,controls.maxDistance))).add(controls.target);
    controls.update();invalidate();
  }
  let previousAspect;
  function resize(){
    const aspect=host.clientWidth/host.clientHeight;
    if(mobile&&previousAspect&&aspect!==previousAspect){
      // Keep the stone's horizontal framing as the sheet changes the canvas height.
      const offset=camera.position.clone().sub(controls.target);
      offset.multiplyScalar(Math.min(previousAspect,1)/Math.min(aspect,1));
      camera.position.copy(controls.target).add(offset);controls.update();
    }
    previousAspect=aspect;camera.aspect=aspect;
    camera.updateProjectionMatrix();
    renderer.setSize(host.clientWidth,host.clientHeight,false);invalidate();
  }
  const studioEnv=scene.environment, studioFog=scene.fog;
  const skies=new Map(), probes=new Map();
  let grounds, groundsPending, active, revision=0, fade;
  function snapshot(){
    const old=host.querySelector('.scene-fade');
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      draw();
      const overlay=document.createElement('canvas');
      overlay.width=renderer.domElement.width;overlay.height=renderer.domElement.height;
      overlay.className='scene-fade';overlay.setAttribute('aria-hidden','true');
      const ctx=overlay.getContext('2d');ctx.drawImage(renderer.domElement,0,0);
      if(old){ctx.globalAlpha=Number(getComputedStyle(old).opacity);ctx.drawImage(old,0,0);}
      fade?.cancel();old?.remove();host.append(overlay);
    }
  }
  function paving(){monument.traverse(m=>{if(m.userData.apron)m.visible=!!active&&active!=='atelier';});}
  async function environment(name){
    const request=++revision;
    if(name===active)return;
    if(name!=='atelier'){
      groundsPending??=garden(mobile,neighbourStones).catch(error=>{groundsPending=null;throw error;});
      if(!skies.has(name))skies.set(name,parkSky(name).catch(error=>{skies.delete(name);throw error;}));
      const [park,sky]=await Promise.all([groundsPending,skies.get(name)]);
      if(request!==revision)return;
      if(!grounds){
        grounds=park;grounds.visible=false;scene.add(grounds);
        softShadows([grounds.children[0].material,grounds.children[2].material]);
        // Ground, paving and neighbours take less sky light, so the sun's shadows read with depth.
        grounds.traverse(mesh=>{for(const mat of [mesh.material??[]].flat())if(mat.isMeshStandardMaterial)mat.envMapIntensity=.55;});
      }
      skies.set(name,sky);
    }
    if(request!==revision)return;
    const first=!active;
    if(!first)snapshot();
    const studio=name==='atelier', dusk=name==='podvecer';
    ground.visible=studio;
    if(grounds)grounds.visible=!studio;
    scene.background=studio?new T.Color(0xeee8dc):skies.get(name);
    scene.backgroundBlurriness=studio?.17:0;
    scene.backgroundIntensity=studio?1:dusk?.98:1.16;
    scene.fog=studio?studioFog:new T.FogExp2(dusk?0xd9b99d:0xcbd5cd,dusk?.026:.020);
    hemi.color.set(studio?0xffffff:dusk?0xffe8d6:0xd7e7ff);
    hemi.groundColor.set(studio?0x909090:0x77786c);
    // Morning: the sun comes low from the front-left, lighting the face and laying the grave's
    // shadow visibly to the side; less fill, so the shadows keep their depth.
    hemi.intensity=studio?1.16:dusk?1.05:.72;
    fill.intensity=studio||dusk?.55:.28;rim.intensity=studio||dusk?.64:.45;
    sun.color.set(studio?0xffffff:dusk?0xffc08a:0xffe0ba);
    sun.intensity=studio?1.35:dusk?1.62:2.35;
    if(studio)sun.position.set(-3,6,3.5);
    else if(dusk)sun.position.set(-6.8,1.65,-4.6);
    else sun.position.set(-5,3.4,1.4);
    const extent=studio?2:mobile?3.6:6.8;
    Object.assign(sun.shadow.camera,{left:-extent,right:extent,top:extent,bottom:-extent,far:studio?12:20});
    sun.shadow.camera.updateProjectionMatrix();
    if(!studio&&!probes.has(name)){
      // Capture all six directions at the stela in the actual garden, once per light setup.
      const target=new T.WebGLCubeRenderTarget(mobile?128:256,{type:T.HalfFloatType});
      const probe=new T.CubeCamera(.06,90,target);
      probe.position.set(0,.85,-.72);
      const pmrem=new T.PMREMGenerator(renderer);
      scene.environment=null;monument.visible=false;
      renderer.shadowMap.needsUpdate=true;
      try{probe.update(renderer,scene);probes.set(name,pmrem.fromCubemap(target.texture));}
      finally{monument.visible=true;target.dispose();pmrem.dispose();}
    }
    scene.environment=studio?studioEnv:probes.get(name).texture;
    // The stone keeps the studio's soft, bright reflections in every scene, so it reads as pale and clear
    // outdoors as in the studio; the garden itself is still lit and reflected in the cover's mirror.
    for(const material of receivers){
      if(material.isMeshPhysicalMaterial){material.envMap=!studio&&material.userData.mirrorsGarden?probes.get(name).texture:studioEnv;material.envMapIntensity=1;}
    }
    renderer.shadowMap.needsUpdate=true;
    active=name;
    paving();
    monument.traverse(mesh=>{
      if(mesh.userData.face){const m=mesh.material[0];m.envMap=!studio&&m.userData.mirrorsGarden?probes.get(name).texture:studioEnv;m.envMapIntensity=1;}
    });
    if(first){camera.position.set(3,2.05,4.4);controls.target.copy(target);controls.update();view('angle',0);}
    draw();
    renderer.domElement.style.visibility='visible';
    reveal();
  }
  function reveal(){
    const overlay=host.querySelector('.scene-fade');
    if(overlay){
      fade=overlay.animate([{opacity:1},{opacity:0}],{duration:300,easing:'ease-out',fill:'forwards'});
      fade.onfinish=()=>overlay.remove();
    }
  }
  let design,decoration,shadowExtras;
  function decorate(next){
    design=next;odstran(decoration);
    decoration=personalizuj(monument,design,selection,model,Math.min(8,renderer.capabilities.getMaxAnisotropy()),2048,
      ()=>[vytvorZulu(stone),vytvorZulu(stone,{satin:true})]);
    const extras=[...next.extras].sort().join(',');
    if(extras!==shadowExtras)renderer.shadowMap.needsUpdate=true;
    shadowExtras=extras;invalidate();
  }
  function change(next,newModel,newStone){
    snapshot();
    const typeChanged=selection.type!==next.type;
    selection={...next};model=newModel;stone=newStone;
    odstran(decoration);decoration=null;
    const previous=monument;
    monument=pomnik(model,vytvorZulu(stone),vytvorZulu(stone,{satin:true}),coverFace,selection);
    scene.remove(previous);scene.add(monument);paving();
    const oldMaterials=new Set();
    previous.traverse(mesh=>{
      if(!mesh.isMesh)return;
      mesh.geometry.dispose();mesh.getRenderTarget?.().dispose();
      for(const mat of [mesh.material].flat())oldMaterials.add(mat);
    });
    for(const mat of oldMaterials){receivers.delete(mat);mat.dispose();}
    const fresh=new Set();
    monument.traverse(mesh=>{if(mesh.isMesh)for(const mat of [mesh.material].flat())fresh.add(mat);});
    softShadows(fresh);
    for(const mat of fresh){
      receivers.add(mat);
      if(mat.isMeshPhysicalMaterial){mat.envMap=active!=='atelier'&&mat.userData.mirrorsGarden?probes.get(active)?.texture??studioEnv:studioEnv;mat.envMapIntensity=1;}
    }
    const plaque=['urna','pamatna'].includes(next.type);
    controls.minDistance=plaque?.65:1.65;
    target.set(0,next.type==='urna'?.13:next.type==='pamatna'?.99:.39,plaque?0:.03);
    contact.scale.set(next.type==='pamatna'?.76:model.sirka,next.type==='pamatna'?.09:model.dlzka/2,1);
    renderer.shadowMap.needsUpdate=true;
    if(typeChanged)view('angle');
    if(design)decorate(design);
    draw();reveal();invalidate();
  }
  resize();view('angle',0);
  new ResizeObserver(resize).observe(host);
  const canvas=renderer.domElement;
  canvas.tabIndex=0;
  canvas.addEventListener('keydown',event=>{
    if(['+','=','-'].includes(event.key)) zoom(event.key==='-'?1.15:1/1.15);
    else if(event.key.startsWith('Arrow')){
      const s=new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
      if(event.key==='ArrowLeft') s.theta-=0.12;
      if(event.key==='ArrowRight') s.theta+=0.12;
      if(event.key==='ArrowUp') s.phi-=0.09;
      if(event.key==='ArrowDown') s.phi+=0.09;
      s.phi=T.MathUtils.clamp(s.phi,controls.minPolarAngle,controls.maxPolarAngle);
      camera.position.setFromSpherical(s).add(controls.target);controls.update();onOrbit();
    }else return;
    event.preventDefault();
  });
  function frontImage(){
    // An independent camera keeps the user's orbit and the canvas layout intact.
    const bounds=new T.Box3().setFromObject(monument),center=bounds.getCenter(new T.Vector3());
    const shot=camera.clone();shot.clearViewOffset();shot.aspect=host.parentElement.clientWidth/host.parentElement.clientHeight;shot.fov=32;
    const coverText=(design?.nameAt==='slab'&&design.people.some(p=>Object.values(p).some(Boolean)))||(design?.verseAt==='slab'&&design.epitaph);
    const facing=coverText?new T.Vector3(0,1.15,1):selection.type==='urna'?new T.Vector3(0,1.25,1):new T.Vector3(0,.30,1);
    shot.position.copy(center).add(facing.normalize());shot.lookAt(center);shot.updateMatrixWorld();
    const right=new T.Vector3().setFromMatrixColumn(shot.matrixWorld,0);
    const up=new T.Vector3().setFromMatrixColumn(shot.matrixWorld,1),tan=Math.tan(T.MathUtils.degToRad(shot.fov/2));
    let distance=0;
    for(const x of [bounds.min.x,bounds.max.x])for(const y of [bounds.min.y,bounds.max.y])for(const z of [bounds.min.z,bounds.max.z]){
      const point=new T.Vector3(x,y,z).sub(center);
      distance=Math.max(distance,point.dot(facing)+1.13*Math.max(Math.abs(point.dot(right))/shot.aspect,Math.abs(point.dot(up)))/tan);
    }
    shot.position.copy(center).addScaledVector(facing,distance);shot.updateProjectionMatrix();
    const size=renderer.getSize(new T.Vector2()),ratio=renderer.getPixelRatio();
    try{
      const edge=mobile?1280:2048;
      renderer.setPixelRatio(1);renderer.setSize(Math.round(edge*Math.min(1,shot.aspect)),Math.round(edge*Math.min(1,1/shot.aspect)),false);renderer.render(scene,shot);
      return canvas.toDataURL('image/jpeg',.92);
    }finally{renderer.setPixelRatio(ratio);renderer.setSize(size.x,size.y,false);invalidate();}
  }
  function hasCoverField(){
    let found=false;monument.traverse(mesh=>{if(mesh.userData.coverField)found=true;});return found;
  }
  // Compile every material of the current scene ahead of time and draw one frame,
  // so the first interaction never waits for a shader.
  async function warm(){
    // compileAsync in three 0.160 can fail on a material it has not seen yet; the synchronous compile is safe here.
    try{renderer.compile(scene,camera);}
    catch(error){console.warn(error);}
    renderer.shadowMap.needsUpdate=true;draw();
    await new Promise(done=>requestAnimationFrame(()=>done()));
  }
  // Opening: outdoors the camera walks in along the gravel path at eye height, turns its gaze to the grave
  // and settles into the three-quarter view; in the studio it swings in calmly from a wider view.
  // The start pose is set before the first frame is ever drawn, so the finished view never flashes.
  // While it plays the controls rest; a touch, click, wheel or key glides to the end in under half a second
  // and hands control over, so the orbit pivot is never left on the path.
  function prepareOpening(){
    if(matchMedia('(prefers-reduced-motion:reduce)').matches||['urna','pamatna'].includes(selection.type))return false;
    const endPos=camera.position.clone(),endTarget=controls.target.clone();
    let positions,targets,duration;
    if(active&&active!=='atelier'){
      const pathZ=1.9;
      positions=[new T.Vector3(-7,1.55,pathZ),new T.Vector3(-4.3,1.53,pathZ+.04),new T.Vector3(-2,1.49,pathZ+.36),
        new T.Vector3(.7,1.37,(pathZ+endPos.z)/2+.35),endPos];
      targets=[new T.Vector3(-3.2,1.3,pathZ-.15),new T.Vector3(-1.3,1.02,1.05),new T.Vector3(-.25,.72,.35),
        new T.Vector3().lerpVectors(new T.Vector3(0,.58,.2),endTarget,.7),endTarget];
      duration=3900;
    }else{
      const s=new T.Spherical().setFromVector3(endPos.clone().sub(endTarget));
      const from=endTarget.clone().add(new T.Vector3().setFromSpherical(new T.Spherical(s.radius*1.32,s.phi*.86,s.theta-.55)));
      positions=[from,endTarget.clone().add(new T.Vector3().setFromSpherical(new T.Spherical(s.radius*1.12,s.phi*.93,s.theta-.22))),endPos];
      targets=[endTarget,endTarget,endTarget];duration=2600;
    }
    plan={along:new T.CatmullRomCurve3(positions,false,'centripetal'),gaze:new T.CatmullRomCurve3(targets,false,'centripetal'),
      endPos,endTarget,duration};
    controls.enabled=false;
    camera.position.copy(plan.along.getPoint(0));controls.target.copy(plan.gaze.getPoint(0));camera.lookAt(controls.target);
    return true;
  }
  function finishOpening(){
    controls.enabled=true;controls.update();invalidate();
    for(const type of ['pointerdown','wheel','keydown'])host.removeEventListener(type,skip,true);
    plan=null;
  }
  function skip(){
    if(!plan)return;
    cancelAnimationFrame(flight);
    const fromPos=camera.position.clone(),fromTarget=controls.target.clone(),{endPos,endTarget}=plan,start=performance.now();
    (function glide(now){
      const t=Math.min(1,(now-start)/450),u=1-(1-t)**3;
      camera.position.lerpVectors(fromPos,endPos,u);controls.target.lerpVectors(fromTarget,endTarget,u);
      camera.lookAt(controls.target);invalidate();
      if(t<1)flight=requestAnimationFrame(glide);else finishOpening();
    })(start);
  }
  function opening(){
    if(!plan)return;
    for(const type of ['pointerdown','wheel','keydown'])host.addEventListener(type,skip,true);
    cancelAnimationFrame(flight);
    const current=plan,{along,gaze,endPos,endTarget,duration}=plan;
    // Time runs from the first painted frame. A frame timestamp can precede the call (fast GPUs), and a
    // negative curve parameter threw inside the curve, which left the camera standing on the path.
    let start=null;
    function step(now){
      if(plan!==current)return;
      if(start===null)start=now;
      const t=Math.min(1,Math.max(0,(now-start)/duration)),u=t<.5?4*t**3:1-(-2*t+2)**3/2;
      try{
        camera.position.copy(along.getPoint(u));controls.target.copy(gaze.getPoint(u));camera.lookAt(controls.target);
      }catch(error){console.warn(error);endOpening();return;}
      invalidate();
      if(t<1)flight=requestAnimationFrame(step);
      else{camera.position.copy(endPos);controls.target.copy(endTarget);finishOpening();}
    }
    flight=requestAnimationFrame(step);
    // Safety net: whatever happens to the frames, the opening never outlives its length by more than a second.
    setTimeout(()=>{if(plan===current)endOpening();},duration+1200);
  }
  return {view,zoom,canvas,environment,change,decorate,frontImage,hasCoverField,warm,opening,prepareOpening};
}
