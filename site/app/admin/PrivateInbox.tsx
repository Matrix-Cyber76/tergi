"use client";
import {useState,useEffect} from "react";
import {adminRequest} from "./api";
type Letter={id:string;message:string;day:string;seen:number};
type Page={items:Letter[];more:boolean;unread:number};
export default function PrivateInbox({lang}:{lang:string}){
 const ka=lang==="ka";
 const [page,go]=useState(0),[data,set]=useState<Page|null>(null),[refresh,reload]=useState(0),[failed,error]=useState(false),[busy,save]=useState(false);
 useEffect(()=>{
  const c=new AbortController();
  adminRequest<Page>("admin/letters?page="+page,undefined,c.signal).then(v=>{if(!c.signal.aborted){set(v);error(false)}}).catch(()=>{if(!c.signal.aborted)error(true)});
  return()=>c.abort()
 },[page,refresh]);
 async function mark(id:string){
  save(true);
  try{await adminRequest("admin/letters",{id});reload(v=>v+1)}catch{error(true)}finally{save(false)}
 }
 return <details className="private-inbox" onToggle={e=>{if(e.currentTarget.open)reload(v=>v+1)}}>
 <summary>{ka?"წერილები":"Messages"} {data&&" · "+data.unread+(ka?" ახალი":" unread")}</summary>
 <button className="outline" onClick={()=>reload(v=>v+1)}>{ka?"განახლება":"Refresh"}</button>
 {failed&&<p role="alert">{ka?"ვერ განახლდა. სცადე ხელახლა.":"Update failed. Try again."}</p>}
 {data&&!data.items.length&&<p>{ka?"წერილები ჯერ არ არის.":"No messages yet."}</p>}
 {data?.items.map(m=><article key={m.id}><b>{m.day} · {m.seen?(ka?"წაკითხული":"Read"):(ka?"ახალი":"New")}</b><p dir="auto">{m.message}</p>
 {!m.seen&&<button disabled={busy} className="outline" onClick={()=>mark(m.id)}>{ka?"წაკითხულად მონიშვნა":"Mark as read"}</button>}</article>)}
 {page>0&&<button className="outline" onClick={()=>go(page-1)}>{ka?"წინა":"Previous"}</button>}
 {data?.more&&<button className="outline" onClick={()=>go(page+1)}>{ka?"შემდეგი":"Next"}</button>}
 </details>
}
