export type GalleryCategory =
  | 'Campus & Chapel'
  | 'Lectures & Ministry'
  | 'Library & Online Study';

export interface GalleryPhoto {
  id: string;
  title: string;
  category: GalleryCategory;
  locationLabel: string;
  caption: string;
  src: string;
  alt: string;
  featuredWide?: boolean;
}

export const GALLERY_CATEGORIES: GalleryCategory[] = [
  'Campus & Chapel',
  'Lectures & Ministry',
  'Library & Online Study',
];

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'campus-main-building',
    title: 'Egan Igando Campus Facade & Academic Block',
    category: 'Campus & Chapel',
    locationLabel: 'Lagos Campus',
    caption:
      'Representative college campus exterior welcoming residential students, visiting ministers, and weekend seminar cohorts in Lagos.',
    src: '/src/assets/images/gallery_campus_building_1797229584678.jpg',
    alt: 'Modern white and blue college academic building surrounded by palm trees in sunny daylight',
    featuredWide: true,
  },
  {
    id: 'chapel-worship-gathering',
    title: 'Chapel Worship, Intercession & Spiritual Formation',
    category: 'Campus & Chapel',
    locationLabel: 'College Chapel',
    caption:
      'Students and faculty gathered in reverence, choral praise, and corporate prayer ahead of theological lectures.',
    src: '/src/assets/images/gallery_chapel_worship_1797229582910.jpg',
    alt: 'Students worshipping together inside a bright Bible college chapel auditorium',
    featuredWide: true,
  },
  {
    id: 'theology-lecture-session',
    title: 'Systematic Theology & Scriptural Exposition',
    category: 'Lectures & Ministry',
    locationLabel: 'Lecture Hall',
    caption:
      'Interactive classroom instruction equipping ministers to handle Biblical doctrine with clarity, conviction, and pastoral warmth.',
    src: '/src/assets/images/gallery_lecture_hall_1797229583419.jpg',
    alt: 'Theology lecturer teaching attentive students with an open Bible in a bright Nigerian lecture room',
  },
  {
    id: 'library-research-desk',
    title: 'Theological Reference Library & Study Tables',
    category: 'Library & Online Study',
    locationLabel: 'College Library',
    caption:
      'Quiet academic reading space stocked with Biblical commentaries, concordances, and ministry reference volumes.',
    src: '/src/assets/images/gallery_library_archive_1797229583752.jpg',
    alt: 'Bible college students reading theological reference books at timber tables inside a well-lit library',
  },
  {
    id: 'sunlit-scripture-study',
    title: 'Morning Devotion & Cohort Scripture Review',
    category: 'Campus & Chapel',
    locationLabel: 'Lagos Study Hall',
    caption:
      'Small-group Biblical study preparing believers for discipleship, preaching, and faithful local church leadership.',
    src: '/src/assets/images/hero_campus_chapel_1797126739090.jpg',
    alt: 'Students studying open Bibles together inside a sunlit college chapel hall',
  },
  {
    id: 'online-diaspora-classroom',
    title: 'Live Online & Diaspora Cohort Lectures',
    category: 'Library & Online Study',
    locationLabel: 'Global Online Track',
    caption:
      'Flexible virtual teaching sessions enabling pastors and working believers across Nigeria and the diaspora to train without relocating.',
    src: '/src/assets/images/online_learning_study_1797126739490.jpg',
    alt: 'Minister participating in an online theology lecture with a laptop and open study Bible',
  },
  {
    id: 'diploma-foundation-study',
    title: 'Diploma in Theology: Foundational Exegesis',
    category: 'Library & Online Study',
    locationLabel: 'Certificate & Diploma',
    caption:
      'Structured study notes and Scripture notebooks forming the bedrock of our Certificate and Diploma programmes.',
    src: '/src/assets/images/pathway_diploma_1797131948262.jpg',
    alt: 'Open Bible beside handwritten study notes and pen on a wooden desk',
  },
  {
    id: 'bachelor-pastoral-mentorship',
    title: 'Bachelor of Theology: Pastoral Mentorship',
    category: 'Lectures & Ministry',
    locationLabel: 'Undergraduate Track',
    caption:
      'Guided faculty mentorship pairing classroom theology with practical pastoral care, counselling, and preaching skills.',
    src: '/src/assets/images/pathway_bachelor_1797131948625.jpg',
    alt: 'Students and faculty member discussing pastoral ministry around a study table',
  },
  {
    id: 'masters-seminar-dialogue',
    title: "Master's Level Ministerial Leadership Seminars",
    category: 'Lectures & Ministry',
    locationLabel: 'Postgraduate Track',
    caption:
      'Colloquium sessions for experienced ministers sharpening Biblical leadership, missiology, and Christian ethics.',
    src: '/src/assets/images/pathway_masters_1797131949371.jpg',
    alt: 'Postgraduate theological students engaged in a focused seminary seminar discussion',
  },
  {
    id: 'doctorate-administration-forum',
    title: 'Doctorate Track: Church Administration & Leadership',
    category: 'Lectures & Ministry',
    locationLabel: 'Doctoral Track',
    caption:
      'Executive ministry workshops focused on governance, multi-church oversight, and sustainable Christian education.',
    src: '/src/assets/images/pathway_doctorate_1797131949324.jpg',
    alt: 'Senior Christian leaders reviewing ministry strategy documents during a doctoral forum',
  },
  {
    id: 'phd-research-archive',
    title: 'PhD Research & Theological Dissertation Archive',
    category: 'Library & Online Study',
    locationLabel: 'Doctoral Research',
    caption:
      'Original Biblical and historical research volumes supporting doctoral scholars and seminary educators.',
    src: '/src/assets/images/pathway_phd_1797131950023.jpg',
    alt: 'Neatly arranged theological commentaries and scholarly volumes in a quiet archive',
  },
];
