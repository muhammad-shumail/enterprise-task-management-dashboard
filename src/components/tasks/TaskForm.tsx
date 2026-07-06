"use client";

import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/Button";
import { InputField, SelectField, TextareaField } from "@/components/ui/Field";
import { PRIORITY_LABELS, STATUS_LABELS, TASK_PRIORITIES, TASK_STATUSES } from "@/lib/constants";
import type { TaskInput } from "@/lib/types";
import { validateTaskForm, type TaskFormErrors } from "@/lib/validation";

interface TaskFormProps {
  initialValues?: TaskInput;
  onSubmit: (values: TaskInput) => void;
  onCancel: () => void;
  submitLabel: string;
}

const DEFAULT_VALUES: TaskInput = {
  title: "",
  description: "",
  status: "todo",
  priority: "medium",
  dueDate: null,
};

function toDateInputValue(isoDate: string | null): string {
  if (!isoDate) return "";
  return isoDate.slice(0, 10);
}

export function TaskForm({ initialValues, onSubmit, onCancel, submitLabel }: TaskFormProps) {
  const [values, setValues] = useState<TaskInput>(initialValues ?? DEFAULT_VALUES);
  const [errors, setErrors] = useState<TaskFormErrors>({});

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validationErrors = validateTaskForm(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    onSubmit({ ...values, title: values.title.trim(), description: values.description.trim() });
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      data-testid="task-form"
      className="flex flex-col gap-4"
    >
      <InputField
        id="task-title"
        label="Title"
        required
        value={values.title}
        onChange={(event) => setValues((prev) => ({ ...prev, title: event.target.value }))}
        error={errors.title}
        data-testid="task-title-input"
      />

      <TextareaField
        id="task-description"
        label="Description"
        value={values.description}
        onChange={(event) => setValues((prev) => ({ ...prev, description: event.target.value }))}
        error={errors.description}
        data-testid="task-description-input"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SelectField
          id="task-status"
          label="Status"
          value={values.status}
          onChange={(event) =>
            setValues((prev) => ({ ...prev, status: event.target.value as TaskInput["status"] }))
          }
          data-testid="task-status-select"
        >
          {TASK_STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABELS[status]}
            </option>
          ))}
        </SelectField>

        <SelectField
          id="task-priority"
          label="Priority"
          value={values.priority}
          onChange={(event) =>
            setValues((prev) => ({
              ...prev,
              priority: event.target.value as TaskInput["priority"],
            }))
          }
          data-testid="task-priority-select"
        >
          {TASK_PRIORITIES.map((priority) => (
            <option key={priority} value={priority}>
              {PRIORITY_LABELS[priority]}
            </option>
          ))}
        </SelectField>
      </div>

      <InputField
        id="task-due-date"
        type="date"
        label="Due date"
        value={toDateInputValue(values.dueDate)}
        onChange={(event) =>
          setValues((prev) => ({
            ...prev,
            dueDate: event.target.value ? new Date(event.target.value).toISOString() : null,
          }))
        }
        data-testid="task-due-date-input"
      />

      <div className="mt-2 flex justify-end gap-3">
        <Button type="button" variant="secondary" onClick={onCancel} data-testid="task-form-cancel">
          Cancel
        </Button>
        <Button type="submit" data-testid="task-form-submit">
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
