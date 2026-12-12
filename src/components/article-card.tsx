"use client";

import { useQuery } from "@tanstack/react-query";
import { mediaQueryOptions } from "@/lib/query-client";
import { ArticleCardData } from "@/lib/types";
import { bylinesToP, formatDate, pubDateLink } from "@/lib/utils";
import Image from "next/image";

const FALLBACK_IMAGE = "https://picsum.photos/350/200";
type ARTICLECARD_VARIANTS = "horizontal" | "vertical";

export default function ArticleCard({ article, variant = "vertical" }: { article: ArticleCardData, variant: ARTICLECARD_VARIANTS }) {
  const { data: media } = useQuery(mediaQueryOptions(article.featured_media));

  return (
    <article className={`w-full font-sans ${variant === "horizontal" ? "h-[300px]" : "h-[500px]"} relative ${variant === "horizontal" && "columns-2"}`}>
      <Image
        src={media?.source_url ?? FALLBACK_IMAGE}
        width={350}
        height={200}
        alt={media?.alt_text || "Article image"}
        className={`w-full my-4 ${variant === "horizontal" ? "h-full" : "h-[200px]"} object-cover`}
      />
      <section className="w-full">
        <a
          href={`/${pubDateLink(article.pubDate)}/${article.slug}`}
          className="no-underline"
        >
          <h2 className="font-tiempos-headline text-2xl font-bold mb-5">
            {article.title}
          </h2>
        </a>
        <p
          className="uppercase text-sm my-4"
          dangerouslySetInnerHTML={{ __html: bylinesToP(article.authors) }}
        />
        <p className="text-sm text-[#4c4c4e]">{article.excerpt ?? ""}</p>
      </section>
      <p
        className="text-[#4c4c4e] mt-6 uppercase font-bold absolute bottom-0"
        dangerouslySetInnerHTML={{ __html: formatDate(article.pubDate) }}
      />
    </article>
  );
}
