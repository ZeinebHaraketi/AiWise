import type {
  Project,
  ProjectInput,
} from "@/features/projects/types/project.types";

type ProjectResponse = {
  project?: Project;
  projects?: Project[];
  message?: string;
  error?: string;
};

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, options);
  const data: ProjectResponse = await response.json();

  if (!response.ok) {
    throw new Error(data.error ?? "Something went wrong.");
  }

  return data as T;
}

export const projectService = {
  async getProject(id: string): Promise<Project> {
    const data = await request<ProjectResponse>(`/api/projects/${id}`);

    if (!data.project) {
      throw new Error("Project not found.");
    }

    return data.project;
  },

  async getProjects(): Promise<Project[]> {
    const data = await request<ProjectResponse>("/api/projects");
    return data.projects ?? [];
  },

  async createProject(input: ProjectInput): Promise<Project> {
    const data = await request<ProjectResponse>("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });

    if (!data.project) {
      throw new Error("Project creation failed.");
    }

    return data.project;
  },

  async updateProject(
    id: string,
    input: Partial<ProjectInput>,
  ): Promise<Project> {
    const data = await request<ProjectResponse>(`/api/projects/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });

    if (!data.project) {
      throw new Error("Project update failed.");
    }

    return data.project;
  },

  async deleteProject(id: string): Promise<void> {
    await request<ProjectResponse>(`/api/projects/${id}`, {
      method: "DELETE",
    });
  },
};
