// node render.cjs uloha.json  — uloha: {port, siete:cesta.json, id, kamen, kamera, svetlo, sady:[{typ, vystup, kamera?|pohlad}], materialy}
const {chromium}=require('playwright'),fs=require('fs');(async()=>{
const U=JSON.parse(fs.readFileSync(process.argv[2]));const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:U.w||1500,height:U.h||1200}});p.on('console',m=>['error','warning'].includes(m.type())&&!/GPU stall|swiftshader/i.test(m.text())&&console.log(m.text().slice(0,400)));p.on('pageerror',e=>console.log('ERR',e.message,e.stack?.slice(0,300)));
const html='<!doctype html><script type="importmap">{"imports":{"three":"./vendor/three.module.min.js"}}</script><link rel=stylesheet href="./css/studio.css"><link rel=stylesheet href="./css/plus.css"><body style="margin:0"><div style="width:100vw;height:100vh"><div id=v style="width:100%;height:100%"></div></div>';
await p.route('**/kontrola.html',r=>r.fulfill({contentType:'text/html',body:html}));await p.route('**/siete-kontrola.json',r=>r.fulfill({contentType:'application/json',body:fs.readFileSync(U.siete)}));
await p.goto(`http://127.0.0.1:${U.port||8123}/kontrola.html`);
const out=await p.evaluate(async U=>{
 const T=await import('three'),{scena}=await import('./js/scena.js'),{loadStone}=await import('./js/kamen.js');
 const kat=await(await fetch('./katalog/zaklad.json')).json();Object.assign(kat.kamene,U.materialy||{});const D=(await(await fetch('./siete-kontrola.json')).json());D.dlazba??=0;
 const kam=kat.kamene[U.kamen];await loadStone(kam);for(const id of [U.stela,...(U.ine||[])].filter(Boolean))await loadStone(kat.kamene[id]);
 const {setStudioProfiles}=await import('./js/profily.js');setStudioProfiles({m:{nazov:'m',obrys:{points:[[1,0,1],[1,1,1],[-1,1,1],[-1,0,1]],aspect:1}}});
 const mk=(typ)=>({...kat.pomniky[typ],diely:D,dielyKamene:kat.kamene,remeslo:true,...(U.stela?{kamenStely:kat.kamene[U.stela]}:{}),zostava:{},...D.zaklady[typ].rozmery});
 if(U.zem)(await import('./js/siet.js')).odrazZeme(U.zem);
 const vis=scena(document.getElementById('v'),mk(U.sady[0].typ),kam,()=>{},{type:U.sady[0].typ,shape:'m',cover:'realizacia'},[]);
 await vis.environment(U.svetlo||'rano');const {renderer,scene,camera}=vis.jadro;const R=[];
 if(U.ciste)(await import('./js/pismo.js')).cistePismo(3);
 if(U.napis){const pis=U.napis.font||'Cinzel';await document.fonts.load('24px '+pis,'Aáčšľť†');vis.decorate({nameAt:'face',verseAt:'face',font:pis,finish:U.napis.farba||'zlata',extras:new Set(U.napis.doplnky||[]),photo:null,epitaph:U.napis.epitaf||'',people:U.napis.osoby});}
 for(const s of U.sady){
  if(s.typ!==vis._t&&vis._t)vis.change({type:s.typ,shape:'m',cover:s.kryt||'realizacia'},mk(s.typ),kam);vis._t=s.typ;
  const cam=camera.clone();const W=s.w||U.w||1500,H=s.h||U.h||1200;const k=s.kamera;
  if(k){cam.position.set(...k.C);const r=k.R;cam.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(...r[0]),new T.Vector3(...r[1]).negate(),new T.Vector3(...r[2]).negate()));cam.near=.05;cam.far=180;cam.updateProjectionMatrix();
   const e=cam.projectionMatrix.elements;e[0]=2*k.f/W;e[5]=2*k.f/H;e[8]=1-2*k.c[0]/W;e[9]=2*k.c[1]/H-1;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();}
  else{cam.fov=s.fov||30;cam.aspect=W/H;cam.position.set(...s.poz);cam.lookAt(...s.ciel);cam.updateProjectionMatrix();}
  cam.updateMatrixWorld();renderer.shadowMap.needsUpdate=true;renderer.setPixelRatio(1);renderer.setSize(W,H,false);
  if(s.pozadie===0){scene.background=new T.Color(0xff00ff);}
  renderer.render(scene,cam);R.push(renderer.domElement.toDataURL(s.vystup.endsWith('png')?'image/png':'image/jpeg',.93));
 }return R;},U);
U.sady.forEach((s,i)=>fs.writeFileSync(s.vystup,Buffer.from(out[i].split(',')[1],'base64')));await b.close();})()
