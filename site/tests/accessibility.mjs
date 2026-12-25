import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';import ts from 'typescript';
function compiled(file,extra={}){const compiledModule={exports:{}};vm.runInNewContext(ts.transpile(fs.readFileSync(file,'utf8'),{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}),{module:compiledModule,exports:compiledModule.exports,...extra});return compiledModule.exports}
const {statuses,reportStatusStyle}=compiled('lib/catalog.ts');
function luminance(hex){const channels=hex.replace('#','').match(/../g).map(s=>parseInt(s,16)/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4);return channels[0]*.2126+channels[1]*.7152+channels[2]*.0722}
function contrast(a,b){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
for(const status of [...statuses,'Open'])for(const reportType of ['Problem','Suggestion']){const style=reportStatusStyle({status,reportType});assert.ok(contrast(style.background,style.color)>=4.5,status+' must meet AA text contrast')}
const focusState={active:null};const listeners=new Map();
class Element{
 children=[];parentElement=null;inert=false;isConnected=true;attributes=new Map();style={overflow:''};focusable=false;
 constructor(focusable=false){this.focusable=focusable}
 append(...children){for(const child of children){child.parentElement=this;this.children.push(child)}return this}
 getClientRects(){return [1]}
 getAttribute(k){return this.attributes.get(k)??null}setAttribute(k,v){this.attributes.set(k,v)}removeAttribute(k){this.attributes.delete(k)}
 set tabIndex(v){this.attributes.set('tabindex',String(v))}
 contains(node){return node===this||this.children.some(child=>child.contains(node))}
 closest(){return this.inert?this:this.parentElement?.closest()??null}
 querySelectorAll(){return this.children.flatMap(child=>[...(child.focusable?[child]:[]),...child.querySelectorAll()])}
 focus(){focusState.active=this}
}
const body=new Element(),main=new Element(),launcher=new Element(true),untouched=new Element(),backdrop=new Element(),dialog=new Element(),first=new Element(true),last=new Element(true);untouched.inert=true;main.append(launcher);dialog.append(first,last);backdrop.append(dialog);body.append(main,untouched,backdrop);body.style.overflow='auto';launcher.focus();
const document={body,get activeElement(){return focusState.active},addEventListener(name,fn){if(!listeners.has(name))listeners.set(name,new Set());listeners.get(name).add(fn)},removeEventListener(name,fn){listeners.get(name)?.delete(fn)}};
const {activateModal}=compiled('lib/modal-accessibility.ts',{document,HTMLElement:Element});let parentClosed=0,childClosed=0;
const closeParent=activateModal(dialog,()=>parentClosed++);assert.equal(focusState.active,first);assert.equal(main.inert,true);assert.equal(body.style.overflow,'hidden');
function key(key,shiftKey=false){const event={key,shiftKey,defaultPrevented:false,preventDefault(){this.defaultPrevented=true},stopPropagation(){}};for(const fn of [...(listeners.get('keydown')||[])])fn(event);return event}
last.focus();assert.equal(key('Tab').defaultPrevented,true);assert.equal(focusState.active,first);key('Tab',true);assert.equal(focusState.active,last);
const innerBackdrop=new Element(),inner=new Element(),inside=new Element(true);inner.append(inside);innerBackdrop.append(inner);dialog.append(innerBackdrop);
const closeChild=activateModal(inner,()=>childClosed++);assert.equal(focusState.active,inside);assert.equal(first.inert,true);key('Escape');assert.equal(childClosed,1);assert.equal(parentClosed,0);closeChild();assert.equal(body.style.overflow,'hidden');assert.equal(first.inert,false);assert.equal(main.inert,true);assert.equal(focusState.active,last);
closeParent();assert.equal(main.inert,false);assert.equal(untouched.inert,true);assert.equal(body.style.overflow,'auto');assert.equal(focusState.active,launcher);assert.equal(dialog.getAttribute('tabindex'),null);
console.log('Passed: status text AA contrast, modal background isolation, keyboard wrapping, nested Escape handling, focus return and scroll restoration.');

const outer=new Element(),inner2=new Element(),button2=new Element(true);inner2.append(button2);outer.append(inner2);body.append(outer);const endInner=activateModal(inner2,()=>{}),endOuter=activateModal(outer,()=>{});assert.equal(focusState.active,button2);assert.equal(inner2.closest(),null);endOuter();assert.equal(body.style.overflow,'hidden');endInner();assert.equal(body.style.overflow,'auto');assert.equal(listeners.get('keydown').size,0);
