const {test}=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),C=require("../docs/assets/atlas-core.js"),W=require("../docs/assets/workspace-core.js");
const root=path.join(__dirname,"../docs/data"),read=p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8")),index=read("roadmaps.json"),items=C.catalog(index);
const road=i=>read(i.slug+".json"),quiz=i=>read("quizzes/"+i.slug+".json"),tracks=items.map(i=>C.track(i,road(i),quiz(i),{})),s=C.snapshot(items,tracks);
test("V18 validates every curriculum stage and all real quiz banks",()=>{
 assert(items);assert(tracks.every(Boolean));assert.equal(s.nodes.length,410);assert.equal(s.expectedTopics,410);assert.equal(s.expectedStages,70);assert.equal(s.tracks.reduce((n,t)=>n+t.stages.length,0),70);assert.equal(s.summary.covered,306);assert.equal(s.summary.quizKnown,410);assert.equal(s.summary.questions,612);assert.equal(s.summary.pending,410);
 assert.equal(s.tracks.filter(t=>C.metrics(t.nodes).covered===t.nodes.length).length,8);assert.equal(C.filter(s,{slug:"professional",quiz:"covered"}).length,45);assert.equal(C.filter(s,{quiz:"missing"}).length,104);assert.equal(C.filter(s,{quiz:"unknown"}).length,0);
});
test("stage maps preserve every topic exactly once and search uses real bilingual metadata",()=>{
 const groups=C.groups(s,s.nodes);assert.equal(groups.length,70);assert.equal(groups.flatMap(g=>g.nodes).length,410);assert.equal(new Set(groups.flatMap(g=>g.nodes.map(n=>n.key))).size,410);
 assert(C.filter(s,{slug:"professional",query:"system design"}).some(n=>n.key==="professional/system-design"));assert(C.filter(s,{slug:"professional",query:"المبرمج المحترف"}).length===45);
 const subset=C.filter(s,{slug:"android",quiz:"missing"});assert.equal(C.groups(s,subset).flatMap(g=>g.nodes).length,51);
});
test("curated connections are symmetric, deduplicated and sourced only from workspace paths",()=>{
 const expected=new Set();for(const p of W.paths)for(const [a,b] of p.edges){const x=p.nodes[a],y=p.nodes[b];assert(s.lookup.has(x)&&s.lookup.has(y));expected.add([x,y].sort().join("|"));}
 assert.equal(s.edgeCount,expected.size);assert(s.edgeCount>0);
 for(const n of s.nodes){const r=C.related(s,n.key);assert.equal(r.node,n);for(const e of r.curated){assert(expected.has([n.key,e.node.key].sort().join("|")));assert(C.related(s,e.node.key).curated.some(x=>x.node.key===n.key));for(const p of e.paths)assert(W.paths.some(x=>x.id===p.id));}
 for(const peer of r.peers){assert.equal(peer.slug,n.slug);assert.equal(peer.stage,n.stage);assert.notEqual(peer.key,n.key);}}
 assert.equal(C.related(s,"missing/id"),null);
});
test("unknown quiz and progress data stay unknown; valid portions remain usable",()=>{
 const i=items.find(t=>t.slug==="professional"),r=road(i),q=quiz(i),bad=structuredClone(q);bad.topics[Object.keys(bad.topics)[0]].questions[0].answer=["invalid"];
 const v=C.track(i,r,bad,null),m=C.metrics(v.nodes);assert.equal(m.total,45);assert.equal(m.unknown,45);assert.equal(m.quizKnown,0);assert.equal(m.covered,0);assert(v.nodes.every(n=>n.questionCount===null));
 const progress={"system-design":"done","api-design":"learning","reading-code":"unexpected",obsolete:"done"},original=JSON.stringify(progress),mixed=C.track(i,r,q,progress),mm=C.metrics(mixed.nodes);assert.equal(mm.done,1);assert.equal(mm.learning,1);assert.equal(mm.unknown,1);assert.equal(mm.pending,42);assert.equal(mm.covered,45);assert.equal(JSON.stringify(progress),original);
 const partial=C.snapshot(items,tracks.map(t=>t.slug==="professional"?null:t));assert.deepEqual(partial.missing,["professional"]);assert.equal(partial.nodes.length,365);assert.equal(partial.expectedTopics,410);assert(partial.nodes.every(n=>n.slug!=="professional"));
 assert.equal(C.track(i,{...r,groups:r.groups.slice(1)},q,{}),null);assert.equal(C.catalog({roadmaps:items.slice(1)}),null);
});
