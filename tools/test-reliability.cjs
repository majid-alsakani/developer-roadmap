const {test}=require("node:test"),assert=require("node:assert/strict"),C=require("../docs/assets/reliability-core.js");
test("request-based SLO: exact permitted failures and recent burn",()=>{
 const r=C.calculate(C.presets.incident);assert.equal(r.status,"within");assert.equal(r.availability,99.92);assert.equal(r.wholeBudget,1000);assert.equal(r.remaining,200);assert.equal(r.consumed,80);assert.equal(r.periodBurn,0.8);assert.equal(r.recentBurn,10);
 const over=C.calculate(C.presets.exhausted);assert.equal(over.status,"exceeded");assert.equal(over.remaining,-200);assert.equal(over.consumed,120);
});
test("exact threshold and fractional whole-request budget",()=>{
 const v={target:9990,total:1000,bad:1,recent:0,recentBad:0};assert.equal(C.calculate(v).status,"within");assert.equal(C.calculate(v).remaining,0);
 assert.equal(C.calculate({...v,bad:2}).status,"exceeded");
 const small=C.calculate({...v,total:999});assert.equal(small.wholeBudget,0);assert.equal(small.remaining,-1);assert.equal(small.status,"exceeded");
 assert.equal(C.calculate({...v,target:9999,total:1000000000,bad:100000}).status,"within");
 assert.equal(C.calculate({...v,target:9999,total:1000000000,bad:100001}).status,"exceeded");
});
test("zero eligible observations do not imply healthy availability",()=>{
 const r=C.calculate(C.presets.empty);assert.equal(r.status,"unknown");for(const k of ["availability","wholeBudget","remaining","consumed","periodBurn","recentBurn"])assert.equal(r[k],null);
 assert.equal(C.calculate({...C.presets.healthy,recent:0,recentBad:0}).recentBurn,null);
});
test("invalid data and inconsistent recent good or bad counts fail closed",()=>{
 const v=C.presets.healthy;for(const patch of [{target:10000},{total:-1},{total:1000000001},{total:"1000000"},{total:1.5},{total:NaN},{bad:1000001},{recent:1000001},{recentBad:501},{recentBad:10001},{recent:1000000,recentBad:499},{recent:0,recentBad:1}])assert.equal(C.calculate({...v,...patch}),null);
 assert.equal(C.calculate(null),null);
});
test("least privilege detects both missing and excess actions without duplicate counting",()=>{
 assert.deepEqual(C.assessPermission(["read","write"],["read","admin"]),{missing:["write"],excess:["admin"],exact:false});
 assert.deepEqual(C.assessPermission(["read"],["read","read"]),{missing:[],excess:[],exact:true});
 assert.deepEqual(C.assessPermission(["read"],[]),{missing:["read"],excess:[],exact:false});
 assert.equal(C.assessPermission(null,[]),null);assert.equal(C.assessPermission(["read"],[1]),null);
});
