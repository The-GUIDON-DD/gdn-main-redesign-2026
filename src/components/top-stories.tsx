"use client";

import dayjs from "dayjs";
import Link from "next/link";
import TitleLine from "@/components/title-line";
import { sectionInfo } from "@/lib/constants";
import type { ArticleCardData, Section } from "@/lib/types";
import { printTwoDigit, pubDateLink } from "@/lib/utils";

export default function TopStories({
  title,
  stories,
  showCategory = false,
  desktopLimit = 7,
  mobileLimit = 7,
  className = "",
}: {
  title: string;
  stories: ArticleCardData[];
  showCategory?: boolean;
  desktopLimit?: number;
  mobileLimit?: number;
  className?: string;
}) {
  const maxLimit = Math.max(desktopLimit, mobileLimit);
  const displayedStories = stories.slice(0, maxLimit);

  return (
    <aside className={`bg-[#e9e6e3] p-6 flex flex-col gap-6 ${className}`}>
      <TitleLine title={title} />

      {displayedStories.length > 0 ? (
        <div className="flex flex-col gap-6">
          {displayedStories.map((story, index) => {
            const authorsText = story.authors
              .map((a) => a.display_name.toUpperCase())
              .join(" AND ");
            const dateText = dayjs(story.pubDate)
              .format("MMMM D, YYYY")
              .toUpperCase();

            const categoryInfo =
              showCategory && story.category in sectionInfo
                ? sectionInfo[story.category as Section]
                : null;

            const visibilityClass =
              index >= mobileLimit && index < desktopLimit
                ? "hidden lg:flex"
                : index >= desktopLimit && index < mobileLimit
                  ? "flex lg:hidden"
                  : "flex";

            return (
              <article
                key={story.id}
                className={`${visibilityClass} items-start gap-4`}
              >
                <span className="font-chivo font-black text-2xl text-[#1c4480] shrink-0 leading-none pt-0.5">
                  {printTwoDigit(index + 1)}
                </span>
                <div className="flex flex-col gap-1 min-w-0">
                  {categoryInfo && (
                    <span
                      style={{ color: categoryInfo.color }}
                      className="font-chivo font-bold text-[0.4rem] uppercase leading-none"
                    >
                      {categoryInfo.name}
                    </span>
                  )}
                  <Link
                    href={`/${pubDateLink(story.pubDate)}/${story.slug}`}
                    className="group"
                  >
                    <h3 className="font-tiempos-headline font-bold text-base leading-snug text-[#101212] group-hover:text-[#1c4480] transition-colors line-clamp-2">
                      {story.title}
                    </h3>
                  </Link>
                  <p className="font-roboto text-xs text-[#4c4c4e] uppercase line-clamp-2">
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
  );
}
