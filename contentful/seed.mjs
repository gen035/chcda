// Creates and publishes the seed entries: node contentful/seed.mjs <env>
//
// seed-state.<env>.json records the version of each entry as the script left it. An entry whose
// version has moved since then was changed in Contentful and is only overwritten with --force.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { createClient, fail, isPublished, parseArguments, requireEnvironment } from './management.mjs';

const { environment, options } = parseArguments(
  'node contentful/seed.mjs <environment> [--force] [--allow-master]',
  ['--force'],
);

try {
  execFileSync(process.execPath, [fileURLToPath(new URL('./check-content.mjs', import.meta.url))], { stdio: 'inherit' });
} catch {
  process.exit(1);
}

const DEFAULT_LOCALE = 'en-CA';
// In publishing order: the home page links to the FAQ items.
const FILES = [
  ['faqItem', 'faqItems'],
  ['legalPage', 'legalPages'],
  ['siteSettings', 'siteSettings'],
  ['homePage', 'homePage'],
];
const TRANSLATED = (value) => typeof value === 'object' && !Array.isArray(value);

const link = (id) => ({ sys: { type: 'Link', linkType: 'Entry', id } });
const read = (url) => JSON.parse(readFileSync(url, 'utf8'));

const entries = FILES.flatMap(([contentType, file]) =>
  read(new URL(`./content/${file}.json`, import.meta.url)).map(({ id, ...values }) => ({
    id,
    contentType,
    fields: Object.fromEntries(
      Object.entries(values).map(([name, value]) => {
        if (name === 'faqItems') return [name, { [DEFAULT_LOCALE]: value.map(link) }];
        return [name, TRANSLATED(value) ? value : { [DEFAULT_LOCALE]: value }];
      }),
    ),
  })),
);

const stateFile = new URL(`./seed-state.${environment}.json`, import.meta.url);
let state = {};
try {
  state = read(stateFile);
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}
const record = (entry) => {
  if (state[entry.sys.id] === entry.sys.version) return;
  state[entry.sys.id] = entry.sys.version;
  writeFileSync(stateFile, `${JSON.stringify(state, null, 2)}\n`);
};

const client = createClient();
await requireEnvironment(client, environment, options);
const base = `/environments/${environment}/entries`;

// Read everything before writing anything, so a conflict leaves Contentful untouched.
const changes = [];
const conflicts = [];
for (const entry of entries) {
  const current = await client.request('GET', `${base}/${entry.id}`);
  if (current && current.sys.contentType.sys.id !== entry.contentType) {
    fail(`Entry "${entry.id}" exists with another content type. Nothing was written.`);
  }
  const same = current !== null && isDeepStrictEqual(current.fields, entry.fields);
  if (same && isPublished(current)) {
    record(current);
    continue;
  }
  if (current && current.sys.version !== state[entry.id]) conflicts.push(entry.id);
  changes.push({ ...entry, current, same });
}

if (conflicts.length && !options.has('--force')) {
  fail(
    `These entries differ from the seed files and were changed in Contentful since the last seed:\n- ${conflicts.join('\n- ')}\n` +
      'Nothing was written. Copy the changes into contentful/content, or run again with --force to overwrite them.',
  );
}

for (const { id, contentType, fields, current, same } of changes) {
  const path = `${base}/${id}`;
  let saved = current;
  if (!same) {
    saved = await client.request('PUT', path, {
      body: { fields },
      headers: current
        ? { 'X-Contentful-Version': String(current.sys.version) }
        : { 'X-Contentful-Content-Type': contentType },
    });
    record(saved);
  }
  record(await client.request('PUT', `${path}/published`, { headers: { 'X-Contentful-Version': String(saved.sys.version) } }));
  console.log(`${id}: ${current ? 'updated' : 'created'} and published`);
}

console.log(`Seed is up to date in "${environment}". Writes: ${client.writes}`);
