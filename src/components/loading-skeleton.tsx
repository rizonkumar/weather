import { Skeleton } from "./ui/skeleton";
import { cn } from "@/lib/utils";

function PanelSkeleton({ className, rows = 5 }: { className?: string; rows?: number }) {
  return (
    <div className={cn("rounded-xl border bg-surface", className)}>
      <div className="flex h-12 items-center border-b px-4 sm:px-5">
        <Skeleton className="h-4 w-28" />
      </div>
      <div className="space-y-4 p-4 sm:p-5">
        {Array.from({ length: rows }).map((_, i) => (
          <Skeleton key={i} className="h-6 w-full" />
        ))}
      </div>
    </div>
  );
}

/** Mirrors WeatherView's layout so nothing jumps when data arrives. */
export function WeatherSkeleton() {
  return (
    <div className="space-y-10 sm:space-y-12" aria-busy="true" aria-label="Loading weather">
      <div className="space-y-8">
        <div className="space-y-2">
          <Skeleton className="h-3.5 w-40" />
          <Skeleton className="h-10 w-56" />
          <Skeleton className="h-4 w-24" />
        </div>
        <div className="grid grid-cols-1 items-end gap-x-12 gap-y-6 sm:grid-cols-[max-content_minmax(16rem,22rem)] sm:justify-start">
          <Skeleton className="h-28 w-44 sm:h-36 sm:w-56" />
          <div className="space-y-4 pb-2">
            <Skeleton className="h-10 w-48" />
            <Skeleton className="h-1.5 w-full" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 border-t pt-4 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-6 w-20" />
            </div>
          ))}
        </div>
      </div>
      <div className="space-y-4 sm:space-y-5">
        <PanelSkeleton rows={3} />
        <div className="grid gap-4 sm:gap-5 lg:grid-cols-12">
          <PanelSkeleton className="lg:col-span-7" rows={6} />
          <PanelSkeleton className="lg:col-span-5" rows={6} />
        </div>
      </div>
    </div>
  );
}
