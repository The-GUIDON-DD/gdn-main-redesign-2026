"use client";

import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import TopStories from "@/components/top-stories";
import { sectionInfo } from "@/lib/constants";
import { mediaQueryOptions } from "@/lib/query-client";
import type { ArticleCardData, Section } from "@/lib/types";
import { bylinesToP, formatDate, pubDateLink } from "@/lib/utils";

const FALLBACK_HERO_IMAGE = "https://picsum.photos/845/472";

function HeroImage({ featuredMedia }: { featuredMedia: number }) {
  const hasMedia = featuredMedia > 0;
  const { data: media, isPending } = useQuery(mediaQueryOptions(featuredMedia));
  const [failedSource, setFailedSource] = useState<string | null>(null);

  const displayedMedia =
    media && media.source_url !== failedSource ? media : null;

  return (
    <div className="relative w-full aspect-[845/472] overflow-hidden bg-slate-100">
      {(!hasMedia || !isPending) && (
        <Image
          src={displayedMedia?.source_url ?? FALLBACK_HERO_IMAGE}
          alt={displayedMedia?.alt_text || "Hero article image"}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 845px"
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

export default function HeroAndTopStories({
  heroArticle,
  topStories,
  section,
}: {
  heroArticle?: ArticleCardData;
  topStories: ArticleCardData[];
  section: Section;
}) {
  const sectionName = sectionInfo[section]?.name ?? "Section";

  return (
    <section className="w-full px-4 md:px-[5%] lg:px-[10%] py-6">
      <div className="flex flex-col lg:flex-row items-stretch gap-6">
        {heroArticle ? (
          <article className="lg:w-1/2 lg:shrink-0 flex flex-col bg-[#faf9f6]">
            <Link
              href={`/${pubDateLink(heroArticle.pubDate)}/${heroArticle.slug}`}
              className="block group"
            >
              <HeroImage featuredMedia={heroArticle.featured_media} />
            </Link>
            <div className="flex flex-col gap-4 p-6 grow justify-between">
              <div className="flex flex-col gap-4">
                <Link
                  href={`/${pubDateLink(heroArticle.pubDate)}/${heroArticle.slug}`}
                  className="group"
                >
                  <h2 className="font-tiempos-headline font-black text-2xl md:text-[32px] leading-tight text-[#101212] group-hover:text-[#1c4480] transition-colors">
                    {heroArticle.title}
                  </h2>
                </Link>
                {heroArticle.authors.length > 0 && (
                  <p
                    className="font-roboto uppercase text-xs text-[#101212]"
                    dangerouslySetInnerHTML={{
                      __html: bylinesToP(heroArticle.authors),
                    }}
                  />
                )}
                {heroArticle.excerpt && (
                  <p className="font-roboto text-xs leading-relaxed text-[#4c4c4e] line-clamp-5">
                    {heroArticle.excerpt}
                  </p>
                )}
              </div>
              <p
                className="font-roboto uppercase text-xs text-[#4c4c4e]"
                dangerouslySetInnerHTML={{
                  __html: formatDate(heroArticle.pubDate),
                }}
              />
            </div>
          </article>
        ) : (
          <div className="lg:w-1/2 lg:shrink-0 h-96 bg-[#faf9f6] flex items-center justify-center">
            <p className="font-chivo text-sm text-[#898989]">No articles found.</p>
          </div>
        )}

        <TopStories
          title={`Top ${sectionName} Stories`}
          stories={topStories}
          className="lg:w-1/2"
        />
      </div>
    </section>
  );
}
