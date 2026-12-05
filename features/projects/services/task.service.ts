
import type {
  Task,
  TaskInput,
} from "@/features/projects/types/task.types";

type TaskResponse = {
  task?: Task;
  tasks?: Task[];
  message?: string;
  error?: string;
};

async function request<T>(
  url: string,
  options?: RequestInit,
): Promise<T> {
  const response = await fetch(url, options);
  const data: TaskResponse = await response.json();

  if (!response.ok) {
    throw new Error(data.error ?? "Something went wrong.");
  }

  return data as T;
}

export const taskService = {
  async getTasks(projectId: string): Promise<Task[]> {
    const data = await request<TaskResponse>(
      `/api/projects/${projectId}/tasks`,
    );

    return data.tasks ?? [];
  },

  async createTask(
    projectId: string,
    input: Omit<TaskInput, "projectId">,
  ): Promise<Task> {
    const data = await request<TaskResponse>(
      `/api/projects/${projectId}/tasks`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      },
    );

    if (!data.task) {
      throw new Error("Task creation failed.");
    }

    return data.task;
  },

  async updateTask(
    projectId: string,
    taskId: string,
    input: Partial<Omit<TaskInput, "projectId">>,
  ): Promise<Task> {
    const data = await request<TaskResponse>(
      `/api/projects/${projectId}/tasks/${taskId}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      },
    );

    if (!data.task) {
      throw new Error("Task update failed.");
    }

    return data.task;
  },

  async deleteTask(
    projectId: string,
    taskId: string,
  ): Promise<void> {
    await request<TaskResponse>(
      `/api/projects/${projectId}/tasks/${taskId}`,
      {
        method: "DELETE",
      },
    );
  },
};
