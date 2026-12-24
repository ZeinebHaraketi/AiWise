export type UMLVisibility = "public" | "private" | "protected" | "package";

export type UMLAttribute = {
  id: string;
  name: string;
  type: string;
  visibility: UMLVisibility;
  isStatic: boolean;
  isReadOnly: boolean;
};

export type UMLMethodParameter = {
  id: string;
  name: string;
  type: string;
};

export type UMLMethod = {
  id: string;
  name: string;
  returnType: string;
  visibility: UMLVisibility;
  parameters: UMLMethodParameter[];
  isStatic: boolean;
  isAbstract: boolean;
};

export type UMLClass = {
  id: string;
  name: string;
  description: string;
  attributes: UMLAttribute[];
  methods: UMLMethod[];
  isAbstract: boolean;
};