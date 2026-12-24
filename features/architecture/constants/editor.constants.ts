export const EDITOR_CONFIG = {
  minZoom: 0.25,
  maxZoom: 2,
  defaultZoom: 1,
  fitViewPadding: 0.2,
  snapToGrid: true,
  snapGrid: [16, 16] as [number, number],
};

export const UML_NODE_DIMENSIONS = {
  defaultWidth: 260,
  minWidth: 200,
  maxWidth: 500,
  headerHeight: 48,
  sectionPadding: 12,
};

export const EDITOR_BACKGROUND = {
  variant: "cross" as const,
  gap: 20,
  size: 1,
};
