// Len pracovné revízie uvedené v REVIZIA.md. Neobsahuje konfiguráciu klienta.
import { fazeta } from './puchov/fazeta.mjs'
import { svetlyBok } from './boky.mjs'
import { oblyKriz } from './udavske/kriz.mjs'
import { vyrezV } from './capucha/rez-v.mjs'

export function geometriaVzor(vzor) {
  const {celo, diery, zadne, vlozky, skosenie, kontrola} = vzor
  const x = celo.map(p => p[0])
  const pol = (Math.max(...x) - Math.min(...x))/2
  const stred = Math.min(...x) + pol
  const pata = celo[0][1]
  const vyska = pata - Math.min(...celo.map(p => p[1]))
  if (!(vyska>0 && pol>0)) throw Error('Neplatné rozmery čela')
  const bod = ([x,y,...rest]) => [(x-stred)/pol,(pata-y)/vyska,...rest]
  const diel = z => ({...z,body:z.body.map(bod)})
  const detail = kontrola.detail ?? {}
  const detaily = {
    zadne:zadne.map((z,j)=>({...diel(z),presnost:(kontrola.presnost_px?.[j]??.03)/vyska,hrana:kontrola.hrana_zadnych??.004})),
    vlozky:vlozky.map((z,j)=>{
      const v=diel(z)
      const na=detail.biele_boky===0 && j===1 && vzor.model.includes('oblúk') ? 'vlozka1' : kontrola.skusobne_vlozky?.[j]?.na
      if(na && na!=='tvar') v.na=na
      if(detail.farby) v.hrana=Math.min(.0025,v.vystup*.32)
      return v
    }),
    rytiny:(detail.rytiny??[]).map(({subor,box:[x0,y0,x1,y1]})=>({
      obraz:new URL(subor,import.meta.url).href,
      x:[bod([x0,y0])[0],bod([x1,y1])[0]],
      y:[bod([x1,y1])[1],bod([x0,y0])[1]]
    })),
    skosenie:skosenie.map(z=>({...z,od:bod(z.od),do:bod(z.do)})),
    valceky:(detail.valceky??[]).map(diel),
    vypukliny:(detail.vypukliny??[]).map(diel)
  }
  return {obrys:{aspect:2*pol/vyska,points:celo.map(bod),holes:diery.map(d=>d.map(bod)),detaily},
          stred,pata,vyska,detail,rezy:kontrola.rezy_V_xy_sirka}
}

// Raz po vytvorení čerstvej stély, ešte pred písmom. Vložku odovzdá importér.
export function dokoncitDetail(T, stela, vzor, h, kamen, svetly, vlozka) {
  const {stred,pata,vyska,detail,rezy,obrys} = vzor
  const m = h/vyska
  if(detail.spojita_fazeta) fazeta(T,stela,obrys,h)
  if(detail.biele_boky===0) {
    if(!vlozka || !svetly) throw Error('Chýba svetlá vložka alebo jej materiál')
    svetlyBok(T,stela,vlozka,svetly,obrys.detaily.vlozky[0].body,obrys.aspect*h,h)
  }
  if(detail.kriz_valce) oblyKriz(T,stela,detail.kriz_valce,stred,pata,m,kamen)
  if(rezy) {
    const rezy3D=rezy.map(rez=>rez.map(([x,y,w])=>[(x-stred)*m,(pata-y)*m,w*m]))
    return vyrezV(T,stela,rezy3D,kamen)
  }
}
