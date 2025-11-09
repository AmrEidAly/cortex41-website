import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { trpc } from '@/lib/trpc';
import {
  detectLanguageDetailed,
  isFirstVisit,
  applyLanguage,
  type DetectedLanguage,
} from '@/lib/languageDetection';

interface UseLanguageDetectionOptions {
  /**
   * Whether to auto-detect language on first visit
   * @default true
   */
  autoDetect?: boolean;

  /**
   * Whether to log detection info to console
   * @default false
   */
  debug?: boolean;

  /**
   * Callback when language is detected
   */
  onLanguageDetected?: (language: DetectedLanguage) => void;
}

/**
 * Hook for automatic browser language detection
 * 
 * Detects user's preferred language from browser settings
 * and applies it on first visit
 * 
 * @example
 * const { detectedLanguage, isDetecting } = useLanguageDetection();
 */
export function useLanguageDetection(options: UseLanguageDetectionOptions = {}) {
  const { autoDetect = true, debug = false, onLanguageDetected } = options;
  const { i18n } = useTranslation();
  const [isDetecting, setIsDetecting] = useState(true);
  const [detectedLanguage, setDetectedLanguage] = useState<DetectedLanguage | null>(null);

  // Fetch supported languages from database
  const { data: supportedLanguages, isLoading: isLoadingLanguages } =
    trpc.translationDb.getSupportedLanguages.useQuery();

  useEffect(() => {
    if (!supportedLanguages || isLoadingLanguages) {
      return;
    }

    // Filter only active languages
    const activeLanguages = supportedLanguages.filter((lang) => lang.isActive);

    if (activeLanguages.length === 0) {
      if (debug) {
        console.warn('[Language Detection] No active languages found');
      }
      setIsDetecting(false);
      return;
    }

    // Check if this is first visit
    const isFirst = isFirstVisit();

    if (!autoDetect || !isFirst) {
      if (debug) {
        console.log('[Language Detection] Skipping auto-detection', {
          autoDetect,
          isFirstVisit: isFirst,
        });
      }
      setIsDetecting(false);
      return;
    }

    // Detect language
    const detected = detectLanguageDetailed(activeLanguages);

    if (debug) {
      console.log('[Language Detection] Detected language:', detected);
      console.log('[Language Detection] Browser languages:', navigator.languages);
    }

    setDetectedLanguage(detected);

    // Apply detected language
    i18n.changeLanguage(detected.code);
    applyLanguage(detected.code, detected.isRTL);

    // Call callback
    if (onLanguageDetected) {
      onLanguageDetected(detected);
    }

    setIsDetecting(false);
  }, [supportedLanguages, isLoadingLanguages, autoDetect, i18n, debug, onLanguageDetected]);

  return {
    detectedLanguage,
    isDetecting: isDetecting || isLoadingLanguages,
    isFirstVisit: isFirstVisit(),
  };
}

