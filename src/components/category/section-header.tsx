import { sectionInfo } from "@/lib/constants";
import type { Section } from "@/lib/types";

export default function SectionHeader({ section }: { section: Section }) {
  const info = sectionInfo[section];

  return (
    <section
      style={{ backgroundColor: info.color }}
      className="w-full flex justify-center text-white px-4 md:px-8 lg:px-12 py-6 border-alt-black border-b-[0.5px]"
    >
      <div className="w-full max-w-[1280px] flex flex-col md:flex-row md:items-center gap-4 md:gap-6">
        <h1 className="font-tiempos-headline font-black text-4xl md:text-5xl shrink-0 leading-tight">
          {info.name}
        </h1>
        <p className="font-chivo text-sm md:text-base leading-relaxed text-white/95">
          {info.description}
        </p>
      </div>
    </section>
  );
}
