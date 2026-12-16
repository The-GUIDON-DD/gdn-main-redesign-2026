import {
  QueryClient,
  defaultShouldDehydrateQuery,
  queryOptions,
} from "@tanstack/react-query";
import {
  retrieveArticleFromSlug,
  retrieveCategoryPosts,
  retrieveHomeData,
  retrieveMediaFromID,
  retrieveOtherStaffArticles,
  retrievePopularPosts,
  retrieveRelatedArticles,
} from "./fetchers";
import type { ArticleData } from "./types";

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000,
      },
      dehydrate: {
        shouldDehydrateQuery: (query) =>
          defaultShouldDehydrateQuery(query) ||
          query.state.status === "pending",
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined;

export function getQueryClient() {
  if (!browserQueryClient) {
    browserQueryClient = makeQueryClient();
  }
  return browserQueryClient;
}

export function articleQueryOptions(slug: string) {
  return queryOptions({
    queryKey: ["article", slug],
    queryFn: () => retrieveArticleFromSlug(slug),
  });
}

export function mediaQueryOptions(mediaId: number) {
  return queryOptions({
    queryKey: ["media", mediaId],
    queryFn: () => retrieveMediaFromID(mediaId),
    enabled: mediaId > 0,
  });
}

export function relatedArticlesQueryOptions(
  article: Pick<ArticleData, "id" | "category">,
  count = 3,
) {
  return queryOptions({
    queryKey: ["related-articles", article.id, article.category, count],
    queryFn: () => retrieveRelatedArticles(article, count),
  });
}

export function otherStaffArticlesQueryOptions(
  article: Pick<ArticleData, "id" | "categories">,
  count = 3,
) {
  return queryOptions({
    queryKey: ["other-staff-articles", article.id, article.categories, count],
    queryFn: () => retrieveOtherStaffArticles(article, count),
  });
}

export function categoryPostsQueryOptions(
  categoryId: number,
  pageOffset = 0,
  pageSize = 14,
) {
  return queryOptions({
    queryKey: ["category-posts", categoryId, pageOffset, pageSize],
    queryFn: () => retrieveCategoryPosts(categoryId, pageOffset, pageSize),
  });
}

export function popularPostsQueryOptions(categoryId?: number) {
  return queryOptions({
    queryKey: ["popular-posts", categoryId],
    queryFn: () => retrievePopularPosts(categoryId),
  });
}

export function homeDataQueryOptions() {
  return queryOptions({
    queryKey: ["home-data"],
    queryFn: () => retrieveHomeData(),
  });
}
