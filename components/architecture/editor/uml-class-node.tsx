"use client";

import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import type { UMLClassNode } from "@/features/architecture/utils/uml-flow-adapter";

export const UMLClassNodeComponent = memo(function UMLClassNodeComponent({
  data,
  selected,
}: NodeProps<UMLClassNode>) {
  const umlClass = data.umlClass;

  return (
    <div
      className={`min-w-[200px] max-w-[500px] overflow-hidden rounded-xl border bg-[#111827] shadow-lg transition-shadow ${
        selected ? "border-[#8b5cf6] shadow-[#8b5cf6]/20" : "border-[#202a3d]"
      }`}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!h-2.5 !w-2.5 !border-2 !border-[#111827] !bg-[#8b5cf6]"
      />

      <div className="border-b border-[#202a3d] bg-[#1a2235] px-4 py-3 text-center">
        {umlClass.isAbstract && (
          <p className="mb-1 text-[10px] italic text-[#94a3b8]">abstract</p>
        )}

        <h3 className="text-sm font-semibold text-[#f8fafc]">
          {umlClass.name}
        </h3>
      </div>

      <div className="border-b border-[#202a3d] px-4 py-3">
        {umlClass.attributes.length === 0 ? (
          <p className="text-xs italic text-[#64748b]">No attributes</p>
        ) : (
          umlClass.attributes.map((attribute) => (
            <p
              key={attribute.id}
              className={`py-0.5 text-xs text-[#e2e8f0] ${
                attribute.isStatic ? "underline underline-offset-2" : ""
              }`}
            >
              <span className="text-[#8b5cf6]">
                {attribute.visibility === "public"
                  ? "+"
                  : attribute.visibility === "private"
                    ? "-"
                    : attribute.visibility === "protected"
                      ? "#"
                      : "~"}
              </span>{" "}
              {attribute.name}: {attribute.type}
              {attribute.isReadOnly && (
                <span className="ml-1 text-[10px] text-[#a78bfa]">
                  {"{readOnly}"}
                </span>
              )}{" "}
            </p>
          ))
        )}
      </div>

      <div className="px-4 py-3">
        {umlClass.methods.length === 0 ? (
          <p className="text-xs italic text-[#64748b]">No methods</p>
        ) : (
          umlClass.methods.map((method) => (
            <p
              key={method.id}
              className={`py-0.5 text-xs text-[#e2e8f0] ${
                method.isStatic ? "underline underline-offset-2" : ""
              } ${method.isAbstract ? "italic" : ""}`}
            >
              {" "}
              <span className="text-[#8b5cf6]">
                {method.visibility === "public"
                  ? "+"
                  : method.visibility === "private"
                    ? "-"
                    : method.visibility === "protected"
                      ? "#"
                      : "~"}
              </span>{" "}
              {method.name}(
              {method.parameters
                .map((parameter) => `${parameter.name}: ${parameter.type}`)
                .join(", ")}
              ): {method.returnType}
            </p>
          ))
        )}
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        className="!h-2.5 !w-2.5 !border-2 !border-[#111827] !bg-[#8b5cf6]"
      />
    </div>
  );
});

UMLClassNodeComponent.displayName = "UMLClassNodeComponent";
