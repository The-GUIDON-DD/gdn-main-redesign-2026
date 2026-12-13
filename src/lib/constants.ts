import { Section } from "./types";

export const BASENAME = "https://theguidon.com/wp-json";

export const DEFAULT_NAMESPACE = "/wp/v2";

export const TOP_POSTS_NAMESPACE = "/wordpress-popular-posts/v1";

export const DEFAULT_URL = `${BASENAME}${DEFAULT_NAMESPACE}`;

export const TOP_POSTS_URL = `${BASENAME}${TOP_POSTS_NAMESPACE}`;

export type SectionInfo = {
  name: string;
  slug: string;
  color: string;
  description: string;
};

export const sectionInfo: Record<Section, SectionInfo> = {
  [Section.NEWS]: {
    name: "News",
    slug: "news",
    color: "var(--gdn-blue)",
    description:
      "Serving all sectors of the Ateneo, News chronicles and reports the truth behind campus issues and events. News ensures vigilance through informative and critical newsworthy stories with quality, credibility, and ethics at its core.",
  },
  [Section.OPINION]: {
    name: "Opinion",
    slug: "opinion",
    color: "var(--opinion-gray)",
    description:
      "The GUIDON’s Opinion section features articles expressing the opinions of the publication, members of The GUIDON Editorial Board, and students and faculty members of the Loyola Schools.",
  },
  [Section.SPORTS]: {
    name: "Sports",
    slug: "sports",
    color: "var(--gdn-blue)",
    description:
      "The GUIDON Sports highlights the Ateneo athletes who have devoted themselves to their disciplines to represent the Blue and White. The section undertakes the same amount of dedication while chronicling the world of Ateneo sports.",
  },
  [Section.BEYONDLOYOLA]: {
    name: "Beyond Loyola",
    slug: "beyond-loyola",
    color: "var(--bl-yellow)",
    description:
      "Beyond Loyola discusses national and international issues to link Ateneans with realities outside the university. With a socially aware staff, BL seeks to spark discourse, prompt change, and thus aid the Atenean in truly going \“down from the hill.\”",
  },
  [Section.FEATURES]: {
    name: "Features",
    slug: "features",
    color: "var(--features-green)",
    description:
      "Dedicated to human-centric storytelling, Features delves into phenomena rooted in the underlying nexus of the private and public. Its stories probe into personal accounts in a commitment to document existing sociocultural realities and contexts.",
  },
  [Section.INQUIRY]: {
    name: "Inquiry",
    slug: "inquiry",
    color: "var(--inquiry-red)",
    description:
      "As The GUIDON's investigative arm, Inquiry seeks to uncover the hidden truths within the Ateneo and Katipunan. It offers the underlying narratives behind prevailing phenomena in its bid to bring relevant issues closer to the Atenean sensibility and prompt meaningful discourse.",
  },
  [Section.SCITECH]: {
    name: "Science and Technology",
    slug: "scitech",
    color: "var(--scitech-blue)",
    description:
      "The GUIDON’s Science and Technology (SciTech) staff brings science communication to the forefront of local and campus-based journalism.",
  },
};

export function getSectionFromSlug(slug: string): Section | null {
  const normalized = slug.trim().toLowerCase();
  if (normalized === "bl" || normalized === "beyond-loyola") {
    return Section.BEYONDLOYOLA;
  }
  for (const [key, info] of Object.entries(sectionInfo)) {
    if (info.slug === normalized) {
      return Number(key) as Section;
    }
  }
  return null;
}
