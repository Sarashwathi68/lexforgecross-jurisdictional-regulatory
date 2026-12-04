import { corpus, type Section } from './corpus';
export type Feature = {
  text: string; dataTypes: string[]; regions: string[]; storage: boolean;
  audit: boolean; retention: boolean; deletion: boolean; transfer: boolean;
  earlyAuditDeletion: boolean;
};
export type Finding = { id: string; title: string; severity: 'conflict' | 'tension'; sections: string[]; proof: string; action: string };
export type Recommendation = { title: string; detail: string; references: string[] };
export type Policy = { id: string; requirement: string; reference: string };
export const citation = (section: Section) => `${section.framework} ${section.id}`;
export function featureAnalyst(text: string): Feature {
  const personal = /\b(personal|pii|user[s']* data|personal information)\b/i.test(text);
  const health = /\b(health|medical|patient|ephi|phi)\b/i.test(text);
  const regions = [/\b(eu|europe|european|gdpr)\b/i.test(text) && 'EU', /\b(india|indian|dpdp)\b/i.test(text) && 'India', /\b(us|usa|united states|american)\b/i.test(text) && 'US'].filter((r): r is string => Boolean(r));
  const storage = /\b(stor\w*|server[s]?|host\w*|process\w*)\b/i.test(text);
  const audit = /\b(audit|regulator|audit access)\b/i.test(text);
  const retention = /\b(retain\w*|retention|logs?|keep|years?)\b/i.test(text);
  const deletion = /\b(delet\w*|eras\w*)\b/i.test(text);
  const earlyDuration = /\b([0-6])\s*years?\b|\b\d+\s*(days?|months?)\b|\b(immediately|on request|any time|anytime|without delay|before 7 years)\b/i.test(text);
  return { text, dataTypes: [personal && 'Personal data', health && 'Health data'].filter((d): d is string => Boolean(d)), regions, storage, audit, retention, deletion, transfer: /\b(transfer\w*|cross.border|export\w*)\b/i.test(text) || (storage && regions.length > 1), earlyAuditDeletion: deletion && /\b(audit records?|audit logs?)\b/i.test(text) && earlyDuration };
}
export function retriever(feature: Feature): Section[] {
  const gdpr = feature.regions.includes('EU') || feature.dataTypes.includes('Personal data');
  const india = feature.regions.includes('India') && feature.storage;
  const health = feature.dataTypes.includes('Health data');
  return corpus.filter(s =>
    (s.framework === 'GDPR' && (gdpr || (feature.deletion && s.id === 'Art.17'))) ||
    (s.framework === 'DPDP' && (india || (feature.deletion && s.id === 'Sec.12'))) ||
    (s.framework === 'IN-LOC' && india) ||
    (s.framework === 'HIPAA' && (health || (feature.audit && s.id === '164.312(b)'))) ||
    (s.framework === 'US-AUDIT' && feature.audit) ||
    (s.framework === 'IN-RETAIN' && feature.retention) ||
    (s.framework === 'CCPA' && feature.deletion));
}
export function mapper(sections: Section[]) { return sections.map(s => ({ ...s })); }
export function conflictDetector(feature: Feature, sections: Section[]): Finding[] {
  const has = (framework: string, id?: string) => sections.some(s => s.framework === framework && (!id || s.id === id));
  const findings: Finding[] = [];
  if (has('IN-RETAIN') && has('GDPR', 'Art.17')) {
    const conflict = feature.earlyAuditDeletion && feature.dataTypes.includes('Personal data');
    findings.push({ id: 'RET-01', severity: conflict ? 'conflict' : 'tension', title: 'Erasure rights vs. audit retention', sections: ['GDPR Art.17', 'IN-RETAIN 301'], proof: conflict ? 'Assume an erasure request applies to the same personal audit record before year 7. Art.17 requires prompt erasure; 301 forbids deletion before year 7. Erasing that record violates 301, while retaining it violates the modeled prompt-erasure duty. Both actions cannot be performed on the same record at the same time. This proof is limited to the sample text, which omits exceptions.' : 'Art.17 supports erasure; 301 requires seven-year audit retention. No early erasure request for the same audit record is specified. Separate data classes may satisfy both; impossibility is not established.', action: 'Separate operational personal data from minimal audit records. Escalate overlapping erasure and retention duties for legal review; do not assume an exception.' });
  }
  if (feature.transfer && has('GDPR', 'Art.44')) findings.push({ id: 'XFR-02', severity: 'tension', title: 'Cross-border transfer conditions', sections: ['GDPR Art.44', ...(has('DPDP', 'Sec.16') ? ['DPDP Sec.16'] : [])], proof: 'Art.44 permits transfers when its conditions are met. Sec.16 allows restrictions on outbound transfers from India, but the sample names no restricted country. EU-to-India storage is not itself proof that either duty is impossible to meet.', action: 'Review transfer conditions, data origin, and any applicable restricted-country list before enabling transfers.' });
  if (has('US-AUDIT') && has('IN-LOC')) findings.push({ id: 'LOC-03', severity: 'tension', title: 'Regulator access vs. localization', sections: ['US-AUDIT 101', 'IN-LOC 201'], proof: '101 requires direct unredacted access, not a US-hosted copy. 201 limits storage and processing of resident-sensitive data to in-country servers. Access through an in-country environment may satisfy both. Resident scope and the location of access processing remain unconfirmed.', action: 'Keep applicable storage and processing in India. Review a controlled, in-country audit environment providing full unredacted records; redaction alone would not satisfy 101.' });
  return findings;
}
export function architect(feature: Feature, sections: Section[]): Recommendation[] {
  const has = (framework: string) => sections.some(s => s.framework === framework);
  const out: Recommendation[] = [];
  if (feature.storage) out.push({ title: 'Jurisdiction-aware data boundary', detail: has('IN-LOC') ? 'Place applicable resident-sensitive storage and processing on India-based servers. Confirm resident scope before applying this boundary to all EU data.' : 'Document storage and processing locations for each data class.', references: has('IN-LOC') ? ['IN-LOC 201'] : [] });
  if (has('GDPR')) out.push({ title: 'Encryption & access controls', detail: 'Encrypt personal data and pseudonymise identifiers where appropriate. Use scoped access and document transfer conditions before enabling cross-border flows.', references: ['GDPR Art.32', 'GDPR Art.44'] });
  if (feature.audit) out.push({ title: 'Controlled regulator access', detail: 'Review an in-country access environment with complete unredacted records. Record and examine access activity; confirm that remote processing does not cross the localization boundary.', references: ['US-AUDIT 101', 'HIPAA 164.312(b)'].filter(ref => sections.some(s => citation(s) === ref)) });
  if (feature.retention) out.push({ title: 'Separate audit lifecycle', detail: 'Partition minimal audit records from operational personal data. Enforce a seven-year audit retention floor and route overlapping erasure requests to legal review.', references: ['IN-RETAIN 301'].filter(ref => sections.some(s => citation(s) === ref)) });
  if (!out.length) out.push({ title: 'More context needed', detail: 'No supported architectural obligation was identified in this sample corpus.', references: [] });
  return out;
}
export function policyWriter(sections: Section[]): Policy[] { return sections.map((s, index) => ({ id: `POL-${String(index + 1).padStart(2, '0')}`, requirement: s.obligation, reference: citation(s) })); }
export function citationVerifier(sections: Section[]) {
  return sections.map(section => { const source = corpus.find(s => s.framework === section.framework && s.id === section.id); return { reference: citation(section), exists: Boolean(source), exact: source?.text === section.text, pass: Boolean(source) && source?.text === section.text }; });
}
export function analyze(text: string) {
  const feature = featureAnalyst(text); const sections = mapper(retriever(feature));
  return { feature, sections, findings: conflictDetector(feature, sections), architecture: architect(feature, sections), policies: policyWriter(sections), verification: citationVerifier(sections) };
}
export type Analysis = ReturnType<typeof analyze>;
