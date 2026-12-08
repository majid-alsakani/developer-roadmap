const {test}=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const labs=require("../docs/assets/lab-catalog.js");
const runner=fs.readFileSync(path.join(__dirname,"../docs/lab-runner.html"),"utf8");
const part=runner.match(/\/\* EVALUATOR_START \*\/([\s\S]*?)\/\* EVALUATOR_END \*\//);
assert(part);
const evaluate=vm.runInNewContext(part[1]+"\nevaluate;");
const refs={
 orders:"function solve(orders){let total=0;for(const o of orders){if(!Number.isSafeInteger(o.priceCents)||!Number.isSafeInteger(o.quantity)||o.priceCents<0||o.quantity<0)return null;const item=o.priceCents*o.quantity;if(!Number.isSafeInteger(item)||!Number.isSafeInteger(total+item))return null;total+=item}return total}",
 access:"function solve(u,r){const valid=x=>typeof x==='string'&&x.length>0;return !!(u&&r&&u.active===true&&[u.id,u.tenant,r.owner,r.tenant].every(valid)&&u.tenant===r.tenant&&(u.id===r.owner||u.role==='admin'))}",
 retry:"function solve(attempt,base,cap){return attempt>4?null:Math.min(cap,base*2**attempt)}",
 dedupe:"function solve(events){let sum=0;const seen=new Set();for(const e of events){if(typeof e.id!=='string'||!e.id||!Number.isInteger(e.amount)||e.amount<0||seen.has(e.id))continue;seen.add(e.id);sum+=e.amount}return sum}",
 grounding:"function solve(claims,allowed){const ids=new Set(allowed);return claims.length>0&&claims.every(c=>Array.isArray(c.citations)&&c.citations.length>0&&c.citations.every(id=>typeof id==='string'&&ids.has(id)))}",
 latency:"function solve(x){return x.length?[...x].sort((a,b)=>a-b)[Math.ceil(.95*x.length)-1]:null}",
 search:"function solve(names,query){const terms=query.trim().toLowerCase().split(/\\s+/).filter(Boolean);return names.filter(n=>terms.every(t=>n.toLowerCase().includes(t)))}",
 offline:"function solve(ops,acked){const seen=new Set(acked);return ops.filter(o=>{if(seen.has(o.id))return false;seen.add(o.id);return true})}"
};
test("catalog covers eight exercises and 42 public cases",()=>{assert.equal(labs.length,8);assert.equal(labs.reduce((n,l)=>n+l.cases.length,0),42);assert.equal(new Set(labs.map(l=>l.id)).size,8);for(const l of labs){assert(l.ar&&l.en&&l.desc_ar&&l.desc_en&&l.hint_ar&&l.hint_en);assert(l.cases.every(c=>c.name&&c.ar&&Array.isArray(c.input)&&Object.hasOwn(c,"expected")));assert(refs[l.id])}});
for(const l of labs)test("reference solution passes: "+l.id,()=>{const res=evaluate(refs[l.id],l.cases);assert(!res.error,res.error);assert.equal(res.rows.length,l.cases.length);assert(res.rows.every(r=>r.pass&&!r.mutated),JSON.stringify(res));const starter=evaluate(l.starter,l.cases);assert(starter.rows.some(r=>!r.pass),"Starter should need work")});
test("evaluator detects malformed code, exceptions, wrong output and mutation",()=>{assert(evaluate("function solve(",[]).error);assert.equal(evaluate("const x=1",[]).error,"missing-solve");assert(!evaluate("function solve(){throw Error('x')}",[{input:[],expected:1}]).rows[0].pass);assert(!evaluate("function solve(){return 1}",[{input:[],expected:"1"}]).rows[0].pass);const x=evaluate("function solve(a){a.push(2);return 2}",[{input:[[1]],expected:2}]);assert(x.rows[0].mutated);assert(!x.rows[0].pass)});
test("sandboxed frame and CSP restrictions are declared",()=>{const js=fs.readFileSync(path.join(__dirname,"../docs/assets/lab.js"),"utf8");assert(js.includes('setAttribute("sandbox","allow-scripts")'));assert(js.includes('e.origin!=="null"'));assert(runner.includes("connect-src 'none'"));assert(runner.includes("worker.terminate()"));assert(runner.includes('2000'))});
