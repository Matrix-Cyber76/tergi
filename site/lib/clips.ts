import jpegCodec from "jpeg-js";
import {parseClip,CLIP_LIMITS,CLIP_MIME} from "./clip-format";
import {imageDimensions} from "./images";
export {CLIP_MIME};
export function sanitizeClip(raw:string){
 const clip=parseClip(raw);
 clip.frames=clip.frames.map(frame=>{
  const bytes=Uint8Array.from(atob(frame),c=>c.charCodeAt(0));
  if(bytes.length>CLIP_LIMITS.frameBytes)throw Error("Invalid clip frame");
  const dimensions=imageDimensions(bytes);
  if(dimensions.width!==320||dimensions.height!==240)throw Error("Invalid clip dimensions");
  const image=jpegCodec.decode(bytes,{useTArray:true,formatAsRGBA:true,tolerantDecoding:false,maxResolutionInMP:.08,maxMemoryUsageInMB:12});
  try{
   const clean=jpegCodec.encode({width:320,height:240,data:image.data},65).data;
   return btoa(Array.from(clean,b=>String.fromCharCode(b)).join(""));
  }finally{image.data.fill(0);bytes.fill(0)}
 });
 const bytes=new TextEncoder().encode(JSON.stringify(clip));
 if(bytes.length>CLIP_LIMITS.bytes)throw Error("Clip too large");
 return bytes;
}
