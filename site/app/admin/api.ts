export class AdminApiError extends Error {
 constructor(message:string,public status:number,public code="",public currentRevision?:number,public visibility?:string,public progress?:string){super(message)}
}
export async function adminRequest<T>(path:string,body?:unknown,signal?:AbortSignal):Promise<T>{
 const response=await fetch("/api/v2/"+path,{...(body===undefined?{}:{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}),signal:signal?AbortSignal.any([signal,AbortSignal.timeout(20000)]):AbortSignal.timeout(20000),cache:"no-store"});
 const data=await response.json() as T&{error?:string;code?:string;currentRevision?:number;visibility?:string;progress?:string};if(!response.ok)throw new AdminApiError(data.error||"The request failed. Please try again.",response.status,data.code,data.currentRevision,data.visibility,data.progress);return data as T;
}
