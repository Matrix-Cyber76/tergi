"use client";
import {useEffect,useEffectEvent,useRef} from "react";
import {activateModal} from './modal-accessibility';
export function useModal(open:boolean,onClose:()=>void){
 const node=useRef<HTMLDivElement>(null),close=useEffectEvent(onClose);
 useEffect(()=>{if(open&&node.current)return activateModal(node.current,close)},[open]);
 return node;
}
