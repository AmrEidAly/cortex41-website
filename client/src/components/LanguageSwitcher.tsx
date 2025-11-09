import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { trpc } from '@/lib/trpc';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Globe, Check } from 'lucide-react';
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

interface Language {
  id: number;
  siteId: string;
  languageCode: string;
  languageName: string;
  nativeName: string;
  isDefault: boolean;
  isRTL: boolean;
  isActive: boolean;
  sortOrder: number;
}

export function LanguageSwitcher() {
  const { i18n } = useTranslation();
  const [languages, setLanguages] = useState<Language[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentLang, setCurrentLang] = useState(i18n.language);

  // Fetch supported languages from database
  const { data: dbLanguages } = trpc.translationDb.getSupportedLanguages.useQuery();

  useEffect(() => {
    if (dbLanguages) {
      // Filter only active languages and sort by sortOrder
      const activeLanguages = dbLanguages
        .filter((lang) => lang.isActive)
        .sort((a, b) => a.sortOrder - b.sortOrder);
      setLanguages(activeLanguages);
      setIsLoading(false);
    }
  }, [dbLanguages]);

  const handleLanguageChange = (languageCode: string) => {
    // Change language in i18n
    i18n.changeLanguage(languageCode);
    setCurrentLang(languageCode);

    // Find the language to get RTL info
    const selectedLang = languages.find((l) => l.languageCode === languageCode);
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
  };

  // Get current language display name
  const currentLanguage = languages.find((l) => l.languageCode === currentLang);
  const displayName = currentLanguage?.nativeName || 'Language';
  const displayFlag = LANGUAGE_FLAGS[currentLang] || '🌐';

  if (isLoading || languages.length === 0) {
    return null;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="gap-2 px-2 hover:bg-accent"
          title="Change language"
        >
          <span className="text-lg">{displayFlag}</span>
          <span className="hidden sm:inline text-sm font-medium">{displayName}</span>
          <span className="sm:hidden">
            <Globe className="h-4 w-4" />
          </span>
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-56">
        <div className="px-2 py-1.5">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Languages
          </p>
        </div>

        {languages.map((language) => (
          <DropdownMenuItem
            key={language.id}
            onClick={() => handleLanguageChange(language.languageCode)}
            className={cn(
              'flex items-center gap-3 cursor-pointer',
              currentLang === language.languageCode && 'bg-accent'
            )}
          >
            <span className="text-lg w-6 text-center">
              {LANGUAGE_FLAGS[language.languageCode] || '🌐'}
            </span>
            <div className="flex-1">
              <p className="text-sm font-medium">{language.nativeName}</p>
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
          </DropdownMenuItem>
        ))}

        {languages.length === 0 && (
          <div className="px-2 py-6 text-center">
            <p className="text-sm text-muted-foreground">No languages available</p>
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

