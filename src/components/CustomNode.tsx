import { memo, useCallback } from 'react';
import { Handle, Position, useReactFlow, type NodeProps, type Node } from '@xyflow/react';
import { useCustomNodeTypes } from '../context/CustomNodeTypeContext';
import type { CustomNodeData, CustomFieldDef, HandleConfig } from '../types';

export type CustomNodeType = Node<CustomNodeData>;

const positionMap: Record<string, Position> = {
  top: Position.Top,
  bottom: Position.Bottom,
  left: Position.Left,
  right: Position.Right,
};

function getHandleOffset(handle: HandleConfig, allHandles: HandleConfig[]): React.CSSProperties {
  const sameSide = allHandles.filter(
    (h) => h.position === handle.position && h.type === handle.type
  );
  if (sameSide.length <= 1) return {};

  const index = sameSide.indexOf(handle);
  const pct = ((index + 1) / (sameSide.length + 1)) * 100;

  if (handle.position === 'top' || handle.position === 'bottom') {
    return { left: `${pct}%`, top: undefined, bottom: undefined };
  }
  return { top: `${pct}%`, left: undefined, right: undefined };
}

function CustomNodeField({
  field,
  value,
  onChange,
}: {
  field: CustomFieldDef;
  value: string | boolean | undefined;
  onChange: (fieldId: string, value: string | boolean) => void;
}) {
  switch (field.type) {
    case 'text':
      return (
        <div className="custom-node-field">
          <span className="custom-node-field-label">{field.label}</span>
          <input
            type="text"
            className="custom-node-input"
            value={(value as string) ?? field.defaultValue}
            onChange={(e) => onChange(field.id, e.target.value)}
          />
        </div>
      );
    case 'dropdown':
      return (
        <div className="custom-node-field">
          <span className="custom-node-field-label">{field.label}</span>
          <select
            className="custom-node-select"
            value={(value as string) ?? field.defaultValue}
            onChange={(e) => onChange(field.id, e.target.value)}
          >
            {field.options.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      );
    case 'toggle':
      return (
        <div className="custom-node-field custom-node-toggle">
          <span className="custom-node-field-label">{field.label}</span>
          <button
            className={`custom-node-toggle-track ${(value as boolean) ?? field.defaultValue ? 'custom-node-toggle-on' : ''}`}
            onClick={() => onChange(field.id, !((value as boolean) ?? field.defaultValue))}
          >
            <span className="custom-node-toggle-thumb" />
          </button>
        </div>
      );
  }
}

function CustomNode({ id, data }: NodeProps<CustomNodeType>) {
  const { typeDefs } = useCustomNodeTypes();
  const { updateNodeData } = useReactFlow();
  const typeDef = typeDefs.find((t) => t.id === data.typeDefId);

  const onFieldChange = useCallback(
    (fieldId: string, value: string | boolean) => {
      updateNodeData(id, {
        fields: { ...data.fields, [fieldId]: value },
      });
    },
    [id, data.fields, updateNodeData]
  );

  if (!typeDef) {
    return (
      <div className="custom-node-missing">
        <Handle type="target" position={Position.Top} />
        Unknown Type
        <Handle type="source" position={Position.Bottom} />
      </div>
    );
  }

  const { visual, handles, fields } = typeDef;

  return (
    <div
      className="custom-node"
      style={{
        background: visual.backgroundColor,
        color: visual.textColor,
        borderColor: visual.borderColor,
        borderRadius: visual.borderRadius,
        fontSize: visual.fontSize,
      }}
    >
      {handles.map((h) => (
        <Handle
          key={h.id}
          id={h.id}
          type={h.type}
          position={positionMap[h.position]}
          style={getHandleOffset(h, handles)}
        />
      ))}

      <div className="custom-node-header">
        {visual.icon && <span className="custom-node-icon">{visual.icon}</span>}
        <span className="custom-node-label">{data.label}</span>
      </div>

      {fields.length > 0 && (
        <div className="custom-node-fields">
          {fields.map((field) => (
            <CustomNodeField
              key={field.id}
              field={field}
              value={data.fields[field.id]}
              onChange={onFieldChange}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default memo(CustomNode);
