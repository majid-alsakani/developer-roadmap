/* Pure learning-hub helpers; shared by the browser and Node tests. */
(function(root){
const makeCore = function makeCore(){
  const levels={professional:"advanced",frontend:"beginner",backend:"medium","ai-engineer":"advanced",python:"beginner",devops:"advanced",fullstack:"medium",mobile:"beginner",data:"medium",android:"beginner"};
  const categories={professional:["advanced"],frontend:["frontend"],backend:["backend"],"ai-engineer":["ai"],python:["backend"],devops:["devops"],fullstack:["frontend","backend"],mobile:["mobile"],data:["data"],android:["mobile"]};
  function count(i){return Math.max(0,Number(i.topic_count??i.nodes??0)||0)}
  function stages(i){return Math.max(0,Number(i.stage_count??i.groups??0)||0)}
  function progress(i,state){
    const vals=state&&typeof state==="object"&&!Array.isArray(state)?Object.values(state):[];
    const total=count(i),done=Math.min(total,vals.filter(v=>v==="done").length),learning=Math.min(total-done,vals.filter(v=>v==="learning").length),skipped=Math.min(total-done-learning,vals.filter(v=>v==="skip").length);
    return {total,done,learning,skipped,pct:total?Math.round(100*done/total):0};
  }
  function norm(s){return String(s??"").normalize("NFKD").toLowerCase().replace(/[\u064b-\u065f\u0670]/g,"").replace(/[أإآٱ]/g,"ا").replace(/ى/g,"ي").replace(/\s+/g," ").trim()}
  function match(i,query,category,level){
    const l=levels[i.slug]||"medium";
    const hay=norm([i.en,i.ar,i.desc_en,i.desc_ar,i.slug].join(" "));
    return norm(query).split(" ").every(w=>hay.includes(w))&&(!category||(categories[i.slug]||[]).includes(category))&&(!level||l===level);
  }
  function resume(candidates,activity){
    const active=candidates.filter(x=>x.p.done+x.p.learning+x.p.skipped>0);
    if(!active.length)return null;
    const latest=new Map();
    if(Array.isArray(activity))for(const a of activity){if(a&&typeof a.slug==="string"&&a.type==="progress"){const t=Date.parse(a.at);if(Number.isFinite(t))latest.set(a.slug,Math.max(latest.get(a.slug)||0,t));}}
    return [...active].sort((a,b)=>(latest.get(b.item.slug)||0)-(latest.get(a.item.slug)||0)||b.p.learning-a.p.learning||b.p.done-a.p.done)[0];
  }
  function recommend(goal,level){
    const valid=Object.keys(levels);
    if(!valid.includes(goal))return ["python"];
    if(level!=="beginner")return [goal];
    const foundations={"ai-engineer":"python",backend:"python",devops:"backend",fullstack:"frontend",data:"python",professional:"fullstack"};
    return foundations[goal]?[foundations[goal],goal]:[goal];
  }
  return {levels,categories,count,stages,progress,match,resume,recommend};
};
const api=makeCore();
if(typeof module==='object'&&module.exports)module.exports=api;else root.RoadmapHubCore=api;
})(typeof globalThis==='object'?globalThis:this);
