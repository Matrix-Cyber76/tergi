import {randomUUID} from 'node:crypto';
/** Adapt existing integration actions to the explicit revision/item contract. */
export async function moderationRequest(client,body){
 const itemKey=body.itemKey||(body.caseId?'case:'+body.caseId:body.confirmationId?'impact:'+body.confirmationId:body.eventId?'event:'+body.eventId:'report:'+body.id);
 const response=await client.raw('/api/v2/admin/review?key='+encodeURIComponent(itemKey));
 if(response.status!==200)return body; // Preserve authorization checks.
 const {report}=await response.json();
 return {proposalIndex:0,reason:'Decision corrected',...body,itemKey,requestId:body.requestId||randomUUID(),expectedRevision:body.expectedRevision??report.revision};
}
