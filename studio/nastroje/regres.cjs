const {chromium}=require('playwright'),fs=require('fs');const [port,out,k]=process.argv.slice(2);(async()=>{
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1000,height:700}});
p.on('console',m=>m.type()=='error'&&console.log(port,m.text().slice(0,200)));p.on('pageerror',e=>console.log(port,'ERR',e.message));
await p.goto(`http://127.0.0.1:${port}/index.html?k=${k}`);await p.waitForFunction(()=>!document.querySelector('#loader')||getComputedStyle(document.querySelector('#loader')).visibility=='hidden'||document.querySelector('#loader').hidden,null,{timeout:100000});await p.waitForTimeout(2500);
await p.screenshot({path:out+'-0.png'});
for(const [i,s] of [['1','#next'],['2','#profile label:nth-of-type(3)'],['3','#cover label:nth-of-type(2)']]){const l=p.locator(s).first();if(await l.count()&&await l.isVisible()){await l.click();await p.waitForTimeout(2500);}else console.log(port,'nie je',s);await p.screenshot({path:out+'-'+i+'.png'});}
await b.close();})()
