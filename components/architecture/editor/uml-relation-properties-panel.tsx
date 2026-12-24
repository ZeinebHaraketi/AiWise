"use client";

import type { UMLRelation } from "@/types/uml-relation.types";
import {
  UML_RELATION_TYPES,
  UML_MULTIPLICITIES,
} from "@/features/architecture/constants/uml.constants";

type UMLRelationPropertiesPanelProps = {
  relation: UMLRelation;
  onChange: (updatedRelation: UMLRelation) => void;
  onClose: () => void;
};

export function UMLRelationPropertiesPanel({
  relation,
  onChange,
  onClose,
}: UMLRelationPropertiesPanelProps) {
  const updateRelation = (updates: Partial<UMLRelation>) => {
    onChange({
      ...relation,
      ...updates,
    });
  };

  return (
    <div className="flex flex-col gap-5 rounded-xl border border-[#202a3d] bg-[#111827] p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-[#f8fafc]">
          Relation Properties
        </h3>

        <button
          type="button"
          onClick={onClose}
          className="text-sm text-[#94a3b8] hover:text-white"
        >
          Close
        </button>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-xs font-medium text-[#94a3b8]">
          Relation Type
        </label>

        <select
          value={relation.type}
          onChange={(event) =>
            updateRelation({
              type: event.target.value as UMLRelation["type"],
            })
          }
          className="rounded-lg border border-[#334155] bg-[#080b16] px-3 py-2 text-sm text-[#f8fafc] outline-none focus:border-[#8b5cf6]"
        >
          {UML_RELATION_TYPES.map((type) => (
            <option key={type} value={type}>
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </option>
          ))}
        </select>

        <div className="flex flex-col gap-2">
          <label className="text-xs font-medium text-[#94a3b8]">Label</label>

          <input
            type="text"
            value={relation.label}
            onChange={(event) => updateRelation({ label: event.target.value })}
            placeholder="e.g. enrolls in"
            className="rounded-lg border border-[#334155] bg-[#080b16] px-3 py-2 text-sm text-[#f8fafc] outline-none focus:border-[#8b5cf6]"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-xs font-medium text-[#94a3b8]">
            Source Multiplicity
          </label>

          <select
            value={relation.sourceMultiplicity}
            onChange={(event) =>
              updateRelation({
                sourceMultiplicity: event.target
                  .value as UMLRelation["sourceMultiplicity"],
              })
            }
            className="rounded-lg border border-[#334155] bg-[#080b16] px-3 py-2 text-sm text-[#f8fafc] outline-none focus:border-[#8b5cf6]"
          >
            {UML_MULTIPLICITIES.map((multiplicity) => (
              <option key={multiplicity} value={multiplicity}>
                {multiplicity}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-xs font-medium text-[#94a3b8]">
            Target Multiplicity
          </label>

          <select
            value={relation.targetMultiplicity}
            onChange={(event) =>
              updateRelation({
                targetMultiplicity: event.target
                  .value as UMLRelation["targetMultiplicity"],
              })
            }
            className="rounded-lg border border-[#334155] bg-[#080b16] px-3 py-2 text-sm text-[#f8fafc] outline-none focus:border-[#8b5cf6]"
          >
            {UML_MULTIPLICITIES.map((multiplicity) => (
              <option key={multiplicity} value={multiplicity}>
                {multiplicity}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-xs font-medium text-[#94a3b8]">
            Source Role
          </label>

          <input
            type="text"
            value={relation.sourceRole}
            onChange={(event) =>
              updateRelation({ sourceRole: event.target.value })
            }
            placeholder="e.g. student"
            className="rounded-lg border border-[#334155] bg-[#080b16] px-3 py-2 text-sm text-[#f8fafc] outline-none focus:border-[#8b5cf6]"
          />
        </div>
        <div className="flex flex-col gap-2">
          <label className="text-xs font-medium text-[#94a3b8]">
            Target Role
          </label>

          <input
            type="text"
            value={relation.targetRole}
            onChange={(event) =>
              updateRelation({ targetRole: event.target.value })
            }
            placeholder="e.g. course"
            className="rounded-lg border border-[#334155] bg-[#080b16] px-3 py-2 text-sm text-[#f8fafc] outline-none focus:border-[#8b5cf6]"
          />
        </div>
      </div>
    </div>
  );
}
