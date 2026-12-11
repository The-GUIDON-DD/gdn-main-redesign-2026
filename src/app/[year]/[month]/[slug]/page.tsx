import { HydrationBoundary, dehydrate } from "@tanstack/react-query";
import { notFound, redirect } from "next/navigation";
import ArticleContent from "@/components/article/article-content";
import {
  articleQueryOptions,
  getQueryClient,
  mediaQueryOptions,
  otherStaffArticlesQueryOptions,
  relatedArticlesQueryOptions,
} from "@/lib/query-client";
import { NotFoundError } from "@/lib/types";
import { printTwoDigit } from "@/lib/utils";

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ year: string; month: string; slug: string }>;
}) {
  const { year, month, slug } = await params;
  const queryClient = getQueryClient();

  let article;
  try {
    article = await queryClient.query(articleQueryOptions(slug));
  } catch (error) {
    if (error instanceof NotFoundError) {
      notFound();
    }
    throw error;
  }

  const date = new Date(article.pubDate);

  if (
    printTwoDigit(date.getMonth() + 1) !== month ||
    date.getFullYear().toString() !== year
  ) {
    redirect(
      `/${date.getFullYear()}/${printTwoDigit(date.getMonth() + 1)}/${slug}`,
    );
  }

  const sectionSummary = {
    id: article.id,
    category: article.category,
    categories: article.categories,
  };

  const prefetchPromises: Promise<unknown>[] = [
    queryClient
      .query(relatedArticlesQueryOptions(sectionSummary))
      .catch(() => null),
    queryClient
      .query(otherStaffArticlesQueryOptions(sectionSummary))
      .catch(() => null),
  ];

  if (article.featured_media > 0) {
    prefetchPromises.push(
      queryClient
        .query(mediaQueryOptions(article.featured_media))
        .catch(() => null),
    );
  }

  await Promise.all(prefetchPromises);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <ArticleContent slug={slug} />
    </HydrationBoundary>
  );
}
