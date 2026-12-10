const {test}=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),C=require("../docs/assets/portfolio-core.js"),L=require("../docs/assets/lab-catalog.js"),M=require("../docs/assets/mission-core.js");
const docs=path.join(__dirname,"../docs"),read=p=>JSON.parse(fs.readFileSync(path.join(docs,"data",p),"utf8")),catalog=read("roadmaps.json").roadmaps,ed=read("education.json");
const state={"rm_project_milestones_frontend":{"fe-dashboard":[true,true,false,false,true]},"rm_career_v1":{frontend:{evidence:{"fe-dashboard":{url:"https://github.com/example/demo",summary:"Synthetic review evidence"},"fe-offline-app":{url:"https://github.com/example/omitted",summary:"OMITTED_SENTINEL"}}},interviews:{private:"INTERVIEW_SENTINEL"}},"rm_lab_v1":{orders:{best:6,attempts:2,code:"CODE_SENTINEL"}},"rm_missions_v1":{version:1,records:{access:"scoped"}}};
const snap=s=>C.snapshot(catalog,ed,k=>Object.hasOwn(s,k)?s[k]:{},L,M);
const p={version:1,name:"Example developer",headline:"Engineering",bio:"Sample",selected:["project:frontend/fe-dashboard","lab:orders","mission:access","unknown"]};
test("real project, coding lab and mission definitions match source identities",()=>{
 const s=snap({});assert(s);assert.equal(s.items.length,33);assert.equal(s.items.filter(x=>x.kind==="project").length,20);assert.equal(s.items.filter(x=>x.available).length,0);assert.equal(s.warnings.length,0);assert.equal(new Set(s.items.map(x=>x.key)).size,33);
});
test("source records are read-only; known evidence counts, excluded code and unselected links",()=>{
 const before=JSON.stringify(state),s=snap(state),r=C.report(s,p,"en");assert.equal(s.items.filter(x=>x.available).length,4);assert.deepEqual(r.items.map(x=>x.done),[2,6,8]);assert.deepEqual(r.items.map(x=>x.total),[4,6,8]);assert.deepEqual(r.items.map(x=>x.source),["self-reported","stored-local-result","stored-candidate-recomputed"]);
 assert.equal(r.items[0].url,"https://github.com/example/demo");assert.equal(JSON.stringify(state),before);for(const sentinel of ["CODE_SENTINEL","OMITTED_SENTINEL","INTERVIEW_SENTINEL","example/omitted"])assert(!JSON.stringify(r).includes(sentinel));
 assert.equal(C.report(s,{...p,selected:[]},"en").items.length,0);
});
test("invalid or unavailable local evidence is never fabricated",()=>{
 const s=snap({...state,rm_career_v1:null,rm_lab_v1:{orders:{best:99,attempts:2}},rm_missions_v1:{version:1,records:{access:"unknown"}},"rm_project_milestones_frontend":null});assert(s.warnings.includes("rm_career_v1"));assert(s.warnings.includes("rm_lab_v1"));assert(s.warnings.includes("rm_missions_v1"));assert(s.warnings.includes("rm_project_milestones_frontend"));assert.equal(C.report(s,p,"en").items.length,0);
 const partial=snap({...state,"rm_project_milestones_frontend":null});const row=C.report(partial,p,"en").items[0];assert.equal(row.done,null);assert.equal(row.summary,"Synthetic review evidence");
});
test("bounded draft and safe URLs; standalone markup escapes all user text and has no scripts or external assets",()=>{
 for(const url of ["javascript:alert(1)","http://github.com/x","https://user:pass@github.com/x","https://github.com/x?q=secret","https://github.com/x#private","https://localhost/x","https://127.0.0.1/x","https://example.internal/x","https://github.com:444/x"])assert.equal(C.safeURL(url),"");
 assert.equal(C.safeURL("https://github.com/example/demo"),"https://github.com/example/demo");
 assert.equal(C.draft({version:9}),null);assert.equal(C.draft({...p,selected:[null]}),null);assert.equal(C.draft({...p,name:"a".repeat(150)}).name.length,100);
 const r=C.report(snap(state),{...p,name:"<script>alert(1)</script>",bio:'<img src=x onerror="alert(1)">'},"ar"),h=C.html(r);assert(h.includes('lang="ar" dir="rtl"'));assert(h.includes("&lt;script&gt;"));assert(h.includes("&lt;img"));assert(!h.includes("<script>"));assert(!h.includes("<img "));assert(h.includes("Content-Security-Policy"));assert(h.includes('rel="noopener noreferrer"'));assert(!h.includes("CODE_SENTINEL"));
});
test("shared tool directory is installed on 18 primary pages and every destination exists",()=>{
 const pages=["index","roadmap","learn","games","study","workspace","lab","missions","assessment","academy","studio","reliability","architecture","career","portfolio","project","atlas","python-lab"];for(const p of pages){const h=fs.readFileSync(path.join(docs,p+".html"),"utf8");assert(h.includes("./assets/platform-nav.js"),p);assert(h.includes("./assets/platform-nav.css"),p);}
 const js=fs.readFileSync(path.join(docs,"assets/platform-nav.js"),"utf8");const links=[...js.matchAll(/\["([a-z-]+\.html)",/g)].map(x=>x[1]);assert.equal(links.length,17);assert.equal(new Set(links).size,17);for(const link of links)assert(fs.existsSync(path.join(docs,link)),link);
});
