import Link from 'next/link';
import * as Fa6 from 'react-icons/fa6';
import { FiExternalLink } from 'react-icons/fi';

import type { ComponentWithTranslator } from '~/lib/i18n';
import type { CardLinkType } from '~/lib/config';

import * as Widgets from '~/components/diegocoxta.com/components/Widgets';
import WidgetBoundary from '~/components/diegocoxta.com/components/WidgetBoundary';

import styles from './styles.module.css';

export type CardLinksProps = ComponentWithTranslator<{
  cards: CardLinkType[];
  title?: string;
}>;

const faIcon = (name?: string) => (name ? Fa6[name as keyof typeof Fa6] : undefined);

export default function CardLinks({ t, cards, title }: CardLinksProps) {
  const CardTitle = title ? 'h3' : 'h2';

  return (
    <div className={styles.list}>
      {title && <h2 className={styles.sectionTitle}>{t(title)}</h2>}
      {cards.map((card) => {
        const RecentActivityWidget = card.recentActivity
          ? Widgets[card.recentActivity.widget as keyof typeof Widgets]
          : undefined;
        const Icon = faIcon(card.icon);
        const isExternalLink = card.href.startsWith('http');
        const href = card.href.startsWith('/') ? `/${t.locale}${card.href === '/' ? '' : card.href}` : card.href;

        return (
          <section
            className={`${styles.item} ${card.highlight ? styles.highlight : ''}`}
            key={card.href}
            aria-labelledby={`${card.href}-title`}
          >
            <header className={styles.details}>
              <CardTitle className={styles.title} id={`${card.href}-title`}>
                {Icon && <Icon className={styles.icon} aria-hidden />}
                <Link
                  href={href}
                  className={styles.link}
                  target={isExternalLink ? '_blank' : undefined}
                  rel={isExternalLink ? 'me noopener' : undefined}
                >
                  {t(card.title)}
                </Link>
              </CardTitle>
              {isExternalLink && <FiExternalLink className={styles.externalLinkIcon} aria-hidden />}
            </header>

            {card.description && <p className={styles.description}>{t(card.description)}</p>}

            {RecentActivityWidget && card.recentActivity?.config && (
              <WidgetBoundary>
                <RecentActivityWidget config={card.recentActivity.config} t={t} />
              </WidgetBoundary>
            )}
          </section>
        );
      })}
    </div>
  );
}
