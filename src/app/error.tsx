"use client";

import { useEffect } from "react";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Logged for the host's error monitoring; the message itself is never shown to visitors.
    console.error(error);
  }, [error]);

  return (
    <main id="main" className="container-x max-w-3xl py-24 md:py-32">
      <p className="eyebrow mb-4">Something went wrong</p>
      <h1 className="display display-xl text-navy">We hit a wrong note.</h1>
      <p className="mt-6 text-lg text-ink-soft">The page could not be loaded. Please try again, and if it keeps happening, email us at admin@northwest-cc.org.</p>
      <div className="mt-8 flex flex-wrap gap-4">
        <button type="button" onClick={reset} className="btn btn-primary">
          Try again
        </button>
        <a href="/" className="btn btn-secondary">
          Back to home
        </a>
      </div>
    </main>
  );
}
