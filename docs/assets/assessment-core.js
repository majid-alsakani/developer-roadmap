/* Bounded diagnostic sampling. No proficiency or employment certification. */
(function(root){const factory=function createAssessment(){
 const allowed=[5,10,20],obj=x=>x&&typeof x==="object"&&!Array.isArray(x),str=x=>typeof x==="string"&&x.trim().length>0,id=x=>str(x)&&/^[a-z0-9_-]+$/i.test(x);
 function bank(item,road,quiz){
  if(!item||!id(item.slug)||!str(item.ar)||!str(item.en)||!Number.isInteger(item.topic_count)||!Number.isInteger(item.quiz_topic_count)||!Number.isInteger(item.quiz_question_count)||road?.slug!==item.slug||!Array.isArray(road.groups)||quiz?.roadmap_slug!==item.slug||!obj(quiz.topics))return null;
  const nodes=new Map();for(const [stage,g] of road.groups.entries()){if(!Array.isArray(g?.nodes)||!str(g.ar)||!str(g.en))return null;for(const n of g.nodes){if(!id(n?.id)||!str(n.ar)||!str(n.en)||nodes.has(n.id))return null;nodes.set(n.id,{id:n.id,ar:n.ar,en:n.en,stage,stageAr:g.ar,stageEn:g.en});}}
  if(nodes.size!==item.topic_count||Object.keys(quiz.topics).length!==item.quiz_topic_count)return null;
  const questions=new Set(),topics=[];
  for(const [key,entry] of Object.entries(quiz.topics)){
   if(!nodes.has(key)||entry?.topic_id!==key||!Array.isArray(entry.questions)||!entry.questions.length)return null;
   for(const q of entry.questions){
    if(!id(q?.id)||questions.has(q.id)||q.type!=="single"||!str(q.question_ar)||!str(q.question_en)||!str(q.explanation_ar)||!str(q.explanation_en)||!Array.isArray(q.options)||q.options.length<2||q.options.length>8||!Array.isArray(q.answer)||q.answer.length!==1)return null;
    const options=new Set();for(const o of q.options){if(!id(o?.id)||!str(o.ar)||!str(o.en)||options.has(o.id))return null;options.add(o.id);}
    if(!options.has(q.answer[0]))return null;questions.add(q.id);
   }
   topics.push({...nodes.get(key),questions:entry.questions});
  }
  if(questions.size!==item.quiz_question_count)return null;
  return {slug:item.slug,ar:item.ar,en:item.en,total:item.topic_count,covered:topics.length,questionCount:questions.size,version:String(quiz.updated_at||""),topics};
 }
 function random(seed){let s=seed>>>0;return ()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296}}
 function shuffle(items,rng){const list=items.slice();for(let i=list.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[list[i],list[j]]=[list[j],list[i]]}return list}
 function stageOrder(topics,rng){
  const by=new Map();for(const t of topics){if(!by.has(t.stage))by.set(t.stage,[]);by.get(t.stage).push(t)}
  const groups=shuffle([...by.values()],rng).map(g=>shuffle(g,rng)),out=[];
  while(groups.some(g=>g.length))for(const g of groups)if(g.length)out.push(g.shift());return out;
 }
 function select(banks,scope,count,seed){
  if(!Array.isArray(banks)||!banks.length||!allowed.includes(count)||!Number.isInteger(seed)||seed<0||seed>4294967295||new Set(banks.map(b=>b.slug)).size!==banks.length)return null;
  const use=scope==="all"?banks:banks.filter(b=>b.slug===scope);
  if(!use.length||use.reduce((n,b)=>n+b.covered,0)<count||scope==="all"&&count<use.length)return null;
  const rng=random(seed),groups=shuffle(use,rng).map(b=>({bank:b,topics:stageOrder(b.topics,rng)})),items=[];
  while(items.length<count){let advanced=false;for(const g of groups){if(!g.topics.length)continue;const t=g.topics.shift(),q=t.questions[Math.floor(rng()*t.questions.length)],b=g.bank;items.push({key:b.slug+"/"+q.id,slug:b.slug,trackAr:b.ar,trackEn:b.en,topic:t.id,topicAr:t.ar,topicEn:t.en,stage:t.stage,stageAr:t.stageAr,stageEn:t.stageEn,question:q.question_en,questionAr:q.question_ar,explanation:q.explanation_en,explanationAr:q.explanation_ar,options:shuffle(q.options,rng),answer:q.answer[0]});advanced=true;if(items.length===count)break}if(!advanced)return null}
  return {scope,count,seed,banks:use.map(b=>({slug:b.slug,ar:b.ar,en:b.en,total:b.total,covered:b.covered,version:b.version})),items};
 }
 function evaluate(session,answers){
  if(!session||!Array.isArray(session.items)||session.items.length!==session.count||!obj(answers))return null;
  const rows=session.items.map(q=>{const selected=Object.hasOwn(answers,q.key)&&q.options.some(o=>o.id===answers[q.key])?answers[q.key]:null;return {...q,selected,state:selected===null?"unanswered":selected===q.answer?"correct":"incorrect"}});
  const counts=list=>{const total=list.length,correct=list.filter(q=>q.state==="correct").length,incorrect=list.filter(q=>q.state==="incorrect").length,unanswered=total-correct-incorrect,answered=total-unanswered;return {total,correct,incorrect,unanswered,answered,score:total?100*correct/total:null,accuracy:answered?100*correct/answered:null}};
  const overall=counts(rows),tracks=session.banks.map(b=>({...b,curriculumTotal:b.total,...counts(rows.filter(q=>q.slug===b.slug))}));
  return {overall,tracks,rows};
 }
 return {allowed,bank,select,evaluate};
};const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.RoadmapAssessmentCore=api;})(typeof globalThis==='object'?globalThis:this);
