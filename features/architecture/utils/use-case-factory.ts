import type {
  UMLActor,
  UMLUseCase,
  UMLUseCaseRelation,
  UMLUseCaseRelationType,
} from "@/types/uml-use-case.types";

export function createUMLActor(name = "NewActor"): UMLActor {
  return {
    id: crypto.randomUUID(),
    name,
    description: "",
  };
}

export function createUMLUseCase(name = "NewUseCase"): UMLUseCase {
  return {
    id: crypto.randomUUID(),
    name,
    description: "",
  };
}

export function createUMLUseCaseRelation(
  sourceId: string,
  targetId: string,
  type: UMLUseCaseRelationType = "association",
): UMLUseCaseRelation {
  return {
    id: crypto.randomUUID(),
    sourceId,
    targetId,
    type,
    label: "",
  };
}