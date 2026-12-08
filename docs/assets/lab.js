/* Coding Lab: local drafts, public practice cases and sandboxed worker execution. */
(function(){
"use strict";
const labs=window.RoadmapLabs,$=id=>document.getElementById(id),key="rm_lab_v1";
const T={ar:{skip:"انتقل للمحرر",brand:"ماجد السكني",homeLink:"المسارات",learnLink:"الدروس",gamesLink:"التحديات",eyebrow:"الممارسة الهندسية · 01",title:"مختبر البرمجة التفاعلي.",intro:"تعلّم بكتابة الكود، وتشغيل اختبارات حقيقية، ومراجعة حالات الفشل. جميع التمارين الحالية تستخدم JavaScript.",completedLabel:"تمارين اجتزتها محليًا",export:"تصدير سجل التدريب",catalogTitle:"التمارين",rules:"أكمل الدالة solve وأعد القيمة المطلوبة. لا تغيّر المدخلات الأصلية. لا تلصق كلمات مرور أو مفاتيح API.",hintLabel:"تلميح",editorLabel:"محرر الكود",codeLabel:"كود JavaScript",reset:"استعادة البداية",cancel:"إيقاف",run:"تشغيل الاختبارات",resultTitle:"نتائج الاختبارات",noticeTitle:"كيف تعمل البيئة؟",notice:"يُنفّذ كودك في عامل منفصل داخل إطار مقيّد، مع مهلة للتنفيذ وقيود على الاتصالات الشبكية. لا تُرسل مسودتك أو نتائجك إلى خادم. الحالات معلنة للتدريب وليست شهادة مهنية. لا تشغّل كودًا غير موثوق من الآخرين.",advancedLink:"مختبرات Python وAI وDevOps المتقدمة (دروس تطبيقية)",beginner:"مبتدئ",intermediate:"متوسط",advanced:"متقدم",ready:"شغّل الاختبارات لمراجعة الحل.",running:"جارٍ تنفيذ الحالات…",saved:"مسودة محفوظة محليًا",notSaved:"تعذّر الحفظ المحلي",pass:"ناجح",fail:"لم ينجح",pending:"لم يُشغّل",input:"المدخلات",expected:"المتوقع",actual:"الفعلي",details:"تفاصيل الحالة",allPassed:"نجحت جميع الحالات المعلنة.",partial:"راجع الحالات غير الناجحة ثم حاول مجددًا.",mutated:"تغيّرت المدخلات الأصلية.",timeout:"تجاوز التنفيذ المهلة المحددة. راجع الحلقات.",missing:"عرّف دالة solve.",runner:"تعذر تشغيل البيئة في هذا المتصفح.",cancelled:"أُوقف التنفيذ.",resetConfirm:"استعادة الكود الابتدائي لهذا التمرين؟",track:"فتح المسار",themeLight:"الوضع النهاري",themeDark:"الوضع الليلي"},en:{skip:"Skip to editor",brand:"Majid Al-Sakani",homeLink:"Roadmaps",learnLink:"Lessons",gamesLink:"Challenges",eyebrow:"Engineering practice · 01",title:"Interactive coding lab.",intro:"Learn by writing code, running real tests and reviewing failures. All current exercises use JavaScript.",completedLabel:"Labs passed locally",export:"Export practice record",catalogTitle:"Exercises",rules:"Complete the solve function and return the required value. Do not mutate the original inputs. Never paste passwords or API keys.",hintLabel:"Hint",editorLabel:"Code editor",codeLabel:"JavaScript code",reset:"Reset starter",cancel:"Stop",run:"Run tests",resultTitle:"Test results",noticeTitle:"How the environment works",notice:"Your code executes in a separate worker inside a restricted frame, with a time limit and network restrictions. Drafts and results are not sent to a server. Cases are public practice, not professional certification. Do not run untrusted code from other people.",advancedLink:"Advanced Python, AI and DevOps labs (guided lessons)",beginner:"Beginner",intermediate:"Intermediate",advanced:"Advanced",ready:"Run tests to review your solution.",running:"Executing cases…",saved:"Draft saved locally",notSaved:"Local save unavailable",pass:"Passed",fail:"Failed",pending:"Not run",input:"Input",expected:"Expected",actual:"Actual",details:"Case details",allPassed:"All public cases passed.",partial:"Review failing cases and try again.",mutated:"The original input was mutated.",timeout:"Execution timed out. Check loops.",missing:"Define a solve function.",runner:"The runner is unavailable in this browser.",cancelled:"Execution stopped.",resetConfirm:"Restore this exercise's starter code?",track:"Open roadmap",themeLight:"Light theme",themeDark:"Dark theme"}};
Object.assign(T.ar,{careerLink:"التطوير المهني"});Object.assign(T.en,{careerLink:"Career center"});
Object.assign(T.ar,{pythonLabLink:"مختبر Python المحلي — ملفات قابلة للتشغيل"});Object.assign(T.en,{pythonLabLink:"Local Python practice — executable files"});
Object.assign(T.ar,{academyLink:"أكاديمية الهندسة — مختبر SQL وتصميم الأنظمة"});Object.assign(T.en,{academyLink:"Engineering academy — SQL and system design"});
function get(k,f){try{return localStorage.getItem(k)??f}catch(_){return f}}
function set(k,v){try{localStorage.setItem(k,v);return true}catch(_){return false}}
function load(){try{const o=JSON.parse(get(key,"{}"));return o&&typeof o==="object"&&!Array.isArray(o)?o:{}}catch(_){return {}}}
let state=load(),lang=get("rm_lang","ar")==="en"?"en":"ar",theme=get("rm_theme","dark")==="light"?"light":"dark";
let current=labs.find(l=>l.id===new URLSearchParams(location.search).get("lab"))||labs[0],session=null,last=null,message="ready";
const t=k=>T[lang][k],name=l=>l[lang],validRecord=l=>state[l.id]&&typeof state[l.id]==="object"&&!Array.isArray(state[l.id])?state[l.id]:{};
function element(tag,text,cls){const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x}
function persisted(){const passed=labs.filter(l=>validRecord(l).best===l.cases.length).length;$("completed").textContent=passed+" / "+labs.length;$("overall").max=labs.length;$("overall").value=passed;$("overall").setAttribute("aria-label",t("completedLabel"));}
function saveDraft(){state[current.id]={...validRecord(current),code:$("code").value.slice(0,8000)};$("saved").textContent=t(set(key,JSON.stringify(state))?"saved":"notSaved")}
function renderCatalog(){
 $("catalog").replaceChildren(...labs.map((l,i)=>{const b=element("button",undefined,"lab-link");b.type="button";b.dataset.lab=l.id;b.setAttribute("aria-current",String(l===current));b.append(element("span",String(i+1).padStart(2,"0")));const text=element("span",name(l)),rec=validRecord(l);text.append(element("small",l.track+" · "+t(l.level)+(rec.best===l.cases.length?" · "+t("pass"):""),rec.best===l.cases.length?"passed":""));b.append(text);b.addEventListener("click",()=>select(l));return b}));persisted();
}
function shell(){
 document.documentElement.lang=lang;document.documentElement.dir=lang==="ar"?"rtl":"ltr";document.documentElement.dataset.theme=theme;
 for(const id of ["skip","brand","homeLink","learnLink","careerLink","gamesLink","eyebrow","intro","completedLabel","export","catalogTitle","rules","hintLabel","editorLabel","codeLabel","reset","cancel","run","resultTitle","noticeTitle","notice","advancedLink","pythonLabLink","academyLink"])$(id).textContent=t(id);
 $("title").replaceChildren(document.createTextNode(lang==="ar"?"مختبر البرمجة ":"Interactive "),element("span",lang==="ar"?"التفاعلي.":"coding lab."));
 $("lang").textContent=lang==="ar"?"English":"العربية";$("theme").textContent=theme==="dark"?"☀":"☾";$("theme").setAttribute("aria-label",t(theme==="dark"?"themeLight":"themeDark"));
 $("level").textContent=t(current.level);$("track").textContent=t("track")+" ↗ "+current.track;$("track").href="./roadmap.html?r="+encodeURIComponent(current.track);$("problemTitle").textContent=name(current);$("description").textContent=current["desc_"+lang];$("hint").textContent=current["hint_"+lang];
 $("run").disabled=Boolean(session);$("cancel").hidden=!session;$("reset").disabled=Boolean(session);$("code").readOnly=Boolean(session);
 $("saved").textContent=t("saved");renderCatalog();renderResults();
}
function select(l){
 if(session)stop("cancelled");saveDraft();current=l;last=null;message="ready";const r=validRecord(l);$("code").value=typeof r.code==="string"?r.code.slice(0,8000):l.starter;$("hintBox").open=false;
 const u=new URL(location.href);u.searchParams.set("lab",l.id);history.replaceState(null,"",u);shell();
}
function showValue(parent,label,value){const d=element("div");d.append(element("small",label,"muted"),element("code",value));parent.append(d)}
function renderResults(){
 const list=$("cases");list.replaceChildren();
 const rows=last?.rows||[];const n=rows.filter(r=>r.pass).length;$("score").textContent=last&&!last.error?n+" / "+current.cases.length:"—";
 let status=t(message)||message;if(last?.error){const k={timeout:"timeout","missing-solve":"missing","runner-error":"runner","runner-unavailable":"runner","invalid-result":"runner"}[last.error];status=k?t(k):last.error;}$("status").textContent=status;
 current.cases.forEach((c,i)=>{const r=rows[i],article=element("article",undefined,"case"+(r?(r.pass?" pass":" fail"):"")),head=element("div",undefined,"case-head");head.append(element("span",lang==="ar"?c.ar:c.name),element("span",r?t(r.pass?"pass":"fail"):t("pending"),"case-state"));article.append(head);const d=element("details"),summary=element("summary",t("details")),data=element("div",undefined,"case-data");showValue(data,t("input"),JSON.stringify(c.input));showValue(data,t("expected"),JSON.stringify(c.expected));if(r){showValue(data,t("actual"),r.actual);if(r.mutated)data.append(element("p",t("mutated"),"muted"));}d.append(summary,data);article.append(d);list.append(article)});
}
function cleanup(){if(!session)return;const s=session;session=null;clearTimeout(s.timer);window.removeEventListener("message",s.handler);s.frame.remove();$("run").disabled=false;$("cancel").hidden=true;$("reset").disabled=false;$("code").readOnly=false}
function stop(reason){cleanup();last=null;message=reason;renderResults()}
function finish(result){
 cleanup();
 if(!result||typeof result!=="object"||!Array.isArray(result.rows)){result={error:"invalid-result",rows:[]};}
 if(typeof result.error==="string"){last={error:result.error.slice(0,240),rows:[]};message="partial";renderResults();return}
 if(result.rows.length!==current.cases.length||!result.rows.every(r=>r&&typeof r.pass==="boolean"&&typeof r.actual==="string"&&typeof r.mutated==="boolean")){last={error:"invalid-result",rows:[]};renderResults();return}
 last={rows:result.rows.map(r=>({pass:r.pass&&!r.mutated,actual:r.actual.slice(0,240),mutated:r.mutated}))};
 const passed=last.rows.filter(r=>r.pass).length,r=validRecord(current);
 state[current.id]={...r,code:$("code").value,best:Math.max(Number.isInteger(r.best)&&r.best>=0&&r.best<=current.cases.length?r.best:0,passed),attempts:Math.min(99999,(Number.isInteger(r.attempts)&&r.attempts>=0?r.attempts:0)+1),lastRun:new Date().toISOString()};
 saveDraft();message=passed===current.cases.length?"allPassed":"partial";renderCatalog();renderResults();
}
function run(){
 if(session)return;saveDraft();last=null;message="running";
 const frame=document.createElement("iframe");frame.setAttribute("sandbox","allow-scripts");frame.setAttribute("referrerpolicy","no-referrer");frame.title="Isolated JavaScript runner";frame.hidden=true;frame.src="./lab-runner.html";
 const token=Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-");
 const handler=e=>{if(e.source!==frame.contentWindow||e.origin!=="null"||e.data?.kind!=="lab-result"||e.data.token!==token)return;finish(e.data.result)};
 const timer=setTimeout(()=>finish({error:"timeout",rows:[]}),5500);
 session={frame,handler,timer};window.addEventListener("message",handler);
 frame.addEventListener("load",()=>{if(session?.frame!==frame)return;frame.contentWindow.postMessage({kind:"run",token,code:$("code").value,cases:current.cases.map(({input,expected})=>({input,expected}))},"*")},{once:true});
 document.body.append(frame);$("run").disabled=true;$("cancel").hidden=false;$("reset").disabled=true;$("code").readOnly=true;renderResults();
}
function exportRecord(){
 const record={format:"developer-roadmaps-practice-v1",generatedAt:new Date().toISOString(),scope:"Local, self-reported practice; not a verified credential.",labs:labs.map(l=>{const r=validRecord(l);return {id:l.id,title:l.en,track:l.track,totalCases:l.cases.length,bestPassed:Number.isInteger(r.best)&&r.best>=0&&r.best<=l.cases.length?r.best:0,attempts:Number.isInteger(r.attempts)&&r.attempts>=0?r.attempts:0,lastRun:typeof r.lastRun==="string"?r.lastRun:null}})};
 const url=URL.createObjectURL(new Blob([JSON.stringify(record,null,2)],{type:"application/json"})),a=element("a");a.href=url;a.download="developer-roadmaps-practice.json";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
$("lang").onclick=()=>{lang=lang==="ar"?"en":"ar";set("rm_lang",lang);shell()};$("theme").onclick=()=>{theme=theme==="dark"?"light":"dark";set("rm_theme",theme);shell()};
$("run").onclick=run;$("cancel").onclick=()=>stop("cancelled");$("export").onclick=exportRecord;
$("reset").onclick=()=>{if(confirm(t("resetConfirm"))){$("code").value=current.starter;last=null;message="ready";saveDraft();renderResults()}};
$("code").addEventListener("input",()=>{saveDraft();if(last||message!=="ready"){last=null;message="ready";renderResults()}});$("code").addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key==="Enter"){e.preventDefault();run()}});
window.addEventListener("pagehide",()=>{if(session)cleanup()});
const r=validRecord(current);$("code").value=typeof r.code==="string"?r.code.slice(0,8000):current.starter;shell();
})();
