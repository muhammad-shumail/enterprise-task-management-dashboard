"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { TASKS_STORAGE_KEY } from "@/lib/constants";
import { createSeedTasks } from "@/lib/mock-data";
import { readStorage, writeStorage } from "@/lib/storage";
import type { Task, TaskInput } from "@/lib/types";

interface TaskContextValue {
  tasks: Task[];
  isLoaded: boolean;
  addTask: (input: TaskInput) => Task;
  updateTask: (id: string, input: TaskInput) => void;
  deleteTask: (id: string) => void;
  getTaskById: (id: string) => Task | undefined;
}

const TaskContext = createContext<TaskContextValue | undefined>(undefined);

function createId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function TaskProvider({ children }: { children: React.ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const stored = readStorage<Task[] | null>(TASKS_STORAGE_KEY, null);
    if (stored && stored.length > 0) {
      setTasks(stored);
    } else {
      const seeded = createSeedTasks();
      setTasks(seeded);
      writeStorage(TASKS_STORAGE_KEY, seeded);
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      writeStorage(TASKS_STORAGE_KEY, tasks);
    }
  }, [tasks, isLoaded]);

  const addTask = useCallback((input: TaskInput): Task => {
    const now = new Date().toISOString();
    const task: Task = {
      id: createId(),
      ...input,
      createdAt: now,
      updatedAt: now,
    };
    setTasks((prev) => [task, ...prev]);
    return task;
  }, []);

  const updateTask = useCallback((id: string, input: TaskInput) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, ...input, updatedAt: new Date().toISOString() } : task,
      ),
    );
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  }, []);

  const getTaskById = useCallback((id: string) => tasks.find((task) => task.id === id), [tasks]);

  const value = useMemo(
    () => ({ tasks, isLoaded, addTask, updateTask, deleteTask, getTaskById }),
    [tasks, isLoaded, addTask, updateTask, deleteTask, getTaskById],
  );

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

export function useTasks(): TaskContextValue {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error("useTasks must be used within a TaskProvider");
  }
  return context;
}
