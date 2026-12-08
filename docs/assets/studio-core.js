/* Deterministic synthetic teaching models. Not a real data pipeline, database or mobile runtime. */
(function(root){const factory=function createStudio(){
 const fixtures={
 clean:[["A01",1250,2,"USD"],["A02",300,3,"USD"],["A03",400,1,"EUR"],["A04",100,2,"USD"]],
 replay:[["A01",1250,2,"USD"],["A02",300,3,"USD"],["A01",1250,2,"USD"],["A03",400,1,"EUR"],["A04",100,2,"USD"]],
 quality:[["A01",1250,2,"USD"],["A02",300,3,"USD"],["A01",1250,2,"USD"],["A03",400,1,"EUR"],["A04",-100,2,"USD"],["A05",100,0,"USD"],["",200,1,"USD"],["A06",100,2,"USD"],["A02",800,1,"USD"]]
 };
 function pipeline(rows){
  if(!Array.isArray(rows)||rows.length>10000)return null;
  const seen=new Map(),totals={USD:0,EUR:0},results=[];let accepted=0,duplicates=0,rejected=0;
  for(const row of rows){
   let reason="accepted";const valid=Array.isArray(row)&&row.length===4;
   const [id,price,quantity,currency]=valid?row:[];
   if(!valid||typeof id!=="string"||!id.trim()||id!==id.trim()||id.length>32)reason="id";
   else if(!Number.isSafeInteger(price)||price<0||price>100000000)reason="price";
   else if(!Number.isSafeInteger(quantity)||quantity<1||quantity>10000)reason="quantity";
   else if(!["USD","EUR"].includes(currency))reason="currency";
   else if(seen.has(id)){const previous=seen.get(id);reason=previous[1]===price&&previous[2]===quantity&&previous[3]===currency?"duplicate":"conflict";}
   if(reason==="accepted"){
    const next=totals[currency]+price*quantity;if(!Number.isSafeInteger(next))reason="overflow";
    else {seen.set(id,row.slice());totals[currency]=next;accepted++;}
   }
   if(reason==="duplicate")duplicates++;else if(reason!=="accepted")rejected++;
   results.push({row:valid?row.slice():[],reason});
  }
  return {input:rows.length,accepted,duplicates,rejected,totals,results,gate:rows.length===0?"empty":rejected?"blocked":"ready"};
 }
 function newSync(){return {online:false,next:1,pending:[],applied:[],acknowledged:0,last:"start"}}
 function step(s,action){
  if(!s||!Array.isArray(s.pending)||!Array.isArray(s.applied))return null;
  if(action==="reset")return newSync();
  if(action==="network")return {...s,online:!s.online,last:s.online?"offline":"online"};
  if(action==="add"){
   if(s.next>1000)return {...s,last:"limit"};
   return {...s,pending:[...s.pending,s.next],next:s.next+1,last:"queued"};
  }
  if(action!=="sync"&&action!=="lose")return null;
  if(!s.online)return {...s,last:"offlineBlocked"};
  if(!s.pending.length)return {...s,last:"nothing"};
  const id=s.pending[0],already=s.applied.includes(id),applied=already?s.applied:[...s.applied,id];
  if(action==="lose")return {...s,applied,last:already?"replayedLost":"lost"};
  return {...s,applied,pending:s.pending.slice(1),acknowledged:s.acknowledged+1,last:already?"replayed":"confirmed"};
 }
 return {fixtures,pipeline,newSync,step};
};const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.RoadmapVisualCore=api;})(typeof globalThis==='object'?globalThis:this);
