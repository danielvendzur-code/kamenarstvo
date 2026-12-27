import * as T from 'three';
import {rezba} from './rezba.js';
import {vytvorZulu} from './kamen.js';
import {exclusiveMonument} from './exkluzivne.js';
import {outline,layerOutline,tabletSize,bookLeaf,layered,isStudioProfile,twinLeaves,crossSpan} from './profily.js';
import {obrysy} from './obrysy.js';

// A single closed perimeter avoids coincident end faces and seams at the corners.
// Photographed ornaments decode asynchronously; off-screen thumbnails wait for them.
const pendingDecals=new Set();
export function decalsReady(){return Promise.all([...pendingDecals]);}
// Height of a carved ornament from its own picture: the cut-out mask, softened into a dome, plus the picture's light and shade.
function carve(geo,image,depth){
  const W=Math.min(320,Math.max(128,image.naturalWidth>>1)),H=Math.max(8,Math.round(W*image.naturalHeight/image.naturalWidth)),cv=document.createElement('canvas');
  cv.width=W;cv.height=H;const g=cv.getContext('2d');g.drawImage(image,0,0,W,H);const px=g.getImageData(0,0,W,H).data;
  const a=new Float32Array(W*H),l=new Float32Array(W*H);
  for(let i=0;i<W*H;i++){a[i]=px[i*4+3]/255;l[i]=a[i]*(.3*px[i*4]+.59*px[i*4+1]+.11*px[i*4+2])/255;}
  const blur=(src,r)=>{let s=src;for(let pass=0;pass<3;pass++){const t=new Float32Array(W*H),u=new Float32Array(W*H);
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){let v=0,c=0;for(let k=-r;k<=r;k++){const xx=x+k;if(xx>=0&&xx<W){v+=s[y*W+xx];c++;}}t[y*W+x]=v/c;}
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){let v=0,c=0;for(let k=-r;k<=r;k++){const yy=y+k;if(yy>=0&&yy<H){v+=t[yy*W+x];c++;}}u[y*W+x]=v/c;}s=u;}return s;};
  const dome=blur(a,Math.max(2,Math.round(W/32))),fine=blur(l,2);let mx=1e-6;const hgt=new Float32Array(W*H);
  for(let i=0;i<W*H;i++){hgt[i]=Math.min(1,a[i]*1.4)*(.72*dome[i]+.28*fine[i]);mx=Math.max(mx,hgt[i]);}
  const pos=geo.attributes.position,uv=geo.attributes.uv;
  // Bilinear sampling: the bulge follows the ornament's outline smoothly instead of in grid-sized steps.
  const at=(x,y)=>hgt[Math.min(H-1,y)*W+Math.min(W-1,x)];
  for(let i=0;i<pos.count;i++){const fx=uv.getX(i)*(W-1),fy=(1-uv.getY(i))*(H-1),x=Math.floor(fx),y=Math.floor(fy),tx=fx-x,ty=fy-y;
    const v=(at(x,y)*(1-tx)+at(x+1,y)*tx)*(1-ty)+(at(x,y+1)*(1-tx)+at(x+1,y+1)*tx)*ty;pos.setZ(i,depth*v/mx);}
  pos.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere();
}

// A relief ornament's outline: soft photo edges are tightened to a thin ramp, so the blended edge is sharp yet smooth
// (no halo, no stair steps).
// `svetlost` (0..1) lifts an engraving toward white and `odfarbenie` (0..1) takes the stone's colour out of it,
// so a sandblasted ornament traced from a red or blue photo reads light and clear, as it does on the stone.
function crispEdge(image,{svetlost=0,odfarbenie=0}={},edge=true){
  const cv=document.createElement('canvas');cv.width=image.naturalWidth;cv.height=image.naturalHeight;
  const g=cv.getContext('2d');g.drawImage(image,0,0);const d=g.getImageData(0,0,cv.width,cv.height),px=d.data;
  for(let i=0;i<px.length;i+=4){
    if(edge){const t=Math.min(1,Math.max(0,(px[i+3]/255-.2)/.3));px[i+3]=Math.round(255*t*t*(3-2*t));}
    if(svetlost||odfarbenie){
      const l=.2126*px[i]+.7152*px[i+1]+.0722*px[i+2];
      for(let j=0;j<3;j++){const v=px[i+j]+(l-px[i+j])*odfarbenie;px[i+j]=Math.round(v+(255-v)*svetlost);}
    }
  }
  g.putImageData(d,0,0);return cv;
}

export function blockGeometry(w, h, d, bevel, openTop) {
  const x=w/2, z=d/2, b=bevel;
  const rim=[[-x+b,-z],[x-b,-z],[x,-z+b],[x,z-b],
             [x-b,z],[-x+b,z],[-x,z-b],[-x,-z+b]];
  const corners=[[-x+b,-z+b],[x-b,-z+b],[x-b,z-b],[-x+b,z-b]];
  const end=[0,1,1,2,2,3,3,0].map(i=>corners[i]);
  const ring=(points,y)=>points.map(([px,pz])=>new T.Vector3(px,y,pz));
  const rings=[ring(end,-h/2),ring(rim,-h/2+b),ring(rim,h/2-b),ring(end,h/2)];
  const positions=[],groups=[];
  function triangle(a,b,c){
    const n=new T.Vector3().subVectors(b,a).cross(new T.Vector3().subVectors(c,a));
    if(n.lengthSq()<1e-20)return;
    // All faces of this convex body point away from its centre.
    const face=n.dot(a)>0?[a,b,c]:[a,c,b];
    for(const point of face)positions.push(point.x,point.y,point.z);
  }
  for(let layer=0;layer<3;layer++){
    const start=positions.length/3;
    for(let i=0;i<8;i++){
      const j=(i+1)%8, lower=rings[layer], upper=rings[layer+1];
      triangle(lower[i],lower[j],upper[j]);
      triangle(lower[i],upper[j],upper[i]);
    }
    groups.push([start,positions.length/3-start,layer===1?1:0]);
  }
  const capStart=positions.length/3;
  for(const y of openTop?[-h/2]:[-h/2,h/2]){
    const [a,b,c,d]=ring(corners,y);
    triangle(a,b,c);triangle(a,c,d);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  groups.push([capStart,positions.length/3-capStart,0]);
  groups.forEach(g=>geometry.addGroup(...g));
  geometry.computeVertexNormals();
  return geometry;
}

function sheet(shape,depth,b){
  return new T.ExtrudeGeometry(shape,{depth:depth-2*b,bevelSize:b,bevelThickness:b,
    bevelSegments:b>.012?12:b>.006?7:3,steps:1,curveSegments:96});
}

function rectangle(x0,y0,x1,y1){
  const shape=new T.Shape();
  shape.moveTo(x0,y0);shape.lineTo(x1,y0);shape.lineTo(x1,y1);shape.lineTo(x0,y1);shape.closePath();
  return shape;
}

function recess(w,d,grow=0){
  const opening=rectangle(-w*.29-grow,-d*.35-grow,w*.29+grow,-d*.08+grow);
  return opening;
}

// Subdivide the cap before bending it so highlights roll across each leaf.
function bookSurface(geometry,width,sign){
  const pos=geometry.attributes.position,norm=geometry.attributes.normal;
  const xyz=[],directions=[],groups=[];
  // Cut every triangle at the same stations so the cap and its bevel share a seam.
  function clip(points,x,keepLeft){
    const polygon=[];
    for(let i=0;i<points.length;i++){
      const a=points[i],b=points[(i+1)%points.length];
      if(keepLeft?a.x<=x:a.x>=x)polygon.push(a);
      if((a.x<x&&b.x>x)||(a.x>x&&b.x<x))
        polygon.push(a.clone().lerp(b,(x-a.x)/(b.x-a.x)));
    }
    return polygon;
  }
  function emit(vertices,n){
    const stations=12,step=width/stations;
    const low=Math.floor(Math.min(...vertices.map(v=>v.x))/step);
    const high=Math.max(low,Math.ceil(Math.max(...vertices.map(v=>v.x))/step)-1);
    for(let j=low;j<=high;j++){
      const polygon=clip(clip(vertices,j*step,false),(j+1)*step,true);
      for(let i=1;i<polygon.length-1;i++)for(const v of [polygon[0],polygon[i],polygon[i+1]]){
        const u=T.MathUtils.clamp(sign*v.x/width,0,1),lift=.014*Math.sin(Math.PI*u);
        const slope=.014*Math.PI*sign*Math.cos(Math.PI*u)/width;
        const normal=new T.Vector3(n.x-slope*n.z,n.y,n.z).normalize();
        xyz.push(v.x,v.y,v.z+lift);directions.push(normal.x,normal.y,normal.z);
      }
    }
  }
  for(const g of geometry.groups){
    const first=xyz.length/3;
    for(let i=g.start;i<g.start+g.count;i+=3){
      const vertices=[0,1,2].map(k=>new T.Vector3().fromBufferAttribute(pos,i+k));
      emit(vertices,new T.Vector3().fromBufferAttribute(norm,i));
    }
    groups.push([first,xyz.length/3-first,g.materialIndex]);
  }
  const result=new T.BufferGeometry();
  result.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  result.setAttribute('normal',new T.Float32BufferAttribute(directions,3));
  groups.forEach(g=>result.addGroup(...g));geometry.dispose();return result;
}

// Raise a slab's upper surface by lift(x,y), cutting every triangle on a grid of stations so the
// surface really bends. Below `base` nothing moves; the lift grows to its full value at base+height
// (height 0 lifts everything), so a bent cover still sits flat on its frame.
function bendSlab(geometry,lift,{x:[x0,x1,nx],y:[y0,y1,ny],base=0,height=0}){
  const flat=geometry.index?geometry.toNonIndexed():geometry;
  const pos=flat.attributes.position,norm=flat.attributes.normal;
  const xyz=[],directions=[],groups=[],e=1e-4;
  const share=z=>height?T.MathUtils.clamp((z-base)/height,0,1):1;
  function clip(points,axis,at,keepLow){
    const polygon=[];
    for(let i=0;i<points.length;i++){
      const a=points[i],b=points[(i+1)%points.length];
      if(keepLow?a[axis]<=at:a[axis]>=at)polygon.push(a);
      if((a[axis]<at&&b[axis]>at)||(a[axis]>at&&b[axis]<at))polygon.push(a.clone().lerp(b,(at-a[axis])/(b[axis]-a[axis])));
    }
    return polygon;
  }
  // Cut a polygon into strips along one axis.
  function strips(polygon,axis,from,to,n){
    const step=(to-from)/n,values=polygon.map(v=>v[axis]);
    const low=Math.floor((Math.min(...values)-from)/step),high=Math.ceil((Math.max(...values)-from)/step)-1;
    if(high<=low)return [polygon];
    const out=[];
    for(let j=low;j<=high;j++){const p=clip(clip(polygon,axis,from+j*step,false),axis,from+(j+1)*step,true);if(p.length>2)out.push(p);}
    return out;
  }
  const list=flat.groups.length?flat.groups:[{start:0,count:pos.count,materialIndex:0}];
  for(const g of list){
    const first=xyz.length/3;
    for(let i=g.start;i<g.start+g.count;i+=3){
      const vertices=[0,1,2].map(k=>new T.Vector3().fromBufferAttribute(pos,i+k)),n=new T.Vector3().fromBufferAttribute(norm,i);
      for(const column of strips(vertices,'x',x0,x1,nx))for(const polygon of strips(column,'y',y0,y1,ny))
        for(let k=1;k<polygon.length-1;k++)for(const v of [polygon[0],polygon[k],polygon[k+1]]){
          const s=share(v.z),h=lift(v.x,v.y);
          let normal=n;
          if(Math.abs(n.z)>.5){
            const gx=s*(lift(v.x+e,v.y)-lift(v.x-e,v.y))/(2*e),gy=s*(lift(v.x,v.y+e)-lift(v.x,v.y-e))/(2*e);
            normal=new T.Vector3(n.x-gx*n.z,n.y-gy*n.z,n.z).normalize();
          }
          xyz.push(v.x,v.y,v.z+s*h);directions.push(normal.x,normal.y,normal.z);
        }
    }
    groups.push([first,xyz.length/3-first,g.materialIndex]);
  }
  const result=new T.BufferGeometry();
  result.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  result.setAttribute('normal',new T.Float32BufferAttribute(directions,3));
  groups.forEach(g=>result.addGroup(...g));
  if(flat!==geometry)flat.dispose();geometry.dispose();return result;
}

const crafts=new Set(['rovny','obluk','srdce','dvojity-obluk','vlna','goticky','vrstveny','lomeny','ramena','zaobleny','slza','oval','zrezane-rohy','sikmy']);

// Contact shading: a soft dark falloff where one block stands on another, the occlusion
// a photograph always shows and a direct light alone never draws.
let aoTexture;
function contactShade(w,d,y,z,soft,strength){
  if(!aoTexture){
    const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
    g.filter='blur(22px)';g.fillStyle='#000';g.fillRect(48,48,160,160);
    aoTexture=new T.CanvasTexture(c);
  }
  const plane=new T.Mesh(new T.PlaneGeometry(w+2*soft,d+2*soft),new T.MeshBasicMaterial({color:0x000000,alphaMap:aoTexture,
    transparent:true,opacity:strength,depthWrite:false,toneMapped:false,fog:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
  plane.rotation.x=-Math.PI/2;plane.position.set(0,y,z);plane.renderOrder=2;plane.castShadow=plane.receiveShadow=false;
  plane.userData.shade=true;
  return plane;
}

// An unworked rock stele: one closed mesh (sides in layers, back and front in rings shrinking to the centre),
// every vertex pushed by smooth 3D noise, then shaded flat so it reads as split, chipped stone.
function noise3(seed){
  const hash=(x,y,z)=>{let h=(x*374761393+y*668265263+z*2147483647+seed*974634257)|0;h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296;};
  const fade=t=>t*t*(3-2*t),lerp=(a,b,t)=>a+(b-a)*t;
  return (x,y,z)=>{
    const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),u=fade(x-X),v=fade(y-Y),w=fade(z-Z);
    const c=(i,j,k)=>hash(X+i,Y+j,Z+k);
    return lerp(lerp(lerp(c(0,0,0),c(1,0,0),u),lerp(c(0,1,0),c(1,1,0),u),v),
                lerp(lerp(c(0,0,1),c(1,0,1),u),lerp(c(0,1,1),c(1,1,1),u),v),w)*2-1;
  };
}
function rockGeometry(path,depth,{hlbka=.012,seed=3,leskZadu=false}={}){
  const pts=path.getSpacedPoints(Math.max(60,Math.round(path.getLength()/.018))).slice(0,-1),n=pts.length;
  let cx=0,cy=0;for(const p of pts){cx+=p.x;cy+=p.y;}cx/=n;cy/=n*1.15;
  const layers=Math.max(3,Math.ceil(depth/.02)),backRings=22,frontRings=[1,.985,.97,.94,.8,.5];
  const pos=[],idx=[],kind=[],ringOf=[];
  const vert=(x,y,z,k,r=1)=>{pos.push(x,y,z);kind.push(k);ringOf.push(r);return pos.length/3-1;};
  // side layers from the back (z=0) to the front (z=depth)
  const side=[];for(let j=0;j<=layers;j++)side.push(pts.map(p=>vert(p.x,p.y,depth*j/layers,j===0?1:j===layers?2:0)));
  for(let j=0;j<layers;j++)for(let i=0;i<n;i++){const a=side[j][i],b=side[j][(i+1)%n],c=side[j+1][(i+1)%n],d=side[j+1][i];idx.push(a,b,c,a,c,d);}
  const cap=(ring0,scales,z,k,flip)=>{
    let prev=ring0;
    for(const s of scales.slice(1)){
      const ring=pts.map(p=>vert(cx+(p.x-cx)*s,cy+(p.y-cy)*s,z,k,s));
      for(let i=0;i<n;i++){const a=prev[i],b=prev[(i+1)%n],c=ring[(i+1)%n],d=ring[i];flip?idx.push(a,c,b,a,d,c):idx.push(a,b,c,a,c,d);}
      prev=ring;
    }
    const centre=vert(cx,cy,z,k,0);
    for(let i=0;i<n;i++)flip?idx.push(prev[i],centre,prev[(i+1)%n]):idx.push(prev[i],prev[(i+1)%n],centre);
  };
  const sideEnd=idx.length;
  // A stone polished on its back and split on its face swaps the two caps.
  cap(side[0],leskZadu?frontRings:Array.from({length:backRings},(_,i)=>1-i/backRings),0,1,true);
  const backEnd=idx.length;
  cap(side[layers],leskZadu?Array.from({length:backRings},(_,i)=>1-i/backRings):frontRings,depth,2,false);
  // outward direction of the outline at each point, for the sides
  const out=pts.map((p,i)=>{const a=pts[(i+n-1)%n],b=pts[(i+1)%n],tx=b.x-a.x,ty=b.y-a.y,l=Math.hypot(tx,ty)||1;return [ty/l,-tx/l];});
  const N1=noise3(seed),N2=noise3(seed+7),N3=noise3(seed+13);
  const rough=(x,y,z)=>N1(x*5,y*5,z*5)*.62+N2(x*14,y*14,z*14)*.28+N3(x*38,y*38,z*38)*.1;
  for(let v=0;v<pos.length/3;v++){
    const x=pos[3*v],y=pos[3*v+1],z=pos[3*v+2],k=kind[v];
    const i=v<side.length*n?v%n:-1;
    let dx=0,dy=0,dz=0;const r=rough(x,y,z)*hlbka;
    if(i>=0){dx+=out[i][0]*r;dy+=out[i][1]*r;}
    if(k===1&&!leskZadu){                        // the back bulges a little and is as rough as the sides
      const bulge=i>=0?0:.018*Math.min(1,Math.hypot((x-cx)/.4,(y-cy)/.45));
      dz-=(rough(x+3,y,z)*1.3+.4)*hlbka+(.018-bulge);
    }
    // the polished cap's rim only falls back from the polished plane, most at the very edge, as a split arris does
    if(k===(leskZadu?1:2)){const edge=i>=0?1:leskZadu?(ringOf[v]>.98?.45:0):.45,s=leskZadu?1:-1;dz+=s*(Math.abs(rough(x,y+3,z))*hlbka*edge+(i>=0?hlbka*.35:0));}
    if(k===2&&leskZadu){
      // A split face: the relief is deep at the broken edges and settles towards the middle, where the lettering sits.
      const r0=ringOf[v],amp=i>=0?1:.12+.88*Math.max(0,(r0-.55)/.45)**2;
      dz+=rough(x+3,y,z)*hlbka*amp-(i>=0?hlbka*.25:0);
    }
    if(y<.004)dy=0;                              // the foot stands flat
    pos[3*v]=x+dx;pos[3*v+1]=Math.max(0,y+dy);pos[3*v+2]=z+dz;
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);
  const flat=g.toNonIndexed();
  const P=flat.attributes.position,uv=new Float32Array(P.count*2);
  for(let v=0;v<P.count;v++){uv[2*v]=P.getX(v)+P.getZ(v);uv[2*v+1]=P.getY(v)+P.getZ(v)*.5;}
  flat.setAttribute('uv',new T.BufferAttribute(uv,2));flat.computeVertexNormals();
  if(leskZadu){flat.addGroup(0,sideEnd,0);flat.addGroup(sideEnd,backEnd-sideEnd,1);flat.addGroup(backEnd,P.count-backEnd,0);}
  else flat.addGroup(0,P.count,0);
  return flat;
}

// Split (rock-pitched) stone: the honed material, paler and roughened with a fine procedural relief.
let pitchRelief;
function pitched(satin,lift=.14){
  if(!pitchRelief){
    const n=256,data=new Uint8Array(n*n*4);let seed=7;
    const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
    const g=new Float32Array(n*n).map(()=>rnd());
    for(let pass=0;pass<2;pass++)for(let i=0;i<n*n;i++){
      const x=i%n,y=(i/n)|0;g[i]=(g[i]*2+g[((y+1)%n)*n+x]+g[y*n+(x+1)%n]+g[((y+n-1)%n)*n+x]+g[y*n+(x+n-1)%n])/6;
    }
    for(let i=0;i<n*n;i++){const v=Math.max(0,Math.min(255,(g[i]-.5)*3*255+128));data.set([v,v,v,255],i*4);}
    pitchRelief=new T.DataTexture(data,n,n);pitchRelief.wrapS=pitchRelief.wrapT=T.RepeatWrapping;
    pitchRelief.repeat.set(5,5);pitchRelief.needsUpdate=true;
  }
  const m=satin.clone();m.customProgramCacheKey=()=>'granite-pitched';
  m.onBeforeCompile=(shader,renderer)=>{satin.onBeforeCompile(shader,renderer);if(shader.uniforms.stoneLift)shader.uniforms.stoneLift.value+=lift;};
  // Unworked stone is matt: no coat, a weak dull specular and little of the sky in it.
  m.roughness=1;m.clearcoat=0;m.specularIntensity=.25;m.envMapIntensity=.35;m.bumpMap=pitchRelief;m.bumpScale=3;return m;
}

export function pomnik(model,polished,satin,makeCoverFace,selection={}){
  const {sirka:w,dlzka:d,vyskaStely:h}=model;
  const {type='jednohrob',shape='rovny',cover='cela'}=selection;
  const group=new T.Group(),faces=[polished,satin];
  const assembly=model.zostava;
  const base=model.spodok;
  const coverAssembly=base?{...(model.kryciaZostava??assembly),...base}:model.kryciaZostava??assembly;
  const signature=isStudioProfile(shape)?assembly:null;
  const tabletFaces=signature && model.kamenStely
    ? [vytvorZulu(model.kamenStely),vytvorZulu(model.kamenStely,{satin:true})] : faces;
  function add(geo,mat,x,y,z){
    const mesh=new T.Mesh(geo,mat);
    mesh.position.set(x,y,z);mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);
    return mesh;
  }
  function block(width,height,depth,bottom,z,mat){
    const mesh=add(blockGeometry(width,height,depth,.004,false),mat,0,bottom+height/2,z);
    if(mat===faces||mat===satin||mat===polished)mesh.userData.part='stone';
    return mesh;
  }
  function profileFace(path,depth,base,z,edge=.008,mats=tabletFaces){
    // The catalogue steles have a softly rounded polished edge (about 8 mm), which catches a thin line of light.
    const mesh=add(sheet(path,depth,edge),mats,0,base+edge,z-depth/2+edge);
    const bounds=path.getPoints(64);
    const xs=bounds.map(p=>p.x),ys=bounds.map(p=>p.y);
    mesh.userData.face={left:Math.min(...xs),right:Math.max(...xs),height:Math.max(...ys),z:depth-edge};
    return mesh;
  }
  function sculptTablet(stela,sw,h,depth){
    const {face}=stela.userData;
    const faceZ=face.z+.001;
    if(shape==='priezor'){face.height*=.66;return;}
    if(shape==='list'){face.height*=.76;return;}
    if(shape==='hrana'){
      const split=new T.Shape();
      split.moveTo(-sw*.48,0);split.lineTo(sw*.47,0);split.lineTo(sw*.48,h*.73);
      split.lineTo(sw*.40,h*.91);split.lineTo(sw*.32,h*.89);split.lineTo(sw*.17,h);
      split.lineTo(-sw*.02,h*.958);split.lineTo(-sw*.13,h*.98);split.lineTo(-sw*.28,h*.93);
      split.lineTo(-sw*.40,h*.79);split.lineTo(-sw*.48,h*.57);split.closePath();
      const backing=new T.Mesh(sheet(split,depth*.71,.006),[satin,satin]);
      backing.position.z=-depth*.33;backing.castShadow=backing.receiveShadow=true;
      stela.add(backing);
      return;
    }
    if(shape==='monolit'){
      const pier=new T.Shape();
      pier.moveTo(-sw*.49,0);pier.lineTo(-sw*.29,0);
      pier.lineTo(-sw*.31,h*.58);pier.lineTo(-sw*.27,h*.77);
      pier.lineTo(-sw*.35,h*1.015);pier.lineTo(-sw*.47,h*.91);pier.closePath();
      const companion=new T.Mesh(sheet(pier,depth*.69,.005),faces.slice().reverse());
      companion.position.z=-depth*.30;
      companion.castShadow=companion.receiveShadow=true;
      stela.add(companion);
      return;
    }
    if(shape==='ruza'){
      const rose=new T.Group(),petal=new T.SphereGeometry(1,18,12);
      const carved=satin.clone();
      carved.customProgramCacheKey=satin.customProgramCacheKey;
      carved.onBeforeCompile=(shader,renderer)=>{
        satin.onBeforeCompile(shader,renderer);
        shader.uniforms.stoneLift.value+=.18;
      };
      rose.position.set(-sw*.265,h*.785,faceZ);
      for(let tier=0;tier<3;tier++){
        const count=7-tier*2,r=.065-tier*.019;
        for(let i=0;i<count;i++){
          const angle=i/count*Math.PI*2+tier*.53;
          const leaf=new T.Mesh(petal,carved);
          leaf.position.set(Math.cos(angle)*r,Math.sin(angle)*r,.006+tier*.006);
          leaf.scale.set(.025-tier*.004,.038-tier*.007,.016-tier*.002);
          leaf.castShadow=leaf.receiveShadow=true;
          leaf.rotation.z=angle+.52;
          rose.add(leaf);
        }
      }
      stela.add(rose);
      face.height*=.73;
      return;
    }
    if(shape==='portal'){
      const frame=new T.Shape(),hole=new T.Path();
      function arch(path,inset){
        const x=sw*.46-inset,bottom=h*.035+inset,shoulder=h*.66-inset*.4,tip=h*.954-inset;
        path.moveTo(-x,bottom);path.lineTo(x,bottom);path.lineTo(x,shoulder);
        path.quadraticCurveTo(x*.82,tip*.89,0,tip);
        path.quadraticCurveTo(-x*.82,tip*.89,-x,shoulder);
        path.lineTo(-x,bottom);path.closePath();
      }
      arch(frame,0);arch(hole,Math.min(.028,sw*.065));frame.holes.push(hole);
      const trim=new T.Mesh(sheet(frame,.018,.0025),[satin,polished]);
      trim.position.z=faceZ-.002;trim.castShadow=true;stela.add(trim);
      face.left+=.032;face.right-=.032;
      return;
    }
    if(shape==='sukno'){
      for(let i=0;i<3;i++){
        const x=-sw*(.39-i*.045),y=h*(.835-i*.052);
        const fold=new T.Shape();
        fold.moveTo(x,y);
        fold.bezierCurveTo(x+sw*.10,y-h*.21,x+sw*.105,h*.28,x+sw*.026,h*.12);
        fold.bezierCurveTo(x+sw*.12,h*.19,x+sw*.15,h*.39,x+sw*.093,y-h*.17);
        fold.quadraticCurveTo(x+sw*.04,y-h*.063,x,y);fold.closePath();
        const rib=new T.Mesh(sheet(fold,.020-i*.003,.002),[satin,polished]);
        rib.position.z=faceZ-.0015;rib.castShadow=true;stela.add(rib);
      }
      face.left=-sw*.20;
    }
  }
  // Portal tablets have a separate round support. Keep the opening empty
  // all the way through, including where the lintel meets the upright.
  function portal(stela,width,height,depth,bottom,z){
    const {pata,preklad,stlp}=assembly.portal;
    const origin=bottom;
    function course({od,do:to,spodok,vrch,hlbka}){
      const size=width*(to-od);
      const beam=block(size,height*(vrch-spodok),depth*hlbka,origin+height*spodok,z,tabletFaces);
      beam.position.x=width*((od+to)/2-.5);
      stela.attach(beam);
    }
    course(pata);
    course(preklad);
    const r=width*stlp.polomer;
    const h=height*(preklad.spodok-pata.vrch);
    const e=Math.min(.004,r*.08);
    const profile=[ [0,0],[r-e,0],[r,e],[r,h-e],[r-e,h],[0,h] ];
    const column=new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),64);
    stela.attach(add(column,tabletFaces[0],width*(stlp.os-.5),origin+pata.vrch*height,z));
  }
  function addTablet(depth,bottom,z,tilt){
    const {width:sw,height:h,offsetX=0}=tabletSize(model,type,shape);
    const second=model.druhyKamen?[vytvorZulu(model.druhyKamen),vytvorZulu(model.druhyKamen,{satin:true})]:faces;
    if(!tilt&&type!=='pamatna'&&exclusiveMonument(shape,{sw,h,depth,bottom,z,faces,second,group,type}))return;
    const pair=signature?.dvojstela;
    if(pair?.dosky){
      // Two flat plates as photographed: their own widths and heights, a joint between them, standing parallel.
      const gap=sw*(pair.medzera??.037),plates=pair.dosky,total=plates.reduce((t,p)=>t+(p.podiel??1),0);
      let x0=-sw/2;
      plates.forEach((plate,i)=>{
        const pw=(sw-gap*(plates.length-1))*(plate.podiel??1)/total,ph=h*(plate.vyska??1),e=pair.hrana??.004;
        let leaf;
        if(plate.obrys){
          // A drawn leaf (x across the whole stone from -.5 to .5, y up its height): straight foot, smooth sides,
          // broken only at points marked sharp ([x,y,1]), such as the tip of a flame.
          const [a,b,...rest]=plate.obrys;
          leaf=new T.Shape();leaf.moveTo(a[0]*sw,a[1]*h);leaf.lineTo(b[0]*sw,b[1]*h);
          let run=[];
          rest.forEach((p,k)=>{run.push(new T.Vector2(p[0]*sw,p[1]*h));if(p[2]||k===rest.length-1){leaf.splineThru(run);run=[];}});
          leaf.closePath();
        }else{
          // The rounded edge grows the outline, so the drawn plate is inset by it.
          leaf=rectangle(-pw/2+e,0,pw/2-e,ph-2*e);
        }
        const panel=profileFace(leaf,depth,bottom,z+depth*(plate.z??0),e);
        if(!plate.obrys){panel.position.x=x0+pw/2;x0+=pw+gap;}
        // `ozdoba` marks the plate that carries an ornament cut from the photograph (a crucifix) instead of a drawn cross.
        const ornament=(pair.kriz??pair.ozdoba)?.doska===i;
        if(ornament&&pair.kriz)catalogueOrnaments(panel,plate.obrys?sw:pw,plate.obrys?h:ph,{cross:pair.kriz,textLeft:-1});
        // Ornaments cut from the photograph and a chamfered top edge (`skosenie`) work on a plate as on a traced stele.
        if(plate.rytiny||plate.skosenie)tracedDetails(panel,sw,h,{rytiny:plate.rytiny,skosenie:plate.skosenie},tabletFaces,leaf);
        // The plate carrying the cross holds no lettering; the names go on the other one.
        if(ornament)delete panel.userData.face;else{panel.userData.face.contour=leaf.getPoints(8);panel.userData.face.separate=true;}
      });
    }else if(shape==='duet'||pair){
      for(const [i,{leaf,x}] of twinLeaves(sw-.008,h-.008,Boolean(pair)).entries()){
        // Two upright leaves side by side, the second set a little back: no lean, no V.
        const panel=profileFace(leaf,depth,bottom,z+(i===0?.012:-.012));
        panel.position.x=x;
        panel.rotation.x=tilt;
        panel.rotation.y=i===0?.012:-.012;
        panel.userData.face.contour=leaf.getPoints(48);
        panel.userData.face.separate=true;
      }
    }else if(shape==='kniha'){
      // Two carved leaves meet at the recessed spine. Their faces have distinct normals.
      const pivot=new T.Group();pivot.position.set(0,bottom,z);pivot.rotation.x=tilt;group.add(pivot);
      for(const sign of [-1,1]){
        const width=sw*.494,leaf=bookLeaf(width,h,sign);
        const mesh=profileFace(leaf,depth,-.03,0);
        mesh.geometry=bookSurface(mesh.geometry,width,sign);mesh.userData.face.curveWidth=width;
        mesh.position.x=sign*.005;mesh.rotation.y=-sign*.15;pivot.add(mesh);
      }
      const spine=block(.024,h*.85,depth*.88,0,0,polished);
      pivot.add(spine);
    }else{
      // Crafted classics: a polished course under a thicker tablet and a matt backing
      // a little larger than the outline, which leaves a shadow reveal all round.
      const crafted=model.remeslo&&crafts.has(shape)&&!signature&&!tilt;
      const course=crafted?.04:0;
      if(crafted){
        // The polished course also carries a standing stone cross beside the stele.
        const cross=obrysy[shape]?.cross?.style==='stone'?obrysy[shape].cross:null;
        const courseWidth=cross?Math.max(sw*1.06,sw*Math.max(1,-Math.min(cross.x[0],cross.ax[0]))+.05):sw*1.06;
        block(courseWidth,course,depth*1.9,bottom,z-depth*.25,faces);
        const back=outline(sw*1.075,h*1.035,shape);
        add(sheet(back,depth*.7,.004),[satin,satin],0,bottom+course+.004,z-depth*1.05);
      }
      // Layered catalogue shapes: the polished front slab, with stepped slabs of the same outline behind.
      const fan=!signature?.vrstvy&&shape!=='vrstveny'&&layered[shape]||0;
      // The rounded edge grows the outline, so the drawn path is inset by it to keep the photographed size.
      // A layered (shell) stone has a full, pillowed front slab and softly rounded steps, as in the catalogue photo.
      // A rock stele (skala) has a polished face and split, pale, rough sides with a broken outline.
      const rock=signature?.skala;
      const faceEdge=rock?.003:fan?.018:.008,stepEdge=.012;
      const path=outline(sw,h,shape,faceEdge);
      // A layered stone is one block cut in even steps: the face slab and the steps behind it share the thickness,
      // so from the side it reads as a stack of matching slabs, not one thick stone with thin plates behind.
      const faceDepth=fan?depth*.62:depth;
      // A layered stone is carved from one block: each slab runs on into the larger one behind it,
      // so its back edge is buried there and the steps meet in a clean inside corner, not a glued seam.
      const plates=fan?0:signature?.vrstvy??layered[shape]??0;
      const buried=fan?.03:plates?.02:0;
      // `svetlost`: how much paler the split stone shows than the polished face (a light chipped rim on dark red).
      const rough=rock&&pitched(tabletFaces[1],rock.svetlost);
      const stela=profileFace(path,(crafted?faceDepth*1.2:faceDepth)+buried,bottom+course,(crafted?z+depth*.1:z+(depth-faceDepth)/2)-buried/2,faceEdge,
        rock?[rough,rough]:obrysy[shape]?.detaily?.boky?[tabletFaces[0],lighter(tabletFaces[1],obrysy[shape].detaily.boky)]:tabletFaces);
      // `boky`: the sides are left honed a shade paler than the polished face, as on many dark granites.
      sculptTablet(stela,sw,h,depth);
      if(rock){
        // Only the middle of the front is polished; a band of split stone runs round the top and sides.
        // The polished plate carries the lettering, so the face moves onto it.
        const m=rock.okraj??.025,face=stela.userData.face;
        stela.geometry.dispose();stela.geometry=rockGeometry(path,crafted?faceDepth*1.2:faceDepth,rock);
        stela.geometry.translate(0,0,-faceEdge);
        if(rock.leskZadu){
          // Split all over the face, the lettering cut into it, and only the back polished.
          stela.material=[rough,tabletFaces[0]];face.left+=m;face.right-=m;face.height-=m;face.z+=(rock.hlbka??.012)*.12;
          face.contour=outline(sw-2*faceEdge-2*m,h-2*faceEdge-m,shape).getPoints(40);
        }else{
        const platePath=outline(sw-2*faceEdge-2*m,h-2*faceEdge-m,shape);
        const polishedFace=new T.Mesh(sheet(platePath,.006,.0015),tabletFaces);
        polishedFace.position.z=face.z-.002;polishedFace.castShadow=polishedFace.receiveShadow=true;stela.add(polishedFace);
        polishedFace.userData.face={...face,z:.0045,left:face.left+m,right:face.right-m,height:face.height-m,contour:platePath.getPoints(40)};
        delete stela.userData.face;stela.userData.nesie=polishedFace;
        }
      }
      // With a standing cross on its left, the stele moves right so the pair sits centred on the plinth.
      stela.position.x+=offsetX+(base?.volnaStela&&cover==='cela'?(base.posun??0)*w:0);
      if(crossSpan(obrysy[shape])>1)stela.position.x+=sw/2*(crossSpan(obrysy[shape])*2-2)/2;
      {
        // The bedding joint: a dark hairline where the stele stands on its plinth, as on every real monument.
        const foot=path.getPoints(96).filter(p=>p.y<.004),l=Math.min(...foot.map(p=>p.x)),r=Math.max(...foot.map(p=>p.x));
        if(Number.isFinite(l)&&r-l>.05){
          const joint=new T.Mesh(new T.BoxGeometry(r-l+.006,.003,depth+.006),new T.MeshStandardMaterial({color:0x17130f,roughness:1}));
          joint.position.set((l+r)/2+stela.position.x,bottom+course+.0012,crafted?z+depth*.1:z);joint.receiveShadow=true;group.add(joint);
        }
      }
      if(shape==='zvon'||shape==='kvapka')catalogueCross(stela,sw,h,shape==='kvapka');
      else if(obrysy[shape]?.cross||obrysy[shape]?.gold)catalogueOrnaments(stela,sw,h,obrysy[shape]);
      // A traced contour may keep its lettering clear of a carving or an opening on one side.
      else if(obrysy[shape]?.textLeft!=null)(stela.userData.face??stela.userData.nesie.userData.face).left=obrysy[shape].textLeft*sw/2;
      if(obrysy[shape]?.textRight!=null)(stela.userData.face??stela.userData.nesie.userData.face).right=obrysy[shape].textRight*sw/2;
      if(obrysy[shape]?.detaily)tracedDetails(stela,sw,h,obrysy[shape].detaily,tabletFaces,path,second,faces);
      if(shape==='anjel'){
        const engraving=new T.MeshStandardMaterial({color:0xa8a39a,roughness:.92,transparent:true,opacity:.63});
        const faceZ=stela.userData.face.z+.0006;
        for(const side of [-1,1]){
          for(let feather=0;feather<3;feather++){
            const y=.88-feather*.09,x=.81+feather*.052;
            const point=(px,py)=>new T.Vector3(side*sw*.5*px,h*py,faceZ);
            const line=new T.CubicBezierCurve3(point(x,y),point(x-.10,y-.11),
              point(.69,y-.16),point(.55+feather*.042,y-.225));
            stela.add(new T.Mesh(new T.TubeGeometry(line,18,.0013,5,false),engraving));
          }
        }
      }
      if(signature?.intarzia){
        // An inlaid cross: by default a short pale one; the firm's config can place a long dark one as photographed.
        const c=signature.intarzia===true?{}:signature.intarzia;
        const cross=new T.MeshStandardMaterial({color:c.farba??0xb6b8b4,roughness:c.farba?.3:.48,metalness:c.farba?0:.28});
        const part=(v,size,fallback)=>v!=null?size*v:fallback;
        const stemW=part(c.sirka,sw,.032),from=part(c.dole,h,.006),to=h-part(c.hore,h,.006),armT=part(c.hrubkaRamena,h,.032);
        const stem=add(new T.BoxGeometry(stemW,to-from,.002),cross,0,bottom+(from+to)/2,z+depth/2+.001);
        stem.position.x=sw/2*(c.x??-.49);
        const a0=sw/2*(c.ramenoOd??(c.x??-.49)-.24),a1=sw/2*(c.ramenoDo??(c.x??-.49)+.24);
        const bar=add(new T.BoxGeometry(a1-a0,armT,.002),cross,0,bottom+h*(c.ramenoY??.71),z+depth/2+.0012);
        bar.position.x=(a0+a1)/2;
        stela.userData.face.left=c.x!=null?stem.position.x+stemW/2+sw*.04:-sw*.10;
      }
      if(signature?.pilier){
        const pillar=signature.pilier;
        stela.position.x=w*pillar.posunStely;
        const pw=w*pillar.sirka,ph=h*pillar.vyska,pd=depth+.012;
        // The pillar is cut from the second stone when the firm pairs two (a pale pillar beside a black stele).
        const pillarStone=pillar.druhyKamen?second:faces;
        if(pillar.obrys){
          const body=new T.Shape(pillar.obrys.map(([x,y])=>new T.Vector2(x,y)));
          const jamb=add(sheet(body,pd,.0045),pillarStone,w*pillar.x,bottom,z-pd/2);
          jamb.userData.part='stone';
        }else if(pillar.srdce){
          // A heart cut clean through the pillar, as Líška's photographed monuments have it.
          const body=new T.Shape();body.moveTo(-pw/2,0);body.lineTo(pw/2,0);body.lineTo(pw/2,ph);body.lineTo(-pw/2,ph);body.closePath();
          const r=pw*.4,cx=0,cy=ph*pillar.srdce;
          const heart=new T.Path();
          heart.moveTo(cx,cy-r*1.05);
          heart.bezierCurveTo(cx+r*.25,cy-r*.75,cx+r*1.1,cy-r*.15,cx+r*1.05,cy+r*.35);
          heart.bezierCurveTo(cx+r*1.0,cy+r*.85,cx+r*.35,cy+r*.95,cx,cy+r*.55);
          heart.bezierCurveTo(cx-r*.35,cy+r*.95,cx-r*1.0,cy+r*.85,cx-r*1.05,cy+r*.35);
          heart.bezierCurveTo(cx-r*1.1,cy-r*.15,cx-r*.25,cy-r*.75,cx,cy-r*1.05);
          body.holes.push(heart);
          const jamb=add(sheet(body,pd,.0045),pillarStone,w*pillar.x,bottom,z-pd/2);
          jamb.userData.part='stone';
        }else{
          const jamb=block(pw,ph,pd,bottom,z,pillarStone);
          jamb.position.x=w*pillar.x;
        }
      }
      if(fan){
        // Catalogue layering: steps of the same outline grow out behind the face, as in the photograph.
        // They touch, with no joint, so from the side the stone reads as one solid block cut in steps.
        const step=depth*.34,rear=z+depth/2-faceDepth;
        // The steps are the same polished stone as the face, with the same clean rounded edge.
        for(let i=1;i<=fan;i++){
          const back=layerOutline(sw-2*stepEdge,h-2*stepEdge,shape,i);
          const run=i<fan?buried:0;
          const lift=obrysy[shape]?.detaily?.svetlostVrstiev;
          const layer=add(sheet(back,step+.002+run,stepEdge),lift?tabletFaces.map(m=>lighter(m,lift)):tabletFaces,0,(crafted?bottom+course:bottom)+stepEdge,rear-step*i-run+stepEdge-.001);
          layer.userData.part='stone';
        }
      }
      if(plates){
        for(let i=1;i<=plates;i++){
          const run=i<plates?buried:0;
          const lift=obrysy[shape]?.detaily?.svetlostVrstiev;
          const layer=add(sheet(path,.024+run,.004),lift?tabletFaces.map(m=>lighter(m,lift)):tabletFaces,-i*.022,bottom+.004+i*.018,z-depth/2-i*.026+.004-run);
          layer.userData.part='stone';
        }
      }
      // A traced model may letter only inside part of its face (the panel within a carved heart frame).
      const lettered=obrysy[shape]?.textObrys;
      if(stela.userData.face)stela.userData.face.contour=lettered?lettered.map(([x,y])=>new T.Vector2(x*sw/2,y*h)):path.getPoints(40);
      const letterFace=stela.userData.face??stela.userData.nesie?.userData.face;
      if(letterFace&&obrysy[shape]?.textPas)letterFace.pas=obrysy[shape].textPas;
      // A central ornament can divide a single face into two writing areas.
      const columns=obrysy[shape]?.textStlpce;
      if(letterFace&&type==='dvojhrob'&&columns?.length===2){
        letterFace.columns=columns.map(([l,r])=>[l*sw/2,r*sw/2]);
      }
      if(assembly?.portal)portal(stela,sw,h,depth,bottom,z);
      stela.rotation.x=tilt;
    }
  }
  if(type==='urna'||type==='pamatna'){
    if(type==='urna'){
      block(w+.15,.058,.58,0,0,faces);
      // Keep the back edge below the shoulders and the wedge inside curved sides.
      const wedge=new T.Shape();
      const rear=shape==='kniha'?.123:.066, supportWidth=w*(shape==='kniha'?.68:.50);
      wedge.moveTo(-.123,0);wedge.lineTo(rear,0);wedge.lineTo(rear,.028+(rear+.123)*.09/.246);
      wedge.lineTo(-.123,.028);wedge.closePath();
      const support=add(sheet(wedge,supportWidth,.003),faces,-supportWidth/2+.003,.061,-.015);
      support.rotation.y=Math.PI/2;
      addTablet(.042,.070,.172,-1.22);
    }else{
      // Stacked courses and a projecting shelf form a columbarium pier.
      const stonework=new T.MeshStandardMaterial({color:0xb8aa92,roughness:.88});
      for(let row=0;row<5;row++)block(w+.24,.268,.40,row*.272,-.218,stonework);
      block(w+.28,.055,.44,1.36,-.218,stonework);
      // End the shelf at the pier's front face. The old block extended into
      // the pier with coplanar side faces, which flickered during orbit.
      const pierFront=-.218+.40/2, shelfFront=.146;
      block(w+.24,.045,shelfFront-pierFront,.710,(pierFront+shelfFront)/2,faces);
      block(w*.50,h*.53,.030,.82,-.008,satin);
      addTablet(.042,.78,.020,0);

    }
    return group;
  }
  // Outdoors the grave stands in a paved surround of concrete tiles, as on a real cemetery.
  {
    const paving=new T.MeshStandardMaterial({color:0x99958c,roughness:.93,envMapIntensity:.55});
    const apron=new T.Group();apron.userData.apron=true;group.add(apron);
    apron.add(contactShade(w*1.0,d*1.0,.0215,0,.14,.5));
    const band=.26,joint=.006,x0=-w/2-band,x1=w/2+band,z0=-d/2-band,z1=d/2+band;
    const tile=(a,b,c,e2)=>{
      const m=new T.Mesh(new T.BoxGeometry(b-a-joint,.04,e2-c-joint),paving);
      m.position.set((a+b)/2,.0,(c+e2)/2);m.receiveShadow=true;apron.add(m);
    };
    const run=(a,b,fn)=>{const n=Math.max(1,Math.round((b-a)/.5));for(let i=0;i<n;i++)fn(a+(b-a)*i/n,a+(b-a)*(i+1)/n);};
    run(x0,x1,(a,b)=>{tile(a,b,z0,z0+band);tile(a,b,z1-band,z1);});
    run(z0+band,z1-band,(c,e2)=>{tile(x0,x0+band,c,e2);tile(x1-band,x1,c,e2);});
  }
  // The cross and tablet stand on the paving behind a cantilevered cover.
  // Leave the perimeter of the recessed bearing clear on all four sides.
  if(base?.volnaStela&&cover==='cela'){
    const floor=.065,depth=model.hrubkaStely;
    const back=-d/2+depth+(base.odstup??.065),front=d/2;
    const top=floor+model.vyskaObruby+model.hrubkaDosky;
    const paving=mineralFinish(base.dlazba??0xd2cfc9,false);
    const apronWidth=base.sirkaDlazby??.54;
    block(w+apronWidth,floor,d+(base.dlzkaDlazby??.46),0,0,[paving,paving]);
    const bearingDepth=front-back-.16;
    block(w*.72,model.vyskaObruby,bearingDepth,floor,(front+back)/2,faces);
    group.add(contactShade(w*.87,bearingDepth+.16,floor+.0007,(front+back)/2,.075,.65));
    const edge=.005;
    const lid=add(blockGeometry(w,model.hrubkaDosky,front-back,edge,true),[polished,polished],0,top-model.hrubkaDosky/2,(front+back)/2);
    lid.userData.part='cover';
    const plane=new T.PlaneGeometry(w-2*edge,front-back-2*edge);
    plane.translate(0,-(front+back)/2,0);
    const cap=makeCoverFace(plane);
    cap.userData.part='cover';cap.receiveShadow=true;
    cap.rotation.x=-Math.PI/2;cap.position.y=top;
    cap.userData.coverField={left:-w*.41,right:w*.41,bottom:-d*.30,height:d*.49};
    group.add(cap);

    addTablet(depth,floor,-d/2+depth/2,0);
    group.userData.surface={top,pedestalFront:back,plinth:null};
    return group;
  }
  // A firm may stand the grave on a taller polished plinth (sokel) and build the body in its second stone.
  const bevel=model.zrazenie,step=model.dlazba?.stupen??0;
  const footing=(model.dlazba?.hrubka??coverAssembly?.sokelVyska??.035)+step;
  const shoulder=footing+model.vyskaObruby;
  // A cover-specific contrasting rail follows the main stone when another cover is selected.
  const railAccent=coverAssembly?.teloDruhy===true||coverAssembly?.teloDruhy===cover;
  const bodyStone=railAccent&&model.druhyKamen?vytvorZulu(model.druhyKamen,{satin:true}):satin;
  const top=shoulder+model.hrubkaDosky;
  // Mitre the plinth, border and lid together so no square corners protrude.
  function perimeter(x,z,inset=0){
    if(cover==='makke-celo'||cover==='fazetove-celo'){
      const path=new T.Shape(),radius=Math.min(x*.52,z*.34);
      path.moveTo(-x,z);path.lineTo(x,z);path.lineTo(x,-z+radius);
      if(cover==='makke-celo'){
        path.quadraticCurveTo(x,-z,x-radius,-z);path.lineTo(-x+radius,-z);
        path.quadraticCurveTo(-x,-z,-x,-z+radius);
      }else{
        path.lineTo(x-radius*.36,-z+radius*.34);path.lineTo(x-radius,-z);
        path.lineTo(-x+radius,-z);path.lineTo(-x+radius*.36,-z+radius*.34);
        path.lineTo(-x,-z+radius);
      }
      path.closePath();return path;
    }
    if(coverAssembly?.oblukCela && cover==='cela'){
      const bow=coverAssembly.oblukCela;
      const path=new T.Shape();
      path.moveTo(-x,z);path.lineTo(x,z);path.lineTo(x,-z+bow);
      path.quadraticCurveTo(0,-z-bow,-x,-z+bow);path.closePath();
      return path;
    }
    if(cover!=='skosene-celo')return rectangle(-x,-z,x,z);
    const cut=Math.min(w*.22,d*.13)-(2-Math.SQRT2)*inset;
    const path=new T.Shape();
    path.moveTo(-x+cut,-z);path.lineTo(x-cut,-z);path.lineTo(x,-z+cut);
    path.lineTo(x,z);path.lineTo(-x,z);path.lineTo(-x,-z+cut);path.closePath();
    return path;
  }
  if(coverAssembly?.listovanie && cover==='cela'){
    const course=coverAssembly.listovanie;
    block(w+.012,course,d+.012,shoulder-course,0,faces);
  }
  if(model.dlazba){
    const {presah,farba}=model.dlazba;
    const paving=mineralFinish(farba,false);
    block(w+2*presah,footing-step,d+2*presah,0,0,[paving,paving]);
    if(step){
      const offset=coverAssembly?.sokel??0;
      block(w+offset,step,d+offset,footing-step,0,faces);
      group.add(contactShade(w+offset+.12,d+offset+.12,footing-step+.0006,0,.06,.52));
    }
  }else if(['skosene-celo','makke-celo','fazetove-celo'].includes(cover)){
    add(sheet(perimeter(w/2-.029,d/2-.029,.029),footing,.004),satin,0,.004,0).rotation.x=-Math.PI/2;
  }else if(coverAssembly?.sokel){
    const lip=coverAssembly.sokel;
    block(w+lip,footing,d+lip,0,0,faces);
  }else block(w-.05,footing,d-.05,0,0,bodyStone);
  const ring=perimeter(w/2-bevel,d/2-bevel,bevel);
  const rail=model.sirkaObruby;
  ring.holes.push(perimeter(w/2-rail,d/2-rail,rail));
  // The frame's outer face is polished like the cover, as on the photographed graves; a matt frame read as plastic.
  const railFaces=coverAssembly?.matneTelo?bodyStone:[bodyStone,railAccent&&model.druhyKamen?vytvorZulu(model.druhyKamen):polished];
  const railMesh=add(sheet(ring,model.vyskaObruby,bevel),railFaces,0,footing+bevel,0);
  railMesh.rotation.x=-Math.PI/2;railMesh.userData.part='stone';
  // The cover is a separate slab that oversails the frame by about 2 cm, as on every photographed grave;
  // the soft shadow under its lip is what makes slab and frame read as two pieces of stone.
  const overhang=coverAssembly?.presah??.02;
  {
    let lipAlpha;
    const c=document.createElement('canvas');c.width=4;c.height=64;const g=c.getContext('2d');
    const grad=g.createLinearGradient(0,0,0,64);grad.addColorStop(0,'#fff');grad.addColorStop(.35,'#888');grad.addColorStop(1,'#000');
    g.fillStyle=grad;g.fillRect(0,0,4,64);lipAlpha=new T.CanvasTexture(c);
    const lip=new T.MeshBasicMaterial({color:0x000000,alphaMap:lipAlpha,transparent:true,opacity:.62,depthWrite:false,toneMapped:false,fog:false});
    const band=.045,y=shoulder-band/2;
    // The shade follows the frame's real outline, so a cut or rounded corner gets its own strip instead of
    // a straight band hanging in the air across it.
    const outline=perimeter(w/2,d/2,0).getPoints(16);
    if(outline.length>1&&outline[0].distanceTo(outline.at(-1))<1e-6)outline.pop();
    outline.forEach((a,i)=>{
      const b=outline[(i+1)%outline.length],ax=a.x,az=-a.y,bx=b.x,bz=-b.y,len=Math.hypot(bx-ax,bz-az);
      if(len<1e-4)return;
      let nx=(bz-az)/len,nz=-(bx-ax)/len;const mx=(ax+bx)/2,mz=(az+bz)/2;
      if(nx*mx+nz*mz<0){nx=-nx;nz=-nz;}
      const m=new T.Mesh(new T.PlaneGeometry(len+.0015,band),lip);
      m.position.set(mx+nx*.0008,y,mz+nz*.0008);m.rotation.y=Math.atan2(nx,nz);m.renderOrder=2;group.add(m);
    });
  }
  const halfW=w/2+overhang,halfD=d/2+overhang,gap=.0025+bevel;
  const crossSeam=d*.09;
  let covers=[perimeter(halfW,halfD)];
  // Gravel covers keep a head slab under the pedestal and fill the rest with chippings.
  const gravelBed=cover==='strk'||cover==='polovicna';
  const pedestalReach=overhang+.195+(coverAssembly?.hlbkaPodstavca??.32)/2;
  const slabDepth=cover==='strk'?pedestalReach+.07:Math.max(pedestalReach+.07,halfD);
  if(gravelBed){
    covers=[rectangle(-halfW,halfD-slabDepth,halfW,halfD)];
    const x=w/2-rail,z0=-halfD+slabDepth-.012,z1=d/2-rail;
    const bedMat=new T.MeshStandardMaterial({color:0x8f8a80,roughness:1});
    const bed=add(new T.PlaneGeometry(2*x,z1-z0),bedMat,0,shoulder-.012,(z0+z1)/2);
    bed.rotation.x=-Math.PI/2;bed.castShadow=false;
    const chips=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),
      new T.MeshStandardMaterial({roughness:.58}),Math.round(2*x*(z1-z0)*2300));
    const chip=new T.Object3D(),tone=new T.Color();
    let seed=9157;
    const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    for(let i=0;i<chips.count;i++){
      const r=.0075+random()*.0075;
      chip.position.set((random()*2-1)*(x-.006),shoulder-.006+random()*.011,z0+.006+random()*(z1-z0-.012));
      chip.rotation.set(random()*3,random()*3,random()*3);chip.scale.set(r,r*.62,r*.86);
      chip.updateMatrix();chips.setMatrixAt(i,chip.matrix);
      const light=.70+random()*.24;tone.setRGB(light,light*.985,light*.95);chips.setColorAt(i,tone);
    }
    chips.receiveShadow=true;group.add(chips);
  }
  // An open book: two leaves along the grave, each rising gently between the spine and its outer edge
  // (the most frequent cover on the photographed graves of eastern Slovakia).
  const book=cover==='otvorena-kniha';
  // The leaves flatten out before the pedestal, which stands level on the head of the slab.
  const spineEnd=halfD-pedestalReach-.02;
  const bookLift=book?(x,y=-halfD)=>.026*Math.sin(Math.PI*Math.pow(Math.min(1,Math.abs(x)/halfW),.72))
    *(1-T.MathUtils.smoothstep(y,spineEnd-.32,spineEnd)):null;
  const bookGrid={x:[-halfW,halfW,56],y:[-halfD,halfD,30]};
  if(cover==='delena'||book){
    covers=[rectangle(-halfW,-halfD,-gap,halfD),rectangle(gap,-halfD,halfW,halfD)];
  }else if(cover==='priecne-delena'){
    covers=[rectangle(-halfW,-halfD,halfW,crossSeam-gap),rectangle(-halfW,crossSeam+gap,halfW,halfD)];
  }
  // Asymmetric covers: a seam that waves or runs on the diagonal, a contrasting strip, a drop-shaped bed.
  const seamAt=cover==='vlnita-skara'?y=>w*(.05+.19*Math.sin((y/halfD)*Math.PI*1.05+.35))
    :cover==='sikma-skara'?y=>w*(-.06+.17*(y/halfD))
    // Two granites parted by one long arc, the lighter part widening towards the foot.
    :cover==='oblukova-dvojfarebna'?y=>w*(-.03+.27*Math.pow((y+halfD)/(2*halfD),2.2)):null;
  if(seamAt){
    const steps=48,open=gap+.002,edge=side=>Array.from({length:steps+1},(_,i)=>{const y=-halfD+2*halfD*i/steps;return new T.Vector2(seamAt(y)+side*open,y);});
    const left=new T.Shape([new T.Vector2(-halfW,-halfD),...edge(-1),new T.Vector2(-halfW,halfD)]);
    const right=new T.Shape([new T.Vector2(halfW,halfD),...edge(1).reverse(),new T.Vector2(halfW,-halfD)]);
    covers=[left,right];
    if(cover==='oblukova-dvojfarebna'){
      covers=[left];
      const accent=model.druhyKamen?[vytvorZulu(model.druhyKamen,{satin:true}),vytvorZulu(model.druhyKamen)]:[satin,polished];
      const part=add(sheet(right,model.hrubkaDosky,bevel),[accent[1],accent[0]],0,shoulder+bevel,0);
      part.rotation.x=-Math.PI/2;part.userData.part='cover';
    }
  }
  if(covers.length>1||cover==='dvojfarebna'||cover==='oblukova-dvojfarebna'){
    // The joint between slabs reads as a dark line, as the bedding shows through on a real grave.
    const joint=add(new T.PlaneGeometry(2*halfW-.02,2*halfD-.02),new T.MeshStandardMaterial({color:0x14110e,roughness:1}),0,shoulder+bevel+.003,0);
    joint.rotation.x=-Math.PI/2;joint.castShadow=false;
  }
  let bandField;
  const strip=cover==='dvojfarebna'?w*.27:0;
  if(strip){
    // The strip runs along the right edge, or where the firm places it (pas: [from, to] as fractions of the width).
    const pas=coverAssembly?.pas,x0=base?.pasVlavo?-halfW:pas?w*pas[0]:halfW-strip,x1=pas?w*pas[1]:halfW;
    covers=[];
    if(x0>-halfW+.01)covers.push(rectangle(-halfW,-halfD,x0-gap,halfD));
    if(pas){
      // Reserve the larger uninterrupted dark panel, including left-hand inlays.
      const [l,r]=x0+halfW>=halfW-x1?[-halfW,x0]:[x1,halfW];
      bandField={left:l+.04,right:r-.04};
    }
    if(x1<halfW-.01)covers.push(rectangle(x1+gap,-halfD,halfW,halfD));
    const accent=model.druhyKamen?[vytvorZulu(model.druhyKamen,{satin:true}),vytvorZulu(model.druhyKamen)]:[satin,polished];
    const band=add(sheet(rectangle(x0<=-halfW+.01?-halfW:x0+gap,-halfD,Math.min(x1,halfW),halfD),model.hrubkaDosky,bevel),[accent[1],accent[0]],0,shoulder+bevel,0);
    band.rotation.x=-Math.PI/2;band.userData.part='cover';
  }
  const dropBed=cover==='zahon-kvapka';
  const sBed=cover==='esovity-zahon';
  const sideBed=cover==='bocny-zahon'||dropBed||sBed;
  function sPath(grow){
    // A bed winding along the grave like a stream, its ends rounded, stopping short of the pedestal.
    const foot=-d*.36,head=d*.25,half=w*.13+grow,n=48,right=[],left=[];
    const centre=t=>new T.Vector2(w*(.17+.07*Math.sin(2*Math.PI*t)),foot+(head-foot)*t);
    for(let i=0;i<=n;i++){
      const t=i/n,p=centre(t),q=centre(Math.min(1,t+.01)).sub(centre(Math.max(0,t-.01))).normalize(),normal=new T.Vector2(q.y,-q.x);
      right.push(p.clone().addScaledVector(normal,half));left.push(p.clone().addScaledVector(normal,-half));
    }
    const cap=(t,from,sign)=>{const c=centre(t),out=[];for(let k=1;k<12;k++){const a=from+sign*Math.PI*k/12;out.push(new T.Vector2(c.x+half*Math.cos(a),c.y+half*Math.sin(a)));}return out;};
    const start=Math.atan2(right[n].y-centre(1).y,right[n].x-centre(1).x),end=Math.atan2(left[0].y-centre(0).y,left[0].x-centre(0).x);
    return new T.Shape([...right,...cap(1,start,1),...left.reverse(),...cap(0,end,1)]);
  }
  const bedPath=dropBed?dropPath:sBed?sPath:null;
  function dropPath(grow){
    // A drop lying along the grave, its round end towards the foot, set off the centre line.
    // Grown or shrunk about its centre so the rim, the lip and the bed never cross.
    const base=new T.Shape(),cx=-w*.17,tip=d*.30,foot=-d*.33,r=w*.16,cy=(tip+foot)/2;
    base.moveTo(cx+w*.02,tip);
    base.bezierCurveTo(cx+r*.55,d*.12,cx+r*1.05,-d*.08,cx+r,-d*.2);
    base.bezierCurveTo(cx+r*.95,foot+d*.02,cx+r*.35,foot,cx,foot);
    base.bezierCurveTo(cx-r*.6,foot,cx-r,foot+d*.06,cx-r,-d*.2);
    base.bezierCurveTo(cx-r*.95,-d*.06,cx-r*.25,d*.14,cx+w*.02,tip);
    const sx=1+grow/r,sy=1+grow/((tip-foot)/2);
    return new T.Shape(base.getPoints(24).slice(0,-1).map(p=>new T.Vector2(cx+(p.x-cx)*sx,cy+(p.y-cy)*sy)));
  }
  function opening(grow){
    if(bedPath)return bedPath(grow);
    if(!sideBed)return recess(w,d,grow);
    const path=new T.Shape();
    path.absellipse(w*.24,-d*.055,w*.145+grow,d*.31+grow,0,2*Math.PI,false,0);
    return path;
  }
  const twinBed=cover==='kvety'&&coverAssembly?.dvojityZahon;
  if(twinBed){
    const soil=new T.MeshStandardMaterial({color:0x40342a,roughness:1});
    for(const side of [-1,1]){
      const path=new T.Shape();
      const x=offset=>side*w*offset;
      path.moveTo(x(.43),-d*.31);
      path.bezierCurveTo(x(.19),-d*.18,x(.15),d*.12,x(.27),d*.25);
      path.bezierCurveTo(x(.39),d*.30,x(.46),d*.24,x(.45),d*.16);
      path.bezierCurveTo(x(.37),0,x(.40),-d*.17,x(.43),-d*.31);
      path.closePath();
      covers[0].holes.push(path);
      const bed=add(new T.ShapeGeometry(path),soil,0,shoulder-.022,0);
      bed.rotation.x=-Math.PI/2;
    }
  }else if(cover==='kvety'||sideBed){
    covers[0].holes.push(opening(bevel));
    const lip=opening(.022);
    lip.holes.push(opening(-bevel));
    add(sheet(lip,.024,.003),polished,0,top+.003,0).rotation.x=-Math.PI/2;
    const soil=new T.MeshStandardMaterial({color:0x362c21,roughness:1});
    const bed=add(new T.ShapeGeometry(opening(.012)),soil,0,shoulder-.023,0);
    bed.rotation.x=-Math.PI/2;
    const gravel=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),
      new T.MeshStandardMaterial({roughness:.95}),Math.round((sBed?1700:1100)*w));
    const pebble=new T.Object3D(),tone=new T.Color(),bedPoints=bedPath?bedPath(-.012).getPoints(40):null;
    const bedBox=bedPoints&&new T.Box2().setFromPoints(bedPoints);
    const inside=(poly,x,y)=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];
      if((a.y>y)!==(b.y>y)&&x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x)c=!c;}return c;};
    let seed=4711;
    const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    for(let i=0;i<gravel.count;i++){
      const r=.004+random()*.007;
      if(bedPath){
        let px,py,tries=0;
        do{px=bedBox.min.x+random()*(bedBox.max.x-bedBox.min.x);py=bedBox.min.y+random()*(bedBox.max.y-bedBox.min.y);tries++;}while(tries<40&&!inside(bedPoints,px,py));
        pebble.position.set(px,bed.position.y+.001,-py);
      }else if(sideBed){
        const angle=random()*Math.PI*2,radius=Math.sqrt(random())*.98;
        pebble.position.set(w*(.24+.145*radius*Math.cos(angle)),bed.position.y+.001,d*(.055+.31*radius*Math.sin(angle)));
      }else pebble.position.set((random()-.5)*w*.58,bed.position.y+.001,d*(.08+random()*.27));
      pebble.rotation.set(random()*2,random()*3,random()*2);pebble.scale.set(r,r*.5,r*.85);
      pebble.updateMatrix();gravel.setMatrixAt(i,pebble.matrix);
      tone.setScalar(.045+random()*.11);gravel.setColorAt(i,tone);
    }
    gravel.receiveShadow=true;group.add(gravel);
  }
  function markSlabs(geometry){
    if(seamAt){
      const pos=geometry.attributes.position;
      geometry.setAttribute('slabCut',new T.Float32BufferAttribute(
        Float32Array.from({length:pos.count},(_,i)=>Number(pos.getX(i)>seamAt(pos.getY(i)))),1));
    }else if(cover==='delena'||cover==='priecne-delena'||book){
      const pos=geometry.attributes.position;
      geometry.setAttribute('slabCut',new T.Float32BufferAttribute(
        Float32Array.from({length:pos.count},(_,i)=>Number(cover!=='priecne-delena'?pos.getX(i)>0:pos.getY(i)>crossSeam)),1));
    }
    return geometry;
  }
  // The narrow chamfer often projects to less than one pixel in side view.
  // A wider specular lobe keeps its highlight continuous across those pixels.
  const chamfer=polished.clone();
  chamfer.onBeforeCompile=polished.onBeforeCompile;
  chamfer.customProgramCacheKey=polished.customProgramCacheKey;
  chamfer.roughness=.24;chamfer.clearcoatRoughness=.22;
  const capPositions=[];
  for(const path of covers){
    const body=sheet(path,model.hrubkaDosky,bevel),normals=body.attributes.normal,indices=[];
    // The vertical band is polished like its chamfer (a matt band read as a pale plastic rim); a firm can ask for matnaHrana.
    const positions=body.attributes.position;
    body.clearGroups();let slot=-1;
    for(let i=0;i<normals.count;i+=3){
      const nz=normals.getZ(i);
      if(nz>.999 && normals.getZ(i+1)>.999 && normals.getZ(i+2)>.999){
        for(let j=i;j<i+3;j++)capPositions.push(positions.getX(j),positions.getY(j),0);
        continue;
      }
      const next=Math.abs(nz)>.12?0:1;
      if(next!==slot){body.addGroup(indices.length,0,next);slot=next;}
      body.groups.at(-1).count+=3;indices.push(i,i+1,i+2);
    }
    body.setIndex(indices);
    const shaped=bookLift?bendSlab(body,bookLift,{...bookGrid,base:-bevel,height:model.hrubkaDosky}):body;
    const edge=add(markSlabs(shaped),[chamfer,coverAssembly?.matnaHrana?satin:chamfer],0,shoulder+bevel,0);
    edge.rotation.x=-Math.PI/2;edge.userData.part='cover';
  }
  // Reuse the body's cap triangles so even the curved flower opening shares
  // the exact boundary vertices of the bevel and a single reflective plane.
  const cap=new T.BufferGeometry();
  cap.setAttribute('position',new T.Float32BufferAttribute(capPositions,3));
  cap.computeVertexNormals();
  // Only the upper plane reflects the scene. The reveal around it remains polished.
  const raised=(cover==='cela'||(cover==='delena'&&base?.nadstavba?.delena))&&base?.nadstavba;
  const faceGeometry=markSlabs(bookLift?bendSlab(cap,bookLift,bookGrid):cap);
  const face=raised?new T.Mesh(faceGeometry,base.kontrast&&model.druhyKamen?vytvorZulu(model.druhyKamen):polished):makeCoverFace(faceGeometry);
  face.userData.part='cover';
  // Reserve a continuous engraving field away from the split, flower bed and footing.
  const fieldWidth=w*(twinBed?.26:sBed?.36:cover==='delena'||book?.44:dropBed?.40:sideBed?.49:seamAt?.36:strip?.56:.82),
    cx=sBed?-w*.28:cover==='delena'||book?-w*.25:dropBed?w*.22:sideBed?-w*.20:seamAt?-w*.27:strip?-w*.13:0;
  let fieldHeight=d*(cover==='kvety'?.31:.50),cy=cover==='kvety'?d*.12:cover==='priecne-delena'?-d*.20:0;
  if(gravelBed){
    // Only the part of the head slab in front of the pedestal can carry lettering.
    const low=halfD-slabDepth+.035,high=halfD-pedestalReach-.035;
    fieldHeight=high-low;cy=(low+high)/2;
  }
  if(!gravelBed||fieldHeight>.2)
    face.userData.coverField={left:cx-fieldWidth/2,right:cx+fieldWidth/2,...bandField,height:fieldHeight,bottom:cy-fieldHeight/2};
  face.rotation.x=-Math.PI/2;face.position.y=top;group.add(face);
  const z=-d/2+.195,baseHeight=model.vyskaPodstavca;
  const plinthDepth=assembly?.hlbkaPodstavca??model.hlbkaPodstavca??.24;
  // The plinth always reaches past the stone on both sides, as on every photographed grave.
  // A standing stone cross beside the stele stands on the same plinth, so the plinth reaches under it too.
  const standing=obrysy[shape]?.cross?.style==='stone'?obrysy[shape].cross:null;
  const reach=standing?tabletSize(model,type,shape).width*crossSpan(obrysy[shape])/2:0;
  // As on the photographed graves, the base is barely wider than the stele: 3 cm a side.
  // A separate stone beside the stele (a narrow cross stone, `zadne` with `samostatny`) stands on the same plinth:
  // the plinth then spans both stones, 3 cm past each outer edge, and sits off-centre under the pair.
  const apart=(obrysy[shape]?.detaily?.zadne??[]).filter(z=>z.samostatny).flatMap(z=>z.body.map(([x])=>x));
  let plinth=assembly?.podstavec!=null?w*assembly.podstavec:Math.min(w*.985,Math.max(tabletSize(model,type,shape).width+.06,reach*2+.06));
  if(model.minPodstavec)plinth=Math.max(plinth,w*model.minPodstavec);
  // Some catalogue stones stand off-centre on their plinth (the photo shows more plinth on one side).
  let plinthShift=model.posunPodstavca??0;
  if(apart.length){
    const {width,offsetX=0}=tabletSize(model,type,shape);
    const half=width/2,lo=Math.min(-1,...apart)*half,hi=Math.max(1,...apart)*half;
    plinth=hi-lo+.06;plinthShift=(lo+hi)/2+offsetX;
  }
  // A stele set straight into the head of the grave (plinth height 0) has no plinth at all.
  if(baseHeight>0){
    const mats=signature?.tmavyPodstavec?tabletFaces:faces;
    if(base?.sokelVrstvy){
      // Each course is measured from the same centre line. The overhanging
      // light shelf and the narrower dark footing share contact planes.
      let level=top;
      for(const row of base.sokelVrstvy){
        const thickness=baseHeight*row.podiel;
        block(plinth*row.sirka,thickness,plinthDepth*row.hlbka,level,z,row.svetla?faces:mats).position.x=plinthShift;
        level+=thickness;
      }
    }else{
      const foot=base?.stupen??0;
      if(foot)block(plinth,foot,plinthDepth,top,z,mats).position.x=plinthShift;
      block(plinth-(foot ? .048 : 0),baseHeight-foot,plinthDepth-(foot ? .032 : 0),top+foot,z,mats).position.x=plinthShift;
    }
    // Occlusion under the plinth on the cover and under the stele on the plinth.
    group.add(contactShade(plinth*.98,plinthDepth*.96,top+.0009,z,.07,.42));
    group.children.at(-1).position.x=plinthShift;
  }
  {
    const {width:stoneWidth}=tabletSize(model,type,shape);
    group.add(contactShade(Math.min(plinth,stoneWidth)*.96,model.hrubkaStely*1.5,top+baseHeight+.0009,z,.035,.48));
  }
  let lift=bookLift,platform;
  if(raised){
    const edge=.004,half=w*raised.sirka/2,mid=w*(raised.posun??0);
    const rear=z+plinthDepth/2+(raised.medzera??.015),front=d/2-raised.odstup;
    const h=raised.vyska,len=front-rear,center=(front+rear)/2;
    const side=add(blockGeometry(2*half,h,len,edge,true),[polished,polished],mid,top+h/2,center);
    side.userData.part='cover';
    const plane=new T.PlaneGeometry(2*(half-edge),len-2*edge);
    plane.translate(mid,-center,0);
    const lid=makeCoverFace(plane);
    lid.rotation.x=-Math.PI/2;lid.position.y=top+h;lid.receiveShadow=true;
    lid.userData.part='cover';
    lid.userData.coverField={left:mid-half+.04,right:mid+half-.04,height:len*.76,bottom:-center-len*.38};
    delete face.userData.coverField;
    group.add(lid);
    const shade=contactShade(half*2,len,top+.0007,center,.022,.42);
    shade.position.x=mid;group.add(shade);
    platform={left:mid-half,right:mid+half,rear,front};
    lift=(x,y)=>Math.abs(x-mid)<=half&&-y>=rear&&-y<=front?h:0;
  }
  if(coverAssembly?.stredovaDoska && cover==='cela'){
    const inset=rectangle(-w*.37,-d*.325,w*.37,d*.325);
    const panel=add(sheet(inset,.028,.003),faces,0,top+.003,d*.045);
    panel.rotation.x=-Math.PI/2;
    panel.userData.coverField={left:-w*.31,right:w*.31,height:d*.47,bottom:-d*.235};
    delete face.userData.coverField;
  }
  if(isStudioProfile(shape) && model.detailStely){
    const detail=model.detailStely;
    // The narrow reveal separates the writing tablet from its recessed backing.
    const depth=model.hrubkaStely*.60;
    const back=block(w*detail.sirka,h*detail.vyska,depth,top+baseHeight,z-model.hrubkaStely/2-depth/2,tabletFaces===faces?satin:tabletFaces[1]);
    back.position.x=w*detail.posun;
  }
  addTablet(model.hrubkaStely,top+baseHeight,z,shape==='kniha'?-.018:0);
  // Decorations read the free surfaces of the grave from here.
  // A wide plinth (`nesieDoplnky`: the lantern's distance from the axis, in grave widths) carries the vase and lantern;
  // `vymenDoplnky` puts the lantern on the left, as some photos show.
  const carries=baseHeight>0&&assembly?.nesieDoplnky?{top:top+baseHeight,front:z+plinthDepth/2,x:assembly.nesieDoplnky,swap:!!assembly.vymenDoplnky}:null;
  group.userData.surface={top,plinth:carries,lift,platform,pedestalFront:z+plinthDepth/2,
    gravelFrom:gravelBed?-halfD+slabDepth:null,gravelTop:shoulder+.004,
    recess:cover==='kvety'?{x0:-w*.29,x1:w*.29,z0:d*.08,z1:d*.35}
      :sBed?{x0:-w*.04,x1:w*.38,z0:-d*.38,z1:d*.47}
      :dropBed?{x0:-w*.30,x1:-w*.04,z0:-d*.12,z1:d*.30}
      :sideBed?{x0:w*.095,x1:w*.385,z0:-d*.255,z1:d*.365}:null};
  return group;
}

// The crosses of the P3M photographs: an engraved outline cross on the bell, and a standing
// stone cross beside the drop. Coordinates are read off the photographs.
function catalogueCross(stela,sw,h,standing){
  const face=stela.userData.face,X=v=>v*sw/2,Y=v=>v*h,mats=stela.material;
  face.left=X(-.4);
  if(!standing){
    const cx=X(-.66),a=X(.05),b=Y(.028),barY=Y(.72),l=X(-.84),r=X(-.48),top=Y(.9),bottom=Y(.12);
    const crossShape=(inset)=>{
      const s=new T.Shape(),i=inset;
      s.moveTo(cx-a+i,bottom+i);s.lineTo(cx+a-i,bottom+i);s.lineTo(cx+a-i,barY-b+i);s.lineTo(r-i,barY-b+i);
      s.lineTo(r-i,barY+b-i);s.lineTo(cx+a-i,barY+b-i);s.lineTo(cx+a-i,top-i);s.lineTo(cx-a+i,top-i);
      s.lineTo(cx-a+i,barY+b-i);s.lineTo(l+i,barY+b-i);s.lineTo(l+i,barY-b+i);s.lineTo(cx-a+i,barY-b+i);s.closePath();return s;
    };
    const ring=crossShape(0);ring.holes.push(crossShape(.0055));
    // A sandblasted cut shows pale on dark granite and dark on pale granite, as in the workshop.
    const pale=(Array.isArray(mats)?mats[0]:mats).userData?.luma>.42;
    const line=new T.Mesh(new T.ShapeGeometry(ring),new T.MeshStandardMaterial({color:pale?0x3b3733:0xd8d3c7,roughness:.6,metalness:.04}));
    line.position.z=face.z+.0008;stela.add(line);return;
  }
  const d=.05,stone=Array.isArray(mats)?mats:[mats];
  const bar=(x0,x1,y0,y1)=>{
    const m=new T.Mesh(blockGeometry(x1-x0,y1-y0,d,.005,false),stone);
    m.position.set((x0+x1)/2,(y0+y1)/2,face.z+d/2);m.castShadow=m.receiveShadow=true;stela.add(m);
  };
  bar(X(-.813),X(-.697),Y(.3),Y(.99));
  bar(X(-.99),X(-.48),Y(.752),Y(.828));
}

// The same stone a shade paler, as a differently finished or a second, grey granite reads beside it.
function lighter(material,lift){
  const m=material.clone();m.customProgramCacheKey=()=>material.customProgramCacheKey()+'-lift'+lift;
  m.onBeforeCompile=(shader,renderer)=>{material.onBeforeCompile(shader,renderer);if(shader.uniforms.stoneLift)shader.uniforms.stoneLift.value+=lift;};
  m.userData={...material.userData};return m;
}

// Fixed-colour sandblasted inlays keep their fine mineral texture on the edges as well.
// The two pieces of the cross have a brushed finish along their own long axis.
function brushedBronze(axis){
  const mat=new T.MeshStandardMaterial({color:0xe3aa45,metalness:.53,roughness:.39});
  mat.customProgramCacheKey=()=>'bronze-'+axis;
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 grain;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\ngrain='+(axis==='zvislo'?'vec2(abs(normal.x)>.7?position.z:position.x,position.y)':'vec2(abs(normal.y)>.7?position.z:position.y,position.x)')+';');
    shader.fragmentShader='varying vec2 grain;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      // Hammer marks split and merge along the long axis of each arm.
      float p=grain.x+.003*sin(24.*grain.y+sin(103.*grain.x))
                      +.0013*sin(48.*grain.y+grain.x*231.)+.0006*sin(116.*grain.y);
      float footprint=fwidth(p);
      float broad=sin(543.*p+1.6*sin(112.*p+23.*grain.y));
      float fine=sin(1533.*p+2.1*broad)+.54*sin(2600.*p-1.6*broad);
      float grooves=.48*broad*(1.-smoothstep(.002,.009,footprint))
                   +.38*fine*(1.-smoothstep(.0008,.004,footprint));
      diffuseColor.rgb*=max(.13,1.+grooves);
    `);
  };
  return mat;
}

function mineralFinish(color,polished){
  const mat=new T.MeshStandardMaterial({color,roughness:polished?.19:.61});
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 mineralPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nmineralPoint=position;');
    shader.fragmentShader='varying vec3 mineralPoint;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 cell=floor(mineralPoint*355.);
      vec3 n=fract(cell*vec3(.1031,.1030,.0973));
      n+=dot(n,n.yzx+33.33);
      float grit=fract((n.x+n.y)*n.z)-.5;
      float fade=1.-smoothstep(.002,.007,length(fwidth(mineralPoint)));
      diffuseColor.rgb*=1.+grit*fade*.72;
    `);
  };
  return mat;
}

// Sweep a rounded stone profile between two measured boundaries, bottom to top.
// Rows carry the two endpoints, local crown height and its position across the roll.
function rolledStone(rows,X,Y,front,back,cut,steps=cut?48:24){
  const pos=[];
  for(const rear of [false,true]){
    for(const [a,b,c,d,r,peak] of rows){
      const width=Math.hypot(X(c-a),Y(d-b)),height=(b+d)/2;
      const depth=cut?cut.hlbka*T.MathUtils.smoothstep(Math.min(height,cut.vrch-height),0,.06):0;
      for(let j=0;j<=steps;j++){
        const f=j/steps,u=(1-Math.cos(Math.PI*f))/2;
        const t=u<peak?u/peak:(1-u)/(1-peak);
        // Keep the V-cut at a fixed physical width on the narrowing rib.
        const groove=cut?Math.max(0,1-Math.abs(u-cut.os)*width/cut.polomer):0;
        const lift=r*Math.sqrt(Math.max(0,t*(2-t)))-depth*groove;
        pos.push(X(a+(c-a)*u),Y(b+(d-b)*u),rear?back:front+lift);
      }
    }
  }
  return closedGrid(pos,steps,rows.length);
}

// The fan is one continuous stone. Adjacent ribs share their valley vertices,
// and the scallops at the free end run through the whole thickness.
function stoneFan(spec,X,Y,front,back){
  const rails=spec.drahy.map(path=>new T.CubicBezierCurve(...path.map(([x,y])=>new T.Vector2(X(x),Y(y)))));
  const pos=[],steps=12,rows=76;
  for(const rear of [false,true]){
    for(let i=0;i<rows;i++){
      const t=i/rows,section=rails.map(path=>path.getPoint(t));
      for(let k=0;k<section.length-1;k++){
        const a=section[k],b=section[k+1];
        const width=a.distanceTo(b);
        for(let j=k?1:0;j<=steps;j++){
          const u=j/steps,round=4*u*(1-u);
          const edge=round*spec.obluk[k]*(1-t)**4;
          const lift=Math.min(spec.vyska,width*.44)*round*(1-t*t);
          pos.push(a.x+(b.x-a.x)*u-edge,a.y+(b.y-a.y)*u,rear?back:front+lift);
        }
      }
    }
  }
  return closedGrid(pos,steps*(rails.length-1),rows);
}

function closedGrid(pos,steps,rows){
  const idx=[],stride=steps+1,layer=stride*rows;
  const quad=(a,b,c,d)=>idx.push(a,b,d,b,c,d);
  for(let i=0;i<layer-stride;i++){
    if(i%stride===steps)continue;
    quad(i,i+1,i+stride+1,i+stride);
    quad(layer+i,layer+i+stride,layer+i+stride+1,layer+i+1);
  }
  // Duplicate the rim so the polished face and the square-cut ends shade separately.
  const sides=new Map();
  function side(i){
    if(!sides.has(i)){
      sides.set(i,pos.length/3);
      pos.push(pos[3*i],pos[3*i+1],pos[3*i+2]);
    }
    return sides.get(i);
  }
  const seal=(a,b)=>quad(side(b),side(a),side(a+layer),side(b+layer));
  for(let i=0;i<layer-stride;i+=stride){
    seal(i+stride,i);seal(i+steps,i+stride+steps);
  }
  for(let j=0;j<steps;j++){
    seal(j,j+1);seal(layer-steps+j,layer-stride+j);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setIndex(idx);g.computeVertexNormals();
  return g;
}

// Use the x distance as a lower bound when projecting many vertices onto one rim.
// Equal distances must resolve to the first original point, as in a linear scan.
function contourLookup(ring){
  const order=ring.map((_,i)=>i).sort((a,b)=>ring[a].x-ring[b].x);
  return p=>{
    let lo=0,hi=order.length;
    while(lo<hi){
      const mid=(lo+hi)>>>1;
      if(ring[order[mid]].x<p.x)lo=mid+1;else hi=mid;
    }
    let best=0,d=Infinity;
    for(let step=-1;step<=1;step+=2){
      for(let j=step<0?lo-1:lo;j>=0&&j<order.length;j+=step){
        const i=order[j],q=ring[i],dx=q.x-p.x;
        if(dx*dx>d)break;
        const e=q.distanceToSquared(p);
        if(e<d||(e===d&&i<best)){best=i;d=e;}
      }
    }
    return best;
  };
}

// Details read off a firm's photograph, all in the traced contour's units (x: -1..1 of the half-width, y: 0..1 of
// the height): a raised medallion that carries the lettering, engraved rings, a cross, a raised central strip
// ending in a point, and a raised wing. Each sits on the surface it belongs to.
function tracedDetails(stela,sw,h,spec,stoneMats,path,second,baseStone){
  // On a rock stele the lettering and carvings sit on the polished plate set into the split face.
  const carrier=stela.userData.face?stela:stela.userData.nesie??stela;
  const X=v=>v*sw/2,Y=v=>v*h,face=carrier.userData.face,mats=Array.isArray(stoneMats)?stoneMats:[stoneMats,stoneMats];
  const pale=mats[0].userData?.luma>.42;
  const gold=new T.MeshStandardMaterial({color:0xc8a45c,metalness:.85,roughness:.28});
  const cut=new T.MeshStandardMaterial({color:pale?0x3b3733:0xcfcac0,roughness:.62,metalness:.04});
  const dark=new T.MeshStandardMaterial({color:0x151412,roughness:.72});
  // A V-cut groove on polished stone shows mostly as a soft grey line, not as white paint.
  const groove=new T.MeshStandardMaterial({color:pale?0x55514c:0x67645f,roughness:.45,metalness:.05});
  const tone=c=>c==='zlata'?gold:c==='tmava'?dark:c==='seda'?groove:cut;
  const hosts={tvar:{mesh:carrier,z:face.z}};
  const V=([x,y])=>new T.Vector2(X(x),Y(y));
  // Project the same photographed grain across the insert and all its raised veins.
  const relief=spec.vlozky?.find(v=>v.razba?.obraz)?.razba;
  let reliefMaterial;
  if(relief){
    const image=new Image(),map=new T.Texture(image);
    map.colorSpace=T.SRGBColorSpace;
    reliefMaterial=new T.MeshStandardMaterial({color:0x485448,roughness:.55});
    image.src=relief.obraz;
    const ready=image.decode().then(()=>{
      map.needsUpdate=true;
      reliefMaterial.color.set(0xffffff);
      reliefMaterial.map=map;
      reliefMaterial.bumpMap=map;
      reliefMaterial.bumpScale=.002;
      reliefMaterial.needsUpdate=true;
      window.dispatchEvent(new Event('studio-redraw'));
    },()=>{});
    pendingDecals.add(ready);
    ready.finally(()=>pendingDecals.delete(ready));
  }
  // Long straight runs (the foot) are subdivided, so a step line meets the edge where it is drawn, not at the corner.
  const outline=shape=>{const r=shape.getPoints();if(r.length>1&&r[0].distanceTo(r.at(-1))<1e-6)r.pop();
    const out=[];r.forEach((p,i)=>{const q=r[(i+1)%r.length],n=Math.ceil(p.distanceTo(q)/.008);
      for(let k=0;k<n;k++)out.push(p.clone().lerp(q,k/n));});return out;};
  const ring=outline(path);
  const nearest=(pts,p)=>{let best=0,d=Infinity;pts.forEach((q,i)=>{const e=q.distanceToSquared(p);if(e<d){d=e;best=i;}});return best;};
  const area=pts=>pts.reduce((s,p,i)=>{const q=pts[(i+1)%pts.length];return s+p.x*q.y-q.x*p.y;},0)/2;
  // Steps cut into the face, not through the stone: each line splits off the smaller part of the face,
  // which stands back by `hlbka` more than the part before it, as on a shell-cut or notched stone.
  const steps=spec.stupne;
  if(steps){
    const opts=stela.geometry.parameters.options,b=opts.bevelThickness,depth=opts.depth+2*b,r=steps.hlbka??.01;
    // Each line cuts the piece split off by the line before it, or with `odPredu` the front piece again,
    // so ribbons can fan out on both sides of a shell; `urovne` sets how many steps back each new piece stands.
    let rest=ring,front=ring,restKey='stupen0',restLevel=0;
    steps.ciary.forEach((line,k)=>{
      const fromFront=k>0&&steps.odPredu?.includes(k),src=fromFront?front:rest;
      const srcKey=fromFront?'stupen0':restKey,srcLevel=fromFront?0:restLevel;
      // A smooth step follows a spline through its points; otherwise the points are joined straight (a sharp crack).
      const cut=steps.hladke?new T.SplineCurve(line.map(V)).getPoints(80):line.map(V),n=src.length,a=nearest(src,cut[0]),e=nearest(src,cut.at(-1));
      // A line that grazes the edge may stray outside the stone; only its points inside it are kept.
      const inside=q=>{let c=false;for(let i=0,j=n-1;i<n;j=i++){const A=src[i],B=src[j];
        if((A.y>q.y)!==(B.y>q.y)&&q.x<(B.x-A.x)*(q.y-A.y)/(B.y-A.y)+A.x)c=!c;}return c;};
      const mid=cut.slice(1,-1).filter(inside);cut.length=0;cut.push(src[a].clone(),...mid,src[e].clone());
      const walk=(from,to)=>{const out=[];for(let i=from;;i=(i+1)%n){out.push(src[i]);if(i===to)break;}return out;};
      const one=[...cut,...walk(e,a).slice(1,-1)],two=[...cut.slice().reverse(),...walk(a,e).slice(1,-1)];
      // `strana` names the side that steps back (a fan of ribbons narrowing towards one edge); otherwise the smaller part does.
      const cx=pts=>pts.reduce((t,p)=>t+p.x,0)/pts.length;
      // `strany` may name it per line, e.g. a centre panel set back between two halves standing in front of it.
      const side=steps.strany?.[k]??steps.strana;
      const back=side?(cx(one)<cx(two))===(side==='lava'):Math.abs(area(one))<Math.abs(area(two));
      const [keep,off]=back?[two,one]:[one,two];
      const piece=(pts,d)=>sheet(new T.Shape(pts),d,b);
      const level=steps.urovne?.[k]??srcLevel+1;
      if(srcKey==='stupen0'){stela.geometry.dispose();stela.geometry=piece(keep,depth);front=keep;}
      else hosts[srcKey].mesh.geometry=(hosts[srcKey].mesh.geometry.dispose(),piece(keep,depth-srcLevel*r));
      // `svetlost` lifts each step a little more than the one in front, so black ribs of a shell read apart.
      const lift=(steps.svetlost??0)*level,mat=lift?(Array.isArray(stela.material)?stela.material.map(mm=>lighter(mm,lift)):lighter(stela.material,lift)):stela.material;
      const m=new T.Mesh(piece(off,depth-level*r),mat);m.castShadow=m.receiveShadow=true;stela.add(m);
      // `hrana` draws the polished arris of each rib as a thin light line, as it catches the light on a shell.
      if(steps.hrana){
        // The arris shows just beside the step, so the line is moved off the cut past the front piece's rounded edge.
        const w=steps.hrana.sirka??.004,offIn=q=>{let c=false;for(let i=0,j=off.length-1;i<off.length;j=i++){const A=off[i],B=off[j];
          if((A.y>q.y)!==(B.y>q.y)&&q.x<(B.x-A.x)*(q.y-A.y)/(B.y-A.y)+A.x)c=!c;}return c;};
        const nrm=i=>{const p=cut[Math.max(0,i-1)],q=cut[Math.min(cut.length-1,i+1)];return new T.Vector2(p.y-q.y,q.x-p.x).normalize();};
        const mi=cut.length>>1,sg=offIn(cut[mi].clone().addScaledVector(nrm(mi),b+w))?1:-1;
        // The line is only a play of light on the face: it stops short of the outline so it never stands past the stone.
        const full=cut.map((p,i)=>p.clone().addScaledVector(nrm(i),sg*(b+w/2)));
        const run=[0];for(let i=1;i<full.length;i++)run.push(run[i-1]+full[i].distanceTo(full[i-1]));
        const stop=Math.max(.02,4*(b+w)),total=run.at(-1);
        let line=full.filter((p,i)=>run[i]>stop&&run[i]<total-stop);
        if(line.length<4)line=full.slice(1,-1);
        const tube=new T.TubeGeometry(new T.CatmullRomCurve3(line.map(p=>new T.Vector3(p.x,p.y,0))),100,w/2,6,false);
        tube.scale(1,1,.25);const hf=steps.hrana.farba??'seda',edge=new T.Mesh(tube,hf[0]==='#'?new T.MeshStandardMaterial({color:hf,roughness:.4}):tone(hf));edge.position.z=face.z-level*r+.0008;stela.add(edge);
      }
      hosts['stupen'+(k+1)]={mesh:m,z:face.z-level*r,local:true};
      rest=off;restKey='stupen'+(k+1);restLevel=level;
    });
    // Ornaments on a step are placed in the stele's own coordinates, so they hang on the stele at the step's depth.
    for(const key in hosts)if(hosts[key].local)hosts[key]={mesh:stela,z:hosts[key].z};
    hosts.vyrez=hosts.stupen1;
  }
  // A chamfer along part of the edge: the face is cut back at an angle there instead of the plain rounded arris.
  // `skosenie` may also be a list, e.g. the same chamfer down both sides; a piece behind the stele (`zadne`) may
  // carry its own.
  const chamfer=(g,ring,bevels)=>{
    if(!bevels.length)return;
    const nearestOnRing=contourLookup(ring);
    const unmoved=g.attributes.position.array.slice(),opts=g.parameters.options,b=opts.bevelThickness,front=opts.depth;
    const s=[0];for(let i=1;i<ring.length;i++)s.push(s[i-1]+ring[i].distanceTo(ring[i-1]));
    const L=s.at(-1)+ring.at(-1).distanceTo(ring[0]),sign=area(ring)>0?1:-1;
    const inward=ring.map((p,i)=>{const q=ring[Math.min(ring.length-1,i+8)],o=ring[Math.max(0,i-8)];
      return new T.Vector2(-(q.y-o.y),q.x-o.x).normalize().multiplyScalar(sign);});
    for(const bevel of bevels){
      // The chamfer runs forward along the outline from `od` to `do`, across the start of the outline if need be.
      const ia=nearestOnRing(V(bevel.od)),ib=nearestOnRing(V(bevel.do));
      const along=t=>((t-s[ia])%L+L)%L,span=along(s[ib])||L;
      // `sirka` and `hlbka` may be a profile along the run: points [u,value] (u = 0 at `od`, 1 at `do`) or
      // [x,y,value] on the outline itself. The value follows a smooth curve through them that never overshoots,
      // flat at both ends, so the chamfer comes in and runs out gently instead of appearing all at once.
      const curve=v=>{
        if(!Array.isArray(v)||!Array.isArray(v[0]))return null;
        const k=v.map(q=>[q.length>2?Math.min(1,along(s[nearestOnRing(V(q))])/span):q[0],q.at(-1)]).sort((a,c)=>a[0]-c[0]);
        if(k.length<2)return()=>k[0][1];
        const n=k.length,d=[];for(let i=0;i<n-1;i++)d.push((k[i+1][1]-k[i][1])/Math.max(1e-9,k[i+1][0]-k[i][0]));
        const m=k.map((_,i)=>i===0||i===n-1||d[i-1]*d[i]<=0?0:(d[i-1]+d[i])/2);
        for(let i=0;i<n-1;i++){if(!d[i]){m[i]=m[i+1]=0;continue;}const a=m[i]/d[i],c=m[i+1]/d[i],r=a*a+c*c;
          if(r>9){const f=3/Math.sqrt(r);m[i]=f*a*d[i];m[i+1]=f*c*d[i];}}
        return u=>{
          if(u<=k[0][0])return k[0][1];if(u>=k[n-1][0])return k[n-1][1];
          let i=0;while(u>k[i+1][0])i++;
          const h=Math.max(1e-9,k[i+1][0]-k[i][0]),t=(u-k[i][0])/h,t2=t*t,t3=t2*t;
          return (2*t3-3*t2+1)*k[i][1]+(t3-2*t2+t)*h*m[i]+(-2*t3+3*t2)*k[i+1][1]+(t3-t2)*h*m[i+1];
        };
      };
      const sirka=bevel.sirka??.03,wc=curve(sirka),dc=curve(bevel.hlbka);
      // `sirka` may also be [from,to]: the chamfer widens or narrows evenly along its run.
      const sir=[sirka].flat(),wideAt=u=>wc?Math.max(0,wc(u)):sir.length>1?sir[0]+(sir[1]-sir[0])*Math.min(1,u):sir[0];
      // With a width profile a plain `hlbka` is the depth at the widest point; the cut grows shallower with the width.
      const wmax=wc?Math.max(1e-9,...sirka.map(q=>q.at(-1))):1,deepAt=u=>dc?Math.max(0,dc(u)):wc?(bevel.hlbka??.025)*wideAt(u)/wmax:bevel.hlbka??.025;
      // `nabeh` may be [start,end]: 0 at an end lets the chamfer run out at full width there, e.g. up to the top edge.
      // A width profile does its own easing, so it needs none unless asked for.
      const [r0,r1=r0]=[bevel.nabeh??(wc?0:.05)].flat(),weight=t=>{const a=along(t);if(a>span)return 0;const u=Math.max(0,Math.min(r0>0?a/r0:1,r1>0?(span-a)/r1:1));return u>=1?1:u*u*(3-2*u);};
      const pos=g.attributes.position,p=new T.Vector2();
      for(let v=0;v<pos.count;v++){
        const z=pos.getZ(v);if(z<front-1e-5)continue;
        p.set(pos.getX(v),pos.getY(v));const i=nearestOnRing(p),w=weight(s[i]);if(!w)continue;
        const t=Math.min(1,Math.max(0,(z-front)/b)),u=Math.min(1,along(s[i])/span);
        const wide=wideAt(u),deep=deepAt(u);pos.setXYZ(v,p.x+inward[i].x*wide*w*t,p.y+inward[i].y*wide*w*t,z-deep*w*(1-t));
      }
      pos.needsUpdate=true;g.computeVertexNormals();
    }
    // The front face is laid out afresh over its moved rim: the old triangles, stretched over a wide chamfer near a
    // corner, would fold over it and hide it there.
    const pos=g.attributes.position,uv=g.attributes.uv,top=front+b;
    const tris=[],rim=new Map();
    for(let v=0;v<pos.count;v+=3){
      if(![0,1,2].every(k=>Math.abs(unmoved[(v+k)*3+2]-top)<1e-6))continue;
      tris.push(v);
      for(let k=0;k<3;k++){const i=(v+k)*3,key=unmoved[i].toFixed(5)+','+unmoved[i+1].toFixed(5);
        if(!rim.has(key))rim.set(key,{at:nearestOnRing(new T.Vector2(unmoved[i],unmoved[i+1])),p:new T.Vector2(pos.getX(v+k),pos.getY(v+k))});}
    }
    const contour=[...rim.values()].sort((a,c)=>a.at-c.at).map(r=>r.p),faces=T.ShapeUtils.triangulateShape(contour,[]);
    if(faces.length===tris.length){
      faces.forEach((f,j)=>{
        const [a,c,e]=f.map(i=>contour[i]),turn=(c.x-a.x)*(e.y-a.y)-(c.y-a.y)*(e.x-a.x),q=turn<0?[a,e,c]:[a,c,e];
        q.forEach((pt,k)=>{pos.setXYZ(tris[j]+k,pt.x,pt.y,top);uv?.setXY(tris[j]+k,pt.x,pt.y);});
      });
      pos.needsUpdate=true;if(uv)uv.needsUpdate=true;g.computeVertexNormals();
    }
    // A shallow, tapered cut in a solid front. Replace the cap with a ring and
    // two sloping facets that meet below the original surface, using its stone.
    if(g===stela.geometry&&spec.zarez&&!path.holes.length&&faces.length===tris.length&&tris.length){
      const {okraj,hlbka}=spec.zarez;
      const lip=okraj.map(V),outline=contour.concat(lip);
      const cap=T.ShapeUtils.triangulateShape(contour,[lip]).map(f=>f.map(i=>outline[i]));
      const centre=lip[0].clone().lerp(lip[2],.5);
      // The midpoint of the two ends defines the valley. The lip is a narrow diamond.
      for(let i=0;i<4;i++)cap.push([lip[i],lip[(i+1)%4],centre]);
      const vertices=[],tex=[];
      for(const [a,b,c] of cap){
        const ccw=(b.x-a.x)*(c.y-a.y)>(b.y-a.y)*(c.x-a.x);
        for(const v of ccw?[a,b,c]:[a,c,b]){
          vertices.push(v.x,v.y,top-(v===centre?hlbka:0));tex.push(v.x,v.y);
        }
      }
      // The cap triangles need not be contiguous in ExtrudeGeometry.
      const extra=cap.length-tris.length;
      if(extra<0)return;
      const xyz=new Float32Array(pos.array.length+extra*9),st=new Float32Array(uv.array.length+extra*6);
      xyz.set(pos.array);st.set(uv.array);
      cap.forEach((_,i)=>{
        const start=tris[i]??pos.count+(i-tris.length)*3;
        xyz.set(vertices.slice(i*9,i*9+9),3*start);st.set(tex.slice(i*6,i*6+6),2*start);
      });
      g.setAttribute('position',new T.BufferAttribute(xyz,3));
      g.setAttribute('uv',new T.BufferAttribute(st,2));
      g.deleteAttribute('normal');g.computeVertexNormals();
      if(extra>0)g.addGroup(pos.count,extra*3,0);
    }
  };
  chamfer(stela.geometry,ring,[spec.skosenie??[]].flat());
  // A raised part: buried 4 mm in the surface under it, standing out by `out`, with a small polished arris.
  const raise=(shape,out,host,materials,edge=.0035)=>{
    const m=new T.Mesh(sheet(shape,out+.004,edge),materials);
    m.position.z=host.z-.004+edge;m.castShadow=m.receiveShadow=true;host.mesh.add(m);
    return {mesh:m,z:out+.004-edge};
  };
  // The outline moved out by `g` all round (a piece made a hair larger than the stone it covers).
  const grown=(shape,g)=>{
    const p=shape.getPoints();if(p.length>1&&p[0].distanceTo(p.at(-1))<1e-9)p.pop();
    const sg=T.ShapeUtils.isClockWise(p)?-1:1,n=p.length,out=new T.Shape();
    const nrm=(a,b)=>{const d=b.clone().sub(a).normalize();return new T.Vector2(d.y*sg,-d.x*sg);};
    p.forEach((q,i)=>{const a=nrm(p[(i+n-1)%n],q),b=nrm(q,p[(i+1)%n]),m=a.clone().add(b).normalize();
      const r=q.clone().addScaledVector(m,g/Math.max(.35,m.dot(a)));i?out.lineTo(r.x,r.y):out.moveTo(r.x,r.y);});
    out.closePath();return out;
  };
  const ellipse=([x,y,rx,ry],grow=0)=>{const e=new T.Shape();e.absellipse(X(x),Y(y),X(rx)+grow,Y(ry)+grow,0,Math.PI*2,false,0);return e;};
  const m=spec.medailon;
  if(m){
    const shape=ellipse([m.x??0,m.y,m.rx,m.ry]);
    const raised=raise(shape,m.vystup??.02,hosts.tvar,stoneMats);
    hosts.medailon=raised;
    // The lettering moves onto the medallion and keeps inside its oval.
    raised.mesh.userData.face={left:X((m.x??0)-m.rx),right:X((m.x??0)+m.rx),height:Y(m.y+m.ry),z:raised.z,contour:shape.getPoints(64)};
    delete stela.userData.face;
  }
  const p=spec.pas;
  if(p){
    // The strip runs up to the stone's own top edge and ends below in a point.
    const [x0,x1]=p.x.map(X),tipY=Y(p.dole),shoulderY=Y(p.dole+(p.hrot??.06)),inset=.004;
    const top=path.getPoints(400).filter(q=>q.x>x0&&q.x<x1&&q.y>shoulderY).sort((a,b)=>b.x-a.x);
    const pts=[new T.Vector2((x0+x1)/2,tipY),new T.Vector2(x1,shoulderY)];
    let last=-Infinity;
    for(const q of top){if(Math.abs(q.x-last)<.002)continue;last=q.x;pts.push(new T.Vector2(q.x,q.y-inset));}
    pts.push(new T.Vector2(x0,shoulderY));
    const strip=new T.Shape(pts);
    const materials=p.svetlost?stoneMats.map?.(mm=>lighter(mm,p.svetlost))??lighter(stoneMats,p.svetlost):stoneMats;
    hosts.pas=raise(strip,p.vystup??.006,hosts.tvar,materials,.002);
    // The lettering stays below the strip.
    if(stela.userData.face)stela.userData.face.height=Math.min(stela.userData.face.height,Y(p.dole+(p.textPod??.04)));
  }
  const k=spec.kridlo;
  if(k){
    const wing=new T.Shape(k.body.map(([x,y])=>new T.Vector2(X(x),Y(y))));
    // `hlbka`: the piece also reaches back that far, e.g. a cross set into a cut-out that goes right through the stele.
    const back=k.hlbka??0;
    if(k.klenba){
      // `klenba`: a cushioned piece, e.g. a heart, carved as one with the stele: a solid through its whole depth
      // whose front swells this far out of the face. A third value on each outline point (0..1) says how it meets
      // the stone there: 1 where it lies on the face, so it grows out of it with no edge at all (the swell eases up
      // over the outer `nabeh` share of the way in); 0 where it stands free above the stele's edge, so it rounds
      // over into its own upright side. The two blend along the outline, and the piece is the very same stone,
      // its grain running on from the face, so there is no seam to see.
      let rim=k.body.map(([x,y,w=0])=>Object.assign(new T.Vector2(X(x),Y(y)),{w}));
      if(T.ShapeUtils.isClockWise(rim))rim=rim.reverse();
      const c=rim.reduce((q,p)=>q.add(p),new T.Vector2()).divideScalar(rim.length),n=rim.length,pos=[],idx=[];
      stela.geometry.computeBoundingBox();
      const front=face.z,back=stela.geometry.boundingBox.min.z+.002,round=Math.min(.01,(front-back)/3),steps=36;
      const ease=t=>{const u=Math.min(1,t/(k.nabeh??.24));return u*u*(3-2*u);};
      const ring=(sc,z)=>{for(const p of rim)pos.push(c.x+(p.x-c.x)*sc,c.y+(p.y-c.y)*sc,typeof z==='function'?z(p):z);};
      ring(0,back);
      for(let r=0;r<=8;r++){const a=r/8*Math.PI/2;ring(.94+.06*Math.sin(a),back+round*(1-Math.cos(a)));}
      for(let r=0;r<=steps;r++){
        const a=r/steps*Math.PI/2,sc=Math.cos(a),lift=Math.sin(a),soft=ease(1-sc);
        ring(sc,p=>front+k.klenba*lift*(1-p.w+p.w*soft));
      }
      const count=pos.length/3/n;
      for(let r=0;r<count-1;r++)for(let j=0;j<n;j++){
        const q=r*n+j,w=r*n+(j+1)%n;idx.push(q,w,w+n,q,w+n,q+n);
      }
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);
      g.computeVertexNormals();
      const nr=g.attributes.normal,last=(count-1)*n;
      for(let j=0;j<n;j++){nr.setXYZ(j,0,0,-1);nr.setXYZ(last+j,0,0,1);}
      g.addGroup(0,idx.length,0);
      // Where the swell lies within a hair of the face it is drawn over it, so the two never flicker.
      const pieceMats=mats.map(mm=>{const l=lighter(mm,k.svetlost??0);l.polygonOffset=true;l.polygonOffsetFactor=-1;l.polygonOffsetUnits=-2;return l;});
      const m=new T.Mesh(g,pieceMats);m.castShadow=m.receiveShadow=true;stela.add(m);
      hosts.kridlo={mesh:m,z:front+k.klenba};
    }else{
      // `boky`: the piece's polished sides come out paler than its face, as on a red heart with a light rim.
      let wm=k.svetlost?mats.map(mm=>lighter(mm,k.svetlost)):mats;
      if(k.boky)wm=[wm[0],lighter(wm[1],k.boky)];
      hosts.kridlo=raise(wing,(k.vystup??.015)+back,hosts.tvar,wm,k.hrana??.003);
    }
    hosts.kridlo.mesh.position.z-=back;hosts.kridlo.z-=back;
    if(stela.userData.face)stela.userData.face.left=Math.max(stela.userData.face.left,X(Math.max(...k.body.map(([x])=>x)))+.02);
  }
  // Pieces behind the stele (`zadne`): the rolled leaves of a fan that show beside it. Each one is a slab with a
  // generously rounded arris, its back flush with the stele's back and its face set back by `ustup`, so the
  // further leaves step back in turn and only their rounded edges show around the stele.
  if(spec.zadne?.length){
    stela.geometry.computeBoundingBox();
    const {min,max}=stela.geometry.boundingBox;
    spec.zadne.forEach((z,i)=>{
      if(z.profilVlny){
        const front=max.z-z.ustup;
        const geometry=rolledStone(z.profilVlny,X,Y,front,min.z+.0005,z.rytie);
        // Ground flutes have the same grain and colour as the face. Only
        // the wider specular lobe distinguishes the curved finish.
        const material=z.rovnakyKamen?lighter(mats[0],0):lighter(mats[1],z.svetlost??0);
        if(z.rovnakyKamen)material.roughness=.39;
        const mesh=new T.Mesh(geometry,material);
        mesh.castShadow=mesh.receiveShadow=true;stela.add(mesh);
        hosts['zadne'+(i+1)]={mesh,z:front};
        return;
      }
      const pts=z.body.map(V),leaf=new T.Shape();
      leaf.moveTo(pts[0].x,pts[0].y);
      if(z.presnost>0 && pts.length>2){
        // Pôvodná vzorkovaná krivka. Na každom úseku zachovaj najväčšiu
        // odchýlku do zadanej tolerancie v jednotkách scény.
        const samples=new T.SplineCurve(pts).getPoints(96*pts.length);
        const queue=[];
        const guard=z.presnost<1e-5?Math.min(384,Math.floor(samples.length/3)):0;
        const end=samples.length-1;
        for(let i=end;i>end-guard;i--)queue.push([i-1,i]);
        queue.push([guard,end-guard]);
        for(let i=guard;i>0;i--)queue.push([i-1,i]);
        while(queue.length){
          const [i,j]=queue.pop(),a=samples[i],b=samples[j];
          if(i===j)continue;
          const dx=b.x-a.x,dy=b.y-a.y,len=dx*dx+dy*dy;
          let max=z.presnost*z.presnost,split=-1;
          for(let k=i+1;k<j;k++){
            const x=samples[k].x-a.x,y=samples[k].y-a.y;
            const t=len?Math.max(0,Math.min(1,(x*dx+y*dy)/len)):0;
            const d=(x-t*dx)**2+(y-t*dy)**2;
            if(d>max){split=k;max=d;}
          }
          if(split<0)leaf.lineTo(b.x,b.y);
          else if(z.presnost>1e-5)queue.push([split,j],[i,split]);
          else queue.push([Math.min(j,split+1),j],[split,Math.min(j,split+1)],[Math.max(i,split-1),split],[i,Math.max(i,split-1)]);
        }
      }else leaf.splineThru(pts.slice(1));leaf.closePath();
      const e=z.hrana??.012,t=Math.max(2*e+.004,max.z-(z.ustup??.02)-min.z);
      // `druhy`: a leaf cut from the companion stone (pale wings behind a dark stele).
      const m=new T.Mesh(sheet(leaf,t,e),z.druhy&&second?second:mats);
      m.position.z=min.z+e;m.castShadow=m.receiveShadow=true;stela.add(m);
      // `skosenie` on the piece: its own chamfer, set out like the stele's (od/do on its outline, sirka, hlbka...).
      if(z.skosenie)chamfer(m.geometry,outline(leaf),[z.skosenie].flat());
      // A separate stone beside the stele (a narrow cross stone) can carry its own ornament: rytiny with na:"zadne1".
      hosts['zadne'+(i+1)]={mesh:m,z:t-e};
    });
  }
  // Inlays: a band of paler stone set flush into the face, such as a grey sweep between two dark parts.
  // A raised piece (vystup) is a separate front layer: a scroll end or a wave laid over the stone; ornaments may hang on it as vlozka1, vlozka2...
  if(spec.vejar){
    stela.geometry.computeBoundingBox();
    const g=stoneFan(spec.vejar,X,Y,face.z+.001,stela.geometry.boundingBox.min.z);
    const mesh=new T.Mesh(g,mineralFinish(spec.vejar.farba,false));
    mesh.castShadow=mesh.receiveShadow=true;stela.add(mesh);
  }
  for(const rows of spec.valy??[]){
    const g=rolledStone(rows,X,Y,face.z-.0004,face.z-.004);
    const mesh=new T.Mesh(g,lighter(mats[0],.065));
    mesh.castShadow=mesh.receiveShadow=true;stela.add(mesh);
  }
  (spec.vlozky??[]).forEach((v,i)=>{
    const band=new T.Shape(v.body.map(([x,y])=>new T.Vector2(X(x),Y(y))));
    for(const hole of v.diery??[])band.holes.push(new T.Path(hole.map(V)));
    // `druhy`: the piece is cut from the companion stone (a black panel behind pale wings), not a paler cut of the face.
    const pieceStone=v.zaklad&&baseStone?baseStone:v.druhy&&second?second:stoneMats;
    const out=v.vystup??.0015,host=hosts[v.na??'tvar']??hosts.tvar;
    // Explicit relief finishes also cover the sides of through-stone inserts.
    const finish=v.vlákna?brushedBronze(v.vlákna):v.zrno?mineralFinish(v.povrch,v.lestene):v.povrch==='zlata'?gold:/^#[0-9a-f]{6}$/i.test(v.povrch??'')?
      new T.MeshStandardMaterial({color:v.povrch,roughness:.48}):null;
    const pm=pieceStone.map(mm=>finish??lighter(mm,v.svetlost??(v.druhy||v.zaklad?0:1)));
    if(v.list){
      // A leaf narrows in depth as well as width. Its edges meet the host
      // while the rounded central ridge catches light above the surface.
      const geometry=rolledStone(v.list,X,Y,host.z+.0005,host.z-.002,null,12);
      geometry.setAttribute('uv',new T.BufferAttribute(new Float32Array(2*geometry.attributes.position.count),2));
      geometry.addGroup(0,geometry.index.count,0);
      const mesh=new T.Mesh(geometry,pm);
      mesh.castShadow=mesh.receiveShadow=true;host.mesh.add(mesh);
      hosts['vlozka'+(i+1)]={mesh,z:host.z+out+.0005};
    }else if(v.skrz&&host===hosts.tvar&&host.mesh===stela){
      // `skrz`: the piece goes right through the stone (a white pillar set into a grey stele), so its own colour shows
      // on the sides and the back too. It is the stele's own shell over that part, with the same rounded arris, made
      // a hair larger so it covers the stone under it.
      stela.geometry.computeBoundingBox();
      const e=v.hranaSkrz??stela.geometry.parameters.options.bevelThickness,zb=stela.geometry.boundingBox.min.z-.0006,zf=host.z+(v.vystup??.0006);
      // Offset only the outside. A carved opening must stay clear all the way to the back.
      const shell=grown(band,.0006);
      shell.holes=band.holes;
      const m=new T.Mesh(sheet(shell,zf-zb,e),pm);
      m.position.z=zb+e;m.castShadow=m.receiveShadow=true;host.mesh.add(m);
      hosts['vlozka'+(i+1)]={mesh:m,z:zf-zb-e};
    }else if(v.oble){
      // `oble`: a piece with a round cross-section and no edge anywhere (a cross of round bars): its side rolls over
      // in a quarter circle of this radius, widest where it is drawn; a radius near half the arm's width rounds it
      // fully, and with `vystup` about the same the bar is half a round rod.
      // `oble: true` takes the radius from the piece itself: half the width of its arms (area over perimeter).
      const bp=band.getPoints(),half=Math.abs(T.ShapeUtils.area(bp))/bp.reduce((t,q,j)=>t+q.distanceTo(bp[(j+1)%bp.length]),0);
      const r=v.oble===true?half*.96:Math.min(v.oble,half*.98),geo=new T.ExtrudeGeometry(band,{depth:.001,bevelThickness:out,bevelSize:r,
        bevelOffset:-r,bevelSegments:14,steps:1,curveSegments:96});
      // The half below the face is never seen; it is pressed flat so a deep piece does not reach out of the back.
      const pz=geo.attributes.position;for(let k=0;k<pz.count;k++)if(pz.getZ(k)<-.003)pz.setZ(k,-.003);
      geo.computeVertexNormals();
      const m=new T.Mesh(geo,pm);m.position.z=host.z-.001;m.castShadow=m.receiveShadow=true;host.mesh.add(m);
      hosts['vlozka'+(i+1)]={mesh:m,z:.001+out};
    }else hosts['vlozka'+(i+1)]=raise(band,out,host,pm,v.hrana??.001);
    if(v.rezba)rezba(host.mesh,host.z+out,v.rezba,sw,h,pm[0]);
    if(v.razba && reliefMaterial){
      const mesh=hosts['vlozka'+(i+1)].mesh;
      const {position,uv}=mesh.geometry.attributes;
      const [cx,cy,sx,sy]=relief.uv;
      for(let j=0;j<position.count;j++){
        uv.setXY(j,cx+position.getX(j)*2*sx/sw,cy+position.getY(j)*sy/h);
      }
      mesh.material[0]=reliefMaterial;
    }
    // `plocha`: the piece carries the lettering (a heart set in front of the block that holds it).
    if(v.napisNaCele&&face)face.z=host.z+out;
    if(v.plocha&&face){
      const hm=hosts['vlozka'+(i+1)];
      hm.mesh.userData.face={...face,z:hm.z,contour:band.getPoints(64)};
      stela.userData.nesie=hm.mesh;delete stela.userData.face;
    }
  });
  // A domed piece of the same stone (a heart): one polished body whose rounded edge meets the face, no rim, no flat top.
  // Rings shrink toward the centre; height follows sqrt(1-s^3), so the side rises steeply and rolls over smoothly.
  for(const v of spec.vypukliny??[]){
    const host=hosts[v.na??'tvar']??hosts.tvar,pts=v.body.map(([x,y])=>[X(x),Y(y)]),n=pts.length;
    // Counter-clockwise outline, so the faces look toward the viewer.
    if(pts.reduce((t,[x,y],i)=>{const [u,w]=pts[(i+1)%n];return t+x*w-u*y;},0)<0)pts.reverse();
    let cx=0,cy=0;for(const [x,y] of pts){cx+=x/n;cy+=y/n;}
    if(v.stred){cx=X(v.stred[0]);cy=Y(v.stred[1]);}
    // Inner rings soften the outline's corners (the cleft, the tip), so no crease runs across the dome.
    const K=28,H=v.vystup??.04,levels=[pts];
    for(let k=1;k<=K;k++){let r=levels[k-1];for(let pass=0;pass<4;pass++)r=r.map(([x,y],i)=>{const [a,b]=r[(i+n-1)%n],[c,d]=r[(i+1)%n];return [(a+2*x+c)/4,(b+2*y+d)/4];});levels.push(r);}
    // `skos`: a flatter piece with a chamfered rim instead of a dome; the rim takes this share of the way to the centre.
    const dome=v.skos?s=>{const u=Math.min(1,Math.max(0,(1-s)/v.skos));return u*(2-u);}:s=>Math.sqrt(Math.max(0,1-s**3)),prof=[];
    // `zadu`: the piece fills an opening through the stone and is domed at the back as well (a heart set into a cut-out).
    if(v.zadu&&host===hosts.tvar){
      stela.geometry.computeBoundingBox();const back=stela.geometry.boundingBox.min.z-host.z,Hb=typeof v.zadu==='number'?v.zadu:H*.6;
      for(let k=K;k>=0;k--)prof.push([k,back-Hb*dome(1-k/K)+.001]);
    }
    for(let k=0;k<=K;k++)prof.push([k,H*dome(1-k/K)-.001]);
    // `oble`: a pillow seen from the side; the outline is widest halfway through the stone and rounds off to the front and back.
    if(v.oble&&v.zadu&&host===hosts.tvar){
      const zb=prof[0][1],zf=prof[prof.length-1][1],zm=(zb+zf)/2,D=(zf-zb)/2,J=2*K;prof.length=0;
      for(let j=0;j<=J;j++){const a=-Math.PI/2+Math.PI*j/J,s=Math.cos(a)**(typeof v.oble==="number"?v.oble:.55);prof.push([Math.min(K,Math.round((1-s)*K)),zm+D*Math.sin(a),s]);}
    }
    const pos=[],idx=[];
    for(const [k,z,sc] of prof){const s=sc??1-k/K;for(const [x,y] of levels[k])pos.push(cx+(x-cx)*s,cy+(y-cy)*s,z);}
    for(let j=0;j<prof.length-1;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n,c=a+n,d=b+n;idx.push(a,b,d,a,d,c);}
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);
    geo.computeVertexNormals();
    // The front's centre must face the viewer; otherwise the rings were stacked the other way round.
    if(geo.attributes.normal.getZ(pos.length/3-1)<0){const f=[];for(let i=0;i<idx.length;i+=3)f.push(idx[i],idx[i+2],idx[i+1]);geo.setIndex(f);geo.computeVertexNormals();}
    const m=new T.Mesh(geo,mats[0]);m.position.z=host.z;m.castShadow=m.receiveShadow=true;host.mesh.add(m);
  }
  // A rolled edge of the stone (the curls of a scroll): a round bar swept along a curve, its ends tapering
  // into rounded tips; `vyska` flattens or raises the bar, later bars lie in front of earlier ones.
  for(const v of spec.valceky??[]){
    const host=hosts[v.na??'tvar']??hosts.tvar;
    const curve=new T.CatmullRomCurve3(v.body.map(([x,y])=>new T.Vector3(X(x),Y(y),0)));
    const N=96,M=24,R=v.polomer??.015,hz=(v.vyska??R)/R,pos=[],idx=[];
    for(let i=0;i<=N;i++){
      const t=i/N,p=curve.getPointAt(t),tg=curve.getTangentAt(t),nx=-tg.y,ny=tg.x;
      const r=R*Math.sqrt(Math.max(0,1-Math.abs(2*t-1)**6));
      for(let j=0;j<=M;j++){const a=Math.PI*j/M;pos.push(p.x+nx*r*Math.cos(a),p.y+ny*r*Math.cos(a),r*Math.sin(a)*hz-.002);}
    }
    for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*(M+1)+j,b=a+M+1;idx.push(a,b,b+1,a,b+1,a+1);}
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();
    if(geo.attributes.normal.getZ((N>>1)*(M+1)+(M>>1))<0){const f=[];for(let i=0;i<idx.length;i+=3)f.push(idx[i],idx[i+2],idx[i+1]);geo.setIndex(f);geo.computeVertexNormals();}
    // `podklad`: the bar is cut from the piece it lies on (pale flutes on a pale fan), not from the face.
    const hm=host.mesh.material,mat=v.podklad&&hm?(Array.isArray(hm)?hm[0]:hm):mats[0];
    const m=new T.Mesh(geo,mat);m.position.z=host.z+(v.z??0);m.castShadow=m.receiveShadow=true;host.mesh.add(m);
  }
  for(const r of spec.ryhy??[]){
    const host=hosts[r.na??'tvar']??hosts.tvar,wd=r.sirka??.005;
    if(r.rez){
      // `rez`: a real V-cut (the grooves of an atelier stone, gilded or bare): two narrow facets that slope into the
      // stone, one catching the light and one in shade, instead of a painted line. `rez` may give the slope in degrees.
      const pts=r.elipsa?ellipse(r.elipsa).getPoints(96).map(q=>new T.Vector3(q.x,q.y,0)):r.body.map(([x,y])=>new T.Vector3(X(x),Y(y),0));
      const closed=Boolean(r.uzavrete||r.elipsa),curve=new T.CatmullRomCurve3(pts,closed),N=Math.max(24,Math.ceil(curve.getLength()/.003));
      const A=(typeof r.rez==='number'?r.rez:50)*Math.PI/180,pos=[],nor=[],idx=[],c=new T.Vector3(),tg=new T.Vector3();
      // A third value on the points is the cut's width there (in the units of x), so it can run out as it was measured.
      const ws=!r.elipsa&&r.body[0].length>2?r.body.map(q=>X(q[2])):null,cl=[0];
      for(let j=1;j<pts.length;j++)cl.push(cl[j-1]+pts[j].distanceTo(pts[j-1]));
      const widthAt=t=>{if(!ws)return wd;const a=t*cl.at(-1);let j=1;while(j<cl.length-1&&cl[j]<a)j++;
        const k=Math.min(1,Math.max(0,(a-cl[j-1])/Math.max(1e-9,cl[j]-cl[j-1])));return ws[j-1]+(ws[j]-ws[j-1])*k;};
      for(let i=0;i<=N;i++){
        const t=i/N;curve.getPointAt(t,c);curve.getTangentAt(t,tg);const nx=-tg.y,ny=tg.x;
        const f=r.zuzenie!=null?r.zuzenie+(1-r.zuzenie)*Math.sin(Math.PI*t):1,h=widthAt(t)/2*f;
        // left rim, centre (twice, one per facet), right rim; each facet leans toward the groove's middle.
        pos.push(c.x+nx*h,c.y+ny*h,0, c.x,c.y,0, c.x,c.y,0, c.x-nx*h,c.y-ny*h,0);
        nor.push(-nx*Math.sin(A),-ny*Math.sin(A),Math.cos(A), -nx*Math.sin(A),-ny*Math.sin(A),Math.cos(A),
          nx*Math.sin(A),ny*Math.sin(A),Math.cos(A), nx*Math.sin(A),ny*Math.sin(A),Math.cos(A));
      }
      for(let i=0;i<N;i++){const a=i*4,b=a+4;idx.push(a,b+1,b,a,a+1,b+1, a+2,b+3,b+2,a+2,a+3,b+3);}
      const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      geo.setAttribute('normal',new T.Float32BufferAttribute(nor,3));geo.setIndex(idx);
      // A bare cut shows by its two facets alone, in the stone's own tone without its grain (the facets are too narrow
      // for it); a gilded one keeps its metal.
      const hm=host.mesh.material,base=Array.isArray(hm)?hm[1]??hm[0]:hm,lu=base?.userData?.luma??.3,
        mat=r.farba?tone(r.farba).clone():new T.MeshStandardMaterial({color:new T.Color().setRGB(...Array(3).fill(Math.min(.85,lu*.95+.03+(r.svetlost??0))),T.SRGBColorSpace),roughness:.5,metalness:0});
      mat.polygonOffset=true;mat.polygonOffsetFactor=-2;mat.polygonOffsetUnits=-2;
      const m=new T.Mesh(geo,mat);m.position.z=host.z+.0003;m.receiveShadow=true;host.mesh.add(m);
      continue;
    }
    let geo;
    if(r.elipsa){const ring=ellipse(r.elipsa);ring.holes.push(ellipse(r.elipsa,-wd));geo=new T.ShapeGeometry(ring,96);}
    else{
      const curve=new T.CatmullRomCurve3(r.body.map(([x,y])=>new T.Vector3(X(x),Y(y),0)),Boolean(r.uzavrete));
      geo=new T.TubeGeometry(curve,120,wd/2,6,Boolean(r.uzavrete));
      // `zuzenie`: a hand-cut line runs out thin at both ends (the share of its full width left at the tips).
      if(r.zuzenie!=null){
        const pos=geo.attributes.position,c=new T.Vector3(),q=new T.Vector3();
        for(let i=0;i<=120;i++){
          curve.getPointAt(i/120,c);const f=r.zuzenie+(1-r.zuzenie)*Math.sin(Math.PI*i/120);
          for(let j=0;j<=6;j++){const k=i*7+j;q.fromBufferAttribute(pos,k).sub(c).multiplyScalar(f).add(c);pos.setXYZ(k,q.x,q.y,q.z);}
        }
        geo.computeVertexNormals();
      }
      geo.scale(1,1,.25);
    }
    const line=new T.Mesh(geo,tone(r.farba));line.position.z=host.z+.0008;host.mesh.add(line);
  }
  // Ornaments cut out of the firm's own photograph (a tree, lilies, a cross with rays) and laid on the face
  // exactly where the photograph shows them; bronze keeps a metallic sheen and a little relief.
  for(const o of spec.rytiny??[]){
    const host=hosts[o.na??'tvar']??hosts.tvar,[x0,x1]=o.x.map(X),[y0,y1]=o.y.map(Y);
    const image=new Image(),map=new T.Texture(image);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
    const mat=new T.MeshStandardMaterial({map,transparent:true,alphaTest:.03,depthWrite:false,roughness:o.kov?.34:.62,
      metalness:o.kov?.55:0,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
    if(o.kov){mat.bumpMap=map;mat.bumpScale=.6;}
    mat.visible=false;
    image.src=o.obraz;
    const w=x1-x0,h=y1-y0,n=matchMedia('(pointer: coarse)').matches?200:300;
    const geo=o.relief?new T.PlaneGeometry(w,h,Math.max(2,Math.round(n*Math.min(1,w/h))),Math.max(2,Math.round(n*Math.min(1,h/w)))):new T.PlaneGeometry(w,h);
    // `relief` (metres) lifts the ornament into a carved bulge: a head, a statue or a bronze rose stands out of the face.
    // The edge stays blended (not cut by an alpha test), so the ornament's outline is smooth, never stair-stepped.
    if(o.relief){mat.depthWrite=true;mat.alphaTest=.02;}
    const ready=image.decode().then(()=>{
      const tone={svetlost:o.svetlost??0,odfarbenie:o.odfarbenie??0};
      if(o.relief){carve(geo,image,o.relief);map.image=crispEdge(image,tone);}
      else if(tone.svetlost||tone.odfarbenie)map.image=crispEdge(image,tone,false);
      map.needsUpdate=true;mat.visible=true;mat.needsUpdate=true;window.dispatchEvent(new Event('studio-redraw'));},()=>{});
    pendingDecals.add(ready);ready.finally(()=>pendingDecals.delete(ready));
    const plate=new T.Mesh(geo,mat);
    plate.position.set((x0+x1)/2,(y0+y1)/2,host.z+.0009+(o.nad??0));plate.renderOrder=2;host.mesh.add(plate);
  }
  const c=spec.kriz;
  if(c){
    const host=hosts[c.na??'tvar']??hosts.tvar,x=X(c.x??0),[y0,y1]=c.y.map(Y),ay=Y(c.ramenoY),half=X(c.rameno),t=X(c.sirka??.03)/2;
    const style=c.styl??'zlaty',mat=tone(style==='zlaty'?'zlata':c.farba);
    if(style==='zlaty'){
      // A gilded cross set on the stone: two shallow polished bars.
      const bar=(w,hh,cx,cy)=>{const b=new T.Mesh(blockGeometry(w,hh,.006,.0015,false),gold);b.position.set(cx,cy,host.z+.003);b.castShadow=true;host.mesh.add(b);};
      bar(2*t,y1-y0,x,(y0+y1)/2);bar(2*half,2*t,x,ay);
    }else{
      // An engraved cross: filled, or cut as an outline.
      const cross=inset=>{const s=new T.Shape(),i=inset;
        s.moveTo(x-t+i,y0+i);s.lineTo(x+t-i,y0+i);s.lineTo(x+t-i,ay-t+i);s.lineTo(x+half-i,ay-t+i);s.lineTo(x+half-i,ay+t-i);
        s.lineTo(x+t-i,ay+t-i);s.lineTo(x+t-i,y1-i);s.lineTo(x-t+i,y1-i);s.lineTo(x-t+i,ay+t-i);s.lineTo(x-half+i,ay+t-i);
        s.lineTo(x-half+i,ay-t+i);s.lineTo(x-t+i,ay-t+i);s.closePath();return s;};
      const shape=cross(0);if(style==='obrys')shape.holes.push(cross(Math.min(t*.45,.005)));
      // `vypukly`: the cross stands out of the face in stone, with a small polished arris.
      if(style==='vypukly')raise(shape,c.vystup??.01,host,c.farba?mat:stoneMats,.002);
      else{const engraved=new T.Mesh(new T.ShapeGeometry(shape),mat);engraved.position.z=host.z+.0008;host.mesh.add(engraved);}
    }
  }
}

// Crosses and ornaments of the ISPA exclusive tablets, placed from the catalogue drawing:
// a bronze cross with roses, a stone cross standing before the stone, or a gilded engraved cross.
function catalogueOrnaments(stela,sw,h,spec){
  const face=stela.userData.face,X=v=>v*sw/2,Y=v=>v*h,mats=stela.material;
  face.left=X(spec.textLeft??-.4);
  const bronze=new T.MeshStandardMaterial({color:0x4f3720,metalness:.78,roughness:.34});
  const gold=new T.MeshStandardMaterial({color:0xc8a45c,metalness:.85,roughness:.28});
  const c=spec.cross;
  if(c){
    const stone=c.style==='stone',d=stone?.05:c.style==='gold'?.008:.038,mat=stone?(Array.isArray(mats)?mats:[mats]):c.style==='gold'?gold:bronze;
    const bar=(x0,x1,y0,y1,grain)=>{
      const m=new T.Mesh(blockGeometry(x1-x0,y1-y0,d,stone?.005:.004,false),mat);
      m.position.set((x0+x1)/2,(y0+y1)/2,face.z+d/2+.002);m.castShadow=m.receiveShadow=true;stela.add(m);
      if(!stone&&c.style!=='gold'&&grain){
        // Wood grain cast in the bronze: fine grooves along the beam.
        const groove=new T.MeshStandardMaterial({color:0x3f2d1c,metalness:.5,roughness:.6});
        const vertical=grain==='v',len=vertical?y1-y0:x1-x0,across=vertical?x1-x0:y1-y0;
        for(let i=1;i<4;i++){
          const g=new T.Mesh(new T.BoxGeometry(vertical?.0016:len*.92,vertical?len*.92:.0016,.0012),groove);
          g.position.set(vertical?x0+across*i/4:(x0+x1)/2,vertical?(y0+y1)/2:y0+across*i/4,face.z+d+.0026);stela.add(g);
        }
      }
    };
    bar(X(c.x[0]),X(c.x[1]),Y(Math.max(0,c.y[0])),Y(c.y[1]),'v');
    bar(X(c.ax[0]),X(c.ax[1]),Y(c.ay[0]),Y(c.ay[1]),'h');
  }
  // Roses: layered petals around a bud, in bronze.
  for(const [x,y,r] of spec.roses??[]){
    // A cast bronze rose: five broad outer petals, a petal swirl rising to the bud, two leaves.
    const rose=new T.Group(),R=X(r);
    for(let i=0;i<5;i++){
      const a=i/5*Math.PI*2+.3,petal=new T.Mesh(new T.SphereGeometry(1,14,10),bronze);
      petal.scale.set(R*.52,R*.40,R*.16);petal.position.set(Math.cos(a)*R*.5,Math.sin(a)*R*.5,R*.08);
      petal.rotation.z=a;petal.castShadow=true;rose.add(petal);
    }
    const swirl=[];
    for(let k=0;k<=60;k++){
      const t=k/60,ang=t*Math.PI*2*2.6,rad=R*(.62-.56*t);
      swirl.push(new T.Vector3(Math.cos(ang)*rad,Math.sin(ang)*rad,R*(.16+.30*t)));
    }
    const ribbon=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(swirl),120,R*.075,6,false),bronze);
    ribbon.scale.z=1.6;ribbon.castShadow=true;rose.add(ribbon);
    const bud=new T.Mesh(new T.SphereGeometry(R*.14,12,10),bronze);bud.position.z=R*.46;rose.add(bud);
    for(const side of [-1,1]){
      const leaf=new T.Mesh(new T.SphereGeometry(1,12,8),bronze);
      leaf.scale.set(R*.62,R*.24,R*.07);leaf.position.set(side*R*.95,-R*.55,0);leaf.rotation.z=side*.55;rose.add(leaf);
      const vein=new T.Mesh(new T.BoxGeometry(R*.9,R*.035,R*.03),bronze);vein.position.set(side*R*.95,-R*.55,R*.07);vein.rotation.z=side*.55;rose.add(vein);
    }
    rose.position.set(X(x),Y(y),face.z+.03);stela.add(rose);
  }
  const g=spec.gold;
  if(g){
    // A gilded cross engraved as a double line, with two sweeping ears of grass.
    const k=g.cross,line=.006;
    const crossShape=inset=>{
      const s=new T.Shape(),i=inset,[x0,x1]=k.x.map(X),[y0,y1]=k.y.map(Y),[a0,a1]=k.ax.map(X),[b0,b1]=k.ay.map(Y);
      s.moveTo(x0+i,y0+i);s.lineTo(x1-i,y0+i);s.lineTo(x1-i,b0+i);s.lineTo(a1-i,b0+i);s.lineTo(a1-i,b1-i);s.lineTo(x1-i,b1-i);
      s.lineTo(x1-i,y1-i);s.lineTo(x0+i,y1-i);s.lineTo(x0+i,b1-i);s.lineTo(a0+i,b1-i);s.lineTo(a0+i,b0+i);s.lineTo(x0+i,b0+i);s.closePath();return s;
    };
    const ring=crossShape(0);ring.holes.push(crossShape(line));
    const engraved=new T.Mesh(new T.ShapeGeometry(ring),gold);engraved.position.z=face.z+.0008;stela.add(engraved);
    for(const leaf of g.leaves){
      const curve=new T.CatmullRomCurve3(leaf.map(([x,y])=>new T.Vector3(X(x),Y(y),face.z+.0012)));
      const blade=new T.Mesh(new T.TubeGeometry(curve,40,.0045,6,false),gold);blade.scale.z=.25;
      blade.position.z=face.z*.75;stela.add(blade);
    }
  }
}
