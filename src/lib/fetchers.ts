import { z } from "zod";
import { DEFAULT_URL, sectionInfo, TOP_POSTS_URL } from "./constants";
import type {
  ArticleCardData,
  ArticleData,
  Author,
  HomeData,
  MediaData,
  PostsPage,
  Tag,
} from "./types";
import { NotFoundError } from "./types";
import { plainText } from "./utils";

const WPAuthorSchema = z.object({
  term_id: z.number(),
  display_name: z.string(),
  slug: z.string(),
});

const WPAuthorEndpointSchema = z.object({
  id: z.number(),
  name: z.string(),
  slug: z.string(),
});

const WPArticleSummarySchema = z.object({
  id: z.number(),
  title: z.object({ rendered: z.string() }),
  slug: z.string(),
  authors: WPAuthorSchema.array().optional(),
  categories: z.number().array(),
  featured_media: z.number(),
  date: z.iso.datetime({ local: true }),
  excerpt: z.object({ rendered: z.string() }),
});

const WPArticleSchema = WPArticleSummarySchema.extend({
  content: z.object({ rendered: z.string() }),
});

const WPMediaSchema = z.object({
  source_url: z.string(),
  alt_text: z.string().nullish().transform((v) => v ?? ""),
  caption: z
    .object({
      rendered: z.string().nullish().transform((v) => v ?? ""),
    })
    .nullish()
    .transform((v) => v ?? { rendered: "" }),
});

const WPTagSchema = z.object({
  id: z.number(),
  name: z.string(),
  slug: z.string(),
});

type WPAuthorResponse = z.infer<typeof WPAuthorSchema>;
type WPAuthorEndpointResponse = z.infer<typeof WPAuthorEndpointSchema>;
type WPArticleSummaryResponse = z.infer<typeof WPArticleSummarySchema>;
type WPArticleResponse = z.infer<typeof WPArticleSchema>;
type WPMediaResponse = z.infer<typeof WPMediaSchema>;
type WPTagResponse = z.infer<typeof WPTagSchema>;

function wpAuthorToAuthor(author: WPAuthorResponse): Author {
  return {
    id: author.term_id,
    slug: author.slug,
    display_name: author.display_name,
  };
}

export function wpArticleSummaryToCardData(
  post: WPArticleSummaryResponse,
): ArticleCardData {
  return {
    id: post.id,
    title: plainText(post.title.rendered),
    slug: post.slug,
    authors: post.authors ? post.authors.map(wpAuthorToAuthor) : [],
    featured_media: post.featured_media,
    category: post.categories[0] ?? -1,
    categories: post.categories,
    pubDate: post.date,
    excerpt: plainText(post.excerpt.rendered),
  };
}

function wpArticleToArticleData(post: WPArticleResponse): ArticleData {
  return {
    ...wpArticleSummaryToCardData(post),
    content: post.content.rendered,
  };
}

const ARTICLE_FIELDS = [
  "id",
  "slug",
  "date",
  "title.rendered",
  "content.rendered",
  "excerpt.rendered",
  "categories",
  "authors",
  "featured_media",
];

export const ARTICLE_CARD_FIELDS = [
  "id",
  "slug",
  "date",
  "title.rendered",
  "excerpt.rendered",
  "categories",
  "authors",
  "featured_media",
];

export async function retrieveMediaFromID(id: number): Promise<MediaData> {
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error(`Invalid media ID: ${id}`);
  }

  const mediaUrl = new URL(`${DEFAULT_URL}/media/${id}`);
  mediaUrl.searchParams.set("_fields", "source_url,alt_text,caption.rendered");

  const response = await fetch(mediaUrl);
  if (!response.ok) {
    throw new Error(`Could not load media (${response.status})`);
  }

  const parsed: WPMediaResponse = WPMediaSchema.parse(await response.json());

  return {
    source_url: parsed.source_url,
    alt_text: parsed.alt_text,
    caption: plainText(parsed.caption.rendered),
  };
}

export async function retrieveArticleFromSlug(
  slug: string,
): Promise<ArticleData> {
  if (!slug.trim()) {
    throw new Error("Article slug is required.");
  }

  const articleUrl = new URL(`${DEFAULT_URL}/posts`);
  articleUrl.searchParams.set("slug", slug);
  articleUrl.searchParams.set("_fields", ARTICLE_FIELDS.join(","));

  const response = await fetch(articleUrl);
  if (!response.ok) {
    throw new Error(`Could not load article (${response.status})`);
  }

  const parsedData: WPArticleResponse[] = WPArticleSchema.array().parse(
    await response.json(),
  );
  if (parsedData.length === 0) {
    throw new NotFoundError("Article not found.");
  }

  return wpArticleToArticleData(parsedData[0]);
}

function isValidSectionId(categoryId: number): boolean {
  return Object.prototype.hasOwnProperty.call(sectionInfo, categoryId);
}

export async function retrieveRelatedArticles(
  article: Pick<ArticleData, "id" | "category">,
  count = 3,
): Promise<ArticleCardData[]> {
  if (!article.id || article.id <= 0) {
    throw new Error(`Invalid article ID: ${article.id}`);
  }
  if (!Number.isInteger(count) || count <= 0) {
    throw new Error(`Count must be greater than zero: ${count}`);
  }

  const url = new URL(`${DEFAULT_URL}/posts`);
  if (isValidSectionId(article.category)) {
    url.searchParams.set("categories", String(article.category));
  }
  url.searchParams.set("exclude", String(article.id));
  url.searchParams.set("per_page", String(count));
  url.searchParams.set("_fields", ARTICLE_CARD_FIELDS.join(","));

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Could not load related articles (${response.status})`);
  }

  const parsedData: WPArticleSummaryResponse[] =
    WPArticleSummarySchema.array().parse(await response.json());

  return parsedData.map(wpArticleSummaryToCardData);
}

export async function retrieveOtherStaffArticles(
  article: Pick<ArticleData, "id" | "categories">,
  count = 3,
): Promise<ArticleCardData[]> {
  if (!article.id || article.id <= 0) {
    throw new Error(`Invalid article ID: ${article.id}`);
  }
  if (!Number.isInteger(count) || count <= 0) {
    throw new Error(`Count must be greater than zero: ${count}`);
  }

  const url = new URL(`${DEFAULT_URL}/posts`);
  if (article.categories.length > 0) {
    url.searchParams.set("categories_exclude", article.categories.join(","));
  }
  url.searchParams.set("exclude", String(article.id));
  url.searchParams.set("per_page", String(count));
  url.searchParams.set("_fields", ARTICLE_CARD_FIELDS.join(","));

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Could not load other staff articles (${response.status})`);
  }

  const parsedData: WPArticleSummaryResponse[] =
    WPArticleSummarySchema.array().parse(await response.json());

  return parsedData.map(wpArticleSummaryToCardData);
}

export async function retrieveCategoryPosts(
  categoryId: number,
  pageOffset: number,
  pageSize: number,
): Promise<PostsPage> {
  if (!isValidSectionId(categoryId)) {
    throw new Error(`Invalid category ID: ${categoryId}`);
  }
  if (!Number.isInteger(pageOffset) || pageOffset < 0) {
    throw new Error(`Offset must be non-negative: ${pageOffset}`);
  }
  if (!Number.isInteger(pageSize) || pageSize <= 0) {
    throw new Error(`Page size must be greater than zero: ${pageSize}`);
  }

  const url = new URL(`${DEFAULT_URL}/posts`);
  url.searchParams.set("categories", String(categoryId));
  url.searchParams.set("orderby", "date");
  url.searchParams.set("order", "desc");
  url.searchParams.set("page", String(pageOffset + 1));
  url.searchParams.set("per_page", String(pageSize));
  url.searchParams.set("_fields", ARTICLE_CARD_FIELDS.join(","));

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Could not load articles (${response.status})`);
  }

  const totalPages = parseInt(
    response.headers.get("X-WP-TotalPages") || "0",
    10,
  );
  const parsedData: WPArticleSummaryResponse[] =
    WPArticleSummarySchema.array().parse(await response.json());
  const posts = parsedData.map(wpArticleSummaryToCardData);

  return {
    posts: posts.slice(0, pageSize),
    hasMore: pageOffset < totalPages - 1,
  };
}

export async function retrieveHomeData(): Promise<HomeData> {
  const url = new URL(`${DEFAULT_URL}/posts`);
  url.searchParams.set("per_page", "7");
  url.searchParams.set("orderby", "date");
  url.searchParams.set("order", "desc");
  url.searchParams.set("_fields", ARTICLE_CARD_FIELDS.join(","));

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Could not load latest articles (${response.status})`);
  }

  const parsedData: WPArticleSummaryResponse[] =
    WPArticleSummarySchema.array().parse(await response.json());
  if (parsedData.length === 0) {
    throw new Error("No posts found.");
  }

  const articles = parsedData.map(wpArticleSummaryToCardData);

  return {
    hero: articles[0],
    latest: articles.slice(1),
  };
}

export async function retrieveAuthorFromSlug(slug: string): Promise<Author> {
  if (!slug.trim()) {
    throw new Error("Author slug is required.");
  }

  const url = new URL(`${DEFAULT_URL}/ppma_author`);
  url.searchParams.set("slug", slug);
  url.searchParams.set("_fields", "id,name,slug");

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Could not load author (${response.status})`);
  }

  const parsedData: WPAuthorEndpointResponse[] =
    WPAuthorEndpointSchema.array().parse(await response.json());
  if (parsedData.length === 0) {
    throw new NotFoundError("Author not found.");
  }

  const author = parsedData[0];
  return {
    id: author.id,
    display_name: author.name,
    slug: author.slug,
  };
}

export async function retrieveArticlesFromAuthor(
  authorId: number,
  pageOffset: number,
  pageSize: number,
): Promise<PostsPage> {
  if (!Number.isInteger(authorId) || authorId <= 0) {
    throw new Error(`Invalid author ID: ${authorId}`);
  }
  if (!Number.isInteger(pageOffset) || pageOffset < 0) {
    throw new Error(`Offset must be non-negative: ${pageOffset}`);
  }
  if (!Number.isInteger(pageSize) || pageSize <= 0) {
    throw new Error(`Page size must be greater than zero: ${pageSize}`);
  }

  const url = new URL(`${DEFAULT_URL}/posts`);
  // Uses PublishPress Authors Plugin (`ppma_author` query param).
  url.searchParams.set("ppma_author", String(authorId));
  url.searchParams.set("orderby", "date");
  url.searchParams.set("order", "desc");
  url.searchParams.set("page", String(pageOffset + 1));
  url.searchParams.set("per_page", String(pageSize));
  url.searchParams.set("_fields", ARTICLE_CARD_FIELDS.join(","));

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Could not load author articles (${response.status})`);
  }

  const totalPages = parseInt(
    response.headers.get("X-WP-TotalPages") || "0",
    10,
  );
  const parsedData: WPArticleSummaryResponse[] =
    WPArticleSummarySchema.array().parse(await response.json());
  const posts = parsedData.map(wpArticleSummaryToCardData);

  return {
    posts,
    hasMore: pageOffset < totalPages - 1,
  };
}

export async function retrieveArticlesFromSearch(
  term: string,
  pageOffset: number,
  pageSize: number,
): Promise<PostsPage> {
  if (!Number.isInteger(pageOffset) || pageOffset < 0) {
    throw new Error(`Offset must be non-negative: ${pageOffset}`);
  }
  if (!Number.isInteger(pageSize) || pageSize <= 0) {
    throw new Error(`Page size must be greater than zero: ${pageSize}`);
  }

  const url = new URL(`${DEFAULT_URL}/posts`);
  url.searchParams.set("search", term);
  url.searchParams.set("orderby", "relevance");
  url.searchParams.set("offset", String(pageOffset));
  url.searchParams.set("per_page", String(pageSize));
  url.searchParams.set("_fields", ARTICLE_CARD_FIELDS.join(","));

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Could not load search results (${response.status})`);
  }

  const total = parseInt(response.headers.get("X-WP-Total") || "0", 10);
  const parsedData: WPArticleSummaryResponse[] =
    WPArticleSummarySchema.array().parse(await response.json());
  const posts = parsedData.map(wpArticleSummaryToCardData);

  return {
    posts: posts.slice(0, pageSize),
    hasMore: pageOffset + posts.length < total,
  };
}

export async function retrieveTagsFromSearch(term: string): Promise<Tag[]> {
  const url = new URL(`${DEFAULT_URL}/tags`);
  url.searchParams.set("search", term);
  url.searchParams.set("hide_empty", "true");
  url.searchParams.set("per_page", "10");
  url.searchParams.set("_fields", "id,name,slug");

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Could not load tags (${response.status})`);
  }

  const parsedData: WPTagResponse[] = WPTagSchema.array().parse(
    await response.json(),
  );

  return parsedData.map((tag) => ({
    id: tag.id,
    name: tag.name,
    slug: tag.slug,
  }));
}

export async function retrievePopularPosts(
  categoryId?: number,
): Promise<ArticleCardData[]> {
  if (categoryId !== undefined && !isValidSectionId(categoryId)) {
    throw new Error(`Invalid category ID: ${categoryId}`);
  }

  const url = new URL(`${TOP_POSTS_URL}/popular-posts`);
  url.searchParams.set("range", "last7days");
  url.searchParams.set("limit", "10");
  if (categoryId !== undefined) {
    url.searchParams.set("cat", String(categoryId));
  }
  url.searchParams.set("_fields", ARTICLE_CARD_FIELDS.join(","));

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Could not load popular posts (${response.status})`);
  }

  const parsedData: WPArticleSummaryResponse[] =
    WPArticleSummarySchema.array().parse(await response.json());

  return parsedData.map(wpArticleSummaryToCardData);
}
