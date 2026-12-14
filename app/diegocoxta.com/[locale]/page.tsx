import type { Metadata } from 'next';

import { localizedAlternates } from '~/lib/i18n';
import { getTranslations } from '~/lib/i18n/messages';

import Logo from '~/components/shared/Logo';
import { Hub, CardLinks, IconLinks, PageHeader, QrCode } from '~/components/diegocoxta.com';
import Footer from '~/components/shared/Footer';

import config, { linksFor } from '~/app/diegocoxta.com/config';

export const revalidate = 3600;

interface HomePageProps {
  params: Promise<{ locale: string }>;
}

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;

  const t = getTranslations(config, locale);

  return (
    <>
      <PageHeader t={t} locales={config.locales} path="" overlay />
      <Hub background={config.avatar}>
        <Logo name={config.title} size={32} as="h1" />
        <p>{t(config.description)}</p>
        <IconLinks t={t} icons={linksFor('top-links')} />
        <CardLinks t={t} cards={linksFor('main-links')} />
        <IconLinks t={t} icons={linksFor('bottom-links')} />
        <QrCode t={t} />
      </Hub>
      <Footer t={t} name={config.author} sourceCode={config.repository} />
    </>
  );
}

export async function generateMetadata({ params }: HomePageProps): Promise<Metadata> {
  const { locale } = await params;

  const t = getTranslations(config, locale);

  return {
    metadataBase: new URL(`https://${config.domain}`),
    title: {
      template: `%s | ${config.author} (${config.title})`,
      default: `${config.author} (${config.title})`,
    },
    description: t(config.description),
    alternates: localizedAlternates(config, locale),
  };
}
