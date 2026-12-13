import type { ComponentWithTranslator } from '~/lib/i18n';

import CardLinks from '~/components/diegocoxta.com/components/CardLinks';

import styles from './styles.module.css';

export default function MoreLinks({ t }: ComponentWithTranslator) {
  return (
    <div className={styles.container}>
      <CardLinks
        t={t}
        cards={[
          {
            type: 'card',
            title: 'components.morelinks.title',
            description: 'components.morelinks.description',
            icon: 'FaLink',
            href: '/',
            highlight: true,
          },
        ]}
      />
    </div>
  );
}
