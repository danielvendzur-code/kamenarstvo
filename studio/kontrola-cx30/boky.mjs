// Súradnice obrysu sú už v priestore Studia. Použiť raz pred osadením písma.
// Vložku predĺžime cez celú hrúbku, pôvodné líce aj polohu kríža zachováme.
export function svetlyBok(T, stela, vlozka, material, obrys, sirka, vyska) {
  const zaznam = stela.geometry
  zaznam.computeBoundingBox()
  const z = zaznam.boundingBox.min.z - vlozka.position.z
  const p = vlozka.geometry.attributes.position
  vlozka.geometry.computeBoundingBox()
  const ciel = vlozka.geometry.boundingBox.max.z
  const okraj = Math.min(vyska * .001, (ciel - z) / 4)
  const tvar = new T.Shape(obrys.map(([x,y])=>new T.Vector2(x*sirka/2,y*vyska)))
  const diel = new T.ExtrudeGeometry(tvar, {
    depth:ciel-z-2*okraj,bevelThickness:okraj,bevelSize:okraj,bevelSegments:4
  })
  diel.translate(0,0,z+okraj)
  diel.computeBoundingBox()
  if(!p.count || Math.abs(diel.boundingBox.max.z-ciel)>1e-5)throw Error('Chyba líca vložky')
  vlozka.geometry.dispose()
  vlozka.geometry=diel
  vlozka.material=material
}
