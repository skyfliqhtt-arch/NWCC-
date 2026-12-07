import { MarkdownPage, markdownPageMetadata } from "@/components/layout/MarkdownPage";

export const generateMetadata = () => markdownPageMetadata("about", "/about");

export default function AboutPage() {
  return <MarkdownPage slug="about" eyebrow="About NWCC" subNavCurrent="/about" />;
}
