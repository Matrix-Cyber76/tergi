import {securityHeaders} from "../lib/security";
import handler from "vinext/server/fetch-handler";
import {maybeDailyBackup} from "../lib/backups";
import { runWithConnectorBinding } from "../lib/connector-context";
import type { ConnectorBinding } from "../lib/connector-contract.mjs";

const worker = {
  async fetch(request: Request, env: Cloudflare.Env, ctx: ExecutionContext<{ CONNECTORS?: ConnectorBinding }>) {
    const url=new URL(request.url);if(url.protocol!=="https:"&&!import.meta.env.DEV&&!/^(127\.0\.0\.1|localhost)$/.test(url.hostname)){url.protocol="https:";return request.method==="GET"?Response.redirect(url.toString(),308):new Response("HTTPS required",{status:400})}
    if(new URL(request.url).pathname==="/api/v2/session")ctx.waitUntil(maybeDailyBackup(env).catch(()=>console.error("Backup scheduling failed")));
    let binding = ctx.props?.CONNECTORS;
    // Local preview emulates the same request-scoped capability. This branch and
    // the auxiliary service binding are absent from production builds.
    if (import.meta.env.DEV && !binding && env.CONNECTORS) {
      const preview = env.CONNECTORS;
      const expiresAt = Date.now() + 60_000;
      binding = {
        async getContext() {
          if (Date.now() >= expiresAt) return { status: "request_context_expired" };
          return preview.getContext?.() ?? { status: "binding_unavailable" };
        },
        async invoke(connectorId, actionName, args) {
          if (Date.now() >= expiresAt) {
            return { status: "request_context_expired", message: "This request has expired. Please try again." };
          }
          return preview.invoke(connectorId, actionName, args);
        },
      };
    }
    try{return securityHeaders(await runWithConnectorBinding(binding, () => handler.fetch(request, env, ctx)),request)}catch{return securityHeaders(new Response("The service is temporarily unavailable.",{status:503,headers:{"Content-Type":"text/plain","Cache-Control":"no-store"}}),request)}
  },
};

export default worker;
