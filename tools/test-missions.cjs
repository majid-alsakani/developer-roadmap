const {test}=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),C=require("../docs/assets/mission-core.js");
const root=path.join(__dirname,"../docs/data"),read=p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8"));
test("all five missions link to actual topics; exactly one predefined patch passes each independent fixture set",()=>{
 assert.equal(C.missions.length,5);assert.equal(C.missions.reduce((s,m)=>s+m.cases.length,0),38);assert.equal(new Set(C.missions.map(m=>m.id)).size,5);
 for(const m of C.missions){const d=read(m.track+".json");assert(d.groups.some(g=>g.nodes.some(n=>n.id===m.topic)));assert.equal(m.variants.length,3);assert.equal(new Set(m.variants.map(v=>v.id)).size,3);const counts=m.variants.map(v=>C.run(m.id,v.id).passed);assert.equal(counts.filter(n=>n===m.cases.length).length,1);assert(counts.every(n=>n>=0&&n<=m.cases.length));assert(m.cases.every(c=>c.name.length===2&&c.name.every(Boolean)));}
});
test("expected outputs are independent; faulty variants fail known cases and results are reproducible",()=>{
 assert.equal(C.run("access","role").passed,4);assert.equal(C.run("access","owner").passed,7);assert.equal(C.run("access","scoped").passed,8);
 assert.equal(C.run("orders","strict").passed,8);assert.equal(C.run("delivery","gate").passed,7);assert.equal(C.run("sync","dedup").passed,7);assert.equal(C.run("slo","exact").passed,8);
 assert.equal(C.run("slo","rounded").results[2].pass,false);assert.equal(C.run("access","role").results[2].actual,true);
 const before=JSON.stringify(C.missions.map(m=>m.cases));for(const m of C.missions)for(const v of m.variants)assert.deepEqual(C.run(m.id,v.id),C.run(m.id,v.id));assert.equal(JSON.stringify(C.missions.map(m=>m.cases)),before);
 assert.equal(C.run("unknown","x"),null);assert.equal(C.run("access","unknown"),null);
});
test("correct candidates respect additional type, identity and arithmetic boundaries",()=>{
 const fn=(id,v)=>C.missions.find(m=>m.id===id).variants.find(x=>x.id===v).run;
 const access=fn("access","scoped");assert.equal(access({id:" ",tenant:"T",active:true,role:"admin"},{tenant:"T",owner:"a"}),false);assert.equal(access(null,null),false);
 const orders=fn("orders","strict");assert.equal(orders([{price:0,qty:1}]),0);assert.equal(orders([{price:10,qty:0}]),null);assert.equal(orders(null),null);
 const gate=fn("delivery","gate");assert.equal(gate({artifact:"a",reviewed:"a",approved:"true",checks:{unit:true,integration:true,security:true}}),false);
 const sync=fn("sync","dedup");assert.equal(sync([{id:"a",amount:1},{id:"a",amount:1},{id:"b",amount:2}]),3);assert.equal(sync([{id:"a",amount:1.5}]),null);
 const slo=fn("slo","exact");assert.equal(slo(1000000000,1000000),"within");assert.equal(slo(1000000000,1000001),"exceeded");assert.equal(slo("1000",1),"invalid");
 assert.equal(C.serialize(NaN),"NaN");assert.equal(C.serialize(Infinity),"Infinity");assert.equal(C.serialize(undefined),"undefined");assert.equal(C.serialize(null),"null");
});
