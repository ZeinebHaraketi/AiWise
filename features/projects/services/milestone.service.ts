
import type {
  Milestone,
  MilestoneInput,
} from "@/features/projects/types/milestone.types";

type MilestoneResponse = {
  milestone?: Milestone;
  milestones?: Milestone[];
  message?: string;
  error?: string;
};

async function request<T>(
  url: string,
  options?: RequestInit,
): Promise<T> {
  const response = await fetch(url, options);
  const data: MilestoneResponse = await response.json();

  if (!response.ok) {
    throw new Error(data.error ?? "Something went wrong.");
  }

  return data as T;
}

export const milestoneService = {
  async getMilestones(projectId: string): Promise<Milestone[]> {
    const data = await request<MilestoneResponse>(
      `/api/projects/${projectId}/milestones`,
    );

    return data.milestones ?? [];
  },

  async createMilestone(
    projectId: string,
    input: Omit<MilestoneInput, "projectId">,
  ): Promise<Milestone> {
    const data = await request<MilestoneResponse>(
      `/api/projects/${projectId}/milestones`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      },
    );

    if (!data.milestone) {
      throw new Error("Milestone creation failed.");
    }

    return data.milestone;
  },

  async updateMilestone(
    projectId: string,
    milestoneId: string,
    input: Partial<Omit<MilestoneInput, "projectId">>,
  ): Promise<Milestone> {
    const data = await request<MilestoneResponse>(
      `/api/projects/${projectId}/milestones/${milestoneId}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      },
    );

    if (!data.milestone) {
      throw new Error("Milestone update failed.");
    }

    return data.milestone;
  },

  async deleteMilestone(
    projectId: string,
    milestoneId: string,
  ): Promise<void> {
    await request<MilestoneResponse>(
      `/api/projects/${projectId}/milestones/${milestoneId}`,
      {
        method: "DELETE",
      },
    );
  },
};
