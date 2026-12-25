import {Input,BufferSource,MP4,WEBM,Output,BufferTarget,Mp4OutputFormat,WebMOutputFormat,EncodedPacketSink,EncodedVideoPacketSource,EncodedAudioPacketSource,EncodedPacket} from 'mediabunny';
import {VIDEO_LIMITS,isHD,nativeVideoMime} from './video-limits';
import {preflightVideo} from './video-preflight';
import {avcConfig} from './video-avc';

/** Rebuild a bounded native recording from approved media packets only.
 * Container tags, track names, GPS/creation fields, attachments, subtitles and
 * AVC user-data SEI never reach storage. This is remuxing, not pixel transcoding.
 */
export async function sanitizeVideo(bytes:Uint8Array,mime:string,keepAudio:boolean){
 if(!nativeVideoMime(mime))throw Error('Unsupported video');
 const container=preflightVideo(bytes);
 if(mime.split(';')[0]!==`video/${container}`)throw Error('Video type mismatch');
 const input=new Input({source:new BufferSource(bytes),formats:[MP4,WEBM]});
 let output:Output|undefined;
 try{
  const tracks=await input.getTracks();if(tracks.length<1||tracks.length>2||tracks.some(t=>!t.isVideoTrack()&&!t.isAudioTrack()))throw Error('Invalid video tracks');
  const videos=await input.getVideoTracks(),audios=await input.getAudioTracks();if(videos.length!==1||audios.length>1)throw Error('Invalid track counts');
  const video=videos[0],codec=await video.getCodec(),width=await video.getSquarePixelWidth(),height=await video.getSquarePixelHeight(),rotation=await video.getRotation(),flip=await video.getFlip();
  if(!isHD(width,height)||![0,90,180,270].includes(rotation)||!['avc','vp8'].includes(codec||''))throw Error('Record a 720p video');
  if(container==='mp4'&&codec!=='avc'||container==='webm'&&codec!=='vp8')throw Error('Unsupported codec combination');
  const config=await video.getDecoderConfig();if(!config)throw Error('Missing video configuration');
  const avc=codec==='avc'?avcConfig(config.description):null;
  if(avc&&(avc.width!==width||avc.height!==height))throw Error('Inconsistent video dimensions');
  const source=new EncodedVideoPacketSource(codec==='avc'?'avc':'vp8'),target=new BufferTarget();
  output=new Output({target,format:container==='mp4'?new Mp4OutputFormat({fastStart:'in-memory'}):new WebMOutputFormat()});
  output.setMetadataTags({creationTime:null});output.addVideoTrack(source,{rotation,flip});
  const audio=keepAudio?audios[0]:undefined;
  let audioSource:EncodedAudioPacketSource|undefined,audioConfig:AudioDecoderConfig|undefined;
  // Validate even a discarded audio track; never admit unbounded/unknown media.
  if(audios[0]){const ac=await audios[0].getCodec(),channels=await audios[0].getNumberOfChannels(),rate=await audios[0].getSampleRate();if(!['aac','opus'].includes(ac||'')||![1,2].includes(channels)||![44100,48000].includes(rate)||container==='mp4'&&ac!=='aac'||container==='webm'&&ac!=='opus')throw Error('Unsupported audio');
   const original=await audios[0].getDecoderConfig();if(!original)throw Error('Missing audio configuration');
   if(audio){audioSource=new EncodedAudioPacketSource(ac==='aac'?'aac':'opus');audioConfig={codec:ac==='aac'?'mp4a.40.2':'opus',numberOfChannels:channels,sampleRate:rate};
    if(ac==='aac'){if(original.codec!=='mp4a.40.2')throw Error('Only AAC-LC is accepted');const index=rate===48000?3:4;audioConfig.description=new Uint8Array([16|index>>1,(index&1)<<7|channels<<3])}
    else {const raw=original.description;if(!raw)throw Error('Missing Opus configuration');const data=ArrayBuffer.isView(raw)?new Uint8Array(raw.buffer,raw.byteOffset,raw.byteLength):new Uint8Array(raw);if(data.length!==19||String.fromCharCode(...data.subarray(0,8))!=='OpusHead'||data[8]!==1||data[9]!==channels||data[18]!==0||(data[10]+data[11]*256)>3840)throw Error('Invalid Opus configuration');const clean=data.slice();clean[12]=128;clean[13]=187;clean[14]=clean[15]=clean[16]=clean[17]=0;audioConfig.description=clean}
    output.addAudioTrack(audioSource);
   }
  }
  await output.start();let count=0,videoCount=0,videoEnd=0,audioEnd=0,firstVideo=true,firstAudio=true;
  const first=await input.getFirstTimestamp();if(!Number.isFinite(first)||Math.abs(first)>.5)throw Error('Invalid video start');
  for(const track of tracks){const isVideo=track.isVideoTrack();for await(const packet of new EncodedPacketSink(track).packets()){
   if(++count>VIDEO_LIMITS.packets||packet.data.length>VIDEO_LIMITS.packetBytes||isVideo&&++videoCount>VIDEO_LIMITS.videoPackets)throw Error('Too many video packets');
   const time=packet.timestamp-first,duration=packet.duration;
   if(!Number.isFinite(time)||!Number.isFinite(duration)||time<-.001||duration<0||duration>(isVideo?VIDEO_LIMITS.seconds:.25)||time+duration>VIDEO_LIMITS.seconds+.35)throw Error('Video must be at most 30 seconds');
   if(time>=VIDEO_LIMITS.seconds)continue;const length=Math.min(duration,VIDEO_LIMITS.seconds-time);
   if(isVideo){let data=packet.data,key=packet.type==='key';if(avc){const cleaned=avc.clean(data);data=cleaned.data;key=cleaned.key}else {key=!(data[0]&1);if(key){if(data.length<10||data[0]&1||data[3]!==157||data[4]!==1||data[5]!==42||(data[6]+data[7]*256&16383)!==width||(data[8]+data[9]*256&16383)!==height)throw Error('Invalid VP8 key frame')}}
    if(firstVideo&&!key)throw Error('Video needs a key frame');
    const decoderConfig:VideoDecoderConfig={codec:config.codec,codedWidth:avc?Math.ceil(width/16)*16:width,codedHeight:avc?Math.ceil(height/16)*16:height,...(avc?{description:avc.description}:{})};
    await source.add(new EncodedPacket(data,key?'key':'delta',Math.max(0,time),length),firstVideo?{decoderConfig}:undefined);firstVideo=false;videoEnd=Math.max(videoEnd,time+length);
   }else {audioEnd=Math.max(audioEnd,time+length);if(audioSource){await audioSource.add(new EncodedPacket(packet.data,packet.type,Math.max(0,time),length),firstAudio?{decoderConfig:audioConfig}:undefined);firstAudio=false}}
  }}
  if(firstVideo||videoEnd<.25||audioSource&&firstAudio)throw Error('Incomplete video');
  source.close();audioSource?.close();await output.finalize();const clean=new Uint8Array(target.buffer!);if(clean.length>VIDEO_LIMITS.bytes)throw Error('Video too large');
  return {bytes:clean,mime:`video/${container}`,duration:Math.max(videoEnd,audioSource?Math.min(audioEnd,VIDEO_LIMITS.seconds):0),hasAudio:!!audioSource,width,height};
 }catch(error){await output?.cancel().catch(()=>{});throw error}finally{input.dispose()}
}
