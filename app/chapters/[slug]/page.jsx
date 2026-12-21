import { notFound } from "next/navigation";
import { chapters, getChapter } from "@/lib/chapters";
import ChapterFrame from "@/components/ChapterFrame";
import References from "@/components/chapters/References";
import ShallowCopy from "@/components/chapters/ShallowCopy";
import DeepCopy from "@/components/chapters/DeepCopy";
import Comparison from "@/components/chapters/Comparison";
import ReactState from "@/components/chapters/ReactState";

const content = {
  references: References,
  "shallow-copy": ShallowCopy,
  "deep-copy": DeepCopy,
  comparison: Comparison,
  react: ReactState,
};

export function generateStaticParams() {
  return chapters.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const chapter = getChapter(slug);
  if (!chapter) return {};
  return {
    title: `Ch. ${chapter.number}: ${chapter.title}`,
    description: chapter.summary.replace(/`/g, ""),
  };
}

export default async function ChapterPage({ params }) {
  const { slug } = await params;
  const chapter = getChapter(slug);
  const Content = content[slug];
  if (!chapter || !Content) notFound();

  return (
    <ChapterFrame chapter={chapter}>
      <Content />
    </ChapterFrame>
  );
}
