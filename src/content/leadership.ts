export interface LeaderProfile {
  name: string;
  role: string;
  credentials?: string;
  bio: string;
  expertise: string[];
  image: string;
  imageAlt: string;
}

export const PRESIDENT_SPEECH = {
  greeting: 'Dear Prospective Student, Partner, and Servant of Christ,',
  title: 'Welcome to Pillars of Fire Bible College International',
  leadExcerpt:
    'I am deeply honoured to welcome you to Pillars of Fire Bible College International (PFBCI), where men and women of God are bred, refined in Scripture, and commissioned for purposeful service across the nations.',
  paragraphs: [
    'We live in a generation that urgently needs ministers whose passion for the Gospel is matched by Biblical literacy, Christlike integrity, and practical competence. Spiritual enthusiasm without sound doctrine soon falters, while academic knowledge without the fire of the Spirit lacks transforming power. At Pillars of Fire Bible College International, we bridge both.',
    'Our vision is clear: to train and equip ministers of God to become resourceful in their ministerial calling for a global transformation. Through disciplined study of the Word, seasoned role modelling, and practical engagement in church administration, pastoral care, music ministry, and church planting, our students are developed into dependable workmen who need not to be ashamed.',
    'Whether you join us on campus in Egan Igando, Lagos, or connect with our cohorts online from across Nigeria and the international diaspora, you will enter a nurturing community of faculty and fellow believers dedicated to your spiritual growth and ministerial effectiveness.',
    'As our motto declares from 2 Timothy 2:15, "Study to shew thyself approved unto God, a workman that needeth not to be ashamed, rightly dividing the word of truth." I warmly invite you to take your next step of preparation with us today.',
  ],
  pullQuote:
    'Spiritual enthusiasm without sound doctrine soon falters, while academic knowledge without the fire of the Spirit lacks transforming power. At PFBCI, we train faithful workmen who rightly divide the word of truth.',
  signature: {
    name: 'Prof. Samuel Oluwatoyin Ibitoye',
    title: 'President, Pillars of Fire Bible College International',
    credentials: 'Ph.D, D.D, D.Th, M.Th, B.Th, Dip, Cert',
  },
};

export const GOVERNING_COUNCIL: LeaderProfile[] = [
  {
    name: 'Prof. Samuel Oluwatoyin Ibitoye',
    role: 'President / Rector',
    credentials: 'Ph.D, D.D, D.Th, M.Th, B.Th, Dip, Cert',
    bio: 'Provides spiritual, academic, and institutional leadership for Pillars of Fire Bible College International across Lagos and global online cohorts.',
    expertise: [
      'Church Administration & Management',
      'Church Planting & International Missions',
      'Seminary & Bible College Education',
    ],
    image:
      'https://res.cloudinary.com/titznrnk/image/upload/v1797152646/Professor_Samuel_Oluwatoyin_PhD_President_Rector.jpg',
    imageAlt:
      'Prof. Samuel Oluwatoyin Ibitoye (Ph.D), President and Rector of Pillars of Fire Bible College International',
  },
  {
    name: 'Pastor Abigael M. Ibitoye',
    role: 'Vice President / Deputy Rector',
    credentials: 'Ph.D',
    bio: 'Supports executive governance, pastoral formation, and ministerial mentoring across all academic programmes and student fellowships.',
    expertise: [
      'College Governance & Leadership',
      'Ministerial Mentoring',
      'Pastoral Care & Formation',
    ],
    image:
      'https://res.cloudinary.com/titznrnk/image/upload/v1797152867/Pastor_Abigael_M.Ibitoye_PhD_Vice_President_Deputy_Rector.jpg',
    imageAlt:
      'Pastor Abigael M. Ibitoye (Ph.D), Vice President and Deputy Rector of Pillars of Fire Bible College International',
  },
  {
    name: 'Pastor Mogaji Akin',
    role: 'The Registrar',
    credentials: 'Ph.D',
    bio: 'Oversees admissions records, student enrolment, academic transcripts, and official institutional documentation.',
    expertise: [
      'Academic Registry & Records',
      'Admissions Administration',
      'Certification & Compliance',
    ],
    image:
      'https://res.cloudinary.com/titznrnk/image/upload/v1797152957/Pastor_Mogaji_Akin-PhD_The_Registrar.jpg',
    imageAlt:
      'Pastor Mogaji Akin (Ph.D), The Registrar of Pillars of Fire Bible College International',
  },
  {
    name: 'Prof. Jim Emmanuel',
    role: 'Director of Academic Affairs',
    credentials: 'Ph.D',
    bio: 'Oversees academic program development, faculty appointments, and curriculum quality assurance across all levels of study.',
    expertise: [
      'Academic Program Development',
      'Faculty Appointments & Quality Assurance',
      'Curriculum Design',
    ],
    image:
      'https://res.cloudinary.com/titznrnk/image/upload/v1797237244/Professor_Jim_Emmanuel_Director_of_Academic_Affairs_1.jpg',
    imageAlt:
      'Prof. Jim Emmanuel (Ph.D), Director of Academic Affairs at Pillars of Fire Bible College International',
  },
  {
    name: 'Ven. Dr. E. O. Fabusoro',
    role: 'Director of Studies',
    credentials: 'Doctorate',
    bio: 'Coordinates curriculum delivery, lecture timetables, faculty instruction, and academic standards for online and on-campus students.',
    expertise: [
      'Curriculum & Academic Planning',
      'Faculty Supervision',
      'Theological Instruction',
    ],
    image:
      'https://res.cloudinary.com/titznrnk/image/upload/v1797153100/Ven.Doctor_E._O_Fabusoro_Director_of_Studies.jpg',
    imageAlt:
      'Ven. Dr. E. O. Fabusoro, Director of Studies at Pillars of Fire Bible College International',
  },
  {
    name: 'Pastor Adedeji A. Oladapo',
    role: 'Grand Patron of the College',
    credentials: 'Ph.D',
    bio: 'Provides fatherly counsel, spiritual patronage, and strategic institutional support for the college’s ministerial mission worldwide.',
    expertise: [
      'Institutional Patronage & Counsel',
      'Ministerial Mentorship',
      'Kingdom Stewardship',
    ],
    image:
      'https://res.cloudinary.com/titznrnk/image/upload/v1797228364/Pastor_Adedeji_A._Oladapo_PhD_Grand_Patron_of_The_College.jpg',
    imageAlt:
      'Pastor Adedeji A. Oladapo (Ph.D), Grand Patron of Pillars of Fire Bible College International',
  },
  {
    name: 'Pastor Elizabeth Adetutu Adekunle',
    role: 'Grand Matron of the College',
    credentials: 'Ph.D',
    bio: 'Guides student welfare, spiritual encouragement, and maternal pastoral oversight across the college community.',
    expertise: [
      'Student Welfare & Counsel',
      'Spiritual Mentorship',
      'Community Support',
    ],
    image:
      'https://res.cloudinary.com/titznrnk/image/upload/v1797153439/Pastor_Elizabeth_Adetutu_Adekunle_PhD_Grand_Matron_of_The_College_1.jpg',
    imageAlt:
      'Pastor Elizabeth Adetutu Adekunle (Ph.D), Grand Matron of Pillars of Fire Bible College International',
  },
  {
    name: 'Dr. Esther Damilola Mogaji',
    role: 'College Bursar',
    credentials: 'Doctorate',
    bio: 'Stewards college finances, tuition and application fee reconciliation, and institutional accounting records.',
    expertise: [
      'Financial Stewardship',
      'Bursary & Fee Reconciliation',
      'Institutional Accountability',
    ],
    image:
      'https://res.cloudinary.com/titznrnk/image/upload/v1797153469/Doctor_Esther_Damilola_Mogaji_College_Bursar.jpg',
    imageAlt:
      'Dr. Esther Damilola Mogaji, College Bursar of Pillars of Fire Bible College International',
  },
  {
    name: 'Pastor Patricia Ngozi Oleh',
    role: 'Public Relations Officer (PRO)',
    credentials: 'Ph.D',
    bio: 'Leads institutional communications, public engagement, church outreach partnerships, and alumni relations.',
    expertise: [
      'Public Relations & Outreach',
      'Institutional Communications',
      'Church & Partner Engagement',
    ],
    image:
      'https://res.cloudinary.com/titznrnk/image/upload/v1797153585/Pastor_Patricia_Ngozi_Oleh_PhD_Public_Relation_Officer_PRO.jpg',
    imageAlt:
      'Pastor Patricia Ngozi Oleh (Ph.D), Public Relations Officer of Pillars of Fire Bible College International',
  },
  {
    name: 'Evang. Goodluck Daniel Ibitoye',
    role: 'College Librarian',
    credentials: 'B.Th',
    bio: 'Manages theological library resources, Biblical research collections, and student study material access.',
    expertise: [
      'Theological Library Services',
      'Study Resource Management',
      'Research Support',
    ],
    image:
      'https://res.cloudinary.com/titznrnk/image/upload/v1797153689/Evang_Goodluck_Daniel_Ibitoye_-_B.Th_College_Librarian.jpg',
    imageAlt:
      'Evang. Goodluck Daniel Ibitoye (B.Th), College Librarian of Pillars of Fire Bible College International',
  },
];

export const LEADERSHIP_TEAM = GOVERNING_COUNCIL;
