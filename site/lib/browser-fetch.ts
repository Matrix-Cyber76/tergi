/** Time-bounded fetch without AbortSignal.any, which older mobile browsers lack. */
export async function browserFetch(input:RequestInfo|URL,init:RequestInit={},timeoutMs=12000):Promise<Response>{
 const controller=new AbortController(),parent=init.signal;
 const cancel=()=>controller.abort();
 if(parent?.aborted)cancel();else parent?.addEventListener("abort",cancel,{once:true});
 const timer=setTimeout(cancel,timeoutMs);
 try{return await fetch(input,{...init,signal:controller.signal})}
 finally{clearTimeout(timer);parent?.removeEventListener("abort",cancel)}
}
