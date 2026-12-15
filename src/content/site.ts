export interface NavigationItem {
  label: string;
  to: string;
}

export interface CoreValue {
  title: string;
  description: string;
}

export interface WhyPillar {
  number: string;
  title: string;
  description: string;
}

export interface ApplicationStep {
  step: string;
  title: string;
  description: string;
}

export interface StudyComparisonRow {
  feature: string;
  online: string;
  onCampus: string;
}

export const SITE_CONFIG = {
  name: 'Pillars of Fire Bible College International',
  shortName: 'Pillars of Fire',
  acronym: 'PFBCI',
  tagline: 'Raising Firebrand Ministers for Global Transformation',
  siteUrl: (import.meta.env.VITE_SITE_URL as string | undefined) || 'https://pfbci.org.ng',
  websiteDisplay: 'pfbci.org.ng',
  locationShort: 'Lagos, Nigeria',
  address: 'No. 4, Joseph Udeh Street, Obajimi, Isuti Road, Egan Igando, along LASU Express Way, Lagos, Nigeria.',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=No.+4+Joseph+Udeh+Street+Obajimi+Isuti+Road+Egan+Igando+Lagos+Nigeria',
  registration: {
    body: 'Corporate Affairs Commission of Nigeria (CAC)',
    number: 'RC 7031485',
    summary: 'Registered with the Corporate Affairs Commission of Nigeria (CAC), RC 7031485.',
  },
  accreditation: {
    body: 'International Christian Accrediting Network (ICAN)',
    short: 'ICAN Accredited',
    summary: 'Accredited by the International Christian Accrediting Network (ICAN) for ministerial and theological training.',
  },
  vision:
    'To train and equip ministers of God to become resourceful in their ministerial calling for a global transformation.',
  mission:
    'To develop believers who demonstrate Christlike character, competence in ministry and commitment to impacting the world with the Gospel of Christ through sound Biblical teaching, role modelling, and practical experience.',
  motto: {
    verse:
      'Study to shew thyself approved unto God, a workman that needeth not to be ashamed, rightly dividing the word of truth.',
    reference: '2 Timothy 2:15',
  },
  honoraryAward: {
    eyebrow: 'Honorary Recognition',
    title: 'Honorary Award & Induction Available',
    statement:
      'We honour worthy and well-deserved ministers of God alongside distinguished sons and daughters of society whose lives and service have made lasting impact.',
    note: 'Nominations and enquiries for PFBCI Honorary Awards and Inductions are reviewed by the College Governing Council through the Admissions & Administration Office.',
    tracks: [
      {
        title: 'Worthy & Well-Deserved Ministers of God',
        subtitle: 'Pastoral, Apostolic & Kingdom Service',
        description:
          'Recognising faithful pastors, bishops, evangelists, missionaries, church planters, and Christian educators whose ministry, doctrine, and stewardship have strengthened the Body of Christ.',
        highlights: [
          'Demonstrated longevity and integrity in Christian ministry',
          'Measurable impact in discipleship, missions, or church leadership',
          'Verifiable endorsement and pastoral testimony of godly character',
        ],
      },
      {
        title: 'Distinguished Sons & Daughters of Society',
        subtitle: 'Civic Leadership, Philanthropy & Social Impact',
        description:
          'Honouring exemplary Christian professionals, community builders, educators, and humanitarians whose public service, enterprise, and generosity uplift society.',
        highlights: [
          'Proven record of ethical leadership and public or community impact',
          'Service to faith-based institutions, education, or humanitarian causes',
          'Endorsement from recognised ecclesiastical or community leaders',
        ],
      },
    ],
    processSteps: [
      {
        step: '01',
        title: 'Submit Nomination or Enquiry',
        description:
          'Provide nominee details, ministerial or civic biography, and verifiable impact summary using the nomination form or Admissions Office email.',
      },
      {
        step: '02',
        title: 'Governing Council Review',
        description:
          'The College Governing Council evaluates character, years of service, and measurable Kingdom or societal impact.',
      },
      {
        step: '03',
        title: 'Official Invitation & Documentation',
        description:
          'Approved honourees receive formal invitation correspondence, ceremony schedule, and academic regalia guidance.',
      },
      {
        step: '04',
        title: 'Conferment & Induction Ceremony',
        description:
          'Formal presentation of honorary recognition and fellowship induction during PFBCI Convocation in Lagos or coordinated cohorts.',
      },
    ],
  },
  aboutOverview: [
    'Pillars of Fire Bible College International (PFBCI) is a Christ-centred theological and ministerial training institution headquartered in Egan Igando, Lagos, Nigeria. Established to equip believers, pastors, church workers, and emerging leaders, the college delivers sound Biblical scholarship alongside practical ministerial formation.',
    'Through both structured on-campus cohorts in Lagos and flexible live and guided online study for Nigerian and diaspora learners, PFBCI has bred and graduated hundreds of ministers now serving across congregations, missions, and Christian organisations worldwide.',
    'Every programme integrates disciplined Scripture study, character formation, and hands-on ministry administration so graduates leave ready to serve with spiritual depth and organisational competence.',
  ],
  coreValues: [
    {
      title: 'Sound Biblical Teaching',
      description:
        'Rooted in careful exegesis and faithful exposition of Scripture, preparing ministers to rightly divide the word of truth.',
    },
    {
      title: 'Christlike Character',
      description:
        'Cultivating humility, holiness, integrity, and servant leadership as the bedrock of enduring Christian ministry.',
    },
    {
      title: 'Ministerial Competence',
      description:
        'Combining theological depth with practical training in church administration, pastoral care, music ministry, and church planting.',
    },
    {
      title: 'Role Modelling & Mentorship',
      description:
        'Learning alongside seasoned pastors, educators, and seminary leaders who model faithful service in local and global contexts.',
    },
    {
      title: 'Global Gospel Impact',
      description:
        'Equipping believers in Nigeria and across the diaspora to advance the Gospel across cultures and generations.',
    },
  ] satisfies CoreValue[],
  hero: {
    headline: 'Raising Firebrand Ministers for Global Transformation',
    subheadline:
      'Accredited online and on-campus theological training from Diploma to PhD in Lagos, Nigeria — equipping believers, pastors, and church leaders for faithful Gospel service.',
    primaryCta: 'Apply Now',
    secondaryCta: 'Explore Programmes',
    trustItems: [
      'CAC Registered (RC 7031485)',
      'ICAN Accredited',
      'Online & On-Campus Study',
      'Graduates Across the Globe',
    ],
    image: 'https://res.cloudinary.com/titznrnk/image/upload/v1797238922/PFBCI_1.png',
    imageAlt:
      'PFBCI graduates in blue, green, and red academic gowns holding certificates at the college convocation',
  },
  whyPillars: [
    {
      number: '01',
      title: 'Biblical Foundation',
      description:
        'Structured Scripture-first curriculum anchored in sound doctrine, exegesis, and faithful hermeneutics rather than passing trends.',
    },
    {
      number: '02',
      title: 'Practical Ministry',
      description:
        'Applied training in pastoral care, church administration, church planting, Christian counselling, and sacred music ministry.',
    },
    {
      number: '03',
      title: 'Flexible Online & On-Campus Study',
      description:
        'Attend classes at our Egan Igando campus in Lagos or join structured online study from anywhere in Nigeria and the diaspora.',
    },
    {
      number: '04',
      title: 'Global Network & Affiliations',
      description:
        'Connected with international theological institutions in the United States and worldwide, with certificates available on request.',
    },
  ] satisfies WhyPillar[],
  howToApply: [
    {
      step: '01',
      title: 'Choose Your Programme',
      description:
        'Browse our Diploma, Bachelor, Master’s, Doctorate, and PhD tracks to match your calling and ministry focus.',
    },
    {
      step: '02',
      title: 'Submit Your Application',
      description:
        'Complete the guided online form with your background, church reference, and ministerial statement in minutes.',
    },
    {
      step: '03',
      title: 'Pay Tuition via Bank Transfer',
      description:
        'Confirm your current programme fee with admissions, transfer to our official Providus Bank account, and submit your payment proof.',
    },
    {
      step: '04',
      title: 'Begin Lectures',
      description:
        'Receive orientation details, lecture timetable, and faculty guidance for online or Lagos on-campus classes.',
    },
  ] satisfies ApplicationStep[],
  bankDetails: {
    accountName: 'Pillars of Fire Bible College International',
    bankName: 'Providus Bank Plc',
    accountNumber: '9639902316',
    scamNotice:
      'Pay only into the official Providus Bank Plc account shown on this page. PFBCI never authorises payments into personal accounts or third-party wallets.',
  },
  contact: {
    admissionsEmail: 'admissions@pfbci.org.ng',
    infoEmail: 'info@pfbci.org.ng',
    phoneDisplay: '+234 805 987 4513 (08059874513)',
    phoneHref: 'tel:+2348059874513',
    whatsappDisplay: '+234 803 637 2313 (08036372313)',
    whatsappNumber: '2348036372313',
    whatsappDefaultMessage:
      'Hello Pillars of Fire Bible College International Admissions Office, I would like enquiries regarding programme enrolment.',
    officeHours: 'Monday – Friday, 9:00 AM – 4:00 PM WAT',
    socials: [
      {
        label: 'College Facebook',
        platform: 'Facebook',
        href: 'https://www.facebook.com/share/1YKxGvNuYK/',
      },
      {
        label: 'Instagram (@sammy_7549)',
        platform: 'Instagram',
        href: 'https://www.instagram.com/sammy_7549?igsh=dWxlbW9wc3M2N2Jv',
      },
      {
        label: 'TikTok (@pstsamueloibitoye)',
        platform: 'TikTok',
        href: 'https://www.tiktok.com/@pstsamueloibitoye?_r=1&_t=ZS-9CDgw9Wo6fn',
      },
    ],
  },
  admissions: {
    generalRequirements: [
      'A personal confession of faith in Jesus Christ and active fellowship in a Bible-believing local church.',
      'Completed online application form with accurate personal, academic, and ministerial background details.',
      'Name and ministry reference of your local pastor or spiritual overseer.',
      'Copies of prior academic or theological certificates (emailed to the Admissions Office after submitting the online form).',
      'One recent passport photograph and valid government-issued means of identification (emailed upon receiving your application reference).',
    ],
    importantDates: [
      { label: 'Rolling Applications', detail: 'Open throughout the year — pending client confirmation of fixed cohort dates' },
      { label: 'Next Cohort Orientation', detail: 'To be confirmed by Admissions Office upon enrolment' },
      { label: 'Mode Allocation', detail: 'Online and Lagos On-Campus timetables shared after registration' },
    ],
    note: 'Please note: PFBCI programmes provide faith-based, ministerial and theological training; durations range from 6 to 12 months depending on the programme level.',
  },
  onlineLearning: {
    image: '/src/assets/images/online_learning_study_1797126739490.jpg',
    imageAlt: 'A minister participating in an online theology lecture on a laptop alongside an open Bible and study notes',
    overview:
      'Designed for working believers, busy pastors, and diaspora students across the United Kingdom, North America, Europe, and Africa, our online study track delivers the same Biblical rigour and faculty mentorship as our Lagos classrooms.',
    howItWorks: [
      {
        title: 'Structured Teaching Modules',
        description:
          'Students receive guided course outlines, scripture reading schedules, and scheduled live interactive teaching sessions (exact platform details confirmed during orientation).',
      },
      {
        title: 'Faculty Mentorship & Pastoral Accountability',
        description:
          'Distance learners are paired with lecturers for assignment feedback, ministerial reflection, and project supervision.',
      },
      {
        title: 'Practical Ministry Integration',
        description:
          'Coursework connects directly to service in your local church or fellowship so learning translates immediately into ministry impact.',
      },
    ],
    comparison: [
      {
        feature: 'Weekly Format',
        online: 'Live virtual sessions and guided self-paced coursework',
        onCampus: 'In-person classroom lectures at Egan Igando, Lagos',
      },
      {
        feature: 'Location',
        online: 'Anywhere worldwide (Nigeria & diaspora)',
        onCampus: 'No. 4, Joseph Udeh Street, Egan Igando, Lagos',
      },
      {
        feature: 'Curriculum & Duration',
        online: 'Identical syllabus and completion timeline (6–12 months)',
        onCampus: 'Identical syllabus and completion timeline (6–12 months)',
      },
      {
        feature: 'Faculty Access',
        online: 'Virtual office hours, email, and supervised assessments',
        onCampus: 'Direct classroom engagement and on-site faculty mentoring',
      },
      {
        feature: 'Graduation & Certificates',
        online: 'Eligible for convocation & affiliated certificates on request',
        onCampus: 'Eligible for convocation & affiliated certificates on request',
      },
    ] satisfies StudyComparisonRow[],
    technicalRequirements: [
      'A reliable smartphone, tablet, or laptop computer with audio capability.',
      'Stable internet connection suitable for video sessions and downloading reading materials.',
      'Active email address and WhatsApp contact for cohort notices and faculty feedback.',
      'Quiet study environment with your preferred Bible translation and notebook.',
    ],
  },
  credits: {
    orchestratedBy: 'Kelechi Nwachukwu',
    role: 'Lead Developer',
    studio: 'Netbiz Owerri',
  },
  primaryNav: [
    { label: 'About', to: '/about' },
    { label: 'Programs', to: '/programs' },
    { label: 'Admissions', to: '/admissions' },
    { label: 'Affiliations', to: '/affiliations' },
    { label: 'Fees & Payment', to: '/fees-and-payment' },
    { label: 'Contact', to: '/contact' },
  ] satisfies NavigationItem[],
  footerQuickLinks: [
    { label: 'About the College', to: '/about' },
    { label: "President's Welcome", to: '/president' },
    { label: 'All Programmes', to: '/programs' },
    { label: 'Admissions Guide', to: '/admissions' },
    { label: 'Online Learning', to: '/online-learning' },
    { label: 'Honorary Awards & Inductions', to: '/honorary-awards' },
    { label: 'PFBCI Videos', to: '/videos' },
    { label: 'PFBCI Gallery', to: '/gallery' },
    { label: 'Affiliations', to: '/affiliations' },
    { label: 'Fees & Payment', to: '/fees-and-payment' },
    { label: 'Request Certificate', to: '/request-certificate' },
    { label: 'Frequently Asked Questions', to: '/faq' },
    { label: 'Contact Admissions', to: '/contact' },
  ] satisfies NavigationItem[],
};
