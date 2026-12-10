/* Combines existing capacity and policy fixtures; does not deploy or run an integrated service. */
(function(root){const factory=function createSimulator(A,M){
 const projects=[
 {id:"orders",title:["منصة إدارة الطلبات","Order management platform"],brief:["صمّم خدمة تستقبل 400 طلب في الثانية مع عزل الحسابات وسلامة إجماليات الطلبات. يجب أن تستمر السعة النموذجية عند فقد خادم تطبيق واحد دون تجاوز ميزانية افتراضية.","Design a service handling 400 requests/s with tenant isolation and correct order totals. Modeled capacity must survive one app-instance loss within an illustrative budget."],budget:700,missions:["access","orders","delivery"],profiles:[{id:"lean",label:["بنية منخفضة التكلفة","Lean topology"],changes:{apps:3,workers:2}},{id:"resilient",label:["بنية متوازنة","Balanced topology"],changes:{apps:4,workers:3}},{id:"large",label:["بنية واسعة السعة","High-capacity topology"],changes:{apps:8,workers:6,dbRps:600}}]},
 {id:"events",title:["منصة استقبال الأحداث","Event ingestion platform"],brief:["صمّم خدمة لمعالجة 900 طلب في الثانية، مع منع تكرار العمليات وتقييم الموثوقية دون اعتبار البيانات المفقودة نجاحًا. حافظ على السعة عند فقد خادم واحد.","Design a service handling 900 requests/s, preserving operation identity and honest reliability status. Maintain modeled capacity after one app-instance loss."],budget:900,missions:["sync","slo","delivery"],profiles:[{id:"lean",label:["بنية منخفضة التكلفة","Lean topology"],changes:{apps:5,workers:4}},{id:"resilient",label:["بنية متوازنة","Balanced topology"],changes:{apps:6,workers:7,dbRps:1000}},{id:"large",label:["بنية واسعة السعة","High-capacity topology"],changes:{apps:10,workers:12,dbRps:1800}}]}
 ];
 const project=id=>projects.find(x=>x.id===id),mission=id=>M.missions.find(x=>x.id===id);
 function config(id,profile){const p=project(id),v=p?.profiles.find(x=>x.id===profile);return v?A.validate({...A.presets[id],...v.changes,appFailure:false,cacheFailure:false}):null}
 function evaluate(id,profile,choices){
  const p=project(id),input=config(id,profile);if(!p||!input||!choices||typeof choices!=="object"||Array.isArray(choices)||Object.keys(choices).length!==p.missions.length||p.missions.some(id=>!Object.hasOwn(choices,id)))return null;
  const runs=p.missions.map(id=>M.run(id,choices[id]));if(runs.some(x=>!x))return null;
  const normal=A.model(input),outage=A.model({...input,appFailure:true}),round=x=>Math.round(x*100)/100,balanced=r=>Math.abs(r.completed-input.traffic)<1e-8&&r.blocked<1e-8&&r.backlogRate<1e-8;
  const gates=[
   {id:"normal",pass:balanced(normal),expected:{completedRps:input.traffic,blockedRps:0,backlog:0},actual:{completedRps:normal.completed,blockedRps:normal.blocked,backlog:normal.backlog}},
   {id:"outage",pass:balanced(outage),expected:{completedRps:input.traffic,blockedRps:0,backlog:0},actual:{completedRps:outage.completed,blockedRps:outage.blocked,backlog:outage.backlog}},
   {id:"budget",pass:normal.costMonth<=p.budget+1e-8,expected:{maximumUSD:p.budget},actual:{illustrativeUSD:round(normal.costMonth)}}
  ];
  for(const r of runs)gates.push({id:r.mission,pass:r.passed===r.total,expected:{passed:r.total,total:r.total},actual:{passed:r.passed,total:r.total},cases:r.results.map(c=>({name:c.name,input:c.args,expected:M.serialize(c.expected),actual:c.error?null:M.serialize(c.actual),executionError:c.error,pass:c.pass}))});
  const passed=gates.filter(x=>x.pass).length;return {schema:"engineering-project-simulation/v1",project:id,profile,choices:Object.fromEntries(p.missions.map(id=>[id,choices[id]])),scope:"Independent deterministic educational capacity and policy fixtures; not a deployed integrated service, production validation, credential or actual cloud quote.",input,normal,outage,budget:p.budget,gates,passed,total:gates.length,fixturePassed:runs.reduce((n,r)=>n+r.passed,0),fixtureTotal:runs.reduce((n,r)=>n+r.total,0),decision:passed===gates.length?"accepted":"revise"};
 }
 return {projects,project,mission,config,evaluate};
};if(typeof module==='object'&&module.exports)module.exports=factory(require('./architecture-core.js'),require('./mission-core.js'));else root.RoadmapProjectCore=factory(root.RoadmapArchitectureCore,root.RoadmapMissionCore);})(typeof globalThis==='object'?globalThis:this);
