import Link from "next/link";
import type { ReactNode } from "react";
import { cn, isExternal } from "@/lib/utils";
import { Icon } from "./Icon";

type Variant = "primary" | "secondary" | "gold" | "outline-light";

const variantClass: Record<Variant, string> = {
  primary: "btn-primary",
  secondary: "btn-secondary",
  gold: "btn-gold",
  "outline-light": "btn-outline-light",
};

/** A link styled as a button. Internal links use next/link; external links open safely in a new tab. */
export function ButtonLink({
  href,
  children,
  variant = "primary",
  small,
  arrow,
  className,
  ...rest
}: {
  href: string;
  children: ReactNode;
  variant?: Variant;
  small?: boolean;
  arrow?: boolean;
  className?: string;
} & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "className">) {
  const classes = cn("btn", variantClass[variant], small && "btn-sm", className);
  const content = (
    <>
      {children}
      {arrow && <Icon name="arrow" size={16} className="arrow" />}
    </>
  );
  if (isExternal(href)) {
    return (
      <a href={href} className={classes} target="_blank" rel="noopener noreferrer" {...rest}>
        {content}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  }
  if (href.startsWith("mailto:") || href.startsWith("tel:")) {
    return (
      <a href={href} className={classes} {...rest}>
        {content}
      </a>
    );
  }
  return (
    <Link href={href} className={classes} {...rest}>
      {content}
    </Link>
  );
}

/** Text link with the same external-link handling. */
export function TextLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  if (isExternal(href)) {
    return (
      <a href={href} className={cn("link", className)} target="_blank" rel="noopener noreferrer">
        {children}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  }
  if (href.startsWith("mailto:") || href.startsWith("tel:")) {
    return (
      <a href={href} className={cn("link", className)}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cn("link", className)}>
      {children}
    </Link>
  );
}
