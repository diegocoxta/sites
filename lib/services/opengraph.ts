import { fetchText } from '~/lib/http';

type GetOgImageParamsType = {
  url: string;
  revalidate?: number;
};

type GetOgImageResponseType = null | {
  src: string;
  alt: string;
  width: number;
  height: number;
};

const ENTITIES: Record<string, string> = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>' };

const decodeEntities = (value: string) =>
  value.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (entity, code: string) => {
    if (code[0] !== '#') {
      return ENTITIES[code.toLowerCase()] ?? entity;
    }

    return String.fromCodePoint(code[1].toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : Number(code.slice(1)));
  });

function readMetaTags(html: string) {
  const tags = new Map<string, string>();

  for (const [tag] of html.matchAll(/<meta\b[^>]*>/gi)) {
    const attributes = new Map(
      [...tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)].map(([, name, double, single]) => [
        name.toLowerCase(),
        double ?? single,
      ])
    );
    const key = attributes.get('property') ?? attributes.get('name');
    const content = attributes.get('content');

    if (key && content !== undefined && !tags.has(key.toLowerCase())) {
      tags.set(key.toLowerCase(), decodeEntities(content));
    }
  }

  return tags;
}

export async function getOgImage(params: GetOgImageParamsType): Promise<GetOgImageResponseType> {
  const { url, revalidate = 60 * 60 * 24 } = params;

  const html = await fetchText(url, { id: 'opengraph', revalidate });

  if (!html) {
    return null;
  }

  const tags = readMetaTags(html);
  const image = tags.get('og:image:secure_url') ?? tags.get('og:image');

  if (!image) {
    console.error('[opengraph] no og:image — %s', url);
    return null;
  }

  return {
    src: new URL(image, url).toString(),
    alt: tags.get('og:image:alt') ?? '',
    width: Number(tags.get('og:image:width')) || 1200,
    height: Number(tags.get('og:image:height')) || 630,
  };
}
