"use client";

import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import TitleLine from "@/components/title-line";
import { mediaQueryOptions } from "@/lib/query-client";
import type { ArticleCardData } from "@/lib/types";
import { bylinesToP, chipFromCategory, formatDate, pubDateLink } from "@/lib/utils";

const FALLBACK_IMAGE = "https://picsum.photos/411/231";

function LatestArticleCardImage({ featuredMedia }: { featuredMedia: number }) {
  const hasMedia = featuredMedia > 0;
  const { data: media, isPending } = useQuery(mediaQueryOptions(featuredMedia));
  const [failedSource, setFailedSource] = useState<string | null>(null);

  const displayedMedia =
    media && media.source_url !== failedSource ? media : null;

  return (
    <div className="relative w-full aspect-[411/231] overflow-hidden bg-slate-100">
      {(!hasMedia || !isPending) && (
        <Image
          src={displayedMedia?.source_url ?? FALLBACK_IMAGE}
          alt={displayedMedia?.alt_text || "Article image"}
          fill
          sizes="(max-width: 768px) 100vw, 411px"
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

export default function LatestArticlesSection({
  articles,
}: {
  articles: ArticleCardData[];
}) {
  if (articles.length === 0) {
    return null;
  }

  return (
    <section className="w-full px-4 md:px-[5%] lg:px-[10%] py-6 flex flex-col gap-6">
      <TitleLine title="Latest Articles" />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        {articles.map((article) => {
          const categoryChip = chipFromCategory(article.category);

          return (
            <article
              key={article.id}
              className="flex flex-col gap-4 font-sans"
            >
              <Link
                href={`/${pubDateLink(article.pubDate)}/${article.slug}`}
                className="block group"
              >
                <LatestArticleCardImage
                  featuredMedia={article.featured_media}
                />
              </Link>

              <div className="flex flex-col gap-3">
                <Link
                  href={`/${pubDateLink(article.pubDate)}/${article.slug}`}
                  className="group"
                >
                  <h3 className="font-tiempos-headline font-bold text-2xl leading-snug text-[#101212] group-hover:text-[#1c4480] transition-colors line-clamp-3">
                    {article.title}
                  </h3>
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
                  <p className="font-roboto text-xs leading-relaxed text-[#4c4c4e] line-clamp-4">
                    {article.excerpt}
                  </p>
                )}

                <p
                  className="font-roboto uppercase text-xs text-[#4c4c4e]"
                  dangerouslySetInnerHTML={{
                    __html: formatDate(article.pubDate),
                  }}
                />

                {categoryChip && (
                  <div className="pt-1">{categoryChip}</div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
