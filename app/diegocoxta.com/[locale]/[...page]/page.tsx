import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { contentFor } from '~/lib/content';
import { localizedAlternates } from '~/lib/i18n';
import { getTranslations } from '~/lib/i18n/messages';

import Logo from '~/components/shared/Logo';
import { Hub, IconLinks, Markdown, MoreLinks, PageHeader } from '~/components/diegocoxta.com';
import Footer from '~/components/shared/Footer';

import config, { linksFor } from '~/app/diegocoxta.com/config';

const content = contentFor(config);

interface PageProps {
  params: Promise<{ locale: string; page: string[] }>;
}

export function generateStaticParams() {
  return content.getAllPages(config.locales[0]).map(({ slug }) => ({ page: [slug] }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, page } = await params;
  const doc = content.readFile(`/pages/${page[0]}`, locale);

  if (!doc) {
    return {};
  }

  return {
    metadataBase: new URL(`https://${config.domain}`),
    title: `${doc.title} | ${config.author} (${config.title})`,
    description: doc.summary,
    alternates: localizedAlternates(config, locale, `/${page[0]}`),
  };
}

export default async function MarkdownPage({ params }: PageProps) {
  const { locale, page } = await params;
  const doc = page.length === 1 ? content.readFile(`/pages/${page[0]}`, locale) : undefined;

  if (!doc) {
    notFound();
  }

  const t = getTranslations(config, locale);

  return (
    <>
      <PageHeader t={t} locales={config.locales} path={`/${page[0]}`} overlay />
      <Hub background={config.avatar} compact>
        <Logo name={config.title} size={32} />
        <p>{t(config.description)}</p>
        <IconLinks t={t} icons={linksFor('top-links')} />
        <Markdown content={doc.content} />
        <MoreLinks t={t} />
        <IconLinks t={t} icons={linksFor('bottom-links')} />
      </Hub>
      <Footer t={t} name={config.author} sourceCode={config.repository} />
    </>
  );
}
