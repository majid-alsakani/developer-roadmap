/* Request-based SLO estimates and synthetic least-privilege exercises. */
(function(root){const factory=function makeReliabilityCore(){
 const targets=[9900,9950,9990,9995,9999];
 const max=1000000000;
 const isCount=v=>Number.isSafeInteger(v)&&v>=0&&v<=max;
 function calculate(v){
  if(!v||!targets.includes(v.target)||!["total","bad","recent","recentBad"].every(k=>isCount(v[k])))return null;
  const {target,total,bad,recent,recentBad}=v;
  if(bad>total||recent>total||recentBad>recent||recentBad>bad||recent-recentBad>total-bad)return null;
  const allowed=10000-target,scaledBudget=total*allowed,wholeBudget=Math.floor(scaledBudget/10000);
  return {status:total===0?"unknown":bad*10000<=scaledBudget?"within":"exceeded",
   availability:total===0?null:(total-bad)*100/total,
   wholeBudget:total===0?null:wholeBudget,remaining:total===0?null:wholeBudget-bad,
   consumed:total===0?null:bad*10000*100/scaledBudget,
   periodBurn:total===0?null:bad*10000/scaledBudget,
   recentBurn:recent===0?null:recentBad*10000/(recent*allowed)};
 }
 const presets={healthy:{target:9990,total:1000000,bad:500,recent:10000,recentBad:5},incident:{target:9990,total:1000000,bad:800,recent:10000,recentBad:100},exhausted:{target:9990,total:1000000,bad:1200,recent:10000,recentBad:120},empty:{target:9990,total:0,bad:0,recent:0,recentBad:0}};
 function assessPermission(required,granted){
  if(!Array.isArray(required)||!Array.isArray(granted)||required.some(x=>typeof x!=="string")||granted.some(x=>typeof x!=="string"))return null;
  const need=new Set(required),have=new Set(granted);
  const missing=[...need].filter(x=>!have.has(x)),excess=[...have].filter(x=>!need.has(x));
  return {missing,excess,exact:!missing.length&&!excess.length};
 }
 return {targets,max,calculate,presets,assessPermission};
};const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.RoadmapReliabilityCore=api;})(typeof globalThis==='object'?globalThis:this);
