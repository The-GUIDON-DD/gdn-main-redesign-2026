"use client";

import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import TitleLine from "@/components/title-line";
import { sectionInfo } from "@/lib/constants";
import { mediaQueryOptions } from "@/lib/query-client";
import type { ArticleCardData, Section } from "@/lib/types";
import { bylinesToP, formatDate, printTwoDigit, pubDateLink } from "@/lib/utils";
import dayjs from "dayjs";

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
  const displayedTopStories = topStories.slice(0, 7);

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

        <aside className="lg:w-1/2 bg-[#e9e6e3] p-6 flex flex-col gap-6">
          <TitleLine title={`Top ${sectionName} Stories`} />

          {displayedTopStories.length > 0 ? (
            <div className="flex flex-col gap-6">
              {displayedTopStories.map((story, index) => {
                const authorsText = story.authors
                  .map((a) => a.display_name.toUpperCase())
                  .join(" AND ");
                const dateText = dayjs(story.pubDate)
                  .format("MMMM D, YYYY")
                  .toUpperCase();

                return (
                  <article
                    key={story.id}
                    className="flex items-start gap-4"
                  >
                    <span className="font-chivo font-black text-2xl text-[#1c4480] shrink-0 leading-none pt-0.5">
                      {printTwoDigit(index + 1)}
                    </span>
                    <div className="flex flex-col gap-1 min-w-0">
                      <Link
                        href={`/${pubDateLink(story.pubDate)}/${story.slug}`}
                        className="group"
                      >
                        <h3 className="font-tiempos-headline font-bold text-base leading-snug text-[#101212] group-hover:text-[#1c4480] transition-colors line-clamp-2">
                          {story.title}
                        </h3>
                      </Link>
                      <p className="font-roboto text-xs text-[#4c4c4e] uppercase truncate">
                        {authorsText ? `BY ${authorsText} • ` : ""}
                        {dateText}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <p className="font-chivo text-xs text-[#898989]">
              No top stories at this time.
            </p>
          )}
        </aside>
      </div>
    </section>
  );
}
