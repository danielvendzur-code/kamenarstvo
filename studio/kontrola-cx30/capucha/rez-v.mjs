// Len rovinné čelo bez otvorov, pred pridaním písma. Súradnice v lokálnom
// priestore stély. Zvyšok siete vrátane fazety a pôvodných UV ostane zachovaný.
export function vyrezV(T, mesh, rezy, kamen) {
  const geo=mesh.geometry, pos=geo.attributes.position;
  if (geo.index || !Array.isArray(mesh.material)) throw Error('Očakávam neindexovanú stélu Studia');
  const top=geo.parameters.options.depth+geo.parameters.options.bevelThickness;
  const key=p=>p.x+','+p.y;
  const edges=new Map(), skip=new Set();
  for(let i=0;i<pos.count;i+=3){
    const t=[0,1,2].map(j=>new T.Vector3().fromBufferAttribute(pos,i+j));
    if(!t.every(p=>Math.abs(p.z-top)<1e-6))continue;
    skip.add(i);
    t.forEach((p,j)=>{
      const q=t[(j+1)%3], k=key(p)+'/'+key(q);
      if(!edges.delete(key(q)+'/'+key(p)))edges.set(k,[p,q]);
    });
  }
  const next=new Map([...edges.values()].map(([p,q])=>[key(p),q]));
  const rim=[];
  let p=next.values().next().value;
  while(p && next.has(key(p))){
    rim.push(new T.Vector2(p.x,p.y));
    const k=key(p);p=next.get(k);next.delete(k);
  }
  if(next.size || rim.length!==edges.size || rim.length<3)throw Error('Čelo nemá jediný obvod');
  const cuts=[],walls=[];
  for(const rez of rezy){
    const path=new T.CatmullRomCurve3(rez.map(([x,y])=>new T.Vector3(x,y,0)));
    const a=[],b=[],z=[];
    for(let i=0;i<=96;i++){
      const t=i/96,u=t*(rez.length-1),k=Math.min(Math.floor(u),rez.length-2);
      const width=T.MathUtils.lerp(rez[k][2],rez[k+1][2],u-k);
      const q=path.getPoint(t),d=path.getTangent(t);
      const off=new T.Vector2(-d.y,d.x).multiplyScalar(width/2);
      const c=new T.Vector2(q.x,q.y);
      a.push(c.clone().add(off));b.push(c.clone().sub(off));
      z.push([q.x,q.y,top-width*.55]);
    }
    cuts.push([...a,...b.slice().reverse()]);
    const A=j=>[a[j].x,a[j].y,top],B=j=>[b[j].x,b[j].y,top];
    walls.push(A(0),B(0),z[0],B(96),A(96),z[96]);
    for(let j=1;j<=96;j++){
      walls.push(A(j-1),z[j-1],A(j),A(j),z[j-1],z[j],
        B(j-1),B(j),z[j-1],B(j),z[j],z[j-1]);
    }
  }
  const tri=T.ShapeUtils.triangulateShape(rim,cuts), pts=[rim,...cuts].flat();
  const area=arr=>Math.abs(T.ShapeUtils.area(arr));
  const target=area(rim)-cuts.reduce((s,r)=>s+area(r),0);
  const real=tri.reduce((s,f)=>s+area(f.map(j=>pts[j])),0);
  if(!Number.isFinite(real)||Math.abs(real-target)>1e-6)throw Error('Rez presahuje čelo alebo sa pretína');
  const result=new T.BufferGeometry(), data={position:[],normal:[],uv:[]};
  const count=()=>data.position.length/3;
  function group(id,fn){const i=count();fn();if(count()>i)result.addGroup(i,count()-i,id);}
  for(const g of geo.groups)group(g.materialIndex,()=>{
    for(let i=g.start;i<g.start+g.count;i+=3)if(!skip.has(i))
      for(const [name,out] of Object.entries(data)){
        const attr=geo.attributes[name],n=attr.itemSize;
        out.push(...attr.array.subarray(n*i,n*(i+3)));
      }
  });
  function face(a,b,c){
    const n=new T.Triangle(...[a,b,c].map(q=>new T.Vector3(...q))).getNormal(new T.Vector3());
    if(n.z<0){[b,c]=[c,b];n.negate();}
    for(const q of [a,b,c]){data.position.push(...q);data.normal.push(n.x,n.y,n.z);data.uv.push(q[0],q[1]);}
  }
  group(0,()=>tri.forEach(f=>face(...f.map(j=>[pts[j].x,pts[j].y,top]))));
  group(mesh.material.length,()=>{for(let i=0;i<walls.length;i+=3)face(...walls.slice(i,i+3));});
  for(const [name,out] of Object.entries(data))result.setAttribute(name,new T.Float32BufferAttribute(out,name==='uv'?2:3));
  result.parameters=geo.parameters;mesh.geometry=result;mesh.material=[...mesh.material,kamen];
  return {pocet:cuts.length,nadCelom:Math.max(...walls.map(v=>v[2]-top)),hlbka:top-Math.min(...walls.map(v=>v[2])),rozdielPlochy:Math.abs(real-target)};
}
