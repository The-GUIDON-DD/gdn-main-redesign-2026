"use client";

import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { mediaQueryOptions } from "@/lib/query-client";
import type { ArticleCardData } from "@/lib/types";
import {
  bylinesToP,
  chipFromCategory,
  formatDate,
  pubDateLink,
} from "@/lib/utils";

const FALLBACK_HERO_IMAGE = "https://picsum.photos/845/472";

function HeroBannerImage({ featuredMedia }: { featuredMedia: number }) {
  const hasMedia = featuredMedia > 0;
  const { data: media, isPending } = useQuery(mediaQueryOptions(featuredMedia));
  const [failedSource, setFailedSource] = useState<string | null>(null);

  const displayedMedia =
    media && media.source_url !== failedSource ? media : null;

  return (
    <div className="relative w-full h-full min-h-[220px] aspect-[845/472] overflow-hidden bg-slate-100">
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

export default function HeroBanner({
  hero,
}: {
  hero?: ArticleCardData;
}) {
  if (!hero) {
    return null;
  }

  const href = `/${pubDateLink(hero.pubDate)}/${hero.slug}`;

  return (
    <section className="w-full px-0 md:px-[5%] lg:px-[10%] md:pt-6 pb-2">
      <article className="flex flex-col lg:flex-row items-stretch bg-[#faf9f6]">
        <Link href={href} className="lg:w-[64%] lg:shrink-0 block group">
          <HeroBannerImage featuredMedia={hero.featured_media} />
        </Link>

        <div className="lg:w-[36%] p-6 lg:p-8 flex flex-col justify-center gap-3">
          {chipFromCategory(hero.category)}

          <Link href={href} className="group">
            <h1 className="font-tiempos-headline font-black text-2xl md:text-[28px] lg:text-[30px] leading-tight text-[#101212] group-hover:text-[#1c4480] transition-colors">
              {hero.title}
            </h1>
          </Link>

          <div className="flex flex-col gap-1">
            {hero.authors.length > 0 && (
              <p
                className="font-roboto uppercase text-xs text-[#101212]"
                dangerouslySetInnerHTML={{
                  __html: bylinesToP(hero.authors),
                }}
              />
            )}
            <p
              className="font-roboto uppercase text-xs text-[#4c4c4e]"
              dangerouslySetInnerHTML={{
                __html: formatDate(hero.pubDate),
              }}
            />
          </div>

          {hero.excerpt && (
            <p className="hidden lg:block font-roboto text-xs leading-relaxed text-[#4c4c4e] line-clamp-5 mt-1">
              {hero.excerpt}
            </p>
          )}
        </div>
      </article>
    </section>
  );
}
