import { SITE_CONFIG } from '@/src/content/site';
import type { Program } from '@/src/content/programs';
import { LEVEL_META } from '@/src/content/programs';
import type { FaqItem } from '@/src/content/faq';

export interface PageMetaProps {
  title: string;
  description: string;
  path: string;
  noIndex?: boolean;
}

export function PageMeta({ title, description, path, noIndex = false }: PageMetaProps) {
  const fullTitle = title.includes('Pillars of Fire') ? title : `${title} | ${SITE_CONFIG.shortName} Bible College`;
  const canonicalUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${path}`
      : `${SITE_CONFIG.siteUrl}${path}`;

  return (
    <>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={canonicalUrl} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={SITE_CONFIG.name} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:image" content={`${SITE_CONFIG.siteUrl}/src/assets/images/hero_campus_chapel_1797126739090.jpg`} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      {noIndex ? <meta name="robots" content="noindex,nofollow" /> : null}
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
    identifier: {
      '@type': 'PropertyValue',
      name: 'CAC Registration Number',
      value: SITE_CONFIG.registration.number,
    },
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'No. 4, Joseph Udeh Street, Obajimi, Isuti Road, Egan Igando, along LASU Express Way',
      addressLocality: 'Lagos',
      addressCountry: 'NG',
    },
    sameAs: SITE_CONFIG.contact.socials.map((soc) => soc.href),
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
