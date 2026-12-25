"use client";
import {useEffect,useRef,useState} from "react";
import {Navigation,LoaderCircle,X} from "lucide-react";
import {requestMapLocation,type MapLocation} from "../lib/map-geolocation";

export default function MyLocationButton({t,onLocation,onClear}:{t:(s:string)=>string;onLocation:(p:MapLocation)=>void;onClear:()=>void}) {
  const [busy,setBusy]=useState(false),[message,setMessage]=useState(""),[accuracy,setAccuracy]=useState<number|null>(null);
  const generation=useRef(0);
  useEffect(()=>()=>{generation.current++},[]);
  async function locate(){
    const request=++generation.current;setBusy(true);setMessage("Finding your location…");setAccuracy(null);onClear();
    try {const location=await requestMapLocation(navigator.geolocation,window.isSecureContext);if(request!==generation.current)return;onLocation(location);setAccuracy(Math.round(location.accuracy));setMessage("Your location is shown only on this device. Shared links keep the previous map view.");}
    catch(error){if(request===generation.current)setMessage(error instanceof Error?error.message:"Your location is unavailable. Check your device’s location services and try again.");}
    finally{if(request===generation.current)setBusy(false)}
  }
  return <><button type="button" onClick={locate} disabled={busy} aria-busy={busy} aria-label={t(busy?"Finding your location…":"My location")} title={t("My location")}>{busy?<LoaderCircle size={21} className="spin"/>:<Navigation size={21}/>}</button>{message&&<div className="my-location-message" role="status"><span>{t(message)}{accuracy!==null&&<> {t("GPS accuracy")}: ±{accuracy} m.</>}</span>{!busy&&<button className="location-message-close" type="button" onClick={()=>setMessage("")} aria-label={t("Dismiss message")}><X size={16}/></button>}</div>}</>;
}
