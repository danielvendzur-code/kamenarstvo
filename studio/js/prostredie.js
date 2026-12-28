import * as T from 'three';
import {standingAccessory} from './pismo.js';
import {kahance,zardiniera} from './doplnky.js';
import {vytvorZulu} from './kamen.js';
import {outline} from './profily.js';
import {zluc} from './zluc.js';

const root=new URL('../assets/prostredie/',import.meta.url);
const loader=new T.TextureLoader();
export const outdoor=['rano','podvecer'];

function randomSource(){
  let seed=31549;
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}

// Pictures asked for ahead, while the grave itself is still on its way.
const early=new Map();
export function prednacitaj(names){for(const name of names){const pending=load(name);pending.catch(()=>{});early.set(name,pending);}}
function texture(name){const ready=early.get(name);early.delete(name);return ready?ready.catch(()=>load(name)):load(name);}
async function load(name){
  const map=await loader.loadAsync(new URL(name+'.webp',root).href);
  map.colorSpace=T.SRGBColorSpace;
  return map;
}

function instanced(geometry,material,instances){
  const mesh=new T.InstancedMesh(geometry,material,instances.length);
  const dummy=new T.Object3D();
  instances.forEach(({position,scale,angle=0,color},i)=>{
    dummy.position.set(...position);dummy.scale.set(...scale);dummy.rotation.y=angle;
    dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
    if(color)mesh.setColorAt(i,color);
  });
  return mesh;
}

// Continuous clipped faces; the profile curves gently into the crown and root.
function hedgeGeometry(length,random){
  const profile=[[-.38,0],[-.49,.18],[-.48,.70],[-.42,.90],[-.29,.99],
    [0,1.02],[.29,.99],[.43,.90],[.49,.71],[.50,.18],[.39,0]];
  const positions=[],uv=[],indices=[],colors=[];
  let arc=0;
  const distances=profile.map(([z,y],i)=>{
    if(i)arc+=Math.hypot(z-profile[i-1][0],y-profile[i-1][1]);
    return arc/.70;
  });
  const segments=Math.ceil(length*12);
  for(let i=0;i<=segments;i++){
    const x=(i/segments-.5)*length, slope=Math.sin(x*.75)*.052;
    const edge=Math.min(1,.65+Math.min(i,segments-i)*.07);
    profile.forEach(([z,y],j)=>{
      const relief=(.013*random()+.027*Math.sin(x*9.3+y*4.1))*edge;
      positions.push(x,(.91+slope)*y+relief*y,z*edge+relief+.06*Math.sin(x*.93));
      uv.push(x/.85+.08*Math.sin(y*2+x*.3),distances[j]);
      const v=.64+.32*y+.06*Math.sin(2.7*x+y)+.05*random();
      colors.push(v*.96,v,v*.94);
      if(i&&j){
        const d=i*profile.length+j,c=d-1,b=d-profile.length,a=b-1;
        indices.push(a,b,c,b,d,c);
      }
    });
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);geo.computeVertexNormals();return geo;
}

// Cast concrete tiles: every tile has its own tone, a fine speckle and damp, darker seams. Set in world space, so one material serves all.
export function betonove(mat,pieces=false){
  mat.customProgramCacheKey=()=>'beton'+(pieces?'-pieces':'');
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 tilePoint;varying vec3 tileMiddle;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\ntilePoint=(modelMatrix*vec4(position,1.)).xyz;tileMiddle='+(pieces?'kusStred;':'modelMatrix[3].xyz;'));
    if(pieces)shader.vertexShader='attribute vec3 kusStred;\n'+shader.vertexShader;
    shader.fragmentShader=`varying vec3 tilePoint;varying vec3 tileMiddle;
      float grit(vec2 v){return fract(sin(dot(v,vec2(127.1,311.7)))*43758.5453);}
      float soft(vec2 v){vec2 c=floor(v),f=fract(v);f=f*f*(3.-2.*f);
        return mix(mix(grit(c),grit(c+vec2(1,0)),f.x),mix(grit(c+vec2(0,1)),grit(c+vec2(1,1)),f.x),f.y);}
      `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        vec2 q=tilePoint.xz+vec2(tilePoint.y*.7);
        float own=grit(floor(tileMiddle.xz*37.)),wet=soft(q*3.1)*.6+soft(q*9.3+4.)*.4;
        float near=1.-smoothstep(1.5,9.,length(vViewPosition));
        float sand=mix(.5,soft(q*330.)*.55+soft(q*790.)*.45,near);
        float pore=smoothstep(.80,.93,soft(q*150.+9.))*near;
        diffuseColor.rgb*=(.80+.20*own)*(.80+.30*wet)*(.80+.40*sand)*(1.-.30*pore);
        diffuseColor.rgb*=mix(vec3(1.02,1.,.96),vec3(.97,1.,1.02),own);`);
  };
  return mat;
}

function lawnMaterial(map,blades=false,natural=false){
  const mat=new T.MeshLambertMaterial({map,transparent:true});
  mat.customProgramCacheKey=()=>(blades?'lawn-blades':'lawn-plane')+(natural?'-real':'');
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 lawnXZ;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\n'+(blades?'lawnXZ=vec2(instanceMatrix[3].x,-instanceMatrix[3].z);':'lawnXZ=position.xy;'));
    shader.fragmentShader='varying vec2 lawnXZ;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      vec2 p=lawnXZ;
      vec2 bend=vec2(sin(p.y*.67+p.x*.27),cos(p.x*.85-p.y*.21))*.085;
      vec3 a=texture2D(map,p*.58+bend).rgb;
      vec3 b=texture2D(map,mat2(.8,-.6,.6,.8)*p*.89-bend).rgb;
      float turf=dot(mix(a,b,.27),vec3(.25,.57,.18));
      float shade=.94+.06*sin(p.x*1.5+sin(p.y*.33))+.06*cos(p.y*2.3+p.x*.8);
      float dapple=smoothstep(-.6,.65,sin(p.x*2.43+p.y*.85)+cos(p.y*2.95+p.x*.5)*.58+sin(p.y*6.17-p.x*4.5)*.27);
      diffuseColor.rgb*=vec3(.67,.96,.46)*(turf*1.29+.026)*shade*mix(.84,1.20,dapple);
      ${natural?`
      // A tended lawn: calm, fresh green with only a breath of broad, slow variation, so the grave stays the subject.
      float lush=.5+.5*sin(p.x*.37+p.y*.21)*cos(p.y*.29-p.x*.17);
      vec3 photo=mix(a,b,.27);
      vec3 real=mix(vec3(turf),photo,.45)*mix(vec3(.80,1.10,.50),vec3(.66,1.06,.48),lush)*1.30;
      // Morning sun falls through the crowns: soft pools of light on the lawn, open sun around the grave itself.
      vec2 q=p+vec2(sin(p.y*.9)*.35,cos(p.x*.8)*.35);
      float crown=sin(q.x*1.15+q.y*.62)+sin(q.y*1.37-q.x*.48+1.7)+.55*sin(q.x*2.9-q.y*2.3)+.4*sin(q.y*4.1+q.x*3.3);
      float under=smoothstep(2.1,4.6,length(p*vec2(1.,.82)))*smoothstep(.25,-.75,crown);
      vec3 stripes=vec3(1.+.045*sign(sin(p.x*5.2)));
      diffuseColor.rgb=diffuseColor.rgb*.10+real*stripes*mix(vec3(1.),vec3(.50,.60,.60),under)*.74;`:''}
      diffuseColor.a*=1.0-smoothstep(11.0,25.0,length(p));
    `);
  };
  return mat;
}

// Eight unequal corner flats and two smaller rings describe chipped arrises.
function rubble(random){
  const positions=[],colors=[];
  const footprint=[[-.50,-.39],[-.38,-.50],[.40,-.50],[.50,-.40],
    [.50,.36],[.37,.50],[-.39,.50],[-.50,.38]];
  const rings=[[-.50,.91],[-.39,1],[.36,1],[.50,.89]].map(([y,k])=>
    footprint.map(([x,z])=>new T.Vector3(x*k+(random()-.5)*.035,y+(random()-.5)*.043,z*k)));
  function facet(a,b,c){
    const tone=.88+.12*random();
    for(const v of [a,b,c]){positions.push(v.x,v.y,v.z);colors.push(tone,tone,tone);}
  }
  for(let j=0;j<3;j++)for(let i=0;i<8;i++){
    const k=(i+1)%8,a=rings[j],b=rings[j+1];
    facet(a[i],b[i],b[k]);facet(a[i],b[k],a[k]);
  }
  for(let i=1;i<7;i++)facet(rings[3][0],rings[3][i+1],rings[3][i]);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
  return geo;
}

function grassBlades(random,mobile,grass,natural){
  const geo=new T.BufferGeometry();
  // Three leaning blades per tuft in a single instanced draw.
  geo.setAttribute('position',new T.Float32BufferAttribute([
    -.006,0,0,.006,0,0,.009,.037,.006,
    -.013,0,.008,-.005,0,.011,-.023,.027,.018,
    .006,0,-.01,.015,0,-.008,.024,.03,-.019
  ],3));
  geo.computeVertexNormals();
  for(let i=0;i<geo.attributes.normal.count;i++)geo.attributes.normal.setXYZ(i,0,1,0);
  const patches=[];
  for(let i=0;i<(mobile?5000:18000);i++){
    const x=(random()-.5)*8,z=(random()-.5)*7;
    if((Math.abs(x)<.51&&Math.abs(z)<1.01)||(z>1.28&&z<2.52))continue;
    const s=.22+random()*.34;
    patches.push({position:[x,0,z],scale:[s,s,s],angle:random()*6.28,
      color:new T.Color().setScalar(.88+random()*.22)});
  }
  // Tighter tufts in the uncut strip along the kerb and the dressed stone.
  for(let i=0;i<(mobile?500:1150);i++){
    const sign=random()<.5?-1:1, gap=.008+random()*.055;
    const x=i%3===0?(random()-.5)*4.8:i%3===1?sign*(.50+gap):(random()-.5);
    const z=i%3===0?1.273-gap:i%3===1?(random()-.5)*2:sign*(1+gap);
    const s=.24+random()*.36;
    patches.push({position:[x,.001,z],scale:[s,s,s],angle:random()*6.28,
      color:new T.Color().setScalar(.78+random()*.19)});
  }
  const mat=lawnMaterial(grass,true,natural);mat.side=T.FrontSide;mat.transparent=false;
  const blades=instanced(geo,mat,patches);
  blades.receiveShadow=true;
  const lod=new T.LOD();
  lod.addLevel(blades,0);lod.addLevel(new T.Group(),mobile?5.7:6.6,.10);
  return lod;
}

// Neighbouring graves turn the garden into a cemetery row. They are built like the photographed graves:
// a 30 cm body, a 4.5 cm cover oversailing the frame, a low base and a real stele outline from the catalogue,
// in the real granites seen on Slovak cemeteries (black, grey Impala, pale grey), with lights and flowers.
function neighbours(random,stones=[],natural=false,places=null){
  const group=new T.Group();
  const real=stones.map(stone=>{const p=vytvorZulu(stone),m=vytvorZulu(stone,{satin:true});p.envMapIntensity=.6;m.envMapIntensity=.6;return [p,m];});
  const fallback=[0x18191a,0x343537].map(color=>[
    new T.MeshPhysicalMaterial({color,roughness:.3,clearcoat:.25,clearcoatRoughness:.32,envMapIntensity:.45}),
    new T.MeshStandardMaterial({color:new T.Color(color).offsetHSL(0,0,.06),roughness:.82})]);
  const materials=real.length?real:fallback;
  const paving=new T.MeshStandardMaterial({color:0x96928a,roughness:.94});
  if(natural)betonove(paving);
  // The same materials for graves joined into a few meshes (zluc.js).
  const joined=new Map();
  if(real.length)stones.forEach((stone,i)=>[{},{satin:true}].forEach((finish,j)=>{
    const m=vytvorZulu(stone,{...finish,pieces:true});m.envMapIntensity=.6;joined.set(real[i][j],m);
  }));
  if(natural)joined.set(paving,betonove(paving.clone(),true));
  const lipShadow=new T.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.38,depthWrite:false,toneMapped:false});
  const outlines=['zvon','kvapka','luk','portal-obluk','dvojvlna','vlna','obluk','goticky','rovny','plachta'];
  function box(w,h,d,mat,x,y,z,parent){
    const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m;
  }
  function stele(shape,w,h){
    let s;try{s=outline(w,h,shape);}catch{s=null;}
    if(!s){s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(w/2,h);s.lineTo(-w/2,h);s.closePath();}
    return new T.ExtrudeGeometry(s,{depth:.09,bevelEnabled:true,bevelSize:.0045,bevelThickness:.0045,bevelSegments:1,curveSegments:28});
  }
  function grave(x,z,width,parent,own=null){
    const pick=Math.floor(random()*materials.length),[polished,satin]=materials[own??pick]??materials[pick];
    const g=new T.Group();g.position.set(x,0,z);g.rotation.y=(random()-.5)*.02;g.userData.grave=true;parent.add(g);
    const d=width>1.5?2:1.95+random()*.1,rail=.12,body=.205,foot=.035,cover=.045,lip=.02;
    // Each grave sits in its own paved surround of concrete tiles.
    const band=.24,lift=random()*.004;
    for(const [w,dd,x0,z0] of [[width+2*band,band,0,-d/2-band/2],[width+2*band,band,0,d/2+band/2],[band,d,-width/2-band/2,0],[band,d,width/2+band/2,0]]){
      const n=Math.max(1,Math.round(Math.max(w,dd)/.5));
      for(let i=0;i<n;i++){
        const along=w>dd,len=(along?w:dd)/n,c=-(along?w:dd)/2+len*(i+.5);
        const t=box(along?len-.006:w-.006,.04,along?dd-.006:len-.006,paving,along?x0+c:x0,lift,along?z0:z0+c,g);
        t.castShadow=false;
      }
    }
    const top=foot+body;
    box(width-.04,foot,d-.04,satin,0,foot/2,0,g);
    box(width,body,rail,satin,0,foot+body/2,d/2-rail/2,g);box(width,body,rail,satin,0,foot+body/2,-d/2+rail/2,g);
    // The side rails fit between the end rails, so no two faces share a corner and flicker against each other.
    box(rail,body,d-2*rail,satin,-width/2+rail/2,foot+body/2,0,g);box(rail,body,d-2*rail,satin,width/2-rail/2,foot+body/2,0,g);
    if(random()<.75)box(width+2*lip,cover,d+2*lip,polished,0,top+cover/2,0,g);
    else{
      const bed=box(width-rail*2,.03,d-rail*2-.4,new T.MeshStandardMaterial({color:0xb9b4aa,roughness:.95}),0,top-.02,.2,g);bed.castShadow=false;
      box(width+2*lip,cover,.46,polished,0,top+cover/2,-d/2+.23,g);
    }
    // A soft dark line under the cover's lip, as on the designed grave.
    for(const [w2,x2,z2,r2] of [[width,0,d/2+.001,0],[width,0,-d/2-.001,Math.PI],[d,width/2+.001,0,Math.PI/2],[d,-width/2-.001,0,-Math.PI/2]]){
      const m=new T.Mesh(new T.PlaneGeometry(w2,.02),lipShadow);m.position.set(x2,top-.01,z2);m.rotation.y=r2;g.add(m);
    }
    const level=top+cover;
    const twin=width>1.5&&random()<.5;
    const sh=.78+random()*.18+(width>1.5?.06:0);
    const steles=twin?[[-width*.22,width*.4],[width*.22,width*.4]]:[[0,width*(.7+random()*.2)]];
    for(const [sx,sw] of steles){
      const shape=outlines[Math.floor(random()*outlines.length)];
      const base=box(sw+.06,.08,.24,polished,sx,level+.04,-d/2+.19,g);base.userData.neighbour=true;
      const st=new T.Mesh(stele(shape,sw,twin?sh*1.05:sh),polished);
      st.position.set(sx,level+.08,-d/2+.19-.045);st.castShadow=st.receiveShadow=true;g.add(st);
    }
    // The same finished accessories as the configurator, placed as families leave them.
    const head=-d/2+.46;
    if(random()<.6){const vase=standingAccessory('vaza');vase.position.set(-width*.32,level,head);g.add(vase);}
    if(random()<.7){const lamp=standingAccessory('lampas');lamp.position.set(width*.32,level,head);g.add(lamp);}
    if(random()<.75){const lights=kahance();lights.position.set((random()-.5)*width*.4,level,.1+random()*.5);g.add(lights);}
    if(random()<.35){const bed=zardiniera([polished,satin]);bed.position.set(0,level,.4);g.add(bed);}
  }
  // In the distance they stay a shade quieter than the grave being designed.
  if(places){for(const m of joined.values())if(m.color)m.color.multiplyScalar(.80);for(const [x,z,width,own] of places)grave(x,z,width,group,own);}
  else{
  // Front row beside the designed grave, a second row behind it.
  for(const x of [-4.7,-3.35,-2.15,2.15,3.35,4.7])grave(x,-.35,x===-4.7||x===4.7?1.6:.95+random()*.1,group);
  for(let x=-4.6;x<=4.6;x+=1.3+random()*.25)grave(x,-2.75,.9+random()*.25,group);
  }
  const shared=new Map();
  for(const g of group.children)zluc(g,joined,shared);
  return group;
}

// Plain garden paths of pale half-metre tiles: one across behind the lawn, one in front, one joining them.
function paths(){
  const group=new T.Group(),mat=betonove(new T.MeshStandardMaterial({color:0x99938a,roughness:.94}));
  const tiles=mat.onBeforeCompile;
  mat.customProgramCacheKey=()=>'beton-chodnik';
  mat.onBeforeCompile=shader=>{
    tiles(shader);
    shader.fragmentShader=shader.fragmentShader.replace('floor(tileMiddle.xz*37.)','floor(tilePoint.xz/.5+.5)').replace('#include <roughnessmap_fragment>',`
      vec2 joint=abs(fract(tilePoint.xz/.5+.5)-.5)*.5,wide=fwidth(tilePoint.xz);
      joint=.25-joint;
      vec2 line=(1.-smoothstep(vec2(.004),vec2(.004)+wide,joint))*min(vec2(1.),.008/max(wide,vec2(.0001)));
      diffuseColor.rgb*=1.-.55*max(line.x,line.y);
      #include <roughnessmap_fragment>`);
  };
  for(const [w,d,x,z] of [[14.6,1,0,-2.75],[14.6,1,0,2.75],[1,4.5,2.75,0]]){
    const path=new T.Mesh(new T.BoxGeometry(w,.03,d),mat);path.position.set(x,.004,z);path.receiveShadow=true;group.add(path);
  }
  return group;
}

// Round clipped bushes and flowering ones in a mulched border along the hedge: colour in the distance, never beside the grave.
function border(random,cedar){
  const group=new T.Group();
  const ball=new T.IcosahedronGeometry(1,3),at=ball.attributes.position,uv=[],tone=[];
  for(let i=0;i<at.count;i++){
    const x=at.getX(i),y=at.getY(i),z=at.getZ(i),r=1+.035*Math.sin(x*9+y*4)+.03*Math.sin(z*11-y*7)+.02*Math.sin(x*23+z*19);
    at.setXYZ(i,x*r,y*r,z*r);
    // Wrapped straight round, so the leaves keep one size; a triangle over the seam stays whole.
    let a=Math.atan2(z,x)/Math.PI;const begin=i%3?uv[(i-i%3)*2]/2.5:a;
    if(a-begin>1)a-=2;else if(begin-a>1)a+=2;
    uv.push(a*2.5,y*1.1);
    const v=.50+.42*Math.max(0,y+.25);tone.push(v,v,v*.92);
  }
  ball.setAttribute('uv',new T.Float32BufferAttribute(uv,2));ball.setAttribute('color',new T.Float32BufferAttribute(tone,3));
  const leaf=new T.MeshStandardMaterial({map:cedar,bumpMap:cedar,bumpScale:.02,roughness:1,vertexColors:true});leaf.color.setRGB(1.5,1.62,1.15);
  const bushes=[],petals=[],white=new T.Color(0xf6f1ee),pinks=[0xe7a3b8,0xd97f9e,0xf3cdd6].map(c=>new T.Color(c)),violet=[0x8f7cc0,0xa995d3].map(c=>new T.Color(c));
  const place=(x,z,r,flower)=>{
    bushes.push({position:[x,r*.72,z],scale:[r,r*.9,r],angle:random()*6});
    if(!flower)return;
    for(let i=0;i<150;i++){
      // Heads of blossom spread evenly over the upper half.
      const up=1-(i+.5)/150*1.05+(random()-.5)*.06,turn=i*2.39996+random()*.5,flat=Math.sqrt(Math.max(0,1-up*up)),s=r*(.045+random()*.045);
      petals.push({position:[x+Math.cos(turn)*flat*r*1.0,r*.72+up*r*.92,z+Math.sin(turn)*flat*r*1.0],scale:[s,s*.7,s],angle:random()*6,
        color:flower==='white'?white.clone().multiplyScalar(.8+random()*.2):(flower==='violet'?violet:pinks)[Math.floor(random()*(flower==='violet'?2:3))]});
    }
  };
  const back=()=>-5.72;
  for(const [x,r,flower] of [[-6.95,.36,'pink'],[-5.25,.34,'white'],[-3.55,.36,'pink'],[-1.6,.34],[-.8,.36],[0,.34],[.8,.36],[1.6,.34],[3.55,.36,'pink'],[5.25,.34,'white'],[6.95,.36,'pink']])place(x,back(x),r,flower);
  for(const [x,z,r,flower] of [[6.75,-1.3,.40,'violet'],[6.8,0,.34],[6.75,1.3,.42,'white'],[-6.75,-1.3,.42,'pink'],[-6.8,0,.34],[-6.75,1.3,.40,'violet'],[-5,7.45,.40,'white'],[-1.7,7.5,.36],[1.7,7.45,.40,'pink'],[5,7.5,.36,'white']])place(x,z,r,flower);
  const green=instanced(ball,leaf,bushes);green.castShadow=green.receiveShadow=true;
  const head=new T.OctahedronGeometry(1,1);
  const bloom=instanced(head,new T.MeshStandardMaterial({roughness:.9}),petals);bloom.receiveShadow=true;
  const soil=new T.Mesh(new T.PlaneGeometry(13.4,1.05),new T.MeshStandardMaterial({color:0x2b211a,roughness:1}));
  soil.rotation.x=-Math.PI/2;soil.position.set(0,.006,-5.85);soil.receiveShadow=true;
  group.add(soil,green,bloom);return group;
}

export async function garden(mobile,stones=[],natural=false){
  const random=randomSource();
  const [grass,cedar,crowns,gravel,limestone]=await Promise.all(['travnik','tuja','koruny',...natural?[]:['strk','mur']].map(texture));
  for(const map of natural?[grass,cedar]:[grass,gravel,cedar]){
    map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=mobile?8:16;
  }
  const group=new T.Group();
  // A firm's own grave stands alone in nature: a lawn, a hedge and trees, nothing that competes with it.
  const alone=natural;
  const lawn=new T.Mesh(new T.PlaneGeometry(72,72),lawnMaterial(grass,false,natural));
  lawn.renderOrder=-3;lawn.rotation.x=-Math.PI/2;lawn.receiveShadow=true;group.add(lawn);if(!alone)group.add(grassBlades(random,mobile,grass,natural));
  const path=alone?null:new T.Mesh(new T.PlaneGeometry(45,1.12),new T.MeshStandardMaterial({
    map:gravel,bumpMap:gravel,bumpScale:.012,color:0xbdc3c5,roughness:.99
  }));
  if(!alone){
  gravel.repeat.set(40,1.05);
  path.rotation.x=-Math.PI/2;path.position.set(0,.009,1.9);path.receiveShadow=true;
  group.add(path);
  const blocks=[];
  for(const z of [1.31,2.49]){
    for(let x=-16;x<16;x+=.78)blocks.push({
      position:[x,.015,z],scale:[.777,.050,.067],
      color:new T.Color().setScalar(.44+random()*.075)
    });
  }
  const kerb=instanced(new T.BoxGeometry(),new T.MeshStandardMaterial({
    map:limestone,bumpMap:limestone,bumpScale:.004,roughness:.94}),blocks);
  kerb.castShadow=kerb.receiveShadow=true;group.add(kerb);
  const courses=[[],[],[],[]], caps=[];
  const mortar=new T.MeshStandardMaterial({color:0x817c70,roughness:1});
  for(const side of [-1,1]){
    const core=new T.Mesh(new T.BoxGeometry(.28,.55,19.97),mortar);
    core.position.set(side*6.7,.275,0);group.add(core);
    for(let row=0;row<4;row++){
      let z=-10;
      const cap=row===3;
      while(z<9.999){
        let length=Math.min(10-z,(cap?.70:.36)+random()*.47);
        if(10-z-length<.23)length=10-z;
        const stones=cap?caps:courses[Math.floor(random()*courses.length)];
        stones.push({position:[side*6.7+(random()-.5)*.031,cap?.62:.094+row*.19,z+length/2],
          scale:[(cap?.47:.37)+random()*.025,cap?.098:.186,length-.009],
          angle:(random()-.5)*.024,color:new T.Color().setHSL(.096,.07+random()*.10,.46+random()*.14,T.SRGBColorSpace)});
        z+=length;
      }
    }
    for(const end of [-10.19,10.19]){
      for(let row=0;row<4;row++)courses[row].push({position:[side*6.7,.092+row*.185,end],scale:[.45,.181,.38]});
      caps.push({position:[side*6.7,.78,end],scale:[.51,.095,.46]});
    }
  }
  const limestoneMat=new T.MeshStandardMaterial({roughness:.96,vertexColors:true});
  limestoneMat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 wallPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nwallPoint=(instanceMatrix*vec4(position,1.)).xyz;');
    shader.fragmentShader=`varying vec3 wallPoint;
      float stoneHash(vec3 v){return fract(sin(dot(v,vec3(12.98,78.23,45.16)))*4375.54);}
      float fleck(vec3 p){
        vec3 cell=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        vec4 a=vec4(stoneHash(cell),stoneHash(cell+vec3(1,0,0)),stoneHash(cell+vec3(0,1,0)),stoneHash(cell+vec3(1,1,0)));
        cell.z+=1.;
        vec4 b=vec4(stoneHash(cell),stoneHash(cell+vec3(1,0,0)),stoneHash(cell+vec3(0,1,0)),stoneHash(cell+vec3(1,1,0)));
        vec4 t=mix(a,b,f.z);return mix(mix(t.x,t.y,f.x),mix(t.z,t.w,f.x),f.y);
      }\n`+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        diffuseColor.rgb*=.74+.30*fleck(wallPoint*17.)+.16*fleck(wallPoint*64.);`);
  };
  for(const course of [...courses,caps]){
    const stones=instanced(rubble(random),limestoneMat,course);
    stones.castShadow=stones.receiveShadow=true;group.add(stones);
  }
  }
  const hedgeMat=new T.MeshStandardMaterial({
    map:cedar,bumpMap:cedar,bumpScale:.016,roughness:1,vertexColors:true,side:T.DoubleSide
  });
  const hedge=instanced(hedgeGeometry(8.7,random),hedgeMat,alone?[
    {position:[0,0,-6.35],scale:[1.8,1.2,1],angle:.02},
    {position:[-7.7,0,1],scale:[1.8,1.2,1],angle:Math.PI/2+.01},
    {position:[7.7,0,1],scale:[1.8,1.2,1],angle:-Math.PI/2+.01},
    {position:[0,0,8.4],scale:[1.9,1.2,1],angle:-.02}
  ]:[
    {position:[-.6,0,-4.6],scale:[1.3,1,1],angle:.045},
    {position:[-1.8,0,7],scale:[.68,1.25,1],angle:-.16},
    {position:[4.7,0,-5.8],scale:[.45,.88,.90],angle:-.64}
  ]);
  if(alone){hedgeMat.color.setRGB(1.35,1.5,1.2);group.add(border(random,cedar),paths(),neighbours(random,stones,natural,[[-6.1,-4.5,1,2],[-4.4,-4.5,1.05,0],[-2.7,-4.5,.95,1],[2.7,-4.5,1,1],[4.4,-4.5,1.05,2],[6.1,-4.5,.95,0]]));}
  hedge.castShadow=hedge.receiveShadow=true;group.add(hedge);
  if(!alone)group.add(neighbours(random,stones,natural));
  // Three photographic crown silhouettes at different depths. The hedge conceals
  // their lower edges; yaw stays fixed so reflected parallax matches the view.
  const trees=[
    [-5,-7,6.8,4.1,.40,0],[2,-9,7.3,4.5,-.08,2],[7,-7,6,4.1,-.65,1],
    [-8,0,5.3,4.2,1.5,1],[-5,5,6.1,4.4,2.2,2],[4,8,7.5,4.7,-2.6,0],
    [8,2,5.9,4.5,-1.7,2]
  ];
  crowns.anisotropy=4;crowns.generateMipmaps=true;crowns.minFilter=T.LinearMipmapLinearFilter;
  // Around the lone grave the crowns stand outside the closed hedge.
  const far=alone?1.55:1;
  const treeMat=new T.MeshBasicMaterial({map:crowns,transparent:true,alphaTest:0,
    depthWrite:false,premultipliedAlpha:true,side:T.DoubleSide,fog:true});
  treeMat.forceSinglePass=true;
  for(const [x,z,w,h,angle,tile] of trees){
    const geometry=new T.PlaneGeometry(w,h),uv=geometry.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setX(i,(tile+.002+.996*uv.getX(i))/3);
    const tree=new T.Mesh(geometry,treeMat);
    tree.renderOrder=-2;tree.position.set(x*far,h/2-.22,z*far);tree.rotation.y=angle;group.add(tree);
  }
  return group;
}

// The light of the finished garden as seen from the stela, taken once in the workshop (256 x 128, RGBE):
// it spares every phone six pictures of the garden and a whole set of shaders before the opening.
export async function svetloZahrady(name){
  const response=await fetch(new URL('svetlo-'+name+'.bin',root));
  if(!response.ok)throw new Error('svetlo');
  const bytes=new Uint8Array(await response.arrayBuffer()),w=256,h=128,W=512,H=256;
  if(bytes.length!==w*h*4)throw new Error('svetlo');
  const value=(x,y,c)=>{const i=(y*w+x)*4;return bytes[i+3]?bytes[i+c]*2**(bytes[i+3]-136):0;};
  const plain=new Float32Array(w*h*3);
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++)for(let c=0;c<3;c++)plain[i++]=value(x,y,c);
  const data=new Uint16Array(W*H*4),one=T.DataUtils.toHalfFloat(1);
  for(let y=0;y<H;y++){
    const v=Math.max(0,Math.min(h-1,(y+.5)/2-.5)),y0=Math.floor(v),y1=Math.min(h-1,y0+1),fy=v-y0;
    for(let x=0;x<W;x++){
      const u=(x+.5)/2-.5+w,x0=Math.floor(u)%w,x1=(x0+1)%w,fx=u-Math.floor(u),o=(y*W+x)*4;
      for(let c=0;c<3;c++){
        const a=plain[(y0*w+x0)*3+c]*(1-fx)+plain[(y0*w+x1)*3+c]*fx,b=plain[(y1*w+x0)*3+c]*(1-fx)+plain[(y1*w+x1)*3+c]*fx;
        data[o+c]=T.DataUtils.toHalfFloat(a*(1-fy)+b*fy);
      }
      data[o+3]=one;
    }
  }
  const map=new T.DataTexture(data,W,H,T.RGBAFormat,T.HalfFloatType,T.EquirectangularReflectionMapping,T.RepeatWrapping,T.ClampToEdgeWrapping,T.LinearFilter,T.LinearFilter);
  map.needsUpdate=true;return map;
}

export async function parkSky(name){
  const sky=await texture(name);
  if(name==='podvecer'){
    // Keep the trees and horizon of the same site, with sunset sky above them.
    const morning=await texture('rano');
    const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=1024;
    const ctx=canvas.getContext('2d');
    ctx.drawImage(morning.image,0,0,2048,1024);ctx.fillStyle='rgba(164,121,62,.10)';ctx.fillRect(0,0,2048,1024);
    const layer=document.createElement('canvas');layer.width=2048;layer.height=1024;
    const l=layer.getContext('2d');l.drawImage(sky.image,0,0,2048,1024);
    const g=l.createLinearGradient(0,325,0,473);g.addColorStop(0,'white');g.addColorStop(1,'transparent');
    l.globalCompositeOperation='destination-in';l.fillStyle=g;l.fillRect(0,0,2048,1024);
    ctx.drawImage(layer,0,0);sky.image=canvas;sky.needsUpdate=true;morning.dispose();
  }
  sky.mapping=T.EquirectangularReflectionMapping;
  return sky;
}
