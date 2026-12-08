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
  const url="http://127.0.0.1:"+server.address().port+"/lab.html";
  await call("Page.navigate",{url});await until(()=>ev("document.querySelectorAll('.lab-link').length===8"));
  assert.equal(await ev("document.documentElement.lang"),"ar");
  await ev("document.getElementById('lang').click()");assert.equal(await ev("document.documentElement.lang"),"en");
  await ev("document.getElementById('theme').click()");assert.equal(await ev("document.documentElement.dataset.theme"),"light");
  const run=code=>ev("(()=>{const e=document.getElementById('code');e.value="+JSON.stringify(code)+";e.dispatchEvent(new Event('input'));document.getElementById('run').click();return true})()");
  const done=()=>until(()=>ev("!document.getElementById('run').disabled"),10000);
  await run("function solve(orders){let total=0;for(const o of orders){if(!Number.isSafeInteger(o.priceCents)||!Number.isSafeInteger(o.quantity)||o.priceCents<0||o.quantity<0)return null;const x=o.priceCents*o.quantity;if(!Number.isSafeInteger(x)||!Number.isSafeInteger(total+x))return null;total+=x}return total}");await done();
  assert.equal(await ev("document.getElementById('score').textContent"),"6 / 6");assert.equal(await ev("document.getElementById('completed').textContent"),"1 / 8");
  await run("function solve(){while(true){}}");await done();assert.match(await ev("document.getElementById('status').textContent"),/timed out/i);
  await run("function solve(){return typeof document}");await done();assert.equal(await ev("document.getElementById('score').textContent"),"0 / 6");
  await ev("document.querySelector('[data-lab=access]').click()");assert.equal(await ev("new URL(location.href).searchParams.get('lab')"),"access");
  await ev("document.querySelector('[data-lab=orders]').click()");assert.match(await ev("document.getElementById('code').value"),/typeof document/);
  await call("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:1,mobile:true});await delay(300);
  assert(await ev("document.documentElement.scrollWidth<=innerWidth+1"),"Unexpected mobile horizontal scroll");
  await call("Page.navigate",{url});await until(()=>ev("document.querySelectorAll('.lab-link').length===8"));assert.equal(await ev("document.getElementById('completed').textContent"),"1 / 8");assert.equal(await ev("document.documentElement.lang"),"en");
  console.log("Browser smoke passed: real worker execution, 6 cases, timeout, language/theme, drafts, navigation, mobile width and persistence.");
 }finally{if(ws)ws.close();child.kill();await delay(300);}
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{server.close();try{fs.rmSync(profile,{recursive:true,force:true})}catch(_){}});
