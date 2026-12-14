export type GalleryCategory =
  | 'Convocation Ceremony'
  | 'Graduates & Certificates'
  | 'Faculty & Guests';

export interface GalleryPhoto {
  id: string;
  title: string;
  category: GalleryCategory;
  locationLabel: string;
  caption: string;
  src: string;
  alt: string;
  featuredWide?: boolean;
  featuredOnHome?: boolean;
}

export const GALLERY_CATEGORIES: GalleryCategory[] = [
  'Convocation Ceremony',
  'Graduates & Certificates',
  'Faculty & Guests',
];

const CONVOCATION = 'PFBCI Convocation';

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'convocation-procession-seated-faculty',
    title: 'Convocation Procession & Seated Faculty',
    category: 'Convocation Ceremony',
    locationLabel: CONVOCATION,
    caption:
      'Faculty and graduating ministers take their places in full academic regalia as the PFBCI convocation ceremony begins.',
    src: 'https://i.ibb.co/qYmzHFqK/Whats-App-Image-2026-12-14-at-9-17-12-AM.jpg',
    alt: 'Graduates and faculty in red, blue, and green academic robes seated at the PFBCI convocation hall',
  },
  {
    id: 'graduating-cohort-seated',
    title: 'Graduating Cohort Seated for Convocation',
    category: 'Convocation Ceremony',
    locationLabel: CONVOCATION,
    caption:
      'The graduating class settles into the decorated convocation hall ahead of the certificate presentations.',
    src: 'https://i.ibb.co/J9V3fhk/Whats-App-Image-2026-12-14-at-9-17-13-AM.jpg',
    alt: 'Seated graduates in colourful academic gowns awaiting the PFBCI convocation ceremony',
  },
  {
    id: 'faculty-certificates-table',
    title: 'Faculty Certificates & Records Table',
    category: 'Faculty & Guests',
    locationLabel: CONVOCATION,
    caption:
      'Faculty members arrange certificates, award books, and records on the decorated presentation table.',
    src: 'https://i.ibb.co/pvX22Pny/Whats-App-Image-2026-12-14-at-9-17-15-AM-1.jpg',
    alt: 'Robed faculty members arranging certificates and books on a decorated convocation table',
    featuredOnHome: true,
  },
  {
    id: 'certificate-presentation-table',
    title: 'Certificate Presentation Table',
    category: 'Convocation Ceremony',
    locationLabel: CONVOCATION,
    caption:
      'Officials in academic robes present certificates to graduating ministers at the convocation table.',
    src: 'https://i.ibb.co/zVvdPsXW/Whats-App-Image-2026-12-14-at-9-17-16-AM.jpg',
    alt: 'Two robed officials presenting certificates at a convocation table',
  },
  {
    id: 'congregation-at-convocation',
    title: 'Congregation at Convocation',
    category: 'Convocation Ceremony',
    locationLabel: CONVOCATION,
    caption:
      'A wide view of the congregation and graduating class gathered inside the PFBCI convocation hall.',
    src: 'https://i.ibb.co/9HBzXz0M/Whats-App-Image-2026-12-14-at-9-17-17-AM.jpg',
    alt: 'Wide view of the congregation and graduates seated inside the PFBCI convocation hall',
  },
  {
    id: 'graduates-banner-portrait',
    title: 'Graduates Portrait at the PFBCI Banner',
    category: 'Graduates & Certificates',
    locationLabel: CONVOCATION,
    caption:
      'Graduates in full academic dress pose in front of the official PFBCI convocation banner.',
    src: 'https://i.ibb.co/CKDWh9Sx/Whats-App-Image-2026-12-14-at-9-17-18-AM.jpg',
    alt: 'Four graduates in academic robes posing in front of the PFBCI convocation banner',
  },
  {
    id: 'graduating-class-group-photo',
    title: 'Graduating Class Group Photograph',
    category: 'Graduates & Certificates',
    locationLabel: CONVOCATION,
    caption:
      'The graduating class celebrates together with balloons and certificates beneath the convocation banner.',
    src: 'https://i.ibb.co/39t5jL5v/Whats-App-Image-2026-12-14-at-9-17-19-AM-1.jpg',
    alt: 'Large group of PFBCI graduates in colourful gowns posing with balloons in front of the convocation banner',
    featuredOnHome: true,
  },
  {
    id: 'graduates-holding-certificates',
    title: 'Graduates Holding Certificates',
    category: 'Graduates & Certificates',
    locationLabel: CONVOCATION,
    caption:
      'Graduates display their rolled certificates in a joyful class photograph after the ceremony.',
    src: 'https://i.ibb.co/spBgG6rM/Whats-App-Image-2026-12-14-at-9-17-19-AM.jpg',
    alt: 'PFBCI graduates holding rolled certificates and posing for a group photograph',
  },
  {
    id: 'women-graduates-blue-gowns',
    title: 'Women Graduates in Blue Gowns',
    category: 'Graduates & Certificates',
    locationLabel: CONVOCATION,
    caption:
      'Four women graduates in blue gowns hold their certificates at the close of the convocation.',
    src: 'https://i.ibb.co/dStfQsZ/Whats-App-Image-2026-12-14-at-9-17-20-AM-1.jpg',
    alt: 'Four women graduates in blue gowns holding certificates at the convocation',
    featuredOnHome: true,
  },
  {
    id: 'faculty-seated-ceremony',
    title: 'Faculty Seated for the Ceremony',
    category: 'Convocation Ceremony',
    locationLabel: CONVOCATION,
    caption:
      'Faculty members in red and blue robes remain seated as the formal proceedings continue.',
    src: 'https://i.ibb.co/6h6b2Jw/Whats-App-Image-2026-12-14-at-9-17-20-AM-2.jpg',
    alt: 'Faculty members in red and blue robes seated during the PFBCI convocation',
  },
  {
    id: 'full-graduating-class-portrait',
    title: 'Full Graduating Class Portrait',
    category: 'Graduates & Certificates',
    locationLabel: CONVOCATION,
    caption:
      'The entire graduating class gathers for a formal portrait in their varied academic gowns.',
    src: 'https://i.ibb.co/DDPwc71N/Whats-App-Image-2026-12-14-at-9-17-20-AM.jpg',
    alt: 'Full graduating class in varied academic gowns posing together at the convocation',
  },
  {
    id: 'convocation-seating-arrangement',
    title: 'Convocation Seating Arrangement',
    category: 'Convocation Ceremony',
    locationLabel: CONVOCATION,
    caption:
      'Graduates are seated in neat rows inside the decorated hall as the ceremony gets underway.',
    src: 'https://i.ibb.co/Wpt6ZdjS/Whats-App-Image-2026-12-14-at-9-17-21-AM-1.jpg',
    alt: 'Graduates in academic robes seated in rows inside the decorated PFBCI hall',
  },
  {
    id: 'rector-faculty-register',
    title: 'Rector and Faculty at the Register',
    category: 'Faculty & Guests',
    locationLabel: CONVOCATION,
    caption:
      'The Rector in full academic regalia stands beside a faculty member at the convocation records table.',
    src: 'https://i.ibb.co/ynCfvTJW/Whats-App-Image-2026-12-14-at-9-17-21-AM-2.jpg',
    alt: 'The Rector in full academic regalia beside a faculty member at the convocation table',
  },
  {
    id: 'graduates-awaiting-presentation',
    title: 'Graduates Awaiting Presentation',
    category: 'Convocation Ceremony',
    locationLabel: CONVOCATION,
    caption:
      'Graduates in red and blue robes wait in their seats for the certificate presentation to begin.',
    src: 'https://i.ibb.co/G4M3qhTn/Whats-App-Image-2026-12-14-at-9-17-21-AM.jpg',
    alt: 'Graduates in red and blue robes seated and waiting for certificate presentation',
  },
  {
    id: 'green-gowned-graduates',
    title: 'Green-Gowned Graduates Portrait',
    category: 'Graduates & Certificates',
    locationLabel: CONVOCATION,
    caption:
      'Three graduates in green gowns and caps pose for a portrait during the convocation celebrations.',
    src: 'https://i.ibb.co/3yYKyHCh/Whats-App-Image-2026-12-14-at-9-17-22-AM-1.jpg',
    alt: 'Three graduates in green gowns and caps seated for a convocation portrait',
  },
  {
    id: 'faculty-records-desk',
    title: 'Faculty Records Desk',
    category: 'Faculty & Guests',
    locationLabel: CONVOCATION,
    caption:
      'Faculty in robes attend to record books and floral decorations at the convocation desk.',
    src: 'https://i.ibb.co/qYmZWdnk/Whats-App-Image-2026-12-14-at-9-17-22-AM-2.jpg',
    alt: 'Faculty members in robes attending to books and flowers at the convocation records desk',
  },
  {
    id: 'award-presentation-desk',
    title: 'Award Presentation Desk',
    category: 'Faculty & Guests',
    locationLabel: CONVOCATION,
    caption:
      'Robed faculty stand at a decorated table during the award and certificate presentations.',
    src: 'https://i.ibb.co/dwGBxz6R/Whats-App-Image-2026-12-14-at-9-17-22-AM-3.jpg',
    alt: 'Robed faculty at a decorated table during an award presentation',
  },
  {
    id: 'sashed-graduates-certificates',
    title: 'Sashed Graduates With Certificates',
    category: 'Graduates & Certificates',
    locationLabel: CONVOCATION,
    caption:
      'Graduates wearing sashes hold rolled certificates in front of the official PFBCI convocation banner.',
    src: 'https://i.ibb.co/9mBvCbTN/Whats-App-Image-2026-12-14-at-9-17-22-AM.jpg',
    alt: 'Graduates wearing sashes and holding rolled certificates in front of the PFBCI banner',
  },
  {
    id: 'congregation-academic-robes',
    title: 'Congregation in Academic Robes',
    category: 'Convocation Ceremony',
    locationLabel: CONVOCATION,
    caption:
      'Graduates and guests in colourful academic robes fill the hall during the convocation service.',
    src: 'https://i.ibb.co/PvRr6S2b/Whats-App-Image-2026-12-14-at-9-17-23-AM.jpg',
    alt: 'Congregation of graduates and guests in colourful academic robes at the convocation',
  },
  {
    id: 'speaker-at-podium',
    title: 'Convocation Speaker at the Podium',
    category: 'Convocation Ceremony',
    locationLabel: CONVOCATION,
    caption:
      'A speaker addresses the convocation from the decorated podium beneath the PFBCI banner.',
    src: 'https://i.ibb.co/wrjpnxBv/Whats-App-Image-2026-12-14-at-9-17-24-AM-1.jpg',
    alt: 'A speaker addressing the convocation from a decorated podium beneath the PFBCI banner',
  },
  {
    id: 'rector-signing-register',
    title: 'Rector Signing the Convocation Register',
    category: 'Convocation Ceremony',
    locationLabel: CONVOCATION,
    caption:
      'The Rector in academic regalia signs the official convocation register as part of the ceremony.',
    src: 'https://i.ibb.co/5hz6yzRP/Whats-App-Image-2026-12-14-at-9-17-24-AM-2.jpg',
    alt: 'The Rector in academic regalia signing the official convocation register',
  },
  {
    id: 'graduate-with-certificate',
    title: 'Graduate With Certificate',
    category: 'Graduates & Certificates',
    locationLabel: CONVOCATION,
    caption:
      'A woman graduate holds her certificate proudly before the PFBCI convocation banner.',
    src: 'https://i.ibb.co/B2LQKLy4/Whats-App-Image-2026-12-14-at-9-17-24-AM.jpg',
    alt: 'A woman graduate holding her certificate in front of the convocation banner',
  },
  {
    id: 'framed-certificate-presentation',
    title: 'Framed Certificate Presentation',
    category: 'Graduates & Certificates',
    locationLabel: CONVOCATION,
    caption:
      'Two graduates hold a framed certificate with a yellow sash during the formal presentation.',
    src: 'https://i.ibb.co/209qJJjF/Whats-App-Image-2026-12-14-at-9-17-25-AM-1.jpg',
    alt: 'Two graduates holding a framed certificate with a yellow sash during the ceremony',
    featuredOnHome: true,
  },
  {
    id: 'certificate-award-photograph',
    title: 'Certificate Award Photograph',
    category: 'Graduates & Certificates',
    locationLabel: CONVOCATION,
    caption:
      'Two graduates display a framed certificate together at the PFBCI convocation.',
    src: 'https://i.ibb.co/7xRKRT6z/Whats-App-Image-2026-12-14-at-9-17-25-AM-2.jpg',
    alt: 'Two graduates displaying a framed certificate at the PFBCI convocation',
  },
  {
    id: 'official-register-signing',
    title: 'Signing the Official Register',
    category: 'Convocation Ceremony',
    locationLabel: CONVOCATION,
    caption:
      'A robed official signs the convocation register book during the formal proceedings.',
    src: 'https://i.ibb.co/HfZn8vVB/Whats-App-Image-2026-12-14-at-9-17-25-AM-3.jpg',
    alt: 'A robed official signing the convocation register book',
  },
  {
    id: 'faculty-award-table',
    title: 'Faculty Award Table',
    category: 'Faculty & Guests',
    locationLabel: CONVOCATION,
    caption:
      'Faculty members stand at a table displaying a framed award amid floral decorations.',
    src: 'https://i.ibb.co/1GZjhF1S/Whats-App-Image-2026-12-14-at-9-17-25-AM.jpg',
    alt: 'Faculty members at a table displaying a framed award and decorated books',
  },
  {
    id: 'rector-at-register',
    title: 'Rector at the Register',
    category: 'Convocation Ceremony',
    locationLabel: CONVOCATION,
    caption:
      'The Rector signs the convocation register beside floral decorations and the records table.',
    src: 'https://i.ibb.co/My3CWB05/Whats-App-Image-2026-12-14-at-9-17-26-AM-1.jpg',
    alt: 'The Rector signing the convocation register beside floral decorations',
  },
  {
    id: 'register-signature-close',
    title: 'Convocation Register Signature',
    category: 'Convocation Ceremony',
    locationLabel: CONVOCATION,
    caption:
      'A close view of an official signing the convocation register ledger.',
    src: 'https://i.ibb.co/rGv1NnJV/Whats-App-Image-2026-12-14-at-9-17-26-AM-2.jpg',
    alt: 'Close view of an official signing the convocation register ledger',
  },
  {
    id: 'graduates-award-documents',
    title: 'Graduates With Award Documents',
    category: 'Graduates & Certificates',
    locationLabel: CONVOCATION,
    caption:
      'Two graduates hold their award documents during the convocation presentation.',
    src: 'https://i.ibb.co/SXqxmzgr/Whats-App-Image-2026-12-14-at-9-17-26-AM-3.jpg',
    alt: 'Two graduates holding award documents during the ceremony',
  },
  {
    id: 'register-signing-faculty',
    title: 'Register Signing With Faculty',
    category: 'Convocation Ceremony',
    locationLabel: CONVOCATION,
    caption:
      'An official signs the register while a faculty member observes the ceremony.',
    src: 'https://i.ibb.co/v4tNTHB4/Whats-App-Image-2026-12-14-at-9-17-26-AM.jpg',
    alt: 'An official signing the register while a faculty member observes',
  },
  {
    id: 'faculty-book-presentation',
    title: 'Faculty Book Presentation Table',
    category: 'Faculty & Guests',
    locationLabel: CONVOCATION,
    caption:
      'Faculty members stand behind a table of award books and certificates during the ceremony.',
    src: 'https://i.ibb.co/bgBNGMLq/Whats-App-Image-2026-12-14-at-9-17-27-AM-1.jpg',
    alt: 'Faculty members standing behind a table of books and certificates',
  },
  {
    id: 'graduates-standing-hall',
    title: 'Graduates Standing in the Hall',
    category: 'Convocation Ceremony',
    locationLabel: CONVOCATION,
    caption:
      'Graduates stand in their academic robes inside the hall as proceedings continue.',
    src: 'https://i.ibb.co/TqHq565G/Whats-App-Image-2026-12-14-at-9-17-27-AM-2.jpg',
    alt: 'Graduates standing in academic robes inside the convocation hall',
  },
  {
    id: 'faculty-graduate-table',
    title: 'Faculty and Graduate at the Table',
    category: 'Faculty & Guests',
    locationLabel: CONVOCATION,
    caption:
      'Faculty and a seated graduate gather at a table of books and flowers during the presentation.',
    src: 'https://i.ibb.co/0jFy1qgT/Whats-App-Image-2026-12-14-at-9-17-27-AM.jpg',
    alt: 'Faculty and a seated graduate at a table of books and flowers',
  },
  {
    id: 'graduates-red-green-robes',
    title: 'Graduates in Red and Green Robes',
    category: 'Convocation Ceremony',
    locationLabel: CONVOCATION,
    caption:
      'Graduates in red and green robes stand together in the hall during the convocation.',
    src: 'https://i.ibb.co/7xb1wWGM/Whats-App-Image-2026-12-14-at-9-17-28-AM.jpg',
    alt: 'Graduates in red and green robes standing together in the hall',
  },
  {
    id: 'address-from-rector',
    title: 'Address From the Rector',
    category: 'Convocation Ceremony',
    locationLabel: CONVOCATION,
    caption:
      'The Rector delivers an address to the graduating class from behind a microphone.',
    src: 'https://i.ibb.co/cXyS8hFt/Whats-App-Image-2026-12-14-at-9-17-29-AM-1.jpg',
    alt: 'A robed speaker addressing graduates from behind a microphone',
    featuredOnHome: true,
  },
  {
    id: 'faculty-receiving-line',
    title: 'Faculty Receiving Line',
    category: 'Faculty & Guests',
    locationLabel: CONVOCATION,
    caption:
      'Three robed faculty members stand at a table of books and certificates to receive graduates.',
    src: 'https://i.ibb.co/S7Xrw2mM/Whats-App-Image-2026-12-14-at-9-17-29-AM-2.jpg',
    alt: 'Three robed faculty members at a table of books and certificates',
  },
  {
    id: 'seated-graduates-colourful-robes',
    title: 'Seated Graduates in Colourful Robes',
    category: 'Convocation Ceremony',
    locationLabel: CONVOCATION,
    caption:
      'Graduates in red, blue, and green robes sit together during the convocation ceremony.',
    src: 'https://i.ibb.co/79KwnBd/Whats-App-Image-2026-12-14-at-9-17-29-AM-3.jpg',
    alt: 'Graduates in red, blue, and green robes seated at the convocation',
  },
  {
    id: 'faculty-presentation-lineup',
    title: 'Faculty Presentation Lineup',
    category: 'Faculty & Guests',
    locationLabel: CONVOCATION,
    caption:
      'Three robed faculty members stand at a decorated table during the certificate presentations.',
    src: 'https://i.ibb.co/RpRvfWdM/Whats-App-Image-2026-12-14-at-9-17-29-AM.jpg',
    alt: 'Three robed faculty members at a decorated table during the ceremony',
  },
  {
    id: 'two-graduates-red-robes',
    title: 'Two Graduates in Red Robes',
    category: 'Graduates & Certificates',
    locationLabel: CONVOCATION,
    caption:
      'Two smiling graduates in red academic robes sit together during the convocation.',
    src: 'https://i.ibb.co/d4xPJB9F/Whats-App-Image-2026-12-14-at-9-17-30-AM-1.jpg',
    alt: 'Two smiling graduates in red academic robes seated together',
  },
  {
    id: 'graduates-red-green-seated',
    title: 'Graduates in Red and Green',
    category: 'Convocation Ceremony',
    locationLabel: CONVOCATION,
    caption:
      'Graduates in red and green academic robes are seated across the hall during the ceremony.',
    src: 'https://i.ibb.co/vC1G0vp1/Whats-App-Image-2026-12-14-at-9-17-30-AM.jpg',
    alt: 'Graduates in red and green academic robes seated in the hall',
  },
  {
    id: 'graduating-cohort-seated-together',
    title: 'Graduating Cohort Seated Together',
    category: 'Graduates & Certificates',
    locationLabel: CONVOCATION,
    caption:
      'A large group of graduates in blue and green gowns hold their certificates for a cohort photograph.',
    src: 'https://i.ibb.co/1YVXYkqs/Whats-App-Image-2026-12-14-at-9-34-37-AM.jpg',
    alt: 'Large group of graduates in blue and green gowns holding certificates',
    featuredOnHome: true,
  },
  {
    id: 'cohort-group-portrait',
    title: 'Cohort Group Portrait',
    category: 'Graduates & Certificates',
    locationLabel: CONVOCATION,
    caption:
      'Graduates in blue and green gowns pose together for a formal cohort portrait.',
    src: 'https://i.ibb.co/Gvk1wT9L/Whats-App-Image-2026-12-14-at-9-34-40-AM.jpg',
    alt: 'Graduates in blue and green gowns posing together at the convocation',
  },
  {
    id: 'graduation-procession',
    title: 'Graduation Procession',
    category: 'Convocation Ceremony',
    locationLabel: CONVOCATION,
    caption:
      'Graduates in blue gowns with green sashes walk in procession through the hall.',
    src: 'https://i.ibb.co/XxQFtyCF/Whats-App-Image-2026-12-14-at-9-34-42-AM.jpg',
    alt: 'Graduates in blue gowns with green sashes walking in procession',
  },
  {
    id: 'graduates-facing-camera',
    title: 'Graduates Facing the Camera',
    category: 'Graduates & Certificates',
    locationLabel: CONVOCATION,
    caption:
      'Graduates in blue and green gowns sit facing the camera in a formal class photograph.',
    src: 'https://i.ibb.co/j9R66sfF/Whats-App-Image-2026-12-14-at-9-34-43-AM-1.jpg',
    alt: 'Graduates in blue and green gowns seated facing the camera',
  },
  {
    id: 'graduating-class-wide-portrait',
    title: 'Graduating Class Wide Portrait',
    category: 'Graduates & Certificates',
    locationLabel: CONVOCATION,
    caption:
      'A wide group photograph captures the full graduating class in blue and green gowns.',
    src: 'https://i.ibb.co/wNNWHfqj/Whats-App-Image-2026-12-14-at-9-34-43-AM.jpg',
    alt: 'Wide group photograph of PFBCI graduates in blue and green gowns',
  },
  {
    id: 'graduates-holding-certificates-seated',
    title: 'Graduates Holding Certificates',
    category: 'Graduates & Certificates',
    locationLabel: CONVOCATION,
    caption:
      'Graduates in blue and green gowns hold certificate folders for a group photograph.',
    src: 'https://i.ibb.co/N6RMg6nX/Whats-App-Image-2026-12-14-at-9-34-45-AM-1.jpg',
    alt: 'Graduates in blue and green gowns holding certificate folders',
  },
  {
    id: 'green-sashed-graduates',
    title: 'Green-Sashed Graduates',
    category: 'Graduates & Certificates',
    locationLabel: CONVOCATION,
    caption:
      'Graduates in blue gowns with green sashes hold their certificates during the celebrations.',
    src: 'https://i.ibb.co/d0HF28QC/Whats-App-Image-2026-12-14-at-9-34-45-AM-2.jpg',
    alt: 'Graduates in blue gowns with green sashes holding certificates',
  },
  {
    id: 'graduating-class-blue',
    title: 'Graduating Class in Blue',
    category: 'Graduates & Certificates',
    locationLabel: CONVOCATION,
    caption:
      'A wide group of graduates in blue gowns fills the convocation hall for a class portrait.',
    src: 'https://i.ibb.co/SDhZRrML/Whats-App-Image-2026-12-14-at-9-34-45-AM.jpg',
    alt: 'Wide group of graduates in blue gowns inside the convocation hall',
  },
  {
    id: 'graduates-seated-rows',
    title: 'Graduates Seated in Rows',
    category: 'Graduates & Certificates',
    locationLabel: CONVOCATION,
    caption:
      'Graduates in blue and green gowns are seated in rows for a formal cohort photograph.',
    src: 'https://i.ibb.co/ds0GGD3k/Whats-App-Image-2026-12-14-at-9-34-46-AM-1.jpg',
    alt: 'Graduates in blue and green gowns seated in rows',
  },
  {
    id: 'speaker-convocation-table',
    title: 'Speaker at the Convocation Table',
    category: 'Convocation Ceremony',
    locationLabel: CONVOCATION,
    caption:
      'A robed speaker addresses the congregation from a decorated table at the front of the hall.',
    src: 'https://i.ibb.co/LdyFk48Y/Whats-App-Image-2026-12-14-at-9-34-46-AM-2.jpg',
    alt: 'A robed speaker addressing the congregation from a decorated table',
  },
  {
    id: 'graduates-certificate-folders',
    title: 'Graduates With Certificate Folders',
    category: 'Graduates & Certificates',
    locationLabel: CONVOCATION,
    caption:
      'Graduates in blue gowns hold their certificate folders, one displaying a graduate sign.',
    src: 'https://i.ibb.co/DgHh2vWk/Whats-App-Image-2026-12-14-at-9-34-46-AM.jpg',
    alt: 'Graduates in blue gowns holding certificate folders, one displaying a graduate sign',
  },
  {
    id: 'address-to-graduating-class',
    title: 'Address to the Graduating Class',
    category: 'Convocation Ceremony',
    locationLabel: CONVOCATION,
    caption:
      'A robed speaker addresses the seated graduates inside the convocation hall.',
    src: 'https://i.ibb.co/C5nhX84Q/Whats-App-Image-2026-12-14-at-9-34-47-AM-1.jpg',
    alt: 'A robed speaker addressing seated graduates inside the hall',
  },
  {
    id: 'graduates-entering-hall',
    title: 'Graduates Entering the Hall',
    category: 'Convocation Ceremony',
    locationLabel: CONVOCATION,
    caption:
      'Graduates in blue gowns walk in procession into the convocation hall.',
    src: 'https://i.ibb.co/wFGPC9FT/Whats-App-Image-2026-12-14-at-9-34-47-AM.jpg',
    alt: 'Graduates in blue gowns walking in procession into the convocation hall',
  },
  {
    id: 'full-cohort-group-photo',
    title: 'Full Cohort Group Photograph',
    category: 'Graduates & Certificates',
    locationLabel: CONVOCATION,
    caption:
      'A wide group photograph brings the full PFBCI graduating cohort together in the hall.',
    src: 'https://i.ibb.co/F4MT9Gx4/Whats-App-Image-2026-12-14-at-9-34-48-AM-1.jpg',
    alt: 'Wide group photograph of the PFBCI graduating cohort',
  },
  {
    id: 'graduates-standing-line',
    title: 'Graduates Standing in Line',
    category: 'Graduates & Certificates',
    locationLabel: CONVOCATION,
    caption:
      'Graduates in blue gowns stand in line beside seated faculty for the final class photograph.',
    src: 'https://i.ibb.co/ZRzPqVdg/Whats-App-Image-2026-12-14-at-9-34-48-AM.jpg',
    alt: 'Graduates in blue gowns standing in line beside seated faculty',
  },
];
