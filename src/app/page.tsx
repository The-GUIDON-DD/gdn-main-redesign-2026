import { HydrationBoundary, dehydrate } from "@tanstack/react-query";
import HomePageContent from "@/components/home/home-page-content";
import {
  categoryPostsQueryOptions,
  getQueryClient,
  homeDataQueryOptions,
  mediaQueryOptions,
  popularPostsQueryOptions,
} from "@/lib/query-client";
import { Section } from "@/lib/types";

const HOME_SECTIONS: Section[] = [
  Section.NEWS,
  Section.OPINION,
  Section.SPORTS,
  Section.BEYONDLOYOLA,
  Section.FEATURES,
  Section.INQUIRY,
  Section.SCITECH,
];

export default async function Home() {
  const queryClient = getQueryClient();

  const [homeData, , ...sectionPages] = await Promise.all([
    queryClient.query(homeDataQueryOptions()).catch(() => null),
    queryClient.query(popularPostsQueryOptions()).catch(() => []),
    ...HOME_SECTIONS.map((section) =>
      queryClient
        .query(categoryPostsQueryOptions(section, 0, 6))
        .catch(() => null),
    ),
  ]);

  const mediaIds = new Set<number>();

  if (homeData) {
    for (const article of [homeData.hero, ...homeData.latest.slice(0, 3)]) {
      if (article.featured_media > 0) {
        mediaIds.add(article.featured_media);
      }
    }
  }

  HOME_SECTIONS.forEach((section, index) => {
    const page = sectionPages[index];
    if (!page?.posts) return;
    const imageCount = section === Section.OPINION ? 1 : 3;
    for (const post of page.posts.slice(0, imageCount)) {
      if (post.featured_media > 0) {
        mediaIds.add(post.featured_media);
      }
    }
  });

  await Promise.all(
    Array.from(mediaIds).map((id) =>
      queryClient.query(mediaQueryOptions(id)).catch(() => null),
    ),
  );

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <HomePageContent />
    </HydrationBoundary>
  );
}
