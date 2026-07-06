import { EmptyState } from "@/components/ui/EmptyState";
import { PriorityBadge } from "@/components/tasks/PriorityBadge";
import { StatusBadge } from "@/components/tasks/StatusBadge";
import type { Task } from "@/lib/types";

interface TaskListProps {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

function formatDueDate(dueDate: string | null): string {
  if (!dueDate) return "No due date";
  return new Date(dueDate).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function TaskList({ tasks, onEdit, onDelete }: TaskListProps) {
  if (tasks.length === 0) {
    return (
      <EmptyState
        title="No tasks found"
        description="Try adjusting your search or create a new task to get started."
      />
    );
  }

  return (
    <ul data-testid="task-list" className="flex flex-col gap-3">
      {tasks.map((task) => (
        <li
          key={task.id}
          data-testid="task-item"
          data-task-title={task.title}
          className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-slate-700 dark:bg-slate-800"
        >
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3
                className="truncate font-medium text-slate-900 dark:text-slate-100"
                data-testid="task-title"
              >
                {task.title}
              </h3>
              <StatusBadge status={task.status} />
              <PriorityBadge priority={task.priority} />
            </div>
            {task.description && (
              <p className="mt-1 line-clamp-2 text-sm text-slate-500 dark:text-slate-400">
                {task.description}
              </p>
            )}
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Due {formatDueDate(task.dueDate)}
            </p>
          </div>

          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              onClick={() => onEdit(task)}
              data-testid="edit-task-button"
              className="rounded-md px-3 py-1.5 text-sm font-medium text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-500/10"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => onDelete(task)}
              data-testid="delete-task-button"
              className="rounded-md px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
            >
              Delete
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
