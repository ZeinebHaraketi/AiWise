import type { NodeTypes } from "@xyflow/react";

import { UMLClassNodeComponent } from "@/components/architecture/editor/uml-class-node";
import { UMLActorNodeComponent } from "@/components/architecture/editor/uml-actor-node";
import { UMLUseCaseNodeComponent } from "@/components/architecture/editor/uml-use-case-node";

export const UML_NODE_TYPES: NodeTypes = {
  umlClass: UMLClassNodeComponent,
  umlActor: UMLActorNodeComponent,
  umlUseCase: UMLUseCaseNodeComponent,
};