type Leaf={geometry?:{coordinates?:unknown}};
/** Use exact leaf positions rather than a low-zoom cluster's rounded center. */
export function clusterCamera(leaves:Leaf[]){
 const points=leaves.slice(0,1600).flatMap(leaf=>{const p=leaf.geometry?.coordinates;return Array.isArray(p)&&p.length>=2&&typeof p[0]==='number'&&typeof p[1]==='number'&&Number.isFinite(p[0])&&Number.isFinite(p[1])&&Math.abs(p[0])<=180&&Math.abs(p[1])<=85?[[p[0],p[1]] as [number,number]]:[]});
 if(!points.length)return null;
 const west=Math.min(...points.map(p=>p[0])),east=Math.max(...points.map(p=>p[0])),south=Math.min(...points.map(p=>p[1])),north=Math.max(...points.map(p=>p[1]));
 return east-west<1e-7&&north-south<1e-7?{center:points[0]}:{bounds:[[west,south],[east,north]] as [[number,number],[number,number]]};
}
