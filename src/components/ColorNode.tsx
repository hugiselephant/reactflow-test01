import { memo, useCallback } from 'react';
import { Handle, Position, useReactFlow, type NodeProps, type Node } from '@xyflow/react';

export type ColorNodeData = { label: string; color: string };
export type ColorNodeType = Node<ColorNodeData, 'color'>;

function ColorNode({ id, data }: NodeProps<ColorNodeType>) {
  const { updateNodeData } = useReactFlow();

  const onColorChange = useCallback(
    (evt: React.ChangeEvent<HTMLInputElement>) => {
      updateNodeData(id, { color: evt.target.value });
    },
    [id, updateNodeData]
  );

  return (
    <div
      style={{
        background: data.color || '#6366f1',
        borderRadius: 8,
        padding: '10px 16px',
        minWidth: 140,
        border: '2px solid rgba(255,255,255,0.15)',
        boxShadow: `0 4px 24px ${data.color || '#6366f1'}44`,
        transition: 'box-shadow 0.3s ease',
      }}
    >
      <Handle type="target" position={Position.Top} style={{ background: '#a5b4fc' }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <input
          type="color"
          value={data.color || '#6366f1'}
          onChange={onColorChange}
          style={{
            width: 24,
            height: 24,
            border: 'none',
            borderRadius: 4,
            cursor: 'pointer',
            padding: 0,
            background: 'transparent',
          }}
        />
        <span
          style={{
            color: '#fff',
            fontSize: 12,
            fontFamily: "'JetBrains Mono', monospace",
            fontWeight: 600,
            textShadow: '0 1px 2px rgba(0,0,0,0.4)',
          }}
        >
          {data.label || 'Color Node'}
        </span>
      </div>
      <div
        style={{
          fontSize: 10,
          color: 'rgba(255,255,255,0.6)',
          fontFamily: "'JetBrains Mono', monospace",
          marginTop: 4,
        }}
      >
        {data.color || '#6366f1'}
      </div>
      <Handle type="source" position={Position.Bottom} style={{ background: '#a5b4fc' }} />
    </div>
  );
}

export default memo(ColorNode);
