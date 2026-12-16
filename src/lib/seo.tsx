import { SITE_CONFIG } from '@/src/content/site';
import type { Program } from '@/src/content/programs';
import { LEVEL_META } from '@/src/content/programs';
import type { FaqItem } from '@/src/content/faq';

export interface PageMetaProps {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  ogImage?: string;
  ogType?: 'website' | 'article';
  noIndex?: boolean;
}

const DEFAULT_OG_IMAGE = 'https://res.cloudinary.com/titznrnk/image/upload/v1797418854/WhatsApp_Image_2026-12-12_at_12.43.59_PM.jpg';

export function PageMeta({
  title,
  description,
  path,
  keywords,
  ogImage = DEFAULT_OG_IMAGE,
  ogType = 'website',
  noIndex = false,
}: PageMetaProps) {
  const fullTitle = title.includes('Pillars of Fire') ? title : `${title} | ${SITE_CONFIG.shortName} Bible College`;
  const canonicalUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${path}`
      : `${SITE_CONFIG.siteUrl}${path}`;

  const keywordString = keywords?.filter(Boolean).join(', ');

  return (
    <>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      {keywordString && <meta name="keywords" content={keywordString} />}
      <link rel="canonical" href={canonicalUrl} />
      <meta property="og:type" content={ogType} />
      <meta property="og:site_name" content={SITE_CONFIG.name} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:image:alt" content={`${fullTitle} — Pillars of Fire Bible College International`} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />
      <meta name="author" content={SITE_CONFIG.name} />
      <meta name="publisher" content={SITE_CONFIG.name} />
      <meta name="geo.placename" content="Egan Igando, Lagos, Nigeria" />
      <meta name="geo.position" content="6.5244;3.3792" />
      <meta name="ICBM" content="6.5244, 3.3792" />
      <meta name="language" content="en" />
      <meta name="audience" content="students, pastors, ministers, believers" />
      {noIndex ? <meta name="robots" content="noindex,nofollow" /> : <meta name="robots" content="index,follow" />}
    </>
  );
}

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export function buildOrganizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    name: SITE_CONFIG.name,
    alternateName: SITE_CONFIG.acronym,
    url: SITE_CONFIG.siteUrl,
    description: SITE_CONFIG.mission,
    telephone: '+2348059874513',
    email: SITE_CONFIG.contact.admissionsEmail,
    identifier: {
      '@type': 'PropertyValue',
      name: 'CAC Registration Number',
      value: SITE_CONFIG.registration.number,
    },
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'No. 4, Joseph Udeh Street, Obajimi, Isuti Road, Egan Igando, along LASU Express Way',
      addressLocality: 'Lagos',
      addressRegion: 'Lagos',
      postalCode: '',
      addressCountry: 'NG',
    },
    sameAs: SITE_CONFIG.contact.socials.map((soc) => soc.href),
    logo: 'https://res.cloudinary.com/titznrnk/image/upload/v1797418854/WhatsApp_Image_2026-12-12_at_12.43.59_PM.jpg',
    image: 'https://res.cloudinary.com/titznrnk/image/upload/v1797418854/WhatsApp_Image_2026-12-12_at_12.43.59_PM.jpg',
    additionalType: 'https://schema.org/CollegeOrUniversity',
  };
}

export function buildWebPageJsonLd(path: string, title: string, description: string) {
  const origin =
    typeof window !== 'undefined' ? window.location.origin : SITE_CONFIG.siteUrl;
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${origin}${path}`,
    url: `${origin}${path}`,
    name: title,
    description: description,
    inLanguage: 'en-NG',
    isPartOf: {
      '@type': 'WebSite',
      '@id': `${origin}`,
      url: origin,
      name: SITE_CONFIG.name,
    },
    about: {
      '@type': 'Thing',
      name: 'Christian theological education',
    },
    audience: {
      '@type': 'Audience',
      audienceType: 'prospective students, pastors, ministers, church workers',
    },
    provider: {
      '@type': 'EducationalOrganization',
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.siteUrl,
    },
  };
}

export function buildCourseJsonLd(program: Program) {
  const levelInfo = LEVEL_META[program.level];
  return {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: program.title,
    description: program.summary,
    educationalLevel: levelInfo.label,
    timeRequired: `P${program.durationMonths}M`,
    provider: {
      '@type': 'EducationalOrganization',
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.siteUrl,
    },
    hasCourseInstance: program.mode.map((studyMode) => ({
      '@type': 'CourseInstance',
      courseMode: studyMode === 'online' ? 'online' : 'onsite',
      location:
        studyMode === 'online'
          ? { '@type': 'VirtualLocation', url: `${SITE_CONFIG.siteUrl}/online-learning` }
          : {
              '@type': 'Place',
              name: `${SITE_CONFIG.name} Campus`,
              address: SITE_CONFIG.address,
            },
    })),
  };
}

export function buildBreadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  const origin =
    typeof window !== 'undefined' ? window.location.origin : SITE_CONFIG.siteUrl;
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${origin}${item.path}`,
    })),
  };
}

export function buildFaqJsonLd(items: FaqItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}
