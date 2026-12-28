import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { hasLocale } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import ReactMarkdown from 'react-markdown';

import { routing } from '@/i18n/routing';
import { getFreshLegalLinks, getLegalLinks, getLegalPage } from '@/lib/content';
import { pageMetadata, SITE_NAME } from '@/lib/site';

interface PageProps {
  params: Promise<{ lang: string; slug: string }>;
}

export const revalidate = 300;
// Any other slug matches no route, so the 404 page is rendered on the server. There are only two
// policies (one per `kind`): changing a slug in Contentful needs a redeploy.
export const dynamicParams = false;

export async function generateStaticParams({ params }: { params: { lang: string } }) {
  const { lang } = params;
  if (!hasLocale(routing.locales, lang)) return [];

  const links = await getFreshLegalLinks();
  return Object.values(links).map((link) => ({ slug: link[lang].slug }));
}

/** The policy at this address, or the 404 page. */
async function findPage(params: PageProps['params']) {
  const { lang, slug } = await params;
  if (!hasLocale(routing.locales, lang)) notFound();

  // The 404 page has no parameters: it reads the language set here.
  setRequestLocale(lang);
  const page = await getLegalPage(lang, slug);
  if (!page) notFound();

  return { lang, page };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang, page } = await findPage(params);
  const link = (await getLegalLinks())[page.kind];

  return pageMetadata({
    locale: lang,
    title: `${page.title} | ${SITE_NAME}`,
    description: page.seoDescription,
    paths: { fr: `/fr/${link.fr.slug}`, en: `/en/${link.en.slug}` },
  });
}

export default async function Page({ params }: PageProps) {
  const { page } = await findPage(params);

  return (
    <div data-ccid={page.id}>
      <div className="title-band">
        <div className="container">
          <h1 className="title-band__title">{page.title}</h1>
        </div>
      </div>
      <div className="section">
        <div className="container">
          <div className="prose">
            {/* The page title is the only h1. */}
            <ReactMarkdown components={{ h1: 'h2' }}>{page.body}</ReactMarkdown>
          </div>
        </div>
      </div>
    </div>
  );
}
