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

export interface Article {
  id: number;
  title: string;
  featured_image_url: string;
  featured_image_caption: string;
  excerpt?: string;
  content?: string;
  authors: string[];
  pubDate: Date;
  categories: number[];
  slug: string;
  [key: string]: unknown;
}

export interface WPResponse {
  id: number;
  title: { rendered: string };
  authors: { display_name: string; [author_k: string]: unknown }[];
  slug: string;
  categories: number[];
  featured_image_url: string;
  date: string;
  excerpt: { rendered: string; [excerpt_k: string]: unknown };
  yoast_head_json: {
    og_description: string;
    schema: {
      "@graph": {
        2: { caption: string; [graph_k: string]: unknown };
      };
      [schema_k: string]: unknown;
    };
    [yoast_k: string]: unknown;
  };
  [res_k: string]: unknown;
}

export type ArticleSummary = Omit<Article, "content">;
export enum Section {
  NEWS = 3,
  OPINION = 5,
  SPORTS = 4,
  BEYONDLOYOLA = 11,
  FEATURES = 6,
  INQUIRY = 7,
  SCITECH = 2005,
}
