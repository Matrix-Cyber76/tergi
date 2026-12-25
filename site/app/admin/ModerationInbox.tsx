"use client";
import {useState,useRef} from "react";
import {adminRequest} from "./api";
import {decisionReasons} from "../../lib/moderation-model";
import ReportPhoto from "../ReportPhoto";
import {Search,RefreshCw,MapPin,ShieldCheck} from "lucide-react";
import {sectionLabels,visibilityLabels,progressLabels,defaultInboxQuery,type InboxQuery,type InboxResult,type ReviewItem} from "../../lib/moderation-model";
import {formatReportDate} from "../../lib/explore";
import {municipalityNameKa} from "../../lib/geo/names-ka";
function waitingLabel(value:string,t:(s:string)=>string){const hours=Math.max(0,Math.floor((Date.now()-Date.parse(value))/3600000));return !Number.isFinite(hours)?t("Waiting time unavailable"):hours<1?t("Waiting less than an hour"):hours<24?t("Waiting")+" "+hours+" "+t("hours"):t("Waiting")+" "+Math.floor(hours/24)+" "+t("days")}
export default function ModerationInbox({query,result,loading,error,selected,t,lang,onQuery,onOpen,onRetry}:{query:InboxQuery;result:InboxResult|null;loading:boolean;error:string;selected:string;t:(s:string)=>string;lang:string;onQuery:(q:InboxQuery)=>void;onOpen:(item:ReviewItem)=>void;onRetry:()=>void}){
 const [batch,select]=useState<{page:InboxResult|null;items:ReviewItem[]}>({page:null,items:[]});
 const [confirm,ask]=useState(false),[saving,save]=useState(false),[message,announce]=useState(""),[reason,setReason]=useState("");
 const lock=useRef(false),ka=lang==="ka",chosen=batch.page===result&&!loading&&!error?batch.items:[];
 function change(items:ReviewItem[]){select({page:result,items});ask(false);announce("");setReason("")}
 async function submit(){
  if(lock.current||!confirm||!chosen.length||chosen.length>10)return;
  lock.current=true;save(true);
  const failed:string[]=[];
  for(const item of chosen){
   try{await adminRequest("admin/moderate",{id:item.reportId,itemKey:item.key,expectedRevision:item.revision,requestId:crypto.randomUUID(),action:reason?"reject":"approve",reason})}
   catch{failed.push(item.reference)}
  }
  lock.current=false;save(false);change([]);
  announce((ka?"დადასტურდა ":"Confirmed ")+(chosen.length-failed.length)+"/"+chosen.length+(failed.length?(ka?" · გადაამოწმე ":" · Check ")+failed.join(", "):""));onRetry()
 }
 function filter(p:Partial<InboxQuery>){onQuery({...query,...p,page:p.page??0})}
 const active=[query.visibility,query.progress,query.municipality,query.waiting].filter(v=>v!=="All").length;
 return <section className="mod-inbox"><header><div><p className="mod-eyebrow">{t("Review inbox")}</p><h1 tabIndex={-1} id="mod-inbox-heading">{lang==="ka"&&query.section==="urgent"?"სასწრაფო":lang==="ka"&&query.section==="published"?"გამოქვეყნებული":lang==="ka"&&query.section==="archived"?"დაარქივებული":t(sectionLabels[query.section])}</h1></div><button className="outline" aria-label={t("Refresh inbox")} onClick={onRetry}><RefreshCw size={18}/></button></header>
 <label className="mod-search"><Search size={18}/><input aria-label={t("Search all authorized reports")} value={query.q} placeholder={t("Title, reference, place or category")} maxLength={120} onChange={e=>filter({q:e.target.value})}/></label>
 <div className="queue-sort"><label>{t("Sort by")}<select value={query.sort} onChange={e=>filter({sort:e.target.value})}>{[["oldest","Oldest first"],["newest","Newest first"],["priority","Privacy allegations and resident-marked hazards first"]].map(([v,label])=><option key={v} value={v}>{v==="priority"?(lang==="ka"?"ჯერ საყურადღებო":"Priority first"):t(label)}</option>)}</select></label></div>
 <details className="mod-inbox-filters"><summary>{lang==="ka"?"ფილტრები":"Filters"} {active>0&&"("+active+")"}</summary><div><label>{t("Place / municipality")}<select value={query.municipality} onChange={e=>filter({municipality:e.target.value})}><option value="All">{t("All places")}</option>{result?.places.map(p=><option key={p} value={p}>{lang==="ka"?municipalityNameKa(p,t(p)):p}</option>)}</select></label><label>{t("Public visibility")}<select value={query.visibility} onChange={e=>filter({visibility:e.target.value})}><option value="All">{t("All visibility states")}</option>{Object.entries(visibilityLabels).map(([v,label])=><option key={v} value={v}>{t(label)}</option>)}</select></label><label>{t("Problem progress")}<select value={query.progress} onChange={e=>filter({progress:e.target.value})}><option value="All">{t("All progress states")}</option>{["Reported","Under review","Assigned","Resolved"].map(v=><option key={v} value={v}>{t(progressLabels[v])}</option>)}</select></label><label>{t("Waiting time")}<select value={query.waiting} onChange={e=>filter({waiting:e.target.value})}>{[["All","Any waiting time"],["day","Over 24 hours"],["week","Over 7 days"],["month","Over 30 days"]].map(([v,label])=><option key={v} value={v}>{t(label)}</option>)}</select></label><label>{t("Sort by")}<select value={query.sort} onChange={e=>filter({sort:e.target.value})}>{[["oldest","Oldest first"],["newest","Newest first"],["priority","Privacy allegations and resident-marked hazards first"]].map(([v,label])=><option key={v} value={v}>{t(label)}</option>)}</select></label><button className="text-btn" onClick={()=>onQuery({...defaultInboxQuery,section:query.section})}>{t("Clear filters")}</button></div></details>
 {(active>0||query.q)&&<button className="text-btn queue-reset" onClick={()=>onQuery({...defaultInboxQuery,section:query.section,sort:query.sort})}>{t("Clear filters")} ×</button>}<p className="mod-inbox-total" role="status">{loading?t("Loading inbox…"):result?result.total+" "+t("matching review items"):"…"}</p>{query.sort==="priority"&&<p className="mod-fine">{t("This order is precautionary. Allegations and resident-marked urgency are not verified facts; complaint volume is ignored.")}</p>}
 {error&&<div className="mod-error" role="alert"><p>{t(error)}</p><button className="outline" onClick={onRetry}>{t("Retry inbox")}</button></div>}
 {message&&<p role="status">{message}</p>}
 {chosen.length>0&&<div className="batch-tools">
 <strong>{ka?"არჩეულია ":"Selected "}{chosen.length}/10</strong>
 {!confirm?<><select disabled={saving} aria-label={ka?"გადაწყვეტილება":"Decision"} value={reason} onChange={e=>setReason(e.target.value)}>
 <option value="">{ka?"გამოქვეყნება":"Publish"}</option>
 {decisionReasons.slice(0,5).map(r=><option key={r} value={r}>{ka?"უარი · ":"Decline · "}{t(r)}</option>)}</select>
 <button className="primary" onClick={()=>ask(true)}>{ka?"გადახედვა":"Review selection"}</button></>:<>
 <ul>{chosen.map(i=><li key={i.key}>{i.title} · {i.reference}</li>)}</ul>
 <button className="primary" disabled={saving} onClick={submit}>{saving?"…":reason?(ka?"უარის დადასტურება · ":"Confirm decline · ")+t(reason):(ka?"ყველა შევამოწმე, გამოაქვეყნე":"Reviewed all, publish")}</button></>}
 <button className="outline" disabled={saving} onClick={()=>change([])}>{ka?"გაუქმება":"Cancel"}</button></div>}
 <div className="mod-inbox-items" aria-busy={loading}>{loading?<p className="mod-empty">{t("Loading review items…")}</p>:result?.items.map(item=><div className="batch-item" key={item.key}>{item.key.startsWith("new:")&&<label><input type="checkbox" disabled={saving||!!error||chosen.length>=10&&!chosen.includes(item)} checked={chosen.includes(item)} aria-label={(ka?"არჩევა ":"Select ")+item.title} onChange={e=>change(e.target.checked?[...chosen,item]:chosen.filter(v=>v!==item))}/>{ka?"არჩევა":"Select"}</label>}<button data-review-key={item.key} className={"mod-inbox-card "+(item.key===selected?"selected":"")} aria-pressed={item.key===selected} onClick={()=>onOpen(item)}>{item.previewPhoto&&<ReportPhoto id={item.previewPhoto} alt={t("Report photo")} className="queue-image"/>}{!!item.hasVideo&&<span className="queue-video">▶ {lang==="ka"?"ვიდეო":"Video"}</span>}<div className="mod-task-line"><span>{t(item.kind)}</span><time dateTime={item.waitingAt}>{["all","published","archived","urgent"].includes(query.section)?formatReportDate(item.waitingAt,lang):waitingLabel(item.waitingAt,t)}</time></div><strong>{item.visibility==="Withdrawn"?t("Removed report"):item.title}</strong><small>{item.reference}</small>{item.priorityReason&&item.kind!=="Privacy removal"&&<span className="urgent-tag">{lang==="ka"?"სასწრაფო · ავტორის შეფასება":"Urgent · marked by author"}</span>}{item.visibility!=="Withdrawn"&&<p><MapPin size={14}/>{item.place}</p>}{item.reason&&<p className="mod-card-reason"><b>{t(["Privacy removal","Abuse"].includes(item.kind)?"Allegation":"Reason")}: </b>{t(item.reason)}</p>}<p><b>{t("Visibility")}: </b>{t(visibilityLabels[item.visibility]||item.visibility)}</p>{item.priorityReason&&query.sort==="priority"&&<p className="mod-priority-note">{t(item.priorityReason)}</p>}</button></div>)}{!loading&&result&&!result.items.length&&!error&&<div className="mod-empty"><ShieldCheck size={28}/><h3>{t(result.queueTotal?"No matching review items":"This queue is clear")}</h3><p>{t(result.queueTotal?"Try clearing a filter or changing the search.":"No item currently needs a decision in this section.")}</p></div>}</div>
 {result&&result.pages>1&&<div className="mod-pagination"><button className="outline" disabled={!result.page||loading} onClick={()=>filter({page:result.page-1})}>{t("Previous")}</button><span>{result.page+1} / {result.pages}</span><button className="outline" disabled={result.page+1>=result.pages||loading} onClick={()=>filter({page:result.page+1})}>{t("Next")}</button></div>}</section>;
}
