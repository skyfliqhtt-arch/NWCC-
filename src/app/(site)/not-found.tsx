import { ButtonLink } from "@/components/ui/Button";
import { Section } from "@/components/ui/Layout";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <Section tone="ivory" className="!py-24 md:!py-32">
      <div className="container-x max-w-3xl">
        <p className="eyebrow mb-4">Error 404</p>
        <h1 className="display display-xl text-navy">This page is out of tune.</h1>
        <p className="mt-6 text-lg text-ink-soft">
          We could not find what you were looking for. It may have moved when NWCC&rsquo;s website was rebuilt. Try one of these instead:
        </p>
        <ul className="mt-8 flex flex-wrap gap-4">
          <li>
            <ButtonLink href="/" arrow>
              Home
            </ButtonLink>
          </li>
          <li>
            <ButtonLink href="/calendar" variant="secondary">
              Calendar
            </ButtonLink>
          </li>
          <li>
            <ButtonLink href="/announcements" variant="secondary">
              Announcements
            </ButtonLink>
          </li>
          <li>
            <ButtonLink href="/contact" variant="secondary">
              Contact us
            </ButtonLink>
          </li>
        </ul>
      </div>
    </Section>
  );
}
