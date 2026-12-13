import { MDXRemote } from 'next-mdx-remote/rsc';
import Link from 'next/link';

import styles from './styles.module.css';

type MarkdownProps = {
  content: string;
};

export default function Markdown({ content }: MarkdownProps) {
  return (
    <article className={styles.markdown}>
      <MDXRemote
        source={content}
        components={{
          a: (props) => {
            const isExternal = props.href?.startsWith('http');

            return (
              <Link {...props} target={isExternal ? '_blank' : undefined} rel={isExternal ? 'noopener' : undefined} />
            );
          },
        }}
      />
    </article>
  );
}
