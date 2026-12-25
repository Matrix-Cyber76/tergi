"use client";
import {useState,useEffect,useRef} from "react";
import {SwitchCamera,Flashlight} from "lucide-react";
type Range={min:number;max:number;step?:number};
type Options={zoom?:Range;torch?:boolean};
export default function CameraTools({track,lang,flip}:{track?:MediaStreamTrack;lang:string;flip?:()=>void}){
 const ka=lang==="ka";
 const [multiple,setMultiple]=useState(false),[error,setError]=useState(false),[busy,setBusy]=useState(false);
 const [,render]=useState(0);
 const lock=useRef(false);
 useEffect(()=>{let live=true;void navigator.mediaDevices?.enumerateDevices?.().then(devices=>{if(live)setMultiple(devices.filter(d=>d.kind==="videoinput").length>1)}).catch(()=>{});return()=>{live=false}},[]);
 if(!track||track.readyState!=="live")return null;
 const caps=(track.getCapabilities?.()??{}) as Options,settings=track.getSettings() as MediaTrackSettings&{zoom?:number;torch?:boolean};
 const zoom=caps.zoom&&caps.zoom.max>caps.zoom.min?caps.zoom:null;
 if(!zoom&&!caps.torch&&!(multiple&&flip))return null;
 async function change(value:{zoom?:number;torch?:boolean}){
  if(lock.current||!track)return;
  lock.current=true;setBusy(true);setError(false);
  try{await track.applyConstraints({...track.getConstraints(),advanced:[{...(zoom?{zoom:settings.zoom}:{}),...(caps.torch?{torch:settings.torch}:{}),...value} as MediaTrackConstraintSet]});render(i=>i+1)}
  catch{setError(true)}finally{lock.current=false;setBusy(false)}
 }
 return <div className="lens-tools" role="group" aria-label={ka?"კამერის მართვა":"Camera controls"}>
 {multiple&&flip&&<button type="button" disabled={busy} onClick={flip} aria-label={ka?"კამერის გადართვა":"Switch camera"}><SwitchCamera/></button>}
 {caps.torch&&<button type="button" disabled={busy} onClick={()=>void change({torch:!settings.torch})} aria-pressed={!!settings.torch} aria-label={ka?"განათება":"Torch"}><Flashlight/></button>}
 {zoom&&<><input type="range" min={zoom.min} max={zoom.max} step={zoom.step||0.1} value={settings.zoom??zoom.min} aria-label={ka?"მიახლოება":"Zoom"} onChange={e=>void change({zoom:e.target.valueAsNumber})}/><output>{(settings.zoom??zoom.min).toFixed(1)}×</output></>}
 {error&&<span role="alert">{ka?"პარამეტრი ვერ შეიცვალა":"Setting unavailable"}</span>}</div>
}
