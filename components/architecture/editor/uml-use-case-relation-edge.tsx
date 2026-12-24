"use client";

import { memo } from "react";
import {
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
  type EdgeProps,
} from "@xyflow/react";

import type { UMLUseCaseRelationEdge } from "@/features/architecture/utils/use-case-flow-adapter";

export const UMLUseCaseRelationEdgeComponent = memo(
  function UMLUseCaseRelationEdgeComponent({
    id,
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    data,
  }: EdgeProps<UMLUseCaseRelationEdge>) {
    if (!data) return null;

    const relation = data.relation;

    const [edgePath, labelX, labelY] = getBezierPath({
      sourceX,
      sourceY,
      sourcePosition,
      targetX,
      targetY,
      targetPosition,
    });

    const isDashed =
      relation.type === "include" || relation.type === "extend";

    const markerId = `use-case-${id}`;

    const markerEnd =
      relation.type === "generalization"
        ? `url(#${markerId}-triangle)`
        : relation.type === "include" || relation.type === "extend"
          ? `url(#${markerId}-arrow)`
          : undefined;

    return (
      <>
        <svg
          style={{
            position: "absolute",
            width: 0,
            height: 0,
          }}
        >
          <defs>
            <marker
              id={`${markerId}-triangle`}
              markerWidth="16"
              markerHeight="16"
              refX="15"
              refY="8"
              orient="auto"
              markerUnits="userSpaceOnUse"
              viewBox="0 0 16 16"
            >
              <path
                d="M 1 1 L 15 8 L 1 15 Z"
                fill="#111827"
                stroke="#8b5cf6"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            </marker>

            <marker
              id={`${markerId}-arrow`}
              markerWidth="12"
              markerHeight="12"
              refX="10"
              refY="6"
              orient="auto"
              markerUnits="userSpaceOnUse"
              viewBox="0 0 12 12"
            >
              <path
                d="M 1 1 L 10 6 L 1 11"
                fill="none"
                stroke="#8b5cf6"
                strokeWidth="1.5"
              />
            </marker>
          </defs>
        </svg>

        <BaseEdge
          id={id}
          path={edgePath}
          markerEnd={markerEnd}
          interactionWidth={20}
          style={{
            stroke: "#8b5cf6",
            strokeWidth: 2,
            strokeDasharray: isDashed ? "6 4" : undefined,
          }}
        />

        <EdgeLabelRenderer>
          <div
            className="nodrag nopan absolute rounded-md border border-[#374151] bg-[#111827] px-2 py-1 text-[10px] font-medium text-[#e2e8f0]"
            style={{
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
              pointerEvents: "all",
            }}
          >
            {relation.type}
            {relation.label && ` · ${relation.label}`}
          </div>
        </EdgeLabelRenderer>
      </>
    );
  },
);

UMLUseCaseRelationEdgeComponent.displayName =
  "UMLUseCaseRelationEdgeComponent";