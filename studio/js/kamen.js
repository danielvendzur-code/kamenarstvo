import * as T from 'three';

const root=new URL('../assets/kamene/',import.meta.url);
const loader=new T.ImageLoader(), maps=new Map();
export function vzorka(stone){return stone.vzorka??new URL(stone.textura+'-vzorka.webp',root).href;}
// `when` holds the last step back, e.g. until the view no longer turns: handing a picture to the graphics card takes a while.
export function loadStone(stone,when){
  const entry=slab(stone),id=stone.textura;
  entry.pending??=Promise.all(['','-drsnost'].map(async (suffix,i)=>{
    const texture=suffix?(stone.drsnostTextura??id):id;
    // `relief`: a carved field brings its own two pictures, its tone and the direction every point of it faces.
    const image=await loader.loadAsync(stone.relief?stone.relief[i?'smer':'farba']:new URL(texture+suffix+'.webp',root).href);
    if(when?.still){await image.decode?.().catch(()=>{});while(!entry.wanted&&!when.still())await when.quiet();}
    // The plain tone gives way to the granite in the same texture, so whatever already wears it needs no change.
    entry.pair[i].dispose();entry.pair[i].image=image;entry.pair[i].needsUpdate=true;
  })).then(()=>{entry.done=true;}).catch(error=>{entry.pending=null;throw error;});
  // Asked for by the visitor after all: no more holding back.
  if(!when?.still)entry.wanted=true;
  return entry.pending.then(()=>{stone.maps=entry.pair;});
}
// Until its picture arrives, a granite is its own plain tone; `holdStone` lets a model be built with it at once.
function slab(stone){
  if(!maps.has(stone.textura))maps.set(stone.textura,{done:false,pending:null,pair:[stone.farba??'#808080',stone.relief?'#8080ff':'#808080'].map((tone,i)=>{
    const dot=document.createElement('canvas');dot.width=dot.height=1;
    const ctx=dot.getContext('2d');ctx.fillStyle=tone;ctx.fillRect(0,0,1,1);
    const map=new T.Texture(dot);
    map.wrapS=map.wrapT=stone.relief?T.ClampToEdgeWrapping:T.RepeatWrapping;map.anisotropy=8;map.minFilter=T.LinearMipmapLinearFilter;
    if(!i)map.colorSpace=T.SRGBColorSpace;
    map.needsUpdate=true;return map;
  })});
  return maps.get(stone.textura);
}
export function holdStone(stone){stone.maps??=slab(stone).pair;}
export const stoneReady=stone=>Boolean(maps.get(stone.textura)?.done);
// Polish on stone, not glass: the graves of a firm take a satin sheen, so no picture of the garden stands in them.
let soft=false;
// The sheen comes a moment after the opening: 0 until its shaders are ready, then it fades in.
export const odraz={value:1};
export function jemnyLesk(on){soft=on;}
export function vytvorZulu(stone,{satin=false,mirror=null,strength=1,pieces=false,cover=false}={}){
  // Dark granites polish to a near mirror (their beauty is the reflection); lighter ones keep a softer
  // polish so their grain and the lettering stay readable.
  const hex=parseInt((stone.farba??'#555555').slice(1),16);
  const luma=(.2126*(hex>>16&255)+.7152*(hex>>8&255)+.0722*(hex&255))/255;
  // `lesk` gives a lighter stone the same full polish on every face, plinth and sides included.
  const gloss=stone.lesk===true,dark=luma<.09||gloss;
  // How much open sky lies on a level slab: all of it on black, none on a mid grey.
  const sky=soft?Math.min(1,Math.max(0,(.16-luma)/.05)):0;
  const material=new T.MeshPhysicalMaterial({
    color:0xffffff,roughness:satin?.85:dark?soft?.17:.075:soft?.22:.19,ior:1.53,metalness:0,
    clearcoat:satin?.02:dark?soft?.32:.42:soft?.15:.16,clearcoatRoughness:soft?.16:.05,fog:false
  });
  material.userData.mirrorsGarden=dark&&!satin;material.userData.luma=luma;material.userData.gloss=gloss;
  material.zula=stone; // the slab this was cut from: a strip of the stele's stone in the cover needs it (siet.js)
  material.customProgramCacheKey=()=>(mirror?'granite-planar':satin?'granite-satin':'granite-polished')+(gloss&&!satin?'-gloss':'')+(pieces?'-pieces':'')+(soft?sky?'-soft-sky':'-soft':'');
  material.onBeforeCompile=shader=>{
    shader.uniforms.stoneLift={value:stone.zosvetlenie??0};
    shader.uniforms.stoneScale={value:stone.mierkaZrna??1};
    // `kontrast` below 1 calms the veining toward the stone's own colour (`farba`), e.g. a soft blue-grey Vizag.
    shader.uniforms.stoneContrast={value:stone.kontrast??1};shader.uniforms.stoneMid={value:new T.Color(stone.farba??'#808080')};
    // `sytost` below 1 takes colour out of the texture (a greyer green), above 1 adds it.
    shader.uniforms.stoneSat={value:stone.sytost??1};
    // `smer` (degrees) fixes the run of the grain, e.g. a stone whose bands lie level across the face; otherwise each piece is cut at its own angle.
    shader.uniforms.stoneTurn={value:stone.smer==null?-100:stone.smer*Math.PI/180};
    shader.uniforms.slab={value:stone.maps[0]};shader.uniforms.grit={value:stone.maps[1]};
    shader.vertexShader='uniform float stoneScale,stoneTurn; attribute float slabCut; varying vec3 vStone,cutPos,cutNormal; varying vec2 slabAxis;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vStone=position;
      cutPos=position*(stoneScale/1.65)+modelMatrix[3].xyz*vec3(1.732,2.914,3.176);
      float angle=stoneTurn>-50.?stoneTurn:dot(modelMatrix[3].xyz,vec3(3.79,8.73,4.11));
      angle+=slabCut*.74;
      cutPos+=slabCut*vec3(.41,.63,.28);
      slabAxis=vec2(cos(angle),sin(angle));
      cutNormal=normal;`);
    // Pieces joined into one mesh (zluc.js) carry their own place and direction, so the stone is cut exactly as before.
    if(pieces)shader.vertexShader='attribute vec3 kusBod,kusNormala,kusStred;\n'+shader.vertexShader
      .replace('cutPos=position*','cutPos=kusBod*').replaceAll('modelMatrix[3].xyz','kusStred').replace('cutNormal=normal;','cutNormal=kusNormala;');
    shader.fragmentShader=`
      varying vec3 vStone,cutPos,cutNormal; varying vec2 slabAxis;
      uniform sampler2D slab,grit; uniform float stoneLift,stoneContrast,stoneSat; uniform vec3 stoneMid;
      vec4 projectSlab(sampler2D tex,vec3 weights){
        mat2 turn=mat2(slabAxis.x,-slabAxis.y,slabAxis.y,slabAxis.x);
        ${soft?`// A flat face shows one cut of the stone: the other two are read only where an arris turns from one to the next.
        vec2 a=turn*cutPos.zy,b=turn*cutPos.xz,c=turn*cutPos.xy,ax=dFdx(a),ay=dFdy(a),bx=dFdx(b),by=dFdy(b),cx=dFdx(c),cy=dFdy(c);vec4 sum=vec4(0.);
        if(weights.x>.004)sum+=textureGrad(tex,a,ax,ay)*weights.x;
        if(weights.y>.004)sum+=textureGrad(tex,b,bx,by)*weights.y;
        if(weights.z>.004)sum+=textureGrad(tex,c,cx,cy)*weights.z;
        return sum/dot(step(vec3(.004),weights)*weights,vec3(1.));`:'return texture2D(tex,turn*cutPos.zy)*weights.x+texture2D(tex,turn*cutPos.xz)*weights.y+texture2D(tex,turn*cutPos.xy)*weights.z;'}
      }
    `+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 weights=pow(abs(normalize(cutNormal)),vec3(8.));weights/=dot(weights,vec3(1.));
      diffuseColor.rgb=projectSlab(slab,weights).rgb;
      diffuseColor.rgb=stoneMid+(diffuseColor.rgb-stoneMid)*stoneContrast;
      diffuseColor.rgb=max(mix(vec3(dot(diffuseColor.rgb,vec3(.2126,.7152,.0722))),diffuseColor.rgb,stoneSat),vec3(0.));
      diffuseColor.rgb=max(diffuseColor.rgb+stoneLift*sqrt(diffuseColor.rgb),vec3(0.));
      float surfaceGrain=projectSlab(grit,weights).g;
      diffuseColor.rgb+=${satin?'vec3(.027+.035*surfaceGrain)':'vec3(0.)'};`)
      .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
        roughnessFactor+= (surfaceGrain-.375)*${satin?'.65':'.25'};`);
    if(soft){
      shader.fragmentShader=shader.fragmentShader.replace('#include <aomap_fragment>',`
        // On the satin sheen the sun is a soft lightening, never a white patch that swallows the lettering.
        reflectedLight.directSpecular=min(reflectedLight.directSpecular,vec3(.035));clearcoatSpecularDirect=min(clearcoatSpecularDirect,vec3(.05));
        #include <aomap_fragment>`);
    }
    if(satin)shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
      vec3 rx=cross(dy,normal),ry=cross(normal,dx);
      float det=dot(dx,rx);
      normal=normalize(normal-.00065*sign(det)*(dFdx(surfaceGrain)*rx+dFdy(surfaceGrain)*ry)/max(abs(det),1e-12));`);
    if(!mirror&&!satin){
      if(soft)shader.uniforms.skyOnTop={value:cover?.2:.38};
      const ibl=T.ShaderChunk.envmap_physical_pars_fragment.replace(
        'vec4 envMapColor = textureCubeUV( envMap, reflectVec, roughness );',
        `vec4 envMapColor=textureCubeUV(envMap,reflectVec,roughness);
         float upright=1.0-abs(inverseTransformDirection(normal,viewMatrix).y);
         ${gloss?'envMapColor.rgb=mix(vec3(dot(envMapColor.rgb,vec3(.2126,.7152,.0722))),envMapColor.rgb,.45);':''}
         envMapColor.rgb*=mix(${soft?'skyOnTop':'.38'},1.25,upright);
         ${sky?`// A level slab of black granite is never a black hole: the open sky lies on it as a broad pale light, stronger
         // toward the low angles, with a slow swell in it. No object shows, so it stays stone and not a mirror.
         vec3 toSky=inverseTransformDirection(reflectVec,viewMatrix);vec2 far=toSky.xz/(toSky.y+.3);float low=1.-clamp(toSky.y,0.,1.);
         float swell=sin(far.x*2.1+sin(far.y*1.7+1.3)*1.1)*sin(far.y*2.6+sin(far.x*1.4)*.9+.6)*.5+.5;
         envMapColor.rgb+=skyLight*(1.-upright)*vec3(.68,.70,.725)*(.12+.42*low*low+.26*swell*low);`:''}`);
      if(sky)shader.uniforms.skyLight={value:sky};
      if(soft)shader.fragmentShader='uniform float skyOnTop'+(sky?',skyLight':'')+';\n'+shader.fragmentShader;
      shader.fragmentShader=shader.fragmentShader.replace('#include <envmap_physical_pars_fragment>',ibl);
    }
    // On a wide mirror top the bare sun would burn a white disc into the slab, so its glint is held back here and in the mirrored sky below.
    if(mirror&&gloss)shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_end>',
      '#include <lights_fragment_end>\nreflectedLight.directSpecular=min(reflectedLight.directSpecular,vec3(.03));clearcoatSpecularDirect=min(clearcoatSpecularDirect,vec3(.05));');
    if(mirror){
      // The reflected scene replaces incident specular radiance. The physical
      // shader still applies its dielectric Fresnel, grain and clear coat once.
      shader.uniforms.reflectedScene=mirror.tDiffuse;if(soft)shader.uniforms.sheen=odraz;
      // `soft`: polish on stone, not glass. The reflection is a quiet, blurred sheen, so a slab never looks see-through.
      shader.uniforms.mirrorStrength={value:(soft?luma<.09?.13:.15:.40)*strength};
      shader.uniforms.mirrorMatrix=mirror.textureMatrix;
      shader.vertexShader='uniform mat4 mirrorMatrix; varying vec4 mirrorUV;\n'+
        shader.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\nmirrorUV=mirrorMatrix*vec4(position,1.0);');
      const ibl=T.ShaderChunk.envmap_physical_pars_fragment.replace(
        'vec4 envMapColor = textureCubeUV( envMap, reflectVec, roughness );',
        `vec4 envMapColor = ${soft?`softMirror(mirrorUV.xy/mirrorUV.w)*sheen`:gloss?'min(texture2DProj(reflectedScene,mirrorUV),vec4(1.1))':'texture2DProj(reflectedScene,mirrorUV)'}*mirrorStrength;`);
      shader.fragmentShader='uniform sampler2D reflectedScene; uniform float mirrorStrength; varying vec4 mirrorUV;\n'+(soft?`
        uniform float sheen;
        vec4 softMirror(vec2 at){
          vec4 sum=textureLod(reflectedScene,at,3.)*.2;
          sum+=textureLod(reflectedScene,at+vec2(.0088,.0034),3.)*.2;sum+=textureLod(reflectedScene,at-vec2(.0088,.0034),3.)*.2;
          sum+=textureLod(reflectedScene,at+vec2(-.0034,.0088),3.)*.2;sum+=textureLod(reflectedScene,at-vec2(-.0034,.0088),3.)*.2;
          return min(sum,vec4(.62));
        }
`:'')+
        shader.fragmentShader.replace('#include <envmap_physical_pars_fragment>',ibl);
    }
  };
  return material;
}
