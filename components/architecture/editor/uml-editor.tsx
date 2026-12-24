"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Background,
  Controls,
  MiniMap,
  ReactFlow,
  useNodesState,
  useEdgesState,
  useReactFlow,
  type OnConnect,
  addEdge,
  BackgroundVariant,
  ReactFlowProvider,
} from "@xyflow/react";

import { UML_NODE_TYPES } from "@/features/architecture/constants/node-types.constants";
import {
  EDITOR_CONFIG,
  EDITOR_BACKGROUND,
} from "@/features/architecture/constants/editor.constants";
import type {
  UMLClassNode,
  UMLRelationEdge,
} from "@/features/architecture/utils/uml-flow-adapter";

import { createUMLClass } from "@/features/architecture/utils/uml-factory";

import {
  createUMLClassNode,
  restoreUMLNodes,
  restoreUMLEdges,
} from "@/features/architecture/utils/uml-flow-adapter";

import { UML_EDGE_TYPES } from "@/features/architecture/constants/edge-types.constants";
import type { UMLRelation } from "@/types/uml-relation.types";

import { UMLClassPropertiesPanel } from "@/components/architecture/editor/uml-class-properties-panel";
import { UMLClass } from "@/types/uml-class.types";

import {
  getDiagrams,
  getDiagram,
  createDiagram,
  updateDiagram,
  deleteDiagram,
} from "@/features/architecture/services/diagram.service";

import type {
  DiagramSummary,
  DiagramType,
  UMLDiagramContent,
  UMLUseCaseDiagramContent,
} from "@/types/diagram.types";

import { UMLRelationPropertiesPanel } from "@/components/architecture/editor/uml-relation-properties-panel";

import { DiagramList } from "@/components/architecture/diagrams/diagram-list";


const INITIAL_VIEWPORT = {
  x: 0,
  y: 0,
  zoom: EDITOR_CONFIG.defaultZoom,
};

function UMLEditorContent() {
  const { setViewport } = useReactFlow();
  const [nodes, setNodes, onNodesChange] = useNodesState<UMLClassNode>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<UMLRelationEdge>([]);

  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);
  const [selectedRelationId, setSelectedRelationId] = useState<string | null>(
    null,
  );

  const initialViewport = INITIAL_VIEWPORT;

  const [viewport, setViewportState] = useState(initialViewport);

  const [diagrams, setDiagrams] = useState<DiagramSummary[]>([]);

  const [selectedDiagramId, setSelectedDiagramId] = useState<string | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const selectionRequestId = useRef(0);

  useEffect(() => {
    let isMounted = true;

    async function loadDiagrams() {
      try {
        setIsLoading(true);
        setError(null);

        const savedDiagrams = await getDiagrams();

        if (isMounted) {
          setDiagrams(savedDiagrams);
        }
      } catch (error) {
        if (isMounted) {
          setError(
            error instanceof Error ? error.message : "Unable to load diagrams",
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadDiagrams();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleSelectDiagram = useCallback(
    async (diagram: DiagramSummary) => {
      const requestId = ++selectionRequestId.current;

      try {
        setError(null);

        const savedDiagram = await getDiagram(diagram.id);

        // Ignore outdated requests.
        if (requestId !== selectionRequestId.current) {
          return;
        }

        if (!savedDiagram.content) {
          setError("This diagram has no saved content.");
          return;
        }

        if (savedDiagram.type !== "Class") {
          setError("This diagram type is not supported by the Class Editor.");
          return;
        }

        const content = savedDiagram.content as UMLDiagramContent;

        setNodes(restoreUMLNodes(content.nodes));
        setEdges(restoreUMLEdges(content.edges));

        setViewportState(content.viewport);
        setViewport(content.viewport);

        setSelectedDiagramId(savedDiagram.id);
        setSelectedClassId(null);
        setSelectedRelationId(null);
      } catch (error) {
        if (requestId === selectionRequestId.current) {
          setError(
            error instanceof Error ? error.message : "Unable to load diagram",
          );
        }
      }
    },
    [setNodes, setEdges, setViewport],
  );

  const handleCreateDiagram = useCallback(
    async (type: DiagramType) => {
      try {
        setIsSaving(true);
        setError(null);
        selectionRequestId.current += 1;

        const initialViewport = INITIAL_VIEWPORT;

        const content: UMLDiagramContent = {
          nodes: [],
          edges: [],
          viewport: initialViewport,
        };

        const newDiagram = await createDiagram({
          name: "Untitled Class Diagram",
          description: "",
          type: "Class",
          projectId: null,
          content,
        });

        setDiagrams((current) => [
          {
            id: newDiagram.id,
            name: newDiagram.name,
            description: newDiagram.description,
            type: newDiagram.type,
            status: newDiagram.status,
            projectId: newDiagram.projectId,
            createdAt: newDiagram.createdAt,
            updatedAt: newDiagram.updatedAt,
          },
          ...current,
        ]);
        setNodes([]);
        setEdges([]);
        setViewportState(initialViewport);
        setViewport(initialViewport);

        setSelectedDiagramId(newDiagram.id);
        setSelectedClassId(null);
        setSelectedRelationId(null);
      } catch (error) {
        setError(
          error instanceof Error ? error.message : "Unable to create diagram",
        );
      } finally {
        setIsSaving(false);
      }
    },
    [setNodes, setEdges, setViewport],
  );

  const handleSaveDiagram = useCallback(async () => {
    if (!selectedDiagramId) {
      setError("Please create or select a diagram first.");
      return;
    }

    try {
      setIsSaving(true);
      setError(null);

      const content: UMLDiagramContent = {
        nodes,
        edges,
        viewport,
      };

      const updatedDiagram = await updateDiagram(selectedDiagramId, {
        content,
      });

      setDiagrams((current) =>
        current.map((diagram) =>
          diagram.id === updatedDiagram.id
            ? {
                ...diagram,
                name: updatedDiagram.name,
                description: updatedDiagram.description,
                type: updatedDiagram.type,
                status: updatedDiagram.status,
                projectId: updatedDiagram.projectId,
                updatedAt: updatedDiagram.updatedAt,
              }
            : diagram,
        ),
      );
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Unable to save diagram",
      );
    } finally {
      setIsSaving(false);
    }
  }, [selectedDiagramId, nodes, edges, viewport]);

  const handleRenameDiagram = useCallback(
    async (diagramId: string, newName: string) => {
      try {
        setError(null);

        const updatedDiagram = await updateDiagram(diagramId, {
          name: newName,
        });

        setDiagrams((current) =>
          current.map((diagram) =>
            diagram.id === updatedDiagram.id
              ? {
                  ...diagram,
                  name: updatedDiagram.name,
                  updatedAt: updatedDiagram.updatedAt,
                }
              : diagram,
          ),
        );
      } catch (error) {
        setError(
          error instanceof Error ? error.message : "Unable to rename diagram",
        );
        throw error;
      }
    },
    [],
  );

  const handleDeleteDiagram = useCallback(
    async (diagramId: string) => {
      try {
        setError(null);

        await deleteDiagram(diagramId);

        setDiagrams((current) =>
          current.filter((diagram) => diagram.id !== diagramId),
        );

        if (selectedDiagramId === diagramId) {
          setSelectedDiagramId(null);
          setSelectedClassId(null);
          setSelectedRelationId(null);
          setNodes([]);
          setEdges([]);
          setViewportState(initialViewport);
          setViewport(initialViewport);
        }
      } catch (error) {
        setError(
          error instanceof Error ? error.message : "Unable to delete diagram",
        );
        throw error;
      }
    },
    [selectedDiagramId, setNodes, setEdges, setViewport],
  );

  const selectedRelation =
    edges.find((edge) => edge.id === selectedRelationId)?.data?.umlRelation ??
    null;
  const selectedClass =
    nodes.find((node) => node.id === selectedClassId)?.data.umlClass ?? null;

  const nodeTypes = useMemo(() => UML_NODE_TYPES, []);

  const onConnect: OnConnect = useCallback(
    (connection) => {
      const relation: UMLRelation = {
        id: crypto.randomUUID(),
        sourceClassId: connection.source,
        targetClassId: connection.target,
        type: "association",
        label: "",
        sourceMultiplicity: "1",
        targetMultiplicity: "1",
        sourceRole: "",
        targetRole: "",
      };

      setEdges((currentEdges) =>
        addEdge(
          {
            id: relation.id,
            source: relation.sourceClassId,
            target: relation.targetClassId,
            type: "umlRelation",
            data: {
              umlRelation: relation,
            },
          },
          currentEdges,
        ),
      );
    },
    [setEdges],
  );

  const handleAddClass = useCallback(() => {
    const newClass = createUMLClass();

    const position = {
      x: 150 + Math.random() * 200,
      y: 100 + Math.random() * 200,
    };

    const newNode = createUMLClassNode(newClass, position);

    setNodes((currentNodes) => [...currentNodes, newNode]);
  }, [setNodes]);

  const handleClassChange = useCallback(
    (updatedClass: UMLClass) => {
      setNodes((currentNodes) =>
        currentNodes.map((node) =>
          node.id === updatedClass.id
            ? {
                ...node,
                data: {
                  ...node.data,
                  umlClass: updatedClass,
                },
              }
            : node,
        ),
      );
    },
    [setNodes],
  );

  const handleRelationChange = useCallback(
    (updatedRelation: UMLRelation) => {
      setEdges((currentEdges) =>
        currentEdges.map((edge) =>
          edge.id === updatedRelation.id
            ? {
                ...edge,
                data: {
                  ...edge.data,
                  umlRelation: updatedRelation,
                },
              }
            : edge,
        ),
      );
    },
    [setEdges],
  );

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-[#f8fafc]">
            UML Class Diagram
          </h2>
          <p className="mt-1 text-xs text-[#94a3b8]">
            Design and manage your UML diagrams.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSaveDiagram}
            disabled={!selectedDiagramId || isSaving}
            className="rounded-lg border border-[#334155] px-4 py-2 text-sm font-medium text-[#f8fafc] transition-colors hover:bg-[#1e293b] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSaving ? "Saving..." : "Save Diagram"}
          </button>

          <button
            type="button"
            onClick={handleAddClass}
            disabled={!selectedDiagramId || isSaving}
            className="rounded-lg bg-[#8b5cf6] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#7c3aed] disabled:cursor-not-allowed disabled:opacity-50"
          >
            + Add Class
          </button>
        </div>
      </div>

      {isLoading && (
        <p className="text-sm text-[#94a3b8]">Loading diagrams...</p>
      )}

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <div className="flex h-[650px] w-full gap-3">
        <div className="w-[250px] shrink-0">
          <DiagramList
            diagrams={diagrams}
            selectedDiagramId={selectedDiagramId}
            onSelect={handleSelectDiagram}
            onCreate={handleCreateDiagram}
            onRename={handleRenameDiagram}
            onDelete={handleDeleteDiagram}
          />
        </div>
        <div className="min-w-0 flex-1 overflow-hidden rounded-xl border border-[#202a3d] bg-[#080b16]">
          {" "}
          <ReactFlow<UMLClassNode, UMLRelationEdge>
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onMove={(_, nextViewport) => {
              setViewportState(nextViewport);
            }}
            onConnect={onConnect}
            onNodeClick={(_, node) => {
              setSelectedClassId(node.id);
              setSelectedRelationId(null);
            }}
            onEdgeClick={(_, edge) => {
              setSelectedRelationId(edge.id);
              setSelectedClassId(null);
            }}
            onPaneClick={() => {
              setSelectedClassId(null);
              setSelectedRelationId(null);
            }}
            nodeTypes={nodeTypes}
            edgeTypes={UML_EDGE_TYPES}
            minZoom={EDITOR_CONFIG.minZoom}
            maxZoom={EDITOR_CONFIG.maxZoom}
            defaultViewport={viewport}
            snapToGrid={EDITOR_CONFIG.snapToGrid}
            snapGrid={EDITOR_CONFIG.snapGrid}
            deleteKeyCode={["Backspace", "Delete"]}
          >
            <Background
              variant={BackgroundVariant.Dots}
              gap={EDITOR_BACKGROUND.gap}
              size={EDITOR_BACKGROUND.size}
              color="#334155"
            />
            <Controls />
            <MiniMap nodeColor="#8b5cf6" maskColor="rgba(8, 11, 22, 0.7)" />
          </ReactFlow>
        </div>
        {selectedClass && (
          <div className="w-[300px] shrink-0">
            <UMLClassPropertiesPanel
              umlClass={selectedClass}
              onChange={handleClassChange}
              onClose={() => setSelectedClassId(null)}
            />
          </div>
        )}

        {selectedRelation && (
          <div className="w-[300px] shrink-0">
            <UMLRelationPropertiesPanel
              relation={selectedRelation}
              onChange={handleRelationChange}
              onClose={() => setSelectedRelationId(null)}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export function UMLEditor() {
  return (
    <ReactFlowProvider>
      <UMLEditorContent />
    </ReactFlowProvider>
  );
}
