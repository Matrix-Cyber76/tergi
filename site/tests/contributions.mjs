import {createRequire} from 'node:module';import fs from 'node:fs';import vm from 'node:vm';import ts from 'typescript';import assert from 'node:assert/strict';
function compile(file,require){const m={exports:{}};vm.runInNewContext(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}}).outputText,{module:m,exports:m.exports,require,Map});return m.exports}
const responseSchemas=compile('lib/response-schemas.ts',createRequire(import.meta.url));
const {completedContributions}=compile('lib/contributions.ts',()=>({}));
const report={id:'one',mine:true,moderation:'Published',status:'Resolved',verification:'Moderator verified'};
assert.equal(completedContributions([report],[{...report,mine:false}]).length,1);
assert.equal(completedContributions([report],[{...report,mine:false}])[0].mine,true);
for(const change of [{moderation:'Pending'},{deletedAt:'2026-11-25'},{verification:'Author claimed'},{reportType:'Suggestion'},{status:'Reported'}])assert.equal(completedContributions([{...report,...change}],[]).length,0);
let cursor=0,states=[],effect,first=true,fail=true,requests=0;
const jsx=(type,props)=>({type,props});
const react={useEffectEvent:fn=>fn,useState(initial){const i=cursor++;if(!(i in states))states[i]=initial;return [states[i],value=>states[i]=typeof value==='function'?value(states[i]):value]},useEffect(fn){if(first)effect=fn}};
const component=compile('app/contributions/page.tsx',name=>name==='react'?react:name==='react/jsx-runtime'?{jsx,jsxs:jsx}:name==='lucide-react'?{MapPin:'icon',Trash2:'icon'}:name.endsWith('/use-modal')?{useModal:()=>({current:null})}:name.endsWith('/use-language')?{useLanguage:()=>({t:s=>s,lang:'en',change(){}})}:name.endsWith('/browser-store')?{request:async()=>{requests++;if(fail)throw Error('Connection unavailable');return {reports:[],supported:[],uploads:[],events:[]}}}:name.endsWith('/response-schemas')?responseSchemas:name.endsWith('/contributions')?{completedContributions}:name.endsWith('/catalog')?{displayReportStatus:()=> 'Resolved'}:{default:'nav'}).default;
function render(){cursor=0;const tree=component();first=false;return tree}function nodes(n){if(Array.isArray(n))return n.flatMap(nodes);return n&&typeof n==='object'?[n,...nodes(n.props?.children)]:[]}
render();effect();await new Promise(resolve=>setImmediate(resolve));let tree=nodes(render());
assert.ok(tree.some(n=>n.props?.role==='alert'));assert.ok(!tree.some(n=>n.props?.children==='Loading your contributions…'));
const retry=tree.find(n=>n.type==='button'&&n.props.children==='Try again');assert.ok(retry);fail=false;retry.props.onClick();await new Promise(resolve=>setImmediate(resolve));tree=nodes(render());
assert.equal(requests,2);assert.ok(!tree.some(n=>n.props?.role==='alert'));assert.ok(tree.some(n=>n.props?.children==='Your contributions will appear here'));
console.log(JSON.stringify({passed:true,checks:13,scope:'Actual contribution selection and rendered error/retry flow; duplicate, private, removed and unconfirmed improvements excluded.'}));
