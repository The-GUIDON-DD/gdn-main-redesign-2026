"use client";

import ArticleCard from "@/components/article-card";
import { Spinner } from "@/components/ui/spinner";
import {
  otherStaffArticlesQueryOptions,
  relatedArticlesQueryOptions,
} from "@/lib/query-client";
import type { ArticleCardData, ArticleData } from "@/lib/types";
import { useQuery } from "@tanstack/react-query";

export default function OtherArticleSection({
  article,
  variant,
}: {
  article: Pick<ArticleData, "id" | "category" | "categories">;
  variant: "related" | "other-staffs";
}) {
  const {
    data: relatedData,
    isError: isRelatedError,
    isPending: isRelatedPending,
  } = useQuery({
    ...relatedArticlesQueryOptions(article),
    enabled: variant === "related",
  });

  const {
    data: otherData,
    isError: isOtherError,
    isPending: isOtherPending,
  } = useQuery({
    ...otherStaffArticlesQueryOptions(article),
    enabled: variant === "other-staffs",
  });

  const data = variant === "related" ? relatedData : otherData;
  const isError = variant === "related" ? isRelatedError : isOtherError;
  const isPending = variant === "related" ? isRelatedPending : isOtherPending;

  if (isError) {
    return <p>Failed to load articles.</p>;
  }
  if (isPending || !data) {
    return (
      <section className="w-full h-20 flex items-center justify-center mt-4 mb-8">
        <Spinner />
      </section>
    );
  }

  return (
    <section className="flex w-full overflow-x-scroll columns-[30vw] gap-4 mt-4 mb-8">
      {data.map((post: ArticleCardData) => (
        <ArticleCard key={post.id} article={post} />
      ))}
    </section>
  );
}
