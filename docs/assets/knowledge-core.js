/* Deterministic, bounded concept experiments; no live network or database. */
(function(root){const factory=function makeKnowledge(){
 const int=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
 const models={
 dns:{fields:{ttl:[10,120],change:[0,180],query:[1,180]},defaults:{ttl:60,change:20,query:40},presets:[{ttl:60,change:20,query:40},{ttl:60,change:20,query:60},{ttl:30,change:90,query:50}]},
 replay:{fields:{latest:[1,30],retained:[1,30],cursor:[0,30]},defaults:{latest:7,retained:3,cursor:3},presets:[{latest:7,retained:3,cursor:3},{latest:7,retained:3,cursor:4},{latest:7,retained:3,cursor:7}]},
 canary:{fields:{control:[0,1000],candidate:[0,1000],sample:[0,10000]},defaults:{control:10,candidate:40,sample:1000},presets:[{control:10,candidate:40,sample:1000},{control:10,candidate:12,sample:1000},{control:10,candidate:12,sample:50}]},
 lifecycle:{fields:{current:[0,100],durable:[0,100],event:[0,2]},defaults:{current:12,durable:5,event:0},presets:[{current:12,durable:5,event:0},{current:12,durable:5,event:1},{current:12,durable:5,event:2}]},
 frame:{fields:{hz:[30,144],main:[0,60],render:[0,60]},defaults:{hz:60,main:8,render:4},presets:[{hz:60,main:8,render:4},{hz:120,main:8,render:4},{hz:120,main:3,render:4}]},
 version:{fields:{initial:[0,100],a:[-20,20],b:[-20,20]},defaults:{initial:10,a:5,b:3},presets:[{initial:10,a:5,b:3},{initial:20,a:-4,b:7},{initial:10,a:8,b:-2}]}
 };
 function validate(id,v){const m=Object.hasOwn(models,id)?models[id]:null;if(!m||!v)return null;const clean={};for(const [k,[lo,hi]] of Object.entries(m.fields)){if(!int(v[k],lo,hi))return null;clean[k]=v[k]}return clean;}
 function dns(v){const {ttl,change,query}=v; // Prime at t=0 before any change, one later query only.
  const origin=query>=change?"B":"A",hit=query<ttl,answer=hit?"A":origin;
  return {answer,origin,hit,stale:answer!==origin,expiry:ttl,remaining:hit?ttl-query:ttl,query,change,events:[{time:0,kind:"prime"},{time:change,kind:"change"},{time:ttl,kind:"expire"},{time:query,kind:"query"}].sort((a,b)=>a.time-b.time)};
 }
 function replay(v){const {latest,retained,cursor}=v,first=Math.max(1,latest-retained+1),events=Array.from({length:latest},(_,i)=>({id:i+1,retained:i+1>=first,seen:i+1<=cursor}));const status=cursor>latest?"invalidCursor":cursor<first-1?"gap":cursor===latest?"caughtUp":"replay";return {first,latest,cursor,status,events,replayed:status==="replay"?events.filter(e=>e.id>cursor&&e.retained).map(e=>e.id):[],missing:status==="gap"?first-cursor-1:0};}
 function version(v){const {initial,a,b}=v,first=initial+a,naive=initial+b,expected=first+b;return {initial,a,b,first,naive,expected,guarded:first,retried:expected,conflict:true,delta:expected-naive,versionBefore:1,versionAfter:2,retryVersion:3};}
 function canary(v){const {control,candidate,sample}=v; if(control>sample||candidate>sample)return null;const baseline=sample?control/sample*100:null,rate=sample?candidate/sample*100:null;const decision=sample<500?"hold":(candidate-control)*100>sample||candidate*100>sample*5?"rollback":"advance";return {baseline,rate,sample,control,candidate,decision};}
 function lifecycle(v){const {current,durable,event}=v;return {current,durable,event,remember:null,viewModel:event===0?current:null,saved:event===2?null:current,persistent:durable};}
 function frame(v){const {hz,main,render}=v,period=1000/hz,total=main+render;return {hz,main,render,period,total,margin:period-total,within:total*hz<=1000};}
 function run(id,input){const v=validate(id,input);if(!v)return null;return id==="dns"?dns(v):id==="replay"?replay(v):id==="canary"?canary(v):id==="lifecycle"?lifecycle(v):id==="frame"?frame(v):version(v)}
 return {models,validate,run};
};const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.RoadmapKnowledgeCore=api;})(typeof globalThis==='object'?globalThis:this);
