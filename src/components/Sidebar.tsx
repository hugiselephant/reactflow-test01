import { BackgroundVariant } from '@xyflow/react';
import type { CanvasSettings, InteractionSettings, EdgeSettings, ViewportInfo } from '../types';

interface SidebarProps {
  open: boolean;
  canvas: CanvasSettings;
  onCanvasChange: <K extends keyof CanvasSettings>(key: K, value: CanvasSettings[K]) => void;
  interaction: InteractionSettings;
  onInteractionChange: <K extends keyof InteractionSettings>(key: K, value: InteractionSettings[K]) => void;
  edgeSettings: EdgeSettings;
  onEdgeSettingsChange: <K extends keyof EdgeSettings>(key: K, value: EdgeSettings[K]) => void;
  viewport: ViewportInfo;
  onAddNode: (type: string) => void;
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="sb-toggle">
      <span className="sb-toggle-label">{label}</span>
      <button
        className={`sb-toggle-track ${checked ? 'sb-toggle-on' : ''}`}
        onClick={() => onChange(!checked)}
        role="switch"
        aria-checked={checked}
      >
        <span className="sb-toggle-thumb" />
      </button>
    </label>
  );
}

function SliderField({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  unit = '',
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  unit?: string;
}) {
  return (
    <label className="sb-slider">
      <div className="sb-slider-header">
        <span className="sb-slider-label">{label}</span>
        <span className="sb-slider-value">
          {value}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="sb-slider-input"
      />
    </label>
  );
}

function Section({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <details className="sb-section" open>
      <summary className="sb-section-header">
        <span className="sb-section-icon">{icon}</span>
        <span className="sb-section-title">{title}</span>
        <svg className="sb-section-chevron" width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path d="M3 5l3 3 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </summary>
      <div className="sb-section-body">{children}</div>
    </details>
  );
}

export default function Sidebar({
  open,
  canvas,
  onCanvasChange,
  interaction,
  onInteractionChange,
  edgeSettings,
  onEdgeSettingsChange,
  viewport,
  onAddNode,
}: SidebarProps) {
  const bgVariants = [
    { value: BackgroundVariant.Dots, label: 'Dots' },
    { value: BackgroundVariant.Lines, label: 'Lines' },
    { value: BackgroundVariant.Cross, label: 'Cross' },
  ];

  const edgeTypes = [
    { value: 'default', label: 'Bezier' },
    { value: 'straight', label: 'Straight' },
    { value: 'step', label: 'Step' },
    { value: 'smoothstep', label: 'Smooth' },
  ] as const;

  const nodeTypes = [
    { type: 'default', label: 'Default', icon: '◻' },
    { type: 'input', label: 'Input', icon: '▷' },
    { type: 'output', label: 'Output', icon: '◁' },
    { type: 'group', label: 'Group', icon: '▣' },
    { type: 'color', label: 'Color', icon: '◈' },
  ];

  return (
    <aside className={`sidebar ${open ? 'sidebar-open' : 'sidebar-closed'}`}>
      <div className="sidebar-scroll">
        {/* Canvas Settings */}
        <Section
          title="Canvas"
          icon={
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <rect x="1" y="1" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.3" />
              <circle cx="4" cy="4" r="1" fill="currentColor" />
              <circle cx="7" cy="4" r="1" fill="currentColor" />
              <circle cx="10" cy="4" r="1" fill="currentColor" />
              <circle cx="4" cy="7" r="1" fill="currentColor" />
              <circle cx="7" cy="7" r="1" fill="currentColor" />
            </svg>
          }
        >
          <Toggle label="Minimap" checked={canvas.showMinimap} onChange={(v) => onCanvasChange('showMinimap', v)} />
          <Toggle label="Controls" checked={canvas.showControls} onChange={(v) => onCanvasChange('showControls', v)} />
          <Toggle label="Snap to Grid" checked={canvas.snapToGrid} onChange={(v) => onCanvasChange('snapToGrid', v)} />

          <div className="sb-field">
            <span className="sb-field-label">Background</span>
            <div className="sb-segmented">
              {bgVariants.map((v) => (
                <button
                  key={v.value}
                  className={`sb-seg-btn ${canvas.backgroundVariant === v.value ? 'sb-seg-active' : ''}`}
                  onClick={() => onCanvasChange('backgroundVariant', v.value)}
                >
                  {v.label}
                </button>
              ))}
            </div>
          </div>

          <SliderField
            label="BG Gap"
            value={canvas.backgroundGap}
            min={5}
            max={80}
            step={5}
            onChange={(v) => onCanvasChange('backgroundGap', v)}
            unit="px"
          />

          {canvas.snapToGrid && (
            <SliderField
              label="Grid Size"
              value={canvas.snapGridSize}
              min={5}
              max={50}
              step={5}
              onChange={(v) => onCanvasChange('snapGridSize', v)}
              unit="px"
            />
          )}

          <div className="sb-color-row">
            <label className="sb-color-field">
              <span>BG Color</span>
              <input
                type="color"
                value={canvas.backgroundColor}
                onChange={(e) => onCanvasChange('backgroundColor', e.target.value)}
              />
            </label>
            <label className="sb-color-field">
              <span>Pattern</span>
              <input
                type="color"
                value={canvas.backgroundPatternColor}
                onChange={(e) => onCanvasChange('backgroundPatternColor', e.target.value)}
              />
            </label>
          </div>

          <SliderField
            label="Min Zoom"
            value={canvas.minZoom}
            min={0.1}
            max={1}
            step={0.1}
            onChange={(v) => onCanvasChange('minZoom', v)}
            unit="x"
          />
          <SliderField
            label="Max Zoom"
            value={canvas.maxZoom}
            min={1}
            max={8}
            step={0.5}
            onChange={(v) => onCanvasChange('maxZoom', v)}
            unit="x"
          />
        </Section>

        {/* Interactions */}
        <Section
          title="Interactions"
          icon={
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M3 1v8l2.5-2.5L8 12l1.5-0.5L7 6l3-1L3 1z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
            </svg>
          }
        >
          <Toggle label="Draggable" checked={interaction.nodesDraggable} onChange={(v) => onInteractionChange('nodesDraggable', v)} />
          <Toggle label="Connectable" checked={interaction.nodesConnectable} onChange={(v) => onInteractionChange('nodesConnectable', v)} />
          <Toggle label="Selectable" checked={interaction.elementsSelectable} onChange={(v) => onInteractionChange('elementsSelectable', v)} />
          <Toggle label="Deletable" checked={interaction.deleteEnabled} onChange={(v) => onInteractionChange('deleteEnabled', v)} />
          <Toggle label="Pan on Drag" checked={interaction.panOnDrag} onChange={(v) => onInteractionChange('panOnDrag', v)} />
          <Toggle label="Zoom on Scroll" checked={interaction.zoomOnScroll} onChange={(v) => onInteractionChange('zoomOnScroll', v)} />
        </Section>

        {/* Edges */}
        <Section
          title="Edges"
          icon={
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <circle cx="2" cy="7" r="1.5" stroke="currentColor" strokeWidth="1.3" />
              <circle cx="12" cy="7" r="1.5" stroke="currentColor" strokeWidth="1.3" />
              <path d="M3.5 7C5 7 5 3 7 3s2 4 3.5 4" stroke="currentColor" strokeWidth="1.3" />
            </svg>
          }
        >
          <div className="sb-field">
            <span className="sb-field-label">Edge Type</span>
            <div className="sb-segmented sb-segmented-sm">
              {edgeTypes.map((t) => (
                <button
                  key={t.value}
                  className={`sb-seg-btn ${edgeSettings.defaultEdgeType === t.value ? 'sb-seg-active' : ''}`}
                  onClick={() => onEdgeSettingsChange('defaultEdgeType', t.value)}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
          <Toggle label="Animated" checked={edgeSettings.animated} onChange={(v) => onEdgeSettingsChange('animated', v)} />
          <Toggle label="Show Labels" checked={edgeSettings.showLabels} onChange={(v) => onEdgeSettingsChange('showLabels', v)} />
        </Section>

        {/* Add Nodes */}
        <Section
          title="Add Node"
          icon={
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M7 3v8M3 7h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          }
        >
          <div className="sb-node-grid">
            {nodeTypes.map((n) => (
              <button key={n.type} className="sb-node-btn" onClick={() => onAddNode(n.type)}>
                <span className="sb-node-icon">{n.icon}</span>
                <span className="sb-node-label">{n.label}</span>
              </button>
            ))}
          </div>
        </Section>

        {/* Viewport Info */}
        <Section
          title="Viewport"
          icon={
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.3" />
              <circle cx="7" cy="7" r="1.5" fill="currentColor" />
              <line x1="7" y1="1" x2="7" y2="3" stroke="currentColor" strokeWidth="1.3" />
              <line x1="7" y1="11" x2="7" y2="13" stroke="currentColor" strokeWidth="1.3" />
              <line x1="1" y1="7" x2="3" y2="7" stroke="currentColor" strokeWidth="1.3" />
              <line x1="11" y1="7" x2="13" y2="7" stroke="currentColor" strokeWidth="1.3" />
            </svg>
          }
        >
          <div className="sb-viewport-grid">
            <div className="sb-viewport-item">
              <span className="sb-viewport-label">X</span>
              <span className="sb-viewport-value">{viewport.x.toFixed(1)}</span>
            </div>
            <div className="sb-viewport-item">
              <span className="sb-viewport-label">Y</span>
              <span className="sb-viewport-value">{viewport.y.toFixed(1)}</span>
            </div>
            <div className="sb-viewport-item">
              <span className="sb-viewport-label">Zoom</span>
              <span className="sb-viewport-value">{viewport.zoom.toFixed(2)}x</span>
            </div>
          </div>
        </Section>
      </div>
    </aside>
  );
}
