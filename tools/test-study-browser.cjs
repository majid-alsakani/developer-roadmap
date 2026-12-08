/* Real-browser smoke test using installed Chrome and the DevTools protocol; no npm dependencies. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),os=require("node:os"),http=require("node:http");
const {spawn,execFileSync}=require("node:child_process");
const root=path.resolve(__dirname,"../docs"),profile=fs.mkdtempSync(path.join(os.tmpdir(),"roadmap-chrome-"));
const mime={".html":"text/html",".js":"text/javascript",".css":"text/css",".json":"application/json",".ico":"image/x-icon",".png":"image/png"};
const server=http.createServer((req,res)=>{try{const file=path.resolve(root,"."+new URL(req.url,"http://localhost").pathname);if(!file.startsWith(root+path.sep)||!fs.statSync(file).isFile()){res.writeHead(404).end();return;}res.writeHead(200,{"Content-Type":mime[path.extname(file)]||"application/octet-stream"});fs.createReadStream(file).pipe(res)}catch(_){res.writeHead(404).end()}});
const delay=ms=>new Promise(r=>setTimeout(r,ms));
async function until(fn,ms=15000){const end=Date.now()+ms;while(Date.now()<end){try{const v=await fn();if(v)return v}catch(_){}await delay(100)}throw Error("Timed out waiting for browser condition")}
async function main(){
 let chrome=process.env.CHROME_PATH;for(const n of ["google-chrome","chromium","chromium-browser"]){if(chrome)break;try{chrome=execFileSync("which",[n],{encoding:"utf8"}).trim()}catch(_){}}
 assert(chrome,"Chrome executable required");
 await new Promise(r=>server.listen(0,"127.0.0.1",r));
 const child=spawn(chrome,["--headless","--no-sandbox","--disable-dev-shm-usage","--no-first-run","--no-default-browser-check","--remote-debugging-port=0","--user-data-dir="+profile,"about:blank"],{stdio:"ignore"});
 let ws;
 try{
  const port=await until(()=>fs.readFileSync(path.join(profile,"DevToolsActivePort"),"utf8").split("\n")[0]);
  const target=await until(async()=>{const l=await (await fetch("http://127.0.0.1:"+port+"/json/list")).json();return l.find(x=>x.type==="page")});
  ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((resolve,reject)=>{ws.addEventListener("open",resolve,{once:true});ws.addEventListener("error",reject,{once:true})});
  let id=0;const pending=new Map();
  ws.addEventListener("message",e=>{const msg=JSON.parse(e.data);if(!msg.id)return;const r=pending.get(msg.id);if(!r)return;pending.delete(msg.id);msg.error?r.reject(Error(JSON.stringify(msg.error))):r.resolve(msg.result)});
  const call=(method,params={})=>new Promise((resolve,reject)=>{const request=++id;pending.set(request,{resolve,reject});ws.send(JSON.stringify({id:request,method,params}));setTimeout(()=>{if(pending.delete(request))reject(Error("CDP timeout "+method))},15000).unref()});
  const ev=async expression=>{const r=await call("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value};
  await call("Page.enable");await call("Runtime.enable");
  const base="http://127.0.0.1:"+server.address().port,url=base+"/study.html?r=frontend";
  await call("Page.navigate",{url});await until(()=>ev("document.getElementById('content').hidden===false"));
  assert.equal(await ev("document.getElementById('track').options.length"),10);
  await ev("document.getElementById('lang').click()");assert.equal(await ev("document.documentElement.lang"),"en");
  await ev("document.getElementById('theme').click()");assert.equal(await ev("document.documentElement.dataset.theme"),"light");
  await ev("localStorage.setItem('rm_progress_frontend',JSON.stringify({http:'done'}));localStorage.setItem('rm_quiz_frontend',JSON.stringify({http:{bestScore:100,updatedAt:new Date().toISOString()}}));localStorage.setItem('rm_study_attempts_frontend',JSON.stringify({http:{score:50,at:new Date(Date.now()-60000).toISOString()}}));window.dispatchEvent(new Event('storage'))");
  assert.match(await ev("document.querySelector('.review-row').textContent"),/50%/);
  await ev("document.getElementById('days').value='3';document.getElementById('minutes').value='30';document.getElementById('generate').click()");
  assert.equal(await ev("document.querySelectorAll('.day-card').length"),3);
  assert.equal(await ev("JSON.parse(localStorage.getItem('rm_study_v1')).frontend.sessions[0].tasks[0].id"),"http");
  const link=await ev("document.querySelector('.task-row a').href");assert(link.includes("topic=http"));
  await call("Page.navigate",{url:link});await until(()=>ev("document.getElementById('drawer').classList.contains('on')"));
  assert.match(await ev("document.getElementById('dTitle').textContent"),/HTTP/i);
  await ev("document.getElementById('quizStart').click()");
  await ev("document.querySelector('input[name=quizAnswer]').click();document.getElementById('quizCheck').click();document.getElementById('quizNext').click()");
  await ev("document.querySelector('input[name=quizAnswer]').click();document.getElementById('quizCheck').click();document.getElementById('quizNext').click()");
  await until(()=>ev("JSON.parse(localStorage.getItem('rm_study_attempts_frontend')).http.at>JSON.parse(localStorage.getItem('rm_study_v1')).frontend.createdAt"));
  await call("Page.navigate",{url});await until(()=>ev("document.querySelector('.task-row.done')!==null"));
  assert.match(await ev("document.querySelector('.task-row.done').textContent"),/Quiz attempted/);
  await call("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:1,mobile:true});await delay(300);assert(await ev("document.documentElement.scrollWidth<=innerWidth+1"),"Unexpected mobile overflow");
  await ev("document.getElementById('track').value='python';document.getElementById('track').dispatchEvent(new Event('change'))");await until(()=>ev("document.getElementById('content').hidden===false&&new URL(location.href).searchParams.get('r')==='python'"));
  assert.equal(await ev("document.querySelectorAll('.day-card').length"),0);
  await ev("document.getElementById('track').value='frontend';document.getElementById('track').dispatchEvent(new Event('change'))");await until(()=>ev("document.querySelectorAll('.day-card').length===3"));
  await call("Page.navigate",{url:base+"/index.html"});await until(()=>ev("document.querySelectorAll('#grid .hub-card-progress').length===10"));
  assert.equal(await ev("document.getElementById('curriculumPct').textContent"),"31.5%");
  assert.match(await ev("document.getElementById('curriculumTopics').textContent"),/129 \/ 410/);
  assert.match(await ev("document.getElementById('curriculumQuestions').textContent"),/258/);
  assert.match(await ev("document.getElementById('curriculumPython').textContent"),/19 \/ 19/);
  await call("Page.navigate",{url:base+"/roadmap.html?r=python"});await until(()=>ev("document.querySelectorAll('.node').length===19"));
  assert(await ev("document.getElementById('trackLab').href.endsWith('/python-lab.html')"));
  await call("Page.navigate",{url:base+"/python-lab.html"});await until(()=>ev("document.querySelectorAll('.py-card').length===3"));
  assert(await ev("document.documentElement.scrollWidth<=innerWidth+1"),"Python lab mobile overflow");
  assert(await ev("document.querySelector('a[download]').href.endsWith('/python_practice.py')"));
  assert(await ev("fetch('./labs/python/python_practice.py').then(r=>r.ok)"));
  assert(await ev("fetch('./labs/python/python_reference.py').then(r=>r.ok)"));
  console.log("V7 browser checks passed: curriculum coverage, Python roadmap, download links, mobile layout.");
  await call("Page.navigate",{url:base+"/index.html"});await until(()=>ev("document.getElementById('curriculumFrontend')?.textContent.includes('34 / 34')"));
  assert.match(await ev("document.getElementById('curriculumFullstack').textContent"),/17 \/ 17/);
  await call("Page.navigate",{url:base+"/roadmap.html?r=backend"});await until(()=>ev("document.querySelectorAll('.node').length===82"));
  assert(await ev("!document.getElementById('trackAcademy').hidden&&document.getElementById('trackAcademy').href.endsWith('academy.html#sql')"));
  await call("Page.navigate",{url:base+"/academy.html"});await until(()=>ev("document.querySelectorAll('#caseList article').length===3"));
  assert.equal(await ev("document.getElementById('avg').textContent"),"10");assert.equal(await ev("document.getElementById('peakResult').textContent"),"50");
  assert.equal(await ev("document.getElementById('instances').textContent"),"1");
  await ev("document.getElementById('catalog').click()");assert.equal(await ev("document.getElementById('peakResult').textContent"),"400");
  assert.equal(await ev("document.getElementById('instances').textContent"),"3");
  await ev("document.getElementById('requests').value='0';document.getElementById('requests').dispatchEvent(new Event('input'))");
  assert.equal(await ev("document.getElementById('instances').textContent"),"—");assert.match(await ev("document.getElementById('error').textContent"),/whole numbers/);
  await ev("document.getElementById('orders').click();document.getElementById('lang').click()");
  assert.equal(await ev("document.documentElement.dir"),"rtl");assert.match(await ev("document.getElementById('sqlTitle').textContent"),/المعاملات/);
  assert(await ev("document.documentElement.scrollWidth<=innerWidth+1"),"Academy mobile overflow");
  assert(await ev("fetch('./labs/sql/sql_practice.py').then(r=>r.ok)"));assert(await ev("fetch('./labs/sql/sql_reference.py').then(r=>r.ok)"));
  console.log("V8 browser checks passed: curriculum, capacity math, invalid input, bilingual RTL, downloads and mobile layout.");
  console.log("Study browser smoke passed: priority review, stable per-track plan, real quiz attempt, topic deep link, mobile width and persistence.");
 }finally{if(ws)ws.close();child.kill();await delay(300);}
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{server.close();try{fs.rmSync(profile,{recursive:true,force:true})}catch(_){}});
