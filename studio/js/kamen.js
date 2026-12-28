import * as T from 'three';

const root=new URL('../assets/kamene/',import.meta.url);
const loader=new T.TextureLoader(), maps=new Map();
export function vzorka(stone){return stone.vzorka??new URL(stone.textura+'-vzorka.webp',root).href;}
export function loadStone(stone){
  const id=stone.textura;
  if(!maps.has(id)){
    const pending=Promise.all(['','-drsnost'].map(async suffix=>{
      const texture=suffix?(stone.drsnostTextura??id):id;
      const map=await loader.loadAsync(new URL(texture+suffix+'.webp',root).href);
      map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=8;map.minFilter=T.LinearMipmapLinearFilter;
      if(!suffix)map.colorSpace=T.SRGBColorSpace;
      return map;
    })).catch(error=>{maps.delete(id);throw error;});
    maps.set(id,pending);
  }
  return maps.get(id).then(pair=>{stone.maps=pair;});
}
// Polish on stone, not glass: the graves of a firm take a satin sheen, so no picture of the garden stands in them.
let soft=false;
export function jemnyLesk(on){soft=on;}
export function vytvorZulu(stone,{satin=false,mirror=null,strength=1,pieces=false}={}){
  // Dark granites polish to a near mirror (their beauty is the reflection); lighter ones keep a softer
  // polish so their grain and the lettering stay readable.
  const hex=parseInt((stone.farba??'#555555').slice(1),16);
  const luma=(.2126*(hex>>16&255)+.7152*(hex>>8&255)+.0722*(hex&255))/255;
  // `lesk` gives a lighter stone the same full polish on every face, plinth and sides included.
  const gloss=stone.lesk===true,dark=luma<.09||gloss;
  const material=new T.MeshPhysicalMaterial({
    color:0xffffff,roughness:satin?.85:dark?soft?.17:.075:soft?.22:.19,ior:1.53,metalness:0,
    clearcoat:satin?.02:dark?soft?.32:.42:soft?.15:.16,clearcoatRoughness:soft?.16:.05,fog:false
  });
  material.userData.mirrorsGarden=dark&&!satin;material.userData.luma=luma;material.userData.gloss=gloss;
  material.customProgramCacheKey=()=>(mirror?'granite-planar':satin?'granite-satin':'granite-polished')+(gloss&&!satin?'-gloss':'')+(pieces?'-pieces':'')+(soft?'-soft':'');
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
        return texture2D(tex,turn*cutPos.zy)*weights.x+texture2D(tex,turn*cutPos.xz)*weights.y+texture2D(tex,turn*cutPos.xy)*weights.z;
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
      // The gleam of a ground edge narrower than a pixel is averaged with its surroundings instead of breaking into dots.
      shader.vertexShader='attribute float slim; varying float vSlim;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSlim=slim;');
      shader.fragmentShader='varying float vSlim;\n'+shader.fragmentShader.replace('#include <aomap_fragment>',`
        if(vSlim>0.){
          float across=vSlim*max(length(dFdx(vStone)),length(dFdy(vStone))),gleam=1.-smoothstep(.35,1.6,across);
          reflectedLight.directSpecular*=gleam;reflectedLight.indirectSpecular*=gleam;clearcoatSpecularDirect*=gleam;clearcoatSpecularIndirect*=gleam;
          reflectedLight.directDiffuse*=mix(.55,1.,gleam);
        }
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
      const ibl=T.ShaderChunk.envmap_physical_pars_fragment.replace(
        'vec4 envMapColor = textureCubeUV( envMap, reflectVec, roughness );',
        `vec4 envMapColor=textureCubeUV(envMap,reflectVec,roughness);
         float upright=1.0-abs(inverseTransformDirection(normal,viewMatrix).y);
         ${gloss?'envMapColor.rgb=mix(vec3(dot(envMapColor.rgb,vec3(.2126,.7152,.0722))),envMapColor.rgb,.45);':''}
         envMapColor.rgb*=mix(.38,1.25,upright);`);
      shader.fragmentShader=shader.fragmentShader.replace('#include <envmap_physical_pars_fragment>',ibl);
    }
    // On a wide mirror top the bare sun would burn a white disc into the slab, so its glint is held back here and in the mirrored sky below.
    if(mirror&&gloss)shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_end>',
      '#include <lights_fragment_end>\nreflectedLight.directSpecular=min(reflectedLight.directSpecular,vec3(.03));clearcoatSpecularDirect=min(clearcoatSpecularDirect,vec3(.05));');
    if(mirror){
      // The reflected scene replaces incident specular radiance. The physical
      // shader still applies its dielectric Fresnel, grain and clear coat once.
      shader.uniforms.reflectedScene=mirror.tDiffuse;
      // `soft`: polish on stone, not glass. The reflection is a quiet, blurred sheen, so a slab never looks see-through.
      shader.uniforms.mirrorStrength={value:(soft?luma<.09?.26:.17:.40)*strength};
      shader.uniforms.mirrorMatrix=mirror.textureMatrix;
      shader.vertexShader='uniform mat4 mirrorMatrix; varying vec4 mirrorUV;\n'+
        shader.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\nmirrorUV=mirrorMatrix*vec4(position,1.0);');
      const ibl=T.ShaderChunk.envmap_physical_pars_fragment.replace(
        'vec4 envMapColor = textureCubeUV( envMap, reflectVec, roughness );',
        `vec4 envMapColor = ${soft?`softMirror(mirrorUV.xy/mirrorUV.w)`:gloss?'min(texture2DProj(reflectedScene,mirrorUV),vec4(1.1))':'texture2DProj(reflectedScene,mirrorUV)'}*mirrorStrength;`);
      shader.fragmentShader='uniform sampler2D reflectedScene; uniform float mirrorStrength; varying vec4 mirrorUV;\n'+(soft?`
        vec4 softMirror(vec2 at){
          vec4 sum=textureLod(reflectedScene,at,2.5)*.2;
          for(int i=0;i<8;i++){
            float turn=float(i)*2.3999632,far=.0045+.0014*float(i);
            sum+=textureLod(reflectedScene,at+vec2(cos(turn),sin(turn))*far,2.5)*.1;
          }
          return min(sum,vec4(1.));
        }
`:'')+
        shader.fragmentShader.replace('#include <envmap_physical_pars_fragment>',ibl);
    }
  };
  return material;
}
