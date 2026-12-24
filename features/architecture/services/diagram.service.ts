import type {
  DiagramInput,
  DiagramSummary,
  SavedDiagram,
  DiagramContent,
} from "@/types/diagram.types";

export type CreateDiagramPayload = DiagramInput & {
  content: DiagramContent;
};

export async function getDiagrams(): Promise<DiagramSummary[]> {
  const response = await fetch("/api/diagrams");

  if (!response.ok) {
    throw new Error("Unable to load diagrams");
  }

  const data: { diagrams: DiagramSummary[] } = await response.json();
  return data.diagrams;
}

export async function getDiagram(diagramId: string): Promise<SavedDiagram> {
  const response = await fetch(`/api/diagrams/${diagramId}`);

  if (!response.ok) {
    throw new Error("Unable to load diagram");
  }

  const data: { diagram: SavedDiagram } = await response.json();
  return data.diagram;
}

export async function createDiagram(
  payload: CreateDiagramPayload,
): Promise<SavedDiagram> {
  const response = await fetch("/api/diagrams", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error("Unable to create diagram");
  }

  const data: { diagram: SavedDiagram } = await response.json();
  return data.diagram;
}

export type UpdateDiagramPayload = {
  name?: string;
  description?: string;
  status?: "Draft" | "Completed";
  content?: DiagramContent;
};

export async function updateDiagram(
  diagramId: string,
  payload: UpdateDiagramPayload,
): Promise<SavedDiagram> {
  const response = await fetch(`/api/diagrams/${diagramId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error("Unable to update diagram");
  }

  const data: { diagram: SavedDiagram } = await response.json();
  return data.diagram;
}

export async function deleteDiagram(diagramId: string): Promise<void> {
  const response = await fetch(`/api/diagrams/${diagramId}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error("Unable to delete diagram");
  }
}
