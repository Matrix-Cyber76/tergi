import fs from 'node:fs';import vm from 'node:vm';import ts from 'typescript';import assert from 'node:assert/strict';
const jsx=(type,props)=>({type,props}),compiledModule={exports:{}};let checks=0;
vm.runInNewContext(ts.transpileModule(fs.readFileSync('app/ReportSheet.tsx','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}}).outputText,{module:compiledModule,exports:compiledModule.exports,require:name=>name==='react/jsx-runtime'?{jsx,jsxs:jsx}:name==='lucide-react'?{FileText:'icon',X:'icon',CheckCircle2:'icon',MapPin:'icon'}:name.endsWith('/catalog')?{displayReportStatus:()=> 'Reported',statusColor:()=> '#245c46',reportStatusStyle:()=>({background:'#245c46',color:'#ffffff'})}:name.endsWith('/explore')?{formatReportDate:()=> '22 November 2026'}:name==='./ReportPhoto'?{default:'photo'}:null});
function nodes(node){if(Array.isArray(node))return node.flatMap(nodes);return node&&typeof node==='object'?[node,...nodes(node.props?.children)]:[]}
for(const lang of ['ka','en']){
 let expanded=false,closed=false;
 const tree=compiledModule.exports.default({report:{id:'fixture',title:'Preview fixture',status:'Reported',photos:[],place:'Tbilisi',created:'2026-11-22'},lang,t:s=>s,onExpand:()=>expanded=true,onClose:()=>closed=true,onLocate(){}});
 const all=nodes(tree),more=all.find(n=>n.props?.className==='primary peek-open');
 assert.equal(expanded,false);assert.ok(more);assert.equal(more.props['aria-haspopup'],'dialog');assert.ok(more.props.children.includes(lang==='ka'?'ვრცლად':'More details'));checks+=4;
 more.props.onClick();assert.equal(expanded,true);assert.equal(closed,false);checks+=2;
 all.find(n=>n.props?.['aria-label']==='Close selected report').props.onClick();assert.equal(closed,true);checks++;
}
console.log(JSON.stringify({passed:true,checks,scope:'Actual preview component in both languages: full details open only through the explicit More details action; independent close control.'}));
