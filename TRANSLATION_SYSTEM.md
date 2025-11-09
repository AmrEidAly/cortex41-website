# Database-Backed Translation System

## Overview

Cortex41 now features a **production-ready, database-backed multilingual translation system** that supports unlimited languages without code changes. All website content is stored in the database, enabling seamless translation management through the admin panel.

## Architecture

### Database Schema

The translation system uses 3 main tables:

#### 1. **translations** Table
Stores all translatable content with language-specific values.

```sql
CREATE TABLE translations (
  id INT PRIMARY KEY AUTO_INCREMENT,
  siteId VARCHAR(255),
  contentKey VARCHAR(255),      -- e.g., "home.hero.title"
  contentType VARCHAR(100),      -- text, html, markdown, image_alt
  languageCode VARCHAR(10),      -- en, ar, sq, de, etc.
  value TEXT,                    -- The translated text
  originalValue TEXT,            -- Original English for reference
  isAutoTranslated BOOLEAN,      -- Whether translated by Google API
  isApproved BOOLEAN,            -- Whether manually reviewed
  approvedBy INT,                -- User ID who approved
  approvedAt TIMESTAMP,
  context TEXT,                  -- Context for translators
  createdAt TIMESTAMP,
  updatedAt TIMESTAMP
);
```

#### 2. **supported_languages** Table
Defines all available languages for the site.

```sql
CREATE TABLE supported_languages (
  id INT PRIMARY KEY AUTO_INCREMENT,
  siteId VARCHAR(255),
  languageCode VARCHAR(10),      -- en, ar, sq, de
  languageName VARCHAR(100),     -- English, Arabic, Albanian, German
  nativeName VARCHAR(100),       -- English, العربية, Shqip, Deutsch
  isDefault BOOLEAN,             -- Default language
  isRTL BOOLEAN,                 -- Right-to-left (Arabic, Hebrew, etc.)
  isActive BOOLEAN,              -- Whether language is enabled
  sortOrder INT,                 -- Display order
  createdAt TIMESTAMP,
  updatedAt TIMESTAMP
);
```

#### 3. **translation_stats** Table
Tracks translation progress and completion percentage per language.

```sql
CREATE TABLE translation_stats (
  id INT PRIMARY KEY AUTO_INCREMENT,
  siteId VARCHAR(255),
  languageCode VARCHAR(10),
  totalKeys INT,                 -- Total unique content keys
  translatedKeys INT,            -- Keys with translations
  approvedKeys INT,              -- Keys approved by human
  autoTranslatedKeys INT,        -- Keys auto-translated by API
  completionPercentage INT,      -- 0-100
  lastUpdated TIMESTAMP
);
```

## Current Status

### Seeded Data
- **306 unique content keys** across all pages
- **1,224 total translations** (306 keys × 4 languages)
- **4 supported languages:**
  - English (en) - 100% complete
  - Arabic (ar) - 0% approved (ready for auto-translation)
  - Albanian (sq) - 0% approved (ready for auto-translation)
  - German (de) - 0% approved (ready for auto-translation)

### Content Keys Included
- Home page (hero, features, use cases, CTA sections)
- Products page (product names, descriptions, features)
- Blog system (post titles, content, comments)
- About page (company info, mission, team)
- Contact page (form labels, messages)
- Use Cases (industry solutions, benefits)
- Navigation (menu items, buttons)
- Footer (links, copyright)
- Admin interface (labels, buttons, messages)
- E-commerce (cart, checkout, orders)
- User dashboard (account, profile, settings)

## API Endpoints (tRPC Router)

### Language Management
```typescript
// Get all supported languages
trpc.translationDb.getSupportedLanguages.query()

// Add new language
trpc.translationDb.addLanguage.mutate({
  languageCode: "fr",
  languageName: "French",
  nativeName: "Français",
  isDefault: false,
  isRTL: false,
  sortOrder: 4
})

// Update language settings
trpc.translationDb.updateLanguage.mutate({
  languageCode: "ar",
  isActive: true,
  sortOrder: 1
})
```

### Translation Management
```typescript
// Get all translations for a language
trpc.translationDb.getTranslations.query({
  languageCode: "ar"
})

// Get specific translation
trpc.translationDb.getTranslation.query({
  contentKey: "home.hero.title",
  languageCode: "ar"
})

// Create/update translation
trpc.translationDb.upsertTranslation.mutate({
  contentKey: "home.hero.title",
  languageCode: "ar",
  value: "تحويل الرؤية إلى قيمة",
  contentType: "text",
  isApproved: true
})

// Bulk import translations
trpc.translationDb.bulkImportTranslations.mutate({
  languageCode: "fr",
  data: { /* nested translation object */ },
  overwrite: true
})

// Delete translation
trpc.translationDb.deleteTranslation.mutate({
  contentKey: "home.hero.title",
  languageCode: "ar"
})
```

### Auto-Translation (Google Translate API)
```typescript
// Auto-translate all content to a language
trpc.translationDb.autoTranslateLanguage.mutate({
  sourceLanguageCode: "en",
  targetLanguageCode: "ar",
  apiKey: "YOUR_GOOGLE_TRANSLATE_API_KEY"
})

// Approve auto-translated content
trpc.translationDb.approveTranslation.mutate({
  contentKey: "home.hero.title",
  languageCode: "ar"
})

// Reject auto-translated content
trpc.translationDb.rejectTranslation.mutate({
  contentKey: "home.hero.title",
  languageCode: "ar"
})
```

### Statistics
```typescript
// Get statistics for all languages
trpc.translationDb.getStatistics.query()

// Get statistics for specific language
trpc.translationDb.getLanguageStatistics.query({
  languageCode: "ar"
})
```

## Admin Panel

### Translation Manager (`/admin/translations`)

The admin panel provides a comprehensive interface for managing translations:

#### 1. **Languages Tab**
- View all supported languages with completion percentage
- Add new languages with RTL support
- Enable/disable languages
- Set default language
- Delete unused languages

#### 2. **Translations Tab**
- Select target language
- View all translations for that language
- Enter Google Translate API key
- Click "Auto-Translate" to translate all content
- Edit individual translations
- Approve/reject auto-translations

#### 3. **Statistics Tab**
- View translation progress for each language
- See completion percentage
- Track approved vs. auto-translated keys
- Monitor translation quality

#### 4. **Settings Tab**
- Configure default language
- Manage system settings
- View translation system information

## How to Use

### 1. Add a New Language

1. Go to Admin Panel → Translations
2. Click "Add Language" button
3. Enter language code (e.g., "fr" for French)
4. Enter language name and native name
5. Check "Right-to-Left" if needed (for Arabic, Hebrew, etc.)
6. Click "Add Language"

### 2. Auto-Translate Content

1. Go to Admin Panel → Translations → Translations Tab
2. Select target language from dropdown
3. Paste your Google Translate API key
4. Click "Auto-Translate" button
5. Wait for translation to complete
6. Review translations in the table

### 3. Approve Translations

1. Go to Translations Tab
2. Select language
3. Review auto-translated content
4. Click "Approve" for each translation
5. Or manually edit and approve

### 4. Add New Content

When adding new content to the website:

1. Create the content in English first
2. Add translation keys to the database via:
   - Admin panel (manual entry)
   - API endpoint (programmatic)
   - Bulk import (JSON file)

3. Auto-translate to other languages
4. Review and approve translations

## Frontend Integration

### Loading Translations

The frontend uses a **hybrid backend** that:
1. Tries to load translations from the database via tRPC
2. Falls back to static JSON files if database is unavailable
3. Caches translations in localStorage

```typescript
// In React components
import { useTranslation } from 'react-i18next';

function MyComponent() {
  const { t } = useTranslation();
  
  return <h1>{t('home.hero.title')}</h1>;
}
```

### Language Switching

The language switcher in the header:
- Displays all active languages
- Shows native language names
- Switches language instantly
- Persists selection in localStorage
- Automatically applies RTL layout for Arabic

### RTL Support

For Arabic and other RTL languages:
- HTML `dir="rtl"` attribute is automatically applied
- Layout automatically flips
- Text direction is reversed
- Margins and padding are adjusted

## Google Translate API Integration

### Setup

1. Create a Google Cloud project
2. Enable Translation API
3. Create an API key
4. Go to Admin Panel → API Settings
5. Paste your API key
6. Click "Save API Key"

### How It Works

1. Admin selects target language
2. System fetches all English translations from database
3. For each translation:
   - Calls Google Translate API
   - Stores result in database as "auto-translated"
   - Marks as "not approved"
4. Admin reviews and approves translations
5. Approved translations are used on the website

### Limitations

- Free tier: 500,000 characters per month
- Paid tier: $15 per million characters
- Bulk translation may take time for large projects
- Always review auto-translations for accuracy

## Best Practices

### 1. Content Key Naming
Use dot-notation for hierarchical organization:
```
home.hero.title
home.hero.subtitle
products.page.heading
products.card.name
blog.post.title
```

### 2. Translation Context
Always provide context for translators:
```
"home.hero.title" → "Transform Vision Into Value"
Context: "Main headline on homepage hero section"
```

### 3. Approval Workflow
1. Auto-translate with Google API
2. Review all translations
3. Approve high-quality translations
4. Manually fix or reject low-quality ones
5. Publish approved translations

### 4. Language Maintenance
- Regularly check completion percentage
- Update translations when content changes
- Add new languages as needed
- Archive unused languages

## Scalability

### Unlimited Languages
Add any language without code changes:
- English, Arabic, German, French, Spanish, Chinese, Japanese, etc.
- RTL support for Arabic, Hebrew, Persian, Urdu
- Automatic language detection
- Per-language statistics

### Performance
- Translations cached in browser localStorage
- Database queries optimized with indexes
- Hybrid backend (database + JSON fallback)
- Lazy loading of language data

### Content Scale
- Supports 1000s of content keys
- Efficient batch operations
- Automatic statistics calculation
- Version control via revisions table

## Troubleshooting

### Translations Not Loading
1. Check browser console for errors
2. Verify database connection
3. Check if language is active in supported_languages
4. Verify translation records exist in database
5. Check localStorage for cached translations

### Auto-Translation Fails
1. Verify Google Translate API key is valid
2. Check API quota hasn't been exceeded
3. Ensure source language (English) has translations
4. Check network connectivity
5. Review error messages in admin panel

### RTL Layout Issues
1. Verify isRTL flag is set for language
2. Check CSS for hardcoded text direction
3. Ensure flexbox/grid layouts are flexible
4. Test with Arabic content
5. Check margin/padding for RTL adjustments

## Migration from Static JSON

The system includes a migration script that:
1. Reads existing translation JSON files
2. Flattens nested structures to dot-notation
3. Populates database with all translations
4. Creates language records
5. Calculates statistics

Run migration:
```bash
node scripts/seed-translations.mjs
```

## Future Enhancements

- [ ] Translation memory (TM) for consistency
- [ ] Translator role for non-admin users
- [ ] Translation workflow (draft → review → approved)
- [ ] Automatic language detection
- [ ] Translation API integrations (DeepL, AWS Translate)
- [ ] Glossary management for terminology
- [ ] Translation quality scoring
- [ ] A/B testing for translations
- [ ] Translation analytics and metrics

## Support

For issues or questions:
1. Check this documentation
2. Review admin panel error messages
3. Check browser console for errors
4. Verify database connectivity
5. Contact support with error details

