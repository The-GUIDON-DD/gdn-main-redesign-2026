"use client";

import { useQuery } from "@tanstack/react-query";
import TitleLine from "@/components/title-line";
import {
  homeDataQueryOptions,
  popularPostsQueryOptions,
} from "@/lib/query-client";
import { Section } from "@/lib/types";
import HeroBanner from "./hero-banner";
import LatestAndTopStories from "./latest-and-top-stories";
import SectionBlock from "./section-block";

const HOME_SECTIONS: Section[] = [
  Section.NEWS,
  Section.OPINION,
  Section.SPORTS,
  Section.BEYONDLOYOLA,
  Section.FEATURES,
  Section.INQUIRY,
  Section.SCITECH,
];

export default function HomePageContent() {
  const { data: homeData } = useQuery(homeDataQueryOptions());
  const { data: popularPosts } = useQuery(popularPostsQueryOptions());

  return (
    <main className="w-full flex flex-col items-center">
      <HeroBanner hero={homeData?.hero} />
      <LatestAndTopStories
        latestStories={homeData?.latest ?? []}
        topStories={popularPosts ?? []}
      />
      <section className="w-full py-6 flex flex-col">
        <section className="w-full px-4 md:px-[5%] lg:px-[10%]">
          <TitleLine title="Sections"/>
        </section>
        <div className="flex flex-col">
          {HOME_SECTIONS.map((section, ix) => (
            <SectionBlock key={section} section={section} bg={ix % 2 == 0 ? "#ffffff" : "#faf9f6"}/>
          ))}
        </div>
      </section>
    </main>
  );
}
