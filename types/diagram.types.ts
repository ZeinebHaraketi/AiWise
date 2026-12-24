import type {
  UMLClassNode,
  UMLRelationEdge,
} from "@/features/architecture/utils/uml-flow-adapter";

import type {
  UMLUseCaseNode,
  UMLUseCaseRelationEdge,
} from "@/features/architecture/utils/use-case-flow-adapter";

export type DiagramType =
  | "Class"
  | "Use Case"
  | "Sequence"
  | "Activity"
  | "Component"
  | "C4";

export type DiagramStatus = "Draft" | "Completed";

export type Diagram = {
  id: string;
  name: string;
  description: string | null;
  type: DiagramType;
  status: DiagramStatus;
  projectId: string | null;
  createdAt: string;
  updatedAt: string;
};

export type DiagramSummary = Diagram;

export type SavedDiagram = Diagram & {
  content: DiagramContent | null;
};

export type DiagramInput = {
  name: string;
  description: string;
  type: DiagramType;
  projectId: string | null;
};

export type UMLDiagramContent = {
  nodes: UMLClassNode[];
  edges: UMLRelationEdge[];
  viewport: {
    x: number;
    y: number;
    zoom: number;
  };
};

export type UMLUseCaseDiagramContent = {
  nodes: UMLUseCaseNode[];
  edges: UMLUseCaseRelationEdge[];
  viewport: {
    x: number;
    y: number;
    zoom: number;
  };
};

export type DiagramContent = UMLDiagramContent | UMLUseCaseDiagramContent;
