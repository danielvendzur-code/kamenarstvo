import * as T from 'three';
import {holubica,klas,srdce,kniha,kahance,zardiniera,kamennyLampas,lavicka} from './doplnky.js';

const finishes={
  zlata:[0xf2d38f,.5,.3],strieborna:[0xd3d7d9,.60,.32],
  cierna:[0x161819,.05,.55],biela:[0xe4dfd2,.03,.75],piesokovana:[0xb5ab98,0,.93]
};

// `cistePismo` in a demo: the edge of a cut takes the shade of the stone, not of the gilding, and black ink is fully black.
// Level 2 also lets the small rows (dates, a one-line verse) grow into the free width of the stone.
let cleanCut=false,largerRows=false,bright=false;
export function cistePismo(level){cleanCut=true;largerRows=level>=2;bright=level>=3;finishes.cierna=[0x050506,0,.38];}

// Intersect the lettering column with the flat stone at the top and bottom
// of the glyph band, including every change of direction between those heights.
function fitColumn(contour,low,high,left,right){
  let start=left,end=right;
  const levels=[low,high,...contour.map(p=>p.y).filter(y=>y>low&&y<high)];
  for(const y of levels){
    let min=Infinity,max=-Infinity;
    for(let i=1;i<contour.length;i++){
      const a=contour[i-1],b=contour[i];
      if(a.y===b.y||y<Math.min(a.y,b.y)||y>Math.max(a.y,b.y))continue;
      const x=a.x+(y-a.y)*(b.x-a.x)/(b.y-a.y);
      min=Math.min(min,x);max=Math.max(max,x);
    }
    start=Math.max(start,min);end=Math.min(end,max);
  }
  return [start,end];
}

// Both canvases use the same glyph outlines. Successively narrower strokes
// lower the middle of each cut, leaving a sloping polished lip.
function engraving(mesh,lines,font,finish,anisotropy,resolution,field=mesh.userData.coverField??mesh.userData.face){
  const {left,right,height:h}=field,w=right-left;
  // Lines share the face's height unless the model letters only a band of it (inside a carved frame).
  const [low,high]=field.pas??[.08,.80],top=1-high,band=high-low;
  const mask=document.createElement('canvas'),height=document.createElement('canvas');
  mask.width=height.width=Math.max(256,Math.round(resolution*Math.min(1,w/h)));
  mask.height=height.height=Math.max(256,Math.round(resolution*Math.min(1,h/w)));
  const ctx=mask.getContext('2d'),cut=height.getContext('2d');
  cut.fillStyle='white';cut.fillRect(0,0,height.width,height.height);
  // Fit each row before painting so paired names use the same letter height.
  const layout=[],rowSize=new Map();
  // Two full dates that would come out tiny beside each other stand one under the other, as on the photographed stones.
  const paired=([text,,size])=>cleanCut&&size===.082&&/\S {4}† /.test(text??'');
  const stacked=lines.some(row=>{
    if(!paired(row))return false;
    ctx.font=row[2]*band*mask.height+'px '+font;
    const [,y,size,center,span]=row,own=mesh.userData.face?.contour,mid=(1-top-y*band)*h,half=size*band*h*.7;
    const [a,b]=own?fitColumn(own,mid-half,mid+half,left+w*(center-span/2),left+w*(center+span/2)):[0,w*span];
    return Math.max(0,b-a)*mask.width/w*.82/ctx.measureText(row[0]).width<(mesh.userData.face?.datesBelow?1.2:.74);
  });
  let broken=false;
  const rows=lines.flatMap(row=>{
    if(stacked&&paired(row)){
      const [birth,death]=row[0].split('    ');
      return [[birth,row[1]-.052,.068,row[3],row[4]],[death,row[1]+.038,.068,row[3],row[4]]];
    }
    // Where the stone is so narrow that a one-line verse would turn into a hairline, the verse takes two lines.
    // A verse the customer already wrote on two lines keeps them.
    const written=bright&&lines.some(l=>l!==row&&l[2]===.084&&l[1]>.78&&l[0]?.trim()&&l[3]===row[3]);
    if(!written&&largerRows&&row[2]===.084&&row[1]===.78&&row[0]?.includes(' ')){
      ctx.font=row[2]*band*mask.height+'px '+font;
      const [words,y,size,center,span]=row,own=mesh.userData.face?.contour,mid=(1-top-y*band)*h,half=size*band*h*.7;
      const [a,b]=own?fitColumn(own,mid-half,mid+half,left+w*(center-span/2),left+w*(center+span/2)):[0,w*span];
      if(Math.max(0,b-a)*mask.width/w*.82/ctx.measureText(words).width<.62){
        const cut=[...words.matchAll(/ /g)].map(m=>m.index).sort((p,q)=>Math.abs(p-words.length/2)-Math.abs(q-words.length/2))[0];
        const parts=[words.slice(0,cut),words.slice(cut+1)];
        let second=.876;
        if(bright&&own){
          // On a field that narrows downwards the second line moves closer to the first, where both can be larger.
          const fits=(text,y)=>{
            const m=(1-top-y*band)*h,[p,q]=fitColumn(own,m-half,m+half,left+w*(center-span/2),left+w*(center+span/2));
            return Math.min(1,Math.max(0,q-p)*mask.width/w*.82/ctx.measureText(text).width);
          };
          let best=Math.min(fits(parts[0],.79),fits(parts[1],second));
          for(const y of [.87,.862,.854,.846,.838]){
            const scale=Math.min(fits(parts[0],.79),fits(parts[1],y),(y-.79)/(size*1.14));
            if(scale>best*1.04){best=scale;second=y;}
          }
        }
        return [[parts[0],.79,size,center,span],[parts[1],second,size,center,span]];
      }
    }
    // A name so long that it would shrink below half its height breaks once, at the space or hyphen nearest its middle.
    const [text,y,size,center,span]=row;
    if(!text||size<.12)return [row];
    ctx.font=size*band*mask.height+'px '+font;
    const width=s=>ctx.measureText(s).width;
    if(mask.width*span*.82/width(text)>=.5)return [row];
    const cuts=[...text.matchAll(/[ -]/g)].map(m=>[text.slice(0,m.index+(m[0]==='-'?1:0)),text.slice(m.index+1)]).filter(([p,q])=>p.trim()&&q.trim());
    if(!cuts.length)return [row];
    const [first,second]=cuts.sort((p,q)=>Math.max(...p.map(width))-Math.max(...q.map(width)))[0];
    broken=true;
    return [[first,y-size*.27,size*.48,center,span,y],[second,y+size*.27,size*.48,center,span,y]];
  });
  // A field whose outline ends above the last row (a second verse line on a shallow slab) draws all its rows a little closer.
  // The foot is where the outline is at least a third of its full width: below that no line stays legible.
  let foot=0;
  const contour=mesh.userData.face?.contour;
  if(contour){
    const ys=contour.map(p=>p.y),low=Math.min(...ys),rise=Math.max(...ys)-low;
    const widths=Array.from({length:40},(_,i)=>{const y=low+rise*(i+.5)/40,[a,b]=fitColumn(contour,y,y,left,right);return [y,b-a];});
    const full=Math.max(...widths.map(([,v])=>v));
    foot=widths.find(([,v])=>v>full/3)[0]-rise/80;
  }
  const lowest=Math.max(0,...rows.filter(([text])=>text).map(([,y,size])=>y+size*.66+3/(band*mask.height)));
  const closer=foot>0?Math.min(1,((1-top-foot/h)/band-.004)/lowest):1;
  for(const [text,row,letter,center,span,whole] of rows){
    if(!text)continue;
    const y=row*closer,size=letter*closer;
    let px=size*band*mask.height;
    ctx.font=px+'px '+font;
    const metrics=ctx.measureText(text);
    let x=mask.width*center,available=mask.width*span;
    if(mesh.userData.face?.contour){
      const middle=(1-top-y*band)*h,halfBand=(px*.66+3)*h/mask.height;
      const [a,b]=fitColumn(mesh.userData.face.contour,middle-halfBand,middle+halfBand,
        left+w*(center-span/2),left+w*(center+span/2));
      available=(b-a)*mask.width/w;
      if(available<=0)continue;
      x=((a+b)/2-left)*mask.width/w;
    }
    px*=Math.min(1,available*.82/Math.max(metrics.width,metrics.actualBoundingBoxLeft+metrics.actualBoundingBoxRight,1));
    rowSize.set(y,Math.min(rowSize.get(y)??px,px));
    layout.push({text,x,free:x,y,verse:letter===.084&&row>=.78,available,name:row<.6&&letter>=.12,small:letter<.1&&row<.8,center,whole});
  }
  // The two lines of a verse read as one text: one letter height and one axis, those of the narrower line.
  const verse=layout.filter(l=>l.verse);
  if(verse.length===2&&verse[0].y!==verse[1].y){
    const px=Math.min(...verse.map(l=>rowSize.get(l.y))),axis=verse.reduce((a,b)=>a.available<=b.available?a:b).x;
    // Moved onto the common axis, the longer line still has to end inside its own part of the stone.
    ctx.font=px+'px '+font;
    const inside=Math.min(1,...verse.map(l=>Math.max(.5,(l.available*.96-2*Math.abs(axis-l.x))/ctx.measureText(l.text).width)));
    for(const l of verse){rowSize.set(l.y,px*inside);l.x=axis;}
  }
  // On an irregular stone every row finds its own middle and size. Read together, the given name and the surname keep
  // nearly one size, and all rows of a column stand on one axis wherever the outline leaves room for it.
  if(cleanCut)for(const center of new Set(layout.map(l=>l.center))){
    const column=layout.filter(l=>l.center===center),names=column.filter(l=>l.name);
    const least=Math.min(...names.map(l=>rowSize.get(l.y)));
    for(const l of names)rowSize.set(l.y,Math.min(rowSize.get(l.y),least*1.15));
    // How much a row must shrink to be centred on another axis inside its own part of the outline.
    const shrink=(l,axis)=>{
      ctx.font=rowSize.get(l.y)+'px '+font;
      return Math.min(1,Math.max(0,l.available*.94-2*Math.abs(axis-l.x))/ctx.measureText(l.text).width);
    };
    const worst=axis=>Math.min(...column.map(l=>shrink(l,axis)));
    const axis=column.map(l=>l.x).reduce((a,b)=>worst(b)>worst(a)?b:a),scale=worst(axis);
    if(scale>=.78)for(const l of column){
      const own=l.name?Math.min(...names.map(n=>shrink(n,axis))):shrink(l,axis);
      l.scaled=rowSize.get(l.y)*own;
    }
    if(scale>=.78)for(const l of column){rowSize.set(l.y,Math.min(rowSize.get(l.y),l.scaled));l.x=axis;}
  }
  if(largerRows&&verse.length<2&&!stacked){
    const least=Math.min(...layout.filter(l=>l.name).map(l=>rowSize.get(l.y)));
    const small=layout.filter(l=>l.small),grown=new Map();
    for(const l of small){
      const px=rowSize.get(l.y);ctx.font=px+'px '+font;
      // Dates of two people side by side: the gap between the people stays wider than the gap inside one pair of dates.
      const share=l.text.includes('    ')&&layout.some(o=>o!==l&&o.y===l.y)?.78:.9;
      const room=(l.available*share-2*Math.abs((l.free??l.x)-l.x))/ctx.measureText(l.text).width;
      grown.set(l.y,Math.min(grown.get(l.y)??Infinity,Math.max(px,Math.min(px*Math.min(1.35,room),least*.74))));
    }
    for(const [y,px] of grown)rowSize.set(y,px);
  }
  if(bright){
    // Both halves of a broken surname are one name and one size; two people's names differ only a little.
    const names=layout.filter(l=>l.name||l.whole!=null),least=Math.min(...names.map(l=>rowSize.get(l.y)));
    for(const l of names)rowSize.set(l.y,Math.min(rowSize.get(l.y),least*1.25));
    for(const l of names)if(l.whole!=null)rowSize.set(l.y,Math.min(...names.filter(n=>n.whole===l.whole).map(n=>rowSize.get(n.y))));
  }
  if(bright&&broken){
    // Dates never outgrow the name they belong to.
    const least=Math.min(...layout.filter(l=>l.name||l.whole!=null).map(l=>rowSize.get(l.y)));
    for(const l of layout)if(l.small&&l.whole==null)rowSize.set(l.y,Math.min(rowSize.get(l.y),least));
  }
  const place=new Map(layout.map(l=>[l.y,l.y]));
  if(bright&&(broken||stacked)){
    // Rows shrunk by a long name would stand at uneven distances: share the free height between them again.
    // A surname broken into two halves is one row two lines high; a short surname beside it stands at its middle.
    const slot=l=>l.whole??l.y,ys=[...new Set(layout.map(slot))].sort((a,b)=>a-b);
    const lineOf=l=>rowSize.get(l.y)*.72/(band*mask.height),split=y=>layout.filter(l=>l.whole===y);
    const tall=y=>{const halves=split(y),line=Math.max(...layout.filter(l=>slot(l)===y).map(lineOf));return halves.length?line*2.5:line;};
    const kind=y=>{const l=layout.find(l=>slot(l)===y);return l.name||l.whole!=null?0:l.verse||y>.76?2:1;};
    const weight=ys.slice(1).map((y,i)=>kind(y)===kind(ys[i])?1:kind(y)===2?2.1:1.7);
    const first=Math.min(...layout.map(l=>l.y)),last=Math.max(...layout.map(l=>l.y));
    const from=first-Math.max(...layout.filter(l=>l.y===first).map(lineOf))/2,to=last+Math.max(...layout.filter(l=>l.y===last).map(lineOf))/2;
    const unit=(to-from-ys.reduce((sum,y)=>sum+tall(y),0))/weight.reduce((a,b)=>a+b,0);
    if(unit>0){
      let at=from;
      ys.forEach((y,i)=>{
        const t=tall(y);place.set(y,at+t/2);
        for(const l of split(y))place.set(l.y,at+t/2+(l.y<y?-1:1)*t*.3);
        at+=t+unit*(weight[i]??0);
      });
      const contour=mesh.userData.face?.contour;
      if(contour)for(const l of layout){
        const px=rowSize.get(l.y),mid=(1-top-place.get(l.y)*band)*h,half=(px*.5+3)*h/mask.height;
        const row=rows.find(r=>r[0]===l.text&&r[3]===l.center),reach=(row?.[4]??1)/2;
        const [a,b]=fitColumn(contour,mid-half,mid+half,left+w*(l.center-reach),left+w*(l.center+reach));
        const axis=left+l.x*w/mask.width,room=2*Math.min(axis-a,b-axis)*mask.width/w*.94;
        ctx.font=px+'px '+font;const wide=ctx.measureText(l.text).width;
        if(room>0&&wide>room)rowSize.set(l.y,px*room/wide);
      }
    }
  }
  // On a mid-grey granite gilding needs a deeper cut and older gold to stand out.
  const ground=(Array.isArray(mesh.material)?mesh.material[0]:mesh.material).userData;
  const deep=bright&&finish==='zlata'&&(ground.luma>.55||ground.luma>.36&&mesh.userData.face?.bronze);  // a pale stone: dark bronze letters, only a hairline around them
  const greyish=cleanCut&&finish==='zlata'&&ground.luma>.3&&!deep;
  for(const {text,x,y} of layout){
    const px=rowSize.get(y);
    for(const c of [ctx,cut]){c.font=px+'px '+font;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';}
    const baseline=(top+place.get(y)*band)*mask.height;
    // The V-cut's shaded walls frame each gilded letter, which is what makes it read on a busy granite.
    ctx.strokeStyle='rgb(0,0,0)';ctx.lineWidth=deep?Math.max(5,px*.055):Math.max(6,px*(greyish?bright?.17:.12:.085));ctx.strokeText(text,x,baseline);
    ctx.fillStyle='white';ctx.fillText(text,x,baseline);
    ctx.strokeStyle='white';ctx.lineWidth=2.8;ctx.strokeText(text,x,baseline);
    cut.fillStyle='#999';cut.fillText(text,x,baseline);
    for(const [width,tone] of [[5,220],[3,182],[1,145]]){
      cut.strokeStyle='rgb('+tone+' '+tone+' '+tone+')';cut.lineWidth=width;cut.strokeText(text,x,baseline);
    }
  }
  function texture(canvas){
    const map=new T.CanvasTexture(canvas);map.anisotropy=anisotropy;return map;
  }
  const original=mesh.material,base=Array.isArray(original)?original[0]:original,material=base.clone();
  // On a pale polished stone the gilding is read by its depth: old gold instead of bright.
  const pale=base.userData.gloss&&base.userData.luma>.5;
  const [color,metalness,roughness]=deep?[0x4c2c06,.06,.5]:pale&&finish==='zlata'?[0x8a5a14,.22,.42]:greyish?bright?[0xf5bb48,.10,.5]:[0xcd962c,.25,.4]:bright&&finish==='strieborna'?[0xf3f5f6,.08,.5]:finishes[finish]??finishes.zlata;
  const maps=[texture(mask),texture(height)];
  material.customProgramCacheKey=()=>base.customProgramCacheKey()+'-engraved';
  material.onBeforeCompile=(shader,renderer)=>{
    base.onBeforeCompile(shader,renderer);
    Object.assign(shader.uniforms,{
      inscription:{value:maps[0]},cutDepth:{value:maps[1]},letterColor:{value:new T.Color(color)},
      faceBox:{value:new T.Vector4(left,w,h,mesh.userData.coverField?.bottom??0)},finishMetal:{value:metalness},finishRough:{value:roughness}
    });
    const far=cleanCut;
    shader.vertexShader='varying float faceNormalZ;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfaceNormalZ=normal.z;');
    shader.fragmentShader='varying float faceNormalZ;uniform sampler2D inscription,cutDepth;uniform vec4 faceBox;uniform vec3 letterColor;uniform float finishMetal,finishRough;\n'+shader.fragmentShader
      .replace('#include <roughnessmap_fragment>',`
        vec2 letterUV=vec2((vStone.x-faceBox.x)/faceBox.y,(vStone.y-faceBox.w)/faceBox.z);
        vec4 glyph=texture2D(inscription,letterUV${far?',-.6':''});
        ${far?`// Seen from afar one pixel holds a letter and its dark cut at once. The share of gilding is taken from what the
        // letter really covers, and a hair more of it, so the inscription stays bright and readable instead of sinking into its shade.
        vec2 dense=vec2(textureSize(inscription,0));
        float afar=smoothstep(1.2,4.,max(length(dFdx(letterUV)*dense),length(dFdy(letterUV)*dense)));
        glyph.r=clamp(glyph.r/max(glyph.a,.004),0.,1.);
        glyph.r=mix(glyph.r,smoothstep(0.,.72,glyph.r),afar);
        glyph.a=mix(glyph.a,min(1.,glyph.a*1.12),afar);`:'float afar=0.;'}
        float ink=glyph.a*step(.95,faceNormalZ)*step(abs(letterUV.x-.5),.5)*step(abs(letterUV.y-.5),.5);
        vec3 infill=finishRough>.90?mix(diffuseColor.rgb,letterColor,.66):letterColor;
        float stoneLight=smoothstep(.18,.55,dot(diffuseColor.rgb,vec3(.2126,.7152,.0722)));
        float lip=smoothstep(.61,.89,texture2D(cutDepth,letterUV).r);
        ${cleanCut?'infill=mix(min(infill*.05,diffuseColor.rgb*.4),infill,glyph.r);':'infill*=mix(.15,1.,glyph.r);'}
        infill*=1.0-stoneLight*(.39*finishMetal+.54*lip);
        diffuseColor.rgb=mix(diffuseColor.rgb,infill,ink);
        #include <roughnessmap_fragment>
        roughnessFactor=mix(roughnessFactor,finishRough,ink);`)
      .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor,finishMetal,ink'+(cleanCut?'*glyph.r':'')+');')
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        float depth=texture2D(cutDepth,letterUV).r*.0011;
        vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);
        vec3 r1=cross(sy,normal),r2=cross(normal,sx);
        float determinant=dot(sx,r1);
        normal=normalize(normal-sign(determinant)*(dFdx(depth)*r1+dFdy(depth)*r2)*ink*(1.-.8*afar)/max(abs(determinant),1e-12));`);
  };
  mesh.material=Array.isArray(original)?[material,original[1]]:material;
  return ()=>{mesh.material=original;maps.forEach(map=>map.dispose());material.dispose();};
}

function ovalPortrait(source){
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=336;
  const c=canvas.getContext('2d');c.fillStyle='#dcd5c7';c.fillRect(0,0,256,336);
  if(source){
    const scale=Math.max(256/source.width,336/source.height),w=source.width*scale,h=source.height*scale;
    c.drawImage(source,(256-w)/2,(336-h)/2,w,h);
  }else{
    const wash=c.createRadialGradient(101,91,4,128,167,185);
    wash.addColorStop(0,'#f5f0e2');wash.addColorStop(1,'#b2a997');c.fillStyle=wash;c.fillRect(0,0,256,336);
    // An anonymous profile, modelled after a cut-paper portrait.
    const profile=new Path2D('M 0 336 L 0 299 Q 22 261 77 241 Q 109 229 104 198 Q 99 182 83 163 Q 66 146 67 110 C 65 65 94 41 133 44 C 169 46 183 71 181 99 Q 179 108 185 119 L 194 139 Q 196 144 184 147 L 183 155 Q 187 159 181 162 Q 184 167 180 172 Q 178 177 177 185 Q 175 196 154 196 L 149 209 Q 151 228 174 238 Q 224 250 256 300 L 256 336 Z');
    c.fillStyle='#626059';c.fill(profile);
    c.strokeStyle='#999286';c.lineWidth=2;c.beginPath();c.moveTo(78,241);c.quadraticCurveTo(120,266,153,221);c.stroke();
  }
  const geom=new T.CircleGeometry(1,64),map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  const oval=new T.Mesh(geom,new T.MeshPhysicalMaterial({map,roughness:.22,clearcoat:.45}));
  const rim=new T.Mesh(new T.TorusGeometry(1,.035,8,80),new T.MeshStandardMaterial({color:0xb29866,metalness:.8,roughness:.34}));
  rim.scale.z=.05;oval.add(rim);return oval;
}

export function standingAccessory(id){
  const g=new T.Group();
  const bronze=new T.MeshStandardMaterial({color:0x785b39,metalness:.68,roughness:.34});
  function part(geo,mat,x,y,z){
    const mesh=new T.Mesh(geo,mat);mesh.position.set(x,y,z);mesh.castShadow=true;g.add(mesh);return mesh;
  }
  function turned(points){
    const profile=points.map(([x,y])=>new T.Vector2(x,y));
    const geometry=new T.LatheGeometry(profile,48),colors=[];
    for(let i=0;i<geometry.attributes.position.count;i++){
      const row=i%points.length;
      const recessed=row>0&&row<points.length-1&&points[row][0]<points[row-1][0];
      const light=recessed?.68:.95+.05*Math.sin(Math.floor(i/points.length)*Math.PI/12);
      colors.push(light,light*(recessed?1.09:1),light*(recessed?1.06:1));
    }
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    const metal=bronze.clone();metal.vertexColors=true;
    part(geometry,metal,0,0,0);
  }
  if(id==='vaza'){
    turned([[0,0],[.049,0],[.052,.006],[.05,.014],[.031,.023],[.031,.038],[.054,.181],[.058,.199],[.057,.204],[.051,.205],[.048,.195],[.026,.05],[0,.042]]);
  }else{
    bronze.color.setHex(0x95784e);bronze.roughness=.28;
    turned([[0,0],[.065,0],[.065,.015],[.054,.025],[0,.025]]);
    const glass=new T.MeshPhysicalMaterial({color:0xffebbf,transparent:true,opacity:.28,roughness:.11,metalness:.08,clearcoat:.7,depthWrite:false});
    part(new T.CylinderGeometry(.047,.047,.13,8),glass,0,.092,0);
    for(const x of [-.035,.035])for(const z of [-.035,.035])part(new T.CylinderGeometry(.003,.003,.14,8),bronze,x,.094,z);
    part(new T.CylinderGeometry(.023,.024,.078,24),new T.MeshStandardMaterial({color:0xe4d6b8}),0,.065,0);
    turned([[0,.157],[.063,.157],[.063,.166],[.032,.188],[.015,.195],[.009,.209],[0,.211]]);
  }
  return g;
}

export function personalizuj(monument,state,selection,model,aniso,resolution,stoneFaces){
  const faces=[];monument.traverse(mesh=>{if(mesh.userData.face)faces.push(mesh);});
  monument.updateMatrixWorld(true);
  const group=new T.Group();group.userData.release=[];monument.add(group);
  const double=selection.type==='dvojhrob',book=faces.length===2;
  const separate=book&&faces[0].userData.face.separate;
  let cover;monument.traverse(mesh=>{if(mesh.userData.coverField)cover=mesh;});
  const nameAt=state.nameAt??'face',verseAt=state.verseAt??'face';
  function onLeaf(place,index,defaultIndex){
    if(place==='slab'&&cover)return false;
    if(!book||double)return true;
    return index===(place==='rightPage'?1:place==='leftPage'?0:defaultIndex);
  }
  const people=(double?state.people:state.people.slice(0,1)).filter(p=>Object.values(p).some(Boolean));
  const datesOf=p=>[p.birth&&'* '+p.birth,p.death&&'† '+p.death].filter(Boolean).join('    ');
  if(cover){
    const lines=[];
    // On a narrow measured slab two names side by side would be tiny: they stand one under the other.
    const f=cover.userData.coverField,tall=people.length===2&&!!model.diely&&f.right-f.left<f.height*1.05;
    if(nameAt==='slab'&&tall)people.forEach((p,i)=>lines.push([p.first,.10+i*.40,.105,.5,1],[p.last,.225+i*.40,.115,.5,1],[datesOf(p),.335+i*.40,.065,.5,1]));
    else if(nameAt==='slab')people.forEach((p,i)=>{
      const center=(i+.5)/people.length,span=1/people.length;
      lines.push([p.first,.15,.15,center,span],[p.last,.35,.16,center,span],[datesOf(p),.54,.085,center,span]);
    });
    if(verseAt==='slab')state.epitaph.split(/\r?\n/).forEach((s,i)=>lines.push([s,(nameAt==='slab'?tall?.88:.73:.40)+i*(tall?.075:.12),tall?.07:.10,.5,1]));
    if(lines.some(([s])=>s))group.userData.release.push(engraving(cover,lines,state.font,state.finish,aniso,resolution));
  }
  for(const [index,mesh] of faces.entries()){
    const {left,right,height,z}=mesh.userData.face;
    const surface=new T.Group();surface.applyMatrix4(monument.matrixWorld.clone().invert().multiply(mesh.matrixWorld));group.add(surface);
    // Ornaments lie on the stone where they stand, also on a page that curves or a leaf that is turned a little.
    const seated=field=>object=>{
      if(!field.own)return object;
      const ray=new T.Raycaster(new T.Vector3(object.position.x,object.position.y,z+.5).applyMatrix4(mesh.matrixWorld),
        new T.Vector3(0,0,-1).transformDirection(mesh.matrixWorld));
      const hit=ray.intersectObject(mesh,false)[0];if(!hit)return object;
      const off=object.position.z-z;
      object.position.copy(mesh.worldToLocal(hit.point.clone())).addScaledVector(hit.face.normal,off);
      object.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),hit.face.normal);
      return object;
    };
    const lettering=[];
    const columns=double&&!book&&people.length===2?mesh.userData.face.columns:null;
    // Keep a single inscription and its ornaments in the original field.
    // Two names share one texture. The verse stays below the second name.
    const field=columns?{...mesh.userData.face,left:columns[0][0],right:columns[1][1]}:{...mesh.userData.face};
    // On a stele measured from a photograph the lettering fills its own field: ornaments take the top of it and
    // the words close up below them.
    const crown=index===0&&field.own?['kriz','fotokeramika','ornament-ruza','holubica'].filter(id=>state.extras.has(id)):[];
    let decor=null;
    if(crown.length){
      const [low,high]=field.pas??[.08,.80],band=(high-low)*height,part=band*.25,y=high*height-part/2;
      const [a,b]=field.contour?fitColumn(field.contour,y-part*.3,y+part*.3,field.left,columns?columns[0][1]:field.right):[field.left,columns?columns[0][1]:field.right];
      const unit=Math.min(part/.18,(b-a)/(crown.length*.24)),step=Math.min((b-a)/crown.length,unit*.30);
      decor={unit,y,at:id=>(a+b)/2+(crown.indexOf(id)-(crown.length-1)/2)*step};
      field.pas=[low,high-(high-low)*.27];
    }
    function column(i){
      const [a,b]=columns[i],width=field.right-field.left;
      return [((a+b)/2-field.left)/width,(b-a)/width];
    }
    // A shared line on a carved book spans two adjacent engraving canvases.
    const sharedCenter=book&&!separate?1-index:.5,sharedSpan=book&&!separate?2:1;
    people.forEach((person,i)=>{
      if(!onLeaf(nameAt,index,0)||(book&&people.length===2&&i!==index)||(separate&&double&&people.length===1&&index!==0))return;
      const shared=double&&people.length===1;
      const [center,span]=columns?column(i):
        shared?[sharedCenter,sharedSpan]:book?[.5,1]:[(i+.5)/people.length,1/people.length];
      const dates=datesOf(person);
      lettering.push([person.first,.30,.15,center,span],[person.last,.47,.16,center,span],[dates,.64,.082,center,span]);
    });
    // A single grave with a twin stele keeps the verse under the name on the wide leaf.
    const verseLeaf=separate&&!double?0:1;
    if(onLeaf(verseAt,index,verseLeaf)&&(!separate||!double||index===1)){
      const soloLeaf=book&&!double&&!separate;
      const [verseCenter,verseSpan]=columns?column(1):soloLeaf?[.5,1]:[sharedCenter,sharedSpan];
      state.epitaph.split(/\r?\n/).slice(0,2).forEach((line,i)=>lettering.push(
        [line,soloLeaf&&!onLeaf(nameAt,index,0)?.44+i*.14:.78+i*.088,soloLeaf?.12:.084,verseCenter,verseSpan]));
    }
    if(field.siroke){
      // A low, wide block (a plinth that carries the text) reads as rows: name and verse left, dates right.
      const verse=verseAt==='face'?state.epitaph.replace(/\s*\r?\n\s*/g,' '):'',named=nameAt==='face'?people:[],nameOf=p=>[p.first,p.last].filter(Boolean).join(' ');
      lettering.length=0;
      if(named.length>1){
        named.forEach((p,i)=>lettering.push([nameOf(p),.22,.30,(i+.5)/named.length,1/named.length],[datesOf(p),.53,.19,(i+.5)/named.length,1/named.length]));
        lettering.push([verse,.83,.19,.5,1]);
      }else if(named.length){
        const [p]=named,dated=p.birth||p.death,[c,w]=dated?[.35,.70]:[.5,1];
        lettering.push([nameOf(p),verse?.30:.5,.40,c,w],[p.birth&&'* '+p.birth,.3001,.26,.85,.30],[p.death&&'† '+p.death,.7401,.26,.85,.30],[verse,.74,.27,c,w]);
      }else lettering.push([verse,.5,.34,.5,1]);
    }
    if(lettering.some(([value])=>value))group.userData.release.push(engraving(mesh,lettering,state.font,state.finish,aniso,resolution,field));
    if(index===0){
      const contour=mesh.userData.face.contour;
      const [decorLeft,decorRight]=contour?fitColumn(contour,height*.67,height*.85,left,right):[left,right];
      const decorWidth=decorRight-decorLeft;
      if(state.extras.has('fotokeramika')){
        const photo=ovalPortrait(state.photo),size=decor?.unit??height;photo.scale.set(size*.063,size*.083,1);
        photo.position.set(decor?decor.at('fotokeramika'):decorLeft+decorWidth*.5,decor?.y??height*.76,z+(decor?.0024:.0008)+(mesh.userData.face.curveWidth?.014:0));surface.add(seated(field)(photo));
      }
      const sign=state.extras.has('kriz'),rose=state.extras.has('ornament-ruza');
      if(sign||rose){
        // On a measured stele the sign is as bold as the letters beside it, and dark on a pale stone.
        const bold=decor&&bright,paleStone=[mesh.material].flat()[0].userData.luma>.55;
        const bronze=new T.MeshStandardMaterial(bold?{color:paleStone?0x5a3a12:0xe2bb62,metalness:.35,roughness:.45}:{color:0xb29a65,metalness:.65,roughness:.35});
        const unit=(decor?.unit??height)*(bold?1.3:1);
        function wire(points,r,id){
          const curve=new T.CatmullRomCurve3(points.map(([x,y])=>new T.Vector3(x*unit,y*unit,0)));
          const line=new T.Mesh(new T.TubeGeometry(curve,Math.max(10,points.length*2),r*unit*(bold?1.5:1),6,false),bronze);
          line.position.set(decor?decor.at(id):decorLeft+decorWidth*(sign&&rose?.26:sign?.28:.72),decor?.y??height*.77,z+.002+(mesh.userData.face.curveWidth?.014:0));surface.add(seated(field)(line));return line;
        }
        if(sign){wire([[0,-.052],[0,.055]],.004,'kriz');wire([[-.031,.014],[.031,.014]],.004,'kriz');}
        if(rose){
          const offset=sign&&!decor?decorWidth*.48:0;
          const twig=pts=>{wire(pts,.0023,'ornament-ruza').position.x+=offset;};
          twig([[-.018,-.052],[0,-.02],[.011,.016]]);twig([[-.005,-.029],[-.028,-.010],[-.012,-.013],[-.005,-.029]]);
          const petals=[];for(let i=0;i<=96;i++){const a=i/96*Math.PI*4,r=.004+.017*i/96+.003*Math.sin(5*a);petals.push([.012+r*Math.cos(a),.030+r*Math.sin(a)]);}twig(petals);
        }
      }
      const lift=z+.002+(mesh.userData.face.curveWidth?.014:0);
      if(state.extras.has('holubica')){
        // The dove takes the first free place in the crown band and faces the centre.
        const photo=state.extras.has('fotokeramika');
        const at=!rose?.73:!sign?.27:!photo?.5:.73;
        const dove=holubica((decor?.unit??height)*(decor?.17:.21));
        dove.position.set(decorLeft+decorWidth*at,height*(at===.5?.79:.74),lift);
        if(decor)dove.position.set(decor.at('holubica'),decor.y,lift);
        if(at<.5&&!decor)dove.scale.x=-1;
        surface.add(seated(field)(dove));
      }
      if(state.extras.has('klasy')){
        const contourBase=contour?fitColumn(contour,height*.05,height*.30,left,right):[left,right];
        const span=contourBase[1]-contourBase[0];
        for(const side of [-1,1]){
          const ear=klas(height*.27,-side);
          ear.position.set(side<0?contourBase[0]+span*.085:contourBase[1]-span*.085,height*.05,lift);
          surface.add(ear);
        }
      }
    }
  }
  const grave=!['urna','pamatna'].includes(selection.type),bed=monument.userData.surface;
  // Small graves bring the pedestal forward; keep the vase and lantern in front of it.
  const headZ=grave?Math.max(-model.dlzka*.23,(bed?.pedestalFront??-Infinity)+.09):.075;
  const taken=[];
  // A lantern or vase that the photographed grave already has gives way to the one the customer picks, on the same spot.
  const spots={},home=monument.matrixWorld.clone().invert();
  monument.traverse(mesh=>{
    const id=mesh.userData.nahradza;if(!id)return;
    const by=state.extras.has(id)?id:id==='lampas'&&state.extras.has('kamenny-lampas')?'kamenny-lampas':null;
    mesh.visible=!by;
    if(by)(spots[by]??=new T.Box3()).union(new T.Box3().setFromObject(mesh,true).applyMatrix4(home));
  });
  const spotOf=id=>spots[id]&&new T.Vector3((spots[id].min.x+spots[id].max.x)/2,spots[id].min.y,(spots[id].min.z+spots[id].max.z)/2);
  for(const [id,side] of [['vaza',-1],['lampas',1]])if(state.extras.has(id)){
    const obj=standingAccessory(id);
    obj.position.set(side*(grave?model.sirka*.365:model.sirka*.50+.038),grave?(bed?.stand??.035+model.vyskaObruby+model.hrubkaDosky)+(bed?.lift?.(side*model.sirka*.365,-headZ)??0):.058,headZ);
    if(selection.type==='pamatna')obj.position.y=.755;
    // On a plinth that carries them they stand on it, beside the stele, as on the firm's photo.
    if(grave&&bed?.plinth)obj.position.set((bed.plinth.swap?-side:side)*model.sirka*bed.plinth.x,bed.plinth.top,bed.plinth.front-.075);
    // A grave that is not symmetrical names the place of its vase outright.
    const own=grave&&id==='vaza'&&bed?.plinth?.vaza;if(own)obj.position.set(own.x,own.y??bed.plinth.top,own.z);
    if(spots[id])obj.position.copy(spotOf(id));
    // The usual place may lie over a joint or an edge of a measured grave: the nearest whole flat spot takes it.
    else if(grave&&bed?.flats){
      const {x,y,z}=obj.position,g=.052;let best=Infinity;
      for(let i=-22;i<=22;i++)for(let j=-22;j<=22;j++){
        const px=x+i*.02,pz=z+j*.02,cost=Math.hypot(i,j);
        if(cost>=best||taken.some(([a,b])=>Math.hypot(a-px,b-pz)<.13))continue;
        const h=bed.flats([px-g,px+g,pz-g,pz+g]);
        if(h!=null&&h>y-.09&&h<y+.09){best=cost;obj.position.set(px,h,pz);}
      }
      taken.push([obj.position.x,obj.position.z]);
    }
    if(!grave)obj.scale.setScalar(.58);group.add(obj);
  }
  const loose=[['zardiniera',zardiniera,['F','ML','MR']],['kamenna-kniha',kniha,['F','FL','FR','ML','MR']],
    ['kamenne-srdce',srdce,['FL','FR','ML','MR','F']],['kahance',kahance,['FR','FL','MR','ML','F']],
    ['kamenny-lampas',kamennyLampas,['HR','HL','FR','FL','MR','ML']]].filter(([id])=>state.extras.has(id));
  if(grave&&bed&&(loose.length||state.extras.has('lavicka'))){
    const faces=stoneFaces();
    const w=model.sirka,d=model.dlzka,blocked=[];
    const rect=(x,z,fx,fz)=>[x-fx,x+fx,z-fz,z+fz];
    const overlaps=(a,b)=>a[0]<b[1]&&b[0]<a[1]&&a[2]<b[3]&&b[2]<a[3];
    if(bed.recess)blocked.push([bed.recess.x0-.02,bed.recess.x1+.02,bed.recess.z0-.02,bed.recess.z1+.02]);
    const slabText=cover&&((nameAt==='slab'&&people.length)||(verseAt==='slab'&&state.epitaph.trim()));
    for(const r of bed.taken??[])blocked.push(r);
    if(slabText){const f=cover.userData.coverField;blocked.push([f.left,f.right,-(f.bottom+f.height),-f.bottom]);}
    const standing=x=>model.diely&&bed.plinth?[(bed.plinth.swap?-x:x)*w*bed.plinth.x,bed.plinth.front-.075]:[x*w*.365,headZ];
    if(bed.flats)for(const [x,z] of taken)blocked.push(rect(x,z,.07,.07));
    else{
      if(state.extras.has('vaza')&&!spots.vaza)blocked.push(rect(...(bed.plinth?.vaza?[bed.plinth.vaza.x,bed.plinth.vaza.z]:standing(-1)),.07,.07));
      if(state.extras.has('lampas')&&!spots.lampas)blocked.push(rect(...standing(1),.07,.07));
    }
    const slots={F:[0,.40*d],FL:[-.28*w,.38*d],FR:[.28*w,.38*d],ML:[-.30*w,.10*d],MR:[.30*w,.10*d],HL:[-.365*w,headZ],HR:[.365*w,headZ]};
    // `volne` [x0,x1,z0,z1]: the only open part of an asymmetrical grave; every loose piece keeps to it.
    if(bed.free&&!bed.flats){const [x0,x1,z0,z1]=bed.free;for(const key in slots){const [x,z]=slots[key];slots[key]=[x0+(x1-x0)*(x/w+.5),z0+(z1-z0)*T.MathUtils.clamp(z/d/.8+.5,0,1)];}}
    for(const [id,build,order] of loose){
      const obj=build(faces),[fx,fz]=obj.userData.footprint;
      if(spots[id]){
        // No taller than a hand over the one it replaces, so it still belongs to the stone beside it.
        const own=spots[id],tall=new T.Box3().setFromObject(obj);
        obj.scale.setScalar(Math.min(1,(own.max.y-own.min.y)*1.12/(tall.max.y-tall.min.y)));
        obj.position.copy(spotOf(id));group.add(obj);continue;
      }
      let spot;
      if(model.diely){
        // On a measured grave every piece looks for the free place nearest to its usual one: nothing may stand in
        // another piece, over an edge or on the words. A piece too large for the grave is taken a size smaller.
        const [x0,x1,z0,z1]=(bed.flats?null:bed.free)??[-w/2+.02,w/2-.02,-d/2+.02,d/2-.02],[sx,sz]=slots[order[0]],tall=id==='zardiniera'||id==='kamenny-lampas';
        for(const size of [1,.8,.62]){
          const gx=fx*size,gz=fz*size;let best=Infinity;
          for(let z=z0+gz;z<=z1-gz+1e-6;z+=.02)for(let x=x0+gx;x<=x1-gx+1e-6;x+=.02){
            const r=rect(x,z,gx+.012,gz+.012);let cost=Math.hypot(x-sx,z-sz);
            for(const b of blocked){const a=Math.min(r[1],b[1])-Math.max(r[0],b[0]),c=Math.min(r[3],b[3])-Math.max(r[2],b[2]);if(a>0&&c>0)cost+=10+a*c*1000;}
            // Flowers right before the tablet would hide the names; behind it they are no use either.
            if(bed.face&&x+gx>bed.face.lava&&x-gx<bed.face.prava)cost+=Math.max(0,(tall?.62:.18)-(z-bed.pedestalFront))*(tall?5:2);
            if(cost>=best)continue;
            const y=bed.flats?bed.flats(rect(x,z,gx,gz)):bed.free?.[4]??bed.top;
            if(y==null)cost+=100;
            if(cost<best){best=cost;spot=[x,z,rect(x,z,gx,gz),y];}
          }
          obj.scale.setScalar(size);
          if(best<10)break;
        }
      }
      if(!spot)for(const key of order){
        const x=T.MathUtils.clamp(slots[key][0],-w/2+fx+.02,w/2-fx-.02);
        const z=T.MathUtils.clamp(slots[key][1],bed.pedestalFront+fz+.03,d/2-fz-.02);
        const r=rect(x,z,fx,fz);
        if(!blocked.some(b=>overlaps(b,r))){spot=[x,z,r];break;}
      }
      if(!spot){const [x,z]=slots[order[0]];spot=[x,z,rect(x,z,fx,fz)];}
      blocked.push(spot[2]);
      const onGravel=bed.gravelFrom!=null&&spot[1]-fz>bed.gravelFrom;
      obj.position.set(spot[0],spot[3]??(onGravel?bed.gravelTop:(bed.free?.[4]??bed.top)+(bed.lift?.(spot[0],-spot[1])??0)),spot[1]);group.add(obj);
    }
    if(state.extras.has('lavicka')){
      const bench=lavicka(faces);bench.position.set(w/2+.47,0,Math.min(.05,d*.1));group.add(bench);
    }
  }
  return group;
}

export function odstran(group){
  if(!group)return;
  group.removeFromParent();group.userData.release.forEach(release=>release());
  const materials=new Set();
  group.traverse(o=>{o.geometry?.dispose();for(const m of [o.material??[]].flat())materials.add(m);});
  for(const m of materials){m.map?.dispose();m.bumpMap?.dispose();m.dispose();}
}
