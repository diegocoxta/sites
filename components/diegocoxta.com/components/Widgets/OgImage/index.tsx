import Image from 'next/image';

import { getOgImage } from '~/lib/services/opengraph';

import RecentActivity, { type RecentActivityWidgetProps } from '~/components/diegocoxta.com/components/RecentActivity';

import styles from './styles.module.css';

export default async function OgImageWidget({ t, config }: RecentActivityWidgetProps) {
  if (!config.url) {
    return null;
  }

  const image = await getOgImage({ url: config.url });

  if (!image) {
    return null;
  }

  return (
    <RecentActivity title={config.title && t(config.title)}>
      <Image
        className={styles.image}
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        sizes="(max-width: 575px) 100vw, 548px"
        unoptimized
      />
    </RecentActivity>
  );
}
