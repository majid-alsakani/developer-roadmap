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
 const root=path.join(__dirname,"../docs"),d=JSON.parse(fs.readFileSync(path.join(root,"data/backend.json"),"utf8")),ids=new Set(d.groups.flatMap(g=>g.nodes.map(n=>n.id)));
 assert.equal(L.length,3);for(const l of L){assert(ids.has(l.topic));assert(l.name.length===2&&l.description.length===2&&l.concept.length===2&&l.limits.length===2&&l.question.length===2&&l.explanation.length===2);assert(l.options[l.answer]);assert.equal(l.presets.length,3);assert.equal(Object.keys(l.fields).length,3);for(const p of C.models[l.id].presets)assert(C.run(l.id,p));assert(C.run(l.id,C.models[l.id].defaults));}
 for(const p of ["ai-rag-agents","be-indexes","be-jwt","fe-browsers","fe-async","advanced-labs"]){assert(fs.existsSync(path.join(root,"learn",p+".html")));assert(fs.readFileSync(path.join(root,"learn.html"),"utf8").includes("./learn/"+p+".html"));}
});
test("invalid inputs do not yield results",()=>{assert.equal(C.run("unknown",{}),null);assert.equal(C.run("dns",{ttl:0,change:20,query:40}),null);assert.equal(C.run("dns",{ttl:60,change:20,query:"40"}),null);assert.equal(C.run("replay",{latest:31,retained:3,cursor:0}),null);assert.equal(C.run("version",{initial:10,a:1.5,b:2}),null);assert.equal(C.run("version",null),null);});
