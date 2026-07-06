import { Badge } from "@/components/ui/Badge";
import { STATUS_LABELS } from "@/lib/constants";
import type { TaskStatus } from "@/lib/types";

const STATUS_COLORS: Record<TaskStatus, "slate" | "blue" | "green"> = {
  todo: "slate",
  "in-progress": "blue",
  done: "green",
};

export function StatusBadge({ status }: { status: TaskStatus }) {
  return (
    <Badge color={STATUS_COLORS[status]} className="capitalize">
      {STATUS_LABELS[status]}
    </Badge>
  );
}
