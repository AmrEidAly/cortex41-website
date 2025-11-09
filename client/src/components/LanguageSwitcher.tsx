import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Globe, Check, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

// Language flag emojis for visual identification
const LANGUAGE_FLAGS: Record<string, string> = {
  en: '🇬🇧',
  ar: '🇸🇦',
  sq: '🇦🇱',
  de: '🇩🇪',
  fr: '🇫🇷',
  es: '🇪🇸',
  zh: '🇨🇳',
  ja: '🇯🇵',
  pt: '🇵🇹',
  ru: '🇷🇺',
  it: '🇮🇹',
  ko: '🇰🇷',
};

// Supported languages
const LANGUAGES = [
  {
    id: 1,
    languageCode: 'en',
    languageName: 'English',
    nativeName: 'English',
    isDefault: true,
    isRTL: false,
  },
  {
    id: 2,
    languageCode: 'ar',
    languageName: 'Arabic',
    nativeName: 'العربية',
    isDefault: false,
    isRTL: true,
  },
  {
    id: 3,
    languageCode: 'sq',
    languageName: 'Albanian',
    nativeName: 'Shqip',
    isDefault: false,
    isRTL: false,
  },
  {
    id: 4,
    languageCode: 'de',
    languageName: 'German',
    nativeName: 'Deutsch',
    isDefault: false,
    isRTL: false,
  },
];

interface Language {
  id: number;
  languageCode: string;
  languageName: string;
  nativeName: string;
  isDefault: boolean;
  isRTL: boolean;
}

export function LanguageSwitcher() {
  const { i18n } = useTranslation();
  const [currentLang, setCurrentLang] = useState(i18n.language || 'en');
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Sync current language with i18n
  useEffect(() => {
    setCurrentLang(i18n.language || 'en');
  }, [i18n.language]);

  const handleLanguageChange = (languageCode: string) => {
    // Change language in i18n
    i18n.changeLanguage(languageCode);
    setCurrentLang(languageCode);

    // Find the language to get RTL info
    const selectedLang = LANGUAGES.find((l) => l.languageCode === languageCode);
    if (selectedLang) {
      // Update HTML attributes for RTL support
      const htmlElement = document.documentElement;
      htmlElement.setAttribute('dir', selectedLang.isRTL ? 'rtl' : 'ltr');
      htmlElement.setAttribute('lang', languageCode);

      // Apply RTL class to body for CSS-based styling
      if (selectedLang.isRTL) {
        document.body.classList.add('rtl');
        document.body.classList.remove('ltr');
      } else {
        document.body.classList.add('ltr');
        document.body.classList.remove('rtl');
      }
    }

    // Persist language selection
    localStorage.setItem('i18nextLng', languageCode);
    
    // Close dropdown
    setIsOpen(false);
  };

  // Get current language display name
  const currentLanguage = LANGUAGES.find((l) => l.languageCode === currentLang);
  const displayName = currentLanguage?.nativeName || 'Language';
  const displayFlag = LANGUAGE_FLAGS[currentLang] || '🌐';

  return (
    <div ref={dropdownRef} className="relative">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="gap-2 px-2 hover:bg-accent"
        title="Change language"
      >
        <span className="text-lg">{displayFlag}</span>
        <span className="hidden sm:inline text-sm font-medium">{displayName}</span>
        <span className="sm:hidden">
          <Globe className="h-4 w-4" />
        </span>
        <ChevronDown className="h-4 w-4 opacity-50" />
      </Button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 bg-popover border border-border rounded-md shadow-lg z-50">
          <div className="px-2 py-1.5 border-b border-border">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Languages
            </p>
          </div>

          <div className="py-1">
            {LANGUAGES.map((language) => (
              <button
                key={language.id}
                onClick={() => handleLanguageChange(language.languageCode)}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2 text-sm hover:bg-accent transition-colors',
                  currentLang === language.languageCode && 'bg-accent'
                )}
              >
                <span className="text-lg w-6 text-center">
                  {LANGUAGE_FLAGS[language.languageCode] || '🌐'}
                </span>
                <div className="flex-1 text-left">
                  <p className="font-medium">{language.nativeName}</p>
                  <p className="text-xs text-muted-foreground">{language.languageName}</p>
                </div>
                {currentLang === language.languageCode && (
                  <Check className="h-4 w-4 text-primary" />
                )}
                {language.isDefault && (
                  <span className="text-xs bg-primary/20 text-primary px-2 py-0.5 rounded">
                    Default
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

