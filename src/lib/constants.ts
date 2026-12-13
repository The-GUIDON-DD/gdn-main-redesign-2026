import { Section } from "./types";

export const BASENAME = "https://theguidon.com/wp-json";

export const DEFAULT_NAMESPACE = "/wp/v2";

export const TOP_POSTS_NAMESPACE = "/wordpress-popular-posts/v1";

export const DEFAULT_URL = `${BASENAME}${DEFAULT_NAMESPACE}`;

export const TOP_POSTS_URL = `${BASENAME}${TOP_POSTS_NAMESPACE}`;

type SectionInfo = {
  name: string;
  slug: string;
  color: string;
};

export const sectionInfo: Record<Section, SectionInfo> = {
  [Section.NEWS]: {
    name: "News",
    slug: "news",
    color: "var(--gdn-blue)",
  },
  [Section.OPINION]: {
    name: "Opinion",
    slug: "opinion",
    color: "var(--opinion-gray)",
  },
  [Section.SPORTS]: {
    name: "Sports",
    slug: "sports",
    color: "var(--gdn-blue)",
  },
  [Section.BEYONDLOYOLA]: {
    name: "Beyond Loyola",
    slug: "bl",
    color: "var(--bl-yellow)",
  },
  [Section.FEATURES]: {
    name: "Features",
    slug: "features",
    color: "var(--features-green)",
  },
  [Section.INQUIRY]: {
    name: "Inquiry",
    slug: "inquiry",
    color: "var(--inquiry-red)",
  },
  [Section.SCITECH]: {
    name: "Science and Technology",
    slug: "scitech",
    color: "var(--scitech-blue)",
  },
};
