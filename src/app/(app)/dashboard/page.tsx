"use client";

import Link from "next/link";
import { useMemo } from "react";
import { StatCard } from "@/components/dashboard/StatCard";
import { PriorityBadge } from "@/components/tasks/PriorityBadge";
import { StatusBadge } from "@/components/tasks/StatusBadge";
import { EmptyState } from "@/components/ui/EmptyState";
import { useAuth } from "@/context/AuthContext";
import { useTasks } from "@/context/TaskContext";

export default function DashboardPage() {
  const { user } = useAuth();
  const { tasks, isLoaded } = useTasks();

  const stats = useMemo(() => {
    const now = Date.now();
    const todo = tasks.filter((task) => task.status === "todo").length;
    const inProgress = tasks.filter((task) => task.status === "in-progress").length;
    const done = tasks.filter((task) => task.status === "done").length;
    const overdue = tasks.filter(
      (task) =>
        task.status !== "done" && task.dueDate !== null && new Date(task.dueDate).getTime() < now,
    ).length;

    return { total: tasks.length, todo, inProgress, done, overdue };
  }, [tasks]);

  const recentTasks = useMemo(
    () =>
      [...tasks]
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
        .slice(0, 5),
    [tasks],
  );

  return (
    <div className="flex flex-col gap-8" data-testid="dashboard-page">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
          Welcome back{user?.name ? `, ${user.name}` : ""}
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Here&apos;s what&apos;s happening with your tasks today.
        </p>
      </div>

      {!isLoaded ? (
        <p className="text-sm text-slate-500 dark:text-slate-400">Loading tasks…</p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
            <StatCard label="Total tasks" value={stats.total} testId="stat-total" />
            <StatCard label="To Do" value={stats.todo} testId="stat-todo" />
            <StatCard
              label="In Progress"
              value={stats.inProgress}
              accent="blue"
              testId="stat-in-progress"
            />
            <StatCard label="Done" value={stats.done} accent="green" testId="stat-done" />
            <StatCard label="Overdue" value={stats.overdue} accent="red" testId="stat-overdue" />
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Recent activity
              </h2>
              <Link
                href="/tasks"
                data-testid="view-all-tasks-link"
                className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
              >
                View all tasks
              </Link>
            </div>

            {recentTasks.length === 0 ? (
              <EmptyState
                title="No tasks yet"
                description="Create your first task to see it here."
              />
            ) : (
              <ul className="flex flex-col divide-y divide-slate-100 dark:divide-slate-700">
                {recentTasks.map((task) => (
                  <li key={task.id} className="flex items-center justify-between gap-3 py-3">
                    <span className="truncate text-sm font-medium text-slate-800 dark:text-slate-200">
                      {task.title}
                    </span>
                    <div className="flex shrink-0 gap-2">
                      <StatusBadge status={task.status} />
                      <PriorityBadge priority={task.priority} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
}
