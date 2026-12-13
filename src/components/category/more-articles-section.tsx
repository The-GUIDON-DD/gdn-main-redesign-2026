"use client";

import ArticleCard from "../article-card";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import TitleLine from "@/components/title-line";
import { Button } from "@/components/ui/button";
import { retrieveCategoryPosts } from "@/lib/fetchers";
import { mediaQueryOptions } from "@/lib/query-client";
import type { ArticleCardData, Section } from "@/lib/types";
import { bylinesToP, chipFromCategory, pubDateLink } from "@/lib/utils";

const LOAD_MORE_PAGE_SIZE = 10;
const FALLBACK_THUMB = "https://picsum.photos/326/182";

function MoreArticleThumbnail({ featuredMedia }: { featuredMedia: number }) {
  const hasMedia = featuredMedia > 0;
  const { data: media, isPending } = useQuery(mediaQueryOptions(featuredMedia));
  const [failedSource, setFailedSource] = useState<string | null>(null);

  const displayedMedia =
    media && media.source_url !== failedSource ? media : null;

  return (
    <div className="relative w-full sm:w-[326px] h-[182px] shrink-0 overflow-hidden bg-[#e9e6e3]">
      {(!hasMedia || !isPending) && (
        <Image
          src={displayedMedia?.source_url ?? FALLBACK_THUMB}
          alt={displayedMedia?.alt_text || "Article thumbnail"}
          fill
          sizes="(max-width: 640px) 100vw, 326px"
          onError={() => {
            if (displayedMedia) {
              setFailedSource(displayedMedia.source_url);
            }
          }}
          className="object-cover"
        />
      )}
    </div>
  );
}

function MoreArticleCard({ article }: { article: ArticleCardData }) {
  const categoryChip = chipFromCategory(article.category);

  return (
    <article className="flex flex-col sm:flex-row gap-4 items-start w-full">
      <Link
        href={`/${pubDateLink(article.pubDate)}/${article.slug}`}
        className="block group shrink-0 w-full sm:w-auto"
      >
        <MoreArticleThumbnail featuredMedia={article.featured_media} />
      </Link>
      <div className="flex flex-col gap-2 min-w-0 grow">
        {categoryChip && <div>{categoryChip}</div>}
        <Link
          href={`/${pubDateLink(article.pubDate)}/${article.slug}`}
          className="group"
        >
          <h4 className="font-tiempos-headline font-bold text-base leading-snug text-[#101212] group-hover:text-[#1c4480] transition-colors line-clamp-2">
            {article.title}
          </h4>
        </Link>
        {article.authors.length > 0 && (
          <p
            className="font-roboto uppercase text-xs text-[#101212]"
            dangerouslySetInnerHTML={{
              __html: bylinesToP(article.authors),
            }}
          />
        )}
        {article.excerpt && (
          <p className="font-roboto text-xs leading-relaxed text-[#101212] line-clamp-3">
            {article.excerpt}
          </p>
        )}
      </div>
    </article>
  );
}

export default function MoreArticlesSection({
  initialArticles,
  section,
  initialOffset = 14,
  initialHasMore = true,
}: {
  initialArticles: ArticleCardData[];
  section: Section;
  initialOffset?: number;
  initialHasMore?: boolean;
}) {
  const {
    data,
    isFetchingNextPage,
    isFetchNextPageError,
    hasNextPage,
    fetchNextPage,
  } = useInfiniteQuery({
    queryKey: ["category-more-articles", section],
    initialPageParam: initialOffset,
    queryFn: ({ pageParam }) =>
      retrieveCategoryPosts(section, pageParam, LOAD_MORE_PAGE_SIZE),
    getNextPageParam: (lastPage, pages) => {
      if (!lastPage.hasMore) return undefined;
      const loadedInPages = pages.reduce(
        (sum, p) => sum + (p?.posts?.length ?? 0),
        0,
      );
      return initialOffset + loadedInPages;
    },
    // Don't auto-fetch the first page because initialArticles (articles[4..13]) are already provided
    enabled: false,
  });

  const appendedArticles = data?.pages.flatMap((p) => p.posts) ?? [];
  const allMoreArticles = [...initialArticles, ...appendedArticles];

  if (allMoreArticles.length === 0) {
    return null;
  }

  // Can load more if we haven't started infinite query yet (and initialHasMore is true) OR if hasNextPage is true
  const canLoadMore = data ? hasNextPage : initialHasMore;

  return (
    <section className="w-full bg-[#faf9f6] flex justify-center py-6 px-4 md:px-[5%] lg:px-[10%]">
      <div className="w-full flex flex-col items-center gap-6">
        <div className="w-full">
          <TitleLine title="More Articles" />
        </div>

        <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {allMoreArticles.map((article) => (
            <ArticleCard key={article.id} article={article} variant="horizontal" withDate={false} />
          ))}
        </div>

        {canLoadMore && (
          <div className="mt-2 flex flex-col items-center">
            <Button
              type="button"
              onClick={() => void fetchNextPage()}
              disabled={isFetchingNextPage}
              className="bg-[#6a91cd] hover:bg-[#587eb7] text-white font-chivo font-bold text-sm px-4 py-2 rounded-xs disabled:opacity-60 cursor-pointer"
            >
              {isFetchingNextPage ? "Loading More…" : "Load More Articles"}
            </Button>
            {isFetchNextPageError && (
              <p
                role="alert"
                className="mt-3 text-center text-xs text-red-700 font-chivo"
              >
                Could not load more articles. Please try again.
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
