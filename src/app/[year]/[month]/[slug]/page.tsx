import Image from "next/image";
import TitleLine from "@/components/title-line";
import { HydrationBoundary, dehydrate } from "@tanstack/react-query";
import { FaFacebook, FaXTwitter, FaInstagram } from "react-icons/fa6";
import styles from "@/styles/article.module.css";
import {
  bylinesToP,
  chipFromCategory,
  formatDate,
  printTwoDigit,
} from "@/lib/utils";
import { notFound, redirect } from "next/navigation";
import OtherArticleSection from "@/components/article/other-article-section";
import {
  articleQueryOptions,
  getQueryClient,
  mediaQueryOptions,
} from "@/lib/query-client";
import { NotFoundError } from "@/lib/types";

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ year: string; month: string; slug: string }>;
}) {
  const { year, month, slug } = await params;
  const queryClient = getQueryClient();

  let article;
  try {
    article = await queryClient.fetchQuery(articleQueryOptions(slug));
  } catch (error) {
    if (error instanceof NotFoundError) {
      notFound();
    }
    throw error;
  }

  const date = new Date(article.pubDate);

  if (
    printTwoDigit(date.getMonth() + 1) !== month ||
    date.getFullYear().toString() !== year
  ) {
    redirect(
      `/${date.getFullYear()}/${printTwoDigit(date.getMonth() + 1)}/${slug}`,
    );
  }

  const media =
    article.featured_media > 0
      ? await queryClient
          .fetchQuery(mediaQueryOptions(article.featured_media))
          .catch(() => null)
      : null;

  const sectionSummary = {
    id: article.id,
    category: article.category,
    categories: article.categories,
  };

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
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
    </HydrationBoundary>
  );
}
