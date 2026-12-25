import type {Report} from './catalog';

/** A report can be both authored and supported; count that contribution once. */
type Completion=Pick<Report,'id'|'reportType'|'deletedAt'|'moderation'|'status'|'verification'>;
export function completedContributions<T extends Completion>(reports: T[], supported: T[]): T[] {
  const unique = new Map<string, T>();
  for (const report of [...reports, ...supported]) {
    if (report.reportType !== 'Suggestion' && !report.deletedAt && report.moderation === 'Published' && report.status === 'Resolved' && report.verification === 'Moderator verified' && !unique.has(report.id)) unique.set(report.id, report);
  }
  return [...unique.values()];
}
