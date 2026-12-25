export type StyleLayer={id:string;type:string;source?:string;minzoom?:number;maxzoom?:number;filter?:unknown;layout?:Record<string,unknown>;paint?:Record<string,unknown>;"source-layer"?:string};
export type MapStyle=Record<string,unknown>&{layers:StyleLayer[]};
/** Touch devices pan with one finger; desktop wheel zoom keeps its modifier guard. */
export function cooperativeMapGestures(picker:boolean,fullscreen:boolean,touch:boolean){return !picker&&!fullscreen&&!touch}
/** A short, wrapped sea name fits the narrow strip of water in a phone overview. */
export function blackSeaLabel(width:number,lang:string){
 const narrow=width<600;
 return {text:lang==='ka'?(narrow?'შავი\nზღვა':'შავი ზღვა'):(narrow?'Black\nSea':'Black Sea'),size:narrow?16:20};
}
/** Apply geographic presentation before the renderer requests its first tiles. */
export function prepareMapStyle(input:MapStyle,land:unknown,lang:string):MapStyle{
 const style=structuredClone(input);
 // Optional world-scale raster relief costs six extra image requests at overview.
 // Vector terrain/roads/water remain; a failed relief tile must not delay the map.
 style.layers=style.layers.filter(layer=>layer.source!=='ne2_shaded');
 if(style.sources)delete (style.sources as Record<string,unknown>).ne2_shaded;
 // Resolve metadata on our origin so an empty cross-origin response cannot leave
 // a seemingly ready map showing only the country outline and report pins.
 for(const source of Object.values(style.sources||{}) as {url?:string}[])
  if(source.url==='https://tiles.openfreemap.org/planet')source.url='/map-assets/planet?v=20261125b';
 for(const layer of style.layers){
  layer.layout={...layer.layout};
  if(layer["source-layer"]==="boundary"||/^boundary[_-]/.test(layer.id)||layer.type==="symbol"&&/country|continent/i.test(layer.id)){layer.layout.visibility="none";continue}
  if(layer.type==="symbol"){
   layer.filter=layer.filter?["all",layer.filter,["within",land]]:["within",land];
   // Large settlements appear first. The overview itself stays free of city labels.
   if(/city|town|village|suburb|neighbou?rhood/i.test(layer.id)||layer.id==="label_other"){
    const level=/neighbou?rhood/i.test(layer.id)?12:/suburb/i.test(layer.id)?10.5:layer.id==="label_other"?10:/village/i.test(layer.id)?8.7:/town/i.test(layer.id)?7.1:5.4;
    layer.minzoom=level;
    if(/city/i.test(layer.id))layer.layout["symbol-sort-key"]=["coalesce",["get","rank"],100];
   }
   if(JSON.stringify(layer.layout["text-field"])?.includes("name"))layer.layout["text-field"]=lang==="ka"?["coalesce",["get","name:ka"],["get","name"]]:["coalesce",["get","name:en"],["get","name:latin"],["get","name"]];
  }
  if(layer.type==="fill"&&layer.id.includes("water")&&!layer.id.includes("waterway"))layer.paint={...layer.paint,"fill-color":"#c8dfe4"};
  if(layer.type==="fill"&&layer.id.includes("park"))layer.paint={...layer.paint,"fill-color":"#dde8d5"};
 }
 return style;
}
export function changedMapSize(previous:{width:number;height:number}|null,width:number,height:number){return width>0&&height>0&&(!previous||Math.abs(previous.width-width)>=1||Math.abs(previous.height-height)>=1)}
