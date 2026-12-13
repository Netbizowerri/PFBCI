export interface AffiliationPartner {
  id: string;
  name: string;
  location: string;
  relationship: 'Affiliated Institution' | 'Official Representative';
  summary: string;
}

export const AFFILIATIONS_CONTENT = {
  certificatePolicy:
    "Certificates of graduation from our international affiliated universities are issued on the student's request only.",
  accreditation: {
    name: 'International Christian Accrediting Network (ICAN)',
    statement:
      'Pillars of Fire Bible College International operates as an ICAN-accredited faith-based ministerial training college, upholding structured theological curricula and accountability.',
  },
  registration: {
    name: 'Corporate Affairs Commission of Nigeria (CAC)',
    rcNumber: 'RC 7031485',
    statement:
      'Legally registered in Nigeria with the Corporate Affairs Commission (CAC) under registration number RC 7031485.',
  },
  partners: [
    {
      id: 'highstone-global-university',
      name: 'Highstone Global University',
      location: 'Texas, USA',
      relationship: 'Affiliated Institution',
      summary:
        'International Christian university partner connected with PFBCI for ministerial recognition and optional graduate certificate issuance upon request.',
    },
    {
      id: 'triune-biblical-university',
      name: 'Triune Biblical University',
      location: 'New York City, USA',
      relationship: 'Affiliated Institution',
      summary:
        'Global theological training affiliation supporting cross-border Christian education and optional affiliated graduation credentials.',
    },
    {
      id: 'salvation-herald-bible-college',
      name: 'Salvation Herald Bible College International',
      location: 'International Network',
      relationship: 'Affiliated Institution',
      summary:
        'Partner Bible college sharing commitment to sound Scripture teaching, evangelism, and pastoral equipping.',
    },
    {
      id: 'iicm-florida',
      name: 'International Institute of Church Management',
      location: 'Florida, USA',
      relationship: 'Official Representative',
      summary:
        'PFBCI serves as an Official Representative, connecting church administrators and leaders with structured ecclesiastical management standards.',
    },
    {
      id: 'cambridge-theological-university',
      name: 'Cambridge Theological University',
      location: 'Ohio, USA',
      relationship: 'Official Representative',
      summary:
        'PFBCI serves as an Official Representative, advancing global theological study and optional international certification for eligible graduates.',
    },
  ] satisfies AffiliationPartner[],
  integrityNote:
    'PFBCI programmes are faith-based theological and ministerial qualifications designed for Christian ministry, church leadership, and spiritual service.',
};
