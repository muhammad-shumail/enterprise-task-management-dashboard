import type { Task } from "@/lib/types";

function daysFromNow(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString();
}

export function createSeedTasks(): Task[] {
  const now = new Date().toISOString();

  return [
    {
      id: "seed-1",
      title: "Set up project repository",
      description: "Initialize the repo, configure linting, and add the base folder structure.",
      status: "done",
      priority: "medium",
      dueDate: daysFromNow(-6),
      createdAt: daysFromNow(-10),
      updatedAt: daysFromNow(-6),
    },
    {
      id: "seed-2",
      title: "Design dashboard layout",
      description: "Create wireframes for the dashboard overview and task list screens.",
      status: "done",
      priority: "medium",
      dueDate: daysFromNow(-4),
      createdAt: daysFromNow(-9),
      updatedAt: daysFromNow(-4),
    },
    {
      id: "seed-3",
      title: "Implement authentication flow",
      description:
        "Build the mock login screen and protect internal routes from unauthenticated access.",
      status: "in-progress",
      priority: "high",
      dueDate: daysFromNow(2),
      createdAt: daysFromNow(-5),
      updatedAt: daysFromNow(-1),
    },
    {
      id: "seed-4",
      title: "Build task CRUD screens",
      description: "Create, edit, and delete tasks from the task list with confirmation dialogs.",
      status: "in-progress",
      priority: "high",
      dueDate: daysFromNow(3),
      createdAt: daysFromNow(-4),
      updatedAt: now,
    },
    {
      id: "seed-5",
      title: "Add search and filtering",
      description: "Allow users to search tasks by title and filter by status.",
      status: "todo",
      priority: "medium",
      dueDate: daysFromNow(5),
      createdAt: daysFromNow(-3),
      updatedAt: daysFromNow(-3),
    },
    {
      id: "seed-6",
      title: "Fix overdue invoice reminder bug",
      description: "Reminder emails are not respecting the configured due date.",
      status: "todo",
      priority: "high",
      dueDate: daysFromNow(-2),
      createdAt: daysFromNow(-8),
      updatedAt: daysFromNow(-8),
    },
    {
      id: "seed-7",
      title: "Write onboarding documentation",
      description: "Document the setup steps for new engineers joining the project.",
      status: "todo",
      priority: "low",
      dueDate: daysFromNow(10),
      createdAt: daysFromNow(-2),
      updatedAt: daysFromNow(-2),
    },
    {
      id: "seed-8",
      title: "Review Q3 roadmap",
      description: "Align with product on priorities for the next quarter.",
      status: "todo",
      priority: "low",
      dueDate: null,
      createdAt: daysFromNow(-1),
      updatedAt: daysFromNow(-1),
    },
  ];
}
