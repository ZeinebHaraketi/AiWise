import type {
  UMLClass,
  UMLAttribute,
  UMLMethod,
} from "@/types/uml-class.types";

export function createUMLClass(name = "NewClass"): UMLClass {
  return {
    id: crypto.randomUUID(),
    name,
    description: "",
    attributes: [],
    methods: [],
    isAbstract: false,
  };
}

export function createUMLAttribute(): UMLAttribute {
  return {
    id: crypto.randomUUID(),
    name: "newAttribute",
    type: "string",
    visibility: "private",
    isStatic: false,
    isReadOnly: false,
  };
}

export function createUMLMethod(): UMLMethod {
  return {
    id: crypto.randomUUID(),
    name: "newMethod",
    returnType: "void",
    visibility: "public",
    parameters: [],
    isStatic: false,
    isAbstract: false,
  };
}