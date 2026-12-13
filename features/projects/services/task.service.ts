import type { Task, TaskInput } from "@/types/task.types";

type TaskResponse = {
  task?: Task;
  tasks?: Task[];
  progress?: number;
  message?: string;
  error?: string;
};

async function request<T>(url: string, options?: RequestInit): Promise<T> {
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
  ): Promise<{ task: Task; progress: number }> {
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

    if (typeof data.progress !== "number") {
      throw new Error("Task progress was not returned.");
    }

    return {
      task: data.task,
      progress: data.progress,
    };
  },

  async updateTask(
    projectId: string,
    taskId: string,
    input: Partial<Omit<TaskInput, "projectId">>,
  ): Promise<{ task: Task; progress: number }> {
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

    if (typeof data.progress !== "number") {
      throw new Error("Task progress was not returned.");
    }

    return {
      task: data.task,
      progress: data.progress,
    };
  },

  async deleteTask(projectId: string, taskId: string): Promise<number> {
    const data = await request<TaskResponse>(
      `/api/projects/${projectId}/tasks/${taskId}`,
      {
        method: "DELETE",
      },
    );

    if (typeof data.progress !== "number") {
      throw new Error("Task progress was not returned.");
    }

    return data.progress;
  },
};
