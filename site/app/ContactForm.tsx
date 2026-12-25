"use client";
import {useRef,useState} from "react";
import {request,solveChallenge} from "../lib/browser-store";
export default function ContactForm({lang}:{lang:string}){
 const ka=lang==="ka",key=useRef(""),lock=useRef(false);
 const [value,setValue]=useState(""),[state,set]=useState<"idle"|"busy"|"sent"|"error">("idle");
 async function send(){
  if(lock.current||!value.trim()||value.length>2000)return;
  lock.current=true;set("busy");
  try{
   if(!key.current)key.current=crypto.randomUUID();
   const result=await request("contact",{message:value.trim(),key:key.current,...await solveChallenge()});
   if(result.received!==true)throw Error();
   setValue("");key.current="";set("sent");
  }catch{set("error")}finally{lock.current=false}
 }
 return <section id="contact" className="contact-note"><h2>{ka?"მოგვწერე":"Contact us"}</h2>
 <p id="contact-info">{ka?"წერილს მხოლოდ საიტის ადმინისტრატორი ნახავს. ელფოსტა არ გჭირდება. აქ პასუხს ვერ მიიღებ. ნუ მიუთითებ პირად მონაცემებს ან აღდგენის ბმულს.":"Only the site administrator can read this message. No email needed. You won’t receive a reply here. Leave out personal details and recovery links."}</p>
 <form onSubmit={e=>{e.preventDefault();void send()}}>
 <label>{ka?"წერილი":"Message"}<textarea value={value} readOnly={state==="busy"} required rows={4} maxLength={2000} aria-describedby="contact-info" onChange={e=>{setValue(e.target.value);key.current="";set("idle")}}/></label>
 <div><button className="primary" disabled={!value.trim()||state==="busy"}>{state==="busy"?(ka?"იგზავნება…":"Sending…"):(ka?"წერილის გაგზავნა":"Send message")}</button><small>{value.length}/2000</small></div>
 <p role="status">{state==="sent"?(ka?"წერილი ადმინისტრატორის საფოსტო ყუთშია.":"Message delivered to the administrator’s inbox."):state==="error"?(ka?"მიღება ვერ დადასტურდა. ცოტა ხანში სცადე ხელახლა.":"Delivery unconfirmed. Please try again later."):""}</p>
 </form></section>
}
