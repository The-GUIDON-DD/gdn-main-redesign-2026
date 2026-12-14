"use client";

import ArticleCard from "@/components/article-card";
import TitleLine from "@/components/title-line";
import TopStories from "@/components/top-stories";
import type { ArticleCardData } from "@/lib/types";

export default function LatestAndTopStories({
  latestStories,
  topStories,
}: {
  latestStories: ArticleCardData[];
  topStories: ArticleCardData[];
}) {
  const displayedLatest = latestStories.slice(0, 3);

  return (
    <section className="w-full py-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 flex flex-col gap-6 pl-4 md:pl-[5%] lg:pl-[10%]">
          <TitleLine title="Latest Stories" />

          {displayedLatest.length > 0 ? (
            <div className="flex flex-col divide-y divide-[#e9e6e3]">
              {displayedLatest.map((article, idx) => (
                <div
                  key={article.id}
                  className={idx === 0 ? "pb-6" : "py-6"}
                >
                  <ArticleCard
                    article={article}
                    variant="horizontal"
                    withDate={false}
                    showCategoryChip
                    hideExcerptOnMobile
                    compact
                  />
                </div>
              ))}
            </div>
          ) : (
            <p className="font-chivo text-sm text-[#898989]">
              No latest stories found.
            </p>
          )}
        </div>

        <div className="lg:col-span-4 pr-0 md:pr-[5%] lg:pr-[10%]">
          <TopStories
            title="Top Stories"
            stories={topStories}
            showCategory
            desktopLimit={7}
            mobileLimit={5}
          />
        </div>
      </div>
    </section>
  );
}
