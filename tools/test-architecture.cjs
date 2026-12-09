const {test}=require("node:test"),assert=require("node:assert/strict"),C=require("../docs/assets/architecture-core.js");
const close=(a,b)=>assert(Math.abs(a-b)<1e-7*Math.max(1,Math.abs(b)),a+" != "+b);
test("catalog preset: cached reads reduce origin demand, all traffic completes",()=>{
 const r=C.model(C.presets.catalog);assert.equal(r.admitted,600);close(r.cacheHits,432);close(r.dbUsed,168);close(r.completed,600);close(r.blocked,0);assert.equal(r.state,"balanced");close(r.costMonth,518.4);
});
test("orders preset: queued admission differs from write completion and backlog grows",()=>{
 const r=C.model(C.presets.orders);close(r.queued,200);close(r.dbWrites,160);close(r.completed,360);close(r.backlogRate,40);close(r.backlog,2400);assert.equal(r.state,"constrained");assert.deepEqual(r.issues,["workers"]);close(r.costMonth,561.6);
 const scaled=C.model({...C.presets.orders,workers:3});close(scaled.completed,400);close(scaled.backlog,0);close(scaled.costMonth,597.6);assert.equal(scaled.state,"balanced");
});
test("cache outage and app failure expose different constraints without reducing provisioned costs",()=>{
 const p=C.presets.catalog,b=C.model(p),r=C.model({...p,cacheFailure:true});
 close(r.cacheHits,0);close(r.dbReads,220);close(r.dbWrites,0);close(r.blocked,380);close(r.costHour,b.costHour);assert(r.issues.includes("db")&&r.issues.includes("cacheDown"));
 const f=C.model({...p,apps:1,appFailure:true});assert.equal(f.activeApps,0);assert.equal(f.appLoad,null);assert.equal(f.completed,0);assert.equal(f.blocked,600);assert(f.issues.includes("app"));
});
test("read-first database bounds and synchronous writes have no queued backlog",()=>{
 const r=C.model({...C.presets.orders,queue:false,dbRps:100});close(r.dbReads,80);close(r.dbWrites,20);close(r.writeBlocked,180);close(r.backlog,0);assert(r.issues.includes("db"));assert(!r.issues.includes("workers"));
 const q=C.model({...C.presets.orders,workers:10,dbRps:100});close(q.dbWrites,20);close(q.backlog,10800);close(q.blocked,0);assert(q.issues.includes("db"));
});
test("idle and invalid inputs are not reported as measured healthy",()=>{
 const idle=C.model({...C.presets.orders,traffic:0});assert.equal(idle.state,"idle");assert.equal(idle.completed,0);assert.equal(idle.backlog,0);assert(idle.costMonth>0);
 for(const v of [null,{...C.presets.orders,traffic:-1},{...C.presets.orders,readPct:101},{...C.presets.orders,apps:0},{...C.presets.orders,dbRps:"300"},{...C.presets.orders,windowSec:1.5},{...C.presets.orders,cache:1}])assert.equal(C.model(v),null);
});
test("bounded parameter sweep conserves offered traffic and never exceeds service capacity",()=>{
 for(const p of Object.values(C.presets))for(const traffic of [0,1,400,100000])for(const readPct of [0,27,100])for(const cache of [false,true])for(const queue of [false,true])for(const appFailure of [false,true])for(const cacheFailure of [false,true]){
  const v={...p,traffic,readPct,cache,queue,appFailure,cacheFailure},r=C.model(v);
  close(r.completed+r.blocked+r.backlogRate,traffic);close(r.admitted+r.appBlocked,traffic);close(r.backlog,r.backlogRate*v.windowSec);assert(r.admitted<=r.appCapacity+1e-8);assert(r.dbUsed<=v.dbRps+1e-8);assert(r.dbWrites<=r.writes+1e-8);assert(r.completed>=0&&r.blocked>=0&&r.backlogRate>=0);
  if(!cache||cacheFailure)close(r.cacheHits,0);if(!queue)close(r.backlog,0);
 }
});
