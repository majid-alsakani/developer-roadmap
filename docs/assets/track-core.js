/* Pure helpers shared by the roadmap renderer and regression tests. */
(function(root){const makeTrackCore=function makeTrackCore(){
 function status(v){return ["done","learning","skip"].includes(v)?v:"pending"}
 function stats(nodes,p){const count=s=>nodes.filter(n=>status(p[n.id])===s).length;const total=nodes.length,done=count("done");return {total,done,learning:count("learning"),skip:count("skip"),pending:count("pending"),pct:total?Math.round(100*done/total):0}}
 function normalize(s){return String(s??"").normalize("NFKD").toLowerCase().replace(/[\u064b-\u065f\u0670]/g,"").replace(/[أإآٱ]/g,"ا").replace(/ى/g,"ي").trim()}
 function matches(n,p,query,filter,quiz){return normalize(query).split(/\s+/).every(x=>normalize([n.en,n.ar,n.id].join(" ")).includes(x))&&(!filter||(filter==="quiz"?quiz:status(p[n.id])===filter))}
 function next(nodes,p){return nodes.find(n=>status(p[n.id])==="learning")||nodes.find(n=>n.type==="primary"&&status(p[n.id])==="pending")||nodes.find(n=>status(p[n.id])==="pending")||null}
 function pool(entries,results,limit=10){const by=new Map();for(const e of entries){if(!by.has(e.topicId))by.set(e.topicId,[]);by.get(e.topicId).push(e)}const ranked=[...by.entries()].sort((a,b)=>Number(Boolean(results[a[0]]?.passed))-Number(Boolean(results[b[0]]?.passed))||(Number(results[a[0]]?.bestScore)||0)-(Number(results[b[0]]?.bestScore)||0));const out=[];for(let round=0;out.length<limit;round++){let added=false;for(const [,qs] of ranked){if(qs[round]){out.push(qs[round]);added=true;if(out.length===limit)break}}if(!added)break}return out}
 function milestones(project,stored){const steps=project.milestones_en||[];const old=Array.isArray(stored)?stored:[];return steps.map((_,i)=>old[i]===true)}
 return {status,stats,normalize,matches,next,pool,milestones}
};const api=makeTrackCore();if(typeof module==='object'&&module.exports)module.exports=api;else root.RoadmapTrackCore=api;})(typeof globalThis==='object'?globalThis:this);
