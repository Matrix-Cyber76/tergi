import fs from "node:fs";
import path from "node:path";
const dir=path.dirname(decodeURIComponent(new URL(import.meta.url).pathname).replace(/^\/([A-Za-z]:)/,"$1"));
const read=n=>JSON.parse(fs.readFileSync(path.join(dir,"ocha-source",n+".geojson"),"utf8"));
const sq=(p,a,b)=>{let x=a[0],y=a[1],dx=b[0]-x,dy=b[1]-y;const den=dx*dx+dy*dy;if(den){const t=((p[0]-x)*dx+(p[1]-y)*dy)/den;if(t>1){x=b[0];y=b[1]}else if(t>0){x+=dx*t;y+=dy*t}}return (p[0]-x)**2+(p[1]-y)**2};
function simplify(ring,epsilon){if(ring.length<=4)return ring;const keep=new Uint8Array(ring.length);keep[0]=keep[ring.length-1]=1;const stack=[[0,ring.length-1]],lim=epsilon*epsilon;while(stack.length){const [first,last]=stack.pop();let max=lim,index=-1;for(let i=first+1;i<last;i++){const d=sq(ring[i],ring[first],ring[last]);if(d>max){index=i;max=d}}if(index>=0){keep[index]=1;stack.push([first,index],[index,last])}}const result=ring.filter((_,i)=>keep[i]).map(p=>p.map(x=>+x.toFixed(6)));return result.length>=4?result:ring.map(p=>p.map(x=>+x.toFixed(6)))}
const normalize=(g,epsilon)=>({type:g.type,coordinates:g.type==="Polygon"?g.coordinates.map(r=>simplify(r,epsilon)):g.coordinates.map(p=>p.map(r=>simplify(r,epsilon)))});
function bbox(g){const points=g.type==="Polygon"?g.coordinates.flat():g.coordinates.flat(2);return [Math.min(...points.map(p=>p[0])),Math.min(...points.map(p=>p[1])),Math.max(...points.map(p=>p[0])),Math.max(...points.map(p=>p[1]))]}
const source0=read("geo_admin0").features[0],country=normalize(source0.geometry,.00007);
const source1=read("geo_admin1").features;
const source2=read("geo_admin2").features;
const merged=["Akhaltsikhe","Ambrolauri","Gori","Mtskheta","Ozurgeti","Telavi","Zugdidi"];
const municipalities=source2.filter(f=>!merged.some(n=>f.properties.adm2_name===n+" City")).map(f=>{
 const p=f.properties,others=source2.filter(c=>c.properties.adm2_name===p.adm2_name+" City"&&merged.includes(p.adm2_name));
 const polygons=[f,...others].flatMap(c=>c.geometry.type==="Polygon"?[c.geometry.coordinates]:c.geometry.coordinates);
 const geometry=normalize({type:"MultiPolygon",coordinates:polygons},.0003);
 return {id:p.adm2_pcode,name:p.adm2_name,nameKa:p.adm2_name1,region:p.adm1_name,regionKa:p.adm1_name1,approximate:true,bbox:bbox(geometry),geometry};
});
const tbilisi=source1.find(f=>f.properties.adm1_name==="Tbilisi"),tg=normalize(tbilisi.geometry,.0003);
municipalities.push({id:"GE11",name:"Tbilisi",nameKa:"თბილისი",region:"Tbilisi",regionKa:"თბილისი",approximate:true,bbox:bbox(tg),geometry:tg});
municipalities.sort((a,b)=>a.name.localeCompare(b.name));
const result={country:{...country,bbox:bbox(country)},municipalities};
fs.writeFileSync(path.join(dir,"country.json"),JSON.stringify(result.country));fs.writeFileSync(path.join(dir,"municipalities.json"),JSON.stringify(result.municipalities));
const out=path.resolve(dir,"../../public/data");fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(out,"georgia-country.geojson"),JSON.stringify({type:"FeatureCollection",features:[{type:"Feature",properties:{name:"Georgia",nameKa:"საქართველო",source:"OCHA COD-AB Georgia",license:"CC BY 3.0 IGO"},geometry:country}]}));
fs.writeFileSync(path.join(out,"georgia-municipalities.geojson"),JSON.stringify({type:"FeatureCollection",features:municipalities.map(({geometry,bbox,...properties})=>({type:"Feature",id:properties.id,properties,geometry}))}));
console.log(JSON.stringify({countryAreaSqKm:source0.properties.area_sqkm,municipalities:municipalities.length,serverBytes:JSON.stringify(result).length}));
