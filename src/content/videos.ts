export type VideoCategory = 'Student Testimonials' | 'College Highlights';

export interface CollegeVideo {
  id: string;
  title: string;
  category: VideoCategory;
  description: string;
  locationLabel: string;
  publishedLabel: string;
  videoUrl: string;
  embedUrl?: string;
  featuredOnHome?: boolean;
}

export const COLLEGE_VIDEOS: CollegeVideo[] = [
  {
    id: 'student-testimonials-2026',
    title: 'Student Testimonials: Transformed Through Sound Biblical Training',
    category: 'Student Testimonials',
    description:
      'Hear from Pillars of Fire Bible College International students as they share how structured Scripture teaching, faculty mentorship, and practical ministry training strengthened their spiritual life and ministerial calling.',
    locationLabel: 'PFBCI Lagos & Online Cohorts',
    publishedLabel: 'Student Voices',
    videoUrl:
      'https://res.cloudinary.com/titznrnk/video/upload/v1797229229/WhatsApp_Video_2026-12-13_at_6.28.11_PM.mp4',
    featuredOnHome: true,
  },
  {
    id: 'pfbci-college-highlight-2026',
    title: 'PFBCI Ministry Training & Campus Fellowship Highlights',
    category: 'College Highlights',
    description:
      'Watch highlights from Pillars of Fire Bible College International showcasing our community of ministers, fellowship, and preparation for global Gospel impact.',
    locationLabel: 'PFBCI Lagos & Online Cohorts',
    publishedLabel: 'College Feature',
    videoUrl:
      'https://player.cloudinary.com/embed/?cloud_name=titznrnk&public_id=VID-20261214-WA0063',
    embedUrl:
      'https://player.cloudinary.com/embed/?cloud_name=titznrnk&public_id=VID-20261214-WA0063',
  },
];
