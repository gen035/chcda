// Checks the seed content and the message files: node contentful/check-content.mjs
import { readFileSync } from 'node:fs';

const LOCALES = ['en-CA', 'fr-CA'];

// Field ids per content type, from the content model.
const TYPES = {
  homePage: {
    translated: [
      'seoTitle', 'seoDescription', 'heroHeading', 'heroIntro',
      'figure1Value', 'figure1Label', 'figure2Value', 'figure2Label', 'figure3Value', 'figure3Label',
      'homesHeading', 'homesBody', 'membersHeading', 'membersLead', 'membersBody',
      'reasonsHeading', 'reasons', 'membersNote',
      'petitionHeading', 'petitionBody', 'petitionButton', 'petitionUrl',
      'faqHeading', 'contactHeading', 'contactIntro',
    ],
    plain: ['largeHomeName', 'largeHomeArea', 'smallHomeName', 'smallHomeArea', 'showPetition', 'faqItems'],
  },
  faqItems: { translated: ['question', 'answer'], plain: ['openByDefault'] },
  legalPages: { translated: ['title', 'slug', 'seoDescription', 'body'], plain: ['kind'] },
  siteSettings: { translated: ['applyUrl', 'legalName'], plain: ['email', 'facebookUrl'] },
};

const errors = [];
const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));

const isEmpty = (value) => {
  if (value === undefined || value === null) return true;
  if (typeof value === 'string') return value.trim() === '';
  if (Array.isArray(value)) return value.length === 0 || value.some(isEmpty);
  return false;
};

const content = {};
for (const [name, { translated, plain }] of Object.entries(TYPES)) {
  content[name] = read(`./content/${name}.json`);
  for (const entry of content[name]) {
    const where = `${name}.json, entry "${entry.id}"`;
    for (const field of ['id', ...plain]) {
      if (isEmpty(entry[field])) errors.push(`${where}: field "${field}" is missing or empty`);
    }
    for (const field of translated) {
      for (const locale of LOCALES) {
        if (isEmpty(entry[field]?.[locale])) errors.push(`${where}: field "${field}" is missing or empty in ${locale}`);
      }
    }
    for (const field of Object.keys(entry)) {
      if (field !== 'id' && !translated.includes(field) && !plain.includes(field)) {
        errors.push(`${where}: unknown field "${field}"`);
      }
    }
  }
}

const faqIds = new Set(content.faqItems.map((item) => item.id));
for (const page of content.homePage) {
  for (const id of page.faqItems ?? []) {
    if (!faqIds.has(id)) errors.push(`homePage.json: faqItems refers to "${id}", which is not in faqItems.json`);
  }
}

const leafKeys = (object, prefix = '') =>
  Object.entries(object).flatMap(([key, value]) =>
    typeof value === 'object' && value !== null ? leafKeys(value, `${prefix}${key}.`) : [`${prefix}${key}`],
  );

const fr = new Set(leafKeys(read('../messages/fr.json')));
const en = new Set(leafKeys(read('../messages/en.json')));
for (const key of fr) if (!en.has(key)) errors.push(`messages/en.json: missing key "${key}"`);
for (const key of en) if (!fr.has(key)) errors.push(`messages/fr.json: missing key "${key}"`);

if (errors.length) {
  console.error(`Content check failed:\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log('Content check passed.');
