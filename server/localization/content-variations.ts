/**
 * Language-Specific Content Variations
 * 
 * This file contains region-specific content variations for different languages
 * including pricing adjustments, case studies, and use cases tailored to each market
 */

export type Language = 'en' | 'ar' | 'sq' | 'de';

// Pricing variations by language/region
export const pricingVariations: Record<Language, Record<string, any>> = {
  en: {
    currency: 'USD',
    currencySymbol: '$',
    priceMultiplier: 1,
    paymentTerms: 'Monthly or Annual billing available',
    trialPeriod: '14-day free trial',
    supportLevel: '24/7 Email & Phone Support',
    region: 'Global',
    taxNote: 'Prices exclude applicable taxes'
  },
  ar: {
    currency: 'AED',
    currencySymbol: 'د.إ',
    priceMultiplier: 3.67, // USD to AED conversion
    paymentTerms: 'الفواتير الشهرية أو السنوية متاحة',
    trialPeriod: 'تجربة مجانية لمدة 14 يوم',
    supportLevel: 'دعم البريد الإلكتروني والهاتف 24/7',
    region: 'Middle East & North Africa',
    taxNote: 'الأسعار لا تشمل الضرائب المعمول بها'
  },
  sq: {
    currency: 'EUR',
    currencySymbol: '€',
    priceMultiplier: 0.92, // USD to EUR conversion
    paymentTerms: 'Faturimi mujor ose vjetor i disponueshëm',
    trialPeriod: 'Prova falas 14 ditore',
    supportLevel: 'Mbështetje email dhe telefon 24/7',
    region: 'Europe',
    taxNote: 'Çmimet nuk përfshijnë taksat e zbatueshme'
  },
  de: {
    currency: 'EUR',
    currencySymbol: '€',
    priceMultiplier: 0.92, // USD to EUR conversion
    paymentTerms: 'Monatliche oder jährliche Abrechnung verfügbar',
    trialPeriod: '14-tägige kostenlose Testversion',
    supportLevel: '24/7 E-Mail- und Telefonsupport',
    region: 'Europe',
    taxNote: 'Preise ohne geltende Steuern'
  }
};

// Case studies by language/region
export const caseStudies: Record<Language, any[]> = {
  en: [
    {
      id: 'retail-us',
      title: 'Retail Chain Increases Sales by 25%',
      company: 'Premium Retail Group (USA)',
      industry: 'Retail',
      result: '25% increase in sales across 5 locations',
      roi: '6 months',
      savings: '$150K/year',
      details: 'By optimizing staff allocation based on foot traffic patterns and reducing queue times, this retail chain saw significant improvements in customer satisfaction and conversion rates.',
      metrics: [
        { label: 'Sales Increase', value: '25%' },
        { label: 'Customer Satisfaction', value: '+35%' },
        { label: 'Shrinkage Reduction', value: '40%' }
      ]
    },
    {
      id: 'manufacturing-us',
      title: 'Manufacturing Plant Reduces Downtime by 30%',
      company: 'Industrial Solutions Inc (USA)',
      industry: 'Manufacturing',
      result: '30% reduction in equipment downtime',
      roi: '4 months',
      savings: '$200K/year',
      details: 'Predictive maintenance powered by AI vision analytics helped identify equipment issues before failure.',
      metrics: [
        { label: 'Downtime Reduction', value: '30%' },
        { label: 'Safety Incidents', value: '-45%' },
        { label: 'Productivity Gain', value: '+22%' }
      ]
    }
  ],
  ar: [
    {
      id: 'retail-mena',
      title: 'سلسلة بيع بالتجزئة تزيد المبيعات بنسبة 28%',
      company: 'مجموعة البيع بالتجزئة المتميزة (الإمارات)',
      industry: 'البيع بالتجزئة',
      result: 'زيادة بنسبة 28% في المبيعات عبر 8 فروع',
      roi: '5 أشهر',
      savings: 'AED 550K/سنة',
      details: 'من خلال تحسين تخصيص الموظفين بناءً على أنماط حركة المرور وتقليل أوقات الانتظار، شهدت سلسلة البيع بالتجزئة هذه تحسنًا كبيرًا في رضا العملاء ومعدلات التحويل.',
      metrics: [
        { label: 'زيادة المبيعات', value: '28%' },
        { label: 'رضا العملاء', value: '+40%' },
        { label: 'تقليل الخسائر', value: '45%' }
      ]
    },
    {
      id: 'healthcare-mena',
      title: 'عيادة تحسن رضا المرضى بنسبة 50%',
      company: 'مركز الرعاية الصحية المتقدم (السعودية)',
      industry: 'الرعاية الصحية',
      result: 'تحسن بنسبة 50% في رضا المرضى',
      roi: '3 أشهر',
      savings: 'SAR 300K/سنة',
      details: 'تحسين تدفق المرضى وتقليل أوقات الانتظار باستخدام تحليلات الذكاء الاصطناعي.',
      metrics: [
        { label: 'رضا المرضى', value: '+50%' },
        { label: 'تقليل وقت الانتظار', value: '-35%' },
        { label: 'كفاءة الموظفين', value: '+28%' }
      ]
    }
  ],
  sq: [
    {
      id: 'retail-eu',
      title: 'Zinxhir Menjepunëse Rrit Shitjet me 22%',
      company: 'Grupi Premium i Menjepunësit (Shqipëri)',
      industry: 'Menjepunëse',
      result: 'Rritje 22% në shitje në 6 lokacione',
      roi: '6 muaj',
      savings: '€12K/vit',
      details: 'Duke optimizuar shpërndarjen e personelit bazuar në modelet e trafikut të këmbësorëve dhe duke zvogëluar kohën e pritjes.',
      metrics: [
        { label: 'Rritja e Shitjeve', value: '22%' },
        { label: 'Kënaqësia e Klientit', value: '+32%' },
        { label: 'Zvogëlim i Humbjeve', value: '38%' }
      ]
    }
  ],
  de: [
    {
      id: 'retail-de',
      title: 'Einzelhandelskette erhöht Umsatz um 26%',
      company: 'Premium Einzelhandelsgruppe (Deutschland)',
      industry: 'Einzelhandel',
      result: '26% Umsatzsteigerung in 7 Filialen',
      roi: '5 Monate',
      savings: '€95K/Jahr',
      details: 'Durch Optimierung der Personalverteilung basierend auf Kundenverkehrsmuster und Verkürzung der Wartezeiten.',
      metrics: [
        { label: 'Umsatzsteigerung', value: '26%' },
        { label: 'Kundenzufriedenheit', value: '+38%' },
        { label: 'Verlustreduzierung', value: '42%' }
      ]
    },
    {
      id: 'manufacturing-de',
      title: 'Fabrik reduziert Ausfallzeiten um 32%',
      company: 'Industrielle Lösungen GmbH (Deutschland)',
      industry: 'Fertigung',
      result: '32% Reduktion der Maschinenausfallzeiten',
      roi: '4 Monate',
      savings: '€180K/Jahr',
      details: 'Vorausschauende Wartung durch KI-gestützte Bildanalyse.',
      metrics: [
        { label: 'Ausfallzeitreduzierung', value: '32%' },
        { label: 'Sicherheitsvorfälle', value: '-48%' },
        { label: 'Produktivitätszuwachs', value: '+25%' }
      ]
    }
  ]
};

// Use case variations by region
export const useCaseVariations: Record<Language, any> = {
  en: {
    retail: {
      title: 'Retail Analytics',
      description: 'Transform your retail space with AI-powered customer analytics, queue management, and theft prevention.',
      focusAreas: ['Customer counting', 'Heat mapping', 'Queue management', 'Theft detection'],
      avgRoi: '6 months',
      avgSavings: '$50K-150K/year'
    },
    manufacturing: {
      title: 'Manufacturing Excellence',
      description: 'Optimize production lines with AI-powered quality control and safety monitoring.',
      focusAreas: ['Quality control', 'Safety monitoring', 'Equipment tracking', 'Predictive maintenance'],
      avgRoi: '4-5 months',
      avgSavings: '$100K-250K/year'
    },
    healthcare: {
      title: 'Healthcare Operations',
      description: 'Streamline clinic and hospital operations with patient flow optimization.',
      focusAreas: ['Patient flow', 'Waiting room management', 'Compliance monitoring', 'Safety protocols'],
      avgRoi: '3-4 months',
      avgSavings: '$75K-200K/year'
    }
  },
  ar: {
    retail: {
      title: 'تحليلات البيع بالتجزئة',
      description: 'حول مساحة البيع بالتجزئة الخاصة بك باستخدام تحليلات العملاء المدعومة بالذكاء الاصطناعي.',
      focusAreas: ['عد العملاء', 'خرائط الحرارة', 'إدارة الطوابير', 'كشف السرقة'],
      avgRoi: '5-6 أشهر',
      avgSavings: 'AED 180K-550K/سنة'
    },
    manufacturing: {
      title: 'التميز في التصنيع',
      description: 'تحسين خطوط الإنتاج باستخدام مراقبة الجودة والسلامة المدعومة بالذكاء الاصطناعي.',
      focusAreas: ['مراقبة الجودة', 'مراقبة السلامة', 'تتبع المعدات', 'الصيانة التنبؤية'],
      avgRoi: '4-5 أشهر',
      avgSavings: 'AED 365K-915K/سنة'
    },
    healthcare: {
      title: 'عمليات الرعاية الصحية',
      description: 'تحسين عمليات العيادة والمستشفى باستخدام تحسين تدفق المرضى.',
      focusAreas: ['تدفق المرضى', 'إدارة غرفة الانتظار', 'مراقبة الامتثال', 'بروتوكولات السلامة'],
      avgRoi: '3-4 أشهر',
      avgSavings: 'AED 275K-730K/سنة'
    }
  },
  sq: {
    retail: {
      title: 'Analitika Menjepunëse',
      description: 'Transformoni hapësirën tuaj të menjepunësit me analizën e klientit të fuqizuar nga AI.',
      focusAreas: ['Numërimi i klientëve', 'Hartëzimi i nxehtësisë', 'Menaxhimi i radhës', 'Zbulimi i vjedhjes'],
      avgRoi: '6 muaj',
      avgSavings: '€4.6K-13.8K/vit'
    }
  },
  de: {
    retail: {
      title: 'Einzelhandelsanalytik',
      description: 'Transformieren Sie Ihren Einzelhandelraum mit KI-gestützter Kundenanalyse.',
      focusAreas: ['Kundenzählung', 'Wärmekartierung', 'Warteschlangenverwaltung', 'Diebstahlserkennung'],
      avgRoi: '5-6 Monate',
      avgSavings: '€46K-138K/Jahr'
    },
    manufacturing: {
      title: 'Fertigungsspitzenleistung',
      description: 'Optimieren Sie Produktionslinien mit KI-gestützter Qualitätskontrolle.',
      focusAreas: ['Qualitätskontrolle', 'Sicherheitsüberwachung', 'Geräteverfolgung', 'Vorausschauende Wartung'],
      avgRoi: '4-5 Monate',
      avgSavings: '€92K-230K/Jahr'
    }
  }
};

/**
 * Get pricing for a specific language
 */
export function getPricing(language: Language) {
  return pricingVariations[language] || pricingVariations.en;
}

/**
 * Get case studies for a specific language
 */
export function getCaseStudies(language: Language) {
  return caseStudies[language] || caseStudies.en;
}

/**
 * Get use case variations for a specific language
 */
export function getUseCaseVariations(language: Language) {
  return useCaseVariations[language] || useCaseVariations.en;
}

/**
 * Convert price based on language/region
 */
export function convertPrice(basePrice: number, language: Language): number {
  const multiplier = pricingVariations[language]?.priceMultiplier || 1;
  return Math.round(basePrice * multiplier);
}

/**
 * Format price with currency symbol
 */
export function formatPrice(price: number, language: Language): string {
  const pricing = getPricing(language);
  return `${pricing.currencySymbol}${price.toLocaleString()}`;
}

