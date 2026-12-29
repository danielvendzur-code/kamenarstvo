// Choices a firm offers on its own graves: which granite a part is cut from, which lantern stands beside the stele, which cross is on it.
// `ukazka.volby`: [{id,nazov,krok:'doska'|'kamen'|'doplnky',vychodzia,ked?,moznosti:[{id,nazov,kamen?,farba?,obrazok?}]}].
// A part of the measured grave names its choice instead of a stone (`kamen:'@obklady'`) and says when it is there (`ked:{misa:['okruhla']}`).
// An option without `kamen` gives the part the stone chosen for the whole grave.
export function moznosti(list=[],{saved,swatch,heading,change}){
  const chosen=Object.fromEntries(list.map(v=>[v.id,v.moznosti.some(m=>m.id===saved?.[v.id])?saved[v.id]:v.vychodzia]));
  const option=id=>{const v=list.find(item=>item.id===id);return v?.moznosti.find(m=>m.id===chosen[id]);};
  const fits=when=>Object.entries(when??{}).every(([id,ids])=>ids.includes(chosen[id]));
  const settle=parts=>parts.filter(part=>fits(part.ked)).map(part=>
    part.kamen?.[0]==='@'?{...part,kamen:option(part.kamen.slice(1))?.kamen??'hlavny'}:part);
  // A choice is offered only while the shown grave has a part it decides about: a part that would appear or change with it.
  let shown=null;
  const offered=v=>fits(v.ked)&&(!shown||[...(shown.stela?.diely??[]),...Object.values(shown.zaklady??{}).flatMap(base=>base.diely)].some(({ked,kamen})=>{
    const {[v.id]:own,...others}=ked??{};
    return fits(others)&&(own?true:kamen==='@'+v.id);
  }));
  // The same choice always returns the same object, so the scene knows when the grave itself has not changed.
  const made=new WeakMap();
  function resolve(diely){
    if(!list.length||!diely)return diely;
    shown=diely;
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
      // Beside pictures, the choice of nothing is a card of the same size with an empty field.
      else if(m.farba===''&&v.moznosti.some(other=>other.obrazok)){const none=document.createElement('i');none.className='ziadna';button.classList.add('s-obrazkom');button.append(none);}
      else{const dot=document.createElement('i');dot.className='swatch';button.append(dot);}
      button.append(name);button.onclick=()=>{if(chosen[v.id]===m.id)return;chosen[v.id]=m.id;sync();change();};row.append(button);
    }
    box.append(title,row);box.onanimationend=()=>box.classList.remove('prichod');
    // The first group of each step stands apart from what the step already holds.
    const panel=v.krok==='doska'?document.getElementById('cover-field'):document.querySelector(`[data-step="${v.krok==='kamen'?2:4}"]`);
    if(v.krok!=='doplnky')panel.append(box);else panel.insertBefore(box,panel.querySelector('#extra-panel'));
    return {v,box,row};
  });
  let ready=false;
  function sync(){
    for(const {v,box,row} of groups){
      // A group that has just become useful arrives softly instead of jumping in.
      const hide=!offered(v);if(box.hidden&&!hide&&ready)box.classList.add('prichod');box.hidden=hide;
      [...row.children].forEach((button,i)=>{
        button.setAttribute('aria-pressed',String(chosen[v.id]===button.value));
        const dot=button.querySelector('.swatch'),m=v.moznosti[i];
        if(dot)dot.style.background=m.farba??`center/cover url(${swatch(m.kamen)})`;
        if(dot&&m.farba==='')dot.hidden=true;
      });
    }
  }
  sync();ready=true;
  return {resolve,sync,active:list.length>0,
    state:()=>list.length?{...chosen}:undefined,
    names:step=>list.filter(v=>v.krok===step&&offered(v)).map(v=>option(v.id).nazov),
    // Words for the summary: every visible choice of a step.
    words:step=>list.filter(v=>v.krok===step&&offered(v)).map(v=>v.nazov+': '+option(v.id).nazov)};
}
