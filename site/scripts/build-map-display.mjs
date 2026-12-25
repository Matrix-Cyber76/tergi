import fs from 'node:fs';
// One request for visual geography. Exact border, occupation line and outside mask
// coordinates are preserved. Only the label-clipping polygon is simplified (about
// 55 m); it never participates in reporting validation or boundary rendering.
const read=name=>JSON.parse(fs.readFileSync('public/data/'+name+'.geojson','utf8'));
function distance2(p,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],t=dx||dy?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy))):0;return (p[0]-a[0]-t*dx)**2+(p[1]-a[1]-t*dy)**2}
function simplify(points,tolerance=.0005){
  if(points.length<=4)return points;
  const keep=new Set([0,points.length-1]),stack=[[0,points.length-1]];
  while(stack.length){const [a,b]=stack.pop();let furthest=-1,d=tolerance*tolerance;for(let i=a+1;i<b;i++){const next=distance2(points[i],points[a],points[b]);if(next>d){d=next;furthest=i}}if(furthest>=0){keep.add(furthest);stack.push([a,furthest],[furthest,b])}}
  const result=points.filter((_,i)=>keep.has(i));return result.length>=4?result:points;
}
const land=read('georgia-country');
for(const feature of land.features){const g=feature.geometry;g.coordinates=g.type==='Polygon'?g.coordinates.map(r=>simplify(r)):g.coordinates.map(p=>p.map(r=>simplify(r)))}
const bundle={land,overlays:{outside:read('georgia-black-sea-outside-mask'),internal:read('georgia-internal-boundaries'),border:read('georgia-land-border')}};
fs.writeFileSync('public/maps/georgia-display.json',JSON.stringify(bundle));
console.log('Display bundle bytes:',JSON.stringify(bundle).length,'label polygon bytes:',JSON.stringify(land).length);
