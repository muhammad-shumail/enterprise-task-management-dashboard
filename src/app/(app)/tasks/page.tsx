"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { SearchBar } from "@/components/tasks/SearchBar";
import { TaskList } from "@/components/tasks/TaskList";
import { TaskModal } from "@/components/tasks/TaskModal";
import { STATUS_LABELS, TASK_STATUSES } from "@/lib/constants";
import { useTasks } from "@/context/TaskContext";
import type { Task, TaskInput, TaskStatus } from "@/lib/types";

type StatusFilter = "all" | TaskStatus;

export default function TasksPage() {
  const { tasks, isLoaded, addTask, updateTask, deleteTask } = useTasks();

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [taskPendingDeletion, setTaskPendingDeletion] = useState<Task | null>(null);

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return tasks.filter((task) => {
      // Task data can come from localStorage, which may hold a shape from an
      // older version of the app (or be hand-edited) — guard against a
      // missing description rather than throwing mid-render.
      const matchesQuery =
        query.length === 0 ||
        task.title.toLowerCase().includes(query) ||
        (task.description ?? "").toLowerCase().includes(query);
      const matchesStatus = statusFilter === "all" || task.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [tasks, searchQuery, statusFilter]);

  const openCreateModal = () => {
    setEditingTask(null);
    setIsModalOpen(true);
  };

  const openEditModal = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingTask(null);
  };

  const handleSubmit = (values: TaskInput) => {
    if (editingTask) {
      updateTask(editingTask.id, values);
    } else {
      addTask(values);
    }
    closeModal();
  };

  const handleConfirmDelete = () => {
    if (taskPendingDeletion) {
      deleteTask(taskPendingDeletion.id);
      setTaskPendingDeletion(null);
    }
  };

  return (
    <div className="flex flex-col gap-6" data-testid="tasks-page">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Tasks</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {filteredTasks.length} of {tasks.length} task{tasks.length === 1 ? "" : "s"}
          </p>
        </div>
        <Button onClick={openCreateModal} data-testid="create-task-button">
          + New Task
        </Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchBar value={searchQuery} onChange={setSearchQuery} />
        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}
          aria-label="Filter by status"
          data-testid="status-filter-select"
          className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
        >
          <option value="all">All statuses</option>
          {TASK_STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABELS[status]}
            </option>
          ))}
        </select>
      </div>

      {!isLoaded ? (
        <p className="text-sm text-slate-500 dark:text-slate-400">Loading tasks…</p>
      ) : (
        <TaskList tasks={filteredTasks} onEdit={openEditModal} onDelete={setTaskPendingDeletion} />
      )}

      <TaskModal
        isOpen={isModalOpen}
        task={editingTask}
        onClose={closeModal}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        isOpen={taskPendingDeletion !== null}
        title="Delete task"
        message={`Are you sure you want to delete "${taskPendingDeletion?.title}"? This action cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={handleConfirmDelete}
        onCancel={() => setTaskPendingDeletion(null)}
      />
    </div>
  );
}
