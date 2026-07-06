import { cn } from "@/lib/cn";

interface StatCardProps {
  label: string;
  value: number;
  accent?: "slate" | "blue" | "green" | "red";
  testId?: string;
}

const ACCENT_CLASSES: Record<NonNullable<StatCardProps["accent"]>, string> = {
  slate: "text-slate-900 dark:text-slate-100",
  blue: "text-blue-600 dark:text-blue-400",
  green: "text-emerald-600 dark:text-emerald-400",
  red: "text-red-600 dark:text-red-400",
};

export function StatCard({ label, value, accent = "slate", testId }: StatCardProps) {
  return (
    <div
      data-testid={testId && `${testId}-card`}
      className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800"
    >
      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
      <p data-testid={testId} className={cn("mt-2 text-3xl font-semibold", ACCENT_CLASSES[accent])}>
        {value}
      </p>
    </div>
  );
}
