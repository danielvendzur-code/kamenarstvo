import * as T from '../vendor/three.module.min.js';

// The finish of every live picture, turning or not: the shade that gathers in joints, under slabs and where the grave
// meets the ground, and a careful sharpening. What the photograph works out at rest is thus already there on the move.
const flat={
  vertexShader:'varying vec2 at;void main(){at=uv;gl_Position=vec4(position.xy,1.,1.);}',
  depthTest:false,depthWrite:false,toneMapped:false,fog:false
};
// The grading a photographer would give the picture: a little more depth between light and shade and fuller colour,
// with the middle tones left where the stones were matched to their photographs.
export const grade=`vec3 grade(vec3 c){
  vec3 s=c*c*(3.-2.*c);float l=dot(c,vec3(.2126,.7152,.0722));
  c=mix(c,s,.16*smoothstep(0.,.35,l)+.08);l=dot(c,vec3(.2126,.7152,.0722));
  return clamp(mix(vec3(l),c,1.10),0.,1.);
}
`;
export function dotiahni({renderer,scene,camera,samples=10}){
  const eye=new T.OrthographicCamera(-1,1,1,-1,0,1),quad=new T.Mesh(new T.PlaneGeometry(2,2)),stage=new T.Scene();
  quad.frustumCulled=false;stage.add(quad);
  // Depths are read at the middle of a point: on the line between two, rounding picked now one, now the other, and the
  // shade of an even floor broke into stripes.
  const place=`uniform highp sampler2D depth;uniform vec2 near_far,lens,texel;
    vec2 middleOf(vec2 p){return (floor(p/texel+.25)+.5)*texel;}
    float away(vec2 p){float z=texture2D(depth,middleOf(p)).r;return near_far.x*near_far.y/(near_far.y-z*(near_far.y-near_far.x));}`;
  const shade=new T.ShaderMaterial({...flat,uniforms:{depth:{value:null},near_far:{value:new T.Vector2()},lens:{value:new T.Vector2()},
    middle:{value:new T.Vector2()},texel:{value:new T.Vector2()}},
  fragmentShader:`varying vec2 at;${place}uniform vec2 middle;
    vec3 spot(vec2 p){p=middleOf(p);float d=away(p);return vec3((p*2.-1.+middle)*lens*d,-d);}
    void main(){
      vec3 here=spot(at);
      if(-here.z>14.){gl_FragColor=vec4(1.);return;}
      // The flatter of the two neighbours on each side belongs to the same face.
      vec2 step_=texel*2.;
      vec3 l=here-spot(at-vec2(step_.x,0.)),r=spot(at+vec2(step_.x,0.))-here,d=here-spot(at-vec2(0.,step_.y)),u=spot(at+vec2(0.,step_.y))-here;
      vec3 n=normalize(cross(abs(l.z)<abs(r.z)?l:r,abs(d.z)<abs(u.z)?d:u));
      float turn=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831853,dark=0.;
      for(int i=0;i<${samples};i++){
        float k=(float(i)+.5)/${samples}.,angle=turn+float(i)*2.3999632;
        // Two reaches at once: the wide shade of a slab over the ground and the narrow one of a joint.
        float reach=mod(float(i),2.)<.5?.75:.13;
        vec3 v=spot(at+vec2(cos(angle),sin(angle))*sqrt(k)*reach/(lens*2.*-here.z))-here;
        float far=length(v);
        dark+=max(0.,(dot(v,n)-.0012*-here.z)/(far+.0005)-.08)*(1.-smoothstep(reach*.5,reach*1.6,far));
      }
      gl_FragColor=vec4(vec3(clamp(1.-dark*2.1/${samples}.,0.,1.)),1.);
    }`});
  // The grain of the few samples is smoothed among points of the same face, on the small picture where it costs little.
  const smooth=new T.ShaderMaterial({...flat,uniforms:{shadeMap:{value:null},depth:shade.uniforms.depth,near_far:shade.uniforms.near_far,
    lens:shade.uniforms.lens,texel:shade.uniforms.texel,half_:{value:new T.Vector2()}},
  fragmentShader:`varying vec2 at;${place}uniform sampler2D shadeMap;uniform vec2 half_;
    void main(){
      float here=away(at),sum=0.,all=0.;
      if(here>14.){gl_FragColor=vec4(1.);return;}
      for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){
        vec2 p=at+vec2(x,y)*half_;
        float w=1./(.004+abs(away(p)-here));sum+=texture2D(shadeMap,p).r*w;all+=w;
      }
      gl_FragColor=vec4(vec3(sum/all),1.);
    }`});
  const finish=new T.ShaderMaterial({...flat,uniforms:{picture:{value:null},shadeMap:{value:null},depth:{value:null},near_far:shade.uniforms.near_far,
    lens:shade.uniforms.lens,texel:shade.uniforms.texel,point:{value:new T.Vector2()},half_:smooth.uniforms.half_},
  fragmentShader:`varying vec2 at;${place}${grade}uniform sampler2D picture,shadeMap;uniform vec2 point,half_;
    // One point of the display out of the finer picture.
    vec3 seen(vec2 p){vec2 q=point*.25,o=vec2(q.x,-q.y);
      return (texture2D(picture,p+q).rgb+texture2D(picture,p-q).rgb+texture2D(picture,p+o).rgb+texture2D(picture,p-o).rgb)*.25;}
    void main(){
      vec3 c=seen(at),a=texture2D(picture,at+vec2(point.x,0.)).rgb,b=texture2D(picture,at-vec2(point.x,0.)).rgb,
        e=texture2D(picture,at+vec2(0.,point.y)).rgb,f=texture2D(picture,at-vec2(0.,point.y)).rgb;
      // Sharpened only as far as the neighbours allow, so no edge gets a halo.
      vec3 low=min(c,min(min(a,b),min(e,f))),high=max(c,max(max(a,b),max(e,f)));
      c=clamp(c+(c-(a+b+e+f)*.25)*.55,low,high);
      // Brought up to full size from the four nearest points, the ones of the same face counting most.
      float here=away(at),sum=0.,all=0.;
      vec2 cell=at/half_-.5,part=fract(cell),base=(floor(cell)+.5)*half_;
      for(int i=0;i<4;i++){
        vec2 o=vec2(i-(i/2)*2,i/2),p=base+o*half_,m=mix(1.-part,part,o);
        float w=(m.x*m.y+.02)/(.004+abs(away(p)-here));sum+=texture2D(shadeMap,p).r*w;all+=w;
      }
      c=grade(pow(pow(c,vec3(2.2))*(sum/all),vec3(1./2.2)));
      gl_FragColor=vec4(c,1.);
    }`});
  const size=new T.Vector2(),glass=new T.Vector2();let shot,dark,calm,fine=1;
  function targets(){
    renderer.getDrawingBufferSize(glass);size.set(Math.round(glass.x*fine),Math.round(glass.y*fine));
    finish.uniforms.point.value.set(1/glass.x,1/glass.y);
    if(shot?.width===size.x&&shot.height===size.y)return;
    shot?.depthTexture.dispose();shot?.dispose();dark?.dispose();calm?.dispose();
    shot=new T.WebGLRenderTarget(size.x,size.y,{samples:4,generateMipmaps:false,depthTexture:new T.DepthTexture(size.x,size.y,T.UnsignedIntType)});
    // Same tone mapping and colour space as the canvas, hence the very same shader programs.
    shot.texture.colorSpace=T.SRGBColorSpace;shot.texture.internalFormat='RGBA8';shot.isXRRenderTarget=true;
    const w=Math.ceil(size.x/2),h=Math.ceil(size.y/2);
    dark=new T.WebGLRenderTarget(w,h,{depthBuffer:false,generateMipmaps:false});calm=dark.clone();
    shade.uniforms.texel.value.set(1/size.x,1/size.y);finish.uniforms.half_.value.set(1/w,1/h);
  }
  function paint(material,target){
    quad.material=material;renderer.setRenderTarget(target);renderer.render(stage,eye);
  }
  function render(view=camera){
    targets();
    renderer.setRenderTarget(shot);renderer.render(scene,view);
    compose(null,view);
  }
  // The last picture once more, into `target`: the photograph starts from exactly what is on the screen.
  function compose(target,view=camera){
    const m=view.projectionMatrix.elements;
    shade.uniforms.near_far.value.set(view.near,view.far);shade.uniforms.lens.value.set(1/m[0],1/m[5]);shade.uniforms.middle.value.set(m[8],m[9]);
    shade.uniforms.depth.value=finish.uniforms.depth.value=shot.depthTexture;
    finish.uniforms.picture.value=shot.texture;smooth.uniforms.shadeMap.value=dark.texture;finish.uniforms.shadeMap.value=calm.texture;
    const auto=renderer.autoClear,shadows=renderer.shadowMap.needsUpdate;
    renderer.autoClear=false;renderer.shadowMap.needsUpdate=false;
    try{paint(shade,dark);paint(smooth,calm);paint(finish,target);}
    finally{renderer.setRenderTarget(null);renderer.autoClear=auto;renderer.shadowMap.needsUpdate=shadows;}
  }
  // Every shader of the scene is asked for at once, for exactly this target, so the driver prepares them side by side.
  function compile(){targets();renderer.setRenderTarget(shot);try{renderer.compile(scene,camera);}finally{renderer.setRenderTarget(null);}}
  return {render,compile,again(target){compose(target);},finer(share){fine=share;}};
}
