import {vysad} from './vysadba.js';
import * as T from 'three';
import {vytvorZulu} from './kamen.js';

// Measured bodies of a firm's own realization: every part of the photographed grave (stele, plinth, cover slab,
// raised slab, body, base) arrives as an exact solid with its real bevels, cuts and carved surfaces.
// Positions are quantised to 16 bits per axis; `s` is the step in metres, `o` the origin.
function bytes(text){const raw=atob(text),out=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)out[i]=raw.charCodeAt(i);return out.buffer;}
const decoded=new WeakMap();
function points(pack){
  let data=decoded.get(pack);
  if(!data){
    const q=new Uint16Array(bytes(pack.v)),p=new Float32Array(q.length);
    for(let i=0;i<q.length;i++)p[i]=pack.o[i%3]+q[i]*pack.s;
    data={p,i:pack.n<65536?new Uint16Array(bytes(pack.i)):new Uint32Array(bytes(pack.i))};
    if(pack.t)data.t=new Uint8Array(bytes(pack.t));
    decoded.set(pack,data);
  }
  return data;
}

// Smooth normals across curved surfaces, sharp ones where two faces meet at more than `crease` degrees.
export function solid(pack,crease=32,scale=1){
  const {p,i:index,t:hollow}=points(pack),tri=index.length/3,normal=new Float32Array(index.length),around=new Map();
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
  for(let t=0;t<tri;t++){
    const [ia,ib,ic]=[index[t*3],index[t*3+1],index[t*3+2]];
    a.fromArray(p,ia*3);b.fromArray(p,ib*3);c.fromArray(p,ic*3);
    b.sub(a);c.sub(a);b.cross(c);
    // Area-weighted: a sliver never bends the light of the broad face beside it.
    b.toArray(normal,t*3);
    for(const v of [ia,ib,ic]){const list=around.get(v);if(list)list.push(t);else around.set(v,[t]);}
  }
  const unit=new Float32Array(normal.length);
  for(let t=0;t<tri;t++){a.fromArray(normal,t*3).normalize();a.toArray(unit,t*3);}
  const limit=Math.cos(crease*Math.PI/180),pos=new Float32Array(index.length*3),nor=new Float32Array(index.length*3);
  for(let k=0;k<index.length;k++){
    const t=Math.floor(k/3),v=index[k];let x=0,y=0,z=0;
    for(const o of around.get(v)){
      if(unit[t*3]*unit[o*3]+unit[t*3+1]*unit[o*3+1]+unit[t*3+2]*unit[o*3+2]<limit)continue;
      x+=normal[o*3];y+=normal[o*3+1];z+=normal[o*3+2];
    }
    const l=Math.hypot(x,y,z)||1;
    nor[k*3]=x/l;nor[k*3+1]=y/l;nor[k*3+2]=z/l;
    for(let j=0;j<3;j++)pos[k*3+j]=p[v*3+j]*scale;
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.BufferAttribute(pos,3));
  geometry.setAttribute('normal',new T.BufferAttribute(nor,3));
  // `t`: how deep in a carved hollow each point lies (0–255), measured on the solid when it was exported.
  if(hollow){
    const depth=new Uint8Array(index.length);for(let k=0;k<index.length;k++)depth[k]=hollow[index[k]];
    geometry.setAttribute('hollow',new T.BufferAttribute(depth,1,true));
  }
  geometry.addGroup(0,index.length,0);
  return geometry;
}

// `ocel` is polished stainless steel and `cire` its clear glass; `sklo` and `plamen`: the milky pane of a stone lantern and the small flame behind it.
const metals={cire:{color:0xb4c0c6,metalness:.4,roughness:.07},ocel:{color:0xc9ced2,metalness:.95,roughness:.17},sklo:{color:0x93897a,metalness:0,roughness:.14,emissive:0x3b352b,emissiveIntensity:.4},plamen:{color:0xffc27a,metalness:0,roughness:.6,emissive:0xff9d3c,emissiveIntensity:1.1},zlato:{color:0xc49a4a,metalness:.72,roughness:.34},striebro:{color:0xc4c8ca,metalness:.6,roughness:.36},
  svetlozlato:{color:0xe6c56c,metalness:.32,roughness:.5},starozlato:{color:0x94713c,metalness:.66,roughness:.42},bronz:{color:0x6d5a37,metalness:.62,roughness:.46},biela:{color:0xf1efe8,metalness:0,roughness:.75},omietka:{color:0xa3a4a3,metalness:0,roughness:1},spara:{color:0x15120f,metalness:0,roughness:1},
  // Bought fittings: mirror-polished steel, the same in gold and in black, smoked and clear lantern glass, the black liner of a vase or a bowl, a white candle.
  chrom:{color:0xe3e5e7,metalness:1,roughness:.10},saten:{color:0xdfe2e5,metalness:.86,roughness:.36},satenzlato:{color:0xecc26c,metalness:.86,roughness:.36},zlatolesk:{color:0xf2c878,metalness:1,roughness:.16},ciernykov:{color:0x17181a,metalness:.55,roughness:.28},
  dymove:{color:0x5a4b41,metalness:.1,roughness:.05,transparent:true,opacity:.34,depthWrite:false},sklocire:{color:0xdfe7ea,metalness:.1,roughness:.04,transparent:true,opacity:.20,depthWrite:false},
  plast:{color:0x131415,metalness:0,roughness:.42},sviecka:{color:0xf0ebdf,metalness:0,roughness:.6}};

// Polished steel gathers the whole garden into a few centimetres; taken literally it turns lawn-green. The eye reads metal by light and dark,
// so its reflections keep the brightness of the surroundings and only a trace of their colour.
function fitting(recipe){
  const material=new T.MeshStandardMaterial(recipe);
  if(recipe.metalness===1){
    material.customProgramCacheKey=()=>'fitting';
    material.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_maps>',`#include <lights_fragment_maps>
      {float seen=dot(radiance,vec3(.2126,.7152,.0722));radiance=mix(vec3(seen),radiance,.12)*mix(.55,1.5,smoothstep(.05,.75,seen));}`);};
  }
  return material;
}

// `rezy` [[x0,x1,y0,y1,n],…]: slabs of one part that were sawn separately. Each takes its own cut of the stone, so its pattern stops at the joint.
function sawn(geometry,cuts,scale){
  if(!cuts)return geometry;
  const p=geometry.attributes.position,cut=new Float32Array(p.count);
  for(let i=0;i<p.count;i+=3){
    const x=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3/scale,y=(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3/scale;
    cut.fill(cuts.find(([x0,x1,y0,y1])=>x>=x0&&x<=x1&&y>=y0&&y<=y1)?.[4]??0,i,i+3);
  }
  geometry.setAttribute('slabCut',new T.BufferAttribute(cut,1));
  return geometry;
}

// A carved relief (`relief` on its stone, `ram` [left,bottom,right,top] on the part): the solid gives the depth and the shadow,
// the two pictures give the tone of the tooled stone and the finest turn of its surface.
function carved(stone,part,geometry,scale){
  const [x0,y0,x1,y1]=part.ram,p=geometry.attributes.position,uv=new Float32Array(p.count*2);
  for(let i=0;i<p.count;i++){uv[i*2]=(p.getX(i)/scale-x0)/(x1-x0);uv[i*2+1]=(p.getY(i)/scale-y0)/(y1-y0);}
  geometry.setAttribute('uv',new T.BufferAttribute(uv,2));
  const [map,normalMap]=stone.maps;
  return new T.MeshStandardMaterial({map,normalMap,normalMapType:T.ObjectSpaceNormalMap,color:stone.odtien??0xffffff,roughness:stone.drsnost??.78,metalness:0,envMapIntensity:.8});
}

// `tien` [[y,h,s],…] deepens the part where another one rests on it: from height y the light returns over h metres
// (h below zero: downwards, as under an overhanging cover) and s is the share lost at the contact.
// Carved covers also take a wider normal bias, so a shallow cut never catches the raster of its own shadow.
const CONTACTS=8;
// `odrazZeme` in a demo: a polished upright side mirrors what lies before it – first the grave's own ledge, then the paving, then the lawn –
// so a black body shows the pale band every polished front has outdoors. Only truly black stones show it, veined ones keep their pattern. The strength 1 is a plain polish; a part may set its own `zem` (0 = none).
let groundMirror=0;
export function odrazZeme(level){groundMirror=+level||0;}
function box(part){
  const pack=part.siet,{p}=points(pack),b=[1e9,-1e9,1e9,-1e9,1e9,-1e9],o=part.poz??[0,0,0];
  for(let i=0;i<p.length;i++){const k=i%3,v=p[i]+o[k];if(v<b[k*2])b[k*2]=v;if(v>b[k*2+1])b[k*2+1]=v;}
  return b;
}
// The ledge a body stands on: the widest part that ends where this one begins and reaches out in front of it.
function ledges(parts,scale){
  const boxes=new Map(parts.filter(p=>p.siet&&!p.rx&&!p.ry).map(p=>[p,box(p)]));
  return part=>{
    const b=boxes.get(part);if(!b)return null;let best=null;
    for(const [other,o] of boxes)if(other!==part&&o[3]<=b[2]+.012&&(o[5]>b[5]+.004||o[1]>b[1]+.004)&&o[1]-o[0]>.5&&(!best||o[5]-o[4]>best[5]-best[4]))best=o;
    return {b:b.map(v=>v*scale),o:(best??[0,0,-9,0,0,0]).map(v=>v*scale)};
  };
}
// `smer` (degrees) turns the grain of this one part, as when the stele was cut from another block than the cover.
// `bok` (0–1) takes the sky's glare off upright polished sides: they face the ground and the neighbours, not the sky.
// `nebo` (0–1) is a polished chamfer: tilted away from the face, it catches the sky and shows as a paler band.
// `drsne` (0–1) is a tooled surface: the point of the chisel leaves pale bruises and darker pits a few millimetres wide.
// `tienZvislo`: a tilted or level mirror part is stored lying down; its contacts are then read from its true height.
function grounded(base,{tien,tienZvislo,kryt,smer,drsne,bok,nebo,siet,poz,rx,ry,zem},ledge,scale){
  const mirror=!rx&&!ry&&base.userData.mirrorsGarden&&base.userData.luma<.095&&ledge?(zem??groundMirror):0;
  const hollow=!!siet?.t;
  if(!tien&&!kryt&&!drsne&&!bok&&!nebo&&smer==null&&!hollow&&!mirror||!base.isMeshPhysicalMaterial)return base;
  const material=base.clone();material.userData={...base.userData};
  const key=base.customProgramCacheKey();
  // The values travel as uniforms, so every model shares one compiled program.
  const contacts=(tien??[]).slice(0,CONTACTS).map(([y,h,s])=>new T.Vector3(y,h,s));
  const upright=tienZvislo&&rx,height=upright?'dot(vStone,standing.xyz)+standing.w':'vStone.y';
  const code=contacts.length?`for(int i=0;i<${CONTACTS};i++)outgoingLight*=1.-contacts[i].z*pow(1.-clamp((${height}-contacts[i].x)/contacts[i].y,0.,1.),2.);`:'';
  while(code&&contacts.length<CONTACTS)contacts.push(new T.Vector3(0,1,0));
  material.customProgramCacheKey=()=>key+(code?upright?'tv':'t':'')+(kryt?'k':'')+(drsne?'d':'')+(bok?'b':'')+(nebo?'n':'')+(hollow?'h':'')+(mirror?'z':'');
  material.onBeforeCompile=(shader,renderer)=>{
    base.onBeforeCompile(shader,renderer);
    if(smer!=null)shader.uniforms.stoneTurn={value:smer*Math.PI/180};
    if(kryt)shader.vertexShader=shader.vertexShader.replace('#include <shadowmap_vertex>',T.ShaderChunk.shadowmap_vertex.replaceAll('directionalLightShadows[ i ].shadowNormalBias','0.0045'));
    if(hollow){
      shader.vertexShader='attribute float hollow;\nvarying float vHollow;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvHollow=hollow;');
      shader.fragmentShader='varying float vHollow;\n'+shader.fragmentShader.replace('#include <opaque_fragment>','outgoingLight*=1.-vHollow;\n#include <opaque_fragment>')
        // A carved, curved page gathers a lamp into one white spot or hairline; polished granite only brightens there.
        .replace('#include <aomap_fragment>',`#include <aomap_fragment>
        reflectedLight.directSpecular=min(reflectedLight.directSpecular,vec3(.05));clearcoatSpecularDirect=min(clearcoatSpecularDirect,vec3(.05));
        reflectedLight.indirectSpecular=min(reflectedLight.indirectSpecular,vec3(.10));clearcoatSpecularIndirect=min(clearcoatSpecularIndirect,vec3(.10));`);
    }
    if(bok){
      shader.uniforms.shaded={value:bok};
      shader.fragmentShader='uniform float shaded;\n'+shader.fragmentShader.replace('#include <aomap_fragment>',`#include <aomap_fragment>
        float upright=shaded*(1.-smoothstep(.25,.6,abs(inverseTransformDirection(normal,viewMatrix).y)));
        reflectedLight.indirectSpecular*=1.-upright;clearcoatSpecularIndirect*=1.-upright;`);
    }
    if(nebo){
      shader.uniforms.skyBand={value:nebo};
      shader.fragmentShader='uniform float skyBand;\n'+shader.fragmentShader.replace('#include <aomap_fragment>',`#include <aomap_fragment>
        #if defined(USE_ENVMAP) && defined(ENVMAP_TYPE_CUBE_UV)
        {
          vec3 away=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
          // The band is a soft picture of the sky; below the horizon it shows only the garden's shade.
          vec3 seen=min(textureCubeUV(envMap,away,.42).rgb*envMapIntensity,vec3(1.2));
          reflectedLight.indirectSpecular+=skyBand*mix(vec3(dot(seen,vec3(.2126,.7152,.0722))),seen,.6)*vec3(.82,.98,1.24);
        }
        #endif`);
    }
    if(mirror){
      const {b,o}=ledge;
      Object.assign(shader.uniforms,{groundShare:{value:mirror},partAt:{value:new T.Vector3(...(poz??[0,0,0])).multiplyScalar(scale)},ledgeX:{value:new T.Vector3(o[0],o[1],o[3])},ledgeZ:{value:new T.Vector2(o[4],o[5])}});
      shader.vertexShader='varying vec3 vPlace;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPlace=(modelMatrix*vec4(position,1.)).xyz;');
      shader.fragmentShader='uniform float groundShare; uniform vec3 partAt,ledgeX; uniform vec2 ledgeZ; varying vec3 vPlace;\n'+shader.fragmentShader.replace('#include <aomap_fragment>',`#include <aomap_fragment>
        {
          vec3 facing=inverseTransformDirection(normal,viewMatrix),ray=normalize(vPlace-cameraPosition),away=reflect(ray,facing),here=vStone+partAt;
          float side=groundShare*(1.-smoothstep(.12,.45,abs(facing.y)))*smoothstep(-.015,-.10,away.y);
          vec2 near=here.xz+away.xz*max(here.y-ledgeX.z,0.)/max(-away.y,.02),far=here.xz+away.xz*max(here.y,0.)/max(-away.y,.02);
          // Only a soft change of light, never a picture: it is stone, not a mirror, so no paving joints and no edges show in it.
          vec2 inX=smoothstep(vec2(-.05),vec2(.05),vec2(near.x-ledgeX.x,ledgeX.y-near.x)),inZ=smoothstep(vec2(-.05),vec2(.05),vec2(near.y-ledgeZ.x,ledgeZ.y-near.y));
          float ledge=inX.x*inX.y*inZ.x*inZ.y*step(-5.,-abs(ledgeX.z));
          float run=length(far-here.xz);
          vec3 land=mix(vec3(.60,.575,.53),vec3(.30,.31,.20),smoothstep(.5,1.4,run))*smoothstep(-.05,.3,run);
          vec3 seen=mix(land,diffuseColor.rgb*.5+vec3(.035,.04,.046),ledge);
          float fresnel=min(.055+.95*pow(1.-clamp(dot(-ray,facing),0.,1.),5.),.16);
          reflectedLight.indirectSpecular=mix(reflectedLight.indirectSpecular,seen*fresnel*.42,side);
          clearcoatSpecularIndirect*=1.-side;
        }`);
    }
    if(drsne){
      shader.uniforms.tooled={value:drsne};
      shader.fragmentShader=`uniform float tooled;
        float chip(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
          #define H(o) fract(sin(dot(mod(i+o,289.),vec3(12.98,78.23,37.71)))*4375.54)
          return mix(mix(mix(H(vec3(0,0,0)),H(vec3(1,0,0)),f.x),mix(H(vec3(0,1,0)),H(vec3(1,1,0)),f.x),f.y),
            mix(mix(H(vec3(0,0,1)),H(vec3(1,0,1)),f.x),mix(H(vec3(0,1,1)),H(vec3(1,1,1)),f.x),f.y),f.z);}
      `+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
        float bruise=.30*chip(vStone*240.)+.40*chip(vStone*620.+7.)+.30*chip(vStone*1300.+3.);
        diffuseColor.rgb*=1.+tooled*(smoothstep(.30,.72,bruise)*1.5-.75);
        #include <roughnessmap_fragment>`)
        // Broken grain scatters light, so neighbouring facets differ less than polished planes would.
        .replace('#include <lights_physical_fragment>',`normal=normalize(mix(normal,normalize((viewMatrix*vec4(0.,0.,1.,0.)).xyz),.55*tooled));
        #include <lights_physical_fragment>`);
    }
    if(code){
      shader.uniforms.contacts={value:contacts};
      if(upright)shader.uniforms.standing={value:new T.Vector4(0,Math.cos(rx),-Math.sin(rx),(poz?.[1]??0)*scale)};
      shader.fragmentShader=`uniform vec3 contacts[${CONTACTS}];${upright?' uniform vec4 standing;':''}\n`+shader.fragmentShader.replace('#include <opaque_fragment>',code+'\n#include <opaque_fragment>');
    }
  };
  return material;
}

// `stones(id,satin)` returns the granite for a part: the chosen stone, the stele's stone, or a named one.
// `ground`: these parts stand on the ground (the base); a stele mirrors its own cover slab instead and keeps its look.
export function build(parts,{stones,coverFace,scale=1,ground=false}){
  const group=new T.Group(),under=ground&&groundMirror?ledges(parts,scale):null;
  for(const part of parts){
    if(part.druh==='strk'){group.add(part.hlina?soil(part):gravel(part));if(part.vysadba)group.add(vysad(part));continue;}
    // A white inlay in a pale stone and a strip of the very same granite would vanish: both change to a dark stone colour,
    // as a mason would do it. `naSvetlom` names the granite a strip takes then; true darkens a tooled field instead.
    const pale=(stones(part.naTele?'hlavny':'stela',false,0).userData.luma??0)>.45;
    const own=pale&&typeof part.naSvetlom==='string'?part.naSvetlom:part.kamen;
    const relief=part.ram&&stones.recipe?.(own);
    if(relief?.relief){
      const geometry=solid(part.siet,70,scale);geometry.clearGroups();
      const mesh=new T.Mesh(geometry,carved(relief,part,geometry,scale));
      if(part.poz)mesh.position.fromArray(part.poz).multiplyScalar(scale);
      // It keeps its own mesh: joining it to others (zluc.js) would lose the directions in its picture.
      mesh.onBeforeRender=()=>{};mesh.castShadow=mesh.receiveShadow=true;mesh.userData.part='stone';group.add(mesh);continue;
    }
    const metal=pale&&part.kamen==='biela'?{color:0x2b2a29,metalness:0,roughness:.7}:metals[own];
    const material=metal?fitting(metal):grounded(stones(own,!part.lesk,pale&&part.naSvetlom!=null&&!part.lesk?-.48:part.svetlost??0),part,under?.(part),scale);
    const mesh=new T.Mesh(sawn(solid(part.siet,part.zlom,scale),part.rezy,scale),[material,material]);
    if(part.poz)mesh.position.fromArray(part.poz).multiplyScalar(scale);
    if(part.rx)mesh.rotation.x=part.rx;
    if(part.ry){mesh.rotation.order='YXZ';mesh.rotation.y=part.ry;}
    mesh.castShadow=!metal||!!part.vrha;mesh.receiveShadow=true;if(!metal)mesh.userData.part=part.kryt?'cover':'stone';
    // The firm's own lantern or vase: the customer's choice of another one takes its place (pismo.js).
    if(part.nahradza)mesh.userData.nahradza=part.nahradza;
    group.add(mesh);
    if(part.hore){
      // The flat top is one plane: it mirrors the stele and the sky as a polished slab does.
      // `odraz` is how strongly, 1 being the usual polish.
      const top=sawn(solid(part.hore,part.zlom,scale),part.rezy,scale);top.clearGroups();
      const face=part.odraz?coverFace(top,part.odraz,stones.recipe?.(part.kamen),part.svetlost??0,part.smerDosky):new T.Mesh(top,material);
      face.position.copy(mesh.position);face.rotation.copy(mesh.rotation);face.receiveShadow=true;
      face.userData.part='cover';
      if(part.pole)face.userData.coverField=Object.fromEntries(Object.entries(part.pole).map(([k,v])=>[k,v*scale]));
      group.add(face);
    }
  }
  return group;
}

// A bark chip one unit long: a thin plate with both ends broken off askew and one edge thinner.
function splinter(){
  const g=new T.BoxGeometry(1,1,1,2,1,1),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i);
    if(Math.abs(x)>.4)p.setX(i,x+(z>0?.16:-.12)*Math.sign(x)),p.setZ(i,z*.72);
    else p.setY(i,p.getY(i)+.35);
  }
  const flat=g.toNonIndexed();flat.computeVertexNormals();return flat;
}

// A rounded pebble; its underside is darker, where its neighbours keep the light out.
function pebble(){
  const g=new T.IcosahedronGeometry(1,2),p=g.attributes.position,c=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++)c.fill(.16+.84*T.MathUtils.smoothstep(p.getY(i),-.15,.85),i*3,i*3+3);
  g.setAttribute('color',new T.BufferAttribute(c,3));return g;
}

// Loose chippings filling a bed or a joint; the bed itself is a plane just below them.
// `zem` (0–1) turns them into garden soil: mostly crumbs with a few clods, matt, slightly heaped and without dark gaps.
// `kora` makes them bark mulch: flat splintered chips, `zrno` long, tossed over one another.
// `oble` lays large rounded river pebbles instead: smooth ellipsoids, each on its flat side, evenly packed in two layers.
function gravel({obrys,y,zrno=.008,farby=['#a9a49a','#d8d5cc','#77736b'],hustota=1,zem=0,kora=false,oble=0}){
  const shape=new T.Shape(obrys.map(([x,z])=>new T.Vector2(x,-z))),bed=new T.Group();
  const base=new T.Mesh(new T.ShapeGeometry(shape),new T.MeshStandardMaterial({color:new T.Color(farby.at(-1)).multiplyScalar(zem?.8:.6),roughness:1}));
  base.rotation.x=-Math.PI/2;base.position.y=y-zrno*(kora?.35:.7);base.receiveShadow=true;bed.add(base);
  const box=new T.Box2().setFromPoints(shape.getPoints()),size=box.getSize(new T.Vector2());
  const inside=(x,z)=>{let hit=false;for(let i=0,j=obrys.length-1;i<obrys.length;j=i++){const a=obrys[i],b=obrys[j];
    if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])hit=!hit;}return hit;};
  const beds=[];
  if(oble){
    let k=71;const rnd=()=>((k=(Math.imul(k,1664525)+1013904223)>>>0)/4294967296),g=zrno;
    for(const layer of [1,0])for(let r=0,z=-box.max.y+g*.45;z<-box.min.y-g*.2;z+=g*.80,r++)for(let x=box.min.x+g*(r+layer&1?.45:.95);x<box.max.x-g*.2;x+=g){
      const px=Math.min(box.max.x-g*.42,Math.max(box.min.x+g*.42,x+(rnd()-.5)*g*.5)),pz=Math.min(-box.min.y-g*.42,Math.max(-box.max.y+g*.42,z+(layer?g*.4:0)+(rnd()-.5)*g*.5));
      if(inside(px,pz))beds.push([px,pz,layer]);
    }
  }
  const area=Math.abs(T.ShapeUtils.area(shape.getPoints())),count=oble?beds.length:Math.min(9000,Math.round(area/(zrno*zrno)*(kora?7:.62)*hustota));
  const chips=new T.InstancedMesh(kora?splinter():oble?pebble():new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({vertexColors:!!oble,roughness:zem||kora?1:oble?.55:.7,envMapIntensity:zem||kora?.5:oble?.7:1}),count);
  let seed=2963;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const chip=new T.Object3D(),tones=farby.map(f=>new T.Color(f)),tone=new T.Color();
  for(let i=0;i<count;i++){
    if(oble){
      const [x,z,layer]=beds[i],a=zrno*(.50+random()*.20),b=a*(.70+random()*.20),h=a*(.46+random()*.16);
      chip.position.set(x,y-h*.75-layer*zrno*.42+random()*zrno*.16,z);chip.rotation.set((random()-.5)*.55,random()*6.283,(random()-.5)*.55,'YXZ');chip.scale.set(a,h,b);
      chip.updateMatrix();chips.setMatrixAt(i,chip.matrix);tone.copy(tones[Math.floor(random()*tones.length)]).multiplyScalar(.93+random()*.1);chips.setColorAt(i,tone);continue;
    }
    let x,z,tries=0;do{x=box.min.x+random()*size.x;z=-(box.min.y+random()*size.y);}while(!inside(x,z)&&++tries<30);
    let r=zrno*(.42+random()*.42),heap=0;
    if(zem){r*=1+zem*(3.1*random()**9-.12);heap=zem*zrno*.35*(Math.sin(x*23+z*9)+Math.sin(z*31-x*14)*.7);}
    chip.position.set(x,y-r*.4+random()*zrno*.35+heap,z);chip.rotation.set(random()*3,random()*3,random()*3);
    chip.scale.set(r,r*.68,r*.86);
    if(kora){
      const l=zrno*(.45+random()*.65);chip.scale.set(l,zrno*(.05+random()*.06),zrno*(.13+random()*.17));
      chip.rotation.set((random()-.5)*.9,random()*6.283,(random()-.5)*.7,'YXZ');chip.position.y=y+(random()-.35)*zrno*.28;
    }chip.updateMatrix();chips.setMatrixAt(i,chip.matrix);
    tone.copy(tones[Math.floor(random()*tones.length)]).multiplyScalar(.8+random()*.35);chips.setColorAt(i,tone);
  }
  chips.receiveShadow=true;chips.castShadow=!!oble;bed.add(chips);return bed;
}

// `hlina` on a loose fill: garden soil as one crumbled surface. It is computed here, so a bed of any size costs no download.
// The surface runs a little under the surrounding stone, so no gap shows along the walls of the bed.
let soilGrain;
function soil({obrys,y,farby=['#3a2f28','#2b2320'],vyska=.012,presah=.012}){
  const mix=(a,b)=>{let h=Math.imul(a,374761393)^Math.imul(b,668265263);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296;};
  const smooth=(x,z,s,k)=>{
    x=x/s+k*17.3;z=z/s-k*9.1;const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j,a=u*u*(3-2*u),b=v*v*(3-2*v);
    return (mix(i,j)*(1-a)+mix(i+1,j)*a)*(1-b)+(mix(i,j+1)*(1-a)+mix(i+1,j+1)*a)*b;
  };
  // Loose clods of about the size `s`, no two alike and only `share` of the places taken: the height of the tallest one and its own tone.
  const crumb=(x,z,s,k,share)=>{
    x=x/s+k*31.7;z=z/s+k*5.9;const i=Math.floor(x),j=Math.floor(z);let best=0,shade=.5;
    for(let p=-1;p<=1;p++)for(let q=-1;q<=1;q++){
      const c=i+p,r=j+q;if(mix(c-19,r+77)>share)continue;
      const size=.30+mix(c+91,r-57)**2*.62,turn=mix(c+5,r-31)*3.1416,ex=x-c-mix(c,r+401),ez=z-r-mix(c-203,r),flat=.62+.38*mix(c+61,r);
      const dx=ex*Math.cos(turn)+ez*Math.sin(turn),dz=(ez*Math.cos(turn)-ex*Math.sin(turn))/flat;
      // Broken, not rounded: a clod's rim is angular and its top slants.
      const rim=Math.max(Math.abs(dx),Math.abs(dz),(Math.abs(dx)+Math.abs(dz))*.74),d=1-rim/size;
      const high=Math.min(1,d*2.6)*size*(.8+.5*dx/size);
      if(d>0&&high>best){best=high;shade=mix(c+7,r+13);}
    }
    return [best,shade];
  };
  const xs=obrys.map(p=>p[0]),zs=obrys.map(p=>p[1]),x0=Math.min(...xs)-presah,z0=Math.min(...zs)-presah,w=Math.max(...xs)+presah-x0,l=Math.max(...zs)+presah-z0;
  const step=Math.max(.0045,Math.sqrt(w*l/45000)),nx=Math.ceil(w/step),nz=Math.ceil(l/step);
  const inside=(x,z)=>{
    let hit=false,near=Infinity;
    for(let i=0,j=obrys.length-1;i<obrys.length;j=i++){
      const [ax,az]=obrys[i],[bx,bz]=obrys[j];
      if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)hit=!hit;
      const ex=bx-ax,ez=bz-az,t=Math.min(1,Math.max(0,((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez||1)));
      near=Math.min(near,Math.hypot(x-ax-t*ex,z-az-t*ez));
    }
    return hit||near<=presah;
  };
  const light=new T.Color(farby[0]),dark=new T.Color(farby.at(-1)),tone=new T.Color(),position=[],color=[],uv=[],index=[],kept=[];
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
    const x=x0+w*i/nx,z=z0+l*j/nz,wx=x+(smooth(x,z,.021,7)-.5)*.013,wz=z+(smooth(x,z,.019,8)-.5)*.013;
    const [a,m]=crumb(wx,wz,.034,1,.34),[b,n]=crumb(wx,wz,.0155,2,.62),[c,o]=crumb(x,z,.0085,5,.75);
    const swell=smooth(x,z,.16,3)*.5+smooth(x,z,.055,4)*.3+smooth(x,z,.018,6)*.2,h=(swell-.5)*.95+.24+a*.78+b*.40+c*.20;
    position.push(x,y+vyska*Math.max(0,h-.2),z);uv.push(x/.14,z/.14);
    const own=a>.08?m:b>.08?n:o,damp=smooth(x,z,.09,9);
    tone.copy(dark).lerp(light,Math.min(1,.22+.62*own+.22*damp)).multiplyScalar(.66+.46*Math.min(1,Math.max(0,h)));color.push(tone.r,tone.g,tone.b);
    kept.push(inside(x,z));
  }
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
    const p=j*(nx+1)+i,q=p+1,r=p+nx+1,t=r+1;
    if(kept[p]&&kept[q]&&kept[r]&&kept[t])index.push(p,r,q,q,r,t);
  }
  if(!soilGrain){
    const size=256,data=new Uint8Array(size*size*4);
    for(let j=0;j<size;j++)for(let i=0;i<size;i++){
      const o=(j*size+i)*4,v=120+90*mix(i>>1,j>>1)+45*mix(i+900,j);data[o]=data[o+1]=data[o+2]=v;data[o+3]=255;
    }
    soilGrain=new T.DataTexture(data,size,size);soilGrain.colorSpace=T.SRGBColorSpace;soilGrain.wrapS=soilGrain.wrapT=T.RepeatWrapping;
    soilGrain.magFilter=T.LinearFilter;soilGrain.minFilter=T.LinearMipmapLinearFilter;soilGrain.generateMipmaps=true;soilGrain.anisotropy=8;soilGrain.needsUpdate=true;
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(position,3));g.setAttribute('color',new T.Float32BufferAttribute(color,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(index);g.computeVertexNormals();
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,map:soilGrain,roughness:1,envMapIntensity:.45}));mesh.receiveShadow=true;
  return mesh;
}

export function graniteSource(faces,tabletFaces,named={}){
  const made=new Map();
  const source=(id,satin,lift)=>{
    const key=id+satin+lift;
    if(!made.has(key)){
      const pair=id==='stela'?tabletFaces:faces;
      let material=named[id]?vytvorZulu(named[id],{satin}):pair[satin?1:0];
      if(lift){
        const base=material;material=base.clone();material.customProgramCacheKey=base.customProgramCacheKey;
        material.onBeforeCompile=(shader,renderer)=>{base.onBeforeCompile(shader,renderer);shader.uniforms.stoneLift.value+=lift;};
        material.userData={...base.userData};
      }
      made.set(key,material);
    }
    return made.get(key);
  };
  source.recipe=id=>named[id]??(id==='stela'?tabletFaces[0]?.zula:undefined);
  return source;
}

// `plochy`: a map of the grave from above, saying which cells belong to one flat stone and at what height it lies.
// The reader returns the height for a rectangle standing whole on one such surface, otherwise null.
export function flats(map){
  if(!map)return null;
  const {x0,z0,krok,nx,roviny}=map,cells=map.mapa.replace(/(\d+)(.)/g,(_,n,c)=>c.repeat(+n)),nz=cells.length/nx;
  return ([a,b,c,d])=>{
    const i0=Math.floor((a-x0)/krok+.02),i1=Math.floor((b-x0)/krok-.02),j0=Math.floor((c-z0)/krok+.02),j1=Math.floor((d-z0)/krok-.02);
    if(i0<0||j0<0||i1>=nx||j1>=nz)return null;
    const id=cells[j0*nx+i0];if(id==='.')return null;
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(cells[j*nx+i]!==id)return null;
    const [h,hx,hz]=roviny[id.charCodeAt(0)-97];return h+hx*(a+b)/2+hz*(c+d)/2;
  };
}
