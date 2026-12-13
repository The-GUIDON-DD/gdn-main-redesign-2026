"use client";

import { useQuery } from "@tanstack/react-query";
import {
  categoryPostsQueryOptions,
  popularPostsQueryOptions,
} from "@/lib/query-client";
import type { Section } from "@/lib/types";
import HeroAndTopStories from "./hero-and-top-stories";
import LatestArticlesSection from "./latest-articles-section";
import MoreArticlesSection from "./more-articles-section";
import SectionHeader from "./section-header";

export default function SectionPageContent({ section }: { section: Section }) {
  const { data: postsPage } = useQuery(categoryPostsQueryOptions(section));
  const { data: popularPosts } = useQuery(popularPostsQueryOptions(section));

  const allPosts = postsPage?.posts ?? [];
  const popular = popularPosts ?? [];

  const heroArticle = allPosts[0];
  const latestArticles = allPosts.slice(1, 4);
  const moreArticles = allPosts.slice(4);

  return (
    <main className="w-full flex flex-col items-center">
      <SectionHeader section={section} />
      <HeroAndTopStories
        heroArticle={heroArticle}
        topStories={popular}
        section={section}
      />
      <LatestArticlesSection articles={latestArticles} />
      <MoreArticlesSection
        initialArticles={moreArticles}
        section={section}
        initialOffset={allPosts.length}
        initialHasMore={postsPage?.hasMore ?? false}
      />
    </main>
  );
}
