import { MDXRemote } from 'next-mdx-remote/rsc';
import Link from 'next/link';

import type { ContentAttributes } from '~/lib/content';
import type { Translator } from '~/lib/i18n';

import type { Course } from '~/components/diegocosta.me/types';
import Courses from '~/components/diegocosta.me/components/Courses';
import UnsplashStats from '~/components/diegocosta.me/components/UnsplashStats';

import styles from './styles.module.css';

type MarkdownProps = Partial<ContentAttributes> & {
  t: Translator;
  courses?: Course[];
};

export default function Markdown(props: MarkdownProps) {
  return (
    <article className={styles.markdown}>
      {props.kicker && <p className={styles.kicker}>{props.kicker}</p>}
      {props.title && <h1 className={styles.title}>{props.title}</h1>}
      {props.content && (
        <MDXRemote
          source={props.content}
          components={{
            UnsplashStats: () => <UnsplashStats />,
            Courses: () => <Courses t={props.t} courses={props.courses ?? []} />,
            a: (props) => {
              const isExternal = props.href?.startsWith('http');

              return (
                <Link {...props} target={isExternal ? '_blank' : undefined} rel={isExternal ? 'noopener' : undefined} />
              );
            },
          }}
        />
      )}
    </article>
  );
}
