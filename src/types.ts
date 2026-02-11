import { BackgroundVariant } from '@xyflow/react';

export interface CanvasSettings {
  showMinimap: boolean;
  showControls: boolean;
  backgroundVariant: BackgroundVariant;
  backgroundGap: number;
  backgroundColor: string;
  backgroundPatternColor: string;
  snapToGrid: boolean;
  snapGridSize: number;
  minZoom: number;
  maxZoom: number;
}

export interface InteractionSettings {
  nodesDraggable: boolean;
  nodesConnectable: boolean;
  elementsSelectable: boolean;
  deleteEnabled: boolean;
  panOnDrag: boolean;
  zoomOnScroll: boolean;
}

export interface EdgeSettings {
  defaultEdgeType: 'default' | 'straight' | 'step' | 'smoothstep';
  animated: boolean;
  showLabels: boolean;
}

export interface ViewportInfo {
  x: number;
  y: number;
  zoom: number;
}
