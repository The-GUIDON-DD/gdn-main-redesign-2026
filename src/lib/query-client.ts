import {
  QueryClient,
  defaultShouldDehydrateQuery,
  isServer,
  queryOptions,
} from "@tanstack/react-query";
import {
  retrieveArticleFromSlug,
  retrieveMediaFromID,
  retrieveOtherStaffArticles,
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
  if (isServer) {
    return makeQueryClient();
  }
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
    retry: false,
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
