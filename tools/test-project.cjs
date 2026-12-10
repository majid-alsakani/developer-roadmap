const {test}=require("node:test"),assert=require("node:assert/strict"),C=require("../docs/assets/project-core.js"),A=require("../docs/assets/architecture-core.js"),M=require("../docs/assets/mission-core.js");
const solutions={orders:{access:"scoped",orders:"strict",delivery:"gate"},events:{sync:"dedup",slo:"exact",delivery:"gate"}};
test("both training briefs use six evidence gates and their feasible reference design passes",()=>{
 for(const p of C.projects){const r=C.evaluate(p.id,"resilient",solutions[p.id]);assert.equal(r.total,6);assert.equal(r.passed,6);assert.equal(r.decision,"accepted");assert.equal(r.fixturePassed, r.fixtureTotal);assert.equal(r.fixtureTotal,p.id==="orders"?23:22);assert.equal(r.normal.completed,r.input.traffic);assert.equal(r.outage.completed,r.input.traffic);assert.equal(r.normal.backlog,0);assert.equal(r.outage.backlog,0);assert(r.normal.costMonth<=p.budget);assert.deepEqual(r.normal,A.model(r.input));assert.deepEqual(r.outage,A.model({...r.input,appFailure:true}));}
});
test("lower cost alone does not satisfy capacity; excess capacity does not satisfy budget",()=>{
 for(const p of C.projects){const lean=C.evaluate(p.id,"lean",solutions[p.id]),large=C.evaluate(p.id,"large",solutions[p.id]);assert.equal(lean.gates.find(g=>g.id==="normal").pass,false);assert.equal(lean.gates.find(g=>g.id==="outage").pass,false);assert.equal(lean.gates.find(g=>g.id==="budget").pass,true);assert.equal(lean.passed,4);assert.equal(large.passed,5);assert.equal(large.gates.find(g=>g.id==="budget").pass,false);assert.equal(large.decision,"revise");}
});
test("every architecture and policy combination is evaluated independently with no aggregate-score bypass",()=>{
 let examined=0,accepted=0;
 for(const p of C.projects){for(const profile of p.profiles)for(const x of C.mission(p.missions[0]).variants)for(const y of C.mission(p.missions[1]).variants)for(const z of C.mission(p.missions[2]).variants){
 const choices=Object.fromEntries(p.missions.map((id,i)=>[id,[x,y,z][i].id])),r=C.evaluate(p.id,profile.id,choices);
 assert.equal(r.passed,r.gates.filter(g=>g.pass).length);assert.equal(r.decision,r.gates.every(g=>g.pass)?"accepted":"revise");assert.equal(r.fixtureTotal,r.gates.slice(3).reduce((n,g)=>n+g.cases.length,0));for(const id of p.missions){const original=M.run(id,choices[id]),g=r.gates.find(g=>g.id===id);assert.equal(g.actual.passed,original.passed);assert.equal(g.pass,original.passed===original.total);assert.equal(g.cases.length,original.total);}
 assert.deepEqual(r,C.evaluate(p.id,profile.id,choices));examined++;if(r.decision==="accepted")accepted++;
 }}
 assert.equal(examined,162);assert.equal(accepted,2);
});
test("invalid project, topology, missing or mismatched choices cannot produce a report",()=>{
 for(const [id,profile,choices] of [["missing","resilient",solutions.orders],["orders","missing",solutions.orders],["orders","resilient",null],["orders","resilient",{}],["orders","resilient",{...solutions.orders,access:"unknown"}],["orders","resilient",{...solutions.orders,extra:"x"}],["events","resilient",solutions.orders]])assert.equal(C.evaluate(id,profile,choices),null);
});
test("reports are bounded educational evidence with chosen candidates and failed expected/actual cases",()=>{
 const r=C.evaluate("orders","lean",{access:"role",orders:"skip",delivery:"build"});assert.equal(r.passed,1);assert.equal(r.decision,"revise");assert.equal(r.gates.find(g=>g.id==="access").cases.filter(c=>!c.pass).length,4);assert(r.scope.includes("not a deployed integrated service"));assert.doesNotThrow(()=>JSON.stringify(r));assert.equal(r.normal.completed,360);assert.equal(r.outage.completed,340);assert.equal(r.normal.backlog,2400);
});
