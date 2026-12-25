// A bounded silent motion-JPEG clip. Only pixel frames cross the upload boundary;
// no original video container, audio track, location tags or arbitrary URLs.
export const CLIP_MIME="application/vnd.tergi.clip+json";
export const CLIP_LIMITS={fps:4,frames:40,width:320,height:240,bytes:1500000,frameBytes:60000};
export type SilentClip={version:1;fps:4;width:320;height:240;frames:string[]};
export function parseClip(raw:string):SilentClip{
 if(raw.length>CLIP_LIMITS.bytes)throw Error("Invalid clip");
 const data=JSON.parse(raw);
 if(!data||Object.keys(data).sort().join(",")!=="fps,frames,height,version,width"||data.version!==1||data.fps!==4||data.width!==320||data.height!==240||!Array.isArray(data.frames)||data.frames.length<2||data.frames.length>40||data.frames.some((frame:unknown)=>typeof frame!=="string"||frame.length>80000||!/^\/[9j][A-Za-z0-9+/]*={0,2}$/.test(frame)||frame.length%4!==0))throw Error("Invalid clip");
 return {version:1,fps:4,width:320,height:240,frames:data.frames};
}
