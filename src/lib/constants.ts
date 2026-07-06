export const AUTH_COOKIE_NAME = "tmd_session";
export const AUTH_STORAGE_KEY = "tmd_auth_user";
export const TASKS_STORAGE_KEY = "tmd_tasks";
export const THEME_STORAGE_KEY = "tmd_theme";

export const DEMO_CREDENTIALS = {
  email: "demo@taskflow.dev",
  password: "Demo1234",
};

export const TASK_STATUSES = ["todo", "in-progress", "done"] as const;
export const TASK_PRIORITIES = ["low", "medium", "high"] as const;

export const STATUS_LABELS: Record<string, string> = {
  todo: "To Do",
  "in-progress": "In Progress",
  done: "Done",
};

export const PRIORITY_LABELS: Record<string, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};
