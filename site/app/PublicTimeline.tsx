"use client";
import {meaningfulTimeline,type PublicUpdate} from "../lib/public-interface";
import {formatReportDate} from "../lib/explore";
export default function PublicTimeline({rows,t,lang}:{rows?:PublicUpdate[];t:(s:string)=>string;lang:string}){
 const items=meaningfulTimeline(rows),last=items.at(-1);
 const note=(text:string)=>text.includes(": ")?t(text.split(": ")[0])+": "+t(text.split(": ").slice(1).join(": ")):t(text);
 return <section className="public-timeline"><h3>{t("Latest public update")}</h3>{last?<p>{note(last.note)} <small>{formatReportDate(last.created,lang)}</small></p>:<p>{t("No meaningful public updates are available yet.")}</p>}<details><summary>{t("What happened?")}</summary>{items.length?items.map(e=><article key={e.id}><strong>{t(e.kind)}</strong><p>{note(e.note)}</p><small>{t(e.role)} · {formatReportDate(e.created,lang)}</small></article>):<p>{t("Updates will appear when a public decision or observation is recorded.")}</p>}</details></section>;
}

