import * as T from '../vendor/three.module.min.js';
import {grade} from './dotiahni.js';

// The photograph of a resting view. While the view moves the scene is drawn once per frame as always; when it stops,
// many slightly shifted pictures are averaged (clean edges, readable grain, soft sun) and the open sky seen by every
// point of the grave is sampled through real shadows, so joints, recesses and the ground under a slab darken as in life.
const quadShader={
  vertexShader:'varying vec2 at;void main(){at=uv;gl_Position=vec4(position.xy,1.,1.);}',
  depthTest:false,depthWrite:false,toneMapped:false,fog:false
};
export function fotografia({renderer,scene,camera,sun,mobile,forced=false,occlusion=1,reuse=()=>{},live=null}){
  let pictures=mobile?10:16,skies=mobile?20:36;
  const eye=new T.OrthographicCamera(-1,1,1,-1,0,1),quad=new T.Mesh(new T.PlaneGeometry(2,2)),stage=new T.Scene();
  quad.frustumCulled=false;stage.add(quad);
  const add=new T.ShaderMaterial({...quadShader,uniforms:{picture:{value:null},share:{value:1}},
    fragmentShader:'varying vec2 at;uniform sampler2D picture;uniform float share;void main(){gl_FragColor=vec4(texture2D(picture,at).rgb*share,1.);}',
    blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendEquation:T.AddEquation,transparent:true});
  const show=new T.ShaderMaterial({...quadShader,
    uniforms:{before:{value:null},light:{value:null},sky:{value:null},t:{value:0},depth:{value:occlusion},texel:{value:new T.Vector2()}},
    fragmentShader:`${grade}varying vec2 at;uniform sampler2D before,light,sky;uniform float t,depth;uniform vec2 texel;
      vec3 open(vec3 c){return pow(c,vec3(2.2));}
      void main(){
        vec3 c=texture2D(light,at).rgb;
        // A light unsharp mask gives back the bite that averaging takes from the finest grain.
        vec3 around=(texture2D(light,at+vec2(texel.x,0.)).rgb+texture2D(light,at-vec2(texel.x,0.)).rgb
          +texture2D(light,at+vec2(0.,texel.y)).rgb+texture2D(light,at-vec2(0.,texel.y)).rgb)*.25;
        c=clamp(c+(c-around)*.35,0.,1.);
        vec2 s=texture2D(sky,at).rg;
        float seen=clamp(s.r/max(s.g,.001),0.,1.);
        c=grade(pow(open(c)*mix(1.,smoothstep(-.12,.92,seen),depth),vec3(1./2.2)));
        gl_FragColor=vec4(mix(texture2D(before,at).rgb,c,t),1.);
      }`});
  // How much of one direction of the sky reaches the surface: red with the grave in the way, green without it.
  const reach=new T.MeshLambertMaterial({color:0xffffff,fog:false,side:T.DoubleSide});
  reach.toneMapped=false;
  reach.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <shadowmap_pars_fragment>','#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>')
      .replace('#include <opaque_fragment>',`float facing=max(0.,dot(normal,directionalLights[0].direction));
        gl_FragColor=vec4(facing*getShadowMask(),facing,0.,1.);`)
      .replace('#include <tonemapping_fragment>','').replace('#include <colorspace_fragment>','');
  };
  let before,shot,light,sky,run=0,handle=0,done=false,strikes=0,again=0;
  const size=new T.Vector2();
  function targets(){
    renderer.getDrawingBufferSize(size);
    if(before&&before.width===size.x&&before.height===size.y)return;
    for(const t of [before,shot,light,sky])t?.dispose();
    const picture=()=>{
      const t=new T.WebGLRenderTarget(size.x,size.y,{samples:4,generateMipmaps:false});
      // Same tone mapping and colour space as the canvas, hence the very same shader programs.
      t.texture.colorSpace=T.SRGBColorSpace;t.texture.internalFormat='RGBA8';t.isXRRenderTarget=true;return t;
    };
    const sum=()=>new T.WebGLRenderTarget(size.x,size.y,{type:T.HalfFloatType,depthBuffer:false,generateMipmaps:false});
    shot=picture();
    // The picture the photograph fades in from is a plain copy: only one large smoothed target is kept in memory.
    before=new T.WebGLRenderTarget(size.x,size.y,{depthBuffer:false,generateMipmaps:false});
    light=sum();sky=sum();show.uniforms.texel.value.set(1/size.x,1/size.y);
  }
  function paint(material,target,clear){
    const auto=renderer.autoClear,shadows=renderer.shadowMap.needsUpdate;
    renderer.autoClear=false;renderer.shadowMap.needsUpdate=false;
    renderer.setRenderTarget(target);
    // The first picture replaces what the target held, the following ones are added to it.
    if(target)material.blending=clear?T.NoBlending:T.CustomBlending;
    quad.material=material;renderer.render(stage,eye);
    renderer.setRenderTarget(null);renderer.autoClear=auto;renderer.shadowMap.needsUpdate=shadows;
  }
  const spread=(i,n)=>[(i*.7548776662+.5)%1,(i*.5698402910+.5)%1,n];
  const home=new T.Vector3(),turn=new T.Vector3();
  function picture(i,target){
    home.copy(sun.position);
    const [x,y]=spread(i);
    if(i){
      camera.setViewOffset(size.x,size.y,(x-.5)*1.1,(y-.5)*1.1,size.x,size.y);
      turn.set(x-.5,0,y-.5).multiplyScalar(home.length()*.05);sun.position.add(turn);renderer.shadowMap.needsUpdate=true;
    }
    renderer.setRenderTarget(target);
    // The reflections hardly differ between two shifted pictures: a fresh capture for every third one is enough.
    reuse(i%3!==0);
    try{renderer.render(scene,camera);}
    finally{reuse(false);renderer.setRenderTarget(null);if(i)camera.clearViewOffset();sun.position.copy(home);if(i)renderer.shadowMap.needsUpdate=true;}
  }
  function direction(i){
    const [x,y]=spread(i),angle=x*Math.PI*2,up=.10+.88*y,flat=Math.sqrt(1-up*up);
    const lens=sun.shadow.camera,kept=[lens.left,lens.right,lens.top,lens.bottom,lens.near,lens.far],background=scene.background,hidden=[],calls=[];
    const colour=renderer.getClearColor(new T.Color()).clone(),alpha=renderer.getClearAlpha();
    const [jx,jy]=spread(i*3+1);
    home.copy(sun.position);
    scene.traverseVisible(o=>{
      if(!(o.isMesh||o.isPoints||o.isLine||o.isSprite))return;
      const list=[o.material].flat();
      if(!o.isMesh||o.isInstancedMesh||list.some(m=>m.transparent||m.alphaTest>0||m.isMeshBasicMaterial||m.isShaderMaterial)){hidden.push(o);return;}
      if(Object.hasOwn(o,'onBeforeRender')){calls.push([o,o.onBeforeRender]);o.onBeforeRender=()=>{};}
    });
    // Hidden objects still have to throw their shade, so only their own picture is left out.
    for(const o of hidden)o.layers.disable(0);
    try{
      sun.position.set(Math.cos(angle)*flat,up,Math.sin(angle)*flat).multiplyScalar(6);
      Object.assign(lens,{left:-2.4,right:2.4,top:2.4,bottom:-2.4,near:.5,far:12});lens.updateProjectionMatrix();
      renderer.shadowMap.needsUpdate=true;scene.background=null;scene.overrideMaterial=reach;renderer.setClearColor(0xffffff,1);
      camera.setViewOffset(size.x,size.y,(jx-.5),(jy-.5),size.x,size.y);
      renderer.setRenderTarget(shot);renderer.render(scene,camera);
    }finally{
      renderer.setRenderTarget(null);camera.clearViewOffset();scene.overrideMaterial=null;scene.background=background;renderer.setClearColor(colour,alpha);
      for(const o of hidden)o.layers.enable(0);for(const [o,call] of calls)o.onBeforeRender=call;
      sun.position.copy(home);[lens.left,lens.right,lens.top,lens.bottom,lens.near,lens.far]=kept;lens.updateProjectionMatrix();renderer.shadowMap.needsUpdate=true;
    }
  }
  function present(t){
    show.uniforms.before.value=before.texture;show.uniforms.light.value=light.texture;show.uniforms.sky.value=sky.texture;show.uniforms.t.value=t;
    paint(show,null,false);
  }
  function stop(){run++;clearTimeout(again);cancelAnimationFrame(handle);done=false;delete renderer.domElement.dataset.foto;}
  // `level`: a weaker device averages fewer pictures, so it is done sooner and stays ready for the next touch.
  function start(level=0){
    if(strikes>3||document.hidden)return;
    stop();targets();
    if(!forced)[pictures,skies]=level>2||strikes>1?[6,12]:level>1||strikes?[9,18]:mobile?[10,20]:[16,36];
    const mine=run,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;let i=0,last=performance.now(),slow=0,shown=0;
    const next=()=>{if(mine===run)handle=requestAnimationFrame(step);};
    function step(now){
      if(mine!==run)return;
      const gap=now-last;last=now;
      // A device that needs too long for one picture keeps the ordinary frame for now. The pause may as well have come from
      // elsewhere (a file unpacked, another tab), so a shorter photograph is tried again; only the fourth failure is final.
      // The first sky picture is excused, it compiles its shader.
      if(!forced&&i>1&&i!==pictures+1&&(gap>900||gap>300&&++slow>3)){strikes++;again=setTimeout(()=>{if(mine===run)start(level);},1500);return;}
      if(i<pictures){
        picture(i,shot);add.uniforms.picture.value=shot.texture;
        if(!i&&live)live(before);
        else if(!i){add.uniforms.share.value=1;paint(add,before,true);}
        add.uniforms.share.value=1/pictures;paint(add,light,i===0);
      }else if(i<pictures+skies){
        const k=i-pictures;direction(k);add.uniforms.picture.value=shot.texture;add.uniforms.share.value=1/skies;paint(add,sky,k===0);
      }else{
        shown||=now;const t=calm?1:Math.min(1,(now-shown)/420);present(t*t*(3-2*t));
        if(t===1){done=true;strikes=0;renderer.domElement.dataset.foto='1';return;}
      }
      i++;next();
    }
    next();
  }
  return {start,stop,forgive(){strikes=0;},repeat(){if(done)present(1);return done;}};
}
