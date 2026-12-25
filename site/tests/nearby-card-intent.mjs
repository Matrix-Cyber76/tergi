import fs from 'node:fs';import vm from 'node:vm';import ts from 'typescript';import assert from 'node:assert/strict';
// Exercise the actual component handlers with controlled hooks and timers.
const refs=[],pending=new Map(),opened=[],selected=[];let stateIndex=0,timerId=0,checks=0;
const jsx=(type,props)=>({type,props});const compiledModule={exports:{}};
vm.runInNewContext(ts.transpileModule(fs.readFileSync('app/NearbyCards.tsx','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}}).outputText,{
 module:compiledModule,exports:compiledModule.exports,Math,
 setTimeout:fn=>{pending.set(++timerId,fn);return timerId},clearTimeout:id=>pending.delete(id),
 require:name=>name==='react'?{useEffect(){},useState:value=>[stateIndex++===0?false:value,()=>{}],useRef:value=>{const ref={current:value};refs.push(ref);return ref}}:name==='react/jsx-runtime'?{jsx,jsxs:jsx,Fragment:'fragment'}:name.endsWith('/catalog')?{displayReportStatus:()=> 'Reported'}:name.endsWith('/public-interface')?{visibleSpot:()=>true}:name==='./ReportPhoto'?{default:()=>null}:null,
});
const reports=['first','second'].map(id=>({id,photos:[],title:id,place:'Local fixture',status:'Reported'}));
const tree=compiledModule.exports.default({reports,selected:reports[0],t:s=>s,bbox:'',loading:false,error:'',onRetry(){},onSelect:id=>selected.push(id),onOpen:id=>opened.push(id),onDetails:()=>opened.push('selected')});
function nodes(node){if(Array.isArray(node))return node.flatMap(nodes);if(!node||typeof node!=='object')return [];return [node,...nodes(node.props?.children)]}
const all=nodes(tree),rail=all.find(n=>n.props?.className==='nearby-rail'),cards=all.filter(n=>n.props?.className==='nearby-select');
refs[0].current={offsetLeft:0,scrollLeft:100,querySelectorAll:()=>reports.map((r,i)=>({offsetLeft:i*100,dataset:{nearbyId:r.id}}))};
function swipe(){rail.props.onPointerDown();rail.props.onScroll();assert.equal(pending.size,1);checks++}
function runTimers(){for(const [id,fn]of [...pending]){pending.delete(id);fn()}}
swipe();cards[0].props.onClick();assert.deepEqual(opened,['first']);assert.equal(pending.size,0);runTimers();assert.deepEqual(selected,[]);checks+=3;
swipe();runTimers();assert.deepEqual(selected,['second']);assert.deepEqual(opened,['first']);checks+=2;
swipe();all.find(n=>n.type==='button'&&n.props.children==='Open details').props.onClick();assert.equal(pending.size,0);assert.deepEqual(opened,['first','selected']);checks+=2;
swipe();all.find(n=>n.props?.['aria-label']==='Next report').props.onClick();assert.equal(pending.size,0);assert.deepEqual(selected,['second','second']);checks+=2;
console.log(JSON.stringify({passed:true,checks,scope:'Actual nearby-card handlers: taps open details, swipes only select, pending swipe callbacks cannot override explicit opening or navigation.'}));
