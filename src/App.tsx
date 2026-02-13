import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
  useOnSelectionChange,
  useStoreApi,
  getNodesBounds,
  BackgroundVariant,
  type OnConnect,
  type Node,
  type Edge,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import ColorNode from './components/ColorNode';
import CustomNode from './components/CustomNode';
import Toolbar from './components/Toolbar';
import Sidebar from './components/Sidebar';
import { CustomNodeTypeContext } from './context/CustomNodeTypeContext';
import {
  loadAutosave,
  writeAutosave,
  clearAutosave,
  loadSlots,
  saveToSlot,
  deleteSlot as deleteSlotStorage,
  overwriteSlot,
} from './utils/storage';
import type {
  CanvasSettings,
  InteractionSettings,
  EdgeSettings,
  ViewportInfo,
  CustomNodeTypeDef,
  CustomNodeData,
  PlaygroundState,
  SaveSlot,
} from './types';
import './App.css';

const baseNodeTypes = { color: ColorNode };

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

// Try to restore from autosave
const autosaved = loadAutosave();

function FlowPlayground() {
  const [nodes, setNodes, onNodesChange] = useNodesState(autosaved?.nodes ?? initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(autosaved?.edges ?? initialEdges);
  const [canvas, setCanvas] = useState<CanvasSettings>(autosaved?.canvas ?? defaultCanvas);
  const [interaction, setInteraction] = useState<InteractionSettings>(autosaved?.interaction ?? defaultInteraction);
  const [edgeSettings, setEdgeSettings] = useState<EdgeSettings>(autosaved?.edgeSettings ?? defaultEdgeSettings);
  const [viewport, setViewport] = useState<ViewportInfo>({ x: 0, y: 0, zoom: 1 });
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [customTypeDefs, setCustomTypeDefs] = useState<CustomNodeTypeDef[]>(autosaved?.customTypeDefs ?? []);
  const [saveSlots, setSaveSlots] = useState<SaveSlot[]>(() => loadSlots());
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const autosaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const savedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isInitialMount = useRef(true);

  // Build dynamic nodeTypes — only changes when type keys are added/removed
  const typeKeysJoined = customTypeDefs.map((d) => d.typeKey).join(',');
  const nodeTypes = useMemo(() => {
    const dynamicTypes: Record<string, typeof CustomNode> = {};
    for (const def of customTypeDefs) {
      dynamicTypes[def.typeKey] = CustomNode;
    }
    return { ...baseNodeTypes, ...dynamicTypes };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [typeKeysJoined]);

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

  // --- Custom type CRUD ---
  const onCreateTypeDef = useCallback((typeDef: CustomNodeTypeDef) => {
    setCustomTypeDefs((prev) => [...prev, typeDef]);
  }, []);

  const onUpdateTypeDef = useCallback((typeDef: CustomNodeTypeDef) => {
    setCustomTypeDefs((prev) => prev.map((t) => (t.id === typeDef.id ? typeDef : t)));
  }, []);

  const onDeleteTypeDef = useCallback(
    (typeDefId: string) => {
      setCustomTypeDefs((prev) => {
        const toDelete = prev.find((t) => t.id === typeDefId);
        if (toDelete) {
          setNodes((nds) => nds.filter((n) => n.type !== toDelete.typeKey));
        }
        return prev.filter((t) => t.id !== typeDefId);
      });
    },
    [setNodes]
  );

  const onAddCustomNode = useCallback(
    (typeDefId: string) => {
      const typeDef = customTypeDefs.find((t) => t.id === typeDefId);
      if (!typeDef) return;

      nodeIdCounter++;
      const id = `${typeDef.typeKey}-${nodeIdCounter}`;
      const centerX = (-viewport.x + 400) / viewport.zoom;
      const centerY = (-viewport.y + 300) / viewport.zoom;

      const defaultFields: Record<string, string | boolean> = {};
      for (const field of typeDef.fields) {
        defaultFields[field.id] = field.defaultValue;
      }

      const newNode: Node = {
        id,
        type: typeDef.typeKey,
        position: { x: centerX, y: centerY },
        data: {
          typeDefId: typeDef.id,
          label: `${typeDef.visual.name} ${nodeIdCounter}`,
          fields: defaultFields,
        } satisfies CustomNodeData,
      };
      setNodes((nds) => [...nds, newNode]);
    },
    [setNodes, viewport, customTypeDefs]
  );

  // --- Selection tracking & Group/Ungroup ---
  const [selectedNodeIds, setSelectedNodeIds] = useState<string[]>([]);
  const storeApi = useStoreApi();

  useOnSelectionChange({
    onChange: ({ nodes: selectedNodes }) => {
      setSelectedNodeIds(selectedNodes.map((n) => n.id));
    },
  });

  const onGroupSelected = useCallback(() => {
    const selected = nodes.filter((n) => selectedNodeIds.includes(n.id) && n.type !== 'group' && !n.parentId);
    if (selected.length < 2) return;

    // Get bounds using internal nodes (which have measured dimensions)
    const { nodeLookup } = storeApi.getState();
    const internalNodes = selected.map((n) => nodeLookup.get(n.id)!).filter(Boolean);
    const bounds = getNodesBounds(internalNodes);

    const padding = 30;
    nodeIdCounter++;
    const groupId = `group-${nodeIdCounter}`;

    const groupNode: Node = {
      id: groupId,
      type: 'group',
      position: { x: bounds.x - padding, y: bounds.y - padding },
      data: {},
      style: {
        width: bounds.width + padding * 2,
        height: bounds.height + padding * 2,
        background: 'rgba(99, 102, 241, 0.08)',
        border: '1.5px dashed #4f46e5',
        borderRadius: 12,
      },
    };

    setNodes((nds) => {
      // Insert group node before the children so it renders behind them
      const updated = nds.map((n) => {
        if (selectedNodeIds.includes(n.id) && n.type !== 'group' && !n.parentId) {
          return {
            ...n,
            parentId: groupId,
            extent: 'parent' as const,
            position: {
              x: n.position.x - (bounds.x - padding),
              y: n.position.y - (bounds.y - padding),
            },
          };
        }
        return n;
      });
      return [groupNode, ...updated];
    });
  }, [nodes, selectedNodeIds, setNodes, storeApi]);

  const onUngroupSelected = useCallback(() => {
    const selectedGroups = nodes.filter((n) => selectedNodeIds.includes(n.id) && n.type === 'group');
    if (selectedGroups.length === 0) return;

    const groupIds = new Set(selectedGroups.map((g) => g.id));

    setNodes((nds) => {
      const groupMap = new Map(selectedGroups.map((g) => [g.id, g]));
      return nds
        .filter((n) => !groupIds.has(n.id)) // remove group nodes
        .map((n) => {
          if (n.parentId && groupIds.has(n.parentId)) {
            const group = groupMap.get(n.parentId)!;
            return {
              ...n,
              parentId: undefined,
              extent: undefined,
              position: {
                x: n.position.x + group.position.x,
                y: n.position.y + group.position.y,
              },
            };
          }
          return n;
        });
    });
  }, [nodes, selectedNodeIds, setNodes]);

  // --- Autosave (debounced) ---
  const getState = useCallback(
    (): PlaygroundState => ({
      nodes,
      edges,
      canvas,
      interaction,
      edgeSettings,
      customTypeDefs,
    }),
    [nodes, edges, canvas, interaction, edgeSettings, customTypeDefs]
  );

  useEffect(() => {
    // Skip the very first render (initial load / autosave restore)
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    // Show "Saving..." immediately on change
    setSaveStatus('saving');
    if (savedTimer.current) clearTimeout(savedTimer.current);

    if (autosaveTimer.current) clearTimeout(autosaveTimer.current);
    autosaveTimer.current = setTimeout(() => {
      writeAutosave(getState());
      setSaveStatus('saved');
      // Fade back to idle after 2s
      savedTimer.current = setTimeout(() => setSaveStatus('idle'), 2000);
    }, 800);

    return () => {
      if (autosaveTimer.current) clearTimeout(autosaveTimer.current);
    };
  }, [getState]);

  // --- Save / Load ---
  const onSaveSlot = useCallback(
    (name: string) => {
      const slot = saveToSlot(name, getState());
      setSaveSlots(loadSlots());
      return slot;
    },
    [getState]
  );

  const onLoadSlot = useCallback(
    (slotId: string) => {
      const slot = saveSlots.find((s) => s.id === slotId);
      if (!slot) return;
      const { state } = slot;
      setNodes(state.nodes);
      setEdges(state.edges);
      setCanvas(state.canvas);
      setInteraction(state.interaction);
      setEdgeSettings(state.edgeSettings);
      setCustomTypeDefs(state.customTypeDefs);
    },
    [saveSlots, setNodes, setEdges]
  );

  const onDeleteSlot = useCallback((slotId: string) => {
    deleteSlotStorage(slotId);
    setSaveSlots(loadSlots());
  }, []);

  const onOverwriteSlot = useCallback(
    (slotId: string) => {
      overwriteSlot(slotId, getState());
      setSaveSlots(loadSlots());
    },
    [getState]
  );

  const onReset = useCallback(() => {
    setNodes(initialNodes);
    setEdges(initialEdges);
    setCanvas(defaultCanvas);
    setInteraction(defaultInteraction);
    setEdgeSettings(defaultEdgeSettings);
    setCustomTypeDefs([]);
    clearAutosave();
  }, [setNodes, setEdges]);

  return (
    <div className="app-layout">
      <Toolbar
        nodes={nodes}
        edges={edges}
        onReset={onReset}
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((s) => !s)}
        selectedNodeIds={selectedNodeIds}
        onGroupSelected={onGroupSelected}
        onUngroupSelected={onUngroupSelected}
        saveSlots={saveSlots}
        onSaveSlot={onSaveSlot}
        onLoadSlot={onLoadSlot}
        onDeleteSlot={onDeleteSlot}
        onOverwriteSlot={onOverwriteSlot}
        saveStatus={saveStatus}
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
          customTypeDefs={customTypeDefs}
          onCreateTypeDef={onCreateTypeDef}
          onUpdateTypeDef={onUpdateTypeDef}
          onDeleteTypeDef={onDeleteTypeDef}
          onAddCustomNode={onAddCustomNode}
        />
        <div className="canvas-wrapper" ref={reactFlowWrapper} style={{ background: canvas.backgroundColor }}>
          <CustomNodeTypeContext.Provider value={{ typeDefs: customTypeDefs }}>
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
          </CustomNodeTypeContext.Provider>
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
