import { useState, useRef, useEffect } from 'react';
import { useReactFlow } from '@xyflow/react';
import type { Node, Edge } from '@xyflow/react';
import type { SaveSlot } from '../types';

interface ToolbarProps {
  nodes: Node[];
  edges: Edge[];
  onReset: () => void;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  selectedNodeIds: string[];
  onGroupSelected: () => void;
  onUngroupSelected: () => void;
  saveSlots: SaveSlot[];
  onSaveSlot: (name: string) => void;
  onLoadSlot: (slotId: string) => void;
  onDeleteSlot: (slotId: string) => void;
  onOverwriteSlot: (slotId: string) => void;
  saveStatus: 'idle' | 'saving' | 'saved';
}

function formatDate(ts: number): string {
  const d = new Date(ts);
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const mins = String(d.getMinutes()).padStart(2, '0');
  return `${month}/${day} ${hours}:${mins}`;
}

export default function Toolbar({
  nodes,
  edges,
  onReset,
  sidebarOpen,
  onToggleSidebar,
  selectedNodeIds,
  onGroupSelected,
  onUngroupSelected,
  saveSlots,
  onSaveSlot,
  onLoadSlot,
  onDeleteSlot,
  onOverwriteSlot,
  saveStatus,
}: ToolbarProps) {
  const { fitView } = useReactFlow();
  const [saveMenuOpen, setSaveMenuOpen] = useState(false);
  const [newSlotName, setNewSlotName] = useState('');
  const menuRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    if (!saveMenuOpen) return;
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as HTMLElement)) {
        setSaveMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [saveMenuOpen]);

  // Focus input when menu opens
  useEffect(() => {
    if (saveMenuOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [saveMenuOpen]);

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

  const handleSaveNew = () => {
    const name = newSlotName.trim() || `Save ${saveSlots.length + 1}`;
    onSaveSlot(name);
    setNewSlotName('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSaveNew();
    } else if (e.key === 'Escape') {
      setSaveMenuOpen(false);
    }
  };

  // Determine if we can group or ungroup
  const selectedNodes = nodes.filter((n) => selectedNodeIds.includes(n.id));
  const canGroup = selectedNodes.filter((n) => n.type !== 'group' && !n.parentId).length >= 2;
  const canUngroup = selectedNodes.some((n) => n.type === 'group');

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
        {(canGroup || canUngroup) && (
          <>
            <div className="toolbar-divider" />
            <span className="stat-label" style={{ color: 'var(--accent)' }}>
              {selectedNodeIds.length} selected
            </span>
          </>
        )}
      </div>

      <div className="toolbar-right">
        {canGroup && (
          <button className="toolbar-btn toolbar-btn-group" onClick={onGroupSelected} title="Group selected nodes">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <rect x="1" y="1" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.3" strokeDasharray="3 2" />
              <rect x="3" y="3" width="3.5" height="3.5" rx="0.5" fill="currentColor" opacity="0.5" />
              <rect x="7.5" y="7.5" width="3.5" height="3.5" rx="0.5" fill="currentColor" opacity="0.5" />
            </svg>
            <span>Group</span>
          </button>
        )}
        {canUngroup && (
          <button className="toolbar-btn toolbar-btn-ungroup" onClick={onUngroupSelected} title="Ungroup selected group">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <rect x="0.5" y="0.5" width="5" height="5" rx="0.5" stroke="currentColor" strokeWidth="1" />
              <rect x="8.5" y="8.5" width="5" height="5" rx="0.5" stroke="currentColor" strokeWidth="1" />
              <path d="M5.5 3H8M6 8.5V11" stroke="currentColor" strokeWidth="1" strokeDasharray="2 1.5" />
            </svg>
            <span>Ungroup</span>
          </button>
        )}

        {/* Save / Load dropdown + animated save status */}
        <div className="toolbar-save-group">
          {saveStatus !== 'idle' && (
            <div
              className={`toolbar-save-status ${saveStatus === 'saving' ? 'toolbar-save-status-saving' : 'toolbar-save-status-saved'}`}
              key={saveStatus}
            >
              {saveStatus === 'saving' ? (
                <>
                  <span className="save-status-spinner" />
                  <span>Saving…</span>
                </>
              ) : (
                <>
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                    <path d="M2 5.5L4 7.5L8 3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span>Saved</span>
                </>
              )}
            </div>
          )}
          <div className="toolbar-save-wrapper" ref={menuRef}>
            <button
              className="toolbar-btn toolbar-btn-save"
              onClick={() => setSaveMenuOpen((o) => !o)}
              title="Save / Load project"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path
                  d="M2 1h8l3 3v8a1 1 0 01-1 1H2a1 1 0 01-1-1V2a1 1 0 011-1z"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />
                <rect x="4" y="1" width="5" height="4" rx="0.5" stroke="currentColor" strokeWidth="1" />
                <rect x="3.5" y="8" width="7" height="4" rx="1" fill="currentColor" opacity="0.25" />
              </svg>
              <span>Save</span>
              <svg width="8" height="8" viewBox="0 0 8 8" fill="none" style={{ marginLeft: -2 }}>
                <path d="M2 3l2 2.5L6 3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            {saveMenuOpen && (
              <div className="save-menu">
                <div className="save-menu-header">Save / Load</div>

                {/* New save input */}
                <div className="save-menu-new">
                  <input
                    ref={inputRef}
                    className="save-menu-input"
                    placeholder="Save name..."
                    value={newSlotName}
                    onChange={(e) => setNewSlotName(e.target.value)}
                    onKeyDown={handleKeyDown}
                  />
                  <button className="save-menu-save-btn" onClick={handleSaveNew} title="Save current state">
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                      <path d="M6 2v8M2 6h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                  </button>
                </div>

                {/* Saved slots list */}
              {saveSlots.length === 0 ? (
                <div className="save-menu-empty">No saved projects yet</div>
              ) : (
                <div className="save-menu-list">
                  {[...saveSlots].reverse().map((slot) => (
                    <div key={slot.id} className="save-slot">
                      <div className="save-slot-info">
                        <span className="save-slot-name">{slot.name}</span>
                        <span className="save-slot-meta">
                          {slot.state.nodes.length}n · {slot.state.edges.length}e · {formatDate(slot.savedAt)}
                        </span>
                      </div>
                      <div className="save-slot-actions">
                        <button
                          className="save-slot-btn save-slot-load"
                          onClick={() => {
                            onLoadSlot(slot.id);
                            setSaveMenuOpen(false);
                          }}
                          title="Load this save"
                        >
                          <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
                            <path d="M1 5.5h6M5 3l2.5 2.5L5 8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M9 1v9" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                          </svg>
                        </button>
                        <button
                          className="save-slot-btn save-slot-overwrite"
                          onClick={() => onOverwriteSlot(slot.id)}
                          title="Overwrite with current state"
                        >
                          <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
                            <path
                              d="M1 5.5a4.5 4.5 0 108-2M9 1v2.5H6.5"
                              stroke="currentColor"
                              strokeWidth="1.2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </button>
                        <button
                          className="save-slot-btn save-slot-delete"
                          onClick={() => onDeleteSlot(slot.id)}
                          title="Delete this save"
                        >
                          <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
                            <path d="M2 3h7M4 3V2h3v1M3 3v6.5h5V3" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              </div>
            )}
          </div>
        </div>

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
