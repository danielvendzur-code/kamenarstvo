// Choices a firm offers on its own graves: which granite a part is cut from, which lantern stands beside the stele, which cross is on it.
// `ukazka.volby`: [{id,nazov,krok:'kamen'|'doplnky',vychodzia,ked?,moznosti:[{id,nazov,kamen?,farba?,obrazok?}]}].
// A part of the measured grave names its choice instead of a stone (`kamen:'@obklady'`) and says when it is there (`ked:{misa:['okruhla']}`).
// An option without `kamen` gives the part the stone chosen for the whole grave.
export function moznosti(list=[],{saved,swatch,heading,change}){
  const chosen=Object.fromEntries(list.map(v=>[v.id,v.moznosti.some(m=>m.id===saved?.[v.id])?saved[v.id]:v.vychodzia]));
  const option=id=>{const v=list.find(item=>item.id===id);return v?.moznosti.find(m=>m.id===chosen[id]);};
  const fits=when=>Object.entries(when??{}).every(([id,ids])=>ids.includes(chosen[id]));
  const settle=parts=>parts.filter(part=>fits(part.ked)).map(part=>
    part.kamen?.[0]==='@'?{...part,kamen:option(part.kamen.slice(1))?.kamen??'hlavny'}:part);
  // The same choice always returns the same object, so the scene knows when the grave itself has not changed.
  const made=new WeakMap();
  function resolve(diely){
    if(!list.length||!diely)return diely;
    const key=JSON.stringify(chosen);let known=made.get(diely);if(!known)made.set(diely,known=new Map());
    if(!known.has(key))known.set(key,{...diely,...(diely.stela?{stela:{...diely.stela,diely:settle(diely.stela.diely)}}:{}),
      zaklady:Object.fromEntries(Object.entries(diely.zaklady??{}).map(([type,base])=>[type,{...base,diely:settle(base.diely)}]))});
    return known.get(key);
  }
  const groups=list.map(v=>{
    const box=document.createElement('div'),title=document.createElement('h3'),row=document.createElement('div');
    box.className='volba';title.textContent=v.nazov;row.className='volba-moznosti';row.setAttribute('role','group');row.setAttribute('aria-label',v.nazov);
    for(const m of v.moznosti){
      const button=document.createElement('button'),name=document.createElement('span');
      button.type='button';button.value=m.id;name.textContent=m.nazov;
      if(m.obrazok){const img=document.createElement('img');img.alt='';img.src=m.obrazok;button.classList.add('s-obrazkom');button.append(img);}
      else{const dot=document.createElement('i');dot.className='swatch';button.append(dot);}
      button.append(name);button.onclick=()=>{if(chosen[v.id]===m.id)return;chosen[v.id]=m.id;sync();change();};row.append(button);
    }
    box.append(title,row);
    // The first group of each step stands apart from what the step already holds.
    const panel=document.querySelector(`[data-step="${v.krok==='kamen'?2:4}"]`);
    if(v.krok==='kamen')panel.append(box);else panel.insertBefore(box,panel.querySelector('#extra-panel'));
    return {v,box,row};
  });
  function sync(){
    for(const {v,box,row} of groups){
      box.hidden=!fits(v.ked);
      [...row.children].forEach((button,i)=>{
        button.setAttribute('aria-pressed',String(chosen[v.id]===button.value));
        const dot=button.querySelector('.swatch'),m=v.moznosti[i];
        if(dot)dot.style.background=m.farba??`center/cover url(${swatch(m.kamen)})`;
        if(dot&&m.farba==='')dot.hidden=true;
      });
    }
  }
  sync();
  return {resolve,sync,active:list.length>0,
    state:()=>list.length?{...chosen}:undefined,
    // Words for the summary: every visible choice of a step.
    words:step=>list.filter(v=>v.krok===step&&fits(v.ked)).map(v=>v.nazov+': '+option(v.id).nazov.toLocaleLowerCase('sk'))};
}
