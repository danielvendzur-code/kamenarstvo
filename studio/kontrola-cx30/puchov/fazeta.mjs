// Rez po úsekoch medzi rohmi. Pri rohu pretni obe odsadené dotyčnice,
// potom rozlož pozdĺžny posun do oboch hrán, aby sa pás nepreložil.
export function fazeta(T, mesh, obrys, h) {
  const geo=mesh.geometry
  geo.computeBoundingBox()
  const base=geo.boundingBox.min.y
  const back=geo.boundingBox.min.z, front=mesh.userData.face.z
  const p=obrys.points.map(([x,y])=>new T.Vector2(x*obrys.aspect*h/2,y*h))
  const last=p.length-1
  const corners=obrys.points.flatMap((v,i)=>v[2]?[i]:[])
  if(obrys.holes.length || corners[0]!==0 || corners.at(-1)!==last) throw Error('Neplatný profil fazety')
  const s=[0]
  for(let i=1;i<=last;i++)s.push(s[i-1]+p[i].distanceTo(p[i-1]))
  const edges=obrys.detaily.skosenie.map(z=>{
    const at=q=>obrys.points.findIndex(([x,y])=>x===q[0]&&y===q[1])
    const a=at(z.od),b=at(z.do)
    if(a<0 || b<=a)throw Error('Chýba koncový bod fazety')
    return {...z,a,b}
  })
  const inner=p.map(v=>v.clone()), depth=p.map(()=>0)
  const sections=corners.slice(1).map((b,j)=>{
    const a=corners[j]
    const normal=[],tangent=[],width=[]
    for(let i=a;i<=b;i++){
      const t=p[Math.min(i+1,b)].clone().sub(p[Math.max(i-1,a)]).normalize()
      tangent[i]=t
      normal[i]=new T.Vector2(-t.y,t.x)
      const z=edges.find(z=>z.a<b && z.b>a && i>=z.a && i<=z.b)
      width[i]=0
      if(!z)continue
      const u=s[i]-s[z.a],v=s[z.b]-s[i], [r,l]=z.nabeh
      const f=T.MathUtils.smoothstep(Math.min(r?u/(r*h):1,l?v/(l*h):1),0,1)
      const [w,end=w]=[z.sirka].flat()
      width[i]=h*f*T.MathUtils.lerp(w,end,u/(u+v))
      depth[i]=Math.max(depth[i],h*f*z.hlbka)
    }
    return {a,b,tangent,normal,width}
  })
  const joint=p.map(()=>new T.Vector2())
  for(let j=1;j<sections.length;j++){
    const L=sections[j-1],R=sections[j],i=R.a
    const a=L.normal[i],b=R.normal[i],det=a.cross(b)
    if(Math.abs(det)<1e-6)throw Error('Rovnobežné dotyčnice')
    joint[i].set(L.width[i]*b.y-R.width[i]*a.y,R.width[i]*a.x-L.width[i]*b.x).divideScalar(det)
  }
  for(const {a,b,tangent,normal,width} of sections){
    const len=s[b]-s[a]
    const fade=t=>1-T.MathUtils.smoothstep(t,0,Math.min(.46*len,.15*h))
    for(let i=a;i<=b;i++){
      const shift=joint[a].dot(tangent[a])*fade(s[i]-s[a])+joint[b].dot(tangent[b])*fade(s[b]-s[i])
      inner[i].copy(p[i]).addScaledVector(normal[i],width[i]).addScaledVector(tangent[i],shift)
      if(i>a && inner[i].clone().sub(inner[i-1]).dot(tangent[i])<=0)throw Error('Preložená fazeta')
    }
  }
  // Na nebrúsenej strane zdieľajú čelo aj bok tie isté vzorky.
  for(let i=0;i<=last;i++)if(!depth[i])p[i].copy(inner[i])
  for(let i=1;i<=last;i++)s[i]=s[i-1]+p[i].distanceTo(p[i-1])
  const pos=[],uv=[],out=new T.BufferGeometry()
  const point=(v,z,u=v.x,t=v.y)=>{pos.push(v.x,v.y+base,z);uv.push(u,t)}
  for(const tri of T.ShapeUtils.triangulateShape(inner,[]))for(const i of tri)point(inner[i],front)
  for(const tri of T.ShapeUtils.triangulateShape(p,[]))for(const i of tri.reverse())point(p[i],back)
  out.addGroup(0,pos.length/3,0)
  const start=pos.length/3
  for(let i=0;i<=last;i++){
    const j=(i+1)%p.length
    const a=front-depth[i],b=front-depth[j]
    const l=s[i],r=l+p[i].distanceTo(p[j])
    point(p[i],back,l,back);point(p[j],back,r,back);point(p[j],b,r,b)
    point(p[i],back,l,back);point(p[j],b,r,b);point(p[i],a,l,a)
    if(depth[j]){point(p[i],a);point(p[j],b);point(inner[j],front)}
    if(depth[i]){point(p[i],a);point(inner[j],front);point(inner[i],front)}
  }
  out.addGroup(start,pos.length/3-start,1)
  out.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  out.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  out.computeVertexNormals()
  out.computeBoundingBox()
  mesh.geometry=out
  geo.dispose()
}
