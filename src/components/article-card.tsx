"use client";

import { useQuery } from "@tanstack/react-query";
import { mediaQueryOptions } from "@/lib/query-client";
import { ArticleCardData } from "@/lib/types";
import { bylinesToP, formatDate, pubDateLink } from "@/lib/utils";
import Image from "next/image";

const FALLBACK_IMAGE = "https://picsum.photos/350/200";
type ARTICLECARD_VARIANTS = "horizontal" | "vertical";

export default function ArticleCard({
  article,
  variant = "vertical",
}: {
  article: ArticleCardData;
  variant?: ARTICLECARD_VARIANTS;
}) {
  const { data: media } = useQuery(mediaQueryOptions(article.featured_media));

  const isHorizontal = variant === "horizontal";

  return (
    <article
      className={`w-full font-sans relative ${isHorizontal
        ? "min-h-[300px] md:min-h-[300px] grid grid-cols-2 gap-3"
        : "min-h-[300px]"
        }`}
    >
      <Image
        src={media?.source_url ?? FALLBACK_IMAGE}
        width={350}
        height={200}
        alt={media?.alt_text || "Article image"}
        className={`w-full object-cover ${isHorizontal ? "h-[200px] md:h-full max-h-[260px] col-start-1 col-end-2" : "h-[200px]"
          }`}
      />
      <section className="w-full col-start-2 col-end-3 flex flex-col space-between">
        <section className="w-full">
          <a
            href={`/${pubDateLink(article.pubDate)}/${article.slug}`}
            className="no-underline"
          >
            <h2 className="font-tiempos-headline text-2xl font-bold mb-1">
              {article.title}
            </h2>
          </a>
          <p
            className="uppercase text-sm my-2"
            dangerouslySetInnerHTML={{ __html: bylinesToP(article.authors) }}
          />
          <p className="text-sm text-[#4c4c4e]">{article.excerpt ?? ""}</p>
        </section>
        <p
          className="text-[#4c4c4e] mt-6 uppercase font-bold"
          dangerouslySetInnerHTML={{ __html: formatDate(article.pubDate) }}
        />
      </section>
    </article>
  );
}
