import type { Node, Edge, XYPosition } from "@xyflow/react";

import type {
  UMLActor,
  UMLUseCase,
  UMLUseCaseRelation,
} from "@/types/uml-use-case.types";

export type UMLActorNodeData = {
  actor: UMLActor;
};

export type UMLUseCaseNodeData = {
  useCase: UMLUseCase;
};

export type UMLActorNode = Node<UMLActorNodeData, "umlActor">;

export type UMLUseCaseShapeNode = Node<UMLUseCaseNodeData, "umlUseCase">;

export type UMLUseCaseNode = UMLActorNode | UMLUseCaseShapeNode;

export type UMLUseCaseRelationEdgeData = {
  relation: UMLUseCaseRelation;
};

export type UMLUseCaseRelationEdge = Edge<
  UMLUseCaseRelationEdgeData,
  "umlUseCaseRelation"
>;

export function createUMLActorNode(
  actor: UMLActor,
  position: XYPosition,
): UMLActorNode {
  return {
    id: actor.id,
    type: "umlActor",
    position,
    data: { actor },
  };
}

export function createUMLUseCaseNode(
  useCase: UMLUseCase,
  position: XYPosition,
): UMLUseCaseNode {
  return {
    id: useCase.id,
    type: "umlUseCase",
    position,
    data: { useCase },
  };
}

export function createUMLUseCaseRelationEdge(
  relation: UMLUseCaseRelation,
): UMLUseCaseRelationEdge {
  return {
    id: relation.id,
    source: relation.sourceId,
    target: relation.targetId,
    type: "umlUseCaseRelation",
    data: { relation },
  };
}

export function extractUMLActors(nodes: UMLUseCaseNode[]): UMLActor[] {
  return nodes.flatMap((node) =>
    node.type === "umlActor" ? [node.data.actor] : [],
  );
}

export function extractUMLUseCases(nodes: UMLUseCaseNode[]): UMLUseCase[] {
  return nodes.flatMap((node) =>
    node.type === "umlUseCase" ? [node.data.useCase] : [],
  );
}

export function extractUMLUseCaseRelations(
  edges: UMLUseCaseRelationEdge[],
): UMLUseCaseRelation[] {
  return edges.flatMap((edge) => (edge.data ? [edge.data.relation] : []));
}

export function restoreUMLUseCaseNodes(
  nodes: UMLUseCaseNode[],
): UMLUseCaseNode[] {
  return nodes.map((node): UMLUseCaseNode => {
    if (node.type === "umlActor") {
      return {
        ...node,
        position: { ...node.position },
        data: {
          actor: { ...node.data.actor },
        },
      };
    }

    return {
      ...node,
      position: { ...node.position },
      data: {
        useCase: { ...node.data.useCase },
      },
    };
  });
}

export function restoreUMLUseCaseEdges(
  edges: UMLUseCaseRelationEdge[],
): UMLUseCaseRelationEdge[] {
  return edges.map((edge) => ({
    ...edge,
    data: edge.data ? { relation: { ...edge.data.relation } } : undefined,
  }));
}
