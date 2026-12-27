import * as T from 'three';

// A sampled sculpted stone surface, in the coordinates of the traced tablet.
// The zero ring sinks into its solid backing so silhouettes stay closed.
export function rezba(host,z,{w,h,depth,samples},width,height,material){
  const values=atob(samples);
  if(values.length!==w*h)return;
  const ids=new Uint32Array(w*h),xyz=[],indices=[],tones=[];
  function vertex(i){
    if(ids[i])return ids[i]-1;
    const value=values.charCodeAt(i);
    // Estimate local occlusion from the height field at two radii.
    const x=i%w,y=Math.floor(i/w);
    let shade=0;
    for(const r of [3,9]){
      if(x<r||x+r>=w||y<r||y+r>=h)continue;
      const avg=(values.charCodeAt(i-r)+values.charCodeAt(i+r)+
                 values.charCodeAt(i-r*w)+values.charCodeAt(i+r*w))*.25;
      shade+=Math.max(0,avg-value)/r;
    }
    const tone=Math.round(255*Math.exp(-shade*.15));
    tones.push(tone,tone,tone);
    xyz.push((i%w/(w-1)-.5)*width,(1-Math.floor(i/w)/(h-1))*height,
      z+(value?value*depth/255:-.0004));
    ids[i]=xyz.length/3;
    return ids[i]-1;
  }
  for(let y=0;y<h-1;y++)for(let x=0;x<w-1;x++){
    const i=y*w+x;
    if(!(values.charCodeAt(i)||values.charCodeAt(i+1)||values.charCodeAt(i+w)||values.charCodeAt(i+w+1)))continue;
    const a=vertex(i),b=vertex(i+w),c=vertex(i+w+1),d=vertex(i+1);
    indices.push(a,b,c,a,c,d);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.setAttribute('color',new T.Uint8BufferAttribute(tones,3,true));
  const stone=material.clone();
  stone.vertexColors=true;
  const mesh=new T.Mesh(geo,stone);
  mesh.castShadow=mesh.receiveShadow=true;
  host.add(mesh);
}
