export type UMLActor = {
  id: string;
  name: string;
  description: string;
};

export type UMLUseCase = {
  id: string;
  name: string;
  description: string;
};

export type UMLUseCaseRelationType =
  | "association"
  | "include"
  | "extend"
  | "generalization";

export type UMLUseCaseRelation = {
  id: string;
  sourceId: string;
  targetId: string;
  type: UMLUseCaseRelationType;
  label: string;
};