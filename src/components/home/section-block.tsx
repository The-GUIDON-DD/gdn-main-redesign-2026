"use client";

import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import Link from "next/link";
import ArticleCard from "@/components/article-card";
import { sectionInfo } from "@/lib/constants";
import { categoryPostsQueryOptions } from "@/lib/query-client";
import { type ArticleCardData, Section } from "@/lib/types";
import { chipFromSection, pubDateLink } from "@/lib/utils";

function CompactTextArticle({ article }: { article: ArticleCardData }) {
  const href = `/${pubDateLink(article.pubDate)}/${article.slug}`;
  const authorsText = article.authors
    .map((a) => a.display_name.toUpperCase())
    .join(" AND ");
  const dateText = dayjs(article.pubDate).format("MMMM D, YYYY").toUpperCase();

  return (
    <article className="py-3 first:pt-0 last:pb-0 flex flex-col gap-1.5">
      <Link href={href} className="group">
        <h3 className="font-tiempos-headline font-bold text-base leading-snug text-[#101212] group-hover:text-[#1c4480] transition-colors">
          {article.title}
        </h3>
      </Link>
      <p className="font-roboto text-[11px] text-[#4c4c4e] uppercase">
        {authorsText ? (
          <>
            BY <span className="font-bold text-[#1c4480]">{authorsText}</span>{" "}
            •{" "}
          </>
        ) : null}
        {dateText}
      </p>
    </article>
  );
}

export default function SectionBlock({ section, bg = "white" }: { section: Section, bg?: string }) {
  const { data: postsPage } = useQuery(categoryPostsQueryOptions(section, 0, 8));
  const articles = (postsPage?.posts ?? []).slice(0, 8);
  const info = sectionInfo[section];

  if (articles.length === 0) {
    return null;
  }

  return (
    <section className={`w-full px-4 md:px-[5%] lg:px-[10%] py-6 bg-[${bg}]`}>
      <div className="flex items-center justify-between mb-6">
        {chipFromSection(section)}
        <Link
          href={`/category/${info.slug}`}
          className="font-chivo text-xs font-bold uppercase text-[#101212] hover:text-[#1c4480] transition-colors"
        >
          SEE ALL
        </Link>
      </div>

      {/* Desktop layout */}
      {(
        <div className="hidden lg:grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 flex flex-col gap-6">
            {articles.slice(0, 2).map((article) => (
              <ArticleCard
                key={article.id}
                article={article}
                variant="horizontal"
                withDate
                compact
              />
            ))}
          </div>

          <div className="lg:col-span-3 border border-t-0 border-b-0 border-r-black border-l-black px-6">
            {articles[2] && (
              <ArticleCard
                article={articles[2]}
                variant="vertical"
                withDate
              />
            )}
          </div>

          <div className="lg:col-span-4 flex flex-col divide-y divide-black">
            {articles.slice(3, 8).map((article) => (
              <CompactTextArticle key={article.id} article={article} />
            ))}
          </div>
        </div>
      )}

      {/* Mobile layout */}
      <div className="lg:hidden flex flex-col gap-4">
        {articles[0] && (
          <ArticleCard
            article={articles[0]}
            variant="horizontal"
            withDate={false}
            hideExcerpt
            compact
          />
        )}
        {articles.length > 1 && (
          <div className="flex flex-col divide-y divide-[#e9e6e3] border-t border-[#e9e6e3] pt-2">
            {articles.slice(1).map((article) => (
              <CompactTextArticle key={article.id} article={article} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
