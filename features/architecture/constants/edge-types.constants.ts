import type { EdgeTypes } from "@xyflow/react";

import { UMLRelationEdgeComponent } from "@/components/architecture/editor/uml-relation-edge";
import { UMLUseCaseRelationEdgeComponent } from "@/components/architecture/editor/uml-use-case-relation-edge";

export const UML_EDGE_TYPES: EdgeTypes = {
  umlRelation: UMLRelationEdgeComponent,
  umlUseCaseRelation: UMLUseCaseRelationEdgeComponent,
};