"use client";

import { ArchitectureEditor } from "./editor/architecture-editor";


export function ArchitectureWorkspace() {
  return (
    <div className="flex h-full flex-col gap-6 p-6">
      <div>
        <h1 className="text-2xl font-bold text-[#f8fafc]">
          Architecture & UML
        </h1>

        <p className="mt-2 text-sm text-[#94a3b8]">
          Design, visualize and manage your software architecture diagrams.
        </p>
      </div>

      <div className="min-h-0 flex-1">
        <ArchitectureEditor />
      </div>
    </div>
  );
}
