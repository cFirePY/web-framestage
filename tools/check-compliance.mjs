import fs from 'node:fs';
import path from 'node:path';

const FORBIDDEN = [
  'unsolicited',
  'messages',
  'marketing',
  'outreach',
  'leads',
  'bulk',
  'follows',
  'crm',
  'agency',
  'affiliate',
  'scraping',
];

const TARGET_FILES = [
  'index.html',
  'src/i18n/copy.ts',
  'src/components/LegalPages.tsx',
  'src/components/PricingView.tsx',
  'src/components/StudioWorkspace.tsx',
  'src/config/store.ts',
];

let failed = false;

for (const rel of TARGET_FILES) {
  const full = path.resolve(process.cwd(), rel);
  if (!fs.existsSync(full)) continue;
  const content = fs.readFileSync(full, 'utf8');
  const lines = content.split('\n');
  lines.forEach((line, idx) => {
    for (const word of FORBIDDEN) {
      const re = new RegExp(`\\b${word}\\b`, 'i');
      if (re.test(line)) {
        console.error(`[COMPLIANCE FAIL] ${rel}:${idx + 1} contains forbidden term "${word}"`);
        failed = true;
      }
    }
  });
}

if (failed) {
  process.exit(1);
} else {
  console.log('[COMPLIANCE OK] Zero forbidden Dodo Payments terms found across public copy.');
}
