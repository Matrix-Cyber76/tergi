import {z} from 'zod';

// Parse only fields this private view needs. Unknown response fields are stripped.
const id=z.string().uuid(),label=z.string().max(300);
export const contributionReportSchema=z.object({
 id,reference:label,title:label,status:label,moderation:label,verification:label,mine:z.boolean(),
 reportType:z.enum(['Problem','Suggestion']).optional(),suggestionState:label.optional(),
 deletedAt:z.string().max(40).nullable().optional(),clarificationCount:z.number().int().nonnegative().optional()
});
export const contributionsSchema=z.object({
 reports:z.array(contributionReportSchema).max(100),supported:z.array(contributionReportSchema).max(100),
 uploads:z.array(z.object({id,report_id:id,title:label,deleted_at:z.string().max(40).nullable()})).max(100),
 events:z.array(z.object({id,report_id:id,title:label,starts:z.string().max(40),state:label,moderation:label})).max(100)
});
export type ContributionReport=z.infer<typeof contributionReportSchema>;
export type ContributionsResponse=z.infer<typeof contributionsSchema>;
export type ContributionItem={id:string;title:string;report_id?:string;reference?:string;status?:string;moderation?:string;verification?:string;mine?:boolean;reportType?:'Problem'|'Suggestion';suggestionState?:string;deletedAt?:string|null;deleted_at?:string|null;clarificationCount?:number;state?:string};
