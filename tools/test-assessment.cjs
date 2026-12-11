const {test}=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),C=require("../docs/assets/assessment-core.js");
const root=path.join(__dirname,"../docs/data"),read=p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8")),catalog=read("roadmaps.json").roadmaps;
const banks=catalog.map(i=>C.bank(i,read(i.slug+".json"),read("quizzes/"+i.slug+".json")));
test("actual bilingual banks match every catalog count and topic identity",()=>{
 assert(banks.every(Boolean));assert.equal(banks.reduce((n,b)=>n+b.covered,0),338);assert.equal(banks.reduce((n,b)=>n+b.questionCount,0),676);assert.equal(banks.reduce((n,b)=>n+b.total,0),410);
});
test("cross-track samples are balanced, reproducible, unique and preserve answer identity after shuffle",()=>{
 for(const seed of [0,1,42,12345,4294967295])for(const count of [10,20]){
 const s=C.select(banks,"all",count,seed);assert.deepEqual(s,C.select(banks,"all",count,seed));assert.equal(s.items.length,count);assert.equal(new Set(s.items.map(q=>q.slug+"/"+q.topic)).size,count);
 for(const b of banks)assert.equal(s.items.filter(q=>q.slug===b.slug).length,count/10);
 for(const q of s.items){const original=banks.find(b=>b.slug===q.slug).topics.find(t=>t.id===q.topic).questions.find(x=>q.key===q.slug+"/"+x.id);assert.equal(q.answer,original.answer[0]);assert.deepEqual(q.options.slice().sort((a,b)=>a.id.localeCompare(b.id)),original.options.slice().sort((a,b)=>a.id.localeCompare(b.id)));}
 }
 assert.notDeepEqual(C.select(banks,"all",20,1).items,C.select(banks,"all",20,2).items);
});
test("single-track samples respect eligible topic counts and diversify stages",()=>{
 const s=C.select(banks,"android",10,42);assert.equal(s.items.length,10);assert(s.items.every(q=>q.slug==="android"));assert.equal(new Set(s.items.map(q=>q.topic)).size,10);assert.equal(new Set(s.items.slice(0,4).map(q=>q.stage)).size,4);
 const large=C.select(banks,"android",20,42);assert.equal(large.items.length,20);assert.equal(new Set(large.items.map(q=>q.topic)).size,20);assert(large.items.every(q=>q.slug==="android"));assert.equal(C.select(banks,"all",5,42),null);assert.equal(C.select(banks,"unknown",5,42),null);assert.equal(C.select(banks,"all",10,-1),null);
});
test("sample score, answered accuracy, untested topics and invalid choices stay distinct",()=>{
 const s=C.select(banks,"all",10,42),a=Object.create(null);a[s.items[0].key]=s.items[0].answer;a[s.items[1].key]=s.items[1].options.find(o=>o.id!==s.items[1].answer).id;a[s.items[2].key]="unknown";a.other="a";
 const r=C.evaluate(s,a);assert.deepEqual(r.overall,{total:10,correct:1,incorrect:1,unanswered:8,answered:2,score:10,accuracy:50});
 assert.equal(r.tracks.reduce((n,b)=>n+b.curriculumTotal,0),410);assert.equal(r.tracks.reduce((n,b)=>n+b.total,0),10);assert.equal(r.tracks.reduce((n,b)=>n+b.covered,0),338);
 assert.equal(r.rows[2].selected,null);assert.equal(C.evaluate(s,{}).overall.accuracy,null);assert.equal(C.evaluate(s,{}).overall.unanswered,10);
 assert.equal(C.evaluate(s,Object.fromEntries(s.items.map(q=>[q.key,q.answer]))).overall.score,100);
});
test("malformed or mismatched banks are rejected instead of producing misleading counts",()=>{
 const i=catalog.find(x=>x.slug==="android"),d=read("android.json"),q=read("quizzes/android.json");
 assert.equal(C.bank({...i,quiz_question_count:999},d,q),null);assert.equal(C.bank({...i,topic_count:999},d,q),null);assert.equal(C.bank(i,d,{...q,roadmap_slug:"other"}),null);
 const bad=structuredClone(q);Object.values(bad.topics)[0].questions[0].answer=["not-an-option"];assert.equal(C.bank(i,d,bad),null);
 const dup=structuredClone(q);const qs=Object.values(dup.topics)[0].questions;qs[1].id=qs[0].id;assert.equal(C.bank(i,d,dup),null);
});
