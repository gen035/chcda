// Creates the redesign content types: node contentful/model.mjs <env>
// A type that exists and differs, possibly edited in the web app, is only overwritten with --update.
import { isDeepStrictEqual } from 'node:util';
import { createClient, fail, isPublished, parseArguments, requireEnvironment } from './management.mjs';

const { environment, options } = parseArguments(
  'node contentful/model.mjs <environment> [--update] [--allow-master]',
  ['--update'],
);

const EMAIL = { regexp: { pattern: '^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$' }, message: 'Enter an email address.' };
const URL_PATTERN = { regexp: { pattern: '^https://\\S+$' }, message: 'Enter a full link starting with https://' };
const SLUG = {
  regexp: { pattern: '^[a-z0-9]+(-[a-z0-9]+)*$' },
  message: 'Use lowercase letters without accents, numbers and hyphens only.',
};

// "Required" still accepts an empty or all-space string, so text fields also need a visible character.
const NOT_BLANK = { regexp: { pattern: '\\S' }, message: 'This field cannot be blank.' };

// The widget decides the Contentful type.
const TYPE_BY_WIDGET = {
  singleLine: 'Symbol',
  urlEditor: 'Symbol',
  dropdown: 'Symbol',
  multipleLine: 'Text',
  markdown: 'Text',
  boolean: 'Boolean',
  numberEditor: 'Integer',
  tagEditor: 'Array',
  entryCardsEditor: 'Array',
};

const field = (id, name, widget, help, { localized = false, validations = [], ...extra } = {}) => {
  const type = TYPE_BY_WIDGET[widget];
  const isText = type === 'Symbol' || type === 'Text';
  const restricted = validations.some((validation) => validation.regexp || validation.in);
  return {
    definition: {
      id,
      name,
      type,
      localized,
      required: true,
      validations: isText && !restricted ? [...validations, NOT_BLANK] : validations,
      disabled: false,
      omitted: false,
      ...extra,
    },
    control: { fieldId: id, widgetNamespace: 'builtin', widgetId: widget, settings: { helpText: help } },
  };
};

const translated = (id, name, widget, help, extra) => field(id, name, widget, help, { ...extra, localized: true });

const FIGURE_HELP = 'The large text, for example "10 to 25%".';
// The large home size is stored twice: as text here and as a number in largeHomeArea.
const FIGURE_NOTES = { 2: ' If you change the home size here, also change "Homes: large home area (sq ft)".' };

const figure = (number) => [
  translated(`figure${number}Value`, `Figures: number ${number}`, 'singleLine', `${FIGURE_HELP}${FIGURE_NOTES[number] ?? ''}`),
  translated(`figure${number}Label`, `Figures: caption ${number}`, 'singleLine', 'The short line under the large text.'),
];

const AREA_HELP = 'Square feet, digits only, for example 1200. The drawing is scaled from this number.';
const AREA_NOTES = { large: ' If you change it, also change "Figures: number 2".' };

const home = (size, label) => [
  field(`${size}HomeName`, `Homes: ${label} home name`, 'singleLine', 'The unit type, for example "4½".'),
  field(`${size}HomeArea`, `Homes: ${label} home area (sq ft)`, 'numberEditor', `${AREA_HELP}${AREA_NOTES[size] ?? ''}`, {
    validations: [{ range: { min: 1 }, message: 'Enter a number of square feet above zero.' }],
  }),
];

// Sections of the home page editor. Fields are listed in the order they appear on the site.
const HOME_SECTIONS = [
  ['seo', 'SEO', [
    translated('seoTitle', 'SEO: page title', 'singleLine', 'Shown in the browser tab and in search results.'),
    translated('seoDescription', 'SEO: description', 'multipleLine', 'One or two sentences shown in search results. About 160 characters.'),
  ]],
  ['hero', 'Hero', [
    translated('heroHeading', 'Hero: heading', 'singleLine', 'The large title at the top of the home page.'),
    translated('heroIntro', 'Hero: introduction', 'multipleLine', 'The sentence under the large title.'),
  ]],
  ['figures', 'Figures', [1, 2, 3].flatMap(figure)],
  ['homes', 'Homes', [
    translated('homesHeading', 'Homes: heading', 'singleLine', 'Title of the section about the homes.'),
    translated('homesBody', 'Homes: text', 'markdown', 'Leave an empty line between paragraphs.'),
    ...home('large', 'large'),
    ...home('small', 'small'),
  ]],
  ['members', 'Members', [
    translated('membersHeading', 'Members: heading', 'singleLine', 'Title of the membership section.'),
    translated('membersLead', 'Members: opening sentence', 'multipleLine', 'The larger sentence under the title.'),
    translated('membersBody', 'Members: text', 'multipleLine', 'The paragraph after the opening sentence.'),
    translated('reasonsHeading', 'Members: reasons title', 'singleLine', 'Title above the list of reasons.'),
    translated('reasons', 'Members: reasons', 'tagEditor', 'One reason per item: type it and press Enter. Drag to reorder. Put **two asterisks** around words to make them bold.', {
      items: { type: 'Symbol', validations: [NOT_BLANK] },
      validations: [{ size: { min: 1 }, message: 'Add at least one reason.' }],
    }),
    translated('membersNote', 'Members: closing note', 'singleLine', 'The highlighted line after the reasons.'),
  ]],
  ['petition', 'Petition', [
    field('showPetition', 'Petition: show this section', 'boolean', 'Choose No to hide the petition and its menu link.', {
      defaultValue: { 'en-CA': true },
    }),
    translated('petitionHeading', 'Petition: heading', 'singleLine', 'Title of the petition section.'),
    translated('petitionBody', 'Petition: text', 'markdown', 'Leave an empty line between paragraphs. Start a line with "- " to make a list.'),
    translated('petitionButton', 'Petition: button text', 'singleLine', 'The words on the button.'),
    translated('petitionUrl', 'Petition: form link', 'urlEditor', 'The full link to the petition form, starting with https://', {
      validations: [URL_PATTERN],
    }),
  ]],
  ['faq', 'FAQ', [
    translated('faqHeading', 'FAQ: heading', 'singleLine', 'Title of the questions section.'),
    field('faqItems', 'FAQ: questions', 'entryCardsEditor', 'The questions, in the order they appear. Drag to reorder.', {
      items: { type: 'Link', linkType: 'Entry', validations: [{ linkContentType: ['faqItem'] }] },
      validations: [{ size: { min: 1 }, message: 'Add at least one question.' }],
    }),
  ]],
  ['contact', 'Contact', [
    translated('contactHeading', 'Contact: heading', 'singleLine', 'Title of the contact section.'),
    translated('contactIntro', 'Contact: introduction', 'multipleLine', 'The sentence before the email address.'),
  ]],
];

const CONTENT_TYPES = [
  {
    id: 'faqItem',
    name: 'FAQ question',
    description: 'One question and its answer. Add it to the home page to show it.',
    displayField: 'question',
    fields: [
      translated('question', 'Question', 'singleLine', 'The question visitors click on.'),
      translated('answer', 'Answer', 'markdown', 'Leave an empty line between paragraphs. Start a line with "- " to make a list.'),
      field('openByDefault', 'Open when the page loads', 'boolean', 'Choose Yes to show the answer without a click.', {
        defaultValue: { 'en-CA': false },
      }),
    ],
  },
  {
    id: 'homePage',
    name: 'Home page',
    description: 'Everything shown on the home page. There should be only one.',
    displayField: 'seoTitle',
    fields: HOME_SECTIONS.flatMap(([, , fields]) => fields),
    // Contentful requires top level groups to be tabs, so the sections sit inside a single tab.
    editorLayout: [
      {
        groupId: 'page',
        name: 'Page',
        items: HOME_SECTIONS.map(([groupId, name, fields]) => ({
          groupId,
          name,
          items: fields.map(({ definition }) => ({ fieldId: definition.id })),
        })),
      },
    ],
    groupControls: [
      { groupId: 'page', widgetNamespace: 'builtin', widgetId: 'topLevelTab' },
      ...HOME_SECTIONS.map(([groupId]) => ({ groupId, widgetNamespace: 'builtin', widgetId: 'fieldset' })),
    ],
  },
  {
    id: 'legalPage',
    name: 'Policy page',
    description: 'The privacy policy or the cookie policy.',
    displayField: 'title',
    fields: [
      field('kind', 'Kind of page', 'dropdown', 'Which policy this is. There is one page of each kind.', {
        validations: [{ in: ['privacy', 'cookies'] }, { unique: true }],
      }),
      translated('title', 'Title', 'singleLine', 'The title at the top of the page.'),
      translated('slug', 'Web address ending', 'singleLine', 'The last part of the page address, for example privacy-policy. Changing it breaks existing links, and the developer must then redeploy the site.', {
        validations: [{ unique: true }, SLUG],
      }),
      translated('seoDescription', 'SEO: description', 'multipleLine', 'One or two sentences shown in search results.'),
      translated('body', 'Text', 'markdown', 'The full policy. Start section titles with "## ".'),
    ],
  },
  {
    id: 'siteSettings',
    name: 'Site settings',
    description: 'Contact details and links used across the site. There should be only one.',
    displayField: 'legalName',
    fields: [
      field('email', 'Contact email', 'singleLine', 'Shown to visitors.', { validations: [EMAIL] }),
      field('facebookUrl', 'Facebook page link', 'urlEditor', 'The full link, starting with https://', {
        validations: [URL_PATTERN],
      }),
      translated('applyUrl', 'Application form link', 'urlEditor', 'The full link, starting with https://. Each language has its own form.', {
        validations: [URL_PATTERN],
      }),
      translated('legalName', 'Legal name', 'singleLine', 'The full legal name of the cooperative.'),
    ],
  },
];

const client = createClient();
await requireEnvironment(client, environment, options);
const base = `/environments/${environment}/content_types`;
const version = (resource) => ({ 'X-Contentful-Version': String(resource.sys.version) });

const pick = (object, keys) => Object.fromEntries(keys.map((key) => [key, object?.[key]]));
const TYPE_KEYS = ['name', 'description', 'displayField', 'fields'];

const types = CONTENT_TYPES.map(({ id, fields, editorLayout, groupControls, ...type }) => ({
  id,
  path: `${base}/${id}`,
  wanted: { ...type, fields: fields.map(({ definition }) => definition) },
  layout: {
    controls: fields.map(({ control }) => control),
    ...(editorLayout && { editorLayout, groupControls }),
  },
}));
const typeDiffers = (current, wanted) => !isDeepStrictEqual(pick(current, TYPE_KEYS), pick(wanted, TYPE_KEYS));
const editorDiffers = (editor, layout) => !isDeepStrictEqual(pick(editor, Object.keys(layout)), layout);

// Compare everything before writing anything, so a refusal leaves Contentful untouched.
if (!options.has('--update')) {
  const differing = [];
  for (const { id, path, wanted, layout } of types) {
    const current = await client.request('GET', path);
    if (!current) continue;
    // A type that was never published may have no editor settings yet, so there is nothing to overwrite.
    const editor = await client.request('GET', `${path}/editor_interface`);
    if (typeDiffers(current, wanted) || (editor && editorDiffers(editor, layout))) differing.push(id);
  }
  if (differing.length) {
    fail(
      `These content types exist in "${environment}" and differ from this script:\n- ${differing.join('\n- ')}\n` +
        'Nothing was written. Run again with --update to overwrite them.',
    );
  }
}

for (const { id, path, wanted, layout } of types) {
  let current = await client.request('GET', path);
  if (!current || typeDiffers(current, wanted)) {
    current = await client.request('PUT', path, { body: wanted, headers: current ? version(current) : {} });
    console.log(`${id}: content type saved`);
  }
  if (!isPublished(current)) {
    await client.request('PUT', `${path}/published`, { headers: version(current) });
    console.log(`${id}: content type published`);
  }

  const editor = await client.request('GET', `${path}/editor_interface`);
  if (editorDiffers(editor, layout)) {
    const { sys, ...kept } = editor;
    await client.request('PUT', `${path}/editor_interface`, { body: { ...kept, ...layout }, headers: version(editor) });
    console.log(`${id}: editor settings saved`);
  }
}

console.log(`Content model is up to date in "${environment}". Writes: ${client.writes}`);
