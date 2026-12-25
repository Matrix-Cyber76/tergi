"use client";
import {useState,useEffect} from "react";
type InstallEvent=Event&{prompt:()=>Promise<void>;userChoice:Promise<{outcome:string}>};
export default function InstallApp({lang}:{lang:string}){
 const ka=lang==="ka";
 const [event,setEvent]=useState<InstallEvent|null>(null),[installed,setInstalled]=useState(false);
 useEffect(()=>{
  if("serviceWorker" in navigator)void navigator.serviceWorker.register("/offline-worker.js").catch(()=>{});
  const capture=(e:Event)=>{e.preventDefault();setEvent(e as InstallEvent)};
  const done=()=>setInstalled(true);
  if(matchMedia("(display-mode: standalone)").matches)done();
  window.addEventListener("beforeinstallprompt",capture);window.addEventListener("appinstalled",done);
  return()=>{window.removeEventListener("beforeinstallprompt",capture);window.removeEventListener("appinstalled",done)};
 },[]);
 if(installed)return null;
 return <details className="install-help"><summary>{ka?"მთავარ ეკრანზე დამატება":"Add to home screen"}</summary>
 {event?<button type="button" className="outline" onClick={async()=>{try{await event.prompt();if((await event.userChoice).outcome==="accepted")setInstalled(true)}catch{}finally{setEvent(null)}}}>{ka?"თერგის დაყენება":"Install Tergi"}</button>:<p>{ka?"iPhone-ზე Safari-ში აირჩიე „გაზიარება“ → „მთავარ ეკრანზე დამატება“. Android-ზე გახსენი Chrome-ის მენიუ ⋮ და აირჩიე „მთავარ ეკრანზე დამატება“.":"On iPhone, use Safari → Share → Add to Home Screen. On Android, use Chrome → ⋮ → Add to Home screen."}</p>}</details>
}
