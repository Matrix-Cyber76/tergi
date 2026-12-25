"use client";
import {safeObservationTip} from "../lib/report-context";
export default function SafetyTip({category,subcategory,t,onPause}:{category:string;subcategory:string;t:(s:string)=>string;onPause:()=>void}){return <details className="safe-observation"><summary>{t("Safety first")}<span aria-hidden="true">+</span></summary><p>{t(safeObservationTip(category,subcategory))}</p><p>{t("Not an emergency service.")}</p><button type="button" className="text-btn" onClick={onPause}>{t("Cannot photograph safely? Save and stop")}</button></details>}
