const byId=id=>document.getElementById(id);

export function readDesign(){
  if(!location.hash.startsWith('#navrh='))return null;
  try{
    const payload=location.hash.slice(7).split('&',1)[0];
    if(payload.length>200000)return null;
    const d=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(payload.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))));
    if(d?.v===1)return d;
    if(d?.v!==2)return null;
    return {type:d.t,shape:d.s,cover:d.c,stone:d.k,environment:d.e,font:d.f,
      finish:d.i,customFinish:d.u===1,people:d.p,epitaph:d.n,extras:d.x,nameAt:d.a,verseAt:d.b,accent:d.m,choices:d.o};
  }catch{return null;}
}

export function designLink(state){
  const people=state.people.map(person=>Object.fromEntries(
    ['first','last','birth','death'].filter(key=>person[key]).map(key=>[key,person[key]])));
  const payload={v:2,t:state.type,s:state.shape,c:state.cover||undefined,k:state.stone,m:state.accent||undefined,o:state.choices,
    e:state.environment,f:state.font,i:state.finish,u:state.customFinish?1:undefined,
    p:people.some(person=>Object.keys(person).length)?people:undefined,
    a:state.nameAt,b:state.verseAt,n:state.epitaph||undefined,x:state.extras.length?state.extras:undefined};
  const bytes=new TextEncoder().encode(JSON.stringify(payload));
  let binary='';
  for(const byte of bytes)binary+=String.fromCharCode(byte);
  const url=new URL(location.href);
  url.hash='navrh='+btoa(binary).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
  const key=new URLSearchParams(location.hash.slice(1)).get('ukazka');
  if(key && /^[\w-]{43}$/.test(key))url.hash+='&ukazka='+key;
  return url.href;
}

export function resultPanel(t,settings,catalog,edit,tabletStone,coverFixed,fittings=()=>[],ownCover=null){
  const summary=byId('summary'),link=byId('design-link'),form=byId('inquiry');
  const confirmation=byId('confirmation'),copy=byId('copy'),policy=byId('policy');
  // Labels may sit in a span next to other content.
  const say=(button,text)=>{const label=button.querySelector('.label');if(label)label.textContent=text;else button.textContent=text;};
  let current;
  if(settings?.gdprUrl&&settings.gdprUrl!=='#'){
    const url=new URL(settings.gdprUrl,location.href);
    if(['http:','https:'].includes(url.protocol)){policy.href=url.href;policy.hidden=false;}
  }
  const demo=!settings?.emailjs;
  const {phone,email}=form.elements;
  function checkContact(){
    const valid=email.value.trim()||phone.value.replace(/\D/g,'').length>=6;
    phone.setCustomValidity(valid?'':t.needContact);
    // The browser would answer in its own language, so every field gets our wording.
    const {name,consent}=form.elements;
    name.setCustomValidity(name.value.trim()?'':t.needName);
    email.setCustomValidity(email.validity.typeMismatch?t.needEmail:'');
    consent.setCustomValidity(consent.checked?'':t.needConsent);
  }
  form.addEventListener('input',checkContact);
  checkContact();
  if(demo){
    byId('simulation').hidden=false;
    byId('sample-order').hidden=false;
    form.hidden=true;
    byId('try-order').onclick=()=>{
      byId('sample-order').hidden=true;
      form.hidden=false;
      form.elements.name.focus();
    };
  }
  function show(state,url){
    const people=state.type==='dvojhrob'?state.people:state.people.slice(0,1);
    const stone=catalog.kamene[state.stone].nazov;
    const tablet=tabletStone(state);
    const materials=tablet ? stone+' · '+tablet : stone;
    const rows=[[t.product,t[state.type]],[t.profile,t[state.shape]]];
    if(state.cover)rows.push([t.cover,ownCover?.()??t[state.cover]]);
    rows.push([t.stone,materials],[t.font,t[state.font]],[t.letterFinish,t[state.finish]]);
    for(const p of people){
      const name=[p.first,p.last].filter(Boolean).join(' ');
      const dates=[p.birth&&'* '+p.birth,p.death&&'† '+p.death].filter(Boolean).join('   ');
      if(name||dates)rows.push([t.person,[name,dates].filter(Boolean).join('\n')]);
    }
    if(state.people.some(p=>Object.values(p).some(Boolean)))rows.push([t.locationName,t[state.nameAt]]);
    if(state.epitaph)rows.push([t.surface,t[state.verseAt]]);
    if(state.epitaph)rows.push([t.epitaph,state.epitaph]);
    rows.push([t.accessories,[...fittings(),...state.extras.map(id=>t[id])].join(', ')||t.none],[t.prostredia,t[state.environment]]);
    // The firm's own graves go by their name, with the footprint beside the type.
    const own=document.documentElement.classList.contains('own-models');
    const size=own&&document.querySelector('#product input:checked')?.closest('label').querySelector('small')?.textContent;
    byId('step-title').textContent=t[own?state.shape:state.type]+' · '+catalog.kamene[state.stone].nazov;
    const names=people.map(p=>[p.first,p.last,[p.birth,p.death].filter(Boolean).join(' – ')].filter(Boolean).join(' ')).filter(Boolean);
    const inscription=[...names,state.epitaph].filter(Boolean).join(' · ')||(settings?.vzorNapisu&&own?t.sampleInscription:t.emptyInscription);
    const groups=[[t.product,t[state.type]+(size?' · '+size:''),0],[t.profile,t[state.shape],1,'profile']];
    if(state.cover)groups.push([t.cover,ownCover?.()??t[state.cover],1,coverFixed?.()?'fixed':'cover']);
    groups.push([t.stone,materials,2],[t.person,inscription,3],[t.accessories,[...fittings(),...state.extras.map(id=>t[id])].join(', ')||t.none,4]);
    summary.replaceChildren(...groups.map(([key,value,index,part])=>{
      const row=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd'),button=document.createElement('button');
      dt.textContent=key;dd.textContent=value;dd.title=value;button.textContent=t.edit;button.type='button';button.setAttribute('aria-label',t.edit+' · '+key);button.onclick=()=>edit(index,part);
      if(index===3&&(names.length||state.epitaph)){
        const details=document.createElement('details'),toggle=document.createElement('summary');
        const preview=document.createElement('span'),full=document.createElement('p');
        preview.textContent=inscription;toggle.append(preview);
        full.textContent=[...names,state.epitaph].filter(Boolean).join('\n');
        toggle.setAttribute('aria-label',t.fullInscription);
        details.ontoggle=()=>{preview.textContent=details.open?t.collapseInscription:inscription;};
        details.append(toggle,full);dd.replaceChildren(details);
      }
      // A cover that belongs to the grave as a whole has nothing to change.
      row.append(dt,dd,...part==='fixed'?[]:[button]);return row;
    }));
    if(current?.url!==url){confirmation.textContent='';say(copy,t.copyLink);}
    // The firm's own graves state their footprint and the wording on the picture in the inquiry as well.
    if(own){
      if(size)rows.splice(1,0,[t.size,size]);
      if(!names.length&&!state.epitaph)rows.push([t.person,inscription]);
    }
    const lines=rows.map(([k,v])=>k+' — '+v);
    if(state.extras.includes('fotokeramika'))lines.push(t.photoLater);
    current={url,summary:lines.join('\n')};
    if(demo){
      byId('sample-text').textContent=current.summary;
      byId('sample-order').hidden=false;
      form.hidden=true;
    }
    link.value=url;link.hidden=true;
  }
  copy.onclick=async()=>{
    try{await navigator.clipboard.writeText(link.value);say(copy,t.copied);}
    catch{link.hidden=false;link.focus();link.select();const copied=document.execCommand('copy');link.hidden=copied;say(copy,copied?t.copied:t.copyManual);if(copied)copy.focus();}
  };
  form.onsubmit=async event=>{
    event.preventDefault();
    const button=form.querySelector('button');
    if(button.disabled||!current||!form.reportValidity())return;
    button.disabled=true;confirmation.textContent='';
    const payload={...Object.fromEntries(new FormData(form)),summary:current.summary,design_url:current.url};
    try{
      const cfg=settings?.emailjs;
      if(cfg){
        const {serviceId,templateId,publicKey}=cfg;
        if(!serviceId||!templateId||!publicKey)throw Error();
        const response=await fetch('https://api.emailjs.com/api/v1.0/email/send',{
          method:'POST',headers:{'Content-Type':'application/json'},
          body:JSON.stringify({service_id:serviceId,template_id:templateId,user_id:publicKey,template_params:payload})
        });
        if(!response.ok)throw Error();
      }
      confirmation.textContent=cfg?t.thanks:t.simulatedThanks;form.reset();checkContact();confirmation.scrollIntoView({block:'nearest'});
    }catch{confirmation.textContent=t.sendError;}
    finally{button.disabled=false;}
  };
  return show;
}

