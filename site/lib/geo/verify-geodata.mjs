import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
import path from "node:path";
import ts from "../../node_modules/typescript/lib/typescript.js";
const dir=path.dirname(decodeURIComponent(new URL(import.meta.url).pathname).replace(/^\/([A-Za-z]:)/,"$1"));
const modules={};
for(const name of ["country","index"]){
 const source=fs.readFileSync(path.join(dir,name+".ts"),"utf8");
 const compiled=ts.transpile(source,{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true});
 const compiledModule={exports:{}};
 vm.runInNewContext(compiled,{module:compiledModule,exports:compiledModule.exports,require:(p)=>p.endsWith(".json")?JSON.parse(fs.readFileSync(path.join(dir,p),"utf8")):modules.country},{filename:name+".js"});
 modules[name]=compiledModule.exports;
}
const {pointInGeorgia,municipalityAt}=modules.index;
const points=[
["Tbilisi",41.7151,44.8271,true,"Tbilisi"],
["Batumi",41.6168,41.6367,true,"Batumi"],
["Kutaisi",42.2679,42.6946,true,"Kutaisi"],
["Rustavi",41.5495,44.9932,true,"Rustavi"],
["Gori",41.9842,44.1158,true,"Gori"],
["Zugdidi",42.5088,41.8709,true,"Zugdidi"],
["Telavi",41.9198,45.4732,true,"Telavi"],
["Sokhumi",43.0,41.0234,true,null],
["Tskhinvali",42.2256,43.9686,true,null],
["Sochi",43.6028,39.7342,false,null],
["Grozny",43.3178,45.6949,false,null],
["Yerevan",40.1872,44.5152,false,null],
["Baku",40.4093,49.8671,false,null],
["Trabzon",41.0027,39.7168,false,null],
["Sea",42,40,false,null],
["Invalid",NaN,44,false,null],
];
for(const [name,lat,lng,inside,municipality] of points){
 assert.equal(pointInGeorgia(lat,lng),inside,name+" country");
 const matched=municipalityAt(lat,lng);
 assert.equal(matched?.name??null,municipality,name+" municipality");
 console.log(name+": "+inside+" / "+(matched?.name||"no municipality coverage"));
}
assert.equal(modules.index.municipalities.length,64);
console.log("PASS: 16 geographic fixtures; 64 normalized municipalities; occupied territories included in Georgia.");
