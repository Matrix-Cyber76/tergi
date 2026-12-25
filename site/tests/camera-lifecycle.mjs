import fs from 'node:fs';import vm from 'node:vm';import ts from 'typescript';import assert from 'node:assert/strict';
const jsx=(type,props)=>({type,props});
function harness(file,enabled=true){
 const slots=[],effects=[],listeners=new Map();let index=0,pending=[],resolveMedia,stopped=0,opened=0;const track={stop(){stopped++}},stream={getTracks:()=>[track]},document={hidden:false,addEventListener:(k,v)=>listeners.set(k,v),removeEventListener:k=>listeners.delete(k)};
 const same=(a,b)=>a&&b&&a.length===b.length&&a.every((v,i)=>Object.is(v,b[i]));
 function effect(fn,deps){const i=index++,old=effects[i];if(!old||!same(old.deps,deps))pending.push(()=>{old?.cleanup?.();effects[i]={deps,cleanup:fn()}})}
 const react={useRef:v=>{const i=index++;return slots[i]??(slots[i]={current:v})},useState:v=>{const i=index++;if(!(i in slots))slots[i]=typeof v==='function'?v():v;return [slots[i],next=>slots[i]=typeof next==='function'?next(slots[i]):next]},useEffect:effect,useLayoutEffect:effect};
 class AudioContext{resume(){return Promise.resolve()}close(){return Promise.resolve()}}
 const compiled={exports:{}};const props={enabled,photos:[],onChange(){},lang:'en',t:s=>s};
 vm.runInNewContext(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}}).outputText,{module:compiled,exports:compiled.exports,require:n=>n==='react'?react:n==='react/jsx-runtime'?{jsx,jsxs:jsx}:n.endsWith('/use-modal')?{useModal:()=>({current:null})}:n.endsWith('/video-limits')?{VIDEO_LIMITS:{bytes:8388608},isHD:()=>true}:new Proxy({default:'child'},{get:(o,k)=>o[k]||k}),navigator:{mediaDevices:{getUserMedia:()=>{opened++;return new Promise(resolve=>resolveMedia=resolve)}}},window:{AudioContext,MediaRecorder:class{}},HTMLCanvasElement:{prototype:{captureStream(){}}},document,URL:{createObjectURL:()=>'',revokeObjectURL(){}},setTimeout,clearTimeout,setInterval,clearInterval,cancelAnimationFrame(){}});
 function render(part={}){Object.assign(props,part);index=0;pending=[];const tree=compiled.exports.default(props);pending.forEach(fn=>fn());return tree}
 return {render,document,listeners,resolve(){resolveMedia(stream)},stopped:()=>stopped,opened:()=>opened,unmount(){for(const e of effects)e?.cleanup?.()}};
}
function nodes(n){return Array.isArray(n)?n.flatMap(nodes):n&&typeof n==='object'?[n,...nodes(n.props?.children)]:[]}
let checks=0;
for(const file of ['app/LiveCamera.tsx','app/VideoRecorder.tsx'])for(const reason of ['hidden','disabled','unmounted']){
 const h=harness(file),tree=h.render(),button=nodes(tree).find(n=>n.type==='button'&&(JSON.stringify(n.props?.children).includes('Open camera')||JSON.stringify(n.props?.children).includes('Without sound')))||nodes(tree).filter(n=>n.type==='button')[1];assert.ok(button,file);const work=button.props.onClick();assert.equal(h.opened(),1);
 if(reason==='hidden'){h.document.hidden=true;h.listeners.get('visibilitychange')()}else if(reason==='disabled')h.render({enabled:false});else h.unmount();
 h.resolve();await work;await Promise.resolve();assert.ok(h.stopped()>0,file+' must release delayed capture after '+reason);h.unmount();checks++;
}
console.log({passed:true,checks,scope:'Actual photo/video components: delayed permission responses after hiding, disabling or unmounting stop their tracks.'});
