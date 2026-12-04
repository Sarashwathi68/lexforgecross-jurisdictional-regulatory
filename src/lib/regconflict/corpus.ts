export type Section = { framework: string; id: string; text: string; obligation: string };
export const corpus: Section[] = [
  { framework: 'GDPR', id: 'Art.17', text: 'The data subject shall have the right to obtain erasure of personal data without undue delay.', obligation: 'Enable prompt erasure of personal data.' },
  { framework: 'GDPR', id: 'Art.33', text: 'The controller shall notify the supervisory authority of a personal data breach within 72 hours of becoming aware of it.', obligation: 'Notify the supervisory authority within 72 hours.' },
  { framework: 'GDPR', id: 'Art.44', text: 'Personal data may be transferred to a third country only if the conditions of this Chapter are complied with.', obligation: 'Satisfy conditions for third-country transfers.' },
  { framework: 'GDPR', id: 'Art.32', text: 'The controller and processor shall implement appropriate technical measures including pseudonymisation and encryption of personal data.', obligation: 'Implement appropriate technical safeguards.' },
  { framework: 'DPDP', id: 'Sec.16', text: 'The Central Government may restrict the transfer of personal data to certain countries or territories outside India.', obligation: 'Check applicable outbound transfer restrictions.' },
  { framework: 'DPDP', id: 'Sec.12', text: 'A data principal shall have the right to correction and erasure of personal data.', obligation: 'Support correction and erasure requests.' },
  { framework: 'HIPAA', id: '164.312(b)', text: 'Covered entities shall implement mechanisms that record and examine activity in systems containing electronic protected health information.', obligation: 'Record and examine access to health information.' },
  { framework: 'HIPAA', id: '164.404', text: 'A covered entity shall notify affected individuals of a breach without unreasonable delay and no later than 60 days after discovery.', obligation: 'Notify affected individuals no later than 60 days.' },
  { framework: 'CCPA', id: '1798.105', text: 'A consumer shall have the right to request that a business delete personal information collected from the consumer.', obligation: 'Provide a consumer deletion-request process.' },
  { framework: 'US-AUDIT', id: '101', text: 'A covered company shall provide regulators direct access to complete unredacted records on request, regardless of storage location.', obligation: 'Provide direct access to complete, unredacted records.' },
  { framework: 'IN-LOC', id: '201', text: 'Sensitive personal data of residents shall be stored and processed only on servers physically located within the country.', obligation: 'Keep resident-sensitive data storage and processing in-country.' },
  { framework: 'IN-RETAIN', id: '301', text: 'Audit records shall be retained for a minimum of 7 years and shall not be deleted before that period ends.', obligation: 'Retain audit records for at least 7 years.' },
];
export const sampleFeature = "Store EU users' personal and health data on servers in India, with direct audit access for a US regulator, and keep audit logs for 7 years";
export const agents = ['Feature Analyst', 'Retriever', 'Mapper', 'Conflict Detector', 'Architect', 'Policy Writer', 'Citation Verifier'] as const;
