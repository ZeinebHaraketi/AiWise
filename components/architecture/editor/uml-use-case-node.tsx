"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import type { UMLUseCaseShapeNode } from "@/features/architecture/utils/use-case-flow-adapter";

export function UMLUseCaseNodeComponent({
  data,
  selected,
}: NodeProps<UMLUseCaseShapeNode>) {
  return (
    <div
      className={`flex min-h-20 min-w-44 items-center justify-center rounded-[50%] border-2 px-6 py-4 transition-colors ${
        selected
          ? "border-[#8b5cf6] bg-[#8b5cf6]/15"
          : "border-[#64748b] bg-[#111827]"
      }`}
    >
      <Handle type="target" position={Position.Top} />

      <span className="max-w-36 text-center text-xs font-medium text-[#f8fafc]">
        {data.useCase.name}
      </span>

      <Handle type="source" position={Position.Bottom} />
      <Handle type="source" position={Position.Left} />
      <Handle type="source" position={Position.Right} />
    </div>
  );
}