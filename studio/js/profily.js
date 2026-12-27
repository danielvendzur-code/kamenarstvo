import {Shape,Path,Vector2,SplineCurve} from 'three';
import {obrysy} from './obrysy.js';

// Cross section before the 4 mm edge bevel, in the tablet's own XY plane.
const catalogueProportions={
  duet:[.86,.84,1.36,.91],list:[.72,.93,.98,1.02],hrana:[.79,.86,1.26,.92],
  priezor:[.79,.84,1.14,.90],monolit:[.79,.89,1.26,.97],
  ruza:[.77,.83,1.13,.90],portal:[.78,.88,1.17,.98],
  sukno:[.73,.91,1.04,1.00],anjel:[.80,.83,1.16,.94],
  kridlo:[.75,.90,1.00,.98],kniha:[.92,.62,1.38,.73],
  plamen:[.71,.89,1.03,1.02],lomeny:[.80,.84,1.24,.91],srdce:[.85,.80,1.25,.89]
};

// Width of stele plus a standing stone cross, in stele widths (1 when there is none).
export function crossSpan(traced){
  const c=traced?.cross;
  if(c?.style!=='stone')return 1;
  return (1+Math.max(1,-Math.min(c.x[0],c.ax[0])))/2;
}
export function tabletSize(model,type,shape){
  if(type==='urna')return {width:model.sirka,height:model.dlzka};
  if(type==='pamatna')return {width:model.sirka,height:model.vyskaStely};
  // Traced catalogue shapes keep the proportions of their photograph.
  const traced=obrysy[shape];
  if(traced){
    // The photographed stones stand on a plinth about 7% wider on each side: leave room for it.
    // A standing stone cross beside the stele counts in the width the grave has to hold.
    // A centred pair occupies its actual span, without a mirrored gap on the right.
    const pair=model.centrovatDvojicu && traced.pair;
    const span=pair ? pair.span : crossSpan(traced)*(traced.reach??1);
    const height=Math.min(model.vyskaStely*1.05,model.sirka*(model.maxSirkaStely??.92)/(traced.aspect*span));
    const width=height*traced.aspect;
    return {width,height,offsetX:pair ? pair.offset*width : 0};
  }
  // An open book is always wider than tall; on the narrow default it read as two pillars.
  const proportions=(model.tvarPodlaVyhotovenia||shape==='kniha')&&catalogueProportions[shape];
  if(proportions){
    const offset=type==='dvojhrob'?2:0;
    const factor=type==='urnovy'?.77:type==='detsky'?.67:1;
    return {width:Math.min(proportions[offset]*factor,model.sirka*.93),height:proportions[offset+1]*factor};
  }
  return {width:model.sirka*(model.zostava?.sirkaStely??.78),height:model.vyskaStely};
}

export function twinLeaves(width,height,sweeping=false){
  const gap=Math.min(.055,width*.061);
  const proportions=sweeping?[[.63,.86],[.37,1.04]]:[[.53,1],[.47,.86]];
  return proportions.map(([part,level],index)=>{
    const w=(width-gap)*part,h=height*level,half=w/2,leaf=new Shape();
    leaf.moveTo(-half,0);leaf.lineTo(half,0);
    if(sweeping&&index===0){
      leaf.lineTo(half,h*.91);
      leaf.bezierCurveTo(half*.46,h*1.02,-half*.21,h*.96,-half*.77,h*.74);
      leaf.quadraticCurveTo(-half,h*.67,-half,h*.56);
    }else if(sweeping){
      leaf.lineTo(half,h*.94);
      leaf.quadraticCurveTo(half*.94,h*1.02,half*.55,h);
      leaf.bezierCurveTo(0,h*.94,-half*.44,h*.84,-half,h*.69);
    }else if(index===0){
      leaf.lineTo(half,h*.66);
      leaf.bezierCurveTo(half*.61,h*.81,half*.44,h*.97,0,h);
      leaf.bezierCurveTo(-half*.53,h*.98,-half,h*.88,-half,h*.72);
    }else{
      leaf.lineTo(half,h*.73);
      leaf.bezierCurveTo(half,h*.91,half*.34,h,-half*.11,h*.965);
      leaf.bezierCurveTo(-half*.63,h*.89,-half*.88,h*.84,-half,h*.68);
    }
    leaf.lineTo(-half,0);leaf.closePath();
    return {leaf,x:index===0?(w-width)/2:(width-w)/2};
  });
}

let studioProfiles={};
// A firm's own profile may carry a contour traced from its photograph (`obrys`, the same
// format as obrysy.js); it is then built exactly like the traced catalogue shapes.
export function setStudioProfiles(profiles){
  studioProfiles=profiles;
  for(const [id,profile] of Object.entries(profiles??{})){
    if(!profile?.obrys)continue;
    // Its backing steps may reach past the face: the grave has to hold the whole width.
    // A traced stele whose photo shows a wide plinth (lantern and vase beside it) keeps that room: `reach`.
    // A separate stone standing beside the stele (`zadne` with `samostatny`) counts in that width too.
    const apart=(profile.obrys.detaily?.zadne??[]).filter(z=>z.samostatny).flatMap(z=>z.body.map(([x])=>x));
    const reach=Math.max(profile.obrys.reach??1,...profile.obrys.points.map(([x,,,ox=0])=>Math.abs(x+ox)),...apart.map(Math.abs));
    obrysy[id]={...profile.obrys,reach};
    if(apart.length){
      const left=Math.min(-1,...apart),right=Math.max(1,...apart);
      obrysy[id].pair={span:(right-left)/2,offset:-(left+right)/4};
    }
    if(profile.obrys.layers)layered[id]=profile.obrys.layers;
  }
}
export function isStudioProfile(id){return Object.hasOwn(studioProfiles,id);}

// Narrow feet for profiles that do not rest on the full pedestal width.
const feet={oval:.64,obelisk:.5,krizova:.4,srdce:.6,anjel:.72,kridlo:.78,plamen:.77,
  tulipan:.7,luna:.82,kalich:.74};
export const sculpturalProfiles=['duet','list','hrana','priezor','monolit','ruza','portal','sukno','anjel','kridlo','kniha',
  'plamen','lomeny','srdce'];
export const retiredProfiles=['tulipan','luna','kalich','stupnovity','stit','zrezane-rohy'];
// Profiles whose layered backing is built in the model, not in the outline.
export const layered={vrstveny:2,...Object.fromEntries(Object.entries(obrysy).filter(([,v])=>v.layers).map(([k,v])=>[k,v.layers]))};

// Smooth runs between sharp corners. Backing slab `step` of `count` steps out by its share of the
// photographed reveal (ox,oy), so it shows only where the catalogue photo shows it.
function tracedOutline(shape,half,h,traced,step=0,count=1,grow=0){
  const share=step/count;
  const at=([x,y,,ox=0,oy=0])=>new Vector2((x+ox*share)*half,Math.max(0,y+oy*share)*h);
  // Follows points from the path's current position: smooth runs, broken at sharp corners.
  const trace=(path,pts)=>{
    let run=[];
    pts.forEach((p,i)=>{
      run.push(at(p));
      if(p[2]||i===pts.length-1){
        // Dense points are sampled here so the extrusion does not multiply them again.
        const line=run.length>2?new SplineCurve([path.currentPoint.clone(),...run]).getPoints(run.length*3).slice(1):run;
        for(const q of line)path.lineTo(q.x,q.y);
        run=[];
      }
    });
  };
  // `grow`: the extrusion's rounded edge widens the stone by its width all round. The traced contour is therefore
  // offset inward by it (and openings outward), so the finished stone matches the photograph, and narrow gaps
  // between a cross and its wings stay open instead of filling in. The bottom stays on the base.
  const offset=(src,d,closed)=>{
    if(!d)return src;
    const n=src.length,P=src.map(([x,y])=>[x*half,y*h]);
    let area=0;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];area+=a[0]*b[1]-b[0]*a[1];}
    const sign=area>0?1:-1;
    return src.map((p,i)=>{
      const foot=!closed&&(i===0||i===n-1);
      const a=foot&&i===0?P[0]:P[(i-1+n)%n],b=foot&&i===n-1?P[n-1]:P[(i+1)%n];
      const tx=b[0]-a[0],ty=b[1]-a[1],l=Math.hypot(tx,ty)||1,nx=sign*ty/l,ny=-sign*tx/l;
      // A foot slides along the base, so the side above it moves by the full width.
      if(foot)return [(P[i][0]+Math.sign(nx)*d/Math.max(Math.abs(nx),.3))/half,0,...p.slice(2)];
      return [(P[i][0]+nx*d)/half,(P[i][1]+ny*d-(grow?grow:0))/h,...p.slice(2)];
    });
  };
  const pts=offset(traced.points,-grow,false),first=at(pts[0]),last=at(pts.at(-1));
  shape.moveTo(last.x,0);shape.lineTo(first.x,0);shape.lineTo(first.x,first.y);
  trace(shape,pts.slice(1));
  shape.closePath();
  // Openings through the stone, such as the drop-shaped window of the catalogue's TV04.
  if(!step)for(const raw of traced.holes??[]){
    const hole=offset(raw,grow,true),path=new Path(),start=at(hole[0]);
    path.moveTo(start.x,start.y);trace(path,[...hole.slice(1),hole[0]]);
    shape.holes.push(path);
  }
  return shape;
}

export function layerOutline(width,height,profile,step){
  const traced=obrysy[profile];
  return tracedOutline(new Shape(),width/2,height,traced,step,traced.layers);
}

// `grow`: the width of the extrusion's rounded edge, which the drawn outline leaves room for.
export function outline(width,height,profile,grow=0){
  if(obrysy[profile])return tracedOutline(new Shape(),width/2,height,obrysy[profile],0,1,grow);
  width-=2*grow;height-=2*grow;
  const shape=new Shape(),half=width/2,h=height;
  const custom=studioProfiles[profile];
  const foot=custom?.foot??feet[profile]??1;
  shape.moveTo(-half*(profile==='monolit'?.46:foot),0);shape.lineTo(half*foot,0);
  function line(x,y){shape.lineTo(x*half,y*h);}
  function quad(x1,y1,x,y){shape.quadraticCurveTo(x1*half,y1*h,x*half,y*h);}
  function curve(x1,y1,x2,y2,x,y){shape.bezierCurveTo(x1*half,y1*h,x2*half,y2*h,x*half,y*h);}
  if(custom){
    for(const segment of custom.outline){
      if(segment.length===2)line(...segment);
      else curve(...segment);
    }
    shape.closePath();
    return shape;
  }
  switch(profile){
    case 'list': {
      line(.83,.34);
      curve(.96,.60,.95,.91,.70,1);
      curve(.48,.99,.40,.79,.18,.71);
      curve(-.10,.62,-.64,.81,-.91,.72);
      curve(-1,.57,-.88,.32,-.80,.18);
      const opening=new Shape();
      opening.moveTo(.30*half,.61*h);
      opening.bezierCurveTo(.41*half,.73*h,.70*half,.79*h,.72*half,.885*h);
      opening.bezierCurveTo(.85*half,.76*h,.61*half,.647*h,.30*half,.61*h);
      opening.closePath();shape.holes.push(opening);
      break;
    }
    case 'hrana':
      line(.91,.79);line(.67,.91);line(-.27,.85);line(-.58,.68);line(-.65,.42);line(-.60,0);
      break;
    case 'priezor': {
      line(.99,.48);
      curve(.99,.79,.80,1.03,.42,1);
      curve(.15,.98,-.06,.83,-.49,.86);
      curve(-.80,.89,-1,.72,-1,.46);
      line(-1,0);
      const heart=new Shape(),x=.35*half,y=.725*h,a=.31*half,b=.14*h;
      heart.moveTo(x,y-b);
      heart.bezierCurveTo(x-a*.68,y-b*.24,x-a*1.54,y+b*.60,x-a*.70,y+b*.86);
      heart.bezierCurveTo(x-a*.37,y+b,x-a*.12,y+b*.75,x,y+b*.47);
      heart.bezierCurveTo(x+a*.16,y+b*.88,x+a*.57,y+b,x+a*.81,y+b*.77);
      heart.bezierCurveTo(x+a*1.45,y+b*.32,x+a*.55,y-b*.41,x,y-b);
      heart.closePath();
      shape.holes.push(heart);
      break;
    }
    case 'monolit':
      // The right-hand polished tablet leaves a real gap to the chisel-cut pier.
      line(1,.78);line(.74,.86);line(-.29,.76);line(-.46,.66);
      break;
    case 'ruza':
      line(1,.60);
      curve(.98,.78,.86,.86,.60,.84);
      curve(.30,.80,.21,.82,.03,.92);
      curve(-.22,1.02,-.57,1.04,-.77,.91);
      curve(-.94,.80,-1,.61,-1,.34);
      line(-1,0);break;
    case 'portal':
      line(1,.59);line(.96,.72);
      curve(.75,.89,.40,.96,0,1);
      curve(-.40,.96,-.75,.89,-.96,.72);
      line(-1,.59);line(-1,0);break;
    case 'sukno':
      line(1,.71);
      curve(.96,.87,.82,.96,.58,.98);
      curve(.21,.95,-.02,.83,-.24,.85);
      curve(-.58,.87,-.81,1.03,-.96,.94);
      curve(-1,.86,-.71,.56,-.65,.37);
      curve(-.60,.23,-.64,.10,-.78,0);break;
    case 'anjel':
      // A low central writing panel carries the wings and the rounded head.
      curve(.79,.12,.85,.20,.90,.30);
      curve(.98,.48,1.04,.71,.96,.91);
      curve(.90,.99,.73,.91,.54,.74);
      curve(.37,.62,.28,.63,.20,.72);
      curve(.30,.90,.175,1.03,0,1.03);
      curve(-.175,1.03,-.30,.90,-.20,.72);
      curve(-.28,.63,-.37,.62,-.54,.74);
      curve(-.73,.91,-.90,.99,-.96,.91);
      curve(-1.04,.71,-.98,.48,-.90,.30);
      curve(-.85,.20,-.79,.12,-.72,0);
      break;
    case 'kridlo':
      curve(.91,.24,1,.49,.98,.75);
      curve(.96,.88,.89,.99,.81,1);
      curve(.74,.90,.59,.86,.49,.84);
      curve(.54,.80,.62,.79,.66,.785);
      curve(.55,.72,.35,.71,.21,.68);
      curve(.29,.65,.36,.64,.42,.632);
      curve(.16,.53,-.15,.64,-.61,.71);
      curve(-.87,.75,-1,.60,-.99,.43);
      curve(-.96,.27,-.87,.14,-.78,0);
      break;
    case 'plamen':
      curve(.92,.14,1,.29,.98,.48);
      curve(.96,.69,.52,.73,.43,1);
      curve(.19,.88,.15,.73,.26,.64);
      curve(.01,.67,-.36,.82,-.57,.88);
      curve(-.52,.68,-.99,.59,-1,.34);
      curve(-1,.20,-.90,.08,-.77,0);
      break;
    case 'tulipan':
      curve(.94,.14,1.02,.35,.98,.66);
      curve(.95,.78,.86,.86,.77,.90);
      curve(.62,.83,.52,.81,.43,.83);
      curve(.29,.88,.17,.96,0,1);
      curve(-.17,.96,-.29,.88,-.43,.83);
      curve(-.52,.81,-.62,.83,-.77,.90);
      curve(-.86,.86,-.95,.78,-.98,.66);
      curve(-1.02,.35,-.94,.14,-.70,0);
      break;
    case 'luna':
      curve(.97,.18,1,.41,.93,.62);
      curve(.87,.80,.73,.93,.56,1);
      curve(.57,.86,.50,.76,.32,.73);
      curve(.05,.675,-.18,.94,-.47,.92);
      curve(-.76,.91,-1,.73,-1,.53);
      curve(-1,.33,-.93,.12,-.82,0);
      break;
    case 'kalich':
      curve(.77,.16,.75,.26,.79,.39);
      curve(.87,.51,1,.65,1,.81);
      curve(1,.90,.90,.98,.73,1);
      curve(.53,.91,.35,.88,0,.90);
      curve(-.35,.88,-.53,.91,-.73,1);
      curve(-.90,.98,-1,.90,-1,.81);
      curve(-1,.65,-.87,.51,-.79,.39);
      curve(-.75,.26,-.77,.16,-.74,0);
      break;
    case 'obluk':
      line(1,.86);curve(.52,1.045,-.52,1.045,-1,.86);break;
    case 'ramena':
      line(1,.78);quad(.78,.78,.63,.86);quad(0,1.14,-.63,.86);quad(-.78,.78,-1,.78);break;
    case 'stit':
      line(1,.79);line(0,1);line(-1,.79);break;
    case 'vlna':
      line(1,.80);curve(.20,.65,-.19,1.10,-1,.94);break;
    case 'zrezane-rohy':
      line(1,.76);line(.55,1);line(-.55,1);line(-1,.76);break;
    case 'sikmy':
      line(1,.72);line(-1,1);break;
    case 'oval':
      curve(.87,.13,1,.29,1,.48);curve(1,.77,.57,1,0,1);
      curve(-.57,1,-1,.77,-1,.48);curve(-1,.29,-.87,.13,-foot,0);break;
    case 'zaobleny':
      line(1,.76);curve(1,.90,.89,1,.65,1);line(-.65,1);
      curve(-.89,1,-1,.90,-1,.76);break;
    case 'stupnovity':
      line(1,.71);line(.58,.71);line(.58,1);line(-.58,1);
      line(-.58,.71);line(-1,.71);break;
    case 'slza':
      line(1,.56);curve(1,.76,.86,.94,.65,.988);
      quad(.61,1,.58,.975);curve(.45,.86,.25,.85,-.10,.79);curve(-.66,.69,-1,.63,-1,.39);break;
    case 'srdce':
      // Two full lobes meet in a soft notch; the base stays straight on the pedestal.
      curve(.80,.16,1,.38,1,.60);curve(1,.86,.82,1,.53,1);curve(.25,1,.07,.92,0,.77);
      curve(-.07,.92,-.25,1,-.53,1);curve(-.82,1,-1,.86,-1,.60);curve(-1,.38,-.80,.16,-.6,0);break;
    case 'dvojity-obluk':
      line(1,.80);curve(1,.95,.80,1.005,.52,1.005);curve(.25,1.005,.06,.95,0,.885);
      curve(-.06,.95,-.25,1.005,-.52,1.005);curve(-.80,1.005,-1,.95,-1,.80);break;
    case 'goticky':
      line(1,.66);curve(1,.83,.50,.91,0,1);curve(-.50,.91,-1,.83,-1,.66);break;
    case 'lomeny':
      // A split, irregular crown; the matt sides read as natural cleft stone.
      for(const [x,y] of [[1,.80],[.90,.87],[.77,.85],[.63,.94],[.47,.91],[.33,.985],
        [.16,.955],[.02,1],[-.15,.95],[-.31,.975],[-.47,.905],[-.61,.935],[-.76,.86],[-.89,.885],[-1,.82]])line(x,y);
      break;
    case 'obelisk':
      line(.40,.84);line(0,1);line(-.40,.84);break;
    case 'krizova':
      line(.4,.60);line(1,.60);line(1,.79);line(.4,.79);line(.4,1);
      line(-.4,1);line(-.4,.79);line(-1,.79);line(-1,.60);line(-.4,.60);break;
    case 'vrstveny':
      line(1,.84);curve(.62,.98,.22,.80,-.30,.95);curve(-.62,1.04,-.90,1,-1,.92);break;
    default:
      line(1,1);line(-1,1);
  }
  shape.closePath();return shape;
}

export function bookLeaf(width,h,sign){
  const leaf=new Shape();
  leaf.moveTo(0,.03);leaf.quadraticCurveTo(sign*width*.48,.072,sign*width*.95,.045);
  leaf.quadraticCurveTo(sign*width,.043,sign*width,.062);
  leaf.lineTo(sign*width,h*.86);leaf.quadraticCurveTo(sign*width,h*.90,sign*width*.95,h*.91);leaf.quadraticCurveTo(sign*width*.48,h*1.046,0,h*.89);
  leaf.closePath();
  return leaf;
}
