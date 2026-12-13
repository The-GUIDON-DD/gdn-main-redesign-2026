import { HydrationBoundary, dehydrate } from "@tanstack/react-query";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SectionPageContent from "@/components/category/section-page-content";
import { getSectionFromSlug, sectionInfo } from "@/lib/constants";
import {
  categoryPostsQueryOptions,
  getQueryClient,
  mediaQueryOptions,
  popularPostsQueryOptions,
} from "@/lib/query-client";
import type { Section } from "@/lib/types";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ section: string }>;
}): Promise<Metadata> {
  const { section: sectionSlug } = await params;
  const section = getSectionFromSlug(sectionSlug);
  if (section === null) {
    return {
      title: "Section Not Found | The GUIDON",
    };
  }

  const info = sectionInfo[section];
  return {
    title: `${info.name} | The GUIDON`,
    description: info.description,
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section: sectionSlug } = await params;
  const section = getSectionFromSlug(sectionSlug);

  if (section === null) {
    notFound();
  }

  const queryClient = getQueryClient();

  const [postsPage] = await Promise.all([
    queryClient.query(categoryPostsQueryOptions(section as Section)),
    queryClient
      .query(popularPostsQueryOptions(section as Section))
      .catch(() => []),
  ]);

  const prefetchMediaPromises: Promise<unknown>[] = [];
  if (postsPage?.posts) {
    for (const post of postsPage.posts.slice(0, 4)) {
      if (post.featured_media > 0) {
        prefetchMediaPromises.push(
          queryClient
            .query(mediaQueryOptions(post.featured_media))
            .catch(() => null),
        );
      }
    }
  }

  await Promise.all(prefetchMediaPromises);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <SectionPageContent section={section as Section} />
    </HydrationBoundary>
  );
}
