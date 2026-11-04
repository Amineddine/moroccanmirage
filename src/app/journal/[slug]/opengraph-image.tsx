import { ogCard, OG_SIZE, OG_TYPE } from "@/og/card";
import { photo } from "@/lib/photos";
import { JOURNAL, JOURNAL_BY_SLUG } from "@/data/journal";
export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "A Moroccan Mirage journal entry";

export function generateStaticParams() {
  return JOURNAL.map((e) => ({ slug: e.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> | { slug: string } }) {
  const { slug } = await params;
  const e = JOURNAL_BY_SLUG[slug];
  return ogCard({
    label: `The journal · ${e.publishedLabel}`,
    title: e.title,
    kicker: `${e.readingMinutes} minute read`,
    photo: photo(e.cover),
  });
}
