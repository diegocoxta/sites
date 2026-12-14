import type { ComponentWithTranslator } from '~/lib/i18n';

import LanguageSwitcher from '~/components/shared/LanguageSwitcher';
import ThemeSwitcher from '~/components/shared/ThemeSwitcher';

import styles from './styles.module.css';

type PageHeaderProps = ComponentWithTranslator<{
  locales: readonly string[];
  path: string;
  overlay?: boolean;
}>;

export default function PageHeader({ t, locales, path, overlay }: PageHeaderProps) {
  return (
    <header className={`${styles.header} ${overlay ? styles.overlay : ''}`}>
      <div className={styles.actions}>
        <LanguageSwitcher t={t} locales={locales} path={path} />
        <ThemeSwitcher minimal />
      </div>
    </header>
  );
}
