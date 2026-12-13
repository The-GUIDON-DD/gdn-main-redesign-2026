"use client";

import TitleLine from "@/components/title-line";
import type { ArticleCardData } from "@/lib/types";
import ArticleCard from "../article-card";
import { chipFromCategory } from "@/lib/utils";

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
            <ArticleCard article={article} />
          );
        })}
      </div>
    </section>
  );
}
