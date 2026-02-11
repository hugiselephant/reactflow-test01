import { useCallback, useState, useRef } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  ReactFlowProvider,
  addEdge,
  useNodesState,
  useEdgesState,
  useOnViewportChange,
  BackgroundVariant,
  type OnConnect,
  type Node,
  type Edge,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import ColorNode from './components/ColorNode';
import Toolbar from './components/Toolbar';
import Sidebar from './components/Sidebar';
import type { CanvasSettings, InteractionSettings, EdgeSettings, ViewportInfo } from './types';
import './App.css';

const nodeTypes = { color: ColorNode };

const initialNodes: Node[] = [
  {
    id: 'input-1',
    type: 'input',
    position: { x: 220, y: 0 },
    data: { label: 'Data Source' },
    style: { background: '#1e293b', color: '#e2e8f0', border: '1px solid #334155', fontSize: 13 },
  },
  {
    id: 'default-1',
    type: 'default',
    position: { x: 60, y: 150 },
    data: { label: 'Transform' },
    style: { background: '#1e293b', color: '#e2e8f0', border: '1px solid #334155', fontSize: 13 },
  },
  {
    id: 'default-2',
    type: 'default',
    position: { x: 360, y: 150 },
    data: { label: 'Validate' },
    style: { background: '#1e293b', color: '#e2e8f0', border: '1px solid #334155', fontSize: 13 },
  },
  {
    id: 'color-1',
    type: 'color',
    position: { x: 180, y: 310 },
    data: { label: 'Processor', color: '#6366f1' },
  },
  {
    id: 'group-1',
    type: 'group',
    position: { x: 500, y: 280 },
    data: {},
    style: {
      width: 220,
      height: 140,
      background: 'rgba(99, 102, 241, 0.08)',
      border: '1.5px dashed #4f46e5',
      borderRadius: 12,
    },
  },
  {
    id: 'group-child-1',
    type: 'default',
    position: { x: 30, y: 40 },
    data: { label: 'Sub-process' },
    parentId: 'group-1',
    extent: 'parent' as const,
    style: { background: '#312e81', color: '#c7d2fe', border: '1px solid #4338ca', fontSize: 12 },
  },
  {
    id: 'output-1',
    type: 'output',
    position: { x: 220, y: 480 },
    data: { label: 'Output' },
    style: { background: '#1e293b', color: '#e2e8f0', border: '1px solid #334155', fontSize: 13 },
  },
];

const initialEdges: Edge[] = [
  { id: 'e1', source: 'input-1', target: 'default-1', type: 'smoothstep', label: 'stream', animated: true },
  { id: 'e2', source: 'input-1', target: 'default-2', type: 'default' },
  { id: 'e3', source: 'default-1', target: 'color-1', type: 'smoothstep' },
  { id: 'e4', source: 'default-2', target: 'group-child-1', type: 'step' },
  { id: 'e5', source: 'color-1', target: 'output-1', type: 'default', animated: true },
  { id: 'e6', source: 'group-child-1', target: 'output-1', type: 'straight' },
];

const defaultCanvas: CanvasSettings = {
  showMinimap: true,
  showControls: true,
  backgroundVariant: BackgroundVariant.Dots,
  backgroundGap: 20,
  backgroundColor: '#0f1117',
  backgroundPatternColor: '#1e2030',
  snapToGrid: false,
  snapGridSize: 15,
  minZoom: 0.2,
  maxZoom: 4,
};

const defaultInteraction: InteractionSettings = {
  nodesDraggable: true,
  nodesConnectable: true,
  elementsSelectable: true,
  deleteEnabled: true,
  panOnDrag: true,
  zoomOnScroll: true,
};

const defaultEdgeSettings: EdgeSettings = {
  defaultEdgeType: 'default',
  animated: false,
  showLabels: true,
};

let nodeIdCounter = 100;

function FlowPlayground() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [canvas, setCanvas] = useState<CanvasSettings>(defaultCanvas);
  const [interaction, setInteraction] = useState<InteractionSettings>(defaultInteraction);
  const [edgeSettings, setEdgeSettings] = useState<EdgeSettings>(defaultEdgeSettings);
  const [viewport, setViewport] = useState<ViewportInfo>({ x: 0, y: 0, zoom: 1 });
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const reactFlowWrapper = useRef<HTMLDivElement>(null);

  useOnViewportChange({
    onChange: (vp) => setViewport({ x: vp.x, y: vp.y, zoom: vp.zoom }),
  });

  const onConnect: OnConnect = useCallback(
    (connection) => {
      const edge: Edge = {
        ...connection,
        id: `e-${Date.now()}`,
        type: edgeSettings.defaultEdgeType,
        animated: edgeSettings.animated,
        label: edgeSettings.showLabels ? 'edge' : undefined,
      };
      setEdges((eds) => addEdge(edge, eds));
    },
    [setEdges, edgeSettings]
  );

  const onCanvasChange = useCallback(
    <K extends keyof CanvasSettings>(key: K, value: CanvasSettings[K]) => {
      setCanvas((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const onInteractionChange = useCallback(
    <K extends keyof InteractionSettings>(key: K, value: InteractionSettings[K]) => {
      setInteraction((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const onEdgeSettingsChange = useCallback(
    <K extends keyof EdgeSettings>(key: K, value: EdgeSettings[K]) => {
      setEdgeSettings((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const onAddNode = useCallback(
    (type: string) => {
      nodeIdCounter++;
      const id = `${type}-${nodeIdCounter}`;
      const centerX = (-viewport.x + 400) / viewport.zoom;
      const centerY = (-viewport.y + 300) / viewport.zoom;

      let newNode: Node;
      if (type === 'color') {
        newNode = {
          id,
          type: 'color',
          position: { x: centerX, y: centerY },
          data: { label: `Color ${nodeIdCounter}`, color: '#6366f1' },
        };
      } else if (type === 'group') {
        newNode = {
          id,
          type: 'group',
          position: { x: centerX, y: centerY },
          data: {},
          style: {
            width: 220,
            height: 140,
            background: 'rgba(99, 102, 241, 0.08)',
            border: '1.5px dashed #4f46e5',
            borderRadius: 12,
          },
        };
      } else {
        newNode = {
          id,
          type,
          position: { x: centerX, y: centerY },
          data: { label: `${type.charAt(0).toUpperCase() + type.slice(1)} ${nodeIdCounter}` },
          style: { background: '#1e293b', color: '#e2e8f0', border: '1px solid #334155', fontSize: 13 },
        };
      }
      setNodes((nds) => [...nds, newNode]);
    },
    [setNodes, viewport]
  );

  const onReset = useCallback(() => {
    setNodes(initialNodes);
    setEdges(initialEdges);
    setCanvas(defaultCanvas);
    setInteraction(defaultInteraction);
    setEdgeSettings(defaultEdgeSettings);
  }, [setNodes, setEdges]);

  return (
    <div className="app-layout">
      <Toolbar
        nodes={nodes}
        edges={edges}
        onReset={onReset}
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((s) => !s)}
      />
      <div className="app-body">
        <Sidebar
          open={sidebarOpen}
          canvas={canvas}
          onCanvasChange={onCanvasChange}
          interaction={interaction}
          onInteractionChange={onInteractionChange}
          edgeSettings={edgeSettings}
          onEdgeSettingsChange={onEdgeSettingsChange}
          viewport={viewport}
          onAddNode={onAddNode}
        />
        <div className="canvas-wrapper" ref={reactFlowWrapper} style={{ background: canvas.backgroundColor }}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            nodeTypes={nodeTypes}
            defaultEdgeOptions={{
              type: edgeSettings.defaultEdgeType,
              animated: edgeSettings.animated,
            }}
            nodesDraggable={interaction.nodesDraggable}
            nodesConnectable={interaction.nodesConnectable}
            elementsSelectable={interaction.elementsSelectable}
            panOnDrag={interaction.panOnDrag}
            zoomOnScroll={interaction.zoomOnScroll}
            minZoom={canvas.minZoom}
            maxZoom={canvas.maxZoom}
            snapToGrid={canvas.snapToGrid}
            snapGrid={[canvas.snapGridSize, canvas.snapGridSize]}
            deleteKeyCode={interaction.deleteEnabled ? ['Backspace', 'Delete'] : []}
            fitView
            fitViewOptions={{ padding: 0.2 }}
            proOptions={{ hideAttribution: true }}
            colorMode="dark"
          >
            <Background
              variant={canvas.backgroundVariant}
              gap={canvas.backgroundGap}
              color={canvas.backgroundPatternColor}
            />
            {canvas.showControls && <Controls position="bottom-right" />}
            {canvas.showMinimap && (
              <MiniMap
                nodeStrokeWidth={3}
                pannable
                zoomable
                style={{ background: '#141520', border: '1px solid #2a2d3e' }}
              />
            )}
          </ReactFlow>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ReactFlowProvider>
      <FlowPlayground />
    </ReactFlowProvider>
  );
}
