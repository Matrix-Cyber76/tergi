import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';import ts from 'typescript';import {createRequire} from 'node:module';import assert from 'node:assert/strict';import {execFileSync} from 'node:child_process';import ffmpeg from 'ffmpeg-static';
const require=createRequire(import.meta.url),cache=new Map();const {Input,BufferSource,MP4,WEBM}=require("mediabunny");function load(file){file=path.resolve(file);if(cache.has(file))return cache.get(file);const compiledModule={exports:{}};vm.runInNewContext(ts.transpile(fs.readFileSync(file,'utf8'),{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true}),{module:compiledModule,exports:compiledModule.exports,require:n=>n.startsWith('.')?load(path.resolve(path.dirname(file),n+'.ts')):require(n),Uint8Array,ArrayBuffer,DataView,BigInt,Math,Number,Error,Promise,console});cache.set(file,compiledModule.exports);return compiledModule.exports}
const {sanitizeVideo}=load('lib/videos.ts');
for(const [name,mime] of [['hd.mp4','video/mp4'],['hd.webm','video/webm'],['portrait.mp4','video/mp4'],['rotated.mp4','video/mp4'],['browser.mp4','video/mp4']]){const raw=new Uint8Array(fs.readFileSync('tests/fixtures/video/'+name));for(const sound of [true,false]){const result=await sanitizeVideo(raw,mime,sound);assert.ok(!Buffer.from(result.bytes).includes(Buffer.from('PRIVATE-VIDEO-GPS-SECRET')));const input=new Input({formats:[MP4,WEBM],source:new BufferSource(result.bytes)});const v=await input.getPrimaryVideoTrack();assert.equal(await v.getSquarePixelWidth(),name==='portrait.mp4'?720:1280);assert.equal(await v.getSquarePixelHeight(),name==='portrait.mp4'?1280:720);if(name==='rotated.mp4')assert.ok([90,270].includes(await v.getRotation()));assert.ok((await input.computeDuration())<=30.05);assert.equal((await input.getAudioTracks()).length,sound&&name!=='portrait.mp4'?1:0);const tags=await input.getMetadataTags();assert.deepEqual(Object.keys(tags),[]);input.dispose();if(process.env.TERGI_SKIP_FFMPEG!=="1")execFileSync(ffmpeg,['-v','error','-threads','1','-i','pipe:0','-fps_mode','passthrough','-enc_time_base','demux','-f','null','-'],{input:Buffer.from(result.bytes),windowsHide:true,timeout:20000});console.log('Sanitized',name,'sound',sound,result.bytes.length)}}
// This 16 second fixture exceeded the previous limit. Double its playback duration in memory.
const longer=fs.readFileSync("tests/fixtures/video/too-long.mp4");
assert.ok((await sanitizeVideo(new Uint8Array(longer),"video/mp4",false)).duration>15);
for(let at=longer.indexOf("mdhd");at>=0;at=longer.indexOf("mdhd",at+4)){
 const scale=at+(longer[at+4]===1?24:16);
 longer.writeUInt32BE(Math.floor(longer.readUInt32BE(scale)/2),scale);
}
const stretched=new Input({formats:[MP4],source:new BufferSource(longer)});
assert.ok(await stretched.computeDuration()>30);stretched.dispose();
await assert.rejects(sanitizeVideo(new Uint8Array(longer),"video/mp4",false),/at most 30/);
if(process.env.TERGI_SKIP_FFMPEG==="1")console.log("External FFmpeg decode omitted");
for(const name of ['too-small.mp4'])await assert.rejects(sanitizeVideo(new Uint8Array(fs.readFileSync('tests/fixtures/video/'+name)),'video/mp4',true));
for(const bytes of [new Uint8Array(80),new Uint8Array(12*1024*1024+1),new Uint8Array([0,0,0,8,102,116,121,112])])await assert.rejects(sanitizeVideo(bytes,'video/mp4',true));
console.log('Native video checks passed: MP4/WebM, portrait/landscape 720p, optional audio, regenerated metadata, length/dimensions and malformed/oversized rejection.');
