import { MarkdownPage, markdownPageMetadata } from "@/components/layout/MarkdownPage";

export const generateMetadata = () => markdownPageMetadata("accessibility", "/accessibility");

export default function AccessibilityPage() {
  return <MarkdownPage slug="accessibility" eyebrow="Accessibility" />;
}
