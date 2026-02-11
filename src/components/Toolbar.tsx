import { useReactFlow } from '@xyflow/react';
import type { Node, Edge } from '@xyflow/react';

interface ToolbarProps {
  nodes: Node[];
  edges: Edge[];
  onReset: () => void;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
}

export default function Toolbar({
  nodes,
  edges,
  onReset,
  sidebarOpen,
  onToggleSidebar,
}: ToolbarProps) {
  const { fitView } = useReactFlow();

  const handleExportJSON = () => {
    const data = JSON.stringify({ nodes, edges }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'reactflow-export.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="toolbar">
      <div className="toolbar-left">
        <button
          className="toolbar-btn sidebar-toggle"
          onClick={onToggleSidebar}
          title={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="1" y="2" width="14" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" fill="none" />
            <line x1="6" y1="2" x2="6" y2="14" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </button>
        <div className="toolbar-brand">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <circle cx="4" cy="4" r="2.5" fill="#a5b4fc" />
            <circle cx="14" cy="4" r="2.5" fill="#34d399" />
            <circle cx="9" cy="14" r="2.5" fill="#fb923c" />
            <line x1="6" y1="5" x2="8" y2="12" stroke="#636e7f" strokeWidth="1.2" />
            <line x1="12" y1="5" x2="10" y2="12" stroke="#636e7f" strokeWidth="1.2" />
            <line x1="6.5" y1="4" x2="11.5" y2="4" stroke="#636e7f" strokeWidth="1.2" />
          </svg>
          <span className="toolbar-title">React Flow Playground</span>
          <span className="toolbar-version">v12</span>
        </div>
      </div>

      <div className="toolbar-center">
        <div className="toolbar-stat">
          <span className="stat-dot stat-dot-node" />
          <span className="stat-label">{nodes.length} nodes</span>
        </div>
        <div className="toolbar-divider" />
        <div className="toolbar-stat">
          <span className="stat-dot stat-dot-edge" />
          <span className="stat-label">{edges.length} edges</span>
        </div>
      </div>

      <div className="toolbar-right">
        <button className="toolbar-btn" onClick={() => fitView({ padding: 0.2, duration: 400 })} title="Fit view">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M1 5V2a1 1 0 011-1h3M9 1h3a1 1 0 011 1v3M13 9v3a1 1 0 01-1 1h-3M5 13H2a1 1 0 01-1-1V9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <span>Fit</span>
        </button>
        <button className="toolbar-btn" onClick={onReset} title="Reset canvas">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M1 7a6 6 0 1011.5-2.5M12.5 1v3.5H9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>Reset</span>
        </button>
        <button className="toolbar-btn toolbar-btn-accent" onClick={handleExportJSON} title="Export JSON">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M7 1v8M3 6l4 4 4-4M2 12h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>Export</span>
        </button>
      </div>
    </div>
  );
}
