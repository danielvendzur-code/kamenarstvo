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

const metals={zlato:{color:0xc49a4a,metalness:.72,roughness:.34},striebro:{color:0xc4c8ca,metalness:.6,roughness:.36},
  svetlozlato:{color:0xe6c56c,metalness:.32,roughness:.5},starozlato:{color:0x94713c,metalness:.66,roughness:.42},bronz:{color:0x6d5a37,metalness:.62,roughness:.46},biela:{color:0xf1efe8,metalness:0,roughness:.75},spara:{color:0x15120f,metalness:0,roughness:1}};

// `tien` [[y,h,s],…] deepens the part where another one rests on it: from height y the light returns over h metres
// (h below zero: downwards, as under an overhanging cover) and s is the share lost at the contact.
// Carved covers also take a wider normal bias, so a shallow cut never catches the raster of its own shadow.
const CONTACTS=8;
// `smer` (degrees) turns the grain of this one part, as when the stele was cut from another block than the cover.
function grounded(base,{tien,kryt,smer,siet}){
  const hollow=!!siet?.t;
  if(!tien&&!kryt&&smer==null&&!hollow||!base.isMeshPhysicalMaterial)return base;
  const material=base.clone();material.userData={...base.userData};
  const key=base.customProgramCacheKey();
  // The values travel as uniforms, so every model shares one compiled program.
  const contacts=(tien??[]).slice(0,CONTACTS).map(([y,h,s])=>new T.Vector3(y,h,s));
  const code=contacts.length?`for(int i=0;i<${CONTACTS};i++)outgoingLight*=1.-contacts[i].z*pow(1.-clamp((vStone.y-contacts[i].x)/contacts[i].y,0.,1.),2.);`:'';
  while(code&&contacts.length<CONTACTS)contacts.push(new T.Vector3(0,1,0));
  material.customProgramCacheKey=()=>key+(code?'t':'')+(kryt?'k':'')+(hollow?'h':'');
  material.onBeforeCompile=(shader,renderer)=>{
    base.onBeforeCompile(shader,renderer);
    if(smer!=null)shader.uniforms.stoneTurn={value:smer*Math.PI/180};
    if(kryt)shader.vertexShader=shader.vertexShader.replace('#include <shadowmap_vertex>',T.ShaderChunk.shadowmap_vertex.replaceAll('directionalLightShadows[ i ].shadowNormalBias','0.0045'));
    if(hollow){
      shader.vertexShader='attribute float hollow;\nvarying float vHollow;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvHollow=hollow;');
      shader.fragmentShader='varying float vHollow;\n'+shader.fragmentShader.replace('#include <opaque_fragment>','outgoingLight*=1.-vHollow;\n#include <opaque_fragment>');
    }
    if(code){
      shader.uniforms.contacts={value:contacts};
      shader.fragmentShader=`uniform vec3 contacts[${CONTACTS}];\n`+shader.fragmentShader.replace('#include <opaque_fragment>',code+'\n#include <opaque_fragment>');
    }
  };
  return material;
}

// `stones(id,satin)` returns the granite for a part: the chosen stone, the stele's stone, or a named one.
export function build(parts,{stones,coverFace,scale=1}){
  const group=new T.Group();
  for(const part of parts){
    if(part.druh==='strk'){group.add(gravel(part));continue;}
    const metal=metals[part.kamen];
    const material=metal?new T.MeshStandardMaterial(metal):grounded(stones(part.kamen,!part.lesk,part.svetlost??0),part);
    const mesh=new T.Mesh(solid(part.siet,part.zlom,scale),[material,material]);
    if(part.poz)mesh.position.fromArray(part.poz).multiplyScalar(scale);
    if(part.rx)mesh.rotation.x=part.rx;
    if(part.ry){mesh.rotation.order='YXZ';mesh.rotation.y=part.ry;}
    mesh.castShadow=!metal;mesh.receiveShadow=true;if(!metal)mesh.userData.part=part.kryt?'cover':'stone';
    group.add(mesh);
    if(part.hore){
      // The flat top is one plane: it mirrors the stele and the sky as a polished slab does.
      // `odraz` is how strongly, 1 being the usual polish.
      const top=solid(part.hore,part.zlom,scale);top.clearGroups();
      const face=part.odraz?coverFace(top,part.odraz):new T.Mesh(top,material);
      face.position.copy(mesh.position);face.rotation.copy(mesh.rotation);face.receiveShadow=true;
      face.userData.part='cover';
      if(part.pole)face.userData.coverField=Object.fromEntries(Object.entries(part.pole).map(([k,v])=>[k,v*scale]));
      group.add(face);
    }
  }
  return group;
}

// Loose chippings filling a bed or a joint; the bed itself is a plane just below them.
function gravel({obrys,y,zrno=.008,farby=['#a9a49a','#d8d5cc','#77736b'],hustota=1}){
  const shape=new T.Shape(obrys.map(([x,z])=>new T.Vector2(x,-z))),bed=new T.Group();
  const base=new T.Mesh(new T.ShapeGeometry(shape),new T.MeshStandardMaterial({color:new T.Color(farby.at(-1)).multiplyScalar(.6),roughness:1}));
  base.rotation.x=-Math.PI/2;base.position.y=y-zrno*.7;base.receiveShadow=true;bed.add(base);
  const box=new T.Box2().setFromPoints(shape.getPoints()),size=box.getSize(new T.Vector2());
  const inside=(x,z)=>{let hit=false;for(let i=0,j=obrys.length-1;i<obrys.length;j=i++){const a=obrys[i],b=obrys[j];
    if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])hit=!hit;}return hit;};
  const area=Math.abs(T.ShapeUtils.area(shape.getPoints())),count=Math.min(9000,Math.round(area/(zrno*zrno)*.62*hustota));
  const chips=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({roughness:.7}),count);
  let seed=2963;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const chip=new T.Object3D(),tones=farby.map(f=>new T.Color(f)),tone=new T.Color();
  for(let i=0;i<count;i++){
    let x,z,tries=0;do{x=box.min.x+random()*size.x;z=-(box.min.y+random()*size.y);}while(!inside(x,z)&&++tries<30);
    const r=zrno*(.42+random()*.42);
    chip.position.set(x,y-r*.4+random()*zrno*.35,z);chip.rotation.set(random()*3,random()*3,random()*3);
    chip.scale.set(r,r*.68,r*.86);chip.updateMatrix();chips.setMatrixAt(i,chip.matrix);
    tone.copy(tones[Math.floor(random()*tones.length)]).multiplyScalar(.8+random()*.35);chips.setColorAt(i,tone);
  }
  chips.receiveShadow=true;bed.add(chips);return bed;
}

export function graniteSource(faces,tabletFaces,named={}){
  const made=new Map();
  return (id,satin,lift)=>{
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
}
