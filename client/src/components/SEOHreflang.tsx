/**
 * SEO Hreflang Tags Component
 * 
 * Adds hreflang tags to the document head for proper multilingual SEO
 * Helps search engines understand language/region variants of pages
 */

import { useEffect } from 'react';
import { useLocation } from 'wouter';

interface HreflangConfig {
  en: string;
  ar: string;
  sq: string;
  de: string;
  'x-default': string;
}

// Map of pages to their language variants
const pageHreflangMap: Record<string, HreflangConfig> = {
  '/': {
    en: 'https://cortex41.ai/',
    ar: 'https://cortex41.ai/ar/',
    sq: 'https://cortex41.ai/sq/',
    de: 'https://cortex41.ai/de/',
    'x-default': 'https://cortex41.ai/',
  },
  '/products': {
    en: 'https://cortex41.ai/products',
    ar: 'https://cortex41.ai/ar/products',
    sq: 'https://cortex41.ai/sq/products',
    de: 'https://cortex41.ai/de/products',
    'x-default': 'https://cortex41.ai/products',
  },
  '/blog': {
    en: 'https://cortex41.ai/blog',
    ar: 'https://cortex41.ai/ar/blog',
    sq: 'https://cortex41.ai/sq/blog',
    de: 'https://cortex41.ai/de/blog',
    'x-default': 'https://cortex41.ai/blog',
  },
  '/about': {
    en: 'https://cortex41.ai/about',
    ar: 'https://cortex41.ai/ar/about',
    sq: 'https://cortex41.ai/sq/about',
    de: 'https://cortex41.ai/de/about',
    'x-default': 'https://cortex41.ai/about',
  },
  '/contact': {
    en: 'https://cortex41.ai/contact',
    ar: 'https://cortex41.ai/ar/contact',
    sq: 'https://cortex41.ai/sq/contact',
    de: 'https://cortex41.ai/de/contact',
    'x-default': 'https://cortex41.ai/contact',
  },
  '/use-cases': {
    en: 'https://cortex41.ai/use-cases',
    ar: 'https://cortex41.ai/ar/use-cases',
    sq: 'https://cortex41.ai/sq/use-cases',
    de: 'https://cortex41.ai/de/use-cases',
    'x-default': 'https://cortex41.ai/use-cases',
  },
};

/**
 * Get hreflang configuration for current page
 */
function getHreflangConfig(pathname: string): HreflangConfig | null {
  // Remove language prefix if present
  let cleanPath = pathname;
  const langMatch = pathname.match(/^\/(en|ar|sq|de)(\/.*)?$/);
  if (langMatch) {
    cleanPath = langMatch[2] || '/';
  }

  // Find matching page config
  return pageHreflangMap[cleanPath] || null;
}

/**
 * SEOHreflang Component
 * 
 * Adds hreflang link tags to the document head
 * Should be placed in the App component or layout
 */
export function SEOHreflang() {
  const [location] = useLocation();

  useEffect(() => {
    const hreflangConfig = getHreflangConfig(location);

    if (!hreflangConfig) return;

    // Remove existing hreflang tags
    const existingHreflangs = document.querySelectorAll('link[rel="alternate"][hreflang]');
    existingHreflangs.forEach((tag) => tag.remove());

    // Add new hreflang tags
    Object.entries(hreflangConfig).forEach(([lang, url]) => {
      const link = document.createElement('link');
      link.rel = 'alternate';
      link.hrefLang = lang;
      link.href = url;
      document.head.appendChild(link);
    });

    // Add canonical tag
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
      canonical.remove();
    }

    const canonicalLink = document.createElement('link');
    canonicalLink.rel = 'canonical';
    canonicalLink.href = hreflangConfig['x-default'];
    document.head.appendChild(canonicalLink);
  }, [location]);

  return null;
}

/**
 * Get hreflang links for a specific page
 * Useful for generating sitemap or meta tags
 */
export function getHreflangLinks(pathname: string): Array<{ lang: string; url: string }> {
  const config = getHreflangConfig(pathname);
  if (!config) return [];

  return Object.entries(config).map(([lang, url]) => ({
    lang,
    url,
  }));
}

/**
 * Generate hreflang HTML string
 * Useful for server-side rendering or static generation
 */
export function generateHreflangHTML(pathname: string): string {
  const links = getHreflangLinks(pathname);

  return links
    .map(
      ({ lang, url }) =>
        `<link rel="alternate" hreflang="${lang}" href="${url}" />`
    )
    .join('\n');
}

/**
 * SEO Meta Tags for Multilingual Content
 */
export const multilingualSEOConfig = {
  languages: ['en', 'ar', 'sq', 'de'],
  defaultLanguage: 'en',
  
  // Open Graph tags for social sharing
  openGraph: {
    type: 'website',
    locale: 'en_US',
    localeAlternates: [
      'ar_SA',
      'sq_AL',
      'de_DE',
    ],
  },

  // Twitter Card tags
  twitter: {
    card: 'summary_large_image',
    site: '@cortex41ai',
  },

  // Structured data for multilingual content
  structuredData: {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Cortex41',
    url: 'https://cortex41.ai',
    inLanguage: ['en', 'ar', 'sq', 'de'],
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: 'https://cortex41.ai/search?q={search_term_string}',
      },
    },
  },
};

/**
 * Language-specific meta descriptions
 */
export const languageMetaDescriptions: Record<string, string> = {
  en: 'Cortex41 - Enterprise-grade AI computer vision solutions for small and medium businesses. Deploy in hours, see ROI in weeks.',
  ar: 'Cortex41 - حلول الذكاء الاصطناعي للرؤية الحاسوبية على مستوى المؤسسات للشركات الصغيرة والمتوسطة. نشر في ساعات، شاهد العائد على الاستثمار في أسابيع.',
  sq: 'Cortex41 - Zgjidhje AI të vizionit kompjuterik në nivel ndërmarrjeje për bizneset e vogla dhe të mesme. Vendosni në orë, shikoni ROI në javë.',
  de: 'Cortex41 - Enterprise-grade KI-Lösungen für Computervision für kleine und mittlere Unternehmen. Bereitstellung in Stunden, ROI in Wochen.',
};

/**
 * Language-specific keywords
 */
export const languageKeywords: Record<string, string[]> = {
  en: [
    'AI computer vision',
    'business automation',
    'retail analytics',
    'manufacturing AI',
    'healthcare AI',
    'SME solutions',
  ],
  ar: [
    'رؤية الحاسوب بالذكاء الاصطناعي',
    'أتمتة الأعمال',
    'تحليلات البيع بالتجزئة',
    'الذكاء الاصطناعي في التصنيع',
    'الذكاء الاصطناعي في الرعاية الصحية',
    'حلول الشركات الصغيرة والمتوسطة',
  ],
  sq: [
    'AI vizion kompjuteri',
    'automatizimi i biznesit',
    'analitika menjepunëse',
    'AI në prodhim',
    'AI në kujdesin shëndetësor',
    'zgjidhje për SME',
  ],
  de: [
    'KI-Computervision',
    'Geschäftsautomation',
    'Einzelhandelsanalytik',
    'KI in der Fertigung',
    'KI im Gesundheitswesen',
    'KMU-Lösungen',
  ],
};

export default SEOHreflang;

