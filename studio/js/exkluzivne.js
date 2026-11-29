import * as T from 'three';
import {bookLeaf} from './profily.js';

// Five multi-part monuments shared by every firm. Each is built from several
// stones: polished tablets, real split-face relief, a second granite, a glazed opening.
export const exclusiveProfiles=['dvojkamen','ramova','vlna-prierez','kniha-podstavec','srdce-dvoch','kriz-kamenny','stupne','balvan'];
export const needsSecondStone=new Set(['dvojkamen','ramova','srdce-dvoch']);

function hash(x,y,z){
  const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s);
}
function valueNoise(x,y,z){
  const xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z);
  const xf=x-xi,yf=y-yi,zf=z-zi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),w=zf*zf*(3-2*zf);
  const l=(a,b,t)=>a+(b-a)*t;
  const c=(i,j,k)=>hash(xi+i,yi+j,zi+k);
  return l(l(l(c(0,0,0),c(1,0,0),u),l(c(0,1,0),c(1,1,0),u),v),l(l(c(0,0,1),c(1,0,1),u),l(c(0,1,1),c(1,1,1),u),v),w);
}
function cleft(x,y,z){
  // Broad facets from the splitting wedge plus fine crystal chatter.
  return .62*valueNoise(x*9,y*9,z*9)+.28*valueNoise(x*23,y*23,z*23)+.10*valueNoise(x*61,y*61,z*61);
}

// A block whose sides and top are split stone. Displacement depends only on the
// position, so coincident vertices of neighbouring faces move together: no cracks.
export function splitBlock(w,h,d,{relief=.011,crown=0,seed=0}={}){
  const segments=n=>Math.max(4,Math.round(n/.012));
  const geometry=new T.BoxGeometry(w,h,d,segments(w),segments(h),segments(d));
  const p=geometry.attributes.position,v=new T.Vector3();
  const hx=w/2,hy=h/2,hz=d/2;
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i);
    if(v.y<=-hy+1e-6)continue;
    const dir=new T.Vector3(Math.sign(v.x)*Math.abs(v.x/hx)**6,Math.max(0,v.y/hy)**6,Math.sign(v.z)*Math.abs(v.z/hz)**6);
    if(dir.lengthSq()<1e-6)continue;
    dir.normalize();
    // Keep the arrises crisp near the base, rougher towards the crown.
    const rise=(v.y+hy)/h;
    let amount=(cleft(v.x+seed,v.y,v.z)-.5)*2*relief*(.55+.45*rise);
    if(crown&&v.y>hy-1e-6)amount+=(cleft(v.x*.6+seed,0,v.z*.6)-.35)*crown;
    v.addScaledVector(dir,amount);
    p.setXYZ(i,v.x,v.y,v.z);
  }
  geometry.computeVertexNormals();
  return geometry;
}

function extrude(shape,depth,bevel=.004,curveSegments=72){
  return new T.ExtrudeGeometry(shape,{depth:Math.max(.001,depth-2*bevel),bevelSize:bevel,bevelThickness:bevel,
    bevelSegments:3,steps:1,curveSegments});
}

function centred(shape){
  const points=shape.getPoints(64),xs=points.map(p=>p.x);
  const cx=(Math.min(...xs)+Math.max(...xs))/2;
  const moved=new T.Shape(shape.getPoints(160).map(p=>new T.Vector2(p.x-cx,p.y)));
  for(const hole of shape.holes)moved.holes.push(new T.Path(hole.getPoints(96).map(p=>new T.Vector2(p.x-cx,p.y))));
  return {shape:moved,cx};
}

/** Builds the monument above the pedestal. Returns true when `shape` is one of the exclusive models. */
export function exclusiveMonument(shape,c){
  if(!exclusiveProfiles.includes(shape))return false;
  const {sw,h,depth,bottom,z,faces,second,group,type}=c;
  function mesh(geometry,material,x=0,y=0,zz=0){
    const m=new T.Mesh(geometry,material);m.position.set(x,y,zz);m.castShadow=m.receiveShadow=true;group.add(m);return m;
  }
  // A polished panel that carries lettering; its outline guides the text layout.
  function tablet(path,thickness,x,y,zz,materials){
    const m=mesh(extrude(path,thickness),materials,x,y,zz-thickness/2);
    const pts=path.getPoints(64),xs=pts.map(p=>p.x),ys=pts.map(p=>p.y);
    m.userData.face={left:Math.min(...xs),right:Math.max(...xs),height:Math.max(...ys),z:thickness,contour:path.getPoints(48)};
    m.userData.part='stone';
    return m;
  }

  if(shape==='dvojkamen'){
    // A polished tablet with a softly rounded falling crown, leaning on a taller split pier of a second granite.
    const tw=sw*.70,th=h*.88,r=tw*.16,path=new T.Shape();
    path.moveTo(-tw/2,0);path.lineTo(tw/2,0);path.lineTo(tw/2,th*.84-r);
    path.quadraticCurveTo(tw/2,th*.84,tw/2-r,th*.85);
    path.bezierCurveTo(tw*.12,th*.93,-tw*.18,th*.99,-tw/2,th);path.closePath();
    tablet(path,depth,sw*.13,bottom,z+.012,faces);
    const pier=splitBlock(sw*.25,h*1.1,depth*1.55,{relief:.018,crown:.06,seed:3.1});
    mesh(pier,second[1],-sw*.36,bottom+h*.55,z-.018);
    // A slim polished seam stone ties both parts on the pedestal.
    mesh(new T.BoxGeometry(sw*.92,.028,depth*1.7),faces,0,bottom+.014,z-.004);
    return true;
  }

  if(shape==='ramova'){
    // An arched frame of the second granite holds a recessed tablet of the main stone.
    const fw=sw*.96,fh=h*1.04,border=Math.min(.085,sw*.11);
    function arch(path,inset){
      const x=fw/2-inset,b=inset*.9,s=fh*.70,top=fh-inset;
      path.moveTo(-x,b);path.lineTo(x,b);path.lineTo(x,s);
      path.bezierCurveTo(x,s+(top-s)*.62,x*.55,top,0,top);
      path.bezierCurveTo(-x*.55,top,-x,s+(top-s)*.62,-x,s);path.closePath();
    }
    const frame=new T.Shape(),opening=new T.Path();arch(frame,0);arch(opening,border);frame.holes.push(opening);
    const fd=depth*1.5;
    mesh(extrude(frame,fd,.006),second,0,bottom+.03,z-fd/2+.01);
    // Projecting sill and a crowning bead give the frame its architecture.
    mesh(new T.BoxGeometry(fw+.05,.03,fd+.03),second,0,bottom+.015,z+.01);
    const inner=new T.Shape();arch(inner,border+.004);
    const panel=tablet(inner,depth*.5,0,bottom+.03,z-.012,faces);
    panel.userData.face.height-=.02;
    return true;
  }

  if(shape==='vlna-prierez'){
    // A generous wave pierced by a teardrop window with bronze lining and tinted glass.
    const ww=sw*.98,wh=h*1.02,path=new T.Shape(),x=ww/2;
    path.moveTo(-x*.94,0);path.lineTo(x*.94,0);
    path.bezierCurveTo(x*.98,wh*.25,x,wh*.55,x*.97,wh*.74);
    path.bezierCurveTo(x*.92,wh*.98,x*.56,wh*1.01,x*.30,wh*.90);
    path.bezierCurveTo(x*.02,wh*.78,-x*.30,wh*.80,-x*.56,wh*.90);
    path.bezierCurveTo(-x*.86,wh*1.02,-x*1.02,wh*.86,-x,wh*.62);
    path.bezierCurveTo(-x*.99,wh*.40,-x*.97,wh*.20,-x*.94,0);path.closePath();
    const drop=new T.Path(),cx=x*.50,cy=wh*.66,rw=x*.15,rh=wh*.17;
    drop.moveTo(cx,cy+rh);
    drop.bezierCurveTo(cx+rw*.55,cy+rh*.55,cx+rw,cy-rh*.05,cx+rw*.82,cy-rh*.55);
    drop.bezierCurveTo(cx+rw*.55,cy-rh*1.05,cx-rw*.55,cy-rh*1.05,cx-rw*.82,cy-rh*.55);
    drop.bezierCurveTo(cx-rw,cy-rh*.05,cx-rw*.55,cy+rh*.55,cx,cy+rh);
    path.holes.push(drop);
    const thick=depth*1.35;
    const wave=tablet(path,thick,0,bottom,z,faces);
    wave.userData.face.right=cx-rw*1.25;
    const ring=drop.getPoints(80).map(p=>new T.Vector3(p.x,p.y,0));
    const rim=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(ring,true),160,.0045,8,true),
      new T.MeshStandardMaterial({color:0xb0915a,metalness:.8,roughness:.3}));
    rim.position.set(0,bottom,z+thick/2+.001);group.add(rim);
    const glassShape=new T.Shape(drop.getPoints(80));
    const glass=new T.Mesh(new T.ShapeGeometry(glassShape),new T.MeshPhysicalMaterial({
      color:0x9fc3cf,transparent:true,opacity:.38,roughness:.06,metalness:0,clearcoat:1,side:T.DoubleSide,depthWrite:false}));
    glass.position.set(0,bottom,z);group.add(glass);
    return true;
  }

  if(shape==='kniha-podstavec'){
    // A large open book of polished granite resting at an angle on a low split-stone base.
    const baseH=h*.2,base=splitBlock(sw*.44,baseH,depth*2.2,{relief:.014,crown:.012,seed:7.3});
    mesh(base,second[1],0,bottom+baseH/2,z+.02);
    const pivot=new T.Group();pivot.position.set(0,bottom+baseH+.004,z+.05);pivot.rotation.x=-.82;group.add(pivot);
    const leafW=sw*.54,leafH=h*.84,lift=new T.Group();lift.position.y=-leafH*.08;pivot.add(lift);
    const pages=faces[1].clone();
    pages.customProgramCacheKey=faces[1].customProgramCacheKey;
    pages.onBeforeCompile=(shader,renderer)=>{faces[1].onBeforeCompile(shader,renderer);shader.uniforms.stoneLift.value+=.22;};
    for(const sign of [-1,1]){
      const leaf=bookLeaf(leafW,leafH,sign);
      const top=new T.Mesh(extrude(leaf,.034,.004),faces);top.castShadow=top.receiveShadow=true;
      top.position.set(sign*.006,0,.02);top.rotation.y=-sign*.05;
      const pts=leaf.getPoints(64),xs=pts.map(p=>p.x),ys=pts.map(p=>p.y);
      top.userData.face={left:Math.min(...xs),right:Math.max(...xs),height:Math.max(...ys),z:.034,contour:leaf.getPoints(48)};
      lift.add(top);
      // The page block shows as a lighter, slightly inset band under each leaf.
      const block=new T.Mesh(extrude(leaf,.05,.002),pages);block.castShadow=block.receiveShadow=true;
      block.scale.set(.97,.97,1);block.position.set(sign*.012,leafH*.012,-.03);block.rotation.y=-sign*.05;lift.add(block);
    }
    const spine=new T.Mesh(new T.CylinderGeometry(.026,.026,leafH*.88,28,1,false,Math.PI/2,Math.PI),faces[0]);
    spine.position.set(0,leafH*.46,-.012);spine.castShadow=true;lift.add(spine);
    return true;
  }

  if(shape==='srdce-dvoch'){
    // Two halves of one heart, each of its own granite, joined by a narrow seam.
    const hw=sw*.5,hh=h*.96,gap=.007;
    function half(sign){
      const s=new T.Shape(),p=(x,y)=>[sign*(gap+x*hw),y*hh];
      s.moveTo(...p(0,0));s.lineTo(...p(.62,0));
      s.bezierCurveTo(...p(.86,.14),...p(1,.40),...p(1,.66));
      s.bezierCurveTo(...p(1,.90),...p(.80,1.01),...p(.55,1.01));
      s.bezierCurveTo(...p(.28,1.01),...p(.08,.90),...p(0,.74));
      s.closePath();return s;
    }
    for(const [index,sign] of [[0,-1],[1,1]]){
      const {shape:outline,cx}=centred(half(sign));
      const m=tablet(outline,depth,cx,bottom,z+(sign>0?-.014:0),index===0?faces:second);
      // A single grave keeps all lettering on the main half, where the ink was chosen for.
      if(index===1&&type!=='dvojhrob')delete m.userData.face;else m.userData.face.separate=true;
    }
    return true;
  }
  if(shape==='kriz-kamenny'){
    // A slender stone cross rises behind an arched polished tablet carrying the names.
    const cw=sw*.5,ch=h*1.22,bar=sw*.085,arm=ch*.74,cross=new T.Shape();
    cross.moveTo(-bar/2,0);cross.lineTo(bar/2,0);cross.lineTo(bar/2,arm-bar/2);cross.lineTo(cw/2,arm-bar/2);
    cross.lineTo(cw/2,arm+bar/2);cross.lineTo(bar/2,arm+bar/2);cross.lineTo(bar/2,ch);cross.lineTo(-bar/2,ch);
    cross.lineTo(-bar/2,arm+bar/2);cross.lineTo(-cw/2,arm+bar/2);cross.lineTo(-cw/2,arm-bar/2);cross.lineTo(-bar/2,arm-bar/2);cross.closePath();
    const cd=depth*1.2;
    mesh(extrude(cross,cd,.012,24),faces,0,bottom,z-.06-cd/2);
    // The tablet rises in a soft arch towards the cross.
    const tw=sw*.94,th=h*.62,plate=new T.Shape();
    plate.moveTo(-tw/2,0);plate.lineTo(tw/2,0);plate.lineTo(tw/2,th*.78);
    plate.bezierCurveTo(tw*.3,th*.86,tw*.16,th,0,th);plate.bezierCurveTo(-tw*.16,th,-tw*.3,th*.86,-tw/2,th*.78);plate.closePath();
    tablet(plate,depth*.8,0,bottom,z+.06,faces);
    return true;
  }

  if(shape==='stupne'){
    // Three stones of falling height: a split pier, the polished tablet and a low polished block.
    const pierW=sw*.24,tabW=sw*.54,lowW=sw*.2;
    mesh(splitBlock(pierW,h*1.06,depth*1.6,{relief:.016,crown:.04,seed:11.2}),faces[1],-sw/2+pierW/2,bottom+h*.53,z-.03);
    const th=h*.86,r=tabW*.22,p=new T.Shape(),x=tabW/2;
    p.moveTo(-x,0);p.lineTo(x,0);p.lineTo(x,th-r);p.quadraticCurveTo(x,th,x-r,th);p.lineTo(-x,th);p.closePath();
    tablet(p,depth,-sw/2+pierW+tabW/2+.006,bottom,z+.015,faces);
    const lowH=h*.44,low=new T.Shape();
    low.moveTo(-lowW/2,0);low.lineTo(lowW/2,0);low.lineTo(lowW/2,lowH*.86);low.quadraticCurveTo(lowW/2,lowH,lowW/2-lowW*.3,lowH);low.lineTo(-lowW/2,lowH);low.closePath();
    mesh(extrude(low,depth*1.3,.006,24),faces,sw/2-lowW/2,bottom,z+.03-depth*.65);
    return true;
  }

  if(shape==='balvan'){
    // A natural boulder with a polished oval shield set into its front.
    const bw=sw*.62,bh=h*.9,bd=depth*2.6,geometry=new T.SphereGeometry(1,96,64),p=geometry.attributes.position,v=new T.Vector3();
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i);
      const n=cleft(v.x*.35+2,v.y*.35,v.z*.35)*.55+cleft(v.x*1.4,v.y*1.4+5,v.z*1.4)*.25;
      v.multiplyScalar(.82+n*.42);
      if(v.y<-.25)v.y=-.25-(v.y+.25)*.05;
      p.setXYZ(i,v.x*bw,(v.y+.25)*bh*.82,v.z*bd/2);
    }
    geometry.computeVertexNormals();
    mesh(geometry,faces[1],0,bottom,z-.02);
    const ow=bw*1.05,oh=bh*.62,oval=new T.Shape();
    oval.absellipse(0,oh/2,ow/2,oh/2,0,Math.PI*2,false,0);
    // Polishing deepens the colour, so the shield reads against the cleft boulder.
    const shield=faces[0].clone();
    shield.customProgramCacheKey=()=>faces[0].customProgramCacheKey()+'-shield';
    shield.onBeforeCompile=(shader,renderer)=>{faces[0].onBeforeCompile(shader,renderer);shader.uniforms.stoneLift.value-=.13;};
    tablet(oval,.04,0,bottom+bh*.18,z+bd*.5,[shield,faces[1]]);
    return true;
  }
  return false;
}
