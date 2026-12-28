// Checks that both message files have the same keys, none of them empty: node messages/check.mjs
import { readFileSync } from 'node:fs';

const leaves = (object, prefix = '') =>
  Object.entries(object).flatMap(([key, value]) =>
    typeof value === 'object' && value !== null ? leaves(value, `${prefix}${key}.`) : [[`${prefix}${key}`, value]],
  );

const read = (file) => new Map(leaves(JSON.parse(readFileSync(new URL(file, import.meta.url), 'utf8'))));

const files = { 'fr.json': read('./fr.json'), 'en.json': read('./en.json') };
const keys = new Set(Object.values(files).flatMap((messages) => [...messages.keys()]));

const errors = [];
for (const [name, messages] of Object.entries(files)) {
  for (const key of keys) {
    if (!String(messages.get(key) ?? '').trim()) errors.push(`messages/${name}: "${key}" is missing or empty`);
  }
}

if (errors.length) {
  console.error(`Message check failed:\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log('Message check passed.');
