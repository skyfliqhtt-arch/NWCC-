import { PROGRAM_STATUS_LABELS, type ProgramStatus, type RegistrationStatus } from "@/types";
import { cn } from "@/lib/utils";
import { Icon, type IconName } from "./Icon";

// Status is always shown as icon + text (never color alone).
const statusStyle: Record<ProgramStatus, { icon: IconName; cls: string }> = {
  active: { icon: "check", cls: "text-forest" },
  recruiting: { icon: "plus", cls: "text-navy" },
  seasonal: { icon: "calendar", cls: "text-gold-ink" },
  in_development: { icon: "clock", cls: "text-burgundy" },
  historical: { icon: "book", cls: "text-ink-soft" },
};

export function StatusBadge({ status, className }: { status: ProgramStatus; className?: string }) {
  const s = statusStyle[status];
  return (
    <span className={cn("badge", s.cls, className)}>
      <Icon name={s.icon} size={13} />
      {PROGRAM_STATUS_LABELS[status]}
    </span>
  );
}

const registrationLabels: Record<RegistrationStatus, string> = {
  open: "Registration open",
  waitlist: "Waitlist",
  closed: "Registration closed",
  not_applicable: "No registration needed",
  unconfirmed: "Contact us to register",
};

/** A program may say "open", but that is only shown once registration itself is confirmed site-wide (see registrationLive). */
export function RegistrationBadge({ status, live }: { status: RegistrationStatus; live: boolean }) {
  const shown: RegistrationStatus = status === "open" && !live ? "unconfirmed" : status;
  return <span className="badge text-ink-soft">{registrationLabels[shown]}</span>;
}

export function Tag({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cn("badge text-ink-soft", className)}>{children}</span>;
}
