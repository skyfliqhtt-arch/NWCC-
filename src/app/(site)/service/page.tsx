import { MarkdownPage, markdownPageMetadata } from "@/components/layout/MarkdownPage";

export const generateMetadata = () => markdownPageMetadata("service", "/service");

export default function ServicePage() {
  return <MarkdownPage slug="service" eyebrow="Volunteer recognition" subNavCurrent="/service" />;
}
