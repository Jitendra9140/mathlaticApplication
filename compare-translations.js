const fs = require('fs');
const path = require('path');

// Read all translation files
const en = JSON.parse(fs.readFileSync('src/utils/localization/translations/en.json', 'utf8'));
const hi = JSON.parse(fs.readFileSync('src/utils/localization/translations/hi.json', 'utf8'));
const es = JSON.parse(fs.readFileSync('src/utils/localization/translations/es.json', 'utf8'));
const zh = JSON.parse(fs.readFileSync('src/utils/localization/translations/zh.json', 'utf8'));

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

// Get all keys from each file
const enKeys = getAllKeys(en);
const hiKeys = getAllKeys(hi);
const esKeys = getAllKeys(es);
const zhKeys = getAllKeys(zh);

// Find missing keys
const missingInHi = enKeys.filter(k => !hiKeys.includes(k));
const missingInEs = enKeys.filter(k => !esKeys.includes(k));
const missingInZh = enKeys.filter(k => !zhKeys.includes(k));

// Create report
let report = '';
report += '='.repeat(60) + '\n';
report += 'TRANSLATION KEYS COMPARISON REPORT\n';
report += '='.repeat(60) + '\n\n';
report += '📊 STATISTICS:\n';
report += `  en.json: ${enKeys.length} keys\n`;
report += `  hi.json: ${hiKeys.length} keys (${hiKeys.length - enKeys.length >= 0 ? '+' : ''}${hiKeys.length - enKeys.length})\n`;
report += `  es.json: ${esKeys.length} keys (${esKeys.length - enKeys.length >= 0 ? '+' : ''}${esKeys.length - enKeys.length})\n`;
report += `  zh.json: ${zhKeys.length} keys (${zhKeys.length - enKeys.length >= 0 ? '+' : ''}${zhKeys.length - enKeys.length})\n\n`;

report += '🔍 MISSING KEYS:\n';
report += `  hi.json: ${missingInHi.length} missing\n`;
report += `  es.json: ${missingInEs.length} missing\n`;
report += `  zh.json: ${missingInZh.length} missing\n`;

if (missingInHi.length > 0) {
  report += '\n' + '='.repeat(60) + '\n';
  report += `❌ MISSING IN hi.json (${missingInHi.length} keys):\n`;
  report += '='.repeat(60) + '\n';
  missingInHi.forEach((k, i) => report += `${i + 1}. ${k}\n`);
}

if (missingInEs.length > 0) {
  report += '\n' + '='.repeat(60) + '\n';
  report += `❌ MISSING IN es.json (${missingInEs.length} keys):\n`;
  report += '='.repeat(60) + '\n';
  missingInEs.forEach((k, i) => report += `${i + 1}. ${k}\n`);
}

if (missingInZh.length > 0) {
  report += '\n' + '='.repeat(60) + '\n';
  report += `❌ MISSING IN zh.json (${missingInZh.length} keys):\n`;
  report += '='.repeat(60) + '\n';
  missingInZh.forEach((k, i) => report += `${i + 1}. ${k}\n`);
}

if (missingInHi.length === 0 && missingInEs.length === 0 && missingInZh.length === 0) {
  report += '\n✅ All translation files are synchronized!\n';
} else {
  report += '\n⚠️  Translation files need synchronization.\n';
}

report += '\n' + '='.repeat(60) + '\n';

// Write report to file
fs.writeFileSync('translation-comparison-report.txt', report);

// Also output to console
console.log(report);
console.log('\n📄 Report saved to: translation-comparison-report.txt');
