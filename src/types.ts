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

// === Node Type Creator ===

export type HandlePosition = 'top' | 'bottom' | 'left' | 'right';

export interface HandleConfig {
  id: string;
  type: 'target' | 'source';
  position: HandlePosition;
}

export type CustomFieldType = 'text' | 'dropdown' | 'toggle';

export interface TextFieldDef {
  id: string;
  label: string;
  type: 'text';
  defaultValue: string;
}

export interface DropdownFieldDef {
  id: string;
  label: string;
  type: 'dropdown';
  options: string[];
  defaultValue: string;
}

export interface ToggleFieldDef {
  id: string;
  label: string;
  type: 'toggle';
  defaultValue: boolean;
}

export type CustomFieldDef = TextFieldDef | DropdownFieldDef | ToggleFieldDef;

export interface NodeVisualConfig {
  name: string;
  backgroundColor: string;
  textColor: string;
  borderColor: string;
  borderRadius: number;
  fontSize: number;
  icon: string;
}

export interface CustomNodeTypeDef {
  id: string;
  typeKey: string;
  visual: NodeVisualConfig;
  handles: HandleConfig[];
  fields: CustomFieldDef[];
  createdAt: number;
}

export interface CustomNodeData extends Record<string, unknown> {
  typeDefId: string;
  label: string;
  fields: Record<string, string | boolean>;
}

// === Save / Load ===

export interface PlaygroundState {
  nodes: import('@xyflow/react').Node[];
  edges: import('@xyflow/react').Edge[];
  canvas: CanvasSettings;
  interaction: InteractionSettings;
  edgeSettings: EdgeSettings;
  customTypeDefs: CustomNodeTypeDef[];
}

export interface SaveSlot {
  id: string;
  name: string;
  savedAt: number;
  state: PlaygroundState;
}
