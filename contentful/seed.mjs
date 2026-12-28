// Creates and publishes the seed entries: node contentful/seed.mjs <env>
//
// seed-state.<env>.json records the version of each entry as the script left it. An entry whose
// version has moved since then, or that is gone, was changed in Contentful. It is only overwritten
// or recreated when named in --force=<id>[,<id>].
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { createClient, fail, isPublished, parseArguments, requireEnvironment } from './management.mjs';

const { environment, options } = parseArguments(
  'node contentful/seed.mjs <environment> [--force=<id>[,<id>]] [--allow-master]',
  ['--force='],
);

try {
  execFileSync(process.execPath, [fileURLToPath(new URL('./check-content.mjs', import.meta.url))], { stdio: 'inherit' });
} catch {
  process.exit(1);
}

const DEFAULT_LOCALE = 'en-CA';
// In publishing order: linked entries come before the entries that link to them.
const FILES = [
  ['linkButton', 'linkButtons'],
  ['faqItem', 'faqItems'],
  ['heroSection', 'heroSection'],
  ['figuresSection', 'figuresSection'],
  ['homesSection', 'homesSection'],
  ['membersSection', 'membersSection'],
  ['petitionSection', 'petitionSection'],
  ['faqSection', 'faqSection'],
  ['contactSection', 'contactSection'],
  ['legalPage', 'legalPages'],
  ['siteSettings', 'siteSettings'],
  ['homePage', 'homePage'],
];

const link = ({ entry }) => ({ sys: { type: 'Link', linkType: 'Entry', id: entry } });

/** In the seed files a link is `{ "entry": id }`, and other objects hold one value per locale. */
const toField = (value) => {
  if (Array.isArray(value)) return { [DEFAULT_LOCALE]: value.map(link) };
  if (typeof value !== 'object') return { [DEFAULT_LOCALE]: value };
  return value.entry ? { [DEFAULT_LOCALE]: link(value) } : value;
};

const read = (url) => JSON.parse(readFileSync(url, 'utf8'));

const entries = FILES.flatMap(([contentType, file]) =>
  read(new URL(`./content/${file}.json`, import.meta.url)).map(({ id, ...values }) => ({
    id,
    contentType,
    fields: Object.fromEntries(Object.entries(values).map(([name, value]) => [name, toField(value)])),
  })),
);

const forced = new Set(options.get('--force')?.split(','));
const unknown = [...forced].filter((id) => !entries.some((entry) => entry.id === id));
if (unknown.length) fail(`--force names entries that are not in the seed files: ${unknown.join(', ')}`);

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
  // Equal to the seed and never recorded: an earlier run wrote it but did not get to publish it.
  const unfinished = same && state[entry.id] === undefined;
  const deleted = !current && state[entry.id] !== undefined;
  const edited = current && !unfinished && current.sys.version !== state[entry.id];
  if ((deleted || edited) && !forced.has(entry.id)) {
    conflicts.push(`${entry.id}: ${deleted ? 'deleted in Contentful' : 'changed in Contentful'}`);
  }
  changes.push({ ...entry, current, same, unfinished });
}

if (conflicts.length) {
  fail(
    `These entries were changed or deleted in Contentful since the last seed:\n- ${conflicts.join('\n- ')}\n` +
      'Nothing was written. Copy the changes into contentful/content, or run again with --force=<id>[,<id>] ' +
      'to overwrite or recreate the entries you name.',
  );
}

for (const { id, contentType, fields, current, same, unfinished } of changes) {
  if (unfinished) console.log(`${id}: identical but unpublished`);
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
  console.log(`${id}: ${same ? 'published' : `${current ? 'updated' : 'created'} and published`}`);
}

console.log(`Seed is up to date in "${environment}". Writes: ${client.writes}`);
