const {test}=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),C=require("../docs/assets/knowledge-core.js"),L=require("../docs/assets/knowledge-lessons.js");
test("DNS cache: before expiry, at expiry, after change and before change",()=>{
 const a=C.run("dns",{ttl:60,change:20,query:40});assert.equal(a.answer,"A");assert.equal(a.origin,"B");assert.equal(a.hit,true);assert.equal(a.stale,true);assert.equal(a.remaining,20);
 const b=C.run("dns",{ttl:60,change:20,query:60});assert.equal(b.answer,"B");assert.equal(b.hit,false);assert.equal(b.stale,false);
 const c=C.run("dns",{ttl:30,change:90,query:50});assert.equal(c.answer,"A");assert.equal(c.hit,false);
 for(const ttl of [10,60,120])for(const change of [0,20,180])for(const query of [1,10,60,120,180]){const r=C.run("dns",{ttl,change,query});assert.equal(r.hit,query<ttl);assert.equal(r.origin,query>=change?"B":"A");assert.equal(r.answer,r.hit?"A":r.origin);assert.equal(r.stale,r.answer!==r.origin);}
});
test("event history recovery distinguishes gap, replay, caught up and invalid cursors",()=>{
 const gap=C.run("replay",{latest:7,retained:3,cursor:3});assert.equal(gap.status,"gap");assert.equal(gap.first,5);assert.equal(gap.missing,1);assert.deepEqual(gap.replayed,[]);
 assert.deepEqual(C.run("replay",{latest:7,retained:3,cursor:4}).replayed,[5,6,7]);assert.equal(C.run("replay",{latest:7,retained:3,cursor:7}).status,"caughtUp");assert.equal(C.run("replay",{latest:7,retained:3,cursor:8}).status,"invalidCursor");
 for(const latest of [1,7,30])for(const retained of [1,3,30])for(let cursor=0;cursor<=30;cursor++){const r=C.run("replay",{latest,retained,cursor});const first=Math.max(1,latest-retained+1);assert.equal(r.first,first);if(cursor>latest)assert.equal(r.status,"invalidCursor");else if(cursor<first-1){assert.equal(r.status,"gap");assert.equal(r.missing,first-cursor-1)}else if(cursor===latest)assert.equal(r.status,"caughtUp");else{assert.equal(r.status,"replay");assert.deepEqual(r.replayed,Array.from({length:latest-cursor},(_,i)=>cursor+i+1));}}
});
test("version guard rejects stale write and bounded retry preserves both deltas",()=>{
 const r=C.run("version",{initial:10,a:5,b:3});assert.equal(r.naive,13);assert.equal(r.guarded,15);assert.equal(r.retried,18);assert.equal(r.conflict,true);assert.equal(r.retryVersion,3);
 for(const initial of [0,10,100])for(const a of [-20,0,20])for(const b of [-20,0,20]){const x=C.run("version",{initial,a,b});assert.equal(x.retried,initial+a+b);assert.equal(x.naive,initial+b);assert.equal(x.delta,a);assert(x.conflict);}
});
test("all presets, bilingual fields, topic references and legacy lesson URLs resolve",()=>{
 const root=path.join(__dirname,"../docs");
 assert.equal(L.length,6);for(const l of L){const d=JSON.parse(fs.readFileSync(path.join(root,"data",(l.track||"backend")+".json"),"utf8"));assert(d.groups.flatMap(g=>g.nodes).some(n=>n.id===l.topic));assert(l.name.length===2&&l.description.length===2&&l.concept.length===2&&l.limits.length===2&&l.question.length===2&&l.explanation.length===2);assert(l.options[l.answer]);assert.equal(l.presets.length,3);assert.equal(Object.keys(l.fields).length,3);for(const p of C.models[l.id].presets)assert(C.run(l.id,p));assert(C.run(l.id,C.models[l.id].defaults));}
 for(const p of ["ai-rag-agents","be-indexes","be-jwt","fe-browsers","fe-async","advanced-labs"]){assert(fs.existsSync(path.join(root,"learn",p+".html")));assert(fs.readFileSync(path.join(root,"learn.html"),"utf8").includes("./learn/"+p+".html"));}
});
test("invalid inputs do not yield results",()=>{assert.equal(C.run("unknown",{}),null);assert.equal(C.run("dns",{ttl:0,change:20,query:40}),null);assert.equal(C.run("dns",{ttl:60,change:20,query:"40"}),null);assert.equal(C.run("replay",{latest:31,retained:3,cursor:0}),null);assert.equal(C.run("version",{initial:10,a:1.5,b:2}),null);assert.equal(C.run("version",null),null);});

test("canary decisions use exact count boundaries, insufficient data and unavailable rates",()=>{
 const run=(control,candidate,sample)=>C.run("canary",{control,candidate,sample});
 assert.deepEqual(run(10,40,1000),{baseline:1,rate:4,sample:1000,control:10,candidate:40,decision:"rollback"});
 assert.equal(run(10,20,1000).decision,"advance");assert.equal(run(10,21,1000).decision,"rollback");assert.equal(run(50,50,1000).decision,"advance");assert.equal(run(51,51,1000).decision,"rollback");assert.equal(run(0,499,499).decision,"hold");assert.equal(run(0,5,500).decision,"advance");assert.equal(run(0,6,500).decision,"rollback");assert.deepEqual(run(0,0,0),{baseline:null,rate:null,sample:0,control:0,candidate:0,decision:"hold"});
 for(const [a,b,n] of [[1,0,0],[0,501,500],[1001,0,2000],[-1,0,500],[0,0,10001],[0,1.5,500],["0",0,500]])assert.equal(run(a,b,n),null);
 for(const id of ["constructor","__proto__","toString"])assert.equal(C.run(id,{}),null);
 for(const n of [0,1,499,500,501,999,1000,10000])for(const a of [0,1,10,50,100,1000])for(const b of [0,1,10,50,100,1000]){const r=run(a,b,n);if(a>n||b>n){assert.equal(r,null);continue}assert.equal(r.decision,n<500?"hold":b/n>.05+1e-12||(b-a)/n>.01+1e-12?"rollback":"advance");if(n){assert(Math.abs(r.rate-b/n*100)<1e-10);}else assert.equal(r.rate,null);}
});

test("Android lifecycle model preserves zero, separates memory and durable storage, and rejects invalid events",()=>{for(const current of [0,12,100])for(const durable of [0,5,100])for(const event of [0,1,2]){const r=C.run("lifecycle",{current,durable,event});assert.equal(r.remember,null);assert.equal(r.viewModel,event===0?current:null);assert.equal(r.saved,event===2?null:current);assert.equal(r.persistent,durable);}for(const event of [-1,3,1.5,"1",null])assert.equal(C.run("lifecycle",{current:12,durable:5,event}),null);assert.equal(C.run("lifecycle",{current:101,durable:5,event:0}),null);});
test("frame budget uses nominal period, exact integer threshold, and bounded numeric inputs",()=>{for(const hz of [30,50,60,90,100,120,144])for(const main of [0,3,8,10,60])for(const render of [0,2,4,20,60]){const r=C.run("frame",{hz,main,render});assert.equal(r.period,1000/hz);assert.equal(r.total,main+render);assert.equal(r.within,(main+render)*hz<=1000);assert(Math.abs(r.margin-(1000/hz-main-render))<1e-10);}assert.equal(C.run("frame",{hz:100,main:8,render:2}).within,true);assert.equal(C.run("frame",{hz:100,main:8,render:3}).within,false);for(const hz of [0,29,145,60.5,"60"])assert.equal(C.run("frame",{hz,main:8,render:4}),null);assert.equal(C.run("frame",{hz:60,main:-1,render:4}),null);});
