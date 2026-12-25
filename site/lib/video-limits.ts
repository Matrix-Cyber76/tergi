export const VIDEO_LIMITS={seconds:30,bytes:12*1024*1024,uploadBytes:19*1024*1024,packets:4096,videoPackets:1050,packetBytes:1024*1024};
export type CapturedVideo={blob:Blob;at:number;duration:number;hasAudio:boolean};
export const isHD=(width:number,height:number)=>width===1280&&height===720||width===720&&height===1280;
export const nativeVideoMime=(mime:string)=>['video/mp4','video/webm'].includes(mime.split(';')[0].toLowerCase());
