// node pohlad.cjs slug w h "model,view;model,view" -> _u/pv-<slug>-<w>-<i>.png  (skutocne kliknutia mysou)
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const [slug,w,h,sc]=process.argv.slice(2),key=fs.readFileSync(process.env.STUDIO_PRACA+'/kluce/'+slug+'.key','utf8').trim();
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:+w,height:+h},isMobile:+w<800,hasTouch:+w<800});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()=='error'&&console.log(m.text()));
await p.goto(`http://127.0.0.1:8123/index.html?k=${slug}#ukazka=${key}`);await p.waitForFunction(()=>document.querySelector('#loader').hidden,null,{timeout:100000});await p.waitForTimeout(800);let i=0;
for(const s of sc.split(';')){const [m,v]=s.split(',');await p.locator(`#profile label:nth-of-type(${m})`).click();await p.waitForTimeout(1200);await p.locator(`[data-view=${v}]`).first().click();await p.waitForTimeout(2500);await p.screenshot({path:`${process.env.STUDIO_PRACA}/_u/pv-${slug}-${w}-${i++}.png`})}
await b.close()})()
