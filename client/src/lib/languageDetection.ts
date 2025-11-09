/**
 * Browser Language Detection Utility
 * 
 * Detects user's preferred language from:
 * 1. localStorage (previously selected language)
 * 2. HTML lang attribute
 * 3. Browser language (navigator.language)
 * 4. Browser languages (navigator.languages)
 * 5. Default language (English)
 */

/**
 * Get browser's preferred language
 * Returns the first supported language that matches browser preferences
 */
export function getBrowserLanguage(supportedLanguages: string[]): string {
  // Check if language is already saved in localStorage
  const savedLanguage = localStorage.getItem('i18nextLng');
  if (savedLanguage && supportedLanguages.includes(savedLanguage)) {
    return savedLanguage;
  }

  // Check HTML lang attribute
  const htmlLang = document.documentElement.lang;
  if (htmlLang && supportedLanguages.includes(htmlLang)) {
    return htmlLang;
  }

  // Get browser's preferred languages
  const browserLanguages = getBrowserLanguages();

  // Try to find exact match first
  for (const lang of browserLanguages) {
    if (supportedLanguages.includes(lang)) {
      return lang;
    }
  }

  // Try to find language by prefix (e.g., 'en-US' -> 'en')
  for (const lang of browserLanguages) {
    const langPrefix = lang.split('-')[0].toLowerCase();
    const match = supportedLanguages.find(
      (supported) => supported.toLowerCase() === langPrefix
    );
    if (match) {
      return match;
    }
  }

  // Default to English
  return 'en';
}

/**
 * Get all browser languages in order of preference
 */
function getBrowserLanguages(): string[] {
  const languages: string[] = [];

  // navigator.languages (modern browsers) - array of preferred languages
  if (navigator.languages && navigator.languages.length > 0) {
    languages.push(...navigator.languages);
  }

  // navigator.language (fallback) - single preferred language
  if (navigator.language) {
    languages.push(navigator.language);
  }

  // navigator.userLanguage (IE)
  if ((navigator as any).userLanguage) {
    languages.push((navigator as any).userLanguage);
  }

  // navigator.browserLanguage (older IE)
  if ((navigator as any).browserLanguage) {
    languages.push((navigator as any).browserLanguage);
  }

  // Normalize and deduplicate
  return Array.from(new Set(languages.map((lang) => lang.toLowerCase())));
}

/**
 * Detect if this is the user's first visit
 * Returns true if no language preference has been saved
 */
export function isFirstVisit(): boolean {
  return !localStorage.getItem('i18nextLng');
}

/**
 * Get language name by code
 */
export function getLanguageName(
  code: string,
  languages: Array<{ languageCode: string; nativeName: string; languageName: string }>
): string {
  const lang = languages.find((l) => l.languageCode === code);
  return lang?.nativeName || code;
}

/**
 * Format language code to standard format (lowercase, with hyphen)
 * e.g., 'en-US' -> 'en'
 */
export function normalizeLanguageCode(code: string): string {
  return code.split('-')[0].toLowerCase();
}

/**
 * Check if language is RTL (Right-to-Left)
 */
export function isRTLLanguage(
  code: string,
  languages: Array<{ languageCode: string; isRTL: boolean }>
): boolean {
  const lang = languages.find((l) => l.languageCode === code);
  return lang?.isRTL || false;
}

/**
 * Apply language to document
 * Updates HTML attributes and localStorage
 */
export function applyLanguage(
  languageCode: string,
  isRTL: boolean = false
): void {
  const htmlElement = document.documentElement;
  
  // Set HTML attributes
  htmlElement.setAttribute('dir', isRTL ? 'rtl' : 'ltr');
  htmlElement.setAttribute('lang', languageCode);

  // Apply RTL class to body for CSS-based styling
  if (isRTL) {
    document.body.classList.add('rtl');
    document.body.classList.remove('ltr');
  } else {
    document.body.classList.add('ltr');
    document.body.classList.remove('rtl');
  }

  // Save to localStorage
  localStorage.setItem('i18nextLng', languageCode);
}

/**
 * Get detected language with detailed info
 */
export interface DetectedLanguage {
  code: string;
  name: string;
  nativeName: string;
  isRTL: boolean;
  source: 'saved' | 'browser' | 'default';
}

/**
 * Detect user's preferred language with detailed information
 */
export function detectLanguageDetailed(
  supportedLanguages: Array<{
    languageCode: string;
    languageName: string;
    nativeName: string;
    isRTL: boolean;
  }>
): DetectedLanguage {
  const supportedCodes = supportedLanguages.map((l) => l.languageCode);
  const browserLanguages = getBrowserLanguages();

  // Check saved language
  const savedLanguage = localStorage.getItem('i18nextLng');
  if (savedLanguage && supportedCodes.includes(savedLanguage)) {
    const lang = supportedLanguages.find((l) => l.languageCode === savedLanguage)!;
    return {
      code: lang.languageCode,
      name: lang.languageName,
      nativeName: lang.nativeName,
      isRTL: lang.isRTL,
      source: 'saved',
    };
  }

  // Try exact match with browser languages
  for (const browserLang of browserLanguages) {
    const match = supportedLanguages.find(
      (l) => l.languageCode.toLowerCase() === browserLang.toLowerCase()
    );
    if (match) {
      return {
        code: match.languageCode,
        name: match.languageName,
        nativeName: match.nativeName,
        isRTL: match.isRTL,
        source: 'browser',
      };
    }
  }

  // Try prefix match with browser languages
  for (const browserLang of browserLanguages) {
    const langPrefix = browserLang.split('-')[0].toLowerCase();
    const match = supportedLanguages.find(
      (l) => l.languageCode.toLowerCase() === langPrefix
    );
    if (match) {
      return {
        code: match.languageCode,
        name: match.languageName,
        nativeName: match.nativeName,
        isRTL: match.isRTL,
        source: 'browser',
      };
    }
  }

  // Default to first language (usually English)
  const defaultLang = supportedLanguages[0];
  return {
    code: defaultLang.languageCode,
    name: defaultLang.languageName,
    nativeName: defaultLang.nativeName,
    isRTL: defaultLang.isRTL,
    source: 'default',
  };
}

