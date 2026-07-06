"use client";

import { Modal } from "@/components/ui/Modal";
import { TaskForm } from "@/components/tasks/TaskForm";
import type { Task, TaskInput } from "@/lib/types";

interface TaskModalProps {
  isOpen: boolean;
  task: Task | null;
  onClose: () => void;
  onSubmit: (values: TaskInput) => void;
}

export function TaskModal({ isOpen, task, onClose, onSubmit }: TaskModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={task ? "Edit task" : "New task"}>
      <TaskForm
        key={task?.id ?? "new"}
        initialValues={task ?? undefined}
        onSubmit={onSubmit}
        onCancel={onClose}
        submitLabel={task ? "Save changes" : "Create task"}
      />
    </Modal>
  );
}
