import type { ComponentWithTranslator } from '~/lib/i18n';

import type { Course, LocalizedText } from '~/components/diegocosta.me/types';

import styles from './styles.module.css';

type CoursesProps = ComponentWithTranslator<{
  courses: Course[];
}>;

function localize(value: LocalizedText, locale: string): string {
  return typeof value === 'string' ? value : (value[locale] ?? Object.values(value)[0]);
}

export default function Courses({ t, courses }: CoursesProps) {
  if (courses.length === 0) {
    return null;
  }

  const sorted = [...courses].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <section className={styles.courses}>
      <h2>{t('components.courses.title')}</h2>
      <ul className={styles.list}>
        {sorted.map((course) => {
          const title = localize(course.title, t.locale);
          const url = course.url && localize(course.url, t.locale);

          return (
            <li key={`${course.date}-${title}`} className={styles.course}>
              <span className={styles.meta}>{t.date(`${course.date}-01`, { month: 'long', year: 'numeric' })}</span>
              <span className={styles.title}>
                {url ? (
                  <a href={url} target="_blank" rel="noopener">
                    {title}
                  </a>
                ) : (
                  title
                )}
              </span>
              <span className={styles.by}>
                {t('components.courses.with', { name: course.instructor })} · {course.school}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
