/* Explainable adaptive study planning: no AI service, no invented mastery scores. */
(function(root){const makeStudyCore=function makeStudyCore(){
 const obj=v=>v&&typeof v==="object"&&!Array.isArray(v)?v:{};
 const dayMs=86400000,minutesAllowed=[15,30,45,60],daysAllowed=[3,5,7],cost={learn:15,review:10,lab:25};
 function dateKey(d=new Date()){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")}
 function validDay(s){if(typeof s!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const t=Date.parse(s+"T00:00:00Z");return Number.isFinite(t)&&new Date(t).toISOString().slice(0,10)===s}
 function addDays(s,n){return new Date(Date.parse(s+"T00:00:00Z")+n*dayMs).toISOString().slice(0,10)}
 function score(v){return typeof v==="number"&&Number.isFinite(v)&&v>=0&&v<=100?v:null}
 function iso(v){return typeof v==="string"&&Number.isFinite(Date.parse(v))?Date.parse(v):null}
 function quizEvidence(bestRecords,localAttempts){const best=obj(bestRecords),local=obj(localAttempts),out=Object.create(null);for(const id of new Set([...Object.keys(best),...Object.keys(local)])){const b=score(best[id]?.bestScore),s=score(local[id]?.score),at=iso(local[id]?.at);out[id]={bestScore:b,latestScore:s!==null&&at!==null?s:null,updatedAt:s!==null&&at!==null?local[id].at:null};}return out;}
 function quizState(r,now){
  const best=score(r?.bestScore),latest=score(r?.latestScore);
  const s=latest??best,at=iso(r?.updatedAt);
  if(s===null)return {kind:"untested",score:null,due:false,source:"none"};
  const source=latest!==null?"latest":"best";
  if(s<70)return {kind:"weak",score:s,due:true,source};
  const interval=s===100?7:3;
  const due=at===null||at+interval*dayMs<=now;
  return {kind:due?"due":"fresh",score:s,due,source};
 }
 function candidates(road,quiz,progress,results,labs,labState,now){
  const nodes=road.groups.flatMap((g,stage)=>g.nodes.map(n=>({...n,stage}))),q=obj(quiz.topics),p=obj(progress),r=obj(results),l=obj(labState),out=[];
  for(const [i,n] of nodes.entries()){
   if(p[n.id]==="skip")continue;
   const has=Array.isArray(q[n.id]?.questions)&&q[n.id].questions.length>0,state=has?quizState(r[n.id],now):null;
   const push=(kind,reason,rank)=>out.push({id:n.id,kind,reason,rank,order:i,minutes:cost[kind],ar:n.ar,en:n.en,hasQuiz:has,score:state?.score??null,source:state?.source||"none"});
   if(has&&state.kind==="weak")push("review","weak",0);
   else if(has&&state.kind==="due")push("review","due",1);
   else if(p[n.id]==="done"&&has&&state.kind==="untested")push("review","untested",3);
   else if(p[n.id]!=="done")push("learn",p[n.id]==="learning"?"continue":n.type==="primary"?"core":"extra",p[n.id]==="learning"?2:n.type==="primary"?5:n.type==="secondary"?7:8);
  }
  for(const [i,lab] of labs.entries()){if(lab.track!==road.slug||l[lab.id]?.best===lab.cases.length)continue;out.push({id:lab.id,kind:"lab",reason:"practice",rank:nodes.some(n=>p[n.id]==="done"||p[n.id]==="learning")?4:6,order:i,minutes:cost.lab,ar:lab.ar,en:lab.en,score:null,source:"none"})}
  return out.sort((a,b)=>a.rank-b.rank||a.order-b.order);
 }
 function settings(v){return {days:daysAllowed.includes(v?.days)?v.days:5,minutes:minutesAllowed.includes(v?.minutes)?v.minutes:30}}
 function generate(list,config,start,createdAt){
  if(!validDay(start)||iso(createdAt)===null)throw Error("invalid date");
  const {days,minutes}=settings(config),remaining=list.slice(),sessions=[];
  for(let i=0;i<days;i++){const tasks=[];let used=0;while(true){const n=remaining.findIndex(t=>cost[t.kind]&&cost[t.kind]+used<=minutes);if(n<0)break;const t=remaining.splice(n,1)[0];tasks.push({kind:t.kind,id:t.id,reason:t.reason,minutes:cost[t.kind]});used+=cost[t.kind]}sessions.push({date:addDays(start,Math.floor(i*7/days)),tasks});}
  return {version:1,start,createdAt,days,minutes,sessions};
 }
 function validate(plan,road,quiz,labs){
  if(plan?.version!==1||!validDay(plan.start)||iso(plan.createdAt)===null||!daysAllowed.includes(plan.days)||!minutesAllowed.includes(plan.minutes)||!Array.isArray(plan.sessions)||plan.sessions.length!==plan.days)return null;
  const ids=new Set(road.groups.flatMap(g=>g.nodes.map(n=>n.id))),q=obj(quiz.topics),labIds=new Set(labs.filter(l=>l.track===road.slug).map(l=>l.id)),seen=new Set();
  for(const [i,s] of plan.sessions.entries()){if(s?.date!==addDays(plan.start,Math.floor(i*7/plan.days))||!Array.isArray(s.tasks)||s.tasks.length>6)return null;let sum=0;for(const t of s.tasks){if(!t||!Object.hasOwn(cost,t.kind)||t.minutes!==cost[t.kind]||typeof t.id!=="string"||seen.has(t.kind+":"+t.id))return null;if(t.kind==="lab"?!labIds.has(t.id):!ids.has(t.id))return null;if(t.kind==="review"&&(!Array.isArray(q[t.id]?.questions)||!q[t.id].questions.length))return null;seen.add(t.kind+":"+t.id);sum+=t.minutes;}if(sum>plan.minutes)return null}
  return plan;
 }
 function completed(task,plan,progress,results,labState,labs){
  const p=obj(progress),r=obj(results),l=obj(labState),created=iso(plan.createdAt);
  if(task.kind==="learn")return p[task.id]==="done";
  if(task.kind==="review"){const at=iso(r[task.id]?.updatedAt);return created!==null&&at!==null&&at>=created&&score(r[task.id]?.latestScore)!==null}
  if(task.kind==="lab"){const lab=labs.find(x=>x.id===task.id);return Boolean(lab&&l[task.id]?.best===lab.cases.length)}
  return false;
 }
 return {dateKey,validDay,addDays,quizEvidence,quizState,candidates,settings,generate,validate,completed};
};const api=makeStudyCore();if(typeof module==='object'&&module.exports)module.exports=api;else root.RoadmapStudyCore=api;})(typeof globalThis==='object'?globalThis:this);
