import {fotografia} from './fotografia.js';
import * as T from 'three';
import {garden,parkSky,svetloZahrady} from './prostredie.js';
import {Reflector} from '../vendor/Reflector.js';
import {OrbitControls} from '../vendor/OrbitControls.js';
import {vytvorZulu,jemnyLesk,odraz} from './kamen.js';
import {dotiahni} from './dotiahni.js';
import {personalizuj,odstran} from './pismo.js';
import {pomnik} from './tvary.js';

function surface(w,h){
  const canvas=document.createElement('canvas');
  canvas.width=w; canvas.height=h;
  return canvas.getContext('2d');
}

// Outdoors the lower half is paler, as sunlit paving and gravel are, so dark polished stone shows its planes and edges.
function studioReflection(outdoor=false){
  const ctx=surface(1024,512);
  const gradient=ctx.createLinearGradient(0,0,0,512);
  for(const [position,color] of outdoor?[[0,'#eee9dc'],[.42,'#d2cec4'],[.59,'#9d9b94'],[1,'#8a8780']]:[[0,'#eee9dc'],[.42,'#c8c3b8'],[.59,'#777773'],[1,'#585853']])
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
  let selection={...initialSelection};const initialModel=model;
  if(model.diely)jemnyLesk(true);
  const gallery=document.documentElement.classList.contains('large-gallery');
  const mobile=matchMedia('(max-width:760px)').matches;
  const renderer=new T.WebGLRenderer({antialias:!model.diely,powerPreference:mobile?'low-power':'high-performance'});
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
  const lesk=!new URLSearchParams(location.search).has('odraz');
  const mirrorSize=initialModel.diely?mobile?384:512:mobile?640:1024;
  let fastMotion=false;
  // How strong the device is: 0 has power to spare, 3 is truly slow (see measure()). The picture itself never changes
  // between turning and resting, only how many points it is drawn with.
  const forcedLevel=new URLSearchParams(location.search).get('vykon');
  let level=forcedLevel?Math.min(3,+forcedLevel||0):1,beat=16.7;
  const quickShade={value:0};
  // Slabs lying in one plane see the very same reflection: it is captured once per picture and shared between them.
  const captures=[];let capturing=false,turn=0,levels=null;
  scene.onBeforeRender=()=>{if(!capturing){captures.length=0;turn++;}};
  // While the view moves, the widest open slab is reflected afresh in every frame; the narrow rims of the slabs
  // under or on it take turns, one a frame. A resting view always has every reflection exact.
  function due(height){
    if(!levels){
      const found=[];
      monument.traverse(mesh=>{
        if(!mesh.getRenderTarget)return;
        mesh.geometry.computeBoundingBox();const size=mesh.geometry.boundingBox.getSize(new T.Vector3()),y=mesh.matrixWorld.elements[13];
        const at=found.find(l=>Math.abs(l.y-y)<.0005);
        if(at)at.area+=size.x*size.y;else found.push({y,area:size.x*size.y});
      });
      for(const l of found)l.open=l.area-found.reduce((sum,o)=>sum+(o.y>l.y+.0005?o.area:0),0);
      levels=found.sort((a,b)=>b.open-a.open).map(l=>l.y);
    }
    const i=levels.findIndex(y=>Math.abs(y-height)<.0005);
    return i<1||level<2&&turn%((levels.length-1)*(level+1))===i-1;
  }
  // A firm's own grave: every level slab, the upper ones and the rims around them, shows one and the same soft reflection,
  // taken above the widest open slab in every picture. Rims refreshed in turns used to jump beside the slab while turning.
  let widest=null,small=null;
  function smallThings(){
    if(!grounds)return [];
    if(!small){small=[];grounds.traverse(o=>{if(o.isInstancedMesh||o.isPoints)small.push(o);});}
    return small;
  }
  function mainFace(){
    if(widest?.of===monument)return widest.face;
    const level=[];
    monument.traverse(mesh=>{
      if(!mesh.getRenderTarget||mesh.getWorldDirection(new T.Vector3()).y<.999)return;
      mesh.geometry.computeBoundingBox();const size=mesh.geometry.boundingBox.getSize(new T.Vector3());
      level.push({mesh,area:size.x*size.y,y:mesh.matrixWorld.elements[13]});
    });
    // The height with the most stone in the open, not a wide base that hides under its own slab.
    const near=(a,b)=>Math.abs(a.y-b.y)<.0005,sum=list=>list.reduce((all,l)=>all+l.area,0);
    for(const l of level)l.open=sum(level.filter(o=>near(o,l)))-sum(level.filter(o=>o.y>l.y&&!near(o,l)));
    const face=level.sort((a,b)=>b.open-a.open||b.area-a.area)[0]?.mesh??null;
    widest={of:monument,face,level:level.map(l=>l.mesh)};return face;
  }
  function coverFace(geometry,strength=1,own=null,lift=0,smer=null){
    // A photographed slab may be of its own stone (`own`) or a shade lighter or darker than it (`lift`).
    const shaded=own||lift?{...(own??stone),zosvetlenie:((own??stone).zosvetlenie??0)+lift}:stone;
    // `smerDosky` (degrees) turns the grain of this one polished slab.
    const granite=smer==null?shaded:{...shaded,smer};
    // The cover's mirror renders the whole cemetery again; on the matte polish 1024 is as sharp as 2048 and four times cheaper.
    // A firm's own graves show a soft sheen instead (kamen.js), which needs far fewer points still.
    const soft=!!initialModel.diely,size=mirrorSize;
    if(soft&&lesk){
      const face=new T.Mesh(geometry,vytvorZulu(granite,{cover:true}));face.receiveShadow=true;return face;
    }
    const face=new Reflector(geometry,{
      textureWidth:size,textureHeight:size,clipBias:0,multisample:0
    });
    const captureMaterial=face.material;
    face.material=vytvorZulu(granite,{mirror:captureMaterial.uniforms,strength});
    captureMaterial.dispose();
    // Eight bits are plenty for a blurred sheen, and a single invalid point can no longer spread through the blur as a stain.
    if(soft){const map=face.getRenderTarget().texture;map.generateMipmaps=true;map.type=T.UnsignedByteType;map.minFilter=T.LinearMipmapLinearFilter;}
    const capture=face.onBeforeRender;
    face.userData.capture=(renderer,scene,camera)=>{
      const backgroundBlur=scene.backgroundBlurriness,frame=camera.projectionMatrix.elements,offset=frame[8];
      scene.backgroundBlurriness=0;frame[8]=-offset;
      const {tDiffuse,textureMatrix}=captureMaterial.uniforms;tDiffuse.value=face.getRenderTarget().texture;capturing=true;
      // Seen from below the slabs show nothing, and none may draw from the very picture that is being taken.
      // Blurred as it is, the reflection needs neither the blades of grass and small things nor the softened shadows.
      const hidden=[...widest.level,...smallThings()].filter(mesh=>mesh.visible),shade=quickShade.value;
      for(const mesh of hidden)mesh.visible=false;quickShade.value=1;
      try{capture(renderer,scene,camera);}
      finally{for(const mesh of hidden)mesh.visible=true;quickShade.value=shade;frame[8]=offset;scene.backgroundBlurriness=backgroundBlur;capturing=false;}
      return {texture:tDiffuse.value,matrix:textureMatrix.value.clone().multiply(face.matrixWorld.clone().invert())};
    };
    face.onBeforeRender=(renderer,scene,camera)=>{
      if(soft&&!odraz.value)return;
      if(soft&&face.matrixWorld.elements[9]>.999){
        if(capturing)return;
        const main=mainFace();
        let shot=captures.find(c=>c.main===main);
        if(!shot){
          if(face.userData.reuse&&main.userData.shot)shot=main.userData.shot;
          else shot=main.userData.shot={main,plane:new T.Vector3(),height:NaN,...main.userData.capture(renderer,scene,camera)};
          captures.push(shot);
        }
        captureMaterial.uniforms.tDiffuse.value=shot.texture;
        captureMaterial.uniforms.textureMatrix.value.multiplyMatrices(shot.matrix,face.matrixWorld);
        return;
      }
      // The mirror is captured every frame, moving or not: a reused capture trailed behind the camera
      // and the reflected stele seemed to lag. The grass blades rest while moving (motionDetail).
      const {tDiffuse,textureMatrix}=captureMaterial.uniforms,plane=face.getWorldDirection(new T.Vector3());
      const height=plane.dot(new T.Vector3().setFromMatrixPosition(face.matrixWorld));
      const same=!capturing&&captures.find(c=>c.plane.dot(plane)>.999999&&Math.abs(c.height-height)<.0005);
      if(same){face.userData.captured=true;tDiffuse.value=same.texture;textureMatrix.value.multiplyMatrices(same.matrix,face.matrixWorld);return;}
      if((fastMotion||face.userData.reuse)&&!capturing&&face.userData.captured&&(face.userData.reuse||!due(height)))return;
      face.userData.captured=true;
      const backgroundBlur=scene.backgroundBlurriness,outer=capturing;
      scene.backgroundBlurriness=0;
      // The mirrored camera sees left and right swapped, so an off-centre frame has to be swapped with it.
      const frame=camera.projectionMatrix.elements,offset=frame[8];
      frame[8]=-offset;
      tDiffuse.value=face.getRenderTarget().texture;capturing=true;
      try{capture(renderer,scene,camera);}
      finally{frame[8]=offset;scene.backgroundBlurriness=backgroundBlur;capturing=outer;}
      if(!outer)captures.push({plane,height,texture:tDiffuse.value,matrix:textureMatrix.value.clone().multiply(face.matrixWorld.clone().invert())});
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
    `if(quickShade<.5){
     float blockerDepth=unpackRGBAToDepth(texture2D(shadowMap,shadowCoord.xy));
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
     }
     #elif defined( SHADOWMAP_TYPE_VSM )`
  );
  function softShadows(materials){
    if(mobile)return;
    for(const mat of materials){
      const compile=mat.onBeforeCompile.bind(mat);
      mat.onBeforeCompile=(shader,renderer)=>{
        compile(shader,renderer);
        // A part's own variant of a granite is cloned from one that already carries this.
        if(shader.uniforms.quickShade)return;
        shader.uniforms.quickShade=quickShade;
        shader.fragmentShader='uniform float quickShade;\n'+shader.fragmentShader.replace('#include <shadowmap_pars_fragment>',shadowChunk);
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
  const focusHeight=type=>type==='urna'?.13:type==='pamatna'?.99:(model.vyskaZaberu??.39);
  const target=new T.Vector3(0,focusHeight(selection.type),
    ['urna','pamatna'].includes(selection.type)?0:.03);
  const directions={angle:[1.65,1.13,2.22],front:[0,0.48,3],side:[3,0.8,0]};
  function distance(){
    const plaque=selection.type==='urna'||selection.type==='pamatna';
    const fit=plaque?(selection.type==='urna'?.34:.43):model.kamera??1+.30*(model.sirka-1);
    // Phones frame the grave closer so the stone and its lettering fill the small view.
    // The studio has nothing around the grave, so it frames it closer than the cemetery does.
    const studioFrame=active==='atelier'?(mobile?1.0:.84):1;
    return Math.max(4.72,4.74/camera.aspect)*fit*(mobile&&!gallery ? .84 : 1)*studioFrame;
  }
  // A grave measured from a photograph is framed by its own outline: tall or low, it fills the part of the scene
  // the floating controls leave free.
  function fitted(direction){
    const v=new T.Vector3().fromArray(direction).normalize(),right=new T.Vector3(0,1,0).cross(v).normalize(),up=v.clone().cross(right);
    const points=[],corner=new T.Vector3(),half=new T.Vector2(model.sirka/2+.06,model.dlzka/2+.06);
    monument.updateMatrixWorld(true);
    monument.traverse(mesh=>{
      if(!mesh.isMesh||!mesh.geometry.attributes.position)return;
      mesh.geometry.computeBoundingBox();const {min,max}=mesh.geometry.boundingBox;
      const box=[];let height=0;
      for(let i=0;i<8;i++){
        corner.set(i&1?max.x:min.x,i&2?max.y:min.y,i&4?max.z:min.z).applyMatrix4(mesh.matrixWorld);
        // helper surfaces may reach under the ground or past the grave
        corner.set(T.MathUtils.clamp(corner.x,-half.x,half.x),Math.max(0,corner.y),T.MathUtils.clamp(corner.z,-half.y,half.y));
        height=Math.max(height,corner.y);box.push([corner.dot(right),corner.dot(up),corner.dot(v)]);
      }
      if(height>.035)points.push(...box);  // the paving and shadows under the grave do not count
    });
    const h=host.clientHeight,w=host.clientWidth,tan=Math.tan(T.MathUtils.degToRad(camera.fov/2));
    const top=1-2*(mobile?62:84)/h,foot=-1+2*(mobile?(gallery?66:30):88)/h,side=1-2*(mobile?14:Math.max(28,w*.05))/w;
    let x=0,y=0,z=0,d=4;
    for(let i=0;i<40;i++){
      let l=1e9,r=-1e9,b=1e9,t=-1e9;
      for(const p of points){const k=1/((d+z-p[2])*tan),a=(p[0]-x)*k/camera.aspect,c=(p[1]-y)*k;l=Math.min(l,a);r=Math.max(r,a);b=Math.min(b,c);t=Math.max(t,c);}
      d*=T.MathUtils.clamp(Math.max((r-l)/(2*side),(t-b)/(top-foot)),.8,1.25);
      x+=(l+r)/2*d*tan*camera.aspect*.8;y+=((b+t)-(top+foot))/2*d*tan*.8;
    }
    return {focus:right.multiplyScalar(x).addScaledVector(up,y).addScaledVector(v,z),distance:d};
  }
  let flight=0,preset='angle';  // the named view on screen; null once the visitor turns or zooms
  controls.addEventListener('start',()=>{preset=null;});
  function view(key,duration=640,easing='out'){
    preset=key;
    // A grave that has just been swapped in still has to be measured where it stands.
    monument.updateMatrixWorld(true);
    let fieldFound=false;
    monument.traverse(mesh=>{if(mesh.userData.coverField)fieldFound=true;});
    if(key==='slab'&&!fieldFound)key='detail';
    const slab=key==='slab',detail=key==='detail'||slab, outside=active&&active!=='atelier';
    const plaque=['urna','pamatna'].includes(selection.type);
    const bounds=new T.Box3();
    monument.traverse(mesh=>{if(slab?mesh.userData.coverField:mesh.userData.face)bounds.expandByObject(mesh);});
    // The inscription may sit on the lower of two pieces: the close-up still shows the stele to its very top.
    if(detail&&!slab)monument.traverse(part=>{
      if(part.userData.tablet&&!bounds.isEmpty())bounds.max.y=Math.max(bounds.max.y,new T.Box3().setFromObject(part).max.y);
    });
    // A stele of two pieces that belong together (`cela`: a pillar with the cross beside the tablet) is shown whole.
    if(detail&&!slab)monument.traverse(part=>{
      if(!part.userData.tablet||!part.children.some(mesh=>mesh.userData.face?.cela))return;
      const whole=new T.Box3().setFromObject(part);bounds.min.x=Math.min(bounds.min.x,whole.min.x);bounds.max.x=Math.max(bounds.max.x,whole.max.x);
    });
    // A long, low stele with its lettering at one end (steps sweeping up to a tablet) is shown at that end.
    if(detail&&!slab&&bounds.max.x-bounds.min.x>2.2*(bounds.max.y-bounds.min.y))monument.traverse(mesh=>{
      const field=mesh.userData.face,wide=field&&field.right-field.left;
      if(!field?.own||wide>.55*(bounds.max.x-bounds.min.x))return;
      const x=mesh.getWorldPosition(new T.Vector3()).x;
      bounds.min.x=Math.max(bounds.min.x,x+field.left-wide*.45);bounds.max.x=Math.min(bounds.max.x,x+field.right+wide*.45);
    });
    const focus=detail?bounds.getCenter(new T.Vector3()):target.clone();
    // On phones the view controls float over the foot of the scene: aim a little nearer the foot,
    // which lifts the whole grave above them.
    if(mobile&&!detail&&!plaque&&key!=='front')focus.add(new T.Vector3(.08,gallery ? .165 : -.1,.32));
    // On a phone the view controls float over the foot of the scene: lift the face clear of them.
    if(detail&&mobile&&!gallery)focus.y-=bounds.getSize(new T.Vector3()).y*.08;
    const size=bounds.getSize(new T.Vector3());
    const direction=slab?[0,2.5,1]:detail?(selection.type==='urna'?[0,2,.8]:model.diely&&size.z>size.y*.45?[0,Math.min(2.5,size.z/size.y),1]:[0,.025,1]):outside&&key==='angle'?[1.57,.54,2.55]:model.diely?.stela?.lezi&&key==='front'?[0,1.6,2.4]:directions[key];
    const available=Math.max(1,host.clientWidth-24);
    const tangent=Math.tan(T.MathUtils.degToRad(camera.fov/2));
    const detailDistance=.5*1.26*Math.max(size.x/(available/host.clientHeight),size.y,size.z)/tangent+size.z*.4;
    // `strana` -1: the firm photographed this grave from its left, so it opens from there.
    const garden=[1.5*(model.diely?.strana??1),1.16,2.55];
    // The studio looks from the same side, so nothing turns over when the scene is resized there.
    const aim=model.diely&&key==='angle'&&!outside&&!slab&&!detail?[direction[0]*(model.diely.strana??1),direction[1],direction[2]]:direction;
    const own=model.diely&&!detail&&!plaque?fitted(key==='angle'&&outside?garden:aim):null;
    if(own)focus.copy(own.focus);
    controls.maxDistance=own?Math.max(7,own.distance*1.2):7;
    const end=new T.Vector3().fromArray(own&&key==='angle'&&outside?garden:aim).normalize()
      .multiplyScalar(detail?detailDistance*(mobile?1.24:1):own?own.distance:distance());
    const fromFocus=controls.target.clone(), from=new T.Spherical().setFromVector3(camera.position.clone().sub(fromFocus));
    const to=new T.Spherical().setFromVector3(end);
    const delta=Math.atan2(Math.sin(to.theta-from.theta),Math.cos(to.theta-from.theta));
    cancelAnimationFrame(flight);
    if(matchMedia('(prefers-reduced-motion:reduce)').matches)duration=0;
    const start=performance.now();
    function step(now){
      const t=duration?T.MathUtils.clamp((now-start)/duration,0,1):1, u=easing==='inOut'?(t<.5?4*t**3:1-(-2*t+2)**3/2):1-(1-t)**3;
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
  // The canvas holds the display's own points and keeps them, moving or not (a phone up to three per CSS pixel).
  const own=!!initialModel.diely;
  const fullDpr=own&&mobile?Math.max(renderer.getPixelRatio(),Math.min(devicePixelRatio,3,Math.sqrt(1.4e6/Math.max(1,host.clientWidth*host.clientHeight)))):renderer.getPixelRatio();
  renderer.setPixelRatio(fullDpr);
  // The scene itself is drawn finer than the glass and brought down with a filter, so no stair or crumb of a pixel is
  // left on arrises and lettering. A weaker device draws fewer points; a coarse screen never fewer than it shows.
  const share=()=>{
    const points=Math.max(1,host.clientWidth*host.clientHeight)*fullDpr*fullDpr;
    const wanted=mobile?[1.2,1,.78,.6][level]:fullDpr<1.6?[2,1.4,1.2,1][level]:[1.4,1.15,1,.8][level];
    return Math.min(wanted,Math.max(mobile?.6:1,Math.sqrt((level?4.2e6:6.5e6)/points)));
  };
  function pixels(){
    if(finish)return finish.finer(share());
    const ratio=level<3?fullDpr:Math.min(fullDpr,1.5);
    if(Math.abs(renderer.getPixelRatio()-ratio)>.01)renderer.setPixelRatio(ratio);
  }
  // The time of a real frame, read back from the graphics card once the scene is ready. Loading makes it look slower
  // than it is, so it may only find power to spare or shorten the photograph; the rest is learned from real turning.
  function measure(quietly=false){
    if(forcedLevel!==null||!active||!photo)return;
    const gl=renderer.getContext(),pixel=new Uint8Array(4);let best=Infinity;
    for(let i=0;i<4&&(i<2||best<80);i++){
      const from=performance.now();draw();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
      if(i)best=Math.min(best,performance.now()-from);
    }
    const found=best<5?0:best<30?1:2,known=level;
    // Weighed once more after everything has arrived: what slowed the first turn may have been the loading, not the device.
    level=quietly?Math.min(level,found):found;
    if(quietly){photo.forgive();if(level===known&&photo.repeat())return;}
    pixels();draw();if(quietly)rest();
  }
  let slowFrames=0;
  let orbiting=false,turning=false,asked=0;
  function motionDetail(low){fastMotion=low;}
  function motion(){
    if(!fastMotion)motionDetail(true);
    if(!turning)pixels();
    turning=true;
    clearTimeout(settleTimer);
    settleTimer=setTimeout(()=>{motionDetail(false);invalidate();},180);
  }
  // A firm's own measured grave is worked up into a photograph once the view rests (see fotografia.js).
  const finish=initialModel.diely?dotiahni({renderer,scene,camera,samples:mobile?8:12}):null;
  const photo=initialModel.diely?fotografia({renderer,scene,camera,sun,mobile,live:finish.again,
    reuse:on=>monument.traverse(mesh=>{if(mesh.getRenderTarget)mesh.userData.reuse=on;}),forced:new URLSearchParams(location.search).has('foto')}):null;
  let restTimer;
  function rest(){
    photo?.stop();clearTimeout(restTimer);
    restTimer=setTimeout(()=>{
      if(!active||orbiting)return;
      // The view rests: the photograph takes over.
      turning=false;motionDetail(false);
      photo?.start(level);
    },320);
  }
  // Seen from behind, a firm's own grave must not be hidden by the row of neighbours at its back:
  // the graves the sight line crosses step aside while the camera is there.
  let backRow=null;
  function clearSight(){
    if(!model.diely||!grounds)return;
    backRow??=(()=>{const found=[];grounds.traverse(o=>{if(o.userData.grave)found.push(o);});return found;})();
    const {x,z}=camera.position,behind=z<-1.2;
    for(const grave of backRow){
      const dx=controls.target.x-x,dz=controls.target.z-z,gx=grave.position.x,gz=grave.position.z;
      const u=Math.max(0,Math.min(1,((gx-x)*dx+(gz-z)*dz)/(dx*dx+dz*dz)));
      grave.visible=!behind||Math.hypot(gx-x-u*dx,gz-z-u*dz)>1.5;
    }
  }
  function draw(){
    // Nothing is drawn behind the opening screen before the surroundings are set: those pictures nobody sees cost seconds.
    if(finish&&!active)return;
    clearSight();
    if(finish)finish.render();else renderer.render(scene,camera);
  }
  function invalidate(){
    rest();
    if(!frame)asked=performance.now();
    if(!frame)frame=requestAnimationFrame(()=>{
      frame=0;
      // The wait is counted from the request, so a finger held still is no delay.
      if(turning&&level<3&&forcedLevel===null){
        const wait=performance.now()-asked;
        // Sixty pictures a second are fluid on any display; a single long wait is a shader or another tab, not weakness.
        if(wait<250)slowFrames=wait>(level===2?48:Math.max(26,beat*1.7))?slowFrames+2:Math.max(0,slowFrames-1);
        // A device that cannot keep up is helped at once, in the middle of the very turn; the step is too small to be seen.
        if(slowFrames>20){level++;slowFrames=0;pixels();}
      }
      // While damping carries the camera on, keep drawing: update() reports a move through 'change' below.
      if(controls.enableDamping)controls.update();
      draw();
    });
  }
  // For some framings the controls' own rounding flips the last digit of the target on every update and reports
  // it as movement; only a shift that could be seen keeps the scene drawing, otherwise it would never rest.
  const seenFrom=new T.Vector3(1e6,0,0), seenAt=new T.Vector3(1e6,0,0);
  controls.addEventListener('change',()=>{
    if(camera.position.distanceToSquared(seenFrom)<1e-12&&controls.target.distanceToSquared(seenAt)<1e-12)return;
    // The last, invisible part of the glide (under a quarter of a pixel a frame) is cut short, so the picture sharpens at once.
    const still=!orbiting&&controls.enableDamping&&preset===null&&camera.position.distanceTo(seenFrom)<.0004;
    seenFrom.copy(camera.position);seenAt.copy(controls.target);
    motion();invalidate();
    if(still){controls.enableDamping=false;controls.update();controls.enableDamping=true;}
  });
  // A photographed ornament arrives after the model is built; draw once more when it does.
  window.addEventListener('studio-redraw',()=>{renderer.shadowMap.needsUpdate=true;invalidate();});
  controls.addEventListener('start',()=>{orbiting=true;slowFrames=0;cancelAnimationFrame(flight);onOrbit();});
  // A finger that rested before it let go: the photograph still has to follow.
  controls.addEventListener('end',()=>{orbiting=false;rest();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)photo?.stop();else if(active)invalidate();});
  function zoom(factor){
    preset=null;
    cancelAnimationFrame(flight);
    const offset=camera.position.clone().sub(controls.target);
    camera.position.copy(offset.setLength(T.MathUtils.clamp(offset.length()*factor,controls.minDistance,controls.maxDistance))).add(controls.target);
    controls.update();invalidate();
  }
  let previousAspect;
  function resize(){
    if(!host.clientWidth||!host.clientHeight)return;
    const aspect=host.clientWidth/host.clientHeight;
    // Allow a portrait canvas to retain the full width of a double grave.
    // Never nearer than the view it opened with: leaving the full screen must not push the visitor's own view closer.
    if(gallery)controls.maxDistance=Math.max(controls.maxDistance,7/Math.min(1,aspect));
    if((mobile||gallery)&&previousAspect&&aspect!==previousAspect){
      if(gallery)cancelAnimationFrame(flight);
      // Keep the stone's horizontal framing as the sheet changes the canvas height.
      const offset=camera.position.clone().sub(controls.target);
      offset.multiplyScalar(Math.min(previousAspect,1)/Math.min(aspect,1));
      camera.position.copy(controls.target).add(offset);controls.update();
    }
    previousAspect=aspect;camera.aspect=aspect;finish?.finer(share());
    camera.updateProjectionMatrix();
    // Whole points of the display, shown one to one: a canvas stretched by a fraction of a pixel looks grainy.
    const box=host.getBoundingClientRect(),ratio=renderer.getPixelRatio(),wide=Math.round(host.clientWidth*ratio),high=Math.round(host.clientHeight*ratio);
    const glass=renderer.domElement,exact=own&&Math.abs(ratio-devicePixelRatio)<.001&&Math.abs(box.width-host.clientWidth)<1;
    const changed=glass.width!==wide||glass.height!==high;
    // Setting a size wipes the canvas, even the same one.
    if(changed)renderer.setSize((wide+.01)/ratio,(high+.01)/ratio,false);
    Object.assign(glass.style,{width:exact?wide/ratio+'px':'',height:exact?high/ratio+'px':''});
    if(changed&&active&&own)draw();
    invalidate();
    if(model.diely&&preset)view(preset,0);
  }
  const studioEnv=scene.environment, studioFog=scene.fog;
  const skies=new Map(), probes=new Map();
  const lights=new Map();let gardenLight=null;
  let grounds, groundsPending, active, revision=0, fade;
  function snapshot(){
    const old=host.querySelector('.scene-fade');
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      if(!photo?.repeat())draw();
      const overlay=document.createElement('canvas');
      overlay.width=renderer.domElement.width;overlay.height=renderer.domElement.height;
      overlay.className='scene-fade';overlay.setAttribute('aria-hidden','true');
      const ctx=overlay.getContext('2d');ctx.drawImage(renderer.domElement,0,0);
      if(old){ctx.globalAlpha=Number(getComputedStyle(old).opacity);ctx.drawImage(old,0,0);}
      fade?.cancel();old?.remove();host.append(overlay);
    }
  }
  function paving(){monument.traverse(m=>{if(m.userData.apron)m.visible=!!active&&active!=='atelier';});if(grounds)grounds.position.y=model.diely?.dlazba===0?-.02:0;}
  async function environment(name){
    const request=++revision;
    if(name===active)return;
    if(name!=='atelier'){
      groundsPending??=garden(mobile,neighbourStones,!!initialModel.diely).catch(error=>{groundsPending=null;throw error;});
      if(!skies.has(name))skies.set(name,parkSky(name).catch(error=>{skies.delete(name);throw error;}));
      if(initialModel.diely&&!lights.has(name))lights.set(name,svetloZahrady(name).catch(()=>null));
      const [park,sky]=await Promise.all([groundsPending,skies.get(name),lights.get(name)]);
      gardenLight=await lights.get(name);
      if(request!==revision)return;
      if(!grounds){
        grounds=park;grounds.visible=false;scene.add(grounds);
        softShadows([grounds.children[0].material,...initialModel.diely?[]:[grounds.children[2].material]]);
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
    // The grave is lit the same in every scene as in the studio, so its edges and lettering read just as clearly;
    // only the sky, the garden and the haze change. The sky is lifted to keep its own brightness.
    scene.backgroundIntensity=studio?1:dusk?1.25:1.5;
    scene.fog=studio?studioFog:new T.FogExp2(dusk?0xd9b99d:0xcbd5cd,dusk?.026:.020);
    hemi.color.set(0xffffff);hemi.groundColor.set(0x909090);hemi.intensity=1.16;
    fill.intensity=.55;rim.intensity=.64;
    renderer.toneMappingExposure=1.09;
    // Dusk keeps a touch of warmth in the sun, nothing more.
    sun.color.set(dusk?0xffe2c4:0xffffff);
    sun.intensity=1.35;
    sun.position.set(-3,6,3.5);
    if(!studio&&!dusk&&initialModel.diely){
      // Clear morning sun low from the left: warm light, cool shade, and the grave throws a real shadow.
      sun.color.set(0xfff6ea);sun.intensity=2.3;sun.position.set(-4.2,5.2,2.9);
      hemi.color.set(0xdfe9f7);hemi.groundColor.set(0x8d8f78);hemi.intensity=.86;fill.intensity=.40;rim.intensity=.75;
      renderer.toneMappingExposure=1.11;
    }
    if(dusk&&model.diely){
      // Close to a firm's own grave the sky is out of view, so the low golden sun itself has to tell the hour.
      sun.color.set(0xffc48c);sun.intensity=2.1;sun.position.set(-5.2,3.3,3.6);
      hemi.color.set(0xd5d6e6);hemi.groundColor.set(0x7d6a58);hemi.intensity=.78;fill.intensity=.34;rim.intensity=.5;
      renderer.toneMappingExposure=1.02;
    }
    const extent=studio?2:mobile?3.6:6.8;
    Object.assign(sun.shadow.camera,{left:-extent,right:extent,top:extent,bottom:-extent,far:studio?12:20});
    sun.shadow.camera.updateProjectionMatrix();
    if(!studio&&!probes.has(name)&&gardenLight){
      const pmrem=new T.PMREMGenerator(renderer);
      probes.set(name,pmrem.fromEquirectangular(gardenLight));gardenLight.dispose();pmrem.dispose();
    }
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
      if(material.isMeshPhysicalMaterial){material.envMap=material.userData.mirrorsGarden&&!studio?probes.get(name).texture:studioEnv;material.envMapIntensity=1;}
    }
    renderer.shadowMap.needsUpdate=true;
    active=name;
    paving();
    monument.traverse(mesh=>{
      if(mesh.userData.face){const m=mesh.material[0];m.envMap=m.userData.mirrorsGarden&&!studio?probes.get(name).texture:studioEnv;m.envMapIntensity=1;}
    });
    if(first&&finish&&initialModel.diely){
      odraz.value=0;finish.compile();await programsReady();
      if(request!==revision)return;
    }
    if(first){camera.position.set(3,2.05,4.4);controls.target.copy(target);controls.update();view('angle',0);}
    draw();rest();
    renderer.domElement.style.visibility='visible';
    reveal();
  }
  // The page stays alive while the driver prepares the shaders; where it cannot tell, the first picture waits for them.
  async function programsReady(){
    const until=performance.now()+8000;
    while(performance.now()<until&&renderer.info.programs.some(p=>!p.isReady()))await new Promise(done=>setTimeout(done,25));
  }
  // The sheen of the slabs, once the visitor already sees the grave.
  async function sheen(){
    if(lesk||odraz.value)return;
    const target=new T.WebGLRenderTarget(4,4);
    renderer.setRenderTarget(target);
    try{renderer.compile(scene,camera);}finally{renderer.setRenderTarget(null);}
    await programsReady();target.dispose();
    const from=performance.now(),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const step=()=>{odraz.value=still?1:Math.min(1,Math.max(.02,(performance.now()-from)/450));draw();if(odraz.value<1)requestAnimationFrame(step);else rest();};
    step();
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
  // Compiled programs outlive the materials that used them: another model shares the same shaders,
  // so holding one extra reference each makes switching immediate. The set is small and bounded.
  const kept=new WeakSet();
  let keptCount=0;
  function keepPrograms(){
    for(const program of renderer.info.programs)if(!kept.has(program)&&keptCount<160){kept.add(program);keptCount++;program.usedTimes++;}
  }
  function change(next,newModel,newStone){
    snapshot();keepPrograms();
    const typeChanged=selection.type!==next.type,reshaped=newModel.diely!==model.diely||newModel.diely&&next.cover!==selection.cover;
    selection={...next};model=newModel;stone=newStone;
    odstran(decoration);decoration=null;
    const previous=monument;levels=null;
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
      if(mat.isMeshPhysicalMaterial){mat.envMap=active&&active!=='atelier'&&mat.userData.mirrorsGarden?probes.get(active)?.texture??studioEnv:studioEnv;mat.envMapIntensity=1;}
    }
    const plaque=['urna','pamatna'].includes(next.type);
    controls.minDistance=plaque?.65:1.65;
    const dy=focusHeight(next.type)-target.y;
    target.set(0,focusHeight(next.type),plaque?0:.03);
    // Keep the selected viewing angle when switching to a taller profile.
    if(!typeChanged && dy){
      controls.target.y+=dy;
      camera.position.y+=dy;
    }
    contact.scale.set(next.type==='pamatna'?.76:model.sirka,next.type==='pamatna'?.09:model.dlzka/2,1);
    renderer.shadowMap.needsUpdate=true;
    if(typeChanged)view(model.diely&&preset||'angle');else if(reshaped&&preset)view(preset);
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
      camera.position.setFromSpherical(s).add(controls.target);controls.update();preset=null;onOrbit();
    }else return;
    event.preventDefault();
  });
  function frontImage({head=false,edge=mobile?1280:2048}={}){
    // An independent camera keeps the user's orbit and the canvas layout intact.
    const bounds=new T.Box3().setFromObject(monument);
    if(head){
      // Frame the headstone itself, from the ground up, as the catalogue photographs do; the grave stays in the foreground.
      const stone=new T.Box3();monument.traverse(o=>{if(o.userData.face)stone.union(new T.Box3().setFromObject(o));});
      if(!stone.isEmpty()){stone.min.y=bounds.min.y;bounds.copy(stone);}
    }
    const center=bounds.getCenter(new T.Vector3());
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
      renderer.setPixelRatio(1);renderer.setSize(Math.round(edge*Math.min(1,shot.aspect)),Math.round(edge*Math.min(1,1/shot.aspect)),false);
      if(finish){finish.finer(1);finish.render(shot);}else renderer.render(scene,shot);
      return canvas.toDataURL('image/jpeg',.92);
    }finally{renderer.setPixelRatio(ratio);renderer.setSize(size.x,size.y,false);finish?.finer(share());invalidate();}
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
    renderer.shadowMap.needsUpdate=true;draw();measure();
    // The display's own rhythm: a phone saving its battery shows 30 pictures a second whatever is drawn.
    let last=await new Promise(done=>requestAnimationFrame(done)),least=Infinity;
    for(let i=0;i<4;i++){const now=await new Promise(done=>requestAnimationFrame(done));least=Math.min(least,now-last);last=now;}
    beat=T.MathUtils.clamp(least,8,34);
  }
  // `?stav=1` tells what this very device draws, to settle a complaint about sharpness or speed without guessing.
  if(new URLSearchParams(location.search).has('stav')){
    const note=document.createElement('pre'),gl=renderer.getContext(),card=gl.getExtension('WEBGL_debug_renderer_info');
    note.style.cssText='position:absolute;left:8px;bottom:8px;z-index:9;margin:0;padding:8px;background:#000c;color:#fff;font:12px/1.4 monospace;pointer-events:none;white-space:pre-wrap;max-width:90%';
    host.append(note);let shown=0,from=performance.now();const count=draw;
    draw=()=>{shown++;count();};
    setInterval(()=>{const now=performance.now();note.textContent=`uroven ${level} | obraz ${canvas.width}x${canvas.height} | jemnost ${share().toFixed(2)} | displej x${devicePixelRatio} | ${(shown*1000/(now-from)).toFixed(0)} fps | foto ${canvas.dataset.foto?'ano':'nie'} | ${card?gl.getParameter(card.UNMASKED_RENDERER_WEBGL):''}`;shown=0;from=now;},1000);
  }
  // `jadro` lets the control renders place the camera exactly where a photograph was taken.
  // A granite that waits on the graphics card already: the grave cut from it appears without a hitch.
  // Work that would hold up a turn waits for a moment when the view stands still and no finger is on it.
  const still=()=>!orbiting&&!turning&&performance.now()-asked>400;
  const quiet=()=>new Promise(done=>setTimeout(done,150));
  function refresh(){if(still())draw();else invalidate();rest();}
  function prepare(stone){for(const map of stone.maps??[])renderer.initTexture(map);}
  return {view,zoom,canvas,environment,change,refresh,still,quiet,weigh:()=>measure(true),sheen,prepare,decorate,frontImage,hasCoverField,warm,jadro:{scene,camera,renderer}};
}
