import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type NoticeProps = {
  icon: LucideIcon;
  title: string;
  variant?: "card" | "inline";
  children: ReactNode;
  action?: ReactNode;
};

export function Notice({
  icon: Icon,
  title,
  variant = "card",
  children,
  action,
}: NoticeProps) {
  if (variant === "inline") {
    return (
      <div
        role="alert"
        className="flex gap-2.5 rounded-xl bg-ink/4 px-3.5 py-3 text-left text-caption text-ink-2"
      >
        <Icon aria-hidden className="mt-0.5 flex-none text-accent" />
        <div>
          <p className="font-medium text-accent-ink">{title}</p>
          <p className="mt-0.5">{children}</p>
          {action && <div className="mt-2">{action}</div>}
        </div>
      </div>
    );
  }

  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-1.5 rounded-thumb bg-ink/4 px-5 py-7 text-center"
    >
      <p className="flex items-center gap-1.75 font-medium text-accent-ink">
        <Icon aria-hidden className="text-accent" />
        {title}
      </p>
      <p className="text-note text-balance text-ink-2">{children}</p>
      {action && <div className="mt-2.5">{action}</div>}
    </div>
  );
}
