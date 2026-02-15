const fs = require('fs');

// Read all translation files
const en = JSON.parse(fs.readFileSync('src/utils/localization/translations/en.json', 'utf8'));
const hi = JSON.parse(fs.readFileSync('src/utils/localization/translations/hi.json', 'utf8'));
const es = JSON.parse(fs.readFileSync('src/utils/localization/translations/es.json', 'utf8'));
const zh = JSON.parse(fs.readFileSync('src/utils/localization/translations/zh.json', 'utf8'));

// Function to get value from nested object using dot notation
function getNestedValue(obj, path) {
  return path.split('.').reduce((current, key) => current?.[key], obj);
}

// Function to set value in nested object using dot notation
function setNestedValue(obj, path, value) {
  const keys = path.split('.');
  const lastKey = keys.pop();
  const target = keys.reduce((current, key) => {
    if (!current[key]) current[key] = {};
    return current[key];
  }, obj);
  target[lastKey] = value;
}

// Function to get all keys from nested object
function getAllKeys(obj, prefix = '') {
  let keys = [];
  for (let key in obj) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (typeof obj[key] === 'object' && obj[key] !== null && !Array.isArray(obj[key])) {
      keys = keys.concat(getAllKeys(obj[key], fullKey));
    } else {
      keys.push(fullKey);
    }
  }
  return keys;
}

// Get all keys from en.json
const enKeys = getAllKeys(en);

// Function to sync missing keys
function syncMissingKeys(targetObj, targetName) {
  const targetKeys = getAllKeys(targetObj);
  const missingKeys = enKeys.filter(k => !targetKeys.includes(k));
  
  console.log(`\n📝 Syncing ${targetName}...`);
  console.log(`   Missing keys: ${missingKeys.length}`);
  
  let addedCount = 0;
  missingKeys.forEach(key => {
    const enValue = getNestedValue(en, key);
    setNestedValue(targetObj, key, enValue);
    addedCount++;
  });
  
  console.log(`   ✅ Added: ${addedCount} keys`);
  return targetObj;
}

// Sync all files
console.log('🔄 Starting translation synchronization...');
console.log('=' .repeat(60));

const hiSynced = syncMissingKeys(hi, 'hi.json');
const esSynced = syncMissingKeys(es, 'es.json');
const zhSynced = syncMissingKeys(zh, 'zh.json');

// Write updated files
fs.writeFileSync(
  'src/utils/localization/translations/hi.json',
  JSON.stringify(hiSynced, null, 2),
  'utf8'
);

fs.writeFileSync(
  'src/utils/localization/translations/es.json',
  JSON.stringify(esSynced, null, 2),
  'utf8'
);

fs.writeFileSync(
  'src/utils/localization/translations/zh.json',
  JSON.stringify(zhSynced, null, 2),
  'utf8'
);

console.log('\n' + '='.repeat(60));
console.log('✅ Synchronization complete!');
console.log('\n📊 Final Statistics:');
console.log(`   hi.json: ${getAllKeys(hiSynced).length} keys`);
console.log(`   es.json: ${getAllKeys(esSynced).length} keys`);
console.log(`   zh.json: ${getAllKeys(zhSynced).length} keys`);
console.log(`   en.json: ${enKeys.length} keys (base)`);
console.log('\n⚠️  Note: Missing keys have been filled with English values.');
console.log('   Please update with proper translations for each language.');
console.log('=' .repeat(60));
