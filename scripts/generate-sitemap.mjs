import fs from 'node:fs';
import path from 'node:path';

const siteUrl = (process.env.VITE_SITE_URL || 'https://pillarsoffirebiblecollege.org').replace(/\/$/, '');
const programsSource = fs.readFileSync(path.resolve('src/content/programs.ts'), 'utf8');

const slugMatches = [...programsSource.matchAll(/slug:\s*'([^']+)'/g)].map((m) => m[1]);

const staticRoutes = [
  '/',
  '/about',
  '/president',
  '/programs',
  '/admissions',
  '/apply',
  '/affiliations',
  '/honorary-awards',
  '/fees-and-payment',
  '/online-learning',
  '/videos',
  '/gallery',
  '/contact',
  '/faq',
  '/request-certificate',
  '/privacy',
  '/terms',
];

const allPaths = [...staticRoutes, ...slugMatches.map((slug) => `/programs/${slug}`)];
const today = new Date().toISOString().slice(0, 10);

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allPaths
  .map(
    (routePath) => `  <url>
    <loc>${siteUrl}${routePath}</loc>
    <lastmod>${today}</lastmod>
  </url>`,
  )
  .join('\n')}
</urlset>
`;

fs.mkdirSync(path.resolve('public'), { recursive: true });
fs.writeFileSync(path.resolve('public/sitemap.xml'), xml, 'utf8');
console.log(`Generated public/sitemap.xml with ${allPaths.length} URLs.`);
