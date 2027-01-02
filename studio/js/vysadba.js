// Plants for the beds of a measured grave: leaves and blossoms are instanced, so a full bed costs two or three draw calls
// and no download. `vysadba` on a loose fill: {typ, r, h, n?, farby?}; `typ` is one kind or a list mixed over the bed.
import * as T from 'three';

const KINDS={
  netykavka:{list:[['#3c3a26','#4b3a2e','#2f3b22','#5a4630'],.050,.44,118],kvet:['paluch',['#f07ab4','#f59cc8','#e85fa2','#fbd0e2'],.036,17]},
  aksamietnica:{list:[['#4c6b2c','#3f5d27','#5d7c38','#36501f'],.034,.30,170],kvet:['pompon',['#f6a80c','#f9bd1c','#ee8f0a'],.040,9]},
  muskat:{list:[['#4f7434','#5d8440','#3f6029'],.050,.80,96],kvet:['pompon',['#cf1f33','#df2f48','#b8152a'],.046,5]},
  rozchodnik:{list:[['#8f9d5a','#a5ad62','#75874b','#b6a867'],.021,.46,330],kvet:null},
  vres:{list:[['#9a6878','#a8748a','#6d7350','#b58398'],.017,.26,420],kvet:null},
  krusspan:{list:[['#3f5a2a','#4f6d31','#2f4620','#6a8138'],.019,.58,520],kvet:null}
};

// A leaf one unit long, folded along its midrib and bending down to its tip; the foot is darker.
function leaf(width){
  const n=5,position=[],color=[],index=[];
  for(let i=0;i<=n;i++){
    const t=i/n,w=width*.5*Math.sin(Math.PI*Math.min(1,t*.93+.05))**.8*(i===n?0:1),y=.22*t-.42*t*t,c=.52+.48*Math.min(1,t*1.7);
    position.push(-w,y+w*.34,t,0,y,t,w,y+w*.34,t);color.push(c,c,c,c*.84,c*.84,c*.84,c,c,c);
    if(i<n){const a=i*3,b=a+3;index.push(a,a+1,b,b,a+1,b+1,a+1,a+2,b+1,b+1,a+2,b+2);}
  }
  return pack(position,color,index);
}
function pack(position,color,index){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(position,3));g.setAttribute('color',new T.Float32BufferAttribute(color,3));
  g.setIndex(index);g.computeVertexNormals();return g;
}
// Petals in rings: an open blossom has one ring of five broad ones, a pompon four rings of narrow, ever steeper ones.
function blossom(kind){
  const position=[],color=[],index=[],rings=kind==='pompon'?[[13,.98,.10,.52],[12,.84,.42,.5],[10,.64,.74,.46],[7,.42,1.05,.42]]:[[5,1,.16,1.02]];
  rings.forEach(([n,length,lift,width],r)=>{
    for(let k=0;k<n;k++){
      const a=(k+r*.5)/n*Math.PI*2,c=Math.cos(a),s=Math.sin(a),start=position.length/3;
      for(const [t,w] of [[0,.10],[.38,.74],[.76,1],[1,.52]]){
        const reach=length*t*Math.cos(lift),y=length*t*Math.sin(lift)+(kind==='pompon'?.10*r-.10*t*t:-.10*t*t),half=length*width*w*.5,shade=kind==='pompon'?.60+.40*t:(t<.1?.62:.84+.16*t);
        for(const e of [-1,0,1]){position.push(c*reach-s*half*e,y+(e?0:-.05*t),s*reach+c*half*e);color.push(shade,shade,shade);}
      }
      for(let i=0;i<3;i++)for(let e=0;e<2;e++){const p=start+i*3+e;index.push(p,p+1,p+3,p+3,p+1,p+4);}
    }
  });
  return pack(position,color,index);
}

const green=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.62,envMapIntensity:.75});
const bright=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.7,envMapIntensity:.85});

export function vysad({obrys,y,vysadba}){
  const kinds=[].concat(vysadba.typ).filter(k=>KINDS[k]),group=new T.Group();if(!kinds.length)return group;
  let seed=vysadba.seed??811;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  // Distance to the wall of the bed, negative outside it.
  const depth=(x,z)=>{
    let hit=false,near=Infinity;
    for(let i=0,j=obrys.length-1;i<obrys.length;j=i++){
      const [ax,az]=obrys[i],[bx,bz]=obrys[j];if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)hit=!hit;
      const ex=bx-ax,ez=bz-az,t=Math.min(1,Math.max(0,((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez||1)));near=Math.min(near,Math.hypot(x-ax-t*ex,z-az-t*ez));
    }
    return hit?near:-near;
  };
  const xs=obrys.map(p=>p[0]),zs=obrys.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs),radius=vysadba.r??.10,height=vysadba.h??.13,plants=[];
  const limit=vysadba.n??24;
  for(let i=0;i<900&&plants.length<limit;i++){
    const x=x0+random()*(x1-x0),z=z0+random()*(z1-z0),room=depth(x,z);if(room<radius*.34)continue;
    const r=Math.min(radius*(.82+random()*.3),room*1.25+.012);
    if(plants.every(p=>Math.hypot(p.x-x,p.z-z)>(p.r+r)*(vysadba.rozostup??.80)))plants.push({x,z,r,h:height*(.8+random()*.35)*Math.min(1,.45+.55*r/radius),kind:kinds[plants.length%kinds.length],turn:random()*6.283});
  }
  const dummy=new T.Object3D(),tone=new T.Color(),out=new T.Vector3(),forward=new T.Vector3(0,0,1),roll=new T.Quaternion();
  for(const kind of new Set(plants.map(p=>p.kind))){
    const own=plants.filter(p=>p.kind===kind),{list,kvet}=KINDS[kind],[tones,size,width,per]=list,shades=tones.map(c=>new T.Color(c));
    const leaves=new T.InstancedMesh(leaf(width),green,own.length*per);let k=0;
    for(const p of own)for(let i=0;i<per;i++){
      // Leaves cover a cushion: most of them lie near its surface, those deeper in are darker.
      const u=(i+.5)/per,a=p.turn+i*2.39996,up=1-u*.98,side=Math.sqrt(1-up*up),shell=.55+.45*Math.sqrt(random()),grow=size*(.7+random()*.5)*Math.min(1,.5+.5*p.r/.09);
      dummy.position.set(p.x+Math.cos(a)*side*p.r*shell*.86,y+.004+up*p.h*shell*.9,p.z+Math.sin(a)*side*p.r*shell*.86);
      out.set(Math.cos(a)*(side+.25)+(random()-.5)*.7,up*.75+(random()-.35)*.7,Math.sin(a)*(side+.25)+(random()-.5)*.7).normalize();
      dummy.quaternion.setFromUnitVectors(forward,out).multiply(roll.setFromAxisAngle(forward,(random()-.5)*1.5));dummy.scale.setScalar(grow);dummy.updateMatrix();leaves.setMatrixAt(k,dummy.matrix);
      leaves.setColorAt(k++,tone.copy(shades[Math.floor(random()*shades.length)]).multiplyScalar((.30+.85*(shell-.55)/.45)*(.62+.45*up)*(.85+random()*.3)));
    }
    leaves.castShadow=leaves.receiveShadow=true;group.add(leaves);if(!kvet)continue;
    const [shape,petals,across,many]=kvet,hues=(vysadba.farby??petals).map(c=>new T.Color(c)),flowers=new T.InstancedMesh(blossom(shape),bright,own.length*many);let f=0;
    for(const p of own)for(let i=0;i<many;i++){
      const a=p.turn+i*2.39996+random()*.5,up=1-(i+.35)/many*.86,side=Math.sqrt(1-up*up),grow=across*(.38+random()*.16)*Math.min(1,.55+.45*p.r/.09);
      dummy.position.set(p.x+Math.cos(a)*side*p.r*.95,y+up*p.h*1.02+.012,p.z+Math.sin(a)*side*p.r*.95);
      out.set(Math.cos(a)*side+(random()-.5)*.35,up+.45,Math.sin(a)*side+(random()-.5)*.35).normalize();
      dummy.quaternion.setFromUnitVectors(T.Object3D.DEFAULT_UP,out);dummy.rotateY(random()*6.283);dummy.scale.setScalar(grow);dummy.updateMatrix();flowers.setMatrixAt(f,dummy.matrix);
      flowers.setColorAt(f++,tone.copy(hues[Math.floor(random()*hues.length)]).multiplyScalar(.9+random()*.16));
    }
    flowers.castShadow=flowers.receiveShadow=true;group.add(flowers);
  }
  return group;
}
