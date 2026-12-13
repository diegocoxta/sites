import type { Metadata } from 'next';

import { localizedAlternates } from '~/lib/i18n';
import { getTranslations } from '~/lib/i18n/messages';
import type { CardLinkType, IconLinkType } from '~/lib/config';

import Logo from '~/components/shared/Logo';
import { Hub, CardLinks, IconLinks, PageHeader, QrCode, SocialHandle } from '~/components/diegocoxta.com';
import Footer from '~/components/shared/Footer';

import config from '~/app/diegocoxta.com/config';

export const revalidate = 3600;

interface HomePageProps {
  params: Promise<{ locale: string }>;
}

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;

  const t = getTranslations(config, locale);

  const icons = config.links?.filter((link): link is IconLinkType => link.type === 'icon' && !link.hide) ?? [];
  const cards = config.links?.filter((link): link is CardLinkType => link.type === 'card' && !link.hide) ?? [];
  const sections = Map.groupBy(
    cards.filter((card) => card.section),
    (card) => card.section
  );

  return (
    <>
      <PageHeader t={t} locales={config.locales} path="" overlay />
      <Hub background={config.avatar}>
        <Logo name={config.title} size={32} as="h1" />
        <p>{t(config.description)}</p>
        <IconLinks t={t} icons={icons} />
        <CardLinks t={t} cards={cards.filter((card) => !card.section)} />
        {[...sections].map(([section, sectionCards]) => (
          <CardLinks key={section} t={t} title={section} cards={sectionCards} />
        ))}
        <SocialHandle t={t} handle={config.title} />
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
