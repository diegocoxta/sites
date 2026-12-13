import type { ComponentWithTranslator } from '~/lib/i18n';

import Logo from '~/components/shared/Logo';
import LanguageSwitcher from '~/components/shared/LanguageSwitcher';
import ThemeSwitcher from '~/components/shared/ThemeSwitcher';

import styles from './styles.module.css';

type PageHeaderProps = ComponentWithTranslator<{
  locales: readonly string[];
  path: string;
  name?: string;
  overlay?: boolean;
}>;

export default function PageHeader({ t, name, locales, path, overlay }: PageHeaderProps) {
  return (
    <header className={`${styles.header} ${overlay ? styles.overlay : ''}`}>
      {name && <Logo name={name} size={24} />}
      <div className={styles.actions}>
        <LanguageSwitcher t={t} locales={locales} path={path} />
        <ThemeSwitcher minimal />
      </div>
    </header>
  );
}
