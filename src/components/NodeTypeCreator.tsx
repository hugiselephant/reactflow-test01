import { useState } from 'react';
import { SliderField } from './SidebarPrimitives';
import { uniqueSlug } from '../utils/slugify';
import type {
  CustomNodeTypeDef,
  NodeVisualConfig,
  HandleConfig,
  HandlePosition,
  CustomFieldDef,
  CustomFieldType,
} from '../types';

interface NodeTypeCreatorProps {
  typeDefs: CustomNodeTypeDef[];
  onCreateType: (typeDef: CustomNodeTypeDef) => void;
  onUpdateType: (typeDef: CustomNodeTypeDef) => void;
  onDeleteType: (typeDefId: string) => void;
  onAddNode: (typeDefId: string) => void;
}

type FormMode = 'list' | 'create' | 'edit';

const defaultVisual: NodeVisualConfig = {
  name: '',
  backgroundColor: '#1e293b',
  textColor: '#e2e8f0',
  borderColor: '#4f46e5',
  borderRadius: 8,
  fontSize: 12,
  icon: '',
};

const defaultHandles: HandleConfig[] = [
  { id: 'target-0', type: 'target', position: 'top' },
  { id: 'source-0', type: 'source', position: 'bottom' },
];

let fieldCounter = 0;

function makeFieldId() {
  fieldCounter++;
  return `field-${fieldCounter}`;
}

const POSITIONS: HandlePosition[] = ['top', 'bottom', 'left', 'right'];

function HandleEditor({
  label,
  handleType,
  handles,
  onChange,
}: {
  label: string;
  handleType: 'target' | 'source';
  handles: HandleConfig[];
  onChange: (handles: HandleConfig[]) => void;
}) {
  const filtered = handles.filter((h) => h.type === handleType);
  const others = handles.filter((h) => h.type !== handleType);
  const count = filtered.length;

  const setCount = (newCount: number) => {
    const clamped = Math.max(0, Math.min(4, newCount));
    const updated: HandleConfig[] = [];
    for (let i = 0; i < clamped; i++) {
      if (i < filtered.length) {
        updated.push(filtered[i]);
      } else {
        updated.push({
          id: `${handleType}-${Date.now()}-${i}`,
          type: handleType,
          position: handleType === 'target' ? 'top' : 'bottom',
        });
      }
    }
    onChange([...others, ...updated]);
  };

  const setPosition = (index: number, position: HandlePosition) => {
    const updated = [...filtered];
    updated[index] = { ...updated[index], position };
    onChange([...others, ...updated]);
  };

  return (
    <div className="sb-handle-section">
      <div className="sb-handle-row">
        <span className="sb-field-label" style={{ flex: 1 }}>
          {label}
        </span>
        <div className="sb-handle-count">
          <button className="sb-handle-count-btn" onClick={() => setCount(count - 1)}>
            −
          </button>
          <span className="sb-handle-count-value">{count}</span>
          <button className="sb-handle-count-btn" onClick={() => setCount(count + 1)}>
            +
          </button>
        </div>
      </div>
      {filtered.map((h, i) => (
        <div key={h.id} className="sb-segmented sb-segmented-sm" style={{ marginTop: 4 }}>
          {POSITIONS.map((pos) => (
            <button
              key={pos}
              className={`sb-seg-btn ${h.position === pos ? 'sb-seg-active' : ''}`}
              onClick={() => setPosition(i, pos)}
            >
              {pos.charAt(0).toUpperCase() + pos.slice(1)}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}

function FieldDefEditor({
  field,
  onChange,
  onRemove,
}: {
  field: CustomFieldDef;
  onChange: (field: CustomFieldDef) => void;
  onRemove: () => void;
}) {
  const types: CustomFieldType[] = ['text', 'dropdown', 'toggle'];

  const changeType = (newType: CustomFieldType) => {
    if (newType === field.type) return;
    switch (newType) {
      case 'text':
        onChange({ id: field.id, label: field.label, type: 'text', defaultValue: '' });
        break;
      case 'dropdown':
        onChange({
          id: field.id,
          label: field.label,
          type: 'dropdown',
          options: ['Option A', 'Option B'],
          defaultValue: 'Option A',
        });
        break;
      case 'toggle':
        onChange({ id: field.id, label: field.label, type: 'toggle', defaultValue: false });
        break;
    }
  };

  return (
    <div className="sb-field-def">
      <div className="sb-field-def-header">
        <div className="sb-segmented sb-segmented-sm" style={{ flex: 1 }}>
          {types.map((t) => (
            <button
              key={t}
              className={`sb-seg-btn ${field.type === t ? 'sb-seg-active' : ''}`}
              onClick={() => changeType(t)}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
        <button className="sb-field-def-remove" onClick={onRemove} title="Remove field">
          ×
        </button>
      </div>
      <input
        className="sb-input sb-input-sm"
        placeholder="Field label"
        value={field.label}
        onChange={(e) => onChange({ ...field, label: e.target.value })}
      />
      {field.type === 'text' && (
        <input
          className="sb-input sb-input-sm"
          placeholder="Default value"
          value={field.defaultValue}
          onChange={(e) => onChange({ ...field, defaultValue: e.target.value })}
        />
      )}
      {field.type === 'dropdown' && (
        <>
          <input
            className="sb-input sb-input-sm"
            placeholder="Options (comma-separated)"
            value={field.options.join(', ')}
            onChange={(e) => {
              const opts = e.target.value
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean);
              onChange({
                ...field,
                options: opts.length > 0 ? opts : ['Option A'],
                defaultValue: opts[0] || 'Option A',
              });
            }}
          />
        </>
      )}
    </div>
  );
}

export default function NodeTypeCreator({
  typeDefs,
  onCreateType,
  onUpdateType,
  onDeleteType,
  onAddNode,
}: NodeTypeCreatorProps) {
  const [mode, setMode] = useState<FormMode>('list');
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form state
  const [visual, setVisual] = useState<NodeVisualConfig>(defaultVisual);
  const [handles, setHandles] = useState<HandleConfig[]>([...defaultHandles]);
  const [fields, setFields] = useState<CustomFieldDef[]>([]);

  const resetForm = () => {
    setVisual(defaultVisual);
    setHandles([...defaultHandles]);
    setFields([]);
    setMode('list');
    setEditingId(null);
  };

  const startCreate = () => {
    resetForm();
    setMode('create');
  };

  const startEdit = (typeDef: CustomNodeTypeDef) => {
    setVisual({ ...typeDef.visual });
    setHandles(typeDef.handles.map((h) => ({ ...h })));
    setFields(typeDef.fields.map((f) => ({ ...f })));
    setEditingId(typeDef.id);
    setMode('edit');
  };

  const handleSave = () => {
    if (!visual.name.trim()) return;

    if (mode === 'create') {
      const existingKeys = typeDefs.map((t) => t.typeKey);
      const typeKey = uniqueSlug(visual.name, existingKeys);
      const typeDef: CustomNodeTypeDef = {
        id: `custom-${Date.now()}`,
        typeKey,
        visual: { ...visual },
        handles: [...handles],
        fields: [...fields],
        createdAt: Date.now(),
      };
      onCreateType(typeDef);
    } else if (mode === 'edit' && editingId) {
      const existing = typeDefs.find((t) => t.id === editingId);
      if (existing) {
        onUpdateType({
          ...existing,
          visual: { ...visual },
          handles: [...handles],
          fields: [...fields],
        });
      }
    }
    resetForm();
  };

  const updateField = (index: number, field: CustomFieldDef) => {
    setFields((prev) => prev.map((f, i) => (i === index ? field : f)));
  };

  const removeField = (index: number) => {
    setFields((prev) => prev.filter((_, i) => i !== index));
  };

  const addField = () => {
    setFields((prev) => [
      ...prev,
      { id: makeFieldId(), label: '', type: 'text' as const, defaultValue: '' },
    ]);
  };

  if (mode === 'create' || mode === 'edit') {
    return (
      <div className="sb-type-form">
        {/* Preview */}
        <div
          className="sb-type-preview"
          style={{
            background: visual.backgroundColor,
            color: visual.textColor,
            borderColor: visual.borderColor,
            borderRadius: visual.borderRadius,
            fontSize: visual.fontSize,
            border: `2px solid ${visual.borderColor}`,
          }}
        >
          {visual.icon && <span style={{ fontSize: 16 }}>{visual.icon}</span>}
          <span style={{ fontWeight: 600 }}>{visual.name || 'Untitled'}</span>
        </div>

        {/* Visual Properties */}
        <div className="sb-type-form-title">Visual</div>
        <div className="sb-form-row">
          <input
            className="sb-input sb-input-sm"
            placeholder="Node name"
            value={visual.name}
            onChange={(e) => setVisual((v) => ({ ...v, name: e.target.value }))}
            style={{ flex: 1 }}
          />
          <input
            className="sb-input sb-input-sm"
            placeholder="Icon"
            value={visual.icon}
            onChange={(e) => setVisual((v) => ({ ...v, icon: e.target.value }))}
            style={{ width: 40, textAlign: 'center' }}
          />
        </div>
        <div className="sb-color-row">
          <label className="sb-color-field">
            <span>BG</span>
            <input
              type="color"
              value={visual.backgroundColor}
              onChange={(e) => setVisual((v) => ({ ...v, backgroundColor: e.target.value }))}
            />
          </label>
          <label className="sb-color-field">
            <span>Text</span>
            <input
              type="color"
              value={visual.textColor}
              onChange={(e) => setVisual((v) => ({ ...v, textColor: e.target.value }))}
            />
          </label>
          <label className="sb-color-field">
            <span>Border</span>
            <input
              type="color"
              value={visual.borderColor}
              onChange={(e) => setVisual((v) => ({ ...v, borderColor: e.target.value }))}
            />
          </label>
        </div>
        <SliderField
          label="Radius"
          value={visual.borderRadius}
          min={0}
          max={24}
          onChange={(v) => setVisual((prev) => ({ ...prev, borderRadius: v }))}
          unit="px"
        />
        <SliderField
          label="Font Size"
          value={visual.fontSize}
          min={9}
          max={18}
          onChange={(v) => setVisual((prev) => ({ ...prev, fontSize: v }))}
          unit="px"
        />

        {/* Handles */}
        <div className="sb-type-form-title">Handles</div>
        <HandleEditor label="Inputs" handleType="target" handles={handles} onChange={setHandles} />
        <HandleEditor label="Outputs" handleType="source" handles={handles} onChange={setHandles} />

        {/* Fields */}
        <div className="sb-type-form-title">Fields</div>
        {fields.length === 0 && <div className="sb-empty-state">No fields defined</div>}
        {fields.map((f, i) => (
          <FieldDefEditor
            key={f.id}
            field={f}
            onChange={(updated) => updateField(i, updated)}
            onRemove={() => removeField(i)}
          />
        ))}
        <button className="sb-type-create-btn" onClick={addField}>
          + Add Field
        </button>

        {/* Actions */}
        <div className="sb-form-actions">
          <button className="sb-btn-secondary" onClick={resetForm}>
            Cancel
          </button>
          <button
            className="sb-btn-primary"
            onClick={handleSave}
            disabled={!visual.name.trim()}
          >
            {mode === 'create' ? 'Create Type' : 'Save Changes'}
          </button>
        </div>
      </div>
    );
  }

  // List mode
  return (
    <div className="sb-type-list">
      {typeDefs.length === 0 && (
        <div className="sb-empty-state">No custom types yet</div>
      )}
      {typeDefs.map((t) => (
        <div key={t.id} className="sb-type-item">
          <span className="sb-type-icon">{t.visual.icon || '◻'}</span>
          <span className="sb-type-name">{t.visual.name}</span>
          <span
            className="sb-type-swatch"
            style={{ background: t.visual.backgroundColor }}
          />
          <div className="sb-type-actions">
            <button
              className="sb-type-action-btn sb-type-add-btn"
              onClick={() => onAddNode(t.id)}
              title="Add to canvas"
            >
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M6 2v8M2 6h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
            <button
              className="sb-type-action-btn sb-type-edit-btn"
              onClick={() => startEdit(t)}
              title="Edit type"
            >
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M8.5 1.5l2 2-7 7H1.5V8.5l7-7z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
              </svg>
            </button>
            <button
              className="sb-type-action-btn sb-type-delete-btn"
              onClick={() => onDeleteType(t.id)}
              title="Delete type"
            >
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M2 3h8M4.5 3V2h3v1M3 3v7.5h6V3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>
      ))}
      <button className="sb-type-create-btn" onClick={startCreate}>
        + Create Node Type
      </button>
    </div>
  );
}
