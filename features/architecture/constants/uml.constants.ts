import type { UMLVisibility } from "@/types/uml-class.types";
import type {
  UMLMultiplicity,
  UMLRelationType,
} from "@/types/uml-relation.types";

export const UML_VISIBILITIES: UMLVisibility[] = [
  "public",
  "private",
  "protected",
  "package",
];

export const UML_RELATION_TYPES: UMLRelationType[] = [
  "association",
  "inheritance",
  "aggregation",
  "composition",
  "dependency",
];

export const UML_MULTIPLICITIES: UMLMultiplicity[] = [
  "1",
  "0..1",
  "*",
  "0..*",
  "1..*",
];