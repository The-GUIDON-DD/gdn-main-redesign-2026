"use client";

import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import { useState } from "react";
import { mediaQueryOptions } from "@/lib/query-client";
import type { ArticleCardData } from "@/lib/types";
import { bylinesToP, formatDate, pubDateLink } from "@/lib/utils";

const FALLBACK_IMAGE = "https://picsum.photos/350/200";
type ARTICLECARD_VARIANTS = "horizontal" | "vertical";

function ArticleImage({
  featuredMedia,
  isHorizontal,
}: {
  featuredMedia: number;
  isHorizontal: boolean;
}) {
  const hasMedia = featuredMedia > 0;
  const { data: media, isPending } = useQuery(mediaQueryOptions(featuredMedia));
  const [failedSource, setFailedSource] = useState<string | null>(null);

  const displayedMedia =
    media && media.source_url !== failedSource ? media : null;

  const sizeClass = isHorizontal
    ? "col-start-1 col-end-2 aspect-[163/91]"
    : "aspect-[411/231]";

  return (
    <div
      className={`relative w-full overflow-hidden bg-slate-100 ${sizeClass}`}
    >
      {(!hasMedia || !isPending) && (
        <Image
          src={displayedMedia?.source_url ?? FALLBACK_IMAGE}
          width={350}
          height={200}
          alt={displayedMedia?.alt_text || "Article image"}
          onError={() => {
            if (displayedMedia) {
              setFailedSource(displayedMedia.source_url);
            }
          }}
          className="h-full w-full object-cover"
        />
      )}
    </div>
  );
}

export default function ArticleCard({
  article,
  variant = "vertical",
  withDate = true
}: {
  article: ArticleCardData;
  variant?: ARTICLECARD_VARIANTS;
  withDate?: boolean;
}) {
  const isHorizontal = variant === "horizontal";

  return (
    <article
      className={`w-full font-sans relative ${isHorizontal
        ? "h-[200px] grid grid-cols-2 gap-3"
        : ""
        }`}
    >
      <ArticleImage
        featuredMedia={article.featured_media}
        isHorizontal={isHorizontal}
      />
      <section className={`w-full grow col-start-2 col-end-3 flex flex-col justify-between ${!isHorizontal && "mt-4"}`}>
        <section className="w-full">
          <a
            href={`/${pubDateLink(article.pubDate)}/${article.slug}`}
            className="no-underline"
          >
            <h2 className={`font-tiempos-headline ${isHorizontal ? "text-md" : "text-xl"} font-bold mb-1 `}>
              {article.title}
            </h2>
          </a>
          <p
            className="uppercase text-xs my-2"
            dangerouslySetInnerHTML={{ __html: bylinesToP(article.authors) }}
          />
          <p className="text-xs text-[#4c4c4e]">{article.excerpt ?? ""}</p>
        </section>
        {withDate && <p
          className="text-[#4c4c4e] mt-6 uppercase font-bold text-xs"
          dangerouslySetInnerHTML={{ __html: formatDate(article.pubDate) }}
        />}
      </section>
    </article>
  );
}
