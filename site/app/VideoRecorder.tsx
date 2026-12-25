"use client";
import CameraTools from "./CameraTools";
import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {Mic,MicOff,Video,Square} from 'lucide-react';
import {VIDEO_LIMITS,isHD,type CapturedVideo} from '../lib/video-limits';
type Session={camera:MediaStream;context:AudioContext;destination:MediaStreamAudioDestinationNode;gain:GainNode;silence:ConstantSourceNode;mic:MediaStream|null;micSource:MediaStreamAudioSourceNode|null;recorder:MediaRecorder|null;encoded:MediaStream|null;frame:number;timer:ReturnType<typeof setInterval>|null;cancelled:boolean;started:number;at:number;audioUsed:boolean;preparing:boolean};
const stopTracks=(stream:MediaStream|null)=>stream?.getTracks().forEach(track=>track.stop());
function dispose(s:Session){s.cancelled=true;if(s.timer)clearInterval(s.timer);cancelAnimationFrame(s.frame);if(s.recorder?.state==='recording')s.recorder.stop();stopTracks(s.camera);stopTracks(s.mic);stopTracks(s.encoded);s.silence.stop();s.context.close().catch(()=>{})}
export default function VideoRecorder({enabled,onChange,lang}:{enabled:boolean;onChange:(clip:CapturedVideo)=>void;lang:string}){
 const view=useRef<HTMLVideoElement>(null),session=useRef<Session|null>(null),opening=useRef(0),latest=useRef(onChange),permitted=useRef(enabled);
 useLayoutEffect(()=>{latest.current=onChange;permitted.current=enabled},[onChange,enabled]);
 const [phase,setPhase]=useState<'idle'|'opening'|'preview'|'recording'|'saving'>('idle'),[ready,setReady]=useState(false),[sound,setSound]=useState(false),[micBusy,setMicBusy]=useState(false),[seconds,setSeconds]=useState(0),[portrait,setPortrait]=useState(false),[error,setError]=useState('');
 const say=(ka:string,en:string)=>lang==='ka'?ka:en;
 const meter=useRef<HTMLMeterElement>(null);
 useEffect(()=>{
  const s=session.current;
  if(!sound||!s)return;
  const analyser=s.context.createAnalyser();analyser.fftSize=2048;
  s.gain.connect(analyser);
  const samples=new Float32Array(analyser.fftSize);
  const timer=setInterval(()=>{
   analyser.getFloatTimeDomainData(samples);
   let peak=0;for(const v of samples)peak=Math.max(peak,Math.abs(v));
   if(meter.current)meter.current.value=Math.sqrt(peak);
   if(s.mic?.getAudioTracks()[0]?.readyState==="ended"){
    setSound(false);setError(lang==="ka"?"მიკროფონი გაითიშა. სცადე ხელახლა ჩართვა.":"Microphone disconnected. Try turning it back on.")
   }
  },120);
  return()=>{clearInterval(timer);s.gain.disconnect(analyser)}
 },[sound,lang]);
 function cancel(){opening.current++;const s=session.current;session.current=null;if(s)dispose(s);setPhase('idle');setReady(false);setSound(false);setMicBusy(false)}
 useEffect(()=>{const hide=()=>{if(document.hidden)cancel()};document.addEventListener('visibilitychange',hide);return()=>{opening.current++;if(session.current)dispose(session.current);session.current=null;document.removeEventListener('visibilitychange',hide)}},[]);
 useEffect(()=>{if(enabled)return;opening.current++;const s=session.current;session.current=null;if(s)dispose(s);const timer=setTimeout(()=>{setPhase('idle');setReady(false);setSound(false);setMicBusy(false)},0);return()=>clearTimeout(timer)},[enabled]);
 const facing=useRef<"environment"|"user">("environment");
 async function start(withSound:boolean){
  if(!permitted.current||session.current||document.hidden)return;const generation=++opening.current;setError('');setPhase('opening');setReady(false);
  let context:AudioContext|undefined,camera:MediaStream|undefined;
  try{
   if(!window.MediaRecorder||!navigator.mediaDevices?.getUserMedia||!HTMLCanvasElement.prototype.captureStream)throw Error('unsupported');
   const Audio=window.AudioContext||(window as Window&{webkitAudioContext?:typeof AudioContext}).webkitAudioContext;if(!Audio)throw Error('unsupported');
   context=new Audio();const resume=context.resume();
   camera=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:facing.current},width:{min:720,ideal:1280},height:{min:720,ideal:720},frameRate:{ideal:30,max:30},aspectRatio:{ideal:16/9}},audio:withSound?{channelCount:1,echoCancellation:true,noiseSuppression:true}:false});await resume;
   if(generation!==opening.current||!permitted.current||document.hidden){stopTracks(camera);await context.close();return}
   const destination=context.createMediaStreamDestination(),gain=context.createGain(),silence=context.createConstantSource(),zero=context.createGain();zero.gain.value=0;silence.connect(zero).connect(destination);silence.start();gain.gain.value=withSound?1:0;gain.connect(destination);
   if(withSound&&!camera.getAudioTracks().some(t=>t.readyState==="live"))throw Error("mic");
   const mic=withSound?new MediaStream(camera.getAudioTracks()):null,micSource=mic?context.createMediaStreamSource(mic):null;micSource?.connect(gain);
   const s:Session={camera,context,destination,gain,silence,mic,micSource,recorder:null,encoded:null,frame:0,timer:null,cancelled:false,started:0,at:0,audioUsed:false,preparing:false};session.current=s;setSound(withSound);setPhase('preview');
   // The element stays mounted while opening so Safari can attach the stream directly.
   const player=view.current;
   if(!player)throw Error("preview");
   const attach=async()=>{player.srcObject=new MediaStream(s.camera.getVideoTracks());await player.play()};
   await attach();
   // Some mobile engines emit a tiny placeholder before the first camera frame.
   for(let attempt=0;attempt<2;attempt++){
    await new Promise(resolve=>setTimeout(resolve,1500));
    if(session.current!==s||s.cancelled||s.recorder||player.videoWidth>2)return;
    if(!attempt)await attach();
    else{cancel();setError(say('კამერის კადრი არ ჩანს. სცადე ხელახლა.','No camera image. Try opening the camera again.'))}
   }
  }catch{stopTracks(camera||null);context?.close().catch(()=>{});if(generation===opening.current){session.current=null;setPhase('idle');setError(say(withSound?'კამერაზე ან მიკროფონზე წვდომა ვერ მივიღეთ. სცადე ხელახლა ან აირჩიე ხმის გარეშე.':'კამერაზე წვდომა ვერ მივიღეთ. დაუშვი წვდომა და სცადე ხელახლა.',withSound?'Camera or microphone permission failed. Retry, or choose without sound.':'Camera permission failed. Allow access and retry.'))}}
 }
 async function toggleSound(){const s=session.current;if(!s||micBusy)return;
  if(sound){s.gain.gain.setValueAtTime(0,s.context.currentTime);s.micSource?.disconnect();stopTracks(s.mic);s.mic=s.micSource=null;setSound(false);return}
  setMicBusy(true);setError('');try{await s.context.resume();const mic=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true},video:false});if(session.current!==s||s.cancelled){stopTracks(mic);return}if(!mic.getAudioTracks().some(t=>t.readyState==="live")){stopTracks(mic);throw Error("mic")}s.mic=mic;s.micSource=s.context.createMediaStreamSource(mic);s.micSource.connect(s.gain);s.gain.gain.setValueAtTime(1,s.context.currentTime);if(s.recorder?.state==='recording')s.audioUsed=true;setSound(true)}catch{if(session.current===s)setError(say('მიკროფონზე წვდომა ვერ მივიღეთ. ვიდეო ხმის გარეშე გაგრძელდება.','Microphone access failed. Video continues without sound.'))}finally{if(session.current===s)setMicBusy(false)}
 }
 function metadata(){const v=view.current;if(!v||v.videoWidth<=2||v.videoHeight<=2)return;const hd=Math.min(v.videoWidth,v.videoHeight)>=720&&Math.max(v.videoWidth,v.videoHeight)>=1280;setReady(hd);setPortrait(v.videoHeight>v.videoWidth);if(hd&&phase==='preview')setError('');if(!hd)setError(say('კამერამ 720p ხარისხი ვერ მოგვაწოდა. სცადე სხვა კამერა ან ბრაუზერი.','This camera did not provide 720p. Try another camera or browser.'))}
 function finish(){const s=session.current;if(s?.recorder?.state==='recording'){setPhase('saving');s.recorder.stop()}}
 async function record(){const s=session.current,v=view.current;if(!s||!v||!ready||s.recorder||s.preparing)return;s.preparing=true;setError('');await s.context.resume();if(s.cancelled)return;
  const canvas=document.createElement('canvas');canvas.width=portrait?720:1280;canvas.height=portrait?1280:720;const ctx=canvas.getContext('2d')!;
  const paint=()=>{if(s.cancelled)return;ctx.fillStyle='#172d24';ctx.fillRect(0,0,canvas.width,canvas.height);const scale=Math.min(canvas.width/v.videoWidth,canvas.height/v.videoHeight),w=v.videoWidth*scale,h=v.videoHeight*scale;ctx.drawImage(v,(canvas.width-w)/2,(canvas.height-h)/2,w,h);s.frame=requestAnimationFrame(paint)};const direct=isHD(v.videoWidth,v.videoHeight);if(!direct)paint();
  const encoded=direct?new MediaStream(s.camera.getVideoTracks()):canvas.captureStream(30);s.destination.stream.getAudioTracks().forEach(track=>encoded.addTrack(track));s.encoded=encoded;
  const choices=['video/mp4;codecs=avc1.42E01F,mp4a.40.2','video/mp4;codecs=avc1.64001F,mp4a.40.2','video/mp4;codecs=avc1,mp4a.40.2','video/webm;codecs=vp8,opus'];let recorder:MediaRecorder|undefined;
  for(const mimeType of choices)if(MediaRecorder.isTypeSupported(mimeType)){try{recorder=new MediaRecorder(encoded,{mimeType,videoBitsPerSecond:2100000,audioBitsPerSecond:96000});break}catch{/* Try the next supported native encoder. */}}
  if(!recorder){cancel();setError(say('ამ ბრაუზერში ვიდეოს ჩაწერა მიუწვდომელია.','Video recording is unavailable in this browser.'));return}
  const chunks:Blob[]=[];let size=0;s.recorder=recorder;s.at=Date.now();s.started=performance.now();s.audioUsed=sound;
  recorder.ondataavailable=event=>{if(s.cancelled)return;size+=event.data.size;if(size>VIDEO_LIMITS.bytes){cancel();setError(say('ვიდეო ძალიან დიდია. სცადე მოკლე ჩანაწერი.','Video is too large. Try a shorter recording.'));return}if(event.data.size)chunks.push(event.data)};
  recorder.onerror=()=>{cancel();setError(say('ჩაწერა შეწყდა. ფოტოები შენახულია; სცადე ხელახლა.','Recording failed. Your photos are kept; please retry.'))};
  recorder.onstop=()=>{if(s.cancelled)return;const duration=Math.min(VIDEO_LIMITS.seconds,(performance.now()-s.started)/1000),blob=new Blob(chunks,{type:recorder.mimeType.split(';')[0]});const clip:CapturedVideo={blob,at:s.at,duration,hasAudio:s.audioUsed};session.current=null;dispose(s);setPhase('idle');setReady(false);setSound(false);setMicBusy(false);if(duration<.3||!blob.size){setError(say('ჩაწერე მინიმუმ ნახევარი წამი.','Record for at least half a second.'));return}latest.current(clip)};
  recorder.start(500);setPhase('recording');setSeconds(0);s.timer=setInterval(()=>{const elapsed=(performance.now()-s.started)/1000;setSeconds(Math.min(VIDEO_LIMITS.seconds,elapsed));if(elapsed>=VIDEO_LIMITS.seconds)finish()},100);
 }
 const beginRecording=()=>record().catch(()=>{cancel();setError(say("ვიდეო ვერ ჩაიწერა. სცადე ხელახლა.","Video recording failed. Please retry."))});
 return <section className={phase==='idle'?'native-recorder':'native-recorder filming'} aria-label={say('ვიდეოს გადაღება','Record video')}>
  {phase==='idle'?<><p className="fine">{say('720p · მაქსიმუმ 30 წამი','720p · up to 30 seconds')}</p><fieldset className="sound-choice"><legend>{say('ხმის ჩაწერა გსურს?','Record sound?')}</legend><button className="outline" type="button" disabled={!enabled} onClick={()=>start(true)}><Mic size={18}/>{say('ხმით','With sound')}</button><button className="outline" type="button" disabled={!enabled} onClick={()=>start(false)}><MicOff size={18}/>{say('ხმის გარეშე','Without sound')}</button></fieldset></>:<>{(phase==='preview'||phase==='recording')&&<CameraTools lang={lang} track={session.current?.camera.getVideoTracks()[0]} flip={phase==='preview'&&!micBusy?()=>{cancel();facing.current=facing.current==="user"?"environment":"user";void start(sound)}:undefined}/>}<button className="camera-stage" type="button" disabled={!ready||phase!=='preview'||micBusy} onClick={beginRecording} aria-label={say('შეეხე ჩაწერის დასაწყებად','Tap to record')}><video ref={view} autoPlay muted playsInline onResize={metadata} onCanPlay={metadata} style={{aspectRatio:portrait?'9/16':'16/9'}} aria-label={say('ვიდეოს პირდაპირი ხედი','Live video preview')}/></button><p className="recording-clock" role="status">{sound&&<meter ref={meter} aria-label={say("მიკროფონის დონე","Microphone level")} style={{width:52,marginRight:8}}/>}{phase==='recording'?`${seconds.toFixed(1)} / ${VIDEO_LIMITS.seconds} ${say('წმ','s')}`:phase==='opening'?say('კამერა იხსნება…','Opening camera…'):phase==='saving'?say('ვიდეო ინახება…','Saving video…'):say('ჩასაწერად შეეხე კადრს','Tap the picture to record')}</p><div className="button-row"><button type="button" className="outline" aria-pressed={sound} disabled={micBusy||phase==='opening'||phase==='saving'} onClick={toggleSound}>{sound?<Mic size={18}/>:<MicOff size={18}/>} {say(sound?'ხმის გამორთვა':'ხმის ჩართვა',sound?'Turn sound off':'Turn sound on')}</button>{phase==='recording'?<button className="primary capture-disc stop-disc" aria-label={say("დასრულება","Stop")} type="button" onClick={finish}><Square size={16}/>{say('დასრულება','Stop')}</button>:<button type="button" className="primary capture-disc" aria-label={say("ჩაწერა","Record")} disabled={!ready||micBusy||phase!=='preview'} onClick={beginRecording}><Video size={18}/>{say('ჩაწერა','Record')}</button>}<button type="button" className="text-btn" onClick={cancel}>{say('გაუქმება','Cancel')}</button></div><small>{say('ხმის გამორთვა ადრე ჩაწერილ ხმას არ შლის.','Turning sound off does not erase sound already recorded.')}</small></>}
  {error&&<p className="error" role="alert">{error}</p>}
 </section>;
}
