import { ReactNode } from 'react';
import { useLanguageDetection } from '@/hooks/useLanguageDetection';
import { DetectedLanguage } from '@/lib/languageDetection';

interface LanguageDetectionProviderProps {
  children: ReactNode;
  /**
   * Enable automatic language detection on first visit
   * @default true
   */
  autoDetect?: boolean;
  /**
   * Enable debug logging
   * @default false
   */
  debug?: boolean;
  /**
   * Callback when language is detected
   */
  onLanguageDetected?: (language: DetectedLanguage) => void;
}

/**
 * Provider component for automatic language detection
 * 
 * Wraps the app to enable automatic browser language detection
 * on first visit. Detects language from:
 * 1. Browser language settings
 * 2. System language
 * 3. Navigator.languages
 * 
 * Falls back to English if no match found
 * 
 * @example
 * <LanguageDetectionProvider autoDetect={true} debug={true}>
 *   <App />
 * </LanguageDetectionProvider>
 */
export function LanguageDetectionProvider({
  children,
  autoDetect = true,
  debug = false,
  onLanguageDetected,
}: LanguageDetectionProviderProps) {
  // Use the language detection hook
  const { detectedLanguage, isDetecting } = useLanguageDetection({
    autoDetect,
    debug,
    onLanguageDetected,
  });

  // Show loading state while detecting language
  if (isDetecting) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Log detected language if debug enabled
  if (debug && detectedLanguage) {
    console.log('[LanguageDetectionProvider] Language detected:', {
      code: detectedLanguage.code,
      name: detectedLanguage.nativeName,
      source: detectedLanguage.source,
    });
  }

  return <>{children}</>;
}

