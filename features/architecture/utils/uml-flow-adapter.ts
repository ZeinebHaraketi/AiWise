import type { Node, Edge } from "@xyflow/react";
import type { UMLClass } from "@/types/uml-class.types";
import type { UMLRelation } from "@/types/uml-relation.types";
import type { XYPosition } from "@xyflow/react";

export type UMLClassNodeData = {
  umlClass: UMLClass;
};

export type UMLClassNode = Node<UMLClassNodeData, "umlClass">;

export type UMLRelationEdgeData = {
  umlRelation: UMLRelation;
};

export type UMLRelationEdge = Edge<UMLRelationEdgeData, "umlRelation">;

export type UMLNodePosition = {
  id: string;
  position: XYPosition;
};

export function createUMLClassNode(
  umlClass: UMLClass,
  position: XYPosition,
): UMLClassNode {
  return {
    id: umlClass.id,
    type: "umlClass",
    position,
    data: {
      umlClass,
    },
  };
}

export function extractUMLClasses(nodes: UMLClassNode[]): UMLClass[] {
  return nodes.map((node) => node.data.umlClass);
}

export function createUMLRelationEdge(
  umlRelation: UMLRelation,
): UMLRelationEdge {
  return {
    id: umlRelation.id,
    source: umlRelation.sourceClassId,
    target: umlRelation.targetClassId,
    type: "umlRelation",
    data: {
      umlRelation,
    },
  };
}

export function extractUMLRelations(edges: UMLRelationEdge[]): UMLRelation[] {
  return edges.flatMap((edge) => (edge.data ? [edge.data.umlRelation] : []));
}

export function restoreUMLNodes(nodes: UMLClassNode[]): UMLClassNode[] {
  return nodes.map((node) => ({
    ...node,
    position: { ...node.position },
    data: {
      umlClass: { ...node.data.umlClass },
    },
  }));
}

export function restoreUMLEdges(edges: UMLRelationEdge[]): UMLRelationEdge[] {
  return edges.map((edge) => ({
    ...edge,
    data: edge.data
      ? {
          umlRelation: { ...edge.data.umlRelation },
        }
      : undefined,
  }));
}
