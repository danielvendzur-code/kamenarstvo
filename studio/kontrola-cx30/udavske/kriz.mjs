// Súradnice aj polomer sú v px fotky. Vstupom je lokálna sieť čela.
export function oblyKriz(T, stela, osi, stredX, pataY, mierka, material) {
  const z = stela.userData.face.z
  for (const [x0,y0,x1,y1,r] of osi) {
    const dlzka = Math.hypot(x1-x0,y0-y1)*mierka
    const R = r*mierka, b = .24*R
    const profil = [new T.Vector2(0,0)]
    for (let j=0;j<=8;j++) {
      const t = Math.PI*j/16
      profil.push(new T.Vector2(R-b+b*Math.sin(t), b*(1-Math.cos(t))))
    }
    profil.push(...profil.slice().reverse().map(p=>new T.Vector2(p.x,dlzka-p.y)))
    const diel = new T.Mesh(new T.LatheGeometry(profil,64),material)
    diel.position.set((x0-stredX)*mierka,(pataY-y0)*mierka,z+.65*R)
    diel.rotation.z = Math.atan2(x0-x1,y0-y1)
    diel.castShadow=diel.receiveShadow=true
    stela.add(diel)
  }
}
