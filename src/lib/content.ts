import { cache } from 'react';

import { routing } from '@/i18n/routing';
import { contentfulRequest, freshContentfulRequest } from './contentful';

export type Locale = (typeof routing.locales)[number];

export type LegalKind = 'privacy' | 'cookies';

export interface Figure {
  value: string;
  label: string;
}

export interface Home {
  name: string;
  /** Square feet. */
  area: number;
}

/** A button or a link: the place that shows it decides which. */
export interface LinkButton {
  id: string;
  label: string;
  /** A full address, or `#section` of the home page. */
  url: string;
  newTab: boolean;
}

export interface Petition {
  id: string;
  heading: string;
  /** Markdown. */
  body: string;
  buttons: LinkButton[];
}

export interface FaqItem {
  id: string;
  question: string;
  /** Markdown. */
  answer: string;
  openByDefault: boolean;
}

export interface HomePage {
  id: string;
  seo: { title: string; description: string };
  hero: { id: string; heading: string; intro: string; buttons: LinkButton[] };
  figures: { id: string; items: Figure[] };
  homes: {
    id: string;
    heading: string;
    /** Markdown. */
    body: string;
    large: Home;
    small: Home;
  };
  members: {
    id: string;
    heading: string;
    lead: string;
    body: string;
    reasonsHeading: string;
    /** Inline Markdown (bold). */
    reasons: string[];
    note: string;
    buttons: LinkButton[];
  };
  /** Null when the section is switched off or unpublished. */
  petition: Petition | null;
  faq: { id: string; heading: string; items: FaqItem[] };
  contact: { id: string; heading: string; intro: string };
}

export interface LegalPage {
  id: string;
  kind: LegalKind;
  slug: string;
  title: string;
  seoDescription: string;
  /** Markdown. */
  body: string;
}

export type LegalLinks = Record<LegalKind, Record<Locale, { slug: string; title: string }>>;

export interface Settings {
  id: string;
  email: string;
  legalName: string;
  /** Null when removed or unpublished, like `facebookLink`. */
  menuButton: LinkButton | null;
  facebookLink: LinkButton | null;
}

const CONTENTFUL_LOCALES: Record<Locale, string> = { fr: 'fr-CA', en: 'en-CA' };

// The entries there is only one of. Their ids are set by contentful/content, so they are the same
// in every environment.
const HOME_PAGE_ID = 'dcOCUrxvyAwPFv8ValvSa2';
const SETTINGS_ID = 'j4NHSDFnIttEuFsoaSYzr3';

/** Contentful returns null for any empty field, whatever the content model requires. */
type Nullable<T> = { [K in keyof T]: T[K] | null };

function required<T extends object, K extends keyof T & string>(
  type: string,
  entry: T,
  field: K,
): NonNullable<T[K]> {
  const value = entry[field];
  if (value === null || value === undefined) {
    throw new Error(`Contentful entry of type "${type}" is missing the required field "${field}".`);
  }
  return value;
}

/** `required` for several fields of one entry. */
const reader =
  <T extends object>(type: string, entry: T) =>
  <K extends keyof T & string>(field: K) =>
    required(type, entry, field);

type EntryFields<T> = { sys: { id: string } } & Nullable<T>;
type Texts<K extends string> = Record<K, string>;

type LinkButtonFields = EntryFields<Omit<LinkButton, 'id'>>;
type WithButtons = { buttonsCollection: { items: (LinkButtonFields | null)[] } };

const LINK_BUTTON_FRAGMENT = `
  fragment Button on LinkButton { sys { id } label url newTab }
`;

/** Null when unpublished, or a draft that is not complete yet: buttons are optional everywhere. */
function toLinkButton(entry: LinkButtonFields | null): LinkButton | null {
  if (!entry) return null;
  const { sys, label, url, newTab } = entry;
  return label && url && newTab !== null ? { id: sys.id, label, url, newTab } : null;
}

/** Each entry once, even if the list repeats it. */
const toLinkButtons = ({ items }: WithButtons['buttonsCollection']) =>
  items
    .map(toLinkButton)
    .filter((button) => button !== null)
    .filter(({ id }, index, all) => all.findIndex((button) => button.id === id) === index);

type HomePageFields = Nullable<
  Texts<'seoTitle' | 'seoDescription'> & {
    hero: EntryFields<Texts<'heading' | 'intro'> & WithButtons>;
    figures: EntryFields<Texts<`${'value' | 'label'}${1 | 2 | 3}`>>;
    homes: EntryFields<
      Texts<'heading' | 'body' | 'largeHomeName' | 'smallHomeName'> & { largeHomeArea: number; smallHomeArea: number }
    >;
    members: EntryFields<
      Texts<'heading' | 'lead' | 'body' | 'reasonsHeading' | 'note'> & { reasons: (string | null)[] } & WithButtons
    >;
    petition: EntryFields<Texts<'heading' | 'body'> & { visible: boolean } & WithButtons>;
    faq: EntryFields<
      Texts<'heading'> & { itemsCollection: { items: (EntryFields<Omit<FaqItem, 'id'>> | null)[] } }
    >;
    contact: EntryFields<Texts<'heading' | 'intro'>>;
  }
>;

const HOME_PAGE_QUERY = `
  query HomePage($id: String!, $locale: String!, $preview: Boolean!) {
    homePage(id: $id, locale: $locale, preview: $preview) {
      seoTitle
      seoDescription
      hero { sys { id } heading intro buttonsCollection(limit: 3) { items { ...Button } } }
      figures { sys { id } value1 label1 value2 label2 value3 label3 }
      homes { sys { id } heading body largeHomeName largeHomeArea smallHomeName smallHomeArea }
      members {
        sys { id }
        heading
        lead
        body
        reasonsHeading
        reasons
        note
        buttonsCollection(limit: 3) { items { ...Button } }
      }
      petition { sys { id } visible heading body buttonsCollection(limit: 3) { items { ...Button } } }
      faq {
        sys { id }
        heading
        itemsCollection(limit: 50) {
          items { sys { id } question answer openByDefault }
        }
      }
      contact { sys { id } heading intro }
    }
  }
  ${LINK_BUTTON_FRAGMENT}
`;

function toHomePage({ homePage }: { homePage: HomePageFields | null }): HomePage {
  if (!homePage) throw new Error(`Contentful entry "${HOME_PAGE_ID}" of type "homePage" was not found.`);

  const page = reader('homePage', homePage);
  const hero = reader('heroSection', page('hero'));
  const figures = reader('figuresSection', page('figures'));
  const homes = reader('homesSection', page('homes'));
  const members = reader('membersSection', page('members'));
  const petition = homePage.petition && reader('petitionSection', homePage.petition);
  const faq = reader('faqSection', page('faq'));
  const contact = reader('contactSection', page('contact'));
  const figure = (number: 1 | 2 | 3): Figure => ({
    value: figures(`value${number}`),
    label: figures(`label${number}`),
  });

  return {
    id: HOME_PAGE_ID,
    seo: { title: page('seoTitle'), description: page('seoDescription') },
    hero: {
      id: hero('sys').id,
      heading: hero('heading'),
      intro: hero('intro'),
      buttons: toLinkButtons(hero('buttonsCollection')),
    },
    figures: { id: figures('sys').id, items: [figure(1), figure(2), figure(3)] },
    homes: {
      id: homes('sys').id,
      heading: homes('heading'),
      body: homes('body'),
      large: { name: homes('largeHomeName'), area: homes('largeHomeArea') },
      small: { name: homes('smallHomeName'), area: homes('smallHomeArea') },
    },
    members: {
      id: members('sys').id,
      heading: members('heading'),
      lead: members('lead'),
      body: members('body'),
      reasonsHeading: members('reasonsHeading'),
      reasons: members('reasons').filter((reason) => reason !== null),
      note: members('note'),
      buttons: toLinkButtons(members('buttonsCollection')),
    },
    petition: petition?.('visible')
      ? {
          id: petition('sys').id,
          heading: petition('heading'),
          body: petition('body'),
          buttons: toLinkButtons(petition('buttonsCollection')),
        }
      : null,
    faq: {
      id: faq('sys').id,
      heading: faq('heading'),
      items: faq('itemsCollection')
        .items.filter((item) => item !== null)
        .map((item) => ({
          id: item.sys.id,
          question: required('faqItem', item, 'question'),
          answer: required('faqItem', item, 'answer'),
          openByDefault: required('faqItem', item, 'openByDefault'),
        })),
    },
    contact: { id: contact('sys').id, heading: contact('heading'), intro: contact('intro') },
  };
}

export const getHomePage = cache((locale: Locale) =>
  contentfulRequest('HomePage', HOME_PAGE_QUERY, { id: HOME_PAGE_ID, locale: CONTENTFUL_LOCALES[locale] }, toHomePage),
);

type Dated = { sys: { id: string; firstPublishedAt: string | null } };

/**
 * Drafts can duplicate a policy, since uniqueness is only checked on publishing. The entry published
 * first wins, and one never published comes last.
 */
function original<T extends Dated>(items: (T | null)[]): T | undefined {
  const rank = ({ sys }: Dated) => `${sys.firstPublishedAt ?? 'never'} ${sys.id}`;
  return items.filter((item) => item !== null).sort((a, b) => (rank(a) < rank(b) ? -1 : 1))[0];
}

const LEGAL_PAGE_QUERY = `
  query LegalPage($slug: String!, $locale: String!, $preview: Boolean!) {
    legalPageCollection(where: { slug: $slug }, locale: $locale, preview: $preview, limit: 10) {
      items {
        sys { id firstPublishedAt }
        kind
        slug
        title
        seoDescription
        body
      }
    }
  }
`;

const toLegalKind = (kind: string): LegalKind => {
  if (kind === 'privacy' || kind === 'cookies') return kind;
  throw new Error(`Contentful entry of type "legalPage" has an unknown value in the field "kind": "${kind}".`);
};

type LegalPageFields = Omit<LegalPage, 'id'>;

function toLegalPage({
  legalPageCollection,
}: {
  legalPageCollection: { items: ((Nullable<Record<keyof LegalPageFields, string>> & Dated) | null)[] };
}): LegalPage | null {
  const page = original(legalPageCollection.items);
  if (!page) return null;

  const get = (field: keyof LegalPageFields) => required('legalPage', page, field);
  return {
    id: page.sys.id,
    kind: toLegalKind(get('kind')),
    slug: get('slug'),
    title: get('title'),
    seoDescription: get('seoDescription'),
    body: get('body'),
  };
}

export const getLegalPage = cache((locale: Locale, slug: string) =>
  contentfulRequest('LegalPage', LEGAL_PAGE_QUERY, { slug, locale: CONTENTFUL_LOCALES[locale] }, toLegalPage),
);

const LEGAL_LINKS_QUERY = `
  query LegalLinks($fr: String!, $en: String!, $preview: Boolean!) {
    fr: legalPageCollection(locale: $fr, preview: $preview, limit: 10) {
      items { sys { id firstPublishedAt } kind slug title }
    }
    en: legalPageCollection(locale: $en, preview: $preview, limit: 10) {
      items { sys { id firstPublishedAt } kind slug title }
    }
  }
`;

type LegalLinkFields = Nullable<Record<'kind' | 'slug' | 'title', string>> & Dated;

type LegalLinksData = Record<Locale, { items: (LegalLinkFields | null)[] }>;

function toLegalLinks(data: LegalLinksData): LegalLinks {
  const find = (locale: Locale, kind: LegalKind) => {
    const page = original(data[locale].items.filter((item) => item?.kind === kind));
    if (!page) throw new Error(`Contentful entry of type "legalPage" with kind "${kind}" was not found.`);
    return { slug: required('legalPage', page, 'slug'), title: required('legalPage', page, 'title') };
  };
  const links = (kind: LegalKind) => ({ fr: find('fr', kind), en: find('en', kind) });

  return { privacy: links('privacy'), cookies: links('cookies') };
}

export const getLegalLinks = cache(() =>
  contentfulRequest('LegalLinks', LEGAL_LINKS_QUERY, CONTENTFUL_LOCALES, toLegalLinks),
);

/**
 * For `generateStaticParams`, which would otherwise build the addresses from a stale entry of the
 * cache kept between builds.
 */
export const getFreshLegalLinks = async () =>
  toLegalLinks(await freshContentfulRequest<LegalLinksData>('LegalLinks', LEGAL_LINKS_QUERY, CONTENTFUL_LOCALES));

const SETTINGS_QUERY = `
  query Settings($id: String!, $locale: String!, $preview: Boolean!) {
    siteSettings(id: $id, locale: $locale, preview: $preview) {
      email
      legalName
      menuButton { ...Button }
      facebookLink { ...Button }
    }
  }
  ${LINK_BUTTON_FRAGMENT}
`;

type SettingsFields = Texts<'email' | 'legalName'> & Record<'menuButton' | 'facebookLink', LinkButtonFields>;

function toSettings({ siteSettings }: { siteSettings: Nullable<SettingsFields> | null }): Settings {
  if (!siteSettings) throw new Error(`Contentful entry "${SETTINGS_ID}" of type "siteSettings" was not found.`);

  const get = reader('siteSettings', siteSettings);
  return {
    id: SETTINGS_ID,
    email: get('email'),
    legalName: get('legalName'),
    menuButton: toLinkButton(siteSettings.menuButton),
    facebookLink: toLinkButton(siteSettings.facebookLink),
  };
}

export const getSettings = cache((locale: Locale) =>
  contentfulRequest('Settings', SETTINGS_QUERY, { id: SETTINGS_ID, locale: CONTENTFUL_LOCALES[locale] }, toSettings),
);
