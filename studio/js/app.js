import {openConfig} from './sukromna-ukazka.js';
import {setStudioProfiles,isStudioProfile,tabletSize,sculpturalProfiles,retiredProfiles} from './profily.js';
import {choiceSet} from './volby.js';
import {loadStone,holdStone,stoneReady,vzorka} from './kamen.js';
import {prednacitaj} from './prostredie.js';
import {readDesign,designLink,resultPanel} from './vysledok.js';
import {editor} from './editor.js';
import {moznosti} from './moznosti.js';
import {scena} from './scena.js';
import {decalsReady} from './tvary.js';
import {cistePismo} from './pismo.js';
import {odrazZeme} from './siet.js';

async function json(path){
  const response=await fetch(path);
  if(!response.ok)throw new Error(path);
  return response.json();
}
const el=id=>document.getElementById(id);
const views=[...document.querySelectorAll('[data-view]')];
// The opening screen: the presenter shows at least this long (ms) while the scene loads, then the firm's titles play.
const introStart=performance.now(),hostLength=1600,titlesLength=3300;
let introDone;const introOver=new Promise(done=>{introDone=done;});
function mark(view){
  for(const button of views)button.setAttribute('aria-pressed',String(button.dataset.view===view));
}

async function start(){
  const t=await json('./i18n/sk.json');
  el('error').textContent=t.error;
  const brandedHost=/^([a-z0-9-]+)\.mojchatbot\.sk$/.exec(location.hostname);
  const slug=brandedHost?.[1]??new URLSearchParams(location.search).get('k')??'vzor';
  if(!/^[a-z0-9-]+$/.test(slug))throw new Error('slug');
  const base='./klienti/'+slug+'/';
  let config;
  try {
    // Old private links keep their original envelope and key.
    const file=new URLSearchParams(location.search).get('cx30')==='1'?'cx30.json':'config.json';
    config=await openConfig(await json(base+file));
  } catch (error) {
    if(error.message!=='private-preview')throw error;
    el('loader').hidden=true;el('error').textContent=t.privateAccess;el('error').hidden=false;
    return;
  }
  const {firma,tema,katalog,prostredia,dopyt,ukazka}=config;
  // The second visual generation is opt-in, so earlier previews keep their look.
  // Every private preview now shares the workshop design; a config may still opt out with "klasik".
  odrazZeme(ukazka?.odrazZeme);
  const plus=(ukazka?.dizajn??config.dizajn??(ukazka?'plus':''))==='plus';
  const collection=plus&&Array.isArray(ukazka?.kolekcia)&&ukazka.kolekcia.length?ukazka.kolekcia:null;
  if(collection)document.documentElement.classList.add('collection');
  const largeGallery=collection&&ukazka.velkaGaleria;
  if(largeGallery)document.documentElement.classList.add('large-gallery');
  if(plus){
    document.documentElement.classList.add('plus');
    // One call to action in the header: straight to the summary with the enquiry. Not in the private previews.
    if(!ukazka){
      const link=document.createElement('button');link.type='button';link.className='site-link interest';
      link.textContent=t.interest;link.setAttribute('aria-label',t.interestLabel);
      link.onclick=()=>{goV(6);requestAnimationFrame(()=>document.querySelector('#result form, #result button, #result a')?.focus({preventScroll:false}));};
      document.querySelector('.scene-header').append(link);
    }
    // The workshop layout: header across the page, sharp or softened corners after the firm's website.
    const root=document.documentElement.style,round=Number(tema.zaoblenie)||0,r=round<=4?0:Math.min(Math.round(round*.7),10);
    root.setProperty('--d-r',r+'px');
    root.setProperty('--d-br',parseFloat(tema.buttonRadius)>=20?'999px':r+'px');
    root.setProperty('--d-serif',['Playfair','Cinzel','Marcellus','Georgia','Cardo','MerriweatherItalic','RobotoSerif','Merriweather'].includes(tema.pismoNadpis)?tema.pismoNadpis:'Cormorant');
    // A typeface with a single weight is never thickened by the browser; it also carries the collection's titles.
    if(ukazka?.siete)document.documentElement.classList.add('own-shapes');
    if(tema.pismoNadpis==='Marcellus')document.documentElement.classList.add('single-weight');
    if(ukazka?.siete&&tema.pismoNadpis==='Cormorant')document.documentElement.classList.add('firm-cormorant');
    if(tema.pismoNadpis==='MerriweatherItalic')document.documentElement.classList.add('firm-italic');
    if(['Georgia','RobotoSerif','Merriweather'].includes(tema.pismoNadpis))document.documentElement.classList.add('firm-head');
    // The header and titles may take the typeface of the firm's website, and its logo more room.
    if(tema.hlavickaPismo)document.documentElement.classList.add('firm-type');
    // A pale brand colour (lime, yellow) stays on fills and lines; words on white take a darker one.
    if(tema.akcentText)root.setProperty('--d-accent-ink',tema.akcentText);
    if(tema.panelPozadie)document.documentElement.classList.add('firm-panel');
    if(tema.nazovPismom)document.documentElement.classList.add('firm-title');
    // A firm whose own website is set in a sans-serif keeps it in the headings too (demos with measured models).
    if(ukazka?.siete&&['OpenSans','PTSans','Yanone','DMSans','Aleo','SourceSans3','Montserrat','Poppins','Raleway','Inter','Manrope','Lexend','Figtree'].includes(tema.pismoNadpis)){root.setProperty('--d-serif',tema.pismoNadpis);document.documentElement.classList.add('firm-sans');}
    // On phones the header sits above the scene; on wider screens it floats over a blurred strip.
    if(collection||matchMedia('(max-width:760px)').matches)document.querySelector('.layout').before(document.querySelector('.scene-header'));
  }
  // Further firm profiles arrive either keyed by id or as a list with ids; both read the same.
  // Exact solids measured from the firm's photographs travel in their own envelope, opened with the same key.
  // Everything the opening needs is asked for at once; nothing waits in a queue behind another file.
  const catalogFile=json('./katalog/'+encodeURIComponent(katalog.zaklad)+'.json');catalogFile.catch(()=>{});
  const measuredFile=ukazka?.siete&&/^[a-z0-9-]+\.json$/.test(ukazka.siete)?json(base+ukazka.siete).then(openConfig):null;
  if(measuredFile){
    measuredFile.catch(()=>{});
    if(prostredia?.povolene?.includes('rano'))prednacitaj(['travnik','tuja','koruny','rano']);
    const opening=ukazka.materialy?.[ukazka.navrh?.stone];
    if(opening&&!location.hash.includes('navrh='))loadStone(opening).catch(()=>{});
  }
  const profileThumbs={};
  // The small pictures of cards and stones (`obrazky`) are most of the firm's file and nothing on the opening screen, so they
  // travel on their own once the scene has what it needs. Until then an empty point `…#o12` marks where each of them belongs.
  if(ukazka?.obrazky&&/^[a-z0-9-]+\.json$/.test(ukazka.obrazky)){
    const first=[catalogFile,measuredFile,ukazka.materialy?.[ukazka.navrh?.stone]&&!location.hash.includes('navrh=')?loadStone(ukazka.materialy[ukazka.navrh.stone]):null];
    (async()=>{
      await Promise.allSettled(first);
      let pictures;
      for(let i=0;!pictures;i++)try{pictures=await openConfig(await json(base+ukazka.obrazky));}catch(error){if(i>2){console.error(error);return;}await new Promise(done=>setTimeout(done,1500*(i+1)));}
      const real=text=>{const at=/#o(\d+)/.exec(text);return at?pictures[+at[1]]:null;};
      const fill=(o,deep=3)=>{for(const [key,value] of Object.entries(o??{})){if(typeof value==='string'){const p=real(value);if(p)o[key]=p;}else if(deep&&value&&typeof value==='object')fill(value,deep-1);}};
      for(const part of [ukazka.nahladyProfilov,ukazka.nahladyTypov,ukazka.nahladyRealizacii,profileThumbs])fill(part);
      for(const stone of [...Object.values(ukazka.materialy??{}),...Object.values(catalog.kamene)]){const p=stone.vzorka&&real(stone.vzorka);if(p)stone.vzorka=p;}
      for(const img of document.querySelectorAll('img[src*="#o"]')){const p=real(img.getAttribute('src'));if(p)img.src=p;}
      for(const node of document.querySelectorAll('[style*="#o"]')){const p=real(node.style.backgroundImage);if(p)node.style.backgroundImage=`url(${p})`;}
    })();
  }
  // The firm's own graves open with one granite; all the others follow once the scene is on the screen.
  const progressive=Boolean(measuredFile);
  if(measuredFile){
    const measured=await measuredFile;
    for(const [id,parts] of Object.entries(measured)){
      const own=id==='atelierovy'?ukazka:Array.isArray(ukazka.dalsieProfily)?ukazka.dalsieProfily.find(v=>v.id===id):ukazka.dalsieProfily?.[id];
      if(own)own.diely=parts;
    }
  }
  // A large collection opens with its first model; the solids and granites of the others (`sieteDalsie`) follow behind it.
  const later=ukazka?.sieteDalsie&&/^[a-z0-9-]+\.json$/.test(ukazka.sieteDalsie)?new Set((Array.isArray(ukazka.dalsieProfily)?ukazka.dalsieProfily.map(v=>v.id):Object.keys(ukazka.dalsieProfily??{}))):new Set();
  let remaining=null;
  function loadRemaining(){
    return remaining??=(async()=>{
      const {'@spolocne':common,...measured}=await openConfig(await json(base+ukazka.sieteDalsie));
      // Solids that several graves share are written once, and the pictures of carved reliefs come here, after the opening.
      for(const part of Object.values(measured).flatMap(v=>[v.stela,...Object.values(v.zaklady??{})]).flatMap(p=>p?.diely??[]))
        if(typeof part.siet==='string'&&part.siet[0]==='@')part.siet=common.siete[+part.siet.slice(1)];
      for(const [id,relief] of Object.entries(common?.reliefy??{}))if(catalog.kamene[id])catalog.kamene[id].relief=relief;
      const granites=Object.values(measured).flatMap(v=>[v.stela,...Object.values(v.zaklady??{})]).flatMap(p=>p?.diely??[]).map(d=>catalog.kamene[d.kamen]).filter(Boolean);
      if(progressive)for(const stone of granites)holdStone(stone);
      else await Promise.all([...new Set(granites)].map(loadStone));
      for(const [id,parts] of Object.entries(measured))if(variants?.[id]){variants[id].diely=parts;later.delete(id);}
    })().catch(error=>{remaining=null;throw error;});
  }
  if(Array.isArray(ukazka?.dalsieProfily))ukazka.dalsieProfily=Object.fromEntries(ukazka.dalsieProfily.map(v=>[v.id,v]));
  const custom=ukazka?Object.fromEntries([
    ['atelierovy',ukazka.profil],
    ...Object.entries(ukazka.dalsieProfily??{})
  ]):{};
  if(ukazka){
    if(!plus){
      document.documentElement.dataset.controls=ukazka.ovladanie;
      if(ukazka.vzhlad==='galeria')document.documentElement.classList.add('gallery-ui');
    }
    setStudioProfiles(custom);
    for(const [id,variant] of Object.entries(custom))t[id]=variant.nazov;
    // A firm may present shared catalogue shapes that come from its own catalogue under its own names.
    for(const [id,name] of Object.entries(ukazka.nazvy??{}))t[id]=name;
    document.documentElement.classList.add('client-preview');
    // Models measured from the firm's own graves: named cards and a camera fitted to every grave.
    if(ukazka.siete){document.documentElement.classList.add('own-models');if(katalog.vzorNapisu)t.emptyInscription=t.sampleInscription;}
  }
  const catalog=await catalogFile;
  for(const [key,value] of Object.entries(tema)){
    document.documentElement.style.setProperty('--'+key,value);
  }
  // A light logo is shown on a dark surface; the loading screen then turns dark too, so the logo stays visible.
  const isDark=color=>{
    const hex=/^#([0-9a-f]{6})$/i.exec(color??'');if(!hex)return false;
    const n=parseInt(hex[1],16);return (.2126*(n>>16)+.7152*(n>>8&255)+.0722*(n&255))/255<.45;
  };
  if(ukazka?.siete){
    // The opening screen shows the mark on the very colour of the firm's own header, so white letters in a logo never vanish.
    if(!tema.logoSurface&&isDark(tema.hlavicka)){tema.logoSurface=tema.hlavicka;document.documentElement.style.setProperty('--logoSurface',tema.hlavicka);}
    // Words take the first of the firm's colours that can really be read on its page.
    const light=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
    const apart=(a,b)=>{const [x,y]=[light(a),light(b)].sort((m,n)=>n-m);return (x+.05)/(y+.05);};
    const readable=(ground,...colours)=>{const list=colours.filter(c=>/^#[0-9a-f]{6}$/i.test(c??''));return list.find(c=>apart(c,ground)>=4.5)??list.at(-1);};
    const look=document.documentElement.style,ink=readable(tema.pozadie,tema.akcentText,tema.akcent2,tema.akcent,tema.text);
    look.setProperty('--d-accent-ink',ink);
    if(tema.akcent2&&apart(tema.akcent2,tema.pozadie)<1.5)look.setProperty('--d-accent',ink);
    look.setProperty('--panel-ink',readable(tema.panelPozadie??tema.hlavicka,tema.akcentText,tema.hlavickaLinka,tema.panelText??tema.hlavickaText));
  }
  document.documentElement.classList.toggle('logo-dark',isDark(tema.logoSurface));
  // A firm whose own web is dark keeps it: the whole sheet turns dark.
  document.documentElement.classList.toggle('dark-paper',isDark(tema.pozadie));
  // `skosene`: a firm whose site speaks in slanted black tags and square corners.
  document.documentElement.classList.toggle('slant-ui',Boolean(tema.skosene));
  document.documentElement.style.setProperty('--radius',tema.zaoblenie+'px');
  document.title=t.title;
  el('brand').textContent=firma.nazov;
  if(firma.logo){
    const logo=firma.logo.startsWith('data:image/webp;base64,')?firma.logo:base+firma.logo;
    el('logo').src=logo;
    if(ukazka){
      el('logo').alt=firma.nazov;
      el('load-logo').src=logo;el('load-logo').alt=firma.nazov;el('load-logo').hidden=false;
      if(ukazka.slovnaZnacka){
        el('brand').textContent=ukazka.slovnaZnacka;el('brand').classList.add('wordmark');
      }else el('brand').classList.add('visually-hidden');
    }
  }
  else el('logo').hidden=true;
  // Without a logo of its own the firm's name stands in its place on the opening screen.
  if(el('load-logo').hidden){el('load-name').textContent=firma.nazov;el('load-name').hidden=false;}
  const progress=document.querySelector('progress');progress.setAttribute('aria-label',t.loading);
  // The thin gold line on the opening screen follows the loading steps.
  const advance=v=>{progress.value=v;el('loader').style.setProperty('--loaded',v/4);};
  advance(2);
  for(const node of document.querySelectorAll('[data-t]'))node.textContent=t[node.dataset.t];
  for(const node of document.querySelectorAll('[data-label],[data-view]')){
    node.setAttribute('aria-label',t[node.dataset.label??node.dataset.t]);
    if(node.matches('button'))node.title=node.getAttribute('aria-label');
  }
  if(ukazka){
    document.title=firma.nazov+' · '+t.title;
    // `hotove`: the configurator already serves the firm's own customers. They meet its mark and a word that it is loading,
    // nothing about a private preview and nothing about who made it.
    const finished=Boolean(ukazka.hotove);
    document.documentElement.classList.toggle('for-visitors',finished);
    el('private-intro').textContent=finished?t.preparing:t.privateFor.replace('{firma}',firma.nazov).replace(/\.\.$/,'.');
    el('private-intro').hidden=false;
    if(finished)el('loader').querySelectorAll('.intro-night,.intro-flare,.intro-host,.cine-bar').forEach(node=>node.remove());
    const kicker=document.createElement('p');kicker.className='load-kicker';kicker.textContent=t.introKicker;
    if(!finished)el('private-intro').before(kicker);
  }
  // In a firm's own collection the titles play while the scene is loading, so they never add to the wait.
  let titlesStart=0;
  if(collection){
    const logo=el('load-logo');
    if(!logo.hidden)await Promise.race([logo.decode().catch(()=>{}),new Promise(done=>setTimeout(done,400))]);
    el('loader').classList.add('ready');titlesStart=performance.now();
    await new Promise(done=>requestAnimationFrame(()=>setTimeout(done,0)));
  }
  const types=[...katalog.pomniky,...(katalog.dosky??[])];
  const featuredType=ukazka?.dalsieProfily?(ukazka.navrh?.type??'jednohrob'):'jednohrob';
  // The second generation shows every type in the same grey render; firm renders stay in the classic look.
  const featuredImage=plus?null:ukazka?.nahladTypu;
  const featuredName=ukazka?.nazovZostavy;
  const variants=ukazka?.dalsieProfily;
  const hasFirmProfiles=type=>type===featuredType||Boolean(ukazka?.dalsieVyhotovenia?.includes(type));
  const typeLabels=featuredName?{...t,[featuredType]:featuredName}:t;
  if(featuredImage&&types.includes(featuredType)){
    types.splice(types.indexOf(featuredType),1);
    types.unshift(featuredType);
  }
  if(ukazka?.materialy)Object.assign(catalog.kamene,ukazka.materialy);
  // `realizacia` is the photographed assembly of the chosen model; the shared covers stay available beside it.
  let chosenCover=()=>null,settled=diely=>diely;
  const realization=(shape,type)=>hasFirmProfiles(type)?(shape==='atelierovy'?ukazka:variants?.[shape])?.diely?.zaklady?.[type]:null;
  function definition(id,shape='atelierovy'){
    const baseModel=catalog.pomniky[id]??catalog.dosky[id];
    if(!ukazka||!hasFirmProfiles(id))return variants?{...baseModel,tvarPodlaVyhotovenia:true}:baseModel;
    const variant=shape==='atelierovy'?ukazka:variants?.[shape];
    const assembly=variants?variant?.zostava:ukazka.zostava;
    // One firm model may stand on its own base (a wide plinth carrying the lantern and vase).
    const ownAssembly=ukazka.zostavaTvarov?.[shape];
    const {vyskaStely,hrubkaStely}=variant?.rozmery??{};
    const measured=chosenCover()==='realizacia'?realization(shape,id):null;
    return {...baseModel,...ukazka.rozmery,
      // Per-shape sizes from the firm's photos (e.g. a taller base under one catalogue stele).
      ...(ukazka.rozmeryTvarov?.[shape]??{}),
      ...(vyskaStely==null?{}:{vyskaStely}),
      ...(hrubkaStely==null?{}:{hrubkaStely}),
      zostava:ownAssembly?{...assembly,...ownAssembly}:assembly,kryciaZostava:ukazka.zostava,tvarPodlaVyhotovenia:Boolean(variants),
      // The firm's own models keep the two-stone pairing of their photographs (a black stele on a coloured grave).
      // The firm's models are built in the stone chosen for the whole grave; a second stone only on request (accent).
      kamenStely:undefined,dvojfarebny:Boolean(assembly?.kamenStely??(assembly?.tmavyPodstavec?ukazka.zostava?.kamenStely:undefined)),
      detailStely:variant?.detailStely,
      ...(variant?.diely?{diely:settled(variant.diely),dielyKamene:catalog.kamene}:{}),...(measured?.rozmery??{})};
  }
  const accented=[ukazka?.zostava,...Object.values(variants??{}).map(v=>v.zostava)];
  const gather=progressive?async stone=>holdStone(stone):loadStone;
  await Promise.all([...new Set(accented.map(a=>catalog.kamene[a?.kamenStely]).filter(Boolean))].map(gather));
  // Granites that belong to one part of a photographed grave whatever stone is chosen (a grey plinth under a brown cover).
  const fixedStones=[ukazka,...Object.entries(variants??{}).filter(([id])=>!later.has(id)).map(([,v])=>v)].flatMap(v=>v?.diely?[v.diely.stela,...Object.values(v.diely.zaklady??{})]:[])
    .flatMap(p=>p?.diely??[]).map(d=>catalog.kamene[d.kamen]).filter(Boolean);
  await Promise.all([...new Set(fixedStones)].map(gather));
  const product=choiceSet(el('product'),types,typeLabels,'profiles',featuredImage?{[featuredType]:featuredImage}:{});

  for(const label of product.container.children){
    const model=definition(label.querySelector('input').value),dim=document.createElement('small');
    if(ukazka?.vzhlad==='galeria'&&['jednohrob','dvojhrob','urna','pamatna'].includes(label.querySelector('input').value)){
      const image=label.querySelector('img');
      image.src=image.src.replace('/vyhotovenia/','/galeria/');
    }
    dim.textContent=[model.sirka,label.querySelector('input').value==='pamatna'?model.vyskaStely:model.dlzka].map(v=>Math.round(v*100)).join(' × ')+' '+t.unit;label.append(dim);
  }
  // One stone and one framing for every thumbnail in the second generation.
  if(plus)for(const label of product.container.children){
    const type=label.querySelector('input').value;
    if(type!==featuredType||!featuredImage)label.querySelector('img').src='./assets/typy/'+type+'.webp';
  }
  if(ukazka?.nahlad&&!plus){
    const initialCard=product.container.querySelector('input[value="jednohrob"]')?.closest('label');
    if(initialCard){
      initialCard.querySelector('img').src=ukazka.nahlad;
      if(ukazka.zostava)initialCard.querySelector('span').textContent=ukazka.profil.nazov;
    }
  }
  const profile=choiceSet(el('profile'),[],t,'profiles');
  // At least five covers: the firm's own first, then the universal ones.
  const measuredCovers=Object.keys(custom).some(id=>realization(id,featuredType));
  const coverIds=plus?[...new Set([...(measuredCovers?['realizacia']:[]),...(katalog.krycieDosky??[]),'cela','delena','otvorena-kniha','vlnita-skara','sikma-skara','dvojfarebna','oblukova-dvojfarebna','zahon-kvapka','esovity-zahon','priecne-delena','polovicna','strk','kvety'])]:katalog.krycieDosky??['cela'];
  const cover=choiceSet(el('cover'),coverIds,t,'profiles',measuredCovers?{realizacia:'./assets/dosky/cela.webp'}:{});
  chosenCover=()=>cover.value;
  // The model opens as photographed; a cover the visitor picked by hand stays through later changes.
  let manualCover=false;
  function offerRealization(){
    const card=cover.container.querySelector('input[value="realizacia"]')?.closest('label');
    if(!card)return;
    const own=realization(profile.value,product.value);
    card.hidden=!own;
    const photo=ukazka.nahladyRealizacii?.[profile.value];
    if(own&&photo&&card.querySelector('img').getAttribute('src')!==photo)card.querySelector('img').src=photo;
    if(!own&&cover.value==='realizacia')cover.select('cela');
    else if(own&&(!manualCover||onlyRealization()))cover.select('realizacia');
  }
  // A grave that is one composition (a lying cross, a heart on its own base) has no other cover to offer.
  const onlyRealization=()=>Boolean(ukazka?.lenRealizacia?.includes(profile.value)&&realization(profile.value,product.value));
  // `krok:'doska'`: the covers are the firm's own choice (moznosti.js) and keep their step.
  const ownCover=Boolean(ukazka?.volby?.some(v=>v.krok==='doska'));
  if(ownCover)cover.container.hidden=true;
  const restored=readDesign();
  // A firm may open on its own typical build instead of the bare default.
  const preset=restored?null:ukazka?.navrh??config.navrh??null;
  Object.assign(profileThumbs,ukazka?.nahladyProfilov);
  const start=restored??preset;
  if(types.includes(start?.type))product.select(start.type);
  let stoneId=katalog.kamene.includes(start?.stone)?start.stone:katalog.kamene[0];
  // The accent stone: the second granite of two-stone models and the strip of the two-tone cover.
  let accentId=katalog.kamene.includes(start?.accent)&&catalog.kamene?.[start.accent]?start.accent:null;
  // What the firm lets the customer change on its own graves: the stone of a part, the lanterns, the cross, the bowl.
  const choices=moznosti(ukazka?.volby,{saved:restored?.choices,swatch:id=>vzorka(catalog.kamene[id??stoneId]),
    change:()=>{syncEditor.recommend(recommendedInk());apply();}});
  settled=choices.resolve;
  const accentShapes=['srdce-dvoch','kniha-podstavec','dvojkamen','kriz-kamenny','ramova'];
  function shapeHeading(){
    const isCover=el('profile-field').hidden;
    el('step-title').textContent=isCover?t.cover:t.stepTitles[1];
  }
  function showShapePart(part){
    el('profile-field').hidden=part!=='profile';el('cover-field').hidden=part!=='cover';
    const customCover=cover.container.querySelector('input[value="kvety"]')?.parentElement;
    if(part==='cover'&&customCover&&ukazka?.nazovVyrez){
      const signature=definition(product.value).kryciaZostava?.dvojityZahon;
      customCover.querySelector('span').textContent=signature?ukazka.nazovVyrez:t.kvety;
      if(featuredImage)customCover.querySelector('img').src=signature?featuredImage:'./assets/dosky/kvety.webp';
    }
    if(!el('shape-tools').closest('[data-step]').hidden)shapeHeading();
    for(const button of el('shape-tools').children)button.setAttribute('aria-pressed',String(button.dataset.shapePart===part));
  }
  for(const button of el('shape-tools').children)button.onclick=()=>{showShapePart(button.dataset.shapePart);};
  function profiles(savedShape){
    const available=hasFirmProfiles(product.value)?katalog.tvary:katalog.tvary.filter(id=>!isStudioProfile(id));
    const featured = ukazka?.profily ?? ['atelierovy', 'kniha', 'slza', 'ramena', 'stupnovity', 'vlna'];
    let sculpted = ukazka ? available.filter(id => featured.includes(id) || id === savedShape) : available;
    if(plus&&ukazka){
      const own=available.filter(isStudioProfile);
      const universal=['rovny','obluk','srdce','dvojity-obluk','vlna','kniha','goticky','ramena','zaobleny','vrstveny','slza','lomeny'];
      // Own models first, then the shared exclusive five and the best classic outlines.
      // Plain outlines are retired; layered catalogue shapes complete the collection.
      // Shared shapes in the order the studio chose; the frame stela stays a firm's own option.
      // `zdielane` in a firm's config replaces the shared collection (an empty list shows only the firm's and the chosen models).
      const curated=ukazka.zdielane??['zvon','kvapka','vlna-prierez','cibula','kniha','okno','srdce-polmesiac','srdce-zlate','stit-kriz','plachta-ruze','stela-kriz','priroda-kriz','kala','luk','dvojvlna','portal-obluk','kniha-podstavec','srdce-dvoch','lalia','vlnovka','plachta','mussla','ovalna-mussla'];
      // A firm's own catalogue shapes lead, then its custom models, then the shared collection.
      sculpted=[...new Set([...(ukazka.prve??[]).filter(id=>available.includes(id)),...own,...curated])];
      if(collection&&hasFirmProfiles(product.value))sculpted=collection.filter(id=>available.includes(id));
      const savedIsAvailable=available.includes(savedShape)||
        (variants&&[...retiredProfiles,...universal].includes(savedShape));
      if(savedIsAvailable&&!sculpted.includes(savedShape))sculpted.push(savedShape);
    }
    profile.fill(sculpted.length ? sculpted : available,tabletSize(definition(product.value),product.value));
    showShapePart('profile');
    if(plus)for(const label of profile.container.children){
      const id=label.querySelector('input').value,image=document.createElement('img');image.alt='';
      const ownImage=isStudioProfile(id)?profileThumbs[id]??'./assets/profily/prazdny.webp':null;
      if(ownImage||!isStudioProfile(id)){
        const catalogueImage='./assets/profily/'+id+'.webp';
        if(!ownImage&&variants&&sculpturalProfiles.includes(id)&&product.value==='dvojhrob'){
          image.src='./assets/profily/dvojhrob/'+id+'.webp';
        }else image.src=ownImage??catalogueImage;
        label.querySelector('svg')?.replaceWith(image);
      }
    }
    if(ukazka?.nahladyDosiek&&!plus){
      for(const label of cover.container.children){
        const id=label.querySelector('input').value;
        label.querySelector('img').src=(product.value==='jednohrob' && ukazka.nahladyDosiek[id]) || './assets/dosky/'+id+'.webp';
      }
    }
    el('shape-tools').hidden=katalog.dosky?.includes(product.value);
  }
  profiles(start?.shape);
  const offered=id=>[...profile.container.querySelectorAll('input')].some(input=>input.value===id);
  if(offered(start?.shape))profile.select(start.shape);
  else if(!restored){
    const firmDefault=ukazka?.prve?.find(offered)??Object.keys(custom).find(offered);
    if(firmDefault)profile.select(firmDefault);
    else if(offered('zvon'))profile.select('zvon');
  }
  if(coverIds.includes(start?.cover))cover.select(start.cover);
  manualCover=Boolean(restored);offerRealization();
  function describe(){
    if(ukazka)document.querySelector('.studio').textContent=catalog.kamene[stoneId].nazov;
    const m=definition(product.value,profile.value);

    const dims=product.value==='pamatna'?[m.sirka,m.vyskaStely,m.dlzka]:m.hrob??[m.sirka,m.dlzka];
    el('size').textContent=dims.map(x=>Math.round(x*100)).join(' × ')+' '+t.unit;
    el('edge').parentElement.hidden=m.zrazenie==null||Boolean(ukazka?.siete&&cover.value==='realizacia');
    el('edge').textContent=Math.round((m.zrazenie??0)*1000)+' '+t.unitEdge;
    for(const b of el('samples').children)b.setAttribute('aria-pressed',String(b.value===stoneId));
    el('accent-field').hidden=!usesAccent();choices.sync();
    for(const b of el('accent').children)b.setAttribute('aria-pressed',String(b.value===(accentId??'')));
  }
  function usesAccent(){
    return ['dvojfarebna','oblukova-dvojfarebna'].includes(cover.value)||accentShapes.includes(profile.value)||
      Boolean(isStudioProfile(profile.value)&&definition(product.value,profile.value).dvojfarebny);
  }
  const layout=document.querySelector('.layout');
  await loadStone(catalog.kamene[stoneId]);
  const selection=()=>({type:product.value,shape:profile.value,cover:cover.value});
  // Exclusive two-stone models pair the chosen granite with a contrasting one.
  const companions=['viscont-white','absolute-black'].filter(id=>catalog.kamene[id]);
  await Promise.all(companions.map(id=>gather(catalog.kamene[id])));
  function companion(){
    if(accentId)return catalog.kamene[accentId];
    const hex=parseInt((catalog.kamene[stoneId].farba??'#555555').slice(1),16);
    const light=((hex>>16&255)*.2126+(hex>>8&255)*.7152+(hex&255)*.0722)/255>.42;
    return catalog.kamene[light?'absolute-black':'viscont-white']??catalog.kamene[stoneId];
  }
  // The second granite of a measured realization is the one in its photograph, until the visitor picks another.
  const steleStone=()=>{
    const own=profile.value==='atelierovy'?ukazka:variants?.[profile.value];
    return catalog.kamene[accentId??(own?.diely?own.zostava?.kamenStely:null)];
  };
  const modelFor=()=>{
    const model={...definition(product.value,profile.value),druhyKamen:companion(),remeslo:plus};
    // A firm's two-stone model takes the chosen accent for its stele.
    if(model.dvojfarebny)model.kamenStely=steleStone();
    return model;
  };
  // The neighbouring graves are cut from the two granites most seen on Slovak cemeteries.
  const neighbourStones=['absolute-black','impala','viscont-white'].map(id=>catalog.kamene[id]).filter(Boolean);
  await Promise.all(neighbourStones.map(gather));
  // The granites seen on the grave as it is chosen now; the model never appears before they are here.
  function worn(){
    const own=settled((profile.value==='atelierovy'?ukazka:variants?.[profile.value])?.diely),model=modelFor();
    const parts=[own?.stela,cover.value==='realizacia'?own?.zaklady?.[product.value]:null].flatMap(p=>p?.diely??[]).map(d=>catalog.kamene[d.kamen]);
    return [...new Set([catalog.kamene[stoneId],model.kamenStely,usesAccent()?companion():null,...parts].filter(Boolean))];
  }
  if(progressive&&!later.has(profile.value))await Promise.all(worn().map(loadStone));
  // `okolie` ({mierka, kontrast}) gives the neighbours a finer, calmer grain, so the eye stays on the firm's own work.
  const surroundings=ukazka?.okolie;
  if(surroundings)neighbourStones.forEach((stone,i)=>{neighbourStones[i]={...stone,mierkaZrna:(stone.mierkaZrna??1)*(surroundings.mierka??1),kontrast:surroundings.kontrast??stone.kontrast};});
  if(later.has(profile.value)){await loadRemaining();if(progressive)await Promise.all(worn().map(loadStone));}
  const viewer=scena(el('viewport'),modelFor(),catalog.kamene[stoneId],()=>mark(null),selection(),neighbourStones);
  if(plus&&ukazka&&catalog.kamene.impala){
    // Firm profiles are photographed here, off screen, in the catalogue's framing and all in grey impala.
    // A photo once taken is kept in the browser, so it is never made twice. The rest are taken only after the
    // opening, one at a time, while the visitor is not turning the view or scrolling, so nothing they do stutters.
    const thumbKey=id=>{
      let h=2166136261;const text=JSON.stringify([2,custom[id],katalog.vzorNapisu??null]);
      for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619);
      return 'studio-nahlad:'+slug+':'+id+':'+(h>>>0).toString(36);
    };
    const showThumb=id=>{
      const card=profile.container.querySelector(`input[value="${id}"]`)?.closest('label')?.querySelector('img');
      if(card)card.src=profileThumbs[id];
    };
    const missing=[];
    for(const id of Object.keys(custom)){
      if(profileThumbs[id])continue;
      if(largeGallery&&!offered(id))continue;
      let kept=null;try{kept=localStorage.getItem(thumbKey(id));}catch{}
      if(kept){profileThumbs[id]=kept;showThumb(id);}else missing.push(id);
    }
    let busyUntil=0;
    const busy=()=>{busyUntil=performance.now()+1400;};
    for(const type of ['pointerdown','wheel','touchstart','touchmove','keydown'])addEventListener(type,busy,{passive:true,capture:true});
    addEventListener('pointermove',event=>{if(event.buttons)busy();},{passive:true,capture:true});
    addEventListener('scroll',busy,{passive:true,capture:true});
    const pause=ms=>new Promise(done=>setTimeout(done,ms));
    const calm=async()=>{
      while(document.hidden||performance.now()<busyUntil)await pause(250);
      await new Promise(done=>window.requestIdleCallback?requestIdleCallback(()=>done(),{timeout:2500}):setTimeout(done,60));
    };
    if(missing.length)introOver.then(()=>pause(1500)).then(async()=>{
      try{
        const frame=document.createElement('div'),host=document.createElement('div');
        frame.style.cssText='position:fixed;left:-4000px;top:0;width:360px;height:310px';host.style.cssText='width:100%;height:100%';
        frame.append(host);document.body.append(frame);
        const stone=catalog.kamene.impala;await Promise.all([stone,catalog.kamene['viscont-white']].filter(Boolean).map(loadStone));
        let mini=null;
        for(const id of missing){
          await calm();
          const model={...definition(featuredType,id),druhyKamen:catalog.kamene['viscont-white']};
          if(!mini){mini=scena(host,model,stone,()=>{});await mini.environment('atelier');}
          // Every thumbnail in the same granite, so the shapes compare side by side.
          mini.change({type:featuredType,shape:id,cover:'cela'},model,stone);
          await decalsReady();
          // The catalogue photographs carry the sample lettering; so do the firm's own.
          if(katalog.vzorNapisu){
            await document.fonts.load('24px Cinzel');
            mini.decorate({nameAt:'face',verseAt:'face',font:'Cinzel',finish:'zlata',extras:new Set(),photo:null,
              epitaph:katalog.vzorNapisu.epitaf??'',people:[0,1].map(i=>({first:'',last:'',birth:'',death:'',...katalog.vzorNapisu.osoby?.[i]}))});
          }
          const shot=new Image();shot.src=mini.frontImage({head:true,edge:760});await shot.decode();
          const small=document.createElement('canvas');small.width=540;small.height=Math.round(540*shot.height/shot.width);
          small.getContext('2d').drawImage(shot,0,0,small.width,small.height);
          profileThumbs[id]=small.toDataURL('image/jpeg',.86);
          try{localStorage.setItem(thumbKey(id),profileThumbs[id]);}catch{}
          showThumb(id);
          await new Promise(requestAnimationFrame);
        }
        frame.remove();
      }catch(error){console.error(error);}
    });
  }
  viewer.canvas.setAttribute('aria-label',t.canvas);
  let typed=false;
  function detail(place,force=false){if(force||!typed){typed=true;viewer.view(place==='slab'?'slab':'detail');mark(place==='slab'?null:'detail');}}
  for(const button of views){
    button.title=t[button.dataset.t];
    button.onclick=()=>{viewer.view(button.dataset.view);mark(button.dataset.view);};
  }
  for(const button of document.querySelectorAll('[data-action]'))button.onclick=()=>{
    if(button.dataset.action==='reset'){viewer.view('angle');mark('angle');}
    else{viewer.zoom(button.dataset.action==='plus'?1/1.18:1.18);mark(null);}
  };
  if(largeGallery){
    const expand=document.createElement('button');
    expand.type='button';
    expand.className='expand-scene';
    expand.setAttribute('aria-controls','viewport');
    // A phone or a tablet always gets the same view of our own: the scene fixed over the whole page (`full-scene`).
    // The browser's Fullscreen API is left alone on purpose: an iPhone lacks it, Android may refuse it or drop it with
    // a gesture. A desktop only folds the panel away (`expanded-scene`).
    const root=document.documentElement;
    const open=()=>root.classList.contains('full-scene')||layout.classList.contains('expanded-scene');
    let page=[0,0,0],leaving=false,turned=-Infinity;
    const label=()=>{
      expand.title=open()?t.restorePanel:t.expandScene;
      expand.setAttribute('aria-label',expand.title);
    };
    function show(){
      if(!matchMedia('(max-width:760px),(pointer:coarse)').matches)layout.classList.add('expanded-scene');
      else{
        // An open keyboard would leave the page shifted under the scene.
        if(document.activeElement?.matches('input,textarea,select'))document.activeElement.blur();
        page=[scrollX,scrollY,el('step-scroll').scrollTop];scrollTo(0,0);
        root.classList.add('full-scene');
        // The Back button or gesture closes the scene instead of leaving the page.
        if(!history.state?.fullScene)history.pushState({fullScene:true},'');
      }
      label();
    }
    function hide(){
      if(root.classList.contains('full-scene')){
        root.classList.remove('full-scene');
        scrollTo(page[0],page[1]);el('step-scroll').scrollTop=page[2];  // turning the phone may have moved the list
      }
      layout.classList.remove('expanded-scene');
      label();
    }
    function close(){
      if(!open())return;
      hide();
      if(history.state?.fullScene&&!leaving){leaving=true;history.back();}
    }
    label();
    expand.onclick=event=>{turned=event.timeStamp;open()?close():show();};
    // The second tap of a double tap lands on whatever has just appeared there: it must neither undo the first nor
    // press a control of the page. The time of the tap counts, a slow redraw may hold its handling back.
    for(const type of ['pointerdown','click'])document.addEventListener(type,event=>{
      if(event.timeStamp-turned<450){event.preventDefault();event.stopImmediatePropagation();}
    },true);
    document.querySelector('.zoom').append(expand);
    addEventListener('popstate',()=>{
      const full=root.classList.contains('full-scene');
      if(!full&&!leaving)return;
      // A design changed over the full scene keeps its address.
      if(address&&address!==location.href)history.replaceState(history.state,'',address);
      if(leaving&&full)history.pushState({fullScene:true},'');  // opened again before the last step back was done
      else hide();
      leaving=false;
    });
    document.addEventListener('keydown',event=>{
      if(event.key==='Escape'&&open()){
        close();
        expand.focus({preventScroll:true});
      }
    });
    el('review').addEventListener('click',close);
  }
  const supported=['rano','podvecer','atelier'];
  const allowed=[...new Set(prostredia?.povolene??['atelier'])].filter(id=>supported.includes(id));
  if(!allowed.length)allowed.push('atelier');
  const requested=new URLSearchParams(location.search).get('svetlo')??prostredia?.predvolene;
  // Every demo opens at the cemetery; the studio stays one click away (or ?svetlo=atelier).
  const urlLight=new URLSearchParams(location.search).get('svetlo');
  const initial=allowed.includes(urlLight)?urlLight:allowed.includes('rano')?'rano':allowed.includes(requested)?requested:allowed[0];
  const group=el('environments');
  let last=0,environmentId=initial,ready=false,pendingStone,pendingEnvironment,pendingModel;
  const showResult=resultPanel(t,{...dopyt,vzorNapisu:katalog.vzorNapisu},catalog,(i,part)=>{
    if(plus)goV(vsteps.findIndex(item=>item.p===i&&item.part===part));
    else{go(i);if(part)showShapePart(part);}
    const visible=selector=>[...panels[i].querySelectorAll(selector)].find(node=>node.getClientRects().length);
    const target=visible('[aria-pressed="true"],input:checked')??visible('button,input')??el('step-title');
    target.focus({preventScroll:true});
  },state=>{
    // Measured graves name every further granite that shows on them, such as a pale slab under a dark stele.
    if(choices.active)return choices.words('kamen').join(' · ');
    if(ukazka?.siete&&(!state.cover||state.cover==='realizacia')){
      const parts=(state.shape==='atelierovy'?ukazka:variants?.[state.shape])?.diely;
      const names=[...new Set([...(parts?.stela?.diely??[]),...(parts?.zaklady?.[state.type]?.diely??[])]
        .map(d=>d.kamen).filter(id=>katalog.kamene.includes(id)&&id!==state.stone).map(id=>catalog.kamene[id].nazov))];
      if(names.length)return names.join(' · ');
    }
    // The second stone, when the design has one: the firm's stele or the chosen accent.
    const own=isStudioProfile(state.shape)&&definition(state.type,state.shape).dvojfarebny;
    const chosen=state.accent&&catalog.kamene[state.accent];
    if(own){const stele=chosen||steleStone();if(!stele)return null;const name=stele.nazov;return name===catalog.kamene[state.stone].nazov?null:t.face+' '+name;}
    if(chosen&&(['dvojfarebna','oblukova-dvojfarebna'].includes(state.cover)||accentShapes.includes(state.shape)))return t.accent+' '+chosen.nazov;
    return null;
  },()=>onlyRealization()&&!ownCover,()=>choices.words('doplnky'),ownCover?()=>choices.names('doska').join(' · '):null);
  function state(){
    const inscription=syncEditor.state();
    if(product.value!=='dvojhrob')inscription.people=inscription.people.slice(0,1);
    return {v:1,type:product.value,shape:profile.value,cover:katalog.dosky?.includes(product.value)?null:cover.value,
      stone:stoneId,accent:accentId,environment:environmentId,choices:choices.state(),...inscription};
  }
  let saveTimer,address;
  function persist(){
    if(!ready)return;
    clearTimeout(saveTimer);saveTimer=setTimeout(()=>{const url=designLink(state());if(url!==location.href)history.replaceState(history.state,'',url);address=url;},160);
  }
  async function choose(id){
    const turn=++last;
    await viewer.environment(id);
    if(turn!==last)return;
    environmentId=id;persist();el('error').hidden=true;
    for(const button of group.children)button.setAttribute('aria-pressed',String(button.value===id));
  }
  for(const id of allowed){
    const button=document.createElement('button');
    button.type='button';button.value=id;button.textContent=t[id];button.setAttribute('aria-label',t[id]);
    button.title=t[id];
    button.onclick=()=>pendingEnvironment=choose(id).catch(error=>{console.error(error);el('error').hidden=false;});
    group.append(button);
  }
  function apply(){
    if(largeGallery&&document.documentElement.classList.contains('own-models'))showTypePreviews();
    if(ready)countSteps();
    const missing=later.has(profile.value)?null:progressive?worn().filter(stone=>!stoneReady(stone)):[];
    if(!missing||missing.length){
      const wanted=profile.value;
      layout.classList.add('model-waits');
      pendingModel=(missing?Promise.all(missing.map(loadStone)):loadRemaining()).then(()=>{if(profile.value===wanted){apply();syncEditor();syncEditor.recommend(recommendedInk());syncEditor.flush();}})
        .catch(error=>{console.error(error);layout.classList.remove('model-waits');el('error').hidden=false;});
      return;
    }
    layout.classList.remove('model-waits');
    viewer.change(selection(),modelFor(),catalog.kamene[stoneId]);
    describe();persist();
  }
  function recommendedInk(){
    const twoStone=isStudioProfile(profile.value) && syncEditor.state().nameAt!=='slab' && definition(product.value,profile.value).dvojfarebny;
    const material=twoStone?steleStone():null;
    const stone=material||catalog.kamene[stoneId];
    // In the stone it was photographed in, a measured model keeps the lettering of the photograph.
    const own=ukazka?.pismoTvarov?.[profile.value];
    if(own&&stoneId===ukazka.kameneTvarov?.[profile.value])return own;
    // Lettering of a measured model never changes with the stone around it when its tablet keeps its own granite.
    const tablet=definition(product.value,profile.value).diely?.stela?.diely?.find(d=>d.lice)?.kamen;
    if(own&&tablet&&catalog.kamene[tablet])return own;
    // Otherwise a pale stone takes dark lettering, whatever else is suggested.
    const hex=parseInt((stone.farba??'#000000').slice(1),16);
    const light=(.2126*(hex>>16&255)+.7152*(hex>>8&255)+.0722*(hex&255))/255>.45;
    if(largeGallery&&stone===catalog.kamene['blue-pearl']&&stone.odporucanePismo==='strieborna')return 'biela';
    return light?'cierna':stone.odporucanePismo;
  }
  function toneOf(stone){
    const hex=parseInt((stone?.farba??'#000000').slice(1),16);return (.2126*(hex>>16&255)+.7152*(hex>>8&255)+.0722*(hex&255))/255;
  }
  const syncEditor=editor(katalog,t,product,viewer,detail,persist,()=>profile.value,()=>viewer.hasCoverField());
  if(ukazka?.siete)syncEditor.ground=()=>{
    if(syncEditor.state().nameAt==='slab')return toneOf(catalog.kamene[stoneId]);
    const tablet=definition(product.value,profile.value).diely?.stela?.diely?.find(d=>d.lice)?.kamen;
    return toneOf(catalog.kamene[tablet]??(isStudioProfile(profile.value)&&definition(product.value,profile.value).dvojfarebny?steleStone():catalog.kamene[stoneId]));
  };
  // `rezyTvarov`: until the visitor picks a typeface, each model shows the one cut on the photographed stone.
  if(ukazka?.cistePismo)cistePismo(ukazka.cistePismo);
  if(ukazka?.rezyTvarov){
    const ink=syncEditor.recommend;
    syncEditor.capitals=()=>Boolean(ukazka.verzalkyTvarov?.includes(profile.value));
    syncEditor.recommend=id=>{syncEditor.suggestFont(ukazka.rezyTvarov[profile.value]);ink(id);};
  }

  let manualType=Boolean(restored);
  product.container.onchange=()=>{manualType=true;profiles(collection?profile.value:undefined);offerRealization();syncEditor();syncEditor.recommend(recommendedInk());apply();syncEditor();syncEditor.flush();mark('angle');};
  let manualStone=Boolean(restored);
  const stoneOptions=new Map();
  profile.container.onchange=()=>{
    if(largeGallery&&vstep===0)el('step-title').textContent=t[profile.value];
    // Another measured grave always opens as it was photographed, also in width: a double grave as a double grave.
    if(ukazka?.siete)manualCover=false;
    const photoType=ukazka?.typyTvarov&&!manualType&&(ukazka.typyTvarov[profile.value]??'jednohrob');
    if(photoType&&types.includes(photoType)&&product.value!==photoType){product.select(photoType);syncEditor();}
    offerRealization();
    const show=()=>{apply();syncEditor();syncEditor.recommend(recommendedInk());syncEditor.flush();};
    if(collection&&!manualStone){
      const recommended=ukazka.kameneTvarov?.[profile.value]??preset?.stone;
      // The new grave appears at once in its own granite: it waits for the stone, never the other way round.
      if(ukazka.siete&&stoneOptions.has(recommended)&&stoneId!==recommended){
        const job=++materialRequest,wanted=profile.value;requestedStone=recommended;
        pendingStone=(async()=>{
          try{
            await Promise.all([loadStone(catalog.kamene[recommended]),later.has(wanted)?loadRemaining():null]);
            if(job!==materialRequest||profile.value!==wanted)return;
            stoneId=recommended;
          }catch(error){if(job!==materialRequest)return;requestedStone=stoneId;console.error(error);el('error').hidden=false;}
          show();
        })();
        return;
      }
      // Back to the stone that is already on: a granite still on its way is no longer wanted.
      if(ukazka.siete)materialRequest++;
      else{const select=stoneOptions.get(recommended);if(select)pendingStone=select();}
    }
    // Choosing a shape keeps the visitor's granite: only the thumbnails show the stone of the firm's photograph.
    show();};
  el('letters').addEventListener('change',event=>{
    if(event.target.matches('[data-placement=nameAt]'))syncEditor.recommend(recommendedInk());
  });
  // Gravel covers can remove the lettering field, so placements follow the new cover.
  cover.container.onchange=()=>{manualCover=true;apply();syncEditor();syncEditor.flush();};
  let materialRequest=0,requestedStone=stoneId;
  for(const id of katalog.kamene){
    const button=document.createElement('button'),img=document.createElement('img');
    button.type='button';button.value=id;button.title=catalog.kamene[id].nazov;button.setAttribute('aria-label',button.title);
    img.alt='';img.src=vzorka(catalog.kamene[id]);const name=document.createElement('span');name.textContent=button.title;button.append(img,name);el('samples').append(button);
    async function selectStone(){
      const awaited=requestedStone;requestedStone=id;
      const job=++materialRequest;
      // Back to the stone already shown while another model was on its way in its own: the model still has to come.
      if(stoneId===id){if(awaited!==id)apply();return;}
      try{await loadStone(catalog.kamene[id]);}
      catch(error){if(job===materialRequest){requestedStone=stoneId;console.error(error);el('error').hidden=false;}return;}
      if(job!==materialRequest)return;
      stoneId=id;syncEditor.recommend(recommendedInk());apply();
    }
    stoneOptions.set(id,selectStone);
    button.onclick=()=>{manualStone=true;pendingStone=selectStone();};
  }
  let accentRequest=0;
  for(const id of ['',...katalog.kamene]){
    const button=document.createElement('button'),swatch=document.createElement('span'),name=document.createElement('span');
    button.type='button';button.value=id;swatch.className='swatch';name.textContent=id?catalog.kamene[id].nazov:t.accentAuto;
    if(id)swatch.style.backgroundImage='url('+vzorka(catalog.kamene[id])+')';else swatch.classList.add('auto');
    button.title=name.textContent;button.setAttribute('aria-label',t.accent+': '+name.textContent);
    button.append(swatch,name);el('accent').append(button);
    button.onclick=async()=>{
      const job=++accentRequest;
      try{if(id)await loadStone(catalog.kamene[id]);}
      catch(error){console.error(error);el('error').hidden=false;return;}
      if(job!==accentRequest)return;
      accentId=id||null;syncEditor.recommend(recommendedInk());apply();
    };
  }
  if(accentId)await loadStone(catalog.kamene[accentId]);
  let step=0,resultVersion=0;
  for(const [group,options] of [[el('profile'),profile],[el('cover'),cover],[el('samples'),null]]){
    let start,swiped=false;
    group.addEventListener('pointerdown',e=>{start=e.isPrimary?[e.clientX,e.clientY]:null;swiped=false;});
    group.addEventListener('pointercancel',()=>{start=null;});
    group.addEventListener('pointerup',e=>{
      if(!start)return;
      const dx=e.clientX-start[0],dy=e.clientY-start[1];start=null;
      if(Math.abs(dx)<40||Math.abs(dx)<Math.abs(dy)*1.4)return;
      const items=[...group.querySelectorAll(options?'input':'button')];
      const index=items.findIndex(item=>item.value===(options?options.value:requestedStone));
      items[(index+(dx<0?1:-1)+items.length)%items.length].click();swiped=true;
    });
    group.addEventListener('click',e=>{if(swiped&&e.isTrusted){e.preventDefault();e.stopImmediatePropagation();swiped=false;}},true);
  }
  const frame=el('print');
  let printAspect=0,resizeTimer;
  function refreshPrint(){
    el('rendered').src=viewer.frontImage();
    printAspect=frame.parentElement.clientWidth/frame.parentElement.clientHeight;
  }
  new ResizeObserver(()=>{
    clearTimeout(resizeTimer);
    if(step!==5||frame.hidden)return;
    resizeTimer=setTimeout(()=>{
      if(step===5&&!frame.hidden&&printAspect!==frame.clientWidth/frame.clientHeight)refreshPrint();
    },100);
  }).observe(frame.parentElement);
  async function renderResult(){
    const revision=++resultVersion;
    el('to-inquiry').disabled=true;
    // The picture and the words must show the same grave: a model still on its way is waited for.
    await Promise.all([pendingStone,pendingEnvironment,pendingModel]);
    await syncEditor.flush();
    if(step!==5||revision!==resultVersion)return;
    const design=state();showResult(design,designLink(design));
    refreshPrint();frame.hidden=false;el('to-inquiry').disabled=false;
  }
  const panels=[...document.querySelectorAll('[data-step]')];
  const stepViews=['angle','angle','angle','angle','angle','front'];
  // The second generation splits the shape into profile and cover; the result closes the guide.
  const vsteps=[{p:0},{p:1,part:'profile'},{p:1,part:'cover'},{p:2},{p:3},{p:4},{p:5}];
  const labels=[...t.plusTabs];
  if(collection){
    [vsteps[0],vsteps[1]]=[vsteps[1],vsteps[0]];
    [labels[0],labels[1]]=[ownCover?labels[1]:t.models,labels[0]];
    el('review').textContent=t.designInquiry;
    el('result').prepend(el('to-inquiry'));
    if(!dopyt?.emailjs)el('to-inquiry').textContent=t.previewInquiry;
    if(/^https?:\/\//.test(firma.web??'')&&ukazka.menu){
      const nav=document.createElement('nav');
      nav.className='firm-nav';
      nav.setAttribute('aria-label',firma.nazov);
      for(const [key,path] of Object.entries(ukazka.menu)){
        const url=new URL(path,firma.web);
        if(url.origin!==new URL(firma.web).origin||!t.firmMenu[key])continue;
        const link=document.createElement('a');
        link.href=url.href;
        link.target='_blank';
        link.rel='noopener noreferrer';
        link.textContent=t.firmMenu[key];
        nav.append(link);
      }
      el('review').before(nav);
    }
  }
  let vstep=0;
  // A firm that offers one kind of grave has nothing to ask in that step.
  const typeStep=vsteps.findIndex(item=>item.p===0),oneType=plus&&types.length===1&&typeStep>0;
  const tabs=(plus?labels:t.editTabs).map((label,i)=>{
    const button=document.createElement('button');button.type='button';
    button.textContent=label;
    button.onclick=()=>plus?goV(i):go(i);el('step-track').append(button);return button;
  });
  let stepHint=null;
  let stepKicker=null,nextHint=null;
  if(plus){
    stepHint=document.createElement('p');stepHint.id='step-hint';el('step-title').after(stepHint);
    stepKicker=document.createElement('p');stepKicker.id='step-kicker';el('step-title').before(stepKicker);
    nextHint=document.createElement('span');nextHint.id='next-hint';el('next').before(nextHint);
  }
  el('review').onclick=()=>plus?goV(6):go(5);
  el('next').onclick=()=>plus?goV(vstep+1):go(step+1);el('back').onclick=()=>plus?goV(vstep-1,true,-1):go(step-1);
  const noCover=()=>Boolean(katalog.dosky?.includes(product.value))||onlyRealization()&&!ownCover;
  // The same profile, shown on each available grave footprint. Older links can
  // restore a shape outside the collection and must not inherit another preview.
  function showTypePreviews(){
    if(!largeGallery)return;
    const previews=ukazka.nahladyTypov?.[profile.value];
    for(const input of product.container.querySelectorAll('input')){
      const img=input.closest('label').querySelector('img');
      const src=previews?.[input.value];
      img.hidden=!src;
      if(src&&img.getAttribute('src')!==src)img.src=src;
      // A measured realization states its own footprint, not the catalogue's.
      const size=realization(profile.value,input.value)?.rozmery,dim=input.closest('label').querySelector('small');
      // The paving around a grave belongs to the picture, not to its size.
      if(size&&dim)dim.textContent=(size.hrob??[size.sirka,size.dlzka]).map(v=>Math.round(v*100)).join(' × ')+' '+t.unit;
    }
  }
  // The cover step comes and goes with the chosen model and type.
  function countSteps(){
    if(!plus)return;
    tabs[2].hidden=noCover();if(oneType)tabs[typeStep].hidden=true;
    const skipped=onlyRealization()&&!ownCover;
    stepKicker.textContent=vstep===6?t.design:t.stepOf.replace('{n}',vstep+(skipped&&vstep>2?0:1)-(oneType&&vstep>typeStep?1:0)).replace('6',6-(skipped?1:0)-(oneType?1:0));
  }
  function goV(v,move=true,direction=1){
    if(v===(direction>0?typeStep:2)&&(direction>0?oneType:noCover()))v+=direction;
    if(v===(direction>0?2:typeStep)&&(direction>0?noCover():oneType))v+=direction;
    v=Math.max(0,Math.min(6,v));
    // The new step slides in from the side it lies on, and the mark under the step names glides to it.
    layout.dataset.smer=v<vstep?'spat':'dalej';if(v!==vstep)slideStep();
    vstep=v;
    const {p,part}=vsteps[v];
    if(largeGallery){
      layout.classList.toggle('choosing-model',part==='profile');
      layout.classList.toggle('choosing-type',p===0&&!!ukazka.nahladyTypov);
      if(p===0&&ukazka.nahladyTypov)showTypePreviews();
    }
    go(p,move);
    el('back').hidden=v===0;
    if(collection)el('review').hidden=v===6;
    // From the front every joint of the cover can be seen.
    if(move&&part==='cover'&&ownCover){viewer.view('front');mark('front');}
    if(part){showShapePart(part);stepHint.textContent=part==='cover'?ownCover?t.slabHint:t.coverHint:t.stepHints[1];}
    if(collection&&part==='profile'){
      el('step-title').textContent=largeGallery?t[profile.value]:t.collectionTitle;
      stepHint.textContent=t.collectionHint;
    }
    tabs.forEach((tab,j)=>{
      tab.setAttribute('aria-pressed',String(j===v));tab.toggleAttribute('data-done',j<v);
      j===v?tab.setAttribute('aria-current','step'):tab.removeAttribute('aria-current');
    });
    el('step-track').style.setProperty('--step',v);
    countSteps();moveMark();
    let following=v+1;if(oneType&&following===typeStep)following++;if(following===2&&noCover())following++;
    nextHint.textContent=v<5?t.nextStep.replace('{krok}',labels[following]):v===5?t.nextStep.replace('{krok}',t.review):'';
    nextLabel.textContent=v===5?t.finish:t.next;
    requestAnimationFrame(fitCards);
    // On a phone the choices run sideways: the chosen one is brought into view.
    if(largeGallery)requestAnimationFrame(()=>{
      for(const row of [el('cover'),el('samples')]){
        const on=row.querySelector('[aria-pressed="true"]')??row.querySelector('input:checked')?.closest('label');
        if(on&&row.scrollWidth>row.clientWidth+1)row.scrollLeft+=on.getBoundingClientRect().left-row.getBoundingClientRect().left-16;
      }
    });
  }
  // Cards spread over the panel: two choices share one row, four make a square, more go three abreast.
  // A short list that would still scroll on a desktop gains one column; long lists scroll.
  let cardsFrame=0;
  function fitCards(){
    const box=el('step-scroll'),phone=matchMedia('(max-width:760px)').matches;
    const grids=[...box.querySelectorAll('#product,#profile,#samples,#cover')].filter(g=>g.getClientRects().length);
    for(const g of grids){
      const n=[...g.children].filter(c=>!c.hidden).length;
      // The type step keeps two large cards per row; the others spread by count.
      const cols=phone||g.id==='product'?Math.min(n,2):n<=3?n:n===4?2:3;g.dataset.cols=cols;
    }
    if(phone)return;
    for(let round=0;round<2&&box.scrollHeight>box.clientHeight+1;round++)for(const g of grids){
      const n=[...g.children].filter(c=>!c.hidden).length,cols=Number(g.dataset.cols);
      if(g.id!=='product'&&n<=8&&cols<4&&cols<n)g.dataset.cols=cols+1;
    }
  }
  // Only for firms' finished configurators: motion between the steps (css: .for-visitors).
  const visitors=document.documentElement.classList.contains('for-visitors');
  function slideStep(){
    if(!visitors||!ready||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
    const from=layout.dataset.smer==='spat'?-26:26,ease='cubic-bezier(.22,.7,.25,1)';
    [el('step-kicker'),el('step-title'),el('step-hint')].forEach((node,i)=>node?.animate([{opacity:0,transform:`translateX(${from*.6}px)`},{opacity:1,transform:'none'}],{duration:340,delay:i*35,easing:ease,fill:'backwards'}));
    // Cards and choices follow one after another, only those that can be seen.
    requestAnimationFrame(()=>{
      const box=el('step-scroll'),end=box.getBoundingClientRect().bottom;
      [...box.querySelectorAll('[data-step]:not([hidden]) :is(#product,#profile,#cover,#samples)>*,[data-step]:not([hidden])>.volba,[data-step]:not([hidden]) fieldset')]
        .filter(node=>node.getClientRects().length&&node.getBoundingClientRect().top<end).slice(0,14)
        .forEach((node,i)=>node.animate([{opacity:0,transform:`translateX(${from}px)`},{opacity:1,transform:'none'}],{duration:380,delay:60+i*32,easing:ease,fill:'backwards'}));
    });
  }
  let trackMark=null;
  function moveMark(){
    if(!visitors)return;
    if(!trackMark){trackMark=document.createElement('i');trackMark.id='step-mark';trackMark.setAttribute('aria-hidden','true');el('step-track').append(trackMark);}
    const tab=tabs[vstep];if(!tab||tab.hidden||!tab.offsetWidth){trackMark.style.opacity=0;return;}
    trackMark.style.opacity=1;trackMark.style.transform=`translateX(${tab.offsetLeft}px) scaleX(${tab.offsetWidth/100})`;
  }
  if(plus&&visitors)new ResizeObserver(moveMark).observe(el('step-track'));
  if(plus)new ResizeObserver(()=>{cancelAnimationFrame(cardsFrame);cardsFrame=requestAnimationFrame(fitCards);}).observe(el('step-scroll'));
  const nextLabel=document.createElement('span');
  if(plus){nextLabel.textContent=t.next;el('next').replaceChildren(nextLabel);}
  function go(i,move=true){
    el('step-track').style.setProperty('--step',i);
    step=i;panels.forEach((panel,j)=>panel.hidden=i!==j);
    tabs.forEach((tab,j)=>tab.setAttribute('aria-pressed',String(j===i)));
    el('step-title').textContent=t.stepTitles[i];
    if(stepHint)stepHint.textContent=t.stepHints[i];
    if(stepKicker)stepKicker.textContent=t.stepOf.replace('{n}',i+1);
    if(nextHint)nextHint.textContent=i<5?t.nextStep.replace('{krok}',t.editTabs[i+1]):'';
    if(i===1)shapeHeading();
    el('back').hidden=i===0;el('next').hidden=i===5;document.querySelector('.step-actions').hidden=i===5;
    tabs.forEach((tab,j)=>j===i?tab.setAttribute('aria-current','step'):tab.removeAttribute('aria-current'));
    tabs.forEach((tab,j)=>tab.toggleAttribute('data-done',j<i));
    el('step-scroll').scrollTop=0;
    layout.classList.toggle('show-result',i===5);
    if(i===5)renderResult().catch(error=>{console.error(error);el('error').hidden=false;});
    else{resultVersion++;el('print').hidden=true;}
    if(move){const view=i===3&&syncEditor.focus()==='slab'?'slab':stepViews[i];viewer.view(view);mark(view);}
  }
  const inquiryDialog=el('inquiry-dialog');
  el('to-inquiry').onclick=()=>{
    if(!el('sample-order').hidden)el('sample-image').src=el('rendered').src;
    inquiryDialog.showModal();
    inquiryDialog.scrollTop=0;
    if(!el('inquiry').hidden)el('inquiry').elements.name.focus();
  };
  if(plus){
    const download=el('download');download.hidden=false;
    download.onclick=()=>{
      const link=document.createElement('a');link.href=el('rendered').src;link.download=t.downloadName+'.jpg';
      document.body.append(link);link.click();link.remove();
    };
  }
  el('close-inquiry').onclick=()=>inquiryDialog.close();
  if(plus)goV(0,false);else go(0,false);
  syncEditor.recommend(recommendedInk());describe();advance(3);
  try{await choose(allowed.includes(restored?.environment)?restored.environment:initial);}catch{
    await choose('atelier');el('error').textContent=t.retryEnv;el('error').hidden=false;
  }
  if(restored)await syncEditor.restore(restored);
  else if(preset)await syncEditor.preset(preset);
  if(document.documentElement.classList.contains('own-models'))showTypePreviews();
  ready=true;describe();
  if(restored){history.replaceState(null,'',designLink(state()));plus?goV(6):go(5);}
  // Stepping back out of the full scene has already put the current design's address back.
  window.addEventListener('hashchange',event=>{if(event.newURL===location.href)location.reload();});
  advance(4);await document.fonts.ready;
  // Every shader is compiled and the first frame drawn while the loading screen still shows,
  // so the scene is smooth from its first moment. Then the loading screen fades; the camera stays still.
  await viewer.warm();
  const loader=el('loader');
  if(!collection&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
    // The scene is ready and the main thread idle: the interface is laid out under the black frame first,
    // then the titles play with nothing else competing for the frame, and the curtain opens on the scene.
    const wait=ms=>new Promise(done=>setTimeout(done,ms)),frame=()=>new Promise(done=>requestAnimationFrame(()=>done()));
    const shown=performance.now()-introStart;
    if(shown<hostLength)await wait(hostLength-shown);
    loader.classList.add('built');await frame();await frame();
    loader.classList.add('ready');await wait(titlesLength);
    loader.classList.add('leaving');
    await new Promise(done=>setTimeout(done,1000));
  }
  if(collection&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
    await new Promise(done=>setTimeout(done,Math.max(0,titlesStart+(ukazka.hotove?900:2300)-performance.now())));
    const rule=loader.querySelector('.firm-rule');
    rule.animate([{transform:getComputedStyle(rule).transform},{transform:'none'}],{duration:420,easing:'ease-out',fill:'forwards'});
    loader.classList.add('built');await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
    loader.classList.add('leaving');await new Promise(done=>setTimeout(done,750));
  }
  el('loader').hidden=true;introDone();
  if(progressive)setTimeout(()=>viewer.sheen().catch(error=>console.warn(error)),250);
  const rest=later.size?loadRemaining().catch(error=>console.warn(error)):null;
  // The granites of the other graves arrive one by one in quiet moments, so another shape never waits for its colour.
  if(ukazka?.siete&&ukazka.kameneTvarov)(async()=>{
    if(progressive){
      // First what stands in the background, then the rest.
      for(const stone of neighbourStones)try{await loadStone(stone,viewer);viewer.refresh();}catch{}
    }
    await rest;
    const parts=progressive?Object.values(custom).flatMap(v=>[v?.diely?.stela,...Object.values(v?.diely?.zaklady??{})]).flatMap(p=>p?.diely??[]).map(d=>d.kamen):[];
    for(const id of new Set([...Object.values(ukazka.kameneTvarov),...parts])){
      const stone=catalog.kamene[id];if(!stone)continue;
      try{await loadStone(stone,viewer);}catch{continue;}
      await new Promise(done=>window.requestIdleCallback?requestIdleCallback(done,{timeout:3000}):setTimeout(done,200));
      // A phone keeps them downloaded only: eight granites at once would fill its graphics memory.
      if(!matchMedia('(pointer:coarse)').matches){while(!viewer.still())await viewer.quiet();viewer.prepare(stone);}
    }
    while(!viewer.still())await viewer.quiet();
    viewer.weigh();
  })();
  mark(restored?'front':'angle');
}
start().catch(error=>{console.error(error);el('error').hidden=false;});
