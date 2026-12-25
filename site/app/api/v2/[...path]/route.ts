import {api} from "../../../../lib/api";
export const dynamic="force-dynamic";
async function route(request:Request,{params}:{params:Promise<{path:string[]}>}){const {path}=await params;return api(request,path.join("/"))}
export {route as GET,route as POST,route as PATCH};
