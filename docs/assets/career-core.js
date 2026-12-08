/* Pure career metrics and portfolio data validation. */
(function(root){const makeCareerCore=function makeCareerCore(){
 const obj=v=>v&&typeof v==="object"&&!Array.isArray(v)?v:{};
 function metric(track,road,quiz,projects,labs,read){
  const nodes=road?.groups?.flatMap(g=>g.nodes||[])||[],q=obj(quiz?.topics),p=obj(read("rm_progress_"+track)),r=obj(read("rm_quiz_"+track)),m=obj(read("rm_project_milestones_"+track)),lr=obj(read("rm_lab_v1"));
  const ids=new Set(nodes.map(n=>n.id)),available=Object.entries(q).filter(([id,v])=>ids.has(id)&&Array.isArray(v?.questions)&&v.questions.length>0).map(([id])=>id);
  const projectRows=projects.map(pr=>{const a=Array.isArray(m[pr.id])?m[pr.id]:[],total=pr.milestones_en.length,done=pr.milestones_en.filter((_,i)=>a[i]===true).length;return {id:pr.id,total,done,complete:total>0&&done===total}});
  const labRows=labs.filter(l=>l.track===track).map(l=>({id:l.id,total:l.cases.length,best:Number.isInteger(lr[l.id]?.best)&&lr[l.id].best>=0&&lr[l.id].best<=l.cases.length?lr[l.id].best:0}));
  return {topics:road?{done:nodes.filter(n=>p[n.id]==="done").length,total:nodes.length}:null,quizzes:road&&quiz?{done:available.filter(id=>r[id]?.passed===true&&Number.isFinite(r[id]?.bestScore)&&r[id].bestScore>=70&&r[id].bestScore<=100).length,total:available.length}:null,projects:{done:projectRows.filter(p=>p.complete).length,total:projectRows.length},milestones:{done:projectRows.reduce((s,p)=>s+p.done,0),total:projectRows.reduce((s,p)=>s+p.total,0)},labs:{done:labRows.filter(l=>l.total>0&&l.best===l.total).length,total:labRows.length},projectRows,labRows};
 }
 function evidenceUrl(value){if(typeof value!=="string"||value.length>500)return null;const v=value.trim();if(!v)return "";try{const u=new URL(v);return u.protocol==="https:"&&!u.username&&!u.password&&!u.search&&!u.hash&&u.hostname.includes(".")&&!/\s/.test(v)?u.href:null}catch(_){return null}}
 function cleanEvidence(value){const x=obj(value);return {url:evidenceUrl(x.url)||"",summary:typeof x.summary==="string"?x.summary.slice(0,500):""}}
 function interviewDone(value,question){const a=Array.isArray(value)?value:[];return question.criteria_en.map((_,i)=>a[i]===true)}
 function next(m){if(!m.topics||!m.quizzes)return "unavailable";if(m.topics.done===0)return "roadmap";if(m.quizzes.done<m.quizzes.total)return "quiz";if(m.labs.done<m.labs.total)return "lab";if(m.projects.done<m.projects.total)return "project";if(m.topics.done<m.topics.total)return "roadmap";return "interview"}
 return {metric,evidenceUrl,cleanEvidence,interviewDone,next};
};const api=makeCareerCore();if(typeof module==='object'&&module.exports)module.exports=api;else root.RoadmapCareerCore=api;})(typeof globalThis==='object'?globalThis:this);
