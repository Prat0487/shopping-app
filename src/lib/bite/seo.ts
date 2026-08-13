export const SITE_URL = "https://purchase-companion.lovable.app";
export const OG_IMAGE = `${SITE_URL}/og-image.jpg`;

/** Canonical + og:url + og:image block for a leaf route. */
export function pageSeo(path: string) {
  const url = `${SITE_URL}${path}`;
  return {
    meta: [
      { property: "og:url", content: url },
      { property: "og:image", content: OG_IMAGE },
      { name: "twitter:image", content: OG_IMAGE },
    ],
    links: [{ rel: "canonical", href: url }],
  };
}
