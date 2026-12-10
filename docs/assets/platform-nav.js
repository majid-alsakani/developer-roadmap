/* Shared tool directory; no remote calls, storage writes or changes to page navigation. */
(function(){
"use strict";const header=document.querySelector("body > header, body > .w > header");if(!header||document.querySelector(".platform-nav"))return;
const groups=[
 {title:["تعلّم","Learn"],items:[["index.html","المسارات","Roadmaps"],["atlas.html","أطلس المعرفة","Knowledge atlas"],["learn.html","أكاديمية المعرفة","Knowledge academy"],["study.html","الخطة التعليمية","Study plan"],["workspace.html","مساحة التعلّم","Learning workspace"]]},
 {title:["طبّق","Practice"],items:[["lab.html","مختبر البرمجة","Coding lab"],["python-lab.html","مختبر Python المحلي","Local Python lab"],["games.html","الألعاب التعليمية","Learning games"],["missions.html","التحديات الهندسية","Engineering missions"],["project.html","محاكي المشروعات","Project simulator"],["assessment.html","التقييم المعرفي","Knowledge assessment"]]},
 {title:["صمّم","Design"],items:[["academy.html","أكاديمية الهندسة","Engineering academy"],["studio.html","مختبرات البيانات والجوال","Data & mobile labs"],["reliability.html","مختبر الموثوقية","Reliability lab"],["architecture.html","استوديو المعمارية","Architecture studio"]]},
 {title:["وثّق","Show your work"],items:[["career.html","المشروعات والمقابلات","Projects & interviews"],["portfolio.html","استوديو ملف الأعمال","Portfolio studio"]]}
];
const make=(tag,cls)=>{const n=document.createElement(tag);if(cls)n.className=cls;return n},nav=make("nav","platform-nav"),inner=make("div","platform-nav-inner"),details=make("details"),summary=make("summary"),lead=make("span","platform-nav-label"),dot=make("span","platform-nav-icon"),name=make("span"),current=make("span","platform-nav-current"),grid=make("div","platform-nav-grid"),translations=[];
dot.textContent="▦";dot.setAttribute("aria-hidden","true");lead.append(dot,name);summary.append(lead,current);details.append(summary,grid);inner.append(details);nav.append(inner);header.after(nav);
document.body.classList.add("platform-enhanced");
const main=document.querySelector("main");let skip=document.querySelector("a.skip, a.skip-link, a.platform-skip");if(main){if(!main.id)main.id="platform-main";if(!main.hasAttribute("tabindex"))main.tabIndex=-1;if(!skip){skip=make("a","platform-skip");skip.href="#"+main.id;document.body.prepend(skip);translations.push([skip,["انتقل إلى المحتوى","Skip to content"]]);}}
const file=location.pathname.split("/").pop()||"index.html";let active=null;
for(const group of groups){const section=make("div","platform-nav-group"),title=make("h2");translations.push([title,group.title]);section.append(title);for(const [path,ar,en] of group.items){const a=make("a");a.href="./"+path;translations.push([a,[ar,en]]);if(file===path){a.setAttribute("aria-current","page");active=[ar,en]}section.append(a)}grid.append(section)}
function translate(){const ar=document.documentElement.lang!=="en",i=ar?0:1;nav.setAttribute("aria-label",ar?"أدوات المنصة":"Platform tools");name.textContent=ar?"أدوات المنصة":"Platform tools";current.textContent=active?(ar?"أنت هنا: ":"You are here: ")+active[i]:"";for(const [n,labels] of translations)n.textContent=labels[i]}
details.addEventListener("keydown",e=>{if(e.key==="Escape"&&details.open){details.open=false;summary.focus()}});translate();new MutationObserver(translate).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
})();