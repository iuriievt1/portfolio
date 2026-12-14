import { Pencil, ShieldAlert } from "lucide-react";

import { Button } from "./button";
import { Notice } from "./notice";

type ModerationNoticeProps = {
  variant: "card" | "inline";
  onEditPrompt: () => void;
};

export function ModerationNotice({
  variant,
  onEditPrompt,
}: ModerationNoticeProps) {
  const action =
    variant === "card" ? (
      <Button tone="light" onClick={onEditPrompt}>
        <Pencil aria-hidden />
        Edit prompt
      </Button>
    ) : (
      <button
        type="button"
        onClick={onEditPrompt}
        className="flex items-center gap-1.5 font-medium text-ink hover:text-accent-ink"
      >
        <Pencil aria-hidden size={14} />
        Edit prompt
      </button>
    );

  return (
    <Notice
      icon={ShieldAlert}
      title="Blocked by moderation"
      variant={variant}
      action={action}
    >
      {"Real people can't be generated from a name. No credits were charged."}
    </Notice>
  );
}
