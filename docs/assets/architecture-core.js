/* Idealized steady-rate teaching model, not a benchmark, pricing quote or production simulator. */
(function(root){const factory=function createArchitecture(){
 const limits={traffic:[0,100000],readPct:[0,100],apps:[1,40],appRps:[1,5000],dbRps:[1,100000],hitPct:[0,100],workers:[1,40],workerRps:[1,5000],windowSec:[1,3600]};
 const switches=["cache","queue","appFailure","cacheFailure"];
 const prices={app:0.08,db:0.30,cache:0.10,queue:0.04,worker:0.05};
 const presets={
  catalog:{traffic:600,readPct:90,apps:4,appRps:200,dbRps:220,hitPct:80,workers:2,workerRps:60,windowSec:60,cache:true,queue:false,appFailure:false,cacheFailure:false},
  orders:{traffic:400,readPct:50,apps:3,appRps:180,dbRps:300,hitPct:60,workers:2,workerRps:80,windowSec:60,cache:true,queue:true,appFailure:false,cacheFailure:false},
  events:{traffic:900,readPct:10,apps:5,appRps:220,dbRps:650,hitPct:50,workers:4,workerRps:120,windowSec:60,cache:false,queue:true,appFailure:false,cacheFailure:false}
 };
 function validate(input){const v={};for(const [k,[lo,hi]] of Object.entries(limits)){const n=input?.[k];if(!Number.isInteger(n)||n<lo||n>hi)return null;v[k]=n;}for(const k of switches){if(typeof input?.[k]!=="boolean")return null;v[k]=input[k];}return v;}
 function model(input){
  const v=validate(input);if(!v)return null;
  const activeApps=v.apps-(v.appFailure?1:0),appCapacity=activeApps*v.appRps,admitted=Math.min(v.traffic,appCapacity),appBlocked=v.traffic-admitted;
  const reads=admitted*v.readPct/100,writes=admitted-reads,hitRate=v.cache&&!v.cacheFailure?v.hitPct/100:0,cacheHits=reads*hitRate,dbReadDemand=reads-cacheHits;
  const dbReads=Math.min(dbReadDemand,v.dbRps),readBlocked=Math.max(0,dbReadDemand-dbReads),dbRemaining=Math.max(0,v.dbRps-dbReads);
  const workerCapacity=v.workers*v.workerRps;
  const dbWrites=Math.min(writes,dbRemaining,v.queue?workerCapacity:Infinity);
  const dbDemand=dbReadDemand+(v.queue?Math.min(writes,workerCapacity):writes);
  const queued=v.queue?writes:0,backlogRate=v.queue?Math.max(0,writes-dbWrites):0,writeBlocked=v.queue?0:Math.max(0,writes-dbWrites);
  const completed=cacheHits+dbReads+dbWrites,blocked=appBlocked+readBlocked+writeBlocked,backlog=backlogRate*v.windowSec;
  const dbUsed=dbReads+dbWrites,appLoad=appCapacity?admitted/appCapacity:null;
  const costHour=v.apps*prices.app+prices.db+(v.cache?prices.cache:0)+(v.queue?prices.queue+v.workers*prices.worker:0);
  const issues=[];if(appBlocked>1e-8)issues.push("app");if(readBlocked+writeBlocked>1e-8||v.queue&&writes>dbRemaining+1e-8&&dbRemaining<workerCapacity)issues.push("db");if(v.queue&&writes>workerCapacity+1e-8)issues.push("workers");
  if(v.cache&&v.cacheFailure)issues.push("cacheDown");
  return {activeApps,appCapacity,admitted,appBlocked,reads,writes,cacheHits,dbReadDemand,dbReads,readBlocked,dbRemaining,workerCapacity,dbWrites,dbDemand,queued,backlogRate,writeBlocked,completed,blocked,backlog,dbUsed,appLoad,dbLoad:dbUsed/v.dbRps,costHour,costMonth:costHour*720,issues,state:v.traffic===0?"idle":blocked>1e-8||backlogRate>1e-8?"constrained":"balanced"};
 }
 return {limits,switches,prices,presets,validate,model};
};const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.RoadmapArchitectureCore=api;})(typeof globalThis==='object'?globalThis:this);
