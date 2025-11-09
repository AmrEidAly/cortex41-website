import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mysql from 'mysql2/promise';
import { URL } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.join(__dirname, '..');
const LOCALES_DIR = path.join(PROJECT_ROOT, 'client/public/locales');
const SITE_ID = 'cortex41';

/**
 * Parse DATABASE_URL into connection config
 */
function parseDatabaseUrl(databaseUrl) {
  const url = new URL(databaseUrl);
  
  // Extract SSL configuration if present
  let ssl = false;
  if (url.searchParams.has('ssl')) {
    try {
      ssl = JSON.parse(url.searchParams.get('ssl'));
    } catch {
      ssl = true;
    }
  }

  return {
    host: url.hostname,
    port: url.port ? parseInt(url.port) : 3306,
    user: url.username,
    password: url.password,
    database: url.pathname.slice(1),
    ssl: ssl,
    waitForConnections: true,
    connectionLimit: 1,
    queueLimit: 0,
  };
}

// Language configuration
const LANGUAGES = {
  en: { name: 'English', native: 'English', rtl: false, default: true },
  ar: { name: 'Arabic', native: 'العربية', rtl: true, default: false },
  sq: { name: 'Albanian', native: 'Shqip', rtl: false, default: false },
  de: { name: 'German', native: 'Deutsch', rtl: false, default: false },
};

/**
 * Flatten nested translation object to dot-notation
 */
function flattenTranslations(obj, prefix = '') {
  const result = {};

  for (const [key, value] of Object.entries(obj)) {
    const newKey = prefix ? `${prefix}.${key}` : key;

    if (value === null || value === undefined) {
      continue;
    } else if (typeof value === 'string') {
      result[newKey] = value;
    } else if (typeof value === 'object' && !Array.isArray(value)) {
      Object.assign(result, flattenTranslations(value, newKey));
    }
  }

  return result;
}

/**
 * Load translation file
 */
function loadTranslationFile(languageCode) {
  const filePath = path.join(LOCALES_DIR, languageCode, 'translation.json');
  
  if (!fs.existsSync(filePath)) {
    console.warn(`Translation file not found: ${filePath}`);
    return {};
  }

  const content = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(content);
}

/**
 * Seed translations into database
 */
async function seedTranslations() {
  let connection;

  try {
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) {
      throw new Error('DATABASE_URL environment variable not set');
    }

    const dbConfig = parseDatabaseUrl(databaseUrl);
    
    console.log('🔄 Connecting to database...');
    console.log(`   Host: ${dbConfig.host}:${dbConfig.port}`);
    console.log(`   Database: ${dbConfig.database}`);
    
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connected to database');

    // 1. Clear existing data
    console.log('\n🗑️  Clearing existing translation data...');
    await connection.execute('DELETE FROM translation_stats WHERE siteId = ?', [SITE_ID]);
    await connection.execute('DELETE FROM supported_languages WHERE siteId = ?', [SITE_ID]);
    await connection.execute('DELETE FROM translations WHERE siteId = ?', [SITE_ID]);
    console.log('✅ Cleared existing data');

    // 2. Insert supported languages
    console.log('\n📚 Inserting supported languages...');
    let sortOrder = 0;
    for (const [code, langInfo] of Object.entries(LANGUAGES)) {
      await connection.execute(
        `INSERT INTO supported_languages 
         (siteId, languageCode, languageName, nativeName, isDefault, isRTL, isActive, sortOrder) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [SITE_ID, code, langInfo.name, langInfo.native, langInfo.default, langInfo.rtl, true, sortOrder]
      );
      sortOrder++;
    }
    console.log(`✅ Inserted ${Object.keys(LANGUAGES).length} languages`);

    // 3. Load and insert translations
    console.log('\n📝 Loading and inserting translations...');
    const allKeys = new Set();
    let totalInserted = 0;

    for (const [languageCode, langInfo] of Object.entries(LANGUAGES)) {
      console.log(`  Processing ${langInfo.native}...`);

      const translationData = loadTranslationFile(languageCode);
      const flatTranslations = flattenTranslations(translationData);

      // Track all keys
      for (const key of Object.keys(flatTranslations)) {
        allKeys.add(key);
      }

      // Insert translations
      for (const [contentKey, value] of Object.entries(flatTranslations)) {
        if (typeof value !== 'string') continue;

        const isApproved = languageCode === 'en'; // Only approve English as source

        await connection.execute(
          `INSERT INTO translations 
           (siteId, contentKey, contentType, languageCode, value, originalValue, isAutoTranslated, isApproved) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            SITE_ID,
            contentKey,
            'text',
            languageCode,
            value,
            languageCode === 'en' ? value : null,
            false,
            isApproved,
          ]
        );

        totalInserted++;
      }

      console.log(`    ✅ Inserted ${Object.keys(flatTranslations).length} translations for ${langInfo.native}`);
    }

    console.log(`✅ Total translations inserted: ${totalInserted}`);

    // 4. Calculate and insert statistics
    console.log('\n📊 Calculating translation statistics...');
    for (const [languageCode] of Object.entries(LANGUAGES)) {
      const [rows] = await connection.execute(
        `SELECT COUNT(DISTINCT contentKey) as totalKeys, 
                COUNT(*) as translatedKeys,
                SUM(CASE WHEN isApproved = 1 THEN 1 ELSE 0 END) as approvedKeys,
                SUM(CASE WHEN isAutoTranslated = 1 THEN 1 ELSE 0 END) as autoTranslatedKeys
         FROM translations 
         WHERE siteId = ? AND languageCode = ?`,
        [SITE_ID, languageCode]
      );

      const stat = rows[0];
      const completionPercentage = stat.totalKeys > 0 
        ? Math.round((stat.approvedKeys / stat.totalKeys) * 100)
        : 0;

      await connection.execute(
        `INSERT INTO translation_stats 
         (siteId, languageCode, totalKeys, translatedKeys, approvedKeys, autoTranslatedKeys, completionPercentage) 
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          SITE_ID,
          languageCode,
          stat.totalKeys,
          stat.translatedKeys,
          stat.approvedKeys,
          stat.autoTranslatedKeys,
          completionPercentage,
        ]
      );

      console.log(`  ${languageCode}: ${stat.approvedKeys}/${stat.totalKeys} approved (${completionPercentage}%)`);
    }

    console.log('\n✅ Translation statistics calculated and inserted');

    console.log('\n🎉 Seeding completed successfully!');
    console.log(`   - Total unique keys: ${allKeys.size}`);
    console.log(`   - Total translations: ${totalInserted}`);
    console.log(`   - Languages: ${Object.keys(LANGUAGES).length}`);

  } catch (error) {
    console.error('❌ Error during seeding:', error.message);
    if (error.stack) {
      console.error(error.stack);
    }
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// Run the seeding
seedTranslations();

