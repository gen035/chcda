// Creates the redesign content types: node contentful/model.mjs <env>
// A type that exists and differs, possibly edited in the web app, is only overwritten with --update.
// Fields that are no longer listed here are only deleted, with what entries hold in them, with
// --delete-fields as well.
import { isDeepStrictEqual } from 'node:util';
import { createClient, fail, isPublished, parseArguments, requireEnvironment } from './management.mjs';

const { environment, options } = parseArguments(
  'node contentful/model.mjs <environment> [--update [--delete-fields]] [--allow-master]',
  ['--update', '--delete-fields'],
);

const EMAIL = { regexp: { pattern: '^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$' }, message: 'Enter an email address.' };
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
  entryCardEditor: 'Link',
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
// The large home size is stored twice: as text here and as a number in homesSection.largeHomeArea.
const FIGURE_NOTES = { 2: ' If you change the home size here, also change "Large home area" in the homes section.' };

const figure = (number) => [
  translated(`value${number}`, `Number ${number}`, 'singleLine', `${FIGURE_HELP}${FIGURE_NOTES[number] ?? ''}`),
  translated(`label${number}`, `Caption ${number}`, 'singleLine', 'The short line under the large text.'),
];

const AREA_HELP = 'Square feet, digits only, for example 1200. The drawing is scaled from this number.';
const AREA_NOTES = { large: ' If you change it, also change "Number 2" in the figures section.' };

const home = (size, label) => [
  field(`${size}HomeName`, `${label} home name`, 'singleLine', 'The unit type, for example "4½".'),
  field(`${size}HomeArea`, `${label} home area (sq ft)`, 'numberEditor', `${AREA_HELP}${AREA_NOTES[size] ?? ''}`, {
    validations: [{ range: { min: 1 }, message: 'Enter a number of square feet above zero.' }],
  }),
];

const KEEP_PUBLISHED = 'Click the card to edit this section. Do not unpublish it: the site needs it.';

const section = (id, name, help = KEEP_PUBLISHED) =>
  field(id, name, 'entryCardEditor', help, {
    linkType: 'Entry',
    validations: [{ linkContentType: [`${id}Section`] }],
  });

const LINK_TARGET = {
  regexp: { pattern: '^(https://\\S+|#(homes|members|petition|contact))$' },
  message: 'Enter a full link starting with https://, or #homes, #members, #petition or #contact.',
};

const buttons = (help) =>
  field('buttons', 'Buttons', 'entryCardsEditor', help, {
    required: false,
    items: { type: 'Link', linkType: 'Entry', validations: [{ linkContentType: ['linkButton'] }] },
    validations: [{ size: { max: 3 }, message: 'Add three buttons at most.' }],
  });

const linkButton = (id, name, help) =>
  field(id, name, 'entryCardEditor', help, {
    required: false,
    linkType: 'Entry',
    validations: [{ linkContentType: ['linkButton'] }],
  });

const CONTENT_TYPES = [
  // Before the types that link to it.
  {
    id: 'linkButton',
    name: 'Button or link',
    description: 'A button or a link. One entry can be used in several places: a change applies to all of them.',
    displayField: 'label',
    fields: [
      translated('label', 'Text', 'singleLine', 'The words visitors click on.'),
      translated('url', 'Link', 'singleLine', 'The full link, starting with https://. For a section of the home page: #homes, #members, #petition or #contact.', {
        validations: [LINK_TARGET],
      }),
      field('newTab', 'Open in a new tab', 'boolean', 'Choose Yes for another website, No for a section of this site.', {
        defaultValue: { 'en-CA': true },
      }),
    ],
  },
  {
    id: 'heroSection',
    name: 'Home: hero',
    description: 'The top of the home page.',
    displayField: 'heading',
    fields: [
      translated('heading', 'Heading', 'singleLine', 'The large title at the top of the home page.'),
      translated('intro', 'Introduction', 'multipleLine', 'The sentence under the large title.'),
      buttons('The first visible one is shown as a button, the others as links. Drag to reorder.'),
    ],
  },
  {
    id: 'figuresSection',
    name: 'Home: figures',
    description: 'The three large numbers on the home page.',
    displayField: 'value1',
    fields: [1, 2, 3].flatMap(figure),
  },
  {
    id: 'homesSection',
    name: 'Home: homes',
    description: 'The section about the homes and their sizes.',
    displayField: 'heading',
    fields: [
      translated('heading', 'Heading', 'singleLine', 'Title of the section about the homes.'),
      translated('body', 'Text', 'markdown', 'Leave an empty line between paragraphs.'),
      ...home('large', 'Large'),
      ...home('small', 'Small'),
    ],
  },
  {
    id: 'membersSection',
    name: 'Home: members',
    description: 'The membership section and the reasons to join.',
    displayField: 'heading',
    fields: [
      translated('heading', 'Heading', 'singleLine', 'Title of the membership section.'),
      translated('lead', 'Opening sentence', 'multipleLine', 'The larger sentence under the title.'),
      translated('body', 'Text', 'multipleLine', 'The paragraph after the opening sentence.'),
      translated('reasonsHeading', 'Reasons title', 'singleLine', 'Title above the list of reasons.'),
      translated('reasons', 'Reasons', 'tagEditor', 'One reason per item: type it and press Enter. Drag to reorder. Put **two asterisks** around words to make them bold.', {
        items: { type: 'Symbol', validations: [NOT_BLANK] },
        validations: [{ size: { min: 1 }, message: 'Add at least one reason.' }],
      }),
      translated('note', 'Closing note', 'singleLine', 'The highlighted line after the reasons.'),
      buttons('Shown before the closing note: the first visible one as a button, the others as links. Drag to reorder.'),
    ],
  },
  {
    id: 'petitionSection',
    name: 'Home: petition',
    description: 'The petition section. It can be hidden.',
    displayField: 'heading',
    fields: [
      field('visible', 'Show this section', 'boolean', 'Choose No to hide the petition and its menu link.', {
        defaultValue: { 'en-CA': true },
      }),
      translated('heading', 'Heading', 'singleLine', 'Title of the petition section.'),
      translated('body', 'Text', 'markdown', 'Leave an empty line between paragraphs. Start a line with "- " to make a list.'),
      buttons('Shown under the title. Drag to reorder.'),
    ],
  },
  // Before the section that links to it.
  {
    id: 'faqItem',
    name: 'FAQ question',
    description: 'One question and its answer. Add it to the questions section to show it.',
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
    id: 'faqSection',
    name: 'Home: questions',
    description: 'The questions section and the questions it shows.',
    displayField: 'heading',
    fields: [
      translated('heading', 'Heading', 'singleLine', 'Title of the questions section.'),
      field('items', 'Questions', 'entryCardsEditor', 'The questions, in the order they appear. Drag to reorder.', {
        items: { type: 'Link', linkType: 'Entry', validations: [{ linkContentType: ['faqItem'] }] },
        validations: [{ size: { min: 1 }, message: 'Add at least one question.' }],
      }),
    ],
  },
  {
    id: 'contactSection',
    name: 'Home: contact',
    description: 'The text beside the contact form.',
    displayField: 'heading',
    fields: [
      translated('heading', 'Heading', 'singleLine', 'Title of the contact section.'),
      translated('intro', 'Introduction', 'multipleLine', 'The sentence before the email address.'),
    ],
  },
  {
    id: 'homePage',
    name: 'Home page',
    description: 'The home page and its sections, in a fixed order. There should be only one.',
    displayField: 'seoTitle',
    fields: [
      translated('seoTitle', 'SEO: page title', 'singleLine', 'Shown in the browser tab and in search results.'),
      translated('seoDescription', 'SEO: description', 'multipleLine', 'One or two sentences shown in search results. About 160 characters.'),
      section('hero', 'Hero'),
      section('figures', 'Figures'),
      section('homes', 'Homes'),
      section('members', 'Members'),
      section('petition', 'Petition', 'Click the card to edit this section, or to hide it.'),
      section('faq', 'Questions'),
      section('contact', 'Contact'),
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
      linkButton('menuButton', 'Menu button', 'The button in the menu on phones and tablets.'),
      linkButton('facebookLink', 'Facebook link', 'At the bottom of every page. The sentence about news in the contact section uses its link, but keeps its own words.'),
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

const types = CONTENT_TYPES.map(({ id, fields, ...type }) => ({
  id,
  path: `${base}/${id}`,
  wanted: { ...type, fields: fields.map(({ definition }) => definition) },
  controls: fields.map(({ control }) => control),
}));
const typeDiffers = (current, wanted) => !isDeepStrictEqual(pick(current, TYPE_KEYS), pick(wanted, TYPE_KEYS));
const editorDiffers = (editor, controls) => !isDeepStrictEqual(editor.controls, controls);
const isRemoved = (field, wanted) => !wanted.fields.some(({ id }) => id === field.id);

// Compare everything before writing anything, so a refusal leaves Contentful untouched.
const differing = [];
const removed = [];
for (const { id, path, wanted, controls } of types) {
  const current = await client.request('GET', path);
  if (!current) continue;
  // A type that was never published may have no editor settings yet, so there is nothing to overwrite.
  const editor = await client.request('GET', `${path}/editor_interface`);
  if (typeDiffers(current, wanted) || (editor && editorDiffers(editor, controls))) differing.push(id);
  removed.push(...current.fields.filter((field) => isRemoved(field, wanted)).map((field) => `${id}.${field.id}`));
}
if (differing.length && !options.has('--update')) {
  fail(
    `These content types exist in "${environment}" and differ from this script:\n- ${differing.join('\n- ')}\n` +
      'Nothing was written. Run again with --update to overwrite them.',
  );
}
if (removed.length && !options.has('--delete-fields')) {
  fail(
    `These fields exist in "${environment}" and are not in this script:\n- ${removed.join('\n- ')}\n` +
      'Nothing was written. Run again with --update --delete-fields to delete them and their content.',
  );
}

for (const { id, path, wanted, controls } of types) {
  let current = await client.request('GET', path);
  if (current?.fields.some((field) => isRemoved(field, wanted))) {
    // Contentful only deletes a field that the published type already omits.
    const fields = current.fields.map((field) =>
      isRemoved(field, wanted) ? { ...field, required: false, omitted: true } : field,
    );
    current = await client.request('PUT', path, { body: { ...pick(current, TYPE_KEYS), fields }, headers: version(current) });
    current = await client.request('PUT', `${path}/published`, { headers: version(current) });
    console.log(`${id}: removed fields omitted`);
  }
  if (!current || typeDiffers(current, wanted)) {
    current = await client.request('PUT', path, { body: wanted, headers: current ? version(current) : {} });
    console.log(`${id}: content type saved`);
  }
  if (!isPublished(current)) {
    await client.request('PUT', `${path}/published`, { headers: version(current) });
    console.log(`${id}: content type published`);
  }

  const editor = await client.request('GET', `${path}/editor_interface`);
  if (editorDiffers(editor, controls)) {
    const { sys, ...kept } = editor;
    await client.request('PUT', `${path}/editor_interface`, { body: { ...kept, controls }, headers: version(editor) });
    console.log(`${id}: editor settings saved`);
  }
}

console.log(`Content model is up to date in "${environment}". Writes: ${client.writes}`);
