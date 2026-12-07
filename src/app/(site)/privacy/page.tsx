import { MarkdownPage, markdownPageMetadata } from "@/components/layout/MarkdownPage";

export const generateMetadata = () => markdownPageMetadata("privacy", "/privacy");

export default function PrivacyPage() {
  return <MarkdownPage slug="privacy" eyebrow="Legal" />;
}
