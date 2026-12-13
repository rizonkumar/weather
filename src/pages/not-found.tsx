import { Link } from "react-router";
import { CloudOff } from "lucide-react";
import { Button } from "@/components/ui/button";

export function NotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-24 text-center">
      <div className="rounded-2xl border bg-card p-4">
        <CloudOff className="size-8 text-muted-foreground" />
      </div>
      <h1 className="text-2xl font-semibold tracking-tight">Page not found</h1>
      <p className="text-muted-foreground">
        This page drifted away. Head back to your local forecast.
      </p>
      <Button asChild>
        <Link to="/">Back to my weather</Link>
      </Button>
    </div>
  );
}
