// Only new reports have server-backed idempotency. Never retry community actions here.
export async function deliverReport<T>(send:()=>Promise<T>,retryable:(error:unknown)=>boolean,valid:()=>boolean,pause:(attempt:number)=>Promise<void>){
 for(let attempt=0;;attempt++){
  try{return await send()}catch(error){
   if(attempt>=2||!retryable(error)||!valid())throw error;
   await pause(attempt+1);
   if(!valid())throw error;
  }
 }
}
