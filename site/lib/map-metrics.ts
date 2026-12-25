let attempt=0;
/** Local browser timings only: no network requests, locations, report IDs or users. */
export function mapStartupMetrics(clock:Pick<Performance,'mark'|'measure'>|undefined=typeof performance==='undefined'?undefined:performance){
 const prefix='tergi-map-'+(++attempt),seen=new Set<string>();let active=true;
 try{clock?.mark(prefix+':start')}catch{}
 return {mark(stage:'controls-ready'|'tiles-ready'){
  if(!active||seen.has(stage))return;seen.add(stage);
  try{clock?.mark(prefix+':'+stage);clock?.measure(prefix+':'+stage+'-duration',prefix+':start',prefix+':'+stage)}catch{}
 },stop(){active=false}};
}
