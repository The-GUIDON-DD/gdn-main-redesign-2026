import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import dayjs from "dayjs";
import { Section, WPResponse, Article, Author } from "./types";
import { sectionInfo } from "./constants";
import Chip from "@/components/chip";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

function wrapAuthorInSpans(author: string) {
  return "<span class='font-bold text-[#1c4480]'>" + author + "</span>";
}

export function bylinesToP(authors: Author[]) {
  const names = authors.map((author) => author.display_name);
  if (names.length === 0) return "";
  if (names.length === 1) return "By " + wrapAuthorInSpans(names[0]);
  if (names.length === 2)
    return (
      "By " +
      wrapAuthorInSpans(names[0]) +
      " and " +
      wrapAuthorInSpans(names[1])
    );
  else {
    return (
      "By " +
      names.slice(0, -1).map(wrapAuthorInSpans).join(", ") +
      ", and " +
      wrapAuthorInSpans(names[names.length - 1])
    );
  }
}

export function printTwoDigit(num: number) {
  if (num < 10) return "0" + num;
  return num.toString();
}

export function plainTextFallback(html: string) {
  let result = html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, "");

  let previous: string;
  do {
    previous = result;
    result = result.replace(/<([a-zA-Z0-9-]+)[^>]*>([\s\S]*?)<\/\1>/gi, " $2 ");
  } while (result !== previous);

  return result.replace(/\s+,/g, ",").trim().replace(/\s+/g, " ");
}

export function plainText(html: string) {
  if (typeof DOMParser === "undefined") {
    return plainTextFallback(html);
  }

  const document = new DOMParser().parseFromString(html, "text/html");
  return document.body.textContent?.trim() ?? "";
}

export function formatDate(date: Date | string) {
  const dateString = dayjs(date).format("MMMM D YYYY");
  const timeString = dayjs(date).format("hh:mm A");
  return (
    "Published <span class='font-bold'>" +
    dateString +
    "</span> at <span class='font-bold'>" +
    timeString +
    "</span>"
  );
}

export function pubDateLink(date: Date | string) {
  return dayjs(date).format("YYYY/MM");
}

export function chipFromSection(section: Section) {
  const { name, color } = sectionInfo[section];

  return Chip({ text: name, bgColor: color });
}

export function chipFromCategory(catID: number) {
  if (Object.values(Section).includes(catID)) {
    return chipFromSection(catID as Section);
  }

  // TODO: fetch category name and color from API if not in Section enum
  return null;
}

export function JSONFetcher<T>(url: string): Promise<T> {
  return fetch(url).then((res) => res.json());
}

export function WPResponseToArticle(wpRes: WPResponse): Article {
  return {
    id: wpRes.id,
    categories: wpRes.categories,
    title: wpRes.title.rendered,
    pubDate: new Date(wpRes.date),
    excerpt: wpRes.yoast_head_json.og_description,
    authors: wpRes.authors.map((author) => author.display_name),
    featured_image_url: wpRes.featured_image_url,
    featured_image_caption: wpRes.yoast_head_json.schema["@graph"][2].caption,
    slug: wpRes.slug,
  };
}
