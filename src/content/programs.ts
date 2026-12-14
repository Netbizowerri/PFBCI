export type Level = 'certificate' | 'diploma' | 'bachelor' | 'masters' | 'doctorate' | 'phd';

export interface LevelInfo {
  id: Level;
  label: string;
  shortLabel: string;
  durationLabel: string;
  durationMonths: number;
  formFeeNGN: number;
  summary: string;
  image?: string;
  imageAlt?: string;
  generalEntry: string[];
}

export interface Program {
  slug: string;
  title: string;
  shortTitle: string;
  level: Level;
  durationMonths: number;
  mode: ('online' | 'on-campus')[];
  summary: string;
  outcomes: string[];
  entryRequirements: string[];
  sampleCourses: string[];
  featured?: boolean;
  tuitionNGN?: number;
}

export const LEVEL_ORDER: Level[] = [
  'certificate',
  'diploma',
  'bachelor',
  'masters',
  'doctorate',
  'phd',
];

export const LEVEL_META: Record<Level, LevelInfo> = {
  certificate: {
    id: 'certificate',
    label: 'Certificate',
    shortLabel: 'Certificate',
    durationLabel: '3 Months',
    durationMonths: 3,
    formFeeNGN: 5000,
    summary: 'Short-term foundational ministerial formation (curriculum pending client specification).',
    generalEntry: [
      'Born-again believer committed to Christian service.',
      'Ability to read and write in English.',
    ],
  },
  diploma: {
    id: 'diploma',
    label: 'Diploma',
    shortLabel: 'Diploma',
    durationLabel: '6 Months',
    durationMonths: 6,
    formFeeNGN: 10000,
    summary: 'Foundational Bible and practical ministry training for emerging workers, choir leaders, and church planters.',
    image: '/src/assets/images/pathway_diploma_1797131948262.jpg',
    imageAlt: 'Open study Bible and handwritten lecture notes in a sunlit Bible college classroom for Diploma training',
    generalEntry: [
      'Confessed faith in Jesus Christ and active membership in a local church.',
      'Secondary school qualification (WAEC/NECO/GCE or equivalent) or mature ministerial experience.',
      'Endorsement from a local pastor or church leader.',
    ],
  },
  bachelor: {
    id: 'bachelor',
    label: 'Bachelor',
    shortLabel: 'Bachelor',
    durationLabel: '8 Months',
    durationMonths: 8,
    formFeeNGN: 15000,
    summary: 'Comprehensive undergraduate theological and leadership formation for serving ministers and advanced students.',
    image: '/src/assets/images/pathway_bachelor_1797131948625.jpg',
    imageAlt: 'Undergraduate theology students discussing Scripture and textbooks together at a seminar table for Bachelor programmes',
    generalEntry: [
      'Diploma in Theology or Ministry from PFBCI or a recognised Bible college (or equivalent post-secondary qualification).',
      'Active involvement in local church ministry or Christian leadership.',
      'Completed application with pastoral reference.',
    ],
  },
  masters: {
    id: 'masters',
    label: "Master's",
    shortLabel: "Master's",
    durationLabel: '10 Months',
    durationMonths: 10,
    formFeeNGN: 20000,
    summary: 'Postgraduate ministerial specialisation deepening theological synthesis, counselling, and organisational leadership.',
    image: '/src/assets/images/pathway_masters_1797131949371.jpg',
    imageAlt: "Postgraduate theology scholar studying biblical commentaries and writing research notes for Master's programmes",
    generalEntry: [
      'Bachelor’s degree in Theology, Ministry, or a recognised academic discipline (with prior ministry experience).',
      'Demonstrated commitment to Christian leadership, teaching, or pastoral care.',
      'Pastoral endorsement and statement of ministerial calling.',
    ],
  },
  doctorate: {
    id: 'doctorate',
    label: 'Doctorate',
    shortLabel: 'Doctorate',
    durationLabel: '1 Year',
    durationMonths: 12,
    formFeeNGN: 30000,
    summary: 'Senior professional ministerial training equipping seasoned pastors and leaders for institutional and global impact.',
    image: '/src/assets/images/pathway_doctorate_1797131949324.jpg',
    imageAlt: 'Senior pastor and Christian leader studying Scripture at a timber desk in an academic study for Doctorate programmes',
    generalEntry: [
      'Master’s degree in Theology, Divinity, or an approved ministry field.',
      'Significant verifiable years of active Christian ministry or church leadership.',
      'Senior ministerial recommendation and project proposal.',
    ],
  },
  phd: {
    id: 'phd',
    label: 'PhD',
    shortLabel: 'PhD',
    durationLabel: '1 Year',
    durationMonths: 12,
    formFeeNGN: 30000,
    summary: 'Advanced research-driven Christian scholarship and leadership specialisation for educators, executives, and senior ministers.',
    image: '/src/assets/images/pathway_phd_1797131950023.jpg',
    imageAlt: 'Theological dissertation volumes and research workspace in a seminary library for PhD programmes',
    generalEntry: [
      'Recognised Master’s degree in Theology, Divinity, or related Christian discipline.',
      'Proven leadership, academic writing readiness, and active ministerial standing.',
      'Research focus statement submitted during admissions review.',
    ],
  },
};

export interface FormFeeItem {
  label: string;
  amountNGN: number;
}

export const FORM_FEES: FormFeeItem[] = [
  { label: 'Certificate Form', amountNGN: 5000 },
  { label: 'Diploma Form', amountNGN: 10000 },
  { label: 'Bachelor Degree Form', amountNGN: 15000 },
  { label: "Master's Degree Form", amountNGN: 20000 },
  { label: 'Doctorate / PhD Form', amountNGN: 30000 },
];

function makeOutcomes(area: string, levelLabel: string): string[] {
  return [
    `Articulate sound Biblical and theological foundations relevant to ${area.toLowerCase()} at the ${levelLabel} level.`,
    `Apply practical ministry frameworks with Christlike character, ethical integrity, and pastoral sensitivity.`,
    `Design, organise, and lead initiatives in ${area.toLowerCase()} within local churches and wider mission fields.`,
    `Communicate Gospel truth clearly across diverse congregations and cultural contexts.`,
  ];
}

function makeSampleCourses(area: string, level: Level): string[] {
  const prefix = level === 'diploma' ? 'Foundations of' : level === 'bachelor' ? 'Intermediate' : 'Advanced Seminar in';
  return [
    'Biblical Hermeneutics & Old/New Testament Survey',
    `${prefix} ${area}`,
    'Christian Character, Ethics & Spiritual Formation',
    'Practical Ministry Practicum & Capstone Reflection',
  ];
}

export const PROGRAMS: Program[] = [
  // DIPLOMA (6 months)
  {
    slug: 'diploma-pastoral-ministry',
    title: 'Diploma in Pastoral Ministry',
    shortTitle: 'Pastoral Ministry',
    level: 'diploma',
    durationMonths: 6,
    mode: ['online', 'on-campus'],
    featured: true,
    summary:
      'Equips emerging pastors and church workers with Biblical preaching, shepherd care, sacraments, and local church leadership fundamentals.',
    outcomes: makeOutcomes('Pastoral Ministry', 'Diploma'),
    entryRequirements: LEVEL_META.diploma.generalEntry,
    sampleCourses: makeSampleCourses('Pastoral Care & Homiletics', 'diploma'),
  },
  {
    slug: 'diploma-prophetic-ministry',
    title: 'Diploma in Prophetic Ministry',
    shortTitle: 'Prophetic Ministry',
    level: 'diploma',
    durationMonths: 6,
    mode: ['online', 'on-campus'],
    summary:
      'Establishes Biblical discernment, Old and New Testament prophetic foundations, and accountable spiritual leadership in the local church.',
    outcomes: makeOutcomes('Prophetic Ministry', 'Diploma'),
    entryRequirements: LEVEL_META.diploma.generalEntry,
    sampleCourses: makeSampleCourses('Biblical Prophecy & Spiritual Discernment', 'diploma'),
  },
  {
    slug: 'diploma-theology',
    title: 'Diploma in Theology',
    shortTitle: 'Theology',
    level: 'diploma',
    durationMonths: 6,
    mode: ['online', 'on-campus'],
    summary:
      'Provides a structured grounding in Christian doctrine, Biblical interpretation, church history, and apologetics for faithful teaching.',
    outcomes: makeOutcomes('Systematic & Biblical Theology', 'Diploma'),
    entryRequirements: LEVEL_META.diploma.generalEntry,
    sampleCourses: makeSampleCourses('Christian Doctrine & Bible Survey', 'diploma'),
  },
  {
    slug: 'diploma-christian-music-education',
    title: 'Diploma in Christian Music Education',
    shortTitle: 'Christian Music Education',
    level: 'diploma',
    durationMonths: 6,
    mode: ['online', 'on-campus'],
    summary:
      'Develops worship leaders, choir directors, and church musicians in Biblical theology of worship, vocal direction, and ensemble ministry.',
    outcomes: makeOutcomes('Christian Music Education & Worship', 'Diploma'),
    entryRequirements: LEVEL_META.diploma.generalEntry,
    sampleCourses: makeSampleCourses('Theology of Worship & Music Direction', 'diploma'),
  },
  {
    slug: 'diploma-church-planting-and-management',
    title: 'Diploma in Church Planting and Management',
    shortTitle: 'Church Planting and Management',
    level: 'diploma',
    durationMonths: 6,
    mode: ['online', 'on-campus'],
    summary:
      'Prepares evangelists and pioneers to launch healthy new fellowships, disciple new converts, and establish sustainable church systems.',
    outcomes: makeOutcomes('Church Planting & Evangelism', 'Diploma'),
    entryRequirements: LEVEL_META.diploma.generalEntry,
    sampleCourses: makeSampleCourses('Mission Strategy & Church Planting', 'diploma'),
  },
  {
    slug: 'diploma-church-administration-and-management',
    title: 'Diploma in Church Administration and Management',
    shortTitle: 'Church Administration and Management',
    level: 'diploma',
    durationMonths: 6,
    mode: ['online', 'on-campus'],
    summary:
      'Trains church administrators, secretaries, and department heads in stewardship, ministry planning, governance, and team coordination.',
    outcomes: makeOutcomes('Church Administration & Stewardship', 'Diploma'),
    entryRequirements: LEVEL_META.diploma.generalEntry,
    sampleCourses: makeSampleCourses('Ecclesiastical Administration & Stewardship', 'diploma'),
  },

  // BACHELOR (8 months)
  {
    slug: 'bachelor-advanced-theology',
    title: 'Bachelor in Advanced Theology',
    shortTitle: 'Advanced Theology',
    level: 'bachelor',
    durationMonths: 8,
    mode: ['online', 'on-campus'],
    featured: true,
    summary:
      'Deepens undergraduate mastery of systematic theology, Biblical exegesis, historical theology, and contemporary doctrinal issues.',
    outcomes: makeOutcomes('Advanced Theology', 'Bachelor'),
    entryRequirements: LEVEL_META.bachelor.generalEntry,
    sampleCourses: makeSampleCourses('Systematic & Historical Theology', 'bachelor'),
  },
  {
    slug: 'bachelor-advanced-pastoral-ministry',
    title: 'Bachelor in Advanced Pastoral Ministry',
    shortTitle: 'Advanced Pastoral Ministry',
    level: 'bachelor',
    durationMonths: 8,
    mode: ['online', 'on-campus'],
    summary:
      'Strengthens expository preaching, crisis pastoral counselling, congregational discipleship, and multi-staff ministry leadership.',
    outcomes: makeOutcomes('Advanced Pastoral Ministry', 'Bachelor'),
    entryRequirements: LEVEL_META.bachelor.generalEntry,
    sampleCourses: makeSampleCourses('Expository Preaching & Shepherd Care', 'bachelor'),
  },
  {
    slug: 'bachelor-advanced-prophetic-ministry',
    title: 'Bachelor in Advanced Prophetic Ministry',
    shortTitle: 'Advanced Prophetic Ministry',
    level: 'bachelor',
    durationMonths: 8,
    mode: ['online', 'on-campus'],
    summary:
      'Examines prophetic books, New Testament gifts, spiritual warfare, and pastoral accountability for mature ministry expression.',
    outcomes: makeOutcomes('Advanced Prophetic Ministry', 'Bachelor'),
    entryRequirements: LEVEL_META.bachelor.generalEntry,
    sampleCourses: makeSampleCourses('Prophetic Literature & Apostolic Order', 'bachelor'),
  },
  {
    slug: 'bachelor-christian-music-education',
    title: 'Bachelor in Christian Music Education',
    shortTitle: 'Christian Music Education',
    level: 'bachelor',
    durationMonths: 8,
    mode: ['online', 'on-campus'],
    summary:
      'Combines liturgical theology, choir pedagogy, composition principles, and music department leadership for growing churches.',
    outcomes: makeOutcomes('Christian Music Education', 'Bachelor'),
    entryRequirements: LEVEL_META.bachelor.generalEntry,
    sampleCourses: makeSampleCourses('Sacred Music Pedagogy & Liturgy', 'bachelor'),
  },
  {
    slug: 'bachelor-advanced-church-administration-and-management',
    title: 'Bachelor in Advanced Church Administration and Management',
    shortTitle: 'Advanced Church Administration and Management',
    level: 'bachelor',
    durationMonths: 8,
    mode: ['online', 'on-campus'],
    summary:
      'Covers financial accountability, charity governance, personnel coordination, and operational systems for expanding ministries.',
    outcomes: makeOutcomes('Advanced Church Administration', 'Bachelor'),
    entryRequirements: LEVEL_META.bachelor.generalEntry,
    sampleCourses: makeSampleCourses('Ministry Operations & Legal Governance', 'bachelor'),
  },
  {
    slug: 'bachelor-advanced-christian-leadership-and-management',
    title: 'Bachelor in Advanced Christian Leadership and Management',
    shortTitle: 'Advanced Christian Leadership and Management',
    level: 'bachelor',
    durationMonths: 8,
    mode: ['online', 'on-campus'],
    featured: true,
    summary:
      'Builds servant-leadership capacity, strategic visioning, team development, and conflict resolution rooted in Scripture.',
    outcomes: makeOutcomes('Advanced Christian Leadership', 'Bachelor'),
    entryRequirements: LEVEL_META.bachelor.generalEntry,
    sampleCourses: makeSampleCourses('Transformational Christian Leadership', 'bachelor'),
  },
  {
    slug: 'bachelor-advanced-church-planting-and-management',
    title: 'Bachelor in Advanced Church Planting and Management',
    shortTitle: 'Advanced Church Planting and Management',
    level: 'bachelor',
    durationMonths: 8,
    mode: ['online', 'on-campus'],
    summary:
      'Equips regional overseers and church planters to multiply resilient congregations across urban, rural, and cross-cultural settings.',
    outcomes: makeOutcomes('Advanced Church Planting', 'Bachelor'),
    entryRequirements: LEVEL_META.bachelor.generalEntry,
    sampleCourses: makeSampleCourses('Cross-Cultural Missiology & Church Multiplication', 'bachelor'),
  },
  {
    slug: 'bachelor-christian-entrepreneurship-and-management',
    title: 'Bachelor in Christian Entrepreneurship and Management (CEM)',
    shortTitle: 'Christian Entrepreneurship & Management (CEM)',
    level: 'bachelor',
    durationMonths: 8,
    mode: ['online', 'on-campus'],
    summary:
      'Equips believers and bi-vocational ministers to build ethical Kingdom enterprises, steward resources wisely, and integrate Christian faith with sustainable venture management.',
    outcomes: makeOutcomes('Christian Entrepreneurship and Management', 'Bachelor'),
    entryRequirements: LEVEL_META.bachelor.generalEntry,
    sampleCourses: makeSampleCourses('Kingdom Enterprise & Ethical Management', 'bachelor'),
  },
  {
    slug: 'bachelor-human-resource-management',
    title: 'Bachelor in Human Resource Management (HRM)',
    shortTitle: 'Human Resource Management (HRM)',
    level: 'bachelor',
    durationMonths: 8,
    mode: ['online', 'on-campus'],
    summary:
      'Develops practical competence in recruitment, volunteer and staff coordination, performance care, and Christ-centred people stewardship for churches and organisations.',
    outcomes: makeOutcomes('Human Resource Management', 'Bachelor'),
    entryRequirements: LEVEL_META.bachelor.generalEntry,
    sampleCourses: makeSampleCourses('People Stewardship & Personnel Operations', 'bachelor'),
  },

  // MASTER'S (10 months)
  {
    slug: 'masters-theology',
    title: "Master's in Theology",
    shortTitle: 'Theology',
    level: 'masters',
    durationMonths: 10,
    mode: ['online', 'on-campus'],
    summary:
      'Postgraduate theological inquiry advancing Biblical exegesis, dogmatic synthesis, and scholarly engagement with global Christian thought.',
    outcomes: makeOutcomes('Theology', "Master's"),
    entryRequirements: LEVEL_META.masters.generalEntry,
    sampleCourses: makeSampleCourses('Biblical Exegesis & Systematic Dogmatics', 'masters'),
  },
  {
    slug: 'masters-divinity',
    title: "Master's in Divinity",
    shortTitle: 'Divinity',
    level: 'masters',
    durationMonths: 10,
    mode: ['online', 'on-campus'],
    featured: true,
    summary:
      'Holistic postgraduate preparation integrating Scripture, theology, pastoral leadership, missions, and preaching for senior ministry.',
    outcomes: makeOutcomes('Divinity & Pastoral Leadership', "Master's"),
    entryRequirements: LEVEL_META.masters.generalEntry,
    sampleCourses: makeSampleCourses('Divinity, Proclamation & Mission', 'masters'),
  },
  {
    slug: 'masters-guidance-and-counseling-in-christian-education',
    title: "Master's in Guidance and Counseling in Christian Education",
    shortTitle: 'Guidance and Counseling in Christian Education',
    level: 'masters',
    durationMonths: 10,
    mode: ['online', 'on-campus'],
    summary:
      'Equips Christian educators and pastoral counsellors with Biblical care frameworks for marriage, youth, grief, and discipleship.',
    outcomes: makeOutcomes('Guidance and Counselling in Christian Education', "Master's"),
    entryRequirements: LEVEL_META.masters.generalEntry,
    sampleCourses: makeSampleCourses('Pastoral Counselling & Christian Pedagogy', 'masters'),
  },
  {
    slug: 'masters-church-administration-and-management',
    title: "Master's in Church Administration and Management",
    shortTitle: 'Church Administration and Management',
    level: 'masters',
    durationMonths: 10,
    mode: ['online', 'on-campus'],
    summary:
      'Prepares executive pastors and ministry directors to oversee complex multi-parish structures, budgets, and ministry compliance.',
    outcomes: makeOutcomes('Church Administration and Management', "Master's"),
    entryRequirements: LEVEL_META.masters.generalEntry,
    sampleCourses: makeSampleCourses('Executive Church Governance & Finance', 'masters'),
  },
  {
    slug: 'masters-church-planting-and-management',
    title: "Master's in Church Planting and Management",
    shortTitle: 'Church Planting and Management',
    level: 'masters',
    durationMonths: 10,
    mode: ['online', 'on-campus'],
    summary:
      'Focuses on apostolic mission strategy, leadership pipeline multiplication, and sustainable governance for church networks.',
    outcomes: makeOutcomes('Church Planting and Management', "Master's"),
    entryRequirements: LEVEL_META.masters.generalEntry,
    sampleCourses: makeSampleCourses('Apostolic Networks & Mission Strategy', 'masters'),
  },
  {
    slug: 'masters-christian-music-education',
    title: "Master's in Christian Music Education",
    shortTitle: 'Christian Music Education',
    level: 'masters',
    durationMonths: 10,
    mode: ['online', 'on-campus'],
    summary:
      'Advances music ministers in curriculum design, cross-cultural sacred musicology, and mentoring church worship teams.',
    outcomes: makeOutcomes('Christian Music Education', "Master's"),
    entryRequirements: LEVEL_META.masters.generalEntry,
    sampleCourses: makeSampleCourses('Sacred Musicology & Worship Leadership', 'masters'),
  },
  {
    slug: 'masters-christian-leadership-and-management',
    title: "Master's in Christian Leadership and Management",
    shortTitle: 'Christian Leadership and Management',
    level: 'masters',
    durationMonths: 10,
    mode: ['online', 'on-campus'],
    summary:
      'Equips church and faith-based executives with strategic leadership, organisational health, and Biblical stewardship.',
    outcomes: makeOutcomes('Christian Leadership and Management', "Master's"),
    entryRequirements: LEVEL_META.masters.generalEntry,
    sampleCourses: makeSampleCourses('Organisational Leadership in Christian Ministry', 'masters'),
  },
  {
    slug: 'masters-christian-entrepreneurship-and-management',
    title: "Master's in Christian Entrepreneurship and Management (CEM)",
    shortTitle: 'Christian Entrepreneurship & Management (CEM)',
    level: 'masters',
    durationMonths: 10,
    mode: ['online', 'on-campus'],
    summary:
      'Advances strategic enterprise design, faith-driven social impact, financial stewardship, and principled organisational leadership for ministry and marketplace pioneers.',
    outcomes: makeOutcomes('Christian Entrepreneurship and Management', "Master's"),
    entryRequirements: LEVEL_META.masters.generalEntry,
    sampleCourses: makeSampleCourses('Strategic Kingdom Entrepreneurship & Finance', 'masters'),
  },
  {
    slug: 'masters-human-resource-management',
    title: "Master's in Human Resource Management (HRM)",
    shortTitle: 'Human Resource Management (HRM)',
    level: 'masters',
    durationMonths: 10,
    mode: ['online', 'on-campus'],
    summary:
      'Equips senior administrators and HR practitioners with organisational behaviour, conflict resolution, workforce development, and ethical leadership frameworks.',
    outcomes: makeOutcomes('Human Resource Management', "Master's"),
    entryRequirements: LEVEL_META.masters.generalEntry,
    sampleCourses: makeSampleCourses('Strategic Talent Care & Organisational Culture', 'masters'),
  },

  // DOCTORATE (1 year / 12 months)
  {
    slug: 'doctorate-divinity',
    title: 'Doctorate in Divinity',
    shortTitle: 'Divinity',
    level: 'doctorate',
    durationMonths: 12,
    mode: ['online', 'on-campus'],
    featured: true,
    summary:
      'Senior ministerial doctorate designed for experienced pastors and overseers applying advanced theological reflection to church transformation.',
    outcomes: makeOutcomes('Divinity & Senior Ministry', 'Doctorate'),
    entryRequirements: LEVEL_META.doctorate.generalEntry,
    sampleCourses: makeSampleCourses('Contemporary Ministry & Theological Praxis', 'doctorate'),
  },
  {
    slug: 'doctorate-theology',
    title: 'Doctorate in Theology',
    shortTitle: 'Theology',
    level: 'doctorate',
    durationMonths: 12,
    mode: ['online', 'on-campus'],
    summary:
      'Engages senior scholars and church teachers in rigorous doctrinal analysis, African and global theology, and applied Biblical scholarship.',
    outcomes: makeOutcomes('Theological Research & Teaching', 'Doctorate'),
    entryRequirements: LEVEL_META.doctorate.generalEntry,
    sampleCourses: makeSampleCourses('Biblical & Contextual Theology', 'doctorate'),
  },
  {
    slug: 'doctorate-church-administration-and-management',
    title: 'Doctorate in Church Administration and Management',
    shortTitle: 'Church Administration and Management',
    level: 'doctorate',
    durationMonths: 12,
    mode: ['online', 'on-campus'],
    summary:
      'Equips denominational leaders and executive administrators with institutional governance models and sustainable growth frameworks.',
    outcomes: makeOutcomes('Institutional Church Administration', 'Doctorate'),
    entryRequirements: LEVEL_META.doctorate.generalEntry,
    sampleCourses: makeSampleCourses('Denominational Governance & Strategic Systems', 'doctorate'),
  },
  {
    slug: 'doctorate-christian-leadership',
    title: 'Doctorate in Christian Leadership',
    shortTitle: 'Christian Leadership',
    level: 'doctorate',
    durationMonths: 12,
    mode: ['online', 'on-campus'],
    summary:
      'Develops visionary Kingdom leaders able to mentor next-generation ministers and steward complex faith-based institutions.',
    outcomes: makeOutcomes('Christian Leadership', 'Doctorate'),
    entryRequirements: LEVEL_META.doctorate.generalEntry,
    sampleCourses: makeSampleCourses('Executive Mentorship & Kingdom Strategy', 'doctorate'),
  },
  {
    slug: 'doctorate-christian-music-education',
    title: 'Doctorate in Christian Music Education',
    shortTitle: 'Christian Music Education',
    level: 'doctorate',
    durationMonths: 12,
    mode: ['online', 'on-campus'],
    summary:
      'Prepares senior worship educators and music directors to shape church music curricula and train worship leaders regionally.',
    outcomes: makeOutcomes('Christian Music Education', 'Doctorate'),
    entryRequirements: LEVEL_META.doctorate.generalEntry,
    sampleCourses: makeSampleCourses('Christian Music Curriculum & Worship Theology', 'doctorate'),
  },
  {
    slug: 'doctorate-guidance-and-counseling-in-christian-education',
    title: 'Doctorate in Guidance and Counseling in Christian Education',
    shortTitle: 'Guidance and Counseling in Christian Education',
    level: 'doctorate',
    durationMonths: 12,
    mode: ['online', 'on-campus'],
    summary:
      'Trains senior Christian educators and pastoral directors to oversee family, educational, and community counselling ministries.',
    outcomes: makeOutcomes('Guidance and Counselling in Christian Education', 'Doctorate'),
    entryRequirements: LEVEL_META.doctorate.generalEntry,
    sampleCourses: makeSampleCourses('Clinical Pastoral Care & Educational Direction', 'doctorate'),
  },
  {
    slug: 'doctorate-christian-entrepreneurship-and-management',
    title: 'Doctorate in Christian Entrepreneurship and Management (CEM)',
    shortTitle: 'Christian Entrepreneurship & Management (CEM)',
    level: 'doctorate',
    durationMonths: 12,
    mode: ['online', 'on-campus'],
    summary:
      'Senior executive doctorate empowering ministry founders and Christian business leaders to scale mission-aligned enterprises and community transformation initiatives.',
    outcomes: makeOutcomes('Christian Entrepreneurship and Management', 'Doctorate'),
    entryRequirements: LEVEL_META.doctorate.generalEntry,
    sampleCourses: makeSampleCourses('Executive Kingdom Enterprise & Governance', 'doctorate'),
  },
  {
    slug: 'doctorate-human-resource-management',
    title: 'Doctorate in Human Resource Management (HRM)',
    shortTitle: 'Human Resource Management (HRM)',
    level: 'doctorate',
    durationMonths: 12,
    mode: ['online', 'on-campus'],
    summary:
      'Prepares executive directors and institutional leaders to lead multi-site people strategy, governance ethics, and transformational staff development.',
    outcomes: makeOutcomes('Human Resource Management', 'Doctorate'),
    entryRequirements: LEVEL_META.doctorate.generalEntry,
    sampleCourses: makeSampleCourses('Executive People Strategy & Institutional Ethics', 'doctorate'),
  },

  // PHD (1 year / 12 months)
  {
    slug: 'phd-guidance-and-counseling-in-christian-education',
    title: 'PhD in Guidance and Counseling in Christian Education',
    shortTitle: 'Guidance and Counseling in Christian Education',
    level: 'phd',
    durationMonths: 12,
    mode: ['online', 'on-campus'],
    summary:
      'Research-focused doctoral study producing original Biblical-counselling scholarship and Christian educational models.',
    outcomes: makeOutcomes('Guidance and Counselling Research', 'PhD'),
    entryRequirements: LEVEL_META.phd.generalEntry,
    sampleCourses: makeSampleCourses('Research Methodology in Christian Counselling', 'phd'),
  },
  {
    slug: 'phd-christian-leadership',
    title: 'PhD in Christian Leadership',
    shortTitle: 'Christian Leadership',
    level: 'phd',
    durationMonths: 12,
    mode: ['online', 'on-campus'],
    summary:
      'Investigates leadership ethics, ecclesiastical renewal, and transformational influence across global Christian organisations.',
    outcomes: makeOutcomes('Christian Leadership Scholarship', 'PhD'),
    entryRequirements: LEVEL_META.phd.generalEntry,
    sampleCourses: makeSampleCourses('Doctoral Research in Christian Leadership', 'phd'),
  },
  {
    slug: 'phd-divinity',
    title: 'PhD in Divinity',
    shortTitle: 'Divinity',
    level: 'phd',
    durationMonths: 12,
    mode: ['online', 'on-campus'],
    summary:
      'Advances original theological and ministerial research equipping seminary lecturers, authors, and senior ecclesiastical leaders.',
    outcomes: makeOutcomes('Divinity Scholarship', 'PhD'),
    entryRequirements: LEVEL_META.phd.generalEntry,
    sampleCourses: makeSampleCourses('Doctoral Seminar in Divinity & Praxis', 'phd'),
  },
  {
    slug: 'phd-christian-music-education',
    title: 'PhD in Christian Music Education',
    shortTitle: 'Christian Music Education',
    level: 'phd',
    durationMonths: 12,
    mode: ['online', 'on-campus'],
    summary:
      'Conducts original scholarly enquiry into sacred music pedagogy, African hymnody, and worship formation in contemporary churches.',
    outcomes: makeOutcomes('Christian Music Education Research', 'PhD'),
    entryRequirements: LEVEL_META.phd.generalEntry,
    sampleCourses: makeSampleCourses('Doctoral Research in Sacred Music Education', 'phd'),
  },
  {
    slug: 'phd-church-administration-and-management',
    title: 'PhD in Church Administration and Management',
    shortTitle: 'Church Administration and Management',
    level: 'phd',
    durationMonths: 12,
    mode: ['online', 'on-campus'],
    summary:
      'Produces empirical and Biblical frameworks for institutional stewardship, ecclesiastical policy, and multi-site church management.',
    outcomes: makeOutcomes('Church Administration Research', 'PhD'),
    entryRequirements: LEVEL_META.phd.generalEntry,
    sampleCourses: makeSampleCourses('Doctoral Research in Ecclesiastical Governance', 'phd'),
  },
  {
    slug: 'phd-church-planting-and-management',
    title: 'PhD in Church Planting and Management',
    shortTitle: 'Church Planting and Management',
    level: 'phd',
    durationMonths: 12,
    mode: ['online', 'on-campus'],
    summary:
      'Explores global missiological models, urban church planting dynamics, and sustainable leadership multiplication.',
    outcomes: makeOutcomes('Church Planting & Missiology Research', 'PhD'),
    entryRequirements: LEVEL_META.phd.generalEntry,
    sampleCourses: makeSampleCourses('Doctoral Research in Global Missiology', 'phd'),
  },
  {
    slug: 'phd-christian-communications-and-media-services',
    title: 'PhD in Christian Communications and Media Services',
    shortTitle: 'Christian Communications and Media Services',
    level: 'phd',
    durationMonths: 12,
    mode: ['online', 'on-campus'],
    summary:
      'Examines digital evangelism, Gospel broadcasting, ethical Christian journalism, and strategic church communications.',
    outcomes: makeOutcomes('Christian Communications & Media', 'PhD'),
    entryRequirements: LEVEL_META.phd.generalEntry,
    sampleCourses: makeSampleCourses('Gospel Media Strategy & Christian Communication', 'phd'),
  },
  {
    slug: 'phd-theology',
    title: 'PhD in Theology',
    shortTitle: 'Theology',
    level: 'phd',
    durationMonths: 12,
    mode: ['online', 'on-campus'],
    featured: true,
    summary:
      'Culminates in rigorous theological research preparing graduates for Bible college teaching, writing, and doctrinal stewardship.',
    outcomes: makeOutcomes('Theology Scholarship', 'PhD'),
    entryRequirements: LEVEL_META.phd.generalEntry,
    sampleCourses: makeSampleCourses('Doctoral Thesis in Systematic & Biblical Theology', 'phd'),
  },
  {
    slug: 'phd-christian-entrepreneurship-and-management',
    title: 'PhD in Christian Entrepreneurship and Management (CEM)',
    shortTitle: 'Christian Entrepreneurship & Management (CEM)',
    level: 'phd',
    durationMonths: 12,
    mode: ['online', 'on-campus'],
    summary:
      'Doctoral research programme examining Biblical economic ethics, Kingdom enterprise sustainability, and faith-based socio-economic transformation.',
    outcomes: makeOutcomes('Christian Entrepreneurship and Management Research', 'PhD'),
    entryRequirements: LEVEL_META.phd.generalEntry,
    sampleCourses: makeSampleCourses('Doctoral Research in Christian Entrepreneurship & Stewardship', 'phd'),
  },
  {
    slug: 'phd-human-resource-management',
    title: 'PhD in Human Resource Management (HRM)',
    shortTitle: 'Human Resource Management (HRM)',
    level: 'phd',
    durationMonths: 12,
    mode: ['online', 'on-campus'],
    summary:
      'Advances original scholarly research into servant leadership, ethical human capital stewardship, and organisational health across faith and secular workplaces.',
    outcomes: makeOutcomes('Human Resource Management Research', 'PhD'),
    entryRequirements: LEVEL_META.phd.generalEntry,
    sampleCourses: makeSampleCourses('Doctoral Research in Human Resource & People Leadership', 'phd'),
  },
];

export const ACTIVE_LEVELS: LevelInfo[] = LEVEL_ORDER
  .map((levelId) => LEVEL_META[levelId])
  .filter((info) => PROGRAMS.some((program) => program.level === info.id));

export function getProgramBySlug(slug: string): Program | undefined {
  return PROGRAMS.find((program) => program.slug === slug);
}

export function getProgramsByLevel(level: Level): Program[] {
  return PROGRAMS.filter((program) => program.level === level);
}

export function formatDuration(months: number): string {
  if (months === 12) return '1 Year (12 Months)';
  return `${months} Months`;
}
