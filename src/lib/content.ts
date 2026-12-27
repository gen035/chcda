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

export interface Petition {
  heading: string;
  /** Markdown. */
  body: string;
  button: string;
  url: string;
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
  hero: { heading: string; intro: string };
  figures: Figure[];
  homes: {
    heading: string;
    /** Markdown. */
    body: string;
    large: Home;
    small: Home;
  };
  members: {
    heading: string;
    lead: string;
    body: string;
    reasonsHeading: string;
    /** Inline Markdown (bold). */
    reasons: string[];
    note: string;
  };
  /** Null when the section is switched off. */
  petition: Petition | null;
  faq: { heading: string; items: FaqItem[] };
  contact: { heading: string; intro: string };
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
  facebookUrl: string;
  applyUrl: string;
  legalName: string;
}

const CONTENTFUL_LOCALES: Record<Locale, string> = { fr: 'fr-CA', en: 'en-CA' };

const HOME_PAGE_ID = 'home-page';
const SETTINGS_ID = 'site-settings';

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

type HomePageFields = Nullable<
  Record<
    | 'seoTitle'
    | 'seoDescription'
    | 'heroHeading'
    | 'heroIntro'
    | 'figure1Value'
    | 'figure1Label'
    | 'figure2Value'
    | 'figure2Label'
    | 'figure3Value'
    | 'figure3Label'
    | 'homesHeading'
    | 'homesBody'
    | 'largeHomeName'
    | 'smallHomeName'
    | 'membersHeading'
    | 'membersLead'
    | 'membersBody'
    | 'reasonsHeading'
    | 'membersNote'
    | 'petitionHeading'
    | 'petitionBody'
    | 'petitionButton'
    | 'petitionUrl'
    | 'faqHeading'
    | 'contactHeading'
    | 'contactIntro',
    string
  > & {
    largeHomeArea: number;
    smallHomeArea: number;
    reasons: (string | null)[];
    showPetition: boolean;
    faqItemsCollection: { items: (FaqItemFields | null)[] };
  }
>;

type FaqItemFields = { sys: { id: string } } & Nullable<Omit<FaqItem, 'id'>>;

const HOME_PAGE_QUERY = `
  query HomePage($id: String!, $locale: String!, $preview: Boolean!) {
    homePage(id: $id, locale: $locale, preview: $preview) {
      seoTitle
      seoDescription
      heroHeading
      heroIntro
      figure1Value
      figure1Label
      figure2Value
      figure2Label
      figure3Value
      figure3Label
      homesHeading
      homesBody
      largeHomeName
      largeHomeArea
      smallHomeName
      smallHomeArea
      membersHeading
      membersLead
      membersBody
      reasonsHeading
      reasons
      membersNote
      showPetition
      petitionHeading
      petitionBody
      petitionButton
      petitionUrl
      faqHeading
      faqItemsCollection(limit: 50) {
        items {
          sys { id }
          question
          answer
          openByDefault
        }
      }
      contactHeading
      contactIntro
    }
  }
`;

export const getHomePage = cache(async (locale: Locale): Promise<HomePage> => {
  const { homePage } = await contentfulRequest<{ homePage: HomePageFields | null }>('HomePage', HOME_PAGE_QUERY, {
    id: HOME_PAGE_ID,
    locale: CONTENTFUL_LOCALES[locale],
  });
  if (!homePage) throw new Error(`Contentful entry "${HOME_PAGE_ID}" of type "homePage" was not found.`);

  const get = <K extends keyof HomePageFields>(field: K) => required('homePage', homePage, field);
  const figure = (number: 1 | 2 | 3): Figure => ({
    value: get(`figure${number}Value`),
    label: get(`figure${number}Label`),
  });

  return {
    id: HOME_PAGE_ID,
    seo: { title: get('seoTitle'), description: get('seoDescription') },
    hero: { heading: get('heroHeading'), intro: get('heroIntro') },
    figures: [figure(1), figure(2), figure(3)],
    homes: {
      heading: get('homesHeading'),
      body: get('homesBody'),
      large: { name: get('largeHomeName'), area: get('largeHomeArea') },
      small: { name: get('smallHomeName'), area: get('smallHomeArea') },
    },
    members: {
      heading: get('membersHeading'),
      lead: get('membersLead'),
      body: get('membersBody'),
      reasonsHeading: get('reasonsHeading'),
      reasons: get('reasons').filter((reason) => reason !== null),
      note: get('membersNote'),
    },
    petition: get('showPetition')
      ? {
          heading: get('petitionHeading'),
          body: get('petitionBody'),
          button: get('petitionButton'),
          url: get('petitionUrl'),
        }
      : null,
    faq: {
      heading: get('faqHeading'),
      items: get('faqItemsCollection')
        .items.filter((item) => item !== null)
        .map((item) => ({
          id: item.sys.id,
          question: required('faqItem', item, 'question'),
          answer: required('faqItem', item, 'answer'),
          openByDefault: required('faqItem', item, 'openByDefault'),
        })),
    },
    contact: { heading: get('contactHeading'), intro: get('contactIntro') },
  };
});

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

export const getLegalPage = cache(async (locale: Locale, slug: string): Promise<LegalPage | null> => {
  const { legalPageCollection } = await contentfulRequest<{
    legalPageCollection: { items: ((Nullable<Record<keyof LegalPageFields, string>> & Dated) | null)[] };
  }>('LegalPage', LEGAL_PAGE_QUERY, { slug, locale: CONTENTFUL_LOCALES[locale] });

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
});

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

async function loadLegalLinks(send: typeof contentfulRequest): Promise<LegalLinks> {
  const data = await send<Record<Locale, { items: (LegalLinkFields | null)[] }>>(
    'LegalLinks',
    LEGAL_LINKS_QUERY,
    CONTENTFUL_LOCALES,
  );

  const find = (locale: Locale, kind: LegalKind) => {
    const page = original(data[locale].items.filter((item) => item?.kind === kind));
    if (!page) throw new Error(`Contentful entry of type "legalPage" with kind "${kind}" was not found.`);
    return { slug: required('legalPage', page, 'slug'), title: required('legalPage', page, 'title') };
  };
  const links = (kind: LegalKind) => ({ fr: find('fr', kind), en: find('en', kind) });

  return { privacy: links('privacy'), cookies: links('cookies') };
}

export const getLegalLinks = cache(() => loadLegalLinks(contentfulRequest));

/**
 * For `generateStaticParams`, which would otherwise build the addresses from a stale entry of the
 * cache kept between builds.
 */
export const getFreshLegalLinks = () => loadLegalLinks(freshContentfulRequest);

const SETTINGS_QUERY = `
  query Settings($id: String!, $locale: String!, $preview: Boolean!) {
    siteSettings(id: $id, locale: $locale, preview: $preview) {
      email
      facebookUrl
      applyUrl
      legalName
    }
  }
`;

type SettingsFields = Omit<Settings, 'id'>;

export const getSettings = cache(async (locale: Locale): Promise<Settings> => {
  const { siteSettings } = await contentfulRequest<{ siteSettings: Nullable<SettingsFields> | null }>(
    'Settings',
    SETTINGS_QUERY,
    { id: SETTINGS_ID, locale: CONTENTFUL_LOCALES[locale] },
  );
  if (!siteSettings) throw new Error(`Contentful entry "${SETTINGS_ID}" of type "siteSettings" was not found.`);

  const get = (field: keyof SettingsFields) => required('siteSettings', siteSettings, field);
  return {
    id: SETTINGS_ID,
    email: get('email'),
    facebookUrl: get('facebookUrl'),
    applyUrl: get('applyUrl'),
    legalName: get('legalName'),
  };
});
