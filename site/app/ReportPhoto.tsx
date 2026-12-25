"use client";
import Image from "next/image";
import {useState} from "react";
import {ImageOff} from "lucide-react";
export default function ReportPhoto({id,alt,className=""}:{id?:string;alt:string;className?:string}){const [failed,setFailed]=useState(false);return id&&!failed?<Image unoptimized className={className} src={"/api/photos/"+id+"?size=small"} alt={alt} width={400} height={280} loading="lazy" decoding="async" onError={()=>setFailed(true)}/>:<span className={"photo-placeholder "+className} role="img" aria-label={alt}><ImageOff size={25}/></span>}
