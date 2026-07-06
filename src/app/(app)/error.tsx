"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/Button";

interface AppErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function AppError({ error, reset }: AppErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div
      data-testid="error-boundary"
      className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center"
    >
      <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
        Something went wrong
      </h1>
      <p className="max-w-md text-sm text-slate-500 dark:text-slate-400">
        An unexpected error occurred while loading this page. You can try again or head back to the
        dashboard.
      </p>
      <div className="flex gap-3">
        <Button onClick={reset} data-testid="error-retry-button">
          Try again
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            window.location.href = "/dashboard";
          }}
          data-testid="error-back-button"
        >
          Back to dashboard
        </Button>
      </div>
    </div>
  );
}
