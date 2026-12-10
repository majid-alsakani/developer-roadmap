const {test}=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),C=require("../docs/assets/workspace-core.js"),S=require("../docs/assets/study-core.js");
const root=path.join(__dirname,"../docs/data"),read=p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8")),catalog=read("roadmaps.json").roadmaps,now=Date.parse("2026-12-09T00:00:00Z");
function load(item,progress={},best={},latest={}){const nodes=C.validateRoad(item,read(item.slug+".json")),quiz=C.validateQuiz(read("quizzes/"+item.slug+".json"),nodes);assert(nodes);assert(quiz);assert.equal(Object.keys(quiz).length,item.quiz_topic_count);return C.snapshot(item,nodes,quiz,progress,best,latest,S,now)}
test("all 410 topics and 306 quiz topic IDs resolve; every graph relation references valid topics",()=>{
 const all=C.summarize(catalog.map(i=>load(i)));assert.equal(all.topics.length,410);assert.equal(all.progressTotal,410);assert.equal(all.pending,410);assert.equal(all.covered,306);assert.equal(all.scoreTotal,306);assert.equal(all.attempted,0);
 assert.equal(C.paths.length,6);assert.equal(C.projects.length,6);
 for(const p of C.paths){const nodes=C.graph(p,all.topics);assert.equal(nodes.length,6);assert(nodes.every(n=>n.trackName));assert.equal(new Set(p.nodes).size,6);assert(p.edges.every(([a,b])=>Number.isInteger(a)&&Number.isInteger(b)&&a>=0&&a<b&&b<6));assert(C.projects.some(x=>x.id===p.project));}
});
test("known topic IDs only, latest evidence outranks historical best, skipped topics excluded from priority",()=>{
 const i=catalog.find(x=>x.slug==="frontend"),s=load(i,{http:"done","html-basics":"learning",dns:"skip",obsolete:"done"},{http:{bestScore:100},dns:{bestScore:20}},{http:{score:50,at:"2026-12-08T00:00:00Z"}}),m=C.summarize([s]);
 assert.equal(m.done,1);assert.equal(m.learning,1);assert.equal(m.skipped,1);assert.equal(m.pending,31);assert.equal(m.attempted,2);assert.equal(m.passing,0);assert.deepEqual(m.priority.map(n=>n.id),["http"]);assert.equal(m.priority[0].review.source,"latest");assert.equal(m.priority[0].review.score,50);
});
test("missing and corrupt inputs do not become a falsely complete or zeroed denominator",()=>{
 const i=catalog.find(x=>x.slug==="frontend"),nodes=C.validateRoad(i,read("frontend.json")),q=C.validateQuiz(read("quizzes/frontend.json"),nodes);
 const missing=C.snapshot(i,nodes,null,null,{},null,S,now),m=C.summarize([missing,null]);assert.equal(m.topics.length,34);assert.equal(m.progressTotal,0);assert.equal(m.quizTotal,0);assert.equal(m.scoreTotal,0);assert.equal(m.priority.length,0);assert(m.topics.every(n=>n.status==="unknown"&&n.hasQuiz===null));
 const partial=C.summarize([C.snapshot(i,nodes,q,{},null,{},S,now)]);assert.equal(partial.covered,34);assert.equal(partial.scoreTotal,0);
 assert.equal(C.validateRoad(i,{slug:i.slug,groups:[]}),null);assert.equal(C.validateQuiz({topics:{unknown:{topic_id:"unknown",questions:[{}]}}},nodes),null);
});
test("bilingual topic filters and priority state are scoped to actual records",()=>{
 const i=catalog.find(x=>x.slug==="frontend"),m=C.summarize([load(i,{http:"done",dns:"skip"},{"http":{bestScore:60},"dns":{bestScore:20}},{})]);
 assert(C.filter(m.topics,"HTTP","frontend","done").some(x=>x.id==="http"));assert.equal(C.filter(m.topics,"","frontend","review").length,1);assert.equal(C.filter(m.topics,"","data","").length,0);
 assert(C.filter(m.topics,"","frontend","quiz").length===34);assert.equal(C.filter(m.topics,"","frontend","skip").length,1);
});
