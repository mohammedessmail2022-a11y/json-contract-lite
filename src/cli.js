#!/usr/bin/env node
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

function kind(value) {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  return typeof value;
}
export function compareShape(sample, data, path = '$') {
  const issues = [];
  const expected = kind(sample), actual = kind(data);
  if (expected !== actual) return [{ path, expected, actual, issue: 'type' }];
  if (expected === 'object') {
    for (const key of Object.keys(sample).sort()) {
      const child = `${path}.${key}`;
      if (!Object.hasOwn(data, key)) issues.push({ path: child, expected: kind(sample[key]), actual: 'missing', issue: 'missing' });
      else issues.push(...compareShape(sample[key], data[key], child));
    }
  } else if (expected === 'array' && sample.length && data.length) {
    issues.push(...compareShape(sample[0], data[0], `${path}[0]`));
  }
  return issues;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
const [sampleFile, dataFile, ...args] = process.argv.slice(2);
if (args.includes('--help') || !sampleFile || !dataFile) { console.log('Usage: json-contract <sample.json> <data.json>'); process.exit(sampleFile && dataFile ? 0 : 2); }
try {
  const [sampleText, dataText] = await Promise.all([readFile(sampleFile, 'utf8'), readFile(dataFile, 'utf8')]);
  const issues = compareShape(JSON.parse(sampleText), JSON.parse(dataText));
  if (!issues.length) { console.log('JSON structure matches the sample.'); process.exit(0); }
  for (const issue of issues) console.log(`${issue.path}: ${issue.issue} (expected ${issue.expected}, got ${issue.actual})`);
  process.exit(1);
} catch (error) { console.error(error instanceof SyntaxError ? `Invalid JSON: ${error.message}` : error.message); process.exit(2); }

}
