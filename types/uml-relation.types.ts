export type UMLRelationType =
  | "association"
  | "inheritance"
  | "aggregation"
  | "composition"
  | "dependency";

export type UMLMultiplicity =
  | "1"
  | "0..1"
  | "*"
  | "0..*"
  | "1..*";

export type UMLRelation = {
  id: string;
  sourceClassId: string;
  targetClassId: string;
  type: UMLRelationType;
  label: string;
  sourceMultiplicity: UMLMultiplicity;
  targetMultiplicity: UMLMultiplicity;
  sourceRole: string;
  targetRole: string;
};