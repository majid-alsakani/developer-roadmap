const {test}=require("node:test"),assert=require("node:assert/strict"),C=require("../docs/assets/studio-core.js");
test("clean and replayed batches conserve counts and currency-specific integer totals",()=>{
 for(const [key,duplicates] of [["clean",0],["replay",1]]){const r=C.pipeline(C.fixtures[key]);assert.equal(r.accepted,4);assert.equal(r.duplicates,duplicates);assert.equal(r.rejected,0);assert.equal(r.gate,"ready");assert.deepEqual(r.totals,{USD:3600,EUR:400});assert.equal(r.accepted+r.duplicates+r.rejected,r.input);}
});
test("quality gate blocks invalid and conflicting records without inflating accepted totals",()=>{
 const r=C.pipeline(C.fixtures.quality);assert.deepEqual([r.input,r.accepted,r.duplicates,r.rejected],[9,4,1,4]);assert.deepEqual(r.totals,{USD:3600,EUR:400});assert.equal(r.gate,"blocked");assert.deepEqual(r.results.map(x=>x.reason),["accepted","accepted","duplicate","accepted","price","quantity","id","accepted","conflict"]);
});
test("invalid types, unsafe quantities and unsupported currency are rejected",()=>{
 const r=C.pipeline([["x","100",1,"USD"],["x",100,0,"USD"],["x",100,1,"GBP"],["x",100,1,"USD"],["x",100,1,"USD"],["x",100,2,"USD"],null]);
 assert.deepEqual([r.accepted,r.duplicates,r.rejected],[1,1,5]);assert.deepEqual(r.totals,{USD:100,EUR:0});assert.equal(r.gate,"blocked");assert.equal(C.pipeline([]).gate,"empty");assert.equal(C.pipeline(null),null);
});
test("offline queue has no server effect until reconnect, lost ack leaves stable operation pending",()=>{
 const initial=C.newSync(),queued=C.step(initial,"add");assert.deepEqual(initial.pending,[]);assert.deepEqual(queued.pending,[1]);assert.equal(C.step(queued,"sync").last,"offlineBlocked");assert.equal(queued.applied.length,0);
 const online=C.step(queued,"network"),lost=C.step(online,"lose");assert.deepEqual(lost.applied,[1]);assert.deepEqual(lost.pending,[1]);assert.equal(lost.acknowledged,0);
 const retryLost=C.step(lost,"lose");assert.equal(retryLost.last,"replayedLost");assert.deepEqual(retryLost.applied,[1]);
 const confirmed=C.step(retryLost,"sync");assert.equal(confirmed.last,"replayed");assert.deepEqual(confirmed.applied,[1]);assert.deepEqual(confirmed.pending,[]);assert.equal(confirmed.acknowledged,1);assert.equal(C.step(confirmed,"sync").last,"nothing");
});
test("distinct operations are acknowledged in queue order and reset clears state",()=>{
 let s=C.newSync();for(const a of ["add","add","network","lose","sync","sync"])s=C.step(s,a);
 assert.deepEqual(s.applied,[1,2]);assert.deepEqual(s.pending,[]);assert.equal(s.acknowledged,2);assert.equal(s.next,3);assert.deepEqual(C.step(s,"reset"),C.newSync());assert.equal(C.step(s,"invalid"),null);
});
test("maximum operation bound and reconnect do not auto-acknowledge",()=>{
 let s=C.newSync();for(let i=0;i<1001;i++)s=C.step(s,"add");assert.equal(s.pending.length,1000);assert.equal(s.last,"limit");s=C.step(s,"network");assert.equal(s.applied.length,0);assert.equal(s.acknowledged,0);
});
