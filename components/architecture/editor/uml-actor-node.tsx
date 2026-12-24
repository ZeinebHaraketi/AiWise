"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import type { UMLActorNode } from "@/features/architecture/utils/use-case-flow-adapter";

export function UMLActorNodeComponent({
  data,
  selected,
}: NodeProps<UMLActorNode>) {
  return (
    <div
      className={`flex min-w-28 flex-col items-center rounded-lg border px-4 py-3 transition-colors ${
        selected
          ? "border-[#8b5cf6] bg-[#8b5cf6]/10"
          : "border-[#334155] bg-[#111827]"
      }`}
    >
      <Handle type="target" position={Position.Top} />

      <svg
        width="44"
        height="64"
        viewBox="0 0 44 64"
        fill="none"
        aria-hidden="true"
      >
        <circle
          cx="22"
          cy="9"
          r="6"
          stroke="#cbd5e1"
          strokeWidth="2"
        />
        <path
          d="M22 15 V39 M8 25 L22 19 L36 25 M22 39 L10 57 M22 39 L34 57"
          stroke="#cbd5e1"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <span className="mt-2 max-w-32 truncate text-xs font-medium text-[#f8fafc]">
        {data.actor.name}
      </span>

      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}