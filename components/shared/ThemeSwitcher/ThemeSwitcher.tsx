'use client';

import { FiSun, FiMoon } from 'react-icons/fi';

import { useTranslator } from '~/components/shared/TranslationProvider';

import styles from './styles.module.css';

interface ThemeSwitcherProps {
  onClick?: () => unknown;
  isDarkMode: boolean;
  minimal?: boolean;
}

export default function ThemeSwitcher({ isDarkMode, onClick, minimal }: ThemeSwitcherProps) {
  const t = useTranslator();

  return (
    <button
      className={minimal ? styles.minimal : styles.container}
      data-isdarkmode={`${isDarkMode}`}
      aria-checked={isDarkMode}
      aria-label={t('components.shared.themeswitcher.arialabel')}
      onClick={onClick}
      role="switch"
    >
      <span className={minimal ? undefined : styles.indicator} aria-hidden>
        {isDarkMode ? <FiMoon size={16} /> : <FiSun size={16} />}
      </span>
    </button>
  );
}
