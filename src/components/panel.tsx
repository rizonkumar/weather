import { cn } from "@/lib/utils";

interface PanelProps {
  title: string;
  meta?: React.ReactNode;
  className?: string;
  bodyClassName?: string;
  children: React.ReactNode;
}

/** A section on the page: one surface, a title row, no nested boxes inside. */
export function Panel({ title, meta, className, bodyClassName, children }: PanelProps) {
  const id = `panel-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <section
      aria-labelledby={id}
      className={cn("flex flex-col rounded-xl border bg-surface", className)}
    >
      <header className="flex min-h-12 items-center justify-between gap-3 border-b px-4 py-3 sm:px-5">
        <h2 id={id} className="text-base font-semibold">
          {title}
        </h2>
        {meta && <div className="text-xs text-muted-foreground">{meta}</div>}
      </header>
      <div className={cn("flex-1 p-4 sm:p-5", bodyClassName)}>{children}</div>
    </section>
  );
}
