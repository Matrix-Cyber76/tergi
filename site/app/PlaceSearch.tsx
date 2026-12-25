"use client";
import {useEffect,useRef,useState} from "react";
import {Search,X} from "lucide-react";
import {request} from "../lib/browser-store";
export default function PlaceSearch({t,onSelect}:{t:(s:string)=>string;onSelect:(point:{lat:number;lng:number;label:string})=>void}){
 const [query,setQuery]=useState(""),[results,setResults]=useState<any[]>([]),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const generation=useRef(0);useEffect(()=>()=>{generation.current++},[]);
 function changeQuery(value:string){generation.current++;setQuery(value);setResults([]);setError("");setBusy(false)}
 async function search(){if(busy||query.trim().length<3)return;const current=++generation.current;setBusy(true);setError("");try{const data=await request("search",{q:query,lang:document.documentElement.lang==="ka"?"ka":"en"});if(current!==generation.current)return;setResults(data.results);if(!data.results.length)setError("No place found. Try a nearby landmark or use the map.")}catch(e:any){if(current===generation.current)setError(e.message)}finally{if(current===generation.current)setBusy(false)}}
 return <div className="place-search"><div className="place-search-field"><input aria-label={t("Search address or landmark")} value={query} onChange={e=>changeQuery(e.target.value)} placeholder={t("Street, school, park, or village")} onKeyDown={e=>{if(e.key==="Enter"){e.preventDefault();search()}}}/><button type="button" className="outline" disabled={busy||query.trim().length<3} onClick={search} aria-label={t("Search places")}><Search size={18}/></button></div>{error&&<p className="fine" role="status">{t(error)}</p>}{results.length>0&&<div className="place-results">{results.map((r,i)=><button type="button" key={i} onClick={()=>{onSelect(r);setResults([]);setQuery(r.label)}}>{r.label}</button>)}<small>Photon · © OpenStreetMap</small></div>}<details className="search-privacy"><summary>{t("Search privacy")}</summary><p>{t("Only a search you submit is sent through the server to Photon, using OpenStreetMap data. Your current GPS position is not sent to the search service. Avoid entering personal or confidential information.")}</p></details></div>
}
