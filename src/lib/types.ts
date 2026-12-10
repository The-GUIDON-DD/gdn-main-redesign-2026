export class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "NotFoundError";
  }
}

export interface Author {
  id: number;
  slug: string;
  display_name: string;
}

export interface Tag {
  id: number;
  name: string;
  slug: string;
}

export interface MediaData {
  source_url: string;
  alt_text: string;
  caption: string;
}

export interface ArticleData {
  id: number;
  title: string;
  slug: string;
  authors: Author[];
  featured_media: number;
  category: number;
  categories: number[];
  pubDate: string;
  excerpt: string;
  content: string;
}

export type ArticleCardData = Omit<ArticleData, "content">;

export interface PostsPage {
  posts: ArticleCardData[];
  hasMore: boolean;
}

export interface HomeData {
  hero: ArticleCardData;
  latest: ArticleCardData[];
}

export enum Section {
  NEWS = 3,
  OPINION = 5,
  SPORTS = 4,
  BEYONDLOYOLA = 11,
  FEATURES = 6,
  INQUIRY = 7,
  SCITECH = 2005,
}
