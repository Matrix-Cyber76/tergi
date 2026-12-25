// Explicit execution order. Fixture-dependent suites never run concurrently.
export const unit=[
 'camera-lifecycle','health','mobile-map-fetch','videos','clips','cluster-camera','akve-explore','landing','security','moderation-roles','report-context','public-interface',
 'nearby-card-intent','report-preview','contributions','photo-evidence','map-display','map-geolocation',
 'map-navigation','map-style','map-lines','map-loading','marine','quotes-language',
 'accessibility','response-schemas','map-metrics','release-guards','restore-format','map-source-lock'
];
export const integration=[
 'integration','video-upload.integration','security.integration','report-features.integration','section-ownership.integration',
 'section-recovery.integration','moderation.integration','public-interface.integration','photo-evidence.integration','marine.integration'
];
export const built=['akve-built','moderator-navigation-built','removed-public-tools','built-runtime'];
export const optional=['scale','final-access']; // Slow load test / scenario-specific media fixture.
export const obsolete=['obsolete/public-navigation-built','clip-upload.integration'];
export const helpers=['init-local-db','local-db','local-only','moderation-request','registry'];
