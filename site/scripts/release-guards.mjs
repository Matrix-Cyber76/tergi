import fs from 'node:fs';import path from 'node:path';import {createHash} from 'node:crypto';
const excluded=new Set(['.git','node_modules','dist','.next','.vinext','.wrangler','.sites-runtime','outputs','work','.codex','.agents']);
export function sourceFile(file){return !file.split(/[\\/]/).some(part=>excluded.has(part)||/^\.env|^\.dev\.vars|\.pem$|\.sqlite(?:-|$)|tsconfig\.tsbuildinfo$/.test(part))}
export function sourceDigest(root=process.cwd()){
 const hash=createHash('sha256');function visit(dir){for(const entry of fs.readdirSync(path.join(root,dir),{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))){const relative=path.join(dir,entry.name);if(!sourceFile(relative)||entry.isSymbolicLink())continue;if(entry.isDirectory())visit(relative);else{hash.update(relative.replaceAll('\\','/')+'\0');hash.update(fs.readFileSync(path.join(root,relative)))}}}visit('');return hash.digest('hex');
}
export function validateMobile(evidence,report){
 if(evidence.sourceDigest!==report.sourceDigest||Date.parse(evidence.checkedAt)<Date.parse(report.startedAt))throw Error('Mobile evidence is stale or belongs to different source');
 if(evidence.width>360||evidence.height>700||evidence.width<280||evidence.height<500||!['ka','en'].every(lang=>evidence.languages?.includes(lang)))throw Error('Check a narrow, short viewport in both languages');
 for(const check of ['mapReady','fullscreenAndBack','manualPin','pageAndWizardScroll','previewThenDetails','keyboardFocus','largeText','reducedMotion','permissionError'])if(evidence.checks?.[check]!==true)throw Error('Missing mobile check: '+check);
 if(!evidence.screenshots?.length)throw Error('Screenshots are required');
 for(const file of evidence.screenshots){const resolved=path.resolve(file),outputs=path.resolve('outputs')+path.sep;if(!resolved.startsWith(outputs)||!fs.existsSync(resolved)||!fs.statSync(resolved).size)throw Error('Screenshot must exist under local outputs')}
 return true;
}
