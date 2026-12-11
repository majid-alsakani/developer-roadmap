const {test}=require("node:test"),assert=require("node:assert/strict");
const C=require("../docs/assets/track-core.js");
const nodes=[{id:"a",en:"API",ar:"واجهات",type:"primary"},{id:"b",en:"Python",ar:"بايثون",type:"primary"}];
test("progress counts known topics only; skipped not done",()=>{assert.deepEqual(C.stats(nodes,{a:"done",b:"skip",ghost:"done"}),{total:2,done:1,learning:0,skip:1,pending:0,pct:50})});
test("topic filter and next topic",()=>{assert(C.matches(nodes[0],{},"واجهات","pending",false));assert(!C.matches(nodes[0],{},"","quiz",false));assert.equal(C.next(nodes,{a:"done",b:"learning"}).id,"b");assert.equal(C.next(nodes,{a:"done",b:"skip"}),null)});
test("quiz pool rotates topics and prioritizes weaker topics",()=>{const entries=[{topicId:"a",q:1},{topicId:"a",q:2},{topicId:"b",q:3}];assert.deepEqual(C.pool(entries,{},3).map(x=>x.q),[1,3,2]);assert.equal(C.pool(entries,{a:{passed:true,bestScore:100}},1)[0].q,3)});
test("project milestones accept only booleans within declared length",()=>{assert.deepEqual(C.milestones({milestones_en:["a","b"]},[true,"true",true]),[true,false])});
test("catalog and quiz manifest agree with real files",()=>{const fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"../docs/data"),read=p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8")),cat=read("roadmaps.json"),cov=read("quiz_coverage.json");let total=0,topics=0,questions=0;for(const track of cat.roadmaps){const d=read(track.slug+".json"),q=read("quizzes/"+track.slug+".json"),nodes=d.groups.flatMap(g=>g.nodes),ids=new Set(nodes.map(n=>n.id));assert.equal(ids.size,nodes.length);assert.equal(nodes.length,track.topic_count);const questionIds=new Set();let n=0,m=0;for(const [id,entry] of Object.entries(q.topics)){assert(ids.has(id));assert.equal(entry.topic_id,id);assert(entry.questions.length>=2);n++;for(const question of entry.questions){assert(!questionIds.has(question.id));questionIds.add(question.id);for(const k of ["question_en","question_ar","explanation_en","explanation_ar"])assert(question[k]);assert.equal(question.answer.length,1);assert(question.options.some(o=>o.id===question.answer[0]));assert(question.options.every(o=>o.en&&o.ar));m++}}assert.equal(n,track.quiz_topic_count);assert.equal(m,track.quiz_question_count);total+=nodes.length;topics+=n;questions+=m;}assert.equal(total,cat.stats.topic_count);assert.equal(topics,cat.stats.quiz_topic_count);assert.equal(questions,cat.stats.quiz_question_count);assert.equal(topics,cov.totals.quiz_topic_count);assert.equal(questions,cov.totals.quiz_question_count);});

test("V11 fully covered curricula and manifest match topic-level assessments",()=>{
 const fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"../docs/data"),read=p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8")),catalog=read("roadmaps.json"),manifest=read("quiz_coverage.json");
 assert.deepEqual([catalog.stats.quiz_topic_count,catalog.stats.quiz_question_count,catalog.stats.quiz_coverage_percent],[338,676,82.4]);
 for(const [slug,count] of [["ai-engineer",26],["python",19],["frontend",34],["fullstack",17],["data",18],["mobile",15]]){
  const road=read(slug+".json"),quiz=read("quizzes/"+slug+".json"),nodes=road.groups.flatMap(g=>g.nodes);
  assert.equal(nodes.length,count);assert.equal(Object.keys(quiz.topics).length,count);
  for(const n of nodes){assert(n.note_en.includes("Practice:"));assert(n.note_ar.includes("تطبيق:"));assert(n.resources.length>0);assert(n.resources.every(r=>typeof r.title==="string"&&new URL(r.url).protocol==="https:"));assert(quiz.topics[n.id].questions.length>=2);
   for(const q of quiz.topics[n.id].questions){assert.equal(q.options.length,3);assert.equal(new Set(q.options.map(o=>o.id)).size,3);assert(q.explanation_en&&q.explanation_ar);}
  }
  assert.equal(catalog.roadmaps.find(x=>x.slug===slug).quiz_coverage_percent,100);assert.equal(manifest.roadmaps.find(x=>x.slug===slug).coverage_percent,100);
 }
});

test("Backend practice preserves partial coverage and valid topic IDs",()=>{
 const fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"../docs/data");
 const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8")),d=read("backend.json"),q=read("quizzes/backend.json"),cat=read("roadmaps.json").roadmaps.find(r=>r.slug==="backend");
 const nodes=new Map(d.groups.flatMap(g=>g.nodes).map(n=>[n.id,n]));
 assert.equal(nodes.size,82);assert.equal(Object.keys(q.topics).length,82);assert.equal(cat.quiz_coverage_percent,100);
 for(const [id,entry] of Object.entries(q.topics)){const n=nodes.get(id);assert(n?.note_en?.includes("Practice:"));assert(n.note_ar.includes("تطبيق:"));assert(n.resources.length);assert.equal(entry.questions.length,2);}
});

test("V9 operations and professional assessments match real content and stable topic IDs",()=>{
 const fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"../docs/data"),read=p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8")),catalog=read("roadmaps.json"),manifest=read("quiz_coverage.json");
 for(const [slug,total,covered,added] of [["devops",86,49,14],["professional",45,45,10],["backend",82,82,6]]){
  const d=read(slug+".json"),q=read("quizzes/"+slug+".json"),nodes=new Map(d.groups.flatMap(g=>g.nodes).map(n=>[n.id,n]));
  assert.equal(nodes.size,total);assert.equal(Object.keys(q.topics).length,covered);let addedTopics=0;
  for(const [id,entry] of Object.entries(q.topics)){assert(nodes.has(id));if(!entry.questions.some(x=>x.id.startsWith("v9-")))continue;addedTopics++;const n=nodes.get(id);
   assert(n.note_en.includes("Practice:"));assert(n.note_ar.includes("تطبيق:"));assert(n.resources.length);assert(n.resources.every(r=>r.title&&new URL(r.url).protocol==="https:"));assert.equal(entry.questions.length,2);
   for(const question of entry.questions){assert.equal(question.options.length,3);assert.equal(new Set(question.options.map(o=>o.en)).size,3);assert.equal(new Set(question.options.map(o=>o.ar)).size,3);}
  }assert.equal(addedTopics,added);const pct=Math.round(1000*covered/total)/10;
  assert.equal(catalog.roadmaps.find(r=>r.slug===slug).quiz_coverage_percent,pct);assert.equal(manifest.roadmaps.find(r=>r.slug===slug).coverage_percent,pct);
 }
});

test("V10 Android practice extends six stable topics without claiming full coverage",()=>{
 const fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"../docs/data"),read=p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8")),d=read("android.json"),q=read("quizzes/android.json"),cat=read("roadmaps.json").roadmaps.find(r=>r.slug==="android");
 const nodes=new Map(d.groups.flatMap(g=>g.nodes).map(n=>[n.id,n]));assert.equal(nodes.size,68);assert.equal(Object.keys(q.topics).length,33);assert.equal(cat.quiz_coverage_percent,48.5);
 const added=Object.entries(q.topics).filter(([id,e])=>e.questions.some(x=>x.id.startsWith("v10-")));assert.equal(added.length,6);
 for(const [id,e] of added){const n=nodes.get(id);assert(n.note_en.includes("Practice:")&&n.note_ar.includes("تطبيق:"));assert(n.resources.length);assert.equal(e.questions.length,2);}
});

test("V11 professional topics extend eight stable IDs with bilingual practice",()=>{
 const fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"../docs/data"),read=p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8")),d=read("professional.json"),q=read("quizzes/professional.json"),cat=read("roadmaps.json").roadmaps.find(r=>r.slug==="professional");
 const nodes=new Map(d.groups.flatMap(g=>g.nodes).map(n=>[n.id,n]));assert.equal(nodes.size,45);assert.equal(Object.keys(q.topics).length,45);assert.equal(cat.quiz_coverage_percent,100);
 const added=Object.entries(q.topics).filter(([id,e])=>e.questions.some(x=>x.id.startsWith("v11-")));assert.equal(added.length,8);
 for(const [id,e] of added){const n=nodes.get(id);assert(n.note_en.includes("Practice:")&&n.note_ar.includes("تطبيق:"));assert(n.resources.length);assert.equal(e.questions.length,2);}
});

test("V12 backend topics extend twelve stable IDs with bilingual practice",()=>{
 const fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"../docs/data"),read=p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8")),d=read("backend.json"),q=read("quizzes/backend.json");
 const nodes=new Map(d.groups.flatMap(g=>g.nodes).map(n=>[n.id,n]));
 const added=Object.entries(q.topics).filter(([id,e])=>e.questions.some(x=>x.id.startsWith("v12-")));assert.equal(added.length,12);
 for(const [id,e] of added){const n=nodes.get(id);assert(n.note_en.includes("Practice:")&&n.note_ar.includes("تطبيق:"));assert(n.resources.length);assert.equal(e.questions.length,2);}
});

test("V13 eight DevOps topics have bilingual practice and valid assessments",()=>{
 const fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"../docs/data"),read=p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8")),d=read("devops.json"),q=read("quizzes/devops.json");
 const nodes=new Map(d.groups.flatMap(g=>g.nodes).map(n=>[n.id,n])),added=Object.entries(q.topics).filter(([id,e])=>e.questions.some(x=>x.id.startsWith("v13-")));assert.equal(added.length,8);
 for(const [id,e] of added){const n=nodes.get(id);assert(n.note_en.includes("Practice:")&&n.note_ar.includes("تطبيق:"));assert(n.resources.length);assert.equal(e.questions.length,2);for(const qq of e.questions){assert.equal(qq.options.length,3);assert.equal(new Set(qq.options.map(o=>o.en)).size,3);assert.equal(new Set(qq.options.map(o=>o.ar)).size,3);assert(qq.question_en&&qq.question_ar&&qq.explanation_en&&qq.explanation_ar);}}
});

test("V14 eight Android topics have bilingual practice and valid assessments",()=>{
 const fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"../docs/data"),read=p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8")),d=read("android.json"),q=read("quizzes/android.json");
 const nodes=new Map(d.groups.flatMap(g=>g.nodes).map(n=>[n.id,n])),added=Object.entries(q.topics).filter(([id,e])=>e.questions.some(x=>x.id.startsWith("v14-")));assert.equal(added.length,8);
 for(const [id,e] of added){const n=nodes.get(id);assert(n.note_en.includes("Practice:")&&n.note_ar.includes("تطبيق:"));assert(n.resources.length);assert.equal(e.questions.length,2);}
});

test("V15 professional portfolio and collaboration topics have bilingual practice and valid assessments",()=>{
 const fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"../docs/data"),read=p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8")),d=read("professional.json"),q=read("quizzes/professional.json");
 const nodes=new Map(d.groups.flatMap(g=>g.nodes).map(n=>[n.id,n])),added=Object.entries(q.topics).filter(([id,e])=>e.questions.some(x=>x.id.startsWith("v15-")));assert.equal(added.length,8);
 for(const [id,e] of added){const n=nodes.get(id);assert(n.note_en.includes("Practice:")&&n.note_ar.includes("تطبيق:"));assert(n.resources.length);assert.equal(e.questions.length,2);}
});

test("V16 backend networking and API lessons have twelve new bilingual topic assessments",()=>{
 const fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"../docs/data"),read=p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8")),d=read("backend.json"),q=read("quizzes/backend.json");
 const nodes=new Map(d.groups.flatMap(g=>g.nodes).map(n=>[n.id,n])),added=Object.entries(q.topics).filter(([id,e])=>e.questions.some(x=>x.id.startsWith("v16-")));assert.equal(added.length,12);
 for(const [id,e] of added){const n=nodes.get(id);assert(n.note_en.includes("Practice:")&&n.note_ar.includes("تطبيق:"));assert(n.resources.length);assert.equal(e.questions.length,2);}
});

test("V17 DevOps release and infrastructure topics have eight new bilingual assessments",()=>{const fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"../docs/data"),read=p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8")),d=read("devops.json"),q=read("quizzes/devops.json"),nodes=new Map(d.groups.flatMap(g=>g.nodes).map(n=>[n.id,n])),added=Object.entries(q.topics).filter(([id,e])=>e.questions.some(x=>x.id.startsWith("v17-")));assert.equal(added.length,8);for(const [id,e] of added){const n=nodes.get(id);assert(n.note_en.includes("Practice:")&&n.note_ar.includes("تطبيق:"));assert(n.resources.length);assert.equal(e.questions.length,2);}});

test("V18 professional track completes all 45 topics with sixteen new bilingual assessments",()=>{const fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"../docs/data"),read=p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8")),d=read("professional.json"),q=read("quizzes/professional.json"),nodes=new Map(d.groups.flatMap(g=>g.nodes).map(n=>[n.id,n])),added=Object.entries(q.topics).filter(([id,e])=>e.questions.some(x=>x.id.startsWith("v18-")));assert.equal(added.length,16);assert.equal(Object.keys(q.topics).length,nodes.size);for(const [id,e] of added){const n=nodes.get(id);assert(n.note_en.includes("Practice:")&&n.note_ar.includes("تطبيق:"));assert(n.resources.length);assert.equal(e.questions.length,2);}});

test("V19 completes backend assessments for all 82 topics, including 34 new bilingual practices",()=>{const fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"../docs/data"),read=p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8")),d=read("backend.json"),q=read("quizzes/backend.json"),nodes=new Map(d.groups.flatMap(g=>g.nodes).map(n=>[n.id,n])),added=Object.entries(q.topics).filter(([id,e])=>e.questions.some(x=>x.id.startsWith("v19-")));assert.equal(added.length,34);assert.equal(Object.keys(q.topics).length,nodes.size);for(const [id,e] of added){const n=nodes.get(id);assert(n.note_en.includes("Practice:")&&n.note_ar.includes("تطبيق:"));assert(n.resources.length);assert.equal(e.questions.length,2);for(const q of e.questions){assert.equal(q.options.length,3);assert.equal(new Set(q.options.map(o=>o.en)).size,3);assert.equal(new Set(q.options.map(o=>o.ar)).size,3);assert(q.options.some(o=>o.id===q.answer[0]));}}});

test("V20 adds 16 DevOps topics with distinct bilingual questions and practical notes",()=>{const fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"../docs/data"),read=p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8")),d=read("devops.json"),q=read("quizzes/devops.json"),nodes=new Map(d.groups.flatMap(g=>g.nodes).map(n=>[n.id,n])),added=Object.entries(q.topics).filter(([id,e])=>e.questions.some(x=>x.id.startsWith("v20-")));assert.equal(added.length,16);for(const [id,e] of added){const n=nodes.get(id);assert(n.note_en.includes("Practice:")&&n.note_ar.includes("تطبيق:"));assert(n.resources.some(r=>r.url.startsWith("https://")));assert.equal(e.questions.length,2);for(const x of e.questions){assert.equal(new Set(x.options.map(o=>o.en)).size,3);assert.equal(new Set(x.options.map(o=>o.ar)).size,3);assert(x.options.some(o=>o.id===x.answer[0]));}}});

test("V21 adds sixteen Android topics with distinct bilingual questions and practical references",()=>{const fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"../docs/data"),read=p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8")),d=read("android.json"),q=read("quizzes/android.json"),nodes=new Map(d.groups.flatMap(g=>g.nodes).map(n=>[n.id,n])),added=Object.entries(q.topics).filter(([id,e])=>e.questions.some(x=>x.id.startsWith("v21-")));assert.equal(added.length,16);for(const [id,e] of added){const n=nodes.get(id);assert(n.note_en.includes("Practice:")&&n.note_ar.includes("تطبيق:"));assert(n.resources.some(r=>r.url.startsWith("https://")));assert.equal(e.questions.length,2);for(const x of e.questions){assert.equal(new Set(x.options.map(o=>o.en)).size,3);assert.equal(new Set(x.options.map(o=>o.ar)).size,3);assert(x.options.some(o=>o.id===x.answer[0]));}}});
