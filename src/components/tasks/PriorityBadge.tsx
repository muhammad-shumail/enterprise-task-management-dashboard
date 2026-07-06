import { Badge } from "@/components/ui/Badge";
import { PRIORITY_LABELS } from "@/lib/constants";
import type { TaskPriority } from "@/lib/types";

const PRIORITY_COLORS: Record<TaskPriority, "slate" | "amber" | "red"> = {
  low: "slate",
  medium: "amber",
  high: "red",
};

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  return <Badge color={PRIORITY_COLORS[priority]}>{PRIORITY_LABELS[priority]}</Badge>;
}
