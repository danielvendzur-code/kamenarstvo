import * as T from 'three';

// Joins the still pieces of one grave into a few meshes, one per material, so the graphics card is asked once instead of
// dozens of times. A stone or tile whose pattern depends on where each piece stands keeps that in three attributes:
// `kusBod` (the point in the piece), `kusNormala` (its own normal) and `kusStred` (where the piece stands).
function key(m){
  return [m.type,m.color?.getHex(),m.emissive?.getHex(),m.emissiveIntensity,m.metalness,m.roughness,m.clearcoat,m.clearcoatRoughness,m.opacity,m.transparent,
    m.depthWrite,m.side,m.vertexColors,m.flatShading,m.toneMapped,m.fog,m.alphaTest,m.envMapIntensity,m.map?.uuid,m.bumpMap?.uuid,m.normalMap?.uuid,m.roughnessMap?.uuid,m.alphaMap?.uuid].join();
}
export function zluc(group,pieceMaterials,known=new Map()){
  group.updateWorldMatrix(true,true);
  const inverse=group.matrixWorld.clone().invert(),sets=new Map(),used=[];
  group.traverse(mesh=>{
    if(!mesh.isMesh||mesh.isInstancedMesh||mesh.children.length||Object.hasOwn(mesh,'onBeforeRender')||mesh.geometry.morphAttributes.position)return;
    const list=[mesh.material].flat(),geometry=mesh.geometry,total=geometry.index?.count??geometry.attributes.position.count;
    const groups=Array.isArray(mesh.material)?geometry.groups:[{start:0,count:total,materialIndex:0}];
    for(const part of groups){
      const original=list[part.materialIndex];
      if(!original)continue;
      let material=pieceMaterials.get(original);const own=!!material;
      if(!material){const k=key(original);if(!known.has(k))known.set(k,original);material=known.get(k);}
      const id=[material.uuid,mesh.castShadow,mesh.receiveShadow,mesh.renderOrder].join();
      if(!sets.has(id))sets.set(id,{material,own,mesh,parts:[]});
      sets.get(id).parts.push({mesh,start:part.start,count:Math.min(part.count,total-part.start)});
    }
    used.push(mesh);
  });
  const p=new T.Vector3(),n=new T.Vector3(),centre=new T.Vector3(),matrix=new T.Matrix4(),normal=new T.Matrix3();
  for(const {material,own,mesh:first,parts} of sets.values()){
    const data={position:[],normal:[]},index=[];
    if(own)Object.assign(data,{kusBod:[],kusNormala:[],kusStred:[],slabCut:[]});
    if(material.map||material.bumpMap)data.uv=[];
    if(material.vertexColors)data.color=[];
    for(const {mesh,start,count} of parts){
      const a=mesh.geometry.attributes,order=mesh.geometry.index;
      matrix.multiplyMatrices(inverse,mesh.matrixWorld);normal.getNormalMatrix(matrix);centre.setFromMatrixPosition(mesh.matrixWorld);
      const flip=matrix.determinant()<0,seen=new Map(),corners=[];
      for(let i=start;i<start+count;i++){
        const v=order?order.getX(i):i;
        if(!seen.has(v)){
          seen.set(v,data.position.length/3);
          p.fromBufferAttribute(a.position,v);n.fromBufferAttribute(a.normal,v);
          if(own){data.kusBod.push(p.x,p.y,p.z);data.kusNormala.push(n.x,n.y,n.z);data.kusStred.push(centre.x,centre.y,centre.z);data.slabCut.push(a.slabCut?.getX(v)??0);}
          p.applyMatrix4(matrix);n.applyMatrix3(normal).normalize();
          data.position.push(p.x,p.y,p.z);data.normal.push(n.x,n.y,n.z);
          if(data.uv)data.uv.push(a.uv?.getX(v)??0,a.uv?.getY(v)??0);
          if(data.color)data.color.push(a.color?.getX(v)??1,a.color?.getY(v)??1,a.color?.getZ(v)??1);
        }
        corners.push(seen.get(v));
      }
      for(let i=0;i<corners.length;i+=3)index.push(corners[i],corners[i+(flip?2:1)],corners[i+(flip?1:2)]);
    }
    const geometry=new T.BufferGeometry();
    for(const [name,values] of Object.entries(data))geometry.setAttribute(name,new T.Float32BufferAttribute(values,['uv'].includes(name)?2:name==='slabCut'?1:3));
    geometry.setIndex(index);
    const joined=new T.Mesh(geometry,material);
    joined.castShadow=first.castShadow;joined.receiveShadow=first.receiveShadow;joined.renderOrder=first.renderOrder;group.add(joined);
  }
  for(const mesh of used){mesh.removeFromParent();mesh.geometry.dispose();}
  return group;
}
