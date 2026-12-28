// node matica.cjs slug sirka vyska model# -> prejde vsetky kroky a hlada chyby
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const [slug,w,h,m]=process.argv.slice(2),key=fs.readFileSync(process.env.STUDIO_PRACA+'/kluce/'+slug+'.key','utf8').trim();
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:+w,height:+h},isMobile:+w<800,hasTouch:+w<800});
const L=(...a)=>console.log(w+'/m'+m,...a);p.on('console',x=>['error','warning'].includes(x.type())&&!/GPU stall|swiftshader/i.test(x.text())&&L(x.type(),x.text().slice(0,200)));p.on('pageerror',e=>L('ERR',e.message));p.on('requestfailed',r=>L('REQ',r.url().slice(0,90)));
const ext=[];p.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1')&&!/^(data|blob):/.test(r.url()))ext.push(r.url().slice(0,80))});
await p.goto(`http://127.0.0.1:8123/index.html?k=${slug}#ukazka=${key}`);await p.waitForFunction(()=>document.querySelector('#loader').hidden,null,{timeout:100000});await p.waitForTimeout(800);
const shot=n=>p.screenshot({path:`${process.env.STUDIO_PRACA}/_u/mx-${w}-${m}-${n}.png`});
const js=f=>p.evaluate(f);const over=async n=>{const o=await js(()=>({s:document.documentElement.scrollWidth-innerWidth,h:document.querySelector('h1,h2')?.textContent}));if(o.s>0)L('PRETEKA',n,o.s)};
await js(`document.querySelector('#profile label:nth-of-type(${m})').click()`);await p.waitForTimeout(1500);
for(let k=1;k<=7;k++){
 const info=await js(()=>{const v=e=>e.getClientRects().length;const g=[...document.querySelectorAll('#product,#profile,#samples,#cover,#extras')].filter(v).map(g=>g.id+':'+g.children.length);const small=[...document.querySelectorAll('button,a,label,input')].filter(v).filter(e=>{const r=e.getBoundingClientRect();return r.height<24&&e.type!=='radio'&&e.type!=='checkbox'}).length;return {g,small,vstupy:[...document.querySelectorAll('input:not([type=radio]):not([type=checkbox]),textarea,select')].filter(v).map(e=>e.id||e.name).slice(0,14),btn:[...document.querySelectorAll('button')].filter(v).map(e=>e.textContent.trim()).filter(Boolean).slice(-4)}});
 L('krok',k,JSON.stringify(info));await over(k);await shot(k);
 const next=await js(()=>{const v=e=>e.getClientRects().length;const n=[...document.querySelectorAll('button')].filter(v).find(e=>/^(Pokračovať|Ďalej)/.test(e.textContent.trim()));if(n){n.click();return 1}return 0});if(!next)break;await p.waitForTimeout(700);}
if(ext.length)L('externé',[...new Set(ext)]);await b.close()})()
