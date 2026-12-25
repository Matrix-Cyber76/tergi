import {api} from "../../../lib/api";
export const dynamic="force-dynamic";
export const GET=(request:Request)=>api(request,"reports");
export const POST=(request:Request)=>api(request,"reports");
export const PATCH=(request:Request)=>api(request,"action");
