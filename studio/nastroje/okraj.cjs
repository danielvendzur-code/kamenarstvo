const {chromium}=require('playwright'),fs=require('fs');(async()=>{const [slug,w,h,m,pr]=process.argv.slice(2),key=fs.readFileSync(process.env.STUDIO_PRACA+'/kluce/'+slug+'.key','utf8').trim();
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:+w,height:+h},isMobile:+w<800,hasTouch:+w<800});
const L=(...a)=>console.log(pr,w+'/m'+m,...a);p.on('console',x=>['error','warning'].includes(x.type())&&!/GPU stall|swiftshader/i.test(x.text())&&L(x.type(),x.text().slice(0,200)));p.on('pageerror',e=>L('ERR',e.message));
await p.goto(`http://127.0.0.1:8123/index.html?k=${slug}#ukazka=${key}`);await p.waitForFunction(()=>document.querySelector('#loader').hidden,null,{timeout:100000});await p.waitForTimeout(500);
let n=0;const shot=async()=>{await p.waitForTimeout(1400);await p.screenshot({path:`${process.env.STUDIO_PRACA}/_u/ok-${pr}-${n++}.png`})};
const cl=s=>p.evaluate(s=>{const e=document.querySelector(s);if(!e)return 'chýba '+s;e.click();return 0},s).then(r=>r&&L(r));
const btn=t=>p.evaluate(t=>{const e=[...document.querySelectorAll('button,a')].filter(e=>e.getClientRects().length).find(e=>e.textContent.trim().startsWith(t));if(!e)return 'chýba '+t;e.click();return 0},t).then(r=>r&&L(r));
await cl(`#profile label:nth-of-type(${m})`);await p.waitForTimeout(800);
if(pr=='mena'){await cl('#product label:nth-of-type(2)');for(let i=0;i<4;i++){await btn('Pokračovať');await p.waitForTimeout(400)}
 const f=await p.$$('input[type=text]:visible, input:not([type]):visible, textarea:visible');L('polia',f.length);const v=['Maximiliána Alžbeta','Kratochvíľová-Šťastná','1. 12. 1931','28. 11. 2019','Vladimír Ľudovít','Kratochvíľ-Šťastný','3. 10. 1929','17. 2. 2008'];for(let i=0;i<f.length&&i<8;i++)await f[i].fill(v[i]);await shot();await btn('Detail čela');await shot();}
if(pr=='dosky'){for(const c of [2,7,1]){await cl(`#cover label:nth-of-type(${c})`);await shot()}}
if(pr=='svetla'){await btn('Podvečer');await shot();await btn('Štúdio');await shot();await cl('#samples button:nth-of-type(6)');await shot();}
if(pr=='suhrn'){for(let i=0;i<5;i++){await btn('Pokračovať');await p.waitForTimeout(500)}await btn('Zobraziť návrh');await p.waitForTimeout(1500);await shot();L(await p.evaluate(()=>[...document.querySelectorAll('button,a,input,textarea')].filter(e=>e.getClientRects().length).map(e=>(e.textContent.trim()||e.name||e.id||e.type).slice(0,30)).join(' | ')));L(await p.evaluate(()=>document.body.innerText.slice(-900).replace(/\n+/g,' / ')))}
await b.close()})()
