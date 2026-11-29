import * as T from 'three';
import {EffectComposer} from '../vendor/postprocessing/EffectComposer.js';
import {RenderPass} from '../vendor/postprocessing/RenderPass.js';
import {ShaderPass} from '../vendor/postprocessing/ShaderPass.js';
import {OutputPass} from '../vendor/postprocessing/OutputPass.js';

// A photographic depth of field: the monument stays sharp, the cemetery behind it
// melts into soft bokeh. Each sample is weighted by its own blur so a sharp
// foreground never bleeds into the background.
const shader={
  uniforms:{tDiffuse:{value:null},tDepth:{value:null},near:{value:.05},far:{value:180},
    focus:{value:4},range:{value:1.2},radius:{value:9},texel:{value:new T.Vector2(1,1)}},
  vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`
    uniform sampler2D tDiffuse,tDepth;uniform float near,far,focus,range,radius;uniform vec2 texel;varying vec2 vUv;
    float viewZ(vec2 uv){float d=texture2D(tDepth,uv).x;return near*far/((far-near)*d-far)*-1.;}
    float coc(float z){float behind=max(0.,z-focus-range*.7),front=max(0.,focus-range*.6-z);
      return clamp(behind/(z*.3)+front/(focus*.9),0.,1.);}
    void main(){
      float c=coc(viewZ(vUv));vec4 sum=texture2D(tDiffuse,vUv);float weight=1.;
      if(c>.01){
        for(int i=0;i<24;i++){
          float n=float(i)+.5;float r=sqrt(n/24.);float a=n*2.39996;
          vec2 uv=vUv+vec2(cos(a),sin(a))*r*c*radius*texel;
          float w=smoothstep(0.,.25,coc(viewZ(uv)));
          sum+=texture2D(tDiffuse,uv)*w;weight+=w;
        }
      }
      gl_FragColor=sum/weight;
    }`
};

class DepthPass extends ShaderPass{
  render(renderer,writeBuffer,readBuffer,delta,mask){
    this.material.uniforms.tDepth.value=readBuffer.depthTexture;
    super.render(renderer,writeBuffer,readBuffer,delta,mask);
  }
}

export function hlbkaOstrosti(renderer,scene,camera){
  const size=renderer.getDrawingBufferSize(new T.Vector2());
  const target=new T.WebGLRenderTarget(size.x,size.y,{type:T.HalfFloatType,depthTexture:new T.DepthTexture(size.x,size.y)});
  const composer=new EffectComposer(renderer,target);
  // The scene is drawn into renderTarget2; the blur writes into renderTarget1, which must not hold the same depth source.
  composer.renderTarget1.depthTexture=null;
  composer.addPass(new RenderPass(scene,camera));
  const blur=new DepthPass(shader);composer.addPass(blur);
  composer.addPass(new OutputPass());
  let ratio=0,width=0,height=0;
  return {
    render(focus){
      const r=renderer.getPixelRatio(),s=renderer.getSize(new T.Vector2());
      if(r!==ratio||s.x!==width||s.y!==height){
        ratio=r;width=s.x;height=s.y;composer.setPixelRatio(r);composer.setSize(s.x,s.y);
      }
      const u=blur.material.uniforms;
      u.near.value=camera.near;u.far.value=camera.far;u.focus.value=focus;
      u.texel.value.set(1/(width*ratio),1/(height*ratio));u.radius.value=13*ratio;
      composer.render();
    }
  };
}
