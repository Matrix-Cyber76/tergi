"use client";
import {useEffect,useState} from "react";
import {featureGe} from "../app/translations-features";
import {ge} from "../app/translations";
import {extraGe} from "../app/translations-extra";
export function useLanguage(){const [lang,setLang]=useState<"ka"|"en">("ka");useEffect(()=>{try{const saved=localStorage.getItem("georgia-language");if(saved==="ka"||saved==="en")setLang(saved)}catch{}},[]);useEffect(()=>{document.documentElement.lang=lang;document.title=lang==="ka"?"თერგი — ჩვენი უბნის პრობლემების რუკა":"Tergi — Community problems map"},[lang]);function change(value:"ka"|"en"){setLang(value);try{localStorage.setItem("georgia-language",value)}catch{}}const t=(s:string)=>lang==="ka"?(featureGe[s]||extraGe[s]||ge[s]||s):s;return {lang,t,change}}
