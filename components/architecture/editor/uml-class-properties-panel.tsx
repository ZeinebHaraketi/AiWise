"use client";

import type {
  UMLClass,
  UMLAttribute,
  UMLMethod,
} from "@/types/uml-class.types";

import {
  createUMLAttribute,
  createUMLMethod,
} from "@/features/architecture/utils/uml-factory";

type UMLClassPropertiesPanelProps = {
  umlClass: UMLClass;
  onChange: (updatedClass: UMLClass) => void;
  onClose: () => void;
};

export function UMLClassPropertiesPanel({
  umlClass,
  onChange,
  onClose,
}: UMLClassPropertiesPanelProps) {
  const updateClass = (updates: Partial<UMLClass>) => {
    onChange({
      ...umlClass,
      ...updates,
    });
  };

  const addAttribute = () => {
    const newAttribute: UMLAttribute = createUMLAttribute();

    updateClass({
      attributes: [...umlClass.attributes, newAttribute],
    });
  };

  const addMethod = () => {
    const newMethod: UMLMethod = createUMLMethod();

    updateClass({
      methods: [...umlClass.methods, newMethod],
    });
  };

  const updateAttribute = (
    attributeId: string,
    updates: Partial<UMLAttribute>,
  ) => {
    updateClass({
      attributes: umlClass.attributes.map((attribute) =>
        attribute.id === attributeId ? { ...attribute, ...updates } : attribute,
      ),
    });
  };

  const updateMethod = (methodId: string, updates: Partial<UMLMethod>) => {
    updateClass({
      methods: umlClass.methods.map((method) =>
        method.id === methodId ? { ...method, ...updates } : method,
      ),
    });
  };

  const removeAttribute = (attributeId: string) => {
    updateClass({
      attributes: umlClass.attributes.filter(
        (attribute) => attribute.id !== attributeId,
      ),
    });
  };

  const removeMethod = (methodId: string) => {
    updateClass({
      methods: umlClass.methods.filter((method) => method.id !== methodId),
    });
  };

  const addMethodParameter = (methodId: string) => {
    const method = umlClass.methods.find((item) => item.id === methodId);

    if (!method) return;

    updateMethod(methodId, {
      parameters: [
        ...method.parameters,
        {
          id: crypto.randomUUID(),
          name: "newParameter",
          type: "string",
        },
      ],
    });
  };

  const updateMethodParameter = (
    methodId: string,
    parameterId: string,
    updates: Partial<UMLMethod["parameters"][number]>,
  ) => {
    const method = umlClass.methods.find((item) => item.id === methodId);

    if (!method) return;

    updateMethod(methodId, {
      parameters: method.parameters.map((parameter) =>
        parameter.id === parameterId ? { ...parameter, ...updates } : parameter,
      ),
    });
  };

  const removeMethodParameter = (methodId: string, parameterId: string) => {
    const method = umlClass.methods.find((item) => item.id === methodId);

    if (!method) return;

    updateMethod(methodId, {
      parameters: method.parameters.filter(
        (parameter) => parameter.id !== parameterId,
      ),
    });
  };

  return (
    <div className="flex h-full flex-col rounded-xl border border-[#202a3d] bg-[#111827]">
      <div className="flex items-center justify-between border-b border-[#202a3d] px-4 py-4">
        <h3 className="text-sm font-semibold text-white">Class Properties</h3>

        <button
          type="button"
          onClick={onClose}
          className="rounded-lg px-2 py-1 text-sm text-slate-400 transition-colors hover:bg-[#202a3d] hover:text-white"
          aria-label="Close properties panel"
        >
          ✕
        </button>
      </div>

      <div className="flex flex-col gap-5 p-4">
        <div>
          <label
            htmlFor="uml-class-name"
            className="mb-2 block text-xs font-medium text-slate-400"
          >
            Class Name
          </label>

          <input
            id="uml-class-name"
            type="text"
            value={umlClass.name}
            onChange={(event) => updateClass({ name: event.target.value })}
            className="w-full rounded-lg border border-[#273449] bg-[#080b16] px-3 py-2 text-sm text-white outline-none transition-colors focus:border-[#8b5cf6]"
            placeholder="Enter class name"
          />
        </div>

        <div>
          <label
            htmlFor="uml-class-description"
            className="mb-2 block text-xs font-medium text-slate-400"
          >
            Description
          </label>

          <textarea
            id="uml-class-description"
            value={umlClass.description}
            onChange={(event) =>
              updateClass({ description: event.target.value })
            }
            rows={3}
            className="w-full resize-none rounded-lg border border-[#273449] bg-[#080b16] px-3 py-2 text-sm text-white outline-none transition-colors focus:border-[#8b5cf6]"
            placeholder="Describe this class..."
          />
        </div>

        <label className="flex cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            checked={umlClass.isAbstract}
            onChange={(event) =>
              updateClass({ isAbstract: event.target.checked })
            }
            className="size-4 accent-[#8b5cf6]"
          />

          <span className="text-sm text-slate-300">Abstract class</span>
        </label>

        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-white">Attributes</h4>

            <button
              type="button"
              onClick={addAttribute}
              className="rounded-lg bg-[#8b5cf6] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#7c3aed]"
            >
              + Add Attribute
            </button>
          </div>
        </div>

        {umlClass.attributes.map((attribute) => (
          <div
            key={attribute.id}
            className="rounded-lg border border-[#273449] bg-[#080b16] p-3"
          >
            <div className="flex flex-col gap-2">
              <input
                type="text"
                value={attribute.name}
                onChange={(event) =>
                  updateAttribute(attribute.id, { name: event.target.value })
                }
                placeholder="Attribute name"
                className="w-full rounded-lg border border-[#273449] bg-[#111827] px-3 py-2 text-sm text-white outline-none focus:border-[#8b5cf6]"
              />

              <input
                type="text"
                value={attribute.type}
                onChange={(event) =>
                  updateAttribute(attribute.id, { type: event.target.value })
                }
                placeholder="Attribute type"
                className="w-full rounded-lg border border-[#273449] bg-[#111827] px-3 py-2 text-sm text-white outline-none focus:border-[#8b5cf6]"
              />

              <select
                value={attribute.visibility}
                onChange={(event) =>
                  updateAttribute(attribute.id, {
                    visibility: event.target
                      .value as UMLAttribute["visibility"],
                  })
                }
                className="w-full rounded-lg border border-[#273449] bg-[#111827] px-3 py-2 text-sm text-white outline-none focus:border-[#8b5cf6]"
              >
                <option value="public">Public (+)</option>
                <option value="private">Private (-)</option>
                <option value="protected">Protected (#)</option>
                <option value="package">Package (~)</option>
              </select>
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={attribute.isStatic}
                  onChange={(event) =>
                    updateAttribute(attribute.id, {
                      isStatic: event.target.checked,
                    })
                  }
                  className="size-4 accent-[#8b5cf6]"
                />
                <span className="text-xs text-slate-300">Static</span>
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={attribute.isReadOnly}
                  onChange={(event) =>
                    updateAttribute(attribute.id, {
                      isReadOnly: event.target.checked,
                    })
                  }
                  className="size-4 accent-[#8b5cf6]"
                />
                <span className="text-xs text-slate-300">Read Only</span>
              </label>
              <button
                type="button"
                onClick={() => removeAttribute(attribute.id)}
                className="self-end rounded-lg px-3 py-1.5 text-xs font-medium text-red-400 transition-colors hover:bg-red-500/10"
              >
                Remove Attribute
              </button>
            </div>
          </div>
        ))}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-white">Methods</h4>

            <button
              type="button"
              onClick={addMethod}
              className="rounded-lg bg-[#8b5cf6] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#7c3aed]"
            >
              + Add Method
            </button>
          </div>
        </div>

        {umlClass.methods.map((method) => (
          <div
            key={method.id}
            className="rounded-lg border border-[#273449] bg-[#080b16] p-3"
          >
            <div className="flex flex-col gap-2">
              <input
                type="text"
                value={method.name}
                onChange={(event) =>
                  updateMethod(method.id, { name: event.target.value })
                }
                placeholder="Method name"
                className="w-full rounded-lg border border-[#273449] bg-[#111827] px-3 py-2 text-sm text-white outline-none focus:border-[#8b5cf6]"
              />

              <input
                type="text"
                value={method.returnType}
                onChange={(event) =>
                  updateMethod(method.id, { returnType: event.target.value })
                }
                placeholder="Return type"
                className="w-full rounded-lg border border-[#273449] bg-[#111827] px-3 py-2 text-sm text-white outline-none focus:border-[#8b5cf6]"
              />

              <select
                value={method.visibility}
                onChange={(event) =>
                  updateMethod(method.id, {
                    visibility: event.target.value as UMLMethod["visibility"],
                  })
                }
                className="w-full rounded-lg border border-[#273449] bg-[#111827] px-3 py-2 text-sm text-white outline-none focus:border-[#8b5cf6]"
              >
                <option value="public">Public (+)</option>
                <option value="private">Private (-)</option>
                <option value="protected">Protected (#)</option>
                <option value="package">Package (~)</option>
              </select>
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={method.isStatic}
                  onChange={(event) =>
                    updateMethod(method.id, {
                      isStatic: event.target.checked,
                    })
                  }
                  className="size-4 accent-[#8b5cf6]"
                />
                <span className="text-xs text-slate-300">Static</span>
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={method.isAbstract}
                  onChange={(event) =>
                    updateMethod(method.id, {
                      isAbstract: event.target.checked,
                    })
                  }
                  className="size-4 accent-[#8b5cf6]"
                />
                <span className="text-xs text-slate-300">Abstract</span>
              </label>
              <div className="flex flex-col gap-2 border-t border-[#273449] pt-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-400">
                    Parameters
                  </span>

                  <button
                    type="button"
                    onClick={() => addMethodParameter(method.id)}
                    className="text-xs font-medium text-[#a78bfa] hover:text-white"
                  >
                    + Add Parameter
                  </button>
                </div>

                {method.parameters.map((parameter) => (
                  <div key={parameter.id} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={parameter.name}
                      onChange={(event) =>
                        updateMethodParameter(method.id, parameter.id, {
                          name: event.target.value,
                        })
                      }
                      placeholder="Parameter name"
                      className="min-w-0 flex-1 rounded-lg border border-[#273449] bg-[#111827] px-2 py-2 text-xs text-white outline-none focus:border-[#8b5cf6]"
                    />

                    <input
                      type="text"
                      value={parameter.type}
                      onChange={(event) =>
                        updateMethodParameter(method.id, parameter.id, {
                          type: event.target.value,
                        })
                      }
                      placeholder="Type"
                      className="min-w-0 flex-1 rounded-lg border border-[#273449] bg-[#111827] px-2 py-2 text-xs text-white outline-none focus:border-[#8b5cf6]"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        removeMethodParameter(method.id, parameter.id)
                      }
                      className="text-xs text-red-400 hover:text-red-300"
                      aria-label="Remove parameter"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => removeMethod(method.id)}
                className="self-end rounded-lg px-3 py-1.5 text-xs font-medium text-red-400 transition-colors hover:bg-red-500/10"
              >
                Remove Method
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
