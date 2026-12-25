import {localTestURL} from "./local-only.mjs";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {randomUUID} from "node:crypto";
import {execFileSync} from "node:child_process";
const base=localTestURL(5173),owner="fixture:scale:"+randomUUID(),groups=["Roads & movement","Waste & cleanliness","Water & drainage","Public spaces & infrastructure","Buildings & public safety","Animals & environmental concerns","Other / not sure"],count=2005;
function sql(contents,name){const file=path.resolve("outputs/"+name+".sql");fs.writeFileSync(file,contents);execFileSync(process.execPath,["--import","./scripts/sites-env.mjs","./node_modules/wrangler/bin/wrangler.js","d1","execute","DB","--local","--config","dist/server/wrangler.json","--persist-to",".wrangler/state","--file",file],{stdio:"pipe",timeout:30000})}
const rows=[];for(let i=0;i<count;i++){const status=["Reported","Under review","Assigned","Resolved"][i%4],category=groups[i%7],created=new Date(Date.now()-(i%120)*86400000).toISOString();rows.push("('"+randomUUID()+"','Local scale fixture "+i+"','Synthetic local data only; never deploy.','"+category+"','Tbilisi test',"+(41.700+(i%50)*.00015)+","+(44.78+Math.floor(i/50)*.00015)+",'"+owner+"','"+status+"','"+created+"','Published','Tbilisi','"+(status==="Resolved"?"Moderator verified":"Unverified")+"','"+new Date().toISOString()+"')")}
let statements="";for(let i=0;i<rows.length;i+=100)statements+="INSERT INTO reports(id,title,description,category,place,lat,lng,owner,status,created,moderation,municipality,verification,updated) VALUES"+rows.slice(i,i+100).join(",")+";\n";
try{sql(statements,"scale-seed");const get=async(path)=>{const response=await fetch(base+"/api/v2/"+path);const data=await response.json();assert.equal(response.status,200,JSON.stringify(data));return data};
const reports=await get("reports");assert.ok(reports.total>=count);assert.equal(reports.reports.length,40);assert.equal(reports.hasMore,true);
const beyond=await get("reports?page=50");assert.ok(beyond.reports.length>0,"Older rows beyond 2,000 remain accessible");
const map=await get("map?bbox=44.7,41.6,45,41.9");assert.equal(map.aggregated,true);assert.ok(map.points.reduce((n,p)=>n+p.count,0)>=count);assert.ok(map.points.length<500);for(const point of map.points)assert.equal(groups.reduce((sum,_,i)=>sum+point["g"+i],0),point.count,"Cluster category counts match total");
assert.ok((await get("reports?age=months")).total>0);assert.ok((await get("reports?category="+encodeURIComponent(groups[1]))).reports.every(r=>r.category===groups[1]));
assert.ok((await get("reports?age=week")).total<reports.total);
console.log(JSON.stringify({passed:true,fixtures:count,paginationBeyond2000:true,clusterGroups:map.points.length,categoryTotalsVerified:true,ageFiltersVerified:true,scope:"Local fixture database only."},null,2));
}finally{sql("DELETE FROM reports WHERE owner='"+owner+"';","scale-cleanup")}
