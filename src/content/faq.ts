export type FaqCategory = 'Admissions' | 'Programmes' | 'Payment' | 'Certificates' | 'Online Study';

export interface FaqItem {
  id: string;
  category: FaqCategory;
  question: string;
  answer: string;
}

export const FAQ_CATEGORIES: FaqCategory[] = [
  'Admissions',
  'Programmes',
  'Payment',
  'Certificates',
  'Online Study',
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-how-to-apply',
    category: 'Admissions',
    question: 'How do I apply to Pillars of Fire Bible College International?',
    answer:
      'Click "Apply Now", complete the four-step online application form with your personal, programme, and ministry background details, and submit. You will immediately receive an application reference number (e.g. PFBCI-20261212-1234) along with instructions on emailing your passport photograph and supporting certificates to the Admissions Office.',
  },
  {
    id: 'faq-documents-email',
    category: 'Admissions',
    question: 'Why do I email my certificates and passport photo separately after applying?',
    answer:
      'Our online application portal captures your full application details cleanly without requiring heavy file uploads on mobile data. Once you submit the form, simply quote your application reference number and email your credentials and passport photograph directly to our Admissions Office.',
  },
  {
    id: 'faq-when-intakes',
    category: 'Admissions',
    question: 'When can I start my programme?',
    answer:
      'Applications are accepted continuously, and the Admissions Office assigns incoming students to the next available cohort orientation. Contact Admissions or submit your application to receive upcoming cohort start dates.',
  },
  {
    id: 'faq-program-levels',
    category: 'Programmes',
    question: 'What study levels and durations are offered at PFBCI?',
    answer:
      'PFBCI currently offers Diploma (6 months), Bachelor (8 months), Master’s (10 months), Doctorate (1 year), and PhD (1 year) programmes across Theology, Pastoral Ministry, Prophetic Ministry, Christian Music Education, Church Administration, Church Planting, Christian Leadership, Guidance and Counselling, and Christian Communications.',
  },
  {
    id: 'faq-faith-based-degrees',
    category: 'Programmes',
    question: 'Are PFBCI degrees faith-based ministerial qualifications?',
    answer:
      'Yes. PFBCI is registered with the Corporate Affairs Commission of Nigeria (RC 7031485) and accredited by the International Christian Accrediting Network (ICAN). Our degrees and diplomas are dedicated faith-based theological and ministerial credentials designed to equip believers for church and global Gospel service.',
  },
  {
    id: 'faq-how-to-pay',
    category: 'Payment',
    question: 'How are tuition and fees paid?',
    answer:
      'All payments are made strictly by bank transfer into our official Providus Bank Plc account (Account Name: Pillars of Fire Bible College International, Account Number: 9639902316). Always include your application reference number in the transfer narration and complete the Payment Confirmation form afterwards.',
  },
  {
    id: 'faq-tuition-amount',
    category: 'Payment',
    question: 'What are the application form fees and how do I confirm tuition?',
    answer:
      'Application form fees are ₦5,000 (Certificate), ₦10,000 (Diploma), ₦15,000 (Bachelor Degree), ₦20,000 (Master’s Degree), and ₦30,000 (Doctorate / PhD). Programme tuition fees vary by level and are confirmed directly by our Admissions Office via the Contact page or WhatsApp.',
  },
  {
    id: 'faq-affiliated-certificates',
    category: 'Certificates',
    question: 'Do graduates automatically receive certificates from international affiliated universities?',
    answer:
      'No. Certificates of graduation from our international affiliated universities (including Highstone Global University, Triune Biblical University, International Institute of Church Management, and Cambridge Theological University) are issued on the student’s request only, using our Request Certificate page.',
  },
  {
    id: 'faq-diaspora-online',
    category: 'Online Study',
    question: 'Can pastors and students outside Lagos or abroad study completely online?',
    answer:
      'Yes. All our programmes from Diploma to PhD are offered in both online and on-campus study modes. Believers across Nigeria and in the UK, USA, Europe, and other nations complete the full curriculum remotely with faculty support.',
  },
  {
    id: 'faq-campus-location',
    category: 'Online Study',
    question: 'Where is the physical campus located for on-campus students?',
    answer:
      'Our campus is located at No. 4, Joseph Udeh Street, Obajimi, Isuti Road, Egan Igando, along LASU Express Way, Lagos, Nigeria.',
  },
];
