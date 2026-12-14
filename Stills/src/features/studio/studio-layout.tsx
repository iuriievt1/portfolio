import type { ReactNode } from "react";

type StudioLayoutProps = {
  // The photo and what sits under it.
  canvas: ReactNode;
  panel: ReactNode;
  action: ReactNode;
};

// The stage on the left and the panel on the right. On a phone both melt
// into one column, ordered by their parts, and the action stays at the bottom
// of the screen.
export function StudioLayout({ canvas, panel, action }: StudioLayoutProps) {
  return (
    <main className="mx-auto flex w-full max-w-360 flex-col pb-28 lg:flex-row lg:items-stretch lg:gap-8 lg:px-10 lg:pt-10 lg:pb-10">
      <h1 className="sr-only">Studio</h1>
      <div className="contents lg:block lg:min-w-0 lg:flex-1">{canvas}</div>
      <aside className="contents lg:flex lg:w-112 lg:flex-none lg:flex-col lg:rounded-3xl lg:bg-surface lg:px-7 lg:py-6.5 lg:shadow-md">
        {panel}
        <div className="max-lg:fixed max-lg:inset-x-4 max-lg:bottom-4 max-lg:z-10 lg:mt-3.5">
          {action}
        </div>
      </aside>
    </main>
  );
}
