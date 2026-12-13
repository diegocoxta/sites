'use client';

import { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';

import _ThemeSwitcher from './ThemeSwitcher';

type ThemeSwitcherProps = {
  minimal?: boolean;
};

export default function ThemeSwitcher({ minimal }: ThemeSwitcherProps) {
  const [mounted, setMounted] = useState(false);
  const { setTheme, resolvedTheme } = useTheme();
  const isDarkMode = resolvedTheme === 'dark';

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  if (!mounted) {
    return <></>;
  }

  return (
    <_ThemeSwitcher
      minimal={minimal}
      isDarkMode={isDarkMode}
      onClick={() => setTheme(isDarkMode ? 'default' : 'dark')}
    />
  );
}
