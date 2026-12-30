// Smoke test manual live analysis
// Jalankan: node scripts/smoke-live.mjs
// Test tanpa API key (fallback demo)

import { DeepSeekProvider } from '../POINTAR/src/lib/ai/deepseek-provider.js';

const provider = new DeepSeekProvider(); // tanpa API key = fallback

async function test() {
  console.log('=== Smoke Test: Analysis without API key ===\n');

  // Test prose
  const proseResult = await provider.analyze({
    document: 'Contoh teks prose untuk diuji pemahaman reading comprehension.',
    level: 'prose',
    contentHash: 'test-hash-1',
    sampleId: 'basis-data',
  });
  console.log('Prose result:', JSON.stringify(proseResult, null, 2));

  // Test code
  const codeResult = await provider.analyze({
    document: 'function login() { return true; }',
    level: 'code',
    contentHash: 'test-hash-2',
    sampleId: 'kode-login',
  });
  console.log('Code result:', JSON.stringify(codeResult, null, 2));

  console.log('\n=== Smoke test selesai ===');
}

test().catch(e => console.error('Error:', e.message));