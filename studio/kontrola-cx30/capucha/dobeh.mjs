// Len dva zadné stupne väčšej dosky, v poradí od čela. Použiť raz na čerstvú sieť.
export function dobehVlny(mesh, poradie, vyska, pataY, vyskaPx, ustup) {
  if (![0,1].includes(poradie)) throw Error('Neplatné poradie vlny');
  const g=mesh.geometry, p=g.attributes.position;
  g.computeBoundingBox();
  const back=g.boundingBox.min.z;
  const depth=g.boundingBox.max.z-back;
  for(let i=0;i<p.count;i++){
    const y=pataY-(p.getY(i)+mesh.position.y)*vyskaPx/vyska;
    const t=Math.min(1,Math.max(0,(y-159)/(121-10*poradie)));
    const s=t*t*t*(10+t*(-15+6*t));
    const z=p.getZ(i);
    // Zadná stena sa nehýbe. Nechať 0,3 mm rezervu pod čelom.
    p.setZ(i,z+(z-back)/depth*Math.max(0,ustup-.0003)*s);
  }
  p.needsUpdate=true;
  g.computeVertexNormals();
  g.computeBoundingBox();
  g.computeBoundingSphere();
}
