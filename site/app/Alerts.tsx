"use client";
import {useEffect,useState} from "react";
import {request} from "../lib/browser-store";
import {areaBox,newIds} from "../lib/alert-state";

export async function notify(scope:string,lang:string){
 try{
  if(localStorage.getItem("alerts-"+scope)!=="on"||!("Notification"in window)||Notification.permission!=="granted")return;
  const ka=lang==="ka",title=ka?"თერგი":"Tergi";
  const options={tag:"tergi-"+scope,body:ka?"ახალი ინფორმაციაა. გახსენი თერგი.":"New activity. Open Tergi to review.",data:{scope}};
  const reg="serviceWorker"in navigator?await navigator.serviceWorker.getRegistration():null;
  if(reg?.active)await reg.showNotification(title,options);else new Notification(title,options);
 }catch{/* In-page notice remains available. */}
}

export function AlertSwitch({lang,staff=false}:{lang:string;staff?:boolean}){
 const [enabled,set]=useState(false),[failed,fail]=useState(false);
 const key="alerts-"+(staff?"staff":"public"),ka=lang==="ka";
 useEffect(()=>{try{set(localStorage.getItem(key)==="on"&&"Notification"in window&&Notification.permission==="granted")}catch{}},[key]);
 async function toggle(){
  try{
   fail(false);
   if(enabled){localStorage.removeItem(key);set(false);return}
   if(!("Notification"in window)||await Notification.requestPermission()!=="granted"){fail(true);return}
   localStorage.setItem(key,"on");set(true);
  }catch{fail(true)}
 }
 return <div className="notify-switch"><button type="button" className="outline" onClick={toggle} aria-pressed={enabled}>
 {enabled?(ka?"შეტყობინებების გამორთვა":"Disable notifications"):(ka?"შეტყობინებების ჩართვა":"Enable notifications")}</button>
 <small>{failed?(ka?"ბრაუზერმა შეტყობინებები არ დაუშვა. სიახლეები აქ გამოჩნდება.":"Notifications unavailable. Updates will appear here."):(ka?"მუშაობს ამ გვერდის გახსნისას.":"Works while this page is open.")}</small></div>
}

type Area={box:string;ids:string[];label:string};
const areaKey="tergi-area-v1";
export default function AreaAlerts({bounds,lang,apply,disabled,onNotice}:{bounds:string;lang:string;apply:(box:string)=>void;disabled:boolean;onNotice:(msg:string)=>void}){
 const [area,set]=useState<Area|null>(null),[pending,busy]=useState(false),[error,fail]=useState(false);
 const ka=lang==="ka",box=areaBox(bounds);
 useEffect(()=>{try{const a=JSON.parse(localStorage.getItem(areaKey)||"null");if(a&&typeof a.box==="string"&&areaBox(a.box)&&Array.isArray(a.ids))set(a)}catch{}},[]);
 async function subscribe(){
  busy(true);fail(false);
  try{
   const {ids}=await request("area-updates?bbox="+encodeURIComponent(box));
   const a={box,ids,label:ka?"რუკაზე არჩეული არეალი":"Selected map area"};
   localStorage.setItem(areaKey,JSON.stringify(a));set(a);
  }catch{fail(true)}finally{busy(false)}
 }
 useEffect(()=>{
  if(!area)return;
  let live=true,running=false;
  async function poll(){
   if(!area||!navigator.onLine||running)return;
   running=true;
   try{
    const {ids}=await request("area-updates?bbox="+encodeURIComponent(area.box));
    const stored=JSON.parse(localStorage.getItem(areaKey)||"null");
    if(!live||stored?.box!==area.box)return;
    const added=newIds(stored.ids,ids);
    if(added.length){
     localStorage.setItem(areaKey,JSON.stringify({...area,ids:[...ids,...stored.ids].filter((v,i,a)=>a.indexOf(v)===i).slice(0,600)}));
     onNotice(ka?"არჩეულ არეალში ახალი პრობლემაა":"A new issue was published in your area");
     void notify("public",lang);
    }
   }catch{if(live)fail(true)}finally{running=false}
  }
  void poll();const timer=setInterval(poll,60000);window.addEventListener("online",poll);
  return()=>{live=false;clearInterval(timer);window.removeEventListener("online",poll)};
 },[area,lang,onNotice,ka]);
 return <section className="area-subscription">
 <strong>{ka?"ჩემი არეალი":"My area"}</strong>
 <p>{ka?"ერთი არეალის საზღვრები ამ ბრაუზერში შეინახება. მოწმდება ბოლო 200 საჯარო პრობლემა.":"One area is saved in this browser. Checks the latest 200 public issues."}</p>
 {area&&<button type="button" className="outline" onClick={()=>apply(area.box)}>{ka?"არეალის ნახვა":"View area"}</button>}
 {area&&<button type="button" className="text-btn" onClick={()=>{localStorage.removeItem(areaKey);set(null);fail(false)}}>{ka?"გამოწერის გაუქმება":"Unsubscribe"}</button>}
 {!disabled&&box&&box!==area?.box?<button type="button" className="outline" disabled={pending} onClick={subscribe}>{area?(ka?"არეალის შეცვლა":"Replace area"):(ka?"ამ არეალის გამოწერა":"Follow this area")}</button>:!area&&<small>{ka?"მიუახლოვდი უბანს რუკაზე და ისევ გახსენი ეს გვერდი.":"Zoom in on the map and return here."}</small>}
 {error&&<p role="alert">{ka?"არეალის შემოწმება ვერ მოხერხდა.":"Could not check the area."}</p>}
 </section>
}

export function StaffAlerts({lang,refresh}:{lang:string;refresh:()=>void}){
 const [arrived,set]=useState(false),[failed,fail]=useState(false),ka=lang==="ka";
 useEffect(()=>{
  let active=true,last:string[]|undefined,running=false;
  async function tick(){
   if(running||!navigator.onLine)return;
   running=true;
   try{
    const {ids}=await request("admin/alerts");
    if(!active)return;
    if(newIds(last,ids).length){set(true);void notify("staff",lang)}
    last=ids;fail(false);
   }catch{if(active)fail(true)}finally{running=false}
  }
  void tick();const timer=setInterval(tick,45000);window.addEventListener("online",tick);
  return()=>{active=false;clearInterval(timer);window.removeEventListener("online",tick)};
 },[lang]);
 return <div className="staff-alerts"><AlertSwitch lang={lang} staff/>
 {arrived&&<button type="button" className="primary" onClick={()=>{set(false);refresh()}}>{ka?"ახალი ჩანაწერები · ნახვა":"New reports · View"}</button>}
 {failed&&<span role="status">{ka?"რიგი ვერ განახლდა. შეამოწმე კავშირი და ავტორიზაცია.":"Queue unavailable. Check connection and sign-in."}</span>}</div>
}
