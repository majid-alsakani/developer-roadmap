/* Fixed, synthetic engineering exercises. No eval, arbitrary code, network calls or deployment. */
(function(root){const factory=function makeMissions(){
const missions=[
 {id:"access",track:"backend",topic:"backend-api-sec",level:"intermediate",tag:"SECURITY / API",title:["عزل بيانات العملاء","Tenant data isolation"],brief:["وصل بلاغ بأن مدير حساب قد يستطيع قراءة سجل تابع لحساب آخر. راجع البدائل وأثبت أن سياسة القراءة تسمح فقط لمستخدم نشط في المستأجر نفسه، إذا كان مالكًا أو مديرًا.","A report suggests an account administrator can read another account's record. Review candidate patches and verify that reading requires an active user in the same tenant who owns the record or is an admin."],rule:["الهوية والمستأجر والمالك نصوص غير فارغة. لا يجوز لدور المدير تجاوز حدود المستأجر.","Identity, tenant and owner must be nonempty strings. Admin cannot bypass tenant isolation."],variants:[
 {id:"role",label:["فحص الدور أولًا","Role-first guard"],run:function canRead(user,record){
 if(!user?.active||!record)return false;
 return user.role==="admin" || user.id===record.owner;
 }},
 {id:"scoped",label:["حدود وصول صريحة","Explicit access boundary"],run:function canRead(user,record){
 const valid=x=>typeof x==="string"&&x.trim().length>0;
 if(user?.active!==true||!record||
 ![user.id,user.tenant,record.owner,record.tenant].every(valid))return false;
 return user.tenant===record.tenant &&
 (user.role==="admin"||user.id===record.owner);
 }},
 {id:"owner",label:["حصر الوصول بالمالك","Owner-only policy"],run:function canRead(user,record){
 return !!(user?.active===true&&record&&user.tenant&&
 user.tenant===record.tenant&&user.id&&user.id===record.owner);
 }}
 ],cases:[
 {name:["مالك نشط داخل الحساب","Active owner"],args:[{id:"a",tenant:"T1",role:"member",active:true},{owner:"a",tenant:"T1"}],expected:true},
 {name:["مدير الحساب نفسه","Same-tenant admin"],args:[{id:"b",tenant:"T1",role:"admin",active:true},{owner:"a",tenant:"T1"}],expected:true},
 {name:["مدير حساب مختلف","Cross-tenant admin"],args:[{id:"b",tenant:"T2",role:"admin",active:true},{owner:"a",tenant:"T1"}],expected:false},
 {name:["هوية متطابقة عبر حسابين","Same ID across tenants"],args:[{id:"a",tenant:"T2",role:"member",active:true},{owner:"a",tenant:"T1"}],expected:false},
 {name:["عضو ليس المالك","Other member"],args:[{id:"b",tenant:"T1",role:"member",active:true},{owner:"a",tenant:"T1"}],expected:false},
 {name:["هوية ناقصة","Missing identity"],args:[{tenant:"T1",role:"admin",active:true},{owner:"a",tenant:"T1"}],expected:false},
 {name:["حساب غير نشط","Inactive account"],args:[{id:"b",tenant:"T1",role:"admin",active:false},{owner:"a",tenant:"T1"}],expected:false},
 {name:["حالة نشاط غير منطقية","Non-boolean active flag"],args:[{id:"b",tenant:"T1",role:"admin",active:"yes"},{owner:"a",tenant:"T1"}],expected:false}
 ],note:["اختبر الرفض إلى جانب السماح؛ نجاح اختبار المدير داخل حسابه لا يثبت عزل الحسابات.","Test denial as well as allowed access. A same-tenant admin test does not establish tenant isolation."]},
 {id:"orders",track:"fullstack",topic:"db-fs",level:"foundation",tag:"DATA / INTEGRITY",title:["حماية إجماليات الطلبات","Order total integrity"],brief:["تحتوي سجلات طلبات اصطناعية على قيم تالفة. يجب حساب الإجمالي بالسنتات الصحيحة دون تجاوز النطاق الآمن. ارفض الدفعة كاملة عند أي سجل غير صالح.","Synthetic order records may contain invalid values. Calculate totals in integer cents within the safe integer range. Reject the entire batch if any row is invalid."],rule:["السعر والكمية أعداد صحيحة آمنة، السعر غير سالب والكمية موجبة. القائمة الفارغة صفر، والقيم الخاطئة أو تجاوز النطاق تعيد null.","Price and quantity must be safe integers, price nonnegative and quantity positive. Empty list is zero; invalid values or overflow return null."],variants:[
 {id:"sum",label:["جمع مباشر","Direct aggregation"],run:function total(orders){
 if(!Array.isArray(orders))return null;
 return orders.reduce((s,o)=>s+Number(o?.price)*Number(o?.qty),0);
 }},
 {id:"skip",label:["تجاوز الصفوف التالفة","Skip invalid rows"],run:function total(orders){
 if(!Array.isArray(orders))return null;
 return orders.filter(o=>Number.isSafeInteger(o?.price)&&o.price>=0&&
 Number.isSafeInteger(o?.qty)&&o.qty>0).reduce((s,o)=>s+o.price*o.qty,0);
 }},
 {id:"strict",label:["تحقق ذري من الدفعة","Atomic batch validation"],run:function total(orders){
 if(!Array.isArray(orders))return null;
 let sum=0;
 for(const o of orders){
 if(!Number.isSafeInteger(o?.price)||o.price<0||
 !Number.isSafeInteger(o?.qty)||o.qty<1)return null;
 const subtotal=o.price*o.qty;
 if(!Number.isSafeInteger(subtotal)||!Number.isSafeInteger(sum+subtotal))return null;
 sum+=subtotal;
 }
 return sum;
 }}
 ],cases:[
 {name:["دفعة سليمة","Valid batch"],args:[[{price:1250,qty:2},{price:300,qty:3}]],expected:3400},
 {name:["قائمة فارغة","Empty batch"],args:[[]],expected:0},
 {name:["كمية سالبة","Negative quantity"],args:[[{price:100,qty:2},{price:500,qty:-1}]],expected:null},
 {name:["سعر نصي","String price"],args:[[{price:"100",qty:1}]],expected:null},
 {name:["سعر كسري","Fractional cents"],args:[[{price:1.5,qty:1}]],expected:null},
 {name:["تجاوز حاصل الضرب","Product overflow"],args:[[{price:9007199254740991,qty:2}]],expected:null},
 {name:["تجاوز المجموع","Sum overflow"],args:[[{price:9007199254740991,qty:1},{price:1,qty:1}]],expected:null},
 {name:["صف مفقود","Missing row"],args:[[{price:100,qty:1},null]],expected:null}
 ],note:["تجاوز السجل الخاطئ قد ينتج تقريرًا ناقصًا يبدو صحيحًا؛ العقد هنا يشترط رفض الدفعة كلها.","Skipping invalid rows can yield a misleading partial total; this contract rejects the whole batch."]},
 {id:"delivery",track:"devops",topic:"devops-gha",level:"advanced",tag:"CI/CD / RELEASE",title:["بوابة إصدار قابلة للتدقيق","Auditable release gate"],brief:["تريد ترقية حزمة إلى بيئة اختبار صورية. لا تسمح بالترقية إلا إذا تطابقت هوية الحزمة مع الحزمة التي خضعت للمراجعة، واجتازت الفحوص المطلوبة، ووجد اعتماد صريح.","Promote an artifact to a simulated test environment only if its identity matches the reviewed artifact, all required checks pass and approval is explicit."],rule:["المعرفات نصوص غير فارغة ومتطابقة. يلزم نجاح unit وintegration وsecurity بالقيمة true الصريحة، واعتماد true. لا تتصل المهمة بنظام نشر حقيقي.","Artifact IDs must be nonempty matching strings. Unit, integration and security checks and approval must be explicitly true. No real deployment is performed."],variants:[
 {id:"gate",label:["بوابة تحقق كاملة","Full verification gate"],run:function promote(r){
 if(!r||typeof r.artifact!=="string"||!r.artifact.trim()||
 r.artifact!==r.reviewed||r.approved!==true)return false;
 return ["unit","integration","security"].every(k=>r.checks?.[k]===true);
 }},
 {id:"build",label:["الاعتماد على بناء ناجح","Build-only gate"],run:function promote(r){
 return !!(r?.checks?.unit&&r.approved);
 }},
 {id:"identity",label:["الفحوص دون هوية الحزمة","Checks without identity"],run:function promote(r){
 return !!(r?.approved===true&&["unit","integration","security"].every(k=>r.checks?.[k]===true));
 }}
 ],cases:[
 {name:["حزمة مطابقة ومعتمدة","Reviewed passing artifact"],args:[{artifact:"A",reviewed:"A",approved:true,checks:{unit:true,integration:true,security:true}}],expected:true},
 {name:["فشل التكامل","Integration failure"],args:[{artifact:"A",reviewed:"A",approved:true,checks:{unit:true,integration:false,security:true}}],expected:false},
 {name:["حزمة مختلفة","Mismatched artifact"],args:[{artifact:"B",reviewed:"A",approved:true,checks:{unit:true,integration:true,security:true}}],expected:false},
 {name:["غياب الموافقة","Missing approval"],args:[{artifact:"A",reviewed:"A",checks:{unit:true,integration:true,security:true}}],expected:false},
 {name:["غياب فحص الأمن","Missing security check"],args:[{artifact:"A",reviewed:"A",approved:true,checks:{unit:true,integration:true}}],expected:false},
 {name:["معرف فارغ","Empty identity"],args:[{artifact:"",reviewed:"",approved:true,checks:{unit:true,integration:true,security:true}}],expected:false},
 {name:["نجاح نصي لا منطقي","String-valued check"],args:[{artifact:"A",reviewed:"A",approved:true,checks:{unit:"passed",integration:true,security:true}}],expected:false}
 ],note:["معرف الحزمة هنا قيمة صورية للتعلّم. في النظام الحقيقي تحتاج دليل سلامة المصدر والحزمة، وصلاحيات واعتمادات موثوقة، وسياسات نشر قابلة للمراجعة.","Artifact identity is modeled here. Real pipelines need trustworthy artifact integrity, permissions, approvals and auditable release policies."]},
 {id:"sync",track:"mobile",topic:"storage-mob",level:"advanced",tag:"MOBILE / OFFLINE",title:["مزامنة بلا أثر مكرر","Idempotent synchronization"],brief:["تصل عمليات زيادة عداد محلية بعد فقد تأكيد الخادم. احسب أثر كل معرف صالح مرة واحدة. إذا أعيد نفس المعرف بقيمة مختلفة أو ظهر سجل تالف، ارفض الدفعة.","Counter increments may be retried after a lost server acknowledgment. Apply each valid ID once. Reject the batch if the same ID has a conflicting amount or a record is invalid."],rule:["id نص غير فارغ، amount عدد صحيح آمن موجب. التكرار المطابق يستبعد، والتعارض أو تجاوز النطاق يعيد null. هذه محاكاة دفعة بلا قاعدة بيانات.","ID must be a nonempty string, amount a positive safe integer. Exact repeats are ignored; conflicts or overflow return null. This is a batch model, not a database."],variants:[
 {id:"append",label:["إضافة كل عملية","Append every operation"],run:function apply(ops){
 if(!Array.isArray(ops))return null;
 return ops.reduce((s,o)=>s+Number(o?.amount),0);
 }},
 {id:"dedup",label:["حفظ الهوية والتحقق","Identity and validation"],run:function apply(ops){
 if(!Array.isArray(ops))return null;
 const seen=new Map();let sum=0;
 for(const o of ops){
 if(typeof o?.id!=="string"||!o.id.trim()||
 !Number.isSafeInteger(o.amount)||o.amount<1)return null;
 if(seen.has(o.id)){if(seen.get(o.id)!==o.amount)return null;continue;}
 if(!Number.isSafeInteger(sum+o.amount))return null;
 seen.set(o.id,o.amount);sum+=o.amount;
 }
 return sum;
 }},
 {id:"last",label:["استبدال القيمة الأخيرة","Last-value wins"],run:function apply(ops){
 if(!Array.isArray(ops))return null;
 const seen=new Map(ops.map(o=>[o?.id,o?.amount]));
 return [...seen.values()].reduce((s,n)=>s+Number(n),0);
 }}
 ],cases:[
 {name:["عمليتان مستقلتان","Distinct operations"],args:[[{id:"X",amount:2},{id:"Y",amount:3}]],expected:5},
 {name:["إعادة بعد فقد التأكيد","Replay after lost ack"],args:[[{id:"X",amount:2},{id:"X",amount:2}]],expected:2},
 {name:["تعارض المعرف","Conflicting ID"],args:[[{id:"X",amount:2},{id:"X",amount:3}]],expected:null},
 {name:["معرف فارغ","Missing ID"],args:[[{id:"",amount:2}]],expected:null},
 {name:["قيمة سالبة","Negative amount"],args:[[{id:"X",amount:-1}]],expected:null},
 {name:["تجاوز النطاق","Unsafe sum"],args:[[{id:"X",amount:9007199254740991},{id:"Y",amount:1}]],expected:null},
 {name:["لا عمليات","Empty queue"],args:[[]],expected:0}
 ],note:["يحتاج التطبيق الحقيقي تخزينًا دائمًا لهوية العملية، ومعاملة ذرية مع أثرها، وسياسة تعارض وإعادة محاولة.","A real app needs durable operation identities, atomic persistence with the side effect, and a conflict/retry policy."]},
 {id:"slo",track:"professional",topic:"error-budget",level:"intermediate",tag:"SRE / EVIDENCE",title:["قرار موثوقية دون أرقام وهمية","Honest reliability status"],brief:["تطلب لوحة تشغيل تقييم هدف 99.9% من الطلبات المؤهلة. لا تعتبر غياب الطلبات نجاحًا، وارفض الأعداد غير الصالحة. استخدم حد الخطأ الدقيق.","An operations dashboard evaluates a 99.9% eligible-request target. Do not call zero observations healthy; reject invalid counts and use the exact error threshold."],rule:["المدخلات أعداد صحيحة آمنة من 0 إلى مليار، والأخطاء لا تتجاوز الإجمالي. النتيجة invalid أو unknown أو within أو exceeded. لا تقرب نسبة النجاح قبل القرار.","Inputs are safe integers from 0 to one billion; bad cannot exceed total. Return invalid, unknown, within or exceeded. Do not round availability before deciding."],variants:[
 {id:"rounded",label:["نسبة مقربة","Rounded percentage"],run:function status(total,bad){
 if(total<=0)return "within";
 return Math.round((1-bad/total)*1000)/10>=99.9?"within":"exceeded";
 }},
 {id:"zero",label:["فحص عدد الأخطاء فقط","Zero-errors shortcut"],run:function status(total,bad){
 if(!bad)return "within";
 return bad*1000<=total?"within":"exceeded";
 }},
 {id:"exact",label:["حد دقيق وحالة مجهولة","Exact threshold and unknown"],run:function status(total,bad){
 const valid=n=>Number.isSafeInteger(n)&&n>=0&&n<=1000000000;
 if(!valid(total)||!valid(bad)||bad>total)return "invalid";
 if(total===0)return "unknown";
 return bad*1000<=total?"within":"exceeded";
 }}
 ],cases:[
 {name:["ضمن الهدف","Within target"],args:[1000000,800],expected:"within"},
 {name:["الحد الدقيق","Exact boundary"],args:[1000,1],expected:"within"},
 {name:["تجاوز قريب من الحد","Near-boundary exceedance"],args:[999,1],expected:"exceeded"},
 {name:["لا طلبات مؤهلة","No eligible requests"],args:[0,0],expected:"unknown"},
 {name:["أخطاء أكبر من الطلبات","Impossible counts"],args:[5,6],expected:"invalid"},
 {name:["عدد كسري","Fractional count"],args:[1000,0.5],expected:"invalid"},
 {name:["عدد سالب","Negative count"],args:[1000,-1],expected:"invalid"},
 {name:["تجاوز الحد المدعوم","Unsupported range"],args:[1000000001,0],expected:"invalid"}
 ],note:["هذه نسبة طلبات لنافذة محددة، وليست إثبات توفر زمني أو سياسة تنبيه أو توقعًا للمستقبل.","This is a request ratio for a defined window, not proof of time-based uptime, an alert policy or a future forecast."]}
];
function run(id,variant){
 const m=missions.find(m=>m.id===id),v=m?.variants.find(v=>v.id===variant);
 if(!m||!v)return null;
 const results=m.cases.map(c=>{let actual,error=false;try{actual=v.run(...JSON.parse(JSON.stringify(c.args)));}catch(_){error=true;actual=null}return {name:c.name,args:c.args,expected:c.expected,actual,error,pass:!error&&Object.is(actual,c.expected)}});
 const passed=results.filter(r=>r.pass).length;return {mission:id,variant,passed,total:results.length,results};
}
function serialize(v){if(v===undefined)return "undefined";if(typeof v==="number"&&!Number.isFinite(v))return String(v);return JSON.stringify(v);}
return {missions,run,serialize};
};const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.RoadmapMissionCore=api;})(typeof globalThis==='object'?globalThis:this);
