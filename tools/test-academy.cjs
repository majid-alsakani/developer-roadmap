const {test}=require("node:test"),assert=require("node:assert/strict"),C=require("../docs/assets/academy-core.js");
test("orders baseline, peak, effective capacity and N+1",()=>{
 const r=C.calculate(C.presets.orders);
 assert.equal(r.avgRps,10);assert.equal(r.peakRps,50);assert.equal(r.effectiveRps,70);assert.equal(r.instances,1);assert.equal(r.redundantInstances,2);assert.equal(r.writesPerDay,172800);
 assert.equal(r.dailyGiB,172800*2/1048576);assert.equal(r.retainedGiB,r.dailyGiB*30*2);
});
test("capacity rounding, headroom and no retained data for read-only workloads",()=>{
 const r=C.calculate({...C.presets.orders,requests:8640000,peak:2,capacity:100,utilization:50,writePercent:0});
 assert.equal(r.avgRps,100);assert.equal(r.peakRps,200);assert.equal(r.instances,4);assert.equal(r.redundantInstances,5);assert.equal(r.dailyGiB,0);assert.equal(r.retainedGiB,0);
 const r2=C.calculate({...C.presets.orders,requests:864001,peak:5,capacity:100,utilization:50});assert.equal(r2.instances,2);
});
test("invalid or out-of-range fields fail closed without misleading values",()=>{
 for(const bad of [0,-1,Infinity,NaN,1.25,"864000",100000001])assert.equal(C.calculate({...C.presets.orders,requests:bad}),null);
 for(const [k,v] of Object.entries({peak:0,capacity:0,utilization:0,writePercent:101,recordKiB:0,retention:0,copies:0}))assert.equal(C.calculate({...C.presets.orders,[k]:v}),null);
 assert.equal(C.calculate({}),null);
});
test("all presets fit the documented model",()=>{
 for(const preset of Object.values(C.presets)){const r=C.calculate(preset);assert(r);assert(r.instances>=1);assert(r.redundantInstances===r.instances+1);assert(r.retainedGiB>=0);assert(r.instances*r.effectiveRps>=r.peakRps);}
});
