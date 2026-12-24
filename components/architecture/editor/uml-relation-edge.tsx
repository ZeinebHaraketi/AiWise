"use client";

import { memo } from "react";
import {
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
  type EdgeProps,
} from "@xyflow/react";
import type { UMLRelationEdge } from "@/features/architecture/utils/uml-flow-adapter";

export const UMLRelationEdgeComponent = memo(function UMLRelationEdgeComponent({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
}: EdgeProps<UMLRelationEdge>) {
  if (!data) return null;

  const relation = data.umlRelation;

  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  const strokeDasharray = relation.type === "dependency" ? "6 4" : undefined;

  const markerId = `uml-${id}`;

  const markerStart =
    relation.type === "aggregation" || relation.type === "composition"
      ? `url(#${markerId}-diamond)`
      : undefined;

  const markerEnd =
    relation.type === "inheritance"
      ? `url(#${markerId}-triangle)`
      : relation.type === "dependency"
        ? `url(#${markerId}-arrow)`
        : undefined;

  const sourceLabelX = sourceX + (targetX - sourceX) * 0.18;
  const sourceLabelY = sourceY + (targetY - sourceY) * 0.18;

  const targetLabelX = targetX + (sourceX - targetX) * 0.18;
  const targetLabelY = targetY + (sourceY - targetY) * 0.18;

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
          {/* UML Inheritance: Hollow Triangle */}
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

          {/* UML Aggregation: Hollow Diamond */}
          <marker
            id={`${markerId}-diamond`}
            markerWidth="12"
            markerHeight="12"
            refX="0"
            refY="6"
            orient="auto-start-reverse"
            markerUnits="userSpaceOnUse"
            viewBox="0 0 12 12"
          >
            <path
              d="M 0 6 L 6 0 L 12 6 L 6 12 Z"
              fill="#111827"
              stroke="#8b5cf6"
              strokeWidth="1.5"
            />
          </marker>

          {/* UML Dependency: Open Arrow */}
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
        markerStart={markerStart}
        markerEnd={markerEnd}
        interactionWidth={20}
        style={{
          stroke: "#8b5cf6",
          strokeWidth: 2,
          strokeDasharray,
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
        {/* Source Multiplicity */}
        {relation.sourceMultiplicity && (
          <div
            className="nodrag nopan absolute rounded bg-[#111827] px-1.5 py-0.5 text-[10px] font-semibold text-[#c4b5fd]"
            style={{
              transform: `translate(-50%, -50%) translate(${sourceLabelX}px, ${sourceLabelY}px)`,
              pointerEvents: "none",
            }}
          >
            {relation.sourceMultiplicity}
          </div>
        )}

        {/* Target Multiplicity */}
        {relation.targetMultiplicity && (
          <div
            className="nodrag nopan absolute rounded bg-[#111827] px-1.5 py-0.5 text-[10px] font-semibold text-[#c4b5fd]"
            style={{
              transform: `translate(-50%, -50%) translate(${targetLabelX}px, ${targetLabelY}px)`,
              pointerEvents: "none",
            }}
          >
            {relation.targetMultiplicity}
          </div>
        )}

        {/* Source Role */}
        {relation.sourceRole && (
          <div
            className="nodrag nopan absolute rounded bg-[#111827] px-1.5 py-0.5 text-[10px] text-[#a5b4fc]"
            style={{
              transform: `translate(-50%, -50%) translate(${
                sourceX + (targetX - sourceX) * 0.35
              }px, ${sourceY + (targetY - sourceY) * 0.35 - 14}px)`,
              pointerEvents: "none",
            }}
          >
            {relation.sourceRole}
          </div>
        )}

        {/* Target Role */}
        {relation.targetRole && (
          <div
            className="nodrag nopan absolute rounded bg-[#111827] px-1.5 py-0.5 text-[10px] text-[#a5b4fc]"
            style={{
              transform: `translate(-50%, -50%) translate(${
                targetX + (sourceX - targetX) * 0.35
              }px, ${targetY + (sourceY - targetY) * 0.35 - 14}px)`,
              pointerEvents: "none",
            }}
          >
            {relation.targetRole}
          </div>
        )}
      </EdgeLabelRenderer>
    </>
  );
});

UMLRelationEdgeComponent.displayName = "UMLRelationEdgeComponent";
