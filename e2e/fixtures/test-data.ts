import { DEMO_CREDENTIALS } from "@/lib/constants";

export const VALID_CREDENTIALS = DEMO_CREDENTIALS;

export const INVALID_CREDENTIALS = {
  email: "wrong@taskflow.dev",
  password: "WrongPass123",
};

export function uniqueTaskTitle(prefix: string): string {
  return `${prefix} ${Date.now()}-${Math.floor(Math.random() * 10_000)}`;
}
