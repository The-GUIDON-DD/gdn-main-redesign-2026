"use client";

import Image from "next/image";
import TitleLine from "@/components/title-line";
import { FaFacebook, FaXTwitter, FaInstagram } from "react-icons/fa6";
import styles from "@/styles/article.module.css";
import { bylinesToP, chipFromCategory, formatDate } from "@/lib/utils";
import OtherArticleSection from "@/components/article/other-article-section";
import { articleQueryOptions, mediaQueryOptions } from "@/lib/query-client";
import { useQuery } from "@tanstack/react-query";

interface ArticleContentProps {
  slug: string;
}

export default function ArticleContent({ slug }: ArticleContentProps) {
  const { data: article } = useQuery(articleQueryOptions(slug));
  const featuredMediaId = article?.featured_media ?? 0;
  const { data: media } = useQuery(mediaQueryOptions(featuredMediaId));

  if (!article) {
    return null;
  }

  const sectionSummary = {
    id: article.id,
    category: article.category,
    categories: article.categories,
  };

  return (
    <main className="flex flex-col flex-nowrap items-stretch py-8 px-[20%]">
      <section className="flex flex-row gap-2 pb-2">
        {article.categories.map((catID: number) => (
          <div key={catID}>{chipFromCategory(catID)}</div>
        ))}
      </section>
      <section className="pb-4 pt-6 border-y border-black flex flex-col">
        <h1 className="font-tiempos-headline text-5xl font-bold text-[#101212]">
          {article.title}
        </h1>
        <section className="flex justify-between mt-3">
          <section>
            <p
              className="p-0 m-0"
              dangerouslySetInnerHTML={{
                __html: bylinesToP(article.authors),
              }}
            />
            <p
              className="p-0 m-0 text-[#4c4c4e]"
              dangerouslySetInnerHTML={{
                __html: formatDate(article.pubDate),
              }}
            />
          </section>
          <section className="flex items-center gap-2">
            <p>Share to: </p>
            <a href="#">
              <FaFacebook color="#1c4480" />
            </a>
            <a href="#">
              <FaXTwitter color="#1c4480" />
            </a>
            <a href="#">
              <FaInstagram color="#1c4480" />
            </a>
          </section>
        </section>
      </section>
      <section className="flex flex-col flex-nowrap items-stretch mt-4 border-black border-b pb-4 mb-8">
        <Image
          src={media?.source_url ?? "https://picsum.photos/1000/550"}
          width={1000}
          height={550}
          className="w-full"
          alt={media?.alt_text || "Article image"}
        />
        {media?.caption && (
          <p className="text-[#4c4c4e] mt-1">{media.caption}</p>
        )}
      </section>
      <section
        className={`my-4 ${styles.articleSection}`}
        dangerouslySetInnerHTML={{ __html: article.content }}
      />
      <TitleLine title="Related Articles" />
      <OtherArticleSection article={sectionSummary} variant="related" />
      <TitleLine title="From Other Staffs" />
      <OtherArticleSection article={sectionSummary} variant="other-staffs" />
    </main>
  );
}
